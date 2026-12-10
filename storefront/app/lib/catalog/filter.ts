import type {
  CatalogProduct,
  CatalogQuery,
  CatalogResult,
  Facet,
  GenerationFilter,
} from './types';
import {GENERATIONS} from './types';

export const PAGE_SIZE = 24;

/**
 * The single place where catalog filtering, faceting, sorting and paging
 * happen. Both the Shopify and the demo source feed normalized products in.
 */

function matchesGeneration(p: CatalogProduct, g: GenerationFilter) {
  return g === 'all' || p.generations.includes(g);
}

function matchesCategory(p: CatalogProduct, categories: string[]) {
  return categories.length === 0 || (p.category !== null && categories.includes(p.category));
}

function matchesStock(p: CatalogProduct, inStockOnly: boolean) {
  return !inStockOnly || p.available;
}

function sortProducts(products: CatalogProduct[], sort: CatalogQuery['sort']) {
  // `featured` keeps the source order (Shopify collection order).
  if (sort === 'featured') return products;
  const sorted = [...products];
  const price = (p: CatalogProduct) => Number.parseFloat(p.price.amount);
  switch (sort) {
    case 'price-asc':
      return sorted.sort((a, b) => price(a) - price(b));
    case 'price-desc':
      return sorted.sort((a, b) => price(b) - price(a));
    case 'newest':
      return sorted.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  }
}

export function applyCatalogQuery(all: CatalogProduct[], q: CatalogQuery): CatalogResult {
  // Each facet counts products matching every *other* filter, so a count
  // always tells the visitor what they would get by picking that option.
  const forCategoryFacet = all.filter(
    (p) => matchesGeneration(p, q.generation) && matchesStock(p, q.inStockOnly),
  );
  const forGenerationFacet = all.filter(
    (p) => matchesCategory(p, q.categories) && matchesStock(p, q.inStockOnly),
  );

  const counts = new Map<string, number>();
  for (const p of forCategoryFacet) {
    if (p.category) counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
  }
  // Keep selected categories visible even when their count drops to 0.
  for (const c of q.categories) if (!counts.has(c)) counts.set(c, 0);
  const categoryFacets: Facet[] = [...counts.entries()]
    .map(([value, count]) => ({value, count}))
    .sort((a, b) => a.value.localeCompare(b.value));

  const generationCounts = {all: forGenerationFacet.length} as CatalogResult['generationCounts'];
  for (const g of GENERATIONS) {
    generationCounts[g] = forGenerationFacet.filter((p) => p.generations.includes(g)).length;
  }

  const filtered = sortProducts(
    forCategoryFacet.filter((p) => matchesCategory(p, q.categories)),
    q.sort,
  );

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const page = Math.min(q.page, pageCount);
  const start = (page - 1) * PAGE_SIZE;

  return {
    products: filtered.slice(start, start + PAGE_SIZE),
    total: filtered.length,
    sourceTotal: all.length,
    page,
    pageCount,
    categoryFacets,
    generationCounts,
  };
}
