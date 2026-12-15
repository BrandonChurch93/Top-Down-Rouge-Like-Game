// A GIANT'S DEATH AND THE ENEMIES' DOOR: what the boss's frame already says of it, held.
//
// WHY (the finding of J 101, work/reports/boss_builder.md; the lead's bb13 of Dec 9, 2026, 3:23 PM MT): seven
// of the ten giants of LR74 (game-plan/ENEMIES-bosses.md l.612) are answered by no land rule's file, and two
// of them, the Giant Hellhound and the Giant Iron Juggernaut, carry Cinder Fall, whose When is a death
// (game-plan/ENEMIES-behaviours.md l.583: "On an actual lethal hit ... once per corpse at its final feet ...
// Clear, despawn and called-helper removal never trigger it"). R89's door (src/sim/contract/modules.ts,
// EnemiesModule: landRuleAim, landRuleStart, landRuleCarry, landRuleEnded) has no word of a death, and a
// fifth, landRuleDied, was put forward for it.
//
// WHAT THIS FILE HOLDS: no fifth word is needed for the frame to say a giant's death, because it says it
// already, in the enemies' own word of a kill (EnemiesModule.kill):
//  - the killing hit on a giant asks enemies.kill of its body ONCE, with the hit's weapon, on the tick of
//    the hit, with the body still standing at its final feet, and asks no removal of it;
//  - a hit that does not kill asks nothing; and no tick of the giant's fight before the killing hit asks a
//    kill of it;
//  - THE ONE OTHER CASE: a giant whose fight is the LAST of its level (the data holds such a fight; the test
//    names them) is not handed to enemies.kill (src/sim/boss/index.ts, `die`, the PICK there: the boss that
//    ends a level drops no chest, ENEMIES-bosses.md l.185, so the frame takes the body off itself). Its
//    death ends the level on that tick: the clock is held `cleared` (GAME-PLAN-exact-rules.md F1, J7: the
//    last kill wins before any enemy damage still pending), so a pulse laid then could hurt nobody;
//  - no giant of a land where a body that carries Cinder Fall lives is such a last boss, so both giants of
//    Cinder Fall die through enemies.kill.
// The enemies' module runs its rules of a death inside that word (src/sim/enemies/index.ts, `kill`:
// cinderFall, rulesDied), where it reads the body it is handed; the one way a body of the boss's leaves with
// no kill (the Runner's gate, `leave`) asks enemies.remove and no giant has it.
// The fixture's enemies are stubs that write down what they are asked (helpers.ts, Calls): this is a test of
// what the frame SAYS. That a pulse is laid at a giant's feet is the enemies' builder's to hold with the
// real module.
//
// No number of the game is typed: the levels, the fights and the health are the data's.
import { describe, expect, it, vi } from 'vitest';
import { levels, rosters } from '../../../src/data/index';
import { CINDER_CARRIERS } from '../../../src/sim/enemies/landrule';
import type { LevelId } from '../../../src/sim/index';
import { TEST_WEAPON, bossBody, bossFixture, enter, hit, own, ticks } from './helpers';

/** This file's own limit for a test, in milliseconds: the tests play the boss's fixture. No number of the game. */
const FIXTURE_TEST_MS = 120_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** A share of the body's health for a hit that does not kill: the test's own. */
const SOME = 1 / 4;
/** Ticks of the fight played before the killing hit: the test's own. */
const A_WHILE = 240;

interface GiantFight {
  level: LevelId;
  fight: number;
  of: string;
  land: number;
}

/** Every fight of a giant in the data, in the data's order. */
function giantFights(): GiantFight[] {
  const out: GiantFight[] = [];
  for (const land of levels) {
    for (const lv of land.levels) {
      lv.fights.forEach((x, fight) => {
        const of = x.giantOf?.[0];
        if (of !== undefined) out.push({ level: `LA${land.number}.${lv.level}` as LevelId, fight, of, land: land.number });
      });
    }
  }
  return out;
}

/** Whether a giant's fight is the last of its level, by the data. */
function isLast(g: GiantFight): boolean {
  return bossFixture().data.level(g.level).fights[g.fight]!.last;
}

describe('a giant\'s death is said to the enemies in their own word of a kill', () => {
  it('no giant of a land where a carrier of Cinder Fall lives ends its level: each dies through enemies.kill', () => {
    const lands = rosters.filter((l) => l.bodies.some((b) => CINDER_CARRIERS.includes(b.name))).map((l) => l.number);
    expect(lands.length).toBeGreaterThan(0);
    const there = giantFights().filter((g) => lands.includes(g.land));
    expect(there.length).toBeGreaterThan(0);
    expect(there.filter(isLast).map((g) => `${g.level} fight ${g.fight}`)).toEqual([]);
  });

  it('the data holds giants that end their level, and a reader of this file sees which', () => {
    const all = giantFights();
    const last = all.filter(isLast);
    console.log(`GIANTS: ${all.length} fights of a giant in the data, ${last.length} the last of its level: ${last.map((g) => `${g.level} fight ${g.fight} (of the ${g.of})`).join(', ')}`);
    // Both kinds are played below: a giant that ends its level and a giant that does not. Were the data to
    // lose the first kind, the last boss's half of the clause below would be played by no giant (J 224: this
    // expect was not here, and the file stood green with none counted).
    expect(last.length).toBeGreaterThan(0);
    expect(all.length).toBeGreaterThan(last.length);
  });

  for (const g of giantFights()) {
    const last = isLast(g);
    it(`${g.level}, the giant made of the ${g.of}${last ? ', the last boss of its level' : ''}: the killing hit ${last ? 'ends the level and asks no kill and no removal of the enemies' : 'asks enemies.kill of it once, where it stands, and no removal'}`, () => {
      const f = bossFixture({ level: g.level });
      const body = enter(f, g.fight);
      expect(own(f).kind).toBe('giant');
      const id = body.id;
      ticks(f, A_WHILE);
      // A hit that does not kill asks nothing.
      const some = hit(f, bossBody(f).hp * SOME);
      expect(some.killed).toBe(false);
      expect(f.calls.killed.filter((k) => k.id === id)).toEqual([]);
      expect(f.calls.removed.filter((r) => r.id === id)).toEqual([]);
      // The killing hit: once, with the hit's weapon, on this tick, the body at its final feet.
      const at = { x: bossBody(f).pos.x, y: bossBody(f).pos.y };
      const tick = f.state.clock.tick;
      const end = hit(f, bossBody(f).hp);
      expect(end.killed).toBe(true);
      expect(f.state.clock.tick).toBe(tick);
      expect(f.calls.killed.filter((k) => k.id === id)).toEqual(last ? [] : [{ id, weapon: TEST_WEAPON }]);
      expect(f.calls.removed.filter((r) => r.id === id)).toEqual([]);
      expect({ x: body.pos.x, y: body.pos.y }).toEqual(at);
      // The last boss's death ends the level on this tick; a middle boss's lets the clock go on.
      expect(f.state.clock.held).toBe(last ? 'cleared' : 'none');
      // Nothing more is asked of it after: the fight is over.
      ticks(f, A_WHILE);
      expect(f.calls.killed.filter((k) => k.id === id).length).toBe(last ? 0 : 1);
      expect(f.calls.removed.filter((r) => r.id === id)).toEqual([]);
    });
  }
});
