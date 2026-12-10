import {useLoaderData, useRouteError, isRouteErrorResponse} from 'react-router';
import {Analytics} from '@shopify/hydrogen';
import type {Route} from './+types/collections.$handle';
import {CatalogError, CatalogPage} from '~/components/catalog/CatalogPage';
import {loadCatalogPage} from '~/lib/catalog/loader.server';

export const meta: Route.MetaFunction = ({data}) => [
  {title: data ? `${data.title}` : 'Parts'},
  {name: 'description', content: data?.description || `${data?.title ?? 'Parts'} for the Subaru BRZ.`},
];

export async function loader({context, request, params}: Route.LoaderArgs) {
  return loadCatalogPage({context, request, handle: params.handle});
}

export default function Collection() {
  const data = useLoaderData<typeof loader>();
  return (
    <>
      <CatalogPage {...data} />
      {data.collectionId && (
        <Analytics.CollectionView
          data={{collection: {id: data.collectionId, handle: data.basePath.split('/').pop() ?? ''}}}
        />
      )}
    </>
  );
}

export function ErrorBoundary() {
  const error = useRouteError();
  return <CatalogError status={isRouteErrorResponse(error) ? error.status : undefined} />;
}
