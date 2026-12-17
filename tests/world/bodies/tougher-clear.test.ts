// A TOUGHER BODY IN THE REAL LEVEL ON A CLEAR GROUND, THE STILL CHOSEN BY HAND (the mapper's row O1995, by its owner's
// own words of Dec 8, 2026: "no still was chosen for a clear ground"; the keeper's word of Dec 13, 2026, 2:31 AM MT:
// "the still for a clear ground chosen by hand, by script, no take"). The stills of
// assets-src/body-common/proof/tougher-level.json are each of the FIRST tick a body stood well inside the view, and
// there he may stand in a knot of others. Here the same ride goes on for a while after the tick it met him at
// (src/world/bodies/dev/tougher-level.mjs --clear <seconds>, a run a window, by the rules alone, no stored ride) and
// cuts a still each time the body stands clearer of the other bodies than in any still before; among those one is
// chosen BY HAND, by the eye, and the record says which and why (assets-src/body-common/tougher-clear-proof.py,
// kept in assets-src/body-common/proof/tougher-clear.json).
// WHAT "CLEAR" MEASURES AND WHAT IT DOES NOT: the gap from the body's rim to the rim of the nearest other living
// body in the view, in the body's own radii. The knight, the effects and the floor's props are not measured: of
// those the hand's eye alone speaks, and the record says so.
// A still is a proof of what the game draws. It judges no look and calls none finished (the lead's b5).
// No size or time of the game is typed here: the step rate is read by name; the seconds ridden on and the step of
// the gap are the page's own and are read from the record.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { furtherPictures } from '../../../src/world/bodies/index';

/** A still the ride cut: its tick, the gap to the nearest other body's rim in thousandths of the body's radius, a whole number (null: no other body in the view), the others in the view, the sum of its picture. */
type Cut = { tick: number; gapMilliRadii: number | null; others: number; sha256: string };
/** One body followed from the tick the ride met him at: the stills in the order cut, and the one the hand chose. */
type Followed = {
  level: string; id: number;
  /** The tick the ride met him well inside the view (the run's own still of him). His first of the level for the first body a level's ride met; for one met after another was followed, his first after the ride sought him again: while one is followed no other is watched (the record's `metAtIs` says so). */
  metAt: number;
  /** The first is of the tick he was met at; each later one is clearer than all before it by the record's step at least. */
  cuts: Cut[];
  chosen: { tick: number; sha256: string; by: string; why: string };
};
type Window = {
  width: number; height: number;
  /** By the look's id, then by the word of the body: `tougher` always, `plain` where the same run met one. */
  looks: Record<string, { tougher: Followed; plain?: Followed }>;
  notMet: Record<string, { level: string; withinS: number; why: string }[]>;
};
const RECORD = 'assets-src/body-common/proof/tougher-clear.json';
const M = (existsSync(resolve(RECORD)) ? JSON.parse(readFileSync(resolve(RECORD), 'utf8')) : null) as null | {
  tree: string; sources: Record<string, string>; seed: number; stepHz: number; tier2FromLevel: number; word: string;
  /** How long the ride went on after the tick it met a body at, in seconds of the rules' clock, and by how many thousandths of a radius a later still must be clearer. The page's own. */
  clearS: number; stepMilliRadii: number;
  measuredAgainst: string; notMeasured: string[];
  /** What `metAt` is, in the run's own words. */
  metAtIs: string;
  windows: Record<string, Window>;
  sheets: string[];
};
const WINDOWS = ['ipad', 'phoneSideways', 'phoneUpright', 'wide'];
/** A proof sheet is a JPEG of at most its limit a file: the bytes are read by their name out of the sheets' own script (assets-src/body-common/sheet.py, LIMIT: "no proof over 3 MB"), as ring-zoom.test.ts reads them; no figure is typed here. Not a number of the game. */
const LIMIT_LINE = /^LIMIT = ([\d_]+)\b/m.exec(readFileSync(resolve('assets-src/body-common/sheet.py'), 'utf8'));
const PROOF_SHEET_BYTES = LIMIT_LINE === null ? NaN : Number(LIMIT_LINE[1]!.split('_').join(''));
const ALL = furtherPictures();
/**
 * A JPEG's own width and height as `<W>x<H>`, read from its frame header: the first segment whose marker opens a
 * frame (a start-of-frame marker of the format, not one of its three table and arithmetic markers). The bytes are
 * the file format's, no number of the game. `null`: the file holds no such segment.
 */
const jpegSize = (bytes: Buffer): string | null => {
  const MARK = 0xff, FRAME_FROM = 0xc0, FRAME_TO = 0xcf, NO_FRAME = [0xc4, 0xc8, 0xcc], SCAN = 0xda;
  let at = 2;
  while (at + 9 < bytes.length && bytes[at] === MARK) {
    const kind = bytes[at + 1]!, length = bytes.readUInt16BE(at + 2);
    if (kind >= FRAME_FROM && kind <= FRAME_TO && !NO_FRAME.includes(kind)) return `${bytes.readUInt16BE(at + 7)}x${bytes.readUInt16BE(at + 5)}`;
    if (kind === SCAN) return null;
    at += 2 + length;
  }
  return null;
};
const followed = (): { name: string; f: Followed }[] => WINDOWS.flatMap((name) => {
  const w = M!.windows[name]!;
  return ALL.filter((l) => !(l.id in w.notMet)).flatMap((l) => {
    const at = w.looks[l.id]!;
    return [{ name: `${name} ${l.id} tougher`, f: at.tougher }, ...(at.plain ? [{ name: `${name} ${l.id} plain`, f: at.plain }] : [])];
  });
});

describe('A TOUGHER BODY IN THE REAL LEVEL ON A CLEAR GROUND, THE STILL CHOSEN BY HAND (assets-src/body-common/proof/tougher-clear.json)', () => {
  it('the record stands, is of these lines and of a clean tree, and names the word it reads (else: tougher-level.mjs --clear and tougher-clear-proof.py again)', () => {
    expect(M, `${RECORD} is not there: node src/world/bodies/dev/tougher-level.mjs --clear <seconds>, a run a window, then python3 assets-src/body-common/tougher-clear-proof.py`).not.toBeNull();
    expect(Object.keys(M!.sources)).toEqual(['src/world/bodies/index.ts']);
    for (const [path, sum] of Object.entries(M!.sources)) {
      expect(`${path} ${createHash('sha256').update(readFileSync(resolve(path))).digest('hex')}`).toBe(`${path} ${sum}`);
    }
    expect(M!.tree).toMatch(/^[0-9a-f]{40}, no uncommitted file of src\/ or assets-src\/$/);
    expect(M!.stepHz).toBe(settingNumber('sim_step_hz'));
    expect(M!.tier2FromLevel).toBe(settingNumber('tier2_from_level'));
    expect(M!.word).toBe('Enemy.tougher');
    expect(M!.seed).toBe(JSON.parse(readFileSync(resolve('config/showcase.json'), 'utf8')).seed);
  });

  it('the record is of the four windows, each at the size config/showcase.json gives it, and in each at least one regular with a further picture is followed with the word', () => {
    const config = JSON.parse(readFileSync(resolve('config/showcase.json'), 'utf8')) as { windows: Record<string, { width: number; height: number }> };
    expect(Object.keys(M!.windows).sort()).toEqual(WINDOWS);
    for (const name of WINDOWS) {
      const w = M!.windows[name]!;
      expect({ width: w.width, height: w.height }, name).toEqual({ width: config.windows[name]!.width, height: config.windows[name]!.height });
      expect(ALL.filter((l) => !(l.id in w.notMet)).length, `${name}: followed with the word`).toBeGreaterThan(0);
      for (const l of ALL) {
        if (l.id in w.notMet) expect(w.notMet[l.id]!.every((n) => n.why.length > 0), `${name} ${l.id}: not met, with the reason`).toBe(true);
        else expect(w.looks[l.id]?.tougher, `${name} ${l.id}: met with the word`).toBeDefined();
      }
    }
  });

  it('WHAT CLEAR MEASURES IS SAID, AND WHAT IT DOES NOT: the other living bodies in the view; not the knight, not the effects, not the floor\'s props', () => {
    expect(M!.measuredAgainst).toBe('the other living bodies whose ground point lies in the view');
    expect(M!.notMeasured).toEqual(['the knight', 'the effects', 'the floor\'s props']);
    expect(M!.clearS).toBeGreaterThan(0);
    expect(Number.isSafeInteger(M!.stepMilliRadii) && M!.stepMilliRadii > 0, 'the step is a whole number of thousandths').toBe(true);
  });

  it('each body is followed from the tick the ride met him at (the record says what that tick is, and that no other is watched meanwhile), no longer than the record says, and every later still is clearer than all before it', () => {
    const hz = settingNumber('sim_step_hz');
    expect(M!.metAtIs).toContain('while one is followed no other is watched');
    for (const { name, f } of followed()) {
      expect(f.cuts.length, name).toBeGreaterThan(0);
      expect(f.cuts[0]!.tick, `${name}: the first still is of the tick he was met at`).toBe(f.metAt);
      for (let i = 1; i < f.cuts.length; i++) {
        const was = f.cuts[i - 1]!, now = f.cuts[i]!;
        expect(now.tick, `${name}, still ${i}: later`).toBeGreaterThan(was.tick);
        expect(was.gapMilliRadii, `${name}, still ${i - 1}: a body alone in the view is the last still`).not.toBeNull();
        if (now.gapMilliRadii !== null) expect(now.gapMilliRadii - was.gapMilliRadii!, `${name}, still ${i}: clearer by the step`).toBeGreaterThanOrEqual(M!.stepMilliRadii);
      }
      expect(f.cuts[f.cuts.length - 1]!.tick - f.cuts[0]!.tick, `${name}: ridden on`).toBeLessThanOrEqual(M!.clearS * hz);
    }
  });

  it('THE STILL IS CHOSEN BY HAND: the chosen one is one of the stills the ride cut, by its tick and its sum, and the record says by whom and why', () => {
    for (const { name, f } of followed()) {
      const cut = f.cuts.find((c) => c.tick === f.chosen.tick);
      expect(cut, `${name}: the chosen tick ${f.chosen.tick} is a still of the ride`).toBeDefined();
      expect(f.chosen.sha256, name).toBe(cut!.sha256);
      expect(f.chosen.by, name).toBe('hand');
      expect(f.chosen.why.trim().length, `${name}: why this one`).toBeGreaterThan(0);
    }
  });

  it('the sheets it names lie beside it, each a JPEG under the proof sheets\' size whose name says a working picture and its true size (read from the file\'s own frame header)', () => {
    expect((M!.sheets ?? []).length, 'the record names its sheets').toBeGreaterThan(0);
    for (const name of M!.sheets) {
      const sheet = resolve('assets-src/body-common/proof', name);
      expect(name).toMatch(/^Dusk Knight - .*WORKING PICTURE NOT APPROVED.* - \d+x\d+\.jpg$/);
      expect(existsSync(sheet), name).toBe(true);
      expect(statSync(sheet).size, name).toBeLessThanOrEqual(PROOF_SHEET_BYTES);
      expect(name.endsWith(` - ${jpegSize(readFileSync(sheet))}.jpg`), `${name}: the file is ${jpegSize(readFileSync(sheet))}`).toBe(true);
    }
  });
});
