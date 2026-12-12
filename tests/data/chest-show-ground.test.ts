// The ground of the chest's show (kit/addenda/045, the chest's show stands on a darker ground): one setting, a
// share of 1, read from the addendum's own line by the addendum's row of pipeline/addenda.where.tsv, and one row of
// the styles made of it beside the other grounds (the lead's mail of Dec 6, 2026, 2:25 PM MT: "YOUR ROWS (its rule
// 6), red first: the row of pipeline/addenda.where.tsv, the setting and the style (a row of the styles beside
// victory_dim, or what you and the apps builder pick: rule 4 leaves the way to you two)").
// No name and no number of the addendum is typed here: the setting's name is the list's, the style's name is the
// one the record of the made styles names for that setting, and what the style must hold is read from the ground
// over live play of the carried styles, which the addendum's rule 2 keeps and its rule 1 names as the manner ("It
// has no blur, as every dim layer").
// The code that reads the style is the apps builder's (the page and the test of the addendum's rule 5).
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import styles from '../../src/data/ui/styles.json';
import uiProvenance from '../../src/data/provenance/ui.json';
import { addendum, held, holdsTheList, num } from './addendum-list';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit, and none stands on vitest's
// 5,000 ms. These read the made data, the addendum and the carried styles from the disk.
const READS_CARRIED_FILES_MS = 60_000;

/** A byte copy of the carried styles (research/round7/compose/styles.json), beside this test: see the last case. */
const CARRIED_COPY = './carried/styles.json';

type Ground = { blur?: unknown; color?: unknown; _note?: unknown };
type Added = { setting: string; file: string; line: number; like: string; where: { file: string; line: number } };

describe('the ground of the chest\'s show (addendum 045)', () => {
  const a = addendum('045');
  const made = styles as unknown as Record<string, Ground | undefined>;
  const record = (uiProvenance as unknown as { styles: { file: string; sha256: string; added?: { by: string; values: Record<string, Added> } } }).styles;
  const added = record.added?.values ?? {};
  /** The black of a ground as the styles write a colour: the last of the four numbers. */
  const blackOf = (g: Ground | undefined): number => Number(/^rgba\(0,0,0,([0-9.]+)\)$/.exec(String(g?.color))?.[1]);

  it('holds the line of the addendum\'s list as a setting of the data, at the line\'s writing, and no other setting of that file', () => {
    holdsTheList(a, '045');
  }, READS_CARRIED_FILES_MS);

  it('holds a share of 1 ("A share of 1: how much black the ground lays over what is under it"): a number above nought and under 1, with no unit', () => {
    expect(a.listed.length).toBeGreaterThan(0);
    expect(a.text.slice(a.start + 1).some((t) => t.includes('A share of 1')), 'the addendum\'s own word of the kind').toBe(true);
    for (const l of a.listed) {
      expect(held[l.name]!.kind, l.name).toBe('number');
      expect(held[l.name]!.unitInValue, `${l.name}: ${l.written}`).toBeUndefined();
      expect(num(l.name), l.name).toBe(Number(l.written));
      expect(num(l.name), l.name).toBeGreaterThan(0);
      expect(num(l.name), l.name).toBeLessThan(1);
      expect(a.text.filter((t) => /^\d+\. /.test(t) && t.includes(`\`${l.name}\``)).length, `a rule that names ${l.name}`).toBeGreaterThan(0);
    }
  }, READS_CARRIED_FILES_MS);

  it('makes one ground of the styles of the setting: black at the setting\'s share, no blur, as the ground over live play is written, and darker than it', () => {
    expect(a.listed.length).toBeGreaterThan(0);
    for (const l of a.listed) {
      const keys = Object.keys(added).filter((k) => added[k]!.setting === l.name);
      expect(keys, `the one ground of the styles made of ${l.name}`).toHaveLength(1);
      const key = keys[0]!, at = added[key]!, like = made[at.like];
      // the page reaches a ground by the word after "dim" (the carried note of the grounds): the key is one of that family
      expect(key.startsWith(`${Object.keys(made).filter((k) => !k.startsWith('_') && typeof made[k]!.color === 'string' && 'blur' in made[k]!).sort()[0]}_`), key).toBe(true);
      expect(like, at.like).toBeDefined();
      expect([at.file, at.line], key).toEqual([a.file, l.line]);
      expect(at.where.file, key).toBe('pipeline/styles-added.where.tsv');
      const g = made[key]!;
      expect(g.blur, key).toBe(like!.blur);
      expect(blackOf(g), `${key}: ${String(g.color)}`).toBe(num(l.name));
      // written as the carried grounds are: the figures of the like ground's colour changed for the setting's
      expect(g.color, key).toBe(String(like!.color).replace(/[0-9.]+\)$/, `${l.written.replace(/^0(?=\.)/, '')})`));
      expect(typeof g._note, key).toBe('string');
      expect(String(g._note).includes(l.name), key).toBe(true);
      // "darker": the chest's show lays more black than the ground over live play, which keeps its own
      expect(blackOf(g), key).toBeGreaterThan(blackOf(like));
      console.log(`the ground of the chest's show: ${key} = ${String(g.color)} blur ${String(g.blur)} (${l.name} = ${l.written}, ${at.file} line ${at.line}); the ground over live play ${at.like} = ${String(like!.color)}`);
    }
  }, READS_CARRIED_FILES_MS);

  it('changes nothing the carried styles hold: every name of theirs stands as it was carried, and the only names more are the made grounds', () => {
    // The carried styles are read from a copy every seat holds (CARRIED_COPY), not from the planning record: by
    // the disk rule most seats hold no file of research/, and this case failed there for a missing file (the
    // lead's word pb31, Dec 10, 2026, 11:02 AM MT). The copy is held, byte for byte, to the file the build
    // read: its sha256 is the one the made data's record names for that file, so a copy gone stale is red here.
    const bytes = readFileSync(new URL(CARRIED_COPY, import.meta.url));
    expect(createHash('sha256').update(bytes).digest('hex'), `${CARRIED_COPY} is a byte copy of ${record.file} as the build read it`).toBe(record.sha256);
    const carried = JSON.parse(bytes.toString('utf8')) as Record<string, unknown>;
    for (const [k, v] of Object.entries(carried)) expect(made[k], k).toEqual(v);
    expect(Object.keys(made).filter((k) => !Object.hasOwn(carried, k)).sort()).toEqual(Object.keys(added).sort());
    expect(Object.keys(added).length).toBeGreaterThan(0);
  }, READS_CARRIED_FILES_MS);
});
