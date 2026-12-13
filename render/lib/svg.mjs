// Paper, inks and the document wrapper. The look is a risograph print:
// flat spot colours that overprint, a little misregistration, speckled ink.

// Riso ink colours, close to the real drums.
export const INK = {
  blue: '#0078BF',
  pink: '#FF48B0',
  yellow: '#FFE800',
  red: '#F15060',
  orange: '#FF6C2F',
  green: '#00A95C',
  teal: '#00838A',
  aqua: '#5EC8E5',
  violet: '#765BA7',
  sunflower: '#FFB511',
  grey: '#A39E97',
  black: '#2B2A29',
};

export const THEMES = {
  light: {
    name: 'light',
    paper: '#F4F0E8',
    ink: '#22201E', ink2: '#55504A', muted: '#8E877D', rule: '#DED7CA',
    blend: 'multiply',
    tone: (k) => INK[k],
  },
  dark: {
    name: 'dark',
    paper: '#17181B',
    ink: '#F2EDE4', ink2: '#B9B3A9', muted: '#7D786F', rule: '#2C2D31',
    blend: 'screen',
    // Black ink on black paper would vanish: print it in paper white instead.
    tone: (k) => ({ black: '#E9E3D8', teal: '#16A2AA', violet: '#9479C9' })[k] ?? INK[k],
  },
};

export const r = (n, p = 1) => {
  const k = 10 ** p;
  return Math.round(n * k) / k;
};

export function hash(str) {
  let h = 2166136261;
  for (const c of str) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0;
  return h;
}

export function rng(seed = 1) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Speckled, slightly ragged ink. Applied to ink layers, never to small text. */
export function inkFilter(id, seed = 3) {
  return `<filter id="${id}" x="-2%" y="-2%" width="104%" height="104%">
  <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="1" seed="${seed}" result="n"/>
  <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -30 0 0 0 23.4" result="m"/>
  <feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="${seed + 1}" result="w"/>
  <feDisplacementMap in="SourceGraphic" in2="w" scale="3.2" xChannelSelector="R" yChannelSelector="G" result="d"/>
  <feComposite in="d" in2="m" operator="in"/>
</filter>`;
}

/**
 * One pass through the press: everything in `body` is printed in one ink,
 * nudged off register by a stable few pixels.
 */
export function layer(t, ink, body, { seed = '', filter = 'ink', blend = t.blend, cls = '' } = {}) {
  const h = hash(`${ink}${seed}`);
  const dx = r(((h & 0xff) / 255 - 0.5) * 5);
  const dy = r((((h >> 8) & 0xff) / 255 - 0.5) * 5);
  const fill = ink.startsWith('#') ? ink : t.tone(ink);
  return `<g${cls ? ` class="${cls}"` : ''} transform="translate(${dx} ${dy})" style="mix-blend-mode:${blend}"><g fill="${fill}"${filter ? ` filter="url(#${filter})"` : ''}>${body}</g></g>`;
}

/**
 * Halftone: a grid of dots whose radius comes from `size(x, y)` (0..1).
 * Rotated screens are what make riso halftones look like riso.
 */
export function halftone({ x, y, w, h, step = 12, angle = 15, size }) {
  const a = (angle * Math.PI) / 180;
  const ca = Math.cos(a);
  const sa = Math.sin(a);
  const cx = x + w / 2;
  const cy = y + h / 2;
  const R = Math.hypot(w, h) / 2;
  let d = '';
  for (let u = -R; u <= R; u += step) {
    for (let v = -R; v <= R; v += step) {
      const px = cx + u * ca - v * sa;
      const py = cy + u * sa + v * ca;
      if (px < x || px > x + w || py < y || py > y + h) continue;
      const k = size(px, py);
      if (k <= 0.04) continue;
      const rr = r((Math.min(1, k) * step) / 1.6, 1);
      d += `M${r(px - rr)} ${r(py)}a${rr} ${rr} 0 1 0 ${r(rr * 2)} 0a${rr} ${rr} 0 1 0 ${-r(rr * 2)} 0`;
    }
  }
  return `<path d="${d}"/>`;
}

export function doc({ w, h, title, desc = '', defs = '', css = '', body }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none" role="img" aria-labelledby="t d">
<title id="t">${esc(title)}</title>
<desc id="d">${esc(desc)}</desc>
<defs>${defs}</defs>
<style>
${css}
@media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
</style>
${body}
</svg>
`;
}

/** A sheet of paper with clipped contents. */
export function sheet({ w, h, t, id, fill = t.paper, radius = 18 }) {
  return {
    defs: `<clipPath id="${id}-clip"><rect width="${w}" height="${h}" rx="${radius}"/></clipPath>`,
    open: `<g clip-path="url(#${id}-clip)"><rect width="${w}" height="${h}" fill="${fill}"/><g style="isolation:isolate">`,
    close: '</g></g>',
  };
}

/** Five-point star; the fonts have no ★. */
export function star(cx, cy, R, inner = 0.45) {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? R * inner : R;
    d += `${i ? 'L' : 'M'}${r(cx + rr * Math.cos(a), 2)} ${r(cy + rr * Math.sin(a), 2)}`;
  }
  return `${d}Z`;
}

export function polygon(cx, cy, R, n, rot = -90) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = ((rot + (360 / n) * i) * Math.PI) / 180;
    d += `${i ? 'L' : 'M'}${r(cx + R * Math.cos(a), 2)} ${r(cy + R * Math.sin(a), 2)}`;
  }
  return `${d}Z`;
}

export function plural(n, one, few, many) {
  const a = Math.abs(n) % 100;
  const b = a % 10;
  if (a > 10 && a < 20) return many;
  if (b > 1 && b < 5) return few;
  if (b === 1) return one;
  return many;
}

export function ago(iso, now) {
  const days = Math.floor((now - new Date(iso)) / 86400000);
  if (days <= 0) return 'сегодня';
  if (days === 1) return 'вчера';
  if (days < 30) return `${days} ${plural(days, 'день', 'дня', 'дней')} назад`;
  const m = Math.floor(days / 30);
  if (m < 12) return `${m} ${plural(m, 'месяц', 'месяца', 'месяцев')} назад`;
  const y = Math.floor(days / 365);
  return `${y} ${plural(y, 'год', 'года', 'лет')} назад`;
}

/** 2252 → "2 252" with a no-break space. */
export const num = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
