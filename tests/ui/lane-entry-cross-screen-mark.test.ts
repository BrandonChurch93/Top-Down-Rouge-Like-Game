// O2941: A BOSS'S LANE WHOSE MARK SAYS THE CONTRACT'S CROSS-SCREEN WORD IS READ OFF THE MARK'S BOX
// (src/ui/lane-entry.ts, cardBox).
//
// The plan: game-plan/BALANCE-feel.md l.105 "every off-screen attack MUST paint an always-on HUD-safe
// attack-entry chevron plus its lane/line danger mark for the full tell duration"; l.127 "where any off-screen
// telegraphed lane enters the screen". The lead's ruling bb54 of Dec 10, 2026, 9:05 PM MT: "where a line that
// hurts carries a mark the chevron is read off the mark; the told form stays as wide as its rule needs and the
// roles file does not move."
//
// THE CASE (READ on the tree of c8fa7029d88c70e47457b27133c6221084672c38): cardBox reads a mark's box as the
// lane's rectangle only where the box HOLDS the two ends of what is told. The Muster Line's sides
// (src/sim/boss/warlord.ts, sidesOf, sideMark, startMuster) are each told by a capsule whose middle line lies
// beyond the ring's wall, and marked by a box on the floor, from the start wall to the far wall, under the
// contract's word 'stampede' (src/sim/contract/types.ts, DANGER_MARK_KINDS: "the lane of a cross-screen
// event"). The box does not hold the capsule's ends, so the line was read off the capsule, which never comes
// into the screen, and no chevron stood. The ridden sight of it is the prober's tests/app/muster-line-chevron.test.ts
// (an expected fail until this cure); this file is the small one, laid by hand: a capsule beside its mark's box.
//
// THE NARROW CURE (the lead's yes, sb85 of Dec 12, 2026, 11:38 AM MT): the bond is dropped for that one word.
// Clauses (a) and (b) fail before it and hold after it; (c) and (d) are its fence and hold on both.
// Every place is read from the view and every measure from the data: no number of the game is typed.
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { cos, sin, TAU } from '../../src/core/math';
import { laneBox } from '../../src/sim/boss/lane';
import type { Lane } from '../../src/sim/boss/lane';
import { addHazard, DANGER_MARK_KINDS, HAZARD_MARK_KINDS } from '../../src/sim/contract/index';
import type { Hazard, HazardMarkKind, State } from '../../src/sim/contract/index';
import { stampedeLaneWidthL } from '../../src/sim/director/index';
import { entryOf, hudSafe } from '../../src/ui/edge-marker';
import type { Side } from '../../src/ui/edge-marker';
import { bossLaneEntry, bossLaneLine, isBossLane } from '../../src/ui/lane-entry';
import { makeCore, WINDOW_NAMES } from '../app/helpers';

/** This file's own limit for a test, in milliseconds: each makes a few cores and rides no loop. A number of the tests' patience, none of the game. */
const MAKES_CORES_MS = 60_000;

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const HALF = 2; // the middle of a length: half of it
const NEAR = 6; // the digits a place is held to: the arithmetic's, not the game's
const SIDES: Side[] = ['right', 'bottom', 'left', 'top'];
/** The side a lane that runs toward a side comes in by. */
const FROM: Record<Side, Side> = { right: 'left', bottom: 'top', left: 'right', top: 'bottom' };
/** The contract's word of a cross-screen lane's mark (src/sim/contract/types.ts, DANGER_MARK_KINDS); held against that list in every clause. */
const CROSS_SCREEN: HazardMarkKind = 'stampede';
type Point = { x: number; y: number };

/** A ride's first step in a window: its state, and the way a hazard in its tell is laid on it as the contract lays one. */
function ride(window: string) {
  const core = makeCore(window);
  core.act('menu.title.ride');
  core.step();
  const state = core.state()!;
  /** Its strike a second of the rules' own steps away (a unit of time). */
  const tell = (shape: Hazard['shape'], mark: Hazard['mark']): Hazard => {
    const at = state.clock.tick + core.data.stepHz;
    return addHazard(state, { attack: 'A side', ownerId: 0, owner: 'boss', own: {}, class: 'Graze', phase: 'tell', liveAt: at, endAt: at, once: false, raw: 0, shape, ...(mark === undefined ? {} : { mark }) });
  };
  return { state, tell };
}

/**
 * The case, toward one side of the screen: a rectangle that begins beyond the screen's edge and ends at its
 * middle, and a capsule of the same length and half width beside it, across by so much that the whole of it
 * lies off the screen: so the rectangle holds neither of the capsule's ends, and the capsule's line never comes in.
 */
function sideOf(view: State['view'], quarter: number) {
  const dir = (TAU * quarter) / SIDES.length;
  const ux = cos(dir);
  const uy = sin(dir);
  const reach = (Math.abs(ux) * view.w + Math.abs(uy) * view.h) / HALF;
  const acrossReach = (Math.abs(uy) * view.w + Math.abs(ux) * view.h) / HALF;
  const r = stampedeLaneWidthL() / HALF;
  const lane: Lane = { x0: view.x - ux * (reach + r), y0: view.y - uy * (reach + r), x1: view.x, y1: view.y, r };
  // Across: the screen's own reach, and the capsule's whole width beyond it.
  const off = acrossReach + r + r;
  const told: Extract<Hazard['shape'], { kind: 'capsule' }> = { kind: 'capsule', x0: lane.x0 - uy * off, y0: lane.y0 + ux * off, x1: lane.x1 - uy * off, y1: lane.y1 + ux * off, r };
  return { lane, told, off, r };
}
const onScreen = (view: State['view'], p: Point): boolean => Math.abs(p.x - view.x) <= view.w / HALF && Math.abs(p.y - view.y) <= view.h / HALF;
const near = (got: Point, want: Point, why: string): void => {
  expect(got.x, why).toBeCloseTo(want.x, NEAR);
  expect(got.y, why).toBeCloseTo(want.y, NEAR);
};

/**
 * THE CASE STANDS, asked in every clause before it reads a line: the word is one of the contract's danger words;
 * the capsule's ends lie outside the rectangle, across; the rectangle begins off the screen and its line comes
 * into the HUD-safe rectangle; the capsule's line never does.
 */
function caseStands(view: State['view'], quarter: number, where: string): ReturnType<typeof sideOf> {
  const made = sideOf(view, quarter);
  const { lane, told, off, r } = made;
  expect(DANGER_MARK_KINDS as readonly string[], where).toContain(CROSS_SCREEN);
  expect(off, `${where}: the capsule's ends lie outside the rectangle, across`).toBeGreaterThan(r);
  expect(onScreen(view, { x: lane.x0, y: lane.y0 }), `${where}: the rectangle begins off the screen`).toBe(false);
  expect(entryOf(hudSafe(view), { x: told.x0, y: told.y0 }, { x: told.x1, y: told.y1 }), `${where}: the capsule's line never comes in`).toBeNull();
  expect(entryOf(hudSafe(view), { x: lane.x0, y: lane.y0 }, { x: lane.x1, y: lane.y1 }), `${where}: the rectangle's line comes in`).not.toBeNull();
  return made;
}

describe('O2941: a boss\'s lane under the contract\'s cross-screen word is read off its mark\'s box', () => {
  it('(a) the line of such a lane is the box\'s, from its first end, though the box does not hold what is told', () => {
    expect(WINDOWS.length).toBeGreaterThan(0);
    for (const window of WINDOWS) {
      SIDES.forEach((toward, quarter) => {
        const made = ride(window);
        const { lane, told } = caseStands(made.state.view, quarter, `${window}, ${toward}`);
        const hazard = made.tell(told, { kind: CROSS_SCREEN, shape: laneBox(lane), from: made.state.clock.tick });
        expect(isBossLane(hazard), `${window}, ${toward}`).toBe(true);
        const line = bossLaneLine(hazard)!;
        near(line.from, { x: lane.x0, y: lane.y0 }, `${window}, ${toward}: the line begins at the box's first end`);
        near(line.to, { x: lane.x1, y: lane.y1 }, `${window}, ${toward}: the line ends at the box's far end`);
      });
    }
  }, MAKES_CORES_MS);

  it('(b) its chevron stands where the box\'s line comes into the HUD-safe rectangle, by the side it comes in by', () => {
    for (const window of WINDOWS) {
      SIDES.forEach((toward, quarter) => {
        const made = ride(window);
        const view = made.state.view;
        const safe = hudSafe(view);
        const { lane, told } = caseStands(view, quarter, `${window}, ${toward}`);
        const hazard = made.tell(told, { kind: CROSS_SCREEN, shape: laneBox(lane), from: made.state.clock.tick });
        const pin = bossLaneEntry(hazard, view, safe);
        expect(pin, `${window}, ${toward}: a chevron is owed and its place is read`).not.toBeNull();
        // The box stands on its middle and its half vector, so its first end is the lane's to the arithmetic's hair: the place is held to NEAR digits.
        const want = entryOf(safe, { x: lane.x0, y: lane.y0 }, { x: lane.x1, y: lane.y1 })!;
        near(pin!, want, `${window}, ${toward}: where the box's line comes in`);
        expect(pin!.side, `${window}, ${toward}`).toBe(want.side);
        expect(pin!.side, `${window}, ${toward}`).toBe(FROM[toward]);
        // For the tell, and no longer.
        hazard.phase = 'live';
        expect(bossLaneEntry(hazard, view, safe), `${window}, ${toward}: none once it strikes`).toBeNull();
      });
    }
  }, MAKES_CORES_MS);

  it('(c) THE FENCE: under every other word of the contract the same box is not read: the line is what is told', () => {
    const others = HAZARD_MARK_KINDS.filter((kind) => kind !== CROSS_SCREEN);
    expect(others.length).toBe(HAZARD_MARK_KINDS.length - 1);
    for (const window of WINDOWS) {
      const made = ride(window);
      const view = made.state.view;
      SIDES.forEach((toward, quarter) => {
        const { lane, told } = caseStands(view, quarter, `${window}, ${toward}`);
        for (const kind of others) {
          const hazard = made.tell(told, { kind, shape: laneBox(lane), from: made.state.clock.tick });
          const line = bossLaneLine(hazard)!;
          near(line.from, { x: told.x0, y: told.y0 }, `${window}, ${toward}, '${kind}': the line begins where what is told begins`);
          near(line.to, { x: told.x1, y: told.y1 }, `${window}, ${toward}, '${kind}': the line ends where what is told ends`);
          expect(bossLaneEntry(hazard, view, hudSafe(view)), `${window}, ${toward}, '${kind}': no chevron off a line that never comes in`).toBeNull();
        }
      });
    }
  }, MAKES_CORES_MS);

  it('(d) under the cross-screen word a box of no length, a mark that is no box and no mark at all are not read: the line is what is told', () => {
    for (const window of WINDOWS) {
      const made = ride(window);
      const view = made.state.view;
      SIDES.forEach((toward, quarter) => {
        const { lane, told } = caseStands(view, quarter, `${window}, ${toward}`);
        const from = made.state.clock.tick;
        const noLength = laneBox({ ...lane, x1: lane.x0, y1: lane.y0 });
        const marks: [string, Hazard['mark']][] = [
          ['a box of no length', { kind: CROSS_SCREEN, shape: noLength, from }],
          ['a mark that is no box', { kind: CROSS_SCREEN, shape: told, from }],
          ['no mark', undefined],
        ];
        for (const [what, mark] of marks) {
          const hazard = made.tell(told, mark);
          const line = bossLaneLine(hazard)!;
          near(line.from, { x: told.x0, y: told.y0 }, `${window}, ${toward}, ${what}: the line begins where what is told begins`);
          near(line.to, { x: told.x1, y: told.y1 }, `${window}, ${toward}, ${what}: the line ends where what is told ends`);
          expect(bossLaneEntry(hazard, view, hudSafe(view)), `${window}, ${toward}, ${what}: no chevron`).toBeNull();
        }
      });
    }
  }, MAKES_CORES_MS);
});
