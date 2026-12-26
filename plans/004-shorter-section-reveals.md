# 004 — Shorten the entrances that repeat in every section

- **Status**: DONE
- **Commit**: 8fcce61
- **Severity**: MEDIUM
- **Category**: Easing & duration
- **Estimated scope**: 1 file, 3 lines

## Problem

Section headings, text blocks and numbers animate again in every section of seven case pages: 1.4 s, 1.2 s and 2.2 s. The text is still arriving when the reader is already there.

```js
// js/core.js — current
  MV.reveals = (root = document) => $$('.rv .ln>span', root).forEach(el => gsap.from(el, { yPercent: 115, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } }));
  MV.rise = (root = document) => $$('.fx', root).forEach(el => gsap.from(el, { y: 36, autoAlpha: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } }));
    gsap.to(o, { v: to, duration: 2.2, ease: 'expo.out', onUpdate: () => el.textContent = (el.dataset.prefix || '') + fmt(o.v), scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
```

## Target

Same eases and triggers, shorter:

- headings: `duration: .7`
- text blocks: `y: 24`, `duration: .6`
- counters: `duration: 1.2`

## Repo conventions to follow

Static site, no build. Motion is GSAP (`gsap.to` / `gsap.timeline`), guarded by `G` (GSAP present and motion allowed) and `rm` (reduced motion) from `js/core.js`. Keep those guards.

## Steps

1. In `MV.reveals`, change `duration: 1.4` to `duration: .7`.
2. In `MV.rise`, change `y: 36` to `y: 24` and `duration: 1.2` to `duration: .6`.
3. In `MV.counters`, change `duration: 2.2` to `duration: 1.2`.

## Boundaries

- Do NOT change the hero openings (`js/home.js`, `js/case.js` title, `js/work.js` title) or any scroll-scrubbed timeline.
- Do NOT add dependencies.
- If the code you find does not match the excerpt above, STOP and report instead of improvising.

## Verification

- **Mechanical**: `node --check js/core.js` exits 0; no console errors on the home page and on `work/havan.html`.
- **Feel check**: serve the folder (`python3 -m http.server`) and confirm:
  - Scroll a case at a normal pace: each heading has landed by the time it reaches the middle of the screen.
  - Numbers in the result section still count visibly, then stop.
  - With "reduce motion" on, everything is static and readable.
- **Done when**: no section entrance lasts more than 0.7 s and counters end at 1.2 s.
