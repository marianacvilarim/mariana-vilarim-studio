/* A working sketch of the report template, with generated sample data.
   Every figure on screen is summed from the same rows, so filters can't make them disagree.
   Loads before case.js so the section has its height when the scroll triggers are measured. */
(() => {
const root = document.getElementById('demo');
if (!root) return;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'], REGIONS = ['Americas', 'EMEA', 'APAC'], CHANNELS = ['Web', 'App', 'Store'];
// one colour per category, the same order in every chart (as the guidelines ask)
const COLORS = ['#4dafb9', '#f0861c', '#22556c'];
const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)];
const fmt = new Intl.NumberFormat('en-US');

// whole numbers that add up to exactly `total`, in proportion to the weights
function apportion(total, weights) {
  const sum = weights.reduce((a, b) => a + b, 0);
  if (!sum) return weights.map(() => 0);
  const raw = weights.map(w => w * total / sum), out = raw.map(Math.floor);
  const left = total - out.reduce((a, b) => a + b, 0);
  raw.map((v, i) => [v - out[i], i]).sort((a, b) => b[0] - a[0]).slice(0, left).forEach(([, i]) => out[i]++);
  return out;
}
let seed = 11;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// one row per month, region and channel. The starting totals match the dashboard shown higher on the page.
const rows = [];
MONTHS.forEach((_, m) => REGIONS.forEach((_, r) => CHANNELS.forEach((_, c) =>
  rows.push({ m, r, c, w: [.42, .33, .25][r] * [.5, .32, .18][c] * (.8 + m * .09) * (.75 + rnd() * .5) }))));
const opened = apportion(1284, rows.map(x => x.w));
const resolved = apportion(1104, opened.map((n, i) => n * [.9, .86, .8][rows[i].r] * (.95 + rnd() * .1)));
const hours = rows.map(x => [2.7, 3.3, 3.9][x.r] * [.85, 1, 1.3][x.c] * (1.12 - x.m * .045) * (.9 + rnd() * .2));
const scale = 3.2 * 1284 / hours.reduce((a, h, i) => a + h * opened[i], 0);
rows.forEach((x, i) => Object.assign(x, { opened: opened[i], resolved: resolved[i], hours: hours[i] * scale * opened[i] }));

const state = { r: -1, c: -1, m: -1, sort: 'opened', dir: -1 };
const pick = f => rows.filter(x => ['r', 'c', 'm'].every(k => f[k] < 0 || x[k] === f[k]));
const total = list => {
  const t = list.reduce((a, x) => ({ opened: a.opened + x.opened, resolved: a.resolved + x.resolved, hours: a.hours + x.hours }), { opened: 0, resolved: 0, hours: 0 });
  return { opened: t.opened, rate: t.opened ? t.resolved / t.opened : 0, resp: t.opened ? t.hours / t.opened : 0 };
};
const pct = v => `${Math.round(v * 100)}%`, hrs = v => `${v.toFixed(1)}h`;
const shown = () => CHANNELS.map((_, c) => c).filter(c => state.c < 0 || state.c === c);

const bars = $$('.dm-bar'), chans = $$('.dm-chan'), arcs = $$('.dm-arc'), tbody = $('tbody'), line = $('.dm-line');

// response time by month: one line per channel, value axis from zero
const drawLine = () => {
  const W = Math.max(240, line.clientWidth), H = line.clientHeight || 190, L = 34, R = 10, T = 8, B = 22;
  const series = shown().map(c => ({ c, v: MONTHS.map((_, m) => total(pick({ ...state, c, m })).resp) }));
  const step = Math.ceil(Math.max(...series.flatMap(s => s.v)) / 3), hi = step * 3;
  const x = m => L + (W - L - R) * m / 5, y = v => T + (H - T - B) * (1 - v / hi);
  line.setAttribute('viewBox', `0 0 ${W} ${H}`);
  line.setAttribute('aria-label', 'Average response by month. ' + series.map(s => `${CHANNELS[s.c]}: from ${hrs(s.v[0])} in Jan to ${hrs(s.v[5])} in Jun`).join('. ') + '.');
  line.innerHTML = [0, 1, 2, 3].map(i => `<path class="grid" d="M${L} ${y(i * step)}H${W - R}"/><text x="${L - 8}" y="${y(i * step) + 4}" text-anchor="end">${i * step}h</text>`).join('')
    + MONTHS.map((n, m) => `<text x="${x(m)}" y="${H - 4}" text-anchor="middle"${state.m === m ? ' class="on"' : ''}>${n}</text>`).join('')
    + (state.m < 0 ? '' : `<path class="cross" d="M${x(state.m)} ${T}V${H - B}"/>`)
    + series.map(s => `<path fill="none" stroke="${COLORS[s.c]}" stroke-width="2" d="${s.v.map((v, m) => `${m ? 'L' : 'M'}${x(m)} ${y(v)}`).join('')}"/>`
      + s.v.map((v, m) => `<circle class="halo" cx="${x(m)}" cy="${y(v)}" r="${state.m === m ? 10 : 7}" fill="${COLORS[s.c]}"/><circle cx="${x(m)}" cy="${y(v)}" r="${state.m === m ? 5 : 3.5}" fill="${COLORS[s.c]}"><title>${CHANNELS[s.c]}, ${MONTHS[m]}: ${hrs(v)}</title></circle>`).join('')).join('');
};

const render = () => {
  const now = total(pick(state));
  $('[data-kpi=opened]').textContent = fmt.format(now.opened);
  $('[data-kpi=rate]').textContent = pct(now.rate);
  $('[data-kpi=resp]').textContent = hrs(now.resp);

  // months keep every month visible so the selected one can be compared with the rest
  const byMonth = MONTHS.map((_, m) => CHANNELS.map((_, c) => shown().includes(c) ? total(pick({ ...state, c, m })).opened : 0));
  const sums = byMonth.map(v => v.reduce((a, b) => a + b, 0)), top = Math.max(...sums);
  bars.forEach((b, m) => {
    let base = 0;
    [...b.querySelectorAll('i')].forEach((s, c) => { const h = byMonth[m][c] / top; s.style.transform = `translateY(${-base * 100}%) scaleY(${h})`; base += h; });
    b.querySelector('b').textContent = fmt.format(sums[m]);
    b.setAttribute('aria-pressed', state.m === m);
    b.setAttribute('aria-label', `${MONTHS[m]}: ${sums[m]} tickets`);
  });

  const byChan = CHANNELS.map((_, c) => total(pick({ ...state, c })).opened), sum = byChan.reduce((a, b) => a + b, 0), share = apportion(100, byChan);
  let at = 0;
  arcs.forEach((a, c) => {
    const len = byChan[c] / sum * 100;
    a.style.strokeDasharray = `${Math.max(0, len - .8)} 100`; a.style.strokeDashoffset = -at; at += len;
    a.classList.toggle('dim', state.c >= 0 && state.c !== c);
  });
  chans.forEach((b, c) => {
    b.querySelector('b').textContent = fmt.format(byChan[c]);
    b.querySelector('small').textContent = `${share[c]}%`;
    b.setAttribute('aria-pressed', state.c === c);
  });
  $('.dm-mid').textContent = fmt.format(sum);

  const list = REGIONS.map((name, r) => ({ name, r, ...total(pick({ ...state, r })) })).sort((a, b) => (a[state.sort] - b[state.sort]) * state.dir);
  const most = Math.max(...list.map(x => x.opened));
  tbody.innerHTML = list.map(x => `<tr${state.r >= 0 && x.r !== state.r ? ' class="off"' : ''}><th scope="row">${x.name}<em aria-hidden="true" style="--w:${x.opened / most}"></em></th><td>${fmt.format(x.opened)}</td><td>${pct(x.rate)}</td><td>${hrs(x.resp)}</td></tr>`).join('');
  $$('th[data-sort]').forEach(th => th.setAttribute('aria-sort', th.dataset.sort === state.sort ? (state.dir < 0 ? 'descending' : 'ascending') : 'none'));

  $$('[data-region]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.region === state.r));
  $('.dm-reset').disabled = state.r < 0 && state.c < 0 && state.m < 0;
  const scope = [state.r < 0 ? 'All regions' : REGIONS[state.r], state.c < 0 ? 'all channels' : CHANNELS[state.c], state.m < 0 ? 'Jan to Jun' : MONTHS[state.m]].join(', ');
  $('.dm-scope').textContent = scope;
  $('.dm-say').textContent = `${scope}: ${fmt.format(now.opened)} tickets, ${pct(now.rate)} resolved, ${hrs(now.resp)} average response.`;
  drawLine();
};

// each card hands over the figures it shows, as a tab-separated table
const tableOf = card => {
  if (card === 'months') return [['Month', ...shown().map(c => CHANNELS[c])], ...MONTHS.map((n, m) => [n, ...shown().map(c => total(pick({ ...state, c, m })).opened)])];
  if (card === 'resp') return [['Month', ...shown().map(c => CHANNELS[c])], ...MONTHS.map((n, m) => [n, ...shown().map(c => hrs(total(pick({ ...state, c, m })).resp))])];
  if (card === 'chans') return [['Channel', 'Tickets'], ...CHANNELS.map((n, c) => [n, total(pick({ ...state, c })).opened])];
  return [['Region', 'Tickets', 'Resolved', 'Response'], ...[...tbody.rows].map(r => [...r.cells].map(c => c.textContent))];
};
const copy = b => {
  const done = t => { b.textContent = t; $('.dm-say').textContent = t; setTimeout(() => b.textContent = 'Copy', 1600); };
  const text = tableOf(b.dataset.copy).map(r => r.join('\t')).join('\n');
  navigator.clipboard ? navigator.clipboard.writeText(text).then(() => done('Copied'), () => done('Not copied')) : done('Not copied');
};

root.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.copy) return copy(b);
  if (b.dataset.region) state.r = +b.dataset.region;
  else if (b.classList.contains('dm-bar')) { const m = bars.indexOf(b); state.m = state.m === m ? -1 : m; }
  else if (b.classList.contains('dm-chan')) { const c = chans.indexOf(b); state.c = state.c === c ? -1 : c; }
  else if (b.classList.contains('dm-reset')) { state.r = state.c = state.m = -1; }
  else { const k = b.parentElement.dataset.sort; state.dir = state.sort === k ? -state.dir : -1; state.sort = k; }
  render();
});
new ResizeObserver(drawLine).observe(line);
render();
})();
