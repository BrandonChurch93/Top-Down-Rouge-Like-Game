// The stronger form is said where the fight is made (game-plan/ENEMIES-bosses.md l.202 "From level 5 of a land
// on, a boss may come back in its stronger form", l.96 "A stronger form shows its name with the word Dread in
// front"; game-plan/sound/cues.tsv, B006 "the warning of a Dread boss"): the event bossWarning carries
// `dread: true` for a fight whose row of the level says strongerForm, and no such key for a plain one
// (src/sim/contract/events.ts: "`dread` is true for a warning with the Dread look ... Absent = not told").
// Every fight of this module in every level of the data is warned: the giants' and the six roles', the plain
// and the stronger. A lord's entrance is the lords' own (src/sim/boss/lords/).
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import type { LevelId } from '../../../src/sim/contract/index';
import { bossFixture, enter, events, warn } from './helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). The tests play the boss's fixture,
 * not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

interface Row { level: LevelId; fight: number; card: string; strong: boolean }

const ROWS: Row[] = (() => {
  const out: Row[] = [];
  for (const land of levels) for (const lv of land.levels) lv.fights.forEach((x, fight) => {
    if (x.lord === true) return;
    out.push({ level: `LA${land.number}.${lv.level}`, fight, card: String(x.card), strong: x.strongerForm === true });
  });
  return out;
})();

describe('a stronger form is said at the warning (ENEMIES-bosses.md l.96, l.202; cues.tsv B006)', () => {
  it('the data holds plain fights and stronger ones', () => {
    expect(ROWS.filter((r) => r.strong).length).toBeGreaterThan(0);
    expect(ROWS.filter((r) => !r.strong).length).toBeGreaterThan(0);
  });

  it('bossWarning carries dread: true for every stronger form and no such key for a plain one, once a fight', () => {
    const wrong: string[] = [];
    for (const row of ROWS) {
      const f = bossFixture({ level: row.level });
      warn(f, row.fight);
      const said = events(f, 'bossWarning');
      if (said.length !== 1) { wrong.push(`${row.level} fight ${row.fight} (${row.card}): ${said.length} warnings`); continue; }
      const e = said[0]!;
      if (e.type !== 'bossWarning') continue;
      if (row.strong ? e.dread !== true : 'dread' in e) wrong.push(`${row.level} fight ${row.fight} (${row.card}), ${row.strong ? 'stronger' : 'plain'}: dread ${'dread' in e ? String(e.dread) : 'absent'}`);
    }
    expect(wrong.length, wrong.slice(0, 5).join('; ')).toBe(0);
  });
});

describe('a stronger form is written on the fight where it is made (contract, BossFight.stronger; ENEMIES-bosses.md l.202)', () => {
  it('state.boss carries stronger: true for every stronger form and no such key for a plain one, from the warning on', () => {
    const wrong: string[] = [];
    for (const row of ROWS) {
      const f = bossFixture({ level: row.level });
      warn(f, row.fight);
      const fight = f.state.boss;
      if (fight === null) { wrong.push(`${row.level} fight ${row.fight} (${row.card}): no fight`); continue; }
      if (row.strong ? fight.stronger !== true : 'stronger' in fight) wrong.push(`${row.level} fight ${row.fight} (${row.card}), ${row.strong ? 'stronger' : 'plain'}: stronger ${'stronger' in fight ? String(fight.stronger) : 'absent'}`);
    }
    expect(wrong.length, wrong.slice(0, 5).join('; ')).toBe(0);
  });

  it('the word stands through the fight: the same object carries it when the ring has locked', () => {
    const strong = ROWS.find((r) => r.strong)!;
    const plain = ROWS.find((r) => !r.strong)!;
    for (const row of [strong, plain]) {
      const f = bossFixture({ level: row.level });
      enter(f, row.fight);
      expect(f.state.boss!.stage).toBe('fight');
      expect('stronger' in f.state.boss!).toBe(row.strong);
      if (row.strong) expect(f.state.boss!.stronger).toBe(true);
    }
  });
});
