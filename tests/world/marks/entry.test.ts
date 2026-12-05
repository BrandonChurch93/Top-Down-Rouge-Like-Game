// THE ENTRY MARKS OF CALL TO ARMS AND ROOKERY CALL (the lead's ruling of Dec 5, 2026, 3:56 AM MT, point 3:
// "build each of yours red first on a dev lay that hands the word by hand, a sheet each, IN THE ORDER A
// PLAYER MEETS THEM: ... the entry marks of Call to Arms and Rookery Call").
// Written BEFORE the painter (red first): the notch did not stand when it was first run (5 of 8 red at
// 6:53 AM MT; the report says every edit made after that red).
//
// The mark is painted since MARKS 6 as three separated arcs (the look `entry`, kit/REQUESTS.md R27). What
// the plan gives it beside them and the painter did not lay:
//   game-plan/LEAD-RULINGS.md l.219, LR162: "The spawn mark has three separated arcs and a hollow lip notch";
//   l.415, LR328 (10): "`dashed entry marks (FX9-2)` ... and `neutral spawn mark` (LR162) name one mark, the
//     picture `FX9-2`, drawn as LR162 words it";
//   game-plan/GAME-PLAN-settings.md l.186: "exactly three broad, separated arcs with a hollow arrival notch";
//   research/round6/tools/mark_paint.py l.375: "Cut an arrival notch into the outer lip of one arc, not a
//     fourth arc", and its polygon on the next line (numbers.ts, NOTCH, PICK 51).
// And a mark that can be TURNED in place (game-plan/ENEMIES-lords.md l.119: "The arcs turn slowly in place"):
// by the item's `angle`, which the scene leaves at nought today, so that nothing of today turns.
// No picture is read. The item's place and size are the test's.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { paintNumbers } from '../../../src/world/marks/index';
import { ENTRY_LOOK, NEUTRAL_LOOK, entryNotched, warning, widths } from '../../../src/world/marks/paint';
import { CUE, NEUTRAL, NOTCH } from '../../../src/world/marks/numbers';
import { inPart, item, reader, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

// The test's own: the length of a point in L, the item's place, the sizes it looks at, the step it walks a
// circle by (in degrees), and how far inside a bound it asks (a share of the line's width).
const POINT_L = 1 / 80;
const AT = { x: 3.1, y: -1.7 };
const SIZES = [0.25, 0.35, 0.5, 0.7, 1];
const STEP_DEG = 0.25;
// An arc is laid as straight pieces (shapes.ts, arcLine): each lies on the arc's outer lip and beyond it, and
// leaves a sliver bare at the inner lip between two pieces, no deeper than an eighth of the line's width
// (ARC_OFF). So the outer lip is asked a hair inside it, the inner lip farther in than that eighth.
const LIP_IN = 0.02;
const IN = 0.15;
const RAD = Math.PI / 180;

const n = paintNumbers();

function entry(more: Partial<WorldItem> = {}): WorldItem {
  return item('warning', { x: AT.x, y: AT.y, size: 0.35, look: ENTRY_LOOK, form: 'tell', t: 0.3, ...more });
}
/** The mark with its notch asked by hand (paint.ts, entryNotched), or (`game`) as the game's own row lays it. */
function paint(it2: WorldItem, now = 0, game = false): { parts: Part[]; dark: number; wide: number } {
  const got = recorder(POINT_L, now);
  if (game) warning(it2, got.sink);
  else entryNotched(it2, got.sink, true);
  const w = widths(n, got.sink.pointL, false, got.sink.pixelL);
  return { parts: got.parts, dark: w.dark, wide: w.dark * CUE.widthInDarks };
}
/** Whether anything is laid on the place at `deg` (from 3 o'clock, down the screen) and `r` from the mark's middle. */
function on(parts: readonly Part[], r: number, deg: number): boolean {
  return reader(parts)(AT.x + Math.cos(deg * RAD) * r, AT.y + Math.sin(deg * RAD) * r) > 0;
}
/** The colour on top at a place: the last part laid there; -1 where the floor shows. */
function top(parts: readonly Part[], r: number, deg: number): number {
  const x = AT.x + Math.cos(deg * RAD) * r;
  const y = AT.y + Math.sin(deg * RAD) * r;
  let colour = -1;
  for (const p of parts) if (inPart(p, x, y)) colour = p.colour;
  return colour;
}
/** How many bare runs a walk round the circle of radius `r` about the mark's middle meets. */
function gaps(parts: readonly Part[], r: number): number {
  const read = reader(parts);
  const steps = Math.round(360 / STEP_DEG);
  let runs = 0;
  let was = read(AT.x + Math.cos(-STEP_DEG * RAD) * r, AT.y + Math.sin(-STEP_DEG * RAD) * r) > 0;
  for (let k = 0; k < steps; k++) {
    const is = read(AT.x + Math.cos(k * STEP_DEG * RAD) * r, AT.y + Math.sin(k * STEP_DEG * RAD) * r) > 0;
    if (was && !is) runs++;
    was = is;
  }
  return runs;
}
/**
 * The runs the pale line is seen in on a walk round the mark, at the radius about `size` at which the most of
 * the walk meets it (the line's own middle: near a lip of it the slivers between its pieces part it more).
 */
function paleRuns(parts: readonly Part[], size: number, dark: number): number {
  const steps = Math.round(360 / STEP_DEG);
  let most = 0;
  let runsThere = 0;
  for (let r = size - dark * CUE.widthInDarks; r <= size + dark * CUE.widthInDarks; r += dark / 8) {
    let runs = 0;
    let seen = 0;
    let was = top(parts, r, -STEP_DEG) === NEUTRAL.inner;
    for (let k = 0; k < steps; k++) {
      const is = top(parts, r, k * STEP_DEG) === NEUTRAL.inner;
      if (is) seen++;
      if (is && !was) runs++;
      was = is;
    }
    if (seen > most) {
      most = seen;
      runsThere = runs;
    }
  }
  return runsThere;
}
/** The middle of an arc, in degrees, and the notch's half mouth. */
const midOf = (i: number, turned = 0): number => CUE.firstDeg + (360 * i) / CUE.arcs + CUE.arcDeg / 2 + turned;
const HALF_MOUTH = (CUE.arcDeg * NOTCH.mouth) / 2;

describe('the entry mark of a boss\'s call wears the spawn mark\'s hollow lip notch (LR162, LR328 (10))', () => {
  it('ONE notch, in the outer lip of one arc, "not a fourth arc": at the lip the floor shows at the first arc\'s middle and at no other arc\'s; at the inner lip that arc is whole', () => {
    for (const size of SIZES) {
      const { parts, wide } = paint(entry({ size }));
      const lip = size + wide * (1 - LIP_IN);
      const inner = size + wide * IN;
      expect(on(parts, lip, midOf(0)), `size ${size}: the lip at the notch`).toBe(false);
      for (let i = 1; i < CUE.arcs; i++) expect(on(parts, lip, midOf(i)), `size ${size}: the lip of arc ${i}`).toBe(true);
      // The arc is not parted: its inner lip runs whole under the notch.
      for (let d = -CUE.arcDeg / 2 + 1; d <= CUE.arcDeg / 2 - 1; d += STEP_DEG) expect(on(parts, inner, midOf(0) + d), `size ${size}: the inner lip at ${d}`).toBe(true);
      // A walk round the lip meets the three gaps between the arcs and the notch; round the inner lip the three alone.
      expect(gaps(parts, lip), `size ${size}: the lip`).toBe(CUE.arcs + 1);
      expect(gaps(parts, inner), `size ${size}: the inner lip`).toBe(CUE.arcs);
    }
  });

  it('it is a V cut from the lip: its mouth the share named of the arc\'s turn, its tip the share named of the line\'s width deep, narrower the deeper', () => {
    const { parts, wide } = paint(entry());
    const size = 0.35;
    const lip = size + wide * (1 - LIP_IN);
    // The mouth: bare between its two sides, laid beyond them.
    for (let d = -HALF_MOUTH * 0.9; d <= HALF_MOUTH * 0.9; d += STEP_DEG) expect(on(parts, lip, midOf(0) + d), `the mouth at ${d}`).toBe(false);
    for (const d of [-HALF_MOUTH * 1.15, HALF_MOUTH * 1.15]) expect(on(parts, lip, midOf(0) + d), `beside the mouth at ${d}`).toBe(true);
    // The tip: bare just above it, laid just below it.
    const deep = wide * NOTCH.deep;
    expect(on(parts, size + wide - deep * 0.8, midOf(0)), 'above the tip').toBe(false);
    expect(on(parts, size + wide - deep * 1.1, midOf(0)), 'below the tip').toBe(true);
    // Narrower the deeper: half way down, the sides have closed in.
    const half = size + wide - deep * 0.5;
    expect(on(parts, half, midOf(0))).toBe(false);
    for (const d of [-HALF_MOUTH * 0.8, HALF_MOUTH * 0.8]) expect(on(parts, half, midOf(0) + d), `half way down at ${d}`).toBe(true);
  });

  it('the graphite edge runs round the notch (LR162 "neutral paired edges"): the pale line is whole to the mouth, dips under the notch\'s two sides the dark edge\'s width from them, and is gone under the tip, where the graphite alone is left', () => {
    for (const size of SIZES) {
      const { parts, dark, wide } = paint(entry({ size }));
      const r = size + wide / 2;
      const deep = wide * NOTCH.deep;
      // Under the tip: graphite from the inner lip to the tip, no pale.
      for (let q = IN; q < 1 - NOTCH.deep - LIP_IN; q += 0.05) expect(top(parts, size + wide * q, midOf(0)), `size ${size}: under the tip at ${q}`).toBe(NEUTRAL.outer);
      // Beside the mouth the pale line is whole at the line's middle.
      for (const d of [-HALF_MOUTH * 1.2, HALF_MOUTH * 1.2]) expect(top(parts, r, midOf(0) + d), `size ${size}: beside the notch at ${d}`).toBe(NEUTRAL.inner);
      // Under the notch's sides, near the mouth's ends: pale just above the inner dark edge, graphite the dark
      // edge's width deep between it and the notch.
      for (const sign of [-1, 1]) {
        const d = sign * HALF_MOUTH * (1 - 1 / NOTCH.steps);
        const left = wide - deep / NOTCH.steps;
        expect(top(parts, size + dark * 1.2, midOf(0) + d), `size ${size}: the pale under the side at ${d}`).toBe(NEUTRAL.inner);
        expect(top(parts, size + left - dark * 0.5, midOf(0) + d), `size ${size}: the edge under the side at ${d}`).toBe(NEUTRAL.outer);
        expect(top(parts, size + dark * 0.5, midOf(0) + d), `size ${size}: the inner edge at ${d}`).toBe(NEUTRAL.outer);
      }
      // The other arcs' pale lines are whole at their middles.
      for (let i = 1; i < CUE.arcs; i++) expect(top(parts, r, midOf(i)), `size ${size}: arc ${i}`).toBe(NEUTRAL.inner);
    }
  });

  it('nothing else of the mark is moved: three arcs that never close, nothing at its middle, the cue\'s two colours alone, boxes alone', () => {
    const { parts, wide } = paint(entry());
    expect(parts.length).toBeGreaterThan(0);
    for (const p of parts) {
      expect([NEUTRAL.outer, NEUTRAL.inner]).toContain(p.colour);
      expect(p.alpha).toBe(1);
      expect(p.shape).toBe('box');
    }
    expect(reader(parts)(AT.x, AT.y)).toBe(0);
    // Each arc stands where it stood: laid at its two ends' insides, bare half way to the next arc.
    for (let i = 0; i < CUE.arcs; i++) {
      const r = 0.35 + wide / 2;
      expect(on(parts, r, midOf(i) - CUE.arcDeg / 2 + 1)).toBe(true);
      expect(on(parts, r, midOf(i) + CUE.arcDeg / 2 - 1)).toBe(true);
      expect(on(parts, r, midOf(i) + 180 / CUE.arcs)).toBe(false);
    }
  });

  it('turned by the item\'s angle about its own middle (ENEMIES-lords.md l.119 "The arcs turn slowly in place"); the scene\'s nought is the fixture\'s bearings', () => {
    const third = 360 / CUE.arcs;
    for (const turn of [third, 37, -111.5]) {
      const { parts, wide } = paint(entry({ angle: turn * RAD }));
      const lip = 0.35 + wide * (1 - LIP_IN);
      expect(on(parts, lip, midOf(0, turn)), `turned ${turn}: the notch`).toBe(false);
      for (let i = 1; i < CUE.arcs; i++) expect(on(parts, lip, midOf(i, turn)), `turned ${turn}: arc ${i}`).toBe(true);
      expect(gaps(parts, lip)).toBe(CUE.arcs + 1);
    }
    // A third of a turn lays the arcs on themselves and moves the notch alone to the next arc.
    const { parts, wide } = paint(entry({ angle: third * RAD }));
    const lip = 0.35 + wide * (1 - LIP_IN);
    expect(on(parts, lip, midOf(0))).toBe(true);
    expect(on(parts, lip, midOf(1))).toBe(false);
  });

  it('it has no countdown (LR161 "Neutral effects have no countdown to damage"): the same parts at any share, in the tell and live, at any tick', () => {
    const base = JSON.stringify(paint(entry()).parts);
    for (const t of [0, 0.5, 1]) expect(JSON.stringify(paint(entry({ t })).parts)).toBe(base);
    expect(JSON.stringify(paint(entry({ form: 'live', t: 1 })).parts)).toBe(base);
    expect(JSON.stringify(paint(entry(), 977).parts)).toBe(base);
  });

  it('the notch is the entry mark\'s alone: a plain neutral circle of the same size wears its pale line in three runs, the entry mark in four (the notch parts one), so the two are told apart', () => {
    const got = recorder(POINT_L);
    warning(item('warning', { x: AT.x, y: AT.y, size: 0.35, look: NEUTRAL_LOOK, shape: 'circle', form: 'tell', t: 0.3 } as Partial<WorldItem>), got.sink);
    const w = widths(n, got.sink.pointL, false, got.sink.pixelL);
    expect(got.parts.length).toBeGreaterThan(0);
    expect(paleRuns(got.parts, 0.35, w.dark)).toBe(CUE.arcs);
    const mine = paint(entry());
    expect(paleRuns(mine.parts, 0.35, mine.dark)).toBe(CUE.arcs + 1);
  });

  it('the game\'s own row wears the notch only on the word of numbers.ts (NOTCH.inGame, false until the lead has looked: "TO ME FIRST ... before one is wired into the game"): till then the three whole arcs, turned by the angle all the same; asked off by hand, the same three', () => {
    for (const turn of [0, 37]) {
      const { parts, wide } = paint(entry({ angle: turn * RAD }), 0, true);
      const lip = 0.35 + wide * (1 - LIP_IN);
      expect(parts.length).toBeGreaterThan(0);
      expect(on(parts, lip, midOf(0, turn)), `turned ${turn}`).toBe(!NOTCH.inGame);
      expect(gaps(parts, lip)).toBe(CUE.arcs + (NOTCH.inGame ? 1 : 0));
      const off = recorder(POINT_L);
      entryNotched(entry({ angle: turn * RAD }), off.sink, false);
      expect(gaps(off.parts, lip)).toBe(CUE.arcs);
      if (!NOTCH.inGame) expect(JSON.stringify(off.parts)).toBe(JSON.stringify(parts));
    }
  });

  it('a size or an angle that is no number, a mark of no size: nothing is thrown (a throw must never stop the picture)', () => {
    for (const more of [{ size: NaN }, { size: 0 }, { size: -1 }, { angle: NaN }, { angle: Infinity }, { size: 1e-6 }] as Partial<WorldItem>[]) {
      expect(() => paint(entry(more)), JSON.stringify(more)).not.toThrow();
      expect(() => paint(entry(more), 0, true), JSON.stringify(more)).not.toThrow();
    }
    // An angle that is no number is nought: the fixture's bearings.
    expect(JSON.stringify(paint(entry({ angle: NaN })).parts)).toBe(JSON.stringify(paint(entry()).parts));
  });
});
