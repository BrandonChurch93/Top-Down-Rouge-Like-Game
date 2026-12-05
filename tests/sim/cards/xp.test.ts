// S7 of work/PHASE-1-MAP.md, 3.8: the XP needed for each level-up equals the model's printed list
// (game-plan/model/balance_model_output.txt l.5), and the totals to reach a level equal the plan's row
// (BALANCE.md l.359 to l.361, and the model's l.6). Every expected number is read from those; none is typed.
import { describe, expect, it, vi } from 'vitest';
import { xpNeed, xpTotalTo } from '../../../src/sim/cards/xp';
import { numbersIn, planTable, readText, rig } from './helpers';
import { CARRIED_FILE_MS } from './helpers';

/** Every test of this file reads the plan's carried tables or kept outputs: its time limit is that kind's (helpers.ts), not vitest's own. */
vi.setConfig({ testTimeout: CARRIED_FILE_MS });

const model = readText('game-plan/model/balance_model_output.txt').split('\n');
const lineOf = (start: string) => {
  const found = model.filter((l) => l.startsWith(start));
  if (found.length !== 1) throw new Error(`The model's output holds ${found.length} lines "${start}"`);
  return found[0]!;
};
const needLine = lineOf('XP needed for each level-up');
const totalLine = lineOf('Total XP to reach rider level');
const needs = numbersIn(needLine.slice(needLine.indexOf(':') + 1));
const [firstLevel, lastLevel] = numbersIn(needLine.slice(0, needLine.indexOf(':'))) as [number, number];

describe('experience and levels (BALANCE.md, section 7)', () => {
  it('needs, for each level-up, what the model printed', () => {
    expect(needs.length).toBe(lastLevel - firstLevel + 1);
    expect(needs.length).toBeGreaterThan(0);
    const r = rig();
    for (let level = firstLevel; level <= lastLevel; level++) {
      expect(xpNeed(level)).toBe(needs[level - firstLevel]);
      r.state.xp.level = level;
      expect(r.ctx.modules.cards.xpForNextLevel(r.state, r.ctx)).toBe(needs[level - firstLevel]);
    }
  });

  it('reaches each level of the plan\'s row with the total XP of that row', () => {
    const table = planTable('BALANCE', (t) => t.header[0] === 'To reach level' && t.rows[0]?.[0] === 'Total XP');
    const levels = table.header.slice(1).map((c) => numbersIn(c)[0]!);
    const totals = table.rows[0]!.slice(1).map((c) => numbersIn(c)[0]!);
    expect(levels.length).toBeGreaterThan(0);
    levels.forEach((level, i) => expect(xpTotalTo(level)).toBe(totals[i]));
  });

  it('reaches each level the model printed with the model\'s total', () => {
    const pairs = totalLine.slice(totalLine.indexOf(':') + 1).split(/,\s(?=\d+:)/).map((p) => p.split(':').map((x) => numbersIn(x)[0]!));
    expect(pairs.length).toBeGreaterThan(0);
    for (const [level, total] of pairs) expect(xpTotalTo(level!)).toBe(total);
  });

  it('gainXp walks the same list: the total of the plan\'s row lands exactly on its level, with one hand queued for each level-up', () => {
    const table = planTable('BALANCE', (t) => t.header[0] === 'To reach level' && t.rows[0]?.[0] === 'Total XP');
    const level = numbersIn(table.header[1]!)[0]!;
    const total = numbersIn(table.rows[0]![1]!)[0]!;
    const r = rig();
    const before = r.state.xp.level;
    r.ctx.modules.cards.gainXp(r.state, r.ctx, total, 'gem');
    expect(r.state.xp.level).toBe(level);
    expect(r.state.xp.current).toBe(0);
    expect(r.state.xp.handQueue.length).toBe(level - before);
    expect(r.state.xp.handQueue.map((h) => h.cost)).toEqual(needs.slice(0, level - before));
    const events = r.ctx.takeEvents();
    expect(events.filter((e) => e.type === 'levelEarned').length).toBe(level - before);
    expect(events.filter((e) => e.type === 'xpGained').length).toBe(needs.length > 0 ? r.state.xp.handQueue.length / (level - before) : 0);
  });

  it('multiplies every source by the build\'s Experience gain, but not a Skip\'s credit (exact-rules C5)', () => {
    const r = rig();
    const need = r.ctx.modules.cards.xpForNextLevel(r.state, r.ctx);
    r.state.build.derived.xpMult = need;
    r.ctx.modules.cards.gainXp(r.state, r.ctx, need / need, 'gem');
    expect(r.state.xp.level).toBe(firstLevel + need / need);
    const r2 = rig();
    r2.state.build.derived.xpMult = need;
    r2.ctx.modules.cards.gainXp(r2.state, r2.ctx, need / need, 'skip');
    expect(r2.state.xp.level).toBe(firstLevel);
    expect(r2.state.xp.current).toBe(need / need);
  });

  it('after Clear the level still advances, no hand is queued and pending hands are discarded (exact-rules F4)', () => {
    const r = rig();
    const need = r.ctx.modules.cards.xpForNextLevel(r.state, r.ctx);
    r.ctx.modules.cards.gainXp(r.state, r.ctx, need, 'gem');
    expect(r.state.xp.handQueue.length).toBeGreaterThan(0);
    const level = r.state.xp.level;
    r.state.clock.held = 'cleared';
    r.ctx.modules.cards.gainXp(r.state, r.ctx, r.ctx.modules.cards.xpForNextLevel(r.state, r.ctx), 'gem');
    expect(r.state.xp.level).toBeGreaterThan(level);
    expect(r.state.xp.handQueue).toEqual([]);
  });

  it('atClear drops the hands still owed and does nothing else: no experience, no level, no event (CONTRACT 3, C1; exact-rules F4)', () => {
    const r = rig();
    const need = r.ctx.modules.cards.xpForNextLevel(r.state, r.ctx);
    r.ctx.modules.cards.gainXp(r.state, r.ctx, need + need / need, 'gem');
    expect(r.state.xp.handQueue.length).toBeGreaterThan(0);
    r.ctx.takeEvents();
    r.state.run.phase = 'settling';
    const before = JSON.parse(JSON.stringify(r.state)) as typeof r.state;
    r.ctx.modules.cards.atClear!(r.state, r.ctx);
    expect(r.state.xp.handQueue).toEqual([]);
    expect(r.ctx.takeEvents()).toEqual([]);
    before.xp.handQueue = [];
    expect(JSON.parse(JSON.stringify(r.state))).toEqual(before);
  });
});
