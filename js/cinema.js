/* Cinema layer: hero title sequence and camera, kinetic band, card tilt, case palette,
   annotations, running title, and the zoom viewer with commentary. Runs after home.js / case.js. */
(() => {
const { $, $$, G, rm, fine, clamp } = MV;
const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

/* ======================= HOME ======================= */
const hero = $('#hero');
if (hero) {
  // fit the two poster words to the measure, never taller than 36% of the screen
  const megas = $$('.mega', hero);
  const fit = () => megas.forEach(l => {
    const s = l.firstElementChild; l.style.fontSize = '100px';
    const w = s.getBoundingClientRect().width, max = l.parentElement.parentElement.clientWidth;
    if (!w) return;
    // desktop: the word takes about 70% of the width. Phones: the full measure
    const wide = innerWidth > 700, size = Math.floor(Math.min(100 * max / w * (wide ? .775 : .995), innerHeight * .36));
    l.style.fontSize = size + 'px';
    const kick = $('.kick', l.parentElement); if (kick) kick.style.fontSize = Math.round(size * (wide ? .4 : .45)) + 'px';
  });
  megas.forEach(l => {
    const s = l.firstElementChild, t = s.textContent.trim();
    // non-uniform delays: quick at first, settling toward the end of the word
    s.innerHTML = [...t].map((c, i) => `<i style="transition-delay:${Math.round(420 * Math.sqrt(i / t.length))}ms">${c}</i>`).join('');
  });
  document.fonts.ready.then(fit); fit(); addEventListener('resize', fit);

  const roll = () => requestAnimationFrame(() => hero.classList.add('rolling'));
  if (!document.body.classList.contains('lock')) roll();
  else new MutationObserver((_, o) => { if (!document.body.classList.contains('lock')) { o.disconnect(); setTimeout(roll, 200); } }).observe(document.body, { attributes: true, attributeFilter: ['class'] });

  if (G) {
    const cam = $('.cam', hero), stage = $('#stage');
    // the camera settles as the title arrives
    gsap.fromTo(cam, { scale: 1.16 }, { scale: 1.04, duration: 3.2, ease: 'expo.out' });
    if (fine) {
      const cx = gsap.quickTo(cam, 'x', { duration: 1.4, ease: 'power3.out' }), cy = gsap.quickTo(cam, 'y', { duration: 1.4, ease: 'power3.out' });
      const tx = gsap.quickTo('.hero .ta, .hero .tc', 'x', { duration: 1.1, ease: 'power3.out' });
      stage.addEventListener('pointermove', e => { const u = e.clientX / innerWidth - .5, v = e.clientY / innerHeight - .5; cx(u * -22); cy(v * -14); tx(u * 12); });
    }
    // leaving the pavilion: the frame keeps drifting as the page takes over
    gsap.to('#heroCv', { yPercent: 16, ease: 'none', scrollTrigger: { trigger: hero, start: 'bottom bottom', end: 'bottom top', scrub: true } });

    // kinetic band: rows run against each other with the scroll
    $$('.kin-row').forEach((r, k) => {
      const dir = k % 2 ? 1 : -1, span = () => Math.max(0, r.scrollWidth - innerWidth);
      gsap.fromTo(r, { x: () => dir < 0 ? 0 : -span() * .7 }, { x: () => dir < 0 ? -span() * .7 : 0, ease: 'none', scrollTrigger: { trigger: '.kin', start: 'top bottom', end: 'bottom top', scrub: .6, invalidateOnRefresh: true } });
    });
    ScrollTrigger.sort(); ScrollTrigger.refresh();

    if (fine) $$('.wcard').forEach(c => {
      const fr = $('.fr', c), gl = h('i', 'glare'); fr.append(gl);
      gsap.set(c, { transformPerspective: 900 });
      const rx = gsap.quickTo(c, 'rotationX', { duration: .7, ease: 'power3.out' }), ry = gsap.quickTo(c, 'rotationY', { duration: .7, ease: 'power3.out' });
      const gx = gsap.quickTo(gl, 'xPercent', { duration: .5, ease: 'power3.out' }), gy = gsap.quickTo(gl, 'yPercent', { duration: .5, ease: 'power3.out' });
      c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(), u = (e.clientX - r.left) / r.width - .5, v = (e.clientY - r.top) / r.height - .5; ry(u * 9); rx(v * -7); gx(u * 45); gy(v * 45); gl.style.opacity = 1; });
      c.addEventListener('pointerleave', () => { rx(0); ry(0); gl.style.opacity = 0; });
    });
  }
}

/* ======================= CASES ======================= */
const slug = (location.pathname.split('/').pop() || '').replace(/\.html$/, '');
const PAL = {
  havan: [['#000b7a', 26], ['#f3dcca', 25], ['#b69888', 21], ['#7c6769', 16], ['#1337c4', 12]],
  ibm: [['#052884', 26], ['#537eda', 23], ['#01134e', 19], ['#0a47c4', 18], ['#9db8ee', 15]],
  simular: [['#3e0406', 27], ['#7f422a', 25], ['#9d6f55', 18], ['#dbb59b', 15], ['#fbead3', 15]],
  rendering: [['#3b1706', 28], ['#663516', 21], ['#d9a370', 20], ['#f4c896', 16], ['#b87947', 15]],
  'data-visualization': [['#092461', 24], ['#040c20', 23], ['#032da8', 22], ['#0544da', 19], ['#e7e9ed', 13]],
  'white-label': [['#0c0750', 24], ['#233a79', 21], ['#ebefde', 20], ['#c9e469', 19], ['#485e90', 17]],
  educme: [['#2f6fe6', 29], ['#add2fb', 19], ['#dcebfd', 19], ['#3f3448', 16], ['#7caef7', 16]],
};
if (document.body.classList.contains('case')) {
  const brief = $('#brief'), cols = PAL[slug];
  if (brief && cols && !$('[data-stage]')) {
    // whichever of the two inks contrasts more with the swatch
    const lum = c => [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((a, v, i) => a + v * [.2126, .7152, .0722][i], 0);
    const ink = c => { const l = lum(c); return (l + .05) / (lum('#05060a') + .05) > (lum('#ffffff') + .05) / (l + .05) ? '#05060a' : '#fff'; };
    const s = h('section', 'c-pal', `<div class="wrap"><h2>Colour, sampled from the key visual</h2><div class="pal">${cols.map(([c, p]) => `<button type="button" style="--f:${p};background:${c};color:${ink(c)}" data-hex="${c}" aria-label="Copy colour ${c}"><small>${p}%</small><span aria-live="polite">${c.toUpperCase()}</span></button>`).join('')}</div></div>`);
    s.setAttribute('aria-label', 'Colour palette');
    brief.after(s);
    $$('button', s).forEach(b => b.addEventListener('click', async () => {
      const t = $('span', b);
      try { await navigator.clipboard.writeText(b.dataset.hex); t.textContent = 'Copied'; } catch (e) { return; }
      setTimeout(() => t.textContent = b.dataset.hex.toUpperCase(), 1200);
    }));
    // swatches wipe up left to right, once
    if (G) gsap.from($$('button', s), { clipPath: 'inset(100% 0 0 0)', duration: .9, ease: 'expo.out', stagger: { each: .07, ease: 'power1.out' }, scrollTrigger: { trigger: s, start: 'top 80%', once: true } });
  }

  const reel = $('.c-reel'), title = $('.c-h')?.textContent.trim().replace(/\s+/g, ' ');
  const name = $$('.c-h .ln>span').map(x => x.textContent.trim()).join(' ') || title;
  if (reel && name) {
    const mq = h('div', 'c-mq', `<div>${`<span>${name}</span>`.repeat(4)}</div>`);
    mq.setAttribute('aria-hidden', 'true'); reel.before(mq);
    if (G) gsap.fromTo(mq.firstChild, { xPercent: 0 }, { xPercent: -40, ease: 'none', scrollTrigger: { trigger: mq, start: 'top bottom', end: 'bottom top', scrub: .5 } });
  }

  if (G) { ScrollTrigger.sort(); ScrollTrigger.refresh(); }
}

/* ======================= ZOOM VIEWER + COMMENTARY ======================= */
// notes per image: [x%, y%, title, text]
const NOTES = {
  'havan-v2.webp': [[12.5, 45, 'The event', 'Date, countdown and the link to share.'], [35.6, 26, 'Add gifts', 'Search and categories over the store catalogue.'], [93.5, 45, 'The balance', 'What has been bought and what is still available.']],
  'screens.webp': [[72, 16, 'What matters first', 'Days to the event, gifts and credit sit at the top of the list screen.'], [72, 43, 'Six actions, one grid', 'Add gifts, guests, tasks, messages, event details and the list view, each with its own icon.'], [64.5, 56, 'One primary action', '“Compartilhar e convidar” is the only solid button: share the list and invite.']],
  'toolkit.webp': [[64, 7, 'The system cover', 'A plain title and rule, so the components carry the colour.'], [64, 27, 'Component in context', 'Greeting, card and actions assembled into a real screen rather than shown loose.'], [66, 92, 'Data tiles', 'Price and information tiles share one outline style.']],
  'cover.webp@data-visualization': [[25, 30, 'Ranked bars', 'One colour per category, values aligned at the right edge.'], [45, 75, 'Lines over time', 'Legend on top, months on the axis, the same order of colours.'], [72, 25, 'Card anatomy', 'Every chart shares a title, legend and action row.']],
  'loop.webp': [[50, 42, 'Observe, reflect, make', 'The IBM Design Thinking loop, drawn as one continuous path.'], [17, 80, 'Outcomes first', 'The first principle listed: put the user’s needs first.']],
  'insights-grid.webp': [[18, 33, 'Actionable data', 'Guidance and UX, not only charts.'], [73, 33, 'One source of truth', 'Standardisation as its own opportunity.']],
  'cover.webp@educme': [[41, 13, 'Friendly wordmark', 'Hand-drawn capitals set an informal, classroom tone.'], [62, 42, 'Desktop', 'Subjects and schedule laid out side by side for teachers.'], [27, 55, 'Card library', 'Lessons as large illustrated cards, easy to scan.']],
  'process.webp': [[17, 36, 'Research', 'Desk research, CAD and benchmark feed the first diamond.'], [76, 82, 'Prototype', 'Wireframes, style guide, prototype, navigation and test close the second.']],
  'personas.webp': [[14, 30, 'Coordinator', 'The first persona: an educational coordinator.'], [64, 30, 'Maths teacher', 'The second persona, with complaints and wishes listed the same way for comparison.']],
  'sitemap.webp': [[50, 6, 'Entry', 'Download, then sign up or sign in.'], [50, 45, 'Home as hub', 'Classes, subjects, students and help branch from one row.']],
  'demo.webp': [[65, 62, 'Touch the surface', 'Tapping a tag on the floor or wall opens the finish for it.'], [27, 34, 'Catalogue beside the room', 'Product details stay next to the simulation.'], [82, 9, 'Way to purchase', 'One button goes to the product page.']],
  'deca.webp': [[31, 57, 'Two choices', 'Pick the sink and the coating from two fields.'], [67, 55, 'Live preview', 'The vanity updates beside the controls.']],
  'workshop.webp': [[25, 50, 'Focus areas', 'Brand, strategy, benchmarking, communication and journey around the simulator.'], [81, 62, 'Outcomes', 'Insights to alignment to priorities, in order.']],
  'goal.webp': [[20, 45, 'Short-term goals', 'Quiz, segmentation and friendlier simulators.'], [82, 36, 'Feedback loop', 'Continuous adaptation is written in as a requirement.']],
  'cover.webp@white-label': [[14, 72, 'Single sign-in', 'One Google button on the dark theme.'], [72, 25, 'Projects table', 'Progress, openings and people in one row each.']],
  'wireframes.webp': [[25, 22, 'States early', 'The login is drawn with and without its error message.'], [40, 70, 'Structure first', 'Tables and forms settled in one blue before the visual design.']],
  'flow-map.webp': [[14, 66, 'Entry screens', 'The flow starts at sign-in.'], [58, 34, 'Branches', 'Projects and people each open their own chain of screens.']],
  'prototype.webp': [[30, 15, 'Profile header', 'Photo, contact and role before the project lists.'], [62, 33, 'Time allocated', 'A bar per project shows load at a glance.'], [90, 52, 'Status chips', 'Colour-coded states down one column.']],
  'cover-havan.webp': [[50, 22, 'Wordmark', 'Heavy, tight and centred.'], [50, 40, 'Rope handle', 'The one saturated blue object in the foreground.'], [70, 66, 'Warm lamp', 'The only light source you can see.']],
  'cover-ibm.webp': [[20, 40, 'Quarter circles', 'Shapes snap to the construction grid.'], [70, 61, 'Sphere', 'The single shaded volume.'], [72, 86, 'Mark', 'Striped logo against matching rules.']],
  '000.webp': [[30, 75, 'Water first', 'The move starts outside, with the warm ceiling reflected in the pool.'], [80, 42, 'Work in view', 'The posters are already visible through the glass.']],
  '045.webp': [[50, 30, 'Slatted ceiling', 'Timber lines steer the eye along the glass.']],
  '095.webp': [[40, 45, 'The wall', 'The camera reaches the first posters at standing height.']],
  '149.webp': [[50, 50, 'End frame', 'The screens line up square to the camera: the move ends on the work.']],
};
const noteKey = src => { const f = src.split('/').pop(); return f === 'cover.webp' ? `cover.webp@${slug}` : f; };

// the numbers sit on the picture itself, so the notes read without opening the viewer
const marked = [];
const place = ({ im, lay, notes }) => {
  const W = im.offsetWidth, H = im.offsetHeight, nw = im.naturalWidth, nh = im.naturalHeight;
  if (!W || !nw) return;
  const cs = getComputedStyle(im), pl = parseFloat(cs.paddingLeft), pt = parseFloat(cs.paddingTop);
  const bw = W - pl - parseFloat(cs.paddingRight), bh = H - pt - parseFloat(cs.paddingBottom);
  const k = cs.objectFit === 'cover' ? Math.max(bw / nw, bh / nh) : cs.objectFit === 'contain' ? Math.min(bw / nw, bh / nh) : null;
  const dw = k ? nw * k : bw, dh = k ? nh * k : bh;
  const [ox, oy] = cs.objectPosition.split(' ').map(v => v.endsWith('%') ? parseFloat(v) / 100 : .5);
  const x0 = im.offsetLeft + pl + (bw - dw) * ox, y0 = im.offsetTop + pt + (bh - dh) * (oy ?? .5);
  const P = lay.parentElement, pad = 16;
  [...lay.children].forEach((pin, i) => {
    const [px, py] = notes[i];
    pin.style.left = `${Math.min(P.clientWidth - pad, Math.max(pad, x0 + dw * px / 100))}px`;
    pin.style.top = `${Math.min(P.clientHeight - pad, Math.max(pad, y0 + dh * py / 100))}px`;
  });
};
const seeNotes = 'IntersectionObserver' in window && new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('seen'); seeNotes.unobserve(e.target);
}), { threshold: .5 });

const targets = $$('.c-shot:not(.dg-shot) .fr, .qf .qi, .rd-ph, .tl-fig .fr');
if (targets.length && 'HTMLDialogElement' in window) {
  const items = [], seen = new Map();
  const dlg = h('dialog', 'vw', `
    <div class="vw-top"><p><b class="tnum" data-n></b><span data-cap></span></p><div class="vw-btns">
      <button type="button" class="k" data-z="-1" aria-label="Zoom out">−</button><button type="button" class="k" data-z="0">Fit</button><button type="button" class="k" data-z="1" aria-label="Zoom in">+</button>
      <button type="button" class="k" data-notes aria-pressed="true">Commentary</button><button type="button" class="k" data-x>Close</button></div></div>
    <div class="vw-mid"><div class="vw-stage"><div class="vw-pan"><img alt=""></div></div><aside class="vw-notes"><h3>Commentary</h3><ol></ol></aside></div>
    <div class="vw-bot"><button type="button" class="k" data-d="-1">Previous</button><p>Scroll or pinch to zoom, drag to move. Arrow keys change image.</p><button type="button" class="k" data-d="1">Next</button></div>`);
  dlg.setAttribute('aria-label', 'Image viewer'); dlg.setAttribute('data-lenis-prevent', '');
  document.body.append(dlg);
  const stage = $('.vw-stage', dlg), pan = $('.vw-pan', dlg), img = $('img', pan), list = $('ol', dlg), mid = $('.vw-mid', dlg), nbtn = $('[data-notes]', dlg);
  let cur = 0, s = 1, x = 0, y = 0, W = 0, H = 0, showNotes = true;

  const paint = ease => {
    const sw = stage.clientWidth, sh = stage.clientHeight;
    x = W * s <= sw ? (sw - W * s) / 2 : clamp(x, sw - W * s, 0);
    y = H * s <= sh ? (sh - H * s) / 2 : clamp(y, sh - H * s, 0);
    pan.classList.toggle('ease', !!ease && !rm);
    pan.style.transform = `translate(${x}px,${y}px) scale(${s})`;
    $$('.pin', pan).forEach(p => p.style.transform = `scale(${1 / s})`);
    $('[data-z="-1"]', dlg).disabled = s <= 1.001; $('[data-z="1"]', dlg).disabled = s >= 4.999;
  };
  const zoomTo = (ns, cx, cy, ease) => { ns = clamp(ns, 1, 5); x = cx - (cx - x) * ns / s; y = cy - (cy - y) * ns / s; s = ns; paint(ease); };
  const fit = () => {
    if (!img.naturalWidth) return;
    const k = Math.min((stage.clientWidth - 32) / img.naturalWidth, (stage.clientHeight - 16) / img.naturalHeight);
    W = img.naturalWidth * k; H = img.naturalHeight * k; pan.style.width = W + 'px'; pan.style.height = H + 'px'; s = 1; x = y = 0; paint();
  };
  const show = i => {
    cur = (i + items.length) % items.length;
    const it = items[cur], notes = NOTES[noteKey(it.src)] || [];
    $('[data-n]', dlg).textContent = `${cur + 1} / ${items.length}`; $('[data-cap]', dlg).textContent = it.cap;
    $$('.pin', pan).forEach(p => p.remove()); list.innerHTML = '';
    notes.forEach(([px, py, t, d], k) => {
      const pin = h('button', 'pin', k + 1); pin.type = 'button'; pin.style.left = px + '%'; pin.style.top = py + '%'; pin.setAttribute('aria-label', t);
      const li = h('li', '', `<button type="button"><i class="tnum">${k + 1}</i><span><b>${t}</b>${d}</span></button>`);
      const go = e => { const ns = 2.4; s = ns; x = stage.clientWidth / 2 - W * px / 100 * ns; y = stage.clientHeight / 2 - H * py / 100 * ns; paint(e.detail > 0);
        $$('.pin', pan).forEach((q, j) => q.classList.toggle('on', j === k)); $$('button', list).forEach((q, j) => q.classList.toggle('on', j === k)); };
      pin.addEventListener('click', go); li.firstChild.addEventListener('click', go);
      pan.append(pin); list.append(li);
    });
    nbtn.hidden = !notes.length;
    const on = showNotes && notes.length > 0;
    mid.classList.toggle('solo', !on); $('.vw-notes', dlg).hidden = !on; pan.classList.toggle('nopins', !on);
    img.alt = it.alt; img.onload = fit; img.src = it.src; if (img.complete) fit();
  };
  const open = i => { dlg.showModal(); MV.lenis?.stop(); document.documentElement.style.overflow = 'hidden'; show(i); };
  dlg.addEventListener('cancel', () => dlg.classList.add('kb'));
  dlg.addEventListener('close', () => { MV.lenis?.start(); document.documentElement.style.overflow = ''; });
  $('[data-x]', dlg).addEventListener('click', () => dlg.close());
  $$('[data-d]', dlg).forEach(b => b.addEventListener('click', () => show(cur + +b.dataset.d)));
  $$('[data-z]', dlg).forEach(b => b.addEventListener('click', () => { const d = +b.dataset.z; if (!d) { s = 1; paint(true); } else zoomTo(d > 0 ? s * 1.6 : s / 1.6, stage.clientWidth / 2, stage.clientHeight / 2, true); }));
  nbtn.addEventListener('click', () => { showNotes = !showNotes; nbtn.setAttribute('aria-pressed', showNotes); mid.classList.toggle('solo', !showNotes); $('.vw-notes', dlg).hidden = !showNotes; pan.classList.toggle('nopins', !showNotes); fit(); });
  dlg.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') show(cur + 1); else if (e.key === 'ArrowLeft') show(cur - 1);
    else if (e.key === '+' || e.key === '=') zoomTo(s * 1.4, stage.clientWidth / 2, stage.clientHeight / 2);
    else if (e.key === '-') zoomTo(s / 1.4, stage.clientWidth / 2, stage.clientHeight / 2); else return;
    e.preventDefault();
  });
  stage.addEventListener('wheel', e => { e.preventDefault(); const r = stage.getBoundingClientRect(); zoomTo(s * Math.exp(-e.deltaY * .0018), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  // drag to pan, two fingers to pinch
  const pts = new Map(); let dist = 0;
  stage.addEventListener('pointerdown', e => { if (e.target.closest('.pin')) return; stage.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); dist = 0; });
  stage.addEventListener('pointermove', e => {
    const p = pts.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p[0], dy = e.clientY - p[1]; pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 1) { x += dx; y += dy; paint(); return; }
    const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), r = stage.getBoundingClientRect();
    if (dist) zoomTo(s * d / dist, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top); dist = d;
  });
  ['pointerup', 'pointercancel'].forEach(t => stage.addEventListener(t, e => { pts.delete(e.pointerId); dist = 0; }));
  stage.addEventListener('dblclick', e => { const r = stage.getBoundingClientRect(); if (s > 1.01) { s = 1; paint(true); } else zoomTo(2.6, e.clientX - r.left, e.clientY - r.top, true); });
  addEventListener('resize', () => dlg.open && fit());

  targets.forEach(fr => {
    const im = $('img', fr); if (!im) return;
    const cap = fr.closest('figure')?.querySelector('figcaption')?.textContent.replace(/^\s*\d+/, '').trim() || im.alt;
    const src = im.getAttribute('src');
    let i = seen.get(src + cap);
    if (i == null) { i = items.push({ src, alt: im.alt, cap }) - 1; seen.set(src + cap, i); }
    const notes = NOTES[noteKey(src)] || [], n = notes.length;
    const chip = h('button', 'zchip', '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/></svg>');
    chip.type = 'button'; chip.setAttribute('aria-label', `Enlarge: ${cap}`);
    const host = fr.classList.contains('qi') ? fr.parentElement : fr;
    host.append(chip); fr.classList.add('zoomable'); fr.dataset.cursor = 'Zoom';
    const figure = fr.closest('figure');
    if (n) {
      const lay = h('div', 'hl', notes.map((_, k) => `<i class="tnum" style="--i:${k}">${k + 1}</i>`).join(''));
      lay.setAttribute('aria-hidden', 'true'); im.parentElement.append(lay);
      const m = { im, lay, notes }; marked.push(m);
      im.complete ? place(m) : im.addEventListener('load', () => place(m), { once: true });
      if (figure) figure.append(h('ol', 'sn', notes.map(([, , t, d], k) => `<li style="--i:${k}"><i class="tnum" aria-hidden="true">${k + 1}</i><span><b>${t}.</b> ${d}</span></li>`).join('')));
      const root = figure || fr;
      root.classList.add('noted'); seeNotes ? seeNotes.observe(root) : root.classList.add('seen');
    }
    chip.addEventListener('click', e => { e.stopPropagation(); open(i); });
    fr.addEventListener('click', () => open(i));
    // the frame leans into wherever the pointer is
    if (fine && !rm && !n && fr.closest('.c-shot')) {
      const z = parseFloat(im.style.getPropertyValue('--z')) || 1, mat = !!fr.closest('.mat');
      fr.addEventListener('pointermove', e => { const r = fr.getBoundingClientRect(); im.style.transformOrigin = `${(e.clientX - r.left) / r.width * 100}% ${(e.clientY - r.top) / r.height * 100}%`; im.style.transform = `scale(${(mat ? 1 : z) * 1.3})`; });
      fr.addEventListener('pointerleave', () => { im.style.transform = ''; im.style.transformOrigin = ''; });
    }
  });
  addEventListener('resize', () => marked.forEach(place));
  document.fonts.ready.then(() => marked.forEach(place));
}
})();
