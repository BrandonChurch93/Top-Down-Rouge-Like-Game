// THE CLEAR AT THE END OF A FIRST RIDE THAT IS WON, the field's part: the fly-in and the payout. Clauses of the
// plan that the sweep of Dec 9, 2026 (the lead's order of 2:16 AM MT, point (b); one exact change at a time
// laid over src/sim/field/index.ts and put back) found held by no fast test of the field. Each test here was
// seen red on its throwaway change.
//  - game-plan/GAME-PLAN-exact-rules.md l.85 (F4): "Settle every already-dropped gem and coin, even off
//    camera, before showing the fly-in. Play the fly-in for `victory_settle_s`, then show Victory. ... Pay
//    chest base gold under D9 ... no damage or movement during this finish."
//  - l.87 (F5): "The fly-in is presentation, not a second payout step. Show gold sources already collected,
//    final loose gold, ground-chest gold, survival and clear bonuses, any first-clear bonus ... once."
//  - l.97 (G3): "Sum exact adjusted amounts and take whole gold only once per settlement line; round a partial
//    share down."; l.99 (G4): "Longest survived keeps the greater of the saved best and this run's wave-clock
//    time".
//  - game-plan/BALANCE.md l.412: "Every amount is multiplied by the land's gold factor `1 + 0.25 x (land - 1)`
//    (`land_gold_step`)"; game-plan/model/balance_model.py l.680 to l.695, `settle`: the quarters' line is
//    whole gold taken once of quarters x quarter_bonus x the land's factor.
// No expected number is typed: each is a setting, computed from settings, or read from the state.
import { describe, expect, it, vi } from 'vitest';
import { levels, settingNumber } from '../../../src/data/index';
import { levelId, ticksOf } from '../../../src/sim/contract/index';
import type { Vec } from '../../../src/sim/contract/index';
import { LINE, PROP, field, receiptOf } from '../../../src/sim/field/index';
import { fieldFixture } from './helpers';
import type { FieldFixture } from './helpers';
import { TEST_LIMIT_MS } from '../rider/ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const TWO = 1 + 1;
const SETTLE = ticksOf(settingNumber('victory_settle_s'));
const COIN = settingNumber('coin');
const SHARE = settingNumber('gold_kept_on_death');
/** The land's gold factor (BALANCE.md l.412). */
const factorOf = (land: number): number => 1 + settingNumber('land_gold_step') * (land - 1);
/** A hair of a length: the root of the machine's own step of a number, of that length. */
const hair = (size: number): number => size * Math.sqrt(Number.EPSILON);
/** A fixture on the first level of a land. */
const onLand = (land: number, start = {}): FieldFixture => fieldFixture({ level: levelId({ land, level: levels[0]!.levels[0]!.level }), ...start });
/** The settling played to its end: the ticks it took. */
function flyIn(f: FieldFixture): number {
  let ticks = 0;
  while (f.state.run.phase === 'settling' && ticks <= SETTLE + 1) {
    f.state.clock.tick += 1;
    ticks += 1;
    field.settle(f.state, f.ctx);
  }
  return ticks;
}
/** The Clear begun on tick 1 of a fixture. */
function clear(f: FieldFixture): void {
  f.state.clock.tick = 1;
  field.beginClear(f.state, f.ctx);
  expect(f.state.run.phase).toBe('settling');
}

describe('the fly-in brings every gem and coin to the knight (exact-rules F4 l.85, F5 l.87)', () => {
  it('(1) each thing, near or off camera, comes nearer on every tick along both of its ways, and on the last tick of the fly-in it is at the knight', () => {
    const f = fieldFixture();
    const at = f.state.rider.pos;
    const far = f.state.view.w;
    // Each off both of his lines, so that a flight along one way alone is seen.
    const places: Vec[] = [
      { x: at.x + far, y: at.y + far / TWO },
      { x: at.x - far / TWO, y: at.y - far },
      { x: at.x + settingNumber('pickup_reach_L'), y: at.y - settingNumber('pickup_collect_radius_L') },
    ];
    field.place(f.state, f.ctx, { kind: 'gem', pos: { ...places[0]! }, xp: settingNumber('xp_fodder') });
    field.place(f.state, f.ctx, { kind: 'coin', pos: { ...places[1]! }, gold: COIN, line: LINE.coin });
    field.place(f.state, f.ctx, { kind: 'gem', pos: { ...places[TWO]! }, xp: settingNumber('xp_fodder') });
    clear(f);
    const things = (): Vec[] => [...f.state.field.gems, ...f.state.field.coins].map((t) => ({ ...t.pos }));
    let before = things();
    expect(before.length).toBe(places.length);
    let last = before;
    let ticks = 0;
    for (;;) {
      f.state.clock.tick += 1;
      ticks += 1;
      field.settle(f.state, f.ctx);
      if (f.state.run.phase !== 'settling') break;
      const now = things();
      now.forEach((p, i) => {
        expect(Math.abs(p.x - at.x)).toBeLessThan(Math.abs(before[i]!.x - at.x));
        expect(Math.abs(p.y - at.y)).toBeLessThan(Math.abs(before[i]!.y - at.y));
      });
      before = now;
      last = now;
      expect(ticks).toBeLessThan(SETTLE);
    }
    // Victory on the tick the fly-in ends; the tick before it every thing had come to him.
    expect(ticks).toBe(SETTLE);
    expect(f.state.run.phase).toBe('victory');
    for (const p of last) {
      expect(Math.abs(p.x - at.x)).toBeLessThanOrEqual(hair(far));
      expect(Math.abs(p.y - at.y)).toBeLessThanOrEqual(hair(far));
    }
    expect(f.state.field.gems).toEqual([]);
    expect(f.state.field.coins).toEqual([]);
  });

  it('(2) the settling is the Clear\'s alone: asked in live play it ends nothing, pays nothing and moves nothing', () => {
    const f = fieldFixture();
    field.place(f.state, f.ctx, { kind: 'gem', pos: { x: f.state.rider.pos.x + f.state.view.w, y: f.state.rider.pos.y }, xp: settingNumber('xp_fodder') });
    field.place(f.state, f.ctx, { kind: 'coin', pos: { x: f.state.rider.pos.x, y: f.state.rider.pos.y + f.state.view.w }, gold: COIN, line: LINE.coin });
    f.state.clock.tick = 1;
    const ground = (): string => JSON.stringify([f.state.field.gems, f.state.field.coins]);
    const before = ground();
    field.settle(f.state, f.ctx);
    expect(f.state.run.phase).toBe('live');
    expect(f.state.run.end).toBeNull();
    expect(receiptOf(f.state)).toBeNull();
    expect(f.state.gold.banked).toBe(0);
    expect(ground()).toBe(before);
  });

  it('(3) no damage in the finish: a weapon\'s hit on a breakable in the settling breaks nothing and lays nothing', () => {
    const f = fieldFixture();
    f.state.field.props.push({ id: 0, pos: { x: f.state.rider.pos.x + f.state.view.w, y: f.state.rider.pos.y }, kind: PROP.standard, hp: 0, radius: settingNumber('prop_small_radius_L') });
    clear(f);
    expect(field.hitProp!(f.state, f.ctx, 0, 'test-weapon')).toBe(false);
    expect(f.state.field.props.length).toBe(1);
    expect(f.state.field.coins).toEqual([]);
  });
});

describe('whole gold is taken once for each line, a part rounded down (exact-rules G3 l.97)', () => {
  /** The first land where one coin's credit is not whole gold. */
  const land = levels.find((l) => !Number.isInteger(COIN * factorOf(l.number)))!;

  it('(4) a clear keeps the collected gold rounded down, not up', () => {
    expect(land).toBeDefined();
    const f = onLand(land.number);
    field.addGold(f.state, f.ctx, COIN, LINE.coin);
    const collected = COIN * factorOf(land.number);
    expect(f.state.gold.collected).toBe(collected);
    expect(Math.floor(collected)).toBeLessThan(collected);
    clear(f);
    flyIn(f);
    expect(receiptOf(f.state)).toMatchObject({ route: 'clear', collected: Math.floor(collected), kept: Math.floor(collected), notKept: 0 });
    const bonuses = Math.floor(settingNumber('clear_bonus') * factorOf(land.number)) + Math.floor(settingNumber('first_clear_bonus') * factorOf(land.number));
    expect(f.state.gold.banked).toBe(Math.floor(collected) + bonuses);
  });

  it.each(['death', 'endRun', 'restart', 'leave'] as const)('(5) the end by %s keeps the death share of the collected gold rounded down, not up', (route) => {
    const f = fieldFixture();
    field.addGold(f.state, f.ctx, COIN, LINE.coin);
    const share = f.state.gold.collected * SHARE;
    // The bed holds: the share of one coin is not whole gold.
    expect(Math.floor(share)).toBeLessThan(share);
    f.state.clock.tick = 1;
    field.endRun(f.state, f.ctx, route);
    expect(receiptOf(f.state)!.kept).toBe(Math.floor(share));
    expect(receiptOf(f.state)!.notKept).toBe(Math.floor(f.state.gold.collected) - Math.floor(share));
  });

  it('(6) the quarters\' line of a clear is whole gold taken once of quarters x quarter_bonus x the land\'s factor, in every land', () => {
    const bonus = settingNumber('quarter_bonus');
    let landCounts = false;
    let onceCounts = false;
    for (const l of levels) {
      const f = onLand(l.number);
      const marks = f.ctx.data.level(f.state.meta.start.level).quarterMarksS.length;
      for (let q = 1; q <= marks; q++) field.quarter(f.state, f.ctx, q);
      clear(f);
      flyIn(f);
      const want = Math.floor(marks * bonus * factorOf(l.number));
      expect(receiptOf(f.state)!.quarterGold).toBe(want);
      expect(f.state.gold.lines[LINE.quarter]).toBe(want);
      if (want !== Math.floor(marks * bonus)) landCounts = true;
      if (want !== marks * Math.floor(bonus * factorOf(l.number))) onceCounts = true;
    }
    // The bed holds: in some land the factor moves the line, and in some land rounding each quarter apart would move it.
    expect(landCounts).toBe(true);
    expect(onceCounts).toBe(true);
  });
});

describe('the receipt of a clear shows each source once (exact-rules F5 l.87)', () => {
  it('(7) the clear bonus and the first-clear bonus each stand on a line of their own; a level cleared before has no first-clear line', () => {
    const first = fieldFixture();
    clear(first);
    flyIn(first);
    const lines = receiptOf(first.state)!.lines;
    expect(lines[LINE.clear]).toBe(settingNumber('clear_bonus'));
    expect(lines[LINE.firstClear]).toBe(settingNumber('first_clear_bonus'));
    expect(first.state.gold.lines[LINE.clear]).toBe(settingNumber('clear_bonus'));
    expect(first.state.gold.lines[LINE.firstClear]).toBe(settingNumber('first_clear_bonus'));
    const again = fieldFixture({ clearedBefore: true });
    clear(again);
    flyIn(again);
    expect(receiptOf(again.state)!.lines[LINE.clear]).toBe(settingNumber('clear_bonus'));
    expect(LINE.firstClear in receiptOf(again.state)!.lines).toBe(false);
  });

  it('(8) the gold of a ground chest never opened stands on the receipt as it was credited', () => {
    const f = fieldFixture();
    const base = f.ctx.data.numbers('chest_gold')[0]!;
    f.state.field.chests.push({ id: 0, pos: { x: f.state.rider.pos.x + f.state.view.w, y: f.state.rider.pos.y }, source: 'elite', baseGold: base, opened: false, touched: false });
    clear(f);
    flyIn(f);
    expect(base).toBeGreaterThan(0);
    expect(receiptOf(f.state)!.chestGoldAtEnd).toBe(base);
    expect(receiptOf(f.state)!.lines[LINE.chestAtEnd]).toBe(base);
    expect(receiptOf(f.state)!.collected).toBe(base);
  });

  it.each(['clear', 'death'] as const)('(9) the receipt of the end by %s holds the wave clock\'s tick, not the world\'s', (route) => {
    const f = fieldFixture();
    f.state.clock.wave = SETTLE;
    f.state.clock.tick = SETTLE + SETTLE + SETTLE;
    if (route === 'clear') {
      field.beginClear(f.state, f.ctx);
      flyIn(f);
    } else {
      field.endRun(f.state, f.ctx, route);
    }
    const receipt = receiptOf(f.state)!;
    expect(receipt.route).toBe(route);
    expect(receipt.waveTick).toBe(SETTLE);
    expect(receipt.tick).toBe(f.state.clock.tick);
    expect(receipt.waveTick).not.toBe(receipt.tick);
  });
});
