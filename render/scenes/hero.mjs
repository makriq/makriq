// The big sheet at the top of every page: one word, one shape, two inks.
// `wide` is for desktop; `narrow` is a taller layout for phones, where the
// wide one would shrink its text to nothing.
import { doc, sheet, layer, speckle } from '../lib/svg.mjs';
import { text, wrap, measure } from '../lib/text.mjs';
import { MOTIF, haloRings } from './art.mjs';
import { PROFILE, ORGS } from '../content.mjs';

function fit(str, face, max, start) {
  let s = start;
  while (measure(str, face, s) > max && s > 60) s -= 4;
  return s;
}

function hero({ t, id, word, left, sub, inks, motif, extra = '', halo = false, narrow = false }) {
  const [A, B] = inks;
  const m = MOTIF[motif]();
  const sp = speckle(`${id}-sp`, t.paper, id.length + 3);

  let W; let H; let place; let wordAt; let size; let lines; let rest;
  if (!narrow) {
    W = 1600;
    lines = wrap(sub, 'body', 34, 900);
    H = 600 + 46 * Math.max(0, lines.length - 2);
    place = 'translate(1000 70)';
    size = fit(word, 'display', 1180, 300);
    wordAt = { x: 64, y: 420 };
    rest = `
    ${text(left, { x: 72, y: 100, face: 'bodyMed', size: 28 }, `fill="${t.muted}"`)}
    ${lines.map((l, i) => text(l, { x: 72, y: 528 + i * 46, face: 'body', size: 34 }, `fill="${t.ink2}"`)).join('')}`;
  } else {
    W = 800;
    lines = wrap(sub, 'body', 34, 704);
    const y0 = 560;
    H = y0 + 46 * (lines.length - 1) + 110;
    place = 'translate(300 24) scale(.86)';
    size = fit(word, 'display', 700, 220);
    wordAt = { x: 44, y: 470 };
    rest = `
    ${lines.map((l, i) => text(l, { x: 48, y: y0 + i * 46, face: 'body', size: 34 }, `fill="${t.ink2}"`)).join('')}
    ${text(left, { x: 48, y: H - 44, face: 'bodyMed', size: 28 }, `fill="${t.muted}"`)}`;
  }

  const s = sheet({ w: W, h: H, t, id });
  const dots = halo ? layer(t, B, `<g transform="${place}">${haloRings(280, 280, 250, narrow ? { rings: 3, gap: 20, step: 15 } : { rings: 6 })}</g>`, { seed: `${id}h` }) : '';
  const body = `
  ${s.open}
    ${dots}${layer(t, B, `<g transform="${place}">${m.b}</g>`, { seed: id })}
    ${m.a ? layer(t, A, `<g transform="${place}">${m.a}</g>`, { seed: `${id}m` }) : ''}
    ${extra ? layer(t, extra.ink, `<g transform="${place}">${extra.body}</g>`, { seed: `${id}x` }) : ''}
    ${layer(t, A, text(word, { ...wordAt, face: 'display', size }), { seed: `${id}w`, blend: t.name === 'dark' ? 'normal' : t.blend })}
    ${sp.over(W, H)}
    ${rest}
  ${s.close}`;

  return doc({
    w: W, h: H,
    title: word,
    desc: sub,
    defs: `${s.defs}${sp.def}`,
    body,
  });
}

export const heroProfile = (narrow) => ({ t }) => hero({
  t, id: narrow ? 'hpm' : 'hp', narrow,
  word: PROFILE.name,
  left: PROFILE.kicker,
  sub: PROFILE.sub,
  inks: PROFILE.inks,
  motif: 'dot',
  halo: true,
  extra: { ink: PROFILE.inks[2], body: `<circle cx="448.5" cy="421.4" r="76"><animateTransform attributeName="transform" type="rotate" values="0 280 280;-75 280 280;0 280 280" keyTimes="0;.5;1" dur="16s" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1" repeatCount="indefinite"/></circle>` },
});

export const heroOrg = (org, narrow) => ({ t }) => {
  const o = ORGS[org];
  return hero({
    t, id: `h${org.slice(7, 10)}${narrow ? 'm' : ''}`, narrow,
    word: o.word,
    left: org,
    sub: o.sub,
    inks: o.inks,
    motif: o.motif,
  });
};
