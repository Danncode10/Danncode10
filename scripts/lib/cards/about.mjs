// Terminal "whoami" card: commands type themselves, output fades in line by line.
import { C, esc, svg, textWidth } from '../theme.mjs';

const W = 1200;

const SCRIPT = [
  { cmd: 'whoami' },
  { out: [[C.text, 'Lester Dann Lopez'], [C.muted, ' · CS (Robotics) @ Nueva Vizcaya State University · founder of '], [C.peach, 'JuanStack']] },
  { cmd: 'cat specialties.txt' },
  { out: [[C.coral, '◆ AI          '], [C.text, 'agents that do real work, LLM routing, computer vision']] },
  { out: [[C.teal, '◆ Robotics    '], [C.text, 'ROS 2, autonomous drones, Gazebo simulation']] },
  { out: [[C.gold, '◆ Electronics '], [C.text, 'Arduino, ESP32, sensors, motor and relay control']] },
  { out: [[C.violet, '◆ Software    '], [C.text, 'Next.js + Supabase SaaS, Rust + Tauri desktop apps, Expo mobile']] },
  { cmd: 'echo $MOTTO' },
  { out: [[C.peach, '"Build fast, fail often, automate everything."']] },
];

export function about() {
  const LINE = 30;
  const top = 92;
  const H = top + SCRIPT.length * LINE + 64;
  const total = 7; // seconds for the whole session to play once
  const step = total / (SCRIPT.length + 1);

  const lines = SCRIPT.map((l, i) => {
    const y = top + i * LINE;
    const t = (i * step).toFixed(2);
    if (l.cmd) {
      const full = textWidth(l.cmd, 15, true) + 4;
      const x = 66;
      const n = l.cmd.length;
      const start = i * step;
      const keys = [[0, 0], [start / total, 0]];
      for (let c = 1; c <= n; c++) keys.push([(start + (step * 0.7 * c) / n) / total, (full * c) / n]);
      keys.push([1, full]);
      return `<clipPath id="cl${i}"><rect x="${x}" y="${y - 16}" width="${full}" height="22">
      <animate attributeName="width" dur="${total}s" fill="freeze" calcMode="discrete" values="${keys.map((k) => k[1].toFixed(1)).join(';')}" keyTimes="${keys.map((k) => k[0].toFixed(4)).join(';')}"/>
    </rect></clipPath>
    <text class="mono" x="40" y="${y}" font-size="15" fill="${C.coral}">❯</text>
    <text class="mono" x="${x}" y="${y}" font-size="15" fill="${C.text}" clip-path="url(#cl${i})">${esc(l.cmd)}</text>`;
    }
    const spans = l.out.map(([c, s]) => `<tspan fill="${c}">${esc(s)}</tspan>`).join('');
    return `<text class="mono out" x="66" y="${y}" font-size="15" xml:space="preserve" style="animation-delay:${t}s">${spans}</text>`;
  }).join('\n');

  const cursorY = top + SCRIPT.length * LINE;
  const style = `
  .out{animation:out .35s ease-out backwards}
  @keyframes out{from{opacity:0;transform:translateX(-6px)}}
  .cur{animation:cur 1s steps(1) infinite}
  @keyframes cur{50%{opacity:0}}`;

  const body = `
<defs>
  <linearGradient id="tb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1a24"/><stop offset="1" stop-color="#14131b"/></linearGradient>
  <radialGradient id="tg" cx="0.95" cy="1" r="0.7"><stop offset="0" stop-color="${C.coral}" stop-opacity="0.12"/><stop offset="1" stop-color="${C.coral}" stop-opacity="0"/></radialGradient>
  <pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#fff" fill-opacity="0.018"/></pattern>
</defs>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="20" fill="#0e0d14" stroke="${C.line}"/>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="20" fill="url(#tg)"/>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="20" fill="url(#scan)"/>
<path d="M 20.5 0.5 H ${W - 20.5} A 20 20 0 0 1 ${W - 0.5} 20.5 V 48 H 0.5 V 20.5 A 20 20 0 0 1 20.5 0.5 Z" fill="url(#tb)"/>
<line x1="0.5" y1="48" x2="${W - 0.5}" y2="48" stroke="${C.line}"/>
<circle cx="28" cy="24" r="6.5" fill="#ff5f57"/><circle cx="50" cy="24" r="6.5" fill="#febc2e"/><circle cx="72" cy="24" r="6.5" fill="#28c840"/>
<text class="mono" x="${W / 2}" y="29" font-size="12.5" fill="${C.muted}" text-anchor="middle">dann@juanstack: ~ — zsh</text>
<text class="mono" x="${W - 28}" y="29" font-size="11" fill="${C.dim}" text-anchor="end">⌥⌘ 1</text>
${lines}
<text class="mono out" x="40" y="${cursorY}" font-size="15" fill="${C.coral}" style="animation-delay:${total - step}s">❯</text>
<rect class="cur" x="66" y="${cursorY - 14}" width="9" height="18" rx="1" fill="${C.coral}"/>`;

  return svg(W, H, body, { title: 'whoami: Lester Dann Lopez', style });
}
