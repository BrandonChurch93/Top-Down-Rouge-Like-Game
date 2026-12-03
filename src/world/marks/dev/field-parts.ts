// An enemy's health mark laid by the painter itself (field.ts, paintHealth), read as the pictures it lays
// (Q6's proof of a part the scene has no row for yet: until the contract has one the game lays its stand-in
// bar, so no still of the game can show the painted one).
//
//   FIELD_PACK=out/work/marks-paint/assets/common/pack.json FIELD_BARS=/tmp/bars.json FIELD_OUT=/tmp/parts.json \
//   npx vitest run -c src/world/marks/dev/field-parts.config.ts
//
// FIELD_BARS: a list of `{ x, y, radius, share }`, the bar's middle, the body's radius and the share of health
// left, in any one unit (field-parts.py finds them on a still of the game, in its pixels). The tool holds the
// pack's frames with no picture at all, calls the painter and writes every picture it laid, in the order laid:
// the frame, the place of its anchor, the width and the height it is drawn at, its tint, its strength and its
// anchor. `field-parts.py` lays those on the still. No number of the game is typed here.
import { readFileSync, writeFileSync } from 'node:fs';
import { it } from 'vitest';
import type { WorldSink } from '../../../contracts/world';
import { drop, hold, type PackJson } from '../../sheets/pack';
import { paintHealth } from '../field';

it('lays the health marks asked for and writes their pictures', () => {
  const env = process.env;
  const pack = JSON.parse(readFileSync(env.FIELD_PACK ?? 'out/work/marks-paint/assets/common/pack.json', 'utf8')) as PackJson;
  const bars = JSON.parse(readFileSync(env.FIELD_BARS ?? '/tmp/bars.json', 'utf8')) as { x: number; y: number; radius: number; share: number }[];
  const pictures: unknown[] = [];
  const sink: WorldSink = {
    add() { throw new Error('a health mark lays pictures only'); },
    picture(frame, x, y, sx, sy, rot, tint, alpha, ax, ay) { pictures.push({ frame, x, y, sx, sy, rot, tint, alpha, ax, ay }); },
  };
  hold(pack);
  try {
    for (const b of bars) if (!paintHealth(sink, b.x, b.y, b.radius, b.share)) throw new Error(`the pack ${pack.pack} holds no picture of the health mark`);
  } finally {
    drop(pack);
  }
  writeFileSync(env.FIELD_OUT ?? '/tmp/parts.json', JSON.stringify({ pack: pack.pack, bars: bars.length, pictures }));
});
