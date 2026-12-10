// CASTELLAN VANE, THE KEYS OF THE LOOK ROWS IN THE GAME'S OWN STILLS, AS THEY WERE BESIDE AS CUT
// (assets-src/body-la1-castellan-vane; the lead's kp25 of Dec 10, 2026, 7:54 AM MT: "under the guard you build now
// what does not depend on the look (order and timing of keys, tests, parts on stand-ins) and lay the looks on sheets
// for the sample"; his rule of the sheets: a sheet setting two states side by side is made by a script that PROVES
// the stills differ).
// What is held: the record look-stills-sheet.py writes beside its sheets (proof/look-stills-sheet.json) and the clips
// it rides (look-stills.json) say one thing. The script proves before it writes; these clauses hold what it wrote,
// so that a sheet laid of two rides of ONE state, or a clip that names a key no cure touched, turns a test red.
// Whether a cured key reads right in the game is a picture's matter, judged on the sheets. No number of the game is
// typed: every key, window and count is read from the part's own files.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own. This file reads
// three records and rides no loop of the game.
const LIMIT_MS = 30_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const DIR = join(__dirname, '..', '..', '..', 'assets-src', 'body-la1-castellan-vane');
/** The lead's rule of the proofs: no proof over 3 MB (look-sheet.py's `MOST`), a rule of the repo and no number of the game. */
const MOST_BYTES = 3_000_000;
/** What two draws of one key from two packs may stand apart, of 255 a channel (look-stills-sheet.py's `ONE_LEVEL`). */
const ONE_LEVEL = 1;

interface Clip { name: string; guard: string; card: string; keys: string[]; maybe?: string[] }
interface Covered { window: string; clip: string; say: string }
interface Said { was: string; clips: Clip[]; covered?: Covered[] }
interface Still { key: string; cured: boolean; flash?: boolean; tick: number; keyFirstTick: number; pxOfTheCellThatDiffer: number; pxOfTheCell: number; mostLevelsApart: number; files: [string, string] }
interface Window { width: number; height: number; clips: { clip: string; stills: Still[] }[] }
interface Sheet { file: string; bytes: number; percent: number; holds: [string, string, string[]][] }
interface Rec { was: string; cured: string[]; covered: Covered[]; notStilled: Record<string, string[]>; windows: Record<string, Window>; sheets: Sheet[] }

const read = <T>(name: string): T => JSON.parse(readFileSync(join(DIR, name), 'utf8')) as T;
const said = read<Said>('look-stills.json');
const index = read<{ keys: Record<string, unknown> }>(join('keys', 'index.json'));
const record = (): Rec => read<Rec>(join('proof', 'look-stills-sheet.json'));
const named = (): string[] => said.clips.flatMap((c) => [...c.keys, ...(c.maybe ?? [])]).sort();

describe('Castellan Vane, the keys of the look rows in the game\'s own stills', () => {
  it('a clip names keys of his part alone: its guard, and keys of its own card', () => {
    expect(said.clips.length).toBeGreaterThan(0);
    for (const c of said.clips) {
      expect(Object.keys(index.keys), c.name).toContain(c.guard);
      for (const k of [...c.keys, ...(c.maybe ?? [])]) {
        expect(Object.keys(index.keys), `${c.name}: ${k}`).toContain(k);
        expect(k.startsWith(c.card), `${c.name}: ${k}`).toBe(true);
      }
    }
  });

  it('the keys the sheets call cured are the keys the clips name, and the record is of the main the clips name', () => {
    const r = record();
    expect(r.was).toBe(said.was);
    expect([...r.cured].sort()).toEqual(named());
  });

  it('both windows of the record hold every clip, and every key a clip must still', () => {
    const r = record();
    expect(Object.keys(r.windows).length).toBeGreaterThan(1);
    for (const [w, win] of Object.entries(r.windows)) {
      expect(win.clips.map((c) => c.clip), w).toEqual(said.clips.map((c) => c.name));
      for (const c of said.clips) {
        const keys = win.clips.find((x) => x.clip === c.name)!.stills.map((s) => s.key);
        expect(keys[0], `${w}: ${c.name}`).toBe(c.guard);
        for (const k of c.keys) expect(keys, `${w}: ${c.name}`).toContain(k);
      }
    }
  });

  it('the two stills of every cured key differ inside their cell', () => {
    const r = record();
    let seen = 0;
    for (const [w, win] of Object.entries(r.windows)) for (const c of win.clips) for (const s of c.stills) {
      if (!s.cured) continue;
      seen++;
      expect(r.cured, `${w}: ${s.key}`).toContain(s.key);
      expect(s.pxOfTheCellThatDiffer, `${w}: ${s.key}`).toBeGreaterThan(0);
      expect(s.pxOfTheCellThatDiffer, `${w}: ${s.key}`).toBeLessThanOrEqual(s.pxOfTheCell);
      expect(s.files[0], `${w}: ${s.key}`).not.toBe(s.files[1]);
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('the two stills of a guard, which no cure touched, are one picture within a level', () => {
    const r = record();
    let seen = 0;
    for (const [w, win] of Object.entries(r.windows)) for (const c of win.clips) for (const s of c.stills) {
      if (s.cured) continue;
      seen++;
      expect(said.clips.map((x) => x.guard), `${w}: ${s.key}`).toContain(s.key);
      expect(s.mostLevelsApart, `${w}: ${s.key}`).toBeLessThanOrEqual(ONE_LEVEL);
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('no still of the record was taken while the page said a hit\'s flash lay on him', () => {
    // Added Dec 10, 2026, 10:20 AM MT: the sheets of 9:34 AM MT held the sweep's fourth tell pale, under the game's
    // hit look; the share of white px alone had let it pass. The page's own word (where().flash) is in every still.
    const r = record();
    let seen = 0;
    for (const [w, win] of Object.entries(r.windows)) for (const c of win.clips) for (const s of c.stills) {
      seen++;
      expect(s.flash, `${w}: ${c.clip}: ${s.key}`).toBe(false);
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('a cured key with no still in a window is named so, and is one the clip does not wait for', () => {
    const r = record();
    const maybe = said.clips.flatMap((c) => c.maybe ?? []);
    for (const [w, win] of Object.entries(r.windows)) {
      const stilled = win.clips.flatMap((c) => c.stills.map((s) => s.key));
      const lacking = named().filter((k) => !stilled.includes(k));
      expect([...(r.notStilled[w] ?? [])].sort(), w).toEqual(lacking);
      for (const k of lacking) expect(maybe, `${w}: ${k}`).toContain(k);
    }
  });

  it('what the painter saw standing in front of him is said of a window and a clip of the record, and the sheets carry it', () => {
    const r = record();
    expect(r.covered).toEqual(said.covered ?? []);
    for (const c of r.covered) {
      expect(Object.keys(r.windows), c.say).toContain(c.window);
      expect(r.windows[c.window]!.clips.map((x) => x.clip), c.say).toContain(c.clip);
      expect(c.say.length).toBeGreaterThan(0);
    }
  });

  it('every still of the record stands on a sheet at 100 percent and on a sheet at 300, and no sheet is over the proofs\' limit', () => {
    const r = record();
    expect(r.sheets.length).toBeGreaterThan(0);
    for (const s of r.sheets) expect(s.bytes, s.file).toBeLessThanOrEqual(MOST_BYTES);
    const percents = [...new Set(r.sheets.map((s) => s.percent))].sort((a, b) => a - b);
    expect(percents.length).toBe(2);
    for (const p of percents) {
      const held = r.sheets.filter((s) => s.percent === p).flatMap((s) => s.holds.flatMap(([w, clip, keys]) => keys.map((k) => `${w}|${clip}|${k}`)));
      for (const [w, win] of Object.entries(r.windows)) for (const c of win.clips) for (const s of c.stills) expect(held, `${p} percent`).toContain(`${w}|${c.clip}|${s.key}`);
    }
  });
});
