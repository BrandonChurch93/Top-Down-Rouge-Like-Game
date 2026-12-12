// Who shows a copy in the land's fights, on the real loop: the Horse-Thief's hounds and the Giant Gloam
// Hound, and no boss ever a copy of itself
// (game-plan/boss-cards/LA7-gloaming-glade.md l.31: "The lords are not repeated: no boss here makes copies
// of itself with one true mark (the Gloaming Queen's Mirror Court and reflected queen)"; l.271, the decision
// record GG7: "Fae Glamour used, as the behaviours file sets it, only by the Horse-Thief's hounds and the
// Giant Gloam Hound"; l.199, the Horse-Thief's helpers: "They use the land rule, Fae Glamour";
// game-plan/ENEMIES-bosses.md l.612, LR74: "These giants carry it: ... Giant Gloam Hound (Fae Glamour) ...
// The others carry none").
//
// WHY THIS FILE: on the real loop the land's tests hold that a hound of the Horse-Thief's forms a copy
// (./fights-ride.test.ts, one ride of one level). That nobody else of a fight does is held on a made bed
// alone (tests/sim/enemies/glamour.hounds.test.ts, a hound put by hand into each other fight). Here every
// boss in each form and every giant of the land is met on the real loop, and each tick of the fight is
// asked who shows a copy.
//
// THE RIDES: the land's first fight of each boss in each form (12) and of each giant (3), the lord left
// out, each of the bed's two seeds: 30 rides through the real loop (./elite-ride.ts's `begin`), RIDE_S
// seconds of the fight; the Horse-Thief's end sooner, when he is gone (his escape).
// THE TEST'S HANDS, both said here: (1) the knight's health is filled each tick (./elite-ride.ts's `hands`);
// (2) he holds no weapon: the build's weapons are emptied each tick, so the helpers of a fight live long
// enough to show what they show. MEASURED as this file was written: with the build the ride's cards give,
// no hound of the Horse-Thief's formed a copy in the first 30 s of either form's fight on the first seed,
// and with none held a copy stood for 101 ticks of the plain one's and 592 of the Dread one's in that time.
//
// WHAT IS HELD:
//   - every boss, each form, each seed: on no tick of the fight a copy is its body's, and its body is at no
//     stage of the rule (l.31);
//   - the Horse-Thief, each form, each seed: a copy stood, and every body a copy was of is a helper of the
//     enemies' whose body is the land's Gloam Hound (l.199, GG7);
//   - the giant of the Pack Flankers (the Giant Gloam Hound), each seed: a copy stood, and every copy was the
//     giant's own body's (LR74, GG7);
//   - every other ride: no copy stood on any tick (GG7 "only"; LR74 "The others carry none");
//   - among those others, Gloam Hounds DID stand as helpers of a fight (the Hollow Herald's), so the "none"
//     is said of the very body that carries the rule in the Horse-Thief's.
// A COPY is read as the rule's own file gives it: a hazard whose `own.hand` is COPY, and `copyOf(state, e)`
// for the body it is of (src/sim/enemies/glamour.ts).
// HOW FAR IT BITES (MEASURED on a copy of the tree, each change of src/sim/enemies/glamour.ts alone, the
// source put back and its sha1 proved; 56 tests): a hound helper of any fight carries the rule: 5 fail; no
// hound of a fight carries it: 4; no giant carries it: 2; every giant carries it: 4; every helper of every
// fight carries it: 15; a boss's body carries it: 24; a boss read as a giant with every giant carrying: 31.
// ONE LIVES, SAID: every helper of the Horse-Thief's fight carries it (the name of the hound not asked):
// 56 pass, for he looses no helper but hounds; the name is held on the made bed (glamour.hounds.test.ts,
// "another carrier's body born a helper in the Horse-Thief's fight shows none").
// With the first and the fourth of those changes laid together, ./fights-ride.test.ts, ./giant-loop.test.ts
// and ./boss-loop.test.ts all pass: no ride of the land held the "only" before this file.
// NOT HELD: the other two clauses of l.31, "a ring band with a gap (her G3), or a thorn cone from a bow (her
// G1)". PICK (l.31 against game-plan/ENEMIES-bosses.md l.280, the kit's Quake Stomp of every Breaker: "the
// band from 1 L out to the ring wall ... with one gap 70 degrees wide"): l.31 is read as a word on what this
// card adds, its signatures and overrides, not on the role kits every land's bosses share; so the Boggart's
// Quake Stomp is not a repeat of the Queen's G3, and no clause here asks a shape of a mark. To undo: a
// clause on the shapes. Also not held: what a copy is, where it stands and when it ends (the rule's own
// tests); the lord (LA7.10, its own tests); a level's regulars before the ring forms.
//
// No number of the game is typed: every id is found by the name the plan shows for its body.
// LA7_SAY=1 prints each ride.

import { describe, expect, it, vi } from 'vitest';
import { bodyIdOf } from '../../../src/sim/boss/kit';
import { levelId, ticksOf } from '../../../src/sim/contract/index';
import type { LevelId, State } from '../../../src/sim/contract/types';
import { COPY, copyOf, glamourStage } from '../../../src/sim/enemies/glamour';
import { data } from '../../sim/integration/bed';
import { SAY, SEEDS, begin, hands } from './elite-ride';
import { LA7_LOOP_MS } from './limits';
import { land } from './ride';

vi.setConfig({ testTimeout: LA7_LOOP_MS, hookTimeout: LA7_LOOP_MS });

/** The test's own choice, no number of the game: the seconds of a fight that are ridden. */
const RIDE_S = 60;

/** The names the plan shows (LA7-gloaming-glade.md l.199, l.271; ENEMIES-bosses.md l.612). */
const THIEF = 'Hob Horse-Thief';
const HOUND = bodyIdOf(data, land.number, 'Gloam Hound');
const GIANT_HOUND = bodyIdOf(data, land.number, 'Giant Gloam Hound');

interface Where {
  level: LevelId;
  fight: number;
  atS: number;
  body: string;
  giant: boolean;
}
/** The land's first fight of each boss in each form and of each giant; the lord is left out. */
const WHERES: Where[] = (() => {
  const seen = new Set<string>();
  const out: Where[] = [];
  for (const row of land.levels) {
    const level = levelId({ land: land.number, level: row.level });
    data.level(level).fights.forEach((f, fight) => {
      const r = f.row as { body?: string; giantOf?: string; lord?: boolean };
      if (r.lord === true) return;
      const giant = r.giantOf !== undefined;
      const body = giant ? `the giant of ${r.giantOf}` : (r.body ?? '');
      if (body === '' || seen.has(body)) return;
      seen.add(body);
      out.push({ level, fight, atS: f.atS, body, giant });
    });
  }
  return out;
})();

interface Ride {
  ticks: number;
  /** The id of the fight's own body, as the data names it. */
  own: string;
  /** Ticks of the fight on which a copy stood. */
  copyTicks: number;
  /** The bodies a copy was of, each as `body|form|owner`, with the ticks it was. */
  of: Map<string, number>;
  /** Ticks a copy was the fight's own body's; ticks that body was at a stage of the rule. */
  ownCopy: number;
  ownStage: number;
  /** Ticks a Gloam Hound stood as a helper of the fight. */
  hounds: number;
  ended: string;
}

function ride(where: Where, seed: number): Ride {
  const { sim, bed, cap } = begin({ level: where.level, atS: where.atS }, seed);
  const state: State = sim.state;
  const out: Ride = { ticks: 0, own: '', copyTicks: 0, of: new Map(), ownCopy: 0, ownStage: 0, hounds: 0, ended: '' };
  let id = -1;
  let steps = 0;
  while (state.run.end === null && steps < cap && out.ended === '') {
    hands(state, id);
    // THE TEST'S HAND (2): no weapon held.
    if (state.build.weapons.length > 0) state.build.weapons = [];
    sim.step(bed.inputs(state));
    steps += 1;
    if (id < 0) {
      const fight = state.boss;
      if (fight === null || fight.fight !== where.fight) continue;
      const came = state.enemies.find((e) => (e.form === 'boss' || e.form === 'giant') && !e.gone);
      if (came === undefined) continue;
      id = came.id;
      out.own = came.body;
    }
    const now = state.enemies.find((e) => e.id === id);
    if (now === undefined || now.gone) {
      out.ended = 'the body is gone';
      break;
    }
    out.ticks += 1;
    if (state.hazards.some((h) => h.own.hand === COPY)) out.copyTicks += 1;
    if (copyOf(state, now) !== undefined) out.ownCopy += 1;
    if (glamourStage(now) !== 'none') out.ownStage += 1;
    let hound = false;
    for (const e of state.enemies) {
      if (e.gone) continue;
      if (e.body === HOUND && e.form === 'helper') hound = true;
      if (copyOf(state, e) === undefined) continue;
      const key = `${e.body}|${e.form}|${e.owner}`;
      out.of.set(key, (out.of.get(key) ?? 0) + 1);
    }
    if (hound) out.hounds += 1;
    if (out.ticks >= ticksOf(RIDE_S)) out.ended = 'the ride\'s seconds';
  }
  if (out.ended === '') out.ended = state.run.end === null ? 'the level\'s length' : `the run ended: ${state.run.end}`;
  if (SAY) {
    console.log(JSON.stringify({
      level: where.level, body: where.body, seed, ticks: out.ticks, copyTicks: out.copyTicks, of: [...out.of], ownCopy: out.ownCopy, ownStage: out.ownStage,
      hounds: out.hounds, ended: out.ended,
    }));
  }
  return out;
}

const rides = new Map<string, Ride>();
const rideOf = (where: Where, seed: number): Ride => {
  const key = `${where.level}|${where.fight}|${seed}`;
  let r = rides.get(key);
  if (r === undefined) {
    r = ride(where, seed);
    rides.set(key, r);
  }
  return r;
};

/** The rides of the Horse-Thief, each form: the body's shown name ends with his. */
const isThief = (where: Where): boolean => !where.giant && where.body.endsWith(THIEF);
const BOSSES = WHERES.filter((w) => !w.giant);
const THIEVES = WHERES.filter(isThief);
const GIANTS = WHERES.filter((w) => w.giant);
const PLAIN = BOSSES.filter((w) => !isThief(w));

describe('who shows a copy in the land\'s fights, on the real loop (LA7-gloaming-glade.md l.31, l.199, l.271 GG7; LR74)', () => {
  it('the land holds bosses, the Horse-Thief among them in more than one form, and giants', () => {
    expect(PLAIN.length, 'bosses but the Horse-Thief, each form').toBeGreaterThan(0);
    expect(THIEVES.length, 'forms of the Horse-Thief').toBeGreaterThan(1);
    expect(GIANTS.length, 'giants').toBeGreaterThan(1);
  });

  describe.each(BOSSES)('$body, $level', (where) => {
    it.each(SEEDS)('$name: on no tick a copy is the boss\'s own body\'s, and its body is at no stage of the rule (l.31)', ({ seed }) => {
      const r = rideOf(where, seed);
      expect(r.ticks, 'ticks of the fight read').toBeGreaterThan(0);
      expect(r.ownCopy, 'ticks a copy was the boss\'s own').toBe(0);
      expect(r.ownStage, 'ticks the boss\'s body was at a stage of the rule').toBe(0);
      expect([...r.of.keys()].filter((k) => k.startsWith(`${r.own}|`)), 'copies of a body of the boss\'s own id').toEqual([]);
    });
  });

  describe.each(THIEVES)('$body, $level', (where) => {
    it.each(SEEDS)('$name: a copy stood, and every body a copy was of is a Gloam Hound, a helper of the enemies\' (l.199; GG7)', ({ seed }) => {
      const r = rideOf(where, seed);
      expect(r.copyTicks, 'ticks a copy stood').toBeGreaterThan(0);
      expect([...r.of.keys()], 'the bodies a copy was of').toEqual([`${HOUND}|helper|enemies`]);
    });
  });

  describe.each(PLAIN)('$body, $level', (where) => {
    it.each(SEEDS)('$name: no copy stood on any tick (GG7 "only by the Horse-Thief\'s hounds and the Giant Gloam Hound")', ({ seed }) => {
      const r = rideOf(where, seed);
      expect(r.ended, 'how the ride ended').toBe('the ride\'s seconds');
      expect(r.copyTicks, 'ticks a copy stood').toBe(0);
      expect([...r.of.keys()], 'the bodies a copy was of').toEqual([]);
    });
  });

  describe.each(GIANTS)('$body, $level', (where) => {
    it.each(SEEDS)('$name: the Giant Gloam Hound shows its own copy and no other; another giant shows none (LR74; GG7)', ({ seed }) => {
      const r = rideOf(where, seed);
      expect(r.ended, 'how the ride ended').toBe('the ride\'s seconds');
      if (r.own === GIANT_HOUND) {
        expect(r.copyTicks, 'ticks a copy stood').toBeGreaterThan(0);
        expect([...r.of.keys()], 'the bodies a copy was of').toEqual([`${GIANT_HOUND}|giant|boss`]);
        expect(r.ownCopy, 'ticks a copy was the giant\'s own').toBe(r.copyTicks);
      } else {
        expect(r.copyTicks, 'ticks a copy stood').toBe(0);
        expect([...r.of.keys()], 'the bodies a copy was of').toEqual([]);
      }
    });
  });

  it('one giant of the land is the Giant Gloam Hound, and Gloam Hounds stood as helpers in a fight that is not the Horse-Thief\'s', () => {
    const giants = GIANTS.flatMap((where) => SEEDS.map(({ seed }) => rideOf(where, seed)));
    expect(giants.filter((r) => r.own === GIANT_HOUND).length, 'rides of the Giant Gloam Hound').toBe(SEEDS.length);
    const others = PLAIN.flatMap((where) => SEEDS.map(({ seed }) => rideOf(where, seed)));
    expect(others.filter((r) => r.hounds > 0).length, 'rides of another boss in which a Gloam Hound stood as a helper').toBeGreaterThan(0);
    expect(others.filter((r) => r.hounds > 0 && r.copyTicks > 0).length, 'of those, rides in which a copy stood').toBe(0);
  });
});
