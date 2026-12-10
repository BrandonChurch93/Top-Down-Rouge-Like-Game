// CASTELLAN VANE, THE THRUST'S PLAIN RECOVERY OF PHASE I IN THE GAME'S OWN STILLS BESIDE THE GUARD
// (assets-src/body-la1-castellan-vane; the mapper's row O1704, a row of my own piece under rule 24). Nothing is cut
// and no key is changed. The key was judged on a sheet laid by code alone, on my word that no ride laid it: that was
// the word of a ride AT him. The tools' builder's count (tools/keys-laid.mjs, not landed as this was written) says a
// rider on the round is laid it, and clip-stills.mjs --round rides so on the bodies' dev page.
// What is held: the clips' file, the script's way of riding and the record beside the sheets say one thing, in the
// four judged windows of config/showcase.json; no still stands under a hit's flash; a cell that meets a window's edge
// is named. Whether the key reads right is a picture's matter. No number of the game is typed: every key, window and
// measure is read from the part's own files.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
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

interface Clip { name: string; guard: string; card: string; keys: string[]; maybe?: string[] }
interface CutOff { window: string; key: string; say: string }
interface Still { key: string; flash?: boolean; tick: number; keyFirstTick: number; cellMeetsTheWindowsEdge: boolean; file: string }
interface Window { width: number; height: number; rider: string; clips: { clip: string; stills: Still[] }[] }
interface Rec { stillsBy: string; clipsOf: string; key: string; helmAgainstTheGuards: number; cutOff: CutOff[]; windows: Record<string, Window>; sheets: { file: string; bytes: number; percent: number }[] }

const read = <T>(name: string): T => JSON.parse(readFileSync(join(DIR, name), 'utf8')) as T;
const said = read<{ key: string; clips: Clip[]; cutOff?: CutOff[] }>('rec-stills.json');
const index = read<{ keys: Record<string, unknown> }>(join('keys', 'index.json'));
const record = (): Rec => read<Rec>(join('proof', 'rec-stills-sheet.json'));
const rides = readFileSync(join(DIR, 'clip-stills.mjs'), 'utf8');
const sheet = readFileSync(join(DIR, 'rec-stills-sheet.py'), 'utf8');
/** The four judged windows, read from the showing's own file (its `note` is no window). */
const judged = (): string[] => Object.keys(JSON.parse(readFileSync(join(ROOT, 'config', 'showcase.json'), 'utf8')).windows as Record<string, unknown>).filter((k) => k !== 'note');
const stills = (r: Rec): [string, Still][] => Object.entries(r.windows).flatMap(([w, win]) => win.clips.flatMap((c) => c.stills.map((s): [string, Still] => [w, s])));

describe('Castellan Vane, the thrust\'s plain recovery of Phase I in the game\'s own stills', () => {
  it('the clips\' file names one key of his part and every clip stills it after a guard of his part, on the key\'s own card', () => {
    expect(Object.keys(index.keys)).toContain(said.key);
    expect(said.clips.length).toBeGreaterThan(0);
    for (const c of said.clips) {
      expect(c.keys, c.name).toContain(said.key);
      expect(Object.keys(index.keys), c.name).toContain(c.guard);
      for (const k of [...c.keys, ...(c.maybe ?? [])]) {
        expect(Object.keys(index.keys), k).toContain(k);
        expect(k.startsWith(c.card), k).toBe(true);
      }
    }
  });

  it('the riding script names the way of `--round` in its record, and the sheet\'s script takes no ride of another way', () => {
    const way = (/const RIDER = ROUND \? '([^']+)' : 'meet';/.exec(rides) ?? [])[1];
    expect(way).toBeTruthy();
    expect(rides).toContain('rider: RIDER,');
    expect((/^ROUND = '([^']+)'/m.exec(sheet) ?? [])[1]).toBe(way);
    for (const [w, win] of Object.entries(record().windows)) expect(win.rider, w).toBe(way);
  });

  it('with `--round` the riding script takes a still only where he stands whole in the window, by the floor the sheets keep under his feet', () => {
    const below = (/const BELOW_L = ([0-9.]+);/.exec(rides) ?? [])[1];
    expect(below).toBeTruthy();
    const looks = readFileSync(join(DIR, 'look-stills-sheet.py'), 'utf8');
    expect((/^BELOW_L = ([0-9.]+)/m.exec(looks) ?? [])[1]).toBe(below);
    expect(rides).toContain('const stands = (s) => !ROUND ||');
    expect(rides).toContain('s.at.flash !== true && stands(s)');
    expect(rides).toContain('!lit(s) && stands(s)');
  });

  it('the record is of that key and those clips, and holds its helm as the helm\'s table measures it', () => {
    const r = record();
    expect(r.clipsOf).toBe('rec-stills.json');
    expect(r.key).toBe(said.key);
    const table = read<{ rows: { each?: Record<string, number> }[] }>(join('proof', 'helm-table.json'));
    const helm = table.rows.filter((row) => row.each && said.key in row.each).map((row) => row.each![said.key]);
    expect(helm.length).toBe(1);
    expect(r.helmAgainstTheGuards).toBe(helm[0]);
  });

  it('the record holds the four judged windows and no other, each at the window\'s own size', () => {
    const windows = JSON.parse(readFileSync(join(ROOT, 'config', 'showcase.json'), 'utf8')).windows as Record<string, { width: number; height: number }>;
    const r = record();
    expect(Object.keys(r.windows).sort()).toEqual(judged().sort());
    for (const [w, win] of Object.entries(r.windows)) expect([win.width, win.height], w).toEqual([windows[w]!.width, windows[w]!.height]);
  });

  it('in every window the guard stands first and the key is stilled, each still named for the key the page laid', () => {
    const r = record();
    for (const [w, win] of Object.entries(r.windows)) {
      expect(win.clips.map((c) => c.clip), w).toEqual(said.clips.map((c) => c.name));
      for (const c of win.clips) {
        const clip = said.clips.find((x) => x.name === c.clip)!;
        const keys = c.stills.map((s) => s.key);
        expect(keys[0], w).toBe(clip.guard);
        expect(keys, w).toContain(said.key);
        for (const s of c.stills) {
          expect([clip.guard, ...clip.keys, ...(clip.maybe ?? [])], `${w}: ${s.key}`).toContain(s.key);
          expect(s.file.endsWith(`-${s.key}.png`), `${w}: ${s.file}`).toBe(true);
        }
      }
    }
  });

  it('no still was taken while the page said a hit\'s flash lay on him, and none before its key\'s first tick', () => {
    for (const [w, s] of stills(record())) {
      expect(s.flash, `${w}: ${s.key}`).toBe(false);
      expect(s.tick, `${w}: ${s.key}`).toBeGreaterThanOrEqual(s.keyFirstTick);
    }
  });

  it('a cell meets a window\'s edge only where the clips\' file names it cut off, and each it names does', () => {
    const r = record();
    const named = (said.cutOff ?? []).map((c) => `${c.window} ${c.key}`).sort();
    expect(r.cutOff.map((c) => `${c.window} ${c.key}`).sort()).toEqual(named);
    expect(stills(r).filter(([, s]) => s.cellMeetsTheWindowsEdge).map(([w, s]) => `${w} ${s.key}`).sort()).toEqual(named);
    for (const c of said.cutOff ?? []) expect(c.say.length, `${c.window} ${c.key}`).toBeGreaterThan(0);
  });

  it('the sheets the record names lie in the folder under the proofs\' most bytes, at 100 and at 300 percent, and no other sheet of their name', () => {
    const r = record();
    expect(r.sheets.map((s) => s.percent).sort((a, b) => a - b)).toEqual([100, 300]);
    for (const s of r.sheets) {
      const file = join(DIR, 'proof', s.file);
      expect(existsSync(file), s.file).toBe(true);
      expect(statSync(file).size, s.file).toBe(s.bytes);
      expect(s.bytes, s.file).toBeLessThan(MOST_BYTES);
      const size = /- (\d+)x(\d+)\.jpg$/.exec(s.file);
      expect(size, s.file).not.toBeNull();
    }
    const begin = (/^NAME = "([^"]+)"/m.exec(sheet) ?? [])[1]!;
    expect(begin).toBeTruthy();
    expect(readdirSync(join(DIR, 'proof')).filter((f) => f.startsWith(begin)).sort()).toEqual(r.sheets.map((s) => s.file).sort());
  });
});
