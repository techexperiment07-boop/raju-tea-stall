export type CameraPresetId =
  | 'hero'
  | 'raju'
  | 'chai'
  | 'interior'
  | 'shrine'
  | 'bench';

export type LightingMood = 'morning' | 'golden' | 'evening';

export type RajuAction = 'idle' | 'greet' | 'stir' | 'pour';

export interface CameraPreset {
  id: CameraPresetId;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
  description: string;
}

export const CAMERA_PRESETS: Record<CameraPresetId, CameraPreset> = {
  hero: {
    id: 'hero',
    label: 'Exterior',
    position: [0.55, 1.82, 6.85],
    target: [-0.28, 1.54, 0.08],
    description: 'Full street-side view matching the real shop photograph.',
  },
  raju: {
    id: 'raju',
    label: 'Raju',
    position: [-1.18, 1.58, 2.25],
    target: [-1.02, 1.24, -0.42],
    description: 'Up close with Raju behind the steaming chai counter.',
  },
  chai: {
    id: 'chai',
    label: 'Chulha & Chai',
    position: [-0.42, 1.38, 1.95],
    target: [-0.88, 0.86, 0.2],
    description: 'Coal-fired concrete chulha, boiling degchi, kettle, and green granite slab.',
  },
  interior: {
    id: 'interior',
    label: 'Interior',
    position: [0.38, 1.58, -1.92],
    target: [-0.15, 1.42, 1.4],
    description: 'Inside looking outward toward the bright morning street.',
  },
  shrine: {
    id: 'shrine',
    label: 'Shrine & Kitchen',
    position: [1.46, 1.48, 0.08],
    target: [1.38, 1.08, -2.18],
    description: 'The blue wooden shrine, LPG kadhai setup, and dough prep station.',
  },
  bench: {
    id: 'bench',
    label: 'Adda Bench',
    position: [2.85, 1.42, 2.95],
    target: [1.05, 0.85, 0.72],
    description: 'The weathered wooden bench, water jug, and right snack counter.',
  },
};

export interface HotspotInfo {
  id: string;
  label: string;
  detail: string;
  position: [number, number, number];
  preset: CameraPresetId;
}

export const SHOP_HOTSPOTS: HotspotInfo[] = [
  {
    id: 'signboard',
    label: 'Signboard · 9073720864',
    detail: 'Original blue roof signboard displaying the stall phone number 9073720864.',
    position: [1.22, 2.48, 0.96],
    preset: 'hero',
  },
  {
    id: 'chulha',
    label: 'Coal Chulha',
    detail: 'Concrete coal stove boosted by a bedside exhaust fan, simmering fresh milk chai.',
    position: [-0.34, 0.98, 0.68],
    preset: 'chai',
  },
  {
    id: 'raju',
    label: 'Meet Raju',
    detail: 'Serving warmth in every cup from behind the left blue-shutter bay.',
    position: [-0.62, 1.62, -0.45],
    preset: 'raju',
  },
  {
    id: 'granite',
    label: 'Bhar Counter',
    detail: 'Speckled green granite slab holding steel tumblers, terracotta bhar cups, and green strainer.',
    position: [-1.96, 0.98, 0.36],
    preset: 'chai',
  },
  {
    id: 'shrine',
    label: 'Blue Shrine',
    detail: 'Household blue wooden mandir beside the twin LPG burners, black kadhai, and dough table.',
    position: [0.92, 1.4, -2.42],
    preset: 'shrine',
  },
  {
    id: 'bench',
    label: 'Adda Bench',
    detail: 'Weathered wooden seating for morning newspapers, conversation, and fresh cups of chai.',
    position: [1.22, 0.72, 1.56],
    preset: 'bench',
  },
];

export interface ChaiVariety {
  id: string;
  index: string;
  name: string;
  subtitle: string;
  description: string;
  action: RajuAction;
  camera: CameraPresetId;
  note: string;
}

export const CHAI_VARIETIES: ChaiVariety[] = [
  {
    id: 'bhar-chai',
    index: '01',
    name: 'Classic Milk Chai',
    subtitle: 'Bhar Cha · Clay Cup',
    description:
      'Slow-simmered milk and tea boiled in the weathered aluminum degchi over live coal embers, poured hot into earthy terracotta cups.',
    action: 'pour',
    camera: 'chai',
    note: 'Price confirmed at stall',
  },
  {
    id: 'stir-milk',
    index: '02',
    name: 'Slow-Brewed Kadak Chai',
    subtitle: 'Fresh from the Chulha',
    description:
      'Kept continuously steaming with a gentle ladle stir right over the ash-glowing concrete firebox for a rich, comforting body.',
    action: 'stir',
    camera: 'chai',
    note: 'Price confirmed at stall',
  },
  {
    id: 'lal-cha',
    index: '03',
    name: 'Morning Black Tea',
    subtitle: 'Lal Cha · Refreshing Pour',
    description:
      'Light, aromatic morning brew poured straight from the blackened aluminum kettle to kick off the neighborhood adda.',
    action: 'pour',
    camera: 'raju',
    note: 'Price confirmed at stall',
  },
  {
    id: 'snacks',
    index: '04',
    name: 'Stall Snacks & Biscuits',
    subtitle: 'Counter Display & Fresh Prep',
    description:
      'Everyday tea-time biscuits from the orange-trimmed glass cabinet alongside warm morning dough preparations inside the kitchen.',
    action: 'greet',
    camera: 'shrine',
    note: 'Availability varies daily',
  },
];

export interface MenuCategory {
  title: string;
  items: { name: string; note: string; price: string }[];
}

/**
 * NOTE: No prices, ratings, or unverified dishes are fabricated here.
 * Exact prices and final menu items are marked clearly as pending owner confirmation.
 */
export const MENU_CATEGORIES: MenuCategory[] = [
  {
    title: 'Hot Chai — Served at Counter',
    items: [
      {
        name: 'Milk Chai (Bhar / Glass)',
        note: 'Brewed in the coal-fired degchi seen in the shop photographs.',
        price: '[₹ — Ask at stall]',
      },
      {
        name: 'Black Tea / Special Chai Varieties',
        note: 'Exact daily varieties (e.g., ginger, cardamom, lemon) to be confirmed by owner.',
        price: '[₹ — Pending update]',
      },
    ],
  },
  {
    title: 'Bakery, Biscuits & Morning Snacks',
    items: [
      {
        name: 'Packaged Biscuits & Snack Sachets',
        note: 'Stocked visibly in the orange-trimmed glass display cabinet.',
        price: '[MRP / Ask at stall]',
      },
      {
        name: 'Freshly Prepared Morning Snacks',
        note: 'Dough preparation visible inside the back kitchen; exact daily items to be listed.',
        price: '[₹ — Pending update]',
      },
    ],
  },
  {
    title: 'Cold Beverages',
    items: [
      {
        name: 'Chilled Bottled Drinks & Water',
        note: 'Stocked in the shop chiller and bottle crate outside the right bay.',
        price: '[MRP / Ask at stall]',
      },
    ],
  },
];

export interface GalleryPhoto {
  id: string;
  src: string;
  title: string;
  caption: string;
  span: 'span-7' | 'span-5' | 'span-4';
}

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'exterior',
    src: '/photos/shop-exterior.jpg',
    title: 'Front Facade & Signboard',
    caption:
      'Primary reference for the 3D exterior: RAJU TEA SHOP signboard (9073720864), dark tarp, three blue-framed shutters, coal chulha, and outdoor bench.',
    span: 'span-7',
  },
  {
    id: 'raju-brewing',
    src: '/photos/raju-brewing.jpg',
    title: 'Raju at the Steaming Degchi',
    caption:
      'Reference for Raju’s likeness, red athletic shirt, navy shorts, speckled green granite slab, boiling milk pot, and weathered aluminum kettle.',
    span: 'span-5',
  },
  {
    id: 'interior-street',
    src: '/photos/shop-interior-street.jpg',
    title: 'Looking Out to the Morning Street',
    caption:
      'Captured the brown plywood drop ceiling, bamboo-mounted electric fan, glowing doorway contrast, and indoor wooden customer bench.',
    span: 'span-4',
  },
  {
    id: 'raju-portrait',
    src: '/photos/raju-portrait.jpg',
    title: 'Behind the Tea Counter',
    caption:
      'Shows the orange-trimmed glass display case, hanging sachet strips, cream patterned wall, terracotta bhar cups, and UPI payment card.',
    span: 'span-4',
  },
  {
    id: 'kitchen-shrine',
    src: '/photos/shop-kitchen-shrine.jpg',
    title: 'Sacred Blue Shrine & Snack Kitchen',
    caption:
      'Hidden interior detail reconstructed faithfully: blue wooden mandir with marigolds, twin LPG burners, black kadhai, dough prep table, and chiller.',
    span: 'span-4',
  },
];

export const SHOP_FACTS = {
  name: 'Raju Tea Stall',
  signboardName: 'Raju Tea Shop',
  tagline: 'Har Cup Mein Apnapan.',
  phoneDisplay: '+91 90737 20864',
  phoneRaw: '9073720864',
  phoneSource: 'Visible on the actual shop signboard',
  areaHint: 'Thakur Pukur area, Kolkata, West Bengal — 700063',
  areaNote: 'Observed on a neighboring bakery poster inside the stall; exact street address and Google Maps pin pending owner confirmation.',
};
