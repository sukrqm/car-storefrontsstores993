// Domain types shared by the pipeline. Money is in USD cents (integers) everywhere
// inside the agent, so rounding never drifts; convert only at the Shopify boundary.

export type Cents = number;
export type Generation = 'ZC6' | 'ZD8';

export interface ShippingQuote {
  country: string; // ISO 3166-1 alpha-2
  method: string;
  cost: Cents;
  daysMin: number;
  daysMax: number;
}

export interface SupplierVariant {
  supplierSku: string; // never leaves the agent: stored only in the private $app metafield
  cost: Cents;
  stock: number;
  options: Record<string, string>;
}

export interface SupplierProduct {
  ref: string; // supplier-scoped id, e.g. "cj:1234"
  title: string;
  description: string;
  images: string[];
  variants: SupplierVariant[];
  rating?: number; // 0..5
  reviewCount?: number;
}

export interface SearchQuery {
  keywords: string;
  limit: number;
}

export interface Supplier {
  readonly id: string;
  search(query: SearchQuery): Promise<string[]>; // returns refs
  getProduct(ref: string): Promise<SupplierProduct>;
  quoteShipping(ref: string, supplierSku: string, countries: string[]): Promise<ShippingQuote[]>;
}

export type Rejection = { ok: false; reason: string };
export type Result<T> = ({ ok: true } & T) | Rejection;
