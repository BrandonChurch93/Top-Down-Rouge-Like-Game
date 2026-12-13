// ROWS O2980 AND O3021: WHAT A SAVE'S FIRST DEFEAT BANKS, AT OR AFTER THE FIRST BOSS.
//
// THE RULING (the lead's rf124 (2) of Dec 13, 2026, 1:27 AM MT, by Brandon's yes of 12:09 AM MT that day; the
// keeper's row, his kp127 (7)): "THE RULE: on a saves first defeat at or after the first boss, the bank of the
// ride is the larger of todays sum and that setting." The sum "lies in the DATA as one setting, no number in
// code": `first_defeat_least_gold`, the data builder's name (kit addendum 060).
//
// THE PLAN: game-plan/BALANCE.md l.113: "Rank 1 is cheap so that a first defeat at or after the first boss
// buys something"; l.742: "First defeat on land 1 level 1 at or after the first boss (5:00)"; l.759: "LR58 is
// about a defeat at or after the first boss time". game-plan/GAME-PLAN-exact-rules.md G3 and its table
// (l.107 to l.115): what a Defeat pays today, the death share, the earned quarters and `defeat_floor`.
//
// HOW THE RULES KNOW IT IS THE SAVE'S FIRST: the contract's given of the ride, RunStart.defeatedBefore
// (src/sim/contract/types.ts: "Absent: not told; `false` alone says a first defeat (O2980)"). The app says it
// from the save's own receipts (src/app/core.ts, the apps builder's; src/app/save/account.ts, the scaffold
// builder's): no part of this file.
//
// THE STAGE: the real field and rider on the contract's fixture (./helpers.ts), as ./settle.test.ts rides the
// plan's cases J9 and J18. The wave clock is set by hand to the tick asked of; the death is a lethal hit with
// no revive. One clause a test, each at the data's own start of the view and at a view of 1 BY NAME
// (ZOOM_NONE): none is a clause of the view.
//   (1) the setting is whole gold and more than a Defeat with nothing collected pays today; the level has a
//       first boss time inside its length;
//       its control (row O3610): with the setting lowered for the ride to that sum, a first defeat adds nothing;
//   (2) a first defeat on the tick of the first boss time banks the setting: the bank, the end of the run, the
//       word `runEnded` and the receipt's whole say it, and nothing else of the receipt moves;
//   (3) the lines of the Defeat still add up to the whole: the death share, the quarters and the floor's line,
//       which carries what was added; the receipt names what was added apart;
//   (4) "the larger of todays sum and that setting": a sum above the setting is banked as it is, to the coin;
//       a sum that is the setting is banked as it is;
//   (5) "at or after": every tick asked of from the first boss time to the level's end banks the setting; the
//       tick before the first boss time banks today's sum;
//   (6) "a saves first defeat": a save that was defeated before banks today's sum; a start that does not say
//       banks today's sum;
//   (7) "defeat": End the run, Restart and Leave of the same ride at the same tick bank the death share alone;
//       its control (row O3610): the same ride at the same tick ended by a death banks the setting;
//   (8) the setting is read where it is spent: with the data's number changed for the ride, the bank is the
//       changed number;
//   (9) (row O3611) no land's factor lies on the setting (the pick of src/sim/field/index.ts, settleRun: "the
//       setting is whole gold as it stands ... not multiplied by the land's gold factor"): on a level of a land
//       whose gold factor is not the first land's, a first defeat at the first boss time banks the setting as
//       it stands, while the quarter and the floor of that Defeat carry the land's factor.
// NOT HELD HERE: the real loop (floor reader 1's tests/bots/first-defeat-pays.test.ts rides it); a Clear (it
// reads no part of this rule: ./settle.test.ts).
//
// No number of the game is typed here: every one is read from the data or reckoned from it.
import { describe, expect, it, vi } from 'vitest';
import { levels, settingNumber } from '../../../src/data/index';
import { ZOOM_NONE, levelId, ticksOf } from '../../../src/sim/index';
import type { EndRoute, RunStart } from '../../../src/sim/index';
import { LINE, field, landGoldFactor, receiptOf } from '../../../src/sim/field/index';
import { rider } from '../../../src/sim/rider/index';
import { hazard } from '../rider/helpers';
import { TEST_LIMIT_MS } from '../rider/ride-limit';
import { fieldFixture } from './helpers';
import type { FieldFixture } from './helpers';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const NONE = 0;
const ONE = 1;
/** The least a save's first defeat banks at or after the first boss (kit addendum 060). */
const LEAST = settingNumber('first_defeat_least_gold');
const SHARE = settingNumber('gold_kept_on_death');
const QUARTER = settingNumber('quarter_bonus');
const FLOOR = settingNumber('defeat_floor');

const VIEWS: readonly (readonly [string, Partial<RunStart>])[] = [
  ['the data\'s own start of the view', {}],
  ['a view of 1, by name (ZOOM_NONE)', { fieldZoomStart: ZOOM_NONE }],
];
/** The receipt's own name of what the rule added (src/sim/field/index.ts, Receipt). */
const ADDED = 'firstDefeatGold';
/** The save's word of the ride: no defeat before it. */
const FIRST: Partial<RunStart> = { defeatedBefore: false };

/** The wave tick of the level's first boss time, and of its end. */
function times(f: FieldFixture): { boss: number; end: number } {
  const level = f.ctx.data.level(f.state.meta.start.level);
  return { boss: ticksOf(Math.min(...level.fights.map((fight) => fight.atS))), end: ticksOf(level.lengthS) };
}
/** A ride with this much gold collected and this many quarters earned, its wave clock `past` ticks after the first boss time. */
function stage(start: Partial<RunStart>, collected = NONE, quarters = NONE, past = NONE): FieldFixture {
  const f = fieldFixture(start);
  if (collected > NONE) field.addGold(f.state, f.ctx, collected, LINE.coin);
  for (let q = ONE; q <= quarters; q++) field.quarter(f.state, f.ctx, q);
  f.state.clock.tick = ONE;
  f.state.clock.wave = times(f).boss + past;
  f.ctx.takeEvents();
  return f;
}
/** What a Defeat of this ride pays today (exact-rules G3): the death share, the earned quarters and the floor, each rounded down apart. */
function today(f: FieldFixture): { kept: number; quarters: number; floor: number; sum: number } {
  const factor = landGoldFactor(f.state, f.ctx);
  const kept = Math.floor(f.state.gold.collected * SHARE);
  const quarters = Math.floor(f.state.gold.quarters * QUARTER * factor);
  const floor = Math.floor(FLOOR * factor);
  return { kept, quarters, floor, sum: kept + quarters + floor };
}
/**
 * A level of a land whose gold factor is not the first land's, where a Defeat with one quarter earned pays less
 * today than the setting and the setting times the land's factor is another whole number than the setting: the
 * first such in the data's order. Undefined where the data holds none.
 */
function farLevel(view: Partial<RunStart>): RunStart['level'] | undefined {
  const near = stage({ ...view, ...FIRST });
  const first = landGoldFactor(near.state, near.ctx);
  for (const land of levels) {
    for (const row of land.levels) {
      const level = levelId({ land: land.number, level: row.level });
      if (near.ctx.data.level(level).fights.length === NONE) continue;
      const f = stage({ ...view, ...FIRST, level }, NONE, ONE);
      const factor = landGoldFactor(f.state, f.ctx);
      if (factor !== first && today(f).sum < LEAST && Math.floor(LEAST * factor) !== LEAST) return level;
    }
  }
  return undefined;
}
/** A lethal hit with no revive (as ./settle.test.ts). */
function lethal(f: FieldFixture): void {
  hazard(f, { kind: 'circle', x: NONE, y: NONE, r: NONE }, 'Heavy', { own: { raw: f.state.rider.maxHp } });
  rider.takeHits(f.state, f.ctx);
  rider.death(f.state, f.ctx);
}
/** The least gold collected whose Defeat, with no quarter, pays `sum` or more today. */
function collectedFor(f: FieldFixture, sum: number): number {
  const floor = today(f).floor;
  let gold = NONE;
  while (Math.floor(gold * SHARE) + floor < sum) gold += ONE;
  return gold;
}

describe.each(VIEWS)('O2980: a save\'s first defeat at or after the first boss banks the larger of today\'s sum and first_defeat_least_gold (the lead\'s rf124 (2); BALANCE.md l.113, l.742, l.759; exact-rules G3); %s', (_at, view) => {
  it('(1) the setting is whole gold and more than a Defeat with nothing collected pays today; the level has a first boss time inside its length', () => {
    const f = stage({ ...view, ...FIRST });
    expect(Number.isInteger(LEAST)).toBe(true);
    expect(LEAST).toBeGreaterThan(today(f).sum);
    expect(times(f).boss).toBeGreaterThan(NONE);
    expect(times(f).boss).toBeLessThan(times(f).end);
  });

  it('(1) the control (row O3610): with the setting lowered for the ride to what a Defeat with nothing collected pays today, a first defeat adds nothing: the bank is today\'s sum', () => {
    const f = stage({ ...view, ...FIRST });
    const was = today(f);
    // The fixture's data is its own (makeFixture builds it anew): no other test reads this change.
    const number = f.data.number;
    f.data.number = (name) => (name === 'first_defeat_least_gold' ? was.sum : number(name));
    lethal(f);
    expect(f.state.gold.banked).toBe(was.sum);
    expect(receiptOf(f.state)).toMatchObject({ route: 'death', total: was.sum, defeatFloor: was.floor });
    expect(receiptOf(f.state)).not.toHaveProperty(ADDED);
  });

  it('(2) a first defeat on the tick of the first boss time banks the setting: the bank, the end of the run, the word runEnded and the receipt\'s whole say it', () => {
    const f = stage({ ...view, ...FIRST });
    const was = today(f);
    lethal(f);
    expect(f.state.run.phase).toBe('defeat');
    expect(f.state.gold.banked).toBe(LEAST);
    expect(f.state.run.end).toMatchObject({ route: 'death', bankedGold: LEAST });
    expect(f.ctx.takeEvents().filter((e) => e.type === 'runEnded')).toMatchObject([{ route: 'death', bankedGold: LEAST }]);
    expect(receiptOf(f.state)).toMatchObject({ route: 'death', total: LEAST, collected: NONE, kept: was.kept, notKept: NONE, quarterGold: was.quarters, clearBonus: NONE, firstClearBonus: NONE });
  });

  it('(3) the lines of the Defeat still add up to the whole: the death share, the quarters and the floor\'s line, which carries what was added; the receipt names what was added apart', () => {
    const quarters = ONE;
    const f = stage({ ...view, ...FIRST }, NONE, quarters);
    const was = today(f);
    expect(was.sum).toBeLessThan(LEAST);
    lethal(f);
    const receipt = receiptOf(f.state)!;
    expect(receipt.kept + receipt.quarterGold + receipt.defeatFloor).toBe(receipt.total);
    expect(receipt.total).toBe(LEAST);
    expect(receipt.quarterGold).toBe(was.quarters);
    expect(receipt).toHaveProperty(ADDED, LEAST - was.sum);
    expect(receipt.defeatFloor).toBe(was.floor + (LEAST - was.sum));
    expect(f.state.gold.lines[LINE.defeatFloor]).toBe(receipt.defeatFloor);
    expect(receipt.lines[LINE.defeatFloor]).toBe(receipt.defeatFloor);
  });

  it('(4) "the larger of todays sum and that setting": a sum above the setting is banked as it is, and a sum that is the setting is banked as it is; nothing is added', () => {
    for (const over of [ONE, NONE]) {
      const probe = stage({ ...view, ...FIRST });
      const f = stage({ ...view, ...FIRST }, collectedFor(probe, LEAST + over));
      const was = today(f);
      expect(was.sum).toBeGreaterThanOrEqual(LEAST + over);
      lethal(f);
      expect(f.state.gold.banked).toBe(was.sum);
      expect(receiptOf(f.state)).toMatchObject({ total: was.sum, kept: was.kept, defeatFloor: was.floor });
      expect(receiptOf(f.state)).not.toHaveProperty(ADDED);
    }
  });

  it('(5) "at or after the first boss": the tick of the first boss time, the next, and the level\'s last bank the setting; the tick before the first boss time banks today\'s sum', () => {
    const probe = stage({ ...view, ...FIRST });
    const last = times(probe).end - times(probe).boss;
    for (const past of [NONE, ONE, last]) {
      const f = stage({ ...view, ...FIRST }, NONE, NONE, past);
      lethal(f);
      expect(f.state.gold.banked, `${past} ticks after the first boss time`).toBe(LEAST);
    }
    const f = stage({ ...view, ...FIRST }, NONE, NONE, -ONE);
    const was = today(f);
    lethal(f);
    expect(f.state.gold.banked).toBe(was.sum);
    expect(receiptOf(f.state)).toMatchObject({ total: was.sum, defeatFloor: was.floor });
    expect(receiptOf(f.state)).not.toHaveProperty(ADDED);
  });

  it('(6) "a saves first defeat": a save defeated before banks today\'s sum, and so does a start that does not say', () => {
    const told: Partial<RunStart>[] = [{ defeatedBefore: true }, {}];
    for (const word of told) {
      const f = stage({ ...view, ...word });
      expect(f.state.meta.start.defeatedBefore).toBe(word.defeatedBefore);
      const was = today(f);
      lethal(f);
      expect(f.state.gold.banked).toBe(was.sum);
      expect(receiptOf(f.state)).toMatchObject({ total: was.sum, defeatFloor: was.floor });
      expect(receiptOf(f.state)).not.toHaveProperty(ADDED);
    }
  });

  for (const route of ['endRun', 'restart', 'leave'] as const satisfies readonly EndRoute[]) {
    it(`(7) "defeat": ${route} of a first ride at the first boss time banks the death share alone, as today`, () => {
      // Gold enough that the death share is a coin at least, and less than the setting.
      const probe = stage({ ...view, ...FIRST });
      const f = stage({ ...view, ...FIRST }, collectedFor(probe, today(probe).floor + ONE));
      const was = today(f);
      expect(was.kept).toBeGreaterThan(NONE);
      expect(was.kept).toBeLessThan(LEAST);
      field.endRun(f.state, f.ctx, route);
      expect(f.state.gold.banked).toBe(was.kept);
      expect(receiptOf(f.state)).toMatchObject({ route, total: was.kept, defeatFloor: NONE });
      expect(receiptOf(f.state)).not.toHaveProperty(ADDED);
    });
  }

  it('(7) the control (row O3610): the same ride at the same tick ended by a death banks the setting, and the receipt names what was added', () => {
    // The three ends of (7) differ from this ride by their route alone.
    const probe = stage({ ...view, ...FIRST });
    const f = stage({ ...view, ...FIRST }, collectedFor(probe, today(probe).floor + ONE));
    const was = today(f);
    expect(was.kept).toBeGreaterThan(NONE);
    expect(was.sum).toBeLessThan(LEAST);
    lethal(f);
    expect(f.state.gold.banked).toBe(LEAST);
    expect(receiptOf(f.state)).toMatchObject({ route: 'death', total: LEAST, kept: was.kept });
    expect(receiptOf(f.state)).toHaveProperty(ADDED, LEAST - was.sum);
  });

  it('(8) the setting is read where it is spent: with the data\'s number raised by one for the ride, the bank is the raised number', () => {
    const f = stage({ ...view, ...FIRST });
    // The fixture's data is its own (makeFixture builds it anew): no other test reads this change.
    const number = f.data.number;
    f.data.number = (name) => (name === 'first_defeat_least_gold' ? LEAST + ONE : number(name));
    lethal(f);
    expect(f.state.gold.banked).toBe(LEAST + ONE);
  });

  it('(9) no land\'s factor lies on the setting (row O3611): on a level of a land with another gold factor, a first defeat at the first boss time banks the setting as it stands', () => {
    const level = farLevel(view);
    expect(level, 'a level of a land with another gold factor, where the rule adds').toBeDefined();
    const near = stage({ ...view, ...FIRST }, NONE, ONE);
    const f = stage({ ...view, ...FIRST, level: level! }, NONE, ONE);
    const factor = landGoldFactor(f.state, f.ctx);
    expect(factor).not.toBe(landGoldFactor(near.state, near.ctx));
    const was = today(f);
    // The land's factor is at work on this ride: the same Defeat pays another sum today than on the first land.
    expect(was.sum).not.toBe(today(near).sum);
    expect(was.sum).toBeLessThan(LEAST);
    // The control of the clause: the setting times the factor is another whole number, so a factor laid on it would show.
    expect(Math.floor(LEAST * factor)).not.toBe(LEAST);
    lethal(f);
    expect(f.state.run.phase).toBe('defeat');
    expect(f.state.gold.banked).toBe(LEAST);
    const receipt = receiptOf(f.state)!;
    expect(receipt).toMatchObject({ route: 'death', total: LEAST, kept: was.kept, quarterGold: was.quarters });
    expect(receipt).toHaveProperty(ADDED, LEAST - was.sum);
    expect(receipt.defeatFloor).toBe(was.floor + (LEAST - was.sum));
  });
});
