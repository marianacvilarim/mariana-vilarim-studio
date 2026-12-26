# 001 — Cut the page transition from about 2.8 s to under 1 s

- **Status**: DONE
- **Commit**: 8fcce61
- **Severity**: HIGH
- **Category**: Easing & duration
- **Estimated scope**: 1 file, 2 timelines

## Problem

Every click on a link with `data-go` plays a full-screen "veil" before leaving (`MV.go`) and again on arrival (`MV.lift`). Both run one after the other, about 2.8 s of animation on top of the page load.

```js
// js/core.js — current, MV.go
    .fromTo(veil, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: .9, ease: 'expo.inOut' })
    .fromTo($$('.veil-in > *', veil), { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .7, stagger: .06, ease: 'expo.out' }, '-=.35')
    .fromTo($('.veil-bar i', veil), { scaleX: 0 }, { scaleX: 1, duration: .5, ease: 'power2.inOut' }, '-=.4');
// js/core.js — current, MV.lift
    .to($$('.veil-in > *', veil), { y: -20, autoAlpha: 0, duration: .3, stagger: .03, ease: 'power2.out' })
    .fromTo(veil, { clipPath: 'inset(0 0 0% 0)' }, { clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'expo.inOut' }, '-=.15');
```

## Target

About 0.55 s out and 0.37 s in.

```js
// MV.go
    .fromTo(veil, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: .35, ease: 'power3.inOut' })
    .fromTo($$('.veil-in > *', veil), { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .25, stagger: .03, ease: 'power3.out' }, '-=.15')
    .fromTo($('.veil-bar i', veil), { scaleX: 0 }, { scaleX: 1, duration: .2, ease: 'power2.inOut' }, '-=.3');
// MV.lift
    .to($$('.veil-in > *', veil), { y: -12, autoAlpha: 0, duration: .12, stagger: .01, ease: 'power2.out' })
    .fromTo(veil, { clipPath: 'inset(0 0 0% 0)' }, { clipPath: 'inset(0 0 100% 0)', duration: .3, ease: 'power3.inOut' }, '-=.08');
```

## Repo conventions to follow

Static site, no build. Motion is GSAP (`gsap.to` / `gsap.timeline`), guarded by `G` (GSAP present and motion allowed) and `rm` (reduced motion) from `js/core.js`. Keep those guards.

## Steps

1. In `js/core.js`, replace the three tweens in `MV.go` with the three target lines.
2. In the same file, replace the two tweens in `MV.lift` with the two target lines.

## Boundaries

- Do NOT touch the cover-to-case view transition (the `pageswap` block and `css/core.css`).
- Do NOT change the veil markup.
- Do NOT add dependencies.
- If the code you find does not match the excerpt above, STOP and report instead of improvising.

## Verification

- **Mechanical**: `node --check js/core.js` exits 0; no console errors on the home page and on `work/havan.html`.
- **Feel check**: serve the folder (`python3 -m http.server`) and confirm:
  - Home → "All projects": the cut reads as one quick move and the title on the veil is visible for an instant.
  - Browser back after a transition never leaves the veil stuck on screen.
  - With "reduce motion" on, pages change with no veil.
- **Done when**: the time from click to the new page being visible, on a local server, is under 1.2 s.
