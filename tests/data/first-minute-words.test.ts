// Two lines of words the lead ordered on Dec 6, 2026, 7:48 AM MT, each a marked pick of pipeline/words.picks.tsv
// (no line of the plan gives either): the why-line of a Pause the game laid by itself, and the name of the mount's
// row in the results' list of damage. tests/data/word-picks.test.ts holds every row of the table as a string of
// the data; held here is what these two rows say of themselves. The two keys are named here as a reader names a
// key; no word of either line is typed: the words are the table's, and what they are held against is the plan's.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import textData from '../../src/data/text.json';
import textProvenance from '../../src/data/provenance/text.json';

type At = { file: string; line: number; source?: string; fills?: string; pick?: string; filledFrom?: string; blanks?: { name: string; longest: string; file: string; line: number }[] };
const prov = textProvenance as unknown as Record<string, At | undefined>;
const strings = (textData as unknown as { strings: Record<string, string | undefined> }).strings;
const lines = (file: string): string[] => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8').split('\n');
const TABLE = 'pipeline/words.picks.tsv';
/** The keys a cell names in code marks. */
const keysIn = (cell: string): string[] => [...cell.matchAll(/`([a-z][a-z0-9_]*(?:\.[a-z0-9_]+)+)`/g)].map((m) => m[1]!);
/** The row of the table that lays the key: its four cells. */
const rowOf = (key: string): string[] | undefined => lines(TABLE).map((l) => l.split('\t')).find((c) => c[0] === key);
// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test that reads a carried file names its own time limit.
const READS_CARRIED_FILES_MS = 60_000;
/** The ruling these two rows stand on, as each row's source must name it. */
const RULING = 'Dec 6, 2026, 7:48 AM MT';

describe('the why-line of a Pause the game laid by itself', () => {
  const KEY = 'run.pause.stalled';
  it('is a marked pick with no blank, one sentence, on the screen of a key of the plan, by the lead\'s newest ruling on it', () => {
    const row = rowOf(KEY);
    expect(row, `${TABLE}: the row of ${KEY}`).toBeDefined();
    const [, words, fills, source] = row as [string, string, string, string];
    expect(strings[KEY]).toBe(words);
    expect(prov[KEY]).toMatchObject({ file: TABLE, source: 'pick' });
    expect(prov[KEY]!.blanks).toBeUndefined();
    expect(/[{}]/.test(words), words).toBe(false);
    // one sentence: one full stop, at the end
    expect(words.endsWith('.'), words).toBe(true);
    expect(words.slice(0, -1).includes('.'), words).toBe(false);
    // the screen it stands on is named by a key of the plan
    const named = keysIn(fills);
    expect(named.length, fills).toBeGreaterThan(0);
    for (const k of named) expect(prov[k]?.file.startsWith('game-plan/'), k).toBe(true);
    expect(source, `${KEY}: the source names the ruling of ${RULING}`).toContain(RULING);
  }, READS_CARRIED_FILES_MS);
});

describe('the name of the mount\'s row in the results\' list of damage', () => {
  const KEY = 'run.result.damage_mount';
  it('is a marked pick whose one blank is the plan\'s blank of the element word, in the list a key of the plan heads, by the lead\'s ruling', () => {
    const row = rowOf(KEY);
    expect(row, `${TABLE}: the row of ${KEY}`).toBeDefined();
    const [, words, fills, source] = row as [string, string, string, string];
    expect(strings[KEY]).toBe(words);
    expect(prov[KEY]).toMatchObject({ file: TABLE, source: 'pick' });
    expect(prov[KEY]!.blanks, KEY).toHaveLength(1);
    const blank = prov[KEY]!.blanks![0]!;
    expect(blank.file.startsWith('game-plan/'), blank.file).toBe(true);
    expect(words.split(`{${blank.name}}`), words).toHaveLength(2);
    // the blank is the plan's blank of an element word: its row says so, and each word the row lists is a word of the plan
    const said = prov[`{${blank.name}}`]!.filledFrom ?? '';
    const listed = /^Element word: ((?:[A-Z][a-z]+, )+[A-Z][a-z]+ or [A-Z][a-z]+)/.exec(said);
    expect(listed, `${blank.file} line ${blank.line}: ${said}`).not.toBeNull();
    const elements = listed![1]!.split(/, | or /);
    const planWords = Object.keys(strings).filter((k) => prov[k]!.file.startsWith('game-plan/')).map((k) => strings[k]!);
    for (const e of elements) {
      expect(planWords, e).toContain(e);
      // filled, the name holds no bracket. (No length is held against the blank's longest value: the word the plan's
      // table names as the blank's longest is not the one of its list with the most letters, MEASURED by this test's
      // first red on Dec 6, 2026, 7:52 AM MT. The fit at real widths is the screens' test, with every word of the list.)
      const filled = words.replace(`{${blank.name}}`, e);
      expect(/[{}]/.test(filled), filled).toBe(false);
    }
    expect(elements, 'the blank\'s longest value is one of its words').toContain(blank.longest);
    // the fixed part opens with the plan's own word for the mount, as the plan writes it on the Loadout, in mixed case
    const mount = keysIn(source).map((k) => strings[k]).find((w) => w !== undefined && words.toLowerCase().startsWith(w.toLowerCase()));
    expect(mount, `${KEY}: the source names the plan's key whose word the name opens with`).toBeDefined();
    // the list it stands in is named by a key of the plan, and so is the screen
    const named = keysIn(fills);
    expect(named.length, fills).toBeGreaterThan(0);
    for (const k of named) expect(prov[k]?.file.startsWith('game-plan/'), k).toBe(true);
    expect(fills, `${KEY}: the cell fills names the blank`).toContain(`\`{${blank.name}}\``);
    expect(source, `${KEY}: the source names the ruling of ${RULING}`).toContain(RULING);
  }, READS_CARRIED_FILES_MS);
});
