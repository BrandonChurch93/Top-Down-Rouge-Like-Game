// THE RUNE STONE READS AS A THING THROWN, NOT AS A GEM ON THE GROUND (the keeper's row O2742: "the Rune Stone
// reads as a gem at the horse's feet", the eye's on the leaf of the arsenal, assets-src/fx-arsenal/proof).
// The stone is a small round blue thing and so is a gem; what sets a thrown stone apart on one frame is the
// trace behind it (the plan's picture WE3-4 and its words, assets-src/fx-stone/sheet.py l.45: "Keep the
// connecting traces short and broken"). As built the trace was the bell's bolt squeezed to 0.6 of its own
// shape at 0.8 of the hit radius long, its paint at 0.68: a hair beside the stone at the game's size (SEEN on
// stills of the dev page's ride with the Rune Stones as the starter, main 57b00891).
// RED before the cure: the nearest length is thinner than a quarter of the drawn stone, squeezed, and not whole.
// What the scene hands is as tests/world/effects/stone-bounce.test.ts says it (model.ts l.4098): `angle` the
// way of the stone's last step, `size2` that step's length in L.
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { ROOT, buildPart, readPart, sharpest } from '../../../pipeline/art/pack.mjs';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { weaponLines } from '../../../src/world/effects/index';
import { BELL_PART } from '../../../src/world/effects/open';
import type { FrameBook } from '../../../src/world/effects/steel';
import { STONES, STONE_FRAMES, STONE_LIGHT_FRAMES, STONE_LOOK, STONE_PART, STONE_PART_SETTING, STONE_TRACE } from '../../../src/world/effects/stones';

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

/** PICK: the nearest length of the trace is no thinner than this share of the drawn stone's width. Under it the trace is a hair beside the stone. */
const SEEN_OF_STONE = 1 / 4;
// THE CORNER (T55; src/contracts/world.ts at `shape`: "on a flown circle `arc` how far it has flown since its way last turned, in L, to its place on this tick
// ..., so that a trace behind it lies on no ground past its corner; `arc` 0: not told or nought, as on a circle of no flight, and the trace is then drawn as
// before the word"). The rules say it on every tick a stone is listed (src/sim/weapons/rune_stones.ts, the word sinceTurn) and the scene hands it on
// (src/scenes/level/model.ts, at the circle). SEEN on the strip of the stones in motion (assets-src/fx-stone/proof, Dec 10, 2026): the trace swung whole to
// the new way on the tick after a bounce, over ground the stone had not flown.
// THE STONE IS DRAWN BEHIND ITS PLACE between two ticks: the scene lists it "back by the share of its last move not yet shown" (src/scenes/level/model.ts, at the
// shapes: its place less its step times that share), up to one whole step, and hands the word of the tick as the rules say it, to the stone's place ON the tick.
// The painter is told no share. So the trace is held one step shorter than the word: in no picture of the tick does a length lie past the corner. SEEN on the
// stills of Dec 10, 2026 (a picture at the tick's start): a length lay 4 px past the turn before this clause.
describe('the Rune Stone\'s trace lies on no ground past the stone\'s last corner (T55)', () => {
  const FOOT = R * STONES.share * STONE_TRACE.fromStone;
  const LONG = R * STONE_TRACE.bitOfHit;
  const GAP = R * STONE_TRACE.gapOfHit;
  /** How far behind the stone the far end of the farthest length lies (the way is 0: behind is toward less x); 0 where no length is laid. */
  const reach = (pics: Pic[], x: number): number => paint(pics).reduce((far, p) => Math.max(far, x - p.x + LONG), 0);
  it('a stone long in flight whose way turned a step ago lays no length; each length comes when the stone has flown its whole reach and one step since the turn (it is drawn up to a step behind its place), and none sooner', () => {
    const whole = paint(fly()).length;
    expect(whole).toBe(STONE_TRACE.bits);
    expect(paint(fly({ arc: STEP }))).toEqual([]);
    for (let bits = 1; bits <= STONE_TRACE.bits; bits++) {
      const needs = STEP + FOOT + bits * LONG + (bits - 1) * GAP;
      expect(paint(fly({ arc: needs * 0.999 })).length, `just short of ${bits}`).toBe(bits - 1);
      expect(paint(fly({ arc: needs * 1.001 })).length, `just over ${bits}`).toBe(bits);
    }
  });
  it('whatever it has flown since the turn, no length reaches farther behind the stone than that', () => {
    const whole = FOOT + STONE_TRACE.bits * LONG + (STONE_TRACE.bits - 1) * GAP;
    for (let k = 1; k <= 40; k++) {
      const arc = (whole * 1.25 * k) / 40;
      const far = reach(fly({ arc }), stone().x);
      expect(far, `flown ${arc} L since the turn`).toBeLessThanOrEqual(Math.max(0, arc - STEP) + 1e-9);
    }
  });
  it('the lengths that are laid are the same ones, at the same places and strengths, as with no word: the word takes the far ones off and moves none', () => {
    const whole = fly();
    const cut = fly({ arc: STEP + FOOT + 2 * LONG + GAP * 1.5 });
    expect(paint(cut).length).toBe(2);
    expect(cut.filter((p) => p.frame === BOLT)).toEqual(whole.filter((p) => p.frame === BOLT).filter((p) => stone().x - p.x + LONG <= FOOT + 2 * LONG + GAP * 1.5));
    expect(body(cut)).toEqual(body(whole));
  });
  it('the step it is held back by is the step the scene tells (`size2`), not a number of this painter: a stone told twice the step is held twice as far', () => {
    const one = FOOT + LONG;
    expect(paint(fly({ arc: one + 2 * STEP * 0.999, size2: 2 * STEP })).length).toBe(0);
    expect(paint(fly({ arc: one + 2 * STEP * 1.001, size2: 2 * STEP })).length).toBe(1);
  });
  it('`arc` 0 (not told, or nought on the tick the stone stands on its turn, when `angle` is still the way it came by): the trace as before the word; and a stone listed two ticks lays none, however far the word says', () => {
    expect(paint(fly({ arc: 0 })).length).toBe(STONE_TRACE.bits);
    expect(paint(lay(line(), stone({ arc: 99 }), BORN + 2))).toEqual(paint(lay(line(), stone(), BORN + 2)));
    expect(FOOT + LONG).toBeGreaterThan(2 * STEP);
    expect(paint(lay(line(), stone({ arc: 99 }), BORN + 2))).toEqual([]);
  });
});
/** PICK: "short" (sheet.py l.45): the whole trace reaches no farther behind the stone than the stone flies in this many of the rules' ticks, a fifth of a second. */
const SHORT_TICKS = ticksOf(1) / 5;

type Pic = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; add: boolean };
type Word = { flashing?: string; brightnessPct?: number };
function lay(painter: WorldPainter, item: WorldItem, now: number, word: Word = {}): Pic[] {
  const pics: Pic[] = [];
  painter(item, {
    now, brightnessPct: 100, ...word,
    add: () => {},
    picture: (frame: string, x: number, y: number, sx: number, sy: number, rot: number, tint: number, alpha: number, _ax: number, _ay: number, add: boolean) => { pics.push({ frame, x, y, sx, sy, rot, tint, alpha, add: add === true }); },
  } as unknown as WorldSink);
  return pics;
}
// The frames as the pack's own script makes them of the two parts (pipeline/art/pack.mjs), not as this file thinks they are.
const FRAMES = (() => {
  const out = new Map<string, { wL: number; hL: number; ax: number; ay: number }>();
  for (const name of [STONE_PART, BELL_PART]) {
    const read = readPart(join(ROOT, 'assets-src', name)) as { part: unknown; faults: string[] };
    if (read.faults.length) throw new Error(read.faults.join('; '));
    for (const f of (buildPart(read.part, sharpest().pxPerL) as { frames: { key: string; wL: number; hL: number; ax: number; ay: number }[] }).frames) out.set(f.key, { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay });
  }
  return out;
})();
const book: FrameBook = (name) => FRAMES.get(name) ?? null;
const R = settingNumber(STONE_PART_SETTING);
const STEP = settingNumbers('w_runestones_speed_L_s')[0]! / ticksOf(1);
const BORN = 400;
const BOLT = STONE_LIGHT_FRAMES.bolt;
const stone = (over: Partial<WorldItem> = {}): WorldItem => ({ kind: 'shape', id: 2, x: 5, y: 6, x2: 1, y2: 1, size: R, size2: STEP, angle: 0, arc: 0, facing: 1, look: STONE_LOOK, form: 'base', t: 0.1, value: 0, shape: 'circle', stateSince: BORN, ...over } as WorldItem);
const line = (): WorldPainter => {
  const l = weaponLines(book).find((x) => x.look === STONE_LOOK);
  if (!l) throw new Error('no line for the Rune Stones');
  return l.painter;
};
/** A stone long in flight (every length of its trace laid), as the painter lays it. */
const fly = (over: Partial<WorldItem> = {}, word: Word = {}): Pic[] => lay(line(), stone(over), BORN + 60, word);
const paint = (pics: Pic[]): Pic[] => pics.filter((p) => p.frame === BOLT && !p.add);
const body = (pics: Pic[]): Pic => pics.find((p) => STONE_FRAMES.includes(p.frame as (typeof STONE_FRAMES)[number]))!;

describe('the Rune Stone reads as a thing thrown (O2742)', () => {
  it('THE TRACE IS SEEN BESIDE THE STONE: its nearest length is no thinner than a quarter of the drawn stone, at the data\'s radius and at the cap of Area', () => {
    for (const mult of [1, settingNumber('area_mult_cap')]) {
      const pics = fly({ size: R * mult });
      const near = paint(pics)[0]!;
      const drawn = body(pics);
      expect(Math.abs(near.sx), `Area ${mult}`).toBeGreaterThanOrEqual(Math.min(drawn.sx, drawn.sy) * SEEN_OF_STONE);
    }
  });
  it('IS THE BOLT\'S OWN SHAPE, not squeezed (a squeezed bolt is a line): every length is laid at the width its picture has at that length', () => {
    const f = FRAMES.get(BOLT)!;
    for (const p of paint(fly())) expect(Math.abs(p.sx) / p.sy).toBeCloseTo(f.wL / f.hL, 9);
  });
  it('ITS NEAREST LENGTH IS WHOLE PAINT at the player\'s whole Effect brightness, and each farther one weaker; under flashing reduced and off the paint stays as it is and no light is added', () => {
    const whole = paint(fly());
    expect(whole.length).toBe(STONE_TRACE.bits);
    expect(whole[0]!.alpha).toBe(1);
    for (let j = 1; j < whole.length; j++) expect(whole[j]!.alpha).toBeLessThan(whole[j - 1]!.alpha);
    for (const flashing of ['reduced', 'off']) {
      const pics = fly({}, { flashing });
      expect(pics.filter((p) => p.frame === BOLT && p.add)).toEqual([]);
      expect(paint(pics).map((p) => p.alpha)).toEqual(whole.map((p) => p.alpha));
    }
  });
  it('STAYS SHORT AND BROKEN (the plan\'s words): a gap between every two lengths, shorter than a length; the whole trace no farther behind the stone than it flies in a fifth of a second', () => {
    expect(STONE_TRACE.gapOfHit).toBeGreaterThan(0);
    expect(STONE_TRACE.gapOfHit).toBeLessThan(STONE_TRACE.bitOfHit);
    const whole = R * (STONES.share * STONE_TRACE.fromStone + STONE_TRACE.bits * STONE_TRACE.bitOfHit + (STONE_TRACE.bits - 1) * STONE_TRACE.gapOfHit);
    expect(whole).toBeLessThanOrEqual(STEP * SHORT_TICKS);
  });
});
