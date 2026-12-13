// Small animated illustrations, one per project. Each draws into a 240×200
// box and returns { css, defs, body }. The base (unanimated) state of every
// element is a good-looking resting frame: that is what static renderers and
// reduced-motion viewers see.
import { r, smooth, rng } from '../lib/svg.mjs';
import { text } from '../lib/text.mjs';

// ── FlClashM: one switch, many routes ──────────────────────────────────────
function toggle(t, a, id) {
  const ys = [28, 64, 136, 172];
  const inL = ys.map((y) => `M-8 ${y}C40 ${y} 40 100 66 100`);
  const outL = ys.map((y) => `M174 100C200 100 200 ${y} 248 ${y}`);
  const lines = [...inL, ...outL];
  const css = `
  .${id}-flow { stroke-dasharray: 3 7; animation: ${id}-dash 1.1s linear infinite, ${id}-on 7s ease-in-out infinite; }
  .${id}-track { animation: ${id}-on 7s ease-in-out infinite; }
  .${id}-knob { animation: ${id}-knob 7s cubic-bezier(.6,.05,.25,1) infinite; }
  @keyframes ${id}-dash { to { stroke-dashoffset: -20; } }
  @keyframes ${id}-on { 0%, 26% { opacity: 0; } 36%, 84% { opacity: 1; } 94%, 100% { opacity: 0; } }
  @keyframes ${id}-knob { 0%, 26% { transform: translateX(-52px); } 34%, 84% { transform: translateX(0); } 92%, 100% { transform: translateX(-52px); } }`;
  const body = `
  <g stroke="${t.line2}" stroke-width="1.2">${lines.map((d) => `<path d="${d}"/>`).join('')}</g>
  <g stroke="${a}" stroke-width="1.6" stroke-linecap="round">${lines.map((d) => `<path class="${id}-flow" d="${d}"/>`).join('')}</g>
  <rect x="64" y="70" width="112" height="60" rx="30" fill="${t.line2}"/>
  <rect class="${id}-track" x="64" y="70" width="112" height="60" rx="30" fill="${a}"/>
  <g class="${id}-knob">
    <circle cx="146" cy="102" r="24" fill="#000" opacity=".18"/>
    <circle cx="146" cy="100" r="24" fill="${t.name === 'dark' ? t.ink : '#fff'}"/>
  </g>`;
  return { css, body };
}

// ── qWDTT: a tunnel that sounds like a call ────────────────────────────────
function call(t, a, id) {
  const n = 21;
  let bars = '';
  let css = `
  .${id}-bar { transform-box: fill-box; transform-origin: center; animation: ${id}-talk 1.6s ease-in-out infinite alternate; }
  @keyframes ${id}-talk { 0% { transform: scaleY(.28); } 100% { transform: scaleY(1); } }
  .${id}-pkt { offset-path: path('M-10 160C40 138 80 182 120 160S200 138 250 160'); animation: ${id}-go 3.2s linear infinite; }
  @keyframes ${id}-go { from { offset-distance: 0%; } to { offset-distance: 100%; } }`;
  for (let i = 0; i < n; i++) {
    const x = 120 + (i - (n - 1) / 2) * 10;
    const env = Math.exp(-(((i - (n - 1) / 2) / 6) ** 2));
    const h = 14 + 92 * env * (0.6 + 0.4 * Math.abs(Math.sin(i * 1.7)));
    const delay = -((i * 0.37) % 1.6);
    bars += `<rect class="${id}-bar" x="${r(x - 2.5)}" y="${r(88 - h / 2)}" width="5" height="${r(h)}" rx="2.5" fill="${a}" opacity="${r(0.45 + 0.55 * env, 2)}" style="animation-delay:${r(delay, 2)}s"/>`;
  }
  const body = `
  <path d="M-10 160C40 138 80 182 120 160S200 138 250 160" stroke="${t.line2}" stroke-width="1.2" stroke-dasharray="2 5"/>
  ${bars}
  ${[0, 1, 2].map((k) => `<circle class="${id}-pkt" r="3.5" fill="${a}" style="animation-delay:${-k * 1.07}s"/>`).join('')}`;
  return { css, body };
}

// ── Петрович: a speaker that listens ───────────────────────────────────────
function voice(t, a, id) {
  const R = rng(3);
  let dots = '';
  for (let y = 60; y <= 140; y += 7) {
    for (let x = 80; x <= 160; x += 7) {
      const dx = x - 120 + ((y / 7) % 2) * 3.5;
      if (dx * dx + (y - 100) ** 2 < 40 * 40) dots += `<circle cx="${r(120 + dx)}" cy="${y}" r="1.15"/>`;
    }
  }
  const css = `
  .${id}-ring { transform-box: view-box; transform-origin: 120px 100px; animation: ${id}-spin 3.6s linear infinite; }
  .${id}-wave { transform-box: view-box; transform-origin: 120px 100px; animation: ${id}-wave 3.6s cubic-bezier(.2,.6,.3,1) infinite; }
  @keyframes ${id}-spin { to { transform: rotate(360deg); } }
  @keyframes ${id}-wave { 0% { transform: scale(1); opacity: .7; } 100% { transform: scale(1.85); opacity: 0; } }`;
  void R;
  const body = `
  ${[0, 1, 2].map((k) => `<circle class="${id}-wave" cx="120" cy="100" r="56" stroke="${a}" stroke-width="1.4" opacity="${r(0.35 - k * 0.1, 2)}" style="animation-delay:${-k * 1.2}s"/>`).join('')}
  <circle cx="120" cy="104" r="50" fill="#000" opacity=".16"/>
  <circle cx="120" cy="100" r="50" fill="${t.raise}" stroke="${t.line2}"/>
  <g fill="${t.muted}" opacity=".55">${dots}</g>
  <circle cx="120" cy="100" r="54" stroke="${t.line2}" stroke-width="3"/>
  <g class="${id}-ring">
    <circle cx="120" cy="100" r="54" stroke="${a}" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="70 270" opacity=".35" filter="url(#${id}-blur)"/>
    <circle cx="120" cy="100" r="54" stroke="${a}" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="70 270"/>
  </g>`;
  const defs = `<filter id="${id}-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>`;
  return { css, body, defs };
}

// ── Kobra OS: printing a vase, layer by layer ──────────────────────────────
function print(t, a, id) {
  const N = 17;
  const top = 46;
  const bottom = 162;
  const rad = (h) => 30 + 22 * Math.sin(Math.PI * Math.min(1, h * 1.25)) ** 1.4 - 8 * Math.max(0, h - 0.75) * 4 + 6 * Math.max(0, h - 0.92) * 12;
  const D = 9;
  const step = 0.82 / N;
  let layers = '';
  let css = `
  .${id}-noz { animation: ${id}-noz ${D}s cubic-bezier(.5,0,.5,1) infinite; }
  .${id}-wig { animation: ${id}-wig .5s ease-in-out infinite alternate; }
  @keyframes ${id}-wig { from { transform: translateX(-18px); } to { transform: translateX(18px); } }
  @keyframes ${id}-noz { 0% { transform: translateY(0); } 82% { transform: translateY(${r(top - bottom)}px); } 92% { transform: translateY(${r(top - bottom - 18)}px); } 100% { transform: translateY(0); } }`;
  for (let i = 0; i < N; i++) {
    const h = i / (N - 1);
    const y = bottom - h * (bottom - top);
    const rx = rad(h);
    const ry = rx * 0.3;
    const p0 = r(i * step * 100, 1);
    const p1 = r(p0 + 3, 1);
    css += `\n  .${id}-l${i} { animation: ${id}-l${i} ${D}s linear infinite; }
  @keyframes ${id}-l${i} { 0%, ${p0}% { opacity: 0; } ${p1}%, 88% { opacity: 1; } 96%, 100% { opacity: 0; } }`;
    const back = `M${r(120 - rx)} ${r(y)}A${r(rx)} ${r(ry)} 0 0 1 ${r(120 + rx)} ${r(y)}`;
    const front = `M${r(120 - rx)} ${r(y)}A${r(rx)} ${r(ry)} 0 0 0 ${r(120 + rx)} ${r(y)}`;
    const mix = i / (N - 1);
    layers += `<g class="${id}-l${i}"><path d="${back}" stroke="${a}" stroke-opacity=".28" stroke-width="1.4"/><path d="${front}" stroke="${a}" stroke-opacity="${r(0.55 + 0.45 * mix, 2)}" stroke-width="2.2" stroke-linecap="round"/></g>`;
  }
  const by = bottom + 14;
  const body = `
  <path d="M${120 - 96} ${by}L${120} ${by - 24}L${120 + 96} ${by}L${120} ${by + 24}Z" fill="${t.raise}" stroke="${t.line2}"/>
  <path d="M${120 - 96} ${by}L${120} ${by + 24}L${120 + 96} ${by}" stroke="${t.line2}" stroke-width="1"/>
  ${layers}
  <g class="${id}-noz"><g class="${id}-wig">
    <path d="M100 ${bottom - 40}h40v20h-40z" fill="${t.ink2}"/>
    <path d="M110 ${bottom - 20}h20l-6 9h-8z" fill="${t.ink}"/>
    <rect x="96" y="${bottom - 52}" width="48" height="12" rx="3" fill="${t.line2}"/>
    <circle cx="120" cy="${bottom - 8}" r="2.6" fill="${a}"/>
  </g></g>`;
  return { css, body };
}

// ── Iris: an aperture that breathes ────────────────────────────────────────
function iris(t, a, id) {
  const n = 7;
  const R = 74;
  const C = [120, 100];
  const blades = (open) => {
    const phi = 0.35 + (open - 14) * 0.022;
    const V = [];
    for (let i = 0; i < n; i++) {
      const ang = phi + (i * 2 * Math.PI) / n;
      const vr = open / Math.cos(Math.PI / n);
      V.push([C[0] + vr * Math.cos(ang), C[1] + vr * Math.sin(ang)]);
    }
    const hit = (p, q) => {
      // Ray from p through q until it meets the outer circle.
      const dx = q[0] - p[0];
      const dy = q[1] - p[1];
      const fx = p[0] - C[0];
      const fy = p[1] - C[1];
      const A = dx * dx + dy * dy;
      const B = 2 * (fx * dx + fy * dy);
      const Cc = fx * fx + fy * fy - (R + 4) ** 2;
      const tt = (-B + Math.sqrt(B * B - 4 * A * Cc)) / (2 * A);
      return [p[0] + dx * tt, p[1] + dy * tt];
    };
    return V.map((v, i) => {
      const nxt = V[(i + 1) % n];
      const prv = V[(i - 1 + n) % n];
      const E = hit(v, nxt);
      const Ep = hit(prv, v);
      return `M${r(v[0], 2)} ${r(v[1], 2)}L${r(nxt[0], 2)} ${r(nxt[1], 2)}L${r(E[0], 2)} ${r(E[1], 2)}A${R + 4} ${R + 4} 0 0 0 ${r(Ep[0], 2)} ${r(Ep[1], 2)}Z`;
    });
  };
  const frames = [40, 30, 14, 14, 30, 40, 40];
  const shapes = frames.map(blades);
  const rest = blades(34);
  const fills = t.name === 'dark' ? ['#23262D', '#1C1F25'] : ['#FFFFFF', '#F1ECE2'];
  let body = `
  <circle cx="120" cy="100" r="${R + 14}" fill="${t.raise}" stroke="${t.line2}"/>
  ${Array.from({ length: 48 }, (_, i) => {
    const ang = (i / 48) * Math.PI * 2;
    const l = i % 4 === 0 ? 7 : 3.5;
    const r1 = R + 13;
    return `<line x1="${r(120 + r1 * Math.cos(ang), 2)}" y1="${r(100 + r1 * Math.sin(ang), 2)}" x2="${r(120 + (r1 - l) * Math.cos(ang), 2)}" y2="${r(100 + (r1 - l) * Math.sin(ang), 2)}" stroke="${t.muted}" stroke-width="1"/>`;
  }).join('')}
  <circle cx="120" cy="100" r="${R + 4}" fill="url(#${id}-lens)"/>
  <circle cx="120" cy="100" r="30" fill="url(#${id}-lens)" opacity=".9"/>
  <circle cx="110" cy="90" r="5" fill="#fff" opacity=".7" filter="url(#${id}-soft)"/>
  <circle cx="133" cy="113" r="2.4" fill="#fff" opacity=".45" filter="url(#${id}-soft)"/>
  <g clip-path="url(#${id}-clip)" stroke="${t.line2}" stroke-width="1" stroke-linejoin="round">`;
  rest.forEach((d, i) => {
    const values = shapes.map((s) => s[i]).join(';');
    body += `<path d="${d}" fill="${fills[i % 2]}"><animate attributeName="d" dur="7s" repeatCount="indefinite" values="${values}" keyTimes="0;.18;.38;.55;.75;.9;1" calcMode="spline" keySplines="${Array(6).fill('.45 0 .3 1').join(';')}"/></path>`;
  });
  body += `</g>
  <circle cx="120" cy="100" r="${R + 4}" stroke="${t.ink2}" stroke-width="1.5"/>`;
  const defs = `
  <radialGradient id="${id}-lens" cx="0.42" cy="0.4" r="0.7">
    <stop offset="0" stop-color="#0b0c10"/>
    <stop offset=".5" stop-color="#0b0c10"/>
    <stop offset=".78" stop-color="${a}" stop-opacity=".55"/>
    <stop offset=".9" stop-color="${a}" stop-opacity=".9"/>
    <stop offset="1" stop-color="#15171c"/>
  </radialGradient>
  <filter id="${id}-soft" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="3"/></filter>
  <clipPath id="${id}-clip"><circle cx="120" cy="100" r="${R + 4}"/></clipPath>`;
  return { body, defs, css: '' };
}

// ── Vimium C: two keystrokes, one screenshot ──────────────────────────────
function keys(t, a, id) {
  const D = 6.5;
  const key = (x, cls) => `
    <rect x="${x}" y="134" width="50" height="50" rx="10" fill="${t.line2}"/>
    <g class="${cls}">
      <rect x="${x}" y="128" width="50" height="50" rx="10" fill="${t.raise}" stroke="${t.line2}"/>
      ${text('s', { x: x + 25, y: 161, face: 'monoMedium', size: 24, anchor: 'middle' }, `fill="${t.ink}"`)}
    </g>`;
  const sel = { x: 128, y: 74, w: 92, h: 46 };
  const per = 2 * (sel.w + sel.h);
  const css = `
  .${id}-k1 { animation: ${id}-k1 ${D}s ease-in-out infinite; }
  .${id}-k2 { animation: ${id}-k2 ${D}s ease-in-out infinite; }
  @keyframes ${id}-k1 { 0%, 6% { transform: translateY(0); } 9%, 12% { transform: translateY(5px); } 15%, 100% { transform: translateY(0); } }
  @keyframes ${id}-k2 { 0%, 16% { transform: translateY(0); } 19%, 22% { transform: translateY(5px); } 25%, 100% { transform: translateY(0); } }
  .${id}-sel { stroke-dasharray: ${r(per)}; animation: ${id}-sel ${D}s ease-in-out infinite; }
  @keyframes ${id}-sel { 0%, 26% { stroke-dashoffset: ${r(per)}; opacity: 1; } 42%, 88% { stroke-dashoffset: 0; opacity: 1; } 96%, 100% { stroke-dashoffset: 0; opacity: 0; } }
  .${id}-shade { animation: ${id}-shade ${D}s ease-in-out infinite; }
  @keyframes ${id}-shade { 0%, 40% { opacity: 0; } 46%, 88% { opacity: 1; } 96%, 100% { opacity: 0; } }
  .${id}-flash { animation: ${id}-flash ${D}s ease-out infinite; }
  @keyframes ${id}-flash { 0%, 48% { opacity: 0; } 50% { opacity: .55; } 60%, 100% { opacity: 0; } }
  .${id}-chip { animation: ${id}-chip ${D}s cubic-bezier(.3,1.4,.5,1) infinite; }
  @keyframes ${id}-chip { 0%, 54% { opacity: 0; transform: translateY(8px); } 62%, 88% { opacity: 1; transform: translateY(0); } 96%, 100% { opacity: 0; transform: translateY(0); } }`;
  const body = `
  <rect x="112" y="22" width="124" height="128" rx="10" fill="${t.raise}" stroke="${t.line2}"/>
  <path d="M112 42h124" stroke="${t.line2}"/>
  ${[0, 1, 2].map((i) => `<circle cx="${124 + i * 9}" cy="32" r="2.6" fill="${t.line2}"/>`).join('')}
  <rect x="${sel.x}" y="${sel.y}" width="${sel.w}" height="${sel.h}" rx="5" fill="${a}" opacity=".22"/>
  <path d="M${sel.x + 14} ${sel.y + 36}l16-16 12 10 14-18 22 24z" fill="${a}" opacity=".55"/>
  <rect x="124" y="54" width="70" height="6" rx="3" fill="${t.line2}"/>
  <rect x="124" y="128" width="98" height="5" rx="2.5" fill="${t.line}"/>
  <rect x="124" y="138" width="60" height="5" rx="2.5" fill="${t.line}"/>
  <path class="${id}-shade" fill-rule="evenodd" d="M113 43h122v106h-122zM${sel.x - 4} ${sel.y - 4}v${sel.h + 8}h${sel.w + 8}v-${sel.h + 8}z" fill="#000" opacity=".22"/>
  <rect class="${id}-sel" x="${sel.x - 4}" y="${sel.y - 4}" width="${sel.w + 8}" height="${sel.h + 8}" rx="7" stroke="${a}" stroke-width="2.2"/>
  <rect class="${id}-flash" x="${sel.x - 4}" y="${sel.y - 4}" width="${sel.w + 8}" height="${sel.h + 8}" rx="7" fill="#fff" opacity="0"/>
  ${key(4, `${id}-k1`)}${key(60, `${id}-k2`)}
  <g class="${id}-chip">
    <rect x="148" y="160" width="84" height="28" rx="14" fill="${a}"/>
    <path d="M162 174l5 5 9-10" stroke="${t.name === 'dark' ? t.bg : '#fff'}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
    ${text('PNG', { x: 184, y: 179, face: 'monoMedium', size: 14 }, `fill="${t.name === 'dark' ? t.bg : '#fff'}"`)}
  </g>`;
  return { css, body };
}

// ── FlClash: one stream, two ways ─────────────────────────────────────────
function split(t, a, id) {
  const up = 'M-10 100L84 100C140 100 150 46 250 46';
  const dn = 'M-10 100L84 100C140 100 150 154 250 154';
  const css = `
  .${id}-up { offset-path: path('${up}'); animation: ${id}-go 2.8s linear infinite; }
  .${id}-dn { offset-path: path('${dn}'); animation: ${id}-go 3.6s linear infinite; }
  @keyframes ${id}-go { from { offset-distance: 0%; } to { offset-distance: 100%; } }
  .${id}-dash { stroke-dasharray: 2 8; animation: ${id}-dash 1s linear infinite; }
  @keyframes ${id}-dash { to { stroke-dashoffset: -20; } }`;
  const body = `
  <path d="${dn}" stroke="${t.line2}" stroke-width="2"/>
  <path d="M190 30h60v32h-60z" fill="${a}" opacity=".12"/>
  <path d="${up}" stroke="${a}" stroke-width="2.2"/>
  <path class="${id}-dash" d="${up}" stroke="${t.bg}" stroke-width="2.6" opacity=".6"/>
  <circle cx="84" cy="100" r="9" fill="${t.raise}" stroke="${a}" stroke-width="2"/>
  <circle cx="84" cy="100" r="3" fill="${a}"/>
  <path d="M172 34l14 6v10c0 8-6 12-14 15-8-3-14-7-14-15V40z" fill="${t.raise}" stroke="${a}" stroke-width="1.8" stroke-linejoin="round" transform="translate(12 -6) scale(.9)"/>
  ${[0, 1, 2].map((k) => `<circle class="${id}-up" r="3.4" fill="${a}" style="animation-delay:${r(-k * 0.93, 2)}s"/>`).join('')}
  ${[0, 1].map((k) => `<circle class="${id}-dn" r="3" fill="${t.muted}" style="animation-delay:${r(-k * 1.8, 2)}s"/>`).join('')}`;
  return { css, body };
}

export const ART = { toggle, call, voice, print, iris, keys, split };
void smooth;
