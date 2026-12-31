# Raju Tea Stall — Interactive 3D Website

*Har Cup Mein Apnapan.*

A full-fledged, photograph-accurate interactive 3D website reconstructing the real **Raju Tea Shop** from five on-site photographs — built with React 19, TypeScript, Vite, Three.js, React Three Fiber, Drei, and GSAP.

## Highlights

- **Photograph-Guided 3D Reconstruction** (`src/scene/`)
  - Exterior facade: **RAJU TEA SHOP · 9073720864** blue signboard with cleaned top teacup placard, dark folded tarpaulin awning, three hinged sky-blue shutters, bamboo poles wrapped in instanced marigold garlands, overhead wires routed cleanly above the sign, textured masonry brick stack, left stall tarp, swaying background trees, drifting morning clouds, and twinkling evening stars.
  - Coal-fired **chulha**: recessed firebox with glowing flickering embers, ash pile, spinning exhaust blower fan, speckled green granite slab, LatheGeometry weathered aluminum kettle, simmering milk-chai degchi with animated ladle, stacked terracotta *bhar* cups, green strainer, steel tumbler, enamel mug, counter crate with calculator, and rising steam sprites.
  - 360° interior: orange-trimmed glass display cabinet with biscuit jars, hanging snack sachet strips, cream-and-peach patterned wallpaper, blue wooden shrine/mandir with framed deity niche & glowing brass diya, twin LPG cylinders with black iron kadhai, dough-prep table with stainless mixing bowl and blue thermos, white buckets, beverage chiller, chest freezer, bamboo-mounted oscillating wall fan, swaying hanging supply bag, indoor/outdoor wooden benches, folded morning newspaper, sky-blue water jug, and soda crate.
- **Articulated 3D Characters** (`src/scene/RajuCharacter.tsx`)
  - Raju in his red athletic shirt with white piping and dark navy shorts with blinking eyes, gentle breathing, head tracking, and interactive `idle`, `greet`, `stir`, and `pour` animations (including a live chai pouring stream filling the receiving clay cup). Clicking Raju triggers a friendly greeting.
  - Back-kitchen helper wearing a red-and-white checkered *gamchha* kneading dough at the mixing bowl.
- **Guided Virtual 3D Tour & Free Orbit Exploration**
  - **6-Stop Guided Tour** (`Street-Side Facade → Raju → Coal Chulha → Adda Bench → Inside Looking Out → Blue Shrine & Kitchen`) with narration card, progress dots, Prev/Next, and Auto-Play controls.
  - **Free 3D Orbit** with OrbitControls, 6 camera presets, Raju action controls, **Morning / Golden / Evening** lighting switcher, and contextual non-overlapping hotspot pins.
  - Optional procedural Web Audio API ambient soundscape (`src/utils/ambientSound.ts`).
- **Editorial Website Sections**
  - **Home** (cinematic opening curtain + arrival glide + scroll progress hairline), **About Raju** (real photos + interactive 6-card architectural breakdown jumping directly to 3D), **Our Special Chai** (interactive 3D animation triggers), **Menu** (category filter tabs + serving tags), **3D Experience**, **Gallery** (filterable real photos + Lightbox with photo counter and **View in 3D** link), **Location** (verified area reference + map placeholder), and **Contact** (`Call`, `Copy Number`, `Share`, and honest client-side SMS/copy **Inquiry Form**).
- **Honest Business Details**
  - Only facts visible in the shop photographs are listed (signboard phone number `9073720864` and area hint *Thakur Pukur, Kolkata — 700063* noted transparently). Menu prices, founding year, daily hours, and exact street address are clearly marked pending owner confirmation.
- **Performance, SEO & Accessibility**
  - Lazy-loaded 3D scene (`React.lazy` + `Suspense`) with Vite `manualChunks` code splitting (`vendor-three`, `vendor-r3f`, `vendor-gsap`, `vendor-icons`).
  - Adaptive DPR `[1, 1.5]`, `PCFSoftShadowMap` at `1024×1024`, lightweight glossy materials, `prefers-reduced-motion` support, WebGL ErrorBoundary & context-loss fallback, `LocalBusiness` JSON-LD schema, Twitter/Open Graph tags, `robots.txt`, and PWA `manifest.webmanifest`.

## Project Structure

```text
src/
├── components/
│   ├── InquiryForm.tsx        # Client-side inquiry composer (SMS / Copy)
│   └── Lightbox.tsx           # Fullscreen photo viewer + View in 3D link
├── data/
│   └── stallData.ts           # Presets, hotspots, tour stops, menu, photos, facts
├── scene/
│   ├── ChaiCounter.tsx        # Coal chulha, blower, degchi, kettle, bhar stacks, steam
│   ├── RajuCharacter.tsx      # Articulated 3D Raju + kitchen helper
│   ├── ShopArchitecture.tsx   # Signboard, tarp, shutters, bamboo, garlands, context
│   ├── ShopInterior.tsx       # Cabinet, shrine, LPG/kadhai, benches, newspaper, crate
│   ├── TeaStallScene.tsx      # Lighting moods, clouds/stars, CameraRig, fallback
│   └── textures.ts            # High-res procedural PBR CanvasTexture generators
├── utils/
│   └── ambientSound.ts        # Optional Web Audio ambient soundscape
├── App.tsx                    # Header, scroll bar, sections, Tour/Explore HUD
├── index.css                  # Editorial CSS design system & responsive layouts
└── main.tsx
public/
├── favicon.svg                # Custom teacup icon
├── manifest.webmanifest       # PWA manifest
├── robots.txt
└── photos/                    # Five real reference photographs of Raju Tea Stall
```

## Development & Build

```bash
npm install
npm run dev      # Start local Vite dev server
npm run lint     # Run oxlint (0 errors, 0 warnings)
npm run build    # Type-check with tsc -b and build code-split dist/
npm run preview  # Preview production build
```

## Deployment

This project is pre-configured with relative asset paths (`base: './'` in `vite.config.ts` and `./photos/` references), so the `dist/` build works on both root domains and subpath hosts:

- **GitHub Pages**: Publish the built `dist/` folder (or enable Pages with a Vite build step) at `https://<username>.github.io/raju-tea-stall/`.
- **Vercel / Netlify / Cloudflare Pages**: Connect the repository with build command `npm run build` and output directory `dist`.

## Updating Placeholders

Edit `src/data/stallData.ts` to fill in confirmed menu items/prices (`MENU_CATEGORIES`), exact street address, Google Maps pin, and opening hours (`SHOP_FACTS` & Location section in `src/App.tsx`).
