// What the tests of the roles of the bosses' second hand share (src/sim/boss/role.ts: the Skylord, the
// Warlord, the Runner): a fixture in which a role stands in a locked ring with its body, on a frame of the
// test's own, and the steps that drive it.
//
// The frame of the boss module (src/sim/boss/index.ts) does not call a role yet: it throws for these fights
// until the boss agent wires them. So a test lays the fight the way the frame will have laid it at the tick
// the body stands in the ring, and calls the role's begin and move itself.
//
// The test's frame is a second reading of what the real one does, written apart from it: the way-out check
// by trying places round the rider (the ring wall its only solid, as main's), the damage of a class from the
// settings, a helper as the stub of the enemies puts it. No number of the game is typed here.
import { levels, rosters } from '../../../src/data/index';
import { addEnemy, makeFixture, stubModules } from '../../../src/sim/contract/index';
import type { AnyShape, BossFight, DamageClass, Enemy, Fixture, Hazard, LevelId, Modules, Shape, SimEvent, SpawnRequest, Vec } from '../../../src/sim/contract/index';
import { ownOf } from '../../../src/sim/boss/role';
import { mayLand, wordsBegin, wordsLanded } from '../../../src/sim/rider/words';
import type { WordsOwn } from '../../../src/sim/rider/words';
import type { Frame, LoopOwn, Role, RoleKit, RoleName } from '../../../src/sim/boss/role';
import { bodyOfBehaviour, catalogueId } from './helpers';

export interface RoleCalls {
  spawned: SpawnRequest[];
  /** Every helper the role asked the frame for: its behaviour and its entry mark. */
  helpers: { behaviour: string; mark: Vec }[];
  /** Every way-out check the role asked for, with the answer given. */
  wayOut: { marks: Shape[]; tellS: number; rider: Vec; answer: boolean }[];
  removed: number[];
  placed: unknown[];
  xp: { amount: number; source: string }[];
  chests: { pos: Vec; source: string }[];
  resumes: number;
}

export interface RoleFixture<K extends RoleKit = RoleKit> extends Fixture {
  role: Role<K>;
  kit: K;
  fight: BossFight;
  body: Enemy;
  calls: RoleCalls;
  /** A test may answer a way-out check itself: undefined leaves it to the test frame's own reading. */
  answer: (marks: Shape[]) => boolean | undefined;
}

/** The first fight of the data of a role, in its plain or its stronger form: the level's id and the fight's place. */
export function fightOf(role: RoleName, strong: boolean, inLand?: number): { level: LevelId; fight: number; land: number } {
  for (const land of levels) {
    if (inLand !== undefined && land.number !== inLand) continue;
    for (const lv of land.levels) {
      const at = lv.fights.findIndex((x) => x.role === role && x.strongerForm === strong);
      if (at >= 0) return { level: `LA${land.number}.${lv.level}`, fight: at, land: land.number };
    }
  }
  throw new Error(`the data holds no fight of the ${role}${strong ? ', stronger form' : ''}${inLand === undefined ? '' : ` in land ${inLand}`}`);
}

// ---------------------------------------------------------------------------------------------------
// The test's frame

/** How far a place is from a shape's edge: nothing or less inside it. */
export function awayFrom(s: AnyShape, p: Vec): number {
  switch (s.kind) {
    case 'box': {
      // Its middle, its half length along (hx, hy) and its half width across (types.ts, BoxShape).
      const half = Math.hypot(s.hx, s.hy);
      if (half === 0) return Math.hypot(p.x - s.x, p.y - s.y) - s.w;
      const along = Math.abs(((p.x - s.x) * s.hx + (p.y - s.y) * s.hy) / half) - half;
      const across = Math.abs(((p.x - s.x) * -s.hy + (p.y - s.y) * s.hx) / half) - s.w;
      return along <= 0 && across <= 0 ? Math.max(along, across) : Math.hypot(Math.max(along, 0), Math.max(across, 0));
    }
    case 'circle':
      return Math.hypot(p.x - s.x, p.y - s.y) - s.r;
    case 'ring': {
      const d = Math.hypot(p.x - s.x, p.y - s.y);
      return Math.max(s.rInner - d, d - s.rOuter);
    }
    case 'capsule': {
      const ax = s.x1 - s.x0;
      const ay = s.y1 - s.y0;
      const len2 = ax * ax + ay * ay;
      const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - s.x0) * ax + (p.y - s.y0) * ay) / len2));
      return Math.hypot(p.x - (s.x0 + ax * t), p.y - (s.y0 + ay * t)) - s.r;
    }
    case 'sector': {
      if (inside(s, p)) return 0;
      // The nearest of its rim's points, tried along its two sides and its arc: fine enough for a test.
      let least = Infinity;
      for (let k = 0; k <= TRIES; k++) {
        const share = k / TRIES;
        const a = s.dir - s.halfAngle + share * 2 * s.halfAngle;
        const r = s.rInner + share * (s.rOuter - s.rInner);
        const rim: Vec[] = [
          { x: s.x + Math.cos(a) * s.rOuter, y: s.y + Math.sin(a) * s.rOuter },
          { x: s.x + Math.cos(a) * s.rInner, y: s.y + Math.sin(a) * s.rInner },
          { x: s.x + Math.cos(s.dir - s.halfAngle) * r, y: s.y + Math.sin(s.dir - s.halfAngle) * r },
          { x: s.x + Math.cos(s.dir + s.halfAngle) * r, y: s.y + Math.sin(s.dir + s.halfAngle) * r },
        ];
        for (const q of rim) least = Math.min(least, Math.hypot(p.x - q.x, p.y - q.y));
      }
      return least;
    }
  }
}

/** How finely the test's frame tries places: a fineness of the test, no number of the game. */
const TRIES = 96;

/**
 * The way-out check as the plan words it (ENEMIES-bosses.md l.144; LR29), by trying places: a place counts
 * when a clear disk way_out_clear_L across fits there, its centre boss_safe_gap_L / 2 or more from every shape of the mark
 * and way_out_clear_L / 2 or more from the ring wall; it is in reach when the rider can ride to any point of
 * that disk in the tell less boss_reach_margin_s at knight_ride_speed_L_s. It is as fine as its tries: the
 * real frame's check is exact, and a test that turns on a hair's breadth answers the check itself (f.answer).
 */
export function wayOutByTrying(f: Fixture, fight: BossFight, rider: Vec, tellS: number, marks: Shape[]): boolean {
  const n = f.data.number;
  const reach = Math.max(0, tellS - n('boss_reach_margin_s')) * n('knight_ride_speed_L_s');
  const clear = n('way_out_clear_L') / 2;
  const gap = n('boss_safe_gap_L') / 2;
  const ring = fight.ring!;
  // A way out exactly as wide as the plan asks (the Muster Line's aisle is boss_safe_gap_L wide) has its
  // centres on one line, which no finite set of tries meets: a place counts when it is within the tries'
  // own fineness of counting.
  const fine = (reach + clear) / TRIES;
  for (let i = 0; i <= TRIES; i++) {
    const away = ((reach + clear) * i) / TRIES;
    for (let k = 0; k < TRIES; k++) {
      const a = (k * 2 * Math.PI) / TRIES;
      const p = { x: rider.x + Math.cos(a) * away, y: rider.y + Math.sin(a) * away };
      if (Math.hypot(p.x - ring.x, p.y - ring.y) > ring.r - clear) continue;
      if (marks.every((mark) => awayFrom(mark, p) >= gap - fine)) return true;
    }
  }
  return false;
}

/** The damage of a class on the fixture's level before armour: the class's setting times the level's and the land's steps (BALANCE.md l.83 to l.93). */
export function rawOfClass(f: Fixture, cls: DamageClass): number {
  const n = f.data.number;
  const { land, level } = f.state.meta.level;
  const base = { Graze: n('graze'), Hit: n('hit'), Heavy: n('heavy'), Crushing: n('crushing') }[cls as 'Graze' | 'Hit' | 'Heavy' | 'Crushing'];
  return base * (1 + n('level_dmg_step') * (level - 1)) * (1 + n('land_dmg_step') * (land - 1));
}

// ---------------------------------------------------------------------------------------------------
// The fixture

/**
 * A role in its fight, at the tick its body stands in the ring: the ring locked on the rider, the body just
 * inside the wall on the rider's right (as the frame lays a boss), the role's begin called. The fight is the
 * data's first of that role and form; with `inLand`, the first in that land.
 */
export function roleFixture<K extends RoleKit>(make: (frame: Frame) => Role<K>, name: RoleName, strong = false, inLand?: number): RoleFixture<K> {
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
    cards: {
      ...stubs.cards,
      gainXp(_state, _ctx, amount, source) {
        calls.xp.push({ amount, source });
      },
    },
    chests: {
      ...stubs.chests,
      drop(state, ctx, pos, source) {
        calls.chests.push({ pos: { ...pos }, source });
        return stubs.chests.drop(state, ctx, pos, source);
      },
    },
    director: {
      ...stubs.director,
      resume() {
        calls.resumes += 1;
      },
    },
  };
  const where = fightOf(name, strong, inLand);
  const base = makeFixture({ modules, start: { level: where.level } });
  const out = { ...base, calls, answer: () => undefined } as unknown as RoleFixture<K>;
  const frame: Frame = {
    wayOut(state, _ctx, fight, rider, tellS, marks) {
      const answer = out.answer(marks) ?? wayOutByTrying(base, fight, rider, tellS, marks);
      calls.wayOut.push({ marks: structuredClone(marks), tellS, rider: { ...rider }, answer });
      void state;
      return answer;
    },
    raw: (_state, _ctx, cls) => rawOfClass(base, cls),
    helper(state, ctx, _fight, behaviour, mark) {
      calls.helpers.push({ behaviour, mark: { ...mark } });
      const land = state.meta.level.land;
      if (!rosters.find((l) => l.number === land)!.bodies.some((b) => b.fields['Behaviour']?.raw === behaviour)) return null;
      return ctx.modules.enemies.spawn(state, ctx, { body: bodyOfBehaviour(land, behaviour), form: 'helper', pos: { ...mark }, hpMult: 1, hp: null, slot: -1 });
    },
  };
  const role = make(frame);
  const { state, ctx, data } = base;
  const row = data.level(where.level).fights[where.fight]!;
  const land = state.meta.level.land;
  const size = role.bodySize(data, land);
  const ring = { x: state.rider.pos.x, y: state.rider.pos.y, r: role.ringR(data), locked: true };
  const pos = { x: ring.x + (ring.r - size.bodyR), y: ring.y };
  const body = addEnemy(state, {
    body: catalogueId(land, row.card), role: row.row.role!, hpClass: 'Boss', form: 'boss', owner: 'boss',
    pos, prev: { ...pos }, vel: { x: 0, y: 0 }, radius: size.bodyR, hurtRadius: size.hurtR,
    // The health of a test's boss: any amount; a role reads it as a share of the whole.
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
  out.kit = role.kitOf(data, land);
  out.fight = state.boss;
  out.body = body;
  role.begin(state, ctx, state.boss, body);
  return out;
}

/** The health of a test's boss: a stand-in of the fixture, no number of the game. */
export const HEALTH = 1000;

// ---------------------------------------------------------------------------------------------------
// Driving a role

/** The role's bag, as every role shapes its loop. */
export function loopOf(f: RoleFixture): LoopOwn {
  return ownOf<LoopOwn>(f.fight, f.role.key);
}

/** One world tick as the role sees it: the clock moves on and the frame calls its move. */
export function tick(f: RoleFixture): void {
  f.state.clock.tick += 1;
  f.role.move(f.state, f.ctx, f.fight, f.body);
}

export function ticks(f: RoleFixture, n: number): void {
  for (let i = 0; i < n; i++) tick(f);
}

/** Run ticks until a thing holds; throws if it never does. Gives the ticks run. */
export function until(f: RoleFixture, holds: () => boolean, what: string): number {
  // Long enough for many loops: a limit of the test, no number of the game.
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  for (let i = 0; i < limit; i++) {
    if (holds()) return i;
    tick(f);
  }
  throw new Error(`never reached: ${what}`);
}

export function untilPhase(f: RoleFixture, phase: string, attack?: string): number {
  return until(f, () => loopOf(f).phase === phase && (attack === undefined || loopOf(f).attack === attack), `${attack ?? ''} ${phase}`);
}

/** The phases the role went through, each with its attack and how many ticks it lasted, until a thing holds. */
export function phaseLog(f: RoleFixture, stop: () => boolean): { phase: string; attack: string; loop: number; ticks: number }[] {
  const log: { phase: string; attack: string; loop: number; ticks: number; key: string }[] = [];
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  for (let i = 0; i < limit && !stop(); i++) {
    const o = loopOf(f);
    const key = `${o.phase}/${o.attack}/${o.step}/${o.loop}`;
    const last = log[log.length - 1];
    if (last && last.key === key) last.ticks += 1;
    else log.push({ phase: o.phase, attack: o.attack, loop: o.loop, ticks: 1, key });
    tick(f);
  }
  return log.map(({ phase, attack, loop, ticks: n }) => ({ phase, attack, loop, ticks: n }));
}

export function hazardById(f: RoleFixture, id: number): Hazard {
  const h = f.state.hazards.find((x) => x.id === id);
  if (!h) throw new Error(`no hazard ${id}`);
  return h;
}

/** The hazards of the boss that are not spent. */
export function standing(f: RoleFixture): Hazard[] {
  return f.state.hazards.filter((h) => h.owner === 'boss' && h.phase !== 'spent');
}

/** Put the rider at a place (the stub of the rider moves nobody). */
export function rideTo(f: RoleFixture, pos: Vec): void {
  f.state.rider.prev = { ...f.state.rider.pos };
  f.state.rider.pos = { ...pos };
}

export function events(f: RoleFixture, type: SimEvent['type']): SimEvent[] {
  return f.ctx.events.filter((e) => e.type === type);
}

/** True when a point lies in a shape, read the way step 10 reads it (as helpers.ts). */
export function inside(s: AnyShape, p: Vec): boolean {
  switch (s.kind) {
    case 'box':
    case 'circle':
    case 'ring':
    case 'capsule':
      return awayFrom(s, p) <= 0;
    case 'sector': {
      const d = Math.hypot(p.x - s.x, p.y - s.y);
      if (d < s.rInner || d > s.rOuter) return false;
      const turn = Math.atan2(p.y - s.y, p.x - s.x) - s.dir;
      return Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn))) <= s.halfAngle;
    }
  }
}

/** A point at a distance from a place, at an angle. */
export function at(from: Vec, angle: number, away: number): Vec {
  return { x: from.x + Math.cos(angle) * away, y: from.y + Math.sin(angle) * away };
}

/** A small length for a test that stands just inside or just outside an edge: no number of the game. */
export const NEAR = 1 / 1000;

/**
 * The rider's own reading of hazards that stay, played over the ticks they are live (src/sim/rider/words.ts:
 * wordsBegin, mayLand and wordsLanded, the three it calls in its step 10): on each tick `touched` names the
 * hazards he touches, and each that may land by its words lands. Gives the ticks at which a hit landed, a
 * tick once for each hit. His safety after a hit is not played: only the hazards' own words space the hits.
 */
export function landings(hazards: Hazard[], from: number, upTo: number, touched: (tick: number) => Hazard[]): number[] {
  const words: WordsOwn = {};
  const landed: number[] = [];
  for (let now = from; now < upTo; now++) {
    wordsBegin(words, hazards, now);
    for (const h of touched(now)) {
      if (!mayLand(words, h)) continue;
      wordsLanded(words, hazards, h, now);
      landed.push(now);
    }
  }
  return landed;
}

/**
 * Lingering ground's one shared clock (ENEMIES-bosses.md l.158: "touching any number of patches of the same
 * attack is one Graze at most once a second, on one shared clock"), asked of the patches of one cast as the
 * rider reads them: they stay, they are one group, and whichever of them he touches, all at once or one
 * after another, a hit lands at most once in lingering_ground_every_s. Gives the count of hits of a rider
 * who touches all of them through their whole life.
 */
export function sharedClock(f: RoleFixture, patches: Hazard[]): number {
  if (patches.length < 2) throw new Error('a shared clock is asked of two patches or more');
  const every = f.ctx.ticks(f.data.number('lingering_ground_every_s'));
  if (every < 2) throw new Error('the clock is shorter than two ticks: this test cannot tell it from none');
  const first = patches[0]!;
  const live = patches.map((h): Hazard => ({ ...h, phase: 'live' }));
  for (const h of patches) {
    if (h.once) throw new Error(`patch ${h.id} does not stay`);
    if (h.group !== first.id) throw new Error(`patch ${h.id} is of group ${String(h.group)}, the first of ${first.id}`);
    if (h.again === undefined || h.again === 'overlap' || h.again.every !== every) throw new Error(`patch ${h.id} lands again by ${JSON.stringify(h.again)}, the data's clock is ${every} ticks`);
  }
  const { liveAt, endAt } = first;
  const expected: number[] = [];
  for (let t = liveAt; t < endAt; t += every) expected.push(t);
  // He stands on all of them; he stands on one; he steps from one to the next every tick.
  const ways: ((tick: number) => Hazard[])[] = [() => live, () => [live[live.length - 1]!], (tick) => [live[(tick - liveAt) % live.length]!]];
  for (const way of ways) {
    const got = landings(live, liveAt, endAt, way);
    if (JSON.stringify(got) !== JSON.stringify(expected)) throw new Error(`hits landed at ${JSON.stringify(got)}, one clock of ${every} ticks lands at ${JSON.stringify(expected)}`);
  }
  return expected.length;
}

