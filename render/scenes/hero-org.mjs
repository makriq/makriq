// Organisation headers: same grid as the personal one, own motif and accent.
import { doc, panel, r, num, plural, star } from '../lib/svg.mjs';
import { text, wrap, measure } from '../lib/text.mjs';
import { ORGS, PROJECTS } from '../content.mjs';
import { MOTIFS } from './motifs.mjs';

export function orgFacts(org, data) {
  const o = ORGS[org];
  const keys = o.projects;
  if (!keys.length) return o.foot ? [{ label: o.foot }] : [];
  const stars = keys.reduce((s, k) => s + (data.repos?.[k]?.stars ?? 0), 0);
  const dl = keys.reduce((s, k) => s + (data.repos?.[k]?.downloads ?? 0), 0);
  const out = [{ label: `${keys.length} ${plural(keys.length, 'проект', 'проекта', 'проектов')}` }];
  if (stars) out.push({ star: true, label: num(stars) });
  if (dl) out.push({ label: `${num(dl)} ${plural(dl, 'загрузка', 'загрузки', 'загрузок')}` });
  return out;
}

export function factRow(facts, x, y, t, a, size = 16) {
  let cx = x;
  let s = '';
  facts.forEach((f, i) => {
    if (i) {
      s += `<circle cx="${r(cx + 10)}" cy="${y - size * 0.33}" r="2" fill="${t.faint}"/>`;
      cx += 22;
    }
    if (f.star) {
      s += `<path d="${star(cx + 7, y - size * 0.34, size * 0.48)}" fill="${a}"/>`;
      cx += size + 6;
    }
    s += text(f.label, { x: cx, y, face: 'mono', size }, `fill="${t.ink2}"`);
    cx += measure(f.label, 'mono', size);
  });
  return s;
}

const FADE = { 'makriq-org': [560, 780], 'makriq-fun': [520, 560], 'makriq-nix': [560, 700], 'makriq-archive': [560, 760] };

export function heroOrg(org) {
  return ({ t, data }) => {
    const o = ORGS[org];
    const a = t.accent[o.accent];
    const W = 1200;
    const H = 500;
    const p = `h${org.slice(7, 10)}`;
    const m = MOTIFS[org](t, p);
    const pan = panel({
      w: W, h: H, t, id: p, radius: 30,
      glow: [{ cx: 880, cy: 250, r: 440, color: a, o: t.name === 'dark' ? 0.14 : 0.11 }],
    });
    let ts = 112;
    while (measure(org, 'display', ts) > 560) ts -= 2;
    const sub = wrap(o.sub, 'sansRegular', 21, 500);
    const facts = orgFacts(org, data);
    const defs = `${pan.defs}${m.defs}
    <linearGradient id="${p}-hf" x1="${FADE[org][0]}" x2="${FADE[org][1]}" y1="0" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient>
    <mask id="${p}-hm" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="url(#${p}-hf)"/></mask>`;
    const css = `${m.css}
    .${p}-in { animation: ${p}-in 1.2s cubic-bezier(.2,.7,.2,1) both; }
    @keyframes ${p}-in { from { opacity: 0; transform: translateY(14px); } }`;
    const body = `<g clip-path="${pan.clip}">${pan.under}
      <g mask="url(#${p}-hm)"><g transform="translate(${org === 'makriq-fun' ? 840 : 880} ${org === 'makriq-fun' ? 270 : 250})">${m.body}</g></g>
      <g class="${p}-in">
        <circle cx="70" cy="79" r="5" fill="${a}"/>
        ${text(o.kicker, { x: 86, y: 86, face: 'mono', size: 18 }, `fill="${t.muted}"`)}
      </g>
      <g class="${p}-in" style="animation-delay:.1s">${text(org, { x: 58, y: 206, face: 'display', size: ts }, `fill="${t.ink}"`)}</g>
      <g class="${p}-in" style="animation-delay:.25s">
        ${text(o.tagline, { x: 64, y: 270, face: 'displayLight', size: 36 }, `fill="${t.ink}"`)}
        ${sub.map((l, i) => text(l, { x: 64, y: 318 + i * 30, face: 'sansRegular', size: 20 }, `fill="${t.ink2}"`)).join('')}
      </g>
      <g class="${p}-in" style="animation-delay:.4s">
        <path d="M64 ${H - 78}H520" stroke="${t.line}"/>
        ${factRow(facts, 64, H - 42, t, a, 18)}
      </g>
      ${pan.over}</g>${pan.border}`;
    return doc({ w: W, h: H, title: `${org}: ${o.tagline}`, desc: o.sub, defs, css, body });
  };
}
