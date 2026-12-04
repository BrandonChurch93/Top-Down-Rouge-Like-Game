// S9 of work/PHASE-1-MAP.md, 3.8: J9 and J18 (100 collected gold and one quarter on LA1: Fall banks 110, End
// the run banks 75), and a full clear banks every quarter, the clear bonus and the first-clear bonus on top
// of the collected gold. Every expected number is read from the plan's kept cases
// (src/data/plan-tables/GAME-PLAN-exact-rules.json) and from the settings; none is typed.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { stubModules, ticksOf } from '../../../src/sim/contract/index';
import type { EndRoute, InputEvent } from '../../../src/sim/contract/index';
import { LINE, field, landGoldFactor, receiptOf } from '../../../src/sim/field/index';
import { rider } from '../../../src/sim/rider/index';
import { ROOT, body, exactCase, hazard } from '../rider/helpers';
import { fieldFixture } from './helpers';
import type { FieldFixture } from './helpers';
import { TEST_LIMIT_MS } from '../rider/ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const J9 = exactCase('J9');
const J18 = exactCase('J18');
const given = /(\d+) collected gold, one quarter reached at LA(\d+)/.exec(J9[1]!)!;
const COLLECTED = Number(given[1]);
const LAND = Number(given[2]);
const pays = /Defeat pays (\d+) \+ (\d+) \+ (\d+) = (\d+)/.exec(J9[3]!)!;
const [KEPT, QUARTER, FLOOR, DEFEAT] = [Number(pays[1]), Number(pays[2]), Number(pays[3]), Number(pays[4])];
const banks = /Fall banks (\d+) and opens Defeat; End the run banks (\d+)/.exec(J18[3]!)!;
const [FALL, END_RUN] = [Number(banks[1]), Number(banks[2])];

/** The state of J9 and J18: the plan's collected gold and one quarter reached on the first land. */
function caseState(start = {}): FieldFixture {
  const f = fieldFixture(start);
  expect(f.state.meta.level.land).toBe(LAND);
  field.addGold(f.state, f.ctx, COLLECTED, LINE.coin);
  field.quarter(f.state, f.ctx, 1);
  f.state.clock.tick = 1;
  return f;
}
function lethal(f: FieldFixture): void {
  hazard(f, { kind: 'circle', x: 0, y: 0, r: 0 }, 'Heavy', { own: { raw: f.state.rider.maxHp } });
  rider.takeHits(f.state, f.ctx);
  rider.death(f.state, f.ctx);
}

describe('the plan\'s cases agree with the settings', () => {
  it('J9: the death share, one quarter and the defeat floor', () => {
    expect(KEPT).toBe(Math.floor(COLLECTED * settingNumber('gold_kept_on_death')));
    expect(QUARTER).toBe(settingNumber('quarter_bonus'));
    expect(FLOOR).toBe(settingNumber('defeat_floor'));
    expect(DEFEAT).toBe(KEPT + QUARTER + FLOOR);
  });
  it('J18: Fall banks what Defeat pays; End the run banks the death share alone', () => {
    expect(FALL).toBe(DEFEAT);
    expect(END_RUN).toBe(KEPT);
  });
});

describe('J9: death', () => {
  it('a lethal hit with no revive: Defeat pays the death share, the quarter and the floor, each apart', () => {
    const f = caseState();
    f.ctx.takeEvents();
    lethal(f);
    expect(f.state.run.phase).toBe('defeat');
    expect(f.state.gold.banked).toBe(DEFEAT);
    expect(f.state.run.end).toMatchObject({ route: 'death', bankedGold: DEFEAT, tick: f.state.clock.tick });
    expect(receiptOf(f.state)).toMatchObject({
      route: 'death', collected: COLLECTED, kept: KEPT, notKept: COLLECTED - KEPT, quarters: 1, quarterGold: QUARTER,
      defeatFloor: FLOOR, clearBonus: 0, firstClearBonus: 0, total: DEFEAT,
    });
    expect(f.state.gold.lines).toMatchObject({ [LINE.coin]: COLLECTED, [LINE.quarter]: QUARTER, [LINE.defeatFloor]: FLOOR });
    const events = f.ctx.takeEvents();
    expect(events.filter((e) => e.type === 'runEnded')).toMatchObject([{ route: 'death', bankedGold: DEFEAT }]);
    expect(f.ctx.asks.at(-1)).toBe('end'); // the checkpoint of the end is asked of the loop
    // No card opens, and nothing loose is pulled in.
    expect(f.state.run.overlay).toBeNull();
    expect(f.xp).toEqual([]);
  });

  it('gems and coins on the ground are not pulled in by a death', () => {
    const f = caseState();
    const far = f.state.view.w;
    field.place(f.state, f.ctx, { kind: 'gem', pos: { x: far, y: 0 }, xp: settingNumber('xp_fodder') });
    field.place(f.state, f.ctx, { kind: 'coin', pos: { x: far, y: 0 }, gold: settingNumber('pouch'), line: LINE.pouch });
    lethal(f);
    expect(f.state.gold.banked).toBe(DEFEAT);
    expect(f.xp).toEqual([]);
  });

  it('the run is paid once', () => {
    const f = caseState();
    lethal(f);
    field.endRun(f.state, f.ctx, 'death');
    field.endRun(f.state, f.ctx, 'endRun');
    expect(f.state.gold.banked).toBe(DEFEAT);
    expect(f.state.run.end?.route).toBe('death');
  });
});

describe('J18: Fall against ending a ride', () => {
  it('Fall at the revive prompt banks what Defeat pays and opens Defeat', () => {
    const f = caseState({ purchases: { extraReroll: false, chestRedraw: false, revive: true } });
    lethal(f);
    expect(f.state.run.overlay?.kind).toBe('revive');
    expect(f.state.gold.banked).toBe(0); // nothing is settled under the prompt
    const fall: InputEvent = { type: 'prompt', prompt: 'revive', rise: false, tick: (f.state.run.overlay as { inputFrom: number }).inputFrom };
    rider.overlayInput(f.state, f.ctx, fall);
    expect(f.state.gold.banked).toBe(FALL);
    expect(f.state.run.phase).toBe('defeat');
  });

  for (const route of ['endRun', 'restart', 'leave'] as const satisfies readonly EndRoute[]) {
    it(`${route}: the death share alone, no quarter and no floor; the run is over and not a Defeat`, () => {
      const f = caseState();
      field.endRun(f.state, f.ctx, route);
      expect(f.state.gold.banked).toBe(END_RUN);
      expect(f.state.run.phase).toBe('ended');
      expect(receiptOf(f.state)).toMatchObject({ route, kept: KEPT, quarterGold: 0, defeatFloor: 0, total: END_RUN, quarters: 1 });
    });
  }
});

describe('a full clear', () => {
  const settle = ticksOf(settingNumber('victory_settle_s'));
  /** Every quarter of the level reached, the plan's collected gold, then Clear. */
  function cleared(start = {}): { f: FieldFixture; quarters: number } {
    const f = fieldFixture(start);
    const level = f.ctx.data.level(f.state.meta.start.level);
    expect(level.fights.some((x) => x.row.lord === true)).toBe(false);
    level.quarterMarksS.forEach((_, i) => field.quarter(f.state, f.ctx, i + 1));
    field.addGold(f.state, f.ctx, COLLECTED, LINE.coin);
    f.state.clock.tick = 1;
    field.beginClear(f.state, f.ctx);
    return { f, quarters: level.quarterMarksS.length };
  }
  function flyIn(f: FieldFixture): number {
    let ticks = 0;
    while (f.state.run.phase === 'settling' && ticks <= settle + 1) {
      f.state.clock.tick += 1;
      ticks += 1;
      field.settle(f.state, f.ctx);
    }
    return ticks;
  }

  it('banks every quarter, the clear bonus and the first-clear bonus on top of all the collected gold', () => {
    const { f, quarters } = cleared();
    expect(quarters).toBeGreaterThan(1);
    expect(f.state.run.phase).toBe('settling');
    expect(f.state.run.settleUntil).toBe(1 + settle);
    expect(f.state.gold.banked).toBe(0);
    expect(flyIn(f)).toBe(settle); // Victory on the tick the fly-in ends, and not sooner
    const total = COLLECTED + quarters * settingNumber('quarter_bonus') + settingNumber('clear_bonus') + settingNumber('first_clear_bonus');
    expect(f.state.run.phase).toBe('victory');
    expect(f.state.gold.banked).toBe(total);
    expect(f.state.run.end).toMatchObject({ route: 'clear', bankedGold: total });
    expect(receiptOf(f.state)).toMatchObject({
      route: 'clear', collected: COLLECTED, kept: COLLECTED, notKept: 0, quarters, quarterGold: quarters * settingNumber('quarter_bonus'),
      clearBonus: settingNumber('clear_bonus'), firstClearBonus: settingNumber('first_clear_bonus'), defeatFloor: 0, total,
    });
    expect(f.ctx.takeEvents().filter((e) => e.type === 'runEnded')).toMatchObject([{ route: 'clear', bankedGold: total }]);
  });

  it('a level cleared before pays no first-clear bonus', () => {
    const { f, quarters } = cleared({ clearedBefore: true });
    flyIn(f);
    expect(f.state.gold.banked).toBe(COLLECTED + quarters * settingNumber('quarter_bonus') + settingNumber('clear_bonus'));
    expect(receiptOf(f.state)?.firstClearBonus).toBe(0);
  });

  it('at Clear every dropped gem and coin is settled at once, off camera too, and paid once; the fly-in brings them in', () => {
    const f = fieldFixture();
    const far = f.state.view.w;
    const xp = settingNumber('xp_fodder');
    field.place(f.state, f.ctx, { kind: 'gem', pos: { x: far, y: 0 }, xp });
    field.place(f.state, f.ctx, { kind: 'gem', pos: { x: 0, y: -far }, xp: settingNumber('xp_elite') });
    field.place(f.state, f.ctx, { kind: 'coin', pos: { x: -far, y: far }, gold: settingNumber('pouch'), line: LINE.pouch });
    f.state.clock.tick = 1;
    field.beginClear(f.state, f.ctx);
    expect(f.xp).toEqual([{ amount: xp, source: 'gem' }, { amount: settingNumber('xp_elite'), source: 'gem' }]);
    expect(f.state.gold.collected).toBe(settingNumber('pouch'));
    expect(f.state.gold.lines[LINE.pouch]).toBe(settingNumber('pouch'));
    // The fly-in is presentation: each thing comes nearer every tick and nothing is paid again.
    let last = far;
    for (let i = 1; i < settle; i++) {
      f.state.clock.tick += 1;
      field.settle(f.state, f.ctx);
      const d = Math.hypot(f.state.field.gems[0]!.pos.x, f.state.field.gems[0]!.pos.y);
      expect(d).toBeLessThan(last);
      last = d;
    }
    f.state.clock.tick += 1;
    field.settle(f.state, f.ctx);
    expect(f.state.run.phase).toBe('victory');
    expect(f.state.field.gems).toEqual([]);
    expect(f.state.field.coins).toEqual([]);
    expect(f.xp.length).toBe(2);
    expect(receiptOf(f.state)?.collected).toBe(settingNumber('pouch'));
  });

  it('a chest never opened pays its stored base gold once, recorded apart (exact-rules D9)', () => {
    const f = fieldFixture();
    const base = f.ctx.data.numbers('chest_gold')[0]!;
    f.state.field.chests.push({ id: 0, pos: { x: f.state.view.w, y: 0 }, source: 'elite', baseGold: base, opened: false, touched: false });
    f.state.field.chests.push({ id: 1, pos: { x: 0, y: f.state.view.w }, source: 'elite', baseGold: base, opened: true, touched: true });
    f.state.clock.tick = 1;
    const paid = base * landGoldFactor(f.state, f.ctx) * f.state.build.derived.goldMult;
    field.beginClear(f.state, f.ctx);
    expect(f.state.gold.chestGoldAtEnd).toBe(paid);
    expect(f.state.gold.collected).toBe(paid);
    expect(f.state.gold.lines[LINE.chestAtEnd]).toBe(paid);
    field.beginClear(f.state, f.ctx);
    expect(f.state.gold.collected).toBe(paid);
  });

  it('the unopened chests\' sum is raw: the field credits it through the land and Gold gain multipliers, once (revision 1, 16)', () => {
    // The plan's gold fixture names a land and a rank of the gold upgrade and the credit they give.
    const line = readFileSync(join(ROOT, 'game-plan', 'model', 'check_build_output.txt'), 'utf8').split('\n').find((l) => l.includes('Gold fixture'))!;
    const m = /land (\d+) with rank (\d+) gold upgrade gives ([\d.]+)x credit/.exec(line)!;
    const [land, rank, times] = [Number(m[1]), Number(m[2]), Number(m[3])];
    const raw = settingNumber('pouch');
    // A chests module of the revision: it gives the raw sum and credits nothing itself.
    const f = fieldFixture({}, { chests: { ...stubModules().chests, payUnopened: () => raw } });
    f.state.meta.level = { land, level: f.state.meta.level.level };
    f.state.build.derived.goldMult = 1 + rank * settingNumber('up_gold');
    f.state.clock.tick = 1;
    field.beginClear(f.state, f.ctx);
    expect(f.state.gold.collected).toBeCloseTo(raw * times, 9);
    expect(f.state.gold.collected).toBe(raw * landGoldFactor(f.state, f.ctx) * f.state.build.derived.goldMult);
    expect(f.state.gold.chestGoldAtEnd).toBe(f.state.gold.collected);
    expect(f.state.gold.lines).toEqual({ [LINE.chestAtEnd]: f.state.gold.collected });
  });
});

describe('exact-rules G7: a loss inside a formed ring', () => {
  /** A fight under way: a ring, and the boss's body part hurt. Its sizes are the test's. */
  function inFight(f: FieldFixture): { hp: number; maxHp: number } {
    const maxHp = settingNumber('knight_health');
    const hp = maxHp * settingNumber('gold_kept_on_death');
    const boss = body(f, f.state.view.w, 0, { form: 'boss', hpClass: 'Boss', owner: 'boss', contact: false, hp, maxHp });
    f.state.boss = { fight: 0, last: false, card: 'test-card', enemyId: boss.id, stage: 'fight', warningUntil: 0, ring: { x: 0, y: 0, r: f.state.view.w, locked: true }, open: false, openUntil: 0, own: {} };
    return { hp, maxHp };
  }

  it('Defeat and End the run store the fight and the boss\'s remaining and maximum health; nothing is paid for it', () => {
    for (const route of ['death', 'endRun'] as const) {
      const f = caseState();
      const { hp, maxHp } = inFight(f);
      field.endRun(f.state, f.ctx, route);
      expect(receiptOf(f.state)?.fight).toEqual({ fight: 0, card: 'test-card', hp, maxHp });
      expect(f.state.gold.banked).toBe(route === 'death' ? DEFEAT : END_RUN);
    }
  });

  it('outside a ring and during a warning there is none', () => {
    const out = caseState();
    field.endRun(out.state, out.ctx, 'death');
    expect(receiptOf(out.state)?.fight).toBeNull();
    const warned = caseState();
    inFight(warned);
    warned.state.boss!.stage = 'warning';
    warned.state.boss!.ring = null;
    field.endRun(warned.state, warned.ctx, 'death');
    expect(receiptOf(warned.state)?.fight).toBeNull();
  });
});
