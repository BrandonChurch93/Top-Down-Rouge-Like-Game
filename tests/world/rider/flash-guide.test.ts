// THE KNIGHT'S OWN FLASH AT A HIT UNDER THE ONE METHOD OF MEASURING FLASHES (the lead's kp41 of Dec 11, 2026, 1:54 AM MT:
// `does the knights own flash at a hit count in the cells over the limit, as it is today and with your offers A and B`).
// The pictures are the rider's proof page's (assets-src/rider/flash-guide.mjs); the count is the effects painter's
// tool's (assets-src/fx-flare/flash_guide.py, not a file of this head: the record names its blob); its three raw records
// lie in assets-src/rider/proof/flash-guide/. assets-src/rider/flash-guide.py lays the tool's own figures and the
// painter's own reading of the reduced files into ONE record, and this file holds that record: that it is of the painter
// as it stands and of the windows of the offers; that the hits on him are as close as the rules allow and no closer;
// that its copies of the tool's figures ARE the raw records'; that the offers change the pictures of the flash and no
// other; that his flash moves his own cells at every hit under every lay; and what the tool said of the bar.
// What a count means for a player is the effects painter's and the lead's. No number of the game is typed here.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { stepHz } from '../../../src/sim/contract/ticks';
import { riderPlan } from '../../../src/world/rider/index';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own. This file reads records.
const LIMIT_MS = 30_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const DIR = join(ROOT, 'assets-src', 'rider');
const STATUS = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.";
const TODAY = 'today';
/** The rules' name of the steps a hit keeps him safe from the next (src/sim/rider/index.ts, where a hit lands). */
const SAFETY = 'safety_after_hit_s';

interface Tool { mostFlashes: number; pxInOneField: number; shareOfTheSafeArea: number; overByThePlace: boolean; shareByTheMoment: number; overByTheMoment: boolean; overRed: boolean; over: boolean }
interface Hit { picture: number; hisBlocksThatRise: number; largestRise: number }
interface Mine { differsFromTodayOnPictures: number[]; blocksOverThreeInAnySecond: number; ofThemHis: number; withoutTheFlashPictures: { blocks: number; his: number }; hits: Hit[] }
interface Run {
  key: string; window: string; width: number; height: number; reduceMotion: boolean; flashing: string; replay: string; hz: number; painterSha256: string;
  from: number; to: number; pictures: number; hitsInside: number[]; fewestStepsBetweenTwoHitsOfTheStandingRide: number;
  toolRecord: string; toolRecordSha256: string; hisBlocks: number; words: Record<string, { lay: string; tool: Tool; mine: Mine }>;
}
interface Rec { status: string; tool: { path: string; blobSha1: string; stretchSteps: number; change: number; over: number }; flashTicks: number; lays: Record<string, string>; runs: Run[] }
interface Raw { line: string; tool: string; words: Record<string, { pictures: number; mostFlashesOfABlockInAOneSecondPeriod: number; byThePlace: { thatWithinOneField_px: number; shareOfTheSafeArea: number; over: boolean }; byTheMoment: { shareOfTheSafeArea: number; over: boolean }; red: { over: boolean }; overTheGuidesBar: boolean }> }

const json = <T>(...path: string[]): T => JSON.parse(readFileSync(join(...path), 'utf8')) as T;
const record = (): Rec => json<Rec>(DIR, 'proof', 'flash-guide.json');
const offers = (): { windows: string[]; offers: Record<string, unknown> } => json(DIR, 'flash-offers.json');
const run = (key: string): Run => { const r = record().runs.find((x) => x.key === key); if (!r) throw new Error(`no run ${key}`); return r; };

describe("the record of the knight's own flash at a hit under the one method of measuring flashes", () => {
  it('carries the status line and names the tool by its blob, its stretch and its terms', () => {
    expect(record().status).toBe(STATUS);
    expect(record().tool.path).toBe('assets-src/fx-flare/flash_guide.py');
    expect(record().tool.blobSha1).toMatch(/^[0-9a-f]{40}$/);
    for (const r of record().runs) expect(r.pictures, r.key).toBe(record().tool.stretchSteps);
  });

  it('is of the painter as it stands, in every run', () => {
    const painter = createHash('sha256').update(readFileSync(join(ROOT, 'src', 'world', 'rider', 'index.ts'))).digest('hex');
    for (const r of record().runs) expect(r.painterSha256, r.key).toBe(painter);
  });

  it("holds the offers' two windows with the shake, each at its own size, and the computer once more with Reduce Motion on; Flashing on in all", () => {
    const { windows } = json<{ windows: Record<string, { width: number; height: number }> }>(ROOT, 'config', 'showcase.json');
    expect(record().runs.filter((r) => !r.reduceMotion).map((r) => r.window)).toEqual(offers().windows);
    expect(record().runs.filter((r) => r.reduceMotion).map((r) => r.window)).toEqual([offers().windows[0]]);
    for (const r of record().runs) {
      expect([r.width, r.height], r.key).toEqual([windows[r.window]!.width, windows[r.window]!.height]);
      expect(r.flashing, r.key).toBe('on');
      expect(r.hz, r.key).toBe(stepHz());
    }
  });

  it('every run holds today and each offer of the picks, by the names of the mails', () => {
    expect(Object.values(record().lays)).toEqual([TODAY, ...Object.keys(offers().offers)]);
    for (const r of record().runs) expect(Object.values(r.words).map((w) => w.lay), r.key).toEqual([TODAY, ...Object.keys(offers().offers)]);
  });

  it('the hits on him are as close as the rules allow and no closer: the fewest steps between two are the safety after a hit', () => {
    const safety = settingNumber(SAFETY) * stepHz();
    for (const r of record().runs) {
      expect(r.fewestStepsBetweenTwoHitsOfTheStandingRide, r.key).toBe(safety);
      expect(r.hitsInside.length, r.key).toBeGreaterThan(1);
      const gaps = r.hitsInside.slice(1).map((s, i) => s - r.hitsInside[i]!);
      expect(Math.min(...gaps), r.key).toBeGreaterThanOrEqual(safety);
      for (const s of r.hitsInside) { expect(s, r.key).toBeGreaterThan(r.from); expect(s, r.key).toBeLessThanOrEqual(r.to); }
      expect(r.to - r.from + 1, r.key).toBe(r.pictures);
    }
  });

  it("its copies of the tool's figures are the raw records', which lie beside it by their sha256", () => {
    for (const r of record().runs) {
      const bytes = readFileSync(join(DIR, r.toolRecord));
      expect(createHash('sha256').update(bytes).digest('hex'), r.key).toBe(r.toolRecordSha256);
      const raw = JSON.parse(bytes.toString('utf8')) as Raw;
      expect(raw.line, r.key).toBe(STATUS);
      expect(raw.tool, r.key).toBe(record().tool.path);
      expect(Object.keys(raw.words), r.key).toEqual(Object.keys(r.words));
      for (const [word, w] of Object.entries(r.words)) {
        const m = raw.words[word]!;
        expect(m.pictures, word).toBe(r.pictures);
        expect(w.tool, `${r.key} ${word}`).toEqual({
          mostFlashes: m.mostFlashesOfABlockInAOneSecondPeriod, pxInOneField: m.byThePlace.thatWithinOneField_px, shareOfTheSafeArea: m.byThePlace.shareOfTheSafeArea,
          overByThePlace: m.byThePlace.over, shareByTheMoment: m.byTheMoment.shareOfTheSafeArea, overByTheMoment: m.byTheMoment.over, overRed: m.red.over, over: m.overTheGuidesBar,
        });
      }
    }
  });

  it("an offer changes the pictures of the flash and no other: the steps of the plan's flash from each hit", () => {
    const flash = riderPlan().flashTicks;
    expect(record().flashTicks).toBe(flash);
    for (const r of record().runs) {
      const want = r.hitsInside.flatMap((s) => Array.from({ length: flash }, (_, k) => s - r.from + k)).filter((p) => p < r.pictures);
      for (const [word, w] of Object.entries(r.words)) {
        if (w.lay === TODAY) expect(w.mine.differsFromTodayOnPictures, `${r.key} ${word}`).toEqual([]);
        else expect(w.mine.differsFromTodayOnPictures, `${r.key} ${word}`).toEqual(want);
      }
    }
  });

  it("his flash moves his own cells by the tool's change at every hit, under today's and under each offer", () => {
    for (const r of record().runs) {
      expect(r.hisBlocks, r.key).toBeGreaterThan(0);
      for (const [word, w] of Object.entries(r.words)) {
        expect(w.mine.hits.map((h) => h.picture), `${r.key} ${word}`).toEqual(r.hitsInside.map((s) => s - r.from));
        for (const h of w.mine.hits) {
          expect(h.hisBlocksThatRise, `${r.key} ${word} picture ${h.picture}`).toBeGreaterThan(0);
          expect(h.largestRise, `${r.key} ${word} picture ${h.picture}`).toBeGreaterThanOrEqual(record().tool.change);
        }
      }
    }
  });

  it('it counts in the cells over the limit: with the pictures of the flash left out no more cells are over than with them', () => {
    for (const r of record().runs) for (const [word, w] of Object.entries(r.words)) {
      expect(w.mine.ofThemHis, `${r.key} ${word}`).toBeLessThanOrEqual(w.mine.blocksOverThreeInAnySecond);
      expect(w.mine.withoutTheFlashPictures.his, `${r.key} ${word}`).toBeLessThanOrEqual(w.mine.ofThemHis);
    }
    for (const w of Object.values(run('wide-still').words)) expect(w.mine.ofThemHis).toBeGreaterThan(w.mine.withoutTheFlashPictures.his);
  });

  it("what the tool said of the bar: without the shake no lay is over; with it the computer is over under all three alike and the upright phone under none", () => {
    for (const w of Object.values(run('wide-still').words)) expect(w.tool.over).toBe(false);
    for (const w of Object.values(run('wide').words)) expect(w.tool.over).toBe(true);
    for (const w of Object.values(run('phoneUpright').words)) expect(w.tool.over).toBe(false);
  });
});

// THE FOUR WINDOWS WITH THE SHAKE AS SHIPPED, TODAY'S FLASH ALONE (the lead's kp42 of Dec 11, 2026, 2:53 AM MT: `ride the
// iPad and the sideways phone, todays alone, with the shake, in halves ... ONE mail to me with the verdict a window, over
// or not over`). assets-src/rider/flash-guide.py --windows lays the tool's verdict of each window into one record.
interface WinRow {
  window: string; width: number; height: number; reduceMotion: boolean; flashing: string; lay: string; replay: string; hz: number; painterSha256: string;
  from: number; to: number; pictures: number; hitsInside: number[]; runEndsOnStep: number | null; fewestStepsBetweenTwoHitsOfTheStandingRide: number;
  toolRecord: string; toolRecordSha256: string; word: string; tool: Tool;
}
interface WinRec { status: string; tool: { path: string; blobSha1: string; stretchSteps: number }; windows: WinRow[] }
const windowsRecord = (): WinRec => json<WinRec>(DIR, 'proof', 'flash-guide-windows.json');

describe("the record of the four windows: today's flash at a hit with the shake as shipped, the tool's verdict a window", () => {
  it('holds every window of the game in the order of the config, each at its own size, of the painter as it stands, and the status line', () => {
    const { windows } = json<{ windows: Record<string, { width: number; height: number }> }>(ROOT, 'config', 'showcase.json');
    const painter = createHash('sha256').update(readFileSync(join(ROOT, 'src', 'world', 'rider', 'index.ts'))).digest('hex');
    expect(windowsRecord().status).toBe(STATUS);
    expect(windowsRecord().tool.blobSha1).toBe(record().tool.blobSha1);
    // a note among the windows of the config is no window
    expect(windowsRecord().windows.map((w) => w.window)).toEqual(Object.keys(windows).filter((k) => typeof windows[k] === 'object'));
    for (const w of windowsRecord().windows) {
      expect([w.width, w.height], w.window).toEqual([windows[w.window]!.width, windows[w.window]!.height]);
      expect(w.painterSha256, w.window).toBe(painter);
      expect([w.lay, w.flashing, w.reduceMotion, w.hz], w.window).toEqual([TODAY, 'on', false, stepHz()]);
    }
  });

  it("every window's stretch is the tool's, holds hits as close as the rules allow and no closer, and no end of the run", () => {
    const safety = settingNumber(SAFETY) * stepHz();
    for (const w of windowsRecord().windows) {
      expect(w.pictures, w.window).toBe(windowsRecord().tool.stretchSteps);
      expect(w.to - w.from + 1, w.window).toBe(w.pictures);
      expect(w.fewestStepsBetweenTwoHitsOfTheStandingRide, w.window).toBe(safety);
      expect(w.hitsInside.length, w.window).toBeGreaterThan(1);
      expect(Math.min(...w.hitsInside.slice(1).map((s, i) => s - w.hitsInside[i]!)), w.window).toBeGreaterThanOrEqual(safety);
      for (const s of w.hitsInside) { expect(s, w.window).toBeGreaterThan(w.from); expect(s, w.window).toBeLessThanOrEqual(w.to); }
      if (w.runEndsOnStep !== null) expect(w.runEndsOnStep, w.window).toBeGreaterThan(w.to);
    }
  });

  it("its copies of the tool's figures are the raw records', which lie beside it by their sha256", () => {
    for (const w of windowsRecord().windows) {
      const bytes = readFileSync(join(DIR, w.toolRecord));
      expect(createHash('sha256').update(bytes).digest('hex'), w.window).toBe(w.toolRecordSha256);
      const raw = JSON.parse(bytes.toString('utf8')) as Raw;
      const m = raw.words[w.word]!;
      expect(raw.line, w.window).toBe(STATUS);
      expect(m.pictures, w.window).toBe(w.pictures);
      expect(w.tool, w.window).toEqual({
        mostFlashes: m.mostFlashesOfABlockInAOneSecondPeriod, pxInOneField: m.byThePlace.thatWithinOneField_px, shareOfTheSafeArea: m.byThePlace.shareOfTheSafeArea,
        overByThePlace: m.byThePlace.over, shareByTheMoment: m.byTheMoment.shareOfTheSafeArea, overByTheMoment: m.byTheMoment.over, overRed: m.red.over, over: m.overTheGuidesBar,
      });
    }
  });

  it("what the tool said, a window: the computer's and the offers' records agree, and of the four windows the computer alone is over", () => {
    for (const w of windowsRecord().windows) {
      const first = record().runs.find((r) => r.window === w.window && !r.reduceMotion);
      if (first) expect(w.tool, w.window).toEqual(Object.values(first.words).find((x) => x.lay === TODAY)!.tool);
    }
    expect(windowsRecord().windows.filter((w) => w.tool.over).map((w) => w.window)).toEqual([offers().windows[0]]);
  });
});

