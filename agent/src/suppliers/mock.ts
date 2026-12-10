import type { ShippingQuote, Supplier, SupplierProduct } from '../types.ts';

/**
 * Offline supplier for developing and testing the pipeline without CJ credentials.
 * Covers the decision paths: listable compact item, oversized item, unclear fitment,
 * low rating, and an item too cheap to carry the minimum profit.
 */
const PRODUCTS: (SupplierProduct & { keywords: string; ship: ShippingQuote[] })[] = [
  {
    ref: 'mock:1001',
    keywords: 'BRZ spoiler',
    title: 'Rear Duckbill Spoiler Matte Black ABS for Subaru BRZ Toyota GR86 2022 2023 2024',
    description: 'Fits Subaru BRZ 2022-2024 and Toyota GR86. Direct bolt-on, ABS plastic.',
    images: ['https://example.invalid/m1001-a.jpg'],
    variants: [{ supplierSku: 'MOCK-SKU-1001', cost: 4200, stock: 120, options: {} }],
    rating: 4.7,
    reviewCount: 88,
    ship: [
      { country: 'US', method: 'Freight', cost: 3200, daysMin: 9, daysMax: 16 },
      { country: 'CA', method: 'Freight', cost: 4100, daysMin: 10, daysMax: 18 },
      { country: 'GB', method: 'Freight', cost: 4500, daysMin: 10, daysMax: 18 },
      { country: 'DE', method: 'Freight', cost: 4700, daysMin: 10, daysMax: 18 },
      { country: 'AU', method: 'Freight', cost: 6900, daysMin: 12, daysMax: 22 },
    ],
  },
  {
    ref: 'mock:1002',
    keywords: 'BRZ touch up paint',
    title: 'Touch Up Paint Pen WR Blue for BRZ 2013-2020',
    description: 'Color matched pen for Subaru BRZ 2013-2020 (ZC6).',
    images: ['https://example.invalid/m1002-a.jpg'],
    variants: [{ supplierSku: 'MOCK-SKU-1002', cost: 380, stock: 900, options: {} }],
    rating: 4.5,
    reviewCount: 41,
    ship: [
      { country: 'US', method: 'Packet', cost: 290, daysMin: 7, daysMax: 12 },
      { country: 'GB', method: 'Packet', cost: 310, daysMin: 8, daysMax: 14 },
      { country: 'DE', method: 'Packet', cost: 330, daysMin: 8, daysMax: 14 },
      { country: 'AU', method: 'Packet', cost: 420, daysMin: 9, daysMax: 16 },
    ],
  },
  {
    ref: 'mock:1003',
    keywords: 'BRZ shift knob',
    title: 'Aluminum Shift Knob Universal Fit',
    description: 'Universal shift knob with M12x1.25 adapter.',
    images: ['https://example.invalid/m1003-a.jpg'],
    variants: [{ supplierSku: 'MOCK-SKU-1003', cost: 900, stock: 300, options: {} }],
    rating: 4.6,
    reviewCount: 300,
    ship: [{ country: 'US', method: 'Packet', cost: 300, daysMin: 7, daysMax: 12 }],
  },
  {
    ref: 'mock:1004',
    keywords: 'BRZ tail lights',
    title: 'Sequential LED Tail Lights for BRZ FR-S GT86 2013-2020',
    description: 'Plug and play. Pair.',
    images: ['https://example.invalid/m1004-a.jpg'],
    variants: [{ supplierSku: 'MOCK-SKU-1004', cost: 16500, stock: 20, options: {} }],
    rating: 3.9,
    reviewCount: 12,
    ship: [{ country: 'US', method: 'Freight', cost: 2800, daysMin: 10, daysMax: 18 }],
  },
  {
    ref: 'mock:1005',
    keywords: 'BRZ mirror caps',
    title: 'Valve Stem Caps BRZ logo 2013-2020',
    description: 'Set of 4 for Subaru BRZ 2013-2020.',
    images: ['https://example.invalid/m1005-a.jpg'],
    variants: [{ supplierSku: 'MOCK-SKU-1005', cost: 90, stock: 5000, options: {} }],
    rating: 4.4,
    reviewCount: 70,
    ship: [{ country: 'US', method: 'Packet', cost: 110, daysMin: 7, daysMax: 12 }],
  },
];

export class MockSupplier implements Supplier {
  readonly id = 'mock';

  async search(q: { keywords: string; limit: number }): Promise<string[]> {
    const k = q.keywords.toLowerCase();
    return PRODUCTS.filter((p) => p.keywords.toLowerCase() === k).slice(0, q.limit).map((p) => p.ref);
  }

  async getProduct(ref: string): Promise<SupplierProduct> {
    const p = PRODUCTS.find((x) => x.ref === ref);
    if (!p) throw new Error(`mock product ${ref} not found`);
    const { keywords: _k, ship: _s, ...product } = p;
    return structuredClone(product);
  }

  async quoteShipping(ref: string, _sku: string, countries: string[]): Promise<ShippingQuote[]> {
    const p = PRODUCTS.find((x) => x.ref === ref);
    return (p?.ship ?? []).filter((q) => countries.includes(q.country));
  }
}
