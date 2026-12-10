import type { Cents, Result, ShippingQuote } from './types.ts';

export interface ShippingConfig {
  countries: string[]; // destinations the store sells to
  baseCountry: string; // main market; its shipping is always included in the price
  maxDeliveryDays: number; // slower methods are not offered
  compactSpreadCents: Cents; // max(country) - min(country) at or below this => compact
  feeRate: number; // payment fee rate, applied to checkout surcharges too
}

export interface CountryShipping {
  method: string;
  cost: Cents;
  surcharge: Cents; // charged at checkout on top of the product price
  daysMin: number;
  daysMax: number;
}

export interface ShippingPlan {
  kind: 'compact' | 'oversized';
  included: Cents; // shipping cost folded into the product price
  perCountry: Record<string, CountryShipping>;
  unavailable: string[]; // destinations with no method within maxDeliveryDays
}

/**
 * Compact items (small cost spread between destinations) ship "free" everywhere:
 * the most expensive destination is folded into the price. Oversized items fold in
 * only the base country; other destinations pay the difference at checkout.
 */
export function planShipping(
  quotes: ShippingQuote[],
  cfg: ShippingConfig,
): Result<{ plan: ShippingPlan }> {
  const best = new Map<string, ShippingQuote>();
  for (const q of quotes) {
    if (!cfg.countries.includes(q.country)) continue;
    if (q.daysMax > cfg.maxDeliveryDays || q.cost < 0) continue;
    const cur = best.get(q.country);
    if (!cur || q.cost < cur.cost || (q.cost === cur.cost && q.daysMax < cur.daysMax)) {
      best.set(q.country, q);
    }
  }

  const base = best.get(cfg.baseCountry);
  if (!base) {
    return { ok: false, reason: `no shipping to ${cfg.baseCountry} within ${cfg.maxDeliveryDays} days` };
  }

  const costs = [...best.values()].map((q) => q.cost);
  const spread = Math.max(...costs) - Math.min(...costs);
  const kind = spread <= cfg.compactSpreadCents ? 'compact' : 'oversized';
  const included = kind === 'compact' ? Math.max(...costs) : base.cost;

  const perCountry: Record<string, CountryShipping> = {};
  for (const [country, q] of best) {
    const diff = Math.max(0, q.cost - included);
    // Gross up so the payment fee on the surcharge is covered, then round up to whole dollars.
    const surcharge = diff === 0 ? 0 : Math.ceil(diff / (1 - cfg.feeRate) / 100) * 100;
    perCountry[country] = { method: q.method, cost: q.cost, surcharge, daysMin: q.daysMin, daysMax: q.daysMax };
  }

  const unavailable = cfg.countries.filter((c) => !best.has(c));
  return { ok: true, plan: { kind, included, perCountry, unavailable } };
}
