// THE GOLD RUNNER THE KNIGHT RIDES AWAY FROM ON THE OPEN FIELD (the keeper's row O2466; found by the Land 2
// team on the Relic Stag, its D9, tests/lands/la2/relic-stag-left-behind.test.ts).
//
// game-plan/ENEMIES-behaviours.md l.29: "A regular that is not attacking and meets `despawn_far_margin_L`
// continuously for `despawn_far_delay_s`, both in `BALANCE-feel.md`, is removed without reward. ... Do not
// cull an active edge-cued attack or a Plunderer in its own escape sequence."
// l.488: "Start `gold_runner_escape_s` from `BALANCE.md` on first visible entry. Do not escape before that
// clock expires. ... When eligible, only crossing an authored gate on a walled field or reaching off-camera
// in Open Field finishes the escape. ... no disappearance short of it. Escape pays nothing".
//
// The build before the cure: the far removal (src/sim/enemies/index.ts, cleanUp) spared a Plunderer between
// walls alone, so on the Open Field a runner whose clock ran was taken as any ordinary body, with no word of
// an escape, as soon as the knight had left it past the margin for the delay.
//
// The bed is the contract's fixture with the real enemies' module (tests/sim/enemies/driver, makeBed) on the
// first level of each land that has a gold runner and no wall. The rule reads the camera's edge, so it is
// asked at the view of 1 by name and at every closer view the data names. No number of the game is typed:
// the margin, the delay and the clock are the data's by name, every place is measured from the bed's view.
import { describe, expect, it } from 'vitest';
import { levels, settingNumber } from '../../../src/data/index';
import { levelId } from '../../../src/sim/contract/index';
import type { DataId, Enemy, LevelId } from '../../../src/sim/contract/index';
import { goldRunner, walledLevel } from '../../../src/sim/director/index';
import { pastEdge } from '../../../src/sim/enemies/index';
import { playOf } from '../../../src/sim/enemies/plunderer';
import { VIEW_OF_ONE, closerViews, makeBed } from './driver';
import type { Bed } from './driver';

/** The time limit of a test of this file, in the machine's milliseconds: it rides a body's whole clock; no number of the game. */
const LIMIT_MS = 240_000;
/** Counts of the tests, no number of the game. */
const NONE = 0;
const ONE = 1;
/** How far from the view's middle the runner is put, in parts of the view's width: inside the view. */
const VIEW_PART = 4;

const MARGIN = settingNumber('despawn_far_margin_L');
const DELAY_S = settingNumber('despawn_far_delay_s');
const CLOCK_S = settingNumber('gold_runner_escape_s');

const probe = makeBed(undefined, VIEW_OF_ONE);
const VIEWS: readonly number[] = [VIEW_OF_ONE, ...closerViews(probe.data)];

interface Open { land: string; level: LevelId; runner: DataId; name: string }

/** Of each land, its first level that has a gold runner and lays no wall (the plan's Open Field). */
const OPEN: Open[] = levels.flatMap((land) => {
  for (const row of land.levels) {
    const level = levelId({ land: land.number, level: row.level });
    const data = probe.data.level(level);
    const runner = goldRunner(probe.data, data);
    if (runner !== null && !walledLevel(row.level)) return [{ land: data.landCode, level, runner: runner.id, name: runner.name }];
  }
  return [];
});

const escapesOf = (bed: Bed, e: Enemy): number => bed.events.filter((ev) => ev.type === 'enemyBeat' && ev.id === e.id && ev.beat === 'escape').length;
const killsOf = (bed: Bed, e: Enemy): number => bed.events.filter((ev) => ev.type === 'enemyKilled' && ev.id === e.id).length;

/** The knight and his view go where the body lies twice the margin past the view's edge: he has ridden away from it. */
function rideAway(bed: Bed, e: Enemy): void {
  const { state } = bed;
  const x = e.pos.x - (state.view.w / (ONE + ONE) + e.radius + MARGIN + MARGIN);
  state.view.x = x;
  state.view.y = e.pos.y;
  state.rider.pos = { x, y: e.pos.y };
  state.rider.prev = { x, y: e.pos.y };
  state.rider.vel = { x: NONE, y: NONE };
}

interface Ridden {
  /** The tick its clock started. */
  seenAt: number;
  /** The tick it was first found gone; -1 if it stood to the last tick ridden. */
  goneAt: number;
  /** The most ticks on end it lay past the far margin. */
  pastFor: number;
}

/** A runner seen in the view, then left behind past the far margin, ridden to a second past its clock's end. */
function leftBehind(bed: Bed, o: Open): { e: Enemy; r: Ridden } {
  const { state, ctx } = bed;
  expect(state.field.bounds ?? null, 'no wall on the bed').toBeNull();
  const e = bed.put(o.runner, 'regular', { x: state.view.x + state.view.w / VIEW_PART, y: state.view.y });
  bed.step();
  const seenAt = playOf(e).seenAt;
  expect(seenAt, 'its clock starts on the tick it is seen').toBe(state.clock.tick);
  rideAway(bed, e);
  const clock = ctx.ticks(CLOCK_S);
  const r: Ridden = { seenAt, goneAt: -ONE, pastFor: NONE };
  let run = NONE;
  // A loop with a bound: the clock and a second.
  for (let i = NONE; i < clock + ctx.ticks(ONE) && r.goneAt < NONE; i += ONE) {
    bed.step();
    if (e.gone) r.goneAt = state.clock.tick;
    else {
      run = pastEdge(state, e.pos, e.radius) > MARGIN ? run + ONE : NONE;
      r.pastFor = Math.max(r.pastFor, run);
    }
  }
  return { e, r };
}

describe('a gold runner left behind on the Open Field (ENEMIES-behaviours.md l.29, l.488; row O2466)', () => {
  it('the data: some land has a gold runner on a level with no wall, and the far delay is shorter than the escape clock', () => {
    expect(OPEN.length).toBeGreaterThan(NONE);
    expect(DELAY_S).toBeLessThan(CLOCK_S);
    expect(MARGIN).toBeGreaterThan(NONE);
  });

  for (const view of VIEWS) {
    it(`"Do not cull ... a Plunderer in its own escape sequence": at the view ${view}, past the far margin for longer than the delay, the runner is not gone before its clock is over`, { timeout: LIMIT_MS }, () => {
      const wrong: string[] = [];
      const near: string[] = [];
      for (const o of OPEN) {
        const bed = makeBed(undefined, view, o.level);
        const delay = bed.ctx.ticks(DELAY_S);
        const { r } = leftBehind(bed, o);
        const over = r.seenAt + bed.ctx.ticks(CLOCK_S);
        if (r.goneAt >= NONE && r.goneAt < over) wrong.push(`${o.land} ${o.name}: gone ${r.goneAt - r.seenAt} ticks after it was seen, its clock ${over - r.seenAt}`);
        // And the far removal was asked: it lay past the margin for longer than the delay.
        if (r.pastFor <= delay) near.push(`${o.land} ${o.name}: past the margin for ${r.pastFor} ticks on end, the delay ${delay}`);
      }
      expect(wrong).toEqual([]);
      expect(near).toEqual([]);
    });
  }

  it('"reaching off-camera in Open Field finishes the escape ... Escape pays nothing": off the camera when its clock is over, it leaves on that tick by its escape, told once, with no drop and no kill', { timeout: LIMIT_MS }, () => {
    for (const o of OPEN) {
      const bed = makeBed(undefined, VIEW_OF_ONE, o.level);
      const { e, r } = leftBehind(bed, o);
      expect(r.goneAt, `${o.land} ${o.name}`).toBe(r.seenAt + bed.ctx.ticks(CLOCK_S));
      expect(escapesOf(bed, e), `${o.land} ${o.name}: the word of its escape`).toBe(ONE);
      expect(killsOf(bed, e)).toBe(NONE);
      expect(bed.calls.drops.some((d) => d.id === e.id)).toBe(false);
      expect(bed.state.stats.kills).toBe(NONE);
    }
  });

  it('a runner that was never seen is in no escape: held past the far margin for the delay it leaves as any ordinary body, with no word of an escape', { timeout: LIMIT_MS }, () => {
    for (const o of OPEN) {
      const bed = makeBed(undefined, VIEW_OF_ONE, o.level);
      const { state, ctx } = bed;
      const radius = bed.put(o.runner, 'regular', { x: state.view.x, y: state.view.y }).radius;
      const e = bed.put(o.runner, 'regular', { x: state.view.x + state.view.w / (ONE + ONE) + radius + MARGIN + MARGIN, y: state.view.y });
      // Held where it stands (a root is a slow of nought): it stays past the margin, unseen.
      e.slowMult = NONE;
      const delay = ctx.ticks(DELAY_S);
      bed.step(delay);
      expect(playOf(e).seenAt, `${o.land} ${o.name}: not seen`).toBeLessThan(NONE);
      expect(e.gone, `${o.land} ${o.name}: one tick short of the delay`).toBe(false);
      bed.step();
      expect(e.gone, `${o.land} ${o.name}`).toBe(true);
      expect(escapesOf(bed, e)).toBe(NONE);
      expect(bed.calls.drops.some((d) => d.id === e.id)).toBe(false);
    }
  });
});
