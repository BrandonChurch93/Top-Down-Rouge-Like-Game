// O750 (the judged list): the director's two land factors of the plan (game-plan/BALANCE.md l.254: "lands 4
// to 8 carry one extra factor each ... Lands 1 to 3 are 1 in every row"; l.259 `crowd_land_mult`, "Director
// minimum and flow, levels 1 to 9"; l.262 `lord_crowd_land_mult`, "Director minimum and flow in the lord level
// (kept as a lever)"). The minimum alive and the flow of every level of every land are the settings' own
// numbers times the count factor (l.242) times the land's factor: the first on levels 1 to 9, the second in
// the lord level. Every expected number is read from the data or computed from settings.
import { describe, expect, it, vi } from 'vitest';
import { landMult, levels, settingNumber } from '../../../src/data/index';
import { levelId, makeFixture } from '../../../src/sim/contract/index';
import { budgetAt } from '../../../src/sim/director/index';

/**
 * The time limit of one test of this file, in milliseconds: a limit of the test's own and no number of the
 * game (the lead's rule of Dec 4, 2026, 1:22 AM MT: "none stands on vitest's own 5,000"). It rides no loop.
 */
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const { data } = makeFixture();
const S_PER_MIN = 60;

/** The budget of a second of a level from the settings alone, before any factor of the land's crowd. */
function plain(land: number, lv: number, s: number): { aliveMin: number; flowPerMin: number; lord: boolean } {
  const level = data.level(levelId({ land, level: lv }));
  const lord = level.fights.some((f) => f.row.lord === true);
  const share = s / level.lengthS;
  const count = (1 + settingNumber('level_count_step') * (lv - 1)) * (1 + settingNumber('land_count_step') * (land - 1));
  const aliveMin = settingNumber('alive_min_start') + (settingNumber(lord ? 'lord_alive_min_end' : 'alive_min_end') - settingNumber('alive_min_start')) * share;
  let flowPerMin = settingNumber('flow_start_per_min') + (settingNumber(lord ? 'lord_flow_end_per_min' : 'flow_end_per_min') - settingNumber('flow_start_per_min')) * share;
  const next = level.fights.map((f) => f.atS).find((at) => at > s);
  if (next !== undefined && next - s <= settingNumber('pre_boss_ramp_s')) flowPerMin *= settingNumber('pre_boss_ramp');
  return { aliveMin: aliveMin * count, flowPerMin: flowPerMin * count, lord };
}

describe('the land\'s factor on the director\'s minimum and flow (BALANCE.md l.254 to l.262)', () => {
  it('every level of every land: the minimum alive and the flow carry `crowd_land_mult` on levels 1 to 9 and `lord_crowd_land_mult` in the lord level', () => {
    let seen = 0;
    let lords = 0;
    const moved: string[] = [];
    for (const land of levels) {
      for (const row of land.levels) {
        const level = data.level(levelId({ land: land.number, level: row.level }));
        for (const s of [0, level.lengthS / 2, level.lengthS]) {
          const p = plain(land.number, row.level, s);
          const mult = landMult(p.lord ? 'lord_crowd_land_mult' : 'crowd_land_mult', land.number);
          const b = budgetAt(data, level, s, []);
          expect(b.aliveMin, `minimum alive, ${level.id} at ${s} s`).toBeCloseTo(p.aliveMin * mult);
          expect(b.flowPerS * S_PER_MIN, `flow, ${level.id} at ${s} s`).toBeCloseTo(p.flowPerMin * mult);
          seen += 1;
          if (p.lord) lords += 1;
          if (mult !== 1 && s === 0) moved.push(`${level.id} x${mult}`);
        }
      }
    }
    expect(seen).toBeGreaterThan(0);
    // The test has something to hold: a lord level is among the levels, and a land's factor is not 1 somewhere.
    expect(lords).toBeGreaterThan(0);
    expect(moved.length).toBeGreaterThan(0);
    console.log(`O750: the land's factor on the minimum and the flow, the levels it moves (${moved.length} of ${seen / 3}): ${moved.join(', ')}`);
  });

  it('the two factors are told apart: where they differ in a land, a lord level takes the lord\'s and the others the wave\'s', () => {
    const differ = levels.filter((land) => landMult('crowd_land_mult', land.number) !== landMult('lord_crowd_land_mult', land.number));
    expect(differ.length).toBeGreaterThan(0);
    for (const land of differ) {
      for (const row of land.levels) {
        const level = data.level(levelId({ land: land.number, level: row.level }));
        const p = plain(land.number, row.level, 0);
        const other = landMult(p.lord ? 'crowd_land_mult' : 'lord_crowd_land_mult', land.number);
        expect(budgetAt(data, level, 0, []).aliveMin, level.id).not.toBeCloseTo(p.aliveMin * other);
      }
    }
  });

  it('lands the plan gives no column are 1 in both rows, and their budget is the settings\' own', () => {
    const ones = levels.filter((land) => landMult('crowd_land_mult', land.number) === 1 && landMult('lord_crowd_land_mult', land.number) === 1);
    expect(ones.length).toBeGreaterThan(0);
    for (const land of ones) {
      for (const row of land.levels) {
        const level = data.level(levelId({ land: land.number, level: row.level }));
        expect(budgetAt(data, level, level.lengthS, []).aliveMin, level.id).toBeCloseTo(plain(land.number, row.level, level.lengthS).aliveMin);
      }
    }
  });
});
