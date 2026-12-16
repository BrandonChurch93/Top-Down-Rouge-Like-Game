// A WHOLE ROUND SAYS THE ANGLE OF ITS FIRST TICK (the effects' painter's ask of Dec 13, 2026, 7:54:10 AM MT;
// the lead's scene248 of 7:56 AM MT, yes as a working pick; the keeper's row O3674). The rules turn a whole
// round with the knight's facing on every step (src/sim/weapons/greatsword.ts: the circle reads the facing
// anew), so the item's `angle` turns under a painter that sweeps once round from it. Held here: on a
// weapon's shape that is a sector whose `arc` is pi or more the item says `firstAngle`, the angle the shape
// had on the first tick the scene listed it, the same on every picture of its life and of the steps it is
// listed on after it left the rules' list; `angle` stays the rules' own on every tick; the word is absent
// on every other shape and every other kind; a round begun straight to the right says 0; a scene that
// first lists a shape in the middle of its life says the angle of that tick.
// No number of the game is typed: lengths are the rider's radius of the data, angles the contract's own
// words of the ground (rightOf), ticks and shares the test's own counts (named).
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { rightOf } from '../../../src/sim/contract/index';
import type { AnyShape, State, WeaponShape } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy, firsts, rideLevel } from './run';

/** How many ticks a test rides on, and the shares of a step it reads a picture at: the test's own. */
const TICKS_ON = 4;
const SHARES = [0, 0.5, 1];
/** The reach of the test's sectors, in rider's radii: the test's own. */
const REACH = 3;
/** How long the test's shapes live, in ticks: longer than any test rides. The test's own. */
const LIFE = 40;
const QUARTER = Math.abs(rightOf(0));
const HALF_TURN = Math.PI;
/** A share of a half turn just under it: the test's own. */
const UNDER = 0.999;
/** The next line of a file after the one found: the test's own count. */
const ONE = 1;

interface Bed { state: State; model: SceneModel; r: number }

/** The demo state with no shape, the knight riding level to the right, and a scene not yet ticked. */
function bed(): Bed {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  rideLevel(state, 1);
  state.shapes = [];
  return { state, model: new SceneModel(), r: settingNumber('rider_body_radius_L') };
}

/** A sector about the knight with its middle at `dir` and the half angle `half`. */
function sector(b: Bed, dir: number, half: number): AnyShape {
  const at = b.state.rider.pos;
  return { kind: 'sector', x: at.x, y: at.y, rInner: 0, rOuter: b.r * REACH, dir, halfAngle: half };
}

/** A shape of the starter weapon, laid for the tick to come: the scene sees it first at the next step. */
function lay(b: Bed, id: number, shape: AnyShape): WeaponShape {
  const from = b.state.clock.tick + 1;
  const sh: WeaponShape = { id, slot: 0, weapon: b.state.meta.start.loadout.starter, form: 'base', from, until: from + LIFE, phase: 'live', shape };
  b.state.shapes.push(sh);
  return sh;
}

/** The rules turn a sector's middle to `dir`, as they do a whole round's with his facing. */
function turn(sh: WeaponShape, dir: number): void {
  if (sh.shape.kind === 'sector') sh.shape = { ...sh.shape, dir };
}

function step(b: Bed): void {
  b.state.clock.tick++;
  b.model.tick(b.state, []);
}

/** The first listing of the shape `id` at a picture the share `a` after the tick, undefined where the scene lists none. */
function shapeOf(model: SceneModel, state: State, id: number, a: number): DrawItem | undefined {
  return firsts(copy(model.list(state, a))).filter((it) => it.kind === 'shape' && it.id === id)[0];
}

describe('a whole round says the angle of the first tick the scene listed it', () => {
  it('T1 a whole round says the angle of its first tick on every tick and every picture, while the rules turn it; `angle` stays the rules\' own', () => {
    for (const half of [HALF_TURN, HALF_TURN + QUARTER]) {
      const b = bed();
      const what = `half angle ${half}`;
      const begun = QUARTER / 2;
      const sh = lay(b, 1, sector(b, begun, half));
      step(b);
      for (const a of SHARES) expect(shapeOf(b.model, b.state, 1, a)?.firstAngle, `${what}: on its first tick, share ${a}`).toBe(begun);
      for (let k = 1; k <= TICKS_ON; k++) {
        const now = begun + QUARTER * k;
        turn(sh, now);
        step(b);
        for (const a of SHARES) {
          const item = shapeOf(b.model, b.state, 1, a);
          expect(item?.firstAngle, `${what}: tick ${k} after, share ${a}`).toBe(begun);
          expect(item?.angle, `${what}: the rules' own angle, tick ${k} after, share ${a}`).toBe(now);
        }
      }
    }
  });

  it('T2 a round begun straight to the right says 0: the word is there, though it is nought', () => {
    const b = bed();
    const sh = lay(b, 1, sector(b, 0, HALF_TURN));
    step(b);
    expect(shapeOf(b.model, b.state, 1, 0)?.firstAngle).toBe(0);
    turn(sh, QUARTER);
    step(b);
    expect(shapeOf(b.model, b.state, 1, 0)?.firstAngle).toBe(0);
  });

  it('T3 the steps the scene lists a round on after it left the rules\' list say the same word', () => {
    const b = bed();
    const begun = QUARTER / 2;
    const sh = lay(b, 1, sector(b, begun, HALF_TURN));
    step(b);
    turn(sh, begun + QUARTER);
    step(b);
    b.state.shapes = [];
    step(b);
    const kept = shapeOf(b.model, b.state, 1, 0);
    expect(kept, 'the round is listed on the step after it left').not.toBe(undefined);
    expect(kept?.firstAngle).toBe(begun);
  });

  it('T4 the word is absent on a sector under pi, on a shape that is no sector, and on every other kind: the whole round alone says it', () => {
    const b = bed();
    const at = b.state.rider.pos;
    lay(b, 1, sector(b, QUARTER, HALF_TURN));
    lay(b, 2, sector(b, QUARTER, HALF_TURN * UNDER));
    lay(b, 3, sector(b, QUARTER, QUARTER));
    lay(b, 4, { kind: 'circle', x: at.x, y: at.y, r: b.r * REACH });
    for (let k = 0; k <= TICKS_ON; k++) {
      step(b);
      for (const a of SHARES) {
        const what = `tick ${k}, share ${a}`;
        const list = firsts(copy(b.model.list(b.state, a)));
        for (const id of [2, 3, 4]) expect(list.filter((it) => it.kind === 'shape' && it.id === id).length, `${what}: shape ${id} is listed`).toBe(ONE);
        expect(list.filter((it) => it.firstAngle !== undefined).map((it) => `${it.kind} ${it.id} says ${it.firstAngle}`), what).toEqual([`shape 1 says ${QUARTER}`]);
      }
    }
  });

  it('T5 a scene that first lists a round in the middle of its life says the angle of that tick, and keeps it', () => {
    const b = bed();
    const begun = QUARTER / 2;
    const later = begun + QUARTER;
    const sh = lay(b, 1, sector(b, begun, HALF_TURN));
    step(b);
    turn(sh, later);
    // A scene never ticked with the state says the angle as it stands.
    b.state.clock.tick++;
    expect(shapeOf(new SceneModel(), b.state, 1, 0)?.firstAngle, 'a scene never ticked').toBe(later);
    // A scene taken up here sees the round first on this tick, in the middle of its life.
    const taken = new SceneModel();
    taken.tick(b.state, []);
    expect(shapeOf(taken, b.state, 1, 0)?.firstAngle, 'the scene taken up, its first tick').toBe(later);
    turn(sh, later + QUARTER);
    b.state.clock.tick++;
    taken.tick(b.state, []);
    for (const a of SHARES) expect(shapeOf(taken, b.state, 1, a)?.firstAngle, `the scene taken up, a tick on, share ${a}`).toBe(later);
  });

  it('T6 the contract holds the one field line under the line of moveAngle, with a comment of its own above it that says its words', () => {
    const lines = fs.readFileSync(path.resolve(__dirname, '../../../src/contracts/world.ts'), 'utf8').split('\n');
    const field = '  readonly firstAngle?: number | undefined;';
    expect(lines.filter((l) => l === field)).toEqual([field]);
    const move = lines.indexOf('  readonly moveAngle?: number | undefined;');
    // What lies between the line of moveAngle and the field: one comment, opened, said and closed, and no line else.
    const block = lines.slice(move + ONE, lines.indexOf(field));
    const one = block.map((l, i) => (i === 0 ? l === '  /**' : i === block.length - ONE ? l === '   */' : l.startsWith('   * ')));
    expect(move >= 0 && block.length > ONE + ONE && one.every(Boolean), 'one comment of its own between the line of moveAngle and the field').toBe(true);
    const words = block.map((l) => l.replace(/^\s*\/?\*+\/?\s?/, '')).join(' ').replace(/`/g, '').replace(/\s+/g, ' ');
    for (const bound of [
      'a sector whose arc is pi or more',
      'the angle that shape had on the first tick the scene listed it',
      'the same on every picture of its life and of the steps it is listed on after it left the rules\' list',
      'in radians as angle is',
      'Written by the scene; a reader reads it and never writes it',
      'angle stays the rules\' own on every tick',
      'Absent on every other shape and every other kind',
      'A round begun straight to the right is told as 0, so a reader asks whether the word is there, never whether it is nought',
      'A painter that does not read it lays the shape as before the word',
      'Where the scene first lists a shape in the middle of its life (a ride taken up again), the word is the angle of that tick',
      'To undo: the field line and its comment.',
    ]) expect(words, bound).toContain(bound);
  });
});
