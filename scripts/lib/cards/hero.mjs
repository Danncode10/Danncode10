// Animated hero banner: aurora background, name, typing line, orbiting robot core.
import { C, esc, fmt, svg, textWidth } from '../theme.mjs';

const W = 1200;
const H = 460;

const PHRASES = [
  'building autonomous citrus drones with ROS 2',
  'shipping AI agents that do the boring work',
  'writing danlang, a tiny language for chat routing',
  'turning ideas into SaaS with Next.js + Supabase',
];

/** Discrete SMIL keyframes that type a phrase, hold it, then erase it. */
function typingTimeline(phrases, size) {
  const slot = 4.5; // seconds per phrase
  const total = slot * phrases.length;
  return phrases.map((p, i) => {
    const full = textWidth(p, size, true) + 4;
    const chars = p.length;
    const start = i * slot;
    const typeEnd = start + 1.8;
    const holdEnd = start + 3.6;
    const eraseEnd = start + 4.1;
    const keys = [[0, 0]];
    if (start > 0) keys.push([start, 0]);
    for (let c = 1; c <= chars; c++) keys.push([start + ((typeEnd - start) * c) / chars, (full * c) / chars]);
    keys.push([holdEnd, full]);
    const steps = 8;
    for (let s = 1; s <= steps; s++) keys.push([holdEnd + ((eraseEnd - holdEnd) * s) / steps, full * (1 - s / steps)]);
    keys.push([total, 0]);
    return {
      text: p,
      total,
      values: keys.map((k) => k[1].toFixed(1)).join(';'),
      keyTimes: keys.map((k) => (k[0] / total).toFixed(4)).join(';'),
    };
  });
}

function orbitPath(cx, cy, rx, ry) {
  return `M ${cx - rx} ${cy} a ${rx} ${ry} 0 1 0 ${rx * 2} 0 a ${rx} ${ry} 0 1 0 ${-rx * 2} 0`;
}

export function hero({ user, repos }) {
  const typeX = 100;
  const typeY = 296;
  const typeSize = 19;
  const timeline = typingTimeline(PHRASES, typeSize);

  const typing = timeline
    .map(
      (t, i) => `<clipPath id="tc${i}"><rect x="${typeX}" y="${typeY - 22}" height="30" width="0">
      <animate attributeName="width" dur="${t.total}s" repeatCount="indefinite" calcMode="discrete" values="${t.values}" keyTimes="${t.keyTimes}"/>
    </rect></clipPath>`
    )
    .join('\n');
  const typingText = timeline
    .map((t, i) => `<text class="mono" x="${typeX}" y="${typeY}" font-size="${typeSize}" fill="${C.text}" clip-path="url(#tc${i})">${esc(t.text)}</text>`)
    .join('\n');
  const cursorX = timeline
    .map(
      (t) => `<animate attributeName="x" dur="${t.total}s" repeatCount="indefinite" calcMode="discrete" additive="sum" values="${t.values}" keyTimes="${t.keyTimes}"/>`
    )
    .join('');

  const cx = 948;
  const cy = 226;
  const orbits = [
    { rx: 190, ry: 62, rot: -18, dur: 9, color: C.coral, r: 6 },
    { rx: 172, ry: 56, rot: 38, dur: 13, color: C.teal, r: 5 },
    { rx: 150, ry: 48, rot: 96, dur: 7, color: C.gold, r: 4.5 },
  ];
  const orbitSvg = orbits
    .map((o, i) => {
      const d = orbitPath(cx, cy, o.rx, o.ry);
      return `<g transform="rotate(${o.rot} ${cx} ${cy})">
    <path id="orb${i}" d="${d}" stroke="${C.text}" stroke-opacity="0.09" stroke-width="1.2"/>
    <path d="${d}" stroke="${o.color}" stroke-opacity="0.55" stroke-width="1.6" stroke-dasharray="40 900" stroke-linecap="round" class="trail" style="animation-duration:${o.dur}s"/>
    <circle r="${o.r * 2.6}" fill="${o.color}" opacity="0.18" filter="url(#soft)"><animateMotion dur="${o.dur}s" repeatCount="indefinite" rotate="auto"><mpath href="#orb${i}"/></animateMotion></circle>
    <circle r="${o.r}" fill="${o.color}"><animateMotion dur="${o.dur}s" repeatCount="indefinite" rotate="auto"><mpath href="#orb${i}"/></animateMotion></circle>
  </g>`;
    })
    .join('\n');

  const tags = [
    { t: 'ROS 2', x: 742, y: 118, d: 0 },
    { t: 'LLM agents', x: 1050, y: 92, d: 1.2 },
    { t: 'OpenCV', x: 1088, y: 352, d: 0.6 },
    { t: 'Rust · Tauri', x: 850, y: 412, d: 1.8 },
    { t: 'Next.js', x: 1100, y: 222, d: 2.4 },
  ]
    .map((g) => {
      const w = textWidth(g.t, 12, true) + 26;
      return `<g class="bob" style="animation-delay:-${g.d}s">
    <rect x="${g.x - w / 2}" y="${g.y - 14}" width="${w}" height="28" rx="14" fill="${C.card2}" fill-opacity="0.85" stroke="${C.line}"/>
    <circle cx="${g.x - w / 2 + 13}" cy="${g.y}" r="3" fill="${C.coral}"/>
    <text class="mono" x="${g.x + 5}" y="${g.y + 4}" font-size="12" fill="${C.muted}" text-anchor="middle">${esc(g.t)}</text>
  </g>`;
    })
    .join('\n');

  const chips = [
    'CS (Robotics) · NVSU',
    'Founder · JuanStack',
    `${fmt(repos.length)} public repos`,
    `${fmt(user.followers.totalCount)} followers`,
  ];
  let chipX = 72;
  const chipSvg = chips
    .map((t, i) => {
      const w = textWidth(t, 13, true) + 30;
      const g = `<g class="rise" style="animation-delay:${0.9 + i * 0.12}s">
    <rect x="${chipX}" y="356" width="${w}" height="34" rx="10" fill="${C.text}" fill-opacity="0.04" stroke="${C.text}" stroke-opacity="0.12"/>
    <text class="mono" x="${chipX + 15}" y="378" font-size="13" fill="${C.text}" fill-opacity="0.82">${esc(t)}</text>
  </g>`;
      chipX += w + 10;
      return g;
    })
    .join('\n');

  const style = `
  .drift1{animation:drift1 22s ease-in-out infinite alternate}
  .drift2{animation:drift2 26s ease-in-out infinite alternate}
  .drift3{animation:drift3 18s ease-in-out infinite alternate}
  @keyframes drift1{to{transform:translate(160px,60px) scale(1.15)}}
  @keyframes drift2{to{transform:translate(-200px,-40px) scale(0.9)}}
  @keyframes drift3{to{transform:translate(-120px,90px) scale(1.2)}}
  .rise{animation:rise .9s cubic-bezier(.2,.8,.2,1) backwards}
  @keyframes rise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
  .blink{animation:blink 1s steps(1) infinite}
  @keyframes blink{50%{opacity:0}}
  .pulse{animation:pulse 2s ease-out infinite;transform-origin:88px 96px}
  @keyframes pulse{from{opacity:.7;transform:scale(1)}to{opacity:0;transform:scale(3)}}
  .ring{animation:ring 3.2s ease-out infinite;transform-origin:${cx}px ${cy}px}
  .ring.b{animation-delay:1.6s}
  @keyframes ring{from{opacity:.55;transform:scale(1)}to{opacity:0;transform:scale(2.6)}}
  .spin{animation:spin 60s linear infinite;transform-origin:${cx}px ${cy}px}
  .spin.rev{animation-duration:90s;animation-direction:reverse}
  @keyframes spin{to{transform:rotate(360deg)}}
  .trail{animation:trail linear infinite}
  @keyframes trail{to{stroke-dashoffset:-940}}
  .bob{animation:bob 5s ease-in-out infinite}
  @keyframes bob{50%{transform:translateY(-8px)}}
  .eye{animation:eye 4s infinite;transform-box:fill-box;transform-origin:center}
  @keyframes eye{0%,44%,50%,100%{transform:scaleY(1)}47%{transform:scaleY(.1)}}
  .flow{stroke-dasharray:6 10;animation:flow 1.4s linear infinite}
  @keyframes flow{to{stroke-dashoffset:-32}}
  .shine{animation:shine 6s ease-in-out infinite}
  @keyframes shine{0%,100%{transform:translateX(-700px)}60%{transform:translateX(900px)}}`;

  const body = `
<defs>
  <clipPath id="clip"><rect width="${W}" height="${H}" rx="28"/></clipPath>
  <filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="70"/></filter>
  <filter id="soft" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="6"/></filter>
  <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.05 0"/></filter>
  <pattern id="grid" width="36" height="36" patternUnits="userSpaceOnUse"><path d="M36 0H0V36" stroke="#fff" stroke-opacity="0.05"/></pattern>
  <radialGradient id="gridFade" cx="0.72" cy="0.45" r="0.6"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  <mask id="gridMask"><rect width="${W}" height="${H}" fill="url(#gridFade)"/></mask>
  <linearGradient id="name" x1="72" y1="0" x2="700" y2="0" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#ffffff"/><stop offset="0.55" stop-color="${C.peach}"/><stop offset="1" stop-color="${C.coral}"/>
  </linearGradient>
  <linearGradient id="shineGrad" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
  </linearGradient>
  <clipPath id="nameClip"><text class="sans" x="70" y="234" font-size="66" font-weight="800" letter-spacing="-2">${esc(user.name)}</text></clipPath>
  <radialGradient id="core" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="${C.peach}"/><stop offset="0.6" stop-color="${C.coral}"/><stop offset="1" stop-color="${C.clay}"/></radialGradient>
  <linearGradient id="edge" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.coral}" stop-opacity="0"/><stop offset="0.5" stop-color="${C.coral}"/><stop offset="1" stop-color="${C.coral}" stop-opacity="0"/></linearGradient>
  ${typing}
</defs>

<g clip-path="url(#clip)">
  <rect width="${W}" height="${H}" fill="${C.bg}"/>
  <g filter="url(#blur)" opacity="0.75">
    <circle class="drift1" cx="160" cy="-20" r="210" fill="${C.clay}" opacity="0.42"/>
    <circle class="drift2" cx="980" cy="420" r="240" fill="${C.violet}" opacity="0.32"/>
    <circle class="drift3" cx="1080" cy="40" r="170" fill="${C.gold}" opacity="0.28"/>
    <circle class="drift1" cx="620" cy="470" r="150" fill="${C.teal}" opacity="0.14"/>
  </g>
  <rect width="${W}" height="${H}" fill="url(#grid)" mask="url(#gridMask)"/>
  <rect width="${W}" height="${H}" filter="url(#grain)"/>

  <!-- circuit traces feeding the core -->
  <g stroke="${C.coral}" stroke-opacity="0.35" stroke-width="1.4" fill="none">
    <path class="flow" d="M 700 64 H 790 L 840 114 H 870"/>
    <path class="flow" d="M 1200 404 H 1080 L 1040 364 H 1010" style="animation-delay:-.5s"/>
    <path class="flow" d="M ${W} 150 H 1130 L 1080 190 H 1040" style="animation-delay:-.9s"/>
  </g>

  <!-- orbit system -->
  <circle class="spin" cx="${cx}" cy="${cy}" r="206" stroke="${C.text}" stroke-opacity="0.08" stroke-dasharray="2 8"/>
  <circle class="spin rev" cx="${cx}" cy="${cy}" r="128" stroke="${C.coral}" stroke-opacity="0.18" stroke-dasharray="1 5"/>
  <circle class="ring" cx="${cx}" cy="${cy}" r="56" stroke="${C.coral}" stroke-width="1.5"/>
  <circle class="ring b" cx="${cx}" cy="${cy}" r="56" stroke="${C.coral}" stroke-width="1.5"/>
  ${orbitSvg}
  <circle cx="${cx}" cy="${cy}" r="74" fill="${C.coral}" opacity="0.35" filter="url(#soft)"/>
  <circle cx="${cx}" cy="${cy}" r="56" fill="url(#core)"/>
  <!-- robot face -->
  <line x1="${cx}" y1="${cy - 38}" x2="${cx}" y2="${cy - 50}" stroke="${C.bg}" stroke-width="3" stroke-linecap="round"/>
  <circle cx="${cx}" cy="${cy - 53}" r="5" fill="${C.teal}"><animate attributeName="opacity" values="1;.3;1" dur="1.6s" repeatCount="indefinite"/></circle>
  <rect x="${cx - 32}" y="${cy - 22}" width="64" height="44" rx="14" fill="${C.bg}" fill-opacity="0.92"/>
  <rect class="eye" x="${cx - 19}" y="${cy - 9}" width="10" height="16" rx="5" fill="${C.teal}"/>
  <rect class="eye" x="${cx + 9}" y="${cy - 9}" width="10" height="16" rx="5" fill="${C.teal}"/>
  ${tags}

  <!-- left copy -->
  <g class="rise" style="animation-delay:.05s">
    <rect x="72" y="80" width="346" height="32" rx="16" fill="${C.bg}" fill-opacity="0.55" stroke="${C.text}" stroke-opacity="0.14"/>
    <circle class="pulse" cx="88" cy="96" r="4" fill="#4ade80"/>
    <circle cx="88" cy="96" r="4" fill="#4ade80"/>
    <text class="mono" x="102" y="100.5" font-size="12" letter-spacing="1.4" fill="${C.text}" fill-opacity="0.8">OPEN TO COLLABS · NUEVA VIZCAYA, PH</text>
  </g>
  <text class="sans rise" x="72" y="160" font-size="22" fill="${C.muted}" style="animation-delay:.2s">Hi there, I'm</text>
  <g class="rise" style="animation-delay:.35s">
    <text class="sans" x="70" y="234" font-size="66" font-weight="800" letter-spacing="-2" fill="url(#name)">${esc(user.name)}</text>
    <g clip-path="url(#nameClip)"><rect class="shine" x="0" y="160" width="160" height="90" fill="url(#shineGrad)" transform="skewX(-20)"/></g>
  </g>
  <g class="rise" style="animation-delay:.55s">
    <text class="mono" x="72" y="${typeY}" font-size="${typeSize}" fill="${C.coral}">❯</text>
    ${typingText}
    <rect class="blink" x="${typeX + 2}" y="${typeY - 17}" width="10" height="21" rx="1.5" fill="${C.coral}">${cursorX}</rect>
  </g>
  <text class="sans rise" x="72" y="334" font-size="16" fill="${C.muted}" style="animation-delay:.7s">Robotics · AI agents · Full-stack &amp; desktop apps</text>
  ${chipSvg}
  <rect x="0" y="${H - 2}" width="${W}" height="2" fill="url(#edge)" opacity="0.8"/>
</g>`;

  return svg(W, H, body, { title: `${user.name} — Robotics, AI agents and full-stack development`, style });
}
