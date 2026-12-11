// CASTELLAN VANE, THE GATE THRUST'S OPEN RECOVERY OF PHASE III IN THE GAME'S OWN STILLS, AS IT WAS BESIDE AS CUT
// (assets-src/body-la1-castellan-vane; the lead's kp26 of Dec 10, 2026, 9:50 AM MT: "the still of the open
// recovery"; his rule of the sheets: a sheet setting two states side by side is made by a script that PROVES the
// stills differ).
// The game lays this key only where the thrust stands in his loop's last slot as the fallback for the Last Gate: a
// Last Gate that has no run at the wall, one that leaves no room to answer, or a failed approach (src/sim/boss/lords/vane.ts,
// frame.ts, cards.ts: READ, not held here; the lords' own tests hold the rules). open-stills.mjs steers the dev page's rider to the ring's wall by that page's own two ways of riding and
// stills the key there; look-stills-sheet.py open proves the two rides and lays the sheet.
// What is held: the record beside the sheets (proof/open-stills-sheet.json), the clip (open-stills.json) and the
// script say one thing, so that a sheet of two rides of ONE state, a still under a hit's flash or a still with the
// page's rider standing on him turns a test red. Whether the key reads right is a picture's matter. No number of the
// game is typed: every key, window and length is read from the part's own files.
// THE FOUR JUDGED WINDOWS (config/showcase.json): the wide window and the upright phone stand in one record, the iPad
// and the sideways phone in a second (look-stills-sheet.py open-ipad-sideways). Every clause of a record is held for
// both, and one clause holds that the two records together are the four windows and no other.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own. This file reads
// records and rides no loop of the game.
const LIMIT_MS = 30_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const DIR = join(ROOT, 'assets-src', 'body-la1-castellan-vane');
/** The lead's rule of the proofs: no proof over 3 MB (look-sheet.py's `MOST`), a rule of the repo and no number of the game. */
const MOST_BYTES = 3_000_000;
/** What two draws of one key from two packs may stand apart, of 255 a channel (look-stills-sheet.py's `ONE_LEVEL`). */
const ONE_LEVEL = 1;

interface Clip { name: string; guard: string; card: string; keys: string[]; maybe?: string[] }
interface Still { key: string; cured: boolean; flash?: boolean; riderOffL?: number; tick: number; keyFirstTick: number; pxOfTheCellThatDiffer: number; pxOfTheCell: number; mostLevelsApart: number; cellMeetsTheWindowsEdge: boolean; files: [string, string] }
interface Window { width: number; height: number; clips: { clip: string; stills: Still[] }[] }
interface Sheet { file: string; bytes: number; percent: number; holds: [string, string, string[]][] }
interface CutOff { window: string; key: string; say: string }
interface Rec { was: string; stillsBy: string; clipsOf: string; cured: string[]; cutOff?: CutOff[]; windows: Record<string, Window>; sheets: Sheet[] }

const read = <T>(name: string): T => JSON.parse(readFileSync(join(DIR, name), 'utf8')) as T;
const said = read<{ clips: Clip[]; cutOff?: CutOff[] }>('open-stills.json');
const look = read<{ was: string; clips: Clip[] }>('look-stills.json');
const index = read<{ keys: Record<string, unknown> }>(join('keys', 'index.json'));
const script = readFileSync(join(DIR, 'open-stills.mjs'), 'utf8');
/** The records beside the sheets: the first two windows, then the other two of the four judged windows. */
const RECORDS = ['open-stills-sheet.json', 'open-stills-sheet-ipad-sideways.json'] as const;
const recordOf = (name: string): Rec => read<Rec>(join('proof', name));
/** The four judged windows, read from the showing's own file (its `note` is no window). */
const judged = (): string[] => Object.keys(JSON.parse(readFileSync(join(ROOT, 'config', 'showcase.json'), 'utf8')).windows as Record<string, unknown>).filter((k) => k !== 'note');
const stills = (r: Rec): [string, Still][] => Object.entries(r.windows).flatMap(([w, win]) => win.clips.flatMap((c) => c.stills.map((s): [string, Still] => [w, s])));
/** The script's own length, in L, that the page's rider stands off before a still is taken: read from the script, not typed. */
const clearL = (): number => Number((/const CLEAR_L = ([0-9.]+);/.exec(script) ?? [])[1]);

describe('Castellan Vane, the thrust\'s open recovery of Phase III in the game\'s own stills', () => {
  it('the clip names one key of his part, of its own card, that the look rows\' clips name and do not wait for', () => {
    expect(said.clips.length).toBe(1);
    const c = said.clips[0]!;
    expect(Object.keys(index.keys)).toContain(c.guard);
    expect(c.keys.length).toBe(1);
    expect(Object.keys(index.keys)).toContain(c.keys[0]);
    expect(c.keys[0]!.startsWith(c.card)).toBe(true);
    expect(look.clips.flatMap((x) => x.maybe ?? [])).toContain(c.keys[0]);
  });

  it('the script types no round of the page: it reads the page\'s own, and the page still names it', () => {
    expect(/ROUND_S = [0-9]/.test(script)).toBe(false);
    expect(/const ROUND_S = [0-9.]+;/.test(readFileSync(join(ROOT, 'src', 'world', 'bodies', 'dev', 'dev.ts'), 'utf8'))).toBe(true);
    expect(clearL()).toBeGreaterThan(0);
  });

  it('the floor under his feet that a whole still keeps inside the window is the sheet\'s own floor under a cell', () => {
    const sheet = readFileSync(join(DIR, 'look-stills-sheet.py'), 'utf8');
    const ofScript = (/const BELOW_L = ([0-9.]+);/.exec(script) ?? [])[1];
    const ofSheet = (/^BELOW_L = ([0-9.]+)/m.exec(sheet) ?? [])[1];
    expect(ofScript).toBeDefined();
    expect(ofScript).toBe(ofSheet);
  });

  it('the two records together hold the four judged windows, each once, and no other', () => {
    const held = RECORDS.flatMap((name) => Object.keys(recordOf(name).windows));
    expect([...held].sort()).toEqual([...judged()].sort());
  });
});

describe.each(RECORDS)('Castellan Vane, the thrust\'s open recovery of Phase III in the game\'s own stills: the record %s', (name) => {
  const record = (): Rec => recordOf(name);

  it('the record is of the main the look rows\' clips name, ridden by the script, and its cured key is the clip\'s', () => {
    const r = record();
    expect(r.was).toBe(look.was);
    expect(r.stillsBy).toBe('open-stills.mjs');
    expect(r.clipsOf).toBe('open-stills.json');
    expect(r.cured).toEqual(said.clips[0]!.keys);
  });

  it('both windows of the record hold the clip: the guard, then the key', () => {
    const r = record();
    expect(Object.keys(r.windows).length).toBeGreaterThan(1);
    const c = said.clips[0]!;
    for (const [w, win] of Object.entries(r.windows)) {
      expect(win.clips.map((x) => x.clip), w).toEqual([c.name]);
      expect(win.clips[0]!.stills.map((s) => s.key), w).toEqual([c.guard, ...c.keys]);
    }
  });

  it('the two stills of the key differ inside their cell, and the guard\'s two are one picture within a level', () => {
    const r = record();
    const c = said.clips[0]!;
    for (const [w, s] of stills(r)) {
      if (s.key === c.guard) { expect(s.cured, w).toBe(false); expect(s.mostLevelsApart, w).toBeLessThanOrEqual(ONE_LEVEL); continue; }
      expect(s.cured, w).toBe(true);
      expect(s.pxOfTheCellThatDiffer, w).toBeGreaterThan(0);
      expect(s.pxOfTheCellThatDiffer, w).toBeLessThanOrEqual(s.pxOfTheCell);
      expect(s.files[0], w).not.toBe(s.files[1]);
    }
  });

  it('no still was taken while the page said a hit\'s flash lay on him', () => {
    const all = stills(record());
    expect(all.length).toBeGreaterThan(0);
    for (const [w, s] of all) expect(s.flash, `${w}: ${s.key}`).toBe(false);
  });

  it('in every still the page\'s rider stood off by the script\'s own length or more', () => {
    for (const [w, s] of stills(record())) expect(s.riderOffL, `${w}: ${s.key}`).toBeGreaterThanOrEqual(clearL());
  });

  it('the key stands whole inside the window in every still, and no cell meets the window\'s edge but a guard\'s that the clip\'s file names cut off there', () => {
    const r = record();
    const c = said.clips[0]!;
    const named = (said.cutOff ?? []).filter((x) => Object.keys(r.windows).includes(x.window));
    // a record laid before the clip's file held the list names none
    expect(r.cutOff ?? []).toEqual(named);
    for (const x of named) { expect(x.key, x.window).toBe(c.guard); expect(x.say.length, x.window).toBeGreaterThan(0); }
    for (const [w, s] of stills(r)) {
      if (s.key !== c.guard) expect(s.cellMeetsTheWindowsEdge, `${w}: ${s.key}`).toBe(false);
      expect(s.cellMeetsTheWindowsEdge, `${w}: ${s.key}`).toBe(named.some((x) => x.window === w && x.key === s.key));
    }
  });

  it('a window the clip\'s file names as cutting a still off is one of the four judged windows', () => {
    for (const x of said.cutOff ?? []) expect(judged(), x.key).toContain(x.window);
  });

  it('every still stands on a sheet at 100 percent and on a sheet at 300, and no sheet is over the proofs\' limit', () => {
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
