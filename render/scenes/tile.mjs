// Project tiles (two-up) and organisation tiles (solid ink blocks).
import { doc, sheet, layer, speckle, star, num, plural, ago, INK } from '../lib/svg.mjs';
import { text, wrap, measure } from '../lib/text.mjs';
import { ART, MOTIF } from './art.mjs';
import { PROFILE } from '../content.mjs';

function clamp(lines, n, face, size, max) {
  if (lines.length <= n) return lines;
  const out = lines.slice(0, n);
  let last = out[n - 1];
  while (measure(`${last}…`, face, size) > max) last = last.replace(/\s*\S+$/, '');
  out[n - 1] = `${last.replace(/[,.:;]$/, '')}…`;
  console.warn(`! text clamped: ${lines.join(' ')}`);
  return out;
}

function facts(d, now) {
  if (!d) return [];
  const out = [];
  if (d.stars > 0) out.push({ star: true, label: num(d.stars) });
  if (d.release) out.push({ label: d.release });
  if (d.downloads >= 50) out.push({ label: `${num(d.downloads)} ${plural(d.downloads, 'загрузка', 'загрузки', 'загрузок')}` });
  if (out.length < 3 && d.pushed) out.push({ label: `обновлён ${ago(d.pushed, now)}` });
  return out.slice(0, 3);
}

function factRow(items, x, y, t, starInk) {
  let cx = x;
  let s = '';
  items.forEach((it, i) => {
    if (i) {
      s += `<circle cx="${cx + 14}" cy="${y - 8}" r="3" fill="${t.muted}"/>`;
      cx += 28;
    }
    if (it.star) {
      s += `<path d="${star(cx + 11, y - 9, 12)}" fill="${starInk}"/>`;
      cx += 30;
    }
    s += text(it.label, { x: cx, y, face: 'bodyMed', size: 26 }, `fill="${t.ink}"`);
    cx += measure(it.label, 'bodyMed', 26);
  });
  return s;
}

export function tile({ t, key, p, d, now }) {
  const W = 800;
  const H = 520;
  const id = `t${key.replace(/[^a-z0-9]/gi, '').slice(0, 6)}`;
  const s = sheet({ w: W, h: H, t, id });
  const [A, B] = p.inks;
  const art = ART[p.art](false);
  const sp = speckle(`${id}-sp`, t.paper, key.length);
  const org = p.repo.split('/')[0];
  let ts = 58;
  while (measure(p.title, 'title', ts) > 400) ts -= 2;
  const lines = clamp(wrap(p.line, 'body', 30, 690), 3, 'body', 30, 690);
  const at = 'translate(498 30) scale(.86)';

  const body = `
  ${s.open}
    ${layer(t, B, `<g transform="${at}">${art.b}</g>`, { seed: `${id}b` })}
    ${layer(t, A, `<g transform="${at}">${art.a}</g>`, { seed: `${id}a` })}
    ${sp.over(W, 320)}
    ${text(`${org} · ${p.kind}`, { x: 56, y: 78, face: 'bodyMed', size: 26 }, `fill="${t.muted}"`)}
    ${text(p.title, { x: 54, y: 166, face: 'title', size: ts }, `fill="${t.ink}"`)}
    ${lines.map((l, i) => text(l, { x: 56, y: 330 + i * 40, face: 'body', size: 30 }, `fill="${t.ink2}"`)).join('')}
    ${factRow(facts(d, now), 56, 476, t, t.tone(A))}
  ${s.close}`;

  return doc({
    w: W, h: H,
    title: `${p.title}: ${p.line}`,
    desc: p.repo,
    defs: `${s.defs}${sp.def}`,
    body,
  });
}

// Blocks print the same in both themes: coloured stock, one ink on top.
const ON = { blue: '#F7F3EA', red: '#FFF6EE', teal: '#F3F1EA', grey: '#1E1C1A', yellow: '#1E1C1A' };

export function block({ t, id, name, word, line, stock, ink, motif }) {
  const W = 800;
  const H = 300;
  const s = sheet({ w: W, h: H, t, id, fill: INK[stock] });
  const m = MOTIF[motif](true);
  const sp = speckle(`${id}-sp`, '#F4F0E8', id.length + 5);
  const fg = ON[stock];
  let ws = 96;
  while (measure(word, 'display', ws) > 470) ws -= 4;
  const at = 'translate(566 -4) scale(.56)';
  const body = `
  ${s.open}
    ${layer(t, INK[ink] ?? ink, `<g transform="${at}">${m.b}${m.a}</g>`, { seed: id, blend: 'multiply' })}
    ${sp.over(W, H)}
    ${text(name, { x: 48, y: 70, face: 'head', size: 26 }, `fill="${fg}"`)}
    ${text(word, { x: 44, y: 196, face: 'display', size: ws }, `fill="${fg}"`)}
    ${text(line, { x: 48, y: 254, face: 'bodyMed', size: 28 }, `fill="${fg}" fill-opacity=".86"`)}
  ${s.close}`;
  return doc({ w: W, h: H, title: `${name}: ${line}`, defs: `${s.defs}${sp.def}`, body });
}

export const orgBlock = (org, o) => ({ t }) => block({
  t, id: `b${org.slice(7, 10)}`, name: org, word: o.word, line: o.short,
  stock: o.inks[0] === 'black' ? 'grey' : o.inks[0],
  ink: o.inks[0] === 'black' ? '#6F6A63' : o.inks[1],
  motif: o.motif,
});

export const profileBlock = ({ t }) => block({
  t, id: 'bme', name: 'профиль', word: PROFILE.name, line: PROFILE.kicker,
  stock: 'yellow', ink: 'pink', motif: 'dot',
});
