import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import type { PricingConfig } from './pricing.ts';
import type { ShippingConfig } from './shipping.ts';

export interface SearchSpec {
  category: string; // becomes productType, which the storefront uses as its category facet
  keywords: string[];
}

export interface AgentConfig {
  /** Shown as the product vendor on the storefront. Must be our brand, never the supplier. */
  storeVendor: string;
  skuPrefix: string;
  maxNewProductsPerRun: number;
  minSupplierRating: number;
  minSupplierStock: number;
  /** Third-party brands whose name in a supplier listing usually means a knock-off. */
  blockedBrands: string[];
  searches: SearchSpec[];
  pricing: PricingConfig;
  shipping: Omit<ShippingConfig, 'feeRate'>;
  orders: { maxOrderCostCents: number; maxDailyCostCents: number };
}

export interface Secrets {
  shopDomain?: string;
  adminToken?: string;
  apiVersion: string;
}

export function loadConfig(path: string): AgentConfig {
  const cfg = JSON.parse(readFileSync(path, 'utf8')) as AgentConfig;
  const ladder = cfg.pricing.ladder;
  if (!ladder.length || ladder[ladder.length - 1]?.upToCents !== null) {
    throw new Error('pricing.ladder must end with an open-ended tier (upToCents: null)');
  }
  if (cfg.pricing.feeRate <= 0 || cfg.pricing.feeRate >= 0.5) throw new Error('pricing.feeRate out of range');
  if (!cfg.shipping.countries.includes(cfg.shipping.baseCountry)) {
    throw new Error('shipping.baseCountry must be one of shipping.countries');
  }
  return cfg;
}

export function shippingConfig(cfg: AgentConfig): ShippingConfig {
  return { ...cfg.shipping, feeRate: cfg.pricing.feeRate };
}

/** Secrets come only from the environment (server .env / Docker secrets), never from config files. */
export function loadSecrets(env = process.env): Secrets {
  return {
    shopDomain: env.SHOPIFY_STORE_DOMAIN || undefined,
    adminToken: env.SHOPIFY_ADMIN_TOKEN || undefined,
    apiVersion: env.SHOPIFY_API_VERSION || '2026-04',
  };
}

/** Kill switch: an empty file named PAUSE in the data dir stops every write. */
export function isPaused(dataDir: string): boolean {
  return existsSync(join(dataDir, 'PAUSE'));
}
