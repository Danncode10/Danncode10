// Languages card: stacked bar plus a ranked legend, by bytes across public repos.
import { C, esc, frame, svg } from '../theme.mjs';

const W = 590;
const H = 320;
// Notebooks store outputs and images, so their byte count says little about code.
const IGNORE = new Set(['Jupyter Notebook', 'TeX', 'Makefile', 'Dockerfile', 'Procfile']);
const SHOW = 8;

export function languages({ repos }) {
  const totals = new Map();
  const colors = new Map();
  for (const r of repos) {
    for (const e of r.languages.edges) {
      if (IGNORE.has(e.node.name)) continue;
      totals.set(e.node.name, (totals.get(e.node.name) || 0) + e.size);
      colors.set(e.node.name, e.node.color || C.muted);
    }
  }
  const sum = [...totals.values()].reduce((a, b) => a + b, 0) || 1;
  const sorted = [...totals.entries()].sort((a, b) => b[1] - a[1]);
  const top = sorted.slice(0, SHOW).map(([name, size]) => ({ name, pct: (size / sum) * 100, color: colors.get(name) }));
  const otherPct = 100 - top.reduce((s, l) => s + l.pct, 0);

  const bx = 30;
  const bw = W - 60;
  let x = bx;
  const segs = [...top, ...(otherPct > 0.05 ? [{ name: 'Other', pct: otherPct, color: C.dim }] : [])]
    .map((l, i) => {
      const w = (bw * l.pct) / 100;
      const seg = `<rect class="grow" x="${x.toFixed(1)}" y="92" width="${Math.max(w - 2, 1).toFixed(1)}" height="14" fill="${l.color}" style="animation-delay:${0.15 + i * 0.07}s"/>`;
      x += w;
      return seg;
    })
    .join('\n');

  const rows = top
    .map((l, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const lx = 30 + col * 272;
      const ly = 148 + row * 42;
      const barW = 230;
      return `<g class="up" style="animation-delay:${0.3 + i * 0.06}s">
    <circle cx="${lx + 6}" cy="${ly - 4}" r="5" fill="${l.color}"/>
    <text class="sans" x="${lx + 20}" y="${ly}" font-size="14" font-weight="600" fill="${C.text}">${esc(l.name)}</text>
    <text class="mono" x="${lx + barW + 18}" y="${ly}" font-size="12.5" fill="${C.muted}" text-anchor="end">${l.pct.toFixed(1)}%</text>
    <rect x="${lx + 20}" y="${ly + 9}" width="${barW - 2}" height="4" rx="2" fill="${C.text}" fill-opacity="0.06"/>
    <rect x="${lx + 20}" y="${ly + 9}" width="${Math.max(((barW - 2) * l.pct) / top[0].pct, 4).toFixed(1)}" height="4" rx="2" fill="${l.color}"/>
  </g>`;
    })
    .join('\n');

  const style = `
  .up{animation:up .8s cubic-bezier(.2,.8,.2,1) backwards}
  @keyframes up{from{opacity:0;transform:translateY(10px)}}
  .grow{animation:grow 1s cubic-bezier(.2,.8,.2,1) backwards;transform-box:fill-box;transform-origin:left}
  @keyframes grow{from{transform:scaleX(0)}}`;

  const body = `
${frame('lg', W, H, { accent: C.violet })}
<defs><clipPath id="barClip"><rect x="${bx}" y="92" width="${bw}" height="14" rx="7"/></clipPath></defs>
<text class="sans" x="30" y="46" font-size="20" font-weight="700" fill="${C.text}">Languages I write</text>
<text class="mono" x="30" y="68" font-size="11.5" fill="${C.muted}">by code size across ${repos.length} public repos</text>
<g clip-path="url(#barClip)">${segs}</g>
${rows}`;

  return svg(W, H, body, { title: 'Most used languages', style });
}
