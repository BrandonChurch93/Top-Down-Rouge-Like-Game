// THE LIGHT OF THE WING SWEEP IN THE GAME, A WORKING LOOK (row O2121; the lead's fx171 of Dec 13, 2026, 4:30 AM MT: "THE THIRD
// PANE, the offer at the blows reach in the form of a spread wing, is THE WORKING LOOK"; "(a) it is built only after its feathers
// have an edge"; "(b) the light LIES ON THE HITS GROUND and does not travel with the horse after the step the hit falls"; "inside
// a foes danger mark it draws at the plans share for the listed weapons"; "Under Reduced and Off as your test of the third pane
// holds it"; "the root is read from the knight painters wing picture by its name"). Held here on the calls of the game's own
// painter (src/world/effects/mutations.ts, wingLight, WING_LIGHT, wingWords, wingsAs):
//   it is laid where the box tells his way and his facing (the lead's fx174 of 6:16 AM MT, (1)(b): "TWO WORDS MORE on the sweeps
//   boxes in both listings ...: his facing as drawn and his way on the ground, both of the sweeps tick"; their names by his scene242
//   of 6:45 AM MT: sweepFacing, sweepAngle, "no others"); where the box lacks either word the look is laid as built;
//   rooted at the middle of his drawn wing, its arm to the box's far end; each feather the Greatsword's whole cut (a piece with
//   an edge), hung on the arm toward his rear ON THE GROUND; no more than the hit; strongest at the root; whole on the hit and
//   gone within the life the data names for a flash of one tick, read from the item and never from the clock; paint alone under
//   reduced and off, paint under light at the game's share under on; a listed look. The frames' numbers are this file's.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { FLARE, paintUnder } from '../../../src/world/effects/flare';
import { PART as GREATSWORD_PART, SWING } from '../../../src/world/effects/greatsword';
import { MUTATION_HOLY, PULSE_PART, WING_LIGHT, mutationShapeLines, wingLight, wingWords } from '../../../src/world/effects/mutations';
import type { MutationPainters } from '../../../src/world/effects/mutations';
import type { FrameBook, SettingsOf } from '../../../src/world/effects/steel';

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

/** This file's own arc, life of a flash and listed life, in degrees and ticks: no number of the game. */
const ARC = 100, LIFE = 10, LISTED = 30, SINCE = 100, KEPT = 6;
const FEATHER = `${GREATSWORD_PART}/cut-${ARC}-${SWING.keys}`, PLUME = `${GREATSWORD_PART}/cut-${ARC}-${SWING.keys - 1}`, STREAK = `${PULSE_PART}/streak`;
const WING = { wL: 0.6, hL: 0.5, ax: 0.9, ay: 1.4 };
const FRAMES: Record<string, { wL: number; hL: number; ax: number; ay: number }> = {
  [STREAK]: { wL: 2, hL: 0.5, ax: 1, ay: 0.5 }, [WING_LIGHT.wingFrame]: WING, [FEATHER]: { wL: 1.3, hL: 3.4, ax: -0.6, ay: 0.5 }, [PLUME]: { wL: 1.4, hL: 2.3, ax: -0.5, ay: 0.7 },
};
const book: FrameBook = (name) => FRAMES[name] ?? null;
const settings = (() => ({ brightness: 1 })) as unknown as SettingsOf;
const facts = { flashLifeTicks: LIFE, wingArcDeg: ARC };

type Call = { frame: string; x: number; y: number; w: number; h: number; angle: number; alpha: number; ax: number; ay: number; added: boolean };
type Way = { x: number; y: number };
const HIS = { x: 5, y: 7 };
const HALF = 0.8, HALF_WIDE = 0.45;
const WAYS: Way[] = [{ x: 1, y: 0 }, { x: 0, y: -1 }, { x: -0.6, y: 0.8 }];
/** A box of the sweep: out from his place across his way to the side `side`, its `angle` the box's own way and its `facing` 1 as the contract has them. `told`: with `sweepAngle` his way and `sweepFacing` his, as the scene's builder is to lay them; else with neither, as listed before the words. */
function box(way: Way, side: number, facing: number, told = true, more: Record<string, unknown> = { until: SINCE + LISTED, t: 0 }): WorldItem {
  const hx = -way.y * side * HALF, hy = way.x * side * HALF;
  return { kind: 'shape', id: 9, look: MUTATION_HOLY, form: 'base', shape: 'box', x: HIS.x + hx, y: HIS.y + hy, x2: HIS.x + 2 * hx, y2: HIS.y + 2 * hy, size: HALF_WIDE, size2: 0, angle: Math.atan2(hy, hx), arc: 0, facing: 1, value: 0, flags: 0, state: 'live', stateSince: SINCE, ...(told ? { sweepFacing: facing, sweepAngle: Math.atan2(way.y, way.x) } : {}), ...more } as unknown as WorldItem;
}
/** The listed box at `age` ticks after the sweep's tick. */
const aged = (way: Way, side: number, facing: number, age: number): WorldItem => box(way, side, facing, true, { until: SINCE + LISTED, t: age / LISTED });
function run(painter: WorldPainter, item: WorldItem, now = SINCE, flashing?: string): Call[] {
  const calls: Call[] = [];
  const sink = {
    now, ...(flashing === undefined ? {} : { flashing }), add: () => undefined,
    picture: (frame: string, x: number, y: number, w: number, h: number, angle: number, _tint: unknown, alpha: number, ax: number, ay: number, added: boolean) => { calls.push({ frame, x, y, w, h, angle, alpha, ax, ay, added: added === true }); },
  } as unknown as WorldSink;
  painter(item, sink);
  return calls;
}
const light = wingLight(book, settings, facts);
/** The age at which the light stands whole and spread: the end of its opening, before it thins. */
const SPREAD = WING_LIGHT.openBy * LIFE;
const root = (facing: number): Way => ({ x: HIS.x + facing * (0.5 - WING.ax) * WING.wL, y: HIS.y + (0.5 - WING.ay) * WING.hL });
const paint = (calls: Call[], frame: string): Call[] => calls.filter((c) => c.frame === frame && !c.added);
const turned = (c: Call, vx: number, vy: number): Way => ({ x: vx * Math.cos(c.angle) - vy * Math.sin(c.angle), y: vx * Math.sin(c.angle) + vy * Math.cos(c.angle) });
/** A feather's own line as it is laid: from its end on the arm to its point. */
const line = (c: Call): Way => turned(c, (WING_LIGHT.featherTo[0] - WING_LIGHT.featherFrom[0]) * c.w, (WING_LIGHT.featherTo[1] - WING_LIGHT.featherFrom[1]) * c.h);
/** The side its rim bulges to, as it is laid (the piece's rim is its right side; a width under 0 is the piece mirrored). */
const rim = (c: Call): Way => turned(c, Math.sign(c.w), 0);
/** A streak's point: the piece is turned half round, its point at its left end. */
const point = (c: Call): Way => ({ x: c.x + c.w * Math.cos(c.angle - Math.PI), y: c.y + c.w * Math.sin(c.angle - Math.PI) });

describe('the light of the wing sweep in the game: the spread wing at the blow\'s reach, a working look', () => {
  it('reads his way and his facing from the box where the box tells them, and nothing where it does not', () => {
    const said = wingWords(box({ x: -0.6, y: 0.8 }, 1, -1));
    expect(said?.facing).toBe(-1);
    expect(said?.wayX).toBeCloseTo(-0.6, 12);
    expect(said?.wayY).toBeCloseTo(0.8, 12);
    expect(wingWords(box({ x: 1, y: 0 }, -1, 1))?.facing).toBe(1);
    // as the scene lists it before the words: neither is there
    for (const way of WAYS) for (const side of [1, -1]) expect(wingWords(box(way, side, -1, false))).toBeNull();
    // the two names and no others: a box whose own `angle` and `facing` say his way and his facing tells nothing; nor does one word alone
    expect(wingWords({ ...box(WAYS[0] as Way, 1, -1, false), angle: 0, facing: -1 } as WorldItem)).toBeNull();
    expect(wingWords({ ...box(WAYS[0] as Way, 1, -1, false), sweepFacing: -1 } as unknown as WorldItem)).toBeNull();
    expect(wingWords({ ...box(WAYS[0] as Way, 1, -1, false), sweepAngle: 0 } as unknown as WorldItem)).toBeNull();
    // asked whether the word is there, never whether it is nought: a way of nought radians is a way (east)
    expect(wingWords({ ...box({ x: 0, y: 1 }, 1, 1, false), sweepFacing: 1, sweepAngle: 0 } as unknown as WorldItem)).toEqual({ facing: 1, wayX: 1, wayY: 0 });
    expect(wingWords({ ...box(WAYS[0] as Way, 1, 1), shape: 'circle' } as WorldItem)).toBeNull();
    expect(wingWords({ ...box(WAYS[0] as Way, 1, 1), x2: HIS.x, y2: HIS.y, x: HIS.x, y: HIS.y } as WorldItem)).toBeNull();
  });

  it('is the look\'s line where his way is told, and the look as it was built (the two crescents) where it is not; a listed look either way', () => {
    const cuts: WorldItem[] = [];
    const none = (): WorldPainter => () => undefined;
    const built: MutationPainters = { trail: none, gust: none, wave: none, sparks: none, puff: none, wing: () => (item) => { cuts.push(item); } };
    const of: MutationPainters = { ...built, wingLight: (s) => wingLight(book, s, facts) };
    const holy = mutationShapeLines(of, settings, { ...facts, riderBodyL: 0.3 }).find((l) => l.look === MUTATION_HOLY);
    expect((holy?.painter as { dimInMark?: boolean } | undefined)?.dimInMark).toBe(true);
    const told = run(holy?.painter as WorldPainter, aged(WAYS[0] as Way, 1, 1, SPREAD));
    expect(cuts).toHaveLength(0);
    expect(paint(told, FEATHER)).toHaveLength(WING_LIGHT.hang.length);
    const untold = run(holy?.painter as WorldPainter, box(WAYS[0] as Way, 1, 1, false));
    expect(untold).toEqual([]);
    expect(cuts.map((c) => c.shape)).toEqual(['sector', 'sector']);
    // a fit that names no light lays the crescents on the told box too
    const old = mutationShapeLines(built, settings, { ...facts, riderBodyL: 0.3 }).find((l) => l.look === MUTATION_HOLY);
    expect(run(old?.painter as WorldPainter, aged(WAYS[0] as Way, 1, 1, SPREAD))).toEqual([]);
    expect(cuts).toHaveLength(4);
  });

  it('is rooted at the middle of the knight painter\'s wing picture as it is drawn the way he faces, and its arm ends on the box\'s far end when it is spread', () => {
    for (const way of WAYS) for (const side of [1, -1]) for (const facing of [1, -1]) {
      const item = aged(way, side, facing, SPREAD), r = root(facing);
      const arm = paint(run(light, item), STREAK).slice(0, 2);
      expect(arm).toHaveLength(2);
      for (const c of arm) {
        expect(c.x).toBeCloseTo(r.x, 12);
        expect(c.y).toBeCloseTo(r.y, 12);
        const p = point(c);
        expect(p.x).toBeCloseTo(item.x2, 9);
        expect(p.y).toBeCloseTo(item.y2, 9);
      }
      // the plumes, the soft body of the light, begin on the root too
      for (const c of paint(run(light, item), PLUME)) { expect(c.x).toBeCloseTo(r.x, 12); expect(c.y).toBeCloseTo(r.y, 12); }
    }
  });

  it('has feathers with an edge: each is the Greatsword\'s whole cut, hung on the arm, turned from it toward his rear on the ground, its rim turned to the wing\'s tip', () => {
    for (const way of WAYS) for (const side of [1, -1]) for (const facing of [1, -1]) {
      const item = aged(way, side, facing, SPREAD), r = root(facing);
      const reach = Math.hypot(item.x2 - r.x, item.y2 - r.y), ax = (item.x2 - r.x) / reach, ay = (item.y2 - r.y) / reach;
      const feathers = paint(run(light, item), FEATHER);
      expect(feathers).toHaveLength(WING_LIGHT.hang.length);
      feathers.forEach((c, i) => {
        // laid by its end on the arm, at its place on the arm
        expect([c.ax, c.ay]).toEqual([WING_LIGHT.featherFrom[0], WING_LIGHT.featherFrom[1]]);
        expect(Math.abs((c.x - r.x) * ay - (c.y - r.y) * ax)).toBeLessThan(1e-9);
        expect((c.x - r.x) * ax + (c.y - r.y) * ay).toBeCloseTo((WING_LIGHT.hang[i] ?? 0) * reach, 9);
        const v = line(c), long = Math.hypot(v.x, v.y);
        // toward his rear on the ground, never ahead of the arm: on the arm's side his rear lies to (his rear is the way he came from, `angle`
        // turned half round: not the way he is drawn to face); the outermost in the arm's own line
        const along = -(way.x * ax + way.y * ay), nx = -way.x - along * ax, ny = -way.y - along * ay;
        const out = (v.x * ax + v.y * ay) / long;
        if ((WING_LIGHT.turn[i] ?? 0) === 0) expect(out).toBeCloseTo(1, 9);
        else {
          expect(v.x * nx + v.y * ny).toBeGreaterThan(0);
          // the rim's side: the cut's rim leads, turned to the tip, and its two points trail to the root as a pinion's
          const b = rim(c);
          expect(b.x * ax + b.y * ay).toBeGreaterThan(0);
        }
      });
      // the further in a feather hangs, the further it is turned from the arm to his rear
      const outs = feathers.map((c) => { const v = line(c); return (v.x * ax + v.y * ay) / Math.hypot(v.x, v.y); });
      for (let i = 1; i < outs.length; i++) expect(outs[i] ?? 0).toBeLessThan(outs[i - 1] ?? 0);
    }
  });

  it('says no more than the hit: nothing of its lines lies past the reach from the root, and a feather goes no further to his rear than the box\'s half width', () => {
    for (const way of WAYS) for (const side of [1, -1]) for (const facing of [1, -1]) for (const age of [0, 1, SPREAD, 6, 9]) {
      const item = aged(way, side, facing, age), r = root(facing);
      const reach = Math.hypot(item.x2 - r.x, item.y2 - r.y);
      const calls = run(light, item);
      expect(calls.length).toBeGreaterThan(0);
      for (const c of calls.filter((k) => k.frame === STREAK)) { const p = point(c); expect(Math.hypot(p.x - r.x, p.y - r.y)).toBeLessThanOrEqual(reach + 1e-9); }
      for (const c of calls.filter((k) => k.frame === FEATHER)) {
        const v = line(c);
        expect(Math.hypot(c.x + v.x - r.x, c.y + v.y - r.y)).toBeLessThanOrEqual(reach + 1e-9);
        expect(-(v.x * way.x + v.y * way.y)).toBeLessThanOrEqual(HALF_WIDE + 1e-9);
      }
      for (const c of calls.filter((k) => k.frame === PLUME)) {
        const v = turned(c, (WING_LIGHT.plumeTo[0] - WING_LIGHT.plumeFrom[0]) * c.w, (WING_LIGHT.plumeTo[1] - WING_LIGHT.plumeFrom[1]) * c.h);
        expect(Math.hypot(v.x, v.y)).toBeLessThanOrEqual(reach + 1e-9);
      }
    }
  });

  it('is strongest at the root and palest at the tip: the further out a feather hangs the fainter it is laid', () => {
    const feathers = paint(run(light, aged(WAYS[1] as Way, 1, 1, SPREAD)), FEATHER);
    for (let i = 1; i < feathers.length; i++) expect(feathers[i]?.alpha ?? 0).toBeGreaterThan(feathers[i - 1]?.alpha ?? 0);
    expect((feathers[0]?.alpha ?? 0) / (feathers[feathers.length - 1]?.alpha ?? 1)).toBeLessThan(WING_LIGHT.tipShare + 0.1);
  });

  it('is whole on the hit and gone within the life the data names for a flash of one tick: read from the item, never from the clock', () => {
    const way = WAYS[0] as Way;
    const strength = (age: number, now = SINCE + age): number => paint(run(light, aged(way, 1, 1, age), now), FEATHER).reduce((s, c) => s + c.alpha, 0);
    const long = (age: number): number => { const c = paint(run(light, aged(way, 1, 1, age)), FEATHER)[0]; const v = c ? line(c) : { x: 0, y: 0 }; return Math.hypot(v.x, v.y); };
    // on the hit's step it is laid at its whole strength, short; it opens to its whole length by `openBy` of its life
    expect(strength(0)).toBeGreaterThan(0);
    expect(strength(0)).toBeCloseTo(strength(SPREAD), 12);
    expect(long(0)).toBeLessThan(long(SPREAD));
    expect(long(SPREAD)).toBeCloseTo(long(LIFE - 1), 12);
    // from `fadeFrom` of its life it thins evenly, and on the step the flash's life is over nothing is laid, though the box is listed on
    const from = WING_LIGHT.fadeFrom * LIFE;
    expect(strength(from)).toBeCloseTo(strength(SPREAD), 12);
    expect(strength(7)).toBeLessThan(strength(from));
    expect(strength(7) - strength(8)).toBeCloseTo(strength(8) - strength(9), 12);
    for (const age of [LIFE, LIFE + 1, LISTED - 1]) expect(run(light, aged(way, 1, 1, age))).toEqual([]);
    // not the clock: where the world stood the scene moves the ticks and `t` goes on
    expect(strength(7, SINCE)).toBe(strength(7, SINCE + 500));
    // the one-tick box of reduced and off, kept by the scene: over its kept time, from the item's own words
    const kept = (now: number): Call[] => run(light, box(way, 1, 1, true, { endAt: SINCE, keptUntil: SINCE + KEPT, t: 1 }), now, 'off');
    expect(kept(SINCE).length).toBeGreaterThan(0);
    expect(kept(SINCE + KEPT - 1).length).toBeGreaterThan(0);
    expect(kept(SINCE + KEPT)).toEqual([]);
    expect(kept(SINCE + KEPT + 1)).toEqual([]);
  });

  it('is paint alone under reduced and off, and paint under its light at the game\'s share under on; the player\'s Effect brightness dims the paint alone and the light, each to its share', () => {
    const item = aged(WAYS[2] as Way, -1, -1, SPREAD);
    // the outermost feather, the first laid: at the tip's share of the strength
    const outer = WING_LIGHT.tipShare;
    for (const word of ['reduced', 'off']) {
      const calls = run(light, item, SINCE, word);
      expect(calls.length).toBeGreaterThan(0);
      expect(calls.filter((c) => c.added)).toEqual([]);
      expect(paint(calls, FEATHER)[0]?.alpha).toBeCloseTo(outer * WING_LIGHT.feather.alone, 12);
    }
    for (const word of [undefined, 'on']) {
      const calls = run(light, item, SINCE, word);
      const lit = calls.filter((c) => c.added && c.frame === FEATHER);
      expect(lit).toHaveLength(WING_LIGHT.hang.length);
      expect(lit[0]?.alpha).toBeCloseTo(outer * WING_LIGHT.feather.glow * FLARE.share, 12);
      expect(paint(calls, FEATHER)[0]?.alpha).toBeCloseTo(paintUnder(outer * WING_LIGHT.feather.body, outer * WING_LIGHT.feather.glow, FLARE.share), 12);
      // every piece of light lies on a piece of paint: the same frame, place, size and turn
      for (const c of calls.filter((k) => k.added)) expect(calls.some((k) => !k.added && k.frame === c.frame && k.x === c.x && k.y === c.y && k.w === c.w && k.h === c.h && k.angle === c.angle)).toBe(true);
    }
    // THE PLAYER'S SLIDER (row O4134; game-plan/GAME-PLAN-settings.md l.34: Effect brightness dims the mutation layers; game-plan/BALANCE-weapons.md l.1209: the opacity is multiplied by it). The share is this file's own: at half the paint alone is every piece as it was but for its strength, and each strength is half; under on the lights are as many, and each is half
    const dim = wingLight(book, (() => ({ brightness: 0.5 })) as unknown as SettingsOf, facts);
    for (const word of ['reduced', 'off']) {
      const whole = run(light, item, SINCE, word), half = run(dim, item, SINCE, word);
      expect(half.map((c) => ({ ...c, alpha: 0 }))).toEqual(whole.map((c) => ({ ...c, alpha: 0 })));
      half.forEach((c, i) => expect(c.alpha).toBeCloseTo(whole[i]!.alpha * 0.5, 12));
    }
    const lights = (p: WorldPainter): Call[] => run(p, item, SINCE, 'on').filter((c) => c.added);
    expect(lights(dim)).toHaveLength(lights(light).length);
    lights(dim).forEach((c, i) => expect(c.alpha).toBeCloseTo(lights(light)[i]!.alpha * 0.5, 12));
  });

  it('lays nothing where the pack holds no wing picture or no feather, and nothing on a box that tells no way', () => {
    const item = aged(WAYS[0] as Way, 1, 1, SPREAD);
    expect(run(wingLight((n) => (n === WING_LIGHT.wingFrame ? null : book(n)), settings, facts), item)).toEqual([]);
    expect(run(wingLight((n) => (n === FEATHER ? null : book(n)), settings, facts), item)).toEqual([]);
    expect(run(wingLight(book, settings, { flashLifeTicks: LIFE }), item)).toEqual([]);
    expect(run(light, box(WAYS[0] as Way, 1, 1, false))).toEqual([]);
  });
});
