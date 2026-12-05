#!/usr/bin/env node
// Builds every profile SVG in assets/ from live GitHub data.
// Usage: GITHUB_TOKEN=... node scripts/generate.mjs [login]
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadProfile } from './lib/github.mjs';
import { hero } from './lib/cards/hero.mjs';
import { stats } from './lib/cards/stats.mjs';
import { languages } from './lib/cards/languages.mjs';
import { skyline } from './lib/cards/skyline.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'assets');
const login = process.argv[2] || 'Danncode10';

const cards = {
  'hero.svg': hero,
  'stats.svg': stats,
  'languages.svg': languages,
  'skyline.svg': skyline,
};

const data = await loadProfile(login);
await mkdir(OUT, { recursive: true });
for (const [file, build] of Object.entries(cards)) {
  await writeFile(join(OUT, file), build(data));
  console.log(`wrote assets/${file}`);
}
