/* All projects: title sequence, filters, and the projector that follows the row in the middle of the screen */
(() => {
const { $, $$, G, fine, clamp, range } = MV;
const rows = $$('.w-row'), imgs = $$('.w-fr img'), num = $('#wn'), tc = $('#wtc'), none = $('.w-none');
const wide = () => innerWidth >= 900;
let cur = -1, hover = -1;

// ---------- projector: the active row's poster wipes up over the last one ----------
const show = i => {
  if (i === cur || i < 0) return; const prev = cur; cur = i;
  rows.forEach((r, k) => r.classList.toggle('on', k === i));
  if (num) num.textContent = String(i + 1).padStart(2, '0');
  const im = imgs[i]; if (!im) return;
  imgs.forEach((x, k) => x.style.zIndex = k === i ? 3 : k === prev ? 2 : 1);
  if (G) {
    gsap.fromTo(im, { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.18 }, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 1.1, ease: 'expo.inOut', overwrite: true,
      onComplete: () => imgs.forEach((x, k) => { if (k !== i) x.classList.remove('on'); }) });
    im.classList.add('on');
  } else { imgs.forEach((x, k) => x.classList.toggle('on', k === i)); }
};
const pick = () => {
  if (hover > -1 && wide()) return show(hover);
  const mid = innerHeight / 2; let best = -1, d = 1e9;
  rows.forEach((r, k) => { if (r.classList.contains('out')) return; const b = r.getBoundingClientRect(), c = Math.abs(b.top + b.height / 2 - mid); if (c < d) { d = c; best = k; } });
  show(best);
};
rows.forEach((r, k) => {
  r.addEventListener('pointerenter', () => { if (!fine) return; hover = k; show(k); });
  r.addEventListener('pointerleave', () => { hover = -1; });
  r.addEventListener('focusin', () => show(k));
});
addEventListener('scroll', pick, { passive: true }); addEventListener('resize', pick);

// ---------- filters ----------
const pills = $$('.w-f .pill');
pills.forEach(b => b.addEventListener('click', () => {
  const t = b.dataset.t;
  pills.forEach(x => x.setAttribute('aria-pressed', x === b));
  const vis = rows.filter(r => t === '*' || r.dataset.tags.split('|').includes(t));
  rows.forEach(r => r.classList.toggle('out', !vis.includes(r)));
  none.hidden = vis.length > 0;
  if (G) gsap.fromTo(vis.map(r => r.firstElementChild), { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .9, ease: 'expo.out', stagger: .05, clearProps: 'opacity,visibility,transform' });
  window.ScrollTrigger && ScrollTrigger.refresh();
  const top = $('#list').getBoundingClientRect().top + scrollY - 20;
  if (scrollY > top) MV.lenis ? MV.lenis.scrollTo(top, { duration: 1.2 }) : scrollTo(0, top);
  cur = -1; requestAnimationFrame(pick);
}));

if (!G) { pick(); MV.lift(); return; }

// ---------- arrival: the title rises, the lights come up ----------
const H = $$('.w-h .ln>span');
gsap.set(H, { yPercent: 110 });
document.fonts.ready.then(() => MV.lift()).then(() => {
  gsap.to(H, { yPercent: 0, duration: 1.6, ease: 'expo.out', stagger: .12 });
  gsap.from('.w-k, .w-sub', { autoAlpha: 0, y: 20, duration: 1.2, ease: 'expo.out', stagger: .08, delay: .35 });
});
MV.reveals(); MV.counters();

// the title sequence leaves as the list comes in
gsap.timeline({ scrollTrigger: { trigger: '.w-hero', start: 'top top', end: 'bottom top', scrub: .5 } })
  .to('.w-h', { yPercent: -22, autoAlpha: .15, ease: 'none' }, 0);

// projector: frame drifts a little inside, timecode runs with the list
const list = $('#list');
ScrollTrigger.create({ trigger: list, start: 'top bottom', end: 'bottom top', onUpdate: s => {
  const f = Math.round(s.progress * 1440); tc.textContent = `00:${String(Math.floor(f / 1440)).padStart(2, '0')}:${String(Math.floor(f / 24) % 60).padStart(2, '0')}:${String(f % 24).padStart(2, '0')}`;
  $('.w-fr').style.setProperty('--dy', `${(s.progress - .5) * -5}%`);
} });
gsap.from('.w-fr', { clipPath: 'inset(18% 14% 18% 14% round 6px)', duration: 1.6, ease: 'expo.inOut', scrollTrigger: { trigger: list, start: 'top 75%' } });

// phone: each row's image eases inside its frame as it passes
$$('.w-img img').forEach(im => gsap.fromTo(im, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: im.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));
// rows rise in on first sight
rows.forEach(r => gsap.from(r.firstElementChild, { y: 40, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: r, start: 'top 92%' } }));

// contact monogram
const mvb = $('.mvbig path');
mvb && gsap.fromTo(mvb, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.contact', start: 'top 75%', end: 'bottom bottom', scrub: true } });
pick();
})();
