// `Rider.dir` (T50; the weapons builder's ask of Dec 5, 2026, 10:03 PM MT on the lead's order of 10:01 PM
// MT; game-plan/GAME-PLAN-systems.md l.92, D3: "Facing is the last direction ridden; he keeps it while
// standing still. Forward weapons use it. Each run starts facing right"): the direction the knight last
// rode, as a word of the contract, so that a forward weapon, the scene's mark on the ground and a bot read
// it from the state and not from the rider module's own bag (the lead's ruling of 10:10 PM MT, addendum
// 036). The word, its guard and its rule of the hash are held here; the rider's step writes it and the
// weapons and the scene read it, each in its own rev. No number of the
// game is typed: the steers are the grid's own, the lengths the core's.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { STEER_GRID, hashState, makeFixture, riderDirStrays } from '../../../src/sim/contract/index';
import type { Vec } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');

/** A steer of the grid as the rider's step makes a direction of it: its two parts over its length. */
function ridden(x: number, y: number): Vec {
  const len = hypot(x, y);
  return { x: x / len, y: y / len };
}

/** Steers of the grid: the four ways, the diagonals, and two that are no round share of the grid. */
const STEERS: readonly (readonly [number, number])[] = [
  [STEER_GRID, 0], [-STEER_GRID, 0], [0, STEER_GRID], [0, -STEER_GRID],
  [STEER_GRID, STEER_GRID], [-STEER_GRID, STEER_GRID], [STEER_GRID - 1, 1], [-1, -(STEER_GRID - 1)],
];

/** The run's start: right, as the plan's line says and as `facing` at tick 0 says. */
const START: Vec = { x: 1, y: 0 };

describe('Rider.dir: the last direction ridden', () => {
  it('a state at tick 0 holds the run\'s start: right, of length 1, the side `facing` shows; and each state a pair of its own', () => {
    const { state } = makeFixture({ init: false });
    expect(state.rider.dir).toEqual(START);
    expect(state.rider.dir).toEqual({ x: state.rider.facing, y: 0 });
    expect(hypot(state.rider.dir.x, state.rider.dir.y)).toBe(1);
    expect(riderDirStrays(state)).toBe(false);
    const other = makeFixture({ init: false }).state;
    expect(other.rider.dir).toEqual(START);
    expect(other.rider.dir).not.toBe(state.rider.dir);
  });

  it('a state after the modules\' init holds it still, of length 1', () => {
    const { state } = makeFixture();
    expect(riderDirStrays(state)).toBe(false);
    expect(hypot(state.rider.dir.x, state.rider.dir.y)).toBe(1);
  });

  it('the guard: a direction of every steer of the grid is no stray; one of no length, of another length, of no number or of no pair is', () => {
    const { state } = makeFixture({ init: false });
    for (const [x, y] of STEERS) {
      state.rider.dir = ridden(x, y);
      expect([x, y, riderDirStrays(state)]).toEqual([x, y, false]);
    }
    const one = ridden(STEER_GRID, STEER_GRID);
    for (const bad of [{ x: 0, y: 0 }, { x: one.x + one.x, y: one.y + one.y }, { x: one.x / 2, y: one.y / 2 }, { x: Number.NaN, y: 0 }, { x: 1, y: Number.POSITIVE_INFINITY }]) {
      state.rider.dir = bad;
      expect([bad, riderDirStrays(state)]).toEqual([bad, true]);
    }
    delete (state.rider as { dir?: Vec }).dir;
    expect(riderDirStrays(state)).toBe(true);
  });

  it('the hash, rule 10: the start\'s pair hashes as a state before the word; any other pair moves the hash, each its own, and the start\'s brings it back', () => {
    const plain = makeFixture({ init: false }).state;
    const said = makeFixture({ init: false }).state;
    delete (plain.rider as { dir?: Vec }).dir;
    const rest = hashState(plain);
    expect(hashState(said)).toBe(rest);
    const seen = new Set([rest]);
    for (const [x, y] of STEERS) {
      const d = ridden(x, y);
      said.rider.dir = d;
      const hash = hashState(said);
      if (d.x === START.x && d.y === START.y) expect(hash).toBe(rest);
      else {
        expect([x, y, seen.has(hash)]).toEqual([x, y, false]);
        seen.add(hash);
      }
    }
    expect(seen.size).toBe(STEERS.length);
    said.rider.dir = { ...START };
    expect(hashState(said)).toBe(rest);
  });

  it('the sentence beside the key says the plan\'s line, the start, who writes it, who reads it, and that `facing` stays the picture\'s side', () => {
    const text = fs.readFileSync(path.join(ROOT, 'src/sim/contract/types.ts'), 'utf8');
    const at = text.indexOf('  dir: Vec;');
    expect(at, 'the line of dir in src/sim/contract/types.ts').toBeGreaterThan(-1);
    const said = text.slice(text.lastIndexOf('/**', at), at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/\s+/g, ' ').trim();
    for (const bound of [
      'game-plan/GAME-PLAN-systems.md l.92',
      '"Facing is the last direction ridden; he keeps it while standing still. Forward weapons use it."',
      'of length 1',
      '(1, 0) at a run\'s start, laid by makeState',
      'Written by the rider\'s step alone',
      'kept while he stands still',
      '`facing` stays the side his picture shows',
      'No reader reads the rider\'s own bag for it',
      'Hashed by rule 10 of hash.ts',
    ]) expect(said, bound).toContain(bound);
  });

  it('the plan\'s line says what the word says', () => {
    const plan = fs.readFileSync(path.join(ROOT, 'game-plan/GAME-PLAN-systems.md'), 'utf8');
    expect(plan).toContain('Facing is the last direction ridden; he keeps it while standing still. Forward weapons use it. Each run starts facing right');
  });
});
