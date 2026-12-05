// Section headers that tell one drone flight from top to bottom of the profile:
// launch -> scan the orchard -> fly over a circuit board -> telemetry -> landing.
import { C, esc, svg } from '../theme.mjs';
import { drone, droneStyle } from '../drone.mjs';

const W = 1200;
const H = 180;
const GROUND = 160;

const SECTIONS = [
  { key: 'about', n: '01', title: 'About me', sub: 'robotics student, builder, automation nerd', x: 1040, from: 1080, to: 990, status: 'MISSION START · ALT 120 m', scene: launch },
  { key: 'projects', n: '02', title: 'Things I have built', sub: 'drones, AI tools, desktop and web apps', x: 990, from: 990, to: 930, status: 'SCANNING ORCHARD · 3 TARGETS', scene: orchard },
  { key: 'stack', n: '03', title: 'Tech stack', sub: 'hardware, AI and software in one toolbox', x: 930, from: 930, to: 980, status: 'LINK OK · 2.4 GHz · 48 ms', scene: circuit },
  { key: 'stats', n: '04', title: 'By the numbers', sub: 'live from the GitHub API, refreshed daily', x: 980, from: 980, to: 1030, status: 'TELEMETRY · BAT 87% · 14 m/s', scene: telemetry },
  { key: 'contact', n: '05', title: "Let's build something", sub: 'open to collabs, freelance and research', x: 1030, from: 1030, to: null, status: 'LANDING · ALT 0.4 m', scene: landing },
];

const DRONE_Y = 62;
const S = 0.62;

function launch(s) {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const stars = Array.from({ length: 30 }, (_, i) => {
    const x = 640 + rnd() * 540;
    const y = 14 + rnd() * 150;
    return `<circle class="tw" cx="${x}" cy="${y}" r="${i % 3 ? 1 : 1.6}" fill="#fff" style="animation-delay:-${(i * 0.37) % 3}s"/>`;
  }).join('');
  const lines = [-40, -14, 14, 40]
    .map((dx, i) => `<line class="spd" x1="${s.x + dx}" y1="30" x2="${s.x + dx}" y2="52" stroke="${C.peach}" stroke-opacity="0.5" stroke-width="1.5" stroke-linecap="round" style="animation-delay:-${i * 0.25}s"/>`)
    .join('');
  const wp = [700, 800, 1150]
    .map((x, i) => `<g class="tw" style="animation-delay:-${i}s"><path d="M ${x} ${120 - i * 20} l 6 6 -6 6 -6 -6z" stroke="${C.gold}" fill="none"/></g>`)
    .join('');
  return { back: stars + wp + lines, ground: false };
}

function orchard(s) {
  const trees = [770, 860, 1080, 1170]
    .map((x, i) => {
      const fruit = [[-8, -4], [6, -10], [9, 2], [-2, 6]]
        .map(([dx, dy]) => `<circle cx="${x + dx}" cy="${GROUND - 30 + dy}" r="2.6" fill="${C.gold}"/>`)
        .join('');
      const box = i === 1 || i === 2 || i === 3;
      return `<rect x="${x - 2}" y="${GROUND - 18}" width="4" height="18" fill="#3b2f2a"/>
    <circle cx="${x}" cy="${GROUND - 30}" r="18" fill="#1f5e45"/><circle cx="${x - 8}" cy="${GROUND - 36}" r="10" fill="#2b7a59"/>${fruit}
    ${box ? `<g class="det" style="animation-delay:${i * 0.8}s"><rect x="${x - 24}" y="${GROUND - 54}" width="48" height="48" rx="4" stroke="${C.teal}" stroke-width="1.5" fill="none"/>
      <rect x="${x - 24}" y="${GROUND - 68}" width="62" height="14" rx="3" fill="${C.teal}"/><text class="mono" x="${x - 20}" y="${GROUND - 58}" font-size="9.5" fill="${C.bg}" font-weight="700">orange .9${7 - i}</text></g>` : ''}`;
    })
    .join('');
  const gy = DRONE_Y + 24 * S;
  const beam = `<g class="sweep" style="transform-origin:${s.x}px ${gy}px"><path d="M ${s.x} ${gy} L ${s.x - 70} ${GROUND} L ${s.x + 70} ${GROUND} Z" fill="url(#beam)"/></g>`;
  return { back: trees, mid: beam, ground: true };
}

function circuit() {
  const traces = [
    'M 620 128 H 760 L 780 108 H 880 L 900 128 H 1000',
    'M 640 148 H 820 L 840 128 H 860',
    'M 1000 128 H 1060 L 1080 148 H 1200',
    'M 1080 108 H 1200',
    'M 700 168 L 720 148 H 760',
  ];
  const t = traces.map((d) => `<path d="${d}" stroke="${C.gold}" stroke-opacity="0.22" stroke-width="2" fill="none"/>`).join('');
  const pulses = traces
    .map((d, i) => `<path class="pkt" d="${d}" stroke="${C.gold}" stroke-width="2.4" fill="none" stroke-linecap="round" style="animation-delay:-${i * 0.7}s"/>`)
    .join('');
  const vias = [[760, 128], [880, 108], [1000, 128], [1060, 128], [820, 148], [1080, 108]]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="${C.bg}" stroke="${C.gold}" stroke-opacity="0.6" stroke-width="1.5"/>`)
    .join('');
  const chip = (x, y, w, label) => {
    const pins = Array.from({ length: Math.floor(w / 10) }, (_, i) => `<rect x="${x + 6 + i * 10}" y="${y - 5}" width="3" height="5" fill="#8a8a96"/><rect x="${x + 6 + i * 10}" y="${y + 24}" width="3" height="5" fill="#8a8a96"/>`).join('');
    return `${pins}<rect x="${x}" y="${y}" width="${w}" height="24" rx="3" fill="#1c1b25" stroke="#3b3a48"/><text class="mono" x="${x + w / 2}" y="${y + 16}" font-size="9.5" fill="${C.muted}" text-anchor="middle">${label}</text>`;
  };
  const arcs = [0, 1, 2]
    .map((i) => `<path class="sig" d="M -16 0 Q 0 10 16 0" transform="translate(${930} ${DRONE_Y + 36 + i * 12}) scale(${1 + i * 0.5})" stroke="${C.teal}" stroke-width="1.6" fill="none" style="animation-delay:${i * 0.3}s"/>`)
    .join('');
  return { back: t + pulses + vias + chip(1100, 132, 70, 'ESP32') + chip(650, 98, 50, 'IMU'), mid: arcs, ground: false };
}

function telemetry(s) {
  let d = 'M 0 0';
  for (let x = 0; x <= 600; x += 6) d += ` L ${x} ${(Math.sin(x / 22) * 9 + Math.sin(x / 7) * 3).toFixed(1)}`;
  const wave = `<g transform="translate(640 140)"><g clip-path="url(#waveClip)"><path class="wave" d="${d}" stroke="${C.coral}" stroke-opacity="0.7" stroke-width="1.6" fill="none"/></g></g>`;
  const b = (x, y, sx, sy) => `<path d="M ${x} ${y + sy * 14} V ${y} H ${x + sx * 14}" stroke="${C.teal}" stroke-width="2" fill="none"/>`;
  const box = [b(s.x - 88, 34, 1, 1), b(s.x + 88, 34, -1, 1), b(s.x - 88, 108, 1, -1), b(s.x + 88, 108, -1, -1)].join('');
  const readouts = [
    ['ALT', '96 m', 660, 40],
    ['SPD', '14 m/s', 660, 72],
    ['BAT', '87%', 1110, 40],
    ['GPS', '16 sat', 1110, 72],
  ]
    .map(([k, v, x, y]) => `<text class="mono" x="${x}" y="${y}" font-size="10" fill="${C.dim}">${k}</text><text class="mono blinkv" x="${x}" y="${y + 15}" font-size="13" fill="${C.text}">${v}</text>`)
    .join('');
  return { back: wave + readouts, mid: `<g class="lock">${box}</g>`, ground: false };
}

function landing(s) {
  const lights = [-60, -36, 36, 60]
    .map((dx, i) => `<circle class="appr" cx="${s.x + dx}" cy="${GROUND}" r="3" fill="${C.gold}" style="animation-delay:${i * 0.15}s"/>`)
    .join('');
  const pad = `<ellipse cx="${s.x}" cy="${GROUND}" rx="70" ry="13" fill="#1c1b25" stroke="${C.coral}" stroke-opacity="0.6" stroke-width="1.5"/>
  <ellipse cx="${s.x}" cy="${GROUND}" rx="48" ry="8.5" stroke="${C.text}" stroke-opacity="0.15" stroke-dasharray="4 4" fill="none"/>
  <text class="sans" x="${s.x}" y="${GROUND + 5}" font-size="14" font-weight="800" fill="${C.coral}" text-anchor="middle" transform="translate(0 ${GROUND}) scale(1 0.55) translate(0 ${-GROUND})">H</text>
  ${lights}`;
  return { back: pad, ground: true, descend: true };
}

export function header(s) {
  const sc = s.scene(s);
  const pathTop = `M ${s.from} 0 C ${s.from} 30, ${s.x} 20, ${s.x} ${DRONE_Y - 20}`;
  const pathBottom = s.to ? `M ${s.x} ${DRONE_Y + 30} C ${s.x} ${H - 40}, ${s.to} ${H - 30}, ${s.to} ${H}` : '';
  const droneSvg = drone(`d${s.key}`, s.x, DRONE_Y, S);

  const style = `${droneStyle}
  .tw{animation:tw 3s ease-in-out infinite}@keyframes tw{50%{opacity:.2}}
  .spd{animation:spd .9s linear infinite}@keyframes spd{from{transform:translateY(-30px);opacity:0}50%{opacity:1}to{transform:translateY(20px);opacity:0}}
  .sweep{animation:sweep 4s ease-in-out infinite}@keyframes sweep{0%,100%{transform:rotate(-18deg)}50%{transform:rotate(18deg)}}
  .det{opacity:0;animation:det 3s ease-out infinite}@keyframes det{0%{opacity:0}10%,60%{opacity:1}80%,100%{opacity:0}}
  .pkt{stroke-dasharray:14 400;animation:pkt 2.4s linear infinite}@keyframes pkt{from{stroke-dashoffset:14}to{stroke-dashoffset:-400}}
  .sig{opacity:0;animation:sig 1.5s ease-out infinite}@keyframes sig{0%{opacity:0}30%{opacity:.9}100%{opacity:0}}
  .wave{animation:wave 3s linear infinite}@keyframes wave{to{transform:translateX(-132px)}}
  .lock{animation:lock 2.4s ease-in-out infinite}@keyframes lock{50%{opacity:.35}}
  .blinkv{animation:tw 2.2s steps(2) infinite}
  .appr{animation:appr 1.2s steps(1) infinite}@keyframes appr{50%{opacity:.15}}
  .descend{animation:descend 5s cubic-bezier(.45,0,.3,1) infinite}@keyframes descend{0%{transform:translateY(-40px)}55%,85%{transform:translateY(34px)}100%{transform:translateY(-40px)}}
  .shadow{animation:shadow 5s cubic-bezier(.45,0,.3,1) infinite;transform-box:fill-box;transform-origin:center}@keyframes shadow{0%,100%{transform:scale(.5);opacity:.25}55%,85%{transform:scale(1);opacity:.6}}
  .dash{stroke-dasharray:3 7;animation:dash 1.2s linear infinite}@keyframes dash{to{stroke-dashoffset:-20}}`;

  const body = `
<defs>
  <clipPath id="clip"><rect width="${W}" height="${H}" rx="24"/></clipPath>
  <clipPath id="waveClip"><rect x="0" y="-20" width="540" height="40"/></clipPath>
  <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.teal}" stop-opacity="0.45"/><stop offset="1" stop-color="${C.teal}" stop-opacity="0.04"/></linearGradient>
  <linearGradient id="fade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.bg}"/><stop offset="0.45" stop-color="${C.bg}" stop-opacity="0.92"/><stop offset="0.6" stop-color="${C.bg}" stop-opacity="0"/></linearGradient>
  <radialGradient id="glow" cx="0.8" cy="0.4" r="0.5"><stop offset="0" stop-color="${C.coral}" stop-opacity="0.12"/><stop offset="1" stop-color="${C.coral}" stop-opacity="0"/></radialGradient>
  <pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#fff" fill-opacity="0.06"/></pattern>
</defs>
<g clip-path="url(#clip)">
  <rect width="${W}" height="${H}" fill="${C.bg}"/>
  <rect width="${W}" height="${H}" fill="url(#dots)"/>
  <rect width="${W}" height="${H}" fill="url(#glow)"/>
  ${sc.ground ? `<line x1="620" y1="${GROUND}" x2="${W}" y2="${GROUND}" stroke="${C.text}" stroke-opacity="0.08"/>` : ''}
  ${sc.back || ''}
  <path class="dash" d="${pathTop}" stroke="${C.coral}" stroke-opacity="0.55" stroke-width="1.5" fill="none"/>
  ${pathBottom ? `<path class="dash" d="${pathBottom}" stroke="${C.coral}" stroke-opacity="0.55" stroke-width="1.5" fill="none"/>` : ''}
  ${sc.ground ? `<ellipse class="${sc.descend ? 'shadow' : ''}" cx="${s.x}" cy="${GROUND + 1}" rx="46" ry="6" fill="#000" opacity="0.45"/>` : ''}
  ${sc.mid || ''}
  <g class="${sc.descend ? 'descend' : ''}">${droneSvg}</g>
  ${sc.front || ''}
  <rect width="${W}" height="${H}" fill="url(#fade)"/>
  <text class="mono" x="48" y="62" font-size="14" font-weight="700" fill="${C.coral}">${s.n}<tspan fill="${C.dim}" font-weight="400"> / 05</tspan></text>
  <text class="sans" x="46" y="108" font-size="38" font-weight="800" letter-spacing="-1" fill="${C.text}">${esc(s.title)}</text>
  <text class="mono" x="48" y="138" font-size="13" fill="${C.muted}">${esc(s.sub)}</text>
  <g transform="translate(${(s.x - (s.status.length * 6.4 + 18) / 2).toFixed(1)} 8)">
    <rect width="${s.status.length * 6.4 + 18}" height="20" rx="6" fill="${C.card2}" fill-opacity="0.9" stroke="${C.line}"/>
    <circle cx="9" cy="10" r="2.5" fill="${C.teal}"><animate attributeName="opacity" values="1;.2;1" dur="1.4s" repeatCount="indefinite"/></circle>
    <text class="mono" x="16" y="14" font-size="10" fill="${C.muted}">${esc(s.status)}</text>
  </g>
</g>`;

  return svg(W, H, body, { title: `${s.n} ${s.title}`, style });
}

export function headers() {
  return Object.fromEntries(SECTIONS.map((s) => [`header-${s.key}.svg`, header(s)]));
}
