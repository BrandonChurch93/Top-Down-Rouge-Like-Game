// A LAND'S ROW IN THE LEDGER'S PEAK IS ITS HEAVIEST LEVEL (the lead's ruling of Dec 5, 2026, 8:40 AM MT: "a lands
// row in the ledgers peak is its HEAVIEST LEVEL by pipeline/art/LEVELS.tsv, read by name; a land without the
// table stays whole; held by the played check red first (it rides the tables heaviest level too; through a
// change of level the held bytes never pass the heavier of the two; red first by a made-up loader that holds
// both)"; 9:17 AM MT: "the cap of 300 and the iPads tripwire of 290 are NOT moved, only what a lands row
// counts"). The sheets' builder's T47 made a land's pack a base and groups, a body a group, and a level loads
// the base and the groups of its own bodies (pipeline/art/LEVELS.tsv, a row a level): no ride holds a land
// whole, so the peak that counted the land whole counted what no page holds.
// This file holds the rule on made tables and made rows (src/app/doorways/level-table.mjs, the ledger's `sum`,
// `playedJudged`, `ledgerText`; the judging of a change of level, tests/doorways/level-held.mjs `changeFaults`)
// and on the tree's own table where the tree holds one. No name and no number of the game is typed here.
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { COLUMNS, LEVELS, LEVEL_LINE, heaviestLevels, levelsOf } from '../../src/app/doorways/level-table.mjs';
import { BASE, PLAYED, PLAYED_STATE, RUN, TRIPWIRE, landCodes, ledgerText, mb, measure, planLine, playedJudged, playedRow, sum } from '../../src/app/doorways/picture-memory.mjs';
import { changeFaults, changeTold } from './level-held.mjs';
import * as held from './level-held.mjs';

const root = resolve(__dirname, '..', '..');
const plan = planLine();
const codes = landCodes();
// The file's own patience (the lead's rule of T37: a test that reads a pack or a carried file has 60,000 ms at least).
const READ_MS = 60_000;

const [first, second, third] = codes as [string, string, string];
const head = [COLUMNS.level, COLUMNS.bytes, 'base', 'groups', COLUMNS.whole, COLUMNS.names].join('\t');
const line = (level: string, bytes: number, whole: number, names = 'body-a') => [level, bytes, 0, bytes, whole, names].join('\t');
/** A made table: the first land's levels of 50, 70 and 70 of a whole of 100; the second land's one level, its whole. */
const TABLE = ['# a made table', head, line(`${first}.1`, 50, 100), line(`${first}.2`, 70, 100), line(`${first}.3`, 70, 100), line(`${second}.1`, 30, 30)].join('\n');
const row = (group: string, file: string, bytes: number, hold: string | null = null) => ({ group, file, width: 1, height: 1, bytes, hold });
/** Made rows: a base of 10, the first land's 100 in three files, the second's 30, the third's 80 (a land with no row of the table). */
const ROWS = [row(BASE, 'kit.png', 10, RUN), row(first, 'a0.png', 20), row(first, 'a1.png', 30), row(first, 'a2.png', 50), row(second, 'b.png', 30), row(third, 'c.png', 80)];

describe('a land\'s row in the ledger\'s peak is its heaviest level', () => {
  it('the table is one file, read where the played check reads it, by its header\'s names', () => {
    expect(held.LEVELS).toBe(LEVELS);
    expect(held.levelsOf).toBe(levelsOf);
    expect(held.COLUMNS).toBe(COLUMNS);
    const levels = levelsOf(TABLE);
    expect(levels.get(`${first}.2`)).toEqual({ bytes: 70, names: ['body-a'], whole: 100 });
    // A table without the column of the whole is read as before, the whole unsaid.
    expect(levelsOf(`${COLUMNS.level}\t${COLUMNS.bytes}\t${COLUMNS.names}\nX.1\t5\tbody-a`).get('X.1')).toEqual({ bytes: 5, names: ['body-a'], whole: null });
  }, READ_MS);

  it('the heaviest level of each land the table names: the most bytes, the first of equals; a land with no row is not in it', () => {
    const heaviest = heaviestLevels(levelsOf(TABLE), codes);
    expect([...heaviest.keys()]).toEqual([first, second]);
    expect(heaviest.get(first)).toEqual({ level: `${first}.2`, bytes: 70, whole: 100 });
    expect(heaviest.get(second)).toEqual({ level: `${second}.1`, bytes: 30, whole: 30 });
    expect(heaviest.has(third)).toBe(false);
    // A level of no land of the data is a throw: what it belongs to is not said.
    expect(() => heaviestLevels(levelsOf(`${head}\nNOLAND.1\t5\t0\t5\t5\tbody-a`), codes)).toThrow(/NOLAND\.1/);
    expect(heaviestLevels(null, codes).size).toBe(0);
  }, READ_MS);

  it('the peak counts the land\'s heaviest level, not the land whole; the land\'s sum stays whole; a land without the table stays whole', () => {
    // Without the table: as before, the heaviest land whole (the first, 100).
    const whole = sum(ROWS, plan, codes);
    expect(whole.peakBytes).toBe(10 + 100);
    expect(whole.peakLand).toBe(first);
    expect(whole.levels).toBeNull();
    // With it: the first land counts 70, the second 30, the third (no row) its whole 80: the third stands at the peak.
    const m = sum(ROWS, plan, codes, null, null, heaviestLevels(levelsOf(TABLE), codes));
    expect(m.faults).toEqual([]);
    expect(m.peakBytes).toBe(10 + 80);
    expect(m.peakLand).toBe(third);
    const of = (group: string) => m.groups.find((g) => g.group === group)!;
    expect(of(first)).toEqual({ group: first, files: 3, bytes: 70, whole: 100, level: `${first}.2` });
    expect(of(third)).toEqual({ group: third, files: 1, bytes: 80 });
    expect(m.levels).toEqual([{ land: first, level: `${first}.2`, bytes: 70, whole: 100 }, { land: second, level: `${second}.1`, bytes: 30, whole: 30 }]);
    // Without the third land the first stands at the peak, by its heaviest level.
    const two = sum(ROWS.filter((r) => r.group !== third), plan, codes, null, null, heaviestLevels(levelsOf(TABLE), codes));
    expect(two.peakBytes).toBe(10 + 70);
    expect(two.peakLand).toBe(first);
  }, READ_MS);

  it('the danger line is not moved: a heaviest level at the line is the fault it was, a byte under holds', () => {
    const big = plan.dangerBytes - 10;
    const table = (bytes: number) => heaviestLevels(levelsOf([head, line(`${first}.1`, bytes, big + 5)].join('\n')), codes);
    const rows = [row(BASE, 'kit.png', 10, RUN), row(first, 'a.png', big + 5)];
    expect(sum(rows, plan, codes).faults.some((f) => f.includes('danger line')), 'whole, it stands over').toBe(true);
    expect(sum(rows, plan, codes, null, null, table(big - 1)).faults).toEqual([]);
    const at = sum(rows, plan, codes, null, null, table(big));
    expect(at.faults).toHaveLength(1);
    expect(at.faults[0]).toContain(`stands at or over the danger line of ${plan.dangerMb} MB`);
  }, READ_MS);

  it('a table that is not of these packs is a fault by name: its whole is not the ledger\'s sum of the land, or a level weighs more than its land', () => {
    const stale = sum(ROWS, plan, codes, null, null, heaviestLevels(levelsOf([head, line(`${first}.1`, 50, 90)].join('\n')), codes));
    expect(stale.faults).toHaveLength(1);
    expect(stale.faults[0]).toMatch(new RegExp(`^${LEVELS.replace(/[.]/g, '\\.')}: .*${first}.*make it again`));
    const over = sum(ROWS, plan, codes, null, null, heaviestLevels(levelsOf([head, line(`${first}.1`, 120, 100)].join('\n')), codes));
    expect(over.faults).toHaveLength(1);
    expect(over.faults[0]).toMatch(/more than its land/);
  }, READ_MS);

  it('the ledger\'s text: the land\'s sum whole as before, and a line of its heaviest level, which the peak counts', () => {
    const bare = sum(ROWS, plan, codes);
    const m = sum(ROWS, plan, codes, null, null, heaviestLevels(levelsOf(TABLE), codes));
    const text = ledgerText(m);
    expect(text).toContain(`# sum\t${first}\t3 files\t${mb(100)} MB`);
    expect(text).toContain(`# ${LEVEL_LINE}\t${first}\t${first}.2\t${mb(70)} MB\t`);
    expect(text).toContain(`# ${LEVEL_LINE}\t${second}\t${second}.1\t${mb(30)} MB\t`);
    expect(text).not.toContain(`# ${LEVEL_LINE}\t${third}`);
    expect(text).toContain(LEVELS);
    expect(ledgerText(bare), 'no table, no line of it').not.toContain(`# ${LEVEL_LINE}\t`);
    // Nothing else of the ledger moves but the peak's own line.
    const rest = (t: string) => t.split('\n').filter((l) => !l.startsWith(`# ${LEVEL_LINE}\t`) && !l.startsWith('# peak')).join('\n');
    expect(rest(text)).toBe(rest(ledgerText(bare)));
  }, READ_MS);

  it('the tripwire is not moved, and judges the played row with the heaviest level of the heaviest land', () => {
    const canvas = { width: 4, height: 2 };
    const played = playedRow({ [PLAYED]: { [TRIPWIRE.window]: { [PLAYED_STATE]: 7, at: 'defeat/defeat_standard', canvas } } })!;
    const rows = ROWS.filter((r) => r.group !== third);
    const whole = playedJudged({ ...sum(rows, plan, codes), played }, codes);
    expect(whole.bytes).toBe(7 + 100);
    const m = { ...sum(rows, plan, codes, null, null, heaviestLevels(levelsOf(TABLE), codes)), played };
    const judged = playedJudged(m, codes);
    expect(judged.faults).toEqual([]);
    expect(judged.land!.group).toBe(first);
    expect(judged.bytes).toBe(7 + 70);
    expect(judged.tripBytes).toBe(TRIPWIRE.bytes);
    expect(ledgerText(m)).toContain(`with the heaviest land (${first}, its heaviest level ${first}.2, ${mb(70)} MB)`);
    // Red at the tripwire by the level's bytes: a land whole under it and its heaviest level at it cannot be; the level at it is red.
    const big = TRIPWIRE.bytes - 7;
    const at = { ...sum([row(BASE, 'kit.png', 10, RUN), row(first, 'a.png', big + 5)], plan, codes, null, null, heaviestLevels(levelsOf([head, line(`${first}.1`, big, big + 5)].join('\n')), codes)), played };
    expect(playedJudged(at, codes).faults).toHaveLength(1);
    const under = { ...sum([row(BASE, 'kit.png', 10, RUN), row(first, 'a.png', big + 5)], plan, codes, null, null, heaviestLevels(levelsOf([head, line(`${first}.1`, big - 1, big + 5)].join('\n')), codes)), played };
    expect(playedJudged(under, codes).faults).toEqual([]);
  }, READ_MS);

  it('through a change of level the page never holds two levels\' lists: the peak is held against the most held beside the land at any picture with the heavier level\'s list, and a loader that holds both is a fault by name', () => {
    // The lead's ruling of Dec 5, 2026, 12:16 PM MT: "the peak through a change of level is judged against the most
    // held BESIDE the land at any picture plus the heavier levels list. Its test on the made loader holds BOTH
    // ends: a loader that holds two lists for one picture FAILS it; a loader that holds one picture of the
    // windows own size between two pictures PASSES it. Keep the old figure in the record as a told line (held
    // between two pictures: N bytes), not a judge."
    const from = { level: `${first}.1`, heldBytes: 500, landBytes: 200 };
    const to = { level: `${first}.2`, heldBytes: 560, landBytes: 260 };
    // The game's loader: the land of the level left is let go before the next is loaded. Beside the land: 320 under Victory, 250 on the Loadout, 300 in the ride.
    const kept = [{ at: 'victory', heldBytes: 520, landBytes: 200 }, { at: 'loadout', heldBytes: 250, landBytes: 0 }, { at: 'ride', heldBytes: 560, landBytes: 260 }];
    expect(changeFaults({ from, to, samples: kept, peakBytes: 560, grainBytes: 0 })).toEqual([]);
    expect(changeTold({ from, to, samples: kept, peakBytes: 560 })).toEqual({ heavierBytes: 260, besideBytes: 320, besideAt: 'victory', limitBytes: 580, mostBytes: 560, mostAt: 'ride', betweenBytes: 0 });
    // ONE END: a made-up loader that holds both levels' lists for one picture.
    const both = [kept[0]!, { at: 'loadout', heldBytes: 710, landBytes: 460 }, kept[2]!];
    const faults = changeFaults({ from, to, samples: both, peakBytes: 710, grainBytes: 0 });
    expect(faults).toHaveLength(2);
    expect(faults[0]).toMatch(new RegExp(`^from ${first}\\.1 to ${first}\\.2: at loadout the land's own sheets hold 460 bytes, more than the heavier of the two levels' \\(260\\)`));
    expect(faults[1]).toMatch(/the page's peak through the change, 710 bytes, passes the most held beside the land at a picture \(320 bytes, at victory\) with the heavier of the two levels' list \(260 bytes\): 580 bytes/);
    // And one that holds both between two pictures: no picture sees it, the page's own peak does (the Loadout's 250, and both lists).
    const unseen = changeFaults({ from, to, samples: kept, peakBytes: 250 + 200 + 260, grainBytes: 0 });
    expect(unseen).toHaveLength(1);
    expect(unseen[0]).toMatch(/the page's peak through the change, 710 bytes, passes the most held beside the land/);
    // THE OTHER END: one picture of the window's own size (16 here) held between two pictures, over the ride begun,
    // is no second list: it passes, and is told as what was held between two pictures, no judge.
    expect(changeFaults({ from, to, samples: kept, peakBytes: 576, grainBytes: 0 })).toEqual([]);
    expect(changeTold({ from, to, samples: kept, peakBytes: 576 }).betweenBytes).toBe(16);
    // What the screens of the change hold beside the land (Victory's own pictures) is in the most held beside it.
    expect(changeFaults({ from, to, samples: [{ at: 'victory', heldBytes: 620, landBytes: 200 }, ...kept.slice(1)], peakBytes: 620, grainBytes: 0 })).toEqual([]);
    // A grain of the count (the page's own lettering) is no fault; a byte over it is.
    expect(changeFaults({ from, to, samples: kept, peakBytes: 585, grainBytes: 5 })).toEqual([]);
    expect(changeFaults({ from, to, samples: kept, peakBytes: 586, grainBytes: 5 })).toHaveLength(1);
    // The clause tells a second list from a picture only while the lighter list weighs more than what is held
    // beside the land differs across the pictures (here 320 less 250): lists lighter than that are not judged, by name.
    const light = changeFaults({ from: { ...from, heldBytes: 370, landBytes: 70 }, to: { ...to, heldBytes: 360, landBytes: 60 }, samples: [{ at: 'victory', heldBytes: 390, landBytes: 70 }, kept[1]!, { at: 'ride', heldBytes: 360, landBytes: 60 }], peakBytes: 390, grainBytes: 0 });
    expect(light).toHaveLength(1);
    expect(light[0]).toMatch(/cannot tell a second list/);
    // What was not ridden is no pass.
    expect(changeFaults({ from, to, samples: [], peakBytes: 520, grainBytes: 0 })[0]).toMatch(/no picture/);
    expect(changeFaults({ from, to: { ...to, landBytes: 0 }, samples: kept, peakBytes: 520, grainBytes: 0 })[0]).toMatch(/holds nothing of its land/);
  }, READ_MS);

  it('the land\'s own sheets read at EVERY texture made judge the clause itself: a screen that makes its own things before it gives back the ride\'s, inside one picture, is no second list; a list held twice between two pictures is a fault though the whole peak hides it', () => {
    // The trial of T64 (Dec 10, 2026, the landing builder's red of the played step, read by a probe that wrote a
    // line at every texture made or given back): the lord's Victory gives back the ride's lettering INSIDE its
    // first picture and makes its own before that, so the page's whole peak stood over every picture, by its
    // own lettering alone; of the land's sheets not one was made. The inference from the whole peak (the clause
    // as it stood) called that "more than one level's list held between two pictures". What the ruling of
    // Dec 5, 2026, 9:17 AM MT asks ("if the game holds two levels lists for even one step") is read straight:
    // the played check hands in `landPeakBytes` and `landLeastBytes`, the most and the least the land's own
    // sheets weighed at any texture made through the change (tests/doorways/level-change.mjs), and where
    // (`landPeakAt`). With them the whole peak is told and judges nothing here.
    const from = { level: `${first}.1`, heldBytes: 500, landBytes: 200 };
    const to = { level: `${first}.1`, heldBytes: 480, landBytes: 200 };
    // Victory makes 30 of its own, then gives back 90 of the ride's, in one picture: the picture shows 440, the peak 530.
    const swap = [{ at: 'victory', heldBytes: 440, landBytes: 200 }, { at: 'loadout', heldBytes: 150, landBytes: 0 }, { at: 'ride', heldBytes: 480, landBytes: 200 }];
    const whole = changeFaults({ from, to, samples: swap, peakBytes: 530, grainBytes: 0 });
    expect(whole).toHaveLength(1);
    expect(whole[0]).toMatch(/the page's peak through the change, 530 bytes, passes the most held beside the land/);
    // ONE END: read at every texture made, the land never weighed more than its list: no fault; the 30 stay told.
    expect(changeFaults({ from, to, samples: swap, peakBytes: 530, grainBytes: 0, landPeakBytes: 200, landLeastBytes: 0, landPeakAt: 'the ride left' })).toEqual([]);
    expect(changeTold({ from, to, samples: swap, peakBytes: 530 }).betweenBytes).toBe(30);
    // THE OTHER END: a loader that loads the list again before it lets the first go, between two pictures. The
    // pictures show one list each; the reading at every texture made shows two.
    const twice = changeFaults({ from, to, samples: swap, peakBytes: 550, grainBytes: 0, landPeakBytes: 400, landLeastBytes: 0, landPeakAt: 'loadout' });
    expect(twice).toHaveLength(1);
    expect(twice[0]).toMatch(new RegExp(`^from ${first}\\.1 to ${first}\\.1: between two pictures \\(after loadout\\) the land's own sheets held 400 bytes, more than the heavier of the two levels' \\(200\\): the lists of both levels were held at once`));
    // ... and it is a fault where the whole peak hides it: lists so light that the peak could not tell a second
    // one (70 and 60 against 140 that comes and goes beside the land) are judged now, both ways.
    const light = { from: { ...from, heldBytes: 370, landBytes: 70 }, to: { ...to, level: `${first}.2`, heldBytes: 360, landBytes: 60 }, samples: [{ at: 'victory', heldBytes: 390, landBytes: 70 }, { at: 'loadout', heldBytes: 250, landBytes: 0 }, { at: 'ride', heldBytes: 360, landBytes: 60 }], peakBytes: 390, grainBytes: 0 };
    expect(changeFaults(light)[0]).toMatch(/cannot tell a second list/);
    expect(changeFaults({ ...light, landPeakBytes: 70, landLeastBytes: 0, landPeakAt: 'the ride left' })).toEqual([]);
    const hidden = changeFaults({ ...light, landPeakBytes: 130, landLeastBytes: 0, landPeakAt: 'loadout' });
    expect(hidden).toHaveLength(1);
    expect(hidden[0]).toMatch(/between two pictures \(after loadout\) the land's own sheets held 130 bytes, more than the heavier of the two levels' \(70\)/);
    // Two lists AT a picture are the picture's fault, said once (the reading between says nothing more than it).
    const seen = [swap[0]!, { at: 'loadout', heldBytes: 550, landBytes: 400 }, swap[2]!];
    const at = changeFaults({ from, to, samples: seen, peakBytes: 550, grainBytes: 0, landPeakBytes: 400, landLeastBytes: 200, landPeakAt: 'victory' });
    expect(at).toHaveLength(1);
    expect(at[0]).toMatch(/at loadout the land's own sheets hold 400 bytes/);
    // WHAT IS NOT READ IS NO PASS: a reading that saw less of the land than a picture shows, or never saw it as
    // low as a picture shows, read nothing (it stood beside the page's count and not on it): by name.
    expect(changeFaults({ from, to, samples: swap, peakBytes: 530, grainBytes: 0, landPeakBytes: 150, landLeastBytes: 0, landPeakAt: 'the ride left' })[0]).toMatch(/the reading at every texture made saw at the most 150 bytes of the land's own sheets, less than a picture shows \(200\): nothing is judged/);
    expect(changeFaults({ from, to, samples: swap, peakBytes: 530, grainBytes: 0, landPeakBytes: 200, landLeastBytes: 200, landPeakAt: 'the ride left' })[0]).toMatch(/the reading at every texture made saw at the least 200 bytes of the land's own sheets, more than a picture shows \(0\): nothing is judged/);
    expect(changeFaults({ from, to, samples: swap, peakBytes: 530, grainBytes: 0, landPeakBytes: Number.NaN, landLeastBytes: 0, landPeakAt: 'the ride left' })[0]).toMatch(/nothing is judged/);
  }, READ_MS);

  it('the tree: where the table stands, each land it names is counted by its heaviest level, read here by name, and the ledger says so', () => {
    const m = measure();
    if (!existsSync(join(root, LEVELS))) { expect(m.levels).toBeNull(); return; }
    const table = levelsOf(readFileSync(join(root, LEVELS), 'utf8'));
    const lands = codes.filter((code) => [...table.keys()].some((level) => level.startsWith(`${code}.`)));
    expect(lands.length).toBeGreaterThan(0);
    expect(m.levels!.map((l) => l.land)).toEqual(lands);
    for (const land of lands) {
      const most = Math.max(...[...table].filter(([level]) => level.startsWith(`${land}.`)).map(([, r]) => r.bytes));
      const group = m.groups.find((g) => g.group === land)!;
      expect(group.bytes, land).toBe(most);
      expect(group.whole, land).toBe(m.rows.filter((r) => r.group === land).reduce((n, r) => n + (r.bytes ?? 0), 0));
      expect(group.bytes, land).toBeLessThanOrEqual(group.whole!);
      expect(ledgerText(m)).toContain(`# ${LEVEL_LINE}\t${land}\t${group.level}\t${mb(most)} MB\t`);
    }
    expect(m.faults).toEqual([]);
  }, READ_MS);
});
