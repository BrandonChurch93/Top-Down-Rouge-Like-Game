// THE KNIGHT CAUGHT IN A MARK, IN THE FIGHTS (the lead's ruling of Dec 7, 2026, 8:19 PM MT, his condition (6):
// "RED FIRST, one clause each: the Breaker tells its Charge at a knight who stands in its crack (not a rest
// every time); the still knight under the Marksman is told his third line; the last Keg of a volley is told").
//
// The plan: game-plan/ENEMIES-bosses.md l.144 ("Every tell leaves a way out the player can see ... every
// mark live then") and l.145 (the plain attack, then the rest, for a knight who is pinned). With the boss's
// own marks read as another body's (the ruling of 7:14 PM MT, Q2) a knight who stands still in the mark the
// boss has just told or laid would be refused the next line, the next keg, the next attack: "a knight who
// stands in the boss's own burning ground is not pinned, and by the letter the boss would never strike him
// again" (the ruling of 8:19 PM MT). The reading built (src/sim/boss/index.ts, wayOutOf, `held`): a mark that
// lies over him at the lock and that he cannot clear before it hurts closes no way of the NEW tell.
//
// The other way (the same condition: "a new tell that leaves no place in reach from inside the old mark is
// still refused; a path that stays in a clearable told mark past its live step is still refused") is held on
// the check itself, shape by shape: tests/sim/boss/wayout-others.test.ts.
//
// The fights are the boss's own fixture with the real frame and the real roles (helpers.ts, bossFixture); the
// knight steers nowhere. Every number of the game is read by name: the count of lines and of kegs off the
// kit's cards (kitNumber), the names of the marks off the cards and the signature.
import { describe, expect, it, vi } from 'vitest';
import { kitCard, kitNumber, levels } from '../../../src/data/index';
import { bombardierOwn } from '../../../src/sim/boss/bombardier';
import { crackedStepPlates } from '../../../src/sim/boss/breaker-la6';
import { marksmanOwn } from '../../../src/sim/boss/marksman';
import type { Hazard, LevelId } from '../../../src/sim/contract/index';
import { bossFixture, enter, inside, own, until } from './helpers';
import type { BossFixture } from './helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own). The tests play the boss's fixture, not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** The loops of a fight a clause plays: the first, whose tells are longer (l.146), and the ones after it. A length of the test. */
const LOOPS = 3;

/** The first plain fight of a role in a land, in its ring, the knight where the fixture sets him. */
function plain(role: string, land: number): BossFixture | null {
  for (const lv of levels.find((l) => l.number === land)!.levels) {
    const fight = lv.fights.findIndex((x) => x.role === role && x.strongerForm !== true);
    if (fight < 0) continue;
    const level: LevelId = `LA${land}.${lv.level}`;
    const f = bossFixture({ level });
    enter(f, fight);
    return f;
  }
  return null;
}

/** The marks of an attack that came to the field on this tick, by their ids. */
function fresh(f: BossFixture, attack: string, seen: Set<number>): Hazard[] {
  const out = f.state.hazards.filter((h) => h.owner === 'boss' && h.attack === attack && !seen.has(h.id));
  for (const h of out) seen.add(h.id);
  return out;
}

describe("the knight who stands still in the boss's own mark is told the next of it (the lead's ruling of Dec 7, 2026, 8:19 PM MT, condition (6); ENEMIES-bosses.md l.144, l.145)", () => {
  it("the Marksman: each Tracking Burst of the first loops shows the card's count of lines at a knight who stands still, every line over him, none cancelled", () => {
    const f = plain('Marksman', levels[[].length]!.number)!;
    const burst = kitCard('M2').name;
    const count = kitNumber('M2', 'Tell', 'count');
    const mine = (): ReturnType<typeof marksmanOwn> => marksmanOwn(f.state.boss!);
    const seen = new Set<number>();
    let bursts = [].length;
    while (mine().loop < LOOPS) {
      until(f, () => mine().loop >= LOOPS || (mine().attack === 'burst' && mine().phase === 'tell'), 'the tell of a Tracking Burst');
      if (mine().loop >= LOOPS) break;
      const knight = { ...f.state.rider.pos };
      let lines = [].length;
      let onHim = [].length;
      until(f, () => {
        for (const h of fresh(f, burst, seen)) {
          lines += 1;
          if (inside(h.shape, knight)) onHim += 1;
        }
        return mine().attack !== 'burst' || mine().phase === 'recovery';
      }, 'the recovery of the Tracking Burst');
      expect(mine().attack, 'the burst ran to its recovery').toBe('burst');
      expect(f.state.rider.pos, 'the knight stood still').toEqual(knight);
      expect(mine().burst.cancelled, `burst ${bursts + 1}: no line was cancelled`).toBe(false);
      expect(lines, `burst ${bursts + 1}: the lines shown`).toBe(count);
      expect(onHim, `burst ${bursts + 1}: the lines over him`).toBe(count);
      bursts += 1;
    }
    expect(bursts).toBeGreaterThanOrEqual(LOOPS);
  });

  it("the Bombardier: in each land whose Keg Lob lays the card's rings, each such volley of the first loops throws the card's count of kegs at a knight who stands still, every ring over him, none cancelled", () => {
    const lob = kitCard('Bo1').name;
    const count = kitNumber('Bo1', 'Tell', 'count');
    let lands = [].length;
    for (const land of levels) {
      const f = plain('Bombardier', land.number);
      if (f === null) continue;
      const mine = (): ReturnType<typeof bombardierOwn> => bombardierOwn(f.state.boss!);
      const seen = new Set<number>();
      let volleys = [].length;
      while (mine().loop < LOOPS) {
        until(f, () => mine().loop >= LOOPS || (mine().attack === 'lob' && mine().phase !== 'recovery'), 'a Keg Lob');
        if (mine().loop >= LOOPS) break;
        const knight = { ...f.state.rider.pos };
        let kegs = [].length;
        let onHim = [].length;
        until(f, () => {
          for (const h of fresh(f, lob, seen)) {
            kegs += 1;
            if (inside(h.shape, knight)) onHim += 1;
          }
          return mine().attack !== 'lob' || mine().phase === 'recovery';
        }, 'the end of the Keg Lob');
        // A volley in whose place the land's signature throws another thing lays no ring of the card's name: not this clause's.
        if (kegs === [].length) continue;
        const what = `land ${land.number}, volley ${volleys + 1}`;
        expect(f.state.rider.pos, `${what}: the knight stood still`).toEqual(knight);
        expect(mine().lob.cancelled, `${what}: no keg was cancelled`).toBe(false);
        expect(kegs, `${what}: the kegs thrown`).toBe(count);
        expect(onHim, `${what}: the rings over him`).toBe(count);
        volleys += 1;
      }
      if (volleys > [].length) lands += 1;
    }
    expect(lands).toBeGreaterThan(levels.length / [lob, count].length);
  });

  it("the Breaker of the land of the Cracked Step Plates: at a knight who stands still in the burning crack of its Charge the next attacks are told, the Charge among them, and no rest is laid in an attack's place", () => {
    const sign = crackedStepPlates();
    const f = plain('Breaker', sign.land)!;
    expect(own(f).kind).toBe('breaker');
    const knight = { ...f.state.rider.pos };
    const burning = (): boolean => f.state.hazards.some((h) => h.attack === sign.name && h.phase === 'live' && inside(h.shape, f.state.rider.pos));
    const told: Record<string, number> = {};
    let rests = [].length;
    let last = '';
    until(f, () => {
      const o = own(f);
      const word = `${o.phase}/${o.attack}`;
      if (word !== last && burning()) {
        if (o.phase === 'tell') told[o.attack] = (told[o.attack] ?? [].length) + 1;
        // The rest in an attack's place (l.145; index.ts, restInstead): the rest with no attack's name.
        if (o.phase === 'rest' && o.attack === '') rests += 1;
      }
      last = word;
      return o.loop >= LOOPS;
    }, 'the loops of the clause');
    expect(f.state.rider.pos, 'the knight stood still').toEqual(knight);
    expect(told['charge'] ?? [].length, 'Charges told at him in the crack').toBeGreaterThan([].length);
    expect(Object.keys(told).length, 'the attacks told at him in the crack').toBeGreaterThan([knight].length);
    expect(rests, "rests laid in an attack's place while he stood in the crack").toBe([].length);
  });
});
