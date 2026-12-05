// "At a glance" card: six headline numbers plus a weekly contribution sparkline.
import { C, esc, fmt, frame, svg } from '../theme.mjs';
import { icon } from '../icons.mjs';

const W = 590;
const H = 320;

export function stats({ user, repos }) {
  const cc = user.contributionsCollection;
  const stars = repos.reduce((s, r) => s + r.stargazerCount, 0);
  const metrics = [
    { k: 'Contributions', v: cc.contributionCalendar.totalContributions, i: 'activity', c: C.coral },
    { k: 'Commits', v: cc.totalCommitContributions, i: 'commit', c: C.peach },
    { k: 'Pull requests', v: user.pullRequests.totalCount, i: 'pr', c: C.gold },
    { k: 'Public repos', v: repos.length, i: 'repo', c: C.teal },
    { k: 'Stars earned', v: stars, i: 'star', c: C.gold },
    { k: 'Followers', v: user.followers.totalCount, i: 'users', c: C.violet },
  ];

  const cells = metrics
    .map((m, n) => {
      const col = n % 3;
      const row = Math.floor(n / 3);
      const x = 30 + col * 180;
      const y = 88 + row * 78;
      return `<g class="up" style="animation-delay:${0.1 + n * 0.08}s">
    <rect x="${x}" y="${y}" width="166" height="64" rx="14" fill="${C.text}" fill-opacity="0.025" stroke="${C.text}" stroke-opacity="0.07"/>
    <rect x="${x + 12}" y="${y + 14}" width="36" height="36" rx="10" fill="${m.c}" fill-opacity="0.12"/>
    ${icon(m.i, x + 21, y + 23, 18, m.c)}
    <text class="sans" x="${x + 60}" y="${y + 33}" font-size="22" font-weight="700" fill="${C.text}">${fmt(m.v)}</text>
    <text class="mono" x="${x + 60}" y="${y + 50}" font-size="10.5" letter-spacing="0.6" fill="${C.muted}">${esc(m.k.toUpperCase())}</text>
  </g>`;
    })
    .join('\n');

  // Weekly totals for the sparkline.
  const weeks = cc.contributionCalendar.weeks.map((w) => w.contributionDays.reduce((s, d) => s + d.contributionCount, 0));
  const sx = 30;
  const sw = W - 60;
  const sy = 254;
  const sh = 44;
  const max = Math.max(1, ...weeks);
  const pts = weeks.map((v, i) => [sx + (sw * i) / (weeks.length - 1), sy + sh - (sh * v) / max]);
  // Smooth the line with a Catmull-Rom style curve.
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const [p0, p1, p2, p3] = [pts[i - 1] || pts[i], pts[i], pts[i + 1], pts[i + 2] || pts[i + 1]];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C ${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  const area = `${d} L ${sx + sw} ${sy + sh} L ${sx} ${sy + sh} Z`;
  const peak = pts[weeks.indexOf(max)];
  const updated = new Date().toISOString().slice(0, 10);

  const style = `
  .up{animation:up .8s cubic-bezier(.2,.8,.2,1) backwards}
  @keyframes up{from{opacity:0;transform:translateY(10px)}}
  .draw{stroke-dasharray:1600;animation:draw 2.4s ease-out .4s backwards}
  @keyframes draw{from{stroke-dashoffset:1600}}
  .ping{animation:ping 2s ease-out infinite;transform-box:fill-box;transform-origin:center}
  @keyframes ping{from{opacity:.8;transform:scale(1)}to{opacity:0;transform:scale(3.2)}}`;

  const body = `
${frame('st', W, H)}
<defs>
  <linearGradient id="spark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.coral}" stop-opacity="0.35"/><stop offset="1" stop-color="${C.coral}" stop-opacity="0"/></linearGradient>
  <linearGradient id="sparkLine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.gold}"/><stop offset="1" stop-color="${C.coral}"/></linearGradient>
</defs>
<text class="sans" x="30" y="46" font-size="20" font-weight="700" fill="${C.text}">GitHub at a glance</text>
<text class="mono" x="30" y="68" font-size="11.5" fill="${C.muted}">past 12 months · refreshed ${updated}</text>
${icon('github', W - 54, 30, 24, C.dim)}
${cells}
<text class="mono" x="30" y="${sy - 6}" font-size="10.5" letter-spacing="0.6" fill="${C.dim}">WEEKLY ACTIVITY</text>
<path d="${area}" fill="url(#spark)"/>
<path class="draw" d="${d}" stroke="url(#sparkLine)" stroke-width="2" stroke-linecap="round"/>
<circle class="ping" cx="${peak[0].toFixed(1)}" cy="${peak[1].toFixed(1)}" r="3" fill="${C.coral}"/>
<circle cx="${peak[0].toFixed(1)}" cy="${peak[1].toFixed(1)}" r="3.5" fill="${C.coral}" stroke="${C.card}" stroke-width="1.5"/>
<text class="mono" x="${Math.min(peak[0] + 8, W - 92).toFixed(1)}" y="${Math.max(peak[1] + 4, sy + 6).toFixed(1)}" font-size="10.5" fill="${C.peach}">peak ${fmt(max)}/wk</text>`;

  return svg(W, H, body, { title: `GitHub stats for ${user.name}`, style });
}
