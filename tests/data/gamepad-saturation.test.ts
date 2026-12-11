// How far out a controller's stick reads as full tilt (game-plan/BALANCE-feel.md, the line "Controller" of the
// other rules of touch, keyboard and controller: "radial scaled dead zone `gamepad_deadzone = ...` (outer
// saturation `...`) on both sticks"). Ordered by the lead (row O3153, fault 49; mail of Dec 11, 2026, 11:57 AM MT):
// one value of the plan's prose, read by proseNumber(name), so that the game's reading of a stick types no number.
// The plan gives it no name; the name is the where file's (pipeline/views.where.tsv), the data builder's pick.
// No number is typed here: the number is read again from the plan's own line, by this file's own reading of it.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { proseNumber, settingNumber, settings, views } from '../../src/data/index';
import type { ProseValueName } from '../../src/data/index';
import viewsProvenance from '../../src/data/provenance/views.json';

const NAME = 'gamepad_outer_saturation';
const prose = views.prose as unknown as Record<string, { raw: string; unit: string; value?: number; values?: number[] } | undefined>;
const prov = (viewsProvenance as unknown as { prose: { values: Record<string, { file: string; line: number; words: string; how: string } | undefined> } }).prose.values;
// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test that reads a carried file names its own time limit.
const READS_THE_PLAN_MS = 60_000;

describe('the outer saturation of a controller\'s stick', () => {
  it('is one number of the plan\'s prose, read from the line that names the dead zone, and stands between the dead zone and the rim', () => {
    const held = prose[NAME], at = prov[NAME];
    expect(held, `${NAME}: no value of the prose has this name`).toBeDefined();
    expect(at, `${NAME}: no record of where it was read`).toBeDefined();
    const line = readFileSync(new URL(`../../${at!.file}`, import.meta.url), 'utf8').split('\n')[at!.line - 1]!;
    // the words the data kept stand whole in the plan's line
    expect(line.includes(at!.words), `${at!.file} l.${at!.line}`).toBe(true);
    expect(at!.how, NAME).toContain('pipeline/views.where.tsv');
    // the line is the one that names the controller's dead zone, a setting of the plan in code marks with its
    // value, and says both sticks; the value's name opens with the setting's first word
    const zone = /radial scaled dead zone `([A-Za-z0-9_]+) = (\d+(?:\.\d+)?)`/.exec(line);
    expect(zone, line.slice(0, 80)).not.toBeNull();
    expect(Object.keys(settings), zone![1]).toContain(zone![1]);
    expect(NAME.split('_')[0], NAME).toBe(zone![1]!.split('_')[0]);
    expect(line, `${at!.file} l.${at!.line}`).toContain('on both sticks');
    // this file's own reading of the line: the one number the plan writes after "outer saturation", in code marks
    const said = [...line.matchAll(/outer saturation `(\d+(?:\.\d+)?)`/g)].map((m) => Number(m[1]));
    expect(said, `${at!.file} l.${at!.line}: the numbers written as the outer saturation`).toHaveLength(1);
    expect(held!.value, NAME).toBe(said[0]);
    expect(held!.values, NAME).toBeUndefined();
    expect(held!.unit, NAME).toBe('');
    expect(proseNumber(NAME as ProseValueName), NAME).toBe(said[0]);
    // a share of the stick's throw: beyond the dead zone the same line names, and no farther than the rim
    expect(Number(zone![2]), zone![1]).toBe(settingNumber(zone![1] as Parameters<typeof settingNumber>[0]));
    expect(said[0]!, NAME).toBeGreaterThan(Number(zone![2]));
    expect(said[0]!, NAME).toBeLessThanOrEqual(1);
  }, READS_THE_PLAN_MS);
});
