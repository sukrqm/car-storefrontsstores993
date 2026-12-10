import {
  GENERATIONS,
  SORTS,
  type CatalogQuery,
  type Generation,
  type GenerationFilter,
  type Sort,
} from './types';

/**
 * URL <-> CatalogQuery. Every value is validated against an allowlist or
 * bounded; unknown input falls back to the default instead of erroring.
 * Values are only ever used for in-memory filtering, never interpolated
 * into queries.
 */

export const PARAM = {
  generation: 'gen',
  category: 'category',
  inStock: 'instock',
  sort: 'sort',
  page: 'page',
} as const;

const MAX_CATEGORIES = 20;
const MAX_CATEGORY_LENGTH = 80;
const MAX_PAGE = 1000;

export function parseGeneration(value: string | null | undefined): GenerationFilter | null {
  if (!value) return null;
  const upper = value.toUpperCase();
  if (upper === 'ALL') return 'all';
  return (GENERATIONS as readonly string[]).includes(upper) ? (upper as Generation) : null;
}

function parseSort(value: string | null): Sort {
  return value && (SORTS as readonly string[]).includes(value) ? (value as Sort) : 'featured';
}

function parsePage(value: string | null): number {
  const n = Number.parseInt(value ?? '', 10);
  return Number.isFinite(n) && n >= 1 ? Math.min(n, MAX_PAGE) : 1;
}

export function parseCatalogQuery(
  params: URLSearchParams,
  fallbackGeneration: GenerationFilter = 'all',
): CatalogQuery {
  const categories = Array.from(
    new Set(
      params
        .getAll(PARAM.category)
        .map((c) => c.trim())
        .filter((c) => c.length > 0 && c.length <= MAX_CATEGORY_LENGTH),
    ),
  ).slice(0, MAX_CATEGORIES);

  return {
    generation: parseGeneration(params.get(PARAM.generation)) ?? fallbackGeneration,
    categories,
    inStockOnly: params.get(PARAM.inStock) === '1',
    sort: parseSort(params.get(PARAM.sort)),
    page: parsePage(params.get(PARAM.page)),
  };
}

/**
 * Serializes a query, omitting defaults so URLs stay short. The generation
 * is always written, `all` included: the visit remembers the last choice
 * (see loader.server.ts), so a URL without `gen` means "use the remembered
 * one", and switching back to all generations must be explicit.
 */
export function catalogSearch(query: Partial<CatalogQuery>): string {
  const params = new URLSearchParams();
  if (query.generation) {
    params.set(PARAM.generation, query.generation.toLowerCase());
  }
  for (const c of query.categories ?? []) params.append(PARAM.category, c);
  if (query.inStockOnly) params.set(PARAM.inStock, '1');
  if (query.sort && query.sort !== 'featured') params.set(PARAM.sort, query.sort);
  if (query.page && query.page > 1) params.set(PARAM.page, String(query.page));
  const s = params.toString();
  return s ? `?${s}` : '';
}
