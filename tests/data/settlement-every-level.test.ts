// WHAT A RUN BANKS AT ITS END, AT EVERY LEVEL OF EVERY LAND: the clear's bonus and the first clear's of a
// plain level and of a lord's (`clear_bonus`, `first_clear_bonus`, `lord_clear_bonus`,
// `lord_first_clear_bonus`), the quarters, the defeat's floor, each through the land's factor.
//
// THE PLAN:
//   game-plan/BALANCE.md l.401 to l.403: "Each quarter of the clock survived | 25 | `quarter_bonus`", "Clear |
//     150; lord 300 | `clear_bonus`, `lord_clear_bonus`", "First clear | +200; lord +400 | `first_clear_bonus`,
//     `lord_first_clear_bonus`"; l.1011: "`lord_clear_bonus`, `lord_first_clear_bonus` | 300, 400 | The same
//     for a lord.";
//   l.412: "Every amount is multiplied by the land's gold factor `1 + 0.25 x (land - 1)` (`land_gold_step`)";
//   game-plan/GAME-PLAN-exact-rules.md l.97, G3: "Sum exact adjusted amounts and take whole gold only once per
//     settlement line; round a partial share down. ... For the share use `gold_kept_on_death` ... Pay
//     `quarter_bonus` for each mark reached ... Defeat adds `defeat_floor` separately"; and its table, l.107 to
//     l.115: "Clear | Full collected gold, earned quarters, clear bonus and first-clear bonus if owed", "Death
//     or Fall | Death share of collected gold, earned quarters and `defeat_floor`", "End the run | Death share
//     only".
//
// WHY THIS TEST: `lord_clear_bonus` was named in no test, and the lord's first-clear bonus in none of the
// game's own (tests/ui/binders/land_view.test.ts asks the reward a screen shows). The field's test of the
// settlement (tests/sim/field/settle.test.ts) asks the first level of the first land, where the land's
// factor is one and no lord stands: a lord's level and a later land were settled in no test.
//
// THE BED: the field's own (tests/sim/field/helpers.ts: the real field and rider, the other modules stood
// in), laid on each level of each land in turn. Every quarter mark of the level is reached, a sum of raw gold
// is credited as coins (the test's own sum, no number of the game: an odd one, so that the death's share and
// a land's factor leave parts of a gold to round), and the run is ended four ways: a first Clear, a Clear of a
// level cleared before, a death, End the run.
//
// WHAT IS ASKED, of the receipt, the bank and the run's end, at each of them:
//   the level is a lord's where its own row of the data names a lord, and each land has one, its last;
//   Clear: the collected gold whole (rounded down once), the quarters reached times `quarter_bonus`, the
//     clear's bonus and, where the level was not cleared before, the first clear's, each of the lord's kind in
//     a lord's level and of the plain kind elsewhere, each times the land's factor and rounded down apart;
//     no floor; the bank is their sum;
//   a death: the death's share of the collected gold rounded down, the quarters, `defeat_floor`, each times
//     the land's factor and rounded down apart; no line of a clear;
//   End the run: the death's share alone;
//   a lord's level pays more for a clear and for a first clear than a plain level of its land.
//
// NOT asked: the Gold gain on these lines (the bed's build is the stand-in's, of no gain:
// tests/data/gold-gain-in-play.test.ts asks the gain of what is collected); a chest left closed
// (tests/sim/integration/clear-gold.test.ts); a whole game ridden to a lord's Clear (no ride of tests/data
// reaches one: a lord's level is asked in this bed alone, and said so).
// No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../src/data/index';
import { buildData, levelId, ticksOf } from '../../src/sim/contract/index';
import type { EndRoute, LevelId, RunStart } from '../../src/sim/contract/index';
import { LINE, field, receiptOf } from '../../src/sim/field/index';
import { fieldFixture } from '../sim/field/helpers';
import type { FieldFixture } from '../sim/field/helpers';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. This plays a bed, not the loop.
const BED_MS = 60_000;
/** The raw gold credited before the end: the test's own sum, odd, no number of the game. */
const RAW = 77;

const data = buildData();
const n = (name: Parameters<typeof settingNumber>[0]): number => settingNumber(name);

interface Level { id: LevelId; land: number; level: number; lord: boolean; quarters: number; factor: number }
const everyLevel: Level[] = data.tables.levels.flatMap((land) => land.levels.map((lv) => {
  const id = levelId({ land: land.number, level: lv.level });
  const of = data.level(id);
  return { id, land: land.number, level: lv.level, lord: of.fights.some((f) => f.row.lord === true), quarters: of.quarterMarksS.length, factor: 1 + n('land_gold_step') * (land.number - 1) };
}));

/** A run of the level with every quarter reached and the raw sum credited as coins. */
function ridden(at: Level, start: Partial<RunStart> = {}): FieldFixture {
  const f = fieldFixture({ level: at.id, ...start });
  if (f.state.meta.level.land !== at.land || f.state.meta.level.level !== at.level) throw new Error(`${at.id}: the bed stands on another level`);
  const level = f.ctx.data.level(f.state.meta.start.level);
  level.quarterMarksS.forEach((_, i) => field.quarter(f.state, f.ctx, i + 1));
  field.addGold(f.state, f.ctx, RAW, LINE.coin);
  f.state.clock.tick = 1;
  return f;
}
/** The Clear, and its fly-in to the end. */
function cleared(at: Level, start: Partial<RunStart> = {}): FieldFixture {
  const f = ridden(at, start);
  field.beginClear(f.state, f.ctx);
  const most = ticksOf(n('victory_settle_s')) + 1;
  for (let i = 0; f.state.run.phase === 'settling' && i <= most; i++) {
    f.state.clock.tick += 1;
    field.settle(f.state, f.ctx);
  }
  if (f.state.run.end === null) throw new Error(`${at.id}: the Clear did not end the run in ${most} ticks`);
  return f;
}
function ended(at: Level, route: Exclude<EndRoute, 'clear'>): FieldFixture {
  const f = ridden(at);
  field.endRun(f.state, f.ctx, route);
  return f;
}

describe('what a run banks at its end is the plan\'s, at every level of every land', () => {
  const lands = data.tables.levels.map((l) => l.number);

  it('the lord\'s bonuses are over the plain ones, the death keeps a share, and each land has one lord\'s level, its last', () => {
    expect(n('lord_clear_bonus')).toBeGreaterThan(n('clear_bonus'));
    expect(n('lord_first_clear_bonus')).toBeGreaterThan(n('first_clear_bonus'));
    expect(n('gold_kept_on_death')).toBeGreaterThan(0);
    expect(n('gold_kept_on_death')).toBeLessThan(1);
    expect(lands.length).toBeGreaterThan(1);
    for (const land of lands) {
      const mine = everyLevel.filter((l) => l.land === land);
      expect(mine.filter((l) => l.lord).map((l) => l.level), `land ${land}`).toEqual([Math.max(...mine.map((l) => l.level))]);
      for (const l of mine) expect(l.quarters, l.id).toBeGreaterThan(0);
    }
    // The sum the test credits leaves a part of a gold in some land and in the death's share: the rounding is asked.
    expect(everyLevel.some((l) => !Number.isInteger(RAW * l.factor))).toBe(true);
    expect(Number.isInteger(RAW * n('gold_kept_on_death'))).toBe(false);
  }, BED_MS);

  for (const land of lands) {
    const mine = everyLevel.filter((l) => l.land === land);

    it(`land ${land}: a first Clear banks the gold whole, the quarters, the clear's bonus and the first clear's, a lord's in a lord's level, each by the land's factor`, () => {
      for (const at of mine) {
        const f = cleared(at);
        const r = receiptOf(f.state)!;
        const collected = Math.floor(RAW * at.factor);
        const quarterGold = Math.floor(at.quarters * n('quarter_bonus') * at.factor);
        const clearBonus = Math.floor(n(at.lord ? 'lord_clear_bonus' : 'clear_bonus') * at.factor);
        const firstClearBonus = Math.floor(n(at.lord ? 'lord_first_clear_bonus' : 'first_clear_bonus') * at.factor);
        const total = collected + quarterGold + clearBonus + firstClearBonus;
        expect(r, at.id).toMatchObject({ route: 'clear', collected, kept: collected, notKept: 0, quarters: at.quarters, quarterGold, clearBonus, firstClearBonus, defeatFloor: 0, total });
        expect(f.state.gold.banked, at.id).toBe(total);
        expect(f.state.run.end, at.id).toMatchObject({ route: 'clear', bankedGold: total });
        expect(f.state.run.phase, at.id).toBe('victory');
        expect(r.lines[LINE.clear], at.id).toBe(clearBonus);
        expect(r.lines[LINE.firstClear], at.id).toBe(firstClearBonus);
        expect(r.lines[LINE.quarter], at.id).toBe(quarterGold);
      }
    }, BED_MS);

    it(`land ${land}: a Clear of a level cleared before banks no first clear's bonus and all the rest`, () => {
      for (const at of mine) {
        const first = receiptOf(cleared(at).state)!;
        const f = cleared(at, { clearedBefore: true });
        const r = receiptOf(f.state)!;
        expect(r.firstClearBonus, at.id).toBe(0);
        expect(r.lines[LINE.firstClear], at.id).toBeUndefined();
        expect(r.clearBonus, at.id).toBe(first.clearBonus);
        expect(r.quarterGold, at.id).toBe(first.quarterGold);
        expect(r.kept, at.id).toBe(first.kept);
        expect(r.total, at.id).toBe(first.total - first.firstClearBonus);
        expect(f.state.gold.banked, at.id).toBe(r.total);
      }
    }, BED_MS);

    it(`land ${land}: a death banks the death's share, the quarters and the floor; End the run the share alone; neither a line of a clear`, () => {
      for (const at of mine) {
        const kept = Math.floor(RAW * at.factor * n('gold_kept_on_death'));
        const quarterGold = Math.floor(at.quarters * n('quarter_bonus') * at.factor);
        const defeatFloor = Math.floor(n('defeat_floor') * at.factor);
        const fell = ended(at, 'death');
        const r = receiptOf(fell.state)!;
        expect(r, at.id).toMatchObject({ route: 'death', kept, quarters: at.quarters, quarterGold, clearBonus: 0, firstClearBonus: 0, defeatFloor, total: kept + quarterGold + defeatFloor });
        expect(fell.state.gold.banked, at.id).toBe(kept + quarterGold + defeatFloor);
        expect(fell.state.run.phase, at.id).toBe('defeat');
        expect(r.lines[LINE.clear], at.id).toBeUndefined();
        expect(r.lines[LINE.firstClear], at.id).toBeUndefined();
        const left = ended(at, 'endRun');
        const e = receiptOf(left.state)!;
        expect(e, at.id).toMatchObject({ route: 'endRun', kept, quarterGold: 0, clearBonus: 0, firstClearBonus: 0, defeatFloor: 0, total: kept });
        expect(left.state.gold.banked, at.id).toBe(kept);
      }
    }, BED_MS);

    it(`land ${land}: the lord's level pays more for a clear and for a first clear than a plain level of the land`, () => {
      const lord = mine.find((l) => l.lord)!;
      const plain = mine.find((l) => !l.lord)!;
      const a = receiptOf(cleared(lord).state)!;
      const b = receiptOf(cleared(plain).state)!;
      expect(a.clearBonus).toBeGreaterThan(b.clearBonus);
      expect(a.firstClearBonus).toBeGreaterThan(b.firstClearBonus);
      // The same land: the factor is one, the difference is the lord's kind alone.
      expect(a.clearBonus).toBe(Math.floor(n('lord_clear_bonus') * lord.factor));
      expect(b.clearBonus).toBe(Math.floor(n('clear_bonus') * plain.factor));
      if (land === lands[0] || land === lands[lands.length - 1]) console.log(`the settlement, land ${land} (the land's factor ${lord.factor}): a first Clear of ${plain.id} banks ${b.total} (${b.kept} gold, quarters ${b.quarterGold}, clear ${b.clearBonus}, first clear ${b.firstClearBonus}); of ${lord.id}, the lord's, ${a.total} (${a.kept}, ${a.quarterGold}, ${a.clearBonus}, ${a.firstClearBonus})`);
    }, BED_MS);
  }
});
