import { heroProfile, heroOrg } from './hero.mjs';
import { orgBlock, profileBlock } from './tile.mjs';
import { ORGS } from '../content.mjs';

export default [
  ['hero', heroProfile],
  ...Object.keys(ORGS).map((org) => [`hero-${org}`, heroOrg(org)]),
  ...Object.entries(ORGS).map(([org, o]) => [`org-${org}`, orgBlock(org, o)]),
  ['org-makriq', profileBlock],
];
