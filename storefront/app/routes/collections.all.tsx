import {useLoaderData, useRouteError, isRouteErrorResponse} from 'react-router';
import type {Route} from './+types/collections.all';
import {CatalogError, CatalogPage} from '~/components/catalog/CatalogPage';
import {loadCatalogPage} from '~/lib/catalog/loader.server';

export const meta: Route.MetaFunction = ({data}) => [
  {title: data ? `${data.title}` : 'Parts'},
  {name: 'description', content: 'Accessories and parts for the Subaru BRZ, filtered by generation.'},
];

export async function loader({context, request}: Route.LoaderArgs) {
  return loadCatalogPage({context, request, handle: null});
}

export default function AllProducts() {
  return <CatalogPage {...useLoaderData<typeof loader>()} />;
}

export function ErrorBoundary() {
  const error = useRouteError();
  return <CatalogError status={isRouteErrorResponse(error) ? error.status : undefined} />;
}
