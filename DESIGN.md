---
name: BRZ Parts Storefront
description: The category-standard parts store, played straight; white ground, cool ink, colour only where it carries meaning.
colors:
  ink: "oklch(0.2 0.012 255)"
  ink-hover: "oklch(0.32 0.014 255)"
  ink-2: "oklch(0.4 0.012 255)"
  ink-3: "oklch(0.5 0.01 255)"
  rule-strong: "oklch(0.78 0.008 255)"
  rule: "oklch(0.9 0.005 255)"
  surface-2: "oklch(0.97 0.003 255)"
  surface: "oklch(1 0 0)"
  fit: "oklch(0.46 0.12 152)"
  sale: "oklch(0.5 0.19 27)"
  stock-bg: "oklch(0.95 0.05 85)"
  stock-ink: "oklch(0.4 0.08 65)"
  note-bg: "oklch(0.97 0.03 90)"
  note-rule: "oklch(0.86 0.07 88)"
typography:
  display:
    fontFamily: "'Archivo Variable', system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "clamp(1.75rem, 1.25rem + 1.8vw, 2.5rem)"
    fontWeight: 720
    lineHeight: 1.1
    letterSpacing: "-0.02em"
    fontVariation: "'wdth' 112"
  headline:
    fontFamily: "'Archivo Variable', system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "1.375rem"
    fontWeight: 700
    lineHeight: 1.2
    fontVariation: "'wdth' 112"
  wordmark:
    fontFamily: "'Archivo Variable', system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 750
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 112"
  title:
    fontFamily: "'Archivo Variable', system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 500
    lineHeight: 1.35
  body:
    fontFamily: "'Archivo Variable', system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.4
  ui:
    fontFamily: "'Archivo Variable', system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
  price:
    fontFamily: "'Archivo Variable', system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 650
    fontFeature: "'tnum'"
  caption:
    fontFamily: "'Archivo Variable', system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
  label:
    fontFamily: "'Archivo Variable', system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "0.75rem"
    fontWeight: 650
rounded:
  none: "0px"
  input: "4px"
spacing:
  xxs: "0.25rem"
  xs: "0.5rem"
  sm: "0.75rem"
  md: "1rem"
  lg: "1.5rem"
  xl: "2rem"
  2xl: "3rem"
  3xl: "4rem"
  gutter: "clamp(1rem, 4vw, 2.5rem)"
  target: "2.75rem"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.surface}"
    typography: "{typography.ui}"
    rounded: "{rounded.none}"
    padding: "0 1.125rem"
    height: "2.75rem"
  button-primary-hover:
    backgroundColor: "{colors.ink-hover}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.ui}"
    rounded: "{rounded.none}"
    padding: "0 1.125rem"
    height: "2.75rem"
  button-secondary-hover:
    backgroundColor: "{colors.surface-2}"
  icon-button:
    textColor: "{colors.ink}"
    size: "2.75rem"
  icon-button-hover:
    backgroundColor: "{colors.surface-2}"
  generation-option:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "0.5rem 0.875rem"
  generation-option-selected:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.surface}"
  category-link:
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "0 0.875rem"
    height: "2.25rem"
  category-link-selected:
    textColor: "{colors.ink}"
    typography: "700 weight; 2px ink outline (1px ink border + 1px inset ink ring)"
  select:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.input}"
    padding: "0 2.25rem 0 0.75rem"
    height: "2.75rem"
  tile-media:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.none}"
  tile-nophoto:
    backgroundColor: "{colors.surface-2}"
    textColor: "{colors.ink-3}"
    typography: "{typography.caption}"
  stock-badge:
    backgroundColor: "{colors.stock-bg}"
    textColor: "{colors.stock-ink}"
    typography: "{typography.label}"
    padding: "0.1875rem 0.5rem"
  count-badge:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.surface}"
    typography: "{typography.label}"
    height: "1.375rem"
  demo-notice:
    backgroundColor: "{colors.note-bg}"
    textColor: "{colors.ink}"
    padding: "0.625rem 0.875rem"
---

# Design System: BRZ Parts Storefront

## Overview

**Creative North Star: "The Parts Counter, Well Lit"**

This is the category standard for a model-specific parts store, executed at the finish of a good Shopify brand and played straight. A white ground, cool near-black ink, hairline neutral rules and product photos on white. Nothing is decorative: the page is a catalog a shopper operates, scanning photo, price and fit across a dense grid and narrowing with filters and a generation switch. Density is retail-normal, not airy: a 2-column grid on phones, 3 to 4 columns on wide screens, with a filter rail beside it.

Colour does jobs and nothing else. Ink carries primary actions, selected states and counts. Green means "fits your car", red means a sale price, amber means sold out, and a pale yellow note marks demo content. Everything else is a grey step of the same cool ink. The system deliberately refuses the category's dark carbon-fibre, red-italic "tuner" look.

Type is one family, Archivo (self-hosted variable). Headings and the wordmark use its semi-expanded width; UI and body use the normal width. Numbers that get compared, prices and counts, are always tabular.

**Key Characteristics:**
- White ground, cool near-black ink, 1px neutral hairlines as the only structure.
- Square corners everywhere except the 4px select input.
- Flat: the open filter drawer is the only surface with a shadow.
- Colour is semantic only: fit, sale, stock, demo.
- Archivo variable, semi-expanded (112% width) for headings, tabular numerals for prices and counts.
- 44px (2.75rem) minimum touch target on every narrow-screen control.

## Colors

A cool, near-monochrome ink-and-paper palette with four small semantic accents, all authored in OKLCH on hue 255 for the neutrals.

### Primary
- **Cool Ink**: text, primary button fill, selected generation option, selected category chip outline, count badges, focus ring and form `accent-color`. It is both the text colour and the only "brand" colour.
- **Ink Lifted**: hover fill for the primary button only.

### Neutral
- **Slate Ink** (ink-2): secondary text: descriptions, result count, generation years, fit line when no generation is selected, pagination status.
- **Muted Slate** (ink-3): tertiary text: filter counts, struck-through "was" price, "Fit not specified", the no-photo placeholder.
- **Firm Hairline** (rule-strong): select border, hover border on tile media, hovered category underline on desktop.
- **Hairline** (rule): header and section dividers, filter group separators, tile media border, mobile category chips.
- **Shelf Grey** (surface-2): hover fill for secondary and icon buttons, no-photo placeholder, sample-image chip.
- **Paper White** (surface): page ground, tile ground, drawer ground, text on ink.

### Semantic accents
- **Fit Green** (fit): the "Fits your 2nd gen" line with its check icon, only when the product matches the selected generation. Also tints `::selection` (oklch(0.88 0.06 152)).
- **Sale Red** (sale): the current price when a compare-at price exists. Never a background.
- **Stock Amber** (stock-bg on stock-ink): the "Sold out" badge pinned top-left on tile media.
- **Note Cream** (note-bg with note-rule border): the demo-catalog notice and the "Sample" price chip. Demo mode only; it never appears in production.

### Named Rules
**The Colour Does Jobs Rule.** Every non-neutral colour means exactly one thing: green is fit, red is sale, amber is out of stock, cream is demo. If a new colour can't name its job in one word, it doesn't ship.

**The Ink Is The Accent Rule.** Selection and primary action are shown with solid ink, not a brand hue. A selected generation and the primary button invert to ink ground with white text; a selected category chip takes a 2px ink outline and bold weight instead, so a row of chips never reads as a row of buttons.

## Typography

**Display Font:** Archivo Variable at 112% width (with system-ui, -apple-system, Segoe UI)
**Body Font:** Archivo Variable at normal width (same fallbacks)

**Character:** One grotesque family doing two jobs: semi-expanded and heavy for headings and the wordmark, so titles read as signage; normal width and medium weights for dense UI. Loaded from `@fontsource-variable/archivo` (standard axes: weight and width).

### Hierarchy
- **Display** (720, clamp(1.75rem → 2.5rem), 1.1, -0.02em, width 112%): the collection title, once per page, balanced wrapping.
- **Headline** (700, 1.375rem, 1.2, width 112%): empty and error state headings. The filter drawer title uses the same width at 1.125rem.
- **Wordmark** (750, 1.0625rem, -0.01em, width 112%): store name in the header.
- **Title** (500, 0.9375rem, 1.35): product names on tiles, clamped to two lines.
- **Body** (400, 1rem, 1.4): descriptions and empty-state copy; descriptions cap at 65ch.
- **UI** (600, 0.9375rem): buttons; filter legends and generation names step up to 650; checked filter labels go to 600.
- **Price** (650, 0.9375rem, tabular): tile prices; the "was" price drops to 400 in Muted Slate.
- **Caption** (400–600, 0.8125rem): fit line, generation years, filter counts, no-photo text.
- **Label** (650, 0.75rem): sold-out badge, count badges; the demo "Sample" chips use 600 at 0.6875rem.

### Named Rules
**The Tabular Numbers Rule.** Prices, result counts, filter counts, generation counts, years and badge counts all set `font-variant-numeric: tabular-nums`. Numbers a shopper compares must align.

**The Two Widths Rule.** Semi-expanded width (112%) is for headings and the wordmark only. UI, prices and body stay at normal width.

## Layout

Content sits in a centred container, max 90rem, with a fluid side gutter (clamp(1rem, 4vw, 2.5rem)) that the header, catalog and drawer all share.

The catalog stacks: category row, optional demo notice, a head band (title left, generation switch right, wrapping below on narrow screens) closed by a hairline, then the body. From 64em the body becomes a two-column grid: a 14.5rem filter rail and the results column, 2.5rem apart; the rail is top-padded 3.75rem so its first group starts on the grid's top line beneath the toolbar. Below 64em the rail disappears into a drawer and the toolbar becomes a sticky two-up row (Filters and Sort, 50/50) under the header, with the result count on its own line beneath.

The product grid is 2 columns by default (1rem column gap), 3 from 40em (1.25rem gap), 4 from 90em; rows are 2rem apart. Tile media is a fixed 1:1 square with images contained, never cropped.

Spacing is rem-based on a quarter-rem step: 0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3 and 4rem recur. Head band padding is 2rem above and 1.5rem below; pagination sits 3rem below the grid; the catalog ends with 4rem.

Breakpoints: 40em (3-column grid; generation switch stops filling width), 48em (desktop header menu), 64em (filter rail, desktop category tabs), 90em (4-column grid).

**The Hit Target Rule.** Every control on narrow screens is at least 2.75rem tall: buttons, icon buttons, the select, header links and filter checkbox rows. Only on 64em+ do filter rows tighten to 2.25rem.

## Elevation & Depth

Flat by construction. Depth comes from 1px hairlines and from inverting to solid ink for selection, never from shadows or tonal stacking. The single exception is the filter drawer on narrow screens, a modal that floats over the page.

### Shadow Vocabulary
- **Drawer** (`box-shadow: 12px 0 40px oklch(0.2 0.012 255 / 0.18)`): the open filter drawer only, with a backdrop of oklch(0.2 0.012 255 / 0.4). Removed when the drawer becomes the static rail on desktop.

### Named Rules
**The One Shadow Rule.** Only a modal surface casts a shadow. Tiles, chips, buttons, notices and the header stay flat; hover is shown with a fill or a firmer hairline.

## Shapes

Square-cornered throughout (0px): buttons, generation switch, category chips, tiles, badges, notice, drawer. The only rounding is the sort select (4px), marking it as a native input. Structure is drawn with 1px borders: hairline (rule) for passive containers, ink for controls that act (secondary button, generation switch). Icons are authored SVG on a 20px grid with a 1.75 stroke and round caps and joins, inheriting `currentColor`.

## Components

### Buttons
Firm, flat, square; the ink outline is the button.
- **Shape:** square (0px), 1px ink border, min-height 2.75rem, 0 × 1.125rem padding, 0.5rem gap for an icon.
- **Primary:** Cool Ink fill, white text, UI type (600, 0.9375rem). Used for the one committing action in a context: "Show N parts" in the drawer, empty-state recovery, error retry.
- **Secondary:** white fill, ink text and ink border. Pagination, Filters trigger, "Show all years".
- **Hover:** primary lifts to Ink Lifted; secondary fills with Shelf Grey. 150ms colour transition on the shared ease-out.
- **Focus:** global 2px ink outline, 2px offset.
- **Icon button:** borderless 2.75rem square, ink glyph; hover fills Shelf Grey. Header menu, search, cart and drawer close.

### Generation Switch (signature)
The most prominent control on the page: "Your BRZ" label above a segmented row of three options (1st gen, 2nd gen, All), each showing name, a tabular part count and a year range.
- **Shape:** one 1px ink frame, options separated by 1px ink dividers, square.
- **Option:** 0.5rem × 0.875rem padding, min-width 8.5rem; name 650 at 0.9375rem, count 500 at 0.75rem at 75% opacity, years in Slate Ink at 0.8125rem.
- **Selected** (`aria-current`): solid ink ground, white text, years lightened to oklch(0.86 0.008 255).
- **Hover:** Shelf Grey fill.
- **Narrow:** below 40em it fills the width and options share it equally.

### Category Row
Navigation by category, two forms of the same component.
- **Mobile:** a horizontally scrolling row of square chips (2.25rem tall, 1px hairline border, 550 at 0.875rem); hover firms the border to ink; current page takes a 2px ink outline (border plus inset ring) and 700 weight, no fill.
- **Desktop (64em+):** borderless tabs 3rem tall, 1.75rem apart, with a 2px underline: transparent at rest, Firm Hairline on hover, ink when current.

### Product Tile
Photo, name, price, fit: in that order, nothing else.
- **Media:** 1:1 square, white ground, 1px hairline border that firms on hover; image contained.
- **No photo:** Shelf Grey square with the no-photo icon and "Photo coming soon" in Muted Slate.
- **Title:** two-line clamp, underlined on hover.
- **Price:** tabular 650; on sale the current price is Sale Red and the compare-at price follows struck through in Muted Slate.
- **Fit line:** caption size with a 1rem check icon. Fit Green and 600 when the product matches the selected generation; Slate Ink naming the fitting generation(s) otherwise; Muted Slate "Fit not specified" when unknown.
- **Sold out:** Stock Amber badge pinned 0.5rem from the media's top-left corner.
- **Loading:** the whole grid fades to 45% opacity and stops taking pointer input while results update.

### Inputs / Fields
- **Sort select:** native select with appearance removed, 2.75rem tall, 1px Firm Hairline border, 4px radius, white ground, an authored chevron at the right; border goes to ink on hover.
- **Checkboxes:** native, 1.125rem, tinted by `accent-color: ink`. Each sits in a full-width row (checkbox, label, tabular count in Muted Slate); a checked row's label goes to 600.
- **Filter groups:** fieldsets with a 650 legend, separated by hairlines and 1.25rem spacing.

### Filter Drawer
A native `<dialog>`: a modal drawer from the left on narrow screens (min(22rem, 88vw), full height, head and sticky foot separated by hairlines, primary "Show N parts" button full-width in the foot), and the same element rendered in place as the static filter rail on 64em+. Opens with a 260ms slide-and-fade from 24px left.

### Header
Skeleton header restyled: wordmark left, menu centre, actions right on one line, closed by a hairline. Text links underline on hover and when active. Search, menu and cart are authored icon buttons; the cart count is a square ink badge (1.125rem, 0.6875rem tabular 650) pinned to the bag's top-right.

### Demo Labels (demo mode only)
The cream notice above the catalog ("Demo catalog. ...") and the small cream "Sample" chip after each sample price, plus a Shelf Grey "Sample image" chip at the media's bottom-left. They exist so synthetic data is never mistaken for real stock and are off in production.

## Do's and Don'ts

### Do:
- **Do** show selection and primary action with solid Cool Ink and white text; no other accent marks "selected".
- **Do** keep every coloured element tied to one job: Fit Green for a confirmed fit, Sale Red for a sale price, Stock Amber for sold out, Note Cream for demo content.
- **Do** set prices and every count in tabular numerals.
- **Do** keep corners square; round only the native select (4px).
- **Do** draw structure with 1px hairlines and show hover with a Shelf Grey fill or a firmer hairline.
- **Do** keep narrow-screen controls at least 2.75rem tall.
- **Do** keep tile media square on white with images contained, and state fit on every tile.
- **Do** honour `prefers-reduced-motion`: the drawer animation and all colour/opacity transitions switch off.

### Don't:
- **Don't** use the dark carbon-fibre, red-italic "tuner" look the category defaults to.
- **Don't** add shadows to tiles, buttons, chips or the header; the open drawer is the only shadowed surface.
- **Don't** use Sale Red, Fit Green or Stock Amber decoratively or as large fills.
- **Don't** use the semi-expanded width for UI text, prices or body copy.
- **Don't** crop product photos to fill the square.
- **Don't** show the demo notice or "Sample" chips outside demo mode.
