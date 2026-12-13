// Row O3266 (the boss builder's ask of Dec 12, 2026, 6:24 PM MT): the Spore Duchess turns in the Wind-up of her
// Cap Lob. The plan's line (game-plan/ENEMIES-behaviours.md l.618): "Lock mirror choice during wind-up and
// strike, then allow it in recovery or movement. Flip once, not on every vertical step." The Bombardier's
// Wind-up before its first throw is a phase of its own in its rules (src/sim/boss/bombardier.ts,
// BombardierPhase), which the fight shows as its pose (BossFight.pose) beside an act that says `move`
// (src/sim/boss/index.ts, actState), so the lock of the act's two states (TURN_LOCKED_STATES) missed it.
// The scene's side alone, on a laid state: the fight's pose and the act are written here as the fight writes
// them; no pack is read and no loop is ridden (the real loop is read by tests/lands/la7/windup-lock.test.ts,
// the core math builder's). Every expected number is read from the data; no number of the game is typed.
import { describe, expect, it } from 'vitest';
import { ticksOf } from '../../../src/sim/contract/index';
import type { Enemy, EnemyAct, SimEvent, State } from '../../../src/sim/contract/index';
import type { BombardierPhase } from '../../../src/sim/boss/bombardier';
import * as bodies from '../../../src/scenes/level/bodies';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop. */
const TEST_MS = 60_000;
/** The Wind-up as the Bombardier's rules name it, and two phases of the same rules that are no attack. */
const WIND_UP: BombardierPhase = 'windup';
const REST: BombardierPhase = 'rest';
const OPENING: BombardierPhase = 'opening';
const NONE: SimEvent[] = [];
const RIGHT = { x: 1, y: 0 };
const LEFT = { x: -1, y: 0 };

/** The list of the poses that lock, read by name so that this file loads before the list stands. */
function lockedPoses(): readonly string[] {
  const list = (bodies as unknown as Record<string, unknown>)['TURN_LOCKED_POSES'];
  return Array.isArray(list) ? (list as string[]) : [];
}

interface Bed {
  state: State;
  body: Enemy;
  hold: number;
  /** One tick with the body thrown that way; the side its item shows. */
  step(vx: number, vy: number): number;
  /** The fight's pose and the act it writes with it, begun on the coming tick; `mine` false: the fight is another body's. */
  pose(word: string, state: EnemyAct['state'], lasts: number, aim?: { x: number; y: number }, mine?: boolean): void;
}

function bed(): Bed {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  const model = new SceneModel();
  const body = state.enemies.find((e) => e.form === 'regular' && !e.gone && e.act === undefined && e.facing === undefined)!;
  const other = state.enemies.find((e) => e.id !== body.id && !e.gone)!;
  const hold = ticksOf(bodies.enemyTurnHoldS());
  const facing = (): number => model.list(state, 0).find((it) => it.kind === 'enemy' && it.id === body.id && !it.windPart)!.facing;
  const b: Bed = {
    state, body, hold,
    step(vx, vy) {
      state.clock.tick++;
      body.vel = { x: vx, y: vy };
      model.tick(state, NONE);
      return facing();
    },
    pose(word, s, lasts, aim = RIGHT, mine = true) {
      const from = state.clock.tick + 1;
      state.boss = { fight: 0, last: false, card: 'a test fight', enemyId: mine ? body.id : other.id, stage: 'fight', warningUntil: from, ring: null, open: false, openUntil: from, own: {}, pose: word };
      body.act = { state: s, since: from, until: from + lasts, card: '', dir: { x: aim.x, y: aim.y } };
    },
  };
  state.boss = null;
  // The first look: to the right; then ticks enough that the hold stands in no turn's way.
  expect(b.step(1, 0)).toBe(1);
  for (let n = 0; n < hold; n++) b.step(1, 0);
  return b;
}

describe('a fight\'s body keeps its side through the Wind-up its pose says (row O3266; ENEMIES-behaviours.md l.618)', () => {
  it('the list of the poses that lock names the Bombardier\'s Wind-up and no other', () => {
    expect([...lockedPoses()]).toEqual([WIND_UP]);
  }, TEST_MS);

  it('RED CONTROL: in a pose that is no Wind-up, and on a body the fight is not of, a body whose act says move turns, once a hold', () => {
    for (const [word, mine] of [[REST, true], [OPENING, true], [WIND_UP, false]] as const) {
      const b = bed();
      expect(b.hold).toBeGreaterThan(1);
      b.pose(word, 'move', 4 * b.hold, RIGHT, mine);
      expect(b.step(-1, 0), word).toBe(-1);
      for (let n = 1; n < b.hold; n++) expect(b.step(1, 0), word).toBe(-1);
      expect(b.step(1, 0), word).toBe(1);
    }
  }, TEST_MS);

  it('keeps its side from the step after the Wind-up\'s first to its last, thrown to the other side on every tick, the act saying move', () => {
    const b = bed();
    b.pose(WIND_UP, 'move', 3 * b.hold);
    // The first step, moving as it stood: no turn is due.
    expect(b.step(1, 0)).toBe(1);
    for (let n = 1; n < 3 * b.hold; n++) expect(b.step(-1, 0), `windup ${n}`).toBe(1);
    // Free again in a rest: it turns on its first tick (the hold is long past).
    b.pose(REST, 'move', b.hold);
    expect(b.step(-1, 0)).toBe(-1);
  }, TEST_MS);

  it('the Wind-up\'s first step is the last the ordinary rule runs: a turn that is due is made on it, and none after', () => {
    const b = bed();
    b.pose(WIND_UP, 'move', 2 * b.hold);
    expect(b.step(-1, 0)).toBe(-1);
    for (let n = 1; n < 2 * b.hold; n++) expect(b.step(1, 0), `windup ${n}`).toBe(-1);
  }, TEST_MS);

  it('the aim of the act does not stand over the first step of the Wind-up: the throw\'s aim is taken on the tell\'s first step, as before', () => {
    const b = bed();
    // The Wind-up's act aims left (an aim of an earlier throw); the body moves right, as it looks: it stays.
    b.pose(WIND_UP, 'move', 2 * b.hold, LEFT);
    for (let n = 0; n < 2 * b.hold; n++) expect(b.step(1, 0), `windup ${n}`).toBe(1);
    // The tell that follows it, aimed left: its first step takes the aim's side, and keeps it to the strike's last.
    b.pose('tell', 'tell', b.hold, LEFT);
    for (let n = 0; n < b.hold; n++) expect(b.step(1, 0), `tell ${n}`).toBe(-1);
    b.pose('strike', 'strike', b.hold, LEFT);
    for (let n = 0; n < b.hold; n++) expect(b.step(1, 0), `strike ${n}`).toBe(-1);
  }, TEST_MS);

  it('a second Wind-up has a first step of its own', () => {
    const b = bed();
    b.pose(WIND_UP, 'move', b.hold);
    for (let n = 0; n < b.hold; n++) expect(b.step(1, 0)).toBe(1);
    b.pose(WIND_UP, 'move', b.hold);
    expect(b.step(-1, 0)).toBe(-1);
    for (let n = 1; n < b.hold; n++) expect(b.step(1, 0), `windup ${n}`).toBe(-1);
  }, TEST_MS);
});
