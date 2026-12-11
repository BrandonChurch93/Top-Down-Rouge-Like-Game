// The land's kits against every other land's: no tell and no opening is the land's own, the rest is
// (game-plan/boss-cards/LA7-gloaming-glade.md l.30: "Never unfair: no tell is shorter than its kit tell, the
// land's tell trim does not apply to bosses"; l.29: "the plain rest between attacks is this land's value in
// the bosses file's table `boss_rest_by_land_s` (lead ruling LR64) ... This card sets no rest of its own.
// Openings keep their full length."; l.13: "The role kits in `game-plan/ENEMIES-bosses.md` section 2 own
// every number"; game-plan/ENEMIES-bosses.md l.803, the land's row: "Kit overrides the card lists: rests
// from `boss_rest_by_land_s` ... Tells are never shorter."; game-plan/LEAD-RULINGS.md l.76, LR50: "An
// attack's tell is the same in every land.").
//
// WHY THIS FILE: the land's loop tests (./boss-loop.test.ts, ./breaker-loop.test.ts, ./runner-loop.test.ts,
// ./moth-loop.test.ts, ./giant-loop.test.ts) hold each tell and opening of a ride against THE LAND'S kit,
// read by the land's number. A kit that trimmed a tell or an opening for this land would carry the trim
// into both sides of those tests. MEASURED on a copy of the tree: with the Breaker's Charge tell cut for this
// land alone in the frame's kit, ./breaker-loop.test.ts stays green; with the Skylord's opening cut the
// same way, ./moth-loop.test.ts fails (it reads the opening's setting itself). This file reads no ride: it
// lays the land's six kits beside the same kits of every other land the data holds.
//
// WHAT IS HELD, each of the six kits (the frame's, which holds the Breaker's cards and the giants', and the
// Bombardier's, the Marksman's, the Warlord's, the Runner's and the Skylord's), against each other land:
//   - the kit names the same tells, and each runs the same time (a path of the kit that names a tell: the
//     attacks' and the first loop's longer one);
//   - the opening is the same;
//   - the rest is `boss_rest_by_land_s` at each land's own number.
//   And of the land's kit by itself: it holds tells and an opening at all, each above nothing.
// NOT HELD: that a tell of a ride runs the kit's time (the loop tests); what else of a kit differs by land
// (the other lands' own card overrides, MEASURED as this file was written: the Runner's pouches and coins
// of lands 2 and 3 and `unreachableMaxS` of land 4, the Skylord's log of land 2 and roll of land 4; nothing
// else, in any kit, against any land); the strikes and recoveries (the plan's line names tells and
// openings; they were equal in every land as measured, and no line of the card asks it); the land's
// signatures, which are no part of a kit (src/sim/boss/*-la7.ts, their own tests); "every way out passes
// the LR29 check": the check's own tests are its owners' (tests/sim/boss, tests/sim/rider), and no reading
// of a ride here tells a safe place apart without the check's own arithmetic copied.
//
// A tell LONGER in this land than in the others fails here too: LR50 says the same, not no shorter.
//
// PICK (LA7-gloaming-glade.md l.30 "its kit tell" names no land to read the kit by): the kit of every other
// land, by LR50's "the same in every land"; a tell is found by its name in the kit (a path that holds
// "tell"), so a tell the kit named otherwise would go unread: the count of tells found is asked to be above
// nothing, no more.
//
// No number of the game is typed: the lands are counted by the table's own length.

import { describe, expect, it, vi } from 'vitest';
import { bombardierKit } from '../../../src/sim/boss/bombardier';
import { kitOf } from '../../../src/sim/boss/kit';
import { marksmanKit } from '../../../src/sim/boss/marksman';
import { runnerKit } from '../../../src/sim/boss/runner';
import { skylordKit } from '../../../src/sim/boss/skylord';
import { warlordKit } from '../../../src/sim/boss/warlord';
import { data } from '../../sim/integration/bed';
import { LA7_READ_MS } from './limits';
import { land } from './ride';

vi.setConfig({ testTimeout: LA7_READ_MS, hookTimeout: LA7_READ_MS });

const REST = 'restS';
const OPENING = 'openingS';
const TELL = /tell/i;
const RESTS = data.numbers('boss_rest_by_land_s');
/** Every land the table holds a rest for, but this one: by their numbers, from the first. */
const OTHERS = RESTS.map((_, i) => i + 1).filter((n) => n !== land.number);

const KITS: { name: string; of: (n: number) => unknown }[] = [
  { name: 'the frame\'s kit (the Breaker\'s cards and the giants\')', of: (n) => kitOf(data, n) },
  { name: 'the Bombardier\'s kit', of: (n) => bombardierKit(data, n) },
  { name: 'the Marksman\'s kit', of: (n) => marksmanKit(data, n) },
  { name: 'the Warlord\'s kit', of: (n) => warlordKit(data, n) },
  { name: 'the Runner\'s kit', of: (n) => runnerKit(data, n) },
  { name: 'the Skylord\'s kit', of: (n) => skylordKit(data, n) },
];

/** Every leaf of a thing that is no function, by its path. */
function leaves(a: unknown, path: string, out: Map<string, unknown>): Map<string, unknown> {
  if (typeof a === 'function') return out;
  if (a !== null && typeof a === 'object') {
    for (const [k, v] of Object.entries(a)) leaves(v, path === '' ? k : `${path}.${k}`, out);
    return out;
  }
  out.set(path, a);
  return out;
}
/** The leaves of a kit whose path names a tell, and its opening: path and value, in the paths' order. */
function tellsOf(kit: unknown): [string, unknown][] {
  return [...leaves(kit, '', new Map())].filter(([p]) => TELL.test(p) || p === OPENING).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
}

describe('the land\'s kits against every other land\'s: no tell and no opening is the land\'s own, the rest is (LA7-gloaming-glade.md l.29, l.30; LR50)', () => {
  it('the table holds a rest for this land and for others', () => {
    expect(RESTS[land.number - 1], 'the land\'s rest').toBeGreaterThan(0);
    expect(OTHERS.length, 'other lands').toBeGreaterThan(0);
  });

  describe.each(KITS)('$name', ({ of }) => {
    const mine = of(land.number);
    const tells = tellsOf(mine);

    it('holds tells and an opening, each above nothing, and its rest is the table\'s at the land\'s number', () => {
      expect(tells.filter(([p]) => TELL.test(p)).length, 'tells of the kit').toBeGreaterThan(0);
      expect(tells.some(([p]) => p === OPENING), 'the kit holds an opening').toBe(true);
      for (const [path, value] of tells) expect(value, path).toBeGreaterThan(0);
      expect(leaves(mine, '', new Map()).get(REST), 'the kit\'s rest').toBe(RESTS[land.number - 1]);
    });

    it.each(OTHERS.map((n) => ({ n })))('against land $n: the same tells, each the same time, and the same opening; the rest is that land\'s', ({ n }) => {
      const other = of(n);
      expect(tells, 'the tells and the opening, by path').toEqual(tellsOf(other));
      expect(leaves(other, '', new Map()).get(REST), `the rest of land ${n}`).toBe(RESTS[n - 1]);
    });
  });
});
