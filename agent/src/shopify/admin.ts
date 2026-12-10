/**
 * Minimal Shopify Admin GraphQL client. The token is read from the environment only
 * and is sent only to the configured *.myshopify.com host.
 *
 * NOTE: the mutations in this folder target Admin API 2026-04 and have NOT yet been run
 * against a live store (no Admin token was available while writing them). The first run
 * with a token must be `setup` followed by `import --limit 1`.
 */

export class AdminApiError extends Error {
  constructor(message: string, readonly details?: unknown) {
    super(message);
  }
}

export class AdminClient {
  private readonly url: string;

  constructor(private readonly shop: string, private readonly token: string, apiVersion: string) {
    if (!/^[a-z0-9][a-z0-9-]*\.myshopify\.com$/.test(shop)) {
      throw new Error('SHOPIFY_STORE_DOMAIN must be the bare *.myshopify.com host');
    }
    this.url = `https://${shop}/admin/api/${apiVersion}/graphql.json`;
  }

  async request<T>(query: string, variables: Record<string, unknown> = {}, attempt = 0): Promise<T> {
    const res = await fetch(this.url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': this.token },
      body: JSON.stringify({ query, variables }),
    });

    if ((res.status === 429 || res.status >= 500) && attempt < 4) {
      await sleep(1000 * 2 ** attempt);
      return this.request(query, variables, attempt + 1);
    }
    if (!res.ok) throw new AdminApiError(`Admin API HTTP ${res.status}`, await res.text().catch(() => ''));

    const body = (await res.json()) as { data?: T; errors?: { message: string; extensions?: { code?: string } }[] };
    if (body.errors?.some((e) => e.extensions?.code === 'THROTTLED') && attempt < 4) {
      await sleep(1000 * 2 ** attempt);
      return this.request(query, variables, attempt + 1);
    }
    if (body.errors?.length) throw new AdminApiError('Admin API GraphQL error', body.errors);
    if (!body.data) throw new AdminApiError('Admin API returned no data');
    return body.data;
  }
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

export interface UserError {
  field?: string[] | null;
  message: string;
  code?: string | null;
}
