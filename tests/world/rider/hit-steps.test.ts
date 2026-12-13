// THE KNIGHT'S FLASH AT A HIT, STEP BY STEP, IN THE GAME'S OWN STILLS (assets-src/rider/hit-steps.mjs, hit-steps.py;
// the lead's rule of Dec 10, 2026, 10:39 PM MT: `no look that moves is listed on stills alone; a short film or a step
// by step sheet of the games own motion goes with the head`). The flash in the data's colour (the mapper's row O1889)
// was listed on two stills a row: the step before the hit and the step of it. This file holds the record of the sheet
// that lays every step from before the hit to after the flash, under each value of Flashing, in each window.
// What is held: the record is of every window of the game and every value of the picks; its columns run step by step
// with no gap, from before the hit to after the flash; the flash's length is the painter's own; the colour is the
// data's; the colour lies on the flash's steps and on no other; with Flashing off it lies on none; the rides are one
// ride until the hit; no two steps beside each other are one picture; the sheets lie in the folder.
// Whether the flash reads right in motion is a picture's matter. No number of the game is typed here.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { riderPlan } from '../../../src/world/rider/index';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own. This file reads
// records and rides no loop of the game.
const LIMIT_MS = 30_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const DIR = join(ROOT, 'assets-src', 'rider');
/** The lead's rule of the proofs: no proof over 3 MB, a rule of the repo and no number of the game. */
const MOST_BYTES = 3_000_000;
/** The lead's rule of a sheet that sets pictures side by side: JPEG quality 92, a rule of the repo. */
const QUALITY = 92;
/** The status line every sheet carries, word for word (the lead's rule). */
const STATUS = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.";
const COLOUR = 'HitFlash_rgb';

interface Cell { step: number; afterHit: number; tick: number; key: string | null; sha256: string; dataColourPx: number }
interface Row { flashing: string; flashingBy: string; cells: Cell[] }
interface Win { window: string; width: number; height: number; hitStep: number; rows: Row[]; sheet: { file: string; bytes: number; percent: number } }
interface Rec { status: string; quality: number; colourName: string; colourRead: string; flashTicks: number; before: number; after: number; replay: string; windows: Win[] }
interface Pick { windows: string[]; flashing: string[]; before: number; after: number; replay?: string }

const json = <T>(...path: string[]): T => JSON.parse(readFileSync(join(...path), 'utf8')) as T;
const record = (): Rec => json<Rec>(DIR, 'proof', 'hit-steps.json');
const pick = (): Pick => json<Pick>(DIR, 'hit-steps.json');
/** The entry of that name anywhere in the data's settings, as the sheet's script finds it. */
const find = (node: unknown, name: string): unknown => {
  if (node === null || typeof node !== 'object') return undefined;
  const o = node as Record<string, unknown>;
  if (name in o) return o[name];
  for (const v of Object.values(o)) { const got = find(v, name); if (got !== undefined) return got; }
  return undefined;
};

describe("the knight's flash at a hit, step by step in the game's own stills", () => {
  it('the record is of every window of the game', () => {
    // the windows of config/showcase.json are its entries that hold a size (it holds a note beside them)
    const windows = Object.entries(json<{ windows: Record<string, unknown> }>(ROOT, 'config', 'showcase.json').windows)
      .filter(([, w]) => w !== null && typeof w === 'object' && 'width' in w && 'height' in w).map(([key]) => key);
    expect(windows.length).toBeGreaterThan(0);
    expect(record().windows.map((w) => w.window).sort()).toEqual([...windows].sort());
  });

  it('each window is cut at its own size', () => {
    const windows = json<{ windows: Record<string, { width: number; height: number }> }>(ROOT, 'config', 'showcase.json').windows;
    for (const w of record().windows) expect([w.width, w.height], w.window).toEqual([windows[w.window]!.width, windows[w.window]!.height]);
  });

  it('each window holds every value of Flashing of the picks, and on, reduced and off are among them', () => {
    const values = pick().flashing;
    for (const word of ['on', 'reduced', 'off']) expect(values).toContain(word);
    for (const w of record().windows) expect(w.rows.map((r) => r.flashing), w.window).toEqual(values);
  });

  it("the flash's length in the record is the painter's own", () => {
    expect(record().flashTicks).toBe(riderPlan().flashTicks);
  });

  it('a row runs step by step with no gap, from before the hit to after the flash', () => {
    const r = record();
    expect(r.before).toBe(pick().before);
    expect(r.after).toBe(pick().after);
    expect(r.before).toBeGreaterThan(0);
    expect(r.after).toBeGreaterThan(0);
    for (const w of r.windows) for (const row of w.rows) {
      const name = `${w.window} ${row.flashing}`;
      expect(row.cells.length, name).toBe(r.before + r.flashTicks + r.after);
      row.cells.forEach((c, i) => {
        expect(c.afterHit, name).toBe(i - r.before);
        expect(c.step, name).toBe(w.hitStep + c.afterHit);
      });
    }
  });

  it("the colour counted is the data's, read by its name", () => {
    const r = record();
    const entry = find(json<unknown>(ROOT, 'src', 'data', 'settings.json'), COLOUR) as { raw: string };
    expect(r.colourName).toBe(COLOUR);
    expect(r.colourRead).toBe(entry.raw);
  });

  it("with Flashing on the data's colour lies on every step of the flash and on no other step", () => {
    const r = record();
    for (const w of r.windows) {
      const on = w.rows.find((row) => row.flashing === 'on')!;
      for (const c of on.cells) {
        const flash = c.afterHit >= 0 && c.afterHit < r.flashTicks;
        if (flash) expect(c.dataColourPx, `${w.window} ${c.afterHit}`).toBeGreaterThan(0);
        else expect(c.dataColourPx, `${w.window} ${c.afterHit}`).toBe(0);
      }
    }
  });

  it("with Flashing off the data's colour lies on no step", () => {
    for (const w of record().windows) {
      const off = w.rows.find((row) => row.flashing === 'off')!;
      for (const c of off.cells) expect(c.dataColourPx, `${w.window} ${c.afterHit}`).toBe(0);
    }
  });

  it('until the hit the rows of a window are one ride: the same pictures on the same ticks', () => {
    for (const w of record().windows) {
      const first = w.rows[0]!;
      for (const row of w.rows) row.cells.forEach((c, i) => {
        expect(c.tick, `${w.window} ${row.flashing}`).toBe(first.cells[i]!.tick);
        if (c.afterHit < 0) expect(c.sha256, `${w.window} ${row.flashing} ${c.afterHit}`).toBe(first.cells[i]!.sha256);
      });
    }
  });

  it('no two steps beside each other in a row are one picture', () => {
    for (const w of record().windows) for (const row of w.rows) {
      for (let i = 1; i < row.cells.length; i += 1) expect(row.cells[i]!.sha256, `${w.window} ${row.flashing} ${i}`).not.toBe(row.cells[i - 1]!.sha256);
    }
  });

  it('who gave the value of Flashing to the picture is said of every row', () => {
    for (const w of record().windows) for (const row of w.rows) {
      expect(row.flashingBy.length, `${w.window} ${row.flashing}`).toBeGreaterThan(0);
      if (row.flashing === 'on') expect(row.flashingBy, w.window).toBe('none asked');
      else expect(row.flashingBy, `${w.window} ${row.flashing}`).not.toBe('none asked');
    }
  });

  // The mapper's row O369, the lead's kp106 (3) of Dec 12, 2026, 9:17 PM MT: the row closes on this file ridden on
  // main "with ONE clause that holds the replays name". WRITTEN RED FIRST: the picks named no ride until this clause.
  it("the ride of the record is the one the picks name, a stored ride of the game's own that lies in replays/", () => {
    const named = pick().replay;
    expect(named).toBeDefined();
    expect(record().replay).toBe(named);
    expect(named?.startsWith('replays/')).toBe(true);
    expect(existsSync(join(ROOT, named ?? ''))).toBe(true);
    expect(statSync(join(ROOT, named ?? '')).isFile()).toBe(true);
  });

  it("the sheets lie in the folder under the proofs' most bytes, at 100 percent, each named with its size", () => {
    const r = record();
    expect(r.status).toBe(STATUS);
    expect(r.quality).toBe(QUALITY);
    for (const w of r.windows) {
      const file = join(DIR, 'proof', w.sheet.file);
      expect(existsSync(file), w.sheet.file).toBe(true);
      expect(statSync(file).size, w.sheet.file).toBe(w.sheet.bytes);
      expect(w.sheet.bytes, w.sheet.file).toBeLessThan(MOST_BYTES);
      expect(w.sheet.percent, w.sheet.file).toBe(100);
      expect(/^Dusk Knight - .* - (\d+)x(\d+)\.jpg$/.exec(w.sheet.file), w.sheet.file).not.toBeNull();
    }
  });
});
