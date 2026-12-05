// A pseudo-3D quadcopter seen slightly from above, with perspective propellers.
// Returns markup plus the CSS it needs; both are namespaced by `id`.
import { C } from './theme.mjs';

const MOTORS = [
  // back pair sits higher and smaller (further away), front pair lower and larger
  { x: -60, y: -20, r: 26, back: true },
  { x: 60, y: -20, r: 26, back: true },
  { x: -80, y: 8, r: 34, back: false },
  { x: 80, y: 8, r: 34, back: false },
];

export const droneStyle = `
  .dr-prop{animation:dr-spin .16s linear infinite}
  .dr-prop.ccw{animation-direction:reverse}
  @keyframes dr-spin{to{transform:rotate(360deg)}}
  .dr-hover{animation:dr-hover 3.2s ease-in-out infinite}
  @keyframes dr-hover{50%{transform:translateY(-7px) rotate(-1.2deg)}}
  .dr-led{animation:dr-led 1.2s steps(1) infinite}
  .dr-led.b{animation-delay:.6s}
  @keyframes dr-led{50%{opacity:.15}}
  .dr-lens{animation:dr-lens 2.4s ease-in-out infinite}
  @keyframes dr-lens{50%{opacity:.45}}`;

function motor(m, id) {
  const { x, y, r } = m;
  const k = r / 34;
  const blade = (rot, cls) =>
    `<g transform="translate(${x} ${y - 12 * k}) scale(1 0.26)"><g class="dr-prop ${cls}" style="animation-delay:-${rot / 900}s">
      <path d="M ${-r} -2.6 Q 0 -6 ${r} -2.6 L ${r} 2.6 Q 0 6 ${-r} 2.6 Z" fill="${C.text}" fill-opacity="0.55" transform="rotate(${rot})"/>
    </g></g>`;
  return `<g>
    <ellipse cx="${x}" cy="${y - 12 * k}" rx="${r}" ry="${r * 0.26}" fill="${C.text}" fill-opacity="0.05" stroke="${C.text}" stroke-opacity="0.16"/>
    <rect x="${x - 6 * k}" y="${y - 12 * k}" width="${12 * k}" height="${14 * k}" rx="${3 * k}" fill="url(#${id}-metal)"/>
    <ellipse cx="${x}" cy="${y - 12 * k}" rx="${6 * k}" ry="${2.2 * k}" fill="#6b6a7a"/>
    ${blade(0, m.x < 0 ? '' : 'ccw')}
    ${blade(90, m.x < 0 ? '' : 'ccw')}
  </g>`;
}

/** Drone centered at (x, y). */
export function drone(id, x, y, scale = 1, { hover = true } = {}) {
  const back = MOTORS.filter((m) => m.back);
  const front = MOTORS.filter((m) => !m.back);
  const arm = (m) =>
    `<path d="M ${m.x < 0 ? -18 : 18} ${m.back ? -6 : 4} L ${m.x} ${m.y}" stroke="url(#${id}-arm)" stroke-width="${m.back ? 5 : 7}" stroke-linecap="round"/>`;

  return `<defs>
  <linearGradient id="${id}-shell" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#55546a"/><stop offset="0.55" stop-color="#2c2b38"/><stop offset="1" stop-color="#1b1a24"/></linearGradient>
  <linearGradient id="${id}-arm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a4958"/><stop offset="1" stop-color="#22212c"/></linearGradient>
  <linearGradient id="${id}-metal" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2a2935"/><stop offset="0.5" stop-color="#5a596a"/><stop offset="1" stop-color="#22212c"/></linearGradient>
  <radialGradient id="${id}-lens" cx="0.35" cy="0.35" r="0.7"><stop offset="0" stop-color="#d9fff8"/><stop offset="0.4" stop-color="${C.teal}"/><stop offset="1" stop-color="#0b3b36"/></radialGradient>
</defs>
<g transform="translate(${x} ${y}) scale(${scale})">
  <g class="${hover ? 'dr-hover' : ''}">
    ${back.map(arm).join('')}
    ${back.map((m) => motor(m, id)).join('')}
    <!-- body shell -->
    <path d="M -34 -4 Q -30 -20 0 -22 Q 30 -20 34 -4 L 30 10 Q 0 18 -30 10 Z" fill="url(#${id}-shell)" stroke="#6d6c80" stroke-opacity="0.6"/>
    <path d="M -24 -10 Q 0 -19 24 -10" stroke="#fff" stroke-opacity="0.25" stroke-width="1.5" fill="none"/>
    <path d="M -30 6 Q 0 13 30 6" stroke="${C.coral}" stroke-width="2.2" fill="none"/>
    ${front.map(arm).join('')}
    <!-- gimbal camera -->
    <rect x="-9" y="12" width="18" height="6" rx="2" fill="#24232e"/>
    <circle cx="0" cy="24" r="9" fill="#1d1c26" stroke="#55546a"/>
    <circle class="dr-lens" cx="0" cy="24" r="4.6" fill="url(#${id}-lens)"/>
    ${front.map((m) => motor(m, id)).join('')}
    <!-- nav lights -->
    <circle class="dr-led" cx="-80" cy="12" r="2.6" fill="#ff5d5d"/>
    <circle class="dr-led b" cx="80" cy="12" r="2.6" fill="#4ade80"/>
    <circle class="dr-led" cx="0" cy="-22" r="2" fill="${C.gold}"/>
  </g>
</g>`;
}
