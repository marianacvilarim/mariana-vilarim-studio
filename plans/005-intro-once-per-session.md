# 005 — Show the home intro once per session

- **Status**: DONE
- **Commit**: 8fcce61
- **Severity**: MEDIUM
- **Category**: Purpose & frequency
- **Estimated scope**: 3 files, small

## Problem

The intro screen with the percentage plays on every visit to the home page, including reloads and returns by the browser. It measured 2.1 s on a local server and can last up to 8 s on a slow desktop connection. It is only skipped when arriving from a case through the veil.

```js
// js/home.js:41 — current
let entered = false; const t0 = performance.now(), quick = MV.arrived;
```

```html
<!-- index.html:16 — current -->
<script>try{if(sessionStorage.getItem('mv-veil'))document.documentElement.classList.add('veiled')}catch(e){}</script>
```

## Target

First visit of a browser session plays it; later visits in the same session take the existing `quick` path, with no flash of the intro screen.

```html
<script>try{var s=sessionStorage,c=document.documentElement.classList;if(s.getItem('mv-veil'))c.add('veiled');if(s.getItem('mv-seen'))c.add('seen')}catch(e){}</script>
```
```css
.seen .pre{display:none}
```
```js
let seen = false; try { seen = !!sessionStorage.getItem('mv-seen'); sessionStorage.setItem('mv-seen', '1'); } catch (e) {}
let entered = false; const t0 = performance.now(), quick = MV.arrived || seen;
```

## Repo conventions to follow

`sessionStorage` is already used with a `try/catch` and an `mv-` prefix (`mv-veil`, `mv-vt`).

## Steps

1. In `index.html`, replace the line 16 script with the target script.
2. In `css/home.css`, add `.seen .pre{display:none}` after the `.pre .rule` rule.
3. In `js/home.js`, replace line 41 with the two target lines.

## Boundaries

- Do NOT change the first-visit intro or its timing.
- Do NOT add dependencies.
- If the code you find does not match the excerpt above, STOP and report instead of improvising.

## Verification

- **Mechanical**: `node --check js/home.js` exits 0; no console errors on the home page and on `work/havan.html`.
- **Feel check**: serve the folder (`python3 -m http.server`) and confirm:
  - New private window: the intro plays once.
  - Reload, or leave and return: the hero appears directly, with no dark flash of the intro.
  - Open `/#about` on a return visit: it lands on the section.
  - Coming back from a case through the veil still works.
- **Done when**: the second load of the home page in one session shows no intro screen.
