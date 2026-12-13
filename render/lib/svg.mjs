// Palette, document wrapper and small geometry helpers.

export const THEMES = {
  dark: {
    name: 'dark',
    bg: '#0F1013', bg2: '#15171B', surface: '#181A1F', raise: '#1E2026',
    line: '#272A31', line2: '#363A43',
    ink: '#EEE8DD', ink2: '#BDB6AA', muted: '#878074', faint: '#4E4A43',
    grain: 0.075,
    accent: {
      ember: '#EBA65B', sea: '#5CC8B4', vermilion: '#F06A47', ochre: '#E8B84A',
      cobalt: '#7C97F5', ice: '#A3B6FF', sepia: '#C7AE84', rose: '#E58FA8',
    },
  },
  light: {
    name: 'light',
    bg: '#FBF9F4', bg2: '#F4F0E7', surface: '#F7F3EB', raise: '#FFFFFF',
    line: '#E7E0D3', line2: '#D5CCBB',
    ink: '#1B1916', ink2: '#48433B', muted: '#857D70', faint: '#C4BBAC',
    grain: 0.06,
    accent: {
      ember: '#B8691B', sea: '#0E8573', vermilion: '#CC4422', ochre: '#B9840F',
      cobalt: '#2F55D4', ice: '#4660D8', sepia: '#8A6E45', rose: '#B8456A',
    },
  },
};

export const r = (n, p = 1) => {
  const k = 10 ** p;
  return Math.round(n * k) / k;
};

/** Deterministic PRNG so the art is stable between runs unless data changes. */
export function rng(seed = 1) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

export function hash(str) {
  let h = 2166136261;
  for (const c of str) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0;
  return h;
}

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Film grain + soft vignette used by every panel. */
export function grainDefs(id, t, { freq = 0.85, opacity } = {}) {
  return `
  <filter id="${id}" x="0" y="0" width="100%" height="100%" filterUnits="userSpaceOnUse">
    <feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="2" seed="7" stitchTiles="stitch" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 ${t.name === 'dark' ? 1 : 0}  0 0 0 0 ${t.name === 'dark' ? 1 : 0}  0 0 0 0 ${t.name === 'dark' ? 1 : 0}  0 0 0 ${opacity ?? t.grain} 0"/>
  </filter>`;
}

/**
 * Full SVG document. Animations live in CSS; reduced-motion viewers get the
 * resting frame, which is also what static renderers draw.
 */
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

/** Rounded panel with border, grain and an optional glow. */
export function panel({ w, h, t, id, radius = 28, glow = null, fill }) {
  const defs = `${grainDefs(`${id}-grain`, t)}
  <clipPath id="${id}-clip"><rect width="${w}" height="${h}" rx="${radius}"/></clipPath>
  ${glow ? glow.map((g, i) => `<radialGradient id="${id}-glow${i}" cx="${g.cx}" cy="${g.cy}" r="${g.r}" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="${g.color}" stop-opacity="${g.o}"/>
    <stop offset="1" stop-color="${g.color}" stop-opacity="0"/>
  </radialGradient>`).join('') : ''}`;
  const under = `<rect width="${w}" height="${h}" rx="${radius}" fill="${fill ?? t.bg}"/>
  ${glow ? glow.map((g, i) => `<rect width="${w}" height="${h}" fill="url(#${id}-glow${i})" ${g.cls ? `class="${g.cls}"` : ''}/>`).join('') : ''}`;
  const over = `<rect width="${w}" height="${h}" filter="url(#${id}-grain)" style="mix-blend-mode:${t.name === 'dark' ? 'screen' : 'multiply'}"/>`;
  const border = `<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="${radius - 0.5}" stroke="${t.line}"/>`;
  return { defs, under, over, border, clip: `url(#${id}-clip)` };
}

/** Five-point star path centred at (cx, cy). The fonts have no ★ glyph. */
export function star(cx, cy, R, inner = 0.45) {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? R * inner : R;
    d += `${i ? 'L' : 'M'}${r(cx + rr * Math.cos(a), 2)} ${r(cy + rr * Math.sin(a), 2)}`;
  }
  return `${d}Z`;
}

/** Smooth path through points (Catmull-Rom → cubic Bézier). */
export function smooth(pts, closed = false, k = 1) {
  if (pts.length < 2) return '';
  const P = closed ? [pts[pts.length - 1], ...pts, pts[0], pts[1]] : [pts[0], ...pts, pts[pts.length - 1]];
  let d = `M${r(P[1][0], 2)} ${r(P[1][1], 2)}`;
  for (let i = 1; i < P.length - 2; i++) {
    const [p0, p1, p2, p3] = [P[i - 1], P[i], P[i + 1], P[i + 2]];
    const c1 = [p1[0] + ((p2[0] - p0[0]) / 6) * k, p1[1] + ((p2[1] - p0[1]) / 6) * k];
    const c2 = [p2[0] - ((p3[0] - p1[0]) / 6) * k, p2[1] - ((p3[1] - p1[1]) / 6) * k];
    d += `C${r(c1[0], 2)} ${r(c1[1], 2)} ${r(c2[0], 2)} ${r(c2[1], 2)} ${r(p2[0], 2)} ${r(p2[1], 2)}`;
  }
  return closed ? `${d}Z` : d;
}

const RU_MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
export const RU_MONTHS_SHORT = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];

export function ruDate(iso) {
  const d = new Date(iso);
  return `${d.getUTCDate()} ${RU_MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

export function plural(n, one, few, many) {
  const a = Math.abs(n) % 100;
  const b = a % 10;
  if (a > 10 && a < 20) return many;
  if (b > 1 && b < 5) return few;
  if (b === 1) return one;
  return many;
}

/** "3 дня назад", "сегодня", … relative to `now`. */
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

/** 2252 → "2 252", Russian style. Mono and sans faces only have U+00A0; the serif has a thin space. */
export const num = (n, sep = ' ') => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, sep);
