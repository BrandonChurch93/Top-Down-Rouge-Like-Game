// EACH SETTING OF THE LEVEL UP MOMENT IS READ BY THE FILE THAT PLAYS ITS PART, OR IS OWED BY NAME (RED FIRST; the
// lead's row of Dec 6, 2026, 9:58 AM MT, on the data builder's measure that 19 of the 30 `level_up_*` were
// named by no file of the game). The settings are the addendum's own list and the data's own keys: none is
// typed here. The files are read as text: nothing is ridden.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { READS_MOMENT_DATA_MS } from './patience';
import { OWED, PLAYED, READER, WIRING } from './settings-read.list';

/** This file reads the addendum, the data and the files of src as text: carried files. */
vi.setConfig({ testTimeout: READS_MOMENT_DATA_MS });

const ROOT = join(import.meta.dirname, '..', '..', '..');
/** A file's text; a file that is not there holds none. */
const readText = (rel: string): string => (existsSync(join(ROOT, rel)) ? readFileSync(join(ROOT, rel), 'utf8') : '');
const LIST = 'tests/app/hand-moment/settings-read.list.ts (SIGNS A\'s, cards_chests_builder: mail it the row)';
/** The addenda that lay the moment's settings: 037 lays the moment, 044 the paint's times (two new, two of 037 set anew). */
const ADDENDA: readonly string[] = ['archive/pre-mvp/kit/addenda/037-level-up-is-a-moment.md', 'archive/pre-mvp/kit/addenda/044-the-level-up-paint-keeps-time.md'];
const ADDENDUM = ADDENDA.join(' and ');
const OWN = 'level_up_';
/** The moment's own folder, and the data: neither is the page. */
const MOMENT = 'src/app/hand-moment';
const DATA = 'src/data';
/** Counts of a list: none and one. Units, not numbers of the game. */
const NONE = 0;
const ONE = 1;

/** The settings an addendum lays, in its order: each a line `- \`name\` = value`. */
const laid = (file: string): string[] => [...readText(file).matchAll(/^- `(level_up_[a-z_]+)` = /gm)].map((found) => found[ONE]!);
/** The settings the addenda lay, each once: a later addendum that sets a setting anew names no new one. */
const named = ADDENDA.flatMap(laid).filter((name, at, all) => all.indexOf(name) === at);
/** The settings of the moment the data holds. */
const held = Object.keys(JSON.parse(readText(`${DATA}/settings.json`)) as Record<string, unknown>).filter((name) => name.startsWith(OWN));

/** Every .ts file under a folder of src, as paths from the root, the data and the moment's own folder left out. */
function pageFiles(rel: string): string[] {
  return readdirSync(join(ROOT, rel)).flatMap((name) => {
    const at = `${rel}/${name}`;
    if (at === DATA || at === MOMENT) return [];
    return statSync(join(ROOT, at)).isDirectory() ? pageFiles(at) : at.endsWith('.ts') ? [at] : [];
  });
}
const page = pageFiles('src').map((file) => ({ file, text: readText(file) }));
const owedOf = (name: string) => OWED.filter((row) => row.settings.includes(name));

describe('the settings of the Level Up moment', () => {
  it('are the addenda\'s own lists, each held by the data and none beside them', () => {
    for (const file of ADDENDA) {
      expect(laid(file).length, file).toBeGreaterThan(NONE);
      expect(new Set(laid(file)).size, file).toBe(laid(file).length);
    }
    expect([...named].sort()).toEqual([...held].sort());
  });

  it('are each read by the file that plays its part, or stand in OWED with an owner', () => {
    const reader = readText(READER);
    const faults: string[] = [];
    for (const name of named) {
      const row = PLAYED[name];
      const owed = owedOf(name);
      if (row === undefined && owed.length === NONE) faults.push(`${name}: no file plays its part and no row of OWED names it; ${LIST}`);
      if (row !== undefined && owed.length > NONE) faults.push(`${name}: stands both as played and as owed; ${LIST}`);
      if (owed.length > ONE) faults.push(`${name}: owed twice; ${LIST}`);
      if (row === undefined) continue;
      if (!reader.includes(`'${name}'`)) faults.push(`${name}: ${READER} does not read it`);
      if (!readText(row.by).includes(`\`${name}\``)) faults.push(`${name}: ${row.by}, which plays ${row.part}, does not name it on what it is given`);
      if (row.part === '' || row.draws === '') faults.push(`${name}: its row lacks its part or who draws it; ${LIST}`);
    }
    expect(faults).toEqual([]);
  });

  it('are owed by someone, each owed thing with its rule', () => {
    for (const row of OWED) {
      expect(row.owner, row.what).not.toBe('');
      expect(row.rule, row.what).not.toBe('');
    }
  });

  it('have no stale row: a row names a setting of the addendum, and an owed setting is read by no file yet', () => {
    const faults: string[] = [];
    for (const name of [...Object.keys(PLAYED), ...OWED.flatMap((row) => row.settings)]) {
      if (!named.includes(name)) faults.push(`${name}: a row of the list names it and ${ADDENDUM} does not; ${LIST}`);
    }
    for (const row of OWED) {
      for (const name of row.settings) {
        const readers = page.filter((f) => f.text.includes(`'${name}'`)).map((f) => f.file);
        if (readers.length > NONE) faults.push(`${name}: OWED says no file reads it, and ${readers.join(', ')} does: its row is to go; ${LIST}`);
      }
    }
    expect(faults).toEqual([]);
  });

  it('are played on the page: a file of the page calls the moment, or the wiring stands in OWED', () => {
    const callers = page.filter((f) => /from '[^']*\/hand-moment(?:\/[a-z-]+)?'/.test(f.text)).map((f) => f.file);
    const owed = OWED.filter((row) => row.what === WIRING);
    if (callers.length === NONE) {
      expect(owed.length, `no file of the page imports ${MOMENT} and OWED does not say who owes the wiring; ${LIST}`).toBe(ONE);
    } else {
      expect(owed, `${callers.join(', ')} calls the moment: the wiring's row of OWED is to go; ${LIST}`).toEqual([]);
    }
  });
});
