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
import { projects } from './lib/cards/projects.mjs';
import { lab } from './lib/cards/lab.mjs';
import { tech } from './lib/cards/tech.mjs';
import { headers } from './lib/cards/headers.mjs';
import { about } from './lib/cards/about.mjs';
import { buttons, footer } from './lib/cards/contact.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'assets');
const login = process.argv[2] || 'Danncode10';

const cards = {
  'hero.svg': hero,
  'stats.svg': stats,
  'languages.svg': languages,
  'skyline.svg': skyline,
  // Builders under a key ending in '*' return { file: svg } for several files.
  'project-*': projects,
  'lab.svg': lab,
  'tech.svg': tech,
  'header-*': headers,
  'about.svg': about,
  'button-*': buttons,
  'footer.svg': footer,
};

const data = await loadProfile(login);
await mkdir(OUT, { recursive: true });
for (const [file, build] of Object.entries(cards)) {
  const result = build(data);
  const files = file.endsWith('*') ? result : { [file]: result };
  for (const [name, content] of Object.entries(files)) {
    await writeFile(join(OUT, name), content);
    console.log(`wrote assets/${name}`);
  }
}
