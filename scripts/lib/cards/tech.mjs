// Tech stack grid: real brand logos grouped by what I use them for.
import { readFileSync } from 'node:fs';
import { C, esc, frame, luminance, mix, svg } from '../theme.mjs';

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
const STACK = read('../../data/stack.json');
const ICONS = read('../../data/icons.json');
const SHORT = { Espressif: 'ESP32', 'Google Gemini': 'Gemini', 'GitHub Actions': 'Actions', 'Tailwind CSS': 'Tailwind' };

const W = 1200;
const ROW = 112;
const TILE = 58;
const STEP = 92;
const LEFT = 250;

export function tech() {
  const H = 76 + STACK.length * ROW + 8;
  let n = 0;
  const rows = STACK.map((g, r) => {
    const y = 76 + r * ROW;
    const tiles = g.icons
      .map((slug, i) => {
        const ic = ICONS[slug];
        // Very dark brand colors (Next.js, Rust, Vercel...) would vanish on the dark card.
        const color = luminance(ic.hex) < 0.06 ? C.text : luminance(ic.hex) < 0.22 ? mix(ic.hex, "#ffffff", 0.4) : ic.hex;
        const x = LEFT + i * STEP + (STEP - TILE) / 2;
        const label = SHORT[ic.title] || ic.title;
        return `<g class="pop" style="animation-delay:${(0.05 + n++ * 0.035).toFixed(3)}s">
      <rect x="${x}" y="${y}" width="${TILE}" height="${TILE}" rx="16" fill="${color}" fill-opacity="0.08" stroke="${color}" stroke-opacity="0.28"/>
      <g transform="translate(${x + (TILE - 28) / 2} ${y + (TILE - 28) / 2}) scale(${28 / 24})"><path d="${ic.path}" fill="${color}"/></g>
      <text class="mono" x="${x + TILE / 2}" y="${y + TILE + 20}" font-size="10.5" fill="${C.muted}" text-anchor="middle">${esc(label)}</text>
    </g>`;
      })
      .join('\n');
    const divider = r ? `<line x1="32" y1="${y - 18}" x2="${W - 32}" y2="${y - 18}" stroke="${C.text}" stroke-opacity="0.05"/>` : '';
    return `${divider}
  <rect x="32" y="${y + 12}" width="4" height="34" rx="2" fill="${g.accent}"/>
  <text class="sans" x="50" y="${y + 28}" font-size="15.5" font-weight="700" fill="${C.text}">${esc(g.label)}</text>
  <text class="mono" x="50" y="${y + 46}" font-size="11" fill="${C.dim}">${g.icons.length} tools</text>
  ${tiles}`;
  }).join('\n');

  const style = `
  .pop{animation:pop .7s cubic-bezier(.2,1.4,.4,1) backwards;transform-box:fill-box;transform-origin:center}
  @keyframes pop{from{opacity:0;transform:scale(.6)}}`;

  const body = `
${frame('tech', W, H, { accent: C.peach, radius: 24 })}
<text class="sans" x="32" y="48" font-size="20" font-weight="700" fill="${C.text}">Tools I build with</text>
<text class="mono" x="236" y="47" font-size="11.5" fill="${C.muted}">from motors and cameras to the cloud</text>
${rows}`;

  return svg(W, H, body, { title: 'Tech stack', style });
}
