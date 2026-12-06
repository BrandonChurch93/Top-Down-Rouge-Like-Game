// A MARKER FOR A DANGER MARK THAT IS HIDDEN: the scene's half, which is the decision
// (kit/addenda/041-a-marker-for-a-hidden-danger-mark.md; src/scenes/level/hidden-mark.ts; model.ts,
// decideHidden and hiddenDangers). Rule 8: "Tests hold it. Red first: a ride in which a mark is hidden by a
// third and no marker shows. Then: the marker on the step rule 4 names and on no other; none for a mark that is
// seen; none beyond the reach; none for a lane that has its chevron." Rule 6: "What keeps it from flickering
// at a bound is the scene builder's, said in his hand-in and held by a test."
// THE BED: a fixture of the contract with nothing on its ground, the knight at its middle, and the window of
// each of the four judged windows of config/showcase.json. A RIDE here is LAID: the knight and the rectangle
// shown move together by his ride speed a step (the data's), straight away from a mark that stands; the
// rider's module and its camera are not run (said plainly: no ride of the real loop is in this file).
// WHAT THE SHARE IS HELD AGAINST: a count of the test's own, far finer than the scene's lattice, of the same
// paint (the mark's disc grown by `mark_paint_outset_L`) outside the rectangle shown or under a rectangle
// that is drawn over it. A step on which that count stands within one place of the scene's lattice of the
// bound is no step the scene can be held to either way: it is counted and skipped, and the test says how many.
// THE VIEW: the rule reads the rectangle shown, so the bed is laid at a view of 1 by name (ZOOM_NONE) and
// the ride is held once more at the start the data names.
// Every number is read from the data or from the state; the test's own counts are named below.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { HIDDEN_GRID, hasEntryChevron, hiddenReachL, hiddenShareLeast } from '../../../src/scenes/level/hidden-mark';
import type { GroundRect } from '../../../src/scenes/level/hidden-mark';
import { SceneModel } from '../../../src/scenes/level/model';
import { ZOOM_NONE, addHazard, buildData, fieldZoomStart, firstRideStart, makeFixture, viewOf } from '../../../src/sim/contract/index';
import type { Hazard, Shape, State } from '../../../src/sim/contract/index';
import { eventMarks } from '../../../src/ui/edge-marker';
import { aspectOf } from './run';

/** A test of this file rides no loop of the game and reads no pack: its own limit, in milliseconds. */
const BED_MS = 60_000;
/** The four judged windows, by their names in config/showcase.json (run.ts, aspectOf, refuses a name that is none). */
const WINDOWS = ['wide', 'ipad', 'phoneUpright', 'phoneSideways'] as const;
/** The test's own count: how many places each way its measure of a share asks (the scene's lattice is HIDDEN_GRID). */
const FINE = 480;
/** The most steps a laid ride of this file takes: its loop's bound. */
const MOST_STEPS = 4000;
const HALF = 2;

const LEAST = hiddenShareLeast();
const REACH = hiddenReachL();
const OUTSET = settingNumber('mark_paint_outset_L');
const STEP_L = settingNumber('knight_ride_speed_L_s') / settingNumber('sim_step_hz');

interface Bed { state: State; model: SceneModel }

/** A bare ground in the window `name` at the view `zoom`, the knight at its middle, a model that has seen no tick. */
function bed(name: string, zoom: number = ZOOM_NONE): Bed {
  const { state } = makeFixture({ start: { view: viewOf(aspectOf(name)), fieldZoomStart: zoom }, capRow: 'computer' });
  state.rider.pos = { x: state.view.x, y: state.view.y };
  state.rider.prev = { x: state.view.x, y: state.view.y };
  return { state, model: new SceneModel() };
}

/** A strike's mark on the ground in its tell: an enemy's, of the body `maker`, that hurts. */
function lay(state: State, shape: Shape, more: Partial<Hazard> = {}): Hazard {
  const t = state.clock.tick;
  return addHazard(state, { ownerId: -1, owner: 'enemies', attack: 'a test', class: 'Hit', phase: 'tell', shape, liveAt: t + MOST_STEPS, endAt: t + HALF * MOST_STEPS, once: true, own: {}, ...more });
}

/** One step of a laid ride: the knight and the rectangle shown `dx`, `dy` on, the clock a tick on, the scene ticked. */
function step(b: Bed, dx: number, dy: number): void {
  const s = b.state;
  s.rider.prev = { x: s.rider.pos.x, y: s.rider.pos.y };
  s.rider.pos = { x: s.rider.pos.x + dx, y: s.rider.pos.y + dy };
  s.view.x += dx;
  s.view.y += dy;
  s.clock.tick++;
  b.model.tick(s, []);
}

const winOf = (s: State): GroundRect => ({ x: s.view.x - s.view.w / HALF, y: s.view.y - s.view.h / HALF, w: s.view.w, h: s.view.h });
const inRect = (r: GroundRect, x: number, y: number): boolean => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

/** The test's own measure: the share of the disc (x, y, R) that lies outside `win` or in one of `cover`. */
function fineShare(x: number, y: number, R: number, win: GroundRect, cover: readonly GroundRect[] = []): number {
  let all = 0;
  let hid = 0;
  for (let i = 0; i < FINE; i++) {
    const px = x + (((HALF * i + 1) / FINE) - 1) * R;
    for (let j = 0; j < FINE; j++) {
      const py = y + (((HALF * j + 1) / FINE) - 1) * R;
      if ((px - x) * (px - x) + (py - y) * (py - y) > R * R) continue;
      all++;
      if (!inRect(win, px, py) || cover.some((c) => inRect(c, px, py))) hid++;
    }
  }
  return hid / all;
}

/** What rule 4 says of a round mark on this step by the test's own measure: yes, no, or too near a bound to say. */
function ruled(s: State, h: { x: number; y: number; r: number }, cover: readonly GroundRect[] = []): 'shows' | 'none' | 'near' {
  const R = h.r + OUTSET;
  const win = winOf(s);
  const share = fineShare(h.x, h.y, R, win, cover);
  const gap = Math.max(0, Math.hypot(h.x - s.rider.pos.x, h.y - s.rider.pos.y) - R);
  // One place of the scene's lattice is 1 of the HIDDEN_GRID squared places of the frame; the disc holds pi / 4 of them.
  const place = 1 / ((Math.PI / (HALF * HALF)) * HIDDEN_GRID * HIDDEN_GRID);
  // The row of places a straight edge passes at once: HIDDEN_GRID of them.
  const band = HIDDEN_GRID * place;
  if (Math.abs(share - LEAST) <= band || Math.abs(gap - REACH) <= STEP_L) return 'near';
  return share >= LEAST && gap <= REACH ? 'shows' : 'none';
}

/**
 * The round mark of a window's laid ride: so large that, with its middle on the window's right side (half of
 * it hidden), its nearest paint lies half the reach from the knight at the window's middle.
 */
function sideMark(s: State): { x: number; y: number; r: number } {
  const half = s.view.w / HALF;
  return { x: s.view.x + half, y: s.view.y, r: half - REACH / HALF - OUTSET };
}

/**
 * The laid ride of a window: the mark stands whole in the window beside the knight's right; he rides left,
 * away from it, with the rectangle shown, until its nearest paint is past the reach. Each step: what the
 * scene names and what the test's measure rules.
 */
function rideAway(name: string, zoom: number = ZOOM_NONE): { rows: { named: boolean; ruled: 'shows' | 'none' | 'near' }[]; id: number } {
  const b = bed(name, zoom);
  const m = sideMark(b.state);
  // Whole in the window to begin with: its paint's right side on the window's right side.
  const mark = { x: b.state.view.x + b.state.view.w / HALF - m.r - OUTSET, y: m.y, r: m.r };
  const h = lay(b.state, { kind: 'circle', ...mark });
  const rows: { named: boolean; ruled: 'shows' | 'none' | 'near' }[] = [];
  for (let n = 0; n < MOST_STEPS; n++) {
    step(b, -STEP_L, 0);
    rows.push({ named: b.model.hiddenDangers().some((d) => d.id === h.id), ruled: ruled(b.state, mark) });
    if (Math.hypot(mark.x - b.state.rider.pos.x, mark.y - b.state.rider.pos.y) - mark.r - OUTSET > REACH + HALF * STEP_L) break;
  }
  return { rows, id: h.id };
}

describe('a danger mark hidden by a third within the reach has its marker (kit/addenda/041)', () => {
  it('RED FIRST (rule 8): on a ride in which a mark is hidden by a third within the reach, the scene names it', () => {
    for (const name of WINDOWS) {
      const { rows } = rideAway(name);
      const due = rows.filter((r) => r.ruled === 'shows');
      expect(due.length, `${name}: the ride has steps on which rule 4 names the mark`).toBeGreaterThan(0);
      expect(due.filter((r) => !r.named).length, `${name}: steps on which the mark is hidden by a third within the reach and no marker shows`).toBe(0);
    }
  }, BED_MS);

  it('the marker on the step rule 4 names and on no other, in every window', () => {
    for (const name of WINDOWS) {
      const { rows } = rideAway(name);
      const said = rows.filter((r) => r.ruled !== 'near');
      for (const want of ['shows', 'none'] as const) expect(said.filter((r) => r.ruled === want).length, `${name}: steps ruled "${want}"`).toBeGreaterThan(0);
      expect(said.filter((r) => r.named !== (r.ruled === 'shows')).length, `${name}: steps on which the scene and rule 4 part`).toBe(0);
      // The steps too near a bound to say are the fewer part of the ride.
      expect(rows.length - said.length, `${name}: steps too near a bound to say, of ${rows.length}`).toBeLessThan(said.length);
    }
  }, BED_MS);

  it('the same at the start the data names (the closer view: the rule reads the rectangle shown)', () => {
    const start = fieldZoomStart(firstRideStart(), buildData());
    for (const name of WINDOWS) {
      const { rows } = rideAway(name, start);
      const said = rows.filter((r) => r.ruled !== 'near');
      expect(said.filter((r) => r.ruled === 'shows').length, `${name} at ${start}: steps ruled to show`).toBeGreaterThan(0);
      expect(said.filter((r) => r.named !== (r.ruled === 'shows')).length, `${name} at ${start}: steps on which the scene and rule 4 part`).toBe(0);
    }
  }, BED_MS);

  it('rule 6: on a steady ride away the marker comes once and goes once, and no picture between two steps moves it', () => {
    for (const name of WINDOWS) {
      const { rows } = rideAway(name);
      let flips = 0;
      for (let i = 1; i < rows.length; i++) if (rows[i]!.named !== rows[i - 1]!.named) flips++;
      // On while it is hidden by a third within the reach, in one unbroken run of steps: it comes once at the
      // most (in a window lower than the mark is high it is hidden from the first step) and goes once, past the reach.
      expect(flips, `${name}: changes of the marker on one steady ride`).toBeGreaterThan(0);
      expect(flips, `${name}: changes of the marker on one steady ride`).toBeLessThanOrEqual(HALF);
      expect(rows[rows.length - 1]!.named, `${name}: the marker past the reach`).toBe(false);
    }
    // A picture between two steps, at any share of the step, and a jolt of the picture leave the answer as the tick said it.
    const b = bed(WINDOWS[0]!);
    const m = sideMark(b.state);
    lay(b.state, { kind: 'circle', ...m });
    step(b, 0, 0);
    const at = b.model.hiddenDangers().map((d) => ({ ...d }));
    expect(at.length).toBe(1);
    for (let k = 0; k <= HIDDEN_GRID; k++) {
      b.model.list(b.state, k / HIDDEN_GRID);
      expect(b.model.hiddenDangers().map((d) => ({ ...d }))).toEqual(at);
    }
  }, BED_MS);

  it('none for a mark that is seen', () => {
    for (const name of WINDOWS) {
      const b = bed(name);
      const r = Math.min(b.state.view.w, b.state.view.h) / (HALF * HALF * HALF);
      lay(b.state, { kind: 'circle', x: b.state.view.x + r, y: b.state.view.y + r, r });
      step(b, 0, 0);
      expect(b.model.hiddenDangers().length, `${name}: a mark whole in the window, beside the knight`).toBe(0);
      // The top strip's empty depth hides nothing (rule 3): the same mark under the strip's depth, no piece told.
      const s = b.state;
      s.view.base.hudTop = s.view.base.h / HALF;
      step(b, 0, 0);
      expect(b.model.hiddenDangers().length, `${name}: a mark under the strip's empty depth`).toBe(0);
    }
  }, BED_MS);

  it('none beyond the reach: a mark hidden by a half whose nearest paint lies past it', () => {
    for (const name of WINDOWS) {
      const b = bed(name);
      const half = b.state.view.w / HALF;
      // Half the mark of sideMark's size: its nearest paint lies farther than the reach by a quarter of the window's width less a quarter of the reach.
      const m = sideMark(b.state);
      const mark = { x: m.x, y: m.y, r: m.r / HALF };
      expect(half - mark.r - OUTSET, `${name}: the bed's own gap`).toBeGreaterThan(REACH);
      const h = lay(b.state, { kind: 'circle', ...mark });
      step(b, 0, 0);
      expect(fineShare(mark.x, mark.y, mark.r + OUTSET, winOf(b.state))).toBeGreaterThanOrEqual(LEAST);
      expect(b.model.hiddenDangers().some((d) => d.id === h.id), `${name}: hidden by a half, beyond the reach`).toBe(false);
      // The same mark with the knight ridden to within the reach of it, the window left where it was: named.
      b.state.rider.pos = { x: mark.x - mark.r - OUTSET - REACH / HALF, y: mark.y };
      b.state.clock.tick++;
      b.model.tick(b.state, []);
      expect(b.model.hiddenDangers().some((d) => d.id === h.id), `${name}: the same mark, the knight within the reach`).toBe(true);
    }
  }, BED_MS);

  it('none for a lane that has its chevron; the same lane of an enemy has its marker', () => {
    for (const name of WINDOWS) {
      const b = bed(name);
      const s = b.state;
      const half = s.view.w / HALF;
      // A lane from beside the knight out past the window's right side: more than a third of it lies outside.
      const lane: Shape = { kind: 'capsule', x0: s.view.x + REACH / HALF, y0: s.view.y, x1: s.view.x + HALF * half, y1: s.view.y, r: REACH / (HALF * HALF) };
      const withChevron: Hazard[] = [
        lay(s, lane, { owner: 'boss' }),
        lay(s, lane, { own: { event: 'stampede', dir: 0 } }),
        lay(s, lane, { mark: { kind: 'stampede', shape: lane } as Hazard['mark'] }),
      ];
      const plain = lay(s, lane);
      step(b, 0, 0);
      const named = b.model.hiddenDangers().map((d) => d.id);
      for (const h of withChevron) {
        expect(hasEntryChevron(h), `${name}: hazard ${h.id} is of a family with a chevron`).toBe(true);
        expect(named.includes(h.id), `${name}: a second marker on the lane ${h.id}`).toBe(false);
      }
      expect(hasEntryChevron(plain)).toBe(false);
      expect(named.includes(plain.id), `${name}: an enemy's lane hidden by more than a third within the reach`).toBe(true);
    }
  }, BED_MS);

  it('the families with a chevron are the interface\'s own (src/ui/edge-marker.ts, eventMarks)', () => {
    const b = bed(WINDOWS[0]!);
    const s = b.state;
    const lane: Shape = { kind: 'capsule', x0: s.view.x, y0: s.view.y, x1: s.view.x + REACH, y1: s.view.y, r: REACH / (HALF * HALF) };
    const ring: Shape = { kind: 'ring', x: s.view.x, y: s.view.y, rInner: REACH / HALF, rOuter: REACH };
    const disc: Shape = { kind: 'circle', x: s.view.x, y: s.view.y, r: REACH };
    const cases: { shape: Shape; more: Partial<Hazard> }[] = [
      { shape: lane, more: {} },
      { shape: disc, more: {} },
      { shape: lane, more: { owner: 'boss' } },
      { shape: disc, more: { owner: 'boss' } },
      { shape: ring, more: { owner: 'boss' } },
      { shape: lane, more: { own: { event: 'stampede', dir: 0 } } },
      { shape: ring, more: { own: { event: 'ring' } } },
      { shape: lane, more: { mark: { kind: 'stampede', shape: lane } as Hazard['mark'] } },
      { shape: disc, more: { mark: { kind: 'stampede', shape: disc } as Hazard['mark'] } },
    ];
    let yes = 0;
    for (const c of cases) {
      s.hazards.length = 0;
      const h = lay(s, c.shape, c.more);
      expect(hasEntryChevron(h), `owner ${h.owner}, shape ${h.shape.kind}, event ${String(h.own['event'])}, mark ${h.mark?.kind ?? 'none'}`).toBe(eventMarks(s));
      if (hasEntryChevron(h)) yes++;
    }
    expect(yes).toBeGreaterThan(0);
    expect(yes).toBeLessThan(cases.length);
  }, BED_MS);

  it('rule 3: the paint under a drawn piece of the interface is hidden; the piece is told in shares of the window', () => {
    for (const name of WINDOWS) {
      const b = bed(name);
      const s = b.state;
      const r = Math.min(s.view.w, s.view.h) / (HALF * HALF * HALF);
      const mark = { x: s.view.x, y: s.view.y - HALF * r, r };
      const h = lay(s, { kind: 'circle', ...mark });
      step(b, 0, 0);
      expect(b.model.hiddenDangers().length, `${name}: whole in the window, nothing drawn over it`).toBe(0);
      // A piece drawn over the window's upper part down to the mark's middle: half of its paint lies under it.
      const piece: GroundRect = { x: 0, y: 0, w: 1, h: (mark.y - (s.view.y - s.view.h / HALF)) / s.view.h };
      b.model.setDrawnOver([piece]);
      step(b, 0, 0);
      const win = winOf(s);
      const cover = [{ x: win.x, y: win.y, w: win.w, h: piece.h * win.h }];
      expect(ruled(s, mark, cover), `${name}: the bed's own measure`).toBe('shows');
      const named = b.model.hiddenDangers();
      expect(named.map((d) => d.id), `${name}: half under a drawn piece, beside the knight`).toEqual([h.id]);
      // "On the side where the hidden paint lies" (rule 5): the place named lies in the hidden half, over the mark's middle.
      expect(named[0]!.y).toBeLessThan(mark.y);
      expect(Math.abs(named[0]!.share - fineShare(mark.x, mark.y, mark.r + OUTSET, win, cover))).toBeLessThan(1 / HIDDEN_GRID);
      // Told no more: seen again.
      b.model.setDrawnOver(null);
      step(b, 0, 0);
      expect(b.model.hiddenDangers().length, `${name}: the piece told no more`).toBe(0);
      // A piece the rules know (State.view.base.hudOver, in L of the window at a view of 1 from its upper left corner) counts the same.
      s.view.base.hudOver = [{ part: 'a test', x: 0, y: 0, w: s.view.base.w, h: piece.h * s.view.base.h }];
      step(b, 0, 0);
      expect(b.model.hiddenDangers().map((d) => d.id), `${name}: half under a piece of the rules' own list`).toEqual([h.id]);
    }
  }, BED_MS);

  it('who is named: the maker where a body laid it; no neutral cue, no mark that is spent; none after a reset', () => {
    const b = bed(WINDOWS[0]!);
    const s = b.state;
    const m = sideMark(s);
    const maker = 7;
    const hurting = lay(s, { kind: 'circle', ...m }, { ownerId: maker });
    const neutral = lay(s, { kind: 'circle', ...m }, { raw: 0 });
    const spent = lay(s, { kind: 'circle', ...m }, { phase: 'spent' });
    step(b, 0, 0);
    const named = b.model.hiddenDangers();
    expect(named.map((d) => d.id)).toEqual([hurting.id]);
    expect(named.some((d) => d.id === neutral.id || d.id === spent.id)).toBe(false);
    expect(named[0]!.maker).toBe(maker);
    // The hidden paint lies to the knight's right, past the window's side.
    expect(named[0]!.x).toBeGreaterThan(s.view.x + s.view.w / HALF);
    expect(named[0]!.gapL).toBeLessThanOrEqual(REACH);
    expect(named[0]!.share).toBeGreaterThanOrEqual(LEAST);
    b.model.reset();
    expect(b.model.hiddenDangers().length).toBe(0);
  }, BED_MS);
});
