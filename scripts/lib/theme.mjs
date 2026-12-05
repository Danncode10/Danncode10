// Shared look for every generated SVG: palette, fonts and small helpers.

export const C = {
  bg: '#0a0a0f',
  card: '#101017',
  card2: '#16161f',
  line: '#262633',
  text: '#f1efe9',
  muted: '#9a98a6',
  dim: '#5d5b6a',
  coral: '#ff7a59',
  clay: '#d97757',
  peach: '#ffb38a',
  gold: '#f5c26b',
  teal: '#5eead4',
  violet: '#a78bfa',
};

export const SANS =
  "'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,'Helvetica Neue',Helvetica,Arial,sans-serif";
export const MONO =
  "'JetBrains Mono',ui-monospace,SFMono-Regular,'SF Mono',Menlo,Consolas,'Liberation Mono',monospace";

export const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export const fmt = (n) => Number(n).toLocaleString('en-US');

/** Rough text width, good enough for layout without a font engine. */
export const textWidth = (s, size, mono = false) => String(s).length * size * (mono ? 0.6 : 0.56);

/** Greedy word wrap by estimated pixel width. */
export function wrap(text, maxWidth, size, maxLines = 3) {
  const words = String(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = '';
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (textWidth(next, size) > maxWidth && cur) {
      lines.push(cur);
      cur = w;
    } else cur = next;
  }
  if (cur) lines.push(cur);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    kept[maxLines - 1] = kept[maxLines - 1].replace(/[\s,.;:–—-]*\S*$/, '') + '…';
    return kept;
  }
  return lines;
}

/** Mix two hex colors, t in [0,1]. */
export function mix(a, b, t) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

/** Relative luminance (0 dark .. 1 light). */
export function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Wrap content in an SVG document with the shared base styles. */
export function svg(width, height, body, { title = '', style = '' } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none" role="img" aria-label="${esc(title)}">
<title>${esc(title)}</title>
<style>
  .sans{font-family:${SANS}}
  .mono{font-family:${MONO}}
  @media (prefers-reduced-motion: reduce){*{animation:none!important}}
  ${style}
</style>
${body}
</svg>
`;
}

/** Rounded dark card with a soft top glow and hairline border. */
export function frame(id, width, height, { accent = C.coral, radius = 20 } = {}) {
  return `<defs>
  <linearGradient id="${id}-bg" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${C.card2}"/><stop offset="1" stop-color="${C.card}"/>
  </linearGradient>
  <radialGradient id="${id}-glow" cx="0.15" cy="0" r="0.9">
    <stop offset="0" stop-color="${accent}" stop-opacity="0.18"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="${id}-edge" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="${accent}" stop-opacity="0.55"/>
    <stop offset="0.35" stop-color="${C.line}"/>
    <stop offset="1" stop-color="${C.line}"/>
  </linearGradient>
</defs>
<rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="${radius}" fill="url(#${id}-bg)"/>
<rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="${radius}" fill="url(#${id}-glow)"/>
<rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="${radius}" stroke="url(#${id}-edge)"/>`;
}
