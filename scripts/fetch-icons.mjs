#!/usr/bin/env node
// Saves the Simple Icons (CC0) logos named in data/stack.json into data/icons.json,
// so the daily card refresh never depends on an icon CDN.
// Usage: node scripts/fetch-icons.mjs
import { readFile, writeFile } from 'node:fs/promises';

const BASE = 'https://cdn.jsdelivr.net/npm/simple-icons@latest';
const here = (p) => new URL(p, import.meta.url);

const stack = JSON.parse(await readFile(here('./data/stack.json'), 'utf8'));
const slugs = [...new Set(stack.flatMap((g) => g.icons))];

const res = await fetch(`${BASE}/data/simple-icons.json`);
if (!res.ok) throw new Error(`simple-icons data: ${res.status}`);
const raw = await res.json();
const list = Array.isArray(raw) ? raw : raw.icons;
const slugOf = (t) =>
  t.slug ||
  t.title.toLowerCase().replace(/\+/g, 'plus').replace(/\./g, 'dot').replace(/&/g, 'and').replace(/[^a-z0-9]/g, '');
const meta = new Map(list.map((t) => [slugOf(t), t]));

const out = {};
for (const slug of slugs) {
  const m = meta.get(slug);
  if (!m) throw new Error(`unknown simple-icons slug: ${slug}`);
  const svg = await (await fetch(`${BASE}/icons/${slug}.svg`)).text();
  const path = svg.match(/<path d="([^"]+)"/)?.[1];
  if (!path) throw new Error(`no path in ${slug}.svg`);
  out[slug] = { title: m.title, hex: `#${m.hex}`, path };
}
await writeFile(here('./data/icons.json'), JSON.stringify(out, null, 1) + '\n');
console.log(`saved ${slugs.length} icons to scripts/data/icons.json`);
