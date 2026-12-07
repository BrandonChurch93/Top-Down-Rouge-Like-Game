// SETTINGS THE GAME TAKES BY WORKING, OR UNDER ANOTHER NAME. Five of the settings the list of
// pipeline/settings-unread.mjs finds "named by no file of the game" are in the game all the same: the game
// works the value from other settings, or reads the same value by another name of the plan (the rows of kind
// `other` in pipeline/settings-unread.read.tsv). Nothing held the two to one another: were the plan to change
// one of a pair, the game would go on with the other and no check would say so. This test holds each pair.
//
//   `sim_max_steps_per_frame` (game-plan/BALANCE-feel.md l.412) against what the loop runs: the game works it
//     from `sim_max_frame_dt_s` times `sim_step_hz` (src/sim/contract/ticks.ts, maxStepsPerFrame).
//   `CURRENT_ACCOUNT_SCHEMA_VERSION` and `CURRENT_RUN_SCHEMA_VERSION` (game-plan/GAME-PLAN-settings.md l.370)
//     against the names the save reads (src/app/save/numbers.ts, SAVE_SETTING_NAMES; the same file, l.333).
//   `cone_arc_surround_L` (game-plan/LEAD-RULINGS.md l.587) against `front_surround_L`, the one width the
//     marks' painter reads for every front (src/world/marks/numbers.ts, `surroundL`; LR490 (10)).
//   `warlord.guards_per_kind` (game-plan/ENEMIES-bosses.md l.477) against the Warlord's kit in every land: the
//     game works it from the helpers' cap over its kinds of guard (src/sim/boss/warlord.ts, `perGuard`).
//
// NOT measured here: that a fight brings so many guards (the boss' own test holds it in play for one land,
// tests/sim/boss/warlord.test.ts, "no more of a kind than its share"). No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber, settings } from '../../src/data/index';
import views from '../../src/data/views.json';
import { SAVE_SETTING_NAMES } from '../../src/app/save/numbers';
import { buildData, maxStepsPerFrame } from '../../src/sim/contract/index';
import { warlordKit } from '../../src/sim/boss/warlord';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These read the made data.
const READS_MADE_DATA_MS = 60_000;

const S = settings as unknown as Record<string, { value: unknown } | undefined>;
/** A setting's number by a name this file is handed: a named fault where the data holds none. */
function numberOf(name: string): number {
  const v = S[name]?.value;
  if (typeof v !== 'number') throw new Error(`The setting ${name} holds no number`);
  return v;
}

describe('a setting the game works out or reads by another name equals the plan\'s own', () => {
  it('sim_max_steps_per_frame is the count of ticks the loop runs in one picture', () => {
    expect(maxStepsPerFrame()).toBe(settingNumber('sim_max_steps_per_frame'));
  }, READS_MADE_DATA_MS);

  it('the two schema versions the plan\'s script names are the two the save reads', () => {
    expect(numberOf(SAVE_SETTING_NAMES.accountVersion)).toBe(settingNumber('CURRENT_ACCOUNT_SCHEMA_VERSION'));
    expect(numberOf(SAVE_SETTING_NAMES.runVersion)).toBe(settingNumber('CURRENT_RUN_SCHEMA_VERSION'));
  }, READS_MADE_DATA_MS);

  it('cone_arc_surround_L is the width every front is painted with', () => {
    expect(settingNumber('front_surround_L')).toBe(settingNumber('cone_arc_surround_L'));
  }, READS_MADE_DATA_MS);

  it('warlord.guards_per_kind is the share of a kind in the Warlord\'s kit, in every land', () => {
    const lands = (views as unknown as { landMults: { lands: number[] } }).landMults.lands;
    expect(lands.length).toBeGreaterThan(1);
    const data = buildData();
    const told = lands.map((land) => ({ land, perGuard: warlordKit(data, land).perGuard, kinds: warlordKit(data, land).guards.length }));
    console.log(`warlord.guards_per_kind ${settingNumber('warlord.guards_per_kind')}: ${told.map((t) => `land ${t.land}: ${t.perGuard} of each of ${t.kinds} kinds`).join('; ')}`);
    for (const t of told) expect(t.perGuard, `land ${t.land}`).toBe(settingNumber('warlord.guards_per_kind'));
  }, READS_MADE_DATA_MS);
});
