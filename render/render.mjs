// node render.mjs [--offline] [--only=name]
// Writes every image, in a light and a dark variant, to ../assets.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { THEMES } from './lib/svg.mjs';
import { PROJECTS, ORGS } from './content.mjs';
import { load } from './data.mjs';
import { card } from './scenes/card.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(here, '..', 'assets');
const args = new Set(process.argv.slice(2));
const only = [...args].find((x) => x.startsWith('--only='))?.slice(7);

const data = await load({ offline: args.has('--offline') });
const now = new Date(data.at ?? Date.now());

const jobs = [];
const add = (name, fn) => {
  if (!only || name.includes(only)) jobs.push([name, fn]);
};

for (const [key, p] of Object.entries(PROJECTS)) {
  const d = data.repos?.[key];
  if (p.featured) add(`card-${key}`, (t) => card({ t, key, p, d, now, size: 'half' }));
  if (Object.values(ORGS).some((o) => o.projects.includes(key))) add(`wide-${key}`, (t) => card({ t, key, p, d, now, size: 'wide' }));
}

let scenes = [];
try {
  scenes = (await import('./scenes/index.mjs')).default;
} catch (e) {
  if (e.code !== 'ERR_MODULE_NOT_FOUND') throw e;
}
for (const [name, fn] of scenes) add(name, (t) => fn({ t, data, now }));

fs.mkdirSync(OUT, { recursive: true });
let bytes = 0;
for (const [name, fn] of jobs) {
  for (const t of Object.values(THEMES)) {
    const svg = fn(t);
    const file = path.join(OUT, `${name}-${t.name}.svg`);
    fs.writeFileSync(file, svg);
    bytes += svg.length;
  }
}
console.log(`${jobs.length * 2} images, ${(bytes / 1024).toFixed(0)} KiB → ${path.relative(process.cwd(), OUT)}`);
