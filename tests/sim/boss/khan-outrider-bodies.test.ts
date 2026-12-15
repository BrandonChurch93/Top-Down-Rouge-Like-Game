// THE SAND-KHAN'S OUTRIDERS ARE JACKAL RAIDERS, AND THE GUARDS BESIDE THEM ARE NOT (the keeper's row O2379,
// found by the team of Land 4 on Dec 9, 2026; ruled to the boss roles' builder by the lead's br202 (4) of
// Dec 11, 2026, 3:50 PM MT: "A failing test first, one head").
//
// The plan, game-plan/boss-cards/LA4-scorched-wastes.md:
//   l.148, the Outrider Summons (W1), its strike: "thrusts khopesh forward as two linked Jackal Outriders and
//          up to two regular guards (Sand Skitterer or Sandstone Golem, cap 6) burst out at the V-fork marks
//          (no damage)";
//   l.157, the signature's Sees: "Each arm delivers one named **Jackal Outrider** (a Jackal Raider carrying a
//          small bronze pennant linked to the Khan's sun-disc standard by a thin, harmless gold tether-ribbon
//          that sags between them) plus one regular guard within `boss_helper_cap` = 6."
// The kit's own rule, game-plan/ENEMIES-bosses.md l.105: "Warlord, two each of its Swarmer, Pack Flanker and
// Heavy. When fewer than the cap are called, one of each kind comes before a second of any, in the order
// Swarmer, Pack Flanker, Heavy", a rule for "where a land card does not name a boss's helpers"; l.107, the cap.
//
// THE FAULT: the role chose every guard of a call by the kit's rule, and the signature named as Outrider the
// first guard that came by each arm, whatever its body (src/sim/boss/warlord-la4.ts, tick). So the body that
// carries the pennant, the one a player is told to burst down (l.159 "burst that tethered Outrider down"),
// was a Sand Skitterer or a Sandstone Golem as often as a Jackal Raider, and a Jackal Raider came as a
// regular guard.
// THE COUNT FIRST (STATED, a probe of Dec 11, 2026, 4:07 to 4:10 PM MT, never committed): the Khan's four
// fights of the data, each ridden for twenty seeds bare and twenty armed, 160 rides of the real loop: of
// 1,178 calls that named Outriders, 1,174 named one that was no Jackal Raider (2,298 Outriders: 964 Jackal
// Raiders, 1,170 Sand Skitterers, 164 Sandstone Golems), and in 671 a Jackal Raider came as a regular guard.
//
// WHAT IS HELD HERE:
//  1. the first call: by each arm one Outrider, a Jackal Raider, and one regular guard, a Sand Skitterer or a
//     Sandstone Golem (l.148, l.157), in both forms;
//  2. a second call while the first's four stand: the cap leaves room for two (l.107), and both are
//     Outriders, Jackal Raiders: the land names who comes, the kit's even share does not hold them (l.105);
//  3. call after call with the Outriders felled between: every Outrider a Jackal Raider, never a Jackal
//     Raider as a regular guard, and the regular guard is of the two the one fewer stand of, the Sand
//     Skitterer first where they stand even (the kit's order, l.105);
//  4. a fork of one arm while two Sand Skitterers and two Sandstone Golems stand: its one Outrider and one
//     regular guard, no second Jackal Raider (the case in which the kit's rule alone names a Pack Flanker);
//  5. the cap short by one: the one guard that comes is an Outrider, a Jackal Raider;
//  6. no fork laid (the kit's own marks stand): asked as the role asks, the first two marks are the
//     Outriders', the rest the regular guards';
//  7. on the real loop, on every level of the data that holds the Khan's fight, for seeds of the test's own,
//     the knight bare and armed: every Outrider is a Jackal Raider and every guard beside them is not.
// The same clauses on one ride of the real loop stand in the Land 4 team's own file,
// tests/lands/la4/sandkhan-outriders.test.ts, as the expected fail D4 until the cure.
//
// No number of the game is typed: the bodies are named by the plan's words, the cap and the call's counts are
// the kit's and the data's; the counts of calls and seeds are the test's own.
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMITS of this file, in milliseconds, named numbers of its own (the lead's rule 1 of Dec 4, 2026,
// 1:22 AM MT: at least 240,000 for a test that rides the real loop; none stands on vitest's own 5,000). The
// tests of the role's fixture ride a few loops; a loaded whole run has made such files many times slower.
const FIXTURE_MS = 120_000;
const REAL_RIDE_MS = 300_000;
vi.setConfig({ testTimeout: FIXTURE_MS });
import { levels } from '../../../src/data/index';
import type { Enemy, Vec } from '../../../src/sim/contract/index';
import { warlord, warlordOwn } from '../../../src/sim/boss/warlord';
import type { WarlordKit } from '../../../src/sim/boss/warlord';
import { OUTRIDER_FORK_KEY, forkOwn, outriderFork } from '../../../src/sim/boss/warlord-la4';
import { rosterBody } from '../../../src/sim/enemies/bodies';
import { buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { LevelId } from '../../../src/sim/index';
import { bodyOfBehaviour } from './helpers';
import { rideTo, roleFixture, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';

type F = RoleFixture<WarlordKit>;

/** Counts of the tests, no number of the game. */
const NONE = 0;
const ONE = 1;
/** The Wastes. */
const LAND = outriderFork().land;
/** The fight's card, by its shown name (LA4-scorched-wastes.md l.138). */
const KHAN = 'Sand-Khan of the Jackals';
/** The body of an Outrider (l.157 "a Jackal Raider carrying a small bronze pennant"). */
const OUTRIDER = 'Jackal Raider';
/** The bodies of the regular guards, in the card's order (l.148 "Sand Skitterer or Sandstone Golem"). */
const REGULARS: readonly string[] = ['Sand Skitterer', 'Sandstone Golem'];
/** The fork's arms (l.157 "left and right of the Khan"). */
const ARMS = ['left', 'right'].length;
/** What an arm delivers (l.157 "one named Jackal Outrider ... plus one regular guard"). */
const AN_ARM_BRINGS = ['an Outrider', 'a regular guard'].length;

const far = (a: Vec, b: Vec): number => Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y));

/** The Khan: the Warlord's role with the Wastes' signature; the rider at the ring's middle. */
function khan(strong = false): F {
  const f: F = roleFixture((frame) => warlord(frame, [outriderFork()]), 'Warlord', strong, LAND);
  f.answer = () => true;
  rideTo(f, { x: f.fight.ring!.x, y: f.fight.ring!.y });
  return f;
}
const bag = (f: F) => warlordOwn(f.fight);
const bodyOf = (f: F, id: number): Enemy => {
  const e = f.state.enemies.find((x) => x.id === id);
  if (!e) throw new Error(`no body ${id}`);
  return e;
};
const nameOf = (f: F, id: number): string => rosterBody(f.ctx.data, bodyOf(f, id).body).name;
/** The guards of the role's bag by their bodies' names. */
const standing = (f: F): string[] => bag(f).guards.map((g) => nameOf(f, g.id));
/** A guard falls to the rider. */
function fells(f: F, id: number): void {
  bodyOf(f, id).hp = NONE;
  bodyOf(f, id).gone = true;
}

/** What one call brought, read on the first tick the signature holds its Outriders. */
interface Call {
  /** The arms of the fork as it was laid at the call's lock. */
  arms: number[];
  /** The entry marks the role kept at the lock. */
  marks: Vec[];
  /** The guards that stood in the bag when the call locked, by their bodies' names. */
  before: string[];
  /** The guards the call brought, in the order they were born, by their bodies' names. */
  came: string[];
  /** The Outriders of the fork: their bodies' names, their ids and the arm each came by. */
  riders: { id: number; name: string; arm: number }[];
  /** The call's other guards: their bodies' names. */
  guards: string[];
}

/**
 * The Khan's next Call to Arms, played by the role from its lock to the first tick the signature has seen
 * its guards. `atLock`: a test's hand on the tick of the lock, after the role has asked for the fork's marks.
 */
function nextCall(f: F, atLock?: () => void): Call {
  const inTell = (): boolean => bag(f).attack === 'call' && bag(f).phase === 'tell';
  until(f, () => !inTell(), 'the end of the tell of a Call to Arms');
  until(f, inTell, 'the lock of a Call to Arms');
  atLock?.();
  const arms = forkOwn(f.fight).fork.map((m) => m.arm);
  const marks = bag(f).marks.map((m) => ({ x: m.x, y: m.y }));
  const had = bag(f).guards.map((g) => g.id);
  const before = standing(f);
  const from = forkOwn(f.fight).from;
  until(f, () => forkOwn(f.fight).from !== from, 'the signature sees the call\'s guards');
  const own = forkOwn(f.fight);
  const came = bag(f).guards.map((g) => g.id).filter((id) => !had.includes(id));
  return {
    arms,
    marks,
    before,
    came: came.map((id) => nameOf(f, id)),
    riders: own.riders.map((id) => ({ id, name: nameOf(f, id), arm: own.flank.find((g) => g.id === id)?.arm ?? -ONE })),
    guards: came.filter((id) => !own.riders.includes(id)).map((id) => nameOf(f, id)),
  };
}

/** How many guards a call may bring: the card's count, no more than the cap leaves room for (l.492, l.107). */
const roomOf = (f: F, c: Call): number => Math.min(f.kit.call.guards, f.kit.helperCap - c.before.length, c.marks.length);

/**
 * The regular guards a call brings after its Outriders, by the rule held here: of the two the one fewer stand
 * of, the first of the card's order where they stand even.
 */
function regularsFor(before: readonly string[], count: number): string[] {
  const have = REGULARS.map((name) => before.filter((b) => b === name).length);
  const out: string[] = [];
  for (let i = NONE; i < count; i++) {
    let pick = NONE;
    for (let k = NONE; k < REGULARS.length; k++) if (have[k]! < have[pick]!) pick = k;
    have[pick]! += ONE;
    out.push(REGULARS[pick]!);
  }
  return out;
}

/** What a call of a whole fork must have brought, by the card. */
function expectByTheCard(f: F, c: Call, what: string): void {
  const says = `${what}: arms [${c.arms}], before [${c.before}], came [${c.came}], Outriders [${c.riders.map((r) => r.name)}]`;
  expect(c.arms.length, says).toBeGreaterThan(NONE);
  expect(c.marks.length, says).toBe(c.arms.length * AN_ARM_BRINGS);
  const room = roomOf(f, c);
  const outriders = Math.min(room, c.arms.length);
  expect(c.came.length, says).toBe(room);
  // The Outriders: one by each arm while the cap leaves room, each a Jackal Raider.
  expect(c.riders.map((r) => r.name), says).toEqual(Array.from({ length: outriders }, () => OUTRIDER));
  expect(c.riders.map((r) => r.arm), says).toEqual(c.arms.slice(NONE, outriders));
  // The guards beside them: regular guards, never a Jackal Raider.
  expect(c.guards, says).toEqual(regularsFor(c.before, room - outriders));
}

describe('the Sand-Khan\'s Outrider Summons brings its Outriders as Jackal Raiders (LA4-scorched-wastes.md l.148, l.157; the keeper\'s row O2379)', () => {
  it('the first call: by each arm one Outrider, a Jackal Raider, and one regular guard, a Sand Skitterer or a Sandstone Golem, in both forms', () => {
    for (const strong of [false, true]) {
      const f = khan(strong);
      const c = nextCall(f);
      expect(c.arms).toHaveLength(ARMS);
      expectByTheCard(f, c, `the first call${strong ? ', the stronger form' : ''}`);
      expect(c.came).toEqual([OUTRIDER, OUTRIDER, ...REGULARS]);
      // Each of them stands at the mark of its arm: an Outrider and a regular guard by each.
      const fork = c.marks.slice(NONE, ARMS);
      const arms = bag(f).guards.map((g) => {
        const here = bodyOf(f, g.id).pos;
        return far(here, fork[NONE]!) <= far(here, fork[ONE]!) ? NONE : ONE;
      });
      expect(arms).toEqual([NONE, ONE, NONE, ONE]);
    }
  });

  it('a second call while the first\'s four stand: the cap leaves room for two, and both are Outriders, Jackal Raiders', () => {
    const f = khan();
    const first = nextCall(f);
    expectByTheCard(f, first, 'the first call');
    const second = nextCall(f);
    expect(second.before).toHaveLength(first.came.length);
    expect(roomOf(f, second)).toBe(f.kit.helperCap - first.came.length);
    expectByTheCard(f, second, 'the second call');
    expect(second.guards).toEqual([]);
    // The new fork takes the old one's place: its Outriders are the two that just came.
    for (const r of second.riders) expect(first.riders.map((x) => x.id)).not.toContain(r.id);
    expect(standing(f).length).toBeLessThanOrEqual(f.kit.helperCap);
  });

  it('call after call with the Outriders felled between: every Outrider a Jackal Raider, no Jackal Raider a regular guard, the regular guard of the two the one fewer stand of', () => {
    const CALLS = 5;
    const f = khan();
    for (let n = NONE; n < CALLS; n++) {
      const c = nextCall(f);
      expectByTheCard(f, c, `call ${n + ONE}`);
      expect(c.guards).not.toContain(OUTRIDER);
      for (const r of c.riders) fells(f, r.id);
      // The cap is never left: the regular guards stand on, the Outriders come anew.
      expect(standing(f).length).toBeLessThanOrEqual(f.kit.helperCap);
    }
    // After the calls only regular guards stand: every Jackal Raider that came was an Outrider and fell as one.
    tick(f);
    expect(standing(f).filter((name) => name === OUTRIDER)).toEqual([]);
  });

  it('a fork of one arm while two Sand Skitterers and two Sandstone Golems stand: its one Outrider and one regular guard, no second Jackal Raider', () => {
    const f = khan();
    // Two calls, the Outriders of each felled: two of each regular guard stand, as many as the kit's even share.
    for (const what of ['the first call', 'the second call']) {
      const c = nextCall(f);
      expectByTheCard(f, c, what);
      for (const r of c.riders) fells(f, r.id);
    }
    tick(f);
    expect(standing(f).sort()).toEqual([...REGULARS, ...REGULARS].sort());
    // The third call's fork, cut by the test's hand at its lock to its first arm, as the signature lays a
    // fork whose other arm is not clear of the rider (warlord-la4.ts, marksOf: the one mark, given twice).
    const c = nextCall(f, () => {
      const own = forkOwn(f.fight);
      expect(own.fork).toHaveLength(ARMS);
      own.fork = own.fork.slice(NONE, ONE);
      const mark = bag(f).marks[NONE]!;
      bag(f).marks = [{ x: mark.x, y: mark.y }, { x: mark.x, y: mark.y }];
    });
    expect(c.arms).toHaveLength(ONE);
    expectByTheCard(f, c, 'the call of one arm');
    expect(c.came).toEqual([OUTRIDER, REGULARS[NONE]]);
  });

  it('the cap short by one: the one guard that comes is an Outrider, a Jackal Raider, by the first arm laid', () => {
    const f = khan();
    const first = nextCall(f);
    const second = nextCall(f);
    expect(standing(f)).toHaveLength(f.kit.helperCap);
    // One regular guard falls: the cap leaves room for one.
    const regular = bag(f).guards.find((g) => REGULARS.includes(nameOf(f, g.id)));
    expect(regular, `the first call brought [${first.came}], the second [${second.came}]`).toBeDefined();
    fells(f, regular!.id);
    const c = nextCall(f);
    expect(roomOf(f, c)).toBe(ONE);
    expectByTheCard(f, c, 'the call into a cap short by one');
    expect(c.came).toEqual([OUTRIDER]);
  });

  it('no fork laid, the kit\'s own marks stand: asked as the role asks, the first two marks are the Outriders\', the rest the regular guards\'', () => {
    const f = khan();
    const seams = outriderFork().seams;
    expect(seams.guardAt, 'the signature answers who steps out at a mark').toBeDefined();
    const own = forkOwn(f.fight);
    expect(own.fork).toEqual([]);
    // Four marks of the test's own on the ring wall, a quarter of the round apart: no place of the game.
    const ring = f.fight.ring!;
    const marks: Vec[] = [
      { x: ring.x + ring.r, y: ring.y },
      { x: ring.x, y: ring.y + ring.r },
      { x: ring.x - ring.r, y: ring.y },
      { x: ring.x, y: ring.y - ring.r },
    ];
    const names: string[] = [];
    marks.forEach((mark, nth) => {
      const kind = seams.guardAt!(f.state, f.ctx, f.fight, f.body, mark, nth);
      expect(kind, `mark ${nth}`).not.toBeNull();
      // The guard steps out as the role lays it: born at the mark, in the bag under the word named.
      const guard = f.ctx.modules.enemies.spawn(f.state, f.ctx, { body: bodyOfBehaviour(LAND, kind!), form: 'helper', pos: { ...mark }, hpMult: ONE, hp: null, slot: -ONE });
      bag(f).guards.push({ id: guard!.id, kind: kind! });
      names.push(nameOf(f, guard!.id));
    });
    expect(names).toEqual([OUTRIDER, OUTRIDER, ...REGULARS]);
    // The signature sees them: with no fork laid its Outriders are the two Jackal Raiders.
    seams.tick!(f.state, f.ctx, f.fight, f.body);
    expect(forkOwn(f.fight).riders.map((id) => nameOf(f, id))).toEqual([OUTRIDER, OUTRIDER]);
  });
});

describe('the Sand-Khan\'s Outriders on the real loop (the way of tests/lands/la4/sandkhan-outriders.test.ts, on every level of the Khan and for seeds)', () => {
  const data = buildData();
  /** The seeds of a level: whole numbers of the test's own. */
  const SEEDS = [20261211, 20261212, 20261213];
  /** The length of a ride from the fight's first tick, in seconds, and the warnings it may wait: the test's own. */
  const SPAN_S = 60;
  const WARNINGS = 4;

  /** Every level of the data that holds the Khan's fight, with the fight's place. */
  function fightsOf(card: string): { id: LevelId; fight: number }[] {
    const out: { id: LevelId; fight: number }[] = [];
    for (const land of levels) {
      for (const lv of land.levels) {
        const fight = lv.fights.findIndex((x) => x.cardName === card);
        if (fight >= NONE) out.push({ id: `LA${land.number}.${lv.level}` as LevelId, fight });
      }
    }
    return out;
  }

  /** One ride: the calls of the fight, each with the bodies of its Outriders and of its other guards. */
  function ride(level: { id: LevelId; fight: number }, seed: number, armed: boolean): { riders: string[]; guards: string[] }[] {
    const row = data.level(level.id);
    const modules = buildModules();
    const sim = createSim({ ...firstRideStart(data), level: level.id, firstRun: false }, seed, 'computer', modules);
    const { state, ctx } = sim;
    if (!armed) {
      state.build.weapons = [];
      modules.weapons.rebuild(state, ctx);
    }
    state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < level.fight);
    state.clock.wave = ctx.ticks(row.fights[level.fight]!.atS) - ONE;
    const span = ctx.ticks(SPAN_S);
    const cap = WARNINGS * ctx.ticks(data.number('boss_warning_s')) + span;
    const nameOf = (id: number): string => {
      const e = state.enemies.find((x) => x.id === id);
      return e ? rosterBody(ctx.data, e.body).name : `no body ${id}`;
    };
    const calls: { riders: string[]; guards: string[] }[] = [];
    let last = -ONE;
    let fought = NONE;
    for (let i = NONE; i < cap && fought < span; i++) {
      state.rider.hp = state.rider.maxHp;
      sim.step([]);
      const fight = state.boss;
      if (fight === null || fight.stage !== 'fight') {
        if (fought > NONE) break;
        continue;
      }
      fought += ONE;
      if (fight.own[OUTRIDER_FORK_KEY] === undefined) continue;
      const own = forkOwn(fight);
      if (own.from === last || own.riders.length === NONE) continue;
      last = own.from;
      calls.push({
        riders: own.riders.map(nameOf),
        guards: own.flank.map((g) => g.id).filter((id) => !own.riders.includes(id)).map(nameOf),
      });
    }
    return calls;
  }

  it('every Outrider of a call is a Jackal Raider and every guard beside them a Sand Skitterer or a Sandstone Golem: every level of the Khan, three seeds, the knight bare and armed', () => {
    const found = fightsOf(KHAN);
    expect(found.length).toBeGreaterThan(NONE);
    const wrong: string[] = [];
    let calls = NONE;
    for (const level of found) {
      for (const armed of [false, true]) {
        for (const seed of SEEDS) {
          const rode = ride(level, seed, armed);
          const where = `${level.id}, seed ${seed}, the knight ${armed ? 'armed' : 'bare'}`;
          expect(rode.length, `${where}: the Khan called`).toBeGreaterThan(NONE);
          rode.forEach((c, n) => {
            calls += ONE;
            const ok = c.riders.every((name) => name === OUTRIDER) && c.guards.every((name) => REGULARS.includes(name));
            if (!ok) wrong.push(`${where}, call ${n + ONE}: Outriders [${c.riders.join(', ')}], guards [${c.guards.join(', ')}]`);
          });
        }
      }
    }
    expect(wrong, `${wrong.length} of ${calls} calls`).toEqual([]);
  }, REAL_RIDE_MS);
});
