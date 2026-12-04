// What the tests of the signatures of lands 6, 7 and 8 share (SIGNS B: src/sim/boss/<role>-la<land>.ts): a
// role in its fight of a land, laid the way role-helpers.ts lays the first fight of the data, and a data in
// which a name the data agent is asked for may stand.
//
// role-helpers.ts gives a fixture on the first fight of a role in the data, which is a fight of land 1; a
// land's signature is asked only in its own land (role.ts, seamsOf). So this file lays the same fixture on a
// fight of the land wanted. Everything else is role-helpers.ts's own, read from there.
//
// The stand-ins: a signature reads a number the card writes with no name through namedOrNull, by the name
// asked of the data agent, and stays off while the data holds none. A test of the rule behind such a number
// hands the fixture a stand-in for that name, taken from another number of the data: it proves the rule, not
// the value. The value's own test is marked todo until the name stands. No number of the game is typed here.
import { it } from 'vitest';
import { SOUND_KEY_JOIN, levels, rosters, soundTriggers } from '../../../src/data/index';
import { addEnemy, buildData, makeFixture, stubModules } from '../../../src/sim/contract/index';
import type { LevelId, Modules, SimData, SimEvent } from '../../../src/sim/contract/index';
import type { Frame, Role, RoleKit, RoleName } from '../../../src/sim/boss/role';
import { bodyOfBehaviour, catalogueId } from './helpers';
import { HEALTH, rawOfClass, wayOutByTrying } from './role-helpers';
import type { RoleCalls, RoleFixture } from './role-helpers';

/** The first fight of a role in a land, in its plain or its stronger form. */
export function fightIn(land: number, role: RoleName, strong: boolean): { level: LevelId; fight: number } {
  const found = levels.find((l) => l.number === land);
  if (!found) throw new Error(`the data holds no land ${land}`);
  for (const lv of found.levels) {
    const at = lv.fights.findIndex((x) => x.role === role && x.strongerForm === strong);
    if (at >= 0) return { level: `LA${land}.${lv.level}`, fight: at };
  }
  throw new Error(`land ${land} holds no fight of the ${role}${strong ? ', stronger form' : ''}`);
}

/** True while the data holds no number of a name. */
export function unnamed(name: string): boolean {
  try {
    buildData().number(name as Parameters<SimData['number']>[0]);
    return false;
  } catch {
    return true;
  }
}

/**
 * The data with stand-ins for names it does not hold yet. A name the data holds is never stood in for: from
 * the data set that names it on, the same tests run on the plan's own number.
 */
export function withStandIns(standIns: Record<string, number>): SimData {
  const real = buildData();
  const lacking = new Set(Object.keys(standIns).filter(unnamed));
  return {
    ...real,
    number: (name) => (lacking.has(name) ? standIns[name]! : real.number(name)),
  };
}

/**
 * The test of a number's own value by its name: todo while the data holds no such name (the data agent is
 * asked for it), a test from the data set that holds it on.
 */
export function named(name: string, title: string, fn: () => void): void {
  if (unnamed(name)) it.todo(title);
  else it(title, fn);
}

/**
 * A role in its fight of a land, at the tick its body stands in the ring: as roleFixture of role-helpers.ts,
 * on the land's own fight, with the data handed in (stand-ins) when one is.
 */
export function landFixture<K extends RoleKit>(make: (frame: Frame) => Role<K>, land: number, name: RoleName, strong = false, data?: SimData): RoleFixture<K> {
  const calls: RoleCalls = { spawned: [], helpers: [], wayOut: [], removed: [], placed: [], xp: [], chests: [], resumes: 0 };
  const stubs = stubModules();
  const modules: Partial<Modules> = {
    enemies: {
      ...stubs.enemies,
      spawn(state, ctx, request) {
        calls.spawned.push(request);
        return stubs.enemies.spawn(state, ctx, request);
      },
      remove(state, ctx, id, how) {
        calls.removed.push(id);
        stubs.enemies.remove(state, ctx, id, how);
      },
    },
    field: {
      ...stubs.field,
      place(_state, _ctx, thing) {
        calls.placed.push(thing);
      },
    },
  };
  const where = fightIn(land, name, strong);
  const base = makeFixture({ modules, start: { level: where.level }, ...(data ? { data } : {}) });
  const out = { ...base, calls, answer: () => undefined } as unknown as RoleFixture<K>;
  const frame: Frame = {
    wayOut(_state, _ctx, fight, rider, tellS, marks) {
      const answer = out.answer(marks) ?? wayOutByTrying(base, fight, rider, tellS, marks);
      calls.wayOut.push({ marks: structuredClone(marks), tellS, rider: { ...rider }, answer });
      return answer;
    },
    raw: (_state, _ctx, cls) => rawOfClass(base, cls),
    helper(state, ctx, _fight, behaviour, mark) {
      calls.helpers.push({ behaviour, mark: { ...mark } });
      const at = state.meta.level.land;
      if (!rosters.find((l) => l.number === at)!.bodies.some((b) => b.fields['Behaviour']?.raw === behaviour)) return null;
      return ctx.modules.enemies.spawn(state, ctx, { body: bodyOfBehaviour(at, behaviour), form: 'helper', pos: { ...mark }, hpMult: 1, hp: null, slot: -1 });
    },
  };
  const role = make(frame);
  const { state, ctx } = base;
  const row = base.data.level(where.level).fights[where.fight]!;
  const size = role.bodySize(base.data, land);
  const ring = { x: state.rider.pos.x, y: state.rider.pos.y, r: role.ringR(base.data), locked: true };
  const pos = { x: ring.x + (ring.r - size.bodyR), y: ring.y };
  const body = addEnemy(state, {
    body: catalogueId(land, row.card), role: row.row.role!, hpClass: 'Boss', form: 'boss', owner: 'boss',
    pos, prev: { ...pos }, vel: { x: 0, y: 0 }, radius: size.bodyR, hurtRadius: size.hurtR,
    hp: HEALTH, maxHp: HEALTH,
    spawnTick: state.clock.tick, onScreenTick: state.clock.tick, targetable: true, contact: false, contactClass: 'Hit',
    slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
  });
  state.boss = {
    fight: where.fight, last: row.last, card: row.card, enemyId: body.id, stage: 'fight', warningUntil: state.clock.tick,
    ring, open: false, openUntil: 0, own: {},
  };
  state.clock.held = 'fight';
  out.role = role;
  out.kit = role.kitOf(base.data, land);
  out.fight = state.boss;
  out.body = body;
  role.begin(state, ctx, state.boss, body);
  return out;
}

/**
 * The guard of a test's own loop: it answers true, and throws once the loop has turned more often than a
 * level has ticks. A limit of the test, no number of the game (as `until` of helpers.ts has it): a fault
 * that never brings a loop to its end is a red test, never a run that hangs.
 */
export function turns(f: { ctx: { ticks(s: number): number }; data: { number(name: never): number } }): () => boolean {
  const limit = f.ctx.ticks(f.data.number('level_length_s' as never));
  let turned = 0;
  return () => {
    turned += 1;
    if (turned > limit) throw new Error('a loop of the test never came to its end');
    return true;
  };
}

/** What the sounds' tests read of a fixture: what was said, and the fight's body. */
type Said = { ctx: { events: SimEvent[] }; body: { id: number; body: string } };

/** The ticks on which the fight's body said a moment of its own (a `bossBeat` under its number and its data id), oldest first. */
export function saidAt(f: Said, moment: string): number[] {
  const out: number[] = [];
  for (const e of f.ctx.events) {
    if (e.type === 'bossBeat' && e.id === f.body.id && e.body === f.body.body && e.moment === moment) out.push(e.tick);
  }
  return out;
}

/** The tells the fight's body said under a name with no hazard (an `attackBeat`, `hazard: -1`), oldest first, each whole. */
export function bareTells(f: Said, attack: string): SimEvent[] {
  return f.ctx.events.filter((e) => e.type === 'attackBeat' && e.id === f.body.id && e.attack === attack && e.beat === 'tell' && e.hazard < 0);
}

/**
 * True where the data's sound triggers ask for a cue by this event of the fixture's body: `rest` is what
 * follows the body in the line's key (a moment; an attack's name and its beat).
 */
export function cueAsks(f: Said, cue: string, trigger: 'bossBeat' | 'attackBeat', ...rest: string[]): boolean {
  const lines = (soundTriggers.cues as Record<string, { key: string; trigger: string }[]>)[cue] ?? [];
  const key = [f.body.body, ...rest].join(SOUND_KEY_JOIN);
  return lines.some((l) => l.trigger === trigger && l.key === key);
}
