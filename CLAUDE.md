# Mariana Vilarim Studio: design system rules

Read this before turning a Figma design into code here. It is a **static site: plain HTML, CSS and JavaScript**. No framework, no package manager, no build step, no component library.

## 1. Figma to code workflow

1. Get the design with `get_design_context` and `get_screenshot` (load the `figma-design-to-code` skill first).
2. Treat the returned React + Tailwind as a **description, not code**. Rewrite it as semantic HTML plus CSS in this repo's files.
3. Map every value to an existing token (section 2). Add a token only when no existing one fits.
4. Reuse an existing pattern (section 3) before writing a new one.
5. Export assets as described in section 5. Never hotlink Figma asset URLs.
6. Check at 390px and 1440px wide, with reduced motion on, and with the console open.

Do not add React, Tailwind, npm packages, a bundler or an icon library.

## 2. Tokens

Tokens are CSS custom properties. There is no token file and no transform step.

`css/core.css`, `:root` (global):

```css
--bg:#070b14; --bg2:#0c1220; --deep:#04070e;          /* surfaces */
--ink:#f4efe6; --mute:#98a0ad; --dim:rgba(244,239,230,.32); /* text */
--acc:#c4a574;                                        /* accent, overridden per case */
--line:rgba(244,239,230,.13);                         /* hairlines */
--serif:Manrope,system-ui,-apple-system,"Segoe UI",sans-serif;
--sans:Manrope,system-ui,-apple-system,"Segoe UI",sans-serif;
--g:max(4.5vw,18px);                                  /* page gutter */
--ease:cubic-bezier(.16,1,.3,1); --ease-soft:cubic-bezier(.22,1,.36,1); --ease-io:cubic-bezier(.65,0,.35,1);
```

`css/cinema.css`, `:root`:

```css
--disp:Manrope,system-ui,-apple-system,"Segoe UI",sans-serif; /* poster type */
--eo:cubic-bezier(.23,1,.32,1);   /* UI ease-out, use for new interactions */
--eio:cubic-bezier(.77,0,.175,1); /* on-screen movement */
```

**Per-case accent** is set inline on the page: `<body class="case" data-scene="havan" style="--acc:#8ea8ff">`. Use `var(--acc)`, never a hard-coded accent.

**Scene-local tokens** recreate a client's product UI and stay inside that scope: `.hv` (`--hb --hbd --hc --hk`), `.ib` (`--ib --ibd --ibk --ibl`), `.wl` (`--wp --wk --wk2 --wl2`). Do not use them elsewhere.

### Typography

| Role | Treatment |
| --- | --- |
| Poster headline | `--disp`, weight 200, uppercase |
| Counterpoint inside a headline | `<em>`: weight 200, upright, sentence case |
| Editorial statement, sub-heads | `--serif` (now Manrope) 200, or 300 below 34px |
| Body, UI | `--sans` 300 to 600, 16px / 1.6 |
| Small label | `.lbl` (13px, `--mute`); `.lbl.up` for the tracked uppercase variant |

Sizes are fluid `clamp()` values. There is no fixed type scale or spacing scale: follow the neighbouring section (section padding is about `clamp(72px,9vw,120px) var(--g)`, content max width `.wrap` 1320px). Radii: 4px for media, 99px for pills.

A new headline that should get the poster style has to be added to the selector list at the top of `css/cinema.css`.

## 3. Components

"Components" are CSS classes plus, sometimes, a behaviour hook in JS. No Storybook; the live pages are the documentation.

| Pattern | Markup | Styles / behaviour |
| --- | --- | --- |
| Button | `.pill`, `.pill.solid`, add `.mag` for magnetic | core.css / core.js |
| Text link | `.ul` | core.css |
| Segmented control | `.seg > button[aria-pressed]` | case.css |
| Nav, drawer | `.nav`, `.drawer`, `.burger` | core.css / core.js |
| Contact + footer | `.contact`, `.ch`, `.foot` | core.css |
| Project card | `.wcard` (built from data) | home.css / home.js |
| Project row | `.w-row` | work.css / work.js |
| Pinned scene | `.c-scene` with `.beat` | case.css / case.js `S.<scene>` |
| Detail reel | `.c-reel > .c-track > figure.c-shot` (`.mat`, `.dk`) | case.css / case.js |
| Zoom viewer | automatic on `.c-shot .fr`, `.qf .qi`, `.ag .ph` | cinema.js |
| Palette, running title, annotations | injected per case | cinema.js |

Headline reveal (the mask is what animates):

```html
<h2 class="h2 rv"><span class="ln"><span>See it <em>move</em></span></span></h2>
```

Page skeleton, in load order:

```html
<link rel="stylesheet" href="../css/core.css">
<link rel="stylesheet" href="../css/case.css">   <!-- or home.css / work.css -->
<link rel="stylesheet" href="../css/cinema.css"> <!-- last: it overrides -->
...
<script src="../lib/gsap.min.js"></script>
<script src="../lib/ScrollTrigger.min.js"></script>
<script src="../lib/lenis.min.js"></script>
<script src="../js/core.js"></script>
<script src="../js/case.js"></script>            <!-- or projects.js + home.js / work.js -->
<script src="../js/cinema.js"></script>
```

Internal navigation uses data attributes for the page transition:

```html
<a href="ibm.html" data-go="IBM Design Toolkit" data-kicker="Case 02 / 07">…</a>
```

## 4. Stack and motion

- GSAP 3.12.5 + ScrollTrigger and Lenis 1.1.18, vendored in `lib/`.
- `window.MV` (core.js) is the shared API: `$ $$ rm fine G lenis Seq go lift reveals rise counters splitLines words clamp range smooth`.
- Guard scroll motion with `if (MV.G)`; it is false under reduced motion or if GSAP failed to load. Content must be complete without it (`.rm` class on `<html>`).
- Pinned sections use CSS `position:sticky` inside a tall section, not ScrollTrigger pin (the About section on home is the one exception). Touch scroll stays native.
- Animate `transform`, `opacity` and `clip-path`. No `transition: all`, no `ease-in`, no entrance from `scale(0)`.
- UI feedback under 300ms; `scale:.97` on press; hover movement only inside `@media(hover:hover) and (pointer:fine)`; nothing animates on keyboard actions.
- After injecting content that changes height, call `ScrollTrigger.sort(); ScrollTrigger.refresh();`.

## 5. Assets

| Path | Contents |
| --- | --- |
| `img/cover-<slug>.webp` | tall covers, 887×1774 |
| `img/work/<project>/` | case artefacts; `key.webp` 1260×944, `poster.webp` 1260×1950 |
| `img/q/` | design-question images, 1260×944 |
| `seq/<hero\|method>/<d\|m>/000.webp` | scroll-film frames (desktop / mobile cut) |
| `vid/*.mp4` + `.webp` poster | H.264, no audio |

- Use WebP, relative paths (`../` from `work/`), real `alt` text, and `loading="lazy"` below the fold. Larger screens ship `srcset` (see `img/work/havan/proto/`).
- Do not scale a bitmap much past its native width. Crops use `style="--pos:30% 67%;--z:1.5"`.
- No CDN or optimisation pipeline: compress before committing. Only Google Fonts is external.
- `og:image` must stay an absolute URL.

## 6. Icons

Inline `<svg>` in the markup; no icon files or library. Stroke icons use `fill:none; stroke:currentColor` with round caps. The monogram is `<symbol id="mv">` in each page, used with `<use href="#mv"/>` and class `.mv`. `favicon.svg` is the only icon file. Decorative icons get `aria-hidden="true"`; icon-only buttons get `aria-label`. Arrows in links are text characters (`→ ↗ ↓`).

## 7. Styling and responsive rules

- Plain global CSS with short, section-prefixed class names (`.c-` case, `.w-` work index, `.pt-` prototype, `.vw-` viewer). No CSS Modules or preprocessors.
- Breakpoints: `max-width:899px` / `min-width:900px` is the main split; `700px` for hero tweaks. Use `svh` / `dvh` for full-height stages.
- Touch targets are at least 44px under `pointer:coarse`.
- Dark theme only.

## 8. Structure

```
index.html            home
work/index.html       all projects
work/<slug>.html      seven case studies (case 04 is rendering.html, a collection; pavilion.html is its project 01)
css/  core · home | case | work · cinema
js/   core · projects · home | case | work · cinema
lib/  vendored GSAP, ScrollTrigger, Lenis
img/ seq/ vid/        assets
```

- `js/projects.js` drives the home cards. Its header says it was generated with the case pages, but the generator is **not in this repo**: edit it by hand, and keep `work/index.html` rows and the previous / next links in step.
- Renders and motion pieces live in `js/renders.js` (one block per project, files in `img/render/<folder>/`: `name.webp` + `name-720.webp`, or `video.mp4` + `video.webp`). The page draws itself from that list; update the `05` project counts in `rendering.html` and `pavilion.html` when adding one.
- Shared markup (nav, drawer, footer) is duplicated in every page: change all ten.
- Commentary text lives in `NOTES` and `ANNO` in `js/cinema.js`.

## 9. Content rules

- Site copy is in English.
- Do not invent metrics, clients or outcomes. Sample data and reconstructions stay labelled as such. AI illustrations carry no on-page label (owner's decision); keep "Illustration:" in their `alt` text and the note in README "Sources and notes".

## 10. Run and deploy

```bash
python3 -m http.server 8000
```

GitHub Pages publishes the `main` branch root: https://marianacvilarim.github.io/mariana-vilarim-studio/

## Launch checks

- `404.html` is served for any missing address, so its paths are absolute (`/mariana-vilarim-studio/…`).
- A new page needs `<link rel="canonical">` and a line in `sitemap.xml`.
- The home process section (`img/process`) is four stills of the same view that wipe over each other on scroll; keep them lazy and registered to each other.
