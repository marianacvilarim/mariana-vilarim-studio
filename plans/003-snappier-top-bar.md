# 003 — Bring the top bar back in 0.25 s

- **Status**: DONE
- **Commit**: 8fcce61
- **Severity**: MEDIUM
- **Category**: Easing & duration
- **Estimated scope**: 1 file, 1 line

## Problem

The top bar hides on scroll down and returns on scroll up, many times per visit. Returning takes 0.7 s.

```js
// js/core.js — current
  if (G) gsap.to(nav, { yPercent: show ? 0 : -110, duration: show ? .7 : .35, ease: show ? 'expo.out' : 'power2.out', overwrite: 'auto' });
```

## Target

```js
  if (G) gsap.to(nav, { yPercent: show ? 0 : -110, duration: show ? .25 : .2, ease: 'power3.out', overwrite: 'auto' });
```

## Repo conventions to follow

Static site, no build. Motion is GSAP (`gsap.to` / `gsap.timeline`), guarded by `G` (GSAP present and motion allowed) and `rm` (reduced motion) from `js/core.js`. Keep those guards.

## Steps

1. Replace that line in `showNav` in `js/core.js`.

## Boundaries

- Do NOT change when the bar shows or hides (`MV.navScroll`), or the keyboard-focus behaviour.
- Do NOT add dependencies.
- If the code you find does not match the excerpt above, STOP and report instead of improvising.

## Verification

- **Mechanical**: `node --check js/core.js` exits 0; no console errors on the home page and on `work/havan.html`.
- **Feel check**: serve the folder (`python3 -m http.server`) and confirm:
  - Scroll down then slightly up: the bar is there almost at once.
  - Reverse direction quickly: it turns around from where it is, with no jump.
  - Tab into the page: the bar stays visible while it has focus.
- **Done when**: the bar finishes returning within 0.25 s.
