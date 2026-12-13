// One generative motif per organisation. Each draws around a local origin
// (0, 0) in roughly a 640×480 field and returns { css, defs, body }. `p` is a
// prefix that keeps ids and classes unique inside one SVG.
import { r, smooth, rng } from '../lib/svg.mjs';

// ── makriq-org: streamlines of a flow around an obstacle ───────────────────
export function routes(t, p, { scale = 1 } = {}) {
  const a = t.accent.sea;
  const R = 74;
  const psi = (x, y) => y * (1 - (R * R) / (x * x + y * y));
  const line = (p0) => {
    const pts = [];
    for (let x = -380; x <= 340; x += 12) {
      const sgn = Math.sign(p0) || 1;
      const target = Math.abs(p0);
      let lo = Math.sqrt(Math.max(0, R * R - x * x)) + 0.01;
      let hi = target + R + 40;
      for (let i = 0; i < 40; i++) {
        const mid = (lo + hi) / 2;
        if (psi(x, mid) < target) lo = mid;
        else hi = mid;
      }
      pts.push([x, sgn * (lo + hi) / 2]);
    }
    return pts;
  };
  const values = [];
  for (let k = 1; k <= 13; k++) {
    const v = 3 + 2.6 * k ** 1.62;
    values.push(v, -v);
  }
  values.sort((x, y) => Math.abs(x) - Math.abs(y));
  const hot = new Set([1, 4, 7, 10, 15]);
  let lines = '';
  let css = `
  .${p}-pk { animation: ${p}-go 5s linear infinite; }
  @keyframes ${p}-go { from { offset-distance: 0%; } to { offset-distance: 100%; } }
  .${p}-hot { stroke-dasharray: 1 9; animation: ${p}-dash 1.4s linear infinite; }
  @keyframes ${p}-dash { to { stroke-dashoffset: -20; } }`;
  let dots = '';
  values.forEach((v, i) => {
    const d = smooth(line(v));
    const o = Math.max(0.18, 0.75 - Math.abs(v) / 260);
    lines += `<path d="${d}" stroke="${t.ink2}" stroke-opacity="${r(o * 0.55, 2)}" stroke-width="1.1"/>`;
    if (hot.has(i)) {
      lines += `<path d="${d}" stroke="${a}" stroke-width="1.6" stroke-opacity=".9"/>`;
      const dur = 4 + (i % 3) * 0.9;
      css += `\n  .${p}-l${i} { offset-path: path('${d}'); }`;
      for (let k = 0; k < 3; k++) {
        dots += `<circle class="${p}-pk ${p}-l${i}" r="3.4" fill="${a}" style="animation-duration:${r(dur, 1)}s;animation-delay:${r(-k * dur / 3 - i * 0.37, 2)}s"/>`;
      }
    }
  });
  const hatch = [];
  for (let k = -R * 2; k <= R * 2; k += 9) hatch.push(`M${k - R} ${-R}L${k + R} ${R}`);
  const body = `
  <g transform="scale(${scale})">
    ${lines}
    ${dots}
    <circle r="${R + 10}" fill="${a}" opacity=".08"/>
    <circle r="${R - 4}" fill="${t.bg2}" stroke="${t.line2}"/>
    <g clip-path="url(#${p}-cc)" stroke="${t.line2}" stroke-width="1.2"><path d="${hatch.join('')}"/></g>
    <circle r="${R - 4}" stroke="${t.ink2}" stroke-opacity=".6" stroke-width="1.2"/>
    <circle r="${R + 10}" stroke="${a}" stroke-opacity=".5" stroke-dasharray="2 6"/>
  </g>`;
  const defs = `<clipPath id="${p}-cc"><circle r="${R - 4}"/></clipPath>`;
  return { css, defs, body };
}

// ── makriq-fun: a hanging mobile ───────────────────────────────────────────
export function mobile(t, p, { scale = 1 } = {}) {
  const A = t.accent;
  const ink = t.ink;
  const blob = (cx, cy, rx, ry, rot, seed, fill) => {
    const g = rng(seed);
    const pts = [];
    const n = 9;
    for (let i = 0; i < n; i++) {
      const th = (i / n) * Math.PI * 2;
      const k = 0.86 + g() * 0.28;
      const x = Math.cos(th) * rx * k;
      const y = Math.sin(th) * ry * k;
      pts.push([cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]);
    }
    return `<path d="${smooth(pts, true)}" fill="${fill}"/>`;
  };
  const wire = (x1, y1, x2, y2, sag = 6) => `<path d="M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + sag} ${x2} ${y2}" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>`;
  const str = (x, y1, y2) => `<path d="M${x} ${y1}V${y2}" stroke="${ink}" stroke-width="1.2"/>`;
  const knot = (x, y) => `<circle cx="${x}" cy="${y}" r="3" fill="${ink}"/>`;
  // Pivots in local coordinates.
  const P0 = [0, -150];
  const P1 = [150, -96];
  const P2 = [236, -30];
  const tree = `
  <g class="${p}-a0">
    ${str(0, -260, P0[1])}
    ${wire(-210, -142, 170, -150, 10)}${knot(...P0)}
    ${str(-210, -142, -70)}
    ${blob(-210, -30, 58, 44, -0.2, 11, A.vermilion)}
    ${str(-84, -146, 30)}
    ${blob(-84, 62, 26, 34, 0.3, 5, ink)}
    <g class="${p}-a1">
      ${str(150, -150, P1[1])}${knot(...P1)}
      ${wire(58, -92, 236, -98, 6)}
      ${str(58, -92, -10)}
      ${blob(58, 34, 40, 50, 0.5, 21, A.ochre)}
      <g class="${p}-a2">
        ${str(236, -98, P2[1])}${knot(...P2)}
        ${wire(170, -26, 300, -34, 4)}
        ${str(170, -26, 70)}
        ${blob(170, 98, 24, 24, 0, 8, A.cobalt)}
        ${str(300, -34, 40)}
        <path d="M282 50a30 30 0 1 0 40 40a24 24 0 1 1 -40 -40z" fill="${ink}"/>
      </g>
    </g>
  </g>`;
  const css = `
  .${p}-a0 { transform-box: view-box; transform-origin: ${P0[0]}px ${P0[1]}px; animation: ${p}-sw 11s ease-in-out infinite; }
  .${p}-a1 { transform-box: view-box; transform-origin: ${P1[0]}px ${P1[1]}px; animation: ${p}-sw1 7.5s ease-in-out infinite; }
  .${p}-a2 { transform-box: view-box; transform-origin: ${P2[0]}px ${P2[1]}px; animation: ${p}-sw2 5.2s ease-in-out infinite; }
  @keyframes ${p}-sw { 0%, 100% { transform: rotate(-2.4deg); } 50% { transform: rotate(2.4deg); } }
  @keyframes ${p}-sw1 { 0%, 100% { transform: rotate(5deg); } 50% { transform: rotate(-5deg); } }
  @keyframes ${p}-sw2 { 0%, 100% { transform: rotate(-8deg); } 50% { transform: rotate(8deg); } }`;
  const body = `
  <g transform="scale(${scale})">
    <g transform="translate(26 34)" filter="url(#${p}-sh)" opacity="${t.name === 'dark' ? 0.55 : 0.22}">${tree.replace(/fill="[^"]+"/g, 'fill="#000"').replace(/stroke="[^"]+"/g, 'stroke="#000"')}</g>
    ${tree}
  </g>`;
  const defs = `<filter id="${p}-sh" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7"/></filter>`;
  return { css, defs, body };
}

// ── makriq-nix: a crystal that grows ───────────────────────────────────────
export function crystal(t, p, { scale = 1 } = {}) {
  const a = t.accent.ice;
  const g = rng(42);
  void 0;
  const segs = [];
  const tips = [];
  const seg = (x, y, ang, len, depth) => {
    const x2 = x + Math.cos(ang) * len;
    const y2 = y + Math.sin(ang) * len;
    segs.push({ d: `M${r(x)} ${r(y)}L${r(x2)} ${r(y2)}`, depth, at: Math.hypot(x, y) });
    return [x2, y2];
  };
  // A dendrite: one spine, paired side branches that shrink toward the tip,
  // and a small fork on the longer ones.
  const L = 200;
  const up = -Math.PI / 2;
  tips.push(seg(0, 0, up, L, 0));
  const pairs = [[0.2, 0.4], [0.36, 0.36], [0.52, 0.27], [0.67, 0.19], [0.8, 0.12], [0.9, 0.06]];
  for (const [f, k] of pairs) {
    const bx = 0;
    const by = -L * f;
    const bl = L * k * (0.9 + g() * 0.2);
    for (const s of [1, -1]) {
      const ang = up + (s * Math.PI) / 3;
      tips.push(seg(bx, by, ang, bl, 1));
      if (bl > 40) {
        const fx = bx + Math.cos(ang) * bl * 0.55;
        const fy = by + Math.sin(ang) * bl * 0.55;
        seg(fx, fy, ang - (s * Math.PI) / 3, bl * 0.3, 2);
        seg(fx, fy, ang + (s * Math.PI) / 3, bl * 0.22, 2);
      }
    }
  }
  const maxAt = Math.max(...segs.map((s) => s.at)) || 1;
  const arm = segs.map((s) => `<path class="${p}-s" pathLength="1" d="${s.d}" stroke-width="${[2.6, 1.6, 1.1][s.depth]}" stroke-opacity="${[1, 0.8, 0.6][s.depth]}" style="animation-delay:${r(0.2 + (s.at / maxAt) * 1.8 + s.depth * 0.25, 2)}s"/>`).join('');
  const tipDots = tips.map(([x, y], i) => `<circle cx="${r(x)}" cy="${r(y)}" r="${i ? 2.2 : 4}"/>`).join('');
  let lattice = '';
  for (let j = -12; j <= 12; j++) for (let i = -16; i <= 16; i++) {
    const x = i * 34 + (j % 2 ? 17 : 0);
    const y = j * 29.4;
    if (x * x + y * y < 300 * 300) lattice += `<circle cx="${r(x)}" cy="${r(y)}" r="1"/>`;
  }
  const hex = (R) => `M${[...Array(6)].map((_, i) => `${r(R * Math.cos(Math.PI / 6 + (i * Math.PI) / 3))} ${r(R * Math.sin(Math.PI / 6 + (i * Math.PI) / 3))}`).join('L')}Z`;
  const css = `
  .${p}-s { stroke-dasharray: 1; animation: ${p}-draw 1.4s cubic-bezier(.3,.6,.2,1) both; }
  @keyframes ${p}-draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
  .${p}-spin { animation: ${p}-spin 160s linear infinite; }
  @keyframes ${p}-spin { to { transform: rotate(360deg); } }
  .${p}-tips { animation: ${p}-tw 3s ease-in-out infinite alternate; }
  @keyframes ${p}-tw { from { opacity: .35; } to { opacity: 1; } }
  .${p}-fade { animation: ${p}-fade 2.5s ease-out 1.6s both; }
  @keyframes ${p}-fade { from { opacity: 0; } }`;
  const body = `
  <g transform="scale(${scale})">
    <g fill="${t.line2}" mask="url(#${p}-lm)">${lattice}</g>
    <circle r="230" fill="url(#${p}-halo)"/>
    <g class="${p}-spin">
      <path d="${hex(36)}" stroke="${a}" stroke-opacity=".7" stroke-width="1.2"/>
      <path d="${hex(70)}" stroke="${a}" stroke-opacity=".25" stroke-dasharray="2 5"/>
      <path class="${p}-fade" d="${hex(214)}" stroke="${t.ink2}" stroke-opacity=".18"/>
      <g stroke="${a}" stroke-linecap="round">
        ${[0, 1, 2, 3, 4, 5].map((i) => `<g transform="rotate(${i * 60})">${arm}</g>`).join('')}
      </g>
      <g fill="${a}" class="${p}-tips">${[0, 1, 2, 3, 4, 5].map((i) => `<g transform="rotate(${i * 60})">${tipDots}</g>`).join('')}</g>
    </g>
    <circle r="7" fill="${a}"/>
    <circle r="16" fill="${a}" opacity=".25" filter="url(#${p}-bl)"/>
  </g>`;
  const defs = `
  <radialGradient id="${p}-halo" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="230"><stop offset="0" stop-color="${a}" stop-opacity="${t.name === 'dark' ? 0.16 : 0.12}"/><stop offset="1" stop-color="${a}" stop-opacity="0"/></radialGradient>
  <radialGradient id="${p}-lf" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="300"><stop offset=".3" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  <mask id="${p}-lm" maskUnits="userSpaceOnUse" x="-320" y="-320" width="640" height="640"><rect x="-320" y="-320" width="640" height="640" fill="url(#${p}-lf)"/></mask>
  <filter id="${p}-bl" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="6"/></filter>`;
  return { css, defs, body };
}

// ── makriq-archive: strata with a few fossils ─────────────────────────────
export function strata(t, p, { scale = 1 } = {}) {
  const a = t.accent.sepia;
  const g = rng(9);
  const N = 9;
  const top = -170;
  const bottom = 260;
  const x0 = -360;
  const x1 = 360;
  const edges = [];
  for (let i = 0; i <= N; i++) {
    const y = top + ((bottom - top) * (i / N) ** 0.92);
    const amp = 6 + g() * 10;
    const ph = g() * 6;
    const pts = [];
    for (let x = x0; x <= x1; x += 40) pts.push([x, y + amp * Math.sin(x / 90 + ph) + 4 * Math.sin(x / 31 + ph * 2)]);
    edges.push(pts);
  }
  let bands = '';
  for (let i = 0; i < N; i++) {
    const up = edges[i];
    const dn = [...edges[i + 1]].reverse();
    const d = `${smooth(up)}L${dn.map(([x, y]) => `${r(x)} ${r(y)}`).join('L')}Z`;
    const o = t.name === 'dark' ? 0.05 + (i / N) * 0.2 : 0.06 + (i / N) * 0.22;
    bands += `<path d="${d}" fill="${a}" fill-opacity="${r(o, 3)}"/>`;
    bands += `<path d="${smooth(edges[i])}" stroke="${a}" stroke-opacity="${r(0.25 + (i / N) * 0.35, 2)}" stroke-width="1"/>`;
    // Speckle in each band.
    for (let k = 0; k < 18; k++) {
      const x = x0 + g() * (x1 - x0);
      const yy = edges[i][0][1] + 8 + g() * (edges[i + 1][0][1] - edges[i][0][1] - 16);
      bands += `<circle cx="${r(x)}" cy="${r(yy)}" r="${r(0.8 + g() * 1.4)}" fill="${t.ink2}" opacity="${r(0.15 + g() * 0.2, 2)}"/>`;
    }
  }
  const ammonite = (cx, cy, s, rot) => {
    let d = '';
    for (let k = 0; k <= 220; k++) {
      const th = k * 0.06;
      const rr = s * Math.exp(0.18 * th) * 0.12;
      d += `${k ? 'L' : 'M'}${r(cx + rr * Math.cos(th + rot))} ${r(cy + rr * Math.sin(th + rot))}`;
    }
    let ribs = '';
    for (let k = 20; k <= 220; k += 9) {
      const th = k * 0.06;
      const rr = s * Math.exp(0.18 * th) * 0.12;
      const rr2 = s * Math.exp(0.18 * (th - 2 * Math.PI)) * 0.12;
      ribs += `M${r(cx + rr * Math.cos(th + rot))} ${r(cy + rr * Math.sin(th + rot))}L${r(cx + rr2 * Math.cos(th + rot))} ${r(cy + rr2 * Math.sin(th + rot))}`;
    }
    return `<path d="${d}" stroke="${a}" stroke-width="1.6"/><path d="${ribs}" stroke="${a}" stroke-opacity=".6"/>`;
  };
  const leaf = (cx, cy, s, rot) => `<g transform="translate(${cx} ${cy}) rotate(${rot})"><path d="M0 ${-s}C${s * 0.6} ${-s * 0.4} ${s * 0.6} ${s * 0.4} 0 ${s}C${-s * 0.6} ${s * 0.4} ${-s * 0.6} ${-s * 0.4} 0 ${-s}Z" stroke="${a}" stroke-width="1.4"/><path d="M0 ${-s}V${s}${[-0.5, -0.1, 0.3].map((f) => `M0 ${r(s * f)}l${r(s * 0.35)} ${r(-s * 0.3)}M0 ${r(s * f)}l${r(-s * 0.35)} ${r(-s * 0.3)}`).join('')}" stroke="${a}" stroke-opacity=".7"/></g>`;
  let dust = '';
  for (let k = 0; k < 26; k++) {
    const x = x0 + 40 + g() * (x1 - x0 - 80);
    const dur = 9 + g() * 10;
    dust += `<circle class="${p}-du" cx="${r(x)}" cy="${top - 40}" r="${r(0.8 + g() * 1.3)}" style="animation-duration:${r(dur, 1)}s;animation-delay:${r(-g() * dur, 1)}s"/>`;
  }
  const css = `
  .${p}-du { animation: ${p}-du 12s linear infinite; }
  @keyframes ${p}-du { 0% { transform: translate(0, 0); opacity: 0; } 15% { opacity: .9; } 100% { transform: translate(14px, 190px); opacity: 0; } }`;
  const body = `
  <g transform="scale(${scale})" mask="url(#${p}-m)">
    ${bands}
    ${ammonite(-150, 150, 30, 0.4)}
    ${ammonite(170, 60, 22, 2.2)}
    ${leaf(30, 205, 20, 70)}
    ${leaf(-250, 40, 15, -30)}
    <g fill="${a}">${dust}</g>
  </g>`;
  const defs = `
  <linearGradient id="${p}-mg" x1="${x0}" x2="${x1}" y1="0" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".28" stop-color="#fff"/><stop offset=".9" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <mask id="${p}-m" maskUnits="userSpaceOnUse" x="${x0}" y="${top - 60}" width="${x1 - x0}" height="${bottom - top + 120}"><rect x="${x0}" y="${top - 60}" width="${x1 - x0}" height="${bottom - top + 120}" fill="url(#${p}-mg)"/></mask>`;
  return { css, defs, body };
}

export const MOTIFS = { 'makriq-org': routes, 'makriq-fun': mobile, 'makriq-nix': crystal, 'makriq-archive': strata };
