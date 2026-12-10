---
version: 1
slug: "collections"
primary_target: "collections"
related_targets: []
---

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
- The roll ran degraded (no network to impeccable.style), with no challengers and no quality-bar boards. It printed the reference seed:6b109e090d09fd3b, but because the roll service was unreachable, `concept-seed --check-seed` cannot corroborate it on this machine (it answers SEED UNKNOWN). Treat the reference as unverified.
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
- Framework: Hydrogen (decided at build start; see PRODUCT.md).
- Generation fit: product metafield `fitment.generation` (ZC6, ZD8), exposed to the Storefront API by the store owner.
- Currency and payment methods: open (see PRODUCT.md).
- Supplier stays invisible everywhere: HTML, image URLs, API responses.
- Accessibility: WCAG 2.2 AA; filters and the generation switch are keyboard-operable.

## Direction contract

THESIS: The category standard for a model-specific parts store, executed at the finish of the best Shopify brands. One idea the page owns: generation fit is a first-class filter and a visible fact on every tile, never buried in a description. It refuses the dark carbon-fibre, red-italic "tuner" look that the category defaults to.

OWN-WORLD: White ground, cool near-black ink, hairline neutral rules, photos on white. Colour only does jobs: ink for primary actions and the selected generation, green for "fits your car", red for sale prices, amber for out of stock. The type is Archivo (self-hosted variable), with the semi-expanded width for headings and the normal width for UI, and tabular numerals for prices. Square-cornered controls with a 4px radius only on inputs; no shadows except the open filter drawer.

STORY: A BRZ owner from Google sees immediately that this store is only for their car. They set their generation once, narrow by category, scan photo, price and fit, and open a product.

FIRST VIEWPORT: Header (store name left, search centre, cart right) above a category row. Below that, the page title with a result count, and a two-option generation switch as the most prominent control. On desktop, a left filter rail (category, availability) beside a 3–4 column grid, with the sort select above the grid. On mobile, a 2-column grid with a sticky Filters + Sort bar opening a drawer.

FORM: Standing exit (category canon), user choice over the rolled hand; seed:6b109e090d09fd3b (printed by a degraded roll; unverifiable, see Selected direction).

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
