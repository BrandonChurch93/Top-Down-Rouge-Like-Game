// O877: THE CHEVRON OF A BOSS'S OR A LORD'S LANE IS READ FROM THE CARD'S RECTANGLE (src/ui/lane-entry.ts).
//
// The plan: game-plan/BALANCE-feel.md l.105 "every off-screen attack MUST paint an always-on HUD-safe
// attack-entry chevron plus its lane/line danger mark for the full tell duration"; l.127 "where any off-screen
// telegraphed lane enters the screen"; game-plan/ENEMIES-bosses.md l.127.
//
// THE FAULT these tests were written against (READ on main 817cc4b7, src/ui/edge-marker.ts, the bossLane branch
// of entryChevrons): the lane was read from the hazard's `shape`. A boss's and a lord's lane is told by a
// STAND-IN, a capsule drawn in by half the lane's width at both ends, and across the lane where the lane is
// shorter than it is wide (src/sim/boss/lane.ts, laneTold; src/sim/boss/lords/geometry.ts, lane); the card's
// rectangle rides in the hazard's `mark` as the contract's box (laneBox; lords/frame.ts, printLane). So a lane
// whose rectangle begins off the screen by less than its half width had no chevron, and a short lane was run
// across itself.
//
// THE STAND-IN OF A BOSS'S LANE IS ENDED SINCE (the keeper's rows O779 and O842; the bosses' builder's J 121,
// ba0d2ca0: src/sim/boss/lane.ts, laneTold gives the card's rectangle itself, the contract's box, and a short
// lane is its short rectangle). So what a boss's lane is told by and what its mark carries are one rectangle,
// and the two readings give one chevron. THE PIN (Dec 10, 2026, on the join of the fifth round; src/ui is as it
// was): the two clauses that laid the fault's case asked the told shape for a capsule; they ask the box now, and
// keep the case itself by the place the stand-in's capsule began at, half the lane's width in from the
// rectangle's first end, reckoned from the lane. Every clause on a chevron holds what it held.
//
// The lanes are laid on the state by hand AS THE BOSS'S MODULE LAYS THEM (its own laneTold and laneBox, the
// lords' own lane and laneBox); the ridden sight is tests/app/lane-chevron-ride.test.ts. Every place is read
// from the view and every measure from the data: no number of the game is typed.
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { cos, sin, TAU } from '../../src/core/math';
import { laneBox, laneTold } from '../../src/sim/boss/lane';
import type { Lane } from '../../src/sim/boss/lane';
import { lane as lordLane, laneBox as lordLaneBox } from '../../src/sim/boss/lords/geometry';
import { addHazard } from '../../src/sim/contract/index';
import type { Hazard, State } from '../../src/sim/contract/index';
import { stampedeLaneWidthL } from '../../src/sim/director/index';
import { compose } from '../../src/ui/compose';
import { bossMarkerForm, CHEVRON, CHEVRON_SOURCE, entryChevrons, hudSafe, pinOnBorder } from '../../src/ui/edge-marker';
import type { SafeRect, Side } from '../../src/ui/edge-marker';
import { bossLaneChevrons, bossLaneEntry, bossLaneLine, isBossLane } from '../../src/ui/lane-entry';
import type { LayoutElement } from '../../src/ui/layouts';
import { nameOf, words } from '../../src/ui/words';
import { layoutFile, makeCore, WINDOW_NAMES } from '../app/helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit
 * is a named number of its own, at least 60,000 where it reads a carried file). Each test reads the composed
 * marker's file from the disk and rides no loop. A number of the tests' patience, none of the game.
 */
const READS_CARRIED_MS = 60_000;

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const HALF = 2; // the middle of a length: half of it
const NEAR = 6; // the digits a place is held to: the arithmetic's, not the game's
const SIDES: Side[] = ['right', 'bottom', 'left', 'top'];
/** The side a lane that runs toward a side comes in by. */
const FROM: Record<Side, Side> = { right: 'left', bottom: 'top', left: 'right', top: 'bottom' };
type Point = { x: number; y: number };
type Laid = Pick<Hazard, 'attack' | 'shape' | 'own'> & Partial<Pick<Hazard, 'owner' | 'ownerId' | 'mark' | 'phase'>>;

/** A ride's first step in a window, with the composed marker's form and the way to the window's rectangles. */
function ride(window: string) {
  const core = makeCore(window);
  core.act('menu.title.ride');
  core.step();
  const state = core.state()!;
  const lay = core.layout();
  const form = bossMarkerForm(layoutFile(CHEVRON_SOURCE.id, CHEVRON_SOURCE.moment, lay.family))!;
  const rects = (elements: LayoutElement[]) => {
    const file = layoutFile('hud', 'hud_wave', lay.family);
    const done = compose({ ...file, elements }, lay, { overScene: true, words, nameOf, deviceScale: core.window().deviceScale });
    return done.items.flatMap((item) => ('rect' in item ? [item.rect] : []));
  };
  /** A hazard in its tell, laid as the contract lays one; its strike a second of the rules' own steps away (a unit of time). */
  const tell = (laid: Laid): Hazard => {
    const at = state.clock.tick + core.data.stepHz;
    return addHazard(state, { ownerId: -1, owner: 'enemies', class: 'Graze', phase: 'tell', liveAt: at, endAt: at, once: false, raw: 0, ...laid });
  };
  return { core, state, lay, form, rects, tell };
}

/** A lane as the boss's own module lays it (src/sim/boss/index.ts, layTell): told by its card's rectangle (laneTold, the box since O779 and O842), the same rectangle in its mark. */
const bossLaid = (state: State, lane: Lane): Laid => ({
  attack: 'A lane', owner: 'boss', ownerId: 0, own: {}, shape: laneTold(lane), mark: { kind: 'lane', shape: laneBox(lane), from: state.clock.tick },
});
/** The same lane as the director lays a stampede's (src/sim/director/index.ts, markEvent): its two ends as they are, and the way it runs. */
const stampedeLaid = (lane: Lane, dir: number): Laid => ({ attack: 'Stampede lane', own: { event: 'stampede', dir }, shape: { kind: 'capsule', ...lane } });

const arrowOf = (el: LayoutElement): LayoutElement => (el.children ?? []).find((c) => c.icon !== undefined)!;
/** What is seen of the chevrons: their names, their rectangles in the window, the turn of each arrow. */
const seenOf = (chevrons: LayoutElement[], rects: (elements: LayoutElement[]) => unknown[]) => ({ names: chevrons.map((c) => c.name), rects: rects(chevrons), turns: chevrons.map((c) => arrowOf(c).rotate) });

/** The way of a quarter, and how far the screen reaches from its middle along it. */
function along(view: State['view'], quarter: number): { dir: number; ux: number; uy: number; reach: number } {
  const dir = (TAU * quarter) / SIDES.length;
  const ux = cos(dir);
  const uy = sin(dir);
  return { dir, ux, uy, reach: (Math.abs(ux) * view.w + Math.abs(uy) * view.h) / HALF };
}
/** How far inside the screen's edge the HUD-safe border lies, on a side. */
const bandOf = (view: State['view'], safe: SafeRect, side: Side): number => ({
  left: safe.left - (view.x - view.w / HALF), right: view.x + view.w / HALF - safe.right, top: safe.top - (view.y - view.h / HALF), bottom: view.y + view.h / HALF - safe.bottom,
})[side];
const onScreen = (view: State['view'], p: Point): boolean => Math.abs(p.x - view.x) <= view.w / HALF && Math.abs(p.y - view.y) <= view.h / HALF;

describe('O877: a boss\'s or a lord\'s lane is read from its card\'s rectangle where its mark carries one', () => {
  for (const window of WINDOWS) {
    it(`${window}: a lane whose rectangle begins off the screen by less than its half width has the one chevron a stampede's lane of the same line has`, () => {
      SIDES.forEach((toward, quarter) => {
        const made = ride(window);
        const v = made.state.view;
        const { dir, ux, uy, reach } = along(v, quarter);
        const r = stampedeLaneWidthL() / HALF;
        // From half its half width beyond the screen's edge to the screen's middle.
        const lane: Lane = { x0: v.x - ux * (reach + r / HALF), y0: v.y - uy * (reach + r / HALF), x1: v.x, y1: v.y, r };
        expect(reach + r / HALF, `${toward}: the lane is longer than it is wide`).toBeGreaterThan(r + r);
        const hazard = made.tell(bossLaid(made.state, lane));
        // What is told is the card's rectangle itself, the contract's box (O779, O842: src/sim/boss/lane.ts,
        // laneTold; the stand-in's capsule is ended). Half the lane's width in from its first end, where that
        // capsule began, stands ON the screen, the rectangle's first end off it: the case the fault laid no chevron for.
        expect(hazard.shape.kind, toward).toBe('box');
        expect(hazard.shape, toward).toEqual(laneBox(lane));
        expect(onScreen(v, { x: lane.x0 + ux * r, y: lane.y0 + uy * r }), `${toward}: half the lane's width in from its first end is on the screen`).toBe(true);
        expect(onScreen(v, { x: lane.x0, y: lane.y0 }), `${toward}: the card's rectangle begins off it`).toBe(false);
        expect(pinOnBorder(hudSafe(v), { x: v.x, y: v.y }), `${toward}: the lane ends inside the border`).toBeNull();
        // The line is the rectangle's own, end for end.
        expect(isBossLane(hazard), toward).toBe(true);
        const line = bossLaneLine(hazard)!;
        expect(line.from.x).toBeCloseTo(lane.x0, NEAR);
        expect(line.from.y).toBeCloseTo(lane.y0, NEAR);
        expect(line.to.x).toBeCloseTo(lane.x1, NEAR);
        expect(line.to.y).toBeCloseTo(lane.y1, NEAR);
        const seen = seenOf(bossLaneChevrons(made.form, made.state, made.lay), made.rects);
        expect(seen.names, toward).toEqual([`${CHEVRON}, ${FROM[toward]}`]);
        // The same one chevron as a stampede's lane of the same two ends: the same place, the same arrow.
        const other = ride(window);
        other.tell(stampedeLaid(lane, dir));
        expect(seen, toward).toEqual(seenOf(entryChevrons(other.form, other.state, other.lay), other.rects));
        // For the whole tell, and no longer.
        hazard.phase = 'live';
        expect(bossLaneChevrons(made.form, made.state, made.lay), toward).toEqual([]);
      });
    }, READS_CARRIED_MS);

    it(`${window}: a lane shorter than it is wide is run along its card, not across it: one chevron where it comes in`, () => {
      SIDES.forEach((toward, quarter) => {
        const made = ride(window);
        const v = made.state.view;
        const safe = hudSafe(v);
        const { dir, ux, uy, reach } = along(v, quarter);
        // The band between the screen's edge and the border, on the side the lane comes in by: the lane begins
        // half a band beyond the edge and ends half a band inside the border, and is twice as wide as it is long.
        const band = bandOf(v, safe, FROM[toward]);
        expect(band, toward).toBeGreaterThan(0);
        const edge = { x: v.x - ux * reach, y: v.y - uy * reach };
        const lane: Lane = { x0: edge.x - (ux * band) / HALF, y0: edge.y - (uy * band) / HALF, x1: edge.x + ux * (band + band / HALF), y1: edge.y + uy * (band + band / HALF), r: band * HALF };
        const hazard = made.tell(bossLaid(made.state, lane));
        // What is told is the short rectangle itself (O779, O842: "a short lane is its short rectangle",
        // src/sim/boss/lane.ts, laneTold; the stand-in's capsule lay ACROSS such a lane, its two ends naming no
        // way the lane runs): a box wider than it is long, its half vector along the lane and not across it.
        expect(hazard.shape.kind, toward).toBe('box');
        expect(hazard.shape, toward).toEqual(laneBox(lane));
        const told = hazard.shape as Extract<Hazard['shape'], { kind: 'box' }>;
        expect(told.hx * ux + told.hy * uy, `${toward}: the told box runs along the lane`).toBeGreaterThan(0);
        expect(Math.abs(told.hy * ux - told.hx * uy), `${toward}: and not across it`).toBeCloseTo(0, NEAR);
        expect(told.w, `${toward}: it is wider than it is long`).toBeGreaterThan(Math.hypot(told.hx, told.hy));
        expect(onScreen(v, { x: lane.x0, y: lane.y0 }), `${toward}: the card's rectangle begins off the screen`).toBe(false);
        const seen = seenOf(bossLaneChevrons(made.form, made.state, made.lay), made.rects);
        expect(seen.names, toward).toEqual([`${CHEVRON}, ${FROM[toward]}`]);
        const other = ride(window);
        other.tell(stampedeLaid(lane, dir));
        expect(seen, toward).toEqual(seenOf(entryChevrons(other.form, other.state, other.lay), other.rects));
      });
    }, READS_CARRIED_MS);

    it(`${window}: a lord's lane, its rectangle under its card's own family, is read the same`, () => {
      SIDES.forEach((toward, quarter) => {
        const made = ride(window);
        const v = made.state.view;
        const { dir, ux, uy, reach } = along(v, quarter);
        const wide = stampedeLaneWidthL();
        const from = { x: v.x - ux * (reach + wide / (HALF * HALF)), y: v.y - uy * (reach + wide / (HALF * HALF)) };
        const length = reach + wide / (HALF * HALF);
        // As lords/frame.ts lays it (layLane): the capsule inside the card, the card's box in the mark (printLane).
        const hazard = made.tell({ attack: 'A lord\'s line', owner: 'boss', ownerId: 0, own: {}, shape: lordLane(from, dir, length, wide), mark: { kind: 'boltLine', shape: lordLaneBox(from, dir, length, wide), from: made.state.clock.tick } });
        const line = bossLaneLine(hazard)!;
        expect(line.from.x).toBeCloseTo(from.x, NEAR);
        expect(line.from.y).toBeCloseTo(from.y, NEAR);
        const seen = seenOf(bossLaneChevrons(made.form, made.state, made.lay), made.rects);
        expect(seen.names, toward).toEqual([`${CHEVRON}, ${FROM[toward]}`]);
        const other = ride(window);
        other.tell(stampedeLaid({ x0: from.x, y0: from.y, x1: v.x, y1: v.y, r: wide / HALF }, dir));
        expect(seen, toward).toEqual(seenOf(entryChevrons(other.form, other.state, other.lay), other.rects));
      });
    }, READS_CARRIED_MS);

    it(`${window}: what stood stands: a lane from far off the screen has the chevron it had; one with no rectangle is read by its shape; one begun on the screen has none`, () => {
      SIDES.forEach((toward, quarter) => {
        const { dir, ux, uy } = along(ride(window).state.view, quarter);
        const r = stampedeLaneWidthL() / HALF;
        const through = (v: State['view']): Lane => ({ x0: v.x - ux * (v.w + v.h), y0: v.y - uy * (v.w + v.h), x1: v.x + ux * (v.w + v.h), y1: v.y + uy * (v.w + v.h), r });
        // Far off: both the rectangle and what is told begin off the screen, on the one line.
        const far = ride(window);
        const hazard = far.tell(bossLaid(far.state, through(far.state.view)));
        const mine = bossLaneChevrons(far.form, far.state, far.lay);
        expect(mine.map((c) => c.name), toward).toEqual([`${CHEVRON}, ${FROM[toward]}`]);
        const stampede = ride(window);
        stampede.tell(stampedeLaid(through(stampede.state.view), dir));
        expect(seenOf(mine, far.rects), toward).toEqual(seenOf(entryChevrons(stampede.form, stampede.state, stampede.lay), stampede.rects));
        // The pin of the one hazard is the same answer, on the border.
        const safe = hudSafe(far.state.view);
        const pin = bossLaneEntry(hazard, far.state.view, safe)!;
        expect(pin.side, toward).toBe(FROM[toward]);
        expect(pinOnBorder(safe, pin), `${toward}: the pin is on the border, not beyond it`).toBeNull();
        // No rectangle in the mark (none, a mark of no drawing, a mark that is no box, a box of no length): the shape, as before.
        // And a box that does not hold what is told is another's rectangle, not this lane's (a band cut at the
        // screen's edge laid on a lane from beyond it, as tests/ui/edge-marker.test.ts lays the Crow Sweep's).
        const cut = (v: State['view']): Lane => { const reach = along(v, quarter).reach; return { x0: v.x - ux * reach, y0: v.y - uy * reach, x1: v.x, y1: v.y, r }; };
        const marks: ((v: State['view']) => Hazard['mark'])[] = [
          () => undefined,
          (v) => ({ kind: 'none', shape: laneBox(through(v)), from: 0 }),
          () => ({ kind: 'ring', shape: { kind: 'circle', x: 0, y: 0, r }, from: 0 }),
          (v) => ({ kind: 'stampede', shape: laneBox(cut(v)), from: 0 }),
          (v) => ({ kind: 'lane', shape: { kind: 'box', x: v.x, y: v.y, hx: 0, hy: 0, w: r }, from: 0 }),
        ];
        for (const markOf of marks) {
          const bare = ride(window);
          const mark = markOf(bare.state.view);
          const laid = bare.tell({ attack: 'A lane', owner: 'boss', ownerId: 0, own: {}, shape: { kind: 'capsule', ...through(bare.state.view) }, ...(mark === undefined ? {} : { mark }) });
          const line = bossLaneLine(laid)!;
          expect({ x: line.from.x, y: line.from.y }, toward).toEqual({ x: through(bare.state.view).x0, y: through(bare.state.view).y0 });
          expect(seenOf(bossLaneChevrons(bare.form, bare.state, bare.lay), bare.rects), toward).toEqual(seenOf(mine, far.rects));
        }
        // A box with no mark is run the way of its own `dir`, whichever way its half vector is given (contract 3B).
        for (const way of [1, -1]) {
          const boxed = ride(window);
          const t = through(boxed.state.view);
          boxed.tell({ attack: 'A lane', owner: 'boss', ownerId: 0, own: { dir }, shape: { kind: 'box', x: (t.x0 + t.x1) / HALF, y: (t.y0 + t.y1) / HALF, hx: (way * (t.x1 - t.x0)) / HALF, hy: (way * (t.y1 - t.y0)) / HALF, w: r } });
          expect(seenOf(bossLaneChevrons(boxed.form, boxed.state, boxed.lay), boxed.rects), `${toward}, half vector ${way}`).toEqual(seenOf(mine, far.rects));
        }
        // Begun on the screen: wholly inside, from the middle out of the screen, and begun in the band under the border.
        const none = (lane: (v: State['view'], safe: SafeRect) => Lane, why: string): void => {
          const on = ride(window);
          on.tell(bossLaid(on.state, lane(on.state.view, hudSafe(on.state.view))));
          expect(bossLaneChevrons(on.form, on.state, on.lay), `${why}, toward ${toward}`).toEqual([]);
        };
        const short = (v: State['view']): number => Math.min(v.w, v.h) / (HALF * SIDES.length);
        none((v) => ({ x0: v.x, y0: v.y, x1: v.x + ux * short(v), y1: v.y + uy * short(v), r: short(v) / (HALF * HALF) }), 'wholly inside');
        none((v) => ({ x0: v.x, y0: v.y, x1: v.x + ux * (v.w + v.h), y1: v.y + uy * (v.w + v.h), r }), 'from the middle out of the screen');
        none((v, safe) => {
          const { reach } = along(v, quarter);
          const band = bandOf(v, safe, FROM[toward]);
          return { x0: v.x - ux * (reach - band / HALF), y0: v.y - uy * (reach - band / HALF), x1: v.x, y1: v.y, r: band / (HALF * HALF) };
        }, 'begun on the screen under the border');
        // An enemy's lane that is no boss's has none of these (BALANCE-feel.md l.105), its rectangle or not.
        const enemy = ride(window);
        const theirs = enemy.tell({ ...bossLaid(enemy.state, through(enemy.state.view)), owner: 'enemies', ownerId: -1 });
        expect(isBossLane(theirs), toward).toBe(false);
        expect(bossLaneLine(theirs), toward).toBeNull();
        expect(bossLaneChevrons(enemy.form, enemy.state, enemy.lay), toward).toEqual([]);
      });
    }, READS_CARRIED_MS);
  }
});
