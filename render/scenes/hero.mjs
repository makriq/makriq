// The big sheet at the top of every page: one word, one shape, two inks.
// `wide` is for desktop; `narrow` is a taller layout for phones, where the
// wide one would shrink its text to nothing.
import { doc, sheet, layer, inkFilter, plural } from '../lib/svg.mjs';
import { text, wrap, measure } from '../lib/text.mjs';
import { MOTIF, haloDots } from './art.mjs';
import { PROFILE, ORGS } from '../content.mjs';

function fit(str, face, max, start) {
  let s = start;
  while (measure(str, face, s) > max && s > 60) s -= 4;
  return s;
}

function hero({ t, id, word, left, right, sub, inks, motif, extra = '', halo = false, narrow = false }) {
  const [A, B] = inks;
  const m = MOTIF[motif]();
  const f = `${id}-ink`;

  let W; let H; let place; let wordAt; let size; let lines; let rest; let haloBox;
  if (!narrow) {
    W = 1600;
    lines = wrap(sub, 'body', 34, 900);
    H = 600 + 46 * Math.max(0, lines.length - 2);
    place = 'translate(1000 70)';
    haloBox = { x: 10, y: 100, w: 640, h: 620 };
    size = fit(word, 'display', 1180, 300);
    wordAt = { x: 64, y: 420 };
    rest = `
    ${text(left, { x: 72, y: 100, face: 'bodyMed', size: 28 }, `fill="${t.muted}"`)}
    ${text(right, { x: W - 72, y: 100, face: 'bodyMed', size: 28, anchor: 'end' }, `fill="${t.muted}"`)}
    ${lines.map((l, i) => text(l, { x: 72, y: 528 + i * 46, face: 'body', size: 34 }, `fill="${t.ink2}"`)).join('')}`;
  } else {
    W = 800;
    lines = wrap(sub, 'body', 34, 704);
    const y0 = 560;
    H = y0 + 46 * (lines.length - 1) + 110;
    place = 'translate(300 24) scale(.86)';
    haloBox = { x: 10, y: -40, w: 640, h: 520 };
    size = fit(word, 'display', 700, 220);
    wordAt = { x: 44, y: 470 };
    rest = `
    ${lines.map((l, i) => text(l, { x: 48, y: y0 + i * 46, face: 'body', size: 34 }, `fill="${t.ink2}"`)).join('')}
    ${text(left, { x: 48, y: H - 44, face: 'bodyMed', size: 28 }, `fill="${t.muted}"`)}`;
  }

  const s = sheet({ w: W, h: H, t, id });
  const dots = halo ? layer(t, B, `<g transform="${place}">${haloDots(280, 280, 250, narrow ? 110 : 150, haloBox)}</g>`, { seed: `${id}h`, filter: '' }) : '';
  const body = `
  ${s.open}
    <g class="drift">${dots}${layer(t, B, `<g transform="${place}">${m.b}</g>`, { seed: id, filter: f })}</g>
    ${m.a ? layer(t, A, `<g transform="${place}">${m.a}</g>`, { seed: `${id}m`, filter: f }) : ''}
    ${extra ? layer(t, extra.ink, `<g transform="${place}">${extra.body}</g>`, { seed: `${id}x`, filter: f }) : ''}
    ${layer(t, A, text(word, { ...wordAt, face: 'display', size }), { seed: `${id}w`, filter: f, blend: t.name === 'dark' ? 'normal' : t.blend })}
    ${rest}
  ${s.close}`;

  return doc({
    w: W, h: H,
    title: word,
    desc: sub,
    defs: `${s.defs}${inkFilter(f, 5)}`,
    css: `.drift { animation: drift 9s ease-in-out infinite alternate; }
@keyframes drift { to { transform: translate(5px, -4px); } }`,
    body,
  });
}

export const heroProfile = (narrow) => ({ t }) => hero({
  t, id: narrow ? 'hpm' : 'hp', narrow,
  word: PROFILE.name,
  left: PROFILE.kicker,
  right: PROFILE.stack.join('  '),
  sub: PROFILE.sub,
  inks: PROFILE.inks,
  motif: 'dot',
  halo: true,
  extra: { ink: PROFILE.inks[2], body: '<circle cx="478" cy="490" r="76"/>' },
});

export const heroOrg = (org, narrow) => ({ t, data }) => {
  const o = ORGS[org];
  const n = data.orgs?.[org]?.publicRepos;
  const right = n ? `${n} ${plural(n, 'публичный репозиторий', 'публичных репозитория', 'публичных репозиториев')}` : 'закрытые репозитории';
  return hero({
    t, id: `h${org.slice(7, 10)}${narrow ? 'm' : ''}`, narrow,
    word: o.word,
    left: org,
    right,
    sub: o.sub,
    inks: o.inks,
    motif: o.motif,
  });
};
