// The When of a giant's added attack, kept by a second rider (row O2553 of work/OWED.md, the giants' painter's
// finding: "THE RIDERS OF bots/ NEVER MEET A GIANT'S ADDED ATTACK ON LAND 6 ... the knight stood nearer than the
// added attack's When on the first tick of the loop's last place"; the lead's ruling of Dec 9, 2026, 11:53 PM
// MT, as the row holds it: "the standing rider stays as he is, and a second ride of the giants' levels keeps
// the When, the added attack in a row of its own"). The switch is MindOptions.keepsWhen (bots/policy.ts), off
// when absent and off in every rider a file of bots/ makes: on, in the fight of a giant whose added attack's
// When has a near end he keeps that distance between two moves of the giant. The When is read here from the rules' kit, as the policy reads
// it; places and sizes laid here are the test's own scene, in multiples of lengths the data holds; they are
// not numbers of the game.
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { STEER_GRID, ZOOM_NONE, addEnemy, levelId, makeFixture } from '../../src/sim/contract/index';
import type { Enemy, LevelId, State, Vec } from '../../src/sim/contract/index';
import { giantOf, kitOf } from '../../src/sim/boss/kit';
import type { GiantOf } from '../../src/sim/boss/kit';
import { OWN, RIDES_WITH, goalOf, inReach, keepsNow, keptStand, makeMind, outsideWhen, steerOf, whenCost, whenKept } from '../../bots/policy';
import type { KeptWhen, Mind } from '../../bots/policy';
import { readCardScore, readRecipes } from '../../bots/plan';
import { weaponIdsByName } from '../../bots/command';
import { buildText, data, modelText, systemsText } from './files';
import { LOOP_MS } from './limits';

const score = readCardScore(modelText).value;
const recipes = readRecipes(systemsText, buildText, weaponIdsByName(data)).value;
const bodyR = data.number('rider_body_radius_L');
const r = data.number('boss_arena_radius_L');
const hz = data.stepHz;
/** The line the rules hold the rider at inside a locked ring. */
const line = r - bodyR;

/** A rider who reacts to all he sees, the switch as asked; absent: not named at all. */
const mindOf = (keepsWhen?: boolean): Mind => makeMind({ data, seed: 1, score, recipes, modelWay: true, lord: false, ...(keepsWhen === undefined ? {} : { keepsWhen }) });

const dist = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

/** Every fight of every level of the data, with the giant its row names (null: none that is built). */
const FIGHTS: { level: LevelId; land: number; fight: number; giant: GiantOf | null }[] = data.tables.levels.flatMap((land) =>
  land.levels.flatMap((l) => {
    const id = levelId({ land: land.number, level: l.level });
    return data.level(id).fights.map((f, fight) => ({ level: id, land: land.number, fight, giant: giantOf(f.row) }));
  }));
/** The first fight of the data that is this giant's; of no giant for null. */
function fightOf(giant: GiantOf | null): (typeof FIGHTS)[number] {
  const found = FIGHTS.find((f) => f.giant === giant);
  if (!found) throw new Error(`The data holds no fight of ${giant ?? 'no giant'}`);
  return found;
}
/** The When the rules' kit gives the added attack of a giant: the Pounce Chain's, the Wall Breaker's; null for the others. */
function whenOfKit(land: number, giant: GiantOf | null): KeptWhen | null {
  const kit = kitOf(data, land).giant;
  if (giant === 'Pack Flanker') return { fromL: kit.pounce.fromL, toL: kit.pounce.toL };
  if (giant === 'Charger') return { fromL: kit.wallbreaker.fromL, toL: null };
  return null;
}

/**
 * The scene: the level of the fight, its ring locked about the field's middle, the fight's body standing at
 * the middle and the rider at the body's rim, east of it. The body cannot hurt him: it weighs on no place.
 * `standing` false: the same level and body, and the fight is still in its warning (it names no body).
 * The fight's bag says the giant rests between two moves (the phase as the boss module writes it); `bag` lays another.
 */
function scene(of: (typeof FIGHTS)[number], standing = true, bag: { phase: string; attack: string } = { phase: 'rest', attack: '' }): { state: State; giant: Enemy; reach: number } {
  const state = makeFixture({ data, start: { level: of.level, fieldZoomStart: ZOOM_NONE } }).state;
  const radius = 2 * bodyR;
  const giant = addEnemy(state, {
    body: 'test_boss', role: 'test', hpClass: 'test', form: 'regular', owner: 'boss', pos: { x: 0, y: 0 }, prev: { x: 0, y: 0 }, vel: { x: 0, y: 0 },
    radius, hurtRadius: radius, hp: 1, maxHp: 1, spawnTick: 0, onScreenTick: 0,
    targetable: true, contact: false, contactClass: 'Hit', slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
  } as Omit<Enemy, 'id'>);
  state.rider.pos.x = radius + bodyR;
  state.rider.pos.y = 0;
  state.boss = { fight: of.fight, last: false, card: 'test', enemyId: standing ? giant.id : -1, stage: standing ? 'fight' : 'warning', warningUntil: 0, ring: { x: 0, y: 0, r, locked: true }, open: false, openUntil: 0, own: { ...bag } };
  const reach = state.build.derived.mountSpeed * mindOf().senses.lookS;
  return { state, giant, reach };
}

/**
 * He rides as the rules move him: his steering at his speed, held at the ring's wall; the giant walks at him
 * at `pace` L a second (0: it stands). Gives, tick by tick after the step, how far he is from the giant.
 */
function ride(state: State, giant: Enemy, mind: Mind, seconds: number, pace = 0): number[] {
  const away: number[] = [];
  const speed = state.build.derived.mountSpeed;
  for (let i = 0; i < Math.ceil(seconds * hz); i++) {
    const steer = steerOf(state, mind);
    mind.steer = steer;
    const p = state.rider.pos;
    p.x += ((steer.x / STEER_GRID) * speed) / hz;
    p.y += ((steer.y / STEER_GRID) * speed) / hz;
    const d = Math.hypot(p.x, p.y);
    if (d > line) {
      p.x *= line / d;
      p.y *= line / d;
    }
    giant.prev = { x: giant.pos.x, y: giant.pos.y };
    const gap = dist(p, giant.pos);
    if (pace > 0 && gap > 0) {
      giant.pos.x += (((p.x - giant.pos.x) / gap) * pace) / hz;
      giant.pos.y += (((p.y - giant.pos.y) / gap) * pace) / hz;
    }
    away.push(dist(p, giant.pos));
  }
  return away;
}

/** The time to ride the ring across, twice over. */
const seconds = Math.ceil((4 * r) / makeFixture({ data }).state.build.derived.mountSpeed);

describe('the When of a giant\'s added attack, kept (the switch keepsWhen)', () => {
  it('is off in a mind made with no word of it and in every rider a file of bots/ makes, and no file of bots/ but the policy names it', () => {
    expect(mindOf().keepsWhen).toBe(false);
    expect(RIDES_WITH).toEqual({});
    expect(makeMind({ ...RIDES_WITH, data, seed: 1, score, recipes, modelWay: false, lord: false }).keepsWhen).toBe(false);
    const dir = resolve(__dirname, '../../bots');
    const naming = readdirSync(dir).filter((f) => /\.(ts|mjs)$/.test(f) && readFileSync(resolve(dir, f), 'utf8').includes('keepsWhen'));
    expect(naming).toEqual(['policy.ts']);
  }, LOOP_MS);

  it('the When is the kit\'s own for every fight of the data: the Pounce Chain\'s for a Giant Pack Flanker, the Wall Breaker\'s for a Giant Charger, none for another fight, none in a warning', () => {
    const met = new Set<string>();
    for (const f of FIGHTS) {
      const { state } = scene(f);
      const want = whenOfKit(f.land, f.giant);
      expect(whenKept(state, data), `${f.level}, fight ${f.fight}`).toEqual(want);
      expect(mindOf(true).whenOf(state), `${f.level}, fight ${f.fight}`).toEqual(want);
      expect(keepsNow(state)).toBe(true);
      met.add(want === null ? 'none' : want.toL === null ? 'near end alone' : 'two ends');
      if (want !== null) {
        expect(want.fromL).toBeGreaterThan(0);
        if (want.toL !== null) expect(want.toL).toBeGreaterThan(want.fromL);
      }
    }
    expect([...met].sort()).toEqual(['near end alone', 'none', 'two ends']);
    expect(whenKept(scene(fightOf('Pack Flanker'), false).state, data)).toBeNull();
    expect(keepsNow(scene(fightOf('Pack Flanker'), false).state)).toBe(false);
    const none = scene(fightOf('Pack Flanker')).state;
    none.boss = null;
    expect(whenKept(none, data)).toBeNull();
  }, LOOP_MS);

  it('a distance is outside a When by how far it lies before its near end or past its far end; the distance kept is the middle of two ends, one look ahead past a near end alone', () => {
    const two = whenOfKit(fightOf('Pack Flanker').land, 'Pack Flanker')!;
    const one = whenOfKit(fightOf('Charger').land, 'Charger')!;
    const far = two.toL!;
    expect(outsideWhen(two, two.fromL)).toBe(0);
    expect(outsideWhen(two, far)).toBe(0);
    expect(outsideWhen(two, (two.fromL + far) / 2)).toBe(0);
    expect(outsideWhen(two, two.fromL / 2)).toBe(two.fromL / 2);
    expect(outsideWhen(two, 2 * far)).toBe(far);
    expect(outsideWhen(one, one.fromL / 2)).toBe(one.fromL / 2);
    expect(outsideWhen(one, one.fromL)).toBe(0);
    expect(outsideWhen(one, 4 * r)).toBe(0);
    const ahead = bodyR;
    expect(keptStand(two, ahead)).toBe((two.fromL + far) / 2);
    expect(keptStand(one, ahead)).toBe(one.fromL + ahead);
  }, LOOP_MS);

  it('a place outside the When costs a share of a mark\'s cost at its end, more with every L, and never a mark\'s whole cost; a place inside costs nothing', () => {
    expect(OWN.keepShare).toBeGreaterThan(0);
    expect(OWN.keepShare).toBeLessThan(1);
    expect(whenCost(0)).toBe(0);
    const outs = [bodyR / 1e6, bodyR, r, 2 * r, 1e6 * r];
    const costs = outs.map(whenCost);
    expect(costs[0]!).toBeGreaterThanOrEqual(OWN.markCost * OWN.keepShare);
    for (let i = 1; i < costs.length; i++) expect(costs[i]!).toBeGreaterThan(costs[i - 1]!);
    for (const c of costs) expect(c).toBeLessThan(OWN.markCost);
    // Over every pull of a goal, a fight and a thing to gather, by the scale they are set on.
    expect(costs[0]!).toBeGreaterThan(OWN.goalPull + OWN.gatherPull + OWN.fightPull * OWN.eliteWeight);
  }, LOOP_MS);

  for (const giant of ['Pack Flanker', 'Charger'] as const) {
    const of = fightOf(giant);
    const when = whenOfKit(of.land, giant)!;

    it(`the scene of the Giant ${giant} is what it says: he starts nearer the giant than the near end of its When, and the distance kept lies inside the ring`, () => {
      const { state, giant: body, reach } = scene(of);
      expect(dist(state.rider.pos, body.pos)).toBeLessThan(when.fromL);
      expect(keptStand(when, reach)).toBeLessThan(line);
      expect(keptStand(when, reach)).toBeGreaterThan(when.fromL);
    }, LOOP_MS);

    it(`off, in the fight of a Giant ${giant}: he rounds the giant one look ahead off its body, named off or not named, and the two ride the same way`, () => {
      for (const named of [undefined, false]) {
        const { state, giant: body, reach } = scene(of);
        const mind = mindOf(named);
        const goal = goalOf(state, mind)!;
        expect(Math.abs(dist(goal, body.pos) - (body.radius + bodyR + reach)), `named ${named}`).toBeLessThan(bodyR / 1e6);
      }
      const a = scene(of);
      const b = scene(of);
      expect(ride(a.state, a.giant, mindOf(), seconds)).toEqual(ride(b.state, b.giant, mindOf(false), seconds));
    }, LOOP_MS);

    it(`on, in the fight of a Giant ${giant}: nearer than the distance kept he rides straight away from it, is inside the When as soon as a straight ride is and stays inside it; at the distance kept he rounds it`, () => {
      const { state, giant: body, reach } = scene(of);
      const mind = mindOf(true);
      const stand = keptStand(when, reach);
      // East of the giant, where he stands: the point one look ahead on or at the distance kept, whichever is farther.
      const goal = goalOf(state, mind)!;
      expect(goal.y).toBe(0);
      expect(Math.abs(goal.x - Math.max(stand, state.rider.pos.x + reach))).toBeLessThan(bodyR / 1e6);
      const away = ride(state, body, mind, seconds);
      const first = away.findIndex((d) => outsideWhen(when, d) === 0);
      expect(first).toBeGreaterThanOrEqual(0);
      // No longer on the way out than the ride straight from the giant's middle to the near end takes, and a thought more.
      expect(first).toBeLessThanOrEqual(Math.ceil((when.fromL / state.build.derived.mountSpeed) * hz) + hz / OWN.thinksPerS);
      expect(away.slice(first).filter((d) => outsideWhen(when, d) > 0)).toEqual([]);
      // At the distance kept he rounds the giant: the point he rides for lies at that distance from it, a quarter turn on.
      state.rider.pos.x = stand;
      state.rider.pos.y = 0;
      const round = goalOf(state, mind)!;
      expect(Math.abs(dist(round, body.pos) - stand)).toBeLessThan(bodyR / 1e6);
      expect(Math.abs(Math.abs(round.y) - round.x)).toBeLessThan(bodyR / 1e6);
    }, LOOP_MS);

    it(`on, a Giant ${giant} that walks at him at half his speed: he comes inside the When, and from then on is on no step outside it by what he rides between two thoughts`, () => {
      const { state, giant: body } = scene(of);
      const mind = mindOf(true);
      const away = ride(state, body, mind, seconds, state.build.derived.mountSpeed / 2);
      const first = away.findIndex((d) => outsideWhen(when, d) === 0);
      expect(first).toBeGreaterThanOrEqual(0);
      // He chooses a heading OWN.thinksPerS times a second and holds it between: the giant walks on meanwhile.
      const thought = state.build.derived.mountSpeed / OWN.thinksPerS;
      expect(away.slice(first).filter((d) => outsideWhen(when, d) >= thought)).toEqual([]);
      // And over the last second he is inside it on more steps than not.
      expect(away.slice(-hz).filter((d) => outsideWhen(when, d) === 0).length).toBeGreaterThan(hz / 2);
    }, LOOP_MS);

    it(`on, in the fight of a Giant ${giant}: a food under the giant that no place inside the When takes is no goal; a food that lies inside the When is`, () => {
      const { state, reach } = scene(of);
      const mind = mindOf(true);
      const touch = data.number('pickup_collect_radius_L');
      // West of the giant's middle, half way to where the touch would reach the When's near end.
      const under = (when.fromL - touch) / 2;
      expect(under).toBeGreaterThan(0);
      // Row O3326: a food is a thing to take for a knight who misses health (the least he can miss); the knight
      // who misses none is held by tests/bots/haunch.test.ts.
      state.rider.hp = state.rider.maxHp - 1;
      state.field.pickups.push({ id: 1, pos: { x: -under, y: 0 }, kind: 'food', amount: 0 });
      // He rides straight away from the giant, as with nothing lying.
      const out = goalOf(state, mind)!;
      expect(out.y).toBe(0);
      expect(out.x).toBeGreaterThanOrEqual(keptStand(when, reach));
      // The rider of every stored ride has it as his goal where it lies.
      expect(goalOf(state, mindOf())).toBe(state.field.pickups[0]!.pos);
      // North of the giant at the When's near end: a place inside the When takes it, and his look ahead comes to it in the ring.
      const inside = { x: 0, y: -when.fromL };
      state.field.pickups.push({ id: 2, pos: inside, kind: 'food', amount: 0 });
      expect(inReach(state, mind.senses, inside, touch)).toBe(true);
      expect(goalOf(state, mind)).toBe(inside);
    }, LOOP_MS);
  }

  it('on, he keeps the When between two moves of the giant alone: in its recovery and its rest while it is not open, and in the slot of its added attack while it walks up; through every other part of the fight he rides as the rider of every stored ride, step for step', () => {
    for (const [giant, added, inherited] of [['Pack Flanker', 'pounce', 'cutin'], ['Charger', 'wallbreaker', 'ram']] as const) {
      const of = fightOf(giant);
      const when = whenOfKit(of.land, giant)!;
      // Kept: the rest, the recovery, the walk up in the added attack's slot.
      for (const bag of [{ phase: 'rest', attack: '' }, { phase: 'rest', attack: inherited }, { phase: 'recovery', attack: inherited }, { phase: 'recovery', attack: added }, { phase: 'approach', attack: added }]) {
        const { state } = scene(of, true, bag);
        expect(keepsNow(state), `${giant}, ${bag.phase} ${bag.attack}`).toBe(true);
        expect(mindOf(true).whenOf(state), `${giant}, ${bag.phase} ${bag.attack}`).toEqual(when);
        expect(goalOf(state, mindOf(true)), `${giant}, ${bag.phase} ${bag.attack}`).not.toEqual(goalOf(state, mindOf()));
      }
      // Not kept: every other phase, and a recovery and a rest in which the giant stands open.
      const not = [
        ...['entry', 'tell', 'strike', 'crouch', 'opening'].flatMap((phase) => [{ phase, attack: inherited, open: phase === 'opening' }, { phase, attack: added, open: phase === 'opening' }]),
        { phase: 'approach', attack: inherited, open: false },
        { phase: 'approach', attack: '', open: false },
        { phase: 'recovery', attack: inherited, open: true },
        { phase: 'rest', attack: '', open: true },
      ];
      for (const { open, ...bag } of not) {
        const a = scene(of, true, bag);
        const b = scene(of, true, bag);
        a.state.boss!.open = open;
        b.state.boss!.open = open;
        const word = `${giant}, ${bag.phase} ${bag.attack}${open ? ', open' : ''}`;
        expect(keepsNow(a.state), word).toBe(false);
        expect(mindOf(true).whenOf(a.state), word).toBeNull();
        // The When of the fight is what it is all the same.
        expect(whenKept(a.state, data), word).toEqual(when);
        expect(goalOf(a.state, mindOf(true)), word).toEqual(goalOf(b.state, mindOf()));
        expect(ride(a.state, a.giant, mindOf(true), seconds), word).toEqual(ride(b.state, b.giant, mindOf(), seconds));
      }
    }
  }, LOOP_MS);

  it('on, in a fight that is no such giant\'s he rides as the rider of every stored ride does, step for step', () => {
    // A fight of no giant, and the first fight of a giant whose added attack has no near end.
    const others = [fightOf(null), ...FIGHTS.filter((f) => f.giant !== null && whenOfKit(f.land, f.giant) === null).slice(0, 1)];
    expect(others.map((f) => f.giant === null)).toEqual([true, false]);
    for (const other of others) {
      const a = scene(other);
      const b = scene(other);
      expect(goalOf(a.state, mindOf(true))).toEqual(goalOf(b.state, mindOf()));
      expect(ride(a.state, a.giant, mindOf(true), seconds), `${other.level}, fight ${other.fight}`).toEqual(ride(b.state, b.giant, mindOf(), seconds));
    }
  }, LOOP_MS);
});
