// A fight the boss got away from is no kill (the mapper's rev 142, row of bots/play.ts; the lead's mail of
// Dec 6, 2026, 1:50 AM MT: "a fight the Fox escapes is measured as a negative time").
//
// The rules write the Runner's escape into state.stats.bossKillTicks as a word of the boss module's own
// (src/sim/boss/index.ts, `leave`: "a fight whose boss got away writes -1 where its death would stand, so the
// two lists stay in step"). The riders read the two lists of a run (bots/play.ts, fightSeconds): a fight whose
// kill tick is not after its start was not won, has no time and is counted as got away.
//
// The escape here is the rules' own: a Runner's fight played to its gate through the real boss module, on the
// boss tests' bed (tests/sim/boss/helpers.ts and role-helpers.ts, read and not changed). This file is not
// about the view and lays no view of its own: the bed is the boss tests'. No number of the game is typed here.
import { describe, expect, it } from 'vitest';
import { runnerOwn } from '../../src/sim/boss/runner';
import { fightSeconds } from '../../bots/play';
import { gotAwayLines } from '../../bots/table';
import { RIDER_NAMES } from '../../bots/plan';
import { bossFixture, enter, events, until } from '../sim/boss/helpers';
import { fightOf } from '../sim/boss/role-helpers';
import { LOOP_MS, PACK_MS } from './limits';

const FORMS = [false, true];

describe('a fight the boss got away from, as the riders measure it', () => {
  for (const strong of FORMS) {
    it(`has no kill time and is counted as got away (the Runner${strong ? ', stronger form' : ''}, through the real boss module)`, () => {
      const where = fightOf('Runner', strong);
      const f = bossFixture({ level: where.level });
      enter(f, where.fight);
      until(f, () => f.state.boss === null || runnerOwn(f.state.boss).escaped === true, 'the Runner stands in its gate');
      expect(f.state.boss, 'the Runner got away').toBeNull();
      expect(f.calls.killed).toEqual([]);
      expect(events(f, 'bossEscaped')).toHaveLength(1);
      const stats = f.state.stats;
      // The rules' own word of the escape: one start, one entry where the death would stand, and that entry
      // is not after the start.
      expect(stats.bossStartTicks).toHaveLength(1);
      expect(stats.bossKillTicks).toHaveLength(1);
      expect(stats.bossKillTicks[0]!).toBeLessThanOrEqual(stats.bossStartTicks[0]!);
      const read = fightSeconds(stats, stats.bossStartTicks.length, f.data.stepHz);
      expect(read.killS).toEqual([null]);
      expect(read.gotAway).toEqual([true]);
    }, LOOP_MS);
  }

  it('reads a fight that was won as its seconds, and a fight not ended or not begun as neither won nor got away', () => {
    const f = bossFixture();
    const hz = f.data.stepHz;
    const start = hz;
    const long = hz + hz;
    // Three fights of a level: the first won after `long` ticks, the second begun and not ended, the third not begun.
    const read = fightSeconds({ bossStartTicks: [start, start + long + hz], bossKillTicks: [start + long] }, 3, hz);
    expect(read.killS).toEqual([long / hz, null, null]);
    expect(read.gotAway).toEqual([false, false, false]);
    // No time of a fight is ever under zero, whatever stands in the lists.
    const odd = fightSeconds({ bossStartTicks: [start, start], bossKillTicks: [start - hz, start] }, 2, hz);
    expect(odd.killS).toEqual([null, null]);
    expect(odd.gotAway).toEqual([true, true]);
  }, PACK_MS);
});

describe("the table's lines of the fights the boss got away from", () => {
  const rider = RIDER_NAMES[0]!;

  it('prints nothing where no boss got away, so a table of such a level keeps its bytes', () => {
    expect(gotAwayLines([{ rider, modelWay: false, records: [{ bossGotAway: [false, false] }, { bossGotAway: [false] }] }])).toEqual([]);
    expect(gotAwayLines([])).toEqual([]);
  }, PACK_MS);

  it('names the fight, the rider and the count of runs, beside the medians and never inside them', () => {
    const records = [{ bossGotAway: [false, true] }, { bossGotAway: [false, true] }, { bossGotAway: [false, false] }];
    const lines = gotAwayLines([{ rider, modelWay: false, records }]);
    const away = records.filter((r) => r.bossGotAway[1]).length;
    expect(lines.join('\n')).toContain(`| ${rider} | 2 | ${away} of ${records.length} runs |`);
    expect(lines.join('\n')).not.toContain(`| ${rider} | 1 |`);
    expect(lines.join('\n')).toMatch(/no kill/);
  }, PACK_MS);
});
