/* 3D Rendering + Motion: every project shown on work/rendering.html, in order.
   To add a project: put its files in img/render/<folder>/ and add one block below.
   Image "name"  -> <folder>/name.webp (full size, used by the zoom viewer) and name-720.webp (grid).
   Video "video" -> <folder>/video.mp4 and video.webp (the still shown before it plays). No sound.
   "wide: true" gives a tile two columns. */
window.MV_RENDERS = [
  { id: 'pavilion', t: 'Pavilion Study', d: 'The building this site walks through, modelled, lit and filmed as one camera move.',
    link: ['pavilion.html', 'Pavilion Study', 'Open the full case'],
    items: [
      { kind: 'motion', wide: true, src: '../seq/hero/d/000.webp', ratio: '16/9', alt: 'The pavilion from the water at blue hour', cap: 'First frame of the film' },
      { kind: 'motion', wide: true, src: '../seq/hero/d/095.webp', ratio: '16/9', alt: 'Lit project posters on the pavilion gallery wall', cap: 'Frame 96, the wall' },
    ] },
  { id: 'pool-house', t: 'Pool House', d: 'One house from afternoon to night: the same camera, a different light.', folder: 'pool-house',
    items: [
      { kind: 'render', big: true, name: 'golden-hour', alt: 'White two-storey house with timber fins beside a pool in warm afternoon sun', cap: 'Golden hour' },
      { kind: 'render', name: 'sunset', alt: 'The house and pool under a pink sunset sky', cap: 'Sunset' },
      { kind: 'render', name: 'blue-hour', alt: 'The house at blue hour with its rooms lit', cap: 'Blue hour' },
      { kind: 'render', name: 'night', alt: 'The house at night, rooms and pool lit from inside', cap: 'Night' },
      { kind: 'render', name: 'timber-screen', alt: 'Close view of the timber fins against a stone wall', cap: 'Timber screen' },
      { kind: 'motion', wide: true, video: 'day-to-night', ratio: '560/752', alt: 'Video: the pool house moving from day into night', cap: 'Day to night' },
      { kind: 'motion', wide: true, video: 'walk-in', ratio: '560/752', alt: 'Video: a camera walk from the garden into the living room', cap: 'Garden to living room' },
    ] },
  { id: 'walnut-kitchen', t: 'Walnut Kitchen', d: 'A stone island, walnut joinery and cove light, studied at different hours.', folder: 'walnut-kitchen',
    items: [
      { kind: 'render', name: 'island-dining', alt: 'Walnut kitchen with a long marble island and a dining corner', cap: 'Island and dining' },
      { kind: 'render', name: 'island-light', alt: 'Marble island with four stools and sun across the floor', cap: 'Morning sun' },
      { kind: 'render', name: 'island-angle', alt: 'The island seen at an angle, pendants above', cap: 'From the corner' },
      { kind: 'render', name: 'island-evening', alt: 'The same island in softer evening light', cap: 'Evening' },
    ] },
  { id: 'living-rooms', t: 'Living Rooms', d: 'One room type, four palettes: travertine, plum, charcoal and linen.', folder: 'living-rooms',
    items: [
      { kind: 'render', name: 'travertine', alt: 'Cream sofa, travertine coffee table and a plaster artwork', cap: 'Travertine' },
      { kind: 'render', name: 'plum', alt: 'Living room with a plum wall, marble table and glass chandelier', cap: 'Plum' },
      { kind: 'render', name: 'charcoal', alt: 'Dark charcoal living room lit by a floor lamp', cap: 'Charcoal' },
      { kind: 'render', name: 'linen', alt: 'Bright living room with a round timber table and linen sofa', cap: 'Linen' },
    ] },
  { id: 'walkthroughs', t: 'Pavilion Walkthroughs', d: 'Camera studies: how an entrance and a curved wall read while you move.', folder: 'walkthroughs',
    items: [
      { kind: 'motion', wide: true, video: 'water-pavilion', ratio: '16/9', alt: 'Video: camera moving across water toward a lit pavilion', cap: 'Water pavilion' },
      { kind: 'motion', wide: true, video: 'marble-pavilion', ratio: '16/9', alt: 'Video: walkthrough of a marble pavilion with a bronze roof at night', cap: 'Marble pavilion' },
    ] },
];

/* ---- draws the list, the Render / Motion filter and the videos ---- */
(() => {
  const root = document.getElementById('rd'); if (!root) return;
  const two = n => String(n).padStart(2, '0');
  const has = (p, k) => p.items.some(i => i.kind === k);
  const tile = (p, i) => {
    const dir = `../img/render/${p.folder}/`, cls = `rd-t${i.big ? ' big' : ''}${i.wide ? ' wide' : ''}`;
    const media = i.video
      ? `<div class="rd-v"><video muted loop playsinline preload="none" poster="${dir}${i.video}.webp" aria-label="${i.alt}"><source src="${dir}${i.video}.mp4" type="video/mp4"></video><button type="button" class="rd-pp" aria-label="Play ${i.cap}">Play</button></div>`
      : `<div class="rd-ph"><img src="${i.src || dir + i.name + '.webp'}"${i.name ? ` srcset="${dir}${i.name}-720.webp 720w, ${dir}${i.name}.webp 1611w" sizes="(min-width:900px) ${i.big || i.wide ? '50vw' : '25vw'}, ${i.big || i.wide ? '100vw' : '50vw'}"` : ''} alt="${i.alt}" loading="lazy"></div>`;
    return `<figure class="${cls}" data-kind="${i.kind}" style="--r:${i.ratio || '4/5'}">${media}<figcaption>${i.cap}</figcaption></figure>`;
  };
  root.innerHTML = window.MV_RENDERS.map((p, n) => `<article class="rd-p" id="${p.id}" aria-labelledby="${p.id}-t">
    <header class="rd-h"><span class="tnum">${two(n + 1)}</span><h3 id="${p.id}-t">${p.t}</h3>
      <ul class="rd-k" aria-label="Type">${has(p, 'render') ? '<li>Render</li>' : ''}${has(p, 'motion') ? '<li>Motion</li>' : ''}</ul>
      <p>${p.d}</p>${p.link ? `<a class="ul" href="${p.link[0]}" data-go="${p.link[1]}" data-kicker="3D Rendering + Motion">${p.link[2]} →</a>` : ''}</header>
    <div class="rd-g">${p.items.map(i => tile(p, i)).join('')}</div></article>`).join('');

  // videos play only while on screen; with reduced motion, or after Pause, they wait for the button
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const io = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target; if (e.isIntersecting && !still && !v.dataset.held) v.play().catch(() => {}); else if (!e.isIntersecting) v.pause();
  }), { threshold: .4 });
  root.querySelectorAll('video').forEach(v => {
    const b = v.nextElementSibling, cap = v.closest('figure').querySelector('figcaption').textContent;
    const label = () => { b.textContent = v.paused ? 'Play' : 'Pause'; b.setAttribute('aria-label', `${b.textContent} ${cap}`); };
    v.addEventListener('play', label); v.addEventListener('pause', label);
    b.addEventListener('click', () => { if (v.paused) { delete v.dataset.held; v.play().catch(() => {}); } else { v.dataset.held = 1; v.pause(); } });
    io.observe(v);
  });

  const pills = [...document.querySelectorAll('.rd-f button')];
  pills.forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.k;
    pills.forEach(x => x.setAttribute('aria-pressed', x === b));
    root.classList.toggle('filtered', k !== '*');
    root.querySelectorAll('.rd-p').forEach(a => {
      let any = false;
      a.querySelectorAll('.rd-t').forEach(t => { const on = k === '*' || t.dataset.kind === k; t.hidden = !on; any = any || on; });
      a.hidden = !any;
    });
    window.ScrollTrigger && ScrollTrigger.refresh();
  }));
})();
