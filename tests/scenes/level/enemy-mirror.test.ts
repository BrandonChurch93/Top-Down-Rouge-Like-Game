// An enemy's turn by the plan's own line (game-plan/ENEMIES-behaviours.md l.618: "`enemy_mirror_deadzone_share`
// is 0.10 of horizontal travel relative to total travel; inside it retain last clear side, with
// `enemy_mirror_hold_s` 0.12 s to prevent jitter. Lock mirror choice during wind-up and strike, then allow it
// in recovery or movement. Flip once, not on every vertical step."). The lead's order of Dec 4, 2026, 10:49 PM
// MT, point 2: "THE PLAN'S LINE RULES and my ruling of Dec 3 falls ... for an ENEMY facingDeadShare reads
// enemy_mirror_deadzone_share (the mount keeps facing_flip_deadzone), enemyTurnHoldS reads
// enemy_mirror_hold_s, and the side is held from the first step of a wind-up to the last of the strike."
// Where the line is silent (the lead, 11:03 PM MT, point 2: YES): the wind-up's first step is the last the
// ordinary rule runs, then the side is locked to the strike's last step.
// Every expected number is read from the data; no number of the game is typed.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/index';
import type { Enemy, EnemyAct, SimEvent, State } from '../../../src/sim/contract/index';
import { TURN_LOCKED_STATES, enemyTurnHoldS, facingDeadShare } from '../../../src/scenes/level/bodies';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop (the lead's rule of Dec 4, 2026, 1:22 AM MT). */
const TEST_MS = 60_000;
/** The plan's two names (ENEMIES-behaviours.md l.618), as the data holds them. */
const DEAD_ZONE = 'enemy_mirror_deadzone_share';
const HOLD = 'enemy_mirror_hold_s';
/** The four states of a body's act (src/sim/contract/types.ts, EnemyAct), and the two the plan locks. */
const STATES: readonly EnemyAct['state'][] = ['move', 'tell', 'strike', 'recover'];
const LOCKED: readonly EnemyAct['state'][] = ['tell', 'strike'];
const NONE: SimEvent[] = [];

interface Bed { state: State; model: SceneModel; body: Enemy; hold: number; step(vx: number, vy: number): number; act(state: EnemyAct['state'] | undefined, lasts?: number): void; rest(): void }
function bed(): Bed {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  const model = new SceneModel();
  const body = state.enemies.find((e) => e.form === 'regular' && !e.gone && e.act === undefined && e.facing === undefined)!;
  const hold = ticksOf(enemyTurnHoldS());
  const facing = (): number => model.list(state, 0).find((it) => it.kind === 'enemy' && it.id === body.id && !it.windPart)!.facing;
  const b: Bed = {
    state, model, body, hold,
    step(vx, vy) {
      state.clock.tick++;
      body.vel = { x: vx, y: vy };
      model.tick(state, NONE);
      return facing();
    },
    /** The act as its owner writes it on the coming tick: begun then, lasting `lasts` ticks, aimed as the body moved. */
    act(s, lasts = hold) {
      if (s === undefined) delete body.act;
      else body.act = { state: s, since: state.clock.tick + 1, until: state.clock.tick + 1 + lasts, card: '', dir: { x: 1, y: 0 } };
    },
    /** Ticks enough that the hold stands in no turn's way. */
    rest() {
      for (let n = 0; n < hold; n++) b.step(body.vel.x, body.vel.y);
    },
  };
  // The first look: to the right.
  expect(b.step(1, 0)).toBe(1);
  b.rest();
  return b;
}

describe('an enemy\'s turn by the plan\'s line (ENEMIES-behaviours.md l.618)', () => {
  it('reads the dead zone and the hold from the plan\'s two names, and no other', () => {
    expect(facingDeadShare()).toBe(settingNumber(DEAD_ZONE));
    expect(enemyTurnHoldS()).toBe(settingNumber(HOLD));
    expect(ticksOf(enemyTurnHoldS())).toBeGreaterThan(1);
    const source = readFileSync(resolve(__dirname, '../../../src/scenes/level/bodies.ts'), 'utf8');
    expect(source).toContain(`settingNumber('${DEAD_ZONE}')`);
    expect(source).toContain(`settingNumber('${HOLD}')`);
    // The mount's dead zone is the mount's (the rules read it); the pick the ruling of Dec 3 stood on is read no more.
    expect(source).not.toContain('settingNumber(\'facing_flip_deadzone\')');
    expect(source).not.toContain('pickNumber(\'enemy_turn_hold_s\')');
  }, TEST_MS);

  it('locks the two states the plan names, and frees the other two', () => {
    expect([...TURN_LOCKED_STATES].sort()).toEqual([...LOCKED].sort());
    for (const s of STATES) expect(TURN_LOCKED_STATES.includes(s), s).toBe(LOCKED.includes(s));
  }, TEST_MS);

  it('RED CONTROL: moving and in recovery a body thrown clearly to the other side turns, once a hold', () => {
    for (const s of [undefined, 'move', 'recover'] as const) {
      const b = bed();
      b.act(s, 4 * b.hold);
      expect(b.step(-1, 0), String(s)).toBe(-1);
      for (let n = 1; n < b.hold; n++) expect(b.step(1, 0), String(s)).toBe(-1);
      expect(b.step(1, 0), String(s)).toBe(1);
    }
  }, TEST_MS);

  it('keeps its side from the step after a wind-up\'s first to the strike\'s last, thrown to the other side on every tick', () => {
    const b = bed();
    // The wind-up's first step, moving as it stood: no turn is due.
    b.act('tell', 3 * b.hold);
    expect(b.step(1, 0)).toBe(1);
    for (let n = 1; n < 3 * b.hold; n++) expect(b.step(-1, 0), `tell ${n}`).toBe(1);
    b.act('strike', 3 * b.hold);
    for (let n = 0; n < 3 * b.hold; n++) expect(b.step(-1, 0), `strike ${n}`).toBe(1);
    // Free again in the recovery: it turns on its first tick (the hold is long past).
    b.act('recover', b.hold);
    expect(b.step(-1, 0)).toBe(-1);
  }, TEST_MS);

  it('the wind-up\'s first step is the last the ordinary rule runs: a turn that is due is made on it, and none after', () => {
    const b = bed();
    b.act('tell', 2 * b.hold);
    expect(b.step(-1, 0)).toBe(-1);
    for (let n = 1; n < 2 * b.hold; n++) expect(b.step(1, 0), `tell ${n}`).toBe(-1);
    b.act('strike', 2 * b.hold);
    for (let n = 0; n < 2 * b.hold; n++) expect(b.step(1, 0), `strike ${n}`).toBe(-1);
    b.act(undefined);
    expect(b.step(1, 0)).toBe(1);
  }, TEST_MS);

  it('a turn the hold forbids on the wind-up\'s first step is not made later in it: the lock is not the hold\'s end', () => {
    const b = bed();
    expect(b.step(-1, 0)).toBe(-1);
    // One tick after a turn the hold stands (it is longer than one tick): the wind-up begins against its side.
    b.act('tell', 2 * b.hold);
    expect(b.step(1, 0)).toBe(-1);
    for (let n = 1; n < 2 * b.hold; n++) expect(b.step(1, 0), `tell ${n}`).toBe(-1);
    b.act('strike', b.hold);
    for (let n = 0; n < b.hold; n++) expect(b.step(1, 0), `strike ${n}`).toBe(-1);
    b.act('move', b.hold);
    expect(b.step(1, 0)).toBe(1);
  }, TEST_MS);

  it('a second wind-up right after a strike has a first step of its own; a strike the scene saw no wind-up of is locked from its first tick', () => {
    const b = bed();
    b.act('tell', b.hold);
    for (let n = 0; n < b.hold; n++) expect(b.step(1, 0)).toBe(1);
    b.act('strike', b.hold);
    for (let n = 0; n < b.hold; n++) expect(b.step(-1, 0)).toBe(1);
    b.act('tell', b.hold);
    expect(b.step(-1, 0)).toBe(-1);
    for (let n = 1; n < b.hold; n++) expect(b.step(1, 0)).toBe(-1);
    const c = bed();
    c.act('strike', 2 * c.hold);
    for (let n = 0; n < 2 * c.hold; n++) expect(c.step(-1, 0), `strike ${n}`).toBe(1);
  }, TEST_MS);

  it('inside the dead zone the last clear side is kept, in every state', () => {
    const share = facingDeadShare();
    for (const s of [undefined, ...STATES]) {
      const b = bed();
      b.act(s, 4 * b.hold);
      for (let n = 0; n < 4 * b.hold; n++) expect(b.step((n % 2 === 0 ? -1 : 1) * share / 2, 1), String(s)).toBe(1);
    }
  }, TEST_MS);
});
