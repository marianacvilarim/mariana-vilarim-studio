/* Case pages: hero (poster → screen → tilt), brief, pinned scene, reel, how, next case.
   Every scroll beat is arithmetic on a section's progress; scenes are keyed by body[data-scene]. */
(() => {
const { $, $$, G, rm, fine, clamp, range, smooth } = MV;
const scene = document.body.dataset.scene;
const mobile = () => innerWidth < 900;

// ---------- crops of a cover: data-crop="u,v,s" centres point (u,v) of the image, s = zoom vs box width ----------
const CROP_RATIO = 2; // covers are 1:2
function crop(el) {
  const [u, v, s0] = el.dataset.crop.split(',').map(Number), bw = el.clientWidth, bh = el.clientHeight; if (!bw) return;
  const s = Math.max(s0, bh / (bw * CROP_RATIO)), iw = s * bw, ih = iw * CROP_RATIO;
  el.style.backgroundSize = `${iw}px ${ih}px`;
  el.style.backgroundPosition = `${clamp(bw / 2 - u * iw, bw - iw, 0)}px ${clamp(bh / 2 - v * ih, bh - ih, 0)}px`;
}
const ro = new ResizeObserver(es => es.forEach(e => crop(e.target)));
$$('[data-crop]').forEach(el => ro.observe(el));

// ---------- warm pinned pictures ----------
// Pinned scenes slide their pictures in with transforms, so native lazy loading starts each one only as it
// arrives and it shows as an empty frame first. Load a pinned section's pictures once it is a screen away.
const warm = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.querySelectorAll('img[loading="lazy"]').forEach(i => { i.loading = 'eager'; });
  warm.unobserve(e.target);
}), { rootMargin: '100% 0px' });
$$('.c-q, .c-scene, .c-reel').forEach(s => warm.observe(s));

// ---------- compare slider (drag, click, keys) ----------
function compare(el, onUser) {
  const h = $('.hdl', el); let drag = false;
  let at0 = null;
  const move = () => { if (h && at0 != null) { h.style.left = '0'; h.style.transform = `translateX(${at0 / 100 * el.clientWidth}px)`; } };
  new ResizeObserver(move).observe(el);
  const set = (v, user) => { v = clamp(v, 0, 100); el.style.setProperty('--split', v + '%'); at0 = v; move(); h?.setAttribute('aria-valuenow', Math.round(v)); if (user) { el.dataset.user = 1; onUser?.(v); } };
  const at = e => { const r = el.getBoundingClientRect(); set((e.clientX - r.left) / r.width * 100, true); };
  el.addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && e.target !== h && !h.contains(e.target)) return; drag = true; el.setPointerCapture(e.pointerId); at(e); });
  el.addEventListener('pointermove', e => drag && at(e));
  el.addEventListener('pointerup', () => drag = false); el.addEventListener('pointercancel', () => drag = false);
  h?.addEventListener('keydown', e => { const cur = parseFloat(getComputedStyle(el).getPropertyValue('--split')) || 50; if (e.key === 'ArrowLeft') { set(cur - 5, true); e.preventDefault(); } if (e.key === 'ArrowRight') { set(cur + 5, true); e.preventDefault(); } });
  return set;
}

// ---------- brief statement ----------
const lit = $('.c-lit'), LW = lit ? MV.words(lit) : [];
const lightWords = p => LW.forEach((w, k) => { const on = p >= (k + 1) / LW.length * .85; w.style.color = on ? (w.classList.contains('kw') ? 'var(--ink)' : 'color-mix(in srgb,var(--ink) 80%,transparent)') : ''; });

// ---------- demo controls: wired with or without motion (reduced motion updates them instantly) ----------
const ctl = {
  toggles() { $$('.tg button').forEach(b => b.addEventListener('click', () => b.setAttribute('aria-checked', b.getAttribute('aria-checked') !== 'true'))); },
  // Simular: a finish per surface, laid over the same room
  finishes(onUser) {
    const bs = $$('.fin button'), ly = { w: [null, $('.ly.w1')], f: [null, $('.ly.f1'), $('.ly.f2')] };
    const pick = (g, i) => { bs.forEach(b => { if (b.dataset.g === g) b.setAttribute('aria-pressed', +b.dataset.i === i); }); ly[g].forEach((x, k) => x && x.classList.toggle('on', k === i)); };
    bs.forEach(b => b.addEventListener('click', () => { onUser?.(b.dataset.g); pick(b.dataset.g, +b.dataset.i); }));
    return pick;
  },
  // IBM: one token drives every control; the label on it turns dark or light, whichever reads better
  tokens(onUser) {
    const kit = $('.kit'), bs = $$('.tk2 button'), lum = c => { const [r, g, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
    let cur = -1; const pick = i => { if (i === cur) return; cur = i; const c = bs[i].dataset.c; bs.forEach((x, k) => x.setAttribute('aria-pressed', k === i)); kit.style.setProperty('--act', c); kit.style.setProperty('--on', 1.05 / (lum(c) + .05) >= 4.5 ? '#fff' : '#161616'); };
    bs.forEach((b, i) => b.addEventListener('click', () => { onUser?.(); pick(i); }));
    return pick;
  },
  passes(c) { $$('.seg button').forEach(b => b.addEventListener('click', () => { $$('.seg button').forEach(x => x.setAttribute('aria-pressed', x === b)); $('.a img', c).src = b.dataset.src; $('.la', c).textContent = b.textContent; })); }
};

// ---------- scenes ----------
const S = {};

// Havan: the phone turns, the real screens slide, a tap lands and that screen's chips come forward
S.havan = () => {
  const strip = $('.hv .strip'), rig = $('.hv .rig'), phone = $('.hv .phone'), scr = $$('.hv .scr'), chips = $$('.hv .chips'), vis = $('.hv .vis');
  let cur = -1, ready = false;
  if (fine) {
    const qx = gsap.quickTo(phone, 'rotationY', { duration: 1, ease: 'expo.out' }), qy = gsap.quickTo(phone, 'rotationX', { duration: 1, ease: 'expo.out' });
    vis.addEventListener('pointermove', e => { const r = vis.getBoundingClientRect(); qx(((e.clientX - r.left) / r.width - .5) * 12); qy(-((e.clientY - r.top) / r.height - .5) * 8); });
    vis.addEventListener('pointerleave', () => { qx(0); qy(0); });
  }
  return p => {
    const at = p * scr.length, last = scr.length - 1, seg = Math.min(last, Math.floor(at)), f = Math.min(last, seg + smooth(range(at - seg, .8, 1))), now = Math.round(f);
    strip.style.transform = `translateX(${-f * 100}%)`;
    gsap.set(rig, { rotationY: -14 + 24 * smooth(p), rotationX: 6 - 9 * p, y: Math.sin(p * Math.PI) * -14 });
    chips.forEach((g, k) => g.classList.toggle('on', k === now));
    const go = p > 0 && now === seg && at - seg > .18;
    if (now !== cur || go !== ready) { cur = now; ready = go; scr.forEach((s, k) => s.classList.toggle('go', k === now && go)); }
  };
};

// IBM: blocks find the grid, shapes land on it, controls fill it, tokens colour them
S.ibm = () => {
  const svg = $('.kit .grid'), lay = $$('.lay i'), shapes = $$('.kit .shape'), cps = $$('.kit .cp'), tk = $('.tk2'), phone = matchMedia('(max-width:899px)');
  svg.setAttribute('viewBox', '0 0 12 9'); svg.setAttribute('preserveAspectRatio', 'none');
  svg.innerHTML = [...Array(11)].map((_, k) => `<path d="M${k + 1} 0V9"/>`).join('') + [...Array(8)].map((_, k) => `<path d="M0 ${k + 1}H12"/>`).join('');
  let user = false; ctl.toggles(); const pick = ctl.tokens(() => { user = true; });
  const from = [[0, -60], [-70, 30], [80, -40], [-50, 80], [0, 90], [70, 60]];
  return p => {
    const out = range(p, .21, .27);
    lay.forEach((el, k) => { const t = smooth(range(p, .01 + k * .016, .09 + k * .016)); gsap.set(el, { x: from[k][0] * (1 - t), y: from[k][1] * (1 - t), autoAlpha: (.55 + .45 * t) * (1 - out) }); });
    shapes.forEach((el, k) => { const t = smooth(range(p, .23 + k * .025, .33 + k * .025)); gsap.set(el, { scale: .4 + .6 * t, autoAlpha: t, transformOrigin: k === 0 ? '0 0' : k === 3 ? '100% 100%' : '50% 50%' }); });
    cps.forEach((el, k) => { const t = smooth(range(p, .48 + k * .018, .56 + k * .018)); gsap.set(el, { y: (1 - t) * 40, autoAlpha: t }); });
    const tt = smooth(range(p, .74, .81)); gsap.set(tk, phone.matches ? { yPercent: (1 - tt) * 100, xPercent: 0, autoAlpha: tt ? 1 : 0 } : { xPercent: (1 - tt) * 100, yPercent: 0, autoAlpha: tt ? 1 : 0 });
    if (!user) pick(p < .86 ? 0 : p < .91 ? 3 : p < .96 ? 4 : 0);
  };
};

// Simular: the two surfaces are found, a finish is chosen, it goes on the room, before against after
S.simular = () => {
  const fr = $('.room'), scan = $('.scan'), mw = $('.mk-w'), mf = $('.mk-f'), tw = $('.tw'), tf = $('.tf'), hdl = $('.room .hdl'), labs = $$('.room .la, .room .lb');
  const own = {}, pick = ctl.finishes(g => { own[g] = 1; }), setSplit = compare(fr);
  return p => {
    const sp = range(p, .015, .2); scan.style.transform = `translateY(${sp * fr.clientHeight}px)`; scan.style.opacity = sp > 0 && sp < 1 ? 1 : 0;
    const glow = (a, b) => .42 * Math.sin(Math.PI * range(p, a, b));
    mw.style.opacity = glow(.04, .16) + (own.w ? 0 : .3 * Math.sin(Math.PI * range(p, .27, .36))); mf.style.opacity = glow(.13, .25) + (own.f ? 0 : .3 * Math.sin(Math.PI * range(p, .46, .54)));
    tw.classList.toggle('on', p >= .07 && p < .46); tf.classList.toggle('on', (p >= .16 && p < .27) || (p >= .46 && p < .76));
    if (!own.w) pick('w', p >= .33 ? 1 : 0);
    if (!own.f) pick('f', p < .52 ? 0 : p < .64 ? 1 : 2);
    if (!fr.dataset.user) setSplit(50 * smooth(range(p, .77, .9)));
    hdl.style.opacity = range(p, .76, .8); labs.forEach(l => l.style.opacity = p > .78 || fr.dataset.user ? 1 : 0);
  };
};

// White Label: people, then projects, then the match between them, then live tracking
S.whitelabel = () => {
  const app = $('.wl .app'), views = $$('.view', app), side = $$('.side [data-s]', app), M = $('#wlM'), need = $$('.need i', app).map(i => i.textContent), ppl = $$('.pr2', app);
  const row = $('.pickme', app), st = $('.op i', row), av = $('.avs', row), fresh = document.createElement('i');
  fresh.className = 'new'; fresh.style.setProperty('--h', 258); fresh.textContent = 'EP'; av.append(fresh);
  let cur = -1, user = -1, sel = -2, done = null;
  const score = i => i < 0 ? 0 : Math.round(ppl[i].dataset.sk.split(',').filter(x => need.includes(x)).length / need.length * 100);
  const select = i => { if (i === sel) return; sel = i; ppl.forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', k === i); $$('.chip', b).forEach(c => c.classList.toggle('hit', k === i && need.includes(c.textContent))); }); };
  ppl.forEach((b, k) => b.addEventListener('click', () => { user = k; select(k); M.textContent = score(k) + '%'; }));
  const show = v => { if (v === cur) return; cur = v; views.forEach((x, k) => x.classList.toggle('on', k === v)); side.forEach(x => x.classList.toggle('on', +x.dataset.s === (v ? 1 : 0))); };
  return p => {
    show(p < .25 ? 0 : p < .5 ? 1 : p < .75 ? 2 : 1);
    views[0].style.setProperty('--gr', smooth(range(p, .01, .12))); views[1].style.setProperty('--gr', p > .7 ? 1 : smooth(range(p, .25, .34)));
    const m = smooth(range(p, .54, .64)); if (user < 0) { select(p >= .54 ? 0 : -1); M.textContent = Math.round(score(sel) * m) + '%'; } else select(user);
    row.classList.toggle('hot', (p > .4 && p < .5) || p >= .75);
    const d = p >= .82; if (d !== done) { done = d; st.textContent = d ? 'Team complete' : '1 opening'; st.className = 'st ' + (d ? 'g' : 'y'); fresh.classList.toggle('in', d); }
  };
};

// Educme: the double diamond draws itself; each phase brings up the artifact it produced
S.educme = () => {
  const sh = $$('.dd .shape'), dot = $('.dd .dot'), labs = $$('.dd .lab span'), arts = $$('.art'), n = arts.length;
  sh.forEach(s => s.style.strokeDasharray = 1);
  let cur = -1;
  return p => {
    const a = smooth(range(p, 0, .42)), b = smooth(range(p, .42, .9));
    sh[0].style.strokeDashoffset = sh[1].style.strokeDashoffset = 1 - a;
    sh[2].style.strokeDashoffset = sh[3].style.strokeDashoffset = 1 - b;
    dot.setAttribute('cx', 20 + 960 * clamp(p / .92));
    const i = Math.min(n - 1, Math.floor(p * n)); if (i === cur) return; cur = i;
    labs.forEach((l, k) => l.classList.toggle('on', k === i));
    arts.forEach((x, k) => { x.classList.toggle('on', k === i); x.classList.toggle('past', k < i); });
  };
};

// IBM Data Visualization: the design-thinking loop, the opportunities, then the dashboard from wireframe to colour
S.dataviz = () => {
  const loop = $('.loop'), lp = $('.loop .lp'), dot = $('.loop .dot'), tl = $$('.loop .tl'), opp = $$('.opp'), dash = $('.dash'), bars = $$('.dash .bar'), line = $('.dash .ln2'), dn = $$('.dash .dn'), kpis = $$('.kpi b'), chips = $$('.fchips button');
  const L = lp.getTotalLength(); lp.style.strokeDasharray = 1;
  const D = [{ b: [42, 55, 48, 63, 70, 66, 78, 84], t: [30, 42, 38, 52, 49, 61, 66, 74], m: [48, 32, 20], k: ['1,284', '86%', '3.2h'] },
             { b: [30, 38, 52, 47, 58, 61, 57, 69], t: [52, 48, 55, 47, 58, 54, 63, 60], m: [35, 40, 25], k: ['612', '91%', '2.6h'] },
             { b: [64, 58, 61, 52, 49, 55, 46, 42], t: [70, 64, 60, 58, 52, 47, 44, 40], m: [55, 25, 20], k: ['248', '78%', '4.1h'] }];
  let set = 0, grow = 0;
  const draw = () => {
    const d = D[set];
    bars.forEach((b, k) => b.style.transform = `scaleY(${d.b[k] / 100 * grow})`);
    line.setAttribute('points', d.t.map((v, k) => `${(k * 300 / 7).toFixed(1)},${100 - v}`).join(' '));
    let acc = 0; dn.forEach((c, k) => { c.style.strokeDasharray = `${d.m[k] * grow} 100`; c.style.strokeDashoffset = -acc * grow; acc += d.m[k]; });
    kpis.forEach((x, k) => x.textContent = d.k[k]);
  };
  chips.forEach((c, i) => c.addEventListener('click', () => { set = i; chips.forEach(x => x.setAttribute('aria-pressed', x === c)); draw(); }));
  return p => {
    const lt = range(p, 0, .4); lp.style.strokeDashoffset = 1 - lt;
    const pt = lp.getPointAtLength(L * lt); dot.setAttribute('cx', pt.x); dot.setAttribute('cy', pt.y);
    tl.forEach((t, k) => t.classList.toggle('on', p < .56 && (k === 0 ? p < .14 : k === 1 ? p >= .14 && p < .28 : p >= .28)));
    opp.forEach((o, k) => { const t = smooth(range(p, .27 + k * .03, .35 + k * .03)); o.style.opacity = t * (1 - range(p, .5, .56)); o.style.transform = `translateY(${(1 - t) * 12}px)`; });
    const out = smooth(range(p, .5, .58)); loop.style.opacity = 1 - out; loop.style.transform = `scale(${1 - .15 * out})`;
    dash.style.opacity = out; dash.style.visibility = out > 0 ? 'visible' : 'hidden'; dash.style.transform = `translateY(${(1 - out) * 30}px) scale(${.94 + .06 * out})`;
    grow = smooth(range(p, .56, .7)); dash.classList.toggle('wire', p < .76); dash.classList.toggle('live', p >= .76);
    line.style.strokeDashoffset = 1 - smooth(range(p, .6, .74));
    draw();
  };
};

// Pavilion: the film itself, with the shot readouts
S.pavilion = () => {
  const cv = $('#pvCv'), seq = MV.Seq(cv, 'hero', { d: 150, m: 75 }, { base: '../' }), st = $('.pv .c-sstage');
  ScrollTrigger.create({ trigger: '.c-scene', start: 'top 250%', onEnter: () => seq.start(6) });
  return p => {
    seq.draw(p * (seq.N - 1));
    st.style.setProperty('--lb', 1 - .45 * smooth(range(p, 0, .15)));
  };
};

// ---------- process timeline: where you are between research and results ----------
{
  const parts = $$('[data-stage]'), names = [...new Set(parts.map(x => x.dataset.stage))];
  if (names.length) {
    const first = names.map(n => parts.find(x => x.dataset.stage === n));
    const tl = document.createElement('nav'); tl.className = 'tl'; tl.setAttribute('aria-label', 'Design process');
    tl.innerHTML = first.map((sec, i) => { sec.id ||= 'stage-' + i; return `<a href="#${sec.id}"><i><b></b></i><span><em class="tnum">0${i + 1}</em> ${names[i]}</span></a>`; }).join('');
    document.body.append(tl);
    const links = $$('a', tl), bars = $$('b', tl), top = el => el.getBoundingClientRect().top;
    const draw = () => {
      const at = innerHeight * .5, end = $('.c-next'), edges = [...first.map(top), top(end || parts.at(-1))];
      let cur = -1;
      bars.forEach((b, i) => { const v = Math.max(0, Math.min(1, (at - edges[i]) / Math.max(1, edges[i + 1] - edges[i]))); b.style.transform = `scaleX(${v})`; if (at >= edges[i]) cur = i; });
      links.forEach((a, i) => { a.classList.toggle('on', i === cur); i === cur ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current'); });
      tl.classList.toggle('on', cur > -1 && (!end || top(end) > innerHeight * .8));
    };
    addEventListener('scroll', draw, { passive: true }); addEventListener('resize', draw); draw();
  }
}

$('.c-nstage')?.addEventListener('click', e => { if (!e.target.closest('a')) $('.c-ntx a').click(); });

// ---------- no motion: a complete static page ----------
if (!G) {
  LW.forEach(w => w.style.color = 'var(--ink)');
  if (scene === 'pavilion') { const s = MV.Seq($('#pvCv'), 'hero', { d: 150, m: 75 }, { base: '../' }); s.start(2); s.draw(149); }
  if (scene === 'simular') { compare($('.room'))(50); const pk = ctl.finishes(); pk('w', 1); pk('f', 2); }
  $$('.c-cmp .cmp').forEach(c => { compare(c); ctl.passes(c); });
  if (scene === 'ibm') { ctl.toggles(); ctl.tokens()(0); }
  if (['whitelabel', 'educme', 'dataviz'].includes(scene)) S[scene]()(1);
  MV.lift();
  return;
}

// ---------- arrival ----------
const H1 = $$('.c-h .ln>span');
gsap.set(H1, { yPercent: 110 });
// Arriving through the cover morph (core.js), the cover is the lead: the title rises while it is still
// settling, and the labels only fade in once it has landed. Otherwise the title leads.
const vtIn = document.documentElement.classList.contains('vt-in');
document.fonts.ready.then(() => MV.lift()).then(() => {
  gsap.to(H1, { yPercent: 0, duration: vtIn ? 1.2 : 1.5, ease: 'expo.out', stagger: .1, delay: vtIn ? .25 : 0 });
  gsap.from('.c-k, .w-lede, .w-key, .c-meta > div', vtIn ? { autoAlpha: 0, duration: .6, ease: 'power1.out', delay: .5 } : { autoAlpha: 0, y: 16, duration: 1.1, ease: 'expo.out', stagger: .05, delay: .3 });
});

// ---------- hero: the art opens over the whole screen and the product comes forward ----------
{
  const hero = $('.c-hero'), wide = hero.classList.contains('wide'), hm = gsap.matchMedia();
  hm.add({ d: '(min-width: 900px)', m: '(max-width: 899px)', s: '(max-width: 899px) and (max-height: 720px) and (orientation: portrait)', l: '(max-width: 899px) and (max-height: 520px) and (orientation: landscape)' }, c => {
    const { s, l } = c.conditions, d = c.conditions.d || l, w = l ? 36 : 42, t = s ? 34 : 46; // same sizes as world.css
    const T = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom bottom', scrub: .8, invalidateOnRefresh: true } });
    T.fromTo('.w-tx', { y: 0, autoAlpha: 1 }, { y: -60, autoAlpha: 0, duration: .2, ease: 'power1.in' }, .02);
    if (wide) return void T.fromTo('.c-pic', d ? { width: w + '%' } : { height: t + '%' }, { ...(d ? { width: '100%' } : { height: '100%' }), duration: .62, ease: 'power2.inOut' }, .08).to({}, { duration: .3 });
    // one picture: it widens to the whole screen while its soft copy, on top of it, fades in
    T.fromTo('.c-pic', d ? { width: w + '%' } : { height: t + '%' }, { ...(d ? { width: '100%' } : { height: '100%' }), duration: .4, ease: 'power2.inOut' }, .04)
     .fromTo('.w-soft', { autoAlpha: 0 }, { autoAlpha: 1, duration: .24, ease: 'power1.inOut' }, .05)
     .fromTo('.w-obj', { y: () => innerHeight * .95, scale: .86 }, { y: 0, scale: 1, duration: .5, ease: 'power3.out' }, .2)
     .fromTo('.w-show figcaption', { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: .1 }, .6)
     .to({}, { duration: .2 }, .8);
    const ph = $$('.w-ph');
    if (ph.length) T.fromTo(ph[0], { xPercent: 88, rotation: 0 }, { xPercent: 0, rotation: -5, duration: .4, ease: 'power2.inOut' }, .34).fromTo(ph[2], { xPercent: -88, rotation: 0 }, { xPercent: 0, rotation: 5, duration: .4, ease: 'power2.inOut' }, .34);
  });
}

// ---------- the light chapter: a sheet that opens to the full width; the bar over it turns light too ----------
$$('.paper').forEach(p => {
  gsap.fromTo(p, { '--in': 1 }, { '--in': 0, ease: 'none', scrollTrigger: { trigger: p, start: 'top bottom', end: 'top 25%', scrub: true } });
});

// ---------- brief ----------
ScrollTrigger.create({ trigger: lit, start: 'top 78%', end: 'bottom 38%', onUpdate: s => lightWords(s.progress) });
MV.reveals(); MV.rise(); MV.counters();

// ---------- impact: the rule above each figure draws as the figure counts ----------
$$('.imp .it').forEach((it, k) => gsap.fromTo($('.ru', it), { scaleX: 0 }, { scaleX: 1, duration: 1.4, ease: 'expo.inOut', delay: (k % 3) * .08, scrollTrigger: { trigger: it, start: 'top 88%' } }));

// ---------- chapter rail: where you are in the story ----------
const rail = $('#rail');
if (rail) {
  const links = $$('a', rail);
  ScrollTrigger.create({ trigger: '#brief', start: 'top 60%', endTrigger: '.c-next', end: 'top 60%', onToggle: s => rail.classList.toggle('on', s.isActive) });
  links.forEach(a => { const sec = $(a.getAttribute('href')); sec && ScrollTrigger.create({ trigger: sec, start: 'top 50%', end: 'bottom 50%', onToggle: s => s.isActive && links.forEach(x => x.classList.toggle('on', x === a)) }); });
}

// ---------- scene ----------
const run = S[scene]?.(), beats = $$('.c-scene .beat'), ticks = $$('.c-scene .ticks b'), NB = beats.length;
let curB = -1;
const cue = $('.c-scene .ticks + .hint');
const setBeat = i => {
  if (i === curB) return; if (cue) { const n = beats[i + 1] && $('.n', beats[i + 1]); cue.textContent = n ? 'Keep scrolling to ' + n.textContent.replace(/^.*?—\s*/, '') : cue.dataset.end; } const prev = curB; curB = i;
  if (prev > -1) gsap.to(beats[prev].children, { y: -18, autoAlpha: 0, duration: .28, ease: 'power2.out', overwrite: true });
  gsap.fromTo(beats[i].children, { y: 28, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .9, stagger: .06, ease: 'expo.out', overwrite: true, delay: prev > -1 ? .2 : 0 });
};
beats.forEach(b => gsap.set(b.children, { autoAlpha: 0 }));
if (NB) ScrollTrigger.create({ trigger: '.c-scene', start: 'top top', end: 'bottom bottom', onUpdate: s => {
  const p = s.progress, i = Math.min(NB - 1, Math.floor(p * NB)); setBeat(i);
  ticks.forEach((t, k) => t.style.transform = `scaleX(${clamp(p * NB - k)})`);
  run?.(p);
}, onRefresh: s => run?.(s.progress) });
if (NB) ScrollTrigger.create({ trigger: '.c-scene', start: 'top 60%', once: true, onEnter: () => curB < 0 && setBeat(0) });
run?.(0);

// ---------- reel: pinned, slides sideways; each image drifts inside its frame ----------
const track = $('.c-track');
if (track) {
  const n = $$('.c-shot:not(.end)').length, rn = $('#rn');
  const count = i => rn && (rn.textContent = `${String(Math.min(n, Math.max(0, i) + 1)).padStart(2, '0')} / ${String(n).padStart(2, '0')}`);
  if (mobile()) {
    const shots = $$('.c-shot:not(.end)', track);
    if (track.scrollWidth > track.clientWidth + 2) { track.tabIndex = 0; track.setAttribute('role', 'region'); track.setAttribute('aria-label', 'Details, swipe sideways'); }
    // the shot whose left edge is nearest the gutter is the current one
    track.addEventListener('scroll', () => { const at = track.scrollLeft + shots[0].offsetLeft; count(shots.reduce((b, s, i) => Math.abs(s.offsetLeft - at) < Math.abs(shots[b].offsetLeft - at) ? i : b, 0)); }, { passive: true });
  } else {
  gsap.to(track, { x: () => -(track.scrollWidth - innerWidth), ease: 'none', scrollTrigger: { trigger: '.c-reel', start: 'top top', end: 'bottom bottom', scrub: .8, invalidateOnRefresh: true,
    onUpdate: s => rn && (rn.textContent = `${String(Math.min(n, Math.floor(s.progress * n) + 1)).padStart(2, '0')} / ${String(n).padStart(2, '0')}`) } });
  $$('.c-shot:not(.mat) .in').forEach(el => gsap.fromTo(el, { xPercent: 5 }, { xPercent: -5, ease: 'none', scrollTrigger: { trigger: '.c-reel', start: 'top bottom', end: 'bottom top', scrub: .6 } }));
  }
  gsap.from('.c-shot .fr', { clipPath: 'inset(0 0 100% 0)', duration: 1.4, ease: 'expo.inOut', stagger: .1, scrollTrigger: { trigger: '.c-reel', start: 'top 70%' } });
}

// ---------- how: each step's rule draws as it passes ----------
$$('.hstep').forEach(st => gsap.fromTo($('.bar', st), { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: st, start: 'top 85%', end: 'top 45%', scrub: true } }));

// ---------- compare (pavilion passes) ----------
$$('.c-cmp .cmp').forEach(c => {
  const set = compare(c);
  gsap.fromTo({ v: 0 }, { v: 0 }, { v: 50, ease: 'none', scrollTrigger: { trigger: c, start: 'top 85%', end: 'top 35%', scrub: true }, onUpdate: function () { if (!c.dataset.user) set(this.targets()[0].v); } });
  ctl.passes(c);
});

// ---------- contact monogram ----------
const mvb = $('.mvbig path');
mvb && gsap.fromTo(mvb, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.contact', start: 'top 75%', end: 'bottom bottom', scrub: true } });

// ---------- next case: the opening of the next page, already in its colour; a click carries the art over ----------
const nx = $('.c-next');
if (nx) {
  gsap.fromTo('.c-nimg', { clipPath: 'inset(0% 0% 0% 100%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: nx, start: 'top 85%', end: 'top 15%', scrub: .4 } });
  gsap.fromTo('.c-nimg img', { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: nx, start: 'top 85%', end: 'bottom bottom', scrub: .4 } });
}
})();

/* ===== v7: design question · film · project data · workflow ===== */
(() => {
const { $, $$, G, rm, range, smooth } = MV;
const ST = window.ScrollTrigger, two = n => String(n).padStart(2, '0');
const mm = G ? gsap.matchMedia() : null;

// design question: the words light up in reading order while the picture opens
const q = $('.c-q');
if (q) {
  const ws = $$('.qh .w', q), n = ws.length, qi = $('.qi', q), img = $('.qi img, .qi .qv', q), qp = $('.qp', q);
  const set = p => {
    ws.forEach((w, k) => { w.style.opacity = (.3 + .7 * smooth(range(p, .04 + k / n * .5, .04 + (k + 1.8) / n * .5))).toFixed(3); });
    const o = 1 - smooth(range(p, 0, .62)), f = v => (v * o).toFixed(2) + '%', po = smooth(range(p, .48, .74));
    qi.style.clipPath = `inset(${f(14)} ${f(22)} ${f(14)} ${f(22)})`;
    img.style.transform = `scale(${(1.28 - .28 * smooth(range(p, 0, .92))).toFixed(3)})`;
    qp.style.opacity = po.toFixed(3); qp.style.transform = `translateY(${(24 * (1 - po)).toFixed(1)}px)`;
  };
  if (rm || !G) set(1);
  else mm.add({ d: '(min-width: 900px)', m: '(max-width: 899px)' }, c => {
    const s = ST.create({ trigger: q, start: c.conditions.d ? 'top 55%' : 'top 85%', end: c.conditions.d ? 'bottom bottom' : 'bottom 55%', onUpdate: s => set(s.progress) });
    set(s.progress);
  });
}

// prototype: tap the focused screen for the next one, tap a side screen to jump to it, swipe, or use the arrows
const proto = $('.c-proto');
if (proto) {
  const D = JSON.parse($('.pt-data', proto).textContent), dev = $('.pt-dev', proto), scr = $$('.pt-scr', dev), copy = $('.pt-copy', proto),
    tabs = $$('.pt-tabs button', proto), apps = $$('.seg button', proto), [back, next] = $$('.pt-nav button', proto), store = $('.pt-store', proto);
  let app = 0, i = 0;
  const N = () => D[app].steps.length;
  const render = (fresh = true) => {
    const st = D[app].steps[i];
    scr.forEach((b, k) => { const o = ((k - i) % 4 + 4) % 4; b.dataset.o = o === 3 ? -1 : o; b.tabIndex = o === 0 ? 0 : -1; b.setAttribute('aria-current', o === 0 ? 'true' : 'false'); });
    tabs.forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    back.disabled = !i; next.textContent = i === N() - 1 ? 'Restart' : 'Next';
    $('.pt-n', copy).textContent = `${two(i + 1)} / ${two(N())}`; $('h3', copy).innerHTML = `${st.a} <em>${st.b}</em>`; $('p', copy).textContent = st.c;
    if (fresh && !rm) { copy.classList.remove('in'); void copy.offsetWidth; copy.classList.add('in'); }
  };
  const go = k => { const n = N(), t = ((k % n) + n) % n; if (t === i) return; i = t; render(); };
  const setApp = k => { if (k === app) return; app = k; i = 0; apps.forEach((b, j) => b.setAttribute('aria-pressed', j === k));
    const swap = () => { const A = D[app]; scr.forEach((b, j) => { const st = A.steps[j], im = $('img', b); im.srcset = st.set; im.src = st.src; im.alt = `${A.name} App Store preview: ${st.tab}`; b.setAttribute('aria-label', st.tab); });
      tabs.forEach((b, j) => b.lastChild.textContent = A.steps[j].tab); store.href = A.store; store.firstChild.textContent = `${A.name} on the App Store `; render(); requestAnimationFrame(() => dev.classList.remove('sw')); };
    if (rm) return swap(); dev.classList.add('sw'); setTimeout(swap, 180); };
  scr.forEach((b, k) => b.addEventListener('click', () => { if (dev.dataset.dragged) return; b.dataset.o === '0' ? go(i + 1) : go(k); }));
  tabs.forEach((b, k) => b.addEventListener('click', () => go(k)));
  apps.forEach((b, k) => b.addEventListener('click', () => setApp(k)));
  back.addEventListener('click', () => go(i - 1)); next.addEventListener('click', () => go(i + 1));
  proto.addEventListener('click', e => proto.classList.toggle('kb', !e.detail), true);
  proto.addEventListener('keydown', e => {
    if (e.key.startsWith('Arrow')) proto.classList.add('kb');
    if (e.key === 'ArrowRight') { go(i + 1); e.preventDefault(); } else if (e.key === 'ArrowLeft' && i) { go(i - 1); e.preventDefault(); } else return;
    if (e.target.classList.contains('pt-scr')) scr.find(b => b.dataset.o === '0')?.focus({ preventScroll: true }); });
  // swipe: a short flick counts (distance or speed); vertical scroll stays native (touch-action: pan-y)
  let x0 = 0, t0 = 0, id = null;
  dev.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' || id !== null) return; id = e.pointerId; x0 = e.clientX; t0 = performance.now(); delete dev.dataset.dragged; });
  const end = e => { if (e.pointerId !== id) return; const dx = e.clientX - x0, v = Math.abs(dx) / Math.max(1, performance.now() - t0); id = null;
    if (Math.abs(dx) > 40 || (Math.abs(dx) > 12 && v > .4)) { dev.dataset.dragged = '1'; go(i + (dx < 0 ? 1 : -1)); setTimeout(() => delete dev.dataset.dragged, 60); } };
  dev.addEventListener('pointerup', end); dev.addEventListener('pointercancel', () => { id = null; });
  render(false);
}

// film: the screen rises and squares up, plays while in view, clips advance on their own
const film = $('.c-film');
if (film) {
  const st = $('.c-fstage', film), scr = $('.fscreen', film), v = $('video', scr), tc = $('.ftc', scr), pr = $('.fprog', scr), btn = $('.fplay', scr), cap = $('.fcap .cap', film), tabs = $$('.ftabs button', film);
  let inView = false, held = false;
  if (v.dataset.srcM && matchMedia('(max-width: 899px)').matches) { v.poster = v.dataset.posterM; v.src = v.dataset.srcM; scr.classList.add('tall'); }
  const sync = () => { scr.classList.toggle('paused', v.paused); btn.setAttribute('aria-label', v.paused ? 'Play film' : 'Pause film'); scr.dataset.cursor = v.paused ? 'Play' : 'Pause'; };
  const play = () => { if (!held) { v.preload = 'auto'; v.play().catch(sync); } };
  v.addEventListener('play', sync); v.addEventListener('pause', sync); sync();
  v.addEventListener('timeupdate', () => { const t = v.currentTime; tc.textContent = `${two(Math.floor(t / 60))}:${two(Math.floor(t % 60))}`; pr.style.setProperty('--t', (t / (v.duration || 1)).toFixed(4)); });
  const choose = k => { const b = tabs[k]; if (!b) return;
    tabs.forEach(x => x.setAttribute('aria-pressed', x === b)); v.classList.add('sw');
    setTimeout(() => { v.src = b.dataset.src; v.poster = b.dataset.poster; $('span', cap).textContent = b.dataset.cap; v.setAttribute('aria-label', b.dataset.cap); v.classList.remove('sw'); if (inView) play(); }, 380); };
  tabs.forEach((b, k) => b.addEventListener('click', () => { held = false; choose(k); }));
  v.addEventListener('ended', () => tabs.length && choose((tabs.findIndex(x => x.getAttribute('aria-pressed') === 'true') + 1) % tabs.length));
  const toggle = () => { if (v.paused) { held = false; play(); } else { held = true; v.pause(); } };
  btn.addEventListener('click', e => { e.stopPropagation(); toggle(); });
  scr.addEventListener('click', toggle);
  if (rm || !G) held = true;
  if (G) ST.create({ trigger: film, start: 'top 45%', end: 'bottom 35%', onToggle: s => { inView = s.isActive; inView ? play() : v.pause(); } });
  if (G && !rm) mm.add({ d: '(min-width: 900px)', m: '(max-width: 899px)' }, c => {
    const set = p => { p = smooth(p);
      scr.style.transform = `translateY(${(60 * (1 - p)).toFixed(1)}px) rotateX(${(16 * (1 - p)).toFixed(2)}deg) scale(${(.78 + .22 * p).toFixed(4)})`;
      scr.style.borderRadius = (22 - 16 * p).toFixed(1) + 'px'; };
    const s = ST.create({ trigger: film, start: 'top bottom', end: c.conditions.d ? 'top top' : 'center center', onUpdate: s => set(s.progress) });
    set(s.progress);
  });
}

// project data: rows rise, bars run out to their value, counters tick
if (G && !rm) $$('.c-data .dbars').forEach(b => {
  $$('.dr', b).forEach((r, k) => {
    const bar = $('.dtrack i', r), segs = $$('.dseg i', r);
    const tl = gsap.timeline({ scrollTrigger: { trigger: r, start: 'top 90%' } });
    tl.from(r, { y: 30, autoAlpha: 0, duration: 1.1, ease: 'expo.out', delay: k * .09 });
    if (bar) tl.fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: 1.7, ease: 'expo.inOut' }, '<.12');
    if (segs.length) tl.from(segs, { scaleX: 0, transformOrigin: 'left center', duration: .8, ease: 'expo.out', stagger: .1 }, '<.1');
  });
  const ft = $('.dfoot', b);
  gsap.from(ft, { autoAlpha: 0, y: 16, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: ft, start: 'top 95%' } });
});

// workflow: each icon draws itself, then the arrow carries on to the next step
const fl = $('.c-flow');
if (fl) {
  const steps = $$('.ws', fl), n = steps.length;
  steps.forEach(s => $$('svg *', s).forEach(e => e.setAttribute('pathLength', 1)));
  const parts = new Map(steps.map(s => [s, [$('svg', s), $('.arr b', s)]]));
  const one = (s, a, r) => { const [svg, b] = parts.get(s); s.style.opacity = (.4 + .6 * a).toFixed(3); svg.style.setProperty('--d', (1 - a).toFixed(3));
    if (b) { b.style.transform = `scaleX(${r.toFixed(3)})`; b.style.setProperty('--r', r.toFixed(3)); } };
  const all = p => steps.forEach((s, k) => one(s, smooth(range(p, k / n * .86, (k + .55) / n * .86)), smooth(range(p, (k + .5) / n * .86, (k + 1) / n * .86))));
  if (rm || !G) all(1);
  else mm.add({ d: '(min-width: 900px)', m: '(max-width: 899px)' }, c => {
    if (c.conditions.d) { const s = ST.create({ trigger: fl, start: 'top 35%', end: 'bottom bottom', onUpdate: s => all(s.progress) }); all(s.progress); }
    else steps.forEach(s => { const t = ST.create({ trigger: s, start: 'top 88%', end: 'top 52%', onUpdate: t => one(s, smooth(t.progress), 0) }); one(s, smooth(t.progress), 0); });
  });
}
})();

// drawings keep their type at a real pixel size, whatever the frame scales them to
{
  const sized = new ResizeObserver(es => es.forEach(({ target: s }) => {
    const v = s.viewBox.baseVal, r = s.getBoundingClientRect(); if (r.width && r.height) s.style.setProperty('--k', (1 / Math.min(r.width / v.width, r.height / v.height)).toFixed(3));
  }));
  document.querySelectorAll('.bd svg').forEach(s => sized.observe(s));
}
