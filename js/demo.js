/* A working sketch of the report template, with generated sample data.
   Every figure on screen is summed from the same rows, so filters can't make them disagree.
   Loads before case.js so the section has its height when the scroll triggers are measured. */
(() => {
const root = document.getElementById('demo');
if (!root) return;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'], REGIONS = ['Americas', 'EMEA', 'APAC'], CHANNELS = ['Web', 'App', 'Store'];
const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)];
const fmt = new Intl.NumberFormat('en-US');

// whole numbers that add up to exactly `total`, in proportion to the weights
function apportion(total, weights) {
  const sum = weights.reduce((a, b) => a + b, 0), raw = weights.map(w => w * total / sum), out = raw.map(Math.floor);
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
const hours = rows.map(x => [2.7, 3.3, 3.9][x.r] * (.85 + rnd() * .3));
const scale = 3.2 * 1284 / hours.reduce((a, h, i) => a + h * opened[i], 0);
rows.forEach((x, i) => Object.assign(x, { opened: opened[i], resolved: resolved[i], hours: hours[i] * scale * opened[i] }));

const state = { r: -1, c: -1, m: -1, sort: 'opened', dir: -1 };
const pick = f => rows.filter(x => ['r', 'c', 'm'].every(k => f[k] < 0 || x[k] === f[k]));
const total = list => {
  const t = list.reduce((a, x) => ({ opened: a.opened + x.opened, resolved: a.resolved + x.resolved, hours: a.hours + x.hours }), { opened: 0, resolved: 0, hours: 0 });
  return { opened: t.opened, rate: t.opened ? t.resolved / t.opened : 0, resp: t.opened ? t.hours / t.opened : 0 };
};
const pct = v => `${Math.round(v * 100)}%`, hrs = v => `${v.toFixed(1)}h`;

const bars = $$('.dm-bar'), chans = $$('.dm-chan'), tbody = $('tbody');
const render = () => {
  const now = total(pick(state));
  $('[data-kpi=opened]').textContent = fmt.format(now.opened);
  $('[data-kpi=rate]').textContent = pct(now.rate);
  $('[data-kpi=resp]').textContent = hrs(now.resp);

  // months keep every month visible so the selected one can be compared with the rest
  const byMonth = MONTHS.map((_, m) => total(pick({ ...state, m })).opened), top = Math.max(...byMonth);
  bars.forEach((b, m) => {
    b.querySelector('i').style.transform = `scaleY(${byMonth[m] / top})`;
    b.querySelector('b').textContent = fmt.format(byMonth[m]);
    b.setAttribute('aria-pressed', state.m === m);
    b.setAttribute('aria-label', `${MONTHS[m]}: ${byMonth[m]} tickets`);
  });

  const byChan = CHANNELS.map((_, c) => total(pick({ ...state, c })).opened), sum = byChan.reduce((a, b) => a + b, 0);
  const share = apportion(100, byChan);
  chans.forEach((b, c) => {
    b.querySelector('i').style.transform = `scaleX(${byChan[c] / sum})`;
    b.querySelector('b').textContent = `${fmt.format(byChan[c])} · ${share[c]}%`;
    b.setAttribute('aria-pressed', state.c === c);
  });

  const list = REGIONS.map((name, r) => ({ name, r, ...total(pick({ ...state, r })) })).sort((a, b) => (a[state.sort] - b[state.sort]) * state.dir);
  tbody.innerHTML = list.map(x => `<tr${state.r >= 0 && x.r !== state.r ? ' class="off"' : ''}><th scope="row">${x.name}</th><td>${fmt.format(x.opened)}</td><td>${pct(x.rate)}</td><td>${hrs(x.resp)}</td></tr>`).join('');
  $$('th[data-sort]').forEach(th => th.setAttribute('aria-sort', th.dataset.sort === state.sort ? (state.dir < 0 ? 'descending' : 'ascending') : 'none'));

  $$('[data-region]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.region === state.r));
  $('.dm-reset').disabled = state.r < 0 && state.c < 0 && state.m < 0;
  const scope = [state.r < 0 ? 'All regions' : REGIONS[state.r], state.c < 0 ? 'all channels' : CHANNELS[state.c], state.m < 0 ? 'Jan to Jun' : MONTHS[state.m]].join(', ');
  $('.dm-scope').textContent = scope;
  $('.dm-say').textContent = `${scope}: ${fmt.format(now.opened)} tickets, ${pct(now.rate)} resolved, ${hrs(now.resp)} average response.`;
};

root.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.region) state.r = +b.dataset.region;
  else if (b.classList.contains('dm-bar')) { const m = bars.indexOf(b); state.m = state.m === m ? -1 : m; }
  else if (b.classList.contains('dm-chan')) { const c = chans.indexOf(b); state.c = state.c === c ? -1 : c; }
  else if (b.classList.contains('dm-reset')) { state.r = state.c = state.m = -1; }
  else { const k = b.parentElement.dataset.sort; state.dir = state.sort === k ? -state.dir : -1; state.sort = k; }
  render();
});
render();
})();
