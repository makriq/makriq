// Project cards. `half` sits two-up on the personal profile; `wide` stacks
// on organisation pages.
import { doc, panel, star, r, ago, num, plural } from '../lib/svg.mjs';
import { text, wrap, measure } from '../lib/text.mjs';

/** Keep at most n lines; mark the cut with an ellipsis. */
function clamp(lines, n, face, size, max) {
  if (lines.length <= n) return lines;
  const out = lines.slice(0, n);
  let last = out[n - 1];
  while (measure(`${last}…`, face, size) > max) last = last.replace(/\s*\S+$/, '');
  out[n - 1] = `${last.replace(/[,.:;]$/, '')}…`;
  console.warn(`! text clamped: ${lines.join(' ')}`);
  return out;
}
import { ART } from './art.mjs';

const ICON = {
  star: (x, y, c) => `<path d="${star(x + 8, y - 5.5, 8)}" fill="${c}"/>`,
  tag: (x, y, c) => `<path d="M${x} ${y - 12}h8l8 8-7 7-9-9z" stroke="${c}" stroke-width="1.6" stroke-linejoin="round"/><circle cx="${x + 4}" cy="${y - 8}" r="1.4" fill="${c}"/>`,
  down: (x, y, c) => `<path d="M${x + 8} ${y - 14}v11M${x + 3} ${y - 8}l5 5 5-5M${x + 1} ${y + 1}h14" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`,
  clock: (x, y, c) => `<circle cx="${x + 8}" cy="${y - 5.5}" r="7.2" stroke="${c}" stroke-width="1.6"/><path d="M${x + 8} ${y - 9.5}v4.2l2.8 2" stroke="${c}" stroke-width="1.6" stroke-linecap="round"/>`,
};

function stats(d, now) {
  if (!d) return [];
  const out = [];
  if (d.stars > 0) out.push({ icon: 'star', label: num(d.stars) });
  if (d.release) out.push({ icon: 'tag', label: d.release });
  if (d.downloads >= 50) out.push({ icon: 'down', label: `${num(d.downloads)} ${plural(d.downloads, 'загрузка', 'загрузки', 'загрузок')}` });
  if (out.length < 3 && d.pushed) out.push({ icon: 'clock', label: `обновлён ${ago(d.pushed, now)}` });
  return out.slice(0, 3);
}

function statRow(items, x, y, t, a, size) {
  let cx = x;
  let s = '';
  for (const it of items) {
    s += ICON[it.icon](cx, y, a);
    cx += 26;
    s += text(it.label, { x: cx, y, face: 'mono', size }, `fill="${t.ink2}"`);
    cx += measure(it.label, 'mono', size) + 30;
  }
  return s;
}

function arrow(cx, cy, t, a) {
  return `<circle cx="${cx}" cy="${cy}" r="21" stroke="${t.line2}"/>
  <path d="M${cx - 6} ${cy + 6}L${cx + 6} ${cy - 6}M${cx - 3} ${cy - 6}h9v9" stroke="${a}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`;
}

function fitTitle(title, max, size) {
  let s = size;
  while (measure(title, 'display', s) > max && s > 30) s -= 2;
  return s;
}

export function card({ t, key, p, d, now, size = 'half' }) {
  const a = t.accent[p.accent];
  const id = `c${key.replace(/[^a-z0-9]/gi, '').slice(0, 6)}`;
  const art = ART[p.art](t, a, id);
  const org = p.repo.split('/')[0];
  const half = size === 'half';
  const W = half ? 600 : 1200;
  const H = half ? 400 : 330;
  const pan = panel({
    w: W, h: H, t, id: `${id}p`, radius: 26,
    glow: [{ cx: half ? 470 : 960, cy: half ? 110 : 160, r: half ? 260 : 420, color: a, o: t.name === 'dark' ? 0.13 : 0.1 }],
  });

  let body = '';
  const kicker = `${org} · ${p.kind}`;
  const bleed = `<linearGradient id="${id}-fade" x1="0" x2="240" y1="0" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".16" stop-color="#fff"/><stop offset=".84" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="${id}-mask" maskUnits="userSpaceOnUse" x="-20" y="-20" width="280" height="240"><rect x="-20" y="-20" width="280" height="240" fill="url(#${id}-fade)"/></mask>`;
  const artBody = ['toggle', 'call', 'split'].includes(p.art) ? `<g mask="url(#${id}-mask)">${art.body}</g>` : art.body;
  if (half) {
    const ts = fitTitle(p.title, 300, 68);
    const lines = clamp(wrap(p.line, 'sansRegular', 21, 520), 3, 'sansRegular', 21, 520);
    body = `
    ${text(kicker, { x: 40, y: 62, face: 'mono', size: 17 }, `fill="${t.muted}"`)}
    ${text(p.title, { x: 38, y: 148, face: 'display', size: ts }, `fill="${t.ink}"`)}
    <g transform="translate(352 22) scale(.9)">${artBody}</g>
    ${lines.map((l, i) => text(l, { x: 40, y: 246 + i * 31, face: 'sansRegular', size: 21 }, `fill="${t.ink2}"`)).join('')}
    <path d="M40 ${H - 64}H${W - 40}" stroke="${t.line}"/>
    ${statRow(stats(d, now), 40, H - 26, t, a, 17)}
    ${arrow(W - 62, H - 31, t, a)}`;
  } else {
    const ts = fitTitle(p.title, 560, 84);
    const lines = clamp(wrap(p.line, 'sansRegular', 23, 600), 2, 'sansRegular', 23, 600);
    body = `
    ${text(kicker, { x: 48, y: 66, face: 'mono', size: 18 }, `fill="${t.muted}"`)}
    ${text(p.title, { x: 45, y: 158, face: 'display', size: ts }, `fill="${t.ink}"`)}
    ${lines.map((l, i) => text(l, { x: 48, y: 214 + i * 33, face: 'sansRegular', size: 23 }, `fill="${t.ink2}"`)).join('')}
    ${statRow(stats(d, now), 48, H - 34, t, a, 19)}
    <g transform="translate(800 12) scale(1.3)">${artBody}</g>
    <path d="M720 40V${H - 40}" stroke="${t.line}"/>
    ${arrow(W - 58, H - 42, t, a)}`;
  }

  return doc({
    w: W, h: H,
    title: `${p.title}: ${p.line}`,
    desc: `${p.repo}`,
    defs: `${pan.defs}${art.defs ?? ''}${bleed}`,
    css: art.css,
    body: `<g clip-path="${pan.clip}">${pan.under}${body}${pan.over}</g>${pan.border}`,
  });
}
void r;
