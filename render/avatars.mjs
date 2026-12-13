// node avatars.mjs
// Square avatars for the organisations: the org's stock colour, its motif in
// the second ink, cut-outs in the stock colour, paper speckle on top.
// Writes ../avatars/<org>.svg. GitHub wants a raster image, so convert to PNG
// in a browser (e.g. headless Chromium at 1024 × 1024) before uploading.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { INK, speckle } from './lib/svg.mjs';
import { MOTIF } from './scenes/art.mjs';
import { ORGS } from './content.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(here, '..', 'avatars');
const S = 1024;

// Where the 560 × 560 motif sits, per motif, so each looks centred.
const PLACE = {
  net: { s: 1.5, dx: 0, dy: 0 },
  burst: { s: 1.42, dx: 0, dy: 0 },
  hex: { s: 1.5, dx: 0, dy: 0 },
  boxes: { s: 1.5, dx: -40, dy: 30 },
};

fs.mkdirSync(OUT, { recursive: true });
for (const [org, o] of Object.entries(ORGS)) {
  const archive = o.inks[0] === 'black';
  const stock = INK[archive ? 'grey' : o.inks[0]];
  const ink = archive ? '#4A4743' : INK[o.inks[1]];
  const m = MOTIF[o.motif](true);
  const p = PLACE[o.motif];
  const sp = speckle('sp', '#F4F0E8', org.length);
  const t = `translate(${S / 2 + p.dx} ${S / 2 + p.dy}) scale(${p.s}) translate(-280 -280)`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}">
<defs>${sp.def}</defs>
<rect width="${S}" height="${S}" fill="${stock}"/>
<g transform="${t}"><g fill="${ink}">${m.b}</g><g fill="${stock}">${m.a}</g></g>
${sp.over(S, S)}
</svg>
`;
  fs.writeFileSync(path.join(OUT, `${org}.svg`), svg);
  console.log(`avatars/${org}.svg`);
}
