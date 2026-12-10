import type {Storefront} from '@shopify/hydrogen';
import type {CatalogProductFragment} from 'storefrontapi.generated';
import {DEMO_PRODUCTS} from './demo.server';
import {GENERATIONS, type CatalogProduct, type Generation} from './types';

/**
 * Loads every product of a collection (or the whole store) as normalized
 * CatalogProducts. Filtering happens afterwards in ./filter.ts.
 *
 * Known limit: one request of up to MAX_PRODUCTS. That fits the launch
 * catalog (0–50 products); past it, move filtering to Shopify's collection
 * `filters` argument (needs the Search & Discovery app) and paginate there.
 */
export const MAX_PRODUCTS = 250;

export function isDemoCatalog(env: Env) {
  return env.DEMO_CATALOG === 'true';
}

export type CatalogSource =
  | {kind: 'demo'; title: string; description: string; products: CatalogProduct[]}
  | {
      kind: 'shopify';
      /** Shopify collection GID, for analytics; null for the all-products view. */
      collectionId: string | null;
      title: string;
      description: string;
      products: CatalogProduct[];
    }
  | {kind: 'not-found'};

export async function loadCatalogSource({
  storefront,
  env,
  handle,
}: {
  storefront: Storefront;
  env: Env;
  /** null = every product in the store. */
  handle: string | null;
}): Promise<CatalogSource> {
  if (isDemoCatalog(env)) {
    if (handle !== null) return {kind: 'not-found'};
    return {kind: 'demo', title: 'All BRZ parts', description: '', products: DEMO_PRODUCTS};
  }

  if (handle === null) {
    const {products} = await storefront.query(ALL_PRODUCTS_QUERY, {
      variables: {first: MAX_PRODUCTS},
      cache: storefront.CacheShort(),
    });
    return {
      kind: 'shopify',
      collectionId: null,
      title: 'All BRZ parts',
      description: '',
      products: products.nodes.map(normalize),
    };
  }

  const {collection} = await storefront.query(COLLECTION_PRODUCTS_QUERY, {
    variables: {handle, first: MAX_PRODUCTS},
    cache: storefront.CacheShort(),
  });
  if (!collection) return {kind: 'not-found'};
  return {
    kind: 'shopify',
    collectionId: collection.id,
    title: collection.title,
    description: collection.description,
    products: collection.products.nodes.map(normalize),
  };
}

function parseGenerations(field: CatalogProductFragment['fitment']): Generation[] {
  if (!field?.value) return [];
  let raw: unknown = field.value;
  if (field.type.startsWith('list.')) {
    try {
      raw = JSON.parse(field.value);
    } catch {
      return [];
    }
  }
  const values = Array.isArray(raw) ? raw : [raw];
  const valid = values
    .filter((v): v is string => typeof v === 'string')
    .map((v) => v.trim().toUpperCase())
    .filter((v): v is Generation => (GENERATIONS as readonly string[]).includes(v));
  return [...new Set(valid)];
}

function normalize(p: CatalogProductFragment): CatalogProduct {
  const price = p.priceRange.minVariantPrice;
  const compare = p.compareAtPriceRange.minVariantPrice;
  const onSale = Number.parseFloat(compare.amount) > Number.parseFloat(price.amount);
  return {
    id: p.id,
    handle: p.handle,
    title: p.title,
    category: p.productType.trim() || null,
    image: p.featuredImage
      ? {
          url: p.featuredImage.url,
          altText: p.featuredImage.altText ?? null,
          width: p.featuredImage.width ?? null,
          height: p.featuredImage.height ?? null,
        }
      : null,
    price: {amount: price.amount, currencyCode: price.currencyCode},
    compareAtPrice: onSale ? {amount: compare.amount, currencyCode: compare.currencyCode} : null,
    available: p.availableForSale,
    generations: parseGenerations(p.fitment),
    publishedAt: p.publishedAt,
  };
}

// No `vendor` field on purpose: it is public in the Storefront API and may
// carry a supplier name.
const CATALOG_PRODUCT_FRAGMENT = `#graphql
  fragment CatalogProduct on Product {
    id
    handle
    title
    productType
    availableForSale
    publishedAt
    featuredImage {
      url
      altText
      width
      height
    }
    priceRange {
      minVariantPrice {
        amount
        currencyCode
      }
    }
    compareAtPriceRange {
      minVariantPrice {
        amount
        currencyCode
      }
    }
    fitment: metafield(namespace: "fitment", key: "generation") {
      value
      type
    }
  }
` as const;

const ALL_PRODUCTS_QUERY = `#graphql
  ${CATALOG_PRODUCT_FRAGMENT}
  query CatalogAllProducts(
    $first: Int!
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    products(first: $first) {
      nodes {
        ...CatalogProduct
      }
    }
  }
` as const;

const COLLECTION_PRODUCTS_QUERY = `#graphql
  ${CATALOG_PRODUCT_FRAGMENT}
  query CatalogCollectionProducts(
    $handle: String!
    $first: Int!
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    collection(handle: $handle) {
      id
      title
      description
      products(first: $first) {
        nodes {
          ...CatalogProduct
        }
      }
    }
  }
` as const;
