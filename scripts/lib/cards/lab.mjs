// "In the lab" card: private and client work that has no public repo.
import { C, esc, frame, svg } from '../theme.mjs';
import { icon } from '../icons.mjs';
import { config } from './projects.mjs';

const W = 1200;
const H = 200;

export function lab() {
  const items = config.lab;
  const gap = 16;
  const tw = (W - 64 - gap * (items.length - 1)) / items.length;
  const tiles = items
    .map((it, i) => {
      const x = 32 + i * (tw + gap);
      const y = 84;
      return `<g>
    <rect x="${x}" y="${y}" width="${tw}" height="88" rx="16" fill="${it.accent}" fill-opacity="0.05" stroke="${it.accent}" stroke-opacity="0.22"/>
    <rect x="${x + 18}" y="${y + 20}" width="40" height="40" rx="12" fill="${it.accent}" fill-opacity="0.12"/>
    ${icon('lock', x + 28, y + 30, 20, it.accent)}
    <text class="sans" x="${x + 74}" y="${y + 38}" font-size="17" font-weight="700" fill="${C.text}">${esc(it.name)}</text>
    <text class="sans" x="${x + 74}" y="${y + 60}" font-size="13.5" fill="${C.muted}">${esc(it.line)}</text>
    <rect x="${x + 18}" y="${y + 74}" width="${tw - 36}" height="2" rx="1" fill="${C.text}" fill-opacity="0.06"/>
    <rect class="load" x="${x + 18}" y="${y + 74}" width="${(tw - 36) * 0.35}" height="2" rx="1" fill="${it.accent}" style="animation-delay:-${i * 0.9}s"/>
  </g>`;
    })
    .join('\n');

  const style = `
  .load{animation:load 2.8s cubic-bezier(.6,0,.4,1) infinite}
  @keyframes load{0%{transform:translateX(0)}50%{transform:translateX(${((tw - 36) * 0.65).toFixed(0)}px)}100%{transform:translateX(0)}}
  .dot{animation:dot 1.4s ease-in-out infinite}
  @keyframes dot{50%{opacity:.25}}`;

  const body = `
${frame('lab', W, H, { accent: C.teal })}
<text class="sans" x="32" y="48" font-size="20" font-weight="700" fill="${C.text}">In the lab</text>
<circle class="dot" cx="148" cy="42" r="4" fill="${C.teal}"/>
<text class="mono" x="160" y="47" font-size="11.5" fill="${C.teal}">BUILDING</text>
<text class="mono" x="32" y="68" font-size="11.5" fill="${C.muted}">private &amp; client work · ask me for a demo</text>
${tiles}`;

  return svg(W, H, body, { title: 'Private and client projects', style });
}
