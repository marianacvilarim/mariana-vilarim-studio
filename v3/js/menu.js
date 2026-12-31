// The Work menu: opens on click, on hover with a mouse, closes on Escape, outside click or when focus leaves
(() => {
  const wk = document.querySelector('.wk'), b = document.getElementById('wkb'); if (!wk) return;
  const set = o => { wk.classList.toggle('open', o); b.setAttribute('aria-expanded', o); };
  let t = 0, by = 0;
  b.addEventListener('click', () => { const o = !wk.classList.contains('open') || performance.now() - by < 350; set(o); });
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    wk.addEventListener('pointerenter', () => { clearTimeout(t); t = setTimeout(() => { if (!wk.classList.contains('open')) { by = performance.now(); set(true); } }, 90); });
    wk.addEventListener('pointerleave', () => { clearTimeout(t); t = setTimeout(() => set(false), 220); });
  }
  wk.addEventListener('focusout', e => { if (e.relatedTarget && !wk.contains(e.relatedTarget)) set(false); });
  wk.addEventListener('keydown', e => {
    if (e.key === 'Escape') { set(false); b.focus(); }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { const l = [...wk.querySelectorAll('.wkm a')], i = l.indexOf(document.activeElement); if (e.key === 'ArrowDown' && !wk.classList.contains('open')) set(true); e.preventDefault(); (l[(i + (e.key === 'ArrowDown' ? 1 : -1) + l.length) % l.length] || l[0]).focus(); }
  });
  document.addEventListener('pointerdown', e => { if (!wk.contains(e.target)) set(false); });
  wk.querySelectorAll('.wkm a').forEach(a => a.addEventListener('click', () => set(false)));
})();
