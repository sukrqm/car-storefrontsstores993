/**
 * Normalized catalog model shared by the Shopify and demo sources.
 * Deliberately has no vendor/supplier field: supplier identity must never
 * reach the storefront (see PRODUCT.md, Capabilities and Constraints).
 */

export const GENERATIONS = ['ZC6', 'ZD8'] as const;
export type Generation = (typeof GENERATIONS)[number];

export const GENERATION_LABELS: Record<Generation, {name: string; years: string}> = {
  ZC6: {name: '1st gen', years: '2013–2020'},
  ZD8: {name: '2nd gen', years: '2022+'},
};

export interface CatalogImage {
  url: string;
  altText: string | null;
  width: number | null;
  height: number | null;
}

export interface CatalogMoney {
  amount: string;
  currencyCode: string;
}

export interface CatalogProduct {
  id: string;
  handle: string;
  title: string;
  category: string | null;
  image: CatalogImage | null;
  price: CatalogMoney;
  /** Present only when higher than `price`. */
  compareAtPrice: CatalogMoney | null;
  available: boolean;
  /** Empty when fit has not been specified for the product. */
  generations: Generation[];
  /** ISO timestamp used for "Newest" sorting. */
  publishedAt: string;
}

export const SORTS = ['featured', 'newest', 'price-asc', 'price-desc'] as const;
export type Sort = (typeof SORTS)[number];

export const SORT_LABELS: Record<Sort, string> = {
  featured: 'Featured',
  newest: 'Newest',
  'price-asc': 'Price: low to high',
  'price-desc': 'Price: high to low',
};

export type GenerationFilter = Generation | 'all';

export interface CatalogQuery {
  generation: GenerationFilter;
  categories: string[];
  inStockOnly: boolean;
  sort: Sort;
  page: number;
}

export interface Facet {
  value: string;
  count: number;
}

export interface CatalogResult {
  products: CatalogProduct[];
  /** Products matching every filter, before pagination. */
  total: number;
  /** Products in the source, before any filter. */
  sourceTotal: number;
  page: number;
  pageCount: number;
  categoryFacets: Facet[];
  generationCounts: Record<GenerationFilter, number>;
}
