// THE LIST OF A PACK NAMES EACH FILE'S BYTES (the lead's order of Dec 6, 2026, 7:54 AM MT, for the bar under
// the pressed RIDE: "your manifest of a land's packs names each file's bytes ..., the loader reports bytes
// received, and the bar may not read full before the last byte. ... you the manifest's byte counts and their
// check at the pack's making").
// The manifest is each pack's own pack.json: `sheets[i].bytes` and `sheets[i].sha256`, written by `npm run art`
// (pipeline/art/pack.mjs). MEASURED by the lead on the play copy's address at 7:54 AM: the host sends .webp as
// it is, so a picture's bytes on the line are the file's own; pack.json itself is sent compressed and with no
// length, so its bytes are not typed anywhere and are counted as they come.
// This file holds the committed lists to the committed files: every file a list names lies beside it, of the
// bytes and of the hash the list says, and no picture lies there that the list does not name.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import packs from '../../../src/world/sheets/packs.json';

const ROOT = join(__dirname, '..', '..', '..');
const OUT = join(ROOT, 'public', 'assets');
/** The folders of single pictures the same script writes, each with a list of the same shape (pipeline/art/pack.mjs, ITEMS and PICTURES). */
const SINGLES = ['items', 'pictures'];
interface Sheet { file: string; bytes: number; sha256: string }
const listOf = (pack: string): Sheet[] => (JSON.parse(readFileSync(join(OUT, pack, 'pack.json'), 'utf8')) as { sheets: Sheet[] }).sheets;

describe('a pack\'s list names each of its files with the bytes the file holds', () => {
  for (const pack of [...packs.packs, ...SINGLES]) {
    it(`${pack}: every file of the list lies beside it, of the bytes and the hash it says, and no other picture does`, () => {
      const sheets = listOf(pack);
      expect(sheets.length).toBeGreaterThan(0);
      for (const s of sheets) {
        const at = join(OUT, pack, s.file);
        expect(existsSync(at), `${pack}/${s.file}`).toBe(true);
        const body = readFileSync(at);
        expect(Number.isInteger(s.bytes) && s.bytes > 0, `${pack}/${s.file}: bytes ${s.bytes}`).toBe(true);
        expect(body.length, `${pack}/${s.file}: the list says ${s.bytes} bytes`).toBe(s.bytes);
        expect(createHash('sha256').update(body).digest('hex'), `${pack}/${s.file}`).toBe(s.sha256);
      }
      // a file is named once, and the folder holds the list and the list's files alone
      const named = sheets.map((s) => s.file);
      expect(new Set(named).size).toBe(named.length);
      expect(readdirSync(join(OUT, pack)).filter((f) => f !== 'pack.json').sort()).toEqual([...named].sort());
    });
  }
});
