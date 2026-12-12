// NO POINT OF A HEAL OVER HIS COLLAR (the keeper's row O2821: "THE UPPER POINTS OF A HEAL'S GLINT REACH OVER THE
// KNIGHT'S COLLAR AND CROSS HIS HELM, ON THE HEAL BUILT FOR ROW O2735: THE MIDDLE OF EACH PART IS HELD UNDER THE
// COLLAR, ITS POINTS ARE NOT."; my own naming of Dec 10, 2026, measured then on a still of the game).
// heal-reads.test.ts holds the MIDDLE of every piece at or under his collar. A piece is laid about its middle:
// the paint of a glint stands as far over it as the piece is painted over its own anchor, and that upper point
// crossed his helm. Held here: the UPPER EDGE of every piece as it is laid (its place, and over it the share of
// its laid height that lies over its anchor) stands at or under the collar, at every share of its life, rising
// or standing still. And the cure is no push onto the floor: the lower edge of every piece stays over his place.
// Nothing of the rules is read or changed: a painter is a function of its item.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import type { EffectSettings, FrameBook } from '../../../src/world/effects/steel';
import { REDUCE_MOTION, RINGS, RINGS_PART, RINGS_PART_SETTING, ringLight } from '../../../src/world/effects/rings';
import RIG from '../../../src/world/rider/rig.json';
import part from '../../../assets-src/fx-rings/part.json';
import pieces from '../../../assets-src/fx-rings/pieces/index.json';

/** The time limit of every test of this file, in milliseconds: it reads carried files (the lead's rule of Dec 4, 2026, 1:22 AM MT: at least 60,000). */
const CARRIED_FILE_MS = 60_000;
vi.setConfig({ testTimeout: CARRIED_FILE_MS });

/** A piece as it is laid: its place, its height, and the share of that height that lies OVER its place (the anchor, from the top). */
type Laid = { frame: string; y: number; sy: number; ay: number; rot: number; alpha: number };
const UNIT = settingNumber(RINGS_PART_SETTING);
const perPx = UNIT / part.size.px;
const book: FrameBook = (name) => {
  const piece = name.slice(RINGS_PART.length + 1) as keyof typeof pieces.sizePx;
  const s = pieces.sizePx[piece];
  if (!name.startsWith(`${RINGS_PART}/`) || !s) return null;
  const [x0, y0, x1, y1] = pieces.pieces[piece].paintBox as [number, number, number, number];
  return { wL: s[0]! * perPx, hL: s[1]! * perPx, ax: (part.anchor[0]! - x0) / (x1 - x0), ay: (part.anchor[1]! - y0) / (y1 - y0) };
};
const bright = (): EffectSettings => ({ blood: true, brightness: 1 });
const item = (over: Partial<WorldItem>): WorldItem => ({ kind: 'ring', id: 1, x: 0, y: 0, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: 'heal', form: '', t: 0, value: 0, flags: 0, ...over } as WorldItem);
const X = 3, Y = 4;
function heal(t: number, flags = 0): Laid[] {
  const laid: Laid[] = [];
  ringLight('heal', book, bright, UNIT)(item({ x: X, y: Y, size: UNIT, t, flags }), {
    now: 0,
    add: () => { throw new Error('a heal lays no stand-in shape'); },
    picture: (frame, _x, y, _sx, sy, rot, _tint, alpha, _ax, ay) => { laid.push({ frame, y, sy, ay: ay ?? 0, rot, alpha }); },
  });
  return laid;
}
/** Every tick-like share of the life, its end left out (nothing is laid at the end). */
const SHARES = Array.from({ length: 60 }, (_, i) => i / 60);
const GLINT = `${RINGS_PART}/pickup`, MOTE = `${RINGS_PART}/spark`;
/** Rising, and standing where it is born (Reduce Motion). */
const WAYS: readonly (readonly [string, number])[] = [['rising', 0], ['standing still under Reduce Motion', REDUCE_MOTION]];

/** How high the knight's collar stands over his place, in L, at its lowest: over every painted key of his gallop and of his halt (the rig's marks, y down the screen). */
const collarUp = Math.min(...[...RIG.gallop, ...RIG.halt].map((key) => -((RIG.states as unknown as Record<string, { seat: number[] }>)[key]!.seat[1]! + RIG.collar[1]!)));
/** The upper and the lower edge of a piece as laid, over his place, in L (an upright piece: its height runs up the screen). */
const upper = (p: Laid): number => (Y - p.y) + p.ay * p.sy;
const lower = (p: Laid): number => (Y - p.y) - (1 - p.ay) * p.sy;

describe('no point of a heal stands over the knight\'s collar (O2821)', () => {
  it('what the clauses stand on: every piece of a heal is upright and shown, its paint stands over its own place and under it, and the collar stands over his place', () => {
    let seen = 0;
    for (const [, flags] of WAYS) for (const t of SHARES) for (const p of heal(t, flags)) {
      seen++;
      expect([GLINT, MOTE]).toContain(p.frame);
      expect(p.rot).toBe(0);
      expect(p.alpha).toBeGreaterThan(0);
      expect(p.sy).toBeGreaterThan(0);
      expect(p.ay).toBeGreaterThan(0);
      expect(p.ay).toBeLessThan(1);
    }
    expect(seen).toBeGreaterThan(0);
    expect(collarUp).toBeGreaterThan(UNIT);
  });
  for (const [name, frame] of [['glint', GLINT], ['mote', MOTE]] as const) {
    it(`the UPPER EDGE of every ${name} stands at or under his collar at every share of its life, rising and standing still: none of its paint crosses his helm`, () => {
      for (const [way, flags] of WAYS) {
        let seen = 0, highest = -Infinity;
        for (const t of SHARES) for (const p of heal(t, flags).filter((q) => q.frame === frame)) { seen++; highest = Math.max(highest, upper(p)); }
        expect(seen, way).toBeGreaterThan(0);
        expect(highest, `the highest upper edge of a ${name}, ${way}, in L over his place (the collar: ${collarUp})`).toBeLessThanOrEqual(collarUp + 1e-9);
      }
    });
  }
  it('THE CONTROL: the cure is no push onto the floor: the lower edge of every piece stands over his place, at every share of its life, rising and standing still', () => {
    for (const [way, flags] of WAYS) {
      let seen = 0, lowest = Infinity;
      for (const t of SHARES) for (const p of heal(t, flags)) { seen++; lowest = Math.min(lowest, lower(p)); }
      expect(seen, way).toBeGreaterThan(0);
      expect(lowest, `the lowest lower edge of a piece, ${way}, in L over his place`).toBeGreaterThan(0);
    }
  });
  it('THE CONTROL: the cure drops no piece to pass: as many glints and as many motes are born in a life as its table names, each at a height of its own (read where each stands still, under Reduce Motion)', () => {
    const born = (frame: string): number => new Set(SHARES.flatMap((t) => heal(t, REDUCE_MOTION).filter((p) => p.frame === frame).map((p) => Math.round((Y - p.y) * 1e9)))).size;
    expect(born(GLINT)).toBe(RINGS.healGlints.count);
    expect(born(MOTE)).toBe(RINGS.heal.count);
    expect(RINGS.healGlints.count).toBeGreaterThan(1);
  });
});
