// Shapes for each project and organisation. Each returns the parts printed
// in ink A and ink B; overprinting them makes the third colour.
//
// Motion is SMIL, one clear idea per picture, slow and eased. With `still`
// the same shapes come without animation (organisation blocks use that).
import { r, polygon, halftone } from '../lib/svg.mjs';

const EASE = '.65 0 .35 1';
const HOLD = '0 0 1 1';

const circle = (cx, cy, R, inner = '') => (inner ? `<circle cx="${cx}" cy="${cy}" r="${R}">${inner}</circle>` : `<circle cx="${cx}" cy="${cy}" r="${R}"/>`);

/** Eased keyframes: values[i] at keyTimes[i], easing between each pair. */
function anim(attr, values, times, dur, { begin = 0, ease = EASE } = {}) {
  const splines = values.slice(1).map((v, i) => (v === values[i] ? HOLD : ease)).join(';');
  return `<animate attributeName="${attr}" values="${values.join(';')}" keyTimes="${times.join(';')}" dur="${dur}s" begin="${begin}s" calcMode="spline" keySplines="${splines}" repeatCount="indefinite"/>`;
}

function move(type, values, times, dur, { begin = 0, ease = EASE } = {}) {
  const splines = values.slice(1).map((v, i) => (v === values[i] ? HOLD : ease)).join(';');
  return `<animateTransform attributeName="transform" type="${type}" values="${values.join(';')}" keyTimes="${times.join(';')}" dur="${dur}s" begin="${begin}s" calcMode="spline" keySplines="${splines}" repeatCount="indefinite"/>`;
}

const spin = (deg, cx, cy, dur) => `<animateTransform attributeName="transform" type="rotate" from="0 ${cx} ${cy}" to="${deg} ${cx} ${cy}" dur="${dur}s" repeatCount="indefinite"/>`;

/** Ring sector between radii r0..r1 and angles a0..a1 (degrees). */
function sectorPath(cx, cy, r0, r1, a0, a1) {
  const p = (R, a) => `${r(cx + R * Math.cos((a * Math.PI) / 180), 2)} ${r(cy + R * Math.sin((a * Math.PI) / 180), 2)}`;
  const big = a1 - a0 > 180 ? 1 : 0;
  return `M${p(r1, a0)}A${r1} ${r1} 0 ${big} 1 ${p(r1, a1)}L${p(r0, a1)}A${r0} ${r0} 0 ${big} 0 ${p(r0, a0)}Z`;
}

const T = (still, s) => (still ? '' : s);

// Project art: drawn in a 300 × 300 box.
export const ART = {
  // The switch flips on and off.
  toggle: (still) => ({
    a: '<rect x="0" y="92" width="300" height="136" rx="68"/>',
    b: circle(222, 160, 92, T(still, anim('cx', [222, 222, 78, 78, 222], [0, 0.4, 0.5, 0.9, 1], 7))),
  }),
  // Signal arcs light up one after another, like a ringing call.
  call: (still) => ({
    a: [[62, 98], [136, 172], [210, 246]].map(([r0, r1], i) => `<path d="${sectorPath(30, 270, r0, r1, -90, 0)}">${T(still, anim('opacity', [1, 0.3, 1, 1], [0, 0.14, 0.3, 1], 3.2, { begin: i * 0.22 }))}</path>`).join(''),
    b: circle(200, 112, 84),
  }),
  // An equaliser: each bar breathes at its own pace.
  voice: (still) => ({
    a: [90, 176, 252, 160, 104].map((h, i) => {
      const x = 150 + (i - 2) * 56 - 18;
      const hs = [h, h * 0.42, h * 0.95, h * 0.6, h];
      const dur = [2.1, 1.7, 2.4, 1.9, 2.2][i];
      const extra = still ? '' : anim('height', hs.map((v) => r(v)), [0, 0.25, 0.55, 0.8, 1], dur) + anim('y', hs.map((v) => r(150 - v / 2)), [0, 0.25, 0.55, 0.8, 1], dur);
      return `<rect x="${x}" y="${150 - h / 2}" width="36" height="${h}" rx="18">${extra}</rect>`;
    }).join(''),
    b: circle(150, 150, 124),
  }),
  // The bed clears, then layers are printed again bottom to top.
  print: (still) => ({
    a: [280, 236, 192, 148, 104].map((w, i) => {
      const on = r(0.45 + i * 0.09, 2);
      return `<rect x="${150 - w / 2}" y="${256 - i * 44}" width="${w}" height="34" rx="6">${T(still, anim('opacity', [1, 1, 0, 0, 1, 1], [0, 0.32, 0.4, on, r(on + 0.05, 2), 1], 7))}</rect>`;
    }).join(''),
    b: circle(150, 118, 104),
  }),
  // The aperture clicks round by a sixth of a turn.
  iris: (still) => ({
    a: '<path fill-rule="evenodd" d="M10 150a140 140 0 1 0 280 0a140 140 0 1 0-280 0ZM82 150a68 68 0 1 0 136 0a68 68 0 1 0-136 0Z"/>',
    b: `<path d="${polygon(150, 150, 104, 6, 0)}">${T(still, move('rotate', ['0 150 150', '0 150 150', '60 150 150'], [0, 0.55, 1], 3.2))}</path>`,
  }),
  // The selection hops around the keyboard.
  keys: (still) => ({
    a: [0, 1, 2].flatMap((row) => [0, 1, 2].map((col) => `<rect x="${8 + col * 98}" y="${8 + row * 98}" width="86" height="86" rx="14"/>`)).join(''),
    b: `<rect x="90" y="90" width="196" height="196" rx="22">${T(still, move('translate',
      ['0 0', '0 0', '-98 0', '-98 0', '-98 -98', '-98 -98', '0 -98', '0 -98', '0 0'],
      [0, 0.2, 0.25, 0.45, 0.5, 0.7, 0.75, 0.95, 1], 8))}</rect>`,
  }),
  // Two halves meet and part again.
  split: (still) => ({
    a: `<path d="M138 18a132 132 0 0 0 0 264Z">${T(still, move('translate', ['0 0', '12 10', '12 10', '0 0', '0 0'], [0, 0.2, 0.5, 0.7, 1], 5))}</path>`,
    b: `<path d="M162 38a132 132 0 0 1 0 264Z">${T(still, move('translate', ['0 0', '-12 -10', '-12 -10', '0 0', '0 0'], [0, 0.2, 0.5, 0.7, 1], 5))}</path>`,
  }),
};

// Organisation motifs: drawn in a 560 × 560 box.
export const MOTIF = {
  // Nodes on a disc swell in a diagonal wave.
  net: (still) => {
    let dots = '';
    for (let y = 35; y < 560; y += 70) {
      for (let x = 35 + ((y / 70) % 2) * 35; x < 560; x += 70) {
        if (Math.hypot(x - 280, y - 280) < 226) {
          dots += circle(x, y, 15, T(still, anim('r', [15, 24, 15, 15], [0, 0.12, 0.3, 1], 4.5, { begin: r(((x + y) / 1120) * 1.6, 2) })));
        }
      }
    }
    return { b: circle(280, 280, 250), a: dots };
  },
  // The burst turns slowly; with 18 rays a 20° turn loops seamlessly.
  burst: (still) => ({
    b: `<path d="${burst(280, 280, 270, 205, 18)}">${T(still, spin(20, 280, 280, 5))}</path>`,
    a: circle(280, 280, 118),
  }),
  // Cells of the honeycomb light up in turn around the centre.
  hex: (still) => {
    const R = 74;
    const d = R * Math.sqrt(3);
    const ring = [0, 1, 2, 3, 4, 5].map((i) => [d * Math.cos(((i * 60 + 30) * Math.PI) / 180), d * Math.sin(((i * 60 + 30) * Math.PI) / 180)]);
    return {
      b: `<path d="${polygon(280, 280, 270, 6, 0)}"/>`,
      a: `<path d="${polygon(280, 280, R - 9, 6, 0)}"/>`
        + ring.map(([x, y], i) => `<path d="${polygon(280 + x, 280 + y, R - 9, 6, 0)}">${T(still, anim('opacity', [1, 0.25, 1, 1], [0, 0.1, 0.28, 1], 4.2, { begin: r(i * 0.35, 2) }))}</path>`).join(''),
    };
  },
  // A drawer slides out a little and back.
  boxes: (still) => ({
    b: `<rect x="150" y="40" width="380" height="380" rx="8">${T(still, move('translate', ['0 0', '0 0', '0 -22', '0 -22', '0 0'], [0, 0.3, 0.45, 0.8, 1], 7))}</rect>`
      + halftone({ x: 30, y: 160, w: 380, h: 380, step: 16, angle: 45, size: (x, y) => 0.3 + ((x - 30) + (y - 160)) / 900 }),
    a: '',
  }),
  dot: () => ({ b: circle(280, 280, 250), a: '' }),
};

function burst(cx, cy, R, ri, n) {
  let d = '';
  for (let i = 0; i < n * 2; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / n;
    const rr = i % 2 ? ri : R;
    d += `${i ? 'L' : 'M'}${r(cx + rr * Math.cos(a), 2)} ${r(cy + rr * Math.sin(a), 2)}`;
  }
  return `${d}Z`;
}

/**
 * Halftone halo: concentric rings of dots around a disc, starting a clear gap
 * from its rim and shrinking outwards. A brightness wave runs out along them.
 */
export function haloRings(cx, cy, R, { gap = 26, step = 17, rings = 9, still = false } = {}) {
  let out = '';
  for (let k = 0; k < rings; k++) {
    const rad = R + gap + k * step;
    const n = Math.round((2 * Math.PI * rad) / step);
    const dot = r(Math.max(1.2, (step / 2.3) * (1 - k / rings)), 2);
    const off = (k % 2) * 0.5;
    let d = '';
    for (let i = 0; i < n; i++) {
      const a = ((i + off) / n) * 2 * Math.PI;
      const x = r(cx + rad * Math.cos(a));
      const y = r(cy + rad * Math.sin(a));
      d += `M${r(x - dot)} ${y}a${dot} ${dot} 0 1 0 ${r(dot * 2)} 0a${dot} ${dot} 0 1 0 ${-r(dot * 2)} 0`;
    }
    out += `<path d="${d}">${still ? '' : anim('opacity', [1, 0.2, 1, 1], [0, 0.08, 0.24, 1], 4, { begin: r(k * 0.12, 2) })}</path>`;
  }
  return out;
}
