// THE ENTRY MARKS OF CALL TO ARMS AND ROOKERY CALL: THREE WHOLE ARCS, NO NOTCH.
// The lead's ruling of Dec 5, 2026, 8:19 AM MT on the second sheet (0941037c): "(a) YES your pick, cell 8 and
// 12: INWARD, TURNED IN, TODAYS LINE, NO NOTCH. ... KEEP the broad line in the code, OFF (ENTRY_BROAD.inGame
// false) ... one flag, no new work. The notch is dropped: take its code and its pick out, so that nothing
// unused rides."
// THIS FILE WAS THE NOTCH'S (written before its painter, Dec 5, 2026, 6:53 AM MT: LR162's "hollow lip notch",
// asked by hand, never in the game). It is REWRITTEN for the ruling, before the code was taken out (red
// first; the report says the red and every edit after it): the notch's own tests are gone with it (one
// notch in one arc, its V, the pale under it, the notch that tells it from a plain circle); what they held
// of the mark beside the notch stays (three arcs that never close, turned by the item's angle, no
// countdown, no throw), now asked of the game's own row.
// The mark drawn INWARD of the rules' point is entry-inward.test.ts's. No picture is read.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { paintNumbers } from '../../../src/world/marks/index';
import * as paintAll from '../../../src/world/marks/paint';
import * as numbersAll from '../../../src/world/marks/numbers';
import { ENTRY_LOOK, NEUTRAL_LOOK, warning, widths } from '../../../src/world/marks/paint';
import { CUE, ENTRY_BROAD, NEUTRAL } from '../../../src/world/marks/numbers';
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
/** The door by hand (paint.ts, `entryByHand`: the mark with the broad line asked or not): looked up by its name, so that this file reads before the door stands. */
type ByHand = (it2: WorldItem, sink: ReturnType<typeof recorder>['sink'], broad: boolean) => void;
const byHand = (): ByHand => (paintAll as unknown as Record<string, ByHand>)['entryByHand']!;
/** The mark as the game's own row lays it, or (`broad` given) by hand with the broad line asked or not. */
function paint(it2: WorldItem, now = 0, broad?: boolean): { parts: Part[]; dark: number; wide: number } {
  const got = recorder(POINT_L, now);
  if (broad === undefined) warning(it2, got.sink);
  else byHand()(it2, got.sink, broad);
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
/** The middle of an arc, in degrees. */
const midOf = (i: number, turned = 0): number => CUE.firstDeg + (360 * i) / CUE.arcs + CUE.arcDeg / 2 + turned;

describe('the entry mark of a boss\'s call is three WHOLE arcs: no notch (the lead, Dec 5, 2026, 8:19 AM MT)', () => {
  it('nothing of the notch rides: numbers.ts names no NOTCH, paint.ts no door for one; the door by hand asks the broad line alone', () => {
    expect('NOTCH' in numbersAll).toBe(false);
    expect('entryNotched' in paintAll).toBe(false);
    expect(typeof byHand()).toBe('function');
    // The door takes the item, the sink and the broad line's word: no word of a notch.
    expect(byHand().length).toBeLessThanOrEqual(3);
  });

  it('every arc is whole at its outer lip: the floor shows at no arc\'s middle, and a walk round the lip or the inner lip meets the three gaps alone; in the game\'s row and by hand, thin and broad', () => {
    for (const size of SIZES) for (const broad of [undefined, false, true]) {
      const { parts, wide, dark } = paint(entry({ size }), 0, broad);
      const who = `size ${size}, ${broad === undefined ? 'the game\'s row' : broad ? 'by hand, broad' : 'by hand, thin'}`;
      expect(parts.length, who).toBeGreaterThan(0);
      // Thin: the cue's width. Broad: asked at the cue's width from the inner lip, which a broader line holds too.
      for (let i = 0; i < CUE.arcs; i++) {
        expect(on(parts, size + wide * (1 - LIP_IN), midOf(i)), `${who}: arc ${i} at the lip`).toBe(true);
        expect(top(parts, size + wide / 2, midOf(i)), `${who}: arc ${i}, the pale line`).toBe(NEUTRAL.inner);
      }
      expect(gaps(parts, size + wide * (1 - LIP_IN)), `${who}: round the lip`).toBe(CUE.arcs);
      expect(gaps(parts, size + wide * IN), `${who}: round the inner lip`).toBe(CUE.arcs);
      // The pale line in as many runs as arcs: none is parted.
      if (broad !== true) expect(paleRuns(parts, size, dark), `${who}: the pale line's runs`).toBe(CUE.arcs);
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
      for (let i = 0; i < CUE.arcs; i++) {
        expect(on(parts, lip, midOf(i, turn)), `turned ${turn}: arc ${i}`).toBe(true);
        expect(on(parts, lip, midOf(i, turn) + 180 / CUE.arcs), `turned ${turn}: the gap after arc ${i}`).toBe(false);
      }
      expect(gaps(parts, lip)).toBe(CUE.arcs);
    }
    // A turn that is no third of a round moves the arcs: where an arc's middle stood the floor may show.
    const { parts, wide } = paint(entry({ angle: (180 / CUE.arcs) * RAD }));
    expect(on(parts, 0.35 + wide * (1 - LIP_IN), midOf(0))).toBe(false);
  });

  it('it has no countdown (LR161 "Neutral effects have no countdown to damage"): the same parts at any share, in the tell and live, at any tick', () => {
    const base = JSON.stringify(paint(entry()).parts);
    for (const t of [0, 0.5, 1]) expect(JSON.stringify(paint(entry({ t })).parts)).toBe(base);
    expect(JSON.stringify(paint(entry({ form: 'live', t: 1 })).parts)).toBe(base);
    expect(JSON.stringify(paint(entry(), 977).parts)).toBe(base);
  });

  it('with no notch the entry mark and a plain neutral circle of the same size wear the pale line alike: in three runs each', () => {
    const got = recorder(POINT_L);
    warning(item('warning', { x: AT.x, y: AT.y, size: 0.35, look: NEUTRAL_LOOK, shape: 'circle', form: 'tell', t: 0.3 } as Partial<WorldItem>), got.sink);
    const w = widths(n, got.sink.pointL, false, got.sink.pixelL);
    expect(got.parts.length).toBeGreaterThan(0);
    expect(paleRuns(got.parts, 0.35, w.dark)).toBe(CUE.arcs);
    const mine = paint(entry());
    expect(paleRuns(mine.parts, 0.35, mine.dark)).toBe(CUE.arcs);
  });

  it('THE BROAD LINE IS KEPT, OFF: the game\'s row lays today\'s line (ENTRY_BROAD.inGame false), part for part what the door by hand lays thin; asked broad by hand the line is broader', () => {
    expect(ENTRY_BROAD.inGame).toBe(false);
    for (const turn of [0, 37]) {
      const game = paint(entry({ angle: turn * RAD }));
      expect(JSON.stringify(paint(entry({ angle: turn * RAD }), 0, false).parts)).toBe(JSON.stringify(game.parts));
      const broad = paint(entry({ angle: turn * RAD }), 0, true);
      // Beyond today's outer lip the thin line shows the floor and the broad one is laid.
      const beyond = 0.35 + game.wide * (1 + IN);
      expect(on(game.parts, beyond, midOf(0, turn)), `turned ${turn}: today's`).toBe(false);
      expect(on(broad.parts, beyond, midOf(0, turn)), `turned ${turn}: the broad`).toBe(true);
    }
  });

  it('a size or an angle that is no number, a mark of no size: nothing is thrown (a throw must never stop the picture)', () => {
    for (const more of [{ size: NaN }, { size: 0 }, { size: -1 }, { angle: NaN }, { angle: Infinity }, { size: 1e-6 }] as Partial<WorldItem>[]) {
      expect(() => paint(entry(more)), JSON.stringify(more)).not.toThrow();
      for (const broad of [false, true]) expect(() => paint(entry(more), 0, broad), JSON.stringify(more)).not.toThrow();
    }
    // An angle that is no number is nought: the fixture's bearings.
    expect(JSON.stringify(paint(entry({ angle: NaN })).parts)).toBe(JSON.stringify(paint(entry()).parts));
  });
});
