// The big sheet at the top of every page: one word, one shape, two inks.
import { doc, sheet, layer, inkFilter, plural } from '../lib/svg.mjs';
import { text, wrap, measure } from '../lib/text.mjs';
import { MOTIF, haloDots } from './art.mjs';
import { PROFILE, ORGS } from '../content.mjs';

const W = 1600;
const BASE = 720;

function fit(str, face, max, start) {
  let s = start;
  while (measure(str, face, s) > max && s > 60) s -= 4;
  return s;
}

function hero({ t, id, word, left, right, tagline, sub, inks, motif, extra = '' }) {
  const [A, B] = inks;
  const lines = wrap(sub, 'body', 30, 880);
  const H = BASE + 42 * Math.max(0, lines.length - 2);
  const s = sheet({ w: W, h: H, t, id });
  const m = MOTIF[motif]();
  const ox = 1000;
  const oy = 96;
  const size = fit(word, 'display', 1180, 300);

  const halo = motif === 'dot'
    ? layer(t, B, haloDots(ox + 280, oy + 280, 250, 150, { x: 1010, y: 150, w: 590, h: H - 150 }), { seed: `${id}h`, filter: '' })
    : '';

  const body = `
  ${s.open}
    ${text(left, { x: 72, y: 100, face: 'bodyMed', size: 28 }, `fill="${t.muted}"`)}
    ${text(right, { x: W - 72, y: 100, face: 'bodyMed', size: 28, anchor: 'end' }, `fill="${t.muted}"`)}
    <g class="drift">${halo}${layer(t, B, `<g transform="translate(${ox} ${oy})">${m.b}</g>`, { seed: id, filter: `${id}-ink` })}</g>
    ${m.a ? layer(t, A, `<g transform="translate(${ox} ${oy})">${m.a}</g>`, { seed: `${id}m`, filter: `${id}-ink` }) : ''}
    ${extra}
    ${layer(t, A, text(word, { x: 64, y: 448, face: 'display', size }), { seed: `${id}w`, filter: `${id}-ink`, blend: t.name === 'dark' ? 'normal' : t.blend })}
    ${text(tagline, { x: 72, y: 556, face: 'head', size: 40 }, `fill="${t.ink}"`)}
    ${lines.map((l, i) => text(l, { x: 72, y: 614 + i * 42, face: 'body', size: 30 }, `fill="${t.ink2}"`)).join('')}
  ${s.close}`;

  return doc({
    w: W, h: H,
    title: `${word}: ${tagline}`,
    desc: sub,
    defs: `${s.defs}${inkFilter(`${id}-ink`, 5)}`,
    css: `.drift { animation: drift 9s ease-in-out infinite alternate; }
@keyframes drift { to { transform: translate(5px, -4px); } }`,
    body,
  });
}

export function heroProfile({ t }) {
  const [, , C] = PROFILE.inks;
  const yellow = layer(t, C, '<circle cx="1478" cy="586" r="76"/>', { seed: 'hy', filter: 'hp-ink' });
  return hero({
    t, id: 'hp',
    word: PROFILE.name,
    left: PROFILE.kicker,
    right: PROFILE.stack.join('  '),
    tagline: PROFILE.tagline,
    sub: PROFILE.sub,
    inks: PROFILE.inks,
    motif: 'dot',
    extra: yellow,
  });
}

export const heroOrg = (org) => ({ t, data }) => {
  const o = ORGS[org];
  const n = data.orgs?.[org]?.publicRepos;
  const right = n ? `${n} ${plural(n, 'публичный репозиторий', 'публичных репозитория', 'публичных репозиториев')}` : 'закрытые репозитории';
  return hero({
    t, id: `h${org.slice(7, 10)}`,
    word: o.word,
    left: org,
    right,
    tagline: o.tagline,
    sub: o.sub,
    inks: o.inks,
    motif: o.motif,
  });
};
