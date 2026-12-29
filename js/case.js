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
$$('.c-q, .c-scene, .c-reel, .hq, .hf').forEach(s => warm.observe(s));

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

// ---------- Havan: the fan opens once; the gift flow is an arc the visitor turns ----------
$$('.hq, .hf').forEach(s => {
  if (rm) return;
  s.classList.add('anim');
  new IntersectionObserver((es, o) => { if (!es[0].isIntersecting) return; s.classList.add('in'); s.dispatchEvent(new Event('enter')); o.disconnect(); }, { threshold: .35 }).observe(s);
});
if (!rm && window.gsap && window.ScrollTrigger) $$('.hq-word').forEach(w => gsap.fromTo(w, { xPercent: 7 }, { xPercent: -7, ease: 'none',
  scrollTrigger: { trigger: w.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));

$$('.hf').forEach(f => {
  const arc = $('.hf-arc', f), ph = $$('.hph', arc), bt = $$('.hf-steps button', f), cap = $('.hf-cap', f);
  const last = ph.length - 1;
  let cur = 0, start = null, moved = false, spread = rm ? 1 : 0;
  const draw = pos => ph.forEach((el, k) => {
    const d = (k - pos) * spread, a = Math.abs(d);
    el.style.transform = `translateX(calc(-50% + ${d * 108}%)) translateZ(${a * -220}px) rotateY(${d * -30}deg)`;
    el.style.opacity = Math.max(.2, 1 - a * .28);
    el.style.zIndex = Math.round(20 - Math.abs(k - pos) * 4);
  });
  const label = () => { $('b', cap).textContent = bt[cur].textContent; $('span', cap).textContent = bt[cur].dataset.d; cap.classList.remove('out'); };
  const go = (i, now) => {
    const next = clamp(i, 0, last), changed = next !== cur;
    cur = next; spread = 1;
    arc.classList.toggle('now', !!now);
    draw(cur);
    bt.forEach((b, k) => b.setAttribute('aria-pressed', k === cur));
    if (!changed) return;
    if (now || rm) return label();
    cap.classList.add('out'); setTimeout(label, 160);
  };
  draw(0);
  f.addEventListener('enter', () => go(cur));
  // a keyboard press (detail 0) turns the arc at once
  bt.forEach((b, i) => b.addEventListener('click', e => go(i, e.detail === 0)));
  ph.forEach((el, i) => el.addEventListener('click', () => { if (!moved) go(i); }));
  arc.addEventListener('pointerdown', e => { if (e.button || start) return; moved = false; start = { id: e.pointerId, x: e.clientX, t: performance.now(), pos: cur }; });
  arc.addEventListener('pointermove', e => {
    if (!start || e.pointerId !== start.id) return;
    const dx = e.clientX - start.x;
    if (!moved) { if (Math.abs(dx) < 8) return; moved = true; spread = 1; arc.setPointerCapture(e.pointerId); arc.classList.add('drag'); }
    let pos = start.pos - dx / (ph[0].offsetWidth * 1.08);
    if (pos < 0) pos *= .3; else if (pos > last) pos = last + (pos - last) * .3; // resists past either end
    draw(pos);
  });
  const end = e => {
    if (!start || e.pointerId !== start.id) return;
    const dx = e.clientX - start.x, v = dx / (performance.now() - start.t), from = start.pos;
    start = null; arc.classList.remove('drag');
    if (!moved) return;
    let next = Math.round(from - dx / (ph[0].offsetWidth * 1.08));
    if (next === from && (Math.abs(v) > .4 || Math.abs(dx) > 40)) next = from - Math.sign(dx); // a quick flick is enough
    go(next);
  };
  arc.addEventListener('pointerup', end); arc.addEventListener('pointercancel', end);
});

// ---------- brief statement ----------
const lit = $('.c-lit'), LW = lit ? MV.words(lit) : [];
const lightWords = p => LW.forEach((w, k) => { const on = p >= (k + 1) / LW.length * .85; w.style.color = on ? (w.classList.contains('kw') ? 'var(--ink)' : 'rgba(244,239,230,.78)') : ''; });

// ---------- demo controls: wired with or without motion (reduced motion updates them instantly) ----------
const ctl = {
  toggles() { $$('.tg button').forEach(b => b.addEventListener('click', () => b.setAttribute('aria-checked', b.getAttribute('aria-checked') !== 'true'))); },
  swatches(onUser) {
    const sws = $$('.sws button'), name = $('.cur-f'), img = $('.sframe .b img'); let cur = -1;
    const pick = i => { if (i === cur) return; cur = i; const b = sws[i]; sws.forEach(x => x.setAttribute('aria-pressed', x === b)); img.style.filter = b.dataset.f; if (name) name.textContent = b.dataset.n; };
    sws.forEach((b, i) => b.addEventListener('click', () => { onUser?.(); pick(i); }));
    pick(0); return pick;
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
    const at = p * 4, seg = Math.min(3, Math.floor(at)), f = Math.min(3, seg + smooth(range(at - seg, .8, 1))), now = Math.round(f);
    strip.style.transform = `translateX(${-f * 100}%)`;
    gsap.set(rig, { rotationY: -14 + 24 * smooth(p), rotationX: 6 - 9 * p, y: Math.sin(p * Math.PI) * -14 });
    chips.forEach((g, k) => g.classList.toggle('on', k === now));
    const go = p > 0 && now === seg && at - seg > .18;
    if (now !== cur || go !== ready) { cur = now; ready = go; scr.forEach((s, k) => s.classList.toggle('go', k === now && go)); }
  };
};

// IBM: the grid draws, shapes land, components fill the cells, tokens name everything
S.ibm = () => {
  const svg = $('.board .grid'), n = 8; let d = '';
  const paths = [];
  for (let k = 0; k <= n; k++) { const x = k * 100; paths.push(`M${x} 0V800`, `M0 ${x}H800`); }
  svg.innerHTML = paths.map(p => `<path pathLength="1" d="${p}"/>`).join('');
  const P = $$('path', svg), shapes = $$('.shape'), cps = $$('.cp'), tok = $('.tokens'), toks = $$('.tok');
  P.forEach(p => { p.style.strokeDasharray = 1; });
  ctl.toggles();
  return p => {
    P.forEach((el, k) => el.style.strokeDashoffset = 1 - smooth(range(p, k * .002 - .07, .05 + k * .002)));
    const dim = 1 - .7 * range(p, .5, .58);
    shapes.forEach((el, k) => { const t = smooth(range(p, .24 + k * .035, .36 + k * .035)); gsap.set(el, { scale: .4 + .6 * t, autoAlpha: t * dim, transformOrigin: k === 0 ? '0 0' : '50% 50%' }); });
    cps.forEach((el, k) => { const t = smooth(range(p, .5 + k * .025, .6 + k * .025)); gsap.set(el, { y: (1 - t) * 40, autoAlpha: t * (1 - .65 * range(p, .78, .84)) }); });
    const tt = smooth(range(p, .76, .86)); gsap.set(tok, { yPercent: (1 - tt) * 30, autoAlpha: tt });
    toks.forEach((el, k) => el.style.opacity = range(p, .8 + k * .015, .84 + k * .015));
  };
};

// Simular: scan the store, choose a finish, see it in place, compare
S.simular = () => {
  const fr = $('.sframe'), scan = $('.scan'), bxs = $$('.bx'), sws = $$('.sws button'), name = $('.cur-f'), hdl = $('.sframe .hdl'), img = $('.sframe .b img'), placed = $('#placed'), labs = $$('.sframe .la, .sframe .lb');
  let user = false;
  const pick = ctl.swatches(() => { user = true; });
  const setSplit = compare(fr);
  return p => {
    const sp = range(p, .02, .22); scan.style.transform = `translateY(${sp * fr.clientHeight}px)`; scan.style.opacity = sp > 0 && sp < 1 ? 1 : 0;
    let seen = 0;
    bxs.forEach(b => { const on = sp >= +b.dataset.t && p < .5; b.style.opacity = on ? 1 : 0; b.style.transform = on ? 'none' : 'scale(1.08)'; if (sp >= +b.dataset.t) seen++; });
    if (placed) placed.textContent = seen;
    sws.forEach((b, k) => { const t = smooth(range(p, .26 + k * .03, .34 + k * .03)); b.style.opacity = t; b.style.transform = `translateY(${(1 - t) * 16}px)`; });
    if (!user && p >= .5 && p < .76) pick(1 + Math.min(2, Math.floor(range(p, .5, .75) * 3)));
    if (!user && p < .5) pick(0);
    if (!fr.dataset.user) setSplit(50 * smooth(range(p, .77, .9)));
    hdl.style.opacity = range(p, .76, .8); labs.forEach(l => l.style.opacity = p > .78 ? 1 : 0);
  };
};

// White Label: people, then projects, then the match between them, then live tracking
S.whitelabel = () => {
  const rows = $$('.wl .pr'), prj = $('.wl .prj'), need = $$('.wl .need i').map(i => i.textContent), M = $('#wlM'), prog = $('.wl .prog i'), ms = $$('.wl .ms span'), rep = $('.wl .rep'), rbs = $$('.wl .rep .rb i'), T = $('#wlT'), tabs = $$('.wl .side [data-tab]');
  const names = ['People', 'Projects', 'Allocation', 'Reports'];
  let user = -1, sel = -2, target = 0, tabI = -1;
  const select = i => {
    if (i === sel) return; sel = i;
    rows.forEach((r, k) => { r.classList.toggle('on', k === i); r.setAttribute('aria-pressed', k === i); $$('.sk2 i', r).forEach(x => x.classList.toggle('hit', k === i && need.includes(x.textContent))); });
    target = i < 0 ? 0 : Math.round(rows[i].dataset.sk.split(',').filter(s => need.includes(s)).length / need.length * 100);
  };
  rows.forEach((r, k) => r.addEventListener('click', () => { user = k; select(k); }));
  const tab = i => { if (i === tabI) return; tabI = i; tabs.forEach((t, k) => t.classList.toggle('on', k === i)); T.textContent = names[i]; };
  return p => {
    rows.forEach((r, k) => { const t = smooth(range(p, .02 + k * .03, .1 + k * .03)); r.style.opacity = t; r.style.transform = `translateY(${(1 - t) * 18}px)`; });
    const pt = smooth(range(p, .26, .38)); prj.style.opacity = pt; prj.style.transform = `translateX(${(1 - pt) * 30}px)`;
    tab(p < .25 ? 0 : p < .5 ? 1 : p < .75 ? 2 : 3);
    if (user < 0) select(p >= .52 ? 0 : -1);
    const mt = user >= 0 ? 1 : range(p, .55, .68);
    M.textContent = Math.round(target * mt) + '%';
    prog.style.transform = `scaleX(${target / 100 * mt})`;
    ms.forEach((s, k) => s.classList.toggle('ok', p >= .76 + k * .045));
    const rt = smooth(range(p, .8, .9)); rep.style.opacity = rt; rep.style.transform = `translateY(${(1 - rt) * 24}px)`;
    rbs.forEach((b, k) => b.style.transform = `scaleX(${b.dataset.v * smooth(range(p, .84 + k * .02, .95 + k * .02))})`);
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
  const shots = ['01 · Walkway', '02 · The wall', '03 · Interior', '04 · Work wall'];
  return p => {
    seq.draw(p * (seq.N - 1));
    const f = Math.round(p * 720);
    $('#pvF').textContent = String(Math.round(p * 149) + 1).padStart(3, '0');
    $('#pvTc').textContent = `00:00:${String(Math.floor(f / 24)).padStart(2, '0')}:${String(f % 24).padStart(2, '0')}`;
    $('#pvShot').textContent = shots[Math.min(3, Math.floor(p * 4))];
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
      const at = innerHeight * .5, end = $('.contact'), edges = [...first.map(top), top(end || parts.at(-1))];
      let cur = -1;
      bars.forEach((b, i) => { const v = Math.max(0, Math.min(1, (at - edges[i]) / Math.max(1, edges[i + 1] - edges[i]))); b.style.transform = `scaleX(${v})`; if (at >= edges[i]) cur = i; });
      links.forEach((a, i) => { a.classList.toggle('on', i === cur); i === cur ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current'); });
      tl.classList.toggle('on', cur > -1 && (!end || top(end) > innerHeight * .8));
    };
    addEventListener('scroll', draw, { passive: true }); addEventListener('resize', draw); draw();
  }
}

// ---------- no motion: a complete static page ----------
if (!G) {
  LW.forEach(w => w.style.color = 'var(--ink)');
  if (scene === 'pavilion') { const s = MV.Seq($('#pvCv'), 'hero', { d: 150, m: 75 }, { base: '../' }); s.start(2); s.draw(149); }
  if (scene === 'simular') compare($('.sframe'));
  $$('.c-cmp .cmp').forEach(c => { compare(c); ctl.passes(c); });
  if (scene === 'ibm') ctl.toggles();
  if (scene === 'simular') ctl.swatches();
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
  gsap.from('.c-k, .c-meta > div, .c-stage .hud', vtIn ? { autoAlpha: 0, duration: .6, ease: 'power1.out', delay: .5 } : { autoAlpha: 0, y: 16, duration: 1.1, ease: 'expo.out', stagger: .05, delay: .3 });
});

// ---------- hero: poster on the wall → full frame → tilt down the image ----------
const pic = $('.c-pic');
const upright = !$('.c-hero').matches('.kv, .land');
const shift = () => parseFloat(getComputedStyle(pic).marginLeft) || 0;
const geo = () => { const vh = innerHeight, h = pic.offsetHeight, m = innerWidth < (upright ? 900 : 701), s0 = Math.min((m ? .54 : .72) * vh / h, (m ? .78 : .62) * innerWidth / pic.offsetWidth); return { vh, h, s0, y0: m ? vh * .17 : (vh - h * s0) / 2 }; };
pic.style.transform = ''; pic.style.borderRadius = ''; // the inline starter in the page hands over to GSAP
gsap.set(pic, { xPercent: -50 });
const T = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.c-hero', start: 'top top', end: 'bottom bottom', scrub: .9, invalidateOnRefresh: true,
  onUpdate: s => { const p = s.progress, f = Math.round(p * 240);
    $('#hbar').style.transform = `scaleX(${p})`; $('#tc').textContent = `00:00:${String(Math.floor(f / 24)).padStart(2, '0')}:${String(f % 24).padStart(2, '0')}`;
    $('#hlabel').textContent = p < .12 ? 'On the wall' : p < .42 ? 'Into frame' : 'Tilt down'; } } });
T.fromTo(pic, { scale: () => geo().s0, x: 0, y: () => geo().y0, borderRadius: 10 }, { scale: 1, x: () => -shift(), y: 0, borderRadius: 0, duration: .42, ease: 'power2.inOut' }, 0)
 .to(pic, { y: () => { const g = geo(); return Math.min(0, g.vh - g.h); }, duration: .58, ease: 'power1.inOut' }, .42)
 .to('.c-h', { yPercent: -18, autoAlpha: 0, duration: .14, ease: 'power2.inOut' }, .04)
 .to('.c-k, .c-meta', { autoAlpha: 0, y: -16, duration: .08 }, .03)
 .to('.c-amb', { autoAlpha: 0, duration: .3 }, .12)
 .to('.c-stage', { '--lb': 0, duration: .3, ease: 'power2.inOut' }, .1);
[.12, .42].forEach(x => { const t = document.createElement('span'); t.className = 'tk'; t.style.left = x * 100 + '%'; $('#hbarWrap').append(t); });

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
const setBeat = i => {
  if (i === curB) return; const prev = curB; curB = i;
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

// ---------- next case: the poster grows to fill; only a click moves on ----------
const nx = $('.c-next');
if (nx) {
  const go = () => MV.go(nx.dataset.href, nx.dataset.title, nx.dataset.kicker);
  const from = () => mobile() ? 'inset(26% 24% 26% 24% round 6px)' : 'inset(22% 38% 22% 38% round 6px)';
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: nx, start: 'top top', end: 'bottom bottom', scrub: .4, invalidateOnRefresh: true,
    onUpdate: s => { $('.c-nbar i').style.transform = `scaleX(${s.progress})`;
    } } })
    .fromTo('.c-nimg', { clipPath: from }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 1, ease: 'power2.inOut' }, 0)
    .fromTo('.c-nimg img', { scale: 1.15 }, { scale: 1, duration: 1 }, 0);
  $('.c-nstage').addEventListener('click', go);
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
  const ws = $$('.qh .w', q), n = ws.length, qi = $('.qi', q), img = $('.qi img', q), qp = $('.qp', q), qx = $('.qx', q);
  const set = p => {
    ws.forEach((w, k) => { w.style.opacity = (.14 + .86 * smooth(range(p, .04 + k / n * .5, .04 + (k + 1.8) / n * .5))).toFixed(3); });
    const o = 1 - smooth(range(p, 0, .62)), f = v => (v * o).toFixed(2) + '%', po = smooth(range(p, .48, .74));
    qi.style.clipPath = `inset(${f(14)} ${f(22)} ${f(14)} ${f(22)})`;
    img.style.transform = `scale(${(1.28 - .28 * smooth(range(p, 0, .92))).toFixed(3)})`;
    qp.style.opacity = qx.style.opacity = po.toFixed(3); qp.style.transform = `translateY(${(24 * (1 - po)).toFixed(1)}px)`;
  };
  if (rm || !G) set(1);
  else mm.add({ d: '(min-width: 900px)', m: '(max-width: 899px)' }, c => {
    const s = ST.create({ trigger: q, start: 'top 80%', end: c.conditions.d ? 'center center' : 'bottom 90%', onUpdate: s => set(s.progress) });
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
    setTimeout(() => { v.src = b.dataset.src; v.poster = b.dataset.poster; $('b', cap).textContent = two(k + 1); $('span', cap).textContent = b.dataset.cap; v.setAttribute('aria-label', b.dataset.cap); v.classList.remove('sw'); if (inView) play(); }, 380); };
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
  const layers = steps.map((s, k) => $(`.wfig [data-s="${k}"]`, fl));
  const paint = (g, a) => { if (g) { g.style.opacity = (.1 + .9 * a).toFixed(3); g.style.setProperty('--d', (1 - a).toFixed(3)); } };
  const one = (s, a) => { s.style.opacity = (.22 + .78 * a).toFixed(3); paint(layers[steps.indexOf(s)], a); };
  const all = p => steps.forEach((s, k) => one(s, smooth(range(p, k / n * .86, (k + .8) / n * .86))));
  if (rm || !G) all(1);
  else mm.add({ d: '(min-width: 900px)', m: '(max-width: 899px)' }, c => {
    if (c.conditions.d) { const s = ST.create({ trigger: fl, start: 'top 75%', end: 'bottom bottom', onUpdate: s => all(s.progress) }); all(s.progress); return; }
    // phone: the drawing builds as it crosses the screen, each step lights up as it arrives
    const d = ST.create({ trigger: $('.wfig', fl), start: 'top 90%', end: 'bottom 40%', onUpdate: t => layers.forEach((g, k) => paint(g, smooth(range(t.progress, k / n * .8, (k + 1) / n * .8)))) });
    layers.forEach((g, k) => paint(g, smooth(range(d.progress, k / n * .8, (k + 1) / n * .8))));
    steps.forEach(s => { const light = t => s.style.opacity = (.22 + .78 * smooth(t.progress)).toFixed(3); light(ST.create({ trigger: s, start: 'top 90%', end: 'top 60%', onUpdate: light })); });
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

// ---------- Rendering gallery: frame each picture as it comes into view ----------
{
  const root = document.getElementById('rd');
  if (root) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); } }), { threshold: .4 });
    const scan = () => root.querySelectorAll('.rd-ph:not(.seen)').forEach(el => io.observe(el));
    new MutationObserver(scan).observe(root, { childList: true, subtree: true }); scan();
  }
}
