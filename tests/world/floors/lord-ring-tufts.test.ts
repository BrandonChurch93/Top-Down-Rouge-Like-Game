// NO SMALL STONES AND NO FLOWERS INSIDE A LORD'S LOCKED RING (row O244 of the keeper's list; kit/addenda/009-a-lords-ring.md, rule 5:
// "A ground decal is flat, stops nobody and stays. One case goes with the props: a decal that the card's own Arena
// line puts outside its rim ... is not drawn inside the locked ring. If today's fields seed no such decal, nothing
// is built for this.").
// THE READING, RULED BY THE LEAD (fb78, Dec 12, 2026, 4:18 PM MT): "YES to your pick as a working pick: inside a
// lords locked ring the small stones and the flowers are not drawn; the paving and the wear stay; the bed stays as
// it is ... The flowers go with the stones because they are growth of the grass and the card keeps the grass beyond
// the rim; the pick is mine now, its undo is the narrower reading (the small stones alone)". Land 1's lord's Arena
// line (game-plan/ENEMIES-lords.md l.53) reads "Flagstone seams help judge lanes; grass and whole pieces of rubble
// stay beyond the rim". Of what land 1's field seeds (src/world/floors/look.ts, DECALS: the wear, the paving, the
// small stones, the flowers) the small stones and the flowers are the two that line puts outside. The paving stays
// (the flagstones the line counts on) and the wear stays (rule 5's first sentence). A WORKING LOOK, not a finished one.
// THE RULE ASKED: while the ground's item carries a lord's locked ring (src/contracts/world.ts, `lordRing`; the scene
// lays it, src/scenes/level/model.ts), the floor's painter draws no picture of the small stones and none of the
// flowers whose box reaches inside that ring; every other picture of the ground is drawn as without the ring, and
// with no ring nothing changes.
// RED TODAY: `lordRing` is read in no file of src/world/floors. It stands alone on a red name of its own.
// It is not about the view and lays no bed: one box of the field in L. It types no number of the game: the ring's
// radius is the data's (lord_arena_radius_L); its own box and the ring's places are named below.
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/settings';
import { PART } from '../../../src/world/floors/layout';
import { paintGround } from '../../../src/world/floors/index';
import { SUMS_MS } from './limits';

interface Laid { readonly frame: string; readonly x: number; readonly y: number; readonly sx: number; readonly sy: number; readonly rot: number; readonly alpha: number }
const short = (frame: string): string => frame.slice(PART.length + 1);
/** The two rows of small things by their frames' names (look.ts, DECALS: the row `stones` and the row `flowers`). */
const ROWS = { stones: /^stones_[a-z_]+$/, flowers: /^flowers_[a-z_]+$/ } as const;
const OUT = (frame: string): boolean => ROWS.stones.test(frame) || ROWS.flowers.test(frame);
const key = (p: Laid): string => `${p.frame}|${p.x}|${p.y}|${p.sx}|${p.sy}|${p.rot}|${p.alpha}`;
/** True where a picture's box, leaned as laid, reaches inside the circle. */
const inside = (p: Laid, ring: { x: number; y: number; r: number }): boolean => {
  const w = Math.abs(p.sx), h = Math.abs(p.sy), cos = Math.abs(Math.cos(p.rot)), sin = Math.abs(Math.sin(p.rot));
  const dx = Math.max(Math.abs(ring.x - p.x) - (w * cos + h * sin) / 2, 0);
  const dy = Math.max(Math.abs(ring.y - p.y) - (w * sin + h * cos) / 2, 0);
  return Math.hypot(dx, dy) < ring.r;
};
// The test's own, none a number of the game: the box of the Open Field painted (a middle and two sides, in L) and
// where in it the ring is locked (the rider's point may be anywhere: three places, one off the middle each way).
const BOX = { cx: 0, cy: 0, w: 60, h: 44 } as const;
const RINGS: readonly (readonly [number, number])[] = [[0, 0], [-7.25, 3.5], [9.4, -6.1]];

function laid(lordRing?: { x: number; y: number; r: number }): Laid[] {
  const out: Laid[] = [];
  const sink = { add: () => undefined, picture: (frame: string, x: number, y: number, sx: number, sy: number, rot: number, _tint: number, alpha: number) => void out.push({ frame, x, y, sx, sy, rot, alpha }), quality: 'high' } as unknown as WorldSink;
  const item = { kind: 'ground', id: 0, x: BOX.cx, y: BOX.cy, x2: BOX.w, y2: BOX.h, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: '', form: '', t: 0, value: 0, flags: 0, lordRing } as WorldItem;
  paintGround(item, sink);
  return out;
}

describe('no small stones and no flowers inside a lord\'s locked ring (addendum 009, rule 5; look.ts, DECALS)', () => {
  const r = settingNumber('lord_arena_radius_L');
  const plain = laid();

  it('with a ring locked, no picture of the small stones and none of the flowers reaches inside it', { timeout: SUMS_MS }, () => {
    for (const [x, y] of RINGS) {
      const ring = { x, y, r };
      expect(plain.filter((p) => ROWS.stones.test(short(p.frame)) && inside(p, ring)).length, 'the field has small stones there without the ring').toBeGreaterThan(0);
      expect(plain.filter((p) => ROWS.flowers.test(short(p.frame)) && inside(p, ring)).length, 'the field has flowers there without the ring').toBeGreaterThan(0);
      const got = laid(ring).filter((p) => inside(p, ring));
      expect({ ring: [x, y], stones_inside: got.filter((p) => ROWS.stones.test(short(p.frame))).length, flowers_inside: got.filter((p) => ROWS.flowers.test(short(p.frame))).length })
        .toEqual({ ring: [x, y], stones_inside: 0, flowers_inside: 0 });
    }
  });

  it('every other picture of the ground is drawn as without the ring: the stones and the flowers inside are taken away and nothing else moves', { timeout: SUMS_MS }, () => {
    for (const [x, y] of RINGS) {
      const ring = { x, y, r };
      const want = plain.filter((p) => !(OUT(short(p.frame)) && inside(p, ring))).map(key);
      expect(laid(ring).map(key)).toEqual(want);
    }
  });
});
