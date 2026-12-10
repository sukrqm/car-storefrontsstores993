# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Delegated, partly decided:

- **Commerce engine: hosted (Shopify-class).** Confirmed by the user. Payments, orders, tax and checkout belong to the hosted engine, never custom code. This keeps card data and PCI scope off our servers.
- **Storefronts: one shared codebase, configured per site** (catalog filter, brand, domain). This is a recommendation and not yet confirmed. The framework is still open and gets chosen at the first build, once the engine's headless API and the multi-storefront model are verified.

## Users

Consumers anywhere in the world who are buying accessories for their own car. They come with a specific car or brand in mind. Some want parts for one exact model, some want parts for their manufacturer, and some are browsing generally.

## Product Purpose

A network of separate English-language online stores that sell car accessories, operated as dropshipping. Suppliers ship orders directly from China. Each storefront serves one audience:

- **Model-specific sites:** one per model (example: Subaru BRZ).
- **Manufacturer sites:** one per brand (example: Subaru).
- **All-in-one site:** the full range.

Success: a shopper on any one site trusts that site enough to buy from it.

## Positioning

The difference is focus. A shopper who owns a BRZ lands on a store that sells only BRZ parts. That is a smaller, surer choice than searching a general marketplace. The manufacturer and all-in-one sites trade some of that focus for range.

## Operating Context

- Fulfilment is dropshipping: orders are routed to suppliers, who ship from China.
- The storefronts can share one catalog that links to supplier products. Each site shows its own slice of it.
- Shoppers pay from anywhere in the world. The sites are in English only.

## Capabilities and Constraints

- **Supplier links stay invisible to shoppers.** No storefront may reveal supplier names, supplier URLs, supplier product IDs or images with the supplier's watermark. That covers pages, page source, API responses, image URLs, order emails and tracking pages. Treat it as a data-flow rule enforced on the server, not a cosmetic one.
- **Shipping facts must be truthful.** The supplier stays hidden, but the shipping origin and delivery times must be honest and visible before purchase. Consumer-protection rules for distance selling (for example the US FTC mail-order rule and EU distance-selling law) and card-network chargeback rules apply. Hiding the supplier is permitted; misleading people about delivery is not.
- **Open: can shoppers tell the storefronts are related?** It is undecided whether they may notice that the stores share an owner, for example through shared policies, checkout, support email or legal entity. This decision shapes the hosted-engine setup (one store with several channels, or several stores).
- **Open:** whether currency is shown in the shopper's own currency or one base currency; which payment methods; tax handling across regions; returns policy given shipping from China; the list of launch sites and their domains; where fitment data (make, model, year) comes from.
- **Storefront stack (decided for the first build):** Hydrogen on the Shopify Storefront API. Vehicle-generation fit lives in a product metafield `fitment.generation` (values `ZC6`, `ZD8`), which must be exposed to the Storefront API. The storefront never queries `product.vendor`, which the Storefront API makes public, and imports must not put supplier names in it.
- **Store state (2026-12-10):** the Shopify store has no products and no payment methods configured. Storefront work runs in a demo mode with synthetic products. These are visibly labelled, switched off by default, and never shown in production.
- **Planned, not built: catalog agent.** An automated assistant that maintains the product list, researches suppliers and prepares product photos on a white background. Constraints: it edits only photos the operator has rights to; it never removes watermarks or attribution, since US DMCA §1202 prohibits that; supplier identity never reaches the storefront; it needs Admin API access, supplied through a credential store, never chat.
- **Terms:** a "storefront" or "site" is one customer-facing store. The "catalog" is the shared product directory behind them.

## Evidence on Hand

None yet: no brand names, logos, product data, photos, reviews or sales history. Future work must not invent testimonials, review counts, ratings, "in stock" counts, delivery promises or customer numbers.

## Product Principles

1. **Each site is complete on its own.** A shopper on the BRZ store should never need the all-in-one store to finish buying.
2. **Win on focus.** A narrower site shows fewer, more certain products, not the full catalog with a filter applied.
3. **Earn trust with truth.** Shipping origin, delivery time and returns are stated plainly. The supplier relationship is private; the shopper's expectations are not.
4. **One system, many faces.** Catalog, checkout and operations stay shared. Only what the shopper sees changes per site.
