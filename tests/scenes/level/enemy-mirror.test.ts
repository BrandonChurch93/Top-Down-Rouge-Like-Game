// An enemy's turn by the plan's own line (game-plan/ENEMIES-behaviours.md l.618: "`enemy_mirror_deadzone_share`
// is 0.10 of horizontal travel relative to total travel; inside it retain last clear side, with
// `enemy_mirror_hold_s` 0.12 s to prevent jitter. Lock mirror choice during wind-up and strike, then allow it
// in recovery or movement. Flip once, not on every vertical step."). The lead's order of Dec 4, 2026, 10:49 PM
// MT, point 2: "THE PLAN'S LINE RULES and my ruling of Dec 3 falls ... for an ENEMY facingDeadShare reads
// enemy_mirror_deadzone_share (the mount keeps facing_flip_deadzone), enemyTurnHoldS reads
// enemy_mirror_hold_s, and the side is held from the first step of a wind-up to the last of the strike."
// Where the line is silent (the lead, 11:03 PM MT, point 2: YES): the wind-up's first step is the last the
// ordinary rule runs, then the side is locked to the strike's last step.
// HELD BY A FREEZE (the keeper's row O3323; the lead's ruling under LR80: "it keeps its side until the thaw"):
// while the rules show a body as frozen (Enemy.shown) the rule of the turn does not run for it.
// Every expected number is read from the data; no number of the game is typed.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/index';
import type { Enemy, EnemyAct, SimEvent, State } from '../../../src/sim/contract/index';
import { TURN_LOCKED_STATES, enemyTurnHoldS, facingDeadShare } from '../../../src/scenes/level/bodies';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { STATUS_FROZEN } from '../../../src/scenes/level/kinds';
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
/** Three aims of a wind-up: clearly to each side, and straight down the screen, which leans to neither (its sideways part is none). */
const RIGHT = { x: 1, y: 0 };
const LEFT = { x: -1, y: 0 };
const STRAIGHT = { x: 0, y: 1 };

interface Bed { state: State; model: SceneModel; body: Enemy; hold: number; step(vx: number, vy: number): number; act(state: EnemyAct['state'] | undefined, lasts?: number, aim?: { x: number; y: number }): void; rest(): void }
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
    /** The act as its owner writes it on the coming tick: begun then, lasting `lasts` ticks, aimed at `aim` (not given: to the right, as the bed's body first looks). */
    act(s, lasts = hold, aim = RIGHT) {
      if (s === undefined) delete body.act;
      else body.act = { state: s, since: state.clock.tick + 1, until: state.clock.tick + 1 + lasts, card: '', dir: { x: aim.x, y: aim.y } };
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

  it('a wind-up whose aim leans to no side: its first step is the last the ordinary rule runs: a turn that is due is made on it, and none after', () => {
    const b = bed();
    b.act('tell', 2 * b.hold, STRAIGHT);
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
    // One tick after a turn the hold stands (it is longer than one tick): the wind-up begins against its side,
    // and its aim leans to no side, so the ordinary rule runs on its first step.
    b.act('tell', 2 * b.hold, STRAIGHT);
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
    b.act('tell', b.hold, STRAIGHT);
    expect(b.step(-1, 0)).toBe(-1);
    for (let n = 1; n < b.hold; n++) expect(b.step(1, 0)).toBe(-1);
    const c = bed();
    c.act('strike', 2 * c.hold);
    for (let n = 0; n < 2 * c.hold; n++) expect(c.step(-1, 0), `strike ${n}`).toBe(1);
  }, TEST_MS);

  // The lead's ruling of Dec 5, 2026, 3:24 AM MT: "On a wind-up's first step the side is taken from the aim where
  // it leans past the dead share, the hold not waited for, and locked from there through wind-up and strike; NO
  // lock through the recovery, as the plan's l.618 says."
  it('a wind-up begun against its aim takes the aim\'s side on its first step, the hold not waited for, and keeps it to the strike\'s last', () => {
    const b = bed();
    // A turn to the left, and one tick after it (the hold stands, it is longer than one tick) a wind-up aimed right.
    expect(b.step(-1, 0)).toBe(-1);
    b.act('tell', 2 * b.hold, RIGHT);
    expect(b.step(-1, 0)).toBe(1);
    for (let n = 1; n < 2 * b.hold; n++) expect(b.step(-1, 0), `tell ${n}`).toBe(1);
    b.act('strike', b.hold);
    for (let n = 0; n < b.hold; n++) expect(b.step(-1, 0), `strike ${n}`).toBe(1);
    // Free in the recovery, by the plan's line: it turns on its first tick (the hold since the aim's turn is long past).
    b.act('recover', b.hold);
    expect(b.step(-1, 0)).toBe(-1);
  }, TEST_MS);

  it('on a wind-up\'s first step the aim stands over the way the body moves, to either side', () => {
    for (const [aim, side] of [[RIGHT, 1], [LEFT, -1]] as const) {
      const b = bed();
      b.act('tell', 2 * b.hold, aim);
      // It moves clearly against its aim on every tick of the wind-up, the first too.
      for (let n = 0; n < 2 * b.hold; n++) expect(b.step(-side, 0), `tell ${n}`).toBe(side);
    }
  }, TEST_MS);

  it('an aim that leans less than the dead share takes no side: the ordinary rule runs on the first step', () => {
    const share = facingDeadShare();
    const b = bed();
    // Leaning left by half the dead share: no side of the aim. The body moves clearly right, as it looks: it stays.
    b.act('tell', 2 * b.hold, { x: -share / 2, y: 1 });
    for (let n = 0; n < 2 * b.hold; n++) expect(b.step(1, 0), `tell ${n}`).toBe(1);
    // And one that leans left by twice the share is a side: taken on the first step.
    const c = bed();
    c.act('tell', 2 * c.hold, { x: -share * 2, y: 1 });
    for (let n = 0; n < 2 * c.hold; n++) expect(c.step(1, 0), `tell ${n}`).toBe(-1);
  }, TEST_MS);

  it('a body whose owner tells its way is turned by its aim on the wind-up\'s first step as every other is, the hold not waited for', () => {
    // As the stored rides show it: the told way is the aim itself, and the hold alone kept the body from it.
    const b = bed();
    expect(b.step(-1, 0)).toBe(-1);
    b.body.facing = { ...RIGHT };
    b.act('tell', 2 * b.hold, RIGHT);
    for (let n = 0; n < 2 * b.hold; n++) expect(b.step(0, 0), `tell ${n}`).toBe(1);
    // And a told way against the aim does not stand over the aim on that step: the ruling names no exception.
    const c = bed();
    c.body.facing = { ...RIGHT };
    c.act('tell', 2 * c.hold, LEFT);
    for (let n = 0; n < 2 * c.hold; n++) expect(c.step(0, 0), `tell ${n}`).toBe(-1);
  }, TEST_MS);

  it('inside the dead zone the last clear side is kept, in every state', () => {
    const share = facingDeadShare();
    for (const s of [undefined, ...STATES]) {
      const b = bed();
      b.act(s, 4 * b.hold);
      for (let n = 0; n < 4 * b.hold; n++) expect(b.step((n % 2 === 0 ? -1 : 1) * share / 2, 1), String(s)).toBe(1);
    }
  }, TEST_MS);

  it('O3323, HELD BY A FREEZE a body keeps its side until the thaw: the rider clearly on its other side turns it not, standing or thrown; once the ice is gone it turns', () => {
    /** The rider laid clearly on the body's other side (the bed's body looks to the right), level with it. */
    const behind = (b: Bed): void => {
      b.state.rider.pos.x = b.body.pos.x - 2 * b.body.radius;
      b.state.rider.pos.y = b.body.pos.y;
    };
    // RED CONTROL: a body nothing holds, standing, turns to the rider within a hold.
    const free = bed();
    behind(free);
    const sides: number[] = [];
    for (let n = 0; n < free.hold; n++) sides.push(free.step(0, 0));
    expect(sides, 'a body nothing holds turns to the rider').toContain(-1);
    // Held by a Freeze as the weapons' rule lays it (stopped, shown as frozen): its side stands, standing
    // and thrown to the other side, for longer than any hold of a turn.
    const b = bed();
    behind(b);
    const until = b.state.clock.tick + 1 + 6 * b.hold;
    b.body.stunUntil = until;
    b.body.shown = [STATUS_FROZEN];
    for (let n = 0; n < 2 * b.hold; n++) expect(b.step(0, 0), `in the ice, standing, tick ${n}`).toBe(1);
    for (let n = 0; n < 2 * b.hold; n++) expect(b.step(-1, 0), `in the ice, thrown, tick ${n}`).toBe(1);
    expect(b.state.clock.tick).toBeLessThan(until);
    // The thaw: the rules hold it no more and show no ice. The ordinary rule runs again: it turns.
    b.body.stunUntil = b.state.clock.tick;
    delete b.body.shown;
    const after: number[] = [];
    for (let n = 0; n < b.hold; n++) after.push(b.step(0, 0));
    expect(after, 'after the thaw it turns to the rider').toContain(-1);
  }, TEST_MS);
});
