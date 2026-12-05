// Contact buttons (one SVG each, so every button gets its own link) and the footer.
import { C, esc, svg } from '../theme.mjs';
import { icon } from '../icons.mjs';

const BW = 285;
const BH = 72;

export const BUTTONS = [
  { key: 'email', label: 'Email', sub: 'lesterdannlopez7@gmail.com', icon: 'mail', accent: C.coral },
  { key: 'linkedin', label: 'LinkedIn', sub: 'Lester Dann Lopez', icon: 'linkedin', accent: '#60a5fa' },
  { key: 'website', label: 'Website', sub: 'atty-juan-phi.vercel.app', icon: 'globe', accent: C.teal },
  { key: 'github', label: 'Follow on GitHub', sub: '@Danncode10', icon: 'github', accent: C.gold },
];

function button(b) {
  const id = `b${b.key}`;
  const style = `
  .glint{animation:glint 5s ease-in-out infinite}
  @keyframes glint{0%,75%{transform:translateX(-120px)}100%{transform:translateX(${BW + 120}px)}}`;
  const body = `
<defs>
  <linearGradient id="${id}-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.card2}"/><stop offset="1" stop-color="${C.card}"/></linearGradient>
  <linearGradient id="${id}-g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.08"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <clipPath id="${id}-c"><rect width="${BW}" height="${BH}" rx="18"/></clipPath>
</defs>
<rect x="0.5" y="0.5" width="${BW - 1}" height="${BH - 1}" rx="18" fill="url(#${id}-bg)" stroke="${b.accent}" stroke-opacity="0.35"/>
<g clip-path="url(#${id}-c)"><rect class="glint" x="0" y="-10" width="70" height="${BH + 20}" fill="url(#${id}-g)" transform="skewX(-20)"/></g>
<rect x="14" y="14" width="44" height="44" rx="13" fill="${b.accent}" fill-opacity="0.13"/>
${icon(b.icon, 25, 25, 22, b.accent)}
<text class="sans" x="72" y="33" font-size="15.5" font-weight="700" fill="${C.text}">${esc(b.label)}</text>
<text class="mono" x="72" y="52" font-size="11" fill="${C.muted}">${esc(b.sub)}</text>
${icon('arrow', BW - 34, 28, 16, C.dim)}`;
  return svg(BW, BH, body, { title: b.label, style });
}

export function buttons() {
  return Object.fromEntries(BUTTONS.map((b) => [`button-${b.key}.svg`, button(b)]));
}

export function footer() {
  const W = 1200;
  const H = 220;
  const wave = (amp, len, y) => {
    let d = `M 0 ${y}`;
    for (let x = 0; x <= W * 2; x += 10) d += ` L ${x} ${(y + Math.sin((x / len) * Math.PI * 2) * amp).toFixed(1)}`;
    return `${d} L ${W * 2} ${H} L 0 ${H} Z`;
  };
  const style = `
  .w1{animation:wv 14s linear infinite}.w2{animation:wv 20s linear infinite reverse}.w3{animation:wv 9s linear infinite}
  @keyframes wv{to{transform:translateX(-600px)}}
  .tw{animation:tw 3s ease-in-out infinite}@keyframes tw{50%{opacity:.2}}`;
  const sparks = Array.from({ length: 14 }, (_, i) => {
    const x = 80 + ((i * 89) % 1040);
    const y = 24 + ((i * 41) % 70);
    return `<circle class="tw" cx="${x}" cy="${y}" r="1.3" fill="${C.peach}" style="animation-delay:-${(i * 0.45) % 3}s"/>`;
  }).join('');
  const body = `
<defs>
  <clipPath id="fc"><rect width="${W}" height="${H}" rx="24"/></clipPath>
  <linearGradient id="fw1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.coral}" stop-opacity="0.35"/><stop offset="1" stop-color="${C.coral}" stop-opacity="0"/></linearGradient>
  <linearGradient id="fw2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.violet}" stop-opacity="0.3"/><stop offset="1" stop-color="${C.violet}" stop-opacity="0"/></linearGradient>
  <linearGradient id="fw3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.gold}" stop-opacity="0.25"/><stop offset="1" stop-color="${C.gold}" stop-opacity="0"/></linearGradient>
</defs>
<g clip-path="url(#fc)">
  <rect width="${W}" height="${H}" fill="${C.bg}"/>
  ${sparks}
  <path class="w2" d="${wave(16, 600, 150)}" fill="url(#fw2)"/>
  <path class="w1" d="${wave(12, 300, 165)}" fill="url(#fw1)"/>
  <path class="w3" d="${wave(8, 200, 182)}" fill="url(#fw3)"/>
  <text class="sans" x="${W / 2}" y="86" font-size="30" font-weight="800" letter-spacing="-0.6" fill="${C.text}" text-anchor="middle">Thanks for flying by</text>
  <text class="mono" x="${W / 2}" y="116" font-size="13" fill="${C.muted}" text-anchor="middle">“Build fast, fail often, automate everything.”</text>
  <text class="mono" x="${W / 2}" y="${H - 22}" font-size="11" fill="${C.muted}" text-anchor="middle">hand-made SVGs · redrawn every day by GitHub Actions · © JuanStack</text>
</g>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="24" stroke="${C.line}"/>`;
  return svg(W, H, body, { title: 'Thanks for visiting', style });
}
