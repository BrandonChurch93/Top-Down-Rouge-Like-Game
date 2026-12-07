// THE JUDGE'S SECOND COUNT: HOW MUCH OF A MARK'S EDGE IS READ THROUGH WHAT LIES OVER IT (the lead's order of
// Dec 6, 2026, 7:53 AM MT, on the effects painter's sheet of 7:28 AM MT: "YOUR JUDGE CANNOT FAIL A COVERED
// EDGE. It counts only what is still of the mark's two colours, so a mark under a heap of smoke passes with
// 69 in 100 of its dark edge read through on the computer and 59 on the phone. Widen it, red first: a second
// count, the share of the edge's pairs read through (as his sheet counts it), with a floor as ONE named pick
// that you propose from a measure over your own cases and his heap").
//
// THE JUDGE OF TODAY (tools/lib/mark-floor.mjs, screenOf; R37): of two stills, one with the marks and one
// without, it reads the pixels the two differ in that are of the mark's two colours. A pixel of the edge under
// a thing that hides it is of neither colour, so it is not counted at all: the first test below holds that
// fault as it stands.
//
// THE COUNT ASKED (as the effects painter's tool makes it, src/world/effects/dev/still.mjs of
// agent/world-effects fc046bb7, l.1688 to l.1723, READ; his mail of 8:15 AM MT), of THREE stills of one tick:
// `off` (the mark, nothing over it), `offBare` (neither) and `on` (the mark with the thing over it):
//   - a PAIR is a pixel of the dark edge as painted (a pixel `off` and `offBare` differ in, of the palette's
//     `Dark outer rim`) with its nearest pixel of the pale edge (`Bright interior motion`) within the plan's
//     distance (game-plan/GAME-PLAN-settings.md, `Paint dimensions and checks`: "its nearest rendered pale
//     sample within 12 px"); a dark pixel with no pale one so near is no pair;
//   - a pair is READ where the contrast of the same two places on `on` (the judge's own luminance and ratio)
//     is at least the plan's ratio ("at least 3:1");
//   - THE SHARE is the read pairs over the pairs, and it must reach the floor (READ_THROUGH.floor);
//   - THE LONGEST UNREAD RUN (the effects painter's second clause: "a ring three quarters read but with one
//     quarter gone in one piece hides which way is out"): the pairs are set in order round the middle of the
//     edge in stretches of equal angle; a stretch is unread where fewer than a named share of its pairs is
//     read; the longest run of unread stretches side by side, as a share of all the pairs, must not pass a
//     named most (READ_THROUGH.run). A stretch with no pair (an edge the screen cuts) is passed over.
//   The count says its two figures and its faults in words, and never passes a still with no pair.
//
// WHERE IT LIVES: src/world/marks/dev/read-through.mjs, pure (pictures in, numbers out), beside the judge's
// own file, which is the tools' (not the marks' folder; the judge reads this count by the lead's hand).
// Written BEFORE the count (red first). The pictures are the test's own, laid px by px; no picture is read.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { lawOf, luminance, paletteOf, ratioOf, screenOf } from '../../../tools/lib/mark-floor.mjs';
import { blank } from '../../../tools/lib/png.mjs';
import { MARK_FLOOR } from '../../../tools/mark-floor.mjs';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

type Picture = { width: number; height: number; data: Uint8Array };
interface Count { passed: boolean; pairs: number; read: number; share: number; run: number; faults: string[] }
interface Lib {
  READ_THROUGH: { floor: number; run: number; stretches: number; stretchRead: number };
  readThroughOf(on: Picture, off: Picture, offBare: Picture, how: { rim: number[]; bright: number[]; law: { near: number; least: number }; tolerance?: number; floor?: number; run?: number }): Count;
}

const ROOT = join(import.meta.dirname, '..', '..', '..');
const law = lawOf(readFileSync(join(ROOT, MARK_FLOOR.plan), 'utf8'));
const palette = paletteOf(JSON.parse(readFileSync(join(ROOT, MARK_FLOOR.tables), 'utf8')), 'default');
const how = { rim: palette.rim as number[], bright: palette.bright as number[], law };

/** The count, or null while it is not built. */
const lib = (await import('../../../src/world/marks/dev/read-through.mjs' as string).catch(() => null)) as Lib | null;
const built = (): Lib => {
  expect(lib, 'src/world/marks/dev/read-through.mjs is built').not.toBeNull();
  return lib!;
};

/** The test's own picture: its side, the floor's colour, the ring's two edges (px from the middle), the cover's colour. */
const SIDE = 240;
const MID = SIDE / 2;
const FLOOR = [120, 130, 120];
const DARK = [78, 82];
const PALE = [72, 76];
const COVER = [128, 128, 128];
const TURN = Math.PI * 2;

const copy = (p: Picture): Picture => ({ width: p.width, height: p.height, data: Uint8Array.from(p.data) });
const floor = (): Picture => blank(SIDE, SIDE, [...FLOOR, 255]) as Picture;
/** The floor with a round mark: a dark edge and, inside it, a pale one. */
function ring(): Picture {
  const out = floor();
  for (let y = 0; y < SIDE; y++) {
    for (let x = 0; x < SIDE; x++) {
      const r = Math.hypot(x + 0.5 - MID, y + 0.5 - MID);
      const c = r >= DARK[0]! && r < DARK[1]! ? how.rim : r >= PALE[0]! && r < PALE[1]! ? how.bright : null;
      if (c) out.data.set([c[0]!, c[1]!, c[2]!, 255], (y * SIDE + x) * 4);
    }
  }
  return out;
}
/** The share of the turn a place lies at, 0 to 1, from the picture's right, with the clock. */
const turnAt = (x: number, y: number): number => ((Math.atan2(y + 0.5 - MID, x + 0.5 - MID) + TURN) % TURN) / TURN;
/** A picture with a cover laid over every place whose share of the turn `under` says yes to, at a strength. */
function covered(p: Picture, under: (turn: number) => boolean, strength = 1): Picture {
  const out = copy(p);
  for (let y = 0; y < SIDE; y++) {
    for (let x = 0; x < SIDE; x++) {
      if (!under(turnAt(x, y))) continue;
      const i = (y * SIDE + x) * 4;
      for (let k = 0; k < 3; k++) out.data[i + k] = Math.round(out.data[i + k]! * (1 - strength) + COVER[k]! * strength);
    }
  }
  return out;
}
/** One piece of the turn, from a share to a share. */
const piece = (from: number, to: number) => (t: number): boolean => t >= from && t < to;

const OFF = ring();
const BARE = floor();
/** The test's own: how near a share must come to the share laid (the edge's px at a piece's two ends; a stretch's breadth). */
const NEARLY = 0.03;

describe("the judge's second count: the pictures of the test", () => {
  it('a guard: the ring is read by the judge of today, and its two colours stand far enough apart to be read through nothing', () => {
    const r = screenOf(OFF, BARE, how);
    expect(r.passed, r.faults.join('; ')).toBe(true);
    expect(r.paired).toBe(1);
    expect(ratioOf(luminance(...(how.rim as [number, number, number])), luminance(...(how.bright as [number, number, number])))).toBeGreaterThan(law.least);
    // The cover's own colour against itself reads as nothing.
    expect(ratioOf(luminance(...(COVER as [number, number, number])), luminance(...(COVER as [number, number, number])))).toBe(1);
  });
  it('THE FAULT AS IT STANDS: the judge of today passes a mark with four tenths of its edge under a cover in one piece', () => {
    const under = piece(0.1, 0.5);
    const r = screenOf(covered(OFF, under), covered(BARE, under), how);
    expect(r.passed, r.faults.join('; ')).toBe(true);
  });
});

describe("the judge's second count: the share of the edge's pairs read through", () => {
  it('its figures are named, each a share', () => {
    const { READ_THROUGH } = built();
    expect(READ_THROUGH.floor).toBeGreaterThan(0.5);
    expect(READ_THROUGH.floor).toBeLessThanOrEqual(1);
    expect(READ_THROUGH.run).toBeGreaterThan(0);
    expect(READ_THROUGH.run).toBeLessThanOrEqual(0.5);
    expect(Number.isInteger(READ_THROUGH.stretches)).toBe(true);
    expect(READ_THROUGH.stretches).toBeGreaterThanOrEqual(24);
    expect(READ_THROUGH.stretchRead).toBeGreaterThan(0);
    expect(READ_THROUGH.stretchRead).toBeLessThan(1);
  });
  it('with nothing over the mark every pair is read: the share is whole, no run is unread, and it passes', () => {
    const r = built().readThroughOf(OFF, OFF, BARE, how);
    expect(r.pairs).toBeGreaterThan(1000);
    expect(r.read).toBe(r.pairs);
    expect(r.share).toBe(1);
    expect(r.run).toBe(0);
    expect(r.faults).toEqual([]);
    expect(r.passed).toBe(true);
  });
  it('a pair is every pixel of the dark edge with a pale one within the distance of the plan, as the judge of today pairs them', () => {
    const r = built().readThroughOf(OFF, OFF, BARE, how);
    const today = screenOf(OFF, BARE, how);
    expect(r.pairs).toBe(Math.round(today.paired * today.dark));
  });
  it('a thin veil over the whole mark that leaves the two colours the ratio of the plan hides nothing', () => {
    const on = covered(OFF, () => true, 0.1);
    const r = built().readThroughOf(on, OFF, BARE, how);
    expect(r.share).toBe(1);
    expect(r.passed).toBe(true);
  });
  for (const gone of [0.1, 0.2]) {
    it(`a cover over ${gone * 100} in 100 of the turn in one piece: that share of the pairs is unread, the longest unread run is that long, and it passes`, () => {
      const r = built().readThroughOf(covered(OFF, piece(0.3, 0.3 + gone)), OFF, BARE, how);
      expect(Math.abs(r.share - (1 - gone)), `share ${r.share}`).toBeLessThan(NEARLY);
      expect(Math.abs(r.run - gone), `run ${r.run}`).toBeLessThan(NEARLY);
      expect(r.passed, r.faults.join('; ')).toBe(true);
    });
  }
  it('THE FAULT CURED: four tenths of the edge under a cover in one piece fails, and the fault says the share and the run', () => {
    const r = built().readThroughOf(covered(OFF, piece(0.1, 0.5)), OFF, BARE, how);
    expect(Math.abs(r.share - 0.6), `share ${r.share}`).toBeLessThan(NEARLY);
    expect(Math.abs(r.run - 0.4), `run ${r.run}`).toBeLessThan(NEARLY);
    expect(r.passed).toBe(false);
    expect(r.faults).toHaveLength(2);
    expect(r.faults.join(' ')).toMatch(/read through/);
    expect(r.faults.join(' ')).toMatch(/run/);
  });
  it('a cover that crosses the place the turn is counted from is one run, not two', () => {
    const r = built().readThroughOf(covered(OFF, (t) => t >= 0.9 || t < 0.1), OFF, BARE, how);
    expect(Math.abs(r.run - 0.2), `run ${r.run}`).toBeLessThan(NEARLY);
  });
  it('the share alone: many small covers spread round the mark hide three tenths of it with no long run, and it fails by the share', () => {
    // Twenty pieces, each three in two hundred of the turn.
    const r = built().readThroughOf(covered(OFF, (t) => (t * 20) % 1 < 0.3), OFF, BARE, how);
    expect(Math.abs(r.share - 0.7), `share ${r.share}`).toBeLessThan(NEARLY);
    expect(r.run).toBeLessThan(0.05);
    expect(r.passed).toBe(false);
    expect(r.faults).toHaveLength(1);
    expect(r.faults[0]).toMatch(/read through/);
  });
  it('the run alone: three tenths of the turn in one piece with six tenths of its pairs hidden: the share holds, the run is too long, and it fails by the run', () => {
    // Slivers of the turn, three of every five hidden, far finer than a stretch.
    const r = built().readThroughOf(covered(OFF, (t) => t >= 0.3 && t < 0.6 && (t * 1800) % 5 < 3), OFF, BARE, how);
    expect(r.share).toBeGreaterThan(0.78);
    expect(r.share).toBeLessThan(0.88);
    expect(Math.abs(r.run - 0.3), `run ${r.run}`).toBeLessThan(NEARLY);
    expect(r.passed).toBe(false);
    expect(r.faults).toHaveLength(1);
    expect(r.faults[0]).toMatch(/run/);
  });
  it('a floor and a most handed beside the law stand over the named ones', () => {
    const on = covered(OFF, piece(0.1, 0.5));
    expect(built().readThroughOf(on, OFF, BARE, { ...how, floor: 0.5, run: 0.5 }).passed).toBe(true);
    expect(built().readThroughOf(covered(OFF, piece(0.3, 0.4)), OFF, BARE, { ...how, floor: 0.95 }).passed).toBe(false);
  });
  it('a body that stands on the mark in both stills is in neither count', () => {
    // The same cover in `off` and in `on`: what lies there is no part of the edge as painted with nothing over it.
    const under = piece(0.1, 0.5);
    const lib2 = built();
    const withBody = lib2.readThroughOf(covered(OFF, under), covered(OFF, under), covered(BARE, under), how);
    expect(withBody.share).toBe(1);
    expect(withBody.passed).toBe(true);
    expect(withBody.pairs).toBeLessThan(lib2.readThroughOf(OFF, OFF, BARE, how).pairs);
  });
  it('a still with no pair never passes, and pictures of two sizes are refused', () => {
    const none = built().readThroughOf(BARE, BARE, BARE, how);
    expect(none.pairs).toBe(0);
    expect(none.passed).toBe(false);
    expect(none.faults).toHaveLength(1);
    const small = blank(SIDE - 1, SIDE, [...FLOOR, 255]) as Picture;
    expect(() => built().readThroughOf(small, OFF, BARE, how)).toThrow();
  });
});

// THE MEASURE BEHIND THE FLOOR, the part of it a test can hold: the judge's own pairs lie in the tree
// (src/world/marks/dev/screens.json), the effects painter's heap does not (his cuts are of his branch, so
// the figures over them stay STATED in the report until they land). The two tools are run as they are run by
// hand, each a process of its own.
describe("the judge's second count: the tools, over the judge's own pairs", () => {
  const node = (file: string, args: string[]): { out: string; code: number } => {
    const r = spawnSync(process.execPath, [join(ROOT, 'src/world/marks/dev', file), ...args], { cwd: ROOT, encoding: 'utf8' });
    return { out: `${r.stdout}${r.stderr}`, code: r.status ?? -1 };
  };
  const screens = (JSON.parse(readFileSync(join(ROOT, 'src/world/marks/dev/screens.json'), 'utf8')) as { screens: { land: string; marked: string; bare: string }[] }).screens;

  it('the measure: every pair of the judge is read whole with nothing over it, and under a flat veil the count turns over in one step', () => {
    const { out, code } = node('read-through-measure.mjs', []);
    expect(code, out).toBe(0);
    const rows = out.split('\n').filter((l) => l.startsWith('C '));
    // The name of a land may hold spaces (a row of a thing over a mark says where and on which window).
    expect(rows.map((l) => /^C (.+?): nothing over it:/.exec(l)?.[1])).toEqual(screens.map((s) => s.land));
    for (const row of rows) {
      const m = /nothing over it: (\d+) of (\d+) pairs, share 100\.0;/.exec(row);
      expect(m, row).not.toBeNull();
      expect(Number(m![1])).toBe(Number(m![2]));
      expect(Number(m![2])).toBeGreaterThan(0);
      // A flat veil dims every pair alike, so each strength reads all of them or none: never a share between.
      const shares = [...row.matchAll(/\d\.\d: (\d+\.\d)/g)].map((x) => x[1]);
      expect(shares.length).toBeGreaterThan(2);
      expect(new Set(shares)).toEqual(new Set(['100.0', '0.0']));
      expect(shares[0]).toBe('100.0');
      expect(shares.at(-1)).toBe('0.0');
      expect(shares.join(' ')).toBe([...shares].sort((a, b) => Number(b) - Number(a)).join(' '));
    }
  });
  it("the measure: every palette of the plan's table has its dark rim and its bright line further apart than the plan's ratio", () => {
    const { out } = node('read-through-measure.mjs', []);
    const rows = [...out.matchAll(/^D palette (\S+): dark rim against bright line (\d+\.\d+):1/gm)];
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) expect(Number(row[2]), row[1]).toBeGreaterThan(law.least);
  });
  it('the count by hand: one line, PASS and no fault with nothing over the mark; FAIL and an end of 1 where the mark is not in the still', () => {
    const s = screens.find((x) => x.land === 'LA2')!;
    const whole = node('read-through-of.mjs', ['--on', s.marked, '--off', s.marked, '--bare', s.bare, '--name', 'land 2']);
    expect(whole.code, whole.out).toBe(0);
    expect(whole.out).toMatch(/^read-through: PASS {2}land 2: (\d+) of \1 pairs read through/);
    const gone = node('read-through-of.mjs', ['--on', s.bare, '--off', s.marked, '--bare', s.bare, '--name', 'land 2']);
    expect(gone.code, gone.out).toBe(1);
    expect(gone.out).toMatch(/^read-through: FAIL/);
  });
});
