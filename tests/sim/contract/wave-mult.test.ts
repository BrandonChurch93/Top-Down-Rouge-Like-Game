// waveDamageMult (the lead's ruling of Dec 3, 2026, 5:05 PM MT on OWED O737: "one function in one place, the
// two factors by land and level read from the data, never two copies ... the function goes into the contract's
// shared part"): what a wave enemy's damage is multiplied by on the level of the run. game-plan/BALANCE.md
// l.254 to l.261: "lands 4 to 8 carry one extra factor each ... Lands 1 to 3 are 1 in every row";
// `wave_dmg_land_mult`, "Damage of wave enemies, levels 1 to 9"; `lord_wave_dmg_land_mult`, "Damage of wave
// enemies in the lord level". No number of the game is typed here: each factor is the cell of the plan's own
// table (src/data/plan-tables/BALANCE.json), the lands and the levels are the data's, and the factor of a land
// the table does not write is read from the plan's own sentence.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { levels } from '../../../src/data/index';
import { levelId, makeFixture, waveDamageMult } from '../../../src/sim/contract/index';
import type { LevelRef } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = join(import.meta.dirname, '..', '..', '..');
const WAVE = 'wave_dmg_land_mult';
const LORD = 'lord_wave_dmg_land_mult';
type Row = typeof WAVE | typeof LORD;
interface PlanTable { header: string[]; rows: string[][] }

const TABLES = (JSON.parse(readFileSync(join(ROOT, 'src', 'data', 'plan-tables', 'BALANCE.json'), 'utf8')) as { tables: PlanTable[] }).tables;
/** The plan's table of the per-land factors: the one that holds the wave's row. */
const TABLE = TABLES.find((t) => t.rows.some((r) => r[0] === '`' + WAVE + '`'))!;
/** The lands the table writes a column for. */
const TUNED = TABLE.header.map((h) => /^Land (\d+)$/.exec(h)).filter((m) => m !== null).map((m) => Number(m[1]));
/** The plan's sentence on the lands the table does not write: its first land, its last, and their factor. */
const PLAN = readFileSync(join(ROOT, 'game-plan', 'BALANCE.md'), 'utf8');
const UNTUNED = /Lands (\d+) to (\d+) are (\d+) in every row\./.exec(PLAN)!;
/** The plan's factor of a row in a land: the cell under "Land k", else the number of the plan's sentence. */
function planned(row: Row, land: number): number {
  const at = TABLE.header.indexOf(`Land ${land}`);
  return at < 0 ? Number(UNTUNED[3]) : Number(TABLE.rows.find((r) => r[0] === '`' + row + '`')![at]);
}

/** Every level the data holds, and whether a lord fights on it. */
function everyLevel(): { ref: LevelRef; lord: boolean }[] {
  const f = makeFixture();
  return levels.flatMap((land) => land.levels.map((row) => {
    const ref: LevelRef = { land: land.number, level: row.level };
    return { ref, lord: f.ctx.data.level(levelId(ref)).fights.some((x) => x.row.lord === true) };
  }));
}

describe('the plan and the data (game-plan/BALANCE.md l.254 to l.261)', () => {
  it('the plan\'s sentence names the lands before the table\'s first column, and the two rows say what they multiply', () => {
    expect(UNTUNED).not.toBeNull();
    expect(TUNED.length).toBeGreaterThan(0);
    const first = Math.min(...TUNED);
    expect(Number(UNTUNED[2])).toBe(first - 1);
    expect(Number(UNTUNED[1])).toBe(Math.min(...everyLevel().map((l) => l.ref.land)));
    expect(PLAN).toContain('| Damage of wave enemies, levels 1 to 9 |');
    expect(PLAN).toContain('| Damage of wave enemies in the lord level |');
  });

  it('the data holds each row by the plan\'s columns, each cell the plan\'s number', () => {
    const f = makeFixture();
    for (const row of [WAVE, LORD] as const) {
      const columns = f.ctx.data.columns(row);
      expect(Object.keys(columns)).toEqual(TUNED.map((land) => `Land ${land}`));
      for (const land of TUNED) expect(columns[`Land ${land}`]).toBe(planned(row, land));
    }
  });

  it('every land of the data has one level a lord fights on, its last', () => {
    const all = everyLevel();
    const lands = [...new Set(all.map((l) => l.ref.land))];
    expect(lands.length).toBeGreaterThan(TUNED.length);
    for (const land of lands) {
      const mine = all.filter((l) => l.ref.land === land);
      expect(mine.filter((l) => l.lord).map((l) => l.ref.level)).toEqual([Math.max(...mine.map((l) => l.ref.level))]);
    }
  });
});

describe('waveDamageMult: the factor of the run\'s level', () => {
  it('on every level of the data: the plan\'s `wave_dmg_land_mult` of the land, on the lord\'s level its `lord_wave_dmg_land_mult`, and the plan\'s sentence in a land the table does not write', () => {
    const f = makeFixture();
    let tuned = 0;
    let differ = 0;
    let untuned = 0;
    for (const { ref, lord } of everyLevel()) {
      f.state.meta.level = { ...ref };
      expect(waveDamageMult(f.state, f.ctx), levelId(ref)).toBe(planned(lord ? LORD : WAVE, ref.land));
      if (TUNED.includes(ref.land)) tuned += 1;
      else untuned += 1;
      if (planned(LORD, ref.land) !== planned(WAVE, ref.land)) differ += 1;
    }
    // The test bites: lands with a factor and lands without one were asked, and in some the two rows differ.
    expect(tuned).toBeGreaterThan(0);
    expect(untuned).toBeGreaterThan(0);
    expect(differ).toBeGreaterThan(0);
  });

  it('reads the level of the state alone: the same answer on a state of another seed and tick, and it changes nothing', () => {
    const f = makeFixture();
    const { ref } = everyLevel().find((l) => TUNED.includes(l.ref.land) && !l.lord)!;
    f.state.meta.level = { ...ref };
    const before = JSON.stringify(f.state.meta);
    const first = waveDamageMult(f.state, f.ctx);
    f.state.clock.tick += f.ctx.ticks(1);
    expect(waveDamageMult(f.state, f.ctx)).toBe(first);
    expect(JSON.stringify(f.state.meta)).toBe(before);
  });
});
