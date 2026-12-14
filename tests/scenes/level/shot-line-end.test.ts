// Row O3844 (the effects painter's ask for row O2569; the lead's scene250 of Dec 13, 2026, 5:52 PM MT; the
// keeper's row of 5:56 PM MT): a missile that flies over a printed line (footprint.ts, GROUND_AND_SHOT) says
// `lineEnd`, the farthest place of that line along the missile's way, in L (src/contracts/world.ts,
// WorldItem.lineEnd), so that a painter can end the missile's picture where the told line ends. The word is
// of the line and not of the flight: it is the same at every share of a tick. Absent where no line is printed
// and on every other kind.
// The bed is that of hazard-mark.test.ts: the demo state with hazards put on it by hand; every length is the
// test's own, in the knight's radii, and no number of the game is typed.
import { describe, expect, it } from 'vitest';
import { addHazard, shapeBox, ticksOf } from '../../../src/sim/contract/index';
import type { AnyShape, Hazard, Shape, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { GROUND_AND_SHOT } from '../../../src/scenes/level/footprint';
import { riderRadius } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import type { SceneModel } from '../../../src/scenes/level/model';
import { LIFE_S } from '../../../src/scenes/level/standin-style';
import { modelLessEdges } from './less-edges';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

const R = riderRadius();
const SPAN = ticksOf(LIFE_S.number);
/** The shares of a tick a picture is asked at. */
const SHARES = [0, 0.5, 1];
/** The digits a place is held to. */
const DIGITS = 9;

interface Bed { state: State; model: SceneModel; x: number; y: number }
function bed(): Bed {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  return { state, model: modelLessEdges(), x: state.rider.pos.x, y: state.rider.pos.y };
}
/** A hazard of the test: a tell of SPAN ticks from this tick, then a strike of SPAN ticks. */
function lay(b: Bed, shape: AnyShape, once: boolean, more: Partial<Hazard> = {}): Hazard {
  const tick = b.state.clock.tick;
  return addHazard(b.state, { ownerId: -1, owner: 'boss', attack: 'a test', class: 'Hit', phase: 'tell', shape, liveAt: tick + SPAN, endAt: tick + SPAN * 2, once, own: {}, ...more });
}
/** The picture at a share of the tick, whole. */
function listOf(b: Bed, alpha: number): DrawItem[] {
  b.model.tick(b.state, []);
  return copy(b.model.list(b.state, alpha));
}
/** The one shot of a hazard in the picture; the test fails where there is not exactly one. */
function shotOf(b: Bed, h: Hazard, alpha: number): DrawItem {
  const shots = listOf(b, alpha).filter((it) => it.id === h.id && it.kind === 'shot');
  expect(shots.length, 'one shot of the hazard is listed').toBe(1);
  return shots[0]!;
}
/** A capsule between two places told from the knight, in the knight's radii. */
function line(b: Bed, ax: number, ay: number, bx: number, by: number, r = R): Shape {
  return { kind: 'capsule', x0: b.x + ax * R, y0: b.y + ay * R, x1: b.x + bx * R, y1: b.y + by * R, r };
}
/** A missile over a printed line: the line is told, then the hazard is live with the shape that hurts. */
function flight(b: Bed, kind: (typeof GROUND_AND_SHOT)[number], told: AnyShape, hurts: AnyShape): Hazard {
  const h = lay(b, told, true, { mark: { kind, shape: told, from: b.state.clock.tick } });
  h.phase = 'live';
  h.shape = hurts;
  return h;
}
/** The word is at a place told from the knight, in the knight's radii. */
function at(b: Bed, it: DrawItem, x: number, y: number, what: string): void {
  expect(it.lineEnd, what).toBeDefined();
  expect(it.lineEnd!.x, `${what}: x`).toBeCloseTo(b.x + x * R, DIGITS);
  expect(it.lineEnd!.y, `${what}: y`).toBeCloseTo(b.y + y * R, DIGITS);
}

describe('a missile over a printed line says where the line ends (row O3844)', () => {
  it('T1 says the far end of the line, its round end and all, the same at every share of the tick', () => {
    expect(GROUND_AND_SHOT.length).toBeGreaterThan(0);
    for (const kind of GROUND_AND_SHOT) {
      for (const wide of [1, 2]) {
        const b = bed();
        const h = flight(b, kind, line(b, 1, 0, 9, 0, R * wide), line(b, 3, 0, 4, 0));
        for (const a of SHARES) at(b, shotOf(b, h, a), 9 + wide, 0, `${kind}, a line ${wide} wide, share ${a}`);
      }
    }
  });

  it('T2 takes the end that lies farther along the missile\'s way, whichever end the line names second', () => {
    for (const kind of GROUND_AND_SHOT) {
      const back = bed();
      at(back, shotOf(back, flight(back, kind, line(back, 2, 0, 9, 0), line(back, 4, 0, 3, 0)), 0), 1, 0, `${kind}: flown against the line's naming`);
      const both = bed();
      at(both, shotOf(both, flight(both, kind, line(both, 9, 0, 2, 0), line(both, 4, 0, 3, 0)), 0), 1, 0, `${kind}: line and flight both turned`);
      const named = bed();
      at(named, shotOf(named, flight(named, kind, line(named, 9, 0, 2, 0), line(named, 3, 0, 4, 0)), 0), 10, 0, `${kind}: the line named against the flight`);
    }
  });

  it('T3 says both places of a line that slants', () => {
    for (const kind of GROUND_AND_SHOT) {
      const b = bed();
      // A line of the sides 4 and 3, so 5 long: its way is (0.8, 0.6), and its round end lies one radius on.
      const h = flight(b, kind, line(b, 1, 1, 5, 4), line(b, 1.8, 1.6, 2.6, 2.2));
      for (const a of SHARES) at(b, shotOf(b, h, a), 5.8, 4.6, `${kind}, share ${a}`);
    }
  });

  it('T4 reads a line told as a box as the capsule that lies in it: the middle of the box\'s far end', () => {
    for (const kind of GROUND_AND_SHOT) {
      // A box of the sides 8 and 6, so 10 long, its way (0.8, 0.6); the front that travels is a box or a capsule.
      const fronts: AnyShape[] = [];
      const boxed = bed();
      fronts.push(shapeBox(boxed.x + R * 2.6, boxed.y + R * 1.2, boxed.x + R * 4.2, boxed.y + R * 2.4, R));
      const round = bed();
      fronts.push(line(round, 2.6, 1.2, 3.4, 1.8));
      for (const [i, b] of [boxed, round].entries()) {
        const told = shapeBox(b.x + R, b.y, b.x + R * 9, b.y + R * 6, R);
        const h = flight(b, kind, told, fronts[i]!);
        for (const a of SHARES) at(b, shotOf(b, h, a), 9, 6, `${kind}, front ${fronts[i]!.kind}, share ${a}`);
      }
    }
  });

  it('T5 is absent on a missile with no printed line, on the ground of the line, and on an item used again', () => {
    const plain = bed();
    const free = lay(plain, line(plain, 3, 0, 4, 0), true);
    free.phase = 'live';
    for (const a of SHARES) expect(shotOf(plain, free, a).lineEnd, `no line printed, share ${a}`).toBeUndefined();
    for (const kind of GROUND_AND_SHOT) {
      const b = bed();
      const h = flight(b, kind, line(b, 1, 0, 9, 0), line(b, 3, 0, 4, 0));
      const says = (list: DrawItem[]): string[] => list.filter((it) => it.lineEnd !== undefined).map((it) => `${it.kind} ${it.id}`);
      for (const a of SHARES) {
        const list = listOf(b, a);
        expect(list.filter((it) => it.id === h.id && it.kind === 'hazard').length, `${kind}, share ${a}: the ground is listed`).toBe(1);
        expect(says(list), `${kind}, share ${a}: the shot alone says it`).toEqual([`shot ${h.id}`]);
      }
      // More ground is told than the picture had items (a told lane is one item of the ground: hazard-mark.test.ts
      // l.171), and the ground is made before the shots: the place in the scene's store the shot had is another
      // item's now, and that item keeps no word.
      const before = listOf(b, 0).length;
      for (let i = 0; i < before; i++) {
        const lane = line(b, 1, 1, 2, 1);
        lay(b, lane, true, { mark: { kind: 'lane', shape: lane, from: b.state.clock.tick } });
      }
      for (const a of SHARES) {
        const list = listOf(b, a);
        expect(list.filter((it) => it.kind === 'hazard' && it.mark === 'lane').length, `${kind}, share ${a}: the ground told is listed`).toBeGreaterThanOrEqual(before);
        expect(says(list), `${kind}, share ${a}: the shot alone says it still`).toEqual([`shot ${h.id}`]);
      }
    }
  });
});
