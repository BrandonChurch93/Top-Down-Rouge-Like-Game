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
import { expectPaintStays } from './flare-pairs';

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

/** PICK: the nearest length of the trace is no thinner than this share of the drawn stone's width. Under it the trace is a hair beside the stone. */
const SEEN_OF_STONE = 1 / 4;
// THE CORNER (T55; src/contracts/world.ts at `shape`: "on a flown circle `arc` how far it has flown since its way last turned, in L, to its place on this tick
// ..., so that a trace behind it lies on no ground past its corner; `arc` 0: not told or nought, as on a circle of no flight, and the trace is then drawn as
// before the word"; so it stood until kit/REQUESTS.md R228, see the clauses of R228 below: 0 is nought now and below 0 is not told). The rules say it on every tick a stone is listed (src/sim/weapons/rune_stones.ts, the word sinceTurn) and the scene hands it on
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
  /** How long a laid length is, in L: the bolt stands upright in its frame, its foot on the frame's own anchor (layBolt), so its length is its drawn height times the anchor's share. */
  const longOf = (p: Pic): number => p.sy * book(BOLT)!.ay;
  /** How far behind the stone the far end of the farthest length lies (the way is 0: behind is toward less x); 0 where no length is laid. */
  const reach = (pics: Pic[], x: number): number => paint(pics).reduce((far, p) => Math.max(far, x - p.x + longOf(p)), 0);
  /** Where length `bit` (from 1) begins behind the stone: the foot, and the lengths and gaps before it. */
  const begins = (bit: number): number => FOOT + (bit - 1) * (LONG + GAP);
  it('a stone long in flight whose way turned a step ago lays no length; each length BEGINS when the stone has flown one step and to that length\'s near end since the turn (it is drawn up to a step behind its place), and none sooner', () => {
    const whole = paint(fly()).length;
    expect(whole).toBe(STONE_TRACE.bits);
    expect(paint(fly({ arc: STEP }))).toEqual([]);
    for (let bits = 1; bits <= STONE_TRACE.bits; bits++) {
      const needs = STEP + begins(bits);
      expect(paint(fly({ arc: needs * 0.999 })).length, `just short of ${bits}`).toBe(bits - 1);
      expect(paint(fly({ arc: needs * 1.001 })).length, `just over ${bits}`).toBe(bits);
    }
  });
  // THE LENGTHS GROW IN (the keeper's row of this painter's own naming, his mail of Dec 10, 2026, 5:03 PM MT: "after a turn four ticks with no trace, then
  // lengths pop in whole"; kit/FAULTS.md, flicker or pop). SEEN on the leaf of the corner (assets-src/fx-stone/proof, 0bf365ce): a length stood whole on the
  // tick it first fitted and was not there the tick before. RED before the cure: between its near end and its far end a length was not laid at all.
  it('NO LENGTH POPS IN WHOLE: from its near end on a length is laid as long as the ground flown gives it, its foot where the whole length\'s foot lies, its far end on that ground\'s end; whole, it is the length it was', () => {
    const at = stone().x;
    for (let bits = 1; bits <= STONE_TRACE.bits; bits++) {
      let before = 0;
      for (let k = 1; k <= 8; k++) {
        const got = (LONG * k) / 8;
        const laid = paint(fly({ arc: STEP + begins(bits) + got }));
        expect(laid.length, `length ${bits}, ${k} eighths`).toBe(bits);
        // the lengths are laid from the stone out: the last is the one that grows
        const last = laid[laid.length - 1]!;
        expect(at - last.x, `length ${bits}: its foot`).toBeCloseTo(begins(bits), 9);
        expect(longOf(last), `length ${bits}, ${k} eighths: as long as the ground gives`).toBeCloseTo(got, 9);
        expect(longOf(last)).toBeGreaterThan(before);
        before = longOf(last);
        // and every length before it is whole
        for (const p of laid.slice(0, -1)) expect(longOf(p)).toBeCloseTo(LONG, 9);
      }
      // past its far end it grows no more
      expect(longOf(paint(fly({ arc: STEP + begins(bits) + LONG * 1.2 }))[bits - 1]!)).toBeCloseTo(LONG, 9);
    }
  });
  it('a length that grows is the bolt\'s own shape at its length, not a whole bolt cut nor a broad one squeezed: its breadth to its length as the whole length\'s, and its strength the whole one\'s', () => {
    const whole = paint(fly())[0]!;
    const half = paint(fly({ arc: STEP + FOOT + LONG / 2 }))[0]!;
    expect(half.sx / half.sy).toBeCloseTo(whole.sx / whole.sy, 12);
    expect(half.sy).toBeCloseTo(whole.sy / 2, 9);
    expect([half.alpha, half.tint, half.rot]).toEqual([whole.alpha, whole.tint, whole.rot]);
  });
  it('the same at a stone\'s first ticks, with no corner: its trace grows with the ground it has flown since the scene first listed it', () => {
    const laidAt = (ticks: number): Pic[] => paint(lay(line(), stone(), BORN + ticks));
    let before = 0, grew = 0;
    for (let ticks = 0; ticks <= 40; ticks++) {
      const far = reach(laidAt(ticks), stone().x);
      expect(far, `tick ${ticks}`).toBeLessThanOrEqual(ticks * STEP + 1e-9);
      expect(far, `tick ${ticks}`).toBeGreaterThanOrEqual(before - 1e-9);
      if (far > before + 1e-9) grew++;
      before = far;
    }
    // more ticks on which it grows than it has lengths: no length came whole on one tick
    expect(grew).toBeGreaterThan(STONE_TRACE.bits);
    expect(laidAt(40).length).toBe(STONE_TRACE.bits);
  });
  it('whatever it has flown since the turn, no length reaches farther behind the stone than that', () => {
    const whole = FOOT + STONE_TRACE.bits * LONG + (STONE_TRACE.bits - 1) * GAP;
    for (let k = 1; k <= 40; k++) {
      const arc = (whole * 1.25 * k) / 40;
      const far = reach(fly({ arc }), stone().x);
      expect(far, `flown ${arc} L since the turn`).toBeLessThanOrEqual(Math.max(0, arc - STEP) + 1e-9);
    }
  });
  it('the lengths that are laid whole are the same ones, at the same places and strengths, as with no word: the word takes the far ones off, shortens the last and moves none', () => {
    const whole = fly();
    // flown, less the step: the two first lengths whole and half of the third
    const cut = fly({ arc: STEP + begins(3) + LONG / 2 });
    expect(paint(cut).length).toBe(3);
    const wholeOnes = (pics: Pic[]): Pic[] => pics.filter((p) => p.frame === BOLT).filter((p) => stone().x - p.x < begins(3) - GAP / 2);
    expect(wholeOnes(cut)).toEqual(wholeOnes(whole));
    expect(paint(wholeOnes(cut)).length).toBe(2);
    // the third: its foot where the whole third's foot lies, its length what is left of the ground
    const third = paint(cut)[2]!, third0 = paint(whole)[2]!;
    expect([third.x, third.y, third.rot, third.alpha]).toEqual([third0.x, third0.y, third0.rot, third0.alpha]);
    expect(longOf(third)).toBeCloseTo(LONG / 2, 9);
    expect(body(cut)).toEqual(body(whole));
  });
  it('the step it is held back by is the step the scene tells (`size2`), not a number of this painter: a stone told twice the step is held twice as far', () => {
    expect(paint(fly({ arc: FOOT + 2 * STEP * 0.999, size2: 2 * STEP })).length).toBe(0);
    expect(paint(fly({ arc: FOOT + 2 * STEP * 1.001, size2: 2 * STEP })).length).toBe(1);
  });
  it('`arc` below 0 (not told; restated for R228, which takes nought out of this clause: nought is held below): the trace as before the word; and a stone listed two ticks lays no more than it has flown in them, however far the word says', () => {
    expect(paint(fly({ arc: NOT_TOLD })).length).toBe(STONE_TRACE.bits);
    expect(paint(fly({ arc: NOT_TOLD }))).toEqual(paint(fly({ arc: 99 })));
    expect(paint(lay(line(), stone({ arc: 99 }), BORN + 2))).toEqual(paint(lay(line(), stone(), BORN + 2)));
    expect(reach(lay(line(), stone({ arc: 99 }), BORN + 2), stone().x)).toBeLessThanOrEqual(2 * STEP + 1e-9);
    expect(paint(lay(line(), stone({ arc: 99 }), BORN)).length).toBe(0);
  });
});
// THE WORD RESTATED (kit/REQUESTS.md R228, Dec 10, 2026; src/contracts/world.ts at `shape`, T55: "`arc` 0 on a flown circle: nought, the tick of a turn or of
// the release, and no trace is laid behind it on that tick. `arc` below 0 on a flown circle: not told (its shape says no `sinceTurn`), and the trace is then
// drawn as before the word"). Before it one value stood for both ("`arc` 0: not told or nought") and this painter laid the trace as before the word on both; so
// on the one tick an edge SETS a stone on itself (the rules say nought there, src/sim/weapons/rune_stones.ts) the whole trace lay against the move of that set,
// on no way the stone flew.
describe('R228: on a flown stone `arc` 0 is nought and `arc` below 0 is not told', () => {
  it('`arc` BELOW 0 (not told): the trace is drawn as before the word: whole behind a stone long in flight, the same lengths as behind one told a way longer than the trace; and no more than it has flown since it was listed', () => {
    expect(paint(fly({ arc: -1 })).length).toBe(STONE_TRACE.bits);
    expect(paint(fly({ arc: -1 }))).toEqual(paint(fly({ arc: 99 })));
    expect(paint(lay(line(), stone({ arc: -1 }), BORN + 2))).toEqual(paint(lay(line(), stone({ arc: 99 }), BORN + 2)));
    expect(paint(lay(line(), stone({ arc: -1 }), BORN)).length).toBe(0);
  });
  it('`arc` 0 (NOUGHT: the tick of a turn or of the release): NO length of the trace is laid behind the stone on that tick, paint or light, however long it has been listed; the stone itself is laid as on any other tick', () => {
    const nought = fly({ arc: 0 });
    expect(nought.filter((p) => p.frame === BOLT)).toEqual([]);
    const told = fly({ arc: 99 });
    expect(told.filter((p) => p.frame === BOLT).length).toBeGreaterThan(0);
    expect(nought).toEqual(told.filter((p) => p.frame !== BOLT));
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
/** `arc` on a flown circle whose shape says no `sinceTurn` (the contract at `shape`, T55, as kit/REQUESTS.md R228 restates it): any length below 0. The stone of these clauses is not told unless a clause tells it. Until R228 the 0 it carried said the same. */
const NOT_TOLD = -1;
const stone = (over: Partial<WorldItem> = {}): WorldItem => ({ kind: 'shape', id: 2, x: 5, y: 6, x2: 1, y2: 1, size: R, size2: STEP, angle: 0, arc: NOT_TOLD, facing: 1, look: STONE_LOOK, form: 'base', t: 0.1, value: 0, shape: 'circle', stateSince: BORN, ...over } as WorldItem);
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
    // with Flashing on the paint under each light is raised by what the light gave up and held at 1 (flare.ts, FLARE): no farther length is stronger,
    // and the light over each farther one is weaker; where the light is not laid each farther length's paint is weaker
    const lights = fly().filter((p) => p.frame === BOLT && p.add);
    expect(lights.length).toBe(STONE_TRACE.bits);
    for (let j = 1; j < whole.length; j++) {
      expect(whole[j]!.alpha).toBeLessThanOrEqual(whole[j - 1]!.alpha);
      expect(lights[j]!.alpha).toBeLessThan(lights[j - 1]!.alpha);
    }
    for (const flashing of ['reduced', 'off']) {
      const pics = fly({}, { flashing });
      expect(pics.filter((p) => p.frame === BOLT && p.add)).toEqual([]);
      const alone = paint(pics);
      expect(alone[0]!.alpha).toBe(1);
      for (let j = 1; j < alone.length; j++) expect(alone[j]!.alpha).toBeLessThan(alone[j - 1]!.alpha);
      expectPaintStays(fly().filter((p) => p.frame === BOLT), alone, flashing);
    }
  });
  it('STAYS SHORT AND BROKEN (the plan\'s words): a gap between every two lengths, shorter than a length; the whole trace no farther behind the stone than it flies in a fifth of a second', () => {
    expect(STONE_TRACE.gapOfHit).toBeGreaterThan(0);
    expect(STONE_TRACE.gapOfHit).toBeLessThan(STONE_TRACE.bitOfHit);
    const whole = R * (STONES.share * STONE_TRACE.fromStone + STONE_TRACE.bits * STONE_TRACE.bitOfHit + (STONE_TRACE.bits - 1) * STONE_TRACE.gapOfHit);
    expect(whole).toBeLessThanOrEqual(STEP * SHORT_TICKS);
  });
});
