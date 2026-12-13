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

function profile() {
  const b = 'assets';
  const featured = Object.entries(PROJECTS).filter(([, p]) => p.featured);
  const orgs = Object.entries(ORGS);
  return `${HEAD}

<p>${pic(b, 'hero', `${PROFILE.name}: ${PROFILE.tagline} ${PROFILE.sub}`)}</p>

<p>${pic(b, 'label-work', 'Избранное')}</p>

${grid(featured.map(([k, p]) => link(gh(p.repo), pic(b, `card-${k}`, projAlt(p), '49.5%'))))}

<p>${pic(b, 'label-year', 'Ритм')}</p>

<p>${pic(b, 'year', 'Год в коммитах: каждый день года как луч на кольце')}</p>

<p>${pic(b, 'label-orgs', 'Организации')}</p>

${grid(orgs.map(([org, o]) => link(gh(org), pic(b, `tab-${org}`, `${org}: ${o.tagline}`, '49.5%'))))}

<p>${pic(b, 'footer', 'Обновляется каждое утро')}</p>
`;
}

function org(name) {
  const o = ORGS[name];
  const b = RAW;
  const parts = [HEAD, `<p>${pic(b, `hero-${name}`, `${name}: ${o.tagline} ${o.sub}`)}</p>`];
  let familyLabel = 'label-family1';
  if (o.projects.length) {
    parts.push(`<p>${pic(b, 'label-projects', 'Проекты')}</p>`);
    for (const k of o.projects) {
      const p = PROJECTS[k];
      parts.push(`<p>${link(gh(p.repo), pic(b, `wide-${k}`, projAlt(p)))}</p>`);
    }
    familyLabel = 'label-family';
  }
  if (name === 'makriq-nix') {
    parts.push(`<p>${pic(b, 'spec-nix', 'Из чего собраны машины')}</p>`);
    familyLabel = 'label-family';
  }
  if (name === 'makriq-archive') {
    parts.push('<p>Репозитории здесь закрыты и переведены в режим только для чтения.</p>');
  }
  const family = [
    link(gh(USER), pic(b, 'tab-makriq', 'makriq: автор', '49.5%')),
    ...Object.keys(ORGS).filter((x) => x !== name).map((x) => link(gh(x), pic(b, `tab-${x}`, `${x}: ${ORGS[x].tagline}`, '49.5%'))),
  ];
  parts.push(`<p>${pic(b, familyLabel, 'Соседи')}</p>`, grid(family), `<p>${pic(b, 'footer', 'Обновляется каждое утро')}</p>`);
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
