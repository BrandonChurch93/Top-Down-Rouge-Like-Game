// THE WARLORD'S CALL TO ARMS HAS A SEAM FOR WHO STEPS OUT AT A MARK (asked by the team of Land 4, Dec 9,
// 2026, 5:21 PM MT; the keeper's row O2379: the Sand-Khan's Outriders are not all Jackal Raiders).
// game-plan/boss-cards/LA4-scorched-wastes.md l.148, the Outrider Summons (W1): "two linked Jackal Outriders
// and up to two regular guards (Sand Skitterer or Sandstone Golem, cap 6) burst out at the V-fork marks";
// l.157: "Each arm delivers one named Jackal Outrider (a Jackal Raider ...) plus one regular guard within
// `boss_helper_cap` = 6."
// The kit's call (game-plan/ENEMIES-bosses.md l.105: "Warlord, two each of its Swarmer, Pack Flanker and
// Heavy. When fewer than the cap are called, one of each kind comes before a second of any, in the order
// Swarmer, Pack Flanker, Heavy", a rule for "where a land card does not name a boss's helpers"; l.107, the
// cap; l.492, "up to four guards step in through the ring wall at the marks") chose every guard by that
// order alone: a land's signature could lay the marks (WarlordSeams.marksOf) and could not say who comes
// at them. The shared role takes no land's `if` (the boss builder's rule): it asks a seam.
//
// What is held here, in the role alone:
//  1. `guardAt` is asked at the strike of a Call to Arms, on the tick the guards step in, once for each
//     entry mark of the call in the marks' order, with the mark's place and its number from nought.
//  2. An answer of null at every mark leaves the kit's rule: the same guards at the same marks.
//  3. The behaviour it names steps out at that mark, and stands in the role's bag under that word; a mark it
//     answers null for takes the kit's rule, which counts the guards the land named.
//  4. A kind the land names is not held to the kit's even share of the cap (l.105's "two each" is the rule
//     for helpers no land card names); the cap holds (l.107), and with no room it is not asked.
//  5. A kind it names that the land has no body of leaves its mark empty: the kit's rule does not fill it.
//  6. The marks a land lays by `marksOf` are asked in the order it laid them, so the cap, where it is short,
//     takes the last of them first.
//  7. A signature that answers no `guardAt` rides as the kit alone: the same asks of the frame on the same
//     ticks.
// Every number of the game is read by its name from the data or the kit; the counts of loops and the words
// a test answers with are the test's own.
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file, in milliseconds: a named number of the file's own (the lead's
// rule 1 of Dec 4, 2026, 1:22 AM MT: no test stands on vitest's own 5,000). Its ground: each test rides the
// role's fixture for a loop or a few, seconds alone, and a whole run on two cores has made a file many times
// slower. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });
import { bossHelperCap } from '../../../src/data/index';
import type { Enemy, Vec } from '../../../src/sim/contract/index';
import type { Frame, Role } from '../../../src/sim/boss/role';
import { warlord, warlordOwn } from '../../../src/sim/boss/warlord';
import type { WarlordKit, WarlordSeams } from '../../../src/sim/boss/warlord';
import { fightOf, loopOf, rideTo, roleFixture, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';

type F = RoleFixture<WarlordKit>;

/** Counts of the tests, no number of the game. */
const NONE = 0;
const ONE = 1;
/** The loops a ride goes on after the cap is full, and the loops of the twin ride: counts of the test's own. */
const LOOPS = 2;
/** The roster's words of the kit's three guards (ENEMIES-bosses.md l.105), in the rule's order. */
const SWARMER = 'Swarmer';
const FLANKER = 'Pack Flanker';
const HEAVY = 'Heavy Shieldbearer';
/** A word no roster carries: a test's own. */
const NOBODY = 'a test\'s word of no behaviour';

const CAP = bossHelperCap('Warlord');
const own = (f: F) => warlordOwn(f.fight);
const middle = (f: F): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y });
const helpersOf = (f: F): Enemy[] => f.state.enemies.filter((e) => e.form === 'helper' && !e.gone);
const far = (a: Vec, b: Vec): number => Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y));

/** What a test's `guardAt` was asked. */
interface Asked {
  tick: number;
  mark: Vec;
  nth: number;
  /** The helpers that stood when it was asked. */
  stood: number;
  /** The role's phase and attack when it was asked. */
  phase: string;
  attack: string;
}

/** A seam that writes down what it is asked; `answer` is what it says. */
function listening(answer: (asked: Asked) => string | null = () => null): { seams: WarlordSeams; asked: Asked[] } {
  const asked: Asked[] = [];
  const seams: WarlordSeams = {
    guardAt(state, _ctx, fight, _body, mark, nth) {
      const bag = warlordOwn(fight);
      const a: Asked = { tick: state.clock.tick, mark: { ...mark }, nth, stood: state.enemies.filter((e) => e.form === 'helper' && !e.gone).length, phase: bag.phase, attack: bag.attack };
      asked.push(a);
      return answer(a);
    },
  };
  return { seams, asked };
}

/**
 * The Warlord with the seams a test hands it (none: the kit alone). The rider stands in the ring's middle:
 * every entry mark of the wall is farther from him than the card's clearance, so all of them stand.
 */
const fixture = (seams?: WarlordSeams): F => {
  const f: F = roleFixture(
    (frame: Frame): Role<WarlordKit> => warlord(frame, seams ? [{ land: fightOf('Warlord', false).land, role: 'Warlord', name: 'a test', key: 'test', seams }] : []),
    'Warlord', false,
  );
  rideTo(f, middle(f));
  return f;
};

/** Ride until the guards of the next Call to Arms have stepped in: the first tick of its recovery. */
function nextCall(f: F): void {
  const inCall = (): boolean => loopOf(f).attack === 'call' && loopOf(f).phase === 'recovery';
  until(f, () => !inCall(), 'the end of the recovery of a Call to Arms');
  until(f, inCall, 'the recovery of a Call to Arms');
}

/** The kinds of the role's guards, in the order they were born. */
const kinds = (f: F): string[] => own(f).guards.map((g) => g.kind);
/** The body of a guard of the role's bag. */
const bodyOf = (f: F, id: number): Enemy => {
  const e = f.state.enemies.find((x) => x.id === id);
  if (!e) throw new Error(`no body ${id}`);
  return e;
};
/** The place among a call's marks a guard stands nearest. */
const markOf = (marks: readonly Vec[], e: Enemy): number => {
  let best = NONE;
  for (let i = NONE; i < marks.length; i++) if (far(marks[i]!, e.pos) < far(marks[best]!, e.pos)) best = i;
  return best;
};

describe('the Warlord\'s Call to Arms asks a seam who steps out at a mark (LA4-scorched-wastes.md l.148, l.157; ENEMIES-bosses.md l.105, l.107, l.492)', () => {
  it('`guardAt` is asked on the tick the guards step in, once for each entry mark in the marks\' order, with the mark and its number from nought', () => {
    const l = listening();
    const f = fixture(l.seams);
    nextCall(f);
    const marks = own(f).marks;
    // The kit's first call: as many marks as the card lays, and room for a guard at each.
    expect(marks).toHaveLength(f.kit.call.marks);
    expect(Math.min(f.kit.call.guards, CAP)).toBeGreaterThanOrEqual(marks.length);
    expect(l.asked.map((a) => a.nth)).toEqual(marks.map((_, i) => i));
    expect(l.asked.map((a) => a.mark)).toEqual(marks.map((m) => ({ x: m.x, y: m.y })));
    // On the tick of the strike: the tick the role's recovery begins (the strike has no time of its own, l.492).
    for (const a of l.asked) expect(a.tick).toBe(loopOf(f).from);
    for (const a of l.asked) expect(a.attack).toBe('call');
    // Asked before the guard of its mark is born: one more stands at each asking.
    expect(l.asked.map((a) => a.stood)).toEqual(marks.map((_, i) => i));
  });

  it('an answer of null at every mark leaves the kit\'s rule: the same guards of the same kinds at the same marks as the kit alone', () => {
    const twin = fixture();
    nextCall(twin);
    const l = listening();
    const f = fixture(l.seams);
    nextCall(f);
    expect(l.asked.length).toBeGreaterThan(NONE);
    expect(kinds(f)).toEqual(kinds(twin));
    expect(f.calls.helpers).toEqual(twin.calls.helpers);
    // The kit's rule itself (l.105): one of each kind before a second of any, in the order of the rule.
    expect(kinds(twin).slice(NONE, f.kit.guards.length)).toEqual([SWARMER, FLANKER, HEAVY]);
  });

  it('the behaviour it names steps out at that mark and stands in the bag under that word; a mark answered null takes the kit\'s rule, which counts the named guards', () => {
    // The land's body of each kind, as the kit alone brings them.
    const twin = fixture();
    nextCall(twin);
    const bodyOfKind = new Map(own(twin).guards.map((g) => [g.kind, bodyOf(twin, g.id).body] as const));
    expect(bodyOfKind.get(FLANKER)).toBeDefined();
    // Two arms' Outriders first, then the kit's rule: the form of the card's line (LA4 l.148, l.157).
    const NAMED = 2;
    const l = listening((a) => (a.nth < NAMED ? FLANKER : null));
    const f = fixture(l.seams);
    nextCall(f);
    const marks = own(f).marks;
    const guards = own(f).guards;
    expect(guards.length).toBe(marks.length);
    expect(kinds(f).slice(NONE, NAMED)).toEqual([FLANKER, FLANKER]);
    for (let i = NONE; i < NAMED; i++) {
      const e = bodyOf(f, guards[i]!.id);
      expect(e.body).toBe(bodyOfKind.get(FLANKER));
      expect(e.form).toBe('helper');
      expect(markOf(marks, e), `the guard named for mark ${i} stands at it`).toBe(i);
    }
    // The rest by the kit's rule, the Pack Flankers counted: the kinds the bag holds fewest of, in the rule's order.
    expect(kinds(f).slice(NAMED)).toEqual([SWARMER, HEAVY]);
    // What the frame was asked for, in order: the named kind at the named marks, the rule's at the others.
    expect(f.calls.helpers).toEqual([FLANKER, FLANKER, SWARMER, HEAVY].map((behaviour, i) => ({ behaviour, mark: { x: marks[i]!.x, y: marks[i]!.y } })));
  });

  it('a kind the land names is not held to the kit\'s even share; the cap holds, and with no room the seam is not asked', () => {
    const l = listening(() => FLANKER);
    const f = fixture(l.seams);
    // The kit's even share of the cap is under a call's count: a call of one kind alone goes past it.
    expect(f.kit.perGuard).toBeLessThan(f.kit.call.guards);
    nextCall(f);
    expect(kinds(f)).toEqual(Array.from({ length: Math.min(f.kit.call.guards, f.kit.call.marks) }, () => FLANKER));
    expect(kinds(f).length).toBeGreaterThan(f.kit.perGuard);
    // Call after call until the cap is full: never over it, and each call asked only while there was room.
    until(f, () => helpersOf(f).length >= CAP, 'the cap of helpers full');
    expect(helpersOf(f)).toHaveLength(CAP);
    expect(kinds(f)).toEqual(Array.from({ length: CAP }, () => FLANKER));
    for (const a of l.asked) expect(a.stood, 'asked only where a guard can still be born').toBeLessThan(CAP);
    expect(l.asked).toHaveLength(CAP);
    // The cap full and no guard falling: loops go by, the seam is not asked again and nobody is born.
    const loop = loopOf(f).loop;
    until(f, () => loopOf(f).loop >= loop + LOOPS, 'two loops more');
    expect(l.asked).toHaveLength(CAP);
    expect(helpersOf(f)).toHaveLength(CAP);
  });

  it('a kind it names that the land has no body of leaves its mark empty: the kit\'s rule does not fill it', () => {
    const l = listening((a) => (a.nth === NONE ? NOBODY : null));
    const f = fixture(l.seams);
    nextCall(f);
    const marks = own(f).marks;
    // Asked at every mark; nobody at the first; the kit's rule at the others, from its first kind.
    expect(l.asked.map((a) => a.nth)).toEqual(marks.map((_, i) => i));
    expect(kinds(f)).toEqual([SWARMER, FLANKER, HEAVY].slice(NONE, marks.length - ONE));
    expect(helpersOf(f).map((e) => markOf(marks, e))).toEqual(marks.map((_, i) => i).slice(ONE));
    // The frame was asked for the named word at that mark once, and for no other kind there.
    expect(f.calls.helpers.filter((h) => far(h.mark, marks[NONE]!) === NONE).map((h) => h.behaviour)).toEqual([NOBODY]);
  });

  it('the marks a land lays by `marksOf` are asked in the order it laid them; where the cap is short the last of them go without', () => {
    // A land's own marks: the kit's count of them on the ring wall, from the far side round, in the test's own order.
    let laid: Vec[] = [];
    const l = listening(() => FLANKER);
    const f = fixture({
      ...l.seams,
      marksOf: (_s, _c, fight) => {
        const ring = fight.ring!;
        const all: Vec[] = [{ x: ring.x - ring.r, y: ring.y }, { x: ring.x, y: ring.y - ring.r }, { x: ring.x + ring.r, y: ring.y }, { x: ring.x, y: ring.y + ring.r }];
        laid = all;
        return { marks: all, neutral: [], trailS: NONE };
      },
    });
    nextCall(f);
    expect(laid.length).toBeGreaterThan(NONE);
    expect(l.asked.map((a) => a.mark)).toEqual(laid);
    expect(l.asked.map((a) => a.nth)).toEqual(laid.map((_, i) => i));
    // The next call: the cap leaves room for fewer than the marks, and the first marks are the ones asked.
    const before = l.asked.length;
    const room = CAP - helpersOf(f).length;
    expect(room).toBeGreaterThan(NONE);
    expect(room).toBeLessThan(laid.length);
    nextCall(f);
    expect(l.asked.slice(before).map((a) => a.mark)).toEqual(laid.slice(NONE, room));
    expect(helpersOf(f)).toHaveLength(CAP);
  });

  it('a signature that answers no `guardAt` rides as the kit alone: the same asks of the frame on the same ticks for loops', () => {
    const ride = (f: F): { tick: number; asked: number; guards: string[]; phase: string; attack: string }[] => {
      const log: { tick: number; asked: number; guards: string[]; phase: string; attack: string }[] = [];
      const loop = loopOf(f).loop;
      until(f, () => {
        log.push({ tick: f.state.clock.tick, asked: f.calls.helpers.length, guards: kinds(f), phase: loopOf(f).phase, attack: loopOf(f).attack });
        return loopOf(f).loop >= loop + LOOPS;
      }, 'the loops of the twin ride');
      return log;
    };
    const twin = fixture();
    const f = fixture({});
    const a = ride(twin);
    const b = ride(f);
    expect(b).toEqual(a);
    expect(f.calls.helpers).toEqual(twin.calls.helpers);
    expect(f.calls.helpers.length).toBeGreaterThan(NONE);
  });
});
