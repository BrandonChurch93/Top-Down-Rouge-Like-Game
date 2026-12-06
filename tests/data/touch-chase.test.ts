// How far the thumb is dragged before the floating touch stick's anchor chases it (game-plan/BALANCE-feel.md,
// the line of `touch_stick_zone_pct`: "in `floating` mode the anchor softly chases the thumb if dragged beyond"
// so many times the radius). Asked by the apps builder (mail of Dec 5, 2026, 5:09 PM MT) and ordered by the lead
// (5:44 PM MT): a value of the plan's prose, read by proseNumber(name). The plan gives it no name; the name is the
// where file's (pipeline/views.where.tsv), by the apps builder's pick. No number is typed here: the number is read
// again from the plan's own line, by this file's own reading of it.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { proseNumber, settings, views } from '../../src/data/index';
import type { ProseValueName } from '../../src/data/index';
import viewsProvenance from '../../src/data/provenance/views.json';

const NAME = 'touch_stick_chase_beyond_radii';
const prose = views.prose as unknown as Record<string, { raw: string; unit: string; value?: number; values?: number[] } | undefined>;
const prov = (viewsProvenance as unknown as { prose: { values: Record<string, { file: string; line: number; words: string; how: string } | undefined> } }).prose.values;
// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test that reads a carried file names its own time limit.
const READS_THE_PLAN_MS = 60_000;

describe('the chase of the floating touch stick', () => {
  it('is one number of the plan\'s prose, read from the touch stick\'s own line of the feel file, and stands beyond the ring\'s own radius', () => {
    const held = prose[NAME], at = prov[NAME];
    expect(held, `${NAME}: no value of the prose has this name`).toBeDefined();
    expect(at, `${NAME}: no record of where it was read`).toBeDefined();
    const line = readFileSync(new URL(`../../${at!.file}`, import.meta.url), 'utf8').split('\n')[at!.line - 1]!;
    // the words the data kept stand whole in the plan's line
    expect(line.includes(at!.words), `${at!.file} l.${at!.line}`).toBe(true);
    expect(at!.how, NAME).toContain('pipeline/views.where.tsv');
    // the line is a setting's own line of the touch stick: it opens with a setting of the plan in code marks,
    // and the value's name opens with the same two words
    const opens = /^- `([A-Za-z0-9_]+) = /.exec(line);
    expect(opens, line.slice(0, 60)).not.toBeNull();
    expect(Object.keys(settings), opens![1]).toContain(opens![1]);
    expect(NAME.split('_').slice(0, 2), NAME).toEqual(opens![1]!.split('_').slice(0, 2));
    // this file's own reading of the line: the one number the plan writes as so many times the radius, in code marks
    const times = [...line.matchAll(/`(\d+(?:\.\d+)?)x` radius/g)].map((m) => Number(m[1]));
    expect(times, `${at!.file} l.${at!.line}: the numbers written as times the radius`).toHaveLength(1);
    expect(held!.value, NAME).toBe(times[0]);
    expect(held!.values, NAME).toBeUndefined();
    expect(held!.unit, NAME).toBe('');
    expect(proseNumber(NAME as ProseValueName), NAME).toBe(times[0]);
    // "dragged beyond": the chase begins outside the ring, so the value is more than one radius
    expect(times[0]!, NAME).toBeGreaterThan(1);
  }, READS_THE_PLAN_MS);
});
