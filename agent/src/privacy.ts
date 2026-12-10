/**
 * Supplier invisibility gate (PRODUCT.md: shoppers never see the supplier link).
 * Every field that the Storefront API can return is checked before any write.
 * Private data lives only in the `$app:supplier` metafield namespace, which the
 * Storefront API does not expose.
 */

export interface PublicFields {
  title: string;
  descriptionHtml: string;
  handle: string;
  vendor: string;
  productType: string;
  tags: string[];
  skus: string[];
  imageAlts: string[];
  imageFilenames: string[];
}

const SUPPLIER_MARKERS = [
  /cj\s*dropshipping/i,
  /\bcjdrop/i,
  /\bcj[-_ ]?\d{4,}/i,
  /aliexpress/i,
  /alibaba/i,
  /\b1688\b/,
  /\btaobao\b/i,
  /\btemu\b/i,
  /https?:\/\//i, // no outbound links at all in public copy
];

export function findSupplierLeaks(f: PublicFields, secrets: string[]): string[] {
  const fields: [string, string][] = [
    ['title', f.title],
    ['descriptionHtml', f.descriptionHtml],
    ['handle', f.handle],
    ['vendor', f.vendor],
    ['productType', f.productType],
    ...f.tags.map((t, i): [string, string] => [`tags[${i}]`, t]),
    ...f.skus.map((t, i): [string, string] => [`skus[${i}]`, t]),
    ...f.imageAlts.map((t, i): [string, string] => [`imageAlts[${i}]`, t]),
    ...f.imageFilenames.map((t, i): [string, string] => [`imageFilenames[${i}]`, t]),
  ];
  const needles = secrets.filter((s) => s.length >= 4).map((s) => s.toLowerCase());
  const leaks: string[] = [];
  for (const [name, value] of fields) {
    const v = value.toLowerCase();
    for (const re of SUPPLIER_MARKERS) if (re.test(value)) leaks.push(`${name} matches ${re}`);
    for (const n of needles) if (v.includes(n)) leaks.push(`${name} contains a supplier identifier`);
  }
  return leaks;
}
