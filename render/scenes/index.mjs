import { heroProfile, heroOrg } from './hero.mjs';
import { orgBlock, profileBlock } from './tile.mjs';
import { ORGS } from '../content.mjs';

export default [
  ['hero', heroProfile(false)],
  ['hero-m', heroProfile(true)],
  ...Object.keys(ORGS).flatMap((org) => [[`hero-${org}`, heroOrg(org, false)], [`hero-m-${org}`, heroOrg(org, true)]]),
  ...Object.entries(ORGS).map(([org, o]) => [`org-${org}`, orgBlock(org, o)]),
  ['org-makriq', profileBlock],
];
