# Raju Tea Stall — Interactive 3D Website

*Har Cup Mein Apnapan.*

An immersive, photograph-accurate 3D web experience reconstructing the real **Raju Tea Shop** from five on-site photographs — built with React 19, TypeScript, Vite, Three.js, React Three Fiber, Drei, and GSAP.

## Highlights

- **Photograph-Guided 3D Reconstruction** (`src/scene/`)
  - Full exterior facade with the **RAJU TEA SHOP · 9073720864** blue signboard, dark folded tarpaulin awning, three hinged sky-blue shutters, bamboo poles wrapped in instanced marigold garlands, overhead wires, neighboring context, and swaying background trees.
  - Concrete coal-fired **chulha** with hollow firebox, flickering embers, spinning exhaust blower fan, speckled green granite counter slab, LatheGeometry weathered aluminum kettle, simmering milk-chai degchi with animated ladle, terracotta *bhar* cups, green strainer, steel tumbler, and rising steam sprites.
  - 360° interior: orange-trimmed glass display cabinet with biscuit jars, hanging snack sachet strips, cream-and-peach patterned wallpaper, blue wooden shrine/mandir with glowing brass diya, twin LPG cylinders with black iron kadhai, dough-prep table with stainless mixing bowl and blue thermos, white buckets, beverage chiller, chest freezer, bamboo-mounted oscillating wall fan, indoor/outdoor wooden benches, sky-blue water jug, and soda crate.
- **Articulated 3D Characters** (`src/scene/RajuCharacter.tsx`)
  - Raju in his red athletic shirt with white piping and dark navy shorts with blinking eyes, subtle head tracking, and interactive `idle`, `greet`, `stir`, and `pour` animations (including a live chai pouring stream). Clicking Raju triggers a friendly greeting.
  - Back-kitchen helper wearing a red-and-white checkered *gamchha* kneading dough at the mixing bowl.
- **Cinematic Opening & Controls**
  - Smooth opening curtain reveal with GSAP camera arrival glide.
  - Scroll-linked camera choreography across all sections: **Home**, **About Raju**, **Our Special Chai**, **Menu**, **3D Experience**, **Gallery**, **Location**, and **Contact**.
  - Free **Explore 3D** mode with OrbitControls, 6 camera presets, Raju action controls, **Morning / Golden / Evening** lighting switcher, and non-overlapping contextual hotspot pins.
  - Optional procedural Web Audio API ambient soundscape (`src/utils/ambientSound.ts`).
- **Real Photograph Gallery & Lightbox**
  - All five original shop photographs are served from `public/photos/` with a keyboard-accessible fullscreen lightbox viewer (`src/components/Lightbox.tsx`).
- **Honest Business Details**
  - Only facts visible in the shop photographs are listed (signboard phone number `9073720864` and area hint *Thakur Pukur, Kolkata — 700063* noted transparently). Menu prices, founding year, daily hours, and exact street address are clearly marked pending owner confirmation.
- **Accessibility & Performance**
  - Respects `prefers-reduced-motion`, adaptive DPR `[1, 1.5]`, `PCFSoftShadowMap` at `1024×1024`, lightweight glossy materials (no heavy per-frame refraction passes), semantic HTML, SEO metadata, and graceful WebGL ErrorBoundary/context-loss fallback.

## Project Structure

```text
src/
├── components/
│   └── Lightbox.tsx           # Fullscreen photo viewer with keyboard navigation
├── data/
│   └── stallData.ts           # Camera presets, hotspots, chai varieties, menu, photos, facts
├── scene/
│   ├── ChaiCounter.tsx        # Coal chulha, blower fan, degchi, kettle, bhar cups, steam
│   ├── RajuCharacter.tsx      # Articulated 3D Raju + kitchen helper
│   ├── ShopArchitecture.tsx   # Signboard, tarp, shutters, bamboo, garlands, street context
│   ├── ShopInterior.tsx       # Cabinet, sachets, blue shrine, LPG/kadhai, benches, crate
│   ├── TeaStallScene.tsx      # Lighting moods, Environment, dust motes, CameraRig, fallback
│   └── textures.ts            # High-res procedural PBR CanvasTexture generators
├── utils/
│   └── ambientSound.ts        # Optional Web Audio ambient soundscape
├── App.tsx                    # Navigation, sections, Explore HUD, lightbox, toasts
├── index.css                  # Editorial CSS design system & responsive breakpoints
└── main.tsx
public/
├── favicon.svg                # Custom teacup icon
└── photos/                    # Five real reference photographs of Raju Tea Stall
```

## Development & Build

```bash
npm install
npm run dev      # Start local Vite dev server
npm run lint     # Run oxlint
npm run build    # Type-check with tsc -b and build dist/
npm run preview  # Preview production build
```

## Updating Placeholders

Edit `src/data/stallData.ts` to fill in:
- Confirmed menu items and prices (`MENU_CATEGORIES`)
- Exact street address, Google Maps pin, and opening hours (`SHOP_FACTS` & Location section in `src/App.tsx`)
- Founding year and Raju's story (`src/App.tsx`)
