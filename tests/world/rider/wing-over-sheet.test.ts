// THE SHEETS `Holy stage 3, the laid wing that reads as a pale skirt, one offer beside today's`
// (assets-src/mount-destrier/halt-gallop-halt.mjs --wingover, wing-over.py; the lead's order of Dec 10, 2026,
// 11:56 PM MT: `then one offer for the laid wing that reads as a pale skirt`). This file holds the RECORD of the
// sheets: that they are of the picks and of the painter as they stand, on the windows of the sheet the fault was
// seen on; that the ticks on which the offer lays anything are one unbroken run inside the rig's length of the
// swing, on keys of the halt, after the stick was let go; that every tick is laid with none left out; that before
// and after that run the offer's picture is today's; and that the sheets lie in the folder. Whether the offer reads
// right is a picture's matter and Brandon's. No number of the game is typed here.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { stepHz } from '../../../src/sim/contract/ticks';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own. This file reads
// records and rides no loop of the game.
const LIMIT_MS = 30_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const DIR = join(ROOT, 'assets-src', 'mount-destrier');
/** The lead's rule of the proofs: no proof over 3 MB, a rule of the repo and no number of the game. */
const MOST_BYTES = 3_000_000;
/** The lead's rule of a sheet that sets pictures side by side: JPEG quality 92, a rule of the repo. */
const QUALITY = 92;
/** The status line every sheet carries, word for word (the lead's rule). */
const STATUS = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.";

interface Cell { k: number; step: number; key: string; swing: number | null; sha256: string; offerSha256: string; pxFromToday: number }
interface Win { window: string; width: number; height: number; painterSha256: string; letGoAt: number; swingTicks: number; rideTicks: number; run: [number, number]; sameElsewhere: number; cells: Cell[]; sheet: { file: string; bytes: number; percent: number; sha256: string } }
interface Rec { status: string; quality: number; offer: unknown; before: number; after: number; windows: Win[] }
interface Pick { offer: unknown; before: number; after: number; quality: number; most: number }

const json = <T>(...path: string[]): T => JSON.parse(readFileSync(join(...path), 'utf8')) as T;
const record = (): Rec => json<Rec>(DIR, 'proof', 'wing-over.json');
const pick = (): Pick => json<Pick>(DIR, 'wing-over.json');
const rig = (): { halt: string[]; wing: { raised: { swingS: number } } } => json(ROOT, 'src', 'world', 'rider', 'rig.json');

describe("the record of the sheets: one offer for the laid wing beside today's", () => {
  it('the sheets are of the offer of the picks as it stands, and carry the status line and the quality of a side by side sheet', () => {
    expect(record().offer).toEqual(pick().offer);
    expect([record().before, record().after]).toEqual([pick().before, pick().after]);
    expect(record().status).toBe(STATUS);
    expect(record().quality).toBe(QUALITY);
    expect(pick().quality).toBe(QUALITY);
    expect(pick().most).toBeLessThanOrEqual(MOST_BYTES);
  });

  it('the sheets are of the painter as it stands', () => {
    const painter = createHash('sha256').update(readFileSync(join(ROOT, 'src', 'world', 'rider', 'index.ts'))).digest('hex');
    for (const w of record().windows) expect(w.painterSha256, w.window).toBe(painter);
  });

  it('the windows are those of the sheet the fault was seen on, each cut at its own size', () => {
    const { windows } = json<{ windows: Record<string, { width: number; height: number }> }>(ROOT, 'config', 'showcase.json');
    const sheet = json<{ windows: string[] }>(DIR, 'halt-gallop-halt.json');
    expect(record().windows.map((w) => w.window)).toEqual(sheet.windows);
    for (const w of record().windows) expect([w.width, w.height], w.window).toEqual([windows[w.window]!.width, windows[w.window]!.height]);
  });

  it("the offer lays on one unbroken run of ticks, more than one, no longer than the rig's swing of the wings", () => {
    for (const w of record().windows) {
      const other = w.cells.filter((c) => c.offerSha256 !== c.sha256).map((c) => c.k);
      expect(other.length, w.window).toBeGreaterThan(1);
      expect(other, w.window).toEqual(Array.from({ length: w.run[1] - w.run[0] + 1 }, (_, i) => w.run[0] + i));
      expect(w.swingTicks, w.window).toBe(rig().wing.raised.swingS * stepHz());
      expect(other.length, w.window).toBeLessThanOrEqual(w.swingTicks);
    }
  });

  it('the run lies after the stick was let go, on keys of the halt, inside the swing the scene told', () => {
    for (const w of record().windows) for (const c of w.cells) {
      if (c.offerSha256 === c.sha256) { expect(c.pxFromToday, `${w.window} ${c.k}`).toBe(0); continue; }
      expect(c.k, w.window).toBeGreaterThan(w.letGoAt);
      expect(rig().halt, `${w.window} ${c.k}`).toContain(c.key);
      expect(c.swing, `${w.window} ${c.k}`).not.toBeNull();
      expect(c.swing!, `${w.window} ${c.k}`).toBeGreaterThanOrEqual(0);
      expect(c.swing!, `${w.window} ${c.k}`).toBeLessThan(w.swingTicks);
      expect(c.pxFromToday, `${w.window} ${c.k}`).toBeGreaterThan(0);
    }
  });

  it("every tick is laid with none left out, from the picks' ticks before the run to the picks' ticks after it, and there the offer is today's", () => {
    for (const w of record().windows) {
      expect(w.cells.map((c) => c.k), w.window).toEqual(Array.from({ length: w.run[1] - w.run[0] + 1 + record().before + record().after }, (_, i) => w.run[0] - record().before + i));
      for (const c of w.cells) if (c.k < w.run[0] || c.k > w.run[1]) expect(c.offerSha256, `${w.window} ${c.k}`).toBe(c.sha256);
      expect(record().before).toBeGreaterThan(0);
      expect(record().after).toBeGreaterThan(0);
    }
  });

  it("on every other tick of the ride the offer's picture is today's", () => {
    for (const w of record().windows) expect(w.sameElsewhere, w.window).toBe(w.rideTicks - (w.run[1] - w.run[0] + 1));
  });

  it('no two ticks beside each other are one picture: the sheet is of a thing that moves', () => {
    for (const w of record().windows) for (let i = 1; i < w.cells.length; i += 1) {
      expect(w.cells[i]!.sha256, `${w.window} ${w.cells[i]!.k}`).not.toBe(w.cells[i - 1]!.sha256);
      expect(w.cells[i]!.offerSha256, `${w.window} ${w.cells[i]!.k}`).not.toBe(w.cells[i - 1]!.offerSha256);
    }
  });

  it('each sheet lies in the folder as the record tells it, under the most a proof may weigh, at the size of its name', () => {
    for (const w of record().windows) {
      const file = join(DIR, 'proof', w.sheet.file);
      expect(existsSync(file), w.sheet.file).toBe(true);
      expect(statSync(file).size, w.sheet.file).toBe(w.sheet.bytes);
      expect(w.sheet.bytes, w.sheet.file).toBeLessThanOrEqual(MOST_BYTES);
      expect(createHash('sha256').update(readFileSync(file)).digest('hex'), w.sheet.file).toBe(w.sheet.sha256);
      expect(w.sheet.file).toMatch(/^Dusk Knight - .+ - \d+x\d+\.jpg$/);
      expect(w.sheet.percent).toBe(100);
    }
  });
});
