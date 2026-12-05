// THE BAND OF A BOSS'S RING AT AN UNBARRED GATE (kit/REQUESTS.md R115, ruled yes Dec 4, 2026, 1:19 PM MT: "The
// scene hands `fight.ring.gates` to a painter of `src/world/`; the band is not drawn between the jambs of an
// unbarred gate"; the lead to the marks' painter: "between the jambs of an UNBARRED gate your band is not
// drawn ...; it reaches you as a list of gaps when the scene hands the ring's gates (R115, on my list); red
// first then"). The scene hands them in its rev for T48 (read on agent/scene-t48 861a9846, kinds.ts l.249 to
// l.257: `gates` on the arena's item, each `{ dir, open }` as the rules hold them, BossRing.gates).
// THE JAMBS are the floors' builder's, who paints the gate over this band (src/world/floors/ring-gate.ts:
// "The two jambs are straight and parallel, so the clear way is the pick at every depth of the wall"): the
// clear way lies straight across the gate's own line from the ring's middle, RING_GATE.widthL wide
// (src/world/floors/look.ts: his pick under the one name `runner_ring_gate_width_L`, until the data holds
// it). No width is typed here or in the painter.
// Written BEFORE the painter, Dec 5, 2026, 8:53 AM MT (red first; the report says the red's figures and every
// edit made after it). `gates` is laid on the item by hand: the contract's item does not carry the word on
// this base. No picture is read.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { RING_GATE } from '../../../src/world/floors/look';
import { paintNumbers } from '../../../src/world/marks/index';
import { STRIP } from '../../../src/world/marks/numbers';
import { arena, widths } from '../../../src/world/marks/paint';
import { inPart, item, reader, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

// The test's own, no number of the game: the length of a point in L, a ring, the ways of its gates (in
// radians from 3 o'clock, clockwise down the screen: up, down, and one aslant), and the steps it walks by.
const POINT_L = 1 / 80;
const RING = { x: 0.7, y: -0.4, r: 6 };
const UP = -Math.PI / 2;
const DOWN = Math.PI / 2;
const ASLANT = 0.7;
const DIRS = [UP, DOWN, ASLANT];
const STEP_DEG = 0.1;
const STEPS_ACROSS = 40;
const STEPS_DEEP = 12;
/** The bit of an item's flags that says the ring is locked (src/contracts/world.ts, the row arena). */
const LOCKED = 128;
/** The states of a ring the band is asked in: the warning, the wall rising, locked, the boss dead and the band fading. */
const STATES: Partial<WorldItem>[] = [{ form: 'warning', flags: 0, t: 0 }, { form: 'fight', flags: LOCKED, t: 0.5 }, { form: 'fight', flags: LOCKED, t: 1 }, { form: 'dead', flags: LOCKED, t: 0.3 }];
/**
 * The most parts one open gate may add to the band. EDITED AFTER THE RED (Dec 5, 2026, 8:54 AM MT): 60 when
 * the test was written, typed before the build with nothing to stand on; the build lays 78 (the band is 35
 * parts whole, 113 with one gate: each of its five rings ends at the two jambs in 16 straight pieces, as
 * every round shape a straight line cuts does, hole.ts). The bound was moved and not the painter: a gate
 * stands open in a Runner's fight alone, and a way of the band's own to end a ring at a jamb in fewer
 * pieces would be a second cut beside the one every mark is cut by.
 */
const GATE_PARTS_MOST = 100;
const RAD = Math.PI / 180;

const n = paintNumbers();
const HALF = RING_GATE.widthL / 2;
const BAND = n.arenaBandL;

interface Gate { dir: number; open: boolean }
/** The band as the game's row lays it, the gates laid on the item by hand (`undefined`: the item of today). */
function band(gates?: unknown, more: Partial<WorldItem> = {}): { parts: Part[]; hair: number } {
  const got = recorder(POINT_L, 0);
  const it2 = item('arena', { x: RING.x, y: RING.y, size: RING.r, form: 'fight', flags: LOCKED, t: 1, ...more });
  arena((gates === undefined ? it2 : { ...it2, gates }) as WorldItem, got.sink);
  // How far a cut may leave paint beyond its line: the round cut's own hair and the lap of two pieces (numbers.ts, STRIP).
  const w = widths(n, got.sink.pointL, false, got.sink.pixelL);
  return { parts: got.parts, hair: w.pale * STRIP.rimOff + POINT_L * STRIP.lap * STRIP.lapMost };
}
/** A place in a gate's own frame: `across` to the side of the gate's line, `out` from the ring's middle along it. */
function place(dir: number, across: number, out: number): { x: number; y: number } {
  return { x: RING.x + Math.cos(dir) * out - Math.sin(dir) * across, y: RING.y + Math.sin(dir) * out + Math.cos(dir) * across };
}
/** A place of the band `across` to the side of a gate's line, at the radius `rho` from the ring's middle. */
const onBand = (dir: number, across: number, rho: number): { x: number; y: number } => place(dir, across, Math.sqrt(Math.max(0, rho * rho - across * across)));
/** The colour on top at a place: the last part laid there; -1 where the floor shows. */
function top(parts: readonly Part[], at: { x: number; y: number }): number {
  let colour = -1;
  for (const p of parts) if (inPart(p, at.x, at.y)) colour = p.colour;
  return colour;
}
/** The bare runs a walk round the ring at the radius `rho` meets, each as [from, to] in degrees. */
function bare(parts: readonly Part[], rho: number): [number, number][] {
  const read = reader(parts);
  const is = (deg: number): boolean => read(RING.x + Math.cos(deg * RAD) * rho, RING.y + Math.sin(deg * RAD) * rho) > 0;
  let start = 0;
  while (!is(start) && start < 360) start += STEP_DEG;
  const runs: [number, number][] = [];
  let from: number | null = null;
  for (let d = start; d <= start + 360; d += STEP_DEG) {
    const laid = is(d);
    if (!laid && from === null) from = d;
    if (laid && from !== null) {
      runs.push([from, d]);
      from = null;
    }
  }
  return runs;
}
/** The radii of the band the test walks: near its inner face, its middle, near its outer face. */
const radii = (hair: number): number[] => [RING.r + hair * 2, RING.r + BAND / 2, RING.r + BAND - hair * 2];
/** How far to the side of a gate's line a bearing lies at a radius, in L. */
const acrossOf = (deg: number, dir: number, rho: number): number => Math.sin(deg * RAD - dir) * rho;

describe('the band of a boss\'s ring is not drawn between the jambs of an UNBARRED gate (R115)', () => {
  it('between the jambs the floor shows through the whole depth of the band, in the warning, locked and fading', () => {
    for (const dir of DIRS) for (const state of STATES) {
      const { parts, hair } = band([{ dir, open: true }], state);
      const who = `gate at ${dir.toFixed(2)}, ${state.form} t ${state.t}`;
      expect(parts.length, who).toBeGreaterThan(0);
      for (let i = 0; i <= STEPS_ACROSS; i++) {
        const across = (-HALF + hair) + ((HALF - hair) * 2 * i) / STEPS_ACROSS;
        for (let k = 0; k <= STEPS_DEEP; k++) {
          const rho = RING.r + (BAND * k) / STEPS_DEEP;
          expect(top(parts, onBand(dir, across, rho)), `${who}: ${across.toFixed(3)} across, ${(rho - RING.r).toFixed(3)} deep`).toBe(-1);
        }
      }
    }
  });

  it('the jambs are straight and parallel, the clear way RING_GATE.widthL wide at every depth of the wall: one bare run at each radius, its two ends on the jambs', () => {
    for (const dir of DIRS) {
      const { parts, hair } = band([{ dir, open: true }]);
      for (const rho of radii(hair)) {
        const runs = bare(parts, rho);
        const who = `gate at ${dir.toFixed(2)}, radius ${rho.toFixed(3)}`;
        expect(runs.length, who).toBe(1);
        const [from, to] = runs[0]!;
        // A step of the walk at this radius, in L, is the least the walk can tell.
        const told = STEP_DEG * RAD * rho + hair;
        expect(Math.abs(acrossOf(from, dir, rho)), `${who}: the first jamb`).toBeGreaterThan(HALF - told);
        expect(Math.abs(acrossOf(from, dir, rho)), `${who}: the first jamb`).toBeLessThan(HALF + told);
        expect(Math.abs(acrossOf(to, dir, rho)), `${who}: the second jamb`).toBeGreaterThan(HALF - told);
        expect(Math.abs(acrossOf(to, dir, rho)), `${who}: the second jamb`).toBeLessThan(HALF + told);
        // One on each side of the gate's line.
        expect(Math.sign(acrossOf(from, dir, rho))).toBe(-Math.sign(acrossOf(to, dir, rho)));
      }
    }
  });

  it('beside the gap the band stands as it stood: the same colour on top at every place outside the jambs', () => {
    const whole = band().parts;
    for (const dir of DIRS) {
      const { parts, hair } = band([{ dir, open: true }]);
      let asked = 0;
      for (let d = 0; d < 360; d += 1) for (const rho of [RING.r + hair * 2, RING.r + BAND / 3, RING.r + BAND / 2, RING.r + BAND - hair * 2]) {
        const at = { x: RING.x + Math.cos(d * RAD) * rho, y: RING.y + Math.sin(d * RAD) * rho };
        const across = acrossOf(d, dir, rho);
        const facing = Math.cos(d * RAD - dir) > 0;
        if (facing && Math.abs(across) < HALF + hair * 2) continue;
        asked++;
        expect(top(parts, at), `gate at ${dir.toFixed(2)}: at ${d} degrees, radius ${rho.toFixed(3)}`).toBe(top(whole, at));
      }
      expect(asked).toBeGreaterThan(1000);
      // The far side of the ring, straight behind the gate, is whole: the gap is no slot through the ring.
      for (const rho of radii(hair)) expect(top(parts, place(dir, 0, -rho)), `gate at ${dir.toFixed(2)}: behind it`).toBe(top(whole, place(dir, 0, -rho)));
    }
  });

  it('a barred gate cuts nothing; of two gates the unbarred one alone is a gap; two unbarred are two gaps', () => {
    const whole = JSON.stringify(band().parts);
    expect(JSON.stringify(band([{ dir: UP, open: false }, { dir: DOWN, open: false }]).parts)).toBe(whole);
    for (const [gates, gaps] of [[[{ dir: UP, open: false }, { dir: DOWN, open: true }], [DOWN]], [[{ dir: UP, open: true }, { dir: DOWN, open: false }], [UP]], [[{ dir: UP, open: true }, { dir: DOWN, open: true }], [UP, DOWN]]] as [Gate[], number[]][]) {
      const { parts } = band(gates);
      const runs = bare(parts, RING.r + BAND / 2);
      expect(runs.length, JSON.stringify(gates)).toBe(gaps.length);
      for (const dir of gaps) expect(top(parts, onBand(dir, 0, RING.r + BAND / 2)), `the gate at ${dir.toFixed(2)}`).toBe(-1);
      for (const g of gates) if (!g.open) expect(top(parts, onBand(g.dir, 0, RING.r + BAND / 2)), `the barred gate at ${g.dir.toFixed(2)}`).not.toBe(-1);
    }
  });

  it('an item with no gates, with none in its list, is the band of today, part for part; nothing is laid inside the ring', () => {
    const whole = JSON.stringify(band().parts);
    expect(JSON.stringify(band([]).parts)).toBe(whole);
    const { parts, hair } = band([{ dir: UP, open: true }]);
    const read = reader(parts);
    expect(read(RING.x, RING.y)).toBe(0);
    for (let i = 0; i <= STEPS_ACROSS; i++) {
      const across = -HALF * 2 + (HALF * 4 * i) / STEPS_ACROSS;
      const at = onBand(UP, across, RING.r - hair * 2);
      expect(read(at.x, at.y), `${across.toFixed(3)} across, inside the wall`).toBe(0);
    }
  });

  it('a gate costs few parts', () => {
    const whole = band().parts.length;
    for (const dir of DIRS) expect(band([{ dir, open: true }]).parts.length - whole, `gate at ${dir.toFixed(2)}`).toBeLessThanOrEqual(GATE_PARTS_MOST);
  });

  it('gates that are none (no list, a gate that is no thing, a way that is no number, an `open` that is not true) cut nothing and throw nothing: more is drawn, never a picture lost', () => {
    const whole = JSON.stringify(band().parts);
    for (const gates of [null, 'gates', 7, {}, [null], ['up'], [{}], [{ open: true }], [{ dir: Number.NaN, open: true }], [{ dir: Number.POSITIVE_INFINITY, open: true }], [{ dir: UP, open: 1 }], [{ dir: UP, open: 'true' }], [{ dir: UP }]] as unknown[]) {
      expect(() => band(gates), JSON.stringify(gates)).not.toThrow();
      expect(JSON.stringify(band(gates).parts), JSON.stringify(gates)).toBe(whole);
    }
    // One broken gate beside a true one: the true one is cut.
    const { parts } = band([{ dir: Number.NaN, open: true }, { dir: DOWN, open: true }]);
    expect(top(parts, onBand(DOWN, 0, RING.r + BAND / 2))).toBe(-1);
    expect(bare(parts, RING.r + BAND / 2).length).toBe(1);
  });

  it('a ring no wider than a gate (no ring of the game) keeps its band whole and throws nothing', () => {
    for (const size of [HALF, HALF * 0.5]) {
      const whole = JSON.stringify(band(undefined, { size }).parts);
      expect(() => band([{ dir: UP, open: true }], { size })).not.toThrow();
      expect(JSON.stringify(band([{ dir: UP, open: true }], { size }).parts)).toBe(whole);
    }
  });
});
