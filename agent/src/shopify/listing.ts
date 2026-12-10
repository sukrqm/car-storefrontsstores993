import { createHash } from 'node:crypto';
import type { Fitment } from '../fitment.ts';
import type { PriceQuote } from '../pricing.ts';
import type { PublicFields } from '../privacy.ts';
import type { ShippingPlan } from '../shipping.ts';
import type { SupplierProduct } from '../types.ts';
import { AdminApiError, type AdminClient, type UserError } from './admin.ts';

export interface ProcessedImage {
  url: string; // staged-upload or other URL Shopify can fetch; never a supplier URL
  filename: string;
  alt: string;
}

export interface ListingInput {
  product: SupplierProduct;
  category: string;
  fitment: Fitment;
  plan: ShippingPlan;
  quote: PriceQuote;
  images: ProcessedImage[];
  vendor: string;
  skuPrefix: string;
}

export interface Listing {
  identifier: { customId: { namespace: string; key: string; value: string } };
  input: Record<string, unknown>;
  publicFields: PublicFields;
  status: 'ACTIVE' | 'DRAFT';
  draftReason?: string;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const dollars = (cents: number) => (cents / 100).toFixed(2);

export function slugify(s: string): string {
  return s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);
}

/** Our SKU: stable per supplier product, but a one-way hash so it reveals nothing about the source. */
export function ownSku(prefix: string, category: string, ref: string): string {
  const h = createHash('sha256').update(ref).digest('hex').slice(0, 8).toUpperCase();
  return `${prefix}-${category.slice(0, 4).toUpperCase()}-${h}`;
}

const GEN_TEXT = { ZC6: '1st gen (2013–2020)', ZD8: '2nd gen (2022+)' } as const;

export function buildListing(x: ListingInput): Listing {
  const title = x.product.title.replace(/\s+/g, ' ').trim().slice(0, 120);
  const sku = ownSku(x.skuPrefix, x.category, x.product.ref);
  const days = Object.fromEntries(
    Object.entries(x.plan.perCountry).map(([c, s]) => [c, { min: s.daysMin, max: s.daysMax }]),
  );
  const base = x.plan.perCountry.US ?? Object.values(x.plan.perCountry)[0];

  // Step 1 copy is a plain template. Step 2 replaces it with written copy (Claude API).
  const descriptionHtml = [
    `<p>${esc(x.product.description.trim())}</p>`,
    `<p><strong>Fits:</strong> ${esc(x.fitment.models.join(', '))}, ${x.fitment.generations.map((g) => GEN_TEXT[g]).join(' and ')}.</p>`,
    base ? `<p><strong>Shipping:</strong> ships from our partner warehouse in China; estimated delivery ${base.daysMin}–${base.daysMax} business days to the US.</p>` : '',
  ].join('');

  const status: Listing['status'] = x.images.length > 0 ? 'ACTIVE' : 'DRAFT';
  const variant = x.product.variants[0]!;

  const input = {
    title,
    descriptionHtml,
    vendor: x.vendor,
    productType: x.category,
    status,
    tags: [x.category.toLowerCase(), ...x.fitment.generations.map((g) => g.toLowerCase())],
    productOptions: [{ name: 'Title', values: [{ name: 'Default Title' }] }],
    variants: [
      {
        optionValues: [{ optionName: 'Title', name: 'Default Title' }],
        price: dollars(x.quote.price),
        inventoryItem: { sku, tracked: false, cost: dollars(x.quote.landed) },
      },
    ],
    files: x.images.map((i) => ({ originalSource: i.url, alt: i.alt, filename: i.filename, contentType: 'IMAGE' })),
    metafields: [
      { namespace: 'fitment', key: 'generation', type: 'list.single_line_text_field', value: JSON.stringify(x.fitment.generations) },
      { namespace: 'fitment', key: 'models', type: 'list.single_line_text_field', value: JSON.stringify(x.fitment.models) },
      { namespace: 'shipping', key: 'estimate', type: 'json', value: JSON.stringify(days) },
      { namespace: '$app:supplier', key: 'ref', type: 'single_line_text_field', value: x.product.ref },
      {
        namespace: '$app:supplier',
        key: 'data',
        type: 'json',
        value: JSON.stringify({ supplierSku: variant.supplierSku, cost: variant.cost, plan: x.plan, quote: x.quote }),
      },
    ],
  };

  return {
    identifier: { customId: { namespace: '$app:supplier', key: 'ref', value: x.product.ref } },
    input,
    status,
    draftReason: status === 'DRAFT' ? 'no processed photo yet (photo pipeline is step 2)' : undefined,
    publicFields: {
      title,
      descriptionHtml,
      handle: slugify(title),
      vendor: x.vendor,
      productType: x.category,
      tags: input.tags,
      skus: [sku],
      imageAlts: x.images.map((i) => i.alt),
      imageFilenames: x.images.map((i) => i.filename),
    },
  };
}

const PRODUCT_SET = `#graphql
mutation AgentProductSet($input: ProductSetInput!, $identifier: ProductSetIdentifiers) {
  productSet(synchronous: true, input: $input, identifier: $identifier) {
    product { id handle status }
    userErrors { field message code }
  }
}`;

/** Create-or-update keyed on the private supplier ref, so re-runs never duplicate a product. */
export async function upsertListing(client: AdminClient, listing: Listing) {
  const data = await client.request<{
    productSet: { product: { id: string; handle: string; status: string } | null; userErrors: UserError[] };
  }>(PRODUCT_SET, { input: listing.input, identifier: listing.identifier });
  if (data.productSet.userErrors.length || !data.productSet.product) {
    throw new AdminApiError('productSet failed', data.productSet.userErrors);
  }
  return data.productSet.product;
}
