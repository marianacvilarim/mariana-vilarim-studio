/* Home: preloader → hero camera move → work → process film → about → contact */
(() => {
const { $, $$, G, rm, fine } = MV;

// ---------- content: every case study (js/projects.js, generated with the case pages) ----------
const cases = (window.MV_PROJECTS || []).map(c => ({ ...c, href: `work/${c.slug}.html` }));
const NN = String(cases.length).padStart(2, '0');
const go = c => `href="${c.href}" data-go="${c.t}" data-kicker="${c.kick}"`;
$('#wgrid').innerHTML = cases.map((c, i) => `<a class="wcard" ${go(c)} data-cursor="View" data-pull=".fr"><div class="fr"><span class="num tnum" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><div class="mg"><div class="zm"><img src="${c.img}" alt="${c.t} cover" loading="lazy" style="object-position:${c.pos}"></div></div></div><div class="cap"><h3 class="sl">${c.t}<span class="ar" aria-hidden="true">→</span></h3><span class="k">${c.k}</span></div></a>`).join('')
  + `<a class="wcard all" href="work/index.html" data-go="All projects" data-kicker="Work" data-cursor="Open" data-pull=".fr"><div class="fr"><div class="mg"><div class="zm">${cases.slice(0, 4).map(c => `<img src="${c.img}" alt="" loading="lazy" style="object-position:${c.pos}">`).join('')}</div></div><span class="allt"><b>All <em>work</em></b><span class="tnum">${NN} projects →</span></span></div><div class="cap"><h3 class="sl">All projects<span class="ar" aria-hidden="true">→</span></h3><span class="k">Filter by discipline</span></div></a>`;
$('#wlist').innerHTML = cases.map((c, i) => `<a class="wrow" ${go(c)} data-img="${c.img}"><span class="n tnum">${String(i + 1).padStart(2, '0')}</span><h3>${c.t}</h3><span class="k">${c.k}</span><span class="d">${c.d}</span><span class="ar" aria-hidden="true">→</span></a>`).join('');
document.querySelectorAll('.wcount').forEach(el => el.textContent = NN);

// the four phases of the Double Diamond
const steps = [
  { t: 'Discover', tag: 'Sketch', d: 'It starts as a rough *sketch*: who comes in, what they need, where they go. *Research* before answers.' },
  { t: 'Define', tag: 'Structure', d: 'The sketch gets *structure*: the problem, the *priorities* and the *flows* the design has to serve.' },
  { t: 'Develop', tag: 'Volume', d: 'Ideas take *volume* in black and white: *wireframes*, *models* and tests, before any colour.' },
  { t: 'Deliver', tag: 'Colour', d: 'The last step is a *digital product* in full colour: *UX design* or *3D and motion*. <a class="ul" href="work/rendering.html" data-go="3D Rendering + Motion" data-kicker="Case 04 / 07">See the renders →</a>' },
];
$('#plist').innerHTML = steps.map((s, i) => `<div class="prow">${G ? `<button type="button" class="ph" aria-expanded="false" aria-controls="pd-${i + 1}">` : '<div class="ph">'}<span class="n tnum">0${i + 1}</span><b>${s.t}</b><i class="pm" aria-hidden="true"></i>${G ? '</button>' : '</div>'}<div class="pd" id="pd-${i + 1}"><div><p>${s.d.replace(/\*(.+?)\*/g, '<span class="kw">$1</span>')}</p></div></div><span class="pf" aria-hidden="true"></span></div>`).join('');

const W = MV.words($('#lit'));

// ---------- work view: grid or index ----------
$$('.vt button').forEach(b => b.addEventListener('click', () => {
  const idx = b.dataset.v === 'index';
  $$('.vt button').forEach(x => x.setAttribute('aria-pressed', x === b));
  const sec = $('#work'), inside = sec.getBoundingClientRect().top < 0;
  $('#wgrid').hidden = idx; $('#wlist').hidden = !idx;
  window.ScrollTrigger && ScrollTrigger.refresh();
  if (inside && G) { const y = sec.getBoundingClientRect().top + scrollY; MV.lenis ? MV.lenis.scrollTo(y, { immediate: true }) : scrollTo(0, y); }
}));
MV.trackSections(['work', 'method', 'about', 'contact']);

// ---------- films ----------
const heroSeq = MV.Seq($('#heroCv'), 'hero', { d: 150, m: 75 });
// the process film is a landscape frame at every width: phones get the 720px cut, wider screens the 1280px one
const methSeq = MV.Seq($('#methodCv'), 'method', 110, { set: innerWidth < 900 ? 'm' : 'd' });

// ---------- preloader: real progress = key frames decoded. Skipped when arriving from a case, or after the first visit of a session ----------
let seen = false; try { seen = !!sessionStorage.getItem('mv-seen'); sessionStorage.setItem('mv-seen', '1'); } catch (e) {}
let entered = false; const t0 = performance.now(), quick = MV.arrived || seen;
if (quick) $('#pre').style.display = 'none';
heroSeq.onload = () => {
  if (!$('#pre')) return; // removed under reduced motion, while frames are still arriving
  const need = quick ? 1 : heroSeq.keyCount, p = Math.min(1, heroSeq.loaded / need);
  $('#preNum').textContent = Math.round(p * 100); $('#preRule').style.transform = `scaleX(${p})`;
  if (p >= 1 && !entered) { entered = true; setTimeout(enter, quick ? 0 : Math.max(0, 700 - (performance.now() - t0))); }
};
if (G && !quick) gsap.from('#pre .mid .ln>span', { yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: .08 });
heroSeq.start(8);
setTimeout(() => { if (!entered) { entered = true; enter(); } }, quick ? 2500 : matchMedia('(pointer:coarse)').matches ? 5000 : 8000);

function enter() {
  document.body.classList.remove('lock');
  if (!G) { methSeq.start(4); $('#pre').remove(); MV.lift(); heroSeq.draw(0); methSeq.draw(methSeq.N - 1); $$('.prow').forEach(r => r.classList.add('on')); $$('.kw').forEach(k => k.classList.add('is-lit')); $('#mframe').classList.add('full'); W.forEach(w => w.style.color = 'var(--ink)'); return; }
  const tl = gsap.timeline();
  const jump = () => { const t = location.hash && document.querySelector(location.hash); if (t) MV.lenis ? MV.lenis.scrollTo(t, { immediate: true, force: true }) : t.scrollIntoView(); };
  if (quick) {
    jump(); MV.lift(); tl.set('#pre', { display: 'none' }, 0);
    if (MV.arrived && scrollY < 40) tl.from('.ta .ln:not(.mega)>span', { y: () => innerHeight * .22, duration: 1.6, ease: 'expo.out', stagger: .1 }, .5).from('#intro', { autoAlpha: 0, y: 24, duration: 1.2, ease: 'expo.out' }, .85);
    return;
  }
  // One move, not a queue: the wipe uncovers a hero that is already in place.
  // The panel carries its own content away (no separate fade, so no empty frame between them); the
  // headline (lead) rises under the wipe's second half; intro (support) and chrome (decoration, fade
  // only) land with it.
  jump(); gsap.set('#pre', { pointerEvents: 'none' });
  tl.to('#pre', { clipPath: 'inset(0 0 100% 0)', duration: .9, ease: 'power3.inOut' }, 0)
    .to('#pre .mid, #pre .top, #pre .bot', { y: () => -innerHeight * .06, duration: .9, ease: 'power3.inOut' }, 0)
    .set('#pre', { display: 'none' })
    .from('.ta .ln:not(.mega)>span', { y: i => innerHeight * (i ? .09 : .13), duration: 1.2, ease: 'expo.out', stagger: .09 }, .38)
    .from('#intro', { autoAlpha: 0, y: 14, duration: .9, ease: 'expo.out' }, .62)
    .from('.hud, .nav', { autoAlpha: 0, duration: .7, ease: 'power1.out' }, .62);
}

// ---------- index view: preview follows the pointer ----------
if (fine && G) {
  const peek = $('#peek'), pim = $('img', peek), px = gsap.quickTo(peek, 'x', { duration: .6, ease: 'expo.out' }), py = gsap.quickTo(peek, 'y', { duration: .6, ease: 'expo.out' }), pr = gsap.quickTo(peek, 'rotation', { duration: .8, ease: 'expo.out' });
  let lx = 0;
  $('#wlist').addEventListener('pointermove', e => { const row = e.target.closest('.wrow'); if (!row) return; if (pim.getAttribute('src') !== row.dataset.img) pim.src = row.dataset.img; peek.classList.add('on'); px(e.clientX + 120); py(e.clientY); pr(MV.clamp((e.clientX - lx) * .4, -8, 8)); lx = e.clientX; });
  $('#wlist').addEventListener('pointerleave', () => peek.classList.remove('on'));
  addEventListener('scroll', () => peek.classList.remove('on'), { passive: true });
}

if (!G) return;

// ---- Chapter 1: hero camera move (30 s film, 24 fps) ----
const ln = s => $$(s + ' .ln>span');
gsap.set(ln('.tb'), { yPercent: 110 }); gsap.set(ln('.tc'), { yPercent: 110 });
const H = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom bottom', scrub: .5,
  onUpdate: s => {
    const f = Math.round(s.progress * 720); heroSeq.draw(Math.round(s.progress * (heroSeq.N - 1)));
    $('#hbar').style.transform = `scaleX(${s.progress})`;
    $('#tc').textContent = `00:00:${String(Math.floor(f / 24)).padStart(2, '0')}:${String(f % 24).padStart(2, '0')}`;
    const p = s.progress; $('#hlabel').textContent = p < .18 ? 'Outside' : p < .44 ? 'The wall' : p < .74 ? 'Interiors' : 'Work';
  } } });
H.to({}, { duration: .03 }, .01)
 .fromTo('#intro > *', { y: 0, autoAlpha: 1 }, { y: -24, autoAlpha: 0, duration: .04, stagger: .01, immediateRender: false }, .05)
 .to('#stage', { '--lb': 0, duration: .18, ease: 'power2.inOut' }, .08)
 .to(ln('.ta'), { yPercent: -110, duration: .04, stagger: .012, ease: 'power3.inOut' }, .11)
 .to(ln('#sub1'), { yPercent: 0, duration: .05, ease: 'power3.out' }, .20)
 .to(ln('#sub1'), { yPercent: -110, duration: .04, ease: 'power3.inOut' }, .37)
 .to(ln('.tc'), { yPercent: 0, duration: .06, stagger: .02, ease: 'power3.out' }, .47)
 .to(ln('.tc'), { yPercent: -110, duration: .04, stagger: .012, ease: 'power3.inOut' }, .62)
 .fromTo('#intro > *', { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .08, stagger: .03, ease: 'power3.out', immediateRender: false }, .80)
 .to({}, { duration: .06 }, .94);
[.20, .47, .80].forEach(x => { const t = document.createElement('span'); t.className = 'tk'; t.style.left = x * 100 + '%'; $('#hbarWrap').append(t); });

MV.reveals(); MV.counters();
const mm = gsap.matchMedia();

// ---- Chapter 2: work. Each cover unmasks bottom → top, title rises; scroll speed leans the row ----
const reveal = desktop => {
  $$('.wcard').forEach((c, i) => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: c, start: desktop ? 'top 82%' : 'top 88%', once: true }, delay: desktop ? i * .12 : 0 });
    if (desktop) tl.fromTo(c.querySelector('.fr'), { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'expo.inOut' })
      .fromTo(c.querySelector('img'), { scale: 1.22, yPercent: 6 }, { scale: 1, yPercent: 0, duration: 1.7, ease: 'expo.out' }, 0);
    else tl.fromTo(c.querySelector('img'), { scale: 1.08 }, { scale: 1, duration: 1.2, ease: 'expo.out' });
    tl.fromTo(c.querySelectorAll('.cap .ln>span'), { yPercent: 110 }, { yPercent: 0, duration: 1, stagger: .08, ease: 'expo.out' }, desktop ? .55 : .1)
      .fromTo(c.querySelector('.cap .k'), { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: .9, ease: 'expo.inOut' }, desktop ? .7 : .2);
  });
};
// The wall: on wide screens the covers hang in one row and scrolling walks along it, like the hero's gallery.
// Sticky stage (no pin); the section grows by exactly the distance the row has to travel.
const wallWalk = () => {
  const sec = $('#work'), grid = $('#wgrid'), wrap = grid.parentElement, cards = $$('.wcard', grid);
  const bar = document.createElement('div'); bar.className = 'wbar'; bar.setAttribute('aria-hidden', 'true'); bar.innerHTML = '<i></i>'; grid.after(bar);
  const fill = bar.firstChild;
  let dist = 0;
  const size = () => {
    const on = !grid.hidden; sec.classList.toggle('reel', on); bar.hidden = !on; sec.style.height = ''; dist = 0;
    if (!on) return;
    dist = Math.max(0, grid.scrollWidth - wrap.clientWidth); sec.style.height = `${innerHeight + dist}px`;
  };
  // each picture slides a little inside its frame as the frame crosses the screen
  const drift = () => cards.forEach(c => { const r = c.getBoundingClientRect(), p = MV.clamp((r.left + r.width / 2) / innerWidth, 0, 1); gsap.set(c.querySelector('.mg'), { xPercent: (p - .5) * 5 }); });
  size(); ScrollTrigger.addEventListener('refreshInit', size);
  const tw = gsap.to(grid, { x: () => -dist, ease: 'none', onUpdate: drift, scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom bottom', scrub: .4, invalidateOnRefresh: true,
    onUpdate: s => { fill.style.transform = `scaleX(${s.progress})`; }, onRefresh: drift } });
  // keyboard: bring the focused cover into view at once
  const focus = e => {
    const c = e.target.closest('.wcard'); if (!c || !dist || !e.target.matches(':focus-visible')) return;
    const x = MV.clamp(c.offsetLeft - (wrap.clientWidth - c.offsetWidth) / 2, 0, dist), y = sec.getBoundingClientRect().top + scrollY + x;
    MV.lenis ? MV.lenis.scrollTo(y, { immediate: true }) : scrollTo(0, y);
  };
  grid.addEventListener('focusin', focus);
  ScrollTrigger.sort();
  return () => {
    ScrollTrigger.removeEventListener('refreshInit', size); grid.removeEventListener('focusin', focus); tw.scrollTrigger?.kill(); tw.kill();
    sec.classList.remove('reel'); sec.style.height = ''; bar.remove(); gsap.set(grid, { clearProps: 'transform' }); cards.forEach(c => gsap.set(c.querySelector('.mg'), { xPercent: 0 }));
  };
};
// ---- step inside: the doorway opens as you scroll, then a lens shows the line drawing under the render ----
(() => {
  const sec = $('#inside'), door = $('.imm-door', sec), lines = $('.imm-lines', sec), ring = $('.imm-ring', sec), tx = $('.imm-tx', sec);
  sec.classList.add('live');
  let prog = 0, px = null, py = null, join = false;
  const out = { full: 0, t: 0 }, pic = $('.imm-pic', sec), pinsBox = $('.imm-pins', sec);
  // the lens follows the pointer; with touch (or before the pointer arrives) scrolling sweeps it across
  const lens = () => {
    const w = door.clientWidth, h = door.clientHeight, open = MV.clamp((prog - .5) / .12, 0, 1);
    const x = px ?? w * (.2 + .6 * MV.clamp((prog - .5) / .45, 0, 1)), y = py ?? h * .46;
    const R = Math.min(230, Math.max(110, w * .14));
    // at the end of the section the lens opens until the whole screen is the drawing
    const reach = open * R + out.full * (Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) - R);
    lines.style.clipPath = `circle(${reach}px at ${x}px ${y}px)`;
    ring.style.opacity = out.full ? Math.max(0, 1 - out.full * 3) : '';
    ring.style.width = ring.style.height = `${R * 2}px`;
    ring.style.transform = `translate(${x - R}px, ${y - R}px) scale(${open})`;
    sec.classList.toggle('lens', open > 0);
  };
  const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: sec, start: 'top top', end: () => join ? `+=${innerHeight * .9}` : 'bottom bottom', scrub: true, invalidateOnRefresh: false,
    onUpdate: s => { prog = s.progress; lens(); } } });
  // the architect's drawing: the doorway outline and two dimension lines, drawn in as the section arrives
  const [frame, dimH, dimV] = $$('.imm-draw path', sec), draw = $('.imm-draw', sec);
  gsap.to([frame, dimH, dimV], { strokeDashoffset: 0, ease: 'none', stagger: .15, scrollTrigger: { trigger: sec, start: 'top 95%', end: 'top top', scrub: .4 } });
  // markers: positioned on the picture's own coordinates (1280 × 720, object-fit: cover)
  const pins = $$('.imm-pin', sec);
  const place = () => {
    const w = door.clientWidth, h = door.clientHeight, s = Math.max(w / 1280, h / 720);
    pins.forEach(p => {
      const x = (w - 1280 * s) / 2 + p.dataset.x * s, y = (h - 720 * s) / 2 + p.dataset.y * s, half = p.firstChild.offsetWidth / 2 + 10;
      p.style.left = `${x}px`; p.style.top = `${y}px`;
      p.firstChild.style.marginLeft = `${MV.clamp(x, half, w - half) - x}px`;
      p.hidden = x < 24 || x > w - 24;
    });
  };
  place(); ScrollTrigger.addEventListener('refresh', place);
  // an arched doorway (round top, straight jambs) widening until it is the whole screen
  const arch = { t: 0 };
  // the full-screen drawing shrinks into the exact rectangle of the process film, cropped the same way
  const handOff = (w, h) => {
    const t = out.t; door.style.setProperty('--shade', 1 - out.full);
    if (!t) { pic.style.transform = ''; return; }
    const stage = $('#mstage').getBoundingClientRect(), f = $('#mframe').getBoundingClientRect();
    const l = f.left - stage.left, u = f.top - stage.top, k = Math.max(f.width / 1280, f.height / 720) / Math.max(w / 1280, h / 720);
    door.style.clipPath = `inset(${u * t}px ${(w - l - f.width) * t}px ${(h - u - f.height) * t}px ${l * t}px round ${4 * t}px)`;
    pic.style.transform = `translate(${(l + f.width / 2 - w / 2) * t}px, ${(u + f.height / 2 - h / 2) * t}px) scale(${1 + (k - 1) * t})`;
  };
  const shape = () => {
    const w = door.clientWidth, h = door.clientHeight, k = 1 - arch.t, side = k * (w - Math.min(w * .7, h * .44)) / 2, top = k * h * .16, bot = k * h * .26, r = k * (w - side * 2) / 2;
    door.style.clipPath = `inset(${top}px ${side}px ${bot}px ${side}px round ${r}px ${r}px 0px 0px)`;
    if (join) handOff(w, h);
    // outline 14px outside the opening; it fades as the doorway grows past it
    const g = 14, x0 = side - g, x1 = w - side + g, y0 = top - g, y1 = h - bot, a = r + g;
    frame.setAttribute('d', `M${x0} ${y1}V${y0 + a}A${a} ${a} 0 0 1 ${x0 + a} ${y0}H${x1 - a}A${a} ${a} 0 0 1 ${x1} ${y0 + a}V${y1}`);
    dimH.setAttribute('d', `M${x0} ${y1 + 28}H${x1}M${x0} ${y1 + 20}v16M${x1} ${y1 + 20}v16`);
    dimV.setAttribute('d', `M${x1 + 28} ${y0}V${y1}M${x1 + 20} ${y0}h16M${x1 + 20} ${y1}h16`);
    draw.style.opacity = MV.clamp(1 - arch.t * 2.2, 0, 1);
  };
  tl.fromTo(arch, { t: 0 }, { t: 1, duration: .5, ease: 'power2.inOut', onUpdate: shape }, 0)
    .fromTo($$('.imm-img', sec), { scale: 1.25 }, { scale: 1, duration: .5 }, 0)
    .fromTo(tx, { y: 40, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .14, ease: 'power2.out' }, .42)
    .fromTo(pins, { autoAlpha: 0 }, { autoAlpha: 1, duration: .04, stagger: .05 }, .56)
    .fromTo($$('.imm-pin i', sec), { scaleY: 0 }, { scaleY: 1, duration: .08, stagger: .05, ease: 'power2.out' }, .56)
    .to({}, { duration: .2 }, .8);
  shape(); ScrollTrigger.addEventListener('refresh', shape);
  gsap.matchMedia().add('(min-width: 900px) and (min-height: 640px)', () => {
    const next = $('#method');
    join = true; sec.classList.add('join'); next.classList.add('join');
    const fade = () => { const a = MV.clamp(out.full * 2, 0, 1); [tx, pinsBox].forEach(e => { e.style.filter = a ? `opacity(${1 - a})` : ''; e.style.visibility = a === 1 ? 'hidden' : ''; }); };
    gsap.timeline({ defaults: { ease: 'none' }, onUpdate: () => { fade(); shape(); lens(); }, scrollTrigger: { trigger: sec, start: () => `top+=${innerHeight * .9} top`, end: 'bottom bottom', scrub: true, invalidateOnRefresh: true } })
      .to(out, { full: 1, duration: .45, ease: 'power1.in' })
      .to(out, { t: 1, duration: .55, ease: 'power2.inOut' });
    ScrollTrigger.create({ trigger: next, start: 'top top+=2', end: 'max', onToggle: s => next.classList.toggle('here', s.isActive) });
    gsap.fromTo('.mfrom', { opacity: 1 }, { opacity: 0, ease: 'none', scrollTrigger: { trigger: next, start: 'top+=2% top', end: 'top+=8% top', scrub: true } });
    return () => { join = false; sec.classList.remove('join'); next.classList.remove('join', 'here'); out.full = out.t = 0; fade(); pic.style.transform = ''; door.style.removeProperty('--shade'); shape(); };
  });
  if (fine) {
    door.parentElement.addEventListener('pointermove', e => { const r = door.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; lens(); });
    door.parentElement.addEventListener('pointerleave', () => { px = py = null; lens(); });
  }
})();

document.fonts.ready.then(() => {
  $$('.wcard .sl').forEach(MV.splitLines);
  mm.add('(min-width: 900px) and (min-height: 640px)', () => { reveal(true); return wallWalk(); });
  // wide but short screens keep the grid
  mm.add('(min-width: 900px) and (max-height: 639px)', () => {
    reveal(true);
    // velocity lean: the covers skew a touch with scroll speed and settle back
    const sk = gsap.quickTo('.wcard .fr', 'skewY', { duration: .8, ease: 'expo.out' });
    ScrollTrigger.create({ trigger: '#work', start: 'top bottom', end: 'bottom top', onUpdate: s => sk(MV.clamp(s.getVelocity() / -400, -3, 3)) });
    // the four covers rise at different speeds: a slow parallax inside each frame
    $$('.wcard .mg').forEach((z, i) => gsap.fromTo(z, { yPercent: -1.5 - i * .5 }, { yPercent: 1.5 + i * .5, ease: 'none', scrollTrigger: { trigger: '#wgrid', start: 'top bottom', end: 'bottom top', scrub: true } }));
  });
  mm.add('(max-width: 899px)', () => reveal(false));
  ScrollTrigger.refresh();
});

// ---- Chapter 3: process. 110 frames; step number, row and its bar follow the frames ----
const P = $$('.prow'), PF = $$('.prow .pf'), at = [0, .25, .5, .75], FR = [0, 18, 36, 63, 110], PK = P.map(r => [...r.querySelectorAll('.kw')]);
const PH = $$('.prow .ph');
const method = ScrollTrigger.create({ trigger: '#method', start: 'top top', end: 'bottom bottom', onUpdate: s => {
  const p = s.progress, i = Math.max(0, at.filter(a => p >= a).length - 1);
  // each phase gets an equal stretch of scroll and its own run of frames: rough sketch, clean sketch, black and white, colour
  const fr = Math.min(109, Math.floor(FR[i] + (FR[i + 1] - FR[i]) * (p - at[i]) * 4)); methSeq.draw(fr);
  $('#mframe').classList.toggle('full', i !== 2);
  P.forEach((r, k) => r.classList.toggle('on', k === i));
  PH.forEach((h, k) => h.setAttribute('aria-expanded', k === i));
  PF.forEach((f, k) => { const a = at[k], b = at[k + 1] ?? 1; f.style.transform = `scaleX(${MV.clamp((p - a) / (b - a))})`; });
  const a = at[i], b = at[i + 1] ?? 1, local = (p - a) / (b - a);
  PK.forEach((ks, k) => ks.forEach((w, j) => w.classList.toggle('is-lit', k === i && local >= (j + .4) / ks.length * .7)));
  $('#mnum').textContent = '0' + (i + 1); $('#mtag').textContent = steps[i].tag; $('#mfr').textContent = `F ${String(fr + 1).padStart(3, '0')} / 110`;
} });
P[0].classList.add('on'); $('#mframe').classList.add('full');
PH[0].setAttribute('aria-expanded', 'true');
// a tap or click on a row scrolls to its step, so scroll position stays the only thing that opens rows
PH.forEach((h, i) => h.addEventListener('click', e => {
  const a = at[i], b = at[i + 1] ?? 1;
  const y = method.start + (method.end - method.start) * (a + (b - a) * .75); // far enough in that the step's keywords are lit
  if (!e.detail) MV.lenis ? MV.lenis.scrollTo(y, { immediate: true }) : scrollTo(0, y); // keyboard: no animation
  else MV.lenis ? MV.lenis.scrollTo(y, { duration: .8, easing: t => 1 - Math.pow(1 - t, 4) }) : scrollTo({ top: y, behavior: 'smooth' });
}));
gsap.fromTo('#mframe', { clipPath: 'inset(12% 8% 12% 8% round 4px)' }, { clipPath: 'inset(0% 0% 0% 0% round 4px)', ease: 'none', scrollTrigger: { trigger: '#method', start: 'top bottom', end: 'top top', scrub: true } });
// the process film downloads only for visitors who get near it
ScrollTrigger.create({ trigger: '#method', start: 'top 300%', end: 'max', onEnter: () => methSeq.start(6), onRefresh: s => { if (s.isActive) methSeq.start(6); } });

// ---- About: the statement lights word by word ----
const BK = $$('#bio .kw');
const lightAbout = p => {
  W.forEach((w, k) => { const on = p >= (k + 1) / W.length * .75; w.style.color = on ? (w.classList.contains('kw') ? 'var(--ink)' : 'rgba(244,239,230,.45)') : ''; });
  BK.forEach((w, k) => w.classList.toggle('is-lit', p >= .62 + k / BK.length * .3));
};
W.forEach(w => w.style.transition = 'color .45s cubic-bezier(.16,1,.3,1)');
mm.add('(min-width: 900px) and (min-height: 640px)', () => {
  // refreshPriority (any value) makes ScrollTrigger sort every trigger into page order before each refresh.
  // Without it, triggers below this pin that were created earlier (reveals, the contact title) or the pin
  // re-created by matchMedia miss its 60% spacer and fire 540px early.
  const tl = gsap.timeline({ scrollTrigger: { trigger: '#about', start: 'top top', end: '+=60%', pin: true, anticipatePin: 1, scrub: .5, refreshPriority: 0 } });
  ScrollTrigger.create({ trigger: '#about', start: 'top 60%', end: () => `+=${innerHeight * 1.2}`, onUpdate: s => lightAbout(s.progress) });
  gsap.fromTo('.ag .ph', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', ease: 'none', scrollTrigger: { trigger: '#about', start: 'top 70%', end: 'top 10%', scrub: .5 } });
  tl.fromTo('.ag .ph video', { scale: 1.3 }, { scale: 1, duration: 1, ease: 'none' }, 0);
});
mm.add('(max-width: 899px), (max-height: 639px)', () => {
  gsap.fromTo('.ag .ph video', { scale: 1.12 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.ag .ph', start: 'top bottom', end: 'bottom top', scrub: true } });
  ScrollTrigger.create({ trigger: '.ag .tx', start: 'top 80%', end: 'bottom 40%', onUpdate: s => lightAbout(s.progress) });
});

// ---- Contact: the monogram draws itself ----
gsap.fromTo('.mvbig path', { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.contact', start: 'top 40%', end: 'bottom bottom', scrub: true } });

// ---- covers lean toward the pointer ----
if (fine) $$('.wcard').forEach(c => {
  const mg = c.querySelector('.mg'), qx = gsap.quickTo(mg, 'x', { duration: .8, ease: 'expo.out' }), qy = gsap.quickTo(mg, 'y', { duration: .8, ease: 'expo.out' });
  c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); qx(((e.clientX - r.left) / r.width - .5) * 20); qy(((e.clientY - r.top) / r.height - .5) * 20); });
  c.addEventListener('pointerleave', () => { qx(0); qy(0); });
});
})();

// About film: plays once when in view (never by itself under reduced motion); a tap or the button replays it
(() => {
  const v = document.querySelector('.ag .ph video'); if (!v) return;
  const b = v.nextElementSibling;
  const play = () => { b.hidden = true; v.play().catch(() => { b.hidden = false; }); };
  v.addEventListener('ended', () => { b.textContent = 'Replay'; b.hidden = false; });
  b.addEventListener('click', () => { v.currentTime = 0; play(); });
  v.addEventListener('click', () => v.paused ? play() : (v.pause(), b.textContent = 'Play', b.hidden = false));
  if (MV.rm) { b.hidden = false; return; }
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { play(); io.disconnect(); } }, { threshold: .5 });
  io.observe(v.parentElement);
})();
