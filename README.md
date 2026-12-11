# broganzf.com

A structural and visual port of the one-page portfolio at `javii.es`.

The layout, type scale, spacing, colour tokens and motion are reconstructed from
the live page's HTML/CSS/JS. The text in `content.ts` is **not** the original
copy — it is generic placeholder content of a similar shape. Replace it before
shipping.

## What the original actually runs

Pulled from the served HTML, the two CSS chunks and the JS bundles:

| Layer | Finding |
| --- | --- |
| Framework | Next.js (App Router, Turbopack build), React 19 |
| Hosting | Vercel (`server: Vercel`, `x-vercel-cache`) |
| Styling | Tailwind v4 is present in the cascade, but the page itself is styled with **CSS Modules** (`page-module`, `glitchText-module`, `selection-module`, `BoredButton-module`) |
| Fonts | Inter variable via `next/font` (`Inter Fallback` + `size-adjust: 107.12%`), subset by unicode-range |
| Motion | **No animation library.** No GSAP, no Framer Motion, no Lenis. Everything is CSS `@keyframes` plus `IntersectionObserver` for reveals |
| Effects | A fixed `<canvas>` layer, a masked rotating flower, per-letter spans |

### Tokens (from `:root` and `page-module`)

```
--home-bg: #1e1e1e      --home-fg: #fafafa
--home-muted: #8c8c8c   --home-icon: #666
--home-flower: #1590ff
--home-fr: clamp(150px, 33.3vw - 190px, 380px)

font-size: 15px; line-height: 1.55
column: max-width 618px, padding 120px 24px 64px
```

Selection chrome: `--sel-band: #0a84ff57`, `--sel-blue: #0a84ff`, 2px bars, 10px dots.
Line labels (`Work`, `Products`) use `margin-top: 31px`; rows are
`display:flex; align-items:baseline; gap:0 8px; padding:2px 0`.

### Motion

- **Glitch text** — every glyph is a `<span>` with its own `--d` delay, `--h` hue
  and `--r` index. `letter` and `block` run `0.23s steps(1, end) var(--d) backwards`,
  so letters flash a colour block and settle in sequence. On hover every letter
  starts on the same frame (no `--d` wait) and the colour wave travels across
  the word at `calc(var(--r) * 5ms)` over `0.24s`.
- **Section icons / clock** — `pop` keyframes, `0.23s steps(1, end)`.
- **Flower** — `turn` over `90s linear infinite`.
- **Marquees** (used elsewhere on the site, not on this page) — `40s` horizontal,
  `25s` vertical, infinite, paused on hover.
- Everything is wrapped in `prefers-reduced-motion` fallbacks.

### Notes on the original's details

- A screen-reader copy of each string (`.sr-only`) sits next to the letter-split
  markup, which is `aria-hidden`, so the text is never announced letter by letter.
- `body:has(.page)` forces the dark background, and the column carries
  `text-shadow` + `drop-shadow` in the page colour so the flower never bleeds
  into the text.
- The original has no sitemap; this port publishes a one-entry `/sitemap.xml`
  for the home page only (`/fun` is `noindex`, as in the original).

## What this port does

- `app/page.tsx` — the column composition: name, bio with inline org links and the
  "I'm bored" button, Work, Products, Elsewhere, clock.
- `components/GlitchText.tsx` — same per-letter split, deterministic delays (so
  SSR and hydration agree), sr-only duplicate.
- `components/BoredButton.tsx` — collapsed "o"s expand into image slots on
  hover, staggered by `--k`.
- `components/bored-takeover.ts` — the click on that link: flash, shake, the
  page's leaves thrown off-screen, the poster cut-outs scattered over the
  screen, the word shouting in difference blend, a tile wipe, then `/fun`.
- `components/Flower.tsx` — 12-petal canvas, rotating, shaded with gradients and
  a specular highlight, paused when scrolled out of view.
- `components/Selection.tsx` — draws the blue band plus start/end handles over
  the native selection while it is active.
- `components/Clock.tsx` — live time in the configured IANA zone.
- Elsewhere links — plain text links, as in the original.
- `app/fun/` — the poster: one justified paragraph at `10.2vw/460`, cut-outs
  inline with the letters, floating stickers, a sticker strip, a blue caret
  that types the page as you scroll, drag-to-place stickers, and the same
  selection chrome. Copy in `app/fun/poster.ts`, art in `public/fun/`: 38 3D
  object renders generated for this project, keyed onto transparency — not
  assets lifted from the reference site.

## Not ported / approximated

- **The flower's material.** The original shades it on a WebGL canvas with a
  plastic/normal-mapped look and falls back to a flat masked shape. This port
  approximates the fallback with gradients; it will not match the 3D specular
  exactly.
- **The fixed canvas "shots" layer.** Present but visually inert on the original
  page load; omitted here.
- **`/fun`'s copy and artwork.** The structure, type, motion and interactions
  are ported; the words are ours and the cut-outs are our renders.
- **`/projects/*` case studies.** Not ported.
- **Content.** Placeholder only (see `content.ts`).

## Run

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
```

## Performance notes

Measured on a 1.6 Mbps / 150 ms profile with 4× CPU throttling, local static
serve (so transfer sizes are uncompressed and comparable run to run):

| | before | after |
| --- | --- | --- |
| image bytes | 117 KB | 12.6 KB |
| total transfer | 535 KB | 442 KB |
| requests | 13 | 15 |
| LCP | 1472 ms | 1380 ms |
| CLS | 0.0002 | 0.0002 |

These numbers are the home page, which only loads the three bored-button
stickers. `/fun` adds the 38 poster cut-outs (~590 KB of WebP) on top. The rest
of the win came from re-encoding the three stickers as WebP instead of PNG.
Reliability additions: `/icon.svg` favicon (a missing
favicon was a 404 on every visit), `/robots.txt`, `/sitemap.xml`, a styled 404
and `theme-color` / `color-scheme` so the browser chrome matches the page.

**The remaining weight is framework JS:** ~105 KB gzipped for the Next/React
client runtime. Removing both client components entirely does not change that —
the runtime ships regardless, so the only way to cut it is to serve plain HTML.
