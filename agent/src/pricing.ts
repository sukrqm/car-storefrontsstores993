import type { Cents, Result } from './types.ts';

export interface PricingConfig {
  /** Markup ladder on landed cost; first tier whose upToCents >= landed wins. null = no cap. */
  ladder: { upToCents: Cents | null; multiplier: number }[];
  minProfitCents: Cents; // net, after landed cost and payment fees
  feeRate: number; // payment fee, e.g. 0.039
  feeFixedCents: Cents; // e.g. 30
  /** Above this price/landed ratio the item is not competitive; skip it instead of listing. */
  maxPriceToLanded: number;
}

export interface PriceQuote {
  price: Cents;
  landed: Cents;
  fees: Cents;
  profit: Cents;
  multiplier: number;
}

/** Round up to the next X.99 that is >= cents. */
export function roundUpTo99(cents: Cents): Cents {
  const c = Math.ceil(cents);
  const candidate = Math.floor(c / 100) * 100 + 99;
  return candidate >= c ? candidate : candidate + 100;
}

export function feesFor(price: Cents, cfg: PricingConfig): Cents {
  return Math.ceil(price * cfg.feeRate) + cfg.feeFixedCents;
}

export function priceProduct(
  supplierCost: Cents,
  includedShipping: Cents,
  cfg: PricingConfig,
): Result<{ quote: PriceQuote }> {
  if (!Number.isInteger(supplierCost) || supplierCost <= 0) {
    return { ok: false, reason: 'invalid supplier cost' };
  }
  const landed = supplierCost + includedShipping;
  const tier = cfg.ladder.find((t) => t.upToCents === null || landed <= t.upToCents);
  if (!tier) return { ok: false, reason: 'pricing ladder has no open-ended tier' };

  const byLadder = landed * tier.multiplier;
  // Smallest price whose profit after fees still meets the floor.
  const byFloor = (landed + cfg.minProfitCents + cfg.feeFixedCents) / (1 - cfg.feeRate);
  let price = roundUpTo99(Math.max(byLadder, byFloor));

  // Fees are rounded up per cent, so re-check and step up if rounding ate the floor.
  while (price - landed - feesFor(price, cfg) < cfg.minProfitCents) price += 100;

  if (price / landed > cfg.maxPriceToLanded) {
    return {
      ok: false,
      reason: `needs ${(price / landed).toFixed(1)}x landed cost to make the minimum profit (limit ${cfg.maxPriceToLanded}x)`,
    };
  }

  const fees = feesFor(price, cfg);
  return {
    ok: true,
    quote: { price, landed, fees, profit: price - landed - fees, multiplier: tier.multiplier },
  };
}
