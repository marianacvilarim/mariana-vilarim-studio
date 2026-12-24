/* Story layer: the two connections that live outside the sections themselves. */
(() => {
const { $, $$, G, rm } = MV;

// hero -> words: the gallery falls back and dims while the band comes up over it
if (G && !rm) gsap.fromTo('#stage', { yPercent: 0, scale: 1, opacity: 1 }, { yPercent: 35, scale: .94, opacity: .4, ease: 'none', immediateRender: false,
  scrollTrigger: { trigger: '#hero', start: 'bottom bottom', end: 'bottom top', scrub: true } });

// one drawn line from the work list to the monogram: down the left margin, along the last rule, into the mark
const main = $('main'), NS = 'http://www.w3.org/2000/svg';
const svg = document.createElementNS(NS, 'svg'), path = document.createElementNS(NS, 'path');
svg.setAttribute('class', 'thread'); svg.setAttribute('aria-hidden', 'true'); svg.append(path); main.append(svg);
let segs = [], total = 0;
const build = () => {
  segs = []; total = 0; path.removeAttribute('d');
  if (innerWidth < 900) return;
  const o = main.getBoundingClientRect(), box = el => { const r = el.getBoundingClientRect(); return { l: r.left - o.left, t: r.top - o.top, w: r.width, h: r.height, b: r.bottom - o.top }; };
  const link = $('#work .ul:not([hidden])') || $('#work'), a = box(link), rule = box($('.contact .wrap')), mark = box($('.mvbig'));
  const x = Math.max(14, parseFloat(getComputedStyle($('.contact')).paddingLeft) * .4);
  // the monogram starts at (4, 46) of its 68 x 54 drawing
  const s = Math.min(mark.w / 68, mark.h / 54), mx = mark.l + (mark.w - 68 * s) / 2 + 4 * s, my = mark.t + (mark.h - 54 * s) / 2 + 46 * s;
  const sec = $('#work'), end = sec.offsetTop + sec.offsetHeight;
  const turn = a.b + 34, pts = [[a.l + a.w / 2, a.b + 6], [a.l + a.w / 2, turn], [x, turn], [x, rule.t], [mx, rule.t], [mx, my]];
  let d = `M${pts[0]}`;
  for (let i = 1; i < pts.length; i++) {
    const [px, py] = pts[i - 1], [qx, qy] = pts[i], len = Math.abs(qx - px) + Math.abs(qy - py);
    segs.push({ y0: py, y1: qy, len }); total += len; d += `L${pts[i]}`;
  }
  path.setAttribute('d', d);
  path.style.strokeDasharray = `${total} ${total}`;
  draw();
};
// the pen stays about two thirds down the screen; a level run is drawn over the next 160px of scroll
const draw = () => {
  if (!total) return;
  if (rm || !G) { path.style.strokeDashoffset = 0; return; }
  const max = document.documentElement.scrollHeight - innerHeight, y = scrollY >= max - 4 ? 1e9 : scrollY + innerHeight * .66 - (main.getBoundingClientRect().top + scrollY);
  let n = 0;
  for (const s of segs) {
    const span = Math.abs(s.y1 - s.y0) || 160, p = MV.clamp((y - Math.min(s.y0, s.y1)) / span, 0, 1);
    n += s.len * p; if (p < 1) break;
  }
  path.style.strokeDashoffset = total - n;
};
addEventListener('scroll', draw, { passive: true });
if (G && !rm) ScrollTrigger.addEventListener('refresh', build);
addEventListener('resize', () => requestAnimationFrame(build));
$$('.vt button').forEach(b => b.addEventListener('click', () => requestAnimationFrame(build)));
document.fonts.ready.then(() => setTimeout(build, 300));
})();

/* The plan: a small drawing in the corner. Each room is a chapter of the page, the dot walks the route with the scroll. */
(() => {
const { $, $$, clamp } = MV;
// name, anchor, section, room [x, y, w, h], stop on the route
const R = [
  ['Entrance', '#top', '#hero', [8, 96, 66, 96], [40, 144]],
  ['Work', '#work', '#work', [74, 52, 128, 74], [138, 89]],
  ['Inside', '#inside', '#inside', [202, 58, 66, 96], [235, 106]],
  ['Process', '#method', '#method', [268, 70, 84, 74], [310, 108]],
  ['About', '#about', '#about', [238, 154, 114, 72], [295, 190]],
  ['Contact', '#contact', '#contact', [92, 160, 100, 66], [142, 193]],
];
const ROUTE = 'M14 150 H40 C60 150 70 90 138 90 S215 106 235 106 S300 96 310 107 S300 170 295 190 S200 193 142 193';
const map = document.createElement('nav');
map.className = 'plan'; map.setAttribute('aria-label', 'Plan of the site');
map.innerHTML = `<button class="plan-btn" type="button" aria-expanded="false" aria-controls="planPanel" aria-label="Plan of the site">
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h7M14 6h7v14H3V6M10 6v5M10 15v5M14 6v8h7"/></svg></button>
  <div class="plan-panel" id="planPanel"><svg viewBox="0 12 360 218">
  <path class="pl" d="M8 96H74M8 192H74M8 96V136M8 164V192M74 52Q138 18 202 52M74 52V126M202 52V58M202 154H268M268 70H352V226H238V154M192 160H92V226H192ZM74 126H112M164 126H202V154"/>
  <path class="pl thin" d="M112 126A26 26 0 0 1 138 152M164 126A26 26 0 0 0 138 152M8 136A28 28 0 0 1 36 164M84 58Q138 30 192 58M92 68h20M124 61h20M156 61h20M180 70h14M286 96h46M286 104h46M112 204h56M288 200a12 12 0 1 0 24 0a12 12 0 1 0-24 0M323 182a7 7 0 1 0 14 0a7 7 0 1 0-14 0"/>
  <path class="route" d="${ROUTE}"/><path class="walked" d="${ROUTE}"/>
  ${R.map(([n, href, , [x, y, w, h]]) => `<a class="room" href="${href}"><rect x="${x + 2}" y="${y + 2}" width="${w - 4}" height="${h - 4}"/><text x="${x + 8}" y="${y + h - 8}">${n}</text></a>`).join('')}
  <g class="me"><circle class="halo" r="9"/><circle class="you" r="3.5"/></g></svg>
  <p aria-hidden="true"><span>You are in <b></b></span><span>Click a room</span></p></div>`;
document.body.append(map);
const path = $('.walked', map), me = $('.me', map), rooms = $$('.room', map), name = $('b', map);
let L = 0, at = [];
// folded to an icon until asked for; a keyboard opens and closes it at once
const btn = $('.plan-btn', map);
const open = (on, instant) => { map.classList.toggle('instant', instant); map.classList.toggle('open', on); btn.setAttribute('aria-expanded', on); };
btn.addEventListener('click', e => open(!map.classList.contains('open'), e.detail === 0));
rooms.forEach(r => r.addEventListener('click', e => open(false, e.detail === 0)));
addEventListener('pointerdown', e => { if (!map.contains(e.target)) open(false, false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && map.classList.contains('open')) { open(false, true); btn.focus(); } });
const measure = () => {
  L = path.getTotalLength(); path.style.strokeDasharray = `${L} ${L}`;
  at = R.map(r => { let best = 0, d = 1e9; for (let l = 0; l <= L; l += 2) { const p = path.getPointAtLength(l), q = (p.x - r[4][0]) ** 2 + (p.y - r[4][1]) ** 2; if (q < d) { d = q; best = l; } } return best; });
};
// a pinned section sits inside GSAP's spacer: the spacer is what keeps its true place on the page
const els = () => R.map(r => { const e = $(r[2]); return e.parentElement.classList.contains('pin-spacer') ? e.parentElement : e; });
const update = () => {
  if (getComputedStyle(map).display === 'none') return;
  if (!L) measure();
  const mid = innerHeight / 2, box = els().map(e => e.getBoundingClientRect());
  let i = 0; while (i < box.length - 1 && box[i + 1].top <= mid) i++;
  const f = clamp((mid - box[i].top) / box[i].height, 0, 1);
  const l = f >= .5 ? at[i] + ((at[i + 1] ?? at[i]) - at[i]) * (f - .5) : at[i] - (at[i] - (at[i - 1] ?? at[i])) * (.5 - f);
  const p = path.getPointAtLength(l); me.setAttribute('transform', `translate(${p.x} ${p.y})`); path.style.strokeDashoffset = L - l;
  rooms.forEach((r, k) => { r.classList.toggle('on', k === i); k === i ? r.setAttribute('aria-current', 'location') : r.removeAttribute('aria-current'); });
  name.textContent = R[i][0];
  // out of the way on the first screen and over the contact footer
  const show = box[0].bottom < innerHeight * .9 && box[box.length - 1].top > innerHeight * .55;
  map.classList.toggle('show', show);
  if (!show) open(false, true);
};
addEventListener('scroll', update, { passive: true });
addEventListener('resize', update);
update();
})();
