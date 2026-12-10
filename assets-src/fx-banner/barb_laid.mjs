// THE PENNANT AS THE PAINTER LAYS IT, written out for barb_look.py (O2505, the dark barbs at the tails' points;
// no still of the game). The game's own painter (src/world/effects/status.ts, rallyPennant, at the game's own
// facts of src/world/effects/index.ts, pennantFacts) is handed a body's status item at the sizes of two
// windows and every part it lays is written down as laid. With --words the painter is laid under the game's
// words changed by those named (pennantWith), which is how a later tree lays the cloth as it was.
// The windows are this script's: the px a L and the px a point of the screen it is told, no number of the game.
//   node assets-src/fx-banner/barb_laid.mjs --out <file.json> [--words '{"tip":99}'] [--windows computer:64.9:1,phone:128.6:3]
import { writeFileSync } from 'node:fs';
import { openTs } from '../../tools/load-ts.mjs';

const arg = (name, or) => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? or : process.argv[i + 1]; };
const out = arg('out');
if (!out) throw new Error('--out <file.json>');
const words = arg('words') ? JSON.parse(arg('words')) : null;
const windows = String(arg('windows', 'computer:64.9:1,phone:128.6:3')).split(',').map((w) => { const [name, k, pt] = w.split(':'); return { name, pxL: Number(k), pxPt: Number(pt) }; });
const ts = await openTs();
try {
  const status = await ts.load('src/world/effects/status.ts');
  const { pennantFacts } = await ts.load('src/world/effects/index.ts');
  const facts = pennantFacts();
  const painter = words ? status.pennantWith({ ...status.PENNANT, ...words }, facts) : status.rallyPennant(facts);
  // a body's radius of this script's own, in L: the pennant's size does not hang on it, its place does
  const body = 0.4;
  const beat = facts.beatTicks;
  const laid = [];
  for (const w of windows) {
    for (const [when, now] of [['at rest', 0], ['the swing one way', beat / 4], ['the swing the other way', (beat * 3) / 4]]) {
      const parts = [];
      painter({ kind: status.STATUS_KIND, id: 0, x: 0, y: 0, x2: 0, y2: 0, size: body, size2: 0, angle: 0, arc: 0, facing: 1, look: status.RALLIED_LOOK, form: '', t: 0, value: 0, flags: 0 }, {
        now, pointL: w.pxPt / w.pxL, pixelL: 1 / w.pxL,
        add: (shape, x, y, sx, sy, rot, colour, alpha) => parts.push({ shape, x, y, sx, sy, rot, colour, alpha }),
        picture: () => { throw new Error('the pennant lays no picture of a pack'); },
      });
      laid.push({ window: w.name, pxL: w.pxL, pxPt: w.pxPt, when, now, parts });
    }
  }
  writeFileSync(out, JSON.stringify({ words: words ?? 'the game\'s', cloth: status.PENNANT_CLOTH, staff: status.PENNANT_STAFF, laid }, null, 1));
  console.log(`${out}: ${laid.map((l) => `${l.window} ${l.when}: ${l.parts.length}`).join('; ')}`);
} finally { await ts.close(); }
