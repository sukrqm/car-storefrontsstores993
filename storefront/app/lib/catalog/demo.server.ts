import type {CatalogProduct, Generation} from './types';

/**
 * Synthetic products for layout work while the Shopify store is empty.
 * Enabled only when DEMO_CATALOG === "true"; every page that shows them
 * carries a visible demo notice. Names, prices and fit are invented and
 * must never be presented as real stock. A product only gets a drawing
 * when the drawing depicts that kind of part; otherwise it shows the
 * no-photo state.
 */

type Seed = [
  title: string,
  category: string,
  price: number,
  compareAt: number | null,
  available: boolean,
  generations: Generation[],
  image: string | null,
];

const BOTH: Generation[] = ['ZC6', 'ZD8'];

const SEEDS: Seed[] = [
  ['Rear Duckbill Spoiler, Matte Black', 'Aero', 189, null, true, ['ZD8'], 'spoiler'],
  ['Rear Duckbill Spoiler, Matte Black', 'Aero', 179, 219, true, ['ZC6'], 'spoiler'],
  ['Front Lip Splitter, 3-Piece', 'Aero', 149, null, true, ['ZD8'], 'splitter'],
  ['Side Skirt Extensions (Pair)', 'Aero', 129, null, false, ['ZC6'], null],
  ['Sequential LED Tail Lights (Pair)', 'Lighting', 329, 389, true, ['ZC6'], 'taillight'],
  ['Smoked LED Tail Lights (Pair)', 'Lighting', 349, null, true, ['ZD8'], 'taillight'],
  ['LED Side Marker Set, Smoked', 'Lighting', 39, null, true, BOTH, null],
  ['Weighted Shift Knob, 480 g', 'Interior', 59, null, true, BOTH, 'shiftknob'],
  ['Alcantara Shift Boot', 'Interior', 45, null, true, ['ZD8'], null],
  ['Phone Mount for Center Vent', 'Interior', 34, null, true, ['ZD8'], null],
  ['All-Weather Floor Mats, 4-Piece', 'Interior', 89, null, false, ['ZC6'], null],
  ['Cat-Back Exhaust, Dual 4" Polished Tips', 'Exhaust', 899, null, true, ['ZD8'], 'exhaust'],
  ['Exhaust Tip Covers, Burnt Titanium Finish', 'Exhaust', 79, 99, true, ['ZC6'], null],
  [
    'Adjustable Coilover Kit, 32-Way Damping, Front and Rear, with Camber Plates',
    'Suspension',
    1149,
    null,
    true,
    ['ZD8'],
    'coilover',
  ],
  ['Lowering Springs, 1.2" Front / 1.0" Rear', 'Suspension', 279, null, true, ['ZC6'], null],
  ['Rear Sway Bar, 3-Way Adjustable', 'Suspension', 239, null, true, BOTH, null],
  ['Wheel Spacers, 15 mm Hub-Centric (Pair)', 'Wheels', 69, null, true, BOTH, null],
  ['Lug Nuts, Forged Steel, 20-Piece', 'Wheels', 49, null, true, [], null],
  ['Valve Stem Caps, Anodized (4)', 'Wheels', 12, null, true, [], null],
];

export const DEMO_PRODUCTS: CatalogProduct[] = SEEDS.map(
  ([title, category, price, compareAt, available, generations, image], i) => {
    const handle = `demo-${i + 1}-${title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')}`.slice(0, 80);
    return {
      id: `demo:${i + 1}`,
      handle,
      title,
      category,
      image: image
        ? {url: `/demo/${image}.svg`, altText: `${title} (sample image)`, width: 800, height: 800}
        : null,
      price: {amount: price.toFixed(2), currencyCode: 'USD'},
      compareAtPrice: compareAt ? {amount: compareAt.toFixed(2), currencyCode: 'USD'} : null,
      available,
      generations,
      // Spread over recent days so "Newest" has a stable, visible order.
      publishedAt: new Date(Date.UTC(2026, 10, 1 + i)).toISOString(),
    };
  },
);
