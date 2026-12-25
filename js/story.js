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
