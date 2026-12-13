// The rider who chases (row O2179 of work/OWED.md; the lead's kp146 of Dec 13, 2026, 3:29 PM MT: "The rider who
// chases is a local line of the riders builder, never handed in ... The order is NOT dropped. It is ordered
// anew, today, of the riders builder ... a NAMED SWITCH of the riders mind, OFF in every ride a file of bots/
// makes; a failing test first as a made case, ONE head; on only by my GO"; the first order was the lead's of
// Dec 4, 2026, 9:30 PM MT: "the rider who chases, for the evolved Snares on the levels not ridden (row
// O1060)"). The switch is MindOptions.chases (bots/policy.ts), off when absent and off in every rider a file
// of bots/ makes.
//
// A MADE CASE: the plan's ring, locked, round the fixture's knight with the weapon he starts with; one body,
// the fight's own, that does not hurt by touch and runs straight away from him at a share of his speed, held
// at the ring's wall as he is; the fight holds an escape clock (BossState.escapeLeft: a boss that can leave,
// game-plan/ENEMIES-bosses.md l.540 to l.543). The places, the sizes, the share and the length of the ride are
// the test's own scene, in multiples of lengths and speeds the data holds; they are not numbers of the game,
// and no figure of a ride of the game is held here. The rules do not run: nothing is hurt, opened or taken.
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { STEER_GRID, addEnemy, makeFixture } from '../../src/sim/contract/index';
import type { Enemy, State, Vec } from '../../src/sim/contract/index';
import { OWN, RIDES_WITH, goalOf, makeMind, steerOf, thoughtSteps } from '../../bots/policy';
import type { Mind } from '../../bots/policy';
import { readCardScore, readRecipes } from '../../bots/plan';
import { weaponIdsByName } from '../../bots/command';
import { buildText, data, modelText, systemsText } from './files';
import { LOOP_MS } from './limits';

const score = readCardScore(modelText).value;
const recipes = readRecipes(systemsText, buildText, weaponIdsByName(data)).value;
const starter = data.tables.catalogue['Armoury and build IDs']!.order[0]!;
const r = data.number('boss_arena_radius_L');
const bodyR = data.number('rider_body_radius_L');
const touchR = data.number('pickup_collect_radius_L');
const hz = data.stepHz;

/** The name of the switch, as bots/policy.ts holds it. */
const SWITCH = 'chases';
/** A rider who reacts to all he sees (the model's way: no draw of his own), the switch as asked; absent: not named at all. */
const mindOf = (chases?: boolean): Mind => makeMind({ data, seed: 1, score, recipes, modelWay: true, lord: false, ...(chases === undefined ? {} : { chases }) });

const dist = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

/** The body's radius as a multiple of his own body's. The test's own. */
const WIDE = 2;
/** The body's speed as a share of his. The test's own. */
const SHARE = 1 / 2;
/** How many times the ring is ridden across in a ride. The test's own. */
const ACROSS = 2;

/** The body's radius, and the line the rules hold him at inside a locked ring. */
const radius = WIDE * bodyR;
const line = r - bodyR;
/** The ring's middle: where the fixture's knight begins. */
const middle: Vec = { x: 0, y: 0 };

/**
 * The scene: the fixture's knight with the weapon he starts with at the middle of the plan's ring, and the
 * fight's one body at `at` (the west wall where no place is given). `leaves` false: the fight holds no escape
 * clock; `locked` false: the ring is open; `fight` false: the same body and no fight at all.
 */
function scene(o: { leaves?: boolean; locked?: boolean; fight?: boolean; at?: Vec } = {}): { state: State; body: Enemy } {
  const state = makeFixture({ data }).state;
  state.build.weapons.push({ item: starter, rank: 1, form: 'base', since: 0, own: {} });
  const at = o.at ?? { x: -(r - radius), y: 0 };
  const body = addEnemy(state, {
    body: 'test_boss', role: 'test', hpClass: 'test', form: 'regular', owner: 'boss', pos: { ...at }, prev: { ...at }, vel: { x: 0, y: 0 },
    radius, hurtRadius: radius, hp: 1, maxHp: 1, spawnTick: 0, onScreenTick: 0,
    targetable: true, contact: false, contactClass: 'Hit', slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
  } as Omit<Enemy, 'id'>);
  if (o.fight ?? true) {
    state.boss = {
      fight: 0, last: false, card: 'test', enemyId: body.id, stage: 'fight', warningUntil: 0, ring: { ...middle, r, locked: o.locked ?? true }, open: false, openUntil: 0, own: {},
      ...((o.leaves ?? true) ? { escapeLeft: hz } : {}),
    };
  }
  return { state, body };
}

/** The reach of the weapon he starts with, as steerOf reads it for his goal. */
const strikeOf = (state: State, mind: Mind): number => {
  const first = state.build.weapons[0]!;
  return (mind.strikeOf(first.item)[first.rank - 1] ?? 0) * state.build.derived.areaMult;
};
/** His goal in the scene, by the policy (asked of a copy of his mind, which the asking does not turn). */
const goalIn = (state: State, mind: Mind): Vec | null => goalOf(state, { ...mind }, strikeOf(state, mind));
/** His look ahead, in L. */
const aheadOf = (state: State, mind: Mind): number => state.build.derived.mountSpeed * mind.senses.lookS;

/** A chest he can come to: a look ahead and a touch inside the wall's line, east of the middle. */
function chest(state: State, mind: Mind): Vec {
  const pos = { x: line - aheadOf(state, mind) - touchR, y: 0 };
  state.field.chests.push({ id: 1, pos, source: 'elite', baseGold: 0, opened: false, touched: false });
  return pos;
}

/**
 * He rides as the rules move him (he thinks as often as he does in a ride, thoughtSteps, and holds his
 * steering between; held at the ring's wall); the body runs straight away from him at SHARE of his speed and
 * is held at the wall as he is. Gives, tick by tick after the step, how far the two middles are apart, and
 * each steering he chose.
 */
function ride(state: State, body: Enemy, mind: Mind): { away: number[]; steers: Vec[] } {
  const away: number[] = [];
  const steers: Vec[] = [];
  const speed = state.build.derived.mountSpeed;
  const hold = (v: Vec, at: number): void => {
    const d = dist(v, middle);
    if (d > at) {
      v.x = middle.x + ((v.x - middle.x) * at) / d;
      v.y = middle.y + ((v.y - middle.y) * at) / d;
    }
  };
  const ticks = Math.ceil(((ACROSS * (r + r)) / speed) * hz);
  for (let i = 0; i < ticks; i++) {
    if (state.clock.tick % thoughtSteps(mind) === 0) {
      mind.steer = steerOf(state, mind);
      steers.push(mind.steer);
    }
    const p = state.rider.pos;
    state.rider.prev = { x: p.x, y: p.y };
    p.x += ((mind.steer.x / STEER_GRID) * speed) / hz;
    p.y += ((mind.steer.y / STEER_GRID) * speed) / hz;
    hold(p, line);
    const d = dist(p, body.pos);
    if (d > 0) {
      body.prev = { ...body.pos };
      body.pos.x += (((body.pos.x - p.x) / d) * speed * SHARE) / hz;
      body.pos.y += (((body.pos.y - p.y) / d) * speed * SHARE) / hz;
      hold(body.pos, r - body.radius);
    }
    state.clock.tick++;
    away.push(dist(p, body.pos));
  }
  return { away, steers };
}

describe('the rider who chases: in a fight whose boss can leave he rides at its body (the switch chases; row O2179)', () => {
  it('is off in a mind made with no word of it and in every rider a file of bots/ makes, and no file of bots/ but the policy names it', () => {
    expect(mindOf()).toHaveProperty(SWITCH, false);
    expect(mindOf(true)).toHaveProperty(SWITCH, true);
    expect(RIDES_WITH).toEqual({});
    expect(makeMind({ ...RIDES_WITH, data, seed: 1, score, recipes, modelWay: false, lord: false })).toHaveProperty(SWITCH, false);
    const dir = resolve(__dirname, '../../bots');
    // The whole word: `purchases` is no naming of it.
    const word = new RegExp(`\\b${SWITCH}\\b`);
    const naming = readdirSync(dir).filter((f) => /\.(ts|mjs)$/.test(f) && word.test(readFileSync(resolve(dir, f), 'utf8')));
    expect(naming).toEqual(['policy.ts']);
  }, LOOP_MS);

  it('the scene is what it says: a locked ring, a fight that holds an escape clock, its one body slower than he and farther off than his weapon reaches, nothing lying', () => {
    const { state, body } = scene();
    const mind = mindOf();
    expect(state.boss!.ring!.locked).toBe(true);
    expect(state.boss!.escapeLeft).toBeDefined();
    expect(state.boss!.enemyId).toBe(body.id);
    expect(body.contact).toBe(false);
    expect(SHARE).toBeLessThan(1);
    expect(strikeOf(state, mind)).toBeGreaterThan(0);
    expect(dist(state.rider.pos, body.pos)).toBeGreaterThan(body.radius + strikeOf(state, mind));
    expect([state.field.chests, state.field.pickups, state.field.gems, state.field.coins].map((l) => l.length)).toEqual([0, 0, 0, 0]);
  }, LOOP_MS);

  it('off: while a chest he can come to lies, it is his goal and not the body, and in the ride his weapon never reaches the body; named off or not named, the same ride', () => {
    const rides = [undefined, false].map((named) => {
      const { state, body } = scene();
      const mind = mindOf(named);
      const at = chest(state, mind);
      expect(goalIn(state, mind)).toEqual(at);
      const ridden = ride(state, body, mind);
      // The made ride opens nothing: the chest lies through it.
      expect(state.field.chests.map((c) => c.opened || c.touched)).toEqual([false]);
      return { ...ridden, reach: body.radius + strikeOf(state, mind) };
    });
    for (const ridden of rides) expect(Math.min(...ridden.away)).toBeGreaterThan(ridden.reach);
    expect(rides[0]).toEqual(rides[1]);
    // With nothing lying his goal is a point round the body (goalOf, the way round a boss), farther from it than his weapon reaches.
    const bare = scene();
    expect(dist(goalIn(bare.state, mindOf())!, bare.body.pos)).toBeGreaterThan(bare.body.radius + strikeOf(bare.state, mindOf()));
  }, LOOP_MS);

  it('on: his goal is the stand on his own side of the body, before a chest he could open; in the ride his weapon reaches the body, and through the last second', () => {
    const { state, body } = scene();
    const mind = mindOf(true);
    const strike = strikeOf(state, mind);
    const goal = goalIn(state, mind)!;
    // The stand: off its body by the share of his weapon's reach he stands off an elite at, on the line from it to him.
    expect(dist(goal, body.pos)).toBeCloseTo(body.radius + strike * OWN.eliteStand, 9);
    expect(goal.y).toBeCloseTo(body.pos.y, 9);
    expect(goal.x).toBeGreaterThan(body.pos.x);
    // With no reach of a weapon: at its body's edge, a body of his own off it.
    expect(dist(goalOf(state, { ...mind })!, body.pos)).toBeCloseTo(body.radius + bodyR, 9);
    // Before a chest he could open.
    const laid = scene();
    const at = chest(laid.state, mind);
    const before = goalIn(laid.state, mind)!;
    expect(before).not.toEqual(at);
    expect(dist(before, laid.body.pos)).toBeCloseTo(laid.body.radius + strike * OWN.eliteStand, 9);
    // The ride, the chest lying through it as in the ride with the switch off.
    const ridden = ride(laid.state, laid.body, mind);
    expect(laid.state.field.chests.map((c) => c.opened || c.touched)).toEqual([false]);
    const reach = laid.body.radius + strike;
    expect(ridden.away.length).toBeGreaterThan(hz);
    expect(Math.min(...ridden.away)).toBeLessThan(reach);
    const out = ridden.away.slice(-hz).filter((d) => d >= reach).length;
    expect(out, `ticks of the last second his weapon does not reach the body`).toBe(0);
  }, LOOP_MS);

  it('on: where the stand on his own side lies past the ring\'s wall, his goal is the stand on the body\'s side toward the ring\'s middle', () => {
    // The body at the east wall, he between it and the wall's line: his own side of it is past the wall.
    const { state, body } = scene({ at: { x: line - radius, y: 0 } });
    state.rider.pos = { x: line, y: 0 };
    const mind = mindOf(true);
    const goal = goalIn(state, mind)!;
    expect(dist(goal, middle)).toBeLessThan(line);
    expect(goal.x).toBeLessThan(body.pos.x);
    expect(dist(goal, body.pos)).toBeCloseTo(body.radius + strikeOf(state, mind) * OWN.eliteStand, 9);
  }, LOOP_MS);

  it('on: in a fight whose boss cannot leave, in an open ring and with no fight at all he is steered as with it off', () => {
    for (const o of [{ leaves: false }, { locked: false }, { fight: false }]) {
      const a = scene(o);
      const b = scene(o);
      expect(goalIn(a.state, mindOf(true))).toEqual(goalIn(b.state, mindOf()));
      expect(ride(a.state, a.body, mindOf(true))).toEqual(ride(b.state, b.body, mindOf()));
    }
  }, LOOP_MS);
});
