// One card per featured repo, filled from live repo data.
import { readFileSync } from 'node:fs';
import { C, esc, fmt, frame, svg, textWidth, wrap } from '../theme.mjs';
import { icon } from '../icons.mjs';

const W = 590;
const H = 214;

export const config = JSON.parse(readFileSync(new URL('../../data/projects.json', import.meta.url), 'utf8'));

function ago(iso) {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 864e5);
  if (days < 1) return 'today';
  if (days < 2) return 'yesterday';
  if (days < 30) return `${days} days ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months} mo ago`;
  return `${Math.floor(months / 12)} yr ago`;
}

export function projectCard(p, repo, login) {
  const a = p.accent;
  const id = `p${p.repo.replace(/[^a-z0-9]/gi, '')}`;
  const desc = wrap(p.blurb || repo.description || '', W - 64, 14.5, 2);
  const lang = repo.primaryLanguage;

  let tx = 32;
  const tags = (p.tags || [])
    .map((t) => {
      const w = textWidth(t, 11.5, true) + 22;
      const g = `<rect x="${tx}" y="160" width="${w}" height="26" rx="8" fill="${a}" fill-opacity="0.1" stroke="${a}" stroke-opacity="0.28"/>
    <text class="mono" x="${tx + 11}" y="177.5" font-size="11.5" fill="${a}">${esc(t)}</text>`;
      tx += w + 8;
      return g;
    })
    .join('\n');

  const meta = [];
  let mx = W - 32;
  const push = (txt, ico, color) => {
    const w = textWidth(txt, 12, true);
    meta.push(`<text class="mono" x="${mx}" y="178" font-size="12" fill="${C.muted}" text-anchor="end">${esc(txt)}</text>`);
    mx -= w + 4;
    if (ico) meta.push(icon(ico, mx - 15, 166, 15, color));
    mx -= ico ? 30 : 14;
  };
  push(fmt(repo.forkCount), 'fork', C.muted);
  push(fmt(repo.stargazerCount), 'star', C.gold);

  const style = `
  .sheen{animation:sheen 7s ease-in-out infinite}
  @keyframes sheen{0%,70%{transform:translateX(-300px)}100%{transform:translateX(900px)}}`;

  const body = `
${frame(id, W, H, { accent: a })}
<defs>
  <clipPath id="${id}-c"><rect width="${W}" height="${H}" rx="20"/></clipPath>
  <linearGradient id="${id}-s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.05"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
</defs>
<g clip-path="url(#${id}-c)"><rect class="sheen" x="0" y="-40" width="180" height="300" fill="url(#${id}-s)" transform="skewX(-18)"/></g>
<rect x="32" y="30" width="46" height="46" rx="13" fill="${a}" fill-opacity="0.12" stroke="${a}" stroke-opacity="0.3"/>
${icon(p.icon || 'repo', 42, 40, 26, a)}
<text class="sans" x="94" y="52" font-size="21" font-weight="700" letter-spacing="-0.3" fill="${C.text}">${esc(repo.name)}</text>
<text class="mono" x="94" y="72" font-size="11.5" fill="${C.dim}">${esc(login)}/${esc(repo.name)} · updated ${ago(repo.pushedAt)}</text>
<circle cx="${W - 48}" cy="53" r="16" fill="${C.text}" fill-opacity="0.04" stroke="${C.text}" stroke-opacity="0.12"/>
${icon('arrow', W - 56, 45, 16, C.muted)}
${desc.map((l, i) => `<text class="sans" x="32" y="${112 + i * 22}" font-size="14.5" fill="${C.muted}">${esc(l)}</text>`).join('\n')}
${tags}
${lang ? `<circle cx="${mx + 10 - textWidth(lang.name, 12, true) - 10}" cy="173.5" r="5" fill="${lang.color || C.muted}"/><text class="mono" x="${mx + 10}" y="178" font-size="12" fill="${C.muted}" text-anchor="end">${esc(lang.name)}</text>` : ''}
${meta.join('\n')}`;

  return svg(W, H, body, { title: `${repo.name}: ${repo.description || ''}`, style });
}

/** Build every featured card: { 'project-<repo>.svg': svg }. */
export function projects({ user, repos }) {
  const byName = new Map(repos.map((r) => [r.name, r]));
  const out = {};
  for (const p of config.featured) {
    const repo = byName.get(p.repo);
    if (!repo) {
      console.warn(`skip ${p.repo}: not a public repo of ${user.login}`);
      continue;
    }
    out[`project-${p.repo}.svg`] = projectCard(p, repo, user.login);
  }
  return out;
}
