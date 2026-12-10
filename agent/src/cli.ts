import { mkdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { isPaused, loadConfig, loadSecrets } from './config.ts';
import { AuditLog } from './log.ts';
import { runImport } from './pipeline.ts';
import { AdminClient } from './shopify/admin.ts';
import { ensureDefinitions } from './shopify/setup.ts';
import { MockSupplier } from './suppliers/mock.ts';
import type { Supplier } from './types.ts';

const USAGE = `catalog agent

  agent setup                       create metafield definitions in Shopify
  agent import [--limit N] [--dry-run] [--supplier mock]
                                    find, price and list products

Options: --config <path> (default agent.config.json), --data <dir> (default ./data)
Env: SHOPIFY_STORE_DOMAIN, SHOPIFY_ADMIN_TOKEN, SHOPIFY_API_VERSION (default 2026-04)
Kill switch: create <data>/PAUSE to stop all writes.`;

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      config: { type: 'string', default: 'agent.config.json' },
      data: { type: 'string', default: 'data' },
      limit: { type: 'string' },
      'dry-run': { type: 'boolean', default: false },
      supplier: { type: 'string', default: 'mock' },
      help: { type: 'boolean', default: false },
    },
  });
  const cmd = positionals[0];
  if (values.help || !cmd) return console.log(USAGE);

  const dataDir = resolve(values.data!);
  mkdirSync(dataDir, { recursive: true });
  const secrets = loadSecrets();
  const client =
    secrets.shopDomain && secrets.adminToken
      ? new AdminClient(secrets.shopDomain, secrets.adminToken, secrets.apiVersion)
      : null;

  if (cmd === 'setup') {
    if (!client) throw new Error('setup needs SHOPIFY_STORE_DOMAIN and SHOPIFY_ADMIN_TOKEN');
    for (const line of await ensureDefinitions(client)) console.log(line);
    return;
  }

  if (cmd === 'import') {
    if (isPaused(dataDir)) return console.log(`paused: remove ${dataDir}/PAUSE to run`);
    const cfg = loadConfig(resolve(values.config!));
    const supplier = pickSupplier(values.supplier!);
    const dry = values['dry-run'] || !client;
    if (!client && !values['dry-run']) console.log('no Shopify credentials: running as dry run');
    if (client && supplier.id === 'mock' && !dry) {
      throw new Error('refusing to write mock products to a live store; use --dry-run');
    }
    const limit = values.limit ? Number.parseInt(values.limit, 10) : undefined;
    const log = new AuditLog(dataDir);
    const { rows, reportPath } = await runImport({ cfg, supplier, log, dataDir, client: dry ? null : client, limit });
    console.log(readFileSync(reportPath, 'utf8'));
    console.log(`report: ${reportPath}`);
    if (rows.some((r) => r.outcome === 'error')) process.exitCode = 1;
    return;
  }

  console.log(USAGE);
  process.exitCode = 2;
}

function pickSupplier(id: string): Supplier {
  if (id === 'mock') return new MockSupplier();
  throw new Error(`unknown supplier "${id}" (CJ arrives in step 2)`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exitCode = 1;
});
