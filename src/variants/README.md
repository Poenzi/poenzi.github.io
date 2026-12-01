# Variants

Every swappable part of the page lives here, one folder per choice:

```
src/variants/<slot>/<id>/
  meta.ts      required. export default { label: 'Name shown in the Design panel' } satisfies Meta
  View.astro   required for hero, gallery, commissions. The markup.
  style.css    imported by View.astro. Every selector starts with .<slot>-<id>
  client.ts    optional (client.tsx for React). Exports mount(root, api) and returns a cleanup function.
```

Slots: `nav`, `hero`, `gallery`, `commissions` have a View. `backdrop`, `reveal`, `cursor`, `intro`, `transition` are script only
(`meta.ts` + `client.ts`). Adding a folder adds a choice to the panel. Deleting a folder removes it.
No other file needs editing. Navigation variants that sit across the top of the screen set `:root:has(.nav-<id>:not([hidden])) { --nav-h: <height>; }` (see how `nav/dock` stays clear of the panel) and keep fixed elements clear of the open Design panel with `right: var(--dp-w, 0px)`. Working examples: `nav/dock`, `hero/stack`, `gallery/spotlight`, `commissions/ticket`, `backdrop/threads`.

## How a variant is placed on the page

`src/components/Slot.astro` wraps each View like this, so the View needs no root element of its own:

```html
<section data-slot="hero"><div class="hero-split" data-variant="split"> ...your View... </div></section>
```

`mount(root, api)` gets that `div`. Script-only slots get: `backdrop` the fixed full-screen `#fx-backdrop`
behind the page, `reveal` the `<main>`, `cursor` the `<body>`.

## Rules

Colors, fonts and corners can be changed at any time from the panel, so a variant must never fix them.

1. **Colors come from tokens only.** `--bg`, `--surface`, `--ink`, `--soft` (quiet text), `--accent`,
   `--on-accent`, `--line`. No hex, rgb or named colors in your CSS. Two exceptions: shadows may use black
   with alpha (or `var(--shadow)`), and a color sampled from an artwork may be shown as a swatch.
2. **Text sits only on `--bg` or `--surface`** (use `--ink` or `--soft`) **or on `--accent`** (use
   `--on-accent`). Those pairs are guaranteed readable in every palette, light or dark. Nothing else is.
3. **Headings use the shared classes**: `class="display display-xl"` (hero name), `display-l` (section
   heading), `display-m`. If you need a custom size, multiply it: `font-size: calc(8vw * var(--display-size))`.
   Body text inherits `--font-text`. Small labels and numbers may use `--font-mono`.
4. **Buttons and chips use the shared classes**: `.btn`, `.btn-accent`, `.btn-ghost`, `.chip`.
   Rounded corners use `var(--radius)` or `var(--radius-btn)`.
5. **Artwork is never cropped, rounded, tinted or overlaid.** Render it with `<Piece />` from
   `src/components/Piece.astro`, which also wires the full-size viewer. Size it with `max-height` and
   `width: auto`, never `object-fit: cover`.
6. **Stand-ins are labeled.** Wherever a piece is shown with a caption, include `standinNote(p)` when it
   returns text. The commission sheet shows `tier.exNote` and, when `sheet.sample` is true, says the
   prices are samples.
7. **Works without JavaScript.** The View must be readable as plain HTML. Scripts only enhance.
8. **Motion.** Animate transform and opacity. Use `gsap.context(() => { ... }, root)` and return
   `() => ctx.revert()`. When `api.reduced` is true, skip animation and leave the final state.
   No `window.addEventListener('scroll')`: use ScrollTrigger or IntersectionObserver.
9. **Clean up.** Variants are swapped live. Whatever `mount` starts (tweens, listeners, observers,
   canvases, React roots) the returned function must stop and remove.
10. **Phones.** Every layout declares its own `@media (max-width: 899px)` fallback to one column. No
    horizontal page scroll. Use `100dvh`, never `100vh`.
11. **No new packages.** Available: `gsap` (with ScrollTrigger, Flip, SplitText, Draggable), `lenis`,
    `three`, `ogl`, `motion`, `vanta`, `react`. Import gsap from `src/lib/smooth` so plugins are registered.
12. **Copy** is plain and short. No em dashes. One `h1` in a hero, `h2` for section headings.

## Data you can use

```ts
import { pieces, site, metaFor, standinNote, altFor } from '../../../lib/content'; // pieces[0] is the featured piece
import { sheet } from '../../../lib/sheet';       // commission status, tiers, extras, terms, live price numbers
import { paletteOf } from '../../../lib/palette';  // await paletteOf(piece): five swatches sampled from it
```

Gallery variants show every piece, mark each item with `data-piece={p.id}` and `data-category={p.category}`,
include `<Filters />` and call `bindFilters(root)` from `src/lib/ui`.
Add `data-reveal` to headings and blocks that should take part in the chosen scroll reveal.

## Script API

```ts
import type { Mount } from '../../../design/types';

export const mount: Mount = (root, api) => {
  api.colors();        // current colors as hex: bg, surface, ink, soft, accent, onAccent, line, wash[4], dark
  api.onColors(fn);    // called when colors change; returns an unsubscribe function
  api.reduced;         // true when the visitor prefers reduced motion
  return () => {};     // cleanup
};
```

Canvas backgrounds should draw with `api.colors().wash`: four colors that body text stays readable on.
