# Mariana Vilarim Studio — portfolio site

Static site, no build step. Upload this whole folder to any static host.

## Pages
- `index.html` — home: preloader, pavilion camera-move hero, selected work, process film, about, contact
- `work/index.html` — all projects: filters by discipline, a projector frame that follows the list
- `work/havan.html`, `work/ibm.html`, `work/simular.html`, `work/white-label.html`, `work/educme.html`,
  `work/data-visualization.html`, `work/pavilion.html` — seven case studies, each with breadcrumb,
  chapter rail, impact figures, key features, details reel, process, previous / all / next

Copy and figures come from marianavilarim-portfolio.com. The White Label and IBM Data Visualization
scenes are illustrations with sample data, and are labelled that way on the page.

## Structure
- `css/core.css` — shared design system (tokens, type, nav, veil, HUD, cursor, footer)
- `css/home.css`, `css/case.css`, `css/work.css` — page styles
- `js/core.js` — shared motion engine (Lenis + GSAP ScrollTrigger, page veil, nav, cursor, frame-sequence loader)
- `js/home.js`, `js/case.js`, `js/work.js` — page timelines and the seven case scenes
- `js/projects.js` — the project list the home page reads (generated together with the case pages)
- `img/work/<project>/` — project images (covers, artifacts, screens)
- `seq/hero` — hero film frames (d = landscape, m = portrait); `img/process` — the four process stages (croqui, sketch, black and white, render)
- `img/` — covers, about photo, render passes, share image (`og.jpg`)

## v7 case-page sections
Each case page now runs, in order: hero → brief → **design question** (words light up while the cover opens) → product scene → **film** (project demo videos, autoplay muted while in view, clip tabs) → **project data** (bars and counters, with the caveat from the slides) → features → details reel → **workflow** (icons draw in, arrows carry on) → previous / all / next → contact.
Order: 01 Havan · 02 IBM Design Toolkit · 03 Simular · 04 Pavilion · 05 IBM Data Visualization · 06 White Label · 07 Educme. Each page has its own accent (`--acc` on `<body>`).

- `img/q/` — design-question images, cropped from the project slides
- `img/work/{dataviz,whitelabel,educme}/key.webp` — key-art covers for those three cases (cards, index, hero, next case). On desktop the hero poster carries the title, so the serif heading there is kept for screen readers only; their design-question image is the original product mockup (`cover.webp`)
- `vid/` — demo films (H.264, no audio) with `.webp` posters
- `img/work/{dataviz,whitelabel,educme}/poster.webp` — the key art mounted on a blurred copy of itself, used on the home cards and the projects index so the tall frames never crop the lettering, and as the phone hero on those three case pages
- `img/work/dataviz/insights-grid.webp`, `img/work/educme/usability-grid.webp` — the slides' one-row strips rearranged into two rows so they fill their frames
- `img/work/whitelabel/flow-map.webp` — the main flow of the White Label navigation map, cropped to fit the details frame
- `vid/ibm-toolkit-tour.mp4` — from IBM-Toolkit-v2.mp4, the first IBM Design Toolkit tab (library, controls, contrast, type, icons)

## Cinema layer
`css/cinema.css` and `js/cinema.js` load last on every page: poster type (Bricolage Grotesque condensed against Instrument Serif), the hero title sequence, the kinetic band on the home page, card tilt, and on each case a sampled colour palette, running title, poster annotations and the zoom viewer.

**Commentary** shown in the viewer and beside the hero poster is in the `NOTES` and `ANNO` objects in `js/cinema.js`. It was drafted from what is visible in each image; edit it in your own voice.

## Sources and notes
Copy and metrics come from the published cases at marianavilarim-portfolio.com, without independent validation. Workflow diagrams are editorial reconstructions. The Havan illustration was AI-generated. Havan films are guided galleries of Havan's App Store images, not recordings of the installed app. IBM and White Label films are conceptual reconstructions with sample data, because the original Adobe XD and Figma prototypes could not be played.

## Deploy
- GitHub Pages: live at https://marianacvilarim.github.io/mariana-vilarim-studio/ (published from the `main` branch root).
- Netlify: drag this folder onto app.netlify.com/drop (or connect a repo, publish directory = this folder).
- Vercel: `vercel deploy` from this folder, or drag it into vercel.com/new.
- `og:image` points at the GitHub Pages URL; change it if you move to another domain.

## Run locally
    python3 -m http.server 8000
then open http://localhost:8000
