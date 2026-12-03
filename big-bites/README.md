# Big Bites Kitchen – Website

Website with online ordering for Big Bites, Bahnhof 1, 21481 Lauenburg. Built with [Astro](https://astro.build) and small Preact parts for ordering.

## Run locally
```bash
cd big-bites
npm install
npm run dev      # http://localhost:4321
npm run build    # finished site in big-bites/dist/
```

## Pages
| Page | Address |
|---|---|
| Start page (built like the front of the flyer) | `/` |
| Menu and ordering | `/speisekarte` |
| Checkout | `/kasse` |
| Legal (still placeholders) | `/impressum`, `/datenschutz`, `/agb` |

## Where to change things
- **Menu, prices, allergens, extras, menu upgrade:** `src/data/menu.ts`
- **Address, phone, opening hours, pickup discount, delivery fee, minimum order, preparation times:** `src/data/site.ts`
- **Colours and fonts:** `src/styles/global.css`
- **Logo:** traced from the photo of the flyer into vector paths: `src/data/logo.ts` (shapes), `src/lib/logoSvg.ts` (builds the SVG). It is served as `/logo.svg` (header, footer) and inline in the hero, where its parts are animated. If the designer's original file arrives, replace the paths in `src/data/logo.ts`.

## Cinematic effects
- **Hero** (`src/components/Hero.astro`, `src/scripts/hero.ts`): letterbox opening, the logo assembles itself (bun drops, letters rise and slam in, frame and dripping patty), light sweep, spotlight, smoke, rising embers, mouse depth and a scroll-out fade.
- **Burger scene** (`src/components/BurgerStory.astro`, `src/scripts/story.ts`): while scrolling, a burger is stacked layer by layer with five short lines of text.
- **Marquee bands** (`src/components/Marquee.astro`), film grain, cursor light, spotlight cards, movie-title reveals for headings and smooth scrolling (Lenis) in `src/scripts/cinema.ts`.
- Visitors who turned on "reduce motion" on their device get the same content without animation.

## How ordering works
1. The visitor taps a dish → the customiser opens (size, basis, flavour, dips, remove ingredients, extras, "Mach's zum Menü", note).
2. The cart remembers everything in the browser. Pickup gives 10 % off automatically.
3. At `/kasse` the visitor chooses delivery/pickup, a time (as soon as possible, or pre-order within opening hours), enters their details and a payment method.
4. `src/lib/order.ts` turns the cart into one structured order (items, choices, removed ingredients, prices). This is what will be sent to the payment provider and the Kasse.

**Preview mode:** `orderSettings.demoMode` in `src/data/site.ts` is `true`. Orders are **not** sent anywhere and nothing is charged. Payment and the Kasse connection are the next step.

All price calculation lives in `src/lib/pricing.ts` as plain functions, so the server can recalculate every price before payment (never trust prices from the browser).

## Hosting (Cloudflare)
The site is served by Cloudflare (Workers static assets). Settings: `wrangler.jsonc`, security headers: `public/_headers`, Node version: `.node-version`.
Step-by-step setup: **`SETUP-CLOUDFLARE.md`**. Every push to the connected branch deploys automatically (`npm run build`, then `npx wrangler deploy`).
