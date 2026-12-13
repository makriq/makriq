// Organisation tabs, the year ring, section labels and the footer.
import { doc, panel, r, num, plural, ruDate, RU_MONTHS_SHORT } from '../lib/svg.mjs';
import { text, measure } from '../lib/text.mjs';
import { ORGS, NIX_SPEC } from '../content.mjs';
import { MOTIFS } from './motifs.mjs';
import { orgFacts, factRow } from './hero-org.mjs';

// ── Tabs: one small card per organisation ─────────────────────────────────
export function tab(org) {
  return ({ t, data }) => {
    const o = ORGS[org];
    const a = t.accent[o.accent];
    const W = 400;
    const H = 300;
    const p = `t${org.slice(7, 10)}`;
    const m = MOTIFS[org](t, p, { scale: { 'makriq-fun': 0.4, 'makriq-archive': 0.52 }[org] ?? 0.36 });
    const pan = panel({ w: W, h: H, t, id: p, radius: 24, glow: [{ cx: 290, cy: 110, r: 240, color: a, o: t.name === 'dark' ? 0.16 : 0.12 }] });
    let ts = 46;
    while (measure(org, 'display', ts) > W - 64) ts -= 2;
    const facts = orgFacts(org, data);
    const pos = { 'makriq-org': [270, 112], 'makriq-fun': [270, 120], 'makriq-nix': [290, 108], 'makriq-archive': [262, 22] }[org];
    const defs = `${pan.defs}${m.defs}
    <linearGradient id="${p}-tf" x1="120" x2="200" y1="0" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient>
    <mask id="${p}-tm" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="url(#${p}-tf)"/></mask>`;
    const body = `<g clip-path="${pan.clip}">${pan.under}
      <g mask="url(#${p}-tm)"><g transform="translate(${pos[0]} ${pos[1]})">${m.body}</g></g>
      <circle cx="34" cy="44" r="4.5" fill="${a}"/>
      ${text(o.kicker, { x: 48, y: 49.5, face: 'mono', size: 15 }, `fill="${t.muted}"`)}
      ${text(org, { x: 30, y: 226, face: 'display', size: ts }, `fill="${t.ink}"`)}
      ${factRow(facts.length ? facts : [{ label: o.foot }], 32, 266, t, a, 14)}
      ${pan.over}</g>${pan.border}`;
    return doc({ w: W, h: H, title: `${org}: ${o.tagline}`, desc: o.sub, defs, css: m.css, body });
  };
}

// ── The year as a ring ────────────────────────────────────────────────────
function streaks(days) {
  let best = 0;
  let cur = 0;
  for (const d of days) {
    cur = d.n > 0 ? cur + 1 : 0;
    best = Math.max(best, cur);
  }
  // Current streak: count back from the last day; today may still be empty.
  let now = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].n > 0) now++;
    else if (i === days.length - 1) continue;
    else break;
  }
  return { best, now };
}

const WEEKDAYS = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];

export function year({ t, data }) {
  const W = 1200;
  const H = 600;
  const a = t.accent.ember;
  const cal = data.calendar ?? { total: 0, days: [] };
  const days = cal.days.slice(-365);
  const max = Math.max(1, ...days.map((d) => d.n));
  const cx = 316;
  const cy = 300;
  const r0 = 132;
  const span = 120;
  const pan = panel({ w: W, h: H, t, id: 'yr', radius: 30, glow: [{ cx, cy, r: 360, color: a, o: t.name === 'dark' ? 0.12 : 0.1 }] });

  let bars = '';
  let css = `
  .yr-b { stroke-dasharray: 1; animation: yr-b .9s cubic-bezier(.2,.7,.2,1) both; }
  @keyframes yr-b { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
  .yr-in { animation: yr-in 1.2s ease-out both; }
  @keyframes yr-in { from { opacity: 0; } }
  .yr-now { transform-box: fill-box; transform-origin: center; animation: yr-now 2s ease-in-out infinite; }
  @keyframes yr-now { 50% { transform: scale(1.8); opacity: .3; } }`;
  const n = days.length || 1;
  let peak = null;
  days.forEach((d, i) => {
    const th = -Math.PI / 2 + (i / n) * Math.PI * 2;
    const cos = Math.cos(th);
    const sin = Math.sin(th);
    if (!peak || d.n > peak.n) peak = { ...d, th };
    const delay = r(0.2 + (i / n) * 1.6, 2);
    if (d.n === 0) {
      bars += `<circle cx="${r(cx + (r0 + 4) * cos)}" cy="${r(cy + (r0 + 4) * sin)}" r="1.1" fill="${t.faint}"/>`;
      return;
    }
    const len = 8 + span * Math.sqrt(d.n / max);
    const o = 0.35 + 0.65 * Math.sqrt(d.n / max);
    bars += `<line class="yr-b" pathLength="1" x1="${r(cx + r0 * cos)}" y1="${r(cy + r0 * sin)}" x2="${r(cx + (r0 + len) * cos)}" y2="${r(cy + (r0 + len) * sin)}" stroke="${a}" stroke-opacity="${r(o, 2)}" style="animation-delay:${delay}s"/>`;
  });

  // Month ticks and names inside the ring.
  let months = '';
  days.forEach((d, i) => {
    if (!d.date.endsWith('-01')) return;
    const th = -Math.PI / 2 + (i / n) * Math.PI * 2;
    const m = Number(d.date.slice(5, 7)) - 1;
    months += `<line x1="${r(cx + (r0 - 8) * Math.cos(th))}" y1="${r(cy + (r0 - 8) * Math.sin(th))}" x2="${r(cx + (r0 - 2) * Math.cos(th))}" y2="${r(cy + (r0 - 2) * Math.sin(th))}" stroke="${t.muted}"/>`;
    const mid = th + (Math.PI * 2 * 15) / 365;
    const lr = r0 - 24;
    months += text(RU_MONTHS_SHORT[m], { x: cx + lr * Math.cos(mid), y: cy + lr * Math.sin(mid) + 4.5, face: 'mono', size: 14, anchor: 'middle' }, `fill="${t.muted}"`);
  });

  const last = days[days.length - 1];
  const thEnd = -Math.PI / 2 + ((n - 1) / n) * Math.PI * 2;
  const st = streaks(days);
  const active = days.filter((d) => d.n > 0).length;
  const byWd = Array(7).fill(0);
  days.forEach((d) => (byWd[d.wd ?? new Date(d.date).getUTCDay()] += d.n));
  const fav = byWd.indexOf(Math.max(...byWd));

  const total = num(cal.total, ' ');
  const stats = [
    { big: `${st.best}`, label: `${plural(st.best, 'день', 'дня', 'дней')} подряд — самая длинная серия` },
    { big: `${peak?.n ?? 0}`, label: peak ? `${plural(peak.n, 'вклад', 'вклада', 'вкладов')} ${ruDate(peak.date).replace(/ \d{4}$/, '')} — рекорд за один день` : 'рекорд за один день' },
    { big: `${active}`, label: `${plural(active, 'день', 'дня', 'дней')} из ${n} с коммитами` },
    { big: WEEKDAYS[fav], label: 'самый рабочий день недели', word: true },
  ];
  const col = [652, 932];
  const statG = stats.map((s, i) => {
    const x = col[i % 2];
    const y = 300 + Math.floor(i / 2) * 150;
    const lines = s.label.split(' — ');
    return `<g class="yr-in" style="animation-delay:${r(0.6 + i * 0.15, 2)}s">
      <path d="M${x} ${y - 66}h232" stroke="${t.line}"/>
      ${text(s.big, { x: x - 2, y: y, face: 'display', size: s.word ? 46 : 58 }, `fill="${t.ink}"`)}
      ${(lines.length > 1 ? lines : wrapTwo(s.label)).map((l, k) => text(l, { x, y: y + 36 + k * 25, face: 'sansRegular', size: 19 }, `fill="${t.ink2}"`)).join('')}
    </g>`;
  }).join('');

  const body = `<g clip-path="${pan.clip}">${pan.under}
    <circle cx="${cx}" cy="${cy}" r="${r0}" stroke="${t.line}"/>
    <circle cx="${cx}" cy="${cy}" r="${r0 + span + 14}" stroke="${t.line}" stroke-dasharray="2 6"/>
    <g stroke-width="2.4" stroke-linecap="round">${bars}</g>
    ${months}
    <circle class="yr-now" cx="${r(cx + (r0 + 4) * Math.cos(thEnd))}" cy="${r(cy + (r0 + 4) * Math.sin(thEnd))}" r="4" fill="${a}"/>
    ${text(total, { x: cx, y: cy + 12, face: 'display', size: 64, anchor: 'middle' }, `fill="${t.ink}"`)}
    ${text(`${plural(cal.total, 'вклад', 'вклада', 'вкладов')} за год`, { x: cx, y: cy + 42, face: 'mono', size: 14, anchor: 'middle' }, `fill="${t.muted}"`)}
    ${text('Год в коммитах', { x: 652, y: 92, face: 'mono', size: 17 }, `fill="${t.muted}"`)}
    ${text('Каждый луч — один день.', { x: 650, y: 150, face: 'displayLight', size: 40 }, `fill="${t.ink}"`)}
    ${statG}
    ${pan.over}</g>${pan.border}`;
  void last;
  return doc({
    w: W, h: H,
    title: `${cal.total} ${plural(cal.total, 'вклад', 'вклада', 'вкладов')} на GitHub за год`,
    desc: `Каждый день года как луч на кольце. Самая длинная серия: ${st.best}. Рекордный день: ${peak?.n ?? 0}.`,
    defs: pan.defs, css, body,
  });
}

function wrapTwo(s) {
  const w = s.split(' ');
  if (measure(s, 'sansRegular', 19) <= 240) return [s];
  let best = 1;
  for (let i = 1; i < w.length; i++) if (measure(w.slice(0, i).join(' '), 'sansRegular', 19) <= 240) best = i;
  return [w.slice(0, best).join(' '), w.slice(best).join(' ')];
}

// ── Section labels ────────────────────────────────────────────────────────
export function label(no, title, note = '') {
  return ({ t }) => {
    const W = 1200;
    const H = 110;
    const a = t.accent.ember;
    const tw = measure(title, 'display', 46);
    const body = `
    ${text(no, { x: 4, y: 72, face: 'mono', size: 17 }, `fill="${a}"`)}
    ${text(title, { x: 44, y: 76, face: 'display', size: 46 }, `fill="${t.ink}"`)}
    <path d="M${r(44 + tw + 24)} 68H${note ? W - measure(note, 'mono', 17) - 28 : W}" stroke="${t.line2}"/>
    ${note ? text(note, { x: W, y: 72, face: 'mono', size: 17, anchor: 'end' }, `fill="${t.muted}"`) : ''}`;
    return doc({ w: W, h: H, title, defs: '', css: '', body });
  };
}

// ── Footer ────────────────────────────────────────────────────────────────
export function footer({ t, data }) {
  const W = 1200;
  const H = 100;
  const a = t.accent.ember;
  const when = ruDate(data.at ?? new Date().toISOString());
  const body = `
    <path d="M0 24H${W}" stroke="${t.line}"/>
    <circle cx="6" cy="66" r="4" fill="${a}"/>
    ${text(`обновлено ${when}`, { x: 22, y: 71, face: 'mono', size: 17 }, `fill="${t.muted}"`)}
    ${text('нарисовано кодом · обновляется каждое утро', { x: W, y: 71, face: 'mono', size: 17, anchor: 'end' }, `fill="${t.muted}"`)}`;
  return doc({ w: W, h: H, title: `Обновлено ${when}`, defs: '', css: '', body });
}

// ── makriq-nix spec sheet ─────────────────────────────────────────────────
export function spec({ t }) {
  const W = 1200;
  const rowH = 62;
  const top = 132;
  const H = top + NIX_SPEC.length * rowH + 40;
  const a = t.accent.ice;
  const pan = panel({ w: W, h: H, t, id: 'sp', radius: 30, glow: [{ cx: 1100, cy: 0, r: 520, color: a, o: t.name === 'dark' ? 0.1 : 0.08 }] });
  const rows = NIX_SPEC.map(([k, ...vs], i) => {
    const y = top + i * rowH;
    let x = 380;
    const vals = vs.map((v, j) => {
      const s = (j ? '<circle cx="' + (x - 22) + '" cy="' + (y + 33) + '" r="2.5" fill="' + t.faint + '"/>' : '') + text(v, { x, y: y + 40, face: 'sansRegular', size: 22 }, 'fill="' + t.ink + '"');
      x += measure(v, 'sansRegular', 22) + 44;
      return s;
    }).join('');
    return '<g class="sp-in" style="animation-delay:' + r(0.1 + i * 0.08, 2) + 's"><path d="M64 ' + y + 'H' + (W - 64) + '" stroke="' + t.line + '"/>' +
      text(k, { x: 64, y: y + 39, face: 'mono', size: 18 }, 'fill="' + t.muted + '"') + vals + '</g>';
  }).join('');
  const css = '.sp-in { animation: sp-in .9s cubic-bezier(.2,.7,.2,1) both; } @keyframes sp-in { from { opacity: 0; transform: translateX(-10px); } }';
  const body = '<g clip-path="' + pan.clip + '">' + pan.under +
    '<circle cx="70" cy="66" r="5" fill="' + a + '"/>' +
    text('Состав', { x: 86, y: 73, face: 'mono', size: 18 }, 'fill="' + t.muted + '"') +
    text('Из чего собраны машины', { x: 380, y: 76, face: 'displayLight', size: 40 }, 'fill="' + t.ink + '"') +
    rows + '<path d="M64 ' + (top + NIX_SPEC.length * rowH) + 'H' + (W - 64) + '" stroke="' + t.line + '"/>' + pan.over + '</g>' + pan.border;
  return doc({ w: W, h: H, title: 'Из чего собраны машины', desc: NIX_SPEC.map((r) => r.join(': ')).join('; '), defs: pan.defs, css, body });
}

// ── Tab for the personal profile (used on organisation pages) ─────────────
export function tabProfile({ t, data }) {
  const W = 400;
  const H = 300;
  const a = t.accent.ember;
  const pan = panel({ w: W, h: H, t, id: 'tme', radius: 24, glow: [{ cx: 280, cy: 112, r: 240, color: a, o: t.name === 'dark' ? 0.16 : 0.12 }] });
  const cal = data.calendar ?? { total: 0, days: [] };
  const days = cal.days.slice(-365);
  const max = Math.max(1, ...days.map((d) => d.n));
  const cx = 284;
  const cy = 112;
  const r0 = 40;
  let bars = '';
  days.forEach((d, i) => {
    if (!d.n) return;
    const th = -Math.PI / 2 + (i / days.length) * Math.PI * 2;
    const len = 4 + 52 * Math.sqrt(d.n / max);
    bars += `<line class="tme-b" pathLength="1" x1="${r(cx + r0 * Math.cos(th))}" y1="${r(cy + r0 * Math.sin(th))}" x2="${r(cx + (r0 + len) * Math.cos(th))}" y2="${r(cy + (r0 + len) * Math.sin(th))}" stroke-opacity="${r(0.35 + 0.65 * Math.sqrt(d.n / max), 2)}" style="animation-delay:${r(0.2 + (i / days.length) * 1.4, 2)}s"/>`;
  });
  const css = `.tme-b { stroke-dasharray: 1; animation: tme-b .9s cubic-bezier(.2,.7,.2,1) both; } @keyframes tme-b { from { stroke-dashoffset: 1; } }`;
  const body = `<g clip-path="${pan.clip}">${pan.under}
    <circle cx="${cx}" cy="${cy}" r="${r0}" stroke="${t.line2}"/>
    <g stroke="${a}" stroke-width="1.6" stroke-linecap="round">${bars}</g>
    <circle cx="${cx}" cy="${cy}" r="5" fill="${a}"/>
    <circle cx="34" cy="44" r="4.5" fill="${a}"/>
    ${text('Автор', { x: 48, y: 49.5, face: 'mono', size: 15 }, `fill="${t.muted}"`)}
    ${text('makriq', { x: 30, y: 226, face: 'display', size: 46 }, `fill="${t.ink}"`)}
    ${factRow([{ label: `${num(cal.total)} ${plural(cal.total, 'вклад', 'вклада', 'вкладов')} за год` }], 32, 266, t, a, 14)}
    ${pan.over}</g>${pan.border}`;
  return doc({ w: W, h: H, title: 'makriq: личный профиль', desc: 'Автор всех организаций.', defs: pan.defs, css, body });
}
