// The personal header: a smart speaker in exploded view, the way it looks
// on the bench halfway through being opened.
import { doc, panel, r } from '../lib/svg.mjs';
import { text, glyphs, wrap, measure } from '../lib/text.mjs';
import { PROFILE } from '../content.mjs';

const K = 0.44; // ellipse squash: how far we look down on the device

function cyl(cx, yb, R, h, { side, top, stroke, sw = 1.2 }) {
  const ry = R * K;
  const yt = yb - h;
  return `<path d="M${cx - R} ${yt}V${yb}A${R} ${r(ry)} 0 0 0 ${cx + R} ${yb}V${yt}A${R} ${r(ry)} 0 0 1 ${cx - R} ${yt}Z" fill="${side}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>
  <ellipse cx="${cx}" cy="${yt}" rx="${R}" ry="${r(ry)}" fill="${top}" stroke="${stroke}" stroke-width="${sw}"/>`;
}

const ell = (cx, cy, R, attrs) => `<ellipse cx="${cx}" cy="${r(cy)}" rx="${R}" ry="${r(R * K)}" ${attrs}/>`;

function isoBox(cx, cy, w, d, h, { top, left, right, stroke }) {
  // A small chip sitting on the board. w along +x screen-right, d along depth.
  const ax = w / 2;
  const ay = (w / 2) * K;
  const bx = d / 2;
  const by = (d / 2) * K;
  const T = [[cx - ax + bx, cy - ay - by], [cx + ax + bx, cy + ay - by], [cx + ax - bx, cy + ay + by], [cx - ax - bx, cy - ay + by]];
  const up = (p) => [p[0], p[1] - h];
  const Tu = T.map(up);
  const pts = (a) => a.map((p) => `${r(p[0])} ${r(p[1])}`).join('L');
  return `<path d="M${pts([T[3], T[2], Tu[2], Tu[3]])}Z" fill="${left}" stroke="${stroke}" stroke-width=".8"/>
  <path d="M${pts([T[2], T[1], Tu[1], Tu[2]])}Z" fill="${right}" stroke="${stroke}" stroke-width=".8"/>
  <path d="M${pts(Tu)}Z" fill="${top}" stroke="${stroke}" stroke-width=".8"/>`;
}

export function heroProfile({ t, data }) {
  const W = 1200;
  const H = 584;
  const a = t.accent.ember;
  const dark = t.name === 'dark';
  const cx = 846;
  const base = 504;
  const ink = t.ink2;
  const side = dark ? '#1A1C21' : '#ECE6DA';
  const topc = dark ? '#22252B' : '#F8F4EC';
  const pan = panel({
    w: W, h: H, t, id: 'hp', radius: 30,
    glow: [
      { cx, cy: 300, r: 420, color: a, o: dark ? 0.16 : 0.13 },
      { cx: 120, cy: 40, r: 520, color: t.accent.cobalt, o: dark ? 0.07 : 0.05 },
    ],
  });

  // Exploded layers: z is the height above the base in the exploded view,
  // z0 where the layer sits when the speaker is closed.
  const L = [
    { key: 'base', z: 0, z0: 0 },
    { key: 'driver', z: 112, z0: 10 },
    { key: 'board', z: 208, z0: 28 },
    { key: 'cap', z: 290, z0: 36 },
  ];
  const y = (z) => base - z;

  // Base: a shallow bowl.
  const baseG = `${cyl(cx, y(0), 124, 40, { side, top: topc, stroke: ink })}
    ${ell(cx, y(40), 110, `fill="${dark ? '#121418' : '#E4DCCD'}" stroke="${ink}" stroke-width=".8"`)}
    <path d="M${cx - 124} ${y(14)}A124 ${r(124 * K)} 0 0 0 ${cx + 124} ${y(14)}" stroke="${ink}" stroke-width=".7" opacity=".5"/>
    ${[...Array(9)].map((_, i) => {
      const x = cx - 80 + i * 20;
      return `<rect x="${x - 4}" y="${r(y(30) + Math.sqrt(Math.max(0, 1 - ((x - cx) / 124) ** 2)) * 124 * K - 4)}" width="8" height="3" rx="1.5" fill="${ink}" opacity=".35"/>`;
    }).join('')}`;

  // Driver: magnet, frame, cone.
  const zD = 112;
  const driverG = `${cyl(cx, y(zD), 42, 26, { side: dark ? '#2A2D34' : '#D9D1C2', top: dark ? '#30343C' : '#E5DED0', stroke: ink })}
    ${cyl(cx, y(zD + 26), 88, 8, { side, top: topc, stroke: ink })}
    ${ell(cx, y(zD + 34), 76, `fill="${dark ? '#16181C' : '#EFE9DE'}" stroke="${ink}" stroke-width="1"`)}
    ${ell(cx, y(zD + 32), 58, `stroke="${ink}" stroke-width=".8" opacity=".7"`)}
    ${ell(cx, y(zD + 30), 40, `stroke="${ink}" stroke-width=".8" opacity=".6"`)}
    ${ell(cx, y(zD + 31), 20, `fill="${dark ? '#2A2D34' : '#DED6C7'}" stroke="${ink}" stroke-width="1"`)}`;

  // Board: the brains, with the chip that got rooted.
  const zB = 208;
  const by = y(zB + 6);
  const pcb = dark ? '#1C2A24' : '#DDE8DF';
  let traces = '';
  const tr = [
    [[-70, 4], [-30, 4], [-14, -6]], [[60, -14], [24, -14], [10, -4]], [[-40, 26], [-6, 26], [6, 8]],
    [[30, 30], [50, 18], [84, 18]], [[-90, -12], [-60, -12], [-46, -22]], [[0, -36], [20, -36], [40, -26]],
  ];
  for (const seg of tr) traces += `<path d="M${seg.map(([px, py]) => `${r(cx + px)} ${r(by + py * 0.9)}`).join('L')}" stroke="${a}" stroke-width="1" opacity=".55" stroke-linecap="round"/>`;
  const boardG = `${cyl(cx, y(zB), 114, 6, { side: dark ? '#17221E' : '#CCDCD0', top: pcb, stroke: ink })}
    <g clip-path="url(#hp-board)">${traces}</g>
    ${[0, 1, 2, 3, 4, 5].map((i) => {
      const ang = (i / 6) * Math.PI * 2 + 0.3;
      return `<circle cx="${r(cx + 98 * Math.cos(ang))}" cy="${r(by + 98 * K * Math.sin(ang))}" r="3.2" fill="${t.bg}" stroke="${ink}" stroke-width=".8"/>`;
    }).join('')}
    <ellipse cx="${cx + 2}" cy="${by - 2}" rx="34" ry="16" fill="${a}" opacity=".5" filter="url(#hp-glow)" class="hp-soc"/>
    ${isoBox(cx + 2, by + 2, 34, 34, 7, { top: a, left: dark ? '#7A5630' : '#9A5A1C', right: dark ? '#9C6E3D' : '#B8691B', stroke: ink })}
    ${isoBox(cx - 54, by + 8, 22, 14, 5, { top: dark ? '#3A3E46' : '#F4F0E8', left: side, right: topc, stroke: ink })}
    ${isoBox(cx + 58, by - 6, 18, 18, 5, { top: dark ? '#3A3E46' : '#F4F0E8', left: side, right: topc, stroke: ink })}
    ${isoBox(cx - 18, by - 30, 26, 10, 4, { top: dark ? '#3A3E46' : '#F4F0E8', left: side, right: topc, stroke: ink })}`;

  // Cap: fabric top with the LED ring.
  const zC = 290;
  const capTop = y(zC + 30);
  let fabric = '';
  for (let yy = capTop - 60; yy <= capTop + 60; yy += 6.5) {
    for (let xx = cx - 130; xx <= cx + 130; xx += 9) {
      const off = ((yy - capTop) / 6.5) % 2 ? 4.5 : 0;
      fabric += `<circle cx="${r(xx + off)}" cy="${r(yy)}" r="1.1"/>`;
    }
  }
  const capG = `${cyl(cx, y(zC), 124, 30, { side, top: topc, stroke: ink })}
    <g clip-path="url(#hp-fabric)" fill="${t.muted}" opacity=".45">${fabric}</g>
    ${ell(cx, capTop, 108, `stroke="${t.line2}" stroke-width="5"`)}
    ${ell(cx, capTop, 108, `stroke="${a}" stroke-width="5" stroke-linecap="round" pathLength="100" stroke-dasharray="26 74" filter="url(#hp-glow)" class="hp-led"`)}
    ${ell(cx, capTop, 108, `stroke="${a}" stroke-width="3.2" stroke-linecap="round" pathLength="100" stroke-dasharray="26 74" class="hp-led"`)}`;

  const groups = { base: baseG, driver: driverG, board: boardG, cap: capG };

  // Assembly guides.
  const guides = `
    <g stroke="${t.muted}" stroke-width="1" stroke-dasharray="3 6" opacity=".55">
      <path d="M${cx} ${y(zC + 30) - 70}V${y(0) + 70}"/>
      <path d="M${cx - 124} ${y(40)}V${y(zC)}"/>
      <path d="M${cx + 124} ${y(40)}V${y(zC)}"/>
    </g>`;

  // Callouts, one per layer.
  const rel = data.repos?.['petrovich-assistant']?.release;
  const callouts = [
    { z: zC + 30, dy: -10, from: [cx + 112, y(zC + 30) + 10], label: 'LED-кольцо', sub: 'микрофоны · ткань' },
    { z: zB + 6, dy: 0, from: [cx + 70, by - 4], label: 'плата · root', sub: rel ? `Петрович ${rel}` : 'Петрович' },
    { z: zD + 34, dy: 0, from: [cx + 76, y(zD + 34)], label: 'динамик', sub: 'Станция Мини 2' },
    { z: 20, dy: 0, from: [cx + 124, y(20)], label: 'корпус', sub: 'открыт без следов' },
  ];
  const lx = 1012;
  const callG = callouts.map((c, i) => {
    const [fx, fy] = c.from;
    const ly = fy + c.dy;
    return `<g class="hp-call" style="animation-delay:${r(1.6 + i * 0.12, 2)}s">
      <circle cx="${fx}" cy="${r(fy)}" r="3" fill="${a}"/>
      <path d="M${fx} ${r(fy)}L${fx + 14} ${r(ly)}H${lx - 8}" stroke="${t.muted}" stroke-width="1"/>
      ${text(c.label, { x: lx, y: ly + 5, face: 'monoMedium', size: 17 }, `fill="${t.ink}"`)}
      ${text(c.sub, { x: lx, y: ly + 28, face: 'mono', size: 14 }, `fill="${t.muted}"`)}
    </g>`;
  }).join('');

  // Left column: words.
  const name = glyphs(PROFILE.name, { x: 58, y: 248, face: 'display', size: 164 });
  const nameG = name.glyphs.map((g, i) => `<path class="hp-ch" style="animation-delay:${r(0.15 + i * 0.07, 2)}s" d="${g.d}" fill="${t.ink}"/>`).join('');
  const dotX = 58 + name.width + 14;
  const sub = wrap(PROFILE.sub, 'sansRegular', 21, 500);
  let chipX = 64;
  const chips = PROFILE.stack.map((s) => {
    const w = measure(s, 'mono', 16) + 30;
    const out = `<rect x="${chipX}" y="${H - 92}" width="${r(w)}" height="34" rx="17" stroke="${t.line2}" fill="${t.bg}" fill-opacity=".4"/>
      ${text(s, { x: chipX + 15, y: H - 70, face: 'mono', size: 16 }, `fill="${t.ink2}"`)}`;
    chipX += w + 10;
    return out;
  }).join('');

  // Engineering-paper dots behind the device.
  let grid = '';
  for (let gy = 40; gy < H; gy += 24) for (let gx = 600; gx < W; gx += 24) grid += `<circle cx="${gx}" cy="${gy}" r="1"/>`;

  const css = `
  .hp-x { animation: hp-x 2s cubic-bezier(.16,.84,.24,1) both; }
  .hp-f { animation: hp-f 7s ease-in-out infinite; }
  @keyframes hp-f { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }
  .hp-led { animation: hp-led 4s linear infinite; }
  @keyframes hp-led { to { stroke-dashoffset: -100; } }
  .hp-soc { animation: hp-soc 2.4s ease-in-out infinite alternate; }
  @keyframes hp-soc { from { opacity: .25; } to { opacity: .7; } }
  .hp-ch { animation: hp-ch 1.1s cubic-bezier(.2,.7,.2,1) both; }
  @keyframes hp-ch { from { opacity: 0; transform: translateY(18px); } }
  .hp-fade { animation: hp-fade 1.2s ease-out both; }
  @keyframes hp-fade { from { opacity: 0; } }
  .hp-call { animation: hp-fade .8s ease-out both; }
  .hp-dot { transform-box: fill-box; transform-origin: center; animation: hp-dot 2.4s ease-in-out infinite; }
  @keyframes hp-dot { 0%, 100% { transform: scale(1); } 50% { transform: scale(.6); } }
  ${L.map((l, i) => `.hp-x${i} { animation-name: hp-x${i}; } @keyframes hp-x${i} { 0%, 15% { transform: translateY(${l.z - l.z0}px); } }`).join('\n  ')}`;

  const layers = L.map((l, i) => `<g class="hp-x hp-x${i}"><g class="hp-f" style="animation-delay:${r(-i * 1.3, 2)}s">${groups[l.key]}</g></g>`).join('');

  const capTopY = y(zC + 30);
  const defs = `${pan.defs}
  <filter id="hp-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
  <clipPath id="hp-fabric"><ellipse cx="${cx}" cy="${capTopY}" rx="102" ry="${r(102 * K)}"/></clipPath>
  <clipPath id="hp-board"><ellipse cx="${cx}" cy="${by}" rx="110" ry="${r(110 * K)}"/></clipPath>
  <radialGradient id="hp-gridfade" cx="${cx}" cy="290" r="360" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  <mask id="hp-gridmask"><rect width="${W}" height="${H}" fill="url(#hp-gridfade)"/></mask>`;

  const body = `<g clip-path="${pan.clip}">${pan.under}
    <g fill="${t.line2}" mask="url(#hp-gridmask)" opacity=".8">${grid}</g>
    <g class="hp-fade" style="animation-delay:.9s">${guides}</g>
    ${layers}
    ${callG}
    ${text(PROFILE.kicker, { x: 64, y: 84, face: 'mono', size: 17 }, `fill="${t.muted}" class="hp-fade"`)}
    ${nameG}
    <circle class="hp-dot" cx="${r(dotX)}" cy="236" r="9" fill="${a}"/>
    <g class="hp-fade" style="animation-delay:.6s">
      ${text(PROFILE.tagline, { x: 64, y: 346, face: 'displayLight', size: 38 }, `fill="${t.ink}"`)}
      ${sub.map((l, i) => text(l, { x: 64, y: 396 + i * 31, face: 'sansRegular', size: 21 }, `fill="${t.ink2}"`)).join('')}
      ${chips}
    </g>
    ${pan.over}</g>${pan.border}`;

  return doc({
    w: W, h: H,
    title: `${PROFILE.name}: ${PROFILE.tagline}`,
    desc: `${PROFILE.sub} Иллюстрация: умная колонка в разнесённом виде.`,
    defs, css, body,
  });
}
