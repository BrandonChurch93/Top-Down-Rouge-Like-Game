// What a boss's strike carries before armour (index.ts, rawOf; Hazard.raw): the class's number times the
// level's and the land's damage steps, times the land's own factor on a boss's strikes.
// The plan: game-plan/BALANCE.md l.254 "lands 4 to 8 carry one extra factor each ... Lands 1 to 3 are 1 in
// every row"; l.260 `boss_hit_land_mult`, "Strikes of middle and last bosses, levels 1 to 9"; l.263
// `lord_hit_land_mult`, "Strikes of the lord and of the lord level's two middle bosses (land 1: 1.08, LR58)".
// Every fight of this module in every level of the data is entered: the frame's word to a role (FRAME.raw) is
// asked for each class, and the fight is ridden, the rider standing, to its first mark that hurts. A Runner
// that is not chased and some Warlords lay none on a rider who stands: such a fight is ridden anew by a rider
// who keeps at the boss's side, to its first mark that hurts (O1063), so every fight is judged by a mark laid.
// Each ride then goes on for a span of the test's own, and every mark that hurts laid in it is judged too.
// No number of the game is typed here: the factors are read through the data's view of the plan's table.
import { describe, expect, it, vi } from 'vitest';
import { landMult, levels, views } from '../../../src/data/index';
import type { SettingName } from '../../../src/data/index';
import { FRAME } from '../../../src/sim/boss/index';
import type { DamageClass, Hazard, LevelId } from '../../../src/sim/contract/index';
import { bossBody, bossFixture, enter, rideRound, tick } from './helpers';
import type { BossFixture } from './helpers';

/**
 * The time a test of this file may take: a test's own clock, no number of the game. Its long tests ride whole
 * fights tick by tick, so none stands on vitest's own limit (the lead's rule of Dec 4, 1:22 AM MT).
 */
const LONG_TEST_MS = 60_000;
vi.setConfig({ testTimeout: LONG_TEST_MS });

/** The fights of the data that are no lord's, each with whether its level is a lord's. */
const FIGHTS = levels.flatMap((land) => land.levels.flatMap((lv) => lv.fights
  .map((fight, at) => ({ fight, at }))
  .filter((x) => x.fight.lord !== true)
  .map((x) => ({
    land: land.number,
    level: `LA${land.number}.${lv.level}` as LevelId,
    fight: x.at,
    who: x.fight.who,
    lordLevel: lv.fights.some((y) => y.lord === true),
  }))));

const CLASSES: DamageClass[] = ['Graze', 'Hit', 'Heavy', 'Crushing'];

/**
 * How many of the boss's own body radii from its middle the rider of the second ride keeps: beside it, clear
 * of its body. The test's own ride, no number of the game.
 */
const BESIDE_RADII = 2;

/** How long a ride goes on after its first mark that hurts, in seconds of the game's clock: the test's own span, no number of the game. */
const RIDE_ON_S = 20;

/** What a mark that hurts was when it was first seen: the hazard's own words, kept (the hazard itself moves on), and the tick of the ride it was first seen on. */
interface Mark { attack: string; class: DamageClass; raw: number; at: number }

/**
 * The marks of the boss's that hurt, each once, in the order laid: from the fight's start to its first, and
 * for RIDE_ON_S after it; none where it lays none. With `beside` the rider is set at the boss's side before
 * every tick; without, he stands where the fixture put him.
 */
function strikes(f: BossFixture, beside = false): Mark[] {
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  const marks = new Map<Hazard['id'], Mark>();
  let end = limit;
  for (let i = 0; i < Math.min(limit, end); i++) {
    for (const h of f.state.hazards) {
      if (h.owner !== 'boss' || h.effect !== undefined || h.raw === undefined || marks.has(h.id)) continue;
      if (marks.size === 0) end = i + f.ctx.ticks(RIDE_ON_S);
      marks.set(h.id, { attack: h.attack, class: h.class, raw: h.raw, at: i });
    }
    if (f.state.boss === null) break;
    if (beside) rideRound(f, bossBody(f).radius * BESIDE_RADII, 0);
    tick(f);
  }
  return [...marks.values()];
}

/** The class's number times the two steps of the fixture's level (BALANCE.md l.83 to l.93, section 5). */
function stepped(f: BossFixture, cls: DamageClass): number {
  const n = f.data.number;
  const { land, level } = f.state.meta.level;
  return n(cls.toLowerCase() as SettingName) * (1 + n('level_dmg_step') * (level - 1)) * (1 + n('land_dmg_step') * (land - 1));
}

/** Two numbers that differ by no more than the float's own grain. */
const same = (a: number, b: number): boolean => Math.abs(a - b) <= Math.abs(b) * Number.EPSILON * CLASSES.length;

/** What each land's test saw, for the reading. */
const seen: string[] = [];

describe("a boss's strike before armour", () => {
  it('the data holds fights on levels with no lord and on the lord levels, in every land', () => {
    for (const land of levels) {
      expect(FIGHTS.some((x) => x.land === land.number && !x.lordLevel), `land ${land.number}: a level with no lord`).toBe(true);
      expect(FIGHTS.some((x) => x.land === land.number && x.lordLevel), `land ${land.number}: the lord's level`).toBe(true);
    }
  });

  for (const land of levels) {
    it(`land ${land.number}: in every fight each class, and the first strike laid, carries its class times the steps times the land's factor of its row`, () => {
      const faults: string[] = [];
      let fights = 0;
      let struck = 0;
      let chased = 0;
      let marks = 0;
      let later = 0;
      const attacks = new Set<string>();
      for (const x of FIGHTS.filter((y) => y.land === land.number)) {
        const f = bossFixture({ level: x.level });
        enter(f, x.fight);
        const factor = landMult(x.lordLevel ? 'lord_hit_land_mult' : 'boss_hit_land_mult', x.land);
        fights += 1;
        for (const cls of CLASSES) {
          const got = FRAME.raw(f.state, f.ctx, cls);
          const want = stepped(f, cls) * factor;
          if (!same(got, want)) faults.push(`${x.level} ${x.who}: ${cls} ${got}, the plan's ${want}`);
        }
        let laid = strikes(f);
        if (laid.length > 0) struck += 1;
        else {
          // No mark on a rider who stands: the same fight anew, the rider at the boss's side.
          const g = bossFixture({ level: x.level });
          enter(g, x.fight);
          laid = strikes(g, true);
          if (laid.length === 0) {
            faults.push(`${x.level} ${x.who}: no mark that hurts, on a rider who stands or on one at its side`);
            continue;
          }
          chased += 1;
        }
        for (const h of laid) {
          marks += 1;
          // Laid after the tick of the ride's first mark: only a ride that went on sees it.
          if (h.at > laid[0]!.at) later += 1;
          attacks.add(h.attack);
          const want = stepped(f, h.class) * factor;
          if (!same(h.raw, want)) faults.push(`${x.level} ${x.who}: ${h.attack} ${h.class} raw ${h.raw}, the plan's ${want}`);
        }
      }
      expect(fights).toBeGreaterThan(0);
      // More than half of a land's fights lay a mark on a rider who stands: the loop saw real strikes.
      expect(struck + struck).toBeGreaterThan(fights);
      // Every fight is judged by a mark it laid: on the rider who stands, or on the one at its side.
      expect(struck + chased).toBe(fights);
      // More marks were judged than fights, of more than one attack.
      expect(marks).toBeGreaterThan(fights);
      expect(attacks.size).toBeGreaterThan(1);
      // The ride went on (RIDE_ON_S): more marks than fights were laid after the tick of a ride's first.
      expect(later).toBeGreaterThan(fights);
      seen.push(`land ${land.number}: ${fights} fights, ${struck} judged on a rider who stands, ${chased} on one at the boss's side, ${marks} marks of ${attacks.size} attacks`);
      expect(faults, faults.join('\n')).toEqual([]);
    });
  }

  it('some fight of the data lays no mark on a rider who stands, and each such is judged on a rider at the boss\'s side (the reading)', () => {
    // After the lands' tests of this file (vitest runs a file's tests in order): the control of the second ride.
    expect(seen.length).toBe(levels.length);
    expect(seen.some((line) => !line.includes(", 0 on one at the boss's side,"))).toBe(true);
    console.log(`READING raw: ${seen.join('; ')}`);
  });

  it('the factor is the plan\'s: none on levels 1 to 9 of lands 1 to 3, one above nothing on every lord level of the table and on levels 1 to 9 from land 4', () => {
    const none = landMult('boss_hit_land_mult', levels[0]!.number);
    // "Lands 1 to 3 are 1 in every row": the first land's factor on levels 1 to 9 changes nothing.
    expect(stepOf(none)).toBe(stepOf(none * none));
    const first = FIGHTS.find((x) => x.lordLevel)!;
    // Land 1's lord level is the row's own exception (LR58): its middle bosses strike harder than the steps alone.
    expect(landMult('lord_hit_land_mult', first.land)).toBeGreaterThan(none);
    // Which lands the plan's sentence names ("Lands 1 to 3") is read from the data's view of it, not typed.
    const early = views.landMults.earlyLands;
    let tabled = 0;
    for (const land of levels) {
      const plain = landMult('boss_hit_land_mult', land.number);
      if (land.number >= early.from && land.number <= early.to) {
        expect(plain, `land ${land.number}: none on levels 1 to 9`).toBe(none);
        continue;
      }
      tabled += 1;
      expect(plain, `land ${land.number}`).toBeGreaterThan(none);
      expect(landMult('lord_hit_land_mult', land.number), `land ${land.number}, the lord's level`).toBeGreaterThan(none);
    }
    // Some land stands in the plan's table: the two expects above were asked.
    expect(tabled).toBeGreaterThan(0);
    // The red control of the loop above: a strike that left the factor out is told from one that carries it.
    const hard = FIGHTS.find((x) => landMult(x.lordLevel ? 'lord_hit_land_mult' : 'boss_hit_land_mult', x.land) !== none)!;
    const f = bossFixture({ level: hard.level });
    enter(f, hard.fight);
    for (const cls of CLASSES) expect(FRAME.raw(f.state, f.ctx, cls), cls).toBeGreaterThan(stepped(f, cls));
  });
});

/** A factor as the number it is. */
function stepOf(x: number): number {
  return x + 0;
}
