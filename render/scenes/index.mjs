import { heroProfile } from './hero-profile.mjs';
import { heroOrg } from './hero-org.mjs';
import { tab, tabProfile, year, label, footer, spec } from './extras.mjs';
import { ORGS } from '../content.mjs';

export default [
  ['hero', heroProfile],
  ...Object.keys(ORGS).map((org) => [`hero-${org}`, heroOrg(org)]),
  ...Object.keys(ORGS).map((org) => [`tab-${org}`, tab(org)]),
  ['tab-makriq', tabProfile],
  ['year', year],
  ['label-family', label('02', 'Соседи', 'автор и другие организации')],
  ['spec-nix', spec],
  ['label-work', label('01', 'Избранное', 'над чем работаю сейчас')],
  ['label-year', label('02', 'Ритм', 'по данным GitHub')],
  ['label-orgs', label('03', 'Организации', 'четыре направления')],
  ['label-family1', label('01', 'Соседи', 'автор и другие организации')],
  ['label-projects', label('01', 'Проекты', 'публичные репозитории')],
  ['footer', footer],
];
