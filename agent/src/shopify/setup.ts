import type { AdminClient, UserError } from './admin.ts';

/**
 * Metafield definitions the agent and storefront rely on.
 * - fitment.* and shipping.estimate: readable by the Storefront API (the catalog filters on them).
 * - $app:supplier.*: app-owned, not exposed to the Storefront API. `ref` has unique values
 *   so productSet can upsert by it.
 */
const DEFINITIONS = [
  {
    namespace: 'fitment',
    key: 'generation',
    name: 'Fitment generation',
    type: 'list.single_line_text_field',
    ownerType: 'PRODUCT',
    access: { storefront: 'PUBLIC_READ' },
    validations: [{ name: 'choices', value: JSON.stringify(['ZC6', 'ZD8']) }],
  },
  {
    namespace: 'fitment',
    key: 'models',
    name: 'Fitment models',
    type: 'list.single_line_text_field',
    ownerType: 'PRODUCT',
    access: { storefront: 'PUBLIC_READ' },
  },
  {
    namespace: 'shipping',
    key: 'estimate',
    name: 'Delivery estimate by country',
    type: 'json',
    ownerType: 'PRODUCT',
    access: { storefront: 'PUBLIC_READ' },
  },
  {
    namespace: '$app:supplier',
    key: 'ref',
    name: 'Supplier reference',
    type: 'single_line_text_field',
    ownerType: 'PRODUCT',
    capabilities: { uniqueValues: { enabled: true } },
  },
  {
    namespace: '$app:supplier',
    key: 'data',
    name: 'Supplier data',
    type: 'json',
    ownerType: 'PRODUCT',
  },
];

const CREATE = `#graphql
mutation AgentDefinitionCreate($definition: MetafieldDefinitionInput!) {
  metafieldDefinitionCreate(definition: $definition) {
    createdDefinition { id namespace key }
    userErrors { field message code }
  }
}`;

export async function ensureDefinitions(client: AdminClient): Promise<string[]> {
  const out: string[] = [];
  for (const definition of DEFINITIONS) {
    const label = `${definition.namespace}.${definition.key}`;
    const data = await client.request<{
      metafieldDefinitionCreate: { createdDefinition: { id: string } | null; userErrors: UserError[] };
    }>(CREATE, { definition });
    const errs = data.metafieldDefinitionCreate.userErrors;
    if (!errs.length) out.push(`${label}: created`);
    else if (errs.some((e) => e.code === 'TAKEN')) out.push(`${label}: already exists (check its storefront access in Settings → Custom data)`);
    else throw new Error(`${label}: ${errs.map((e) => e.message).join('; ')}`);
  }
  return out;
}
