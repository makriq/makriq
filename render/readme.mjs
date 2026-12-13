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

function pic(base, name, alt, width = '100%') {
  return `<picture><source media="(prefers-color-scheme: dark)" srcset="${base}/${name}-dark.svg"><img src="${base}/${name}-light.svg" width="${width}" alt="${esc(alt)}"></picture>`;
}

const link = (href, inner) => `<a href="${href}">${inner}</a>`;
const gh = (p) => `https://github.com/${p}`;
const projAlt = (p) => `${p.title}: ${p.line}`;

function grid(items) {
  const rows = [];
  for (let i = 0; i < items.length; i += 2) rows.push(`<p>\n${items.slice(i, i + 2).join('\n')}\n</p>`);
  return rows.join('\n\n');
}

const HEAD = '<!-- Картинки рисует render/ в репозитории makriq/makriq. Правьте render/content.mjs, а не SVG. -->';

const tiles = (b, keys) => grid(keys.map((k) => link(gh(PROJECTS[k].repo), pic(b, `tile-${k}`, projAlt(PROJECTS[k]), '49.5%'))));
const orgBlock = (b, org) => link(gh(org), pic(b, `org-${org}`, `${org}: ${ORGS[org].tagline}`, '49.5%'));

function profile() {
  const b = 'assets';
  const featured = Object.keys(PROJECTS).filter((k) => PROJECTS[k].featured);
  return `${HEAD}

<p>${pic(b, 'hero', `${PROFILE.name}: ${PROFILE.tagline} ${PROFILE.sub}`)}</p>

${tiles(b, featured)}

${grid(Object.keys(ORGS).map((o) => orgBlock(b, o)))}
`;
}

function org(name) {
  const o = ORGS[name];
  const b = RAW;
  const parts = [HEAD, `<p>${pic(b, `hero-${name}`, `${name}: ${o.tagline} ${o.sub}`)}</p>`];
  if (o.projects.length) parts.push(tiles(b, o.projects));
  const family = [
    link(gh(USER), pic(b, 'org-makriq', `${USER}: ${PROFILE.tagline}`, '49.5%')),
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
