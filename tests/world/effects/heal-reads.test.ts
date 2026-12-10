// A HEAL READS AS A HEAL (the keeper's row O2735, marked for the first ten minutes: "the heal's green and yellow
// motes over the knight's head read as a poison on him"; seen on the iPad, level 1; the page's own first ride
// heals at about its sixteenth second). What a fresh eye took for a poison, each held here:
//   WHERE: round dots that hang OVER HIS HEAD are a sign set on a body (a status); a heal is on him. No piece
//     of a heal is laid higher than his collar (his neck: over it are his helm and his plume), on any key of
//     his gallop or of his halt (../../../src/world/rider/rig.json: the seat of a key and the collar from it).
//   WHAT: a cloud of round dots is spores; a heal twinkles. Beside its motes it lays the four-pointed glint of
//     its own part (fx-rings/pickup, a piece of the kept take that no ring's look lays today (the gold status mark lays it in gold, status.ts STATUS_PIECES); no new take).
//   WHICH GREEN: the gold mote in a green whose red is over its blue is a yellow-green, the sick green. The
//     heal's green leans to blue: its red is the least of the three.
// Nothing of the rules is read or changed: a painter is a function of its item.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import type { EffectSettings, FrameBook } from '../../../src/world/effects/steel';
import { LOOK } from '../../../src/world/effects/steel';
import { REDUCE_MOTION, RINGS, RINGS_PART, RINGS_PART_SETTING, ringLight } from '../../../src/world/effects/rings';
import RIG from '../../../src/world/rider/rig.json';
import part from '../../../assets-src/fx-rings/part.json';
import pieces from '../../../assets-src/fx-rings/pieces/index.json';

/** The time limit of every test of this file, in milliseconds: it reads carried files (the lead's rule of Dec 4, 2026, 1:22 AM MT: at least 60,000). */
const CARRIED_FILE_MS = 60_000;
vi.setConfig({ testTimeout: CARRIED_FILE_MS });

type Laid = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; add: boolean };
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
function heal(t: number, flags = 0, flashing?: string): Laid[] {
  const laid: Laid[] = [];
  ringLight('heal', book, bright, UNIT)(item({ x: X, y: Y, size: UNIT, t, flags }), {
    now: 0,
    add: () => { throw new Error('a heal lays no stand-in shape'); },
    picture: (frame, x, y, sx, sy, rot, tint, alpha, _ax, _ay, add) => { laid.push({ frame, x, y, sx, sy, rot, tint, alpha, add: add === true }); },
    ...(flashing !== undefined ? { flashing } : {}),
  });
  return laid;
}
/** Every tick-like share of the life, its end left out (nothing is laid at the end). */
const SHARES = Array.from({ length: 60 }, (_, i) => i / 60);
const GLINT = `${RINGS_PART}/pickup`, MOTE = `${RINGS_PART}/spark`;
const ch = (c: number, at: number): number => (c >> at) & 0xff;

/** How high the knight's collar stands over his place, in L, at its lowest: over every painted key of his gallop and of his halt (the rig's marks, y down the screen). */
const collarUp = Math.min(...[...RIG.gallop, ...RIG.halt].map((key) => -((RIG.states as unknown as Record<string, { seat: number[] }>)[key]!.seat[1]! + RIG.collar[1]!)));

describe('a heal reads as a heal on the knight (O2735)', () => {
  it('the rig marks a collar above his place', () => {
    expect(collarUp).toBeGreaterThan(UNIT);
  });
  it('no piece of a heal is laid over his head: the middle of every piece stands at or under his collar, at every share of its life', () => {
    let seen = 0;
    for (const t of SHARES) for (const p of heal(t)) {
      seen++;
      expect(Y - p.y, `${p.frame} at ${t}`).toBeLessThanOrEqual(collarUp + 1e-9);
      expect(Y - p.y, `${p.frame} at ${t}`).toBeGreaterThan(0);          // and none under his place, on the floor
    }
    expect(seen).toBeGreaterThan(0);
  });
  it('it twinkles: beside its motes it lays the four-pointed glint of its part, more than one in its life, as paint, upright, never larger than painted', () => {
    const born = new Set<number>();
    for (const t of SHARES) for (const p of heal(t).filter((q) => q.frame === GLINT)) {
      born.add(p.x);
      // AS PAINT, NOT AS LIGHT ADDED (seen on the iPad's leaf of a11058f5, tick 3512): green light added over his
      // red caparison comes out yellow, the row's own fault again; paint holds its green over any ground
      expect(p.add).toBe(false);
      expect(p.rot).toBe(0);
      expect(p.sx / book(GLINT)!.wL).toBeLessThanOrEqual(1);
      expect(p.sx).toBeGreaterThan(heal(0.3).find((q) => q.frame === MOTE)!.sx);   // a glint is the larger: it is the sign, the motes its dust
    }
    expect(born.size).toBeGreaterThan(1);
    expect(heal(0.3).some((q) => q.frame === MOTE)).toBe(true);
    // every piece is a mote or a glint: nothing else, no ring
    for (const t of SHARES) for (const p of heal(t)) expect([GLINT, MOTE]).toContain(p.frame);
  });
  it('its green leans to blue and never to yellow: of its one tint the green is the most and the red the least', () => {
    const tints = new Set(SHARES.flatMap((t) => heal(t).map((p) => p.tint)));
    expect([...tints]).toEqual([RINGS.heal.tint]);
    const t = RINGS.heal.tint;
    expect(ch(t, 8)).toBeGreaterThan(ch(t, 0));
    expect(ch(t, 0)).toBeGreaterThan(ch(t, 16));
  });
  it('a glint rises straight up on him as a mote does, and under Reduce Motion it stands where it is born', () => {
    const last = new Map<number, number>();
    for (const t of SHARES) for (const p of heal(t).filter((q) => q.frame === GLINT)) {
      const before = last.get(p.x);
      if (before !== undefined) expect(p.y, `at ${t}`).toBeLessThan(before);
      last.set(p.x, p.y);
    }
    expect(last.size).toBeGreaterThan(1);
    const stood = new Map<number, number>();
    for (const t of SHARES) for (const p of heal(t, REDUCE_MOTION).filter((q) => q.frame === GLINT)) {
      const before = stood.get(p.x);
      if (before !== undefined) expect(p.y, `still at ${t}`).toBe(before);
      stood.set(p.x, p.y);
    }
    expect(stood.size).toBe(last.size);
    // standing or rising, the same pieces at the same strength
    for (const t of SHARES) expect(heal(t, REDUCE_MOTION).map((p) => [p.frame, p.x, p.alpha])).toEqual(heal(t).map((p) => [p.frame, p.x, p.alpha]));
  });
  it('under flashing off its light is not laid and its paint stays (the lead\'s rule: "the paint stays in both"): the glints, as without the word; under reduced no light is stronger than the Steel death\'s cap', () => {
    for (const t of SHARES) {
      const glints = heal(t).filter((p) => p.frame === GLINT);
      expect(heal(t, 0, 'off')).toEqual(glints);
      expect(heal(t, 0, 'reduced').filter((p) => !p.add)).toEqual(glints);
      for (const p of heal(t, 0, 'reduced').filter((q) => q.add)) expect(p.alpha).toBeLessThanOrEqual(LOOK.reducedCap);
    }
    expect(heal(0.3, 0, 'off').length).toBeGreaterThan(0);          // a rider with flashing off still sees that he is healed
    expect(heal(0.3).filter((p) => p.frame === MOTE).every((p) => p.add)).toBe(true);   // the motes stay light: small dust on a body
  });
  it('is spent at its end and is a function of its item alone', () => {
    expect(heal(1)).toEqual([]);
    expect(heal(0.4)).toEqual(heal(0.4));
  });
});
