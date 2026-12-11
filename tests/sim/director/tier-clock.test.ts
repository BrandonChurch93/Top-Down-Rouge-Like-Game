// The tougher tier by the clock, at the director's hand (game-plan/ENEMIES-behaviours.md l.643, l.645, l.646,
// l.647, l.717 to l.719; the setting `tier_first_beat_s`; the lead's order of Dec 7, 2026, 9:35 AM MT): what
// an arrival is on a tick, a clause a test, then the word the director writes on each body in rides of the
// tier's first level and of a level after the late mix cap's, in the director's own run.
// Every number is the data's; a level is found by the data (tier-plan.test.ts), none is typed. No test of
// this file is about the view: each bed is laid at the view of 1 by name.
import { beforeAll, describe, expect, it } from 'vitest';
import { levels, roleCaps } from '../../../src/data/index';
import { levelId } from '../../../src/sim/contract/index';
import type { DataId, Enemy, EnemyForm, LevelData, SimEvent, State } from '../../../src/sim/contract/index';
import {
  EVENT_KINDS, eventBody, firstPastPursuit, goldRunner, learnedRoles, profilesByMinute, shownNow, slotRoles, taughtBodies, tierOfArrival, tierPlan,
} from '../../../src/sim/director/index';
import type { TierBook } from '../../../src/sim/director/index';
import { sweepBody } from '../../../src/sim/director/sweep';
import { bodyDef } from '../../../src/sim/enemies/index';
import { VIEW_OF_ONE } from '../enemies/driver';
import { LEVEL_RIDE_LIMIT_MS, RIDE_LIMIT_MS, bossDouble, makeBed, mine } from './driver';
import type { Bed } from './driver';

/** The seed of the rides (lesson.test.ts's own): a seed is no number of the game. */
const RIDE_SEED = 20261202;

const probe = makeBed({ start: { fieldZoomStart: VIEW_OF_ONE } });
const data = probe.sim.data;
const all: LevelData[] = levels.flatMap((land) => land.levels.map((l) => data.level(levelId({ land: land.number, level: l.level }))));
const TIER = data.number('tier2_from_level');
const CAP = roleCaps().capstoneLevels.from;
const FIRST_LAND = Math.min(...all.map((l) => l.land));
const ofLand = all.filter((l) => l.land === FIRST_LAND);
/** The levels of the first land by the tier's steps: the one before the tier, the tier's first, the first after the cap's. */
const before = ofLand.filter((l) => l.level < TIER).reduce((a, b) => (b.level > a.level ? b : a));
const first = ofLand.find((l) => l.level === TIER)!;
const route = ofLand.filter((l) => l.level > CAP).reduce((a, b) => (b.level < a.level ? b : a));

/** The health classes BALANCE.md l.325 to l.327 name for the bodies of each event: the plan's words, no number. */
const EVENT_CLASSES: Record<(typeof EVENT_KINDS)[number], readonly string[]> = { stampede: ['Fodder', 'Light'], ring: ['Fodder'], ambush: ['Light', 'Medium'] };
/** A body's health asked as its class has it: the multiplier that changes nothing. */
const NO_GROWTH = 1;
/** One more of a count. */
const STEP = 1;

const bedOn = (level: LevelData, seed?: number): Bed => makeBed({
  ...(seed === undefined ? {} : { seed }),
  start: { level: levelId({ land: level.land, level: level.level }), fieldZoomStart: VIEW_OF_ONE },
  modules: { boss: bossDouble() },
});
const bodyOf = (level: LevelData, role: string): DataId => taughtBodies(data, level).find((b) => b.role === role)!.id;
const beatTicks = (bed: Bed): number => bed.sim.ctx.ticks(data.number('tier_first_beat_s'));

/** A bed of a level set on a minute of it, and the answer for a body there. */
function at(level: LevelData, minute: number): { bed: Bed; ask: (body: DataId, form?: EnemyForm, book?: TierBook | null, lesson?: boolean) => string } {
  const bed = bedOn(level);
  bed.state.clock.minute = minute;
  return { bed, ask: (body, form = 'regular', book = null, lesson = false) => tierOfArrival(bed.state, bed.sim.ctx, level, body, form, book, lesson) };
}

/** A block of a level that holds a tougher role, and one of its roles that is none: the first such block. */
function blockOf(level: LevelData): { minute: number; tough: string; plain: string } {
  for (const b of tierPlan(data, level)) {
    const [tough] = b.tough;
    const plain = learnedRoles(data, level).find((r) => !b.tough.includes(r) && !b.after.includes(r));
    if (tough !== undefined && plain !== undefined) return { minute: b.minute, tough, plain };
  }
  throw new Error(`${level.landCode}.${level.level} holds no block with a tougher role`);
}

describe('the tier of an arrival', () => {
  it('l.703: under the tier\'s first level every arrival is plain, in every block', { timeout: RIDE_LIMIT_MS }, () => {
    for (const minute of profilesByMinute(data, before).map((_, m) => m)) {
      const { ask } = at(before, minute);
      for (const b of taughtBodies(data, before)) expect(ask(b.id), `${b.role} in minute ${minute}`).toBe('plain');
    }
  });

  it('the pick 3: in a block a body of its tougher role is the first showing, a body of another learned role plain', { timeout: RIDE_LIMIT_MS }, () => {
    const b = blockOf(first);
    const { ask } = at(first, b.minute);
    expect(ask(bodyOf(first, b.tough))).toBe('first');
    expect(ask(bodyOf(first, b.plain))).toBe('plain');
  });

  it('l.717, "From minute 3": the same role is plain in the block before the first that holds a tougher one', { timeout: RIDE_LIMIT_MS }, () => {
    const b = blockOf(first);
    expect(b.minute).toBe(firstPastPursuit(data, first));
    const [earlier] = profilesByMinute(data, first).map((_, m) => m).filter((m) => m < b.minute).reverse();
    expect(at(first, earlier!).ask(bodyOf(first, b.tough))).toBe('plain');
  });

  it('a role already shown on the level is tougher, with no new beat', { timeout: RIDE_LIMIT_MS }, () => {
    const b = blockOf(first);
    const { bed, ask } = at(first, b.minute);
    const book = shownNow(bed.state, bed.sim.ctx, first, bodyOf(first, b.tough), null);
    expect(ask(bodyOf(first, b.tough), 'regular', book)).toBe('tough');
    bed.state.clock.tick = book.until;
    expect(ask(bodyOf(first, b.tough), 'regular', book)).toBe('tough');
  });

  it('the pick 8, `tier_first_beat_s`: a first showing writes its role and the beat\'s end, the setting\'s seconds from this tick, after the roles shown before', { timeout: RIDE_LIMIT_MS }, () => {
    const b = blockOf(first);
    const { bed } = at(first, b.minute);
    const one = shownNow(bed.state, bed.sim.ctx, first, bodyOf(first, b.tough), null);
    expect(one).toEqual({ shown: [b.tough], until: bed.state.clock.tick + beatTicks(bed) });
    bed.state.clock.tick = one.until;
    const two = shownNow(bed.state, bed.sim.ctx, first, bodyOf(first, b.plain), one);
    expect(two).toEqual({ shown: [b.tough, b.plain], until: one.until + beatTicks(bed) });
    expect(one.shown).toEqual([b.tough]);
  });

  it('the pick 8: while the beat of another role\'s first showing runs a role not yet shown arrives plain, to the beat\'s last tick; on the tick it ends it is the first showing', { timeout: RIDE_LIMIT_MS }, () => {
    const b = blockOf(first);
    const { bed, ask } = at(first, b.minute);
    const book = shownNow(bed.state, bed.sim.ctx, first, bodyOf(first, b.plain), null);
    expect(ask(bodyOf(first, b.tough), 'regular', book)).toBe('plain');
    bed.state.clock.tick = book.until - bed.sim.ctx.ticks(data.number('tier_first_beat_s')) / beatTicks(bed);
    expect(bed.state.clock.tick).toBeLessThan(book.until);
    expect(ask(bodyOf(first, b.tough), 'regular', book)).toBe('plain');
    bed.state.clock.tick = book.until;
    expect(ask(bodyOf(first, b.tough), 'regular', book)).toBe('first');
  });

  it('the pick 9, l.646, "Recolours wait until the plain variant\'s introductory beat ends": in a lesson\'s beat no arrival is tougher, a role already shown among them', { timeout: RIDE_LIMIT_MS }, () => {
    const b = blockOf(first);
    const { bed, ask } = at(first, b.minute);
    const book = shownNow(bed.state, bed.sim.ctx, first, bodyOf(first, b.tough), null);
    expect(ask(bodyOf(first, b.tough), 'regular', null, true)).toBe('plain');
    expect(ask(bodyOf(first, b.tough), 'regular', book, true)).toBe('plain');
  });

  it('an elite, a named elite, a giant, a boss, a helper, a child and a part hold no tier: plain in a block of their role\'s tougher form', { timeout: RIDE_LIMIT_MS }, () => {
    const b = blockOf(first);
    const { ask } = at(first, b.minute);
    for (const form of ['elite', 'namedElite', 'giant', 'boss', 'helper', 'child', 'part'] as const) expect(ask(bodyOf(first, b.tough), form), form).toBe('plain');
  });

  it('a body of a role of the waves that an event brings is what an arrival of the waves of its role is on that tick', { timeout: RIDE_LIMIT_MS }, () => {
    const b = blockOf(first);
    const { bed, ask } = at(first, b.minute);
    const book = shownNow(bed.state, bed.sim.ctx, first, bodyOf(first, b.plain), null);
    for (const role of [b.tough, b.plain]) {
      for (const held of [null, book]) expect(ask(bodyOf(first, role), 'event', held), role).toBe(ask(bodyOf(first, role), 'regular', held));
    }
    expect(ask(bodyOf(first, b.tough), 'event')).toBe('first');
  });

  it('BALANCE.md l.325 to l.327 under the tier (the lead\'s line of Dec 7, 2026, 11:53 AM MT): on every level each body an event can bring is of a class its line names, and a body asked for tougher is born with the class word and the size of the plain one, and with the health of its tier', { timeout: RIDE_LIMIT_MS }, () => {
    const brought = new Map<string, Set<string>>();
    for (const level of all) {
      const taught = taughtBodies(data, level);
      for (const kind of EVENT_KINDS) {
        // Every answer a draw can give: a draw answers a place among the choices, and each place is asked.
        for (const b of new Set(taught.map((_, i) => eventBody(kind, taught, (n) => i % n)))) {
          expect(EVENT_CLASSES[kind], `${level.landCode}.${level.level}, ${kind}: ${b.name} (${b.role})`).toContain(b.hpClass);
          const key = `${kind}: ${b.role}, ${b.hpClass}`;
          brought.set(key, (brought.get(key) ?? new Set()).add(`${level.landCode}.${level.level}`));
        }
      }
    }
    for (const [key, on] of brought) console.log(`tier-clock: an event's body, ${key}: on ${on.size} levels of ${all.length}`);
    // The tier moves no class word and no size; the health is its behaviour's own line (the lead's ruling of
    // Dec 10, 2026, en36, which takes the place of reading (a) of Dec 7; the enemies' BodyDef.hpTough; each
    // line by its number in tests/sim/enemies/tier-health.test.ts): the tier's first level of each land.
    let up = 0;
    let asked = 0;
    for (const level of all.filter((l) => l.level === TIER)) {
      const bed = bedOn(level);
      const taught = taughtBodies(data, level);
      const bodies = new Set(EVENT_KINDS.flatMap((kind) => taught.map((_, i) => eventBody(kind, taught, (n) => i % n))));
      for (const b of bodies) {
        const pos = { x: bed.state.rider.pos.x + bed.state.view.w, y: bed.state.rider.pos.y };
        const bear = (word: { tougher?: true }): Enemy => bed.sim.modules.enemies.spawn(bed.state, bed.sim.ctx, { body: b.id, form: 'event', pos, hpMult: NO_GROWTH, hp: null, slot: -1, ...word });
        const plain = bear({});
        const tough = bear({ tougher: true });
        const at = `${level.landCode}.${level.level}: ${b.name}`;
        expect([tough.hpClass, tough.radius, tough.hurtRadius], at).toEqual([plain.hpClass, plain.radius, plain.hurtRadius]);
        const def = bodyDef(data, b.id, 'event');
        expect([plain.maxHp, plain.hp], at).toEqual([def.hp, def.hp]);
        expect([tough.maxHp, tough.hp], at).toEqual([def.hpTough, def.hpTough]);
        expect(def.hpTough, at).toBeGreaterThanOrEqual(def.hp);
        if (def.hpTough > def.hp) up += STEP;
        expect([plain.tougher === true, tough.tougher === true], `${level.landCode}.${level.level}: ${b.name}`).toEqual([false, true]);
        asked += STEP;
      }
    }
    expect(asked).toBeGreaterThan(0);
    // Some body an event brings goes a class up in health: the clause is of something.
    expect(up).toBeGreaterThan(0);
  });

  it('l.719, "only after the first middle fight": on a level after the cap\'s a block\'s further roles are plain until a fight has ended, and tougher from then', { timeout: RIDE_LIMIT_MS }, () => {
    const block = tierPlan(data, route).find((x) => x.after.some((r) => !x.tough.includes(r)))!;
    const later = block.after.find((r) => !block.tough.includes(r))!;
    const { bed, ask } = at(route, block.minute);
    expect(ask(bodyOf(route, later))).toBe('plain');
    expect(ask(bodyOf(route, block.tough[0]!))).toBe('first');
    bed.state.fightsDone.push(bed.state.fightsDone.length);
    expect(ask(bodyOf(route, later))).toBe('first');
    expect(ask(bodyOf(route, block.tough[0]!))).toBe('first');
  });

  it('the pick 10, the gold runner: plain on the level that first meets him, tougher on a level after it from the tier\'s first on, in every block, through another role\'s beat, and never a first showing', { timeout: RIDE_LIMIT_MS }, () => {
    let asked = 0;
    for (const level of all.filter((l) => l.level >= TIER)) {
      const runner = goldRunner(data, level);
      if (runner === null) continue;
      const role = taughtBodies(data, level).find((x) => x.id === runner.id)!.role;
      expect(slotRoles().has(role)).toBe(false);
      const fresh = !learnedRoles(data, level).includes(role);
      for (const minute of profilesByMinute(data, level).map((_, m) => m)) {
        const { bed, ask } = at(level, minute);
        const book: TierBook = { shown: [], until: bed.state.clock.tick + beatTicks(bed) };
        expect(ask(runner.id), `${level.landCode}.${level.level} minute ${minute}`).toBe(fresh ? 'plain' : 'tough');
        expect(ask(runner.id, 'regular', book), `${level.landCode}.${level.level} minute ${minute}`).toBe(fresh ? 'plain' : 'tough');
        expect(ask(runner.id, 'regular', null, true), `${level.landCode}.${level.level} minute ${minute}`).toBe('plain');
        asked += 1;
      }
    }
    expect(asked).toBeGreaterThan(0);
  });

  it('the pick 10, the flock of a Crow Sweep (l.121): plain under the tier\'s first level, tougher from it on a level after the one that first met it', { timeout: RIDE_LIMIT_MS }, () => {
    let tough = 0;
    for (const level of all) {
      const flock = sweepBody(data, level);
      if (flock === null) continue;
      const { ask } = at(level, firstPastPursuit(data, level));
      const want = level.level >= TIER && !flock.first ? 'tough' : 'plain';
      expect(ask(flock.id, 'event'), `${level.landCode}.${level.level}`).toBe(want);
      if (want === 'tough') tough += 1;
    }
    expect(tough).toBeGreaterThan(0);
  });
});

/** An arrival of a ride: a body the director asked for, as the step that bore it left it. */
interface Arrival {
  id: number;
  tick: number;
  minute: number;
  role: string;
  form: EnemyForm;
  tough: boolean;
  /** A lesson's beat ran when the step began. */
  lesson: boolean;
  /** A fight of the level had ended when the step began. */
  fought: boolean;
  /** The roles the bag held as shown when the step began, and its beat's end (0: no book yet). */
  shown: string[];
  until: number;
}

interface Bag { lessonUntil: number; tier?: TierBook }
const bagOf = (state: State): Bag => state.director.own as unknown as Bag;

interface Ride {
  level: LevelData;
  beat: number;
  arrivals: Arrival[];
  /** Bodies whose word changed after their birth. */
  turned: number[];
  /** The bag's book at the ride's end, or null. */
  book: TierBook | null;
  /** The ticks on which the bag's book was written anew, and the book on each. */
  written: { tick: number; book: TierBook }[];
  fights: number;
}

/** The wave second a block of a level starts on: the level's length shared among its blocks (l.651). */
const startS = (level: LevelData, minute: number): number => minute * (level.lengthS / profilesByMinute(data, level).length);

function ride(level: LevelData, toS: number): Ride {
  const bed = bedOn(level, RIDE_SEED);
  const out: Ride = { level, beat: beatTicks(bed), arrivals: [], turned: [], book: null, written: [], fights: 0 };
  const born = new Map<number, boolean>();
  let lessonUntil = bagOf(bed.state).lessonUntil;
  let fought = bed.state.fightsDone.length > 0;
  let book = JSON.stringify(bagOf(bed.state).tier ?? null);
  const each = (state: State, events: SimEvent[]): void => {
    const tick = state.clock.tick;
    const held = JSON.parse(book) as TierBook | null;
    for (const ev of events) {
      if (ev.type !== 'enemySpawned') continue;
      const e = state.enemies.find((x) => x.id === ev.id);
      // A child (a Splitter's, a Summoner's) is no arrival of the director's.
      if (!e || e.parent !== undefined) continue;
      // The word of the body (the contract's Enemy.tougher), read bare.
      const tough = e.tougher === true;
      born.set(e.id, tough);
      out.arrivals.push({ id: e.id, tick, minute: state.clock.minute, role: e.role, form: e.form, tough, lesson: tick < lessonUntil, fought, shown: held?.shown ?? [], until: held?.until ?? 0 });
    }
    for (const e of state.enemies) {
      const was = born.get(e.id);
      if (was !== undefined && (e.tougher === true) !== was && !out.turned.includes(e.id)) out.turned.push(e.id);
    }
    // The reaper: the director's bed holds no rider who thins the field, and a field at its cap takes no
    // arrival more (the first ride of this file stood at the cap from its fourth minute). Each body of the
    // waves and of the events falls when it has stood the beat's own time, so that arrivals come to the end.
    for (const e of mine(state)) {
      if ((e.form !== 'regular' && e.form !== 'event') || tick - e.spawnTick < out.beat) continue;
      bed.sim.modules.enemies.damage(state, bed.sim.ctx, { enemyId: e.id, amount: e.maxHp, weapon: state.meta.start.loadout.starter, crit: false });
    }
    const now = JSON.stringify(bagOf(state).tier ?? null);
    if (now !== book) out.written.push({ tick, book: JSON.parse(now) as TierBook });
    book = now;
    lessonUntil = bagOf(state).lessonUntil;
    fought = state.fightsDone.length > 0;
  };
  bed.toWave(toS, each);
  out.book = bagOf(bed.state).tier ?? null;
  out.fights = bed.state.fightsDone.length;
  return out;
}

/** The roles of an arrival's block that are tougher for it, by the plan and by whether a fight had ended. */
const rolesFor = (r: Ride, a: Arrival): string[] => {
  const block = tierPlan(data, r.level)[a.minute];
  return block === undefined ? [] : a.fought ? block.after : block.tough;
};
/** True for a set of roles that holds two or more: a second stands in it. */
const hasTwo = (roles: Set<string>): boolean => {
  const [, second] = [...roles];
  return second !== undefined;
};
/** The arrivals of the roles of the waves (a slot of the rows names the role), whatever brought them. */
const ofWaves = (r: Ride): Arrival[] => r.arrivals.filter((a) => (a.form === 'regular' || a.form === 'event') && slotRoles().has(a.role));

describe('the director\'s word on each body, in rides of the first land', () => {
  let under: Ride;
  let six: Ride;
  let nine: Ride;
  beforeAll(() => {
    // A whole level of the tier with no rider to thin it takes minutes of the machine: each ride stops where
    // its clauses are met. The level before the tier's: into the block the tier's first level begins with,
    // by the beat's own seconds. The two of the tier: through that block and the one after it, the first
    // middle fight of each between them. The reaper of `ride` keeps the field under its cap.
    under = ride(before, startS(before, firstPastPursuit(data, before)) + data.number('tier_first_beat_s'));
    for (const level of [first, route]) {
      const [, , end] = profilesByMinute(data, level).map((_, m) => m).filter((m) => m >= firstPastPursuit(data, level));
      const r = ride(level, startS(level, end!));
      if (level === first) six = r;
      else nine = r;
    }
  }, LEVEL_RIDE_LIMIT_MS);

  it('l.703: on the level before the tier\'s no body carries the word and the bag holds no book', { timeout: LEVEL_RIDE_LIMIT_MS }, () => {
    expect(under.arrivals.length).toBeGreaterThan(0);
    expect(under.arrivals.filter((a) => a.tough)).toEqual([]);
    expect(under.written).toEqual([]);
    expect(under.book).toBeNull();
  });

  for (const [name, get] of [['the tier\'s first level', () => six], ['a level after the cap\'s', () => nine]] as const) {
    describe(name, () => {
      it('the ride passes a fight of the level, and tougher bodies of the waves arrive in it beside plain ones', { timeout: LEVEL_RIDE_LIMIT_MS }, () => {
        const r = get();
        expect(r.fights).toBeGreaterThan(0);
        expect(ofWaves(r).filter((a) => a.tough).length).toBeGreaterThan(0);
        expect(ofWaves(r).filter((a) => !a.tough).length).toBeGreaterThan(0);
      });

      it('a tougher body of the waves arrives only in a block that holds its role as a tougher one, and in no lesson\'s beat', { timeout: LEVEL_RIDE_LIMIT_MS }, () => {
        const r = get();
        expect(ofWaves(r).filter((a) => a.tough && (!rolesFor(r, a).includes(a.role) || a.lesson))).toEqual([]);
      });

      it('once its tougher form was shown, every arrival of a role in a block that holds it as a tougher one is tougher, outside a lesson\'s beat', { timeout: LEVEL_RIDE_LIMIT_MS }, () => {
        const r = get();
        expect(ofWaves(r).filter((a) => !a.tough && !a.lesson && rolesFor(r, a).includes(a.role) && a.shown.includes(a.role))).toEqual([]);
      });

      it('the pick 8: a role not yet shown arrives plain while the beat of another\'s first showing runs, and is the first showing when none runs', { timeout: LEVEL_RIDE_LIMIT_MS }, () => {
        const r = get();
        // One step may bear several bodies: the book a later body of the step met is the one the earlier wrote.
        const due = ofWaves(r).filter((a) => !a.lesson && rolesFor(r, a).includes(a.role) && !a.shown.includes(a.role));
        const sameStep = (a: Arrival): Arrival[] => r.arrivals.filter((x) => x.tick === a.tick && x.id < a.id && x.tough && x.role !== a.role && !a.shown.includes(x.role));
        expect(due.filter((a) => a.tick < a.until && a.tough)).toEqual([]);
        expect(due.filter((a) => a.tick >= a.until && !a.tough && sameStep(a).length === 0)).toEqual([]);
      });

      it('the pick 8: the first showings of two roles of the waves stand the beat apart or more, and the bag\'s book holds them in their order with the last beat\'s end', { timeout: LEVEL_RIDE_LIMIT_MS }, () => {
        const r = get();
        const firsts: { role: string; tick: number }[] = [];
        for (const a of ofWaves(r)) if (a.tough && !firsts.some((f) => f.role === a.role)) firsts.push({ role: a.role, tick: a.tick });
        firsts.forEach((f, i) => {
          const [, next] = firsts.slice(i);
          if (next) expect(next.tick - f.tick, `${f.role} then ${next.role}`).toBeGreaterThanOrEqual(r.beat);
        });
        const last = [...firsts].pop()!;
        expect(r.book).toEqual({ shown: firsts.map((f) => f.role), until: last.tick + r.beat });
        expect(r.written.map((w) => w.tick)).toEqual(firsts.map((f) => f.tick));
      });

      it('l.643, l.645: a body keeps the tier it came with from its birth to its end', { timeout: LEVEL_RIDE_LIMIT_MS }, () => {
        expect(get().turned).toEqual([]);
      });

      it('no elite, named elite, giant, boss, helper or part the director asks for carries the word', { timeout: LEVEL_RIDE_LIMIT_MS }, () => {
        expect(get().arrivals.filter((a) => a.tough && a.form !== 'regular' && a.form !== 'event')).toEqual([]);
      });
    });
  }

  it('l.717, "keep its introductory form plain": on the tier\'s first level no body of a role new on it is tougher, the gold runner of a land that first meets him there among them', { timeout: LEVEL_RIDE_LIMIT_MS }, () => {
    const learned = learnedRoles(data, first);
    const fresh = six.arrivals.filter((a) => (a.form === 'regular' || a.form === 'event') && !learned.includes(a.role) && taughtBodies(data, first).some((b) => b.role === a.role));
    expect(fresh.length).toBeGreaterThan(0);
    expect(fresh.filter((a) => a.tough)).toEqual([]);
  });

  it('l.717, "From minute 3": on the tier\'s first level no tougher body of the waves arrives before the first block past the opening pursuit rows', { timeout: LEVEL_RIDE_LIMIT_MS }, () => {
    const from = firstPastPursuit(data, first);
    expect(ofWaves(six).filter((a) => a.tough && a.minute < from)).toEqual([]);
    expect(ofWaves(six).some((a) => a.tough && a.minute === from)).toBe(true);
  });

  it('the pick 3: on the tier\'s first level the tougher bodies of a block are of one role', { timeout: LEVEL_RIDE_LIMIT_MS }, () => {
    const byMinute = new Map<number, Set<string>>();
    for (const a of ofWaves(six)) if (a.tough) byMinute.set(a.minute, (byMinute.get(a.minute) ?? new Set()).add(a.role));
    expect([...byMinute.values()].filter(hasTwo).map((roles) => [...roles])).toEqual([]);
    expect(byMinute.size).toBeGreaterThan(0);
  });

  it('l.719: on a level after the cap\'s two roles or more of one block arrive tougher after the first middle fight has ended, and none do before it', { timeout: LEVEL_RIDE_LIMIT_MS }, () => {
    const roles = (fought: boolean): Set<string>[] => {
      const byMinute = new Map<number, Set<string>>();
      for (const a of ofWaves(nine)) if (a.tough && a.fought === fought) byMinute.set(a.minute, (byMinute.get(a.minute) ?? new Set()).add(a.role));
      return [...byMinute.values()];
    };
    expect(roles(true).some(hasTwo)).toBe(true);
    expect(roles(false).length).toBeGreaterThan(0);
    expect(roles(false).filter(hasTwo).map((s) => [...s])).toEqual([]);
  });

  it('the pick 10: on a level after the cap\'s every gold runner is tougher', { timeout: LEVEL_RIDE_LIMIT_MS }, () => {
    const runner = goldRunner(data, route)!;
    const role = taughtBodies(data, route).find((b) => b.id === runner.id)!.role;
    const runs = nine.arrivals.filter((a) => a.role === role && !a.lesson);
    expect(runs.length).toBeGreaterThan(0);
    expect(runs.filter((a) => !a.tough)).toEqual([]);
  });
});
