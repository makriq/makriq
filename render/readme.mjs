// node readme.mjs [--orgs=DIR]
// Writes ../README.md and, with --orgs, DIR/<org>/profile/README.md for each
// organisation's .github repository. Images live in this repo; organisation
// pages point at them by absolute URL so a single workflow keeps all fresh.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { USER, PROFILE, ORGS, PROJECTS } from './content.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const RAW = `https://raw.githubusercontent.com/${USER}/${USER}/main/assets`;
const orgDir = process.argv.find((x) => x.startsWith('--orgs='))?.slice(7);

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

// Fixed pixel widths, not percentages: on desktop two tiles fit side by side
// (410 + space + 410 = the hero's 824), on a phone each wraps to its own line
// and GitHub's max-width: 100% stretches it across the screen.
const HERO = 824;
const TILE = 410;
const PHONE = '(max-width: 600px)';

function pic(base, name, alt, width, phone = null) {
  const src = (n, th) => `${base}/${n}-${th}.svg`;
  const narrow = phone
    ? `<source media="${PHONE} and (prefers-color-scheme: dark)" srcset="${src(phone, 'dark')}"><source media="${PHONE}" srcset="${src(phone, 'light')}">`
    : '';
  return `<picture>${narrow}<source media="(prefers-color-scheme: dark)" srcset="${src(name, 'dark')}"><img src="${src(name, 'light')}" width="${width}" alt="${esc(alt)}"></picture>`;
}

const link = (href, inner) => `<a href="${href}">${inner}</a>`;
const gh = (p) => `https://github.com/${p}`;
const projAlt = (p) => `${p.title}: ${p.line}`;

// One paragraph per group: tiles wrap like words, so desktop gets rows of
// two and phones get one column, with the same small gap either way.
const grid = (items) => `<p align="center">\n${items.join('\n')}\n</p>`;

const HEAD = '<!-- Картинки рисует render/ в репозитории makriq/makriq. Правьте render/content.mjs, а не SVG. -->';

const tiles = (b, keys) => grid(keys.map((k) => link(gh(PROJECTS[k].repo), pic(b, `tile-${k}`, projAlt(PROJECTS[k]), TILE))));
const orgBlock = (b, org) => link(gh(org), pic(b, `org-${org}`, `${org}: ${ORGS[org].short}`, TILE));

function profile() {
  const b = 'assets';
  const featured = Object.keys(PROJECTS).filter((k) => PROJECTS[k].featured);
  return `${HEAD}

<p align="center">${pic(b, 'hero', `${PROFILE.name}: ${PROFILE.sub}`, HERO, 'hero-m')}</p>

${tiles(b, featured)}

${grid(Object.keys(ORGS).map((o) => orgBlock(b, o)))}
`;
}

function org(name) {
  const o = ORGS[name];
  const b = RAW;
  const parts = [HEAD, `<p align="center">${pic(b, `hero-${name}`, `${name}: ${o.sub}`, HERO, `hero-m-${name}`)}</p>`];
  if (o.projects.length) parts.push(tiles(b, o.projects));
  const family = [
    link(gh(USER), pic(b, 'org-makriq', `${USER}: ${PROFILE.kicker}`, TILE)),
    ...Object.keys(ORGS).filter((x) => x !== name).map((x) => orgBlock(b, x)),
  ];
  parts.push(grid(family));
  return `${parts.join('\n\n')}\n`;
}

fs.writeFileSync(path.join(here, '..', 'README.md'), profile());
console.log('README.md');
if (orgDir) {
  for (const name of Object.keys(ORGS)) {
    const f = path.join(orgDir, name, 'profile', 'README.md');
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, org(name));
    console.log(path.relative(process.cwd(), f));
  }
}
