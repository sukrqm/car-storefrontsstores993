import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { isPaused, shippingConfig, type AgentConfig } from './config.ts';
import { checkCompliance } from './compliance.ts';
import { parseFitment } from './fitment.ts';
import type { AuditLog } from './log.ts';
import { priceProduct } from './pricing.ts';
import { findSupplierLeaks } from './privacy.ts';
import { planShipping } from './shipping.ts';
import type { AdminClient } from './shopify/admin.ts';
import { buildListing, upsertListing, type ProcessedImage } from './shopify/listing.ts';
import type { Supplier, SupplierProduct } from './types.ts';

export interface RunOptions {
  cfg: AgentConfig;
  supplier: Supplier;
  log: AuditLog;
  dataDir: string;
  client: AdminClient | null; // null => dry run
  limit?: number;
  /** Step 2 plugs the photo pipeline in here. Until then every listing is saved as DRAFT. */
  processImages?: (p: SupplierProduct) => Promise<ProcessedImage[]>;
}

interface Row {
  ref: string;
  category: string;
  title: string;
  outcome: 'listed' | 'draft' | 'planned' | 'skipped' | 'error';
  detail: string;
  price?: number;
  profit?: number;
  shipping?: string;
}

const usd = (c: number) => `$${(c / 100).toFixed(2)}`;

export async function runImport(o: RunOptions): Promise<{ rows: Row[]; reportPath: string; paused: boolean }> {
  const { cfg, supplier, log } = o;
  const max = Math.min(o.limit ?? cfg.maxNewProductsPerRun, cfg.maxNewProductsPerRun);
  const rows: Row[] = [];
  const seen = new Set<string>();
  let written = 0;
  let paused = false;
  const ship = shippingConfig(cfg);

  log.write('run.start', { mode: o.client ? 'live' : 'dry-run', supplier: supplier.id, max });

  outer: for (const spec of cfg.searches) {
    for (const keywords of spec.keywords) {
      const refs = await supplier.search({ keywords, limit: 20 });
      for (const ref of refs) {
        if (written >= max) break outer;
        if (seen.has(ref)) continue;
        seen.add(ref);
        if (isPaused(o.dataDir)) {
          paused = true;
          log.write('run.paused', {});
          break outer;
        }

        const row: Row = { ref, category: spec.category, title: '', outcome: 'skipped', detail: '' };
        rows.push(row);
        const skip = (detail: string) => {
          row.detail = detail;
          log.write('product.skip', { ref, reason: detail });
        };

        try {
          const p = await supplier.getProduct(ref);
          row.title = p.title;

          if ((p.rating ?? 0) < cfg.minSupplierRating) { skip(`rating ${p.rating ?? 'none'} < ${cfg.minSupplierRating}`); continue; }
          if (p.variants.length !== 1) { skip('multi-variant products are not supported yet'); continue; }
          const v = p.variants[0]!;
          if (v.stock < cfg.minSupplierStock) { skip(`stock ${v.stock} < ${cfg.minSupplierStock}`); continue; }

          const legal = checkCompliance(`${p.title}\n${p.description}`, cfg.blockedBrands);
          if (!legal.ok) { skip(legal.reason); continue; }

          const fit = parseFitment(p.title, p.description);
          if (!fit.ok) { skip(`fitment: ${fit.reason}`); continue; }

          const quotes = await supplier.quoteShipping(ref, v.supplierSku, ship.countries);
          const plan = planShipping(quotes, ship);
          if (!plan.ok) { skip(`shipping: ${plan.reason}`); continue; }

          const price = priceProduct(v.cost, plan.plan.included, cfg.pricing);
          if (!price.ok) { skip(`price: ${price.reason}`); continue; }

          const images = o.processImages ? await o.processImages(p) : [];
          const listing = buildListing({
            product: p,
            category: spec.category,
            fitment: fit.fitment,
            plan: plan.plan,
            quote: price.quote,
            images,
            vendor: cfg.storeVendor,
            skuPrefix: cfg.skuPrefix,
          });

          const leaks = findSupplierLeaks(listing.publicFields, [p.ref, p.ref.split(':')[1] ?? '', v.supplierSku]);
          if (leaks.length) { skip(`privacy: ${leaks.join('; ')}`); continue; }

          row.price = price.quote.price;
          row.profit = price.quote.profit;
          row.shipping =
            plan.plan.kind === 'compact'
              ? `compact, free to ${Object.keys(plan.plan.perCountry).join('/')}`
              : `oversized, US included; surcharge ${Object.entries(plan.plan.perCountry)
                  .filter(([, s]) => s.surcharge > 0)
                  .map(([c, s]) => `${c} ${usd(s.surcharge)}`)
                  .join(', ')}`;
          if (plan.plan.unavailable.length) row.shipping += `; not shipped to ${plan.plan.unavailable.join('/')}`;

          if (!o.client) {
            row.outcome = 'planned';
            row.detail = listing.status === 'DRAFT' ? `would save as DRAFT: ${listing.draftReason}` : 'would publish';
            log.write('product.plan', { ref, status: listing.status, price: price.quote, plan: plan.plan });
          } else {
            if (isPaused(o.dataDir)) { paused = true; break outer; }
            const res = await upsertListing(o.client, listing);
            row.outcome = listing.status === 'ACTIVE' ? 'listed' : 'draft';
            row.detail = `${res.id}${listing.draftReason ? ` (${listing.draftReason})` : ''}`;
            log.write('product.upsert', { ref, productId: res.id, status: listing.status, price: price.quote });
          }
          written++;
        } catch (err) {
          row.outcome = 'error';
          row.detail = err instanceof Error ? err.message : String(err);
          log.write('product.error', { ref, error: row.detail, details: (err as { details?: unknown }).details });
        }
      }
    }
  }

  log.write('run.end', { written, rows: rows.length, paused });
  const reportPath = writeReport(o.dataDir, log.runId, rows, !o.client, paused);
  return { rows, reportPath, paused };
}

function writeReport(dataDir: string, runId: string, rows: Row[], dry: boolean, paused: boolean): string {
  const dir = join(dataDir, 'reports');
  mkdirSync(dir, { recursive: true });
  const count = (k: Row['outcome']) => rows.filter((r) => r.outcome === k).length;
  const md = [
    `# Import run ${runId}${dry ? ' (dry run)' : ''}${paused ? ' (stopped by PAUSE)' : ''}`,
    '',
    `listed ${count('listed')} · draft ${count('draft')} · planned ${count('planned')} · skipped ${count('skipped')} · errors ${count('error')}`,
    '',
    '| Outcome | Category | Product | Price | Profit | Shipping | Detail |',
    '|---|---|---|---|---|---|---|',
    ...rows.map((r) =>
      `| ${r.outcome} | ${r.category} | ${r.title.replace(/\|/g, '/').slice(0, 70)} | ${r.price ? usd(r.price) : ''} | ${r.profit ? usd(r.profit) : ''} | ${r.shipping ?? ''} | ${r.detail.replace(/\|/g, '/')} |`,
    ),
    '',
  ].join('\n');
  const path = join(dir, `${runId}.md`);
  writeFileSync(path, md);
  return path;
}
