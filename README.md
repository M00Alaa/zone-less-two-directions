# zone-less · Two Directions

Concept 3 of the zone-less portfolio redesign for **Mohamed Alaa**, Angular Frontend Developer.
Live: <https://zone-less-two-directions.vercel.app> · Arabic: <https://zone-less-two-directions.vercel.app/ar>

> His rarest skill is building for both directions, so the site embodies it: English flows left-to-right,
> Arabic right-to-left, and every switch mirrors the layout.

## What's in it

- **Hero:** "Frontend Developer" and "مطوّر واجهات" type in from opposite edges, a seam opens between them and
  his name rises out of it. Pure CSS (transforms + clip-path), so it never delays the first paint.
- **EN ⇄ AR as a View Transition:** `/` ⇄ `/ar` keeps the same `view-transition-name` per element, so the logo,
  nav, role lines, name and CTAs fly to their mirrored positions while the text cross-fades.
- **Kinetic marquees:** rows flow in their language's reading direction (EN →, AR ←); scroll velocity speeds them
  up, reverses them and skews them.
- **Live RTL case study:** a dashboard that flips between `dir="ltr"` and `dir="rtl"` with View Transitions,
  built with logical CSS properties only (labels from Vult's modules, sample numbers).
- Magnetic buttons, a custom cursor with a "View" state, a cursor-trailing screenshot preview over the work index,
  word-by-word scroll lighting, and a masked word rise on headings (split by **word**, so Arabic stays joined).

## Performance rules

- Angular 22 **zoneless** + Signals, SSR prerender of all 20 routes (EN at `/`, AR at `/ar`, hreflang).
- **Incremental hydration:** below-the-fold sections and the footer hydrate on viewport.
- The kinetic layer (`core/motion-engine.ts`: GSAP + ScrollTrigger + SplitText + Lenis) is a `@defer` block that
  loads on the first scroll / pointer / touch / key, or after a quiet period. Nothing animated depends on it.
- `prefers-reduced-motion: reduce` gets a static page: no intro, no marquee motion, no smooth scroll, no cursor.
- Below-the-fold sections use `content-visibility: auto`.

## Content

All content comes from `src/app/data/profile.ts` and `ui.ts` (the same data as the main portfolio); the concept's
own copy lives in `src/app/data/two.ts`. Projects whose sites are down (TCSO, Arbon, Ad-Build, Toro Logistics)
stay listed without a link.

## Scripts

```bash
npm ci
npm run build              # prerendered static site in dist/zone-less/browser
npm run serve:static       # serve it on :4200
node scripts/shots.mjs     # review screenshots (needs Playwright)
```
