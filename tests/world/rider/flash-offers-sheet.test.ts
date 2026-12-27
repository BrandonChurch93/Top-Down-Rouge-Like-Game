// THE SHEETS `the knight's flash at a hit, two offers beside today's` (assets-src/rider/flash-offers.mjs,
// flash-offers.py; the lead's order of Dec 10, 2026, 11:56 PM MT: `two offers on a sheet, nothing cut in ... inside the
// steps of the plan and the colour of the data, beside today, on the computer and the upright phone`). This file holds
// the RECORD of the sheets: that they are of the picks and of the painter as they stand, on the two windows named,
// under on and reduced; that every row runs the plan's steps; that before the hit and after the flash every row is
// today's picture; that on every step of the flash each offer is another picture than today's and than the other
// offer's; and that the sheets lie in the folder. Whether an offer reads right is a picture's matter and Brandon's.
// No number of the game is typed here.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { riderPlan } from '../../../src/world/rider/index';
import { stepHz } from '../../../src/sim/contract/ticks';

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
const TODAY = 'today';
/** The lead's order: the computer and the upright phone, by their names in config/showcase.json. */
const WINDOWS = ['wide', 'phoneUpright'];

interface Draw {
  pose: { state: string; mane: string; tail: string; cape: string; tailRot: number; capeRot: number; slack: number };
  rider: { x: number; y: number; pxPerL: number };
  lance: { key: string; x: number; y: number; side: number };
  where: { x: number; y: number };
  gait: { now: number };
  layers?: { name: string; alpha: number; w: number; h: number }[];
  maskedSha256?: string;
}
interface Cell {
  step: number; afterHit: number; tick: number; sha256: string; dataColourPx: number; pxFromToday: number; pxFromOtherOffer?: number;
  key: string; file: string; x: number; y: number; w: number; h: number; pxPerL: number; draw?: Draw;
  mask?: { hiddenNames: number; anonymous: { name?: string | null; n: number; alpha: number }[] };
}
interface Row { flashing: string; lay: string; flashingBy: string; cells: Cell[] }
interface Win {
  window: string; width: number; height: number; hitStep: number; painterSha256: string; rows: Row[];
  sheets: { file: string; bytes: number; percent: number; sha256: string }[];
  hz: number; field: string; sameData: boolean; browser: string; drawing: string; sourceSha256?: Record<string, string>;
}
interface Plan { before: number; after: number; close: number; offers: Record<string, unknown>; boxL: [number, number, number, number] }
interface Rec extends Plan {
  status: string; quality: number; flashTicks: number; windows: Win[]; replay: string; base: string;
  colourRead: string; pulse: number;
}
interface Pick extends Plan { windows: string[]; flashing: string[] }

const json = <T>(...path: string[]): T => JSON.parse(readFileSync(join(...path), 'utf8')) as T;
const record = (): Rec => json<Rec>(DIR, 'proof', 'flash-offers.json');
const pick = (): Pick => json<Pick>(DIR, 'flash-offers.json');

// Only the unmodified historical record predates the masked draw. It must still
// pass the original stronger whole-scene check AND the current painter check.
function historical(): boolean {
  const bytes = readFileSync(join(DIR, 'proof', 'flash-offers.json'));
  return createHash('sha256').update(bytes).digest('hex') === '3d9a9388a1d73adf8829125d6184ee09b3921bfa3a408f272969b4ecc3e1c767';
}

function checkDraw(c: Cell, box: Plan['boxL'], unlit: boolean): void {
  const d = c.draw!;
  expect(d).toBeDefined();
  expect(d.pose.state).toBe(c.key);
  expect(d.lance.key).toBe(c.key);
  expect([1, -1]).toContain(d.lance.side);
  for (const name of [c.key, d.pose.mane, d.pose.tail, d.pose.cape]) expect(name).toMatch(/.+/);
  for (const n of [d.pose.tailRot, d.pose.capeRot, d.pose.slack, d.gait.now, d.where.x, d.where.y, d.lance.x, d.lance.y]) {
    expect(Number.isFinite(n)).toBe(true);
  }
  const { x, y, pxPerL: scale } = d.rider;
  expect(c.pxPerL).toBe(scale);
  expect(scale).toBeGreaterThan(0);
  expect([c.x, c.y, c.w, c.h]).toEqual([x + box[0]*scale, y + box[1]*scale, (box[2]-box[0])*scale, (box[3]-box[1])*scale].map(Math.round));
  if (unlit) {
    expect(d.maskedSha256).toMatch(/^[a-f0-9]{64}$/);
    expect(d.maskedSha256).not.toBe(c.sha256);
    expect(c.mask?.hiddenNames).toBeGreaterThan(0);
    expect(c.mask?.anonymous.every((l) => !l.name && Number.isFinite(l.n) && Number.isFinite(l.alpha))).toBe(true);
    for (const prefix of ['rider/', 'mount-destrier/']) {
      expect(d.layers?.some((l) => l.name.startsWith(prefix) && l.alpha > 0 && l.w > 0 && l.h > 0)).toBe(true);
    }
  }
}

describe("the record of the sheets: two offers of the flash at a hit beside today's", () => {
  it('the sheets are of the offers of the picks as they stand, and carry the status line and the quality of a side by side sheet', () => {
    expect(record().offers).toEqual(pick().offers);
    expect(record().status).toBe(STATUS);
    expect(record().quality).toBe(QUALITY);
  });

  it('the sheets are of the painter as it stands', () => {
    const painter = createHash('sha256').update(readFileSync(join(ROOT, 'src', 'world', 'rider', 'index.ts'))).digest('hex');
    for (const w of record().windows) expect(w.painterSha256, w.window).toBe(painter);
  });

  it('the windows are the computer and the upright phone, each cut at its own size', () => {
    const { windows } = json<{ windows: Record<string, { width: number; height: number }> }>(ROOT, 'config', 'showcase.json');
    expect(pick().windows).toEqual(WINDOWS);
    expect(record().windows.map((w) => w.window)).toEqual(WINDOWS);
    for (const w of record().windows) expect([w.width, w.height], w.window).toEqual([windows[w.window]!.width, windows[w.window]!.height]);
  });

  it("each window holds, under on and under reduced, today's and each offer of the picks", () => {
    const want = pick().flashing.flatMap((f) => [TODAY, ...Object.keys(pick().offers)].map((lay) => `${f} ${lay}`));
    expect(pick().flashing).toEqual(['on', 'reduced']);
    for (const w of record().windows) expect(w.rows.map((r) => `${r.flashing} ${r.lay}`), w.window).toEqual(want);
  });

  it("every row runs step by step with no gap, from before the hit through the plan's steps of the flash to after it", () => {
    const flash = riderPlan().flashTicks;
    expect(record().flashTicks).toBe(flash);
    for (const w of record().windows) for (const r of w.rows) {
      expect(r.cells.length, w.window).toBe(record().before + flash + record().after);
      r.cells.forEach((c, i) => { expect(c.afterHit).toBe(i - record().before); expect(c.step).toBe(w.hitStep + c.afterHit); expect(c.tick).toBe(w.rows[0]!.cells[i]!.tick); });
    }
    expect(record().before).toBeGreaterThan(0);
    expect(record().after).toBeGreaterThan(0);
  });

  it('before the hit every offer is the whole picture of today under its own setting', () => {
    const old = historical();
    for (const w of record().windows) for (const r of w.rows) {
      const now = w.rows.find((t) => t.flashing === r.flashing && t.lay === TODAY)!;
      for (const [i, c] of r.cells.entries()) if (c.afterHit < 0) {
        expect(c.sha256).toBe(now.cells[i]!.sha256);
        expect(c.pxFromToday).toBe(0);
        if (old) expect(c.sha256).toBe(w.rows[0]!.cells[i]!.sha256);
      }
    }
  });

  it('new cuts match the sources and the actual rider draw in every row, not the ambient flashes', () => {
    const rec = record();
    if (historical()) {
      for (const w of rec.windows) expect(w.sourceSha256).toBeUndefined();
      return;
    }
    const replay = 'replays/la1-1-none-seed-0.json';
    const paths = [replay, 'config/showcase.json', 'src/data/settings.json', 'src/data/views.json',
      'src/world/rider/index.ts', 'src/world/rider/rig.json', 'src/world/rider/dev/level.ts',
      'public/assets/common/pack.json', 'public/assets/la1/pack.json',
      'assets-src/rider/flash-offers.json', 'assets-src/rider/flash-offers.mjs'];
    const sources = Object.fromEntries(paths.map((path) => [path, createHash('sha256').update(readFileSync(join(ROOT, path))).digest('hex')]));
    expect(rec.replay).toBe(replay);
    expect(rec.base).toBe('/public/assets/');
    expect(rec.boxL).toEqual(pick().boxL);
    expect([rec.before, rec.after, rec.close]).toEqual([pick().before, pick().after, pick().close]);
    expect(rec.pulse * stepHz()).toBe(rec.flashTicks);
    expect(rec.colourRead).toBe(json<{ HitFlash_rgb: { value: string } }>(ROOT, 'src/data/settings.json').HitFlash_rgb.value);
    for (const w of rec.windows) {
      expect(w.sourceSha256).toEqual(sources);
      expect(w.hz).toBe(stepHz());
      expect(w.sameData).toBe(true);
      expect(w.browser).toBe(rec.windows[0]!.browser);
      expect(w.drawing).toBe('software (SwiftShader)');
      expect(w.field).toBe(w.window === 'wide' ? "the replay's" : "the window's own (the app's windowView)");
      for (const r of w.rows) for (const [i, c] of r.cells.entries()) {
        const ref = w.rows[0]!.cells[i]!;
        expect(r.flashingBy).toBe(r.flashing === 'on' ? 'none asked' : "the scene's setFlashing");
        expect(c.file).toBe(`${w.window}/${r.flashing}-${r.lay}-${String(i).padStart(2, '0')}.png`);
        expect(c.sha256).toMatch(/^[a-f0-9]{64}$/);
        expect(c.tick).toBe(r.cells[0]!.tick + i);
        expect(c.draw).toEqual(ref.draw);
        const lit = c.afterHit >= 0 && c.afterHit < rec.flashTicks;
        checkDraw(c, rec.boxL, !lit);
        if (r.flashing === 'on' && r.lay === TODAY) expect(c.dataColourPx > 0).toBe(lit);
        if (lit) expect(new Set(w.rows.filter((t) => t.flashing === r.flashing).map((t) => t.cells[i]!.sha256)).size).toBe(3);
      }
    }
  });

  it("after the flash each offer's picture is today's: no offer lasts a step longer than the plan's", () => {
    const flash = record().flashTicks;
    for (const w of record().windows) for (const r of w.rows) {
      const now = w.rows.find((t) => t.flashing === r.flashing && t.lay === TODAY)!;
      for (const [i, c] of r.cells.entries()) if (c.afterHit >= flash) { expect(c.sha256, `${w.window} ${r.flashing} ${r.lay}`).toBe(now.cells[i]!.sha256); expect(c.pxFromToday).toBe(0); }
    }
  });

  it("on every step of the flash each offer is another picture than today's and than the other offer's", () => {
    const flash = record().flashTicks;
    for (const w of record().windows) for (const r of w.rows.filter((t) => t.lay !== TODAY)) for (const c of r.cells) {
      if (c.afterHit < 0 || c.afterHit >= flash) continue;
      expect(c.pxFromToday, `${w.window} ${r.flashing} ${r.lay} ${c.step}`).toBeGreaterThan(0);
      expect(c.pxFromOtherOffer, `${w.window} ${r.flashing} ${r.lay} ${c.step}`).toBeGreaterThan(0);
    }
  });

  it("the sheets lie in the folder under the proofs' most bytes, one at true size and one at the picks' close size a window, each named with its size", () => {
    for (const w of record().windows) {
      expect(w.sheets.map((s) => s.percent), w.window).toEqual([100, pick().close]);
      for (const s of w.sheets) {
        const path = join(DIR, 'proof', s.file);
        expect(existsSync(path), s.file).toBe(true);
        expect(statSync(path).size, s.file).toBe(s.bytes);
        expect(createHash('sha256').update(readFileSync(path)).digest('hex')).toBe(s.sha256);
        expect(s.bytes, s.file).toBeLessThanOrEqual(MOST_BYTES);
        expect(s.file, s.file).toMatch(/^Dusk Knight - .* - \d+x\d+\.jpg$/);
      }
    }
  });
});
