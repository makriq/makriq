// Text → SVG paths. Everything is outlined, so the images never depend on
// font loading inside GitHub's image proxy and look identical everywhere.
import opentype from 'opentype.js';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'fonts');
const cache = new Map();

export const FONTS = {
  display: 'serif-italic-500',
  displayStrong: 'serif-italic-600',
  displayLight: 'serif-italic-400',
  serif: 'serif-500',
  serifStrong: 'serif-600',
  sans: 'sans-500',
  sansRegular: 'sans-400',
  sansSemi: 'sans-600',
  sansBold: 'sans-700',
  mono: 'mono-400',
  monoMedium: 'mono-500',
};

function font(name) {
  const file = FONTS[name] ?? name;
  if (!cache.has(file)) cache.set(file, opentype.loadSync(path.join(dir, `${file}.ttf`)));
  return cache.get(file);
}

/** Width of `text` set in `face` at `size`, with extra `tracking` (em) between letters. */
export function measure(text, face, size, tracking = 0) {
  const f = font(face);
  const glyphs = f.stringToGlyphs(text);
  let w = 0;
  for (let i = 0; i < glyphs.length; i++) {
    w += glyphs[i].advanceWidth;
    if (i < glyphs.length - 1) w += f.getKerningValue(glyphs[i], glyphs[i + 1]);
  }
  return (w / f.unitsPerEm) * size + Math.max(0, glyphs.length - 1) * tracking * size;
}

/**
 * Path data for `text`. `anchor` is start | middle | end.
 * Returns { d, width }.
 */
export function textPath(text, { x = 0, y = 0, face = 'sans', size = 16, tracking = 0, anchor = 'start' } = {}) {
  const f = font(face);
  const width = measure(text, face, size, tracking);
  let cx = anchor === 'middle' ? x - width / 2 : anchor === 'end' ? x - width : x;
  const scale = size / f.unitsPerEm;
  const glyphs = f.stringToGlyphs(text);
  let d = '';
  for (let i = 0; i < glyphs.length; i++) {
    const g = glyphs[i];
    d += g.getPath(cx, y, size).toPathData(1);
    cx += g.advanceWidth * scale + tracking * size;
    if (i < glyphs.length - 1) cx += f.getKerningValue(g, glyphs[i + 1]) * scale;
  }
  return { d, width };
}

/** <path> element for text. Extra attributes go into `attrs`. */
export function text(str, opts = {}, attrs = '') {
  const { d } = textPath(str, opts);
  return `<path d="${d}" ${attrs}/>`;
}

/** Individual glyph paths, for per-letter animation. */
export function glyphs(str, { x = 0, y = 0, face = 'sans', size = 16, tracking = 0, anchor = 'start' } = {}) {
  const f = font(face);
  const width = measure(str, face, size, tracking);
  let cx = anchor === 'middle' ? x - width / 2 : anchor === 'end' ? x - width : x;
  const scale = size / f.unitsPerEm;
  const gs = f.stringToGlyphs(str);
  const out = [];
  for (let i = 0; i < gs.length; i++) {
    const g = gs[i];
    out.push({ d: g.getPath(cx, y, size).toPathData(1), x: cx, w: g.advanceWidth * scale });
    cx += g.advanceWidth * scale + tracking * size;
    if (i < gs.length - 1) cx += f.getKerningValue(g, gs[i + 1]) * scale;
  }
  return { glyphs: out, width };
}

/** Greedy word wrap into lines no wider than `max`. */
export function wrap(str, face, size, max, tracking = 0) {
  const words = str.split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (line && measure(next, face, size, tracking) > max) {
      lines.push(line);
      line = w;
    } else line = next;
  }
  if (line) lines.push(line);
  // Avoid a lone short word (or a hanging preposition) on the last line.
  if (lines.length > 1) {
    const last = lines[lines.length - 1];
    if (!last.includes(' ')) {
      const prev = lines[lines.length - 2].split(' ');
      if (prev.length > 2) {
        const moved = prev.pop();
        const cand = `${moved} ${last}`;
        if (measure(cand, face, size, tracking) <= max) {
          lines[lines.length - 2] = prev.join(' ');
          lines[lines.length - 1] = cand;
        }
      }
    }
  }
  // Russian typography: no single-letter preposition at the end of a line.
  for (let i = 0; i < lines.length - 1; i++) {
    const ws = lines[i].split(' ');
    const tail = ws[ws.length - 1];
    if (ws.length > 1 && tail.length <= 2 && /^[а-яёa-z]+$/i.test(tail)) {
      const cand = `${tail} ${lines[i + 1]}`;
      if (measure(cand, face, size, tracking) <= max) {
        ws.pop();
        lines[i] = ws.join(' ');
        lines[i + 1] = cand;
      }
    }
  }
  return lines;
}
