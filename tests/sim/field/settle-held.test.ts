// The end of a run: what the sweep of Dec 9, 2026 found that no test of the field held (the record,
// work/reports/rider_field_builder.md, "THE SWEEP OF THE END OF A RUN"). Each test here stands on one throwaway
// change of src/sim/field/index.ts that every other test of the field let through; the change is named above it.
//
// The plan:
//   game-plan/GAME-PLAN-exact-rules.md l.97, G3: "Apply the land and Gold gain multipliers at earning, not
//     again at settlement. Sum exact adjusted amounts and take whole gold only once per settlement line; round a
//     partial share down. ... Defeat adds `defeat_floor` separately";
//   its table, l.107 to l.115: "Clear | Full collected gold, earned quarters, clear bonus and first-clear bonus
//     if owed", "Death or Fall | Death share of collected gold, earned quarters and `defeat_floor`", "End the
//     run | Death share only";
//   l.105, G7: "On a terminal loss while inside a formed boss or lord ring, store the fight identity, remaining
//     health and maximum health";
//   l.103, G5: "Record actual kills ... on every terminal route";
//   game-plan/BALANCE.md l.412: "Every amount is multiplied by the land's gold factor ... Gold gain multiplies
//     everything collected in the run";
//   game-plan/model/balance_model.py l.680 to l.695, `settle`: the quarters, the clear's bonuses and the floor
//     take the land's factor alone.
// No number of the game is typed: the land and the rank of the gold upgrade are the plan's own gold fixture
// (game-plan/model/check_build_output.txt), every sum is a setting, and the counts marked "the test's own" are
// no numbers of the game.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { levels, settingNumber } from '../../../src/data/index';
import { buildData, fieldZoomChoices, levelId, solidGap, ticksOf } from '../../../src/sim/contract/index';
import type { EndRoute, State } from '../../../src/sim/contract/index';
import { LINE, field, landGoldFactor, receiptOf } from '../../../src/sim/field/index';
import { cellSide, solidsNear } from '../../../src/sim/field/solids';
import { ROOT, body } from '../rider/helpers';
import { TEST_LIMIT_MS } from '../rider/ride-limit';
import { fieldFixture } from './helpers';
import type { FieldFixture } from './helpers';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

/** The plan's gold fixture: a land past the first and a rank of the gold upgrade. */
const fixtureLine = readFileSync(join(ROOT, 'game-plan', 'model', 'check_build_output.txt'), 'utf8').split('\n').find((l) => l.includes('Gold fixture'))!;
const named = /land (\d+) with rank (\d+) gold upgrade/.exec(fixtureLine)!;
const [LAND, RANK] = [Number(named[1]), Number(named[2])];
const GAIN = 1 + RANK * settingNumber('up_gold');
/** The raw gold earned before the end: a pouch's. */
const RAW = settingNumber('pouch');
const SHARE = settingNumber('gold_kept_on_death');
const SETTLE = ticksOf(settingNumber('victory_settle_s'));
/** The test's own: a run level, a count of kills, a world tick and a wave tick that differ. No number of the game. */
const OWN = { level: 3, kills: 12, tick: 9, wave: 4 } as const;

/** The rows of the field's view a ride may start at, as the data lists them. */
const ROWS: readonly number[] = fieldZoomChoices(buildData());

type Loss = Exclude<EndRoute, 'clear'>;
const LOSSES: readonly Loss[] = ['death', 'endRun', 'restart', 'leave'];

/** A run on the fixture's land with the fixture's Gold gain, gold earned and every quarter of the level reached. */
function earned(start = {}): { f: FieldFixture; quarters: number; factor: number } {
  const f = fieldFixture(start);
  f.state.meta.level = { land: LAND, level: f.state.meta.level.level };
  f.state.build.derived.goldMult = GAIN;
  const level = f.ctx.data.level(f.state.meta.start.level);
  level.quarterMarksS.forEach((_, i) => field.quarter(f.state, f.ctx, i + 1));
  field.addGold(f.state, f.ctx, RAW, LINE.pouch);
  f.state.clock.tick = 1;
  return { f, quarters: level.quarterMarksS.length, factor: landGoldFactor(f.state, f.ctx) };
}
/** The fly-in of a Clear begun, to its end or one settling's length of ticks, whichever is first. */
function flyIn(f: FieldFixture): void {
  for (let i = 0; f.state.run.phase === 'settling' && i <= SETTLE; i++) {
    f.state.clock.tick += 1;
    field.settle(f.state, f.ctx);
  }
}
/** A lord's fight laid by hand, his ring locked, as tests/sim/field/receipt-stages.test.ts lays it. */
function lordIn(f: FieldFixture, stage: NonNullable<State['boss']>['stage'], hp: number): void {
  const maxHp = settingNumber('knight_health');
  const lord = body(f, f.state.view.w, 0, { form: 'boss', hpClass: 'Lord', owner: 'boss', contact: false, targetable: stage === 'fight', hp, maxHp });
  const phases = settingNumber('lord_phases');
  f.state.boss = {
    fight: 0, last: true, card: 'test-lord', enemyId: lord.id, stage, warningUntil: 0,
    ring: { x: 0, y: 0, r: f.state.view.w, locked: true }, open: false, openUntil: 0, own: {}, phase: phases, phases,
  };
}

describe('exact-rules G3: the land and the Gold gain are applied at earning, not again at the settlement', () => {
  it('the bed: on the fixture\'s land the Gold gain would move each line of the settlement were it applied', () => {
    const { factor } = earned();
    expect(GAIN).toBeGreaterThan(1);
    expect(factor).toBeGreaterThan(1);
    for (const name of ['quarter_bonus', 'clear_bonus', 'first_clear_bonus', 'defeat_floor'] as const) {
      expect(Math.floor(settingNumber(name) * factor * GAIN), name).toBeGreaterThan(Math.floor(settingNumber(name) * factor));
    }
  });

  // The changes: quarterGold, clearBonus and firstClearBonus of a Clear each times state.build.derived.goldMult.
  it('a Clear: the collected gold has the gain, once; the quarters, the clear bonus and the first-clear bonus have the land\'s factor alone', () => {
    const { f, quarters, factor } = earned();
    field.beginClear(f.state, f.ctx);
    flyIn(f);
    const collected = Math.floor(RAW * factor * GAIN);
    const quarterGold = Math.floor(quarters * settingNumber('quarter_bonus') * factor);
    const clearBonus = Math.floor(settingNumber('clear_bonus') * factor);
    const firstClearBonus = Math.floor(settingNumber('first_clear_bonus') * factor);
    expect(receiptOf(f.state)).toMatchObject({
      route: 'clear', collected, kept: collected, quarterGold, clearBonus, firstClearBonus, defeatFloor: 0,
      total: collected + quarterGold + clearBonus + firstClearBonus,
    });
    expect(f.state.gold.banked).toBe(collected + quarterGold + clearBonus + firstClearBonus);
  });

  // The changes: quarterGold and defeatFloor of a death each times the gain; kept times the gain or the factor again.
  it('a death: the death share of the collected gold, which has the gain once; the quarters and the defeat floor have the land\'s factor alone', () => {
    const { f, quarters, factor } = earned();
    field.endRun(f.state, f.ctx, 'death');
    const kept = Math.floor(RAW * factor * GAIN * SHARE);
    const quarterGold = Math.floor(quarters * settingNumber('quarter_bonus') * factor);
    const defeatFloor = Math.floor(settingNumber('defeat_floor') * factor);
    expect(receiptOf(f.state)).toMatchObject({
      route: 'death', collected: Math.floor(RAW * factor * GAIN), kept, quarterGold, defeatFloor, clearBonus: 0, firstClearBonus: 0,
      total: kept + quarterGold + defeatFloor,
    });
    expect(f.state.gold.banked).toBe(kept + quarterGold + defeatFloor);
  });
});

describe('game-plan/BALANCE.md l.1009: "A clear also pays the three it has passed"', () => {
  // The model pays every mark on a clear (balance_model.py l.684); the field pays the marks reached. They are
  // one where no level can be cleared before its last mark: the level ends with its last fight.
  it('on every level of every land the last fight stands past the last quarter mark of the wave clock', () => {
    const data = buildData();
    let asked = 0;
    for (const land of levels) {
      for (const l of land.levels) {
        const level = data.level(levelId({ land: land.number, level: l.level }));
        const last = level.fights.filter((f) => f.last);
        expect(last.length, `land ${land.number}, level ${l.level}`).toBe(1);
        expect(level.quarterMarksS.length, `land ${land.number}, level ${l.level}`).toBeGreaterThan(0);
        for (const mark of level.quarterMarksS) expect(last[0]!.atS, `land ${land.number}, level ${l.level}`).toBeGreaterThan(mark);
        asked += 1;
      }
    }
    expect(asked).toBeGreaterThan(levels.length);
  });
});

describe('the lines of the settlement: a line that pays nothing is not written', () => {
  // The changes: each `if (x > 0) lines[...] = x` of settleRun written whatever x is.
  it('a run ended with no quarter reached has no quarter line; a loss has no line of a clear; End the run, Restart and Leave have no floor line', () => {
    for (const route of LOSSES) {
      const f = fieldFixture();
      field.addGold(f.state, f.ctx, RAW, LINE.pouch);
      field.endRun(f.state, f.ctx, route);
      const lines = Object.keys(receiptOf(f.state)!.lines);
      expect(lines, route).toContain(LINE.pouch);
      expect(lines, route).not.toContain(LINE.quarter);
      expect(lines, route).not.toContain(LINE.clear);
      expect(lines, route).not.toContain(LINE.firstClear);
      expect(lines.includes(LINE.defeatFloor), route).toBe(route === 'death');
      expect(Object.keys(f.state.gold.lines), route).toEqual(lines);
    }
  });

  it('a Clear of a level cleared before has no first-clear line and no floor line', () => {
    const f = fieldFixture({ clearedBefore: true });
    f.state.clock.tick = 1;
    field.beginClear(f.state, f.ctx);
    flyIn(f);
    const lines = Object.keys(receiptOf(f.state)!.lines);
    expect(lines).toContain(LINE.clear);
    expect(lines).not.toContain(LINE.firstClear);
    expect(lines).not.toContain(LINE.defeatFloor);
    expect(lines).not.toContain(LINE.quarter); // no mark was reached in this bed
  });
});

describe('exact-rules G7: the fight of a loss', () => {
  // The change: the fight read on a Clear too (`route !== 'clear'` out).
  it('a Clear names no fight, though the lord still stands dying in his locked ring; the same state lost names him', () => {
    const lost = fieldFixture();
    lordIn(lost, 'dying', 0);
    field.endRun(lost.state, lost.ctx, 'endRun');
    expect(receiptOf(lost.state)?.fight).not.toBeNull();
    const won = fieldFixture();
    lordIn(won, 'dying', 0);
    won.state.clock.tick = 1;
    field.beginClear(won.state, won.ctx);
    flyIn(won);
    expect(won.state.run.phase).toBe('victory');
    expect(receiptOf(won.state)).toMatchObject({ route: 'clear', fight: null });
  });

  // The change: hp read as it stands (`Math.max(0, body.hp)` out).
  it('a body struck past nothing has nothing left on the receipt, never less', () => {
    const f = fieldFixture();
    const maxHp = settingNumber('knight_health');
    lordIn(f, 'fight', -maxHp * SHARE);
    field.endRun(f.state, f.ctx, 'death');
    expect(receiptOf(f.state)?.fight).toEqual({ fight: 0, card: 'test-lord', hp: 0, maxHp });
  });
});

describe('the receipt and the run\'s end carry the run as it stood (exact-rules G5)', () => {
  // The changes: runLevel and kills of the receipt and of state.run.end as 0; damageByWeapon as {}; the receipt's
  // damageByWeapon and its lines the run's own objects, not copies.
  for (const route of LOSSES) {
    it(`${route}: the run level, the kills, the damage by weapon, the world tick and the wave tick`, () => {
      const f = fieldFixture();
      f.state.xp.level = OWN.level;
      f.state.stats.kills = OWN.kills;
      f.state.stats.damageByWeapon = { 'test-weapon': RAW };
      f.state.clock.tick = OWN.tick;
      f.state.clock.wave = OWN.wave;
      field.endRun(f.state, f.ctx, route);
      const receipt = receiptOf(f.state)!;
      expect(receipt).toMatchObject({ route, runLevel: OWN.level, kills: OWN.kills, tick: OWN.tick, waveTick: OWN.wave, damageByWeapon: { 'test-weapon': RAW } });
      expect(f.state.run.end).toEqual({ route, tick: OWN.tick, bankedGold: receipt.total, runLevel: OWN.level, kills: OWN.kills });
      // The receipt holds its own copy: what the run's ledger does after the end does not move it.
      f.state.stats.damageByWeapon['test-weapon'] = 0;
      expect(receiptOf(f.state)!.damageByWeapon).toEqual({ 'test-weapon': RAW });
      const lines = { ...receipt.lines };
      field.addGold(f.state, f.ctx, RAW, LINE.pouch);
      expect(receiptOf(f.state)!.lines).toEqual(lines);
    });
  }

  // The changes: `state.run.overlay = null` out; `state.run.settleUntil = 0` out.
  it('a prompt open at the end is closed, and a Clear\'s settling time is spent', () => {
    const f = fieldFixture();
    f.state.run.overlay = { kind: 'revive', inputFrom: 0 };
    field.endRun(f.state, f.ctx, 'endRun');
    expect(f.state.run.overlay).toBeNull();
    const won = fieldFixture();
    won.state.clock.tick = 1;
    field.beginClear(won.state, won.ctx);
    expect(won.state.run.settleUntil).toBe(1 + SETTLE);
    flyIn(won);
    expect(won.state.run.phase).toBe('victory');
    expect(won.state.run.settleUntil).toBe(0);
  });
});

describe('at Clear (exact-rules F4, F5)', () => {
  // The changes: the coin's pickupCollected not sent; sent with the raw gold in place of the gold credited.
  // RIDDEN AT EVERY ROW of field_zoom_start_choices, the start giving the row (row O3202 of the keeper's list,
  // found by floor reader 5 on Dec 11, 2026). The hand asks the coin at a corner of the window, and where
  // that corner is hangs on the view. "Where it lay" is where the FIELD laid it: the place asked, or, where
  // a rock of the fixture's land stands at that place, the nearest place free of it (src/sim/field/solids.ts,
  // freePlace). At the closest row a rock of the land stands at the corner, and a clause that asked the tell
  // at the place the hand named stood on the stored row.
  const laidAs = { asked: 0, moved: 0 };
  for (const row of ROWS) {
    it(`a coin on the ground is told once, where it lay, on its own line, with the gold credited for it (the view's row ${row})`, () => {
      const { f, factor } = earned({ fieldZoomStart: row });
      expect(f.state.view.zoom).toBe(row);
      const at = { x: -f.state.view.w, y: f.state.view.h };
      field.place(f.state, f.ctx, { kind: 'coin', pos: { ...at }, gold: settingNumber('coin'), line: LINE.coin });
      // One coin lies, where the field laid it.
      expect(f.state.field.coins.length).toBe(1);
      const lay = { ...f.state.field.coins[0]!.pos };
      if (lay.x === at.x && lay.y === at.y) laidAs.asked += 1;
      else {
        // Not at the place asked: a rock of the land stands there, and the coin lies farther from it.
        const rocks = solidsNear(f.state, f.ctx, at, cellSide(f.ctx));
        expect(rocks.some((s) => solidGap(s.shape, lay.x, lay.y) > solidGap(s.shape, at.x, at.y))).toBe(true);
        laidAs.moved += 1;
      }
      f.ctx.takeEvents();
      field.beginClear(f.state, f.ctx);
      const told = f.ctx.takeEvents().filter((e) => e.type === 'pickupCollected');
      const credited = settingNumber('coin') * factor * GAIN;
      expect(credited).not.toBe(settingNumber('coin'));
      expect(told.length).toBe(1);
      expect(told[0]).toMatchObject({ type: 'pickupCollected', kind: LINE.coin, amount: credited, pos: lay });
      expect(f.state.gold.lines[LINE.coin]).toBe(credited);
    });
  }

  it('the bed: every row was ridden, and at one of them at least the coin lay at the very place asked', () => {
    expect(laidAs.asked + laidAs.moved).toBe(ROWS.length);
    expect(laidAs.asked).toBeGreaterThan(0);
  });

  // The change: the fly-in's step up the screen taken toward the rider's x.
  it('the fly-in goes to where the rider stands, nearer on each axis every tick, and is with him as it ends', () => {
    const f = fieldFixture();
    f.state.rider.pos = { x: 0, y: f.state.view.h };
    f.state.rider.prev = { ...f.state.rider.pos };
    field.place(f.state, f.ctx, { kind: 'gem', pos: { x: f.state.view.w, y: 0 }, xp: settingNumber('xp_fodder') });
    field.place(f.state, f.ctx, { kind: 'coin', pos: { x: -f.state.view.w, y: -f.state.view.h }, gold: settingNumber('coin'), line: LINE.coin });
    f.state.clock.tick = 1;
    field.beginClear(f.state, f.ctx);
    const things = (): { pos: { x: number; y: number } }[] => [f.state.field.gems[0]!, f.state.field.coins[0]!];
    const off = (): number[] => things().flatMap((t) => [Math.abs(t.pos.x - f.state.rider.pos.x), Math.abs(t.pos.y - f.state.rider.pos.y)]);
    let last = off();
    for (let i = 1; i < SETTLE; i++) {
      f.state.clock.tick += 1;
      field.settle(f.state, f.ctx);
      const now = off();
      now.forEach((d, k) => expect(d, `tick ${i}, way ${k}`).toBeLessThan(last[k]!));
      last = now;
    }
    expect(f.state.run.phase).toBe('settling');
    for (const t of things()) {
      expect(Math.hypot(t.pos.x - f.state.rider.pos.x, t.pos.y - f.state.rider.pos.y)).toBeLessThanOrEqual(settingNumber('pickup_collect_radius_L'));
    }
  });

  // The change: `solidsWindow(state, ctx)` of settle out.
  it('the solids near the view follow the camera through the settling', () => {
    const f = fieldFixture();
    f.state.clock.tick = 1;
    field.beginClear(f.state, f.ctx);
    const before = structuredClone(f.state.field.solids ?? []);
    // The camera's way back from a ring (rider.settleCamera), here a whole view to the side and up.
    f.state.view.x += f.state.view.w;
    f.state.view.y += f.state.view.h;
    const copy = structuredClone(f.state);
    field.solidsWindow(copy, f.ctx);
    expect(copy.field.solids).not.toEqual(before); // the bed: the list of that place is another
    f.state.clock.tick += 1;
    field.settle(f.state, f.ctx);
    expect(f.state.run.phase).toBe('settling');
    expect(f.state.field.solids).toEqual(copy.field.solids);
  });
});
