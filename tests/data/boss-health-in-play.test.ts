// THE HEALTH A BOSS OR A GIANT ENTERS WITH, AT EVERY LEVEL OF EVERY LAND, against the plan's own product; and
// the STRONGER FORM (`strong_boss_mult`) met in the whole game.
//
// THE PLAN, game-plan/BALANCE.md:
//   l.177, the Boss class: "2,200 first boss, x1.5 second, x2.1 last (`boss_slot_mult`); in a two-boss level
//     (levels 1 and 2) the last boss is the second, x1.5 and then x1.35 (`last_boss_hp_mult_l12`, LR88); x1.25
//     for the stronger form from level 5 (`strong_boss_mult`)";
//   l.232, the Giant: "Boss class x0.8" (`giant_hp_share`, l.960: "Giant health as a share of the boss class");
//   l.239, l.240: "By level inside a land: `1 + level_hp_step x (level - 1)`", "By land: `1 + land_hp_step x
//     (land - 1)`"; l.242: "Bosses, giants and lords take 60% of the level and land health growth
//     (`boss_scaling_share`)";
//   l.944, the row of `strong_boss_mult`: "Stronger boss form from level 5.";
//   l.943, the row of `last_boss_hp_mult_l12`: "2,200 x 1.5 x 1.35 = 4,455 before land scaling": the plan's own
//     worked sum of the boss of 10:00 gives it nothing of the clock's growth (l.238), so none is taken here.
//
// WHY THIS TEST: `strong_boss_mult` was named in no test. The boss's own test of health
// (tests/sim/boss/health.test.ts) asks the two bosses of the first level of the first land, where no boss is
// of the stronger form: the stronger form's health was asked nowhere, and no level past the first.
//
// TWO BEDS:
//   EVERY LEVEL, the boss's own bed (tests/sim/boss/helpers.ts: the real boss module, the other modules stood
//     in): for every fight of every level of every land that is no lord's, the warning is given and the bed
//     run to the tick the body stands in the ring; its health is asked to be the product written out below
//     from the plan's lines, with the place (first, second, last), the stronger form and the giant read from
//     the level's own row.
//   THE WHOLE GAME (the real modules, the game's own first start laid on the level, kept alive: CONTRACT 3,
//     RunStart.keptAlive; an EveryTickRider answers what stops the clock): in the first and the last land of
//     the data, the first level whose first boss is of the stronger form and the last level before it whose
//     first boss is plain and no giant are each ridden to the tick that boss stands in the ring. Each is asked
//     the same product, and the two beside each other: with each one's own share of growth taken out, the
//     stronger is the plain times `strong_boss_mult`.
//
// ALSO ASKED OF THE DATA, by the plan's letter: no fight of a level under the level the row of
// `strong_boss_mult` names ("from level 5") is of the stronger form; the levels of two fights are the levels
// the row of `last_boss_hp_mult_l12` names ("levels 1 and 2"): the build tells the two-boss level by the count
// of its fights (a PICK of src/sim/boss/kit.ts, bossHealth), and this holds the two readings to be one.
//
// NOT asked: a lord's health (`hp_lord`, `lord_hp_land_mult`: tests/sim/boss/lords/); what the health does to
// the length of a fight (the lead's measures); a helper's health; the second and the last boss in the whole
// game (they are asked in the boss's bed alone: a whole ride to 10:00 of a late level is not ridden here).
// No number of the game is typed: the two level numbers are read out of the plan's own rows.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../src/data/index';
import { buildData, firstRideStart, levelId, type LevelId, type RunStart } from '../../src/sim/contract/index';
import { ticksOf } from '../../src/sim/contract/ticks';
import { buildModules, createSim } from '../../src/sim/index';
import { bossFixture, enter } from '../sim/boss/helpers';
import { EveryTickRider } from '../sim/integration/bed';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. Both run the game's loop.
const RUNS_THE_LOOP_MS = 240_000;
/** The test's own seed: a boss's health turns on none. */
const SEED = 1;
/** How near two healths stand to be held equal, as a share: products of settings. */
const NEAR = 1e-9;

const data = buildData();
const n = (name: Parameters<typeof settingNumber>[0]): number => settingNumber(name);
const slots = data.numbers('boss_slot_mult');

/** The words of a setting's own row of the plan (src/data/provenance/settings.json: file, line, columns). */
function rowWords(name: string): string {
  const rows = JSON.parse(readFileSync(join(__dirname, '..', '..', 'src', 'data', 'provenance', 'settings.json'), 'utf8')) as Record<string, { file: string; line: number; columns?: Record<string, string> } | undefined>;
  const row = rows[name];
  if (!row) throw new Error(`no row of the plan is kept for ${name}`);
  return Object.values(row.columns ?? {}).join(' ');
}
/** The level numbers a row's words name after a word, or a fault: never a typed number. */
function levelsNamed(name: string, pattern: RegExp): number[] {
  const words = rowWords(name);
  const found = pattern.exec(words);
  if (!found) throw new Error(`the row of ${name} no longer reads so: "${words}" against ${String(pattern)}`);
  return found.slice(1).map(Number);
}

/** A fight of a level that is no lord's, with what its own row says of it. */
interface Fight { id: LevelId; land: number; level: number; fight: number; of: number; card: string; strong: boolean; giant: boolean; atS: number }

function fightsOf(land: number, level: number): Fight[] {
  const id = levelId({ land, level });
  const lv = data.level(id);
  return lv.fights.flatMap((f, fight) => (f.row.lord === true ? [] : [{
    id, land, level, fight, of: lv.fights.length, card: f.card, strong: f.row.strongerForm === true, giant: (f.row.giantOf ?? []).length > 0, atS: f.atS,
  }]));
}
const everyFight: Fight[] = data.tables.levels.flatMap((land) => land.levels.flatMap((lv) => fightsOf(land.number, lv.level)));

/** The share of the level's and the land's growth a boss takes (l.239, l.240, l.242). */
function growthTaken(land: number, level: number): number {
  const growth = (1 + n('level_hp_step') * (level - 1)) * (1 + n('land_hp_step') * (land - 1));
  return 1 + n('boss_scaling_share') * (growth - 1);
}

/** The plan's product for a fight, written out from its lines (the header). */
function planned(f: Fight, twoBossLevels: readonly number[]): number {
  // "first boss, x1.5 second, x2.1 last": the place among the level's fights, in the row's order.
  const [first, second, last] = slots;
  if (first === undefined || second === undefined || last === undefined) throw new Error('boss_slot_mult no longer holds a first, a second and a last');
  const twoBoss = twoBossLevels.includes(f.level);
  // "in a two-boss level the last boss is the second, x1.5 and then x1.35".
  const place = f.fight === 0 ? first : twoBoss || f.fight < f.of - 1 ? second : last;
  let hp = n('hp_boss') * growthTaken(f.land, f.level) * place;
  if (twoBoss && f.fight === f.of - 1) hp *= n('last_boss_hp_mult_l12');
  if (f.strong) hp *= n('strong_boss_mult');
  if (f.giant) hp *= n('giant_hp_share');
  return hp;
}

const near = (a: number, b: number): boolean => Math.abs(a - b) <= NEAR * Math.max(Math.abs(a), Math.abs(b));

describe('the health a boss or a giant enters with is the plan\'s product, at every level', () => {
  const strongFrom = levelsNamed('strong_boss_mult', /from level (\d+)/)[0]!;
  const twoBossLevels = levelsNamed('last_boss_hp_mult_l12', /levels (\d+) and (\d+)/);

  it('the plan\'s rows name the level the stronger form comes from and the two-boss levels; the factors are a raise and a cut', () => {
    expect(Number.isInteger(strongFrom)).toBe(true);
    expect(twoBossLevels.length).toBe(2);
    expect(n('strong_boss_mult')).toBeGreaterThan(1);
    expect(n('giant_hp_share')).toBeLessThan(1);
    expect(n('giant_hp_share')).toBeGreaterThan(0);
    expect(n('last_boss_hp_mult_l12')).toBeGreaterThan(1);
    expect(slots.length).toBeGreaterThan(2);
    for (let i = 1; i < slots.length; i++) expect(slots[i]!).toBeGreaterThan(slots[i - 1]!);
    expect(everyFight.length).toBeGreaterThan(data.tables.levels.length);
  }, RUNS_THE_LOOP_MS);

  it('no fight under the level the plan names is of the stronger form, and every land has one from there on', () => {
    for (const f of everyFight) if (f.strong) expect(f.level, `${f.id}, fight ${f.fight}, ${f.card}: of the stronger form`).toBeGreaterThanOrEqual(strongFrom);
    const least = data.tables.levels.map((land) => {
      const strong = everyFight.filter((f) => f.land === land.number && f.strong);
      expect(strong.length, `land ${land.number} holds no boss of the stronger form`).toBeGreaterThan(0);
      return `land ${land.number} level ${Math.min(...strong.map((f) => f.level))}`;
    });
    console.log(`the stronger form, "from level ${strongFrom}": first met at ${least.join(', ')}`);
    // No giant is of the stronger form: the two factors are never asked of one body.
    expect(everyFight.filter((f) => f.strong && f.giant)).toEqual([]);
  }, RUNS_THE_LOOP_MS);

  it('the levels of two fights are the levels the plan names two-boss levels, in every land', () => {
    for (const land of data.tables.levels) {
      const two = land.levels.filter((lv) => data.level(levelId({ land: land.number, level: lv.level })).fights.length === twoBossLevels.length).map((lv) => lv.level);
      expect(two, `land ${land.number}`).toEqual(twoBossLevels);
    }
  }, RUNS_THE_LOOP_MS);

  for (const land of data.tables.levels) {
    it(`land ${land.number}: every boss and giant of every level stands in the ring with the plan's product, whole`, () => {
      const mine = everyFight.filter((f) => f.land === land.number);
      expect(mine.length).toBeGreaterThan(land.levels.length);
      let strong = 0, giants = 0;
      for (const f of mine) {
        const bed = bossFixture({ level: f.id });
        const body = enter(bed, f.fight);
        const want = planned(f, twoBossLevels);
        const told = `${f.id}, fight ${f.fight} of ${f.of}, ${f.card}${f.strong ? ', the stronger form' : ''}${f.giant ? ', a giant' : ''}`;
        expect(near(body.maxHp, want), `${told}: stands with ${body.maxHp}; the plan's product is ${want}`).toBe(true);
        expect(body.hp, told).toBe(body.maxHp);
        expect(body.hpClass, told).toBe('Boss');
        expect(body.form, told).toBe(f.giant ? 'giant' : 'boss');
        if (f.strong) strong += 1;
        if (f.giant) giants += 1;
      }
      console.log(`land ${land.number}: ${mine.length} fights entered; ${strong} of the stronger form, ${giants} giants`);
    }, RUNS_THE_LOOP_MS);
  }

  it('in a level, a boss of the stronger form has strong_boss_mult times the health a plain boss of its place would have', () => {
    // The same level, the same place, with and without the form: the product alone differs by the factor.
    let asked = 0;
    for (const f of everyFight.filter((x) => x.strong)) {
      const bed = bossFixture({ level: f.id });
      const plain = planned({ ...f, strong: false }, twoBossLevels);
      expect(near(enter(bed, f.fight).maxHp / plain, n('strong_boss_mult')), `${f.id}, fight ${f.fight}`).toBe(true);
      asked += 1;
    }
    expect(asked).toBeGreaterThan(0);
  }, RUNS_THE_LOOP_MS);
});

describe('the stronger form in the whole game: the first boss of a level, ridden to', () => {
  const strongFrom = levelsNamed('strong_boss_mult', /from level (\d+)/)[0]!;
  const twoBossLevels = levelsNamed('last_boss_hp_mult_l12', /levels (\d+) and (\d+)/);
  const lands = data.tables.levels.map((l) => l.number);
  /** The first and the last land of the data. */
  const asked = [lands[0]!, lands[lands.length - 1]!];

  /** In a land: the first level whose first boss is of the stronger form, and the last before it whose first is plain and no giant. */
  function pair(land: number): { strong: Fight; plain: Fight } {
    const firsts = everyFight.filter((f) => f.land === land && f.fight === 0).sort((a, b) => a.level - b.level);
    const strong = firsts.find((f) => f.strong);
    if (!strong) throw new Error(`land ${land}: no level's first boss is of the stronger form`);
    const plain = firsts.filter((f) => f.level < strong.level && !f.strong && !f.giant).pop();
    if (!plain) throw new Error(`land ${land}: no level before ${strong.level} has a plain first boss`);
    return { strong, plain };
  }

  /** What the ride to a fight found standing in the ring. */
  interface Met { maxHp: number; hp: number; hpClass: string; form: string; card: string; tick: number; steps: number }
  const kept = new Map<string, Met>();
  function ridden(f: Fight): Met {
    const was = kept.get(f.id);
    if (was) return was;
    const start = { ...firstRideStart(data), level: f.id, keptAlive: true } as RunStart;
    const sim = createSim(start, SEED, 'computer', buildModules());
    const state = sim.state;
    const answers = new EveryTickRider(SEED);
    // The cap: an overlay's own steps move no clock, so the steps may outrun the ticks, and never threefold.
    const cap = ticksOf(f.atS) * 3;
    let steps = 0;
    while (!(state.boss !== null && state.boss.fight === f.fight && state.boss.stage === 'fight')) {
      if (state.run.end !== null) throw new Error(`${f.id}: the run ended (${JSON.stringify(state.run.end).slice(0, 120)}) before the boss stood in the ring`);
      if (steps >= cap) throw new Error(`${f.id}: no boss stood in the ring in ${cap} steps`);
      sim.step(state.run.overlay !== null ? answers.inputs(state) : []);
      steps += 1;
    }
    const body = state.enemies.find((e) => e.id === state.boss!.enemyId);
    if (!body) throw new Error(`${f.id}: the boss has no body`);
    const met: Met = { maxHp: body.maxHp, hp: body.hp, hpClass: body.hpClass, form: body.form, card: state.boss.card, tick: state.clock.tick, steps };
    kept.set(f.id, met);
    return met;
  }

  for (const land of asked) {
    const { strong, plain } = pair(land);
    for (const f of [plain, strong]) {
      it(`${f.id}, ${f.card}${f.strong ? ', of the stronger form' : ', plain'}: stands in the ring with the plan's product, whole, no sooner than its time`, () => {
        expect(f.level).toBeGreaterThanOrEqual(f.strong ? strongFrom : 1);
        const met = ridden(f);
        const want = planned(f, twoBossLevels);
        expect(met.card).toBe(f.card);
        expect(near(met.maxHp, want), `${f.id}: stands with ${met.maxHp}; the plan's product is ${want}`).toBe(true);
        expect(met.hp).toBe(met.maxHp);
        expect(met.hpClass).toBe('Boss');
        expect(met.form).toBe('boss');
        // The fight's own time of the level's row, to the tick: it does not stand before it.
        expect(met.tick).toBeGreaterThanOrEqual(ticksOf(f.atS));
        console.log(`${f.id}, ${f.card}${f.strong ? ' (the stronger form)' : ''}: in the ring on tick ${met.tick} after ${met.steps} steps, with ${met.maxHp}`);
      }, RUNS_THE_LOOP_MS);
    }

    it(`land ${land}: with each one's share of growth taken out, the stronger first boss is the plain one times strong_boss_mult`, () => {
      const a = ridden(strong).maxHp / growthTaken(strong.land, strong.level);
      const b = ridden(plain).maxHp / growthTaken(plain.land, plain.level);
      expect(near(a / b, n('strong_boss_mult')), `${strong.id} ${a} beside ${plain.id} ${b}: ${a / b}`).toBe(true);
      // And he is the tougher of the two as they stand, growth and all.
      expect(ridden(strong).maxHp).toBeGreaterThan(ridden(plain).maxHp);
    }, RUNS_THE_LOOP_MS);
  }
});
