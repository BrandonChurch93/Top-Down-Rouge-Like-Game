// EVERY SENDER THAT ASKS A CUE'S ENTRY KEY FINDS A NUMBER FOR IT IN THE TREE'S OWN TABLE
// (the lead's ruling lb240z (3) of Dec 13, 2026, 9:01 AM MT: "ONE CLAUSE MORE, red first: it walks every
// place under src/sim/boss that asks a cues key by entryKeyBegins and expects a number for it in the trees
// own table, so that a second sender of this kind shows by its name in one ride and not as a throw in a
// fight").
//
// WHY: the data holds a cue's entry key in one of two ways (views.cueNumbers): as the cue's own number, or,
// where two bodies play the one cue at different key poses of their entries, by the body and none for the
// cue alone (the keeper's row O3496). role.ts reads each way by a word of its own: `entryKeyBegins` by the
// cue alone, which is stopped aloud where the cue has no number of its own, and `entryKeyBeginsFor` by the
// body. A sender that asks the cue alone of a cue the table keys by body stops the fight on the first tick
// of every entry of its role (MEASURED by the landing builder on the join of 39db74ac into the cut of the
// tenth round, Dec 13, 2026, 8:59 AM MT: "Error: the cue B447 names no entryKey", from the Warlord's entry).
// The fights' own tests show that only as a throw in whichever fight rides first. This file reads the
// senders themselves and names each by its file and its cue.
//
// WHAT IS HELD, of every file of src/sim/boss and of every folder beneath it (the lords'), each named by its
// path from that folder:
//   (A) not idle, and nothing unread: the walk reads files beneath the folder too, the folder holds senders
//       of both words or of the first alone, each names its cue by a word of its own file
//       (`const STEP = 'B322';`) or by the cue's id, and a thing given to the call that is neither is told.
//   (B) every place that asks `entryKeyBegins` names a cue with an entry key of its own in the table.
//   (C) every place that asks by the body (`entryKeyBeginsFor`, `entryKeyOfBody`) names a cue the table
//       gives an entry key at all, its own or some body's; and it is not idle: where the table keys a cue by
//       body, some sender asks by the body (on a tree whose table keys none so, there is nothing to ask).
//
// No cue's id, no key and no number of the game is typed here: the cues are read from the senders' files and
// the keys from the data's view.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { views } from '../../../src/data/index';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test that reads carried files names its own time limit.
const READS_CARRIED_FILES_MS = 60_000;
vi.setConfig({ testTimeout: READS_CARRIED_FILES_MS });

const NONE = 0;

/** The folder of the senders. */
const FOLDER = join(__dirname, '..', '..', '..', 'src', 'sim', 'boss');
/** role.ts, by its path from the folder: the maker of the three words, whose own readers hand a cue on and name none. */
const MAKER = 'role.ts';
/** What parts a folder from a file in a path from the folder, on every machine. */
const DOWN = '/';
/** The data's name of the entry key a cue plays on (views.cueNumbers). */
const ENTRY_KEY = 'entryKey';
/** role.ts's word that reads the key by the cue alone, and its two words that read it by the body. */
const BY_CUE = 'entryKeyBegins';
const BY_BODY: readonly string[] = ['entryKeyBeginsFor', 'entryKeyOfBody'];
/** The place of the cue among what each word is given: after the ctx where the word takes one. */
const CUE_AT: Record<string, number> = { entryKeyBegins: 1, entryKeyBeginsFor: 1, entryKeyOfBody: 0 };

/** A cue's row of the view, read loosely: a tree whose table keys no cue by body has no such field. */
interface Row { numbers: Partial<Record<string, number>>; byBody?: Record<string, Partial<Record<string, number>>> }
const ROWS = views.cueNumbers.cues as unknown as Record<string, Row | undefined>;

/** Whether the table names an entry key of the cue's own. */
function ownKey(cue: string): boolean {
  return ROWS[cue]?.numbers[ENTRY_KEY] !== undefined;
}
/** The bodies the table names an entry key for at this cue. */
function bodiesKeyed(cue: string): string[] {
  return Object.entries(ROWS[cue]?.byBody ?? {}).filter(([, numbers]) => numbers[ENTRY_KEY] !== undefined).map(([body]) => body);
}

/** A place that asks a cue's entry key: the file, the word it asks by, and the cue it names (or what it gave instead). */
interface Asked { file: string; word: string; cue: string | null; given: string }

/** Every .ts file of the folder and of every folder beneath it, by its path from the folder. */
function filesUnder(at: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(join(FOLDER, at)).sort()) {
    const path = at === '' ? name : `${at}${DOWN}${name}`;
    if (statSync(join(FOLDER, path)).isDirectory()) out.push(...filesUnder(path));
    else if (name.endsWith('.ts')) out.push(path);
  }
  return out;
}
const FILES = filesUnder('');

/** Every place of the files that calls one of the words; the lines that make or type the words themselves are no senders. */
function asked(): Asked[] {
  const out: Asked[] = [];
  for (const file of FILES) {
    const text = readFileSync(join(FOLDER, file), 'utf8');
    const words = new Map<string, string>();
    for (const made of text.matchAll(/^(?:export )?const ([A-Z][A-Z0-9_]*) = '([^']+)';/gm)) words.set(made[1]!, made[2]!);
    for (const word of [BY_CUE, ...BY_BODY]) {
      for (const call of text.matchAll(new RegExp(`(function |\\.)?\\b${word}\\(([^;{]*)`, 'g'))) {
        // `function entryKeyBegins(` is the word's own making, and `readers.entryKeyBegins(` no call of a sender's.
        if (call[1] !== undefined) continue;
        const given = (call[2]!.split(',')[CUE_AT[word]!] ?? '').trim();
        const cue = /^'([^']+)'$/.exec(given)?.[1] ?? words.get(given) ?? null;
        out.push({ file, word, cue, given });
      }
    }
  }
  return out;
}

describe('every sender of src/sim/boss that asks a cue\'s entry key finds a number for it in the data\'s table (views.cueNumbers)', () => {
  const places = asked();
  const byCue = places.filter((p) => p.word === BY_CUE);
  const byBody = places.filter((p) => BY_BODY.includes(p.word));

  it('(A) not idle, nothing unread: the walk goes down the folders, senders ask by the cue alone, each names its cue by a word of its file or by its id, and the table holds each cue', () => {
    // The walk reads beneath the folder: a file of a folder under it (the lords') is among the files read.
    expect(FILES.filter((f) => f.includes(DOWN)).length).toBeGreaterThan(NONE);
    expect(FILES).toContain(MAKER);
    expect(byCue.length).toBeGreaterThan(NONE);
    // More than one file asks: the walk reads the folder and not one file of it.
    expect(new Set(byCue.map((p) => p.file)).size).toBeGreaterThan(1);
    // A cue handed on as a word of the call (role.ts's own readers, which name no cue) is no sender's place.
    const unread = places.filter((p) => p.cue === null && p.file !== MAKER).map((p) => `${p.file}: ${p.word}(${p.given})`);
    expect(unread, 'a place that asks an entry key and names its cue in no way this file reads').toEqual([]);
    const unknown = places.filter((p) => p.cue !== null && ROWS[p.cue] === undefined).map((p) => `${p.file}: ${p.cue}`);
    expect(unknown, 'a place that asks the entry key of a cue the table does not hold').toEqual([]);
    // The table itself is not idle: it names an entry key of its own for some cue.
    expect(Object.keys(ROWS).filter(ownKey).length).toBeGreaterThan(NONE);
  });

  it('(B) every place that asks by the cue alone (entryKeyBegins) names a cue with an entry key of its own in the table', () => {
    const lacking = byCue
      .filter((p) => p.cue !== null && !ownKey(p.cue))
      .map((p) => `${p.file}: ${p.cue}${bodiesKeyed(p.cue!).length > NONE ? ` (the table keys it by body: ${bodiesKeyed(p.cue!).join(', ')})` : ''}`);
    expect(lacking, 'a sender that asks the own entry key of a cue the table gives none: every entry of its role would stop aloud').toEqual([]);
  });

  it('(C) every place that asks by the body (entryKeyBeginsFor, entryKeyOfBody) names a cue the table gives an entry key at all, its own or some body\'s', () => {
    const lacking = byBody
      .filter((p) => p.cue !== null && !ownKey(p.cue) && bodiesKeyed(p.cue).length === NONE)
      .map((p) => `${p.file}: ${p.cue}`);
    expect(lacking, 'a sender that asks by the body the entry key of a cue the table gives no key at all').toEqual([]);
    // Not idle: a table that keys a cue by body is read by the body by some sender that names its cue.
    const keyedByBody = Object.keys(ROWS).filter((cue) => bodiesKeyed(cue).length > NONE);
    const asking = byBody.filter((p) => p.cue !== null).map((p) => `${p.file}: ${p.cue}`);
    expect(keyedByBody.length === NONE || asking.length > NONE, `the table keys ${keyedByBody.join(', ')} by body and no sender asks by the body`).toBe(true);
  });
});
