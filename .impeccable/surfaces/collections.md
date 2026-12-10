---
version: 1
slug: "collections"
primary_target: "collections"
related_targets: []
---

# Surface brief: BRZ store catalog (collections)

Site: BRZ model-specific storefront only. Other storefronts decide their own surfaces.

## Job and audience

- Mode: Operate.
- A BRZ owner arrives from a Google search for a specific part (e.g. "BRZ rear spoiler") and lands on the catalog or a category page.
- They know what they want. They need to confirm fit fast and move to the product.

## Outcome and proof

- Success: they open a product page and buy in the same visit.
- No add-to-cart in the listing; purchase always goes through the product page (user decision).
- Product-specific truth: every item is for the BRZ, and generation fit is shown per product.
- No reviews, ratings, sales counts or stock-scarcity claims exist. Do not render any, not even as placeholders that read as real.

## Selected direction

- Standing exit: the category standard, played straight and executed at full fidelity, without irony or smuggled quirk. User chose it over the rolled directions.
- The roll ran degraded (no network to impeccable.style): seed:6b109e090d09fd3b, no challengers.
- Craft bar (named by the user; not yet reviewed by the agent): mx5things, mikstoreph, strong Shopify brands (Allbirds, Gymshark). Match their finish, never their look.
- Applies to the BRZ catalog only; not a network-wide brand commitment.

## Scope and boundaries

- In: all-products listing and category pages (categories come from real Shopify data).
- Out: product page, cart, home page (later surfaces).
- Anti-goals: fake urgency, invented reviews or ratings, "fast shipping" promises, any leak of supplier names, URLs or IDs.

## States and ranges

- 0–50 products at launch, hundreds later; the grid must hold 3 or 300.
- Empty category; empty filter result with a reset; loading; Shopify API error.
- Product without a photo; long title; sale (compare-at price); out of stock.

## Interaction and layout

- Header: store name, search, cart; categories below it.
- Generation switch: 1st gen (ZC6, 2013–2020) / 2nd gen (ZD8, 2022+); verify years against catalog data. Persists for the visit; each product tile shows which generation it fits.
- Filters in a left rail on desktop, a drawer on mobile. Sort and result count above the grid.
- Tile: photo, title, price, generation fit. Delivery window optional on tiles, required on the product page.
- Mobile first. Every filter state has its own URL (shareable and indexable).

## Constraints and open decisions

- Shopify Storefront API (user decision). Needs the user's Shopify store and a Storefront API token, supplied through the secure credential form, never chat.
- Framework not chosen (Hydrogen or Next.js); decide at the start of the build.
- Where generation fit lives in Shopify (tag, metafield or collection): undecided; the switch depends on it.
- Currency and payment methods: open (see PRODUCT.md).
- Supplier stays invisible everywhere: HTML, image URLs, API responses.
- Accessibility: WCAG 2.2 AA; filters and the generation switch are keyboard-operable.
- No direction contract yet: the build writes it before code, per new-work.
