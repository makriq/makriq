// node render.mjs [--offline] [--only=name]
// Writes every image, in a light and a dark variant, to ../assets.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { THEMES } from './lib/svg.mjs';
import { PROJECTS } from './content.mjs';
import { load } from './data.mjs';
import { tile } from './scenes/tile.mjs';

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
  add(`tile-${key}`, (t) => tile({ t, key, p, d: data.repos?.[key], now }));
}

const scenes = (await import('./scenes/index.mjs')).default;
for (const [name, fn] of scenes) add(name, (t) => fn({ t, data, now }));

if (!only) fs.rmSync(OUT, { recursive: true, force: true });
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
