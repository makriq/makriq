// Shapes for each project and organisation. Each returns the parts printed
// in ink A and ink B; overprinting them makes the third colour.
import { r, polygon, halftone } from '../lib/svg.mjs';

const circle = (cx, cy, R) => `<circle cx="${cx}" cy="${cy}" r="${R}"/>`;

/** Ring sector between radii r0..r1 and angles a0..a1 (degrees). */
function sector(cx, cy, r0, r1, a0, a1) {
  const p = (R, a) => `${r(cx + R * Math.cos((a * Math.PI) / 180), 2)} ${r(cy + R * Math.sin((a * Math.PI) / 180), 2)}`;
  const big = a1 - a0 > 180 ? 1 : 0;
  return `<path d="M${p(r1, a0)}A${r1} ${r1} 0 ${big} 1 ${p(r1, a1)}L${p(r0, a1)}A${r0} ${r0} 0 ${big} 0 ${p(r0, a0)}Z"/>`;
}

// Project art: drawn in a 300 × 300 box.
export const ART = {
  toggle: () => ({
    a: '<rect x="0" y="92" width="300" height="136" rx="68"/>',
    b: circle(222, 160, 92),
  }),
  call: () => ({
    a: [
      [62, 98],
      [136, 172],
      [210, 246],
    ].map(([r0, r1]) => sector(30, 270, r0, r1, -90, 0)).join(''),
    b: circle(200, 112, 84),
  }),
  voice: () => ({
    a: [90, 176, 252, 160, 104].map((h, i) => `<rect x="${150 + (i - 2) * 56 - 18}" y="${150 - h / 2}" width="36" height="${h}" rx="18"/>`).join(''),
    b: circle(150, 150, 124),
  }),
  print: () => ({
    a: [280, 236, 192, 148, 104].map((w, i) => `<rect x="${150 - w / 2}" y="${256 - i * 44}" width="${w}" height="34" rx="6"/>`).join(''),
    b: circle(150, 118, 104),
  }),
  iris: () => ({
    a: `<path fill-rule="evenodd" d="M10 150a140 140 0 1 0 280 0a140 140 0 1 0-280 0ZM82 150a68 68 0 1 0 136 0a68 68 0 1 0-136 0Z"/>`,
    b: `<path d="${polygon(150, 150, 104, 6, 0)}"/>`,
  }),
  keys: () => ({
    a: [0, 1, 2].flatMap((row) => [0, 1, 2].map((col) => `<rect x="${8 + col * 98}" y="${8 + row * 98}" width="86" height="86" rx="14"/>`)).join(''),
    b: '<rect x="90" y="90" width="196" height="196" rx="22"/>',
  }),
  split: () => ({
    a: '<path d="M138 18a132 132 0 0 0 0 264Z"/>',
    b: '<path d="M162 38a132 132 0 0 1 0 264Z"/>',
  }),
};

// Organisation motifs: drawn in a 560 × 560 box.
export const MOTIF = {
  net: () => {
    // A lattice of nodes over one big disc.
    let dots = '';
    for (let y = 35; y < 560; y += 70) {
      for (let x = 35 + ((y / 70) % 2) * 35; x < 560; x += 70) {
        if (Math.hypot(x - 280, y - 280) < 300) dots += circle(x, y, 15);
      }
    }
    return { b: circle(280, 280, 250), a: dots };
  },
  burst: () => ({
    b: `<path d="${burst(280, 280, 270, 205, 18)}"/>`,
    a: circle(280, 280, 118),
  }),
  hex: () => {
    const R = 74;
    const d = R * Math.sqrt(3);
    const cells = [[0, 0], ...[0, 1, 2, 3, 4, 5].map((i) => [d * Math.cos(((i * 60 + 30) * Math.PI) / 180), d * Math.sin(((i * 60 + 30) * Math.PI) / 180)])];
    return {
      b: `<path d="${polygon(280, 280, 270, 6, 0)}"/>`,
      a: cells.map(([x, y]) => `<path d="${polygon(280 + x, 280 + y, R - 9, 6, 0)}"/>`).join(''),
    };
  },
  boxes: () => ({
    b: '<rect x="150" y="40" width="380" height="380" rx="8"/>'
      + halftone({ x: 30, y: 160, w: 380, h: 380, step: 16, angle: 45, size: (x, y) => 0.3 + ((x - 30) + (y - 160)) / 900 }),
    a: '',
  }),
  dot: () => ({
    b: circle(280, 280, 250),
    a: '',
  }),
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

/** A halftone fade around a circle: dots shrink with distance from its rim. */
export function haloDots(cx, cy, R, spread, box, step = 14) {
  return halftone({
    ...box,
    step,
    angle: 22,
    size: (x, y) => {
      const dd = Math.hypot(x - cx, y - cy) - R;
      return dd < 0 ? 0 : 1 - dd / spread;
    },
  });
}
