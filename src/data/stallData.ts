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

export interface TourStop {
  id: string;
  step: string;
  title: string;
  subtitle: string;
  description: string;
  preset: CameraPresetId;
  action: RajuAction;
  mood?: LightingMood;
}

export const TOUR_STOPS: TourStop[] = [
  {
    id: 'tour-exterior',
    step: '01 / 06',
    title: 'Street-Side Facade',
    subtitle: 'RAJU TEA SHOP · 9073720864',
    description:
      'Begin outside under morning sunlight, facing the blue signboard, dark folded tarpaulin, marigold-wrapped bamboo poles, and propped blue tin shutters.',
    preset: 'hero',
    action: 'idle',
  },
  {
    id: 'tour-raju',
    step: '02 / 06',
    title: 'Meet Raju Behind the Counter',
    subtitle: 'Har Cup Mein Apnapan',
    description:
      'Step up to the left shutter bay where Raju greets morning regulars in his red athletic shirt alongside the orange-trimmed glass cabinet and UPI standee.',
    preset: 'raju',
    action: 'greet',
  },
  {
    id: 'tour-chulha',
    step: '03 / 06',
    title: 'Coal Chulha & Steaming Chai',
    subtitle: 'Slow-Simmered Over Live Embers',
    description:
      'Watch the glowing concrete firebox, spinning exhaust blower fan, speckled green granite slab, boiling degchi, weathered aluminum kettle, and terracotta bhar cups.',
    preset: 'chai',
    action: 'pour',
  },
  {
    id: 'tour-bench',
    step: '04 / 06',
    title: 'The Morning Adda Bench',
    subtitle: 'Newspapers, Water Jug & Conversation',
    description:
      'Pause by the weathered wooden bench outside the right orange snack counter, beside the sky-blue water jug, folded newspaper, and chilled soda crate.',
    preset: 'bench',
    action: 'idle',
  },
  {
    id: 'tour-interior',
    step: '05 / 06',
    title: 'Inside Looking Out',
    subtitle: 'Warm Plywood Shelter Meets Street Light',
    description:
      'Step inside the stall beneath the warm brown plywood ceiling and oscillating bamboo-mounted fan, looking out through the marigold doorway onto the bright street.',
    preset: 'interior',
    action: 'idle',
  },
  {
    id: 'tour-shrine',
    step: '06 / 06',
    title: 'Sacred Blue Shrine & Kitchen',
    subtitle: 'Hidden Interior Heart of the Stall',
    description:
      'Discover the blue wooden mandir lit by a brass diya above twin LPG burners, black iron kadhai, dough-prep table, yellow oil drum, and helper in a checkered gamchha.',
    preset: 'shrine',
    action: 'stir',
  },
];

export interface ArchitecturalDetail {
  id: string;
  label: string;
  note: string;
  preset: CameraPresetId;
}

export const ARCHITECTURAL_DETAILS: ArchitecturalDetail[] = [
  {
    id: 'detail-shutters',
    label: 'Three Blue Hinged Shutters',
    note: 'Corrugated sky-blue and steel-blue tin shutters propped upward under the dark tarpaulin.',
    preset: 'hero',
  },
  {
    id: 'detail-chulha',
    label: 'Concrete Coal Chulha',
    note: 'Recessed firebox with glowing embers, ash pile, and a circular exhaust fan boosting airflow.',
    preset: 'chai',
  },
  {
    id: 'detail-granite',
    label: 'Speckled Green Granite Slab',
    note: 'Terrazzo-like counter holding steel tumblers, green strainer, enamel mug, and stacked bhar cups.',
    preset: 'chai',
  },
  {
    id: 'detail-garlands',
    label: 'Marigold-Wrapped Bamboo',
    note: 'Segmented bamboo posts draped with alternating yellow, coral-red, and green festoons.',
    preset: 'hero',
  },
  {
    id: 'detail-shrine',
    label: 'Blue Wooden Shrine',
    note: 'Mounted on the cream-and-peach patterned wall beside spice jars and glowing diya.',
    preset: 'shrine',
  },
  {
    id: 'detail-bench',
    label: 'Outdoor Adda Bench',
    note: 'Weathered timber seating holding the blue plastic water jug and folded morning paper.',
    preset: 'bench',
  },
];

export interface MenuCategory {
  id: 'chai' | 'snacks' | 'cold';
  title: string;
  items: { name: string; note: string; serve: string; price: string }[];
}

/**
 * NOTE: No prices, ratings, or unverified dishes are fabricated here.
 * Exact prices and final menu items are marked clearly as pending owner confirmation.
 */
export const MENU_CATEGORIES: MenuCategory[] = [
  {
    id: 'chai',
    title: 'Hot Chai — Served at Counter',
    items: [
      {
        name: 'Milk Chai (Bhar / Glass)',
        note: 'Slow-simmered in the coal-fired aluminum degchi visible in the shop photographs.',
        serve: 'Clay Bhar / Steel Glass',
        price: '[₹ — Ask at stall]',
      },
      {
        name: 'Black Tea (Lal Cha)',
        note: 'Classic Kolkata morning black tea; confirm availability and exact style at the counter.',
        serve: 'Clay Bhar / Cup',
        price: '[₹ — Pending update]',
      },
      {
        name: 'Special Chai Varieties',
        note: 'Daily infusions (e.g., ginger, cardamom, masala) to be confirmed by the stall owner.',
        serve: 'Made Fresh',
        price: '[₹ — Pending update]',
      },
    ],
  },
  {
    id: 'snacks',
    title: 'Bakery, Biscuits & Morning Snacks',
    items: [
      {
        name: 'Packaged Biscuits & Tea-Time Packets',
        note: 'Visibly stocked inside the orange-trimmed glass display cabinet and hanging strips.',
        serve: 'Counter Display',
        price: '[MRP / Ask at stall]',
      },
      {
        name: 'Freshly Prepared Morning Snacks',
        note: 'Dough preparation and black iron kadhai visible inside the back kitchen; exact menu pending.',
        serve: 'Morning Prep',
        price: '[₹ — Pending update]',
      },
    ],
  },
  {
    id: 'cold',
    title: 'Cold Beverages',
    items: [
      {
        name: 'Chilled Bottled Drinks & Soda',
        note: 'Stocked in the shop chiller and the blue glass-bottle crate beside the right bay.',
        serve: 'Chilled Bottle',
        price: '[MRP / Ask at stall]',
      },
      {
        name: 'Packaged Drinking Water',
        note: 'Standard counter refreshment — exact brands and sizes confirmed at stall.',
        serve: 'Chilled / Ambient',
        price: '[MRP / Ask at stall]',
      },
    ],
  },
];

export type GalleryCategory = 'all' | 'exterior' | 'raju' | 'interior';

export interface GalleryPhoto {
  id: string;
  src: string;
  title: string;
  caption: string;
  category: Exclude<GalleryCategory, 'all'>;
  cameraPreset: CameraPresetId;
  span: 'span-7' | 'span-5' | 'span-4';
}

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'exterior',
    src: './photos/shop-exterior.jpg',
    title: 'Front Facade & Signboard',
    caption:
      'Primary reference for the 3D exterior: RAJU TEA SHOP signboard (9073720864), dark tarp, three blue-framed shutters, coal chulha, and outdoor bench.',
    category: 'exterior',
    cameraPreset: 'hero',
    span: 'span-7',
  },
  {
    id: 'raju-brewing',
    src: './photos/raju-brewing.jpg',
    title: 'Raju at the Steaming Degchi',
    caption:
      'Reference for Raju’s likeness, red athletic shirt, navy shorts, speckled green granite slab, boiling milk pot, and weathered aluminum kettle.',
    category: 'raju',
    cameraPreset: 'raju',
    span: 'span-5',
  },
  {
    id: 'interior-street',
    src: './photos/shop-interior-street.jpg',
    title: 'Looking Out to the Morning Street',
    caption:
      'Captured the brown plywood drop ceiling, bamboo-mounted electric fan, glowing doorway contrast, and indoor wooden customer bench.',
    category: 'interior',
    cameraPreset: 'interior',
    span: 'span-4',
  },
  {
    id: 'raju-portrait',
    src: './photos/raju-portrait.jpg',
    title: 'Behind the Tea Counter',
    caption:
      'Shows the orange-trimmed glass display case, hanging sachet strips, cream patterned wall, terracotta bhar cups, and UPI payment card.',
    category: 'raju',
    cameraPreset: 'chai',
    span: 'span-4',
  },
  {
    id: 'kitchen-shrine',
    src: './photos/shop-kitchen-shrine.jpg',
    title: 'Sacred Blue Shrine & Snack Kitchen',
    caption:
      'Hidden interior detail reconstructed faithfully: blue wooden mandir with marigolds, twin LPG burners, black kadhai, dough prep table, and chiller.',
    category: 'interior',
    cameraPreset: 'shrine',
    span: 'span-4',
  },
];

export const SHOP_FACTS = {
  name: 'Raju Tea Stall',
  signboardName: 'Raju Tea Shop',
  tagline: 'Har Cup Mein Apnapan.',
  phoneDisplay: '+91 90737 20864',
  phoneRaw: '9073720864',
  phoneSource: 'Confirmed Call & WhatsApp number',
  whatsappUrl: 'https://wa.me/919073720864',
  mapsUrl: 'https://maps.app.goo.gl/n74PyayVhAFjXQvx7',
  areaHint: 'Thakur Pukur area, Kolkata, West Bengal — 700063',
  areaNote: 'Open the verified Google Maps pin below for exact turn-by-turn directions.',
};
