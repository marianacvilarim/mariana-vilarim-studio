/* Mariana Vilarim Studio — core motion engine.
   One Lenis instance drives one ScrollTrigger; every page reads it through window.MV. */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (rm) document.documentElement.classList.add('rm');
const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
const G = !rm && !!(window.gsap && window.ScrollTrigger);
const MV = window.MV = { $, $$, rm, fine, G, lenis: null };

// ---------- grain tile (generated, not filtered) ----------
{ const el = $('.grain'); if (el) { const c = document.createElement('canvas'); c.width = c.height = 220; const g = c.getContext('2d'), d = g.createImageData(220, 220);
  for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  g.putImageData(d, 0, 0); el.style.backgroundImage = `url(${c.toDataURL()})`; } }

// ---------- split a title into masked lines (after fonts load) ----------
MV.splitLines = el => {
  const tail = el.querySelector('.ar'); tail && tail.remove();
  const words = el.textContent.trim().split(/[ \t\r\n]+/);
  el.innerHTML = words.map(w => `<span class="wd" style="display:inline-block">${w}</span>`).join(' ');
  const lines = []; let top = null;
  el.querySelectorAll('.wd').forEach(w => { if (w.offsetTop !== top) { lines.push([]); top = w.offsetTop; } lines.at(-1).push(w.textContent); });
  el.innerHTML = lines.map((l, i) => `<span class="ln"><span>${l.join(' ')}${i === lines.length - 1 && tail ? tail.outerHTML : ''}</span></span>`).join('');
};
// (splitting on plain spaces keeps &nbsp; pairs together)
// wrap every word of a statement; words listed in data-kw get .kw
MV.words = el => {
  const KW = (el.dataset.kw || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
  el.innerHTML = el.textContent.trim().split(/[ \t\r\n]+/).map(w => `<span class="w${KW.includes(w.replace(/[^\w’']/g, '').toLowerCase()) ? ' kw' : ''}">${w}</span>`).join(' ');
  return $$('.w', el);
};
MV.clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
MV.range = (p, a, b) => MV.clamp((p - a) / (b - a));
MV.smooth = t => t * t * (3 - 2 * t);

// ---------- frame sequences: canvas film, key frames first, nearest decoded frame always drawn ----------
// opts: { set: 'd'|'m' (fixed cut) , base: path prefix to /seq }
MV.Seq = (cv, name, N, opts = {}) => {
  const cx = cv.getContext('2d'), set = opts.set || (innerWidth / innerHeight < .8 ? 'm' : 'd'), base = opts.base || '';
  if (typeof N === 'object') N = N[set];
  const fr = new Array(N), tries = new Array(N).fill(0); let cur = 0, pos = 0, loaded = 0, started = false, shown = -1;
  const net = navigator.connection, lite = !!net && (net.saveData || /(^|-)2g|3g/.test(net.effectiveType || ''));
  const every = steps => [...new Set([0, ...steps.flatMap(s => Array.from({ length: Math.ceil(N / s) }, (_, k) => Math.min(N - 1, k * s)))])];
  const order = every(lite ? [12, 6, 3] : [12, 6, 3, 1]);
  // until the visitor scrolls, fetch only every third frame: most of the weight is in the other two thirds
  const first = every([12, 6, 3]).length; let scrolled = scrollY > 0, idle = 0;
  const S = { N, set, get loaded() { return loaded; }, onload: null, keyCount: Math.ceil(N / 12) + 1 };
  const pick = i => { for (let d = 0; d < N; d++) { if (fr[i - d]?.ok) return fr[i - d]; if (fr[i + d]?.ok) return fr[i + d]; } };
  const paint = im => { const s = Math.max(cv.width / im.naturalWidth, cv.height / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s; cx.drawImage(im, (cv.width - w) / 2, (cv.height - h) / 2, w, h); };
  // i may fall between two frames: the next one is laid over at that fraction when both have arrived
  S.draw = (i = pos) => {
    pos = Math.max(0, Math.min(N - 1, i)); cur = Math.round(pos);
    if (!cv.width) return;
    const lo = Math.floor(pos), t = pos - lo, a = fr[lo], b = fr[lo + 1];
    if (t > .02 && a?.ok && b?.ok) { paint(a); cx.globalAlpha = t; paint(b); cx.globalAlpha = 1; shown = cur; return; }
    const im = pick(cur); if (!im) return; paint(im); shown = im.i;
  };
  // the GPU film paints by itself: it only says where it is and asks for frames
  S.seek = i => { pos = Math.max(0, Math.min(N - 1, i)); cur = Math.round(pos); };
  S.frame = i => fr[i]?.ok ? fr[i] : null;
  S.closest = i => pick(i)?.i ?? -1;
  S.size = () => { const r = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(cv.clientWidth * r); cv.height = Math.round(cv.clientHeight * r); S.draw(); };
  let q = 0;
  // the frames around the visitor jump the queue; the rest follow the key-frame order
  const pickNext = () => {
    for (let d = 0; d <= 4; d++) for (const i of [cur + d, cur - d]) if (i >= 0 && i < N && !fr[i] && tries[i] < 3) return i;
    while (q < (scrolled ? order.length : first)) { const i = order[q++]; if (!fr[i] && tries[i] < 3) return i; }
    return fr.findIndex((f, i) => !f && tries[i] > 0 && tries[i] < 3); // failed earlier: try again
  };
  function next() {
    const i = pickNext(); if (i < 0 || i === undefined) { idle++; return; }
    const im = new Image(); im.decoding = 'async'; im.i = i; tries[i]++; fr[i] = im;
    let moved = false;
    const go = () => { if (!moved) { moved = true; next(); } };
    const slow = setTimeout(go, 6000); // a stalled file keeps loading, but no longer holds its lane
    im.onload = () => { clearTimeout(slow); im.ok = true; loaded++; if (i === 0 || shown < 0 || Math.abs(i - cur) < Math.abs(shown - cur)) S.draw(); S.onload?.(); go(); };
    im.onerror = () => { clearTimeout(slow); fr[i] = undefined; setTimeout(go, 800); };
    im.src = `${base}seq/${name}/${set}/${String(i).padStart(3, '0')}.webp`;
  }
  S.start = (n = 6) => { if (started) return; started = true; for (let k = 0; k < n; k++) next(); };
  if (!scrolled) addEventListener('scroll', () => { scrolled = true; const n = idle; idle = 0; for (let k = 0; k < n; k++) next(); }, { once: true, passive: true });
  new ResizeObserver(S.size).observe(cv);
  // a phone can drop the canvas while the tab is away: paint again on the way back
  addEventListener('pageshow', () => S.draw());
  document.addEventListener('visibilitychange', () => { if (!document.hidden) S.draw(); });
  return S;
};

// iOS only applies :active styles on tap when something listens for touchstart
addEventListener('touchstart', () => {}, { passive: true });

// ---------- nav: hides scrolling down, returns scrolling up; glass once scrolled; drawer ----------
const nav = $('#nav'), drawer = $('#drawer'), burger = $('#burger');
let navHidden = false, lastY = scrollY, navFocus = false;
function showNav(show) {
  if (!nav || show === !navHidden) return; navHidden = !show;
  if (G) gsap.to(nav, { yPercent: show ? 0 : -110, duration: show ? .25 : .2, ease: 'power3.out', overwrite: 'auto' });
  else nav.classList.toggle('hide-css', !show);
}
MV.navScroll = (y, dir) => {
  if (!nav) return;
  nav.classList.toggle('compact', y > 120);
  if (drawer?.classList.contains('open') || navFocus || y < 120) return showNav(true);
  if (dir > 0) showNav(false); else if (dir < 0) showNav(true);
};
addEventListener('scroll', () => { if (MV.lenis) return; const y = scrollY, d = y - lastY; if (Math.abs(d) < 6) return; MV.navScroll(y, Math.sign(d)); lastY = y; }, { passive: true });
if (nav) { nav.addEventListener('focusin', () => { navFocus = true; showNav(true); }); nav.addEventListener('focusout', () => navFocus = false); }
function menu(open) {
  if (!drawer) return;
  drawer.classList.toggle('open', open); burger.setAttribute('aria-expanded', open);
  document.body.style.overflow = open ? 'hidden' : ''; MV.lenis && (open ? MV.lenis.stop() : MV.lenis.start());
  if (open) drawer.querySelector('a').focus({ preventScroll: true });
}
burger?.addEventListener('click', () => menu(burger.getAttribute('aria-expanded') !== 'true'));
drawer?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => menu(false)));
addEventListener('keydown', e => {
  if (!drawer?.classList.contains('open')) return;
  if (e.key === 'Escape') { menu(false); burger.focus(); return; }
  if (e.key !== 'Tab') return;
  const ring = [burger, ...drawer.querySelectorAll('a')], i = ring.indexOf(document.activeElement);
  const n = i < 0 ? 0 : (i + (e.shiftKey ? -1 : 1) + ring.length) % ring.length;
  e.preventDefault(); ring[n].focus();
});

// active nav item from the section under the middle of the viewport
MV.trackSections = ids => {
  const ind = $('#ind'), links = $$('.links a[data-s]'); if (!links.length) return;
  const secs = ids.map(id => document.getElementById(id)).filter(Boolean);
  const set = id => { const a = links.find(l => l.dataset.s === id); links.forEach(l => l.classList.toggle('on', l === a)); if (a && ind) ind.style.transform = `translateX(${a.offsetLeft + a.offsetWidth / 2}px)`; ind?.classList.toggle('on', !!a); };
  const pick = () => { const mid = innerHeight * .5; let cur = null; secs.forEach(s => { const r = s.getBoundingClientRect(); if (r.top <= mid && r.bottom > mid) cur = s.id; }); set(cur); };
  addEventListener('scroll', pick, { passive: true }); addEventListener('resize', pick); pick();
};

// ---------- the veil: a cut between pages ----------
const veil = $('#veil');
MV.go = (href, title = '', kicker = '') => {
  try { sessionStorage.setItem('mv-veil', '1'); } catch (e) {}
  if (!veil || rm || !window.gsap) { location.href = href; return; }
  $('.veil-t', veil).textContent = title; $('.veil-k', veil).textContent = kicker;
  MV.lenis?.stop();
  gsap.timeline({ onComplete: () => { location.href = href; } })
    .set(veil, { visibility: 'visible', pointerEvents: 'auto' })
    .fromTo(veil, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: .35, ease: 'power4.out' })
    .fromTo($$('.veil-in > *', veil), { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .25, stagger: .03, ease: 'power3.out' }, '-=.15')
    .fromTo($('.veil-bar i', veil), { scaleX: 0 }, { scaleX: 1, duration: .2, ease: 'power2.inOut' }, '-=.3');
};
// lift the veil when the page arrives through one
MV.arrived = (() => { let v = false; try { v = !!sessionStorage.getItem('mv-veil'); sessionStorage.removeItem('mv-veil'); } catch (e) {} return v; })();
MV.lift = () => new Promise(res => {
  const root = document.documentElement;
  if (!veil || !root.classList.contains('veiled')) return res();
  if (!window.gsap || rm) { root.classList.remove('veiled'); return res(); }
  gsap.timeline({ onComplete: () => { root.classList.remove('veiled'); gsap.set(veil, { clearProps: 'all' }); res(); } })
    .to($$('.veil-in > *', veil), { y: -12, autoAlpha: 0, duration: .12, stagger: .01, ease: 'power2.out' })
    .fromTo(veil, { clipPath: 'inset(0 0 0% 0)' }, { clipPath: 'inset(0 0 100% 0)', duration: .3, ease: 'power4.out' }, '-=.08');
});
// ---------- cover → case: the clicked cover grows into the case hero (cross-document view transition).
// Only that one element morphs; the pages crossfade under it (css/core.css). Without support, or with
// reduced motion, the veil plays as before. Every other navigation skips the transition.
const VT = !rm && ('CSSViewTransitionRule' in window || 'PageSwapEvent' in window);
let vtFrom = null;
addEventListener('pageswap', e => {
  if (!e.viewTransition) return;
  if (vtFrom) vtFrom.style.viewTransitionName = 'mv-cover'; else e.viewTransition.skipTransition();
});
addEventListener('pageshow', e => {
  if (vtFrom) { vtFrom.style.viewTransitionName = ''; vtFrom = null; }
  if (e.persisted) { document.documentElement.classList.remove('veiled'); veil && window.gsap && gsap.set(veil, { clearProps: 'all' }); MV.lenis?.start(); }
});
document.addEventListener('click', e => {
  const a = e.target.closest('a[data-go]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
  e.preventDefault();
  const href = a.getAttribute('href'), cover = VT && !/(^|\/)index\.html$/.test(href) && (a.querySelector('img') || a.closest('.c-next')?.querySelector('.c-nimg img'));
  if (cover) {
    vtFrom = cover.closest('.mg, .fr, .c-nimg') || cover;
    try { sessionStorage.setItem('mv-vt', '1'); } catch (x) {}
    MV.lenis?.stop(); location.href = href; return;
  }
  MV.go(href, a.dataset.go, a.dataset.kicker || '');
});

// ---------- light chapters: the bar, the grain and the process line follow the ground they are over ----------
{
  const ps = $$('.paper, .method'), c = document.body.classList;
  const over = y => ps.some(p => { if (p.matches('.join:not(.here)')) return false; const r = p.getBoundingClientRect(); return r.top < y && r.bottom > y; });
  const at = () => { c.toggle('on-paper', over(30)); c.toggle('foot-paper', over(innerHeight - 24)); };
  if (ps.length) { addEventListener('scroll', at, { passive: true }); addEventListener('resize', at); addEventListener('load', at); at(); }
}

// ---------- live readouts ----------
$$('[data-clock]').forEach(el => {
  const f = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto', hour: '2-digit', minute: '2-digit', hour12: false });
  const tick = () => el.textContent = f.format(new Date()); tick(); setInterval(tick, 15000);
});
// Cmd/Ctrl+Enter sends from the message field
$$('.cform textarea').forEach(t => t.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); t.form.requestSubmit(); } }));
// contact form: with a form-service key it sends straight to the inbox; without one it opens the visitor's mail app
$$('.cform').forEach(f => f.addEventListener('submit', async e => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(f)), say = t => { f.querySelector('.fstat').textContent = t; };
  if (d.botcheck) return;
  const mail = () => { location.href = `mailto:${['marianacvilarim', 'gmail.com'].join('@')}?subject=${encodeURIComponent('Portfolio: ' + d.name)}&body=${encodeURIComponent(d.message + '\n\n' + d.name + ' · ' + d.email)}`; say('Opening your email app. Nothing opened? Write to ' + ['marianacvilarim', 'gmail.com'].join('@')); };
  if (!f.dataset.key) return mail();
  say('Sending…');
  try {
    const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ ...d, access_key: f.dataset.key, subject: 'Portfolio: ' + d.name }) });
    if (!r.ok) throw 0;
    f.reset(); say('Thank you. Your message was sent.');
  } catch (err) { mail(); }
}));


// ---------- Lenis + ScrollTrigger ----------
if (G) {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  // touch stays native (syncTouch off): Lenis only smooths wheel and trackpad
  const lenis = window.Lenis ? new Lenis({ lerp: .085, smoothWheel: true, syncTouch: false, wheelMultiplier: .9 }) : null;
  if (lenis) {
    MV.lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    lenis.on('scroll', e => MV.navScroll(e.scroll, e.direction));
    gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a || !lenis || !e.detail) return; // keyboard (detail 0): native jump, no animation, focus follows
    const id = a.getAttribute('href'); const el = id === '#top' || id === '#' ? 0 : $(id);
    if (el !== null) { e.preventDefault(); lenis.scrollTo(el, { duration: .8, easing: t => 1 - Math.pow(1 - t, 4) }); }
  });
  // masked line reveals for anything marked .rv
  MV.reveals = (root = document) => $$('.rv .ln>span', root).forEach(el => gsap.from(el, { yPercent: 115, duration: .7, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } }));
  // fade-rise for blocks marked .fx
  MV.rise = (root = document) => $$('.fx', root).forEach(el => gsap.from(el, { y: 24, autoAlpha: 0, duration: .6, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } }));
  // counters: data-count="10" data-suffix="M+"
  MV.counters = (root = document) => $$('[data-count]', root).forEach(el => {
    const to = +el.dataset.count, dec = (el.dataset.count.split('.')[1] || '').length, o = { v: 0 }, fmt = v => (to >= 1000 ? Math.round(v).toLocaleString('en-US') : v.toFixed(dec)) + (el.dataset.suffix || '');
    el.textContent = (el.dataset.prefix || '') + fmt(0);
    gsap.to(o, { v: to, duration: 1.2, ease: 'expo.out', onUpdate: () => el.textContent = (el.dataset.prefix || '') + fmt(o.v), scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });
  // fonts and images change heights after first layout: re-measure once each settles
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  addEventListener('load', () => ScrollTrigger.refresh());
} else {
  MV.reveals = MV.rise = MV.counters = () => {};
  $$('[data-count]').forEach(el => el.textContent = (el.dataset.prefix || '') + (+el.dataset.count >= 1000 ? (+el.dataset.count).toLocaleString('en-US') : el.dataset.count) + (el.dataset.suffix || ''));
}

// ---------- cursor: desktop only. data-cursor="Label" opens the ring ----------
if (fine && G) {
  const cur = $('#cur'); if (cur) {
    const lab = $('b', cur), cx = gsap.quickTo(cur, 'x', { duration: .35, ease: 'expo.out' }), cy = gsap.quickTo(cur, 'y', { duration: .35, ease: 'expo.out' });
    addEventListener('pointermove', e => {
      cur.style.opacity = 1; const tgt = e.target.closest('[data-cursor]');
      if (tgt && lab.textContent !== tgt.dataset.cursor) lab.textContent = tgt.dataset.cursor;
      cur.classList.toggle('view', !!tgt); cur.classList.toggle('off', !tgt && !!e.target.closest('a, button, [role=slider]'));
      const pull = tgt?.dataset.pull ? tgt.querySelector(tgt.dataset.pull) || tgt : null;
      if (pull) { const r = pull.getBoundingClientRect(), mx = r.left + r.width / 2, my = r.top + r.height / 2; cx(e.clientX + (mx - e.clientX) * .25); cy(e.clientY + (my - e.clientY) * .25); }
      else { cx(e.clientX); cy(e.clientY); }
    }, { passive: true });
    document.addEventListener('pointerleave', () => cur.style.opacity = 0);
    addEventListener('scroll', () => cur.classList.remove('view'), { passive: true });
  }
  // magnetic pills
  $$('.mag').forEach(m => {
    const qx = gsap.quickTo(m, 'x', { duration: .6, ease: 'expo.out' }), qy = gsap.quickTo(m, 'y', { duration: .6, ease: 'expo.out' });
    m.addEventListener('pointermove', e => { const r = m.getBoundingClientRect(); qx((e.clientX - r.left - r.width / 2) * .25); qy((e.clientY - r.top - r.height / 2) * .35); });
    m.addEventListener('pointerleave', () => { qx(0); qy(0); });
  });
}
})();

// scroll indication on the home page and the cases: shown at the top, gone on the first scroll
{
  const cue = document.createElement('div');
  cue.className = 'scue'; cue.setAttribute('aria-hidden', 'true'); cue.innerHTML = '<span>Keep scrolling</span><i></i>';
  document.body.append(cue);
  // the cue comes back in every section once scrolling stops, on every page, until the last screen
  let idle;
  const sync = () => {
    cue.classList.toggle('gone', scrollY > 40);
    clearTimeout(idle);
    if (scrollY > 40) idle = setTimeout(() => cue.classList.toggle('gone', scrollY + innerHeight * 1.6 > document.documentElement.scrollHeight || (document.querySelector('.contact')?.getBoundingClientRect().top ?? 1e9) < innerHeight * .6), 900);
  };
  addEventListener('scroll', sync, { passive: true }); sync();
}
