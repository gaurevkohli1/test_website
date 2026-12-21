# Pashtun homepage: handoff

## Run it

```bash
npm ci
npm run build && npm start   # production, http://localhost:3000
npm run dev                  # development
```

Routes: `/` (homepage) and `/menu` (searchable menu; dishes at `/menu#dish-<id>`, sections at `/menu#cat-<id>`).

## Where things live

| Concern | File |
| --- | --- |
| Restaurant facts (address, hours, phone, booking, social, delivery) | `src/content/restaurant.ts` |
| Menu (categories, dishes, prices, dietary) | `src/content/menu.ts` |
| Media manifest and featured dishes | `src/content/media.ts` |
| Page copy | `src/content/copy.ts` |
| Rendering | `src/components/pashtun/*`, `src/app/page.tsx`, `src/app/menu/page.tsx` |
| Single rAF scheduler | `src/lib/frame.ts` |
| Return/restore state | `src/lib/return-state.ts` |

Every unverified field is `null`, and the UI hides it or uses the brief's fallback. Supplying a value switches the matching UI on; no component changes are needed.

## Missing inputs (nothing below was supplied)

| Input | Current behaviour | To enable |
| --- | --- | --- |
| Logo | Name typeset in Bodoni Moda as a stand-in wordmark | Set `restaurant.logo` (file in `/public`) |
| Brand guide / fonts / colours | Brief defaults: clove `#201512`, linen `#F5EDDD`, copper `#A74A22`; Bodoni Moda + IBM Plex Sans Condensed | Replace tokens in `globals.css` and fonts in `layout.tsx` |
| Kitchen-pass photograph | Original engraved drawing, copper handi on the right | Set `heroImage` with per-breakpoint sources |
| Approved menu | **Specimen menu**, labelled on the homepage and `/menu` as not Pashtun's | Replace `menuItems`/`categories`, set `menuSource = "approved"` |
| Prices | Not shown | Add `price` per item |
| Dietary details | Specimen marks only | Add `dietary` per item |
| Three verified dishes + matching photos/footage | Type-led sequence with engraved utensil drawings | Set `still` or `footage` per featured dish |
| Opening hours, phone, email | One line saying they'll appear once confirmed | Fill `hours`, `phone`, `email` |
| Booking channel | No header reservation action; a copyable request dialog with stated limits | Set `bookingChannel` |
| Instagram / Facebook | "Follow us" hidden | Fill `social` |
| Zomato / Swiggy | Hidden (they would render on `/menu` only) | Fill `delivery` |

`featureEdition` in `media.ts` selects footage → stills → type-led. Only the **type-led** edition is built, because no stills or footage exist. The stills (three editorial spreads) and footage (camera travel) editions still need building once approved media arrives.

## Featured sequence

360svh stage driven by one rAF scheduler. Each frame batches its reads before its writes, sets CSS variables only, and makes no React updates per tick. It requests no frames while idle. Phases: 0–30% fire, 30–40% the handi rim's ellipse masks the cut to the pass, 62–72% linen table rises, 90–100% the linen settles into the menu paper below. Only the visible panel is focusable (`inert` on the others). Chapter links jump to each dish. The server HTML and reduced-motion editions are normal-flow and fully visible.

## QA record (production build, Chromium via Playwright)

Passed:
- Type check, ESLint, `next build`. Both routes are static.
- 390×844, 768×1024, 1280×720, 1920×1080: no horizontal overflow on `/` or `/menu`.
- 200% zoom (640×360 CSS px): no overflow; pin removed on short screens, shown on tall phones.
- Phone: Menu and Visit sit above the first image.
- Featured dish → exact `/menu#dish-…` entry in one click, highlighted and focused. Browser back returns to the same panel.
- Zero-result search shows a message; "Clear search" restores all dishes, refocuses search, drops `?q`.
- Search, dietary filter, active dish and scroll position restored on return to `/menu`.
- Reverse scroll gives consistent phases (0→1→2→2→2→1→0).
- Keyboard: visible focus ring on every stop; hidden panels skipped; chapter links move focus to the dish.
- Dialog: opens with focus inside, traps Tab/Shift+Tab, closes on Escape, restores focus. Copy is disabled until a date is set; the copied text says it is not a confirmed reservation.
- Reduced motion: flow edition, nothing inert, copper rule static.
- No JavaScript: offer, menu link, full menu and dish deep links all work.
- Slow network (400 ms, 50 KB/s): headline and menu action present at first paint.
- Failed assets (fonts and JS chunks blocked): menu complete, fallback fonts, no overflow.
- No Zomato/Swiggy strings on the homepage.
- Contrast across the hero and every stage phase (darkest and brightest pixels behind each text box): 205/207 boxes pass. The 2 flagged are measurement artifacts, checked by hand: glyph anti-aliasing residue on the copper button (exact background gives 4.95:1), and a clipped, unpainted region during the mask cut.

Not run:
- Safari, Firefox, real devices, screen readers.
- Lighthouse or any performance score. None is claimed.
