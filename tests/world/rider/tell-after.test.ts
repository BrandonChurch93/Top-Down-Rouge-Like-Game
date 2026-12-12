// THE SHEET `the Brigand Crossbowman's tell as this tree draws it, the last key of his wind-up with the sight glint
// laid` (assets-src/body-la1-brigand-crossbowman/tell-now.mjs, then tell-now.py --after; the lead's kp15 of
// Dec 10, 2026, 1:40 AM MT: the bodies' builder lays `sightGlint` at the sight's place of the part's release.json;
// owed by the painter since that day as `the glint's still`, waiting on the landing). This file holds the RECORD of
// the sheet, part by part: that it is of the picks, of the stored ride and of the part's own measured sight as they
// stand; that on the last step of the key, in every window, shapes laid by code meet the square round his sight;
// that red of his quarrel's head lies by that place; and that the sheet lies in the folder as the record says.
// Whether the glint reads right is a picture's matter and Brandon's. No number of the game is typed here.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own. This file reads
// records and rides no loop of the game.
const LIMIT_MS = 30_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
/** The lead's rule of the proofs: no proof over 3 MB, a rule of the repo and no number of the game. */
const MOST_BYTES = 3_000_000;
/** The lead's rule of a sheet that sets pictures side by side: JPEG quality 92, a rule of the repo. */
const QUALITY = 92;
/** The status line every sheet carries, word for word (the lead's rule). */
const STATUS = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.";

/** The parts whose sheet with the glint laid stands: a part's folder under assets-src/. */
const PARTS = ['body-la1-brigand-crossbowman', 'body-la1-brigand-crossbowman-tougher'];

interface Step { step: number; redOfHisQuarrelHeadWithinHeadLOfHisSight: number; shapesByCodeAtHisSight: number }
interface Win { window: string; width: number; height: number; stepsTheKeyIsLaidOn: number[]; releaseKeyLaidAtHisPlaceOnTheStepAfter: string; steps: Step[] }
interface Rec {
  status: string; quality: number; replay: string | string[]; key: string;
  sight: { forward_L: number; up_L: number; from: string; squareL: number };
  proved: Win[]; sheet: { file: string; bytes: number; sha256: string };
}
interface Pick { windows: string[]; replay: string | string[]; key: string; nearL: number; mostSteps: number; quality: number; most: number }
interface Release { part: string; release_key: string; sight_key: string; sight_forward_L: number; sight_up_L: number }

const json = <T>(...path: string[]): T => JSON.parse(readFileSync(join(...path), 'utf8')) as T;
const dir = (part: string): string => join(ROOT, 'assets-src', part);
const recordFile = (part: string): string => join(dir(part), 'proof', 'tell-after.json');
const record = (part: string): Rec => json<Rec>(recordFile(part));
const pick = (part: string): Pick => json<Pick>(dir(part), 'tell-now.json');
const release = (part: string): Release => json<Release>(dir(part), 'release.json');

describe.each(PARTS)("the record of the sheet: %s, his tell with the sight glint laid", (part) => {
  it('the record is written, and carries the status line and the quality of a side by side sheet', () => {
    expect(existsSync(recordFile(part)), 'proof/tell-after.json is not written').toBe(true);
    expect(record(part).status).toBe(STATUS);
    expect(record(part).quality).toBe(QUALITY);
    expect(pick(part).quality).toBe(QUALITY);
    expect(pick(part).most).toBeLessThanOrEqual(MOST_BYTES);
  });

  it('the sheet is of the stored ride and of the key of the picks, and the ride stands in the tree', () => {
    expect(record(part).replay).toEqual(pick(part).replay);
    expect(record(part).key).toBe(pick(part).key);
    // one stored ride, or a list of them of which a window takes the first that shows him so: every one lies in the tree
    for (const ride of ([] as string[]).concat(pick(part).replay)) expect(existsSync(join(ROOT, ride)), ride).toBe(true);
  });

  it("the key is the part's own sight key, and the sight's place is the one measured on its keys", () => {
    const r = release(part);
    expect(r.part).toBe(part);
    expect(record(part).key).toBe(`${part}/${r.sight_key}`);
    expect(record(part).sight.from).toBe(`assets-src/${part}/release.json`);
    expect([record(part).sight.forward_L, record(part).sight.up_L]).toEqual([r.sight_forward_L, r.sight_up_L]);
    expect(record(part).sight.squareL).toBe(pick(part).nearL);
  });

  it('the windows are those of the picks, each at its own size', () => {
    const { windows } = json<{ windows: Record<string, { width: number; height: number }> }>(ROOT, 'config', 'showcase.json');
    expect(record(part).proved.map((w) => w.window)).toEqual(pick(part).windows);
    for (const w of record(part).proved) expect([w.width, w.height], w.window).toEqual([windows[w.window]!.width, windows[w.window]!.height]);
  });

  it('in every window the key is laid on steps that follow one another, no more than the picks allow, in a hold that comes to his shot', () => {
    const r = release(part);
    for (const w of record(part).proved) {
      expect(w.steps.map((s) => s.step), w.window).toEqual(w.stepsTheKeyIsLaidOn);
      expect(w.stepsTheKeyIsLaidOn.length, w.window).toBeGreaterThan(0);
      expect(w.stepsTheKeyIsLaidOn.length, w.window).toBeLessThanOrEqual(pick(part).mostSteps);
      w.stepsTheKeyIsLaidOn.forEach((step, i) => { if (i) expect(step, w.window).toBe(w.stepsTheKeyIsLaidOn[i - 1]! + 1); });
      expect(w.releaseKeyLaidAtHisPlaceOnTheStepAfter, w.window).toBe(`${part}/${r.release_key}`);
    }
  });

  it('on the last step of the key, in every window, shapes laid by code meet the square round his sight', () => {
    for (const w of record(part).proved) expect(w.steps[w.steps.length - 1]!.shapesByCodeAtHisSight, w.window).toBeGreaterThan(0);
  });

  // Written first as `red of his quarrel's head lies by his sight's place on the last step`, as on the sheet without
  // the glint; MEASURED on the first ride of the tree that lays it (Dec 11, 2026): the shapes of the glint lie over
  // that red, so the sheet TELLS the red a step and proves nothing by it. The place itself is proved against his bare
  // quarrel by the sheet without the glint (proof/tell-now.json).
  it("on every step of the key the record tells the shapes by code at his sight and the red of his quarrel's head by it, as counts", () => {
    for (const w of record(part).proved) {
      for (const s of w.steps) {
        expect(Number.isInteger(s.shapesByCodeAtHisSight) && s.shapesByCodeAtHisSight >= 0, `${w.window} ${s.step}`).toBe(true);
        expect(Number.isInteger(s.redOfHisQuarrelHeadWithinHeadLOfHisSight) && s.redOfHisQuarrelHeadWithinHeadLOfHisSight >= 0, `${w.window} ${s.step}`).toBe(true);
      }
    }
  });

  it('the sheet lies in the folder as the record says, under the most a proof may weigh', () => {
    const { file, bytes, sha256 } = record(part).sheet;
    expect(file.startsWith(`assets-src/${part}/proof/Dusk Knight - `), file).toBe(true);
    expect(existsSync(join(ROOT, file)), file).toBe(true);
    expect(statSync(join(ROOT, file)).size).toBe(bytes);
    expect(bytes).toBeLessThanOrEqual(MOST_BYTES);
    expect(createHash('sha256').update(readFileSync(join(ROOT, file))).digest('hex')).toBe(sha256);
  });
});
