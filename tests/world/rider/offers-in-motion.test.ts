// THE SHEETS `the two offers of the flash at a hit and the wing's one offer as an eye that sums the game's steps
// would see them` (assets-src/rider/offers-in-motion.py; the lead's kp40 of Dec 11, 2026, 12:47 AM MT: `judge your two
// offers IN MOTION at the games speed ... (computer and upright phone) and mail what a fresh eye faults there`).
// A MODEL, and the record says so: a cell is the mean of the light of the game's own stills over a run of steps.
// This file holds the RECORD: that it is of the picks and of the painter as they stand, on the windows of the
// offers' sheets; that every sum of the flash holds every step of the plan's flash and is as long as the picks say
// at the rules' steps a second; that no offer sums to more light than today's under the same value of Flashing
// (GAME-PLAN-settings.md l.36: `reduced` caps luminance pulses; an offer is no brighter than what stands); that the
// wing's sums tile the swing with no tick left out, are today's where the offer lays nothing and another picture
// where it does; and that the sheets lie in the folder. How it reads is a picture's matter and Brandon's.
// No number of the game is typed here.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { stepHz } from '../../../src/sim/contract/ticks';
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
/** A second in milliseconds: a unit, no number of the game. */
const MS = 1000;
/** The status line every sheet carries, word for word (the lead's rule). */
const STATUS = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.";
const TODAY = 'today';

interface Sum { ms: number; steps: number; from: number; to: number; pxFromToday: number }
interface FlashRow { flashing: string; lay: string; lightOfTodayOn: number; stepsOfTodayOn: number[]; sums: Sum[] }
interface WingCell { from: number; to: number; inRun: number; pxFromToday: number }
interface WingRow { ms: number; ticks: number; cells: WingCell[] }
interface Win { window: string; width: number; height: number; flashPainterSha256: string; wingPainterSha256: string; flashTicks: number; noiseOfTodayOn: number; flash: FlashRow[]; run: [number, number]; wing: WingRow[]; sheet: { file: string; bytes: number; percent: number; sha256: string } }
interface Rec { status: string; quality: number; model: string; eyeMs: number[]; windows: Win[] }
interface Pick { eyeMs: number[]; wing: { before: number; after: number }; quality: number; most: number }

const json = <T>(...path: string[]): T => JSON.parse(readFileSync(join(...path), 'utf8')) as T;
const record = (): Rec => json<Rec>(DIR, 'proof', 'offers-in-motion.json');
const pick = (): Pick => json<Pick>(DIR, 'offers-in-motion.json');
const offers = (): { windows: string[]; flashing: string[]; offers: Record<string, unknown> } => json(DIR, 'flash-offers.json');

describe('the record of the sheets: the offers as an eye that sums the steps of the game would see them', () => {
  it('is of the picks as they stand, says that it is a model, and carries the status line and the quality of a side by side sheet', () => {
    expect(record().eyeMs).toEqual(pick().eyeMs);
    expect(record().model).toMatch(/A MODEL/);
    expect(record().status).toBe(STATUS);
    expect(record().quality).toBe(QUALITY);
    expect(pick().quality).toBe(QUALITY);
    expect(pick().most).toBeLessThanOrEqual(MOST_BYTES);
  });

  it('is of the painter as it stands, for the cuts of the flash and for the cuts of the wing', () => {
    const painter = createHash('sha256').update(readFileSync(join(ROOT, 'src', 'world', 'rider', 'index.ts'))).digest('hex');
    for (const w of record().windows) { expect(w.flashPainterSha256, w.window).toBe(painter); expect(w.wingPainterSha256, w.window).toBe(painter); }
  });

  it("the windows are those of the offers' sheets, the computer and the upright phone, each at its own size", () => {
    const { windows } = json<{ windows: Record<string, { width: number; height: number }> }>(ROOT, 'config', 'showcase.json');
    expect(record().windows.map((w) => w.window)).toEqual(offers().windows);
    for (const w of record().windows) expect([w.width, w.height], w.window).toEqual([windows[w.window]!.width, windows[w.window]!.height]);
  });

  it("every sum of the flash is as long as the picks say at the rules' steps a second and holds every step of the plan's flash", () => {
    const flash = riderPlan().flashTicks;
    const want = offers().flashing.flatMap((f) => [TODAY, ...Object.keys(offers().offers)].map((lay) => `${f} ${lay}`));
    for (const w of record().windows) {
      expect(w.flashTicks, w.window).toBe(flash);
      expect(w.flash.map((r) => `${r.flashing} ${r.lay}`), w.window).toEqual(want);
      for (const r of w.flash) {
        expect(r.sums.map((s) => s.ms), w.window).toEqual(pick().eyeMs);
        for (const s of r.sums) {
          expect(s.steps, `${w.window} ${s.ms}`).toBe(Math.round((s.ms * stepHz()) / MS));
          expect(s.to - s.from + 1, `${w.window} ${s.ms}`).toBe(s.steps);
          expect(s.from, `${w.window} ${s.ms}`).toBeLessThanOrEqual(0);
          expect(s.to, `${w.window} ${s.ms}`).toBeGreaterThanOrEqual(flash - 1);
        }
      }
    }
  });

  it("today's flash with Flashing on is the measure of the light, and every offer's sum is another picture than today's", () => {
    for (const w of record().windows) for (const r of w.flash) {
      if (r.lay === TODAY && r.flashing === 'on') expect(r.lightOfTodayOn, w.window).toBe(1);
      expect(r.stepsOfTodayOn.length, `${w.window} ${r.flashing} ${r.lay}`).toBe(w.flashTicks);
      expect(r.stepsOfTodayOn.reduce((a, b) => a + b, 0) / w.flashTicks, `${w.window} ${r.flashing} ${r.lay}`).toBeCloseTo(r.lightOfTodayOn);
      for (const s of r.sums) {
        if (r.lay === TODAY) expect(s.pxFromToday, `${w.window} ${r.flashing}`).toBe(0);
        else expect(s.pxFromToday, `${w.window} ${r.flashing} ${r.lay}`).toBeGreaterThan(0);
      }
    }
  });

  it("no offer's flash holds more light than today's under the same value of Flashing, reduced holds less than on, and each holds more than the measure's own noise", () => {
    for (const w of record().windows) for (const r of w.flash) {
      const now = w.flash.find((t) => t.flashing === r.flashing && t.lay === TODAY)!;
      const on = w.flash.find((t) => t.flashing === 'on' && t.lay === r.lay)!;
      expect(r.lightOfTodayOn, `${w.window} ${r.flashing} ${r.lay}`).toBeLessThanOrEqual(now.lightOfTodayOn);
      if (r.flashing !== 'on') expect(r.lightOfTodayOn, `${w.window} ${r.flashing} ${r.lay}`).toBeLessThan(on.lightOfTodayOn);
      expect(r.lightOfTodayOn, `${w.window} ${r.flashing} ${r.lay}`).toBeGreaterThan(w.noiseOfTodayOn);
    }
  });

  it("the wing's sums tile the swing with no tick left out, with the picks' sums before and after it", () => {
    for (const w of record().windows) {
      expect(w.wing.map((r) => r.ms), w.window).toEqual(pick().eyeMs);
      for (const r of w.wing) {
        expect(r.ticks, `${w.window} ${r.ms}`).toBe(Math.round((r.ms * stepHz()) / MS));
        expect(r.cells[0]!.from, `${w.window} ${r.ms}`).toBe(w.run[0] - pick().wing.before * r.ticks);
        r.cells.forEach((c, i) => { expect(c.to - c.from + 1).toBe(r.ticks); if (i > 0) expect(c.from).toBe(r.cells[i - 1]!.to + 1); });
        expect(r.cells.at(-1)!.to, `${w.window} ${r.ms}`).toBeGreaterThanOrEqual(w.run[1] + pick().wing.after * r.ticks);
        expect(r.cells.reduce((n, c) => n + c.inRun, 0), `${w.window} ${r.ms}`).toBe(w.run[1] - w.run[0] + 1);
      }
    }
  });

  it("a sum of the wing is today's where the offer lays nothing and another picture where it lays", () => {
    for (const w of record().windows) for (const r of w.wing) for (const c of r.cells) {
      if (c.inRun === 0) expect(c.pxFromToday, `${w.window} ${r.ms} ${c.from}`).toBe(0);
      else expect(c.pxFromToday, `${w.window} ${r.ms} ${c.from}`).toBeGreaterThan(0);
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
