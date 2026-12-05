// Isometric 3D skyline of the last year of contributions, with streak stats.
import { C, esc, fmt, frame, mix, svg } from '../theme.mjs';
import { icon } from '../icons.mjs';

const W = 1200;
const H = 500;
const U = [17.5, 3.2]; // one week step on screen
const V = [-8, 8]; // one weekday step on screen
const OX = 150;
const OY = 236;
const MAX_H = 138;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function streaks(days) {
  let longest = 0;
  let run = 0;
  for (const d of days) {
    run = d.contributionCount > 0 ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  let current = 0;
  let i = days.length - 1;
  if (i >= 0 && days[i].contributionCount === 0) i--; // today may not have started yet
  for (; i >= 0 && days[i].contributionCount > 0; i--) current++;
  return { longest, current };
}

const pt = (x, y) => `${x.toFixed(1)},${y.toFixed(1)}`;

function color(t) {
  if (t <= 0) return '#1c1b25';
  const stops = ['#5b2f2a', C.clay, C.coral, C.peach, C.gold];
  const p = Math.min(0.9999, t) * (stops.length - 1);
  const i = Math.floor(p);
  return mix(stops[i], stops[i + 1], p - i);
}

export function skyline({ user }) {
  const cal = user.contributionsCollection.contributionCalendar;
  const days = cal.weeks.flatMap((w) => w.contributionDays);
  const max = Math.max(1, ...days.map((d) => d.contributionCount));
  const best = days.reduce((a, b) => (b.contributionCount > a.contributionCount ? b : a), days[0]);
  const { longest, current } = streaks(days);

  const cells = [];
  cal.weeks.forEach((week, w) => {
    for (const day of week.contributionDays) cells.push({ w, d: day.weekday, n: day.contributionCount });
  });
  cells.sort((a, b) => a.w * U[1] + a.d * V[1] - (b.w * U[1] + b.d * V[1]) || a.w - b.w);

  const tile = 0.86; // gap between towers
  const prisms = cells
    .map(({ w, d, n }) => {
      const t = n ? Math.sqrt(n / max) : 0;
      const h = n ? 4 + t * MAX_H : 1.5;
      const x = OX + w * U[0] + d * V[0];
      const y = OY + w * U[1] + d * V[1];
      const u = [U[0] * tile, U[1] * tile];
      const v = [V[0] * tile, V[1] * tile];
      const p0 = [x, y - h];
      const p1 = [x + u[0], y + u[1] - h];
      const p2 = [x + u[0] + v[0], y + u[1] + v[1] - h];
      const p3 = [x + v[0], y + v[1] - h];
      const top = color(t);
      const front = mix(top, '#000000', 0.38);
      const right = mix(top, '#000000', 0.58);
      return `<g class="b" style="animation-delay:${(w * 0.018).toFixed(3)}s"><path d="M${pt(...p3)} L${pt(...p2)} L${pt(p2[0], p2[1] + h)} L${pt(p3[0], p3[1] + h)}Z" fill="${front}"/><path d="M${pt(...p1)} L${pt(...p2)} L${pt(p2[0], p2[1] + h)} L${pt(p1[0], p1[1] + h)}Z" fill="${right}"/><path d="M${pt(...p0)} L${pt(...p1)} L${pt(...p2)} L${pt(...p3)}Z" fill="${top}"/></g>`;
    })
    .join('\n');

  // Month labels along the front edge.
  let lastMonth = -1;
  const months = cal.weeks
    .map((week, w) => {
      const m = new Date(week.contributionDays[0].date + 'T00:00:00Z').getUTCMonth();
      if (m === lastMonth) return '';
      lastMonth = m;
      if (w > cal.weeks.length - 3) return '';
      const next = cal.weeks.findIndex((wk, i) => i > w && new Date(wk.contributionDays[0].date + 'T00:00:00Z').getUTCMonth() !== m);
      if (w === 0 && next > 0 && next < 3) return '';
      const x = OX + w * U[0] + 7 * V[0];
      const y = OY + w * U[1] + 7 * V[1] + 20;
      return `<text class="mono" x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="11" fill="${C.dim}">${MONTHS[m]}</text>`;
    })
    .join('');

  const bestDate = new Date(best.date + 'T00:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  const statsRow = [
    { k: 'Longest streak', v: `${longest} ${longest === 1 ? 'day' : 'days'}`, i: 'trophy', c: C.gold },
    { k: 'Current streak', v: `${current} ${current === 1 ? 'day' : 'days'}`, i: 'flame', c: C.coral },
    { k: `Best day · ${bestDate}`, v: `${fmt(best.contributionCount)}`, i: 'calendar', c: C.teal },
  ]
    .map((s, n) => {
      const x = 640 + n * 182;
      return `<g>
    <rect x="${x}" y="30" width="170" height="58" rx="14" fill="${C.text}" fill-opacity="0.03" stroke="${C.text}" stroke-opacity="0.08"/>
    ${icon(s.i, x + 14, 49, 20, s.c)}
    <text class="sans" x="${x + 46}" y="57" font-size="19" font-weight="700" fill="${C.text}">${esc(s.v)}</text>
    <text class="mono" x="${x + 46}" y="75" font-size="10" letter-spacing="0.4" fill="${C.muted}">${esc(s.k.toUpperCase())}</text>
  </g>`;
    })
    .join('\n');

  const legend = [0, 0.2, 0.45, 0.7, 1]
    .map((t, i) => `<rect x="${76 + i * 18}" y="104" width="13" height="13" rx="3" fill="${color(t)}"/>`)
    .join('');

  const style = `
  .b{animation:b .9s cubic-bezier(.2,.9,.25,1) backwards}
  @keyframes b{from{opacity:0;transform:translateY(26px)}}`;

  const body = `
${frame('sk', W, H, { accent: C.gold, radius: 24 })}
<defs>
  <radialGradient id="floor" cx="0.5" cy="0.62" r="0.55"><stop offset="0" stop-color="${C.coral}" stop-opacity="0.12"/><stop offset="1" stop-color="${C.coral}" stop-opacity="0"/></radialGradient>
</defs>
<rect x="0" y="0" width="${W}" height="${H}" rx="24" fill="url(#floor)"/>
<text class="sans" x="40" y="58" font-size="26" font-weight="800" letter-spacing="-0.5" fill="${C.text}">A year of building</text>
<text class="mono" x="40" y="82" font-size="12.5" fill="${C.muted}"><tspan fill="${C.peach}" font-weight="700">${fmt(cal.totalContributions)}</tspan> contributions in the last 12 months · every tower is one day</text>
${statsRow}
${cells.length ? prisms : ''}
${months}
<text class="mono" x="40" y="115" font-size="11" fill="${C.dim}">less</text>${legend}<text class="mono" x="170" y="115" font-size="11" fill="${C.dim}">more</text>`;

  return svg(W, H, body, { title: `${fmt(cal.totalContributions)} contributions in the last year`, style });
}
