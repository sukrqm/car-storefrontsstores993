import { test } from 'node:test';
import assert from 'node:assert/strict';
import { priceProduct, roundUpTo99, feesFor, type PricingConfig } from '../src/pricing.ts';
import { planShipping, type ShippingConfig } from '../src/shipping.ts';
import { parseFitment } from '../src/fitment.ts';
import { findSupplierLeaks, type PublicFields } from '../src/privacy.ts';

const pricing: PricingConfig = {
  ladder: [
    { upToCents: 1000, multiplier: 3 },
    { upToCents: 2500, multiplier: 2.2 },
    { upToCents: 5000, multiplier: 1.8 },
    { upToCents: 10000, multiplier: 1.5 },
    { upToCents: 25000, multiplier: 1.3 },
    { upToCents: null, multiplier: 1.15 },
  ],
  minProfitCents: 1000,
  feeRate: 0.039,
  feeFixedCents: 30,
  maxPriceToLanded: 5,
};

const shipping: ShippingConfig = {
  countries: ['US', 'CA', 'GB', 'DE', 'AU', 'JP'],
  baseCountry: 'US',
  maxDeliveryDays: 25,
  compactSpreadCents: 500,
  feeRate: 0.039,
};

test('roundUpTo99', () => {
  assert.equal(roundUpTo99(1370), 1399);
  assert.equal(roundUpTo99(1399), 1399);
  assert.equal(roundUpTo99(1400), 1499);
  assert.equal(roundUpTo99(1399.5), 1499);
});

test('every accepted price meets the minimum profit after fees', () => {
  for (let cost = 50; cost <= 60000; cost += 37) {
    for (const ship of [0, 300, 1500, 6000]) {
      const r = priceProduct(cost, ship, pricing);
      if (!r.ok) continue;
      const q = r.quote;
      assert.equal(q.price % 100, 99, `price ends in .99 (${q.price})`);
      assert.ok(q.price - q.landed - feesFor(q.price, pricing) >= pricing.minProfitCents, `cost ${cost} ship ${ship}`);
      assert.equal(q.profit, q.price - q.landed - q.fees);
    }
  }
});

test('expensive items fall to the 15% tier; cheap ones are bounded by the ratio guard', () => {
  const big = priceProduct(40000, 2000, pricing); // $420 landed
  assert.ok(big.ok);
  assert.equal(big.quote.multiplier, 1.15);
  assert.equal(big.quote.price, 48399); // 420 * 1.15 = 483 -> 483.99

  const tiny = priceProduct(150, 50, pricing); // $2 landed needs ~$11 to clear $10 profit
  assert.equal(tiny.ok, false);
});

test('touch-up pen: compact, ships free everywhere', () => {
  const r = planShipping(
    [
      { country: 'US', method: 'CJPacket', cost: 350, daysMin: 7, daysMax: 12 },
      { country: 'GB', method: 'CJPacket', cost: 420, daysMin: 8, daysMax: 14 },
      { country: 'AU', method: 'CJPacket', cost: 510, daysMin: 9, daysMax: 16 },
      { country: 'JP', method: 'Slow', cost: 200, daysMin: 30, daysMax: 45 }, // too slow
    ],
    shipping,
  );
  assert.ok(r.ok);
  assert.equal(r.plan.kind, 'compact');
  assert.equal(r.plan.included, 510);
  assert.deepEqual(r.plan.unavailable, ['CA', 'DE', 'JP']);
  assert.ok(Object.values(r.plan.perCountry).every((c) => c.surcharge === 0));
});

test('front lip: oversized, US included, others pay the difference at checkout', () => {
  const r = planShipping(
    [
      { country: 'US', method: 'Freight', cost: 3800, daysMin: 10, daysMax: 18 },
      { country: 'DE', method: 'Freight', cost: 6200, daysMin: 12, daysMax: 20 },
      { country: 'AU', method: 'Freight', cost: 9100, daysMin: 12, daysMax: 22 },
    ],
    shipping,
  );
  assert.ok(r.ok);
  assert.equal(r.plan.kind, 'oversized');
  assert.equal(r.plan.included, 3800);
  assert.equal(r.plan.perCountry.US?.surcharge, 0);
  assert.equal(r.plan.perCountry.DE?.surcharge, 2500); // 24.00 grossed up for fees -> 24.98 -> $25
  assert.equal(r.plan.perCountry.AU?.surcharge, 5600);
});

test('no base-country shipping => reject', () => {
  const r = planShipping([{ country: 'GB', method: 'x', cost: 100, daysMin: 5, daysMax: 9 }], shipping);
  assert.equal(r.ok, false);
});

test('fitment: years pin generation', () => {
  const r = parseFitment('Rear Spoiler for Subaru BRZ Toyota 86 2013-2020');
  assert.ok(r.ok);
  assert.deepEqual(r.fitment.generations, ['ZC6']);
  assert.deepEqual(r.fitment.models, ['86', 'BRZ']);
});

test('fitment: GR86 implies 2nd gen, ranges to present', () => {
  const r = parseFitment('Carbon mirror caps', 'Fits Subaru BRZ 2022-present and Toyota GR86');
  assert.ok(r.ok);
  assert.deepEqual(r.fitment.generations, ['ZD8']);
});

test('fitment: negated sentences are ignored', () => {
  const r = parseFitment('Front lip for BRZ 2013-2020. Not compatible with BRZ 2022+.');
  assert.ok(r.ok);
  assert.deepEqual(r.fitment.generations, ['ZC6']);
});

test('fitment: chassis codes', () => {
  const r = parseFitment('Shift knob for BRZ ZC6 / ZD8');
  assert.ok(r.ok);
  assert.deepEqual(r.fitment.generations, ['ZC6', 'ZD8']);
});

test('fitment: model without generation, universal parts, and bare years are rejected', () => {
  assert.equal(parseFitment('Shift knob fits Subaru BRZ').ok, false);
  assert.equal(parseFitment('Universal fit shift knob M12x1.25').ok, false);
  assert.equal(parseFitment('Universal spoiler 2013-2020').ok, false);
  assert.equal(parseFitment('Fits BRZ 2021').ok, false);
});

const clean: PublicFields = {
  title: 'Rear Duckbill Spoiler for BRZ 2022+',
  descriptionHtml: '<p>Matte black ABS.</p>',
  handle: 'rear-duckbill-spoiler-brz-2022',
  vendor: 'BRZ Parts',
  productType: 'Aero',
  tags: ['aero'],
  skus: ['BP-AERO-0001'],
  imageAlts: ['Rear duckbill spoiler, side view'],
  imageFilenames: ['rear-duckbill-spoiler-1.jpg'],
};

test('privacy: clean listing passes', () => {
  assert.deepEqual(findSupplierLeaks(clean, ['CJ1234567', 'SKU-ABC-99']), []);
});

test('privacy: supplier markers and identifiers are caught in any public field', () => {
  const leaks = findSupplierLeaks(
    {
      ...clean,
      descriptionHtml: '<p>See https://cjdropshipping.com/product/1</p>',
      skus: ['CJ1234567'],
      imageFilenames: ['sku-abc-99.jpg'],
    },
    ['CJ1234567', 'SKU-ABC-99'],
  );
  assert.ok(leaks.some((l) => l.startsWith('descriptionHtml')));
  assert.ok(leaks.some((l) => l.startsWith('skus[0]')));
  assert.ok(leaks.some((l) => l.startsWith('imageFilenames[0]')));
});

import { checkCompliance } from '../src/compliance.ts';
import { runImport } from '../src/pipeline.ts';
import { loadConfig } from '../src/config.ts';
import { AuditLog } from '../src/log.ts';
import { MockSupplier } from '../src/suppliers/mock.ts';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const brands = loadConfig('agent.config.json').blockedBrands;

test('compliance: fitment wording is fine, logos and third-party brands are not', () => {
  assert.ok(checkCompliance('Rear spoiler for Subaru BRZ 2022+. Will work with GR86. 200 kW rated LEDs, bright rays.', brands).ok);
  assert.equal(checkCompliance('Valve stem caps with BRZ logo', brands).ok, false);
  assert.equal(checkCompliance('STI style front lip', brands).ok, false);
  assert.equal(checkCompliance('Seats like Recaro, 1:1 copy', brands).ok, false);
  assert.equal(checkCompliance('OEM replacement tail light', brands).ok, false);
});

test('pipeline dry run: decisions on the mock catalog', async () => {
  const dataDir = mkdtempSync(join(tmpdir(), 'agent-'));
  const cfg = loadConfig('agent.config.json');
  const { rows } = await runImport({ cfg, supplier: new MockSupplier(), log: new AuditLog(dataDir), dataDir, client: null });
  const by = Object.fromEntries(rows.map((r) => [r.ref, r]));
  assert.equal(by['mock:1001']?.outcome, 'planned');
  assert.equal(by['mock:1002']?.outcome, 'planned');
  assert.match(by['mock:1003']!.detail, /^fitment/);
  assert.match(by['mock:1004']!.detail, /^rating/);
  assert.match(by['mock:1005']!.detail, /trademark/);
});

test('pipeline: PAUSE file stops before any product is processed', async () => {
  const dataDir = mkdtempSync(join(tmpdir(), 'agent-'));
  writeFileSync(join(dataDir, 'PAUSE'), '');
  const cfg = loadConfig('agent.config.json');
  const r = await runImport({ cfg, supplier: new MockSupplier(), log: new AuditLog(dataDir), dataDir, client: null });
  assert.equal(r.paused, true);
  assert.equal(r.rows.length, 0);
});

test('pipeline: per-run limit is respected', async () => {
  const dataDir = mkdtempSync(join(tmpdir(), 'agent-'));
  const cfg = loadConfig('agent.config.json');
  const r = await runImport({ cfg, supplier: new MockSupplier(), log: new AuditLog(dataDir), dataDir, client: null, limit: 1 });
  assert.equal(r.rows.filter((x) => x.outcome === 'planned').length, 1);
});
