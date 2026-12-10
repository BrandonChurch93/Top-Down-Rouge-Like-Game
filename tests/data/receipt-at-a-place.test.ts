// A PICKED LINE THAT STANDS AT THE PLACE OF A LINE OF THE PLAN (pipeline/words.picks.tsv).
//
// THE PLAN: game-plan/GAME-PLAN-exact-rules.md l.113, the row of the action that ends a run from the pause:
// its ride lands on the Main menu "with terminal receipt". game-plan/GAME-PLAN-text.md gives the words of one
// receipt alone, the one after an abandoned saved run (l.370, `menu.abandon.receipt`). The words of the other
// are the lead's PICK (his order sa8 (3) of Dec 9, 2026, as the screens and app builder's ask of 1:14 PM MT
// carries it: "on Main stands the plain line ... at the place of `menu.abandon.receipt`"), laid as a row of the
// table of picks, the way a word no line of the plan gives comes into text.json.
//
// WHAT IS ASKED, of every row of the table whose cell fills says it stands "at the place of" a key:
//   1. the row is a string of the data under its own key, a pick by its record, and the key whose place it
//      takes is a string of the plan with a room;
//   2. it is that line's twin: from its first blank on it is the plan's line letter for letter (so the
//      no-break space before the unit is the plan's own and is retyped nowhere), it opens with the plan's
//      first word, it is another sentence before the blank, and it holds no more letters than the plan's
//      line, whose room it takes;
//   3. its blanks are the plan's line's, each with the plan's longest value;
//   4. the plan asks for it: a row of the exact rules' table of what an end of a run banks is named by the
//      words of a key the cell fills names, and where it lands holds the word the row's key ends with, the
//      same word the plan's own key ends with.
// NOT asked: the fit at real widths (the screens' test); that a file of the game shows the line (the screens
// and app builder's, over this data).
// No key, no word and no number is typed here: the keys are the row's and its cell's, the words the data's.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { planTable, strings } from '../../src/data/index';
import textProvenance from '../../src/data/provenance/text.json';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test that reads a carried file names its own time limit.
const READS_CARRIED_FILES_MS = 60_000;
const TABLE = 'pipeline/words.picks.tsv';
const PLACE = /at the place of `([a-z][a-z0-9_.]*)`/;
type Record_ = { file: string; line: number; source?: string; status?: string; room?: { lines: number; sizePt: number; widthPt: number }; blanks?: { name: string; longest: string }[] };
const prov = textProvenance as unknown as Record<string, Record_ | undefined>;
const held = strings as unknown as Record<string, string | undefined>;
const blanksOf = (words: string): string[] => [...words.matchAll(/\{([a-z_]+)\}/g)].map((m) => m[1]!);

describe('a picked line that stands at the place of a line of the plan', () => {
  const rows = readFileSync(new URL(`../../${TABLE}`, import.meta.url), 'utf8').split('\n').filter((l) => l !== '').slice(1)
    .map((l, i) => { const [key, words, fills, source] = l.split('\t') as [string, string, string, string]; return { key, words, fills, source, line: i + 2 }; })
    .filter((r) => PLACE.test(r.fills));
  const placeOf = (fills: string): string => PLACE.exec(fills)![1]!;

  it('is a string of the data under its own key, a pick by its record; the key whose place it takes is the plan\'s, with a room', () => {
    expect(rows.length, `${TABLE}: a row whose cell fills says "at the place of" a key`).toBeGreaterThan(0);
    for (const r of rows) {
      const place = placeOf(r.fills);
      expect(held[r.key], r.key).toBe(r.words);
      expect(prov[r.key], r.key).toMatchObject({ file: TABLE, line: r.line, source: 'pick' });
      expect(place, r.key).not.toBe(r.key);
      expect(held[place], `${r.key}: ${place} in the data's strings`).toBeDefined();
      expect(prov[place]!.file.startsWith('game-plan/'), `${place} is a line of the plan`).toBe(true);
      expect(prov[place]!.room, `${place}: its room`).toBeDefined();
      console.log(`${r.key} = ${JSON.stringify(r.words)} (${TABLE} line ${r.line}) at the place of ${place} = ${JSON.stringify(held[place])} (${prov[place]!.file} line ${prov[place]!.line}, room ${JSON.stringify(prov[place]!.room)})`);
    }
  }, READS_CARRIED_FILES_MS);

  it('is the plan\'s line from its first blank on, letter for letter; opens with the plan\'s first word; is another sentence before the blank; holds no more letters than the plan\'s line', () => {
    expect(rows.length).toBeGreaterThan(0);
    for (const r of rows) {
      const plan = held[placeOf(r.fills)]!;
      const at = r.words.indexOf('{'), planAt = plan.indexOf('{');
      expect([at >= 0, planAt >= 0], `${r.key}: both lines hold a blank`).toEqual([true, true]);
      expect(r.words.slice(at), `${r.key}: from the blank on`).toBe(plan.slice(planAt));
      expect(r.words.split(' ')[0], `${r.key}: the first word`).toBe(plan.split(' ')[0]);
      expect(r.words.slice(0, at), `${r.key}: before the blank`).not.toBe(plan.slice(0, planAt));
      // one sentence before the blank, as the plan's line has one
      expect(r.words.slice(0, at).trim().split('.').length, `${r.key}: ${r.words}`).toBe(plan.slice(0, planAt).trim().split('.').length);
      expect(r.words.slice(0, at).trim().endsWith('.'), `${r.key}: ${r.words}`).toBe(true);
      expect(r.words.length, `${r.key}: ${r.words.length} letters, the plan's line ${plan.length}`).toBeLessThanOrEqual(plan.length);
    }
  }, READS_CARRIED_FILES_MS);

  it('holds the blanks of the plan\'s line and no other, each with the plan\'s longest value', () => {
    expect(rows.length).toBeGreaterThan(0);
    for (const r of rows) {
      const plan = held[placeOf(r.fills)]!;
      expect(blanksOf(r.words), r.key).toEqual(blanksOf(plan));
      expect(blanksOf(r.words).length, r.key).toBeGreaterThan(0);
      expect((prov[r.key]!.blanks ?? []).map((b) => b.name), r.key).toEqual(blanksOf(plan));
      for (const b of prov[r.key]!.blanks ?? []) expect(b.longest.length, `${r.key}: {${b.name}}`).toBeGreaterThan(0);
    }
  }, READS_CARRIED_FILES_MS);

  it('is asked by the plan: the exact rules\' row of what that end banks is named by the words of a key the cell fills names, and it lands where the word the key ends with stands, the plan\'s own key ending with the same', () => {
    expect(rows.length).toBeGreaterThan(0);
    const tables = planTable('GAME-PLAN-exact-rules').tables;
    for (const r of rows) {
      const place = placeOf(r.fills);
      const word = r.key.split('.').pop()!;
      expect(place.split('.').pop(), `${r.key}: the last word of the key is the plan's key's`).toBe(word);
      expect(r.key.split('.')[0], `${r.key}: the first word of the key is the plan's key's`).toBe(place.split('.')[0]);
      // the keys the cell names in code marks, and the words the data holds for each
      const named = [...r.fills.matchAll(/`([a-z][a-z0-9_]*(?:\.[a-z0-9_]+)+)`/g)].map((m) => m[1]!).filter((k) => k !== place && held[k] !== undefined);
      expect(named.length, `${r.key}: a key of the data that the cell fills names beside ${place}`).toBeGreaterThan(0);
      const asked = tables.flatMap((t) => t.rows.map((row) => ({ row: row.map(String), header: t.header })))
        .filter((x) => named.some((k) => held[k]!.toLowerCase() === x.row[0]!.toLowerCase()) && x.row[x.row.length - 1]!.split(/\W+/).includes(word));
      expect(asked, `${r.key}: the row of the exact rules named by the words of one of ${named.join(', ')} that lands where a ${word} stands`).toHaveLength(1);
    }
  }, READS_CARRIED_FILES_MS);
});
