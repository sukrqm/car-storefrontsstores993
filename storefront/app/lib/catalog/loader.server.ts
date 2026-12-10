import {redirect, type RouterContextProvider} from 'react-router';
import {applyCatalogQuery} from './filter';
import {PARAM, parseCatalogQuery, parseGeneration} from './params';
import {loadCatalogSource} from './source.server';

const SESSION_KEY = 'catalog.generation';

/**
 * Shared loader for /collections/all and /collections/:handle.
 *
 * Generation persistence: the last explicit `gen` is kept in the session
 * cookie for the visit. A URL without `gen` is redirected to carry the
 * remembered value, so what the page shows always matches its URL.
 * Visitors without the cookie (search engines, first visits) get no redirect.
 */
export async function loadCatalogPage({
  context,
  request,
  handle,
}: {
  context: Readonly<RouterContextProvider>;
  request: Request;
  handle: string | null;
}) {
  const url = new URL(request.url);
  const urlGeneration = parseGeneration(url.searchParams.get(PARAM.generation));
  const remembered = parseGeneration(context.session.get(SESSION_KEY) as string | undefined);

  if (urlGeneration) {
    if (urlGeneration !== remembered) context.session.set(SESSION_KEY, urlGeneration);
  } else if (remembered && remembered !== 'all') {
    url.searchParams.set(PARAM.generation, remembered.toLowerCase());
    throw redirect(`${url.pathname}${url.search}`, 302);
  }

  const source = await loadCatalogSource({
    storefront: context.storefront,
    env: context.env,
    handle,
  });
  if (source.kind === 'not-found') {
    throw new Response('Collection not found', {status: 404});
  }

  const query = parseCatalogQuery(url.searchParams);
  // A single selected category reads as a place (the category row marks it
  // current), so the title follows it.
  const single = query.categories.length === 1 ? query.categories[0] : null;
  return {
    title: single
      ? handle === null
        ? `BRZ ${single} parts`
        : `${source.title}: ${single}`
      : source.title,
    description: source.description,
    isDemo: source.kind === 'demo',
    collectionId: source.kind === 'shopify' ? source.collectionId : null,
    basePath: url.pathname,
    query,
    result: applyCatalogQuery(source.products, query),
  };
}
