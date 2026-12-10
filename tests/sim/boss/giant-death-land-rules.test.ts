// THE GIANTS OF LANDS 2 TO 4 THAT CARRY THEIR LAND'S RULE, EACH KILLED INSIDE THE TELL OF THAT RULE: DOES WHAT
// WAS TOLD STILL COME AFTER HIS DEATH? A PROBE (the keeper's row O2796 of work/OWED.md, his mails of Dec 10,
// 2026, 1:31 and 1:33 PM MT: four are the data's builder's, the Giant Briar Thrall, the Giant Marsh Leech, the
// Giant Jackal Raider and the Giant Sandstone Golem; the giants of lands 6 to 8 are the elites' builder's; the
// Giant Snow Stalker is held by tests/sim/boss/giant-death-land-rule.test.ts, the pattern of this file). The
// bosses' builder's yes for a file beside his: his mail of 1:32 PM MT. No file of src and no other test is
// touched. Written 1:32 PM MT, Dec 10, 2026, over main 57b00891 (this line first said 1:36: a stamp typed
// and not read from the clock, mended here).
//
// THE PLAN. game-plan/ENEMIES-bosses.md l.612 (LR74) names the carriers. game-plan/ENEMIES-behaviours.md l.37:
// "Cancel an unlaunched strike when the enemy dies"; l.59: "cancel unreleased harmful attacks"; l.517: "Drop
// pending or live land effects on an arena boundary or stage end, not merely because their source gets hit".
// The cards' own lines: Briar Snags l.539 "no trap from Split or a cancelled strike" (boss-cards/
// LA2-blackwood-weald.md l.190); Lingering Bile l.554 "an already warned patch persists through source death
// until a clear" (boss-cards/LA3-blighted-mire.md l.200); Sand Ridges l.561 to l.568 say nothing of the
// source's death (boss-cards/LA4-scorched-wastes.md l.233, l.254). The lead's ruling as the keeper gives it:
// a dead giant's told strike is a fault; a cast in flight flies on.
//
// MEASURED on main 57b00891, in the real enemies' and boss's modules (the pattern's fixture; the knight stands):
//  - Giant Briar Thrall: his snag stands told after his Giant Hook; on the tick of his death it is spent. HOLDS.
//  - Giant Marsh Leech: his pool stands told after his Giant Cut-in; on the tick of his death it is spent. HOLDS.
//    (His death ends his fight, and the enemies' module reads a fight's end as the clear of l.554 and the
//    boundary of l.517: src/sim/enemies/index.ts, kill, effectsCleared.)
//  - Giant Jackal Raider: his ridge stands told after his Giant Cut-in; he is killed inside its tell; the
//    bracket STAYS TOLD, and at its tell's end the crest IS RAISED, a solid of the field under his id, and
//    stands its whole time with no fight and no ring. FAILS.
//  - Giant Sandstone Golem: the same bracket stays told after his death to its tell's end. FAILS. (There the
//    knight, who stands in this fixture, lies under the crest and it crumbles by its own recheck, l.564; with
//    the knight set aside in a probe of mine, in no file, the crest is raised as the Jackal Raider's is.)
// WHY: the ridge reads an arena's end from the fight's stage (src/sim/enemies/ridges.ts, atBoundary: 'dying',
// 'dead'), and a giant's fight is ended inside the killing hit (state.boss is null on the next tick), so the
// ridge never sees it; the snag and the pool are spent at the module's kill instead.
//
// WHY THE RIDGE IS HELD HERE: a ridge is no strike (l.564, "No damage or speed status"), so l.37 and l.59 do
// not name it; l.517 does. This was a pick of mine when the file was written; it is one no longer: the lead
// ruled it on Dec 10, 2026, 1:39 PM MT (his pb38, below).
//
// THE CREST ALREADY RAISED (row O2805; the lead's ruling of Dec 10, 2026, 1:39 PM MT, his pb38, on l.517 read
// by him on main: "the end of a giants ring fight is an arena boundary, so l.517 reaches his death: his told
// Sand Ridge (pending) is dropped on the tick of his death, AND a crest already raised (live) is dropped then
// too"). The second block below, added 1:41 PM MT: each of the two giants of Land 4 killed while the crest of
// his ridge stands raised. The knight is set on the far side of the giant from the ridge before the tell's
// end, so that he lies under no crest and the ridge's own recheck raises it (l.564); the place is the ridge's
// own centre turned about the giant's feet, no number of mine. MEASURED on main 57b00891: the ridge and its
// crest stand on the tick of his death (tick 409, the Giant Jackal Raider; tick 441, the Giant Sandstone
// Golem). FAILS.
//
// THE CURE (row O2805, on the enemies' builder's yes and place, his mail of 1:41 PM MT): a `died` on the rule
// in src/sim/enemies/ridges.ts and no other line of src: at the death of a body of owner 'boss' every ridge
// that is not spent crumbles, and its crest is lowered in that tick's clean-up. His pick, marked there: gone
// at once, and every ridge of the arena, not the giant's own alone. MEASURED 1:47 PM MT with the cure: the four
// clauses that FAILED above pass, 12 of 12 in this file alone.
//
// Every name and number is read from the modules' own exports, the data or the fixture; none is typed.
import { describe, expect, it, vi } from 'vitest';
import { makeFixture, stubModules } from '../../../src/sim/contract/index';
import type { Enemy, EnemyHit, Fixture, Hazard, LevelId, SimEvent, State } from '../../../src/sim/contract/index';
import { lords } from '../../../src/sim/boss/lords/index';
import { enemies } from '../../../src/sim/enemies/index';
import { BILE_GIANT, BILE_POOL, SNAG, SNAG_GIANT } from '../../../src/sim/enemies/landrule';
import { RIDGE, RIDGE_GIANTS, ridgeOf } from '../../../src/sim/enemies/ridges';
import { TEST_WEAPON } from './helpers';

/**
 * This file's own limit for a test, in the machine's milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT: a test's limit is a named number of its own). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const probe = makeFixture({});

/** A giant that carries its land's rule, and the word the rule's effect bears on the field (Hazard.own.hand). */
interface Carrier { name: string; hand: string }
/** The four of this file, each by its rule's own export (lands/la2.ts, lands/la3.ts, ridges.ts). */
const CARRIERS: readonly Carrier[] = [
  { name: SNAG_GIANT, hand: SNAG },
  { name: BILE_GIANT, hand: BILE_POOL },
  ...RIDGE_GIANTS.map((name) => ({ name, hand: RIDGE })),
];

/** The first level that holds the giant's fight, and the fight's place in the level's list, as the data's table holds them. */
function fightOf(name: string): { level: LevelId; fight: number } {
  for (const land of probe.data.tables.levels) for (const l of land.levels) {
    const fight = l.fights.findIndex((x) => x.giantOf !== undefined && x.cardName === name);
    if (fight >= 0) return { level: `LA${land.number}.${l.level}` as LevelId, fight };
  }
  throw new Error(`no level holds a fight of ${name}`);
}

interface Real extends Fixture { events: SimEvent[]; tick(): void }

/** The enemies' module and the game's boss module; every other module a stub. One tick in the loop's order: the enemies' step, the boss's, the clean-up (as the pattern rides it). */
function real(level: LevelId): Real {
  const f = makeFixture({ modules: { ...stubModules(), enemies, boss: lords }, start: { level } });
  const events: SimEvent[] = [];
  return {
    ...f, events,
    tick() {
      f.state.clock.tick += 1;
      enemies.move(f.state, f.ctx);
      f.modules.boss.move(f.state, f.ctx);
      enemies.cleanUp(f.state, f.ctx);
      events.push(...f.ctx.takeEvents());
    },
  };
}

/** The effects of the land's rule laid under a body's id that are not spent: no rest of a site and no claim. */
const effectsOf = (state: State, id: number, hand: string): Hazard[] =>
  state.hazards.filter((h) => h.own['hand'] === hand && h.ownerId === id && h.phase !== 'spent' && h.own['rest'] !== true && h.own['claim'] !== true);

/** The solids the enemies' module had the field raise under a body's id (a ridge's crest: ridges.ts, field.raise). */
const crestsOf = (state: State, id: number): number[] =>
  (state.field.barriers ?? []).filter((b) => b.owner === 'enemies' && b.ownerId === id).map((b) => b.id);

/** What of the rule stands under the body's id on this tick, in words a failing line can show. */
const standing = (state: State, id: number, hand: string): string[] => [
  ...effectsOf(state, id, hand).map((h) => `${hand} ${h.id} ${h.phase}`),
  ...crestsOf(state, id).map((b) => `a solid of the field ${b}`),
];

/** Ride on until a thing holds: no longer than the level is long, a limit of the test. */
function until(f: Real, holds: () => boolean, what: string): void {
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  for (let i = 0; i < limit; i++) {
    if (holds()) return;
    f.tick();
  }
  throw new Error(`never: ${what}`);
}

/** The giant in his fight, on the first tick an effect of the land's rule stands told under his id. */
function told(c: Carrier): { f: Real; giant: Enemy; laid: Hazard[] } {
  const at = fightOf(c.name);
  const f = real(at.level);
  f.tick();
  f.state.due.bossWarning = at.fight;
  f.modules.boss.warning(f.state, f.ctx);
  until(f, () => f.state.boss?.stage === 'fight', `the fight of ${c.name} starts`);
  const id = f.state.boss!.enemyId;
  until(f, () => effectsOf(f.state, id, c.hand).length > 0, `the land's rule is laid under the id of ${c.name}`);
  const giant = f.state.enemies.find((e) => e.id === id)!;
  return { f, giant, laid: effectsOf(f.state, id, c.hand) };
}

/**
 * A weapon's hit that takes all the health the giant has, as the enemies' module passes it on; then the tick's
 * clean-up. The hit pierces (EnemyHit.pierces), so that a guard that is up halves nothing of it
 * (ENEMIES-behaviours.md l.163, "weapons flagged as piercing bypass guard": the Giant Sandstone Golem's).
 */
function kill(f: Real, giant: Enemy): boolean {
  const hit: EnemyHit = { enemyId: giant.id, amount: giant.hp, weapon: TEST_WEAPON, crit: false, pierces: true };
  const { killed } = f.modules.boss.damage(f.state, f.ctx, giant, hit);
  enemies.cleanUp(f.state, f.ctx);
  f.events.push(...f.ctx.takeEvents());
  return killed;
}

for (const c of CARRIERS) {
  const at = fightOf(c.name);
  describe(`${c.name} (${at.level}), killed inside the tell of his land's rule (ENEMIES-behaviours.md l.37, l.59, l.517; ENEMIES-bosses.md l.612)`, () => {
    it('the rule\'s effect stands told under his id after his inherited attack ends, and would come live after the tick he is killed on (the case)', () => {
      const { f, giant, laid } = told(c);
      expect(f.state.boss?.stage).toBe('fight');
      expect(giant.gone).toBe(false);
      expect(laid.map((h) => h.phase)).toEqual(laid.map(() => 'tell'));
      for (const h of laid) expect(h.liveAt).toBeGreaterThan(f.state.clock.tick);
      expect(crestsOf(f.state, giant.id)).toEqual([]);
    });

    it('on the tick of his death nothing of the rule stands told under his id, and nothing of it comes live or is raised after', () => {
      const { f, giant, laid } = told(c);
      const last = Math.max(...laid.map((h) => h.endAt));
      expect(kill(f, giant)).toBe(true);
      expect(f.events.some((e) => e.type === 'bossKilled')).toBe(true);
      expect(f.state.boss).toBeNull();
      // The tick of his death: every effect of the rule under his id is spent or off the list.
      expect(standing(f.state, giant.id, c.hand), `tick ${f.state.clock.tick}, the tick of his death`).toEqual([]);
      // And none stands again, comes live or is raised: through every tick the effect would have stood.
      while (f.state.clock.tick <= last) {
        f.tick();
        expect(standing(f.state, giant.id, c.hand), `tick ${f.state.clock.tick}`).toEqual([]);
      }
    });
  });
}

/** The giants whose rule raises a solid of the field (ridges.ts, RIDGE_GIANTS): the crest of a ridge already raised at his death. */
const RAISERS: readonly Carrier[] = CARRIERS.filter((c) => c.hand === RIDGE);

/** The giant in his fight, on the first tick the crest of his ridge stands raised under his id; the knight set aside from it first. */
function raised(c: Carrier): { f: Real; giant: Enemy; laid: Hazard[] } {
  const { f, giant, laid } = told(c);
  // The knight on the far side of the giant from the ridge: the ridge's centre turned about the giant's feet.
  const { mid } = ridgeOf(laid[0]!);
  f.state.rider.pos = { x: giant.pos.x + (giant.pos.x - mid.x), y: giant.pos.y + (giant.pos.y - mid.y) };
  const tellEnds = Math.max(...laid.map((h) => h.liveAt));
  until(f, () => crestsOf(f.state, giant.id).length > 0 || f.state.clock.tick > tellEnds, `the tell of the ridge of ${c.name} ends`);
  return { f, giant, laid: effectsOf(f.state, giant.id, c.hand) };
}

for (const c of RAISERS) {
  const at = fightOf(c.name);
  describe(`${c.name} (${at.level}), killed while the crest of his land's rule stands raised (ENEMIES-behaviours.md l.517; the lead's ruling of Dec 10, 2026, 1:39 PM MT)`, () => {
    it('the crest stands raised under his id, a solid of the field, while he lives and his fight goes on (the case)', () => {
      const { f, giant, laid } = raised(c);
      expect(f.state.boss?.stage).toBe('fight');
      expect(giant.gone).toBe(false);
      expect(laid.length).toBeGreaterThan(0);
      expect(laid.map((h) => h.phase)).toEqual(laid.map(() => 'live'));
      expect(crestsOf(f.state, giant.id)).toHaveLength(laid.length);
      for (const h of laid) expect(h.endAt).toBeGreaterThan(f.state.clock.tick);
    });

    it('"Drop pending or live land effects on an arena boundary": on the tick of his death no ridge and no crest of his stands, and none after', () => {
      const { f, giant, laid } = raised(c);
      expect(crestsOf(f.state, giant.id).length).toBeGreaterThan(0);
      const last = Math.max(...laid.map((h) => h.endAt));
      expect(kill(f, giant)).toBe(true);
      expect(f.events.some((e) => e.type === 'bossKilled')).toBe(true);
      expect(f.state.boss).toBeNull();
      expect(standing(f.state, giant.id, c.hand), `tick ${f.state.clock.tick}, the tick of his death`).toEqual([]);
      while (f.state.clock.tick <= last) {
        f.tick();
        expect(standing(f.state, giant.id, c.hand), `tick ${f.state.clock.tick}`).toEqual([]);
      }
    });
  });
}
