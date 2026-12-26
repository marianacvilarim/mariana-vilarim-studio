# 002 — Make menu and filter scrolls quick

- **Status**: DONE
- **Commit**: 8fcce61
- **Severity**: HIGH
- **Category**: Easing & duration
- **Estimated scope**: 2 files, 2 lines

## Problem

Clicking an in-page link (menu, chapter rail, "View work") scrolls for 2 s. Changing a filter on the projects page scrolls for 1.2 s. The visitor already chose where to go and has to wait.

```js
// js/core.js — current
    if (el !== null) { e.preventDefault(); lenis.scrollTo(el, { duration: 2, easing: t => 1 - Math.pow(1 - t, 4) }); }
// js/work.js:45 — current
  if (scrollY > top) MV.lenis ? MV.lenis.scrollTo(top, { duration: 1.2 }) : scrollTo(0, top);
```

## Target

```js
// js/core.js
    if (el !== null) { e.preventDefault(); lenis.scrollTo(el, { duration: .8, easing: t => 1 - Math.pow(1 - t, 4) }); }
// js/work.js
  if (scrollY > top) MV.lenis ? MV.lenis.scrollTo(top, { duration: .6 }) : scrollTo(0, top);
```

## Repo conventions to follow

Lenis is reached through `MV.lenis`; keep the quartic ease-out already used.

## Steps

1. Edit the anchor handler in `js/core.js`.
2. Edit line 45 of `js/work.js`.

## Boundaries

- Do NOT change the `lerp` or `wheelMultiplier` of Lenis, or any `immediate: true` jump.
- Do NOT add dependencies.
- If the code you find does not match the excerpt above, STOP and report instead of improvising.

## Verification

- **Mechanical**: `node --check js/core.js && node --check js/work.js` exits 0; no console errors on the home page and on `work/havan.html`.
- **Feel check**: serve the folder (`python3 -m http.server`) and confirm:
  - Home: "Process" and "About" in the top bar arrive in under a second and settle softly.
  - On a case page, chapter rail links do the same.
  - Pinned sections passed on the way do not end in a half state.
- **Done when**: an in-page link reaches its target in about 0.8 s.
