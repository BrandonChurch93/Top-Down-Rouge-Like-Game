// THE THREE PRIZE DYES AT THE GAME'S OWN SIZE IN A FIGHT: ONE WORKING SHEET for Brandon's choice of the prize dyes'
// cloak, NOT APPROVED, bound nowhere (the lead's kp131 of Dec 13, 2026, 6:57 AM MT: "THE THREE PRIZE DYES AT THE GAMES
// OWN SIZE IN A FIGHT, the crimson cloak beside the matching cloak, with the knight as he is today beside them: on the
// computer at the closer start and at the widest view, and on the upright phone; in a crowd of Land 1 on its palest
// paving and on its darkest floor; one row with the rider inside a danger mark ... The figure may be your cut of the
// Round picture reduced by the script, said so on the sheet; bound nowhere, in no pack").
// WRITTEN RED FIRST: on the tree before the cure every clause fails, since neither the script, its words nor its record
// stands. The script is `assets-src/rider/outfitter/fight-dyes.py`; its record `fight-dyes.json`; its words
// `fight-dyes-sheet.json`; its one sheet in `assets-src/rider/proof/`.
// WHAT IS HELD: the record says what it is; it is of the prize dyes' record as that lies in the tree; its looks are
// the three prize dyes in their order, each with the crimson cloak and then its matching cloak; the scenes are the
// words', and among them stand the seven the lead asks; every scene's window is one of the plan's by its pixels; a
// scene's two stills are two files named by their names alone; the knight's box lies in its window; a panel lies in
// its window and holds the middle of the knight's box; the words name the one scene of the fit; every look of a scene
// carries its record's cut and is drawn no larger than its file; in the scene of the fit at a scale within the search
// the record names, in every other at the fit's scale by the pixels to an L, and at no edge of the search; the
// knight's point lies in his box and every look lies over it; the windows shown whole are the words'; no cut is
// bound; the sheet is the file the record names; the words say what the sheet is; the script carries its picks, says
// by whose word it lays, and removes nothing.
// WHAT IS NOT HELD: the stills themselves (they lie in no tree: a still is no proof and is of some megabytes), so
// that a knight's box is where a pair differs and that a cut lies most over him are the script's own measure, STATED
// here; that a cloak finds the rider (the sheet's matter, and Brandon's). No number of the game is typed here.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own. Small files are read
// from the disk and hashed; no loop of the game is ridden.
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const AT = 'assets-src/rider/outfitter';
const SCRIPT = `${AT}/fight-dyes.py`;
const RECORD = `${AT}/fight-dyes.json`;
const WORDS = 'fight-dyes-sheet.json';
const PRIZE = 'dyes-prize.json';
const PLAN = 'src/scenes/test/plan-values.json';
const KIT = 'public/assets/ui/kit';
const PACK = 'public/assets/pictures';
const has = (rel: string): boolean => existsSync(join(ROOT, rel));
const read = (rel: string): Buffer => readFileSync(join(ROOT, rel));
const json = <T>(rel: string): T => JSON.parse(read(rel).toString('utf8')) as T;
const sha = (rel: string): string => createHash('sha256').update(read(rel)).digest('hex');

/** The most bytes of a proof sheet (the lead's rule: no proof over 3 MB). */
const MOST_BYTES = 3_000_000;
/** Where a PNG's own header holds its width and its height (the PNG's form: the IHDR's first two fields). */
const PNG_WIDTH_AT = 16;
const PNG_HEIGHT_AT = 20;
/** The JPEG format, to read a sheet's own size: a segment opens with this byte and its marker; the two bytes after say
 * how long it is; a frame's head (but for the three tables among its markers) holds the height and then the width. */
const JPEG_OPENS = 0xff;
const JPEG_FRAME_FIRST = 0xc0;
const JPEG_FRAME_LAST = 0xcf;
const JPEG_TABLES = [0xc4, 0xc8, 0xcc];
const JPEG_FIRST_SEGMENT_AT = 2;
const JPEG_MARKER_BYTES = 2;
const JPEG_HEIGHT_AFTER = 5;
const JPEG_WIDTH_AFTER = 7;
/** The last digit the record keeps of a scale: what a rounded scale may stand from its measure. */
const LAST_DIGIT = 0.001;
/** A picture at its file's own size; one of a kind; the whole of a share. */
const WHOLE = 1;
/** The most a rounded side stands from its measure: one pixel. */
const A_PIXEL = 1;
/** The middle of a side. */
const HALF = 0.5;
/** The cloak a prize dye's look wears: the crimson one, by the catalogue's rule of the prize dyes. */
const CRIMSON = 'crimson cloak';
/** The lead's word the sheet stands by, and the lead's word the looks with no row stand by. */
const RULING = 'kp131';
const NO_ROW_RULING = 'kp128 (1)';
/** What stands before the first mark of a split: one piece. */
const FIRST_PIECE = 1;
/** How many picks the script carries: how a cut is set in the knight's place; the panel. */
const PICKS = 2;
/** The lead's seven asks, each a window of the plan, a view and a ground; the seventh the rider inside a danger mark. */
const WIDE = 'wide';
const UPRIGHT = 'phoneUpright';
const CLOSER = 'the closer start';
const WIDEST = 'the widest view';
const PALEST = 'palest';
const DARKEST = 'darkest';
const ASKED: [string, string, string][] = [
  [WIDE, CLOSER, PALEST], [WIDE, CLOSER, DARKEST], [WIDE, WIDEST, PALEST], [WIDE, WIDEST, DARKEST], [UPRIGHT, CLOSER, PALEST], [UPRIGHT, CLOSER, DARKEST],
];

type Box = [number, number, number, number];
type Pair = [number, number];
interface Still { file: string; bytes: number; sha256: string }
interface Look { file: string; sha256: string; cloak: string; scale: number; level: number; mirrored: boolean; atPx: Pair; sizePx: Pair; overlap: number; atTheEdgeOfTheSearch: boolean }
interface Scene {
  window: string; windowPx: Pair; view: string; ground: string; dangerMark: boolean; level: string; ride: string; step: number;
  zoom: number; pxPerL: number; knightPx: Pair; floorLight: number; foesOverHim: number; wears: string;
  asDrawn: Still; riderOff: Still; knightBoxPx: Box; differsPx: number; differsOutsidePx: number; panelPx: Box; looks: Record<string, Look>;
}
interface Whole { scene: string; looks: string[]; says: string }
interface Record_ {
  status: string; takes: number; bound: string; pack: string; words: string; of: { file: string; sha256: string }[];
  rules: { sought: number[] }; panelPx: Pair; fitIn: string; order: string[]; scenes: Record<string, Scene>; whole: Whole[]; sheet: { file: string; bytes: number; sha256: string };
}
interface WordsScene {
  id: string; window: string; windowPx: Pair; view: string; ground: string; dangerMark: boolean; level: string; ride: string; step: number; says: string;
  zoom: number; pxPerL: number; knightPx: Pair; floorLight: number; foesOverHim: number; wears: string;
  asDrawn: { file: string; sha256: string }; riderOff: { file: string; sha256: string };
}
interface Words { what: string; standing: string; title: string; says: string; faults: string; file: string; panelPx: Pair; fitIn: string; scenes: WordsScene[]; whole: Whole[] }
interface Cut { file: string; sha256: string; px: Pair }
interface Prize { order: string[]; cuts: Record<string, Cut>; beside: Record<string, Cut & { of: string; shows: string }> }
interface Plan { windows: Record<string, { widthPx: number; heightPx: number }> }

const record = (): Record_ => json<Record_>(RECORD);
const words = (): Words => json<Words>(`${AT}/${WORDS}`);
const prize = (): Prize => json<Prize>(`${AT}/${PRIZE}`);
/** The six cuts in the sheet's order: each look, and right after it the cut beside it; none is a clause's stop. */
const shown = (): { id: string; cut: Cut; cloak: string }[] => {
  const p = prize();
  const all = p.order.flatMap((id) => [
    { id, cut: p.cuts[id] as Cut, cloak: CRIMSON },
    ...Object.entries(p.beside).filter(([, b]) => b.of === id).map(([bid, b]) => ({ id: bid, cut: b as Cut, cloak: b.shows })),
  ]);
  expect(all.length).toBeGreaterThan(0);
  return all;
};
/** Every scene of the record; none is a clause's stop. */
const scenes = (r: Record_): [string, Scene][] => {
  const all = Object.entries(r.scenes);
  expect(all.length).toBeGreaterThan(0);
  return all;
};
/** Every look of every scene of the record; none is a clause's stop. */
const looks = (r: Record_): { key: string; s: Scene; p: Look }[] => {
  const all = scenes(r).flatMap(([id, s]) => Object.entries(s.looks).map(([look, p]) => ({ key: `${id} ${look}`, s, p })));
  expect(all.length).toBeGreaterThan(0);
  return all;
};
/** Every look of the one scene in which the cuts are fitted; none is a clause's stop. */
const fitted = (r: Record_): { key: string; s: Scene; p: Look }[] => {
  const s = r.scenes[r.fitIn] as Scene;
  const all = Object.entries(s.looks).map(([look, p]) => ({ key: `${r.fitIn} ${look}`, s, p }));
  expect(all.length).toBeGreaterThan(0);
  return all;
};
/** A PNG's own width and height, by its header. */
const pngPx = (rel: string): Pair => {
  const bytes = read(rel);
  return [bytes.readUInt32BE(PNG_WIDTH_AT), bytes.readUInt32BE(PNG_HEIGHT_AT)];
};
/** A JPEG's own width and height, by the head of its first frame; none when no frame's head is found. */
const jpegPx = (bytes: Buffer): Pair | undefined => {
  let at = JPEG_FIRST_SEGMENT_AT;
  while (at + JPEG_WIDTH_AFTER + JPEG_MARKER_BYTES <= bytes.length && bytes[at] === JPEG_OPENS) {
    const marker = bytes[at + 1] as number;
    if (marker >= JPEG_FRAME_FIRST && marker <= JPEG_FRAME_LAST && !JPEG_TABLES.includes(marker)) {
      return [bytes.readUInt16BE(at + JPEG_WIDTH_AFTER), bytes.readUInt16BE(at + JPEG_HEIGHT_AFTER)];
    }
    at += JPEG_MARKER_BYTES + bytes.readUInt16BE(at + JPEG_MARKER_BYTES);
  }
  return undefined;
};

describe('the three prize dyes at the game\'s own size in a fight: one working sheet for Brandon\'s choice of the cloak (kp131)', () => {
  it('the record says what it is: no take, a working sheet not approved, bound nowhere, in no pack', () => {
    const r = record();
    expect([r.takes, r.words]).toEqual([0, WORDS]);
    expect(r.status).toContain('NOT APPROVED');
    expect(r.bound).toMatch(/^nowhere/);
    expect(r.pack).toMatch(/^none/);
  });

  it('the record is of the prize dyes\' record, as that lies in the tree', () => {
    const r = record();
    expect(r.of.map((o) => o.file)).toEqual([PRIZE]);
    for (const o of r.of) expect(sha(`${AT}/${o.file}`), o.file).toBe(o.sha256);
  });

  it('its looks are the three prize dyes in their order, each with the crimson cloak and then its matching cloak', () => {
    const r = record();
    const p = prize();
    expect(r.order).toEqual(shown().map((s) => s.id));
    expect(r.order.length).toBe(p.order.length + Object.keys(p.beside).length);
    for (const id of p.order) expect(Object.values(p.beside).filter((b) => b.of === id).length, id).toBe(WHOLE);
  });

  it('the scenes are the words\' scenes in the words\' order, each with its window, its view, its ground, its level, its ride and its step', () => {
    const r = record();
    const w = words();
    expect(w.scenes.length).toBeGreaterThan(0);
    expect(Object.keys(r.scenes)).toEqual(w.scenes.map((s) => s.id));
    for (const s of w.scenes) {
      const got = r.scenes[s.id] as Scene;
      expect([got.window, got.windowPx, got.view, got.ground, got.dangerMark, got.level, got.ride, got.step, got.zoom, got.pxPerL, got.knightPx, got.floorLight, got.foesOverHim, got.wears], s.id)
        .toEqual([s.window, s.windowPx, s.view, s.ground, s.dangerMark, s.level, s.ride, s.step, s.zoom, s.pxPerL, s.knightPx, s.floorLight, s.foesOverHim, s.wears]);
    }
  });

  it('among the scenes stand the lead\'s six: the computer at the closer start and at the widest view and the upright phone, each on the palest and on the darkest ground', () => {
    const plain = words().scenes.filter((s) => !s.dangerMark).map((s) => [s.window, s.view, s.ground].join(' | '));
    for (const ask of ASKED) expect(plain).toContain(ask.join(' | '));
  });

  it('among the scenes stands one with the rider inside a danger mark', () => {
    expect(words().scenes.filter((s) => s.dangerMark).length).toBeGreaterThanOrEqual(WHOLE);
  });

  it('every scene is of Land 1', () => {
    const w = words();
    expect(w.scenes.length).toBeGreaterThan(0);
    for (const s of w.scenes) expect(s.level, s.id).toMatch(/^Land 1\b/);
  });

  it('every scene\'s window is the plan\'s window of its name, by its pixels', () => {
    const plan = json<Plan>(PLAN).windows;
    for (const [id, s] of scenes(record())) expect(s.windowPx, id).toEqual([plan[s.window]?.widthPx, plan[s.window]?.heightPx]);
  });

  it('a scene\'s two stills are two files, named by their names alone and by the words\' sha256: they lie in no tree', () => {
    const r = record();
    for (const s of words().scenes) {
      const got = r.scenes[s.id] as Scene;
      expect([got.asDrawn.file, got.asDrawn.sha256, got.riderOff.file, got.riderOff.sha256], s.id).toEqual([s.asDrawn.file, s.asDrawn.sha256, s.riderOff.file, s.riderOff.sha256]);
      expect(got.asDrawn.sha256, s.id).not.toBe(got.riderOff.sha256);
      for (const f of [got.asDrawn, got.riderOff]) {
        expect(f.file, s.id).toMatch(/^[^/\\]+\.png$/);
        expect(f.bytes, s.id).toBeGreaterThan(0);
      }
    }
  });

  it('the knight\'s box lies in its window, and the shape in which the pair differs lies in that box', () => {
    for (const [id, s] of scenes(record())) {
      const [x, y, w, h] = s.knightBoxPx;
      expect(Math.min(x, y), id).toBeGreaterThanOrEqual(0);
      expect(Math.min(w, h), id).toBeGreaterThan(0);
      expect(x + w, id).toBeLessThanOrEqual(s.windowPx[0]);
      expect(y + h, id).toBeLessThanOrEqual(s.windowPx[1]);
      expect(s.differsPx, id).toBeGreaterThan(0);
      expect(s.differsPx, id).toBeLessThanOrEqual(w * h);
      expect(Number.isInteger(s.differsOutsidePx) && s.differsOutsidePx >= 0, id).toBe(true);
    }
  });

  it('a panel lies in its window, is the words\' panel where the window holds it, and holds the middle of the knight\'s box', () => {
    const r = record();
    expect(r.panelPx).toEqual(words().panelPx);
    for (const [id, s] of scenes(r)) {
      const [x, y, w, h] = s.panelPx;
      expect([w, h], id).toEqual([Math.min(r.panelPx[0], s.windowPx[0]), Math.min(r.panelPx[1], s.windowPx[1])]);
      expect(Math.min(x, y), id).toBeGreaterThanOrEqual(0);
      expect(x + w, id).toBeLessThanOrEqual(s.windowPx[0]);
      expect(y + h, id).toBeLessThanOrEqual(s.windowPx[1]);
      const mid: Pair = [s.knightBoxPx[0] + s.knightBoxPx[2] * HALF, s.knightBoxPx[1] + s.knightBoxPx[3] * HALF];
      expect(mid[0] >= x && mid[0] <= x + w && mid[1] >= y && mid[1] <= y + h, id).toBe(true);
    }
  });

  it('every scene holds the six looks in the record\'s order, each its record\'s cut as that lies in the tree, with its cloak', () => {
    const r = record();
    const six = shown();
    for (const [id, s] of scenes(r)) {
      expect(Object.keys(s.looks), id).toEqual(r.order);
      for (const { id: look, cut, cloak } of six) {
        const p = s.looks[look] as Look;
        expect([p.file, p.sha256, p.cloak], `${id} ${look}`).toEqual([cut.file, cut.sha256, cloak]);
        expect(sha(`${AT}/${p.file}`), `${id} ${look}`).toBe(p.sha256);
      }
    }
  });

  it('no look is drawn larger than its file, and none larger than its file at its scale', () => {
    for (const { key, p } of looks(record())) {
      const px = pngPx(`${AT}/${p.file}`);
      expect(p.scale, key).toBeGreaterThan(0);
      expect(p.scale, key).toBeLessThanOrEqual(WHOLE);
      expect(p.sizePx[0], key).toBeLessThanOrEqual(px[0] * p.scale + A_PIXEL);
      expect(p.sizePx[1], key).toBeLessThanOrEqual(px[1] * p.scale + A_PIXEL);
    }
  });

  it('the words name the one scene in which the cuts are fitted, and the record keeps it', () => {
    const w = words();
    expect(w.scenes.map((s) => s.id)).toContain(w.fitIn);
    expect(record().fitIn).toBe(w.fitIn);
  });

  it('in the scene of the fit every look\'s scale lies in the search the record names, around the scale at which the cut is as high as the knight\'s box', () => {
    const r = record();
    expect(r.rules.sought.length).toBeGreaterThan(WHOLE);
    for (const { key, p } of fitted(r)) {
      expect(p.scale, key).toBeGreaterThanOrEqual(p.level * Math.min(...r.rules.sought) - LAST_DIGIT);
      expect(p.scale, key).toBeLessThanOrEqual(p.level * Math.max(...r.rules.sought) + LAST_DIGIT);
    }
  });

  it('in the scene of the fit a cut drawn as high as the knight\'s box is no higher than its file says: the level is his box over no more than the file\'s height', () => {
    for (const { key, s, p } of fitted(record())) expect(p.level, key).toBeGreaterThanOrEqual(s.knightBoxPx[3] / pngPx(`${AT}/${p.file}`)[1] - LAST_DIGIT);
  });

  it('in every other scene a look is drawn at the fit\'s scale times the scene\'s pixels to an L over the fit scene\'s: as large beside the crowd as the game draws the knight there', () => {
    const r = record();
    const fit = r.scenes[r.fitIn] as Scene;
    const others = scenes(r).filter(([id]) => id !== r.fitIn);
    expect(others.length).toBeGreaterThan(0);
    for (const [id, s] of others) {
      for (const [look, p] of Object.entries(s.looks)) {
        expect(Math.abs(p.scale - ((fit.looks[look] as Look).scale * s.pxPerL) / fit.pxPerL), `${id} ${look}`).toBeLessThanOrEqual(LAST_DIGIT);
      }
    }
  });

  it('the knight\'s point, the stills tool\'s own, lies in the box of the shape in which the pair differs', () => {
    for (const [id, s] of scenes(record())) {
      const [x, y, w, h] = s.knightBoxPx;
      expect(s.knightPx[0] >= x && s.knightPx[0] < x + w && s.knightPx[1] >= y && s.knightPx[1] < y + h, id).toBe(true);
    }
  });

  it('no look\'s scale stands at an edge of the search', () => {
    for (const { key, p } of looks(record())) expect(p.atTheEdgeOfTheSearch, key).toBe(false);
  });

  it('every look lies over the knight\'s box, its shape over his by a share', () => {
    for (const { key, s, p } of looks(record())) {
      const [x, y, w, h] = s.knightBoxPx;
      expect(p.atPx[0] < x + w && p.atPx[0] + p.sizePx[0] > x && p.atPx[1] < y + h && p.atPx[1] + p.sizePx[1] > y, key).toBe(true);
      expect(p.overlap, key).toBeGreaterThan(0);
      expect(p.overlap, key).toBeLessThanOrEqual(WHOLE);
    }
  });

  it('in one scene every look is turned the same way', () => {
    for (const [id, s] of scenes(record())) expect(new Set(Object.values(s.looks).map((p) => p.mirrored)).size, id).toBe(WHOLE);
  });

  it('the windows shown whole are the words\', each a scene of the words and looks of the record', () => {
    const r = record();
    const w = words();
    expect(r.whole).toEqual(w.whole);
    for (const ask of w.whole) {
      expect(w.scenes.map((s) => s.id)).toContain(ask.scene);
      expect(ask.looks.length).toBeGreaterThan(0);
      for (const look of ask.looks) expect(r.order).toContain(look);
    }
  });

  it('neither the kit\'s register nor the menus\' pack names a prize dye\'s cut: it is bound nowhere', () => {
    const r = record();
    expect(r.order.length).toBeGreaterThan(0);
    const parts = Object.keys(json<{ parts: Record<string, unknown> }>(`${KIT}/register.json`).parts);
    const sheets = json<{ sheets: { name: string; file: string }[] }>(`${PACK}/pack.json`).sheets;
    for (const id of r.order) {
      expect(parts.filter((p) => p.endsWith(`.${id}`))).toEqual([]);
      expect(sheets.filter((s) => s.name.endsWith(`.${id}`) || s.file.includes(id))).toEqual([]);
    }
  });

  it('the sheet is the file the record names, under the proofs\' most bytes, the size in its name the JPEG\'s own', () => {
    const s = record().sheet;
    const rel = join(AT, s.file).split('\\').join('/');
    expect(rel).toMatch(/^assets-src\/rider\/proof\/Dusk Knight - .+ - \d+x\d+\.jpg$/);
    expect(rel).toContain(words().file);
    expect(has(rel), rel).toBe(true);
    expect([statSync(join(ROOT, rel)).size, sha(rel)]).toEqual([s.bytes, s.sha256]);
    expect(s.bytes).toBeLessThan(MOST_BYTES);
    const named = /- (\d+)x(\d+)\.jpg$/.exec(rel);
    expect(jpegPx(read(rel))).toEqual([Number(named?.[1]), Number(named?.[2])]);
  });

  it('the sheet\'s words say it is not approved, by whose words it is laid, that a figure is a cut reduced by the script, and what a fresh eye would fault', () => {
    const w = words();
    expect(w.standing).toContain(RULING);
    expect(w.standing).toContain(NO_ROW_RULING);
    expect(w.standing).toContain('NOT APPROVED');
    expect(w.standing).toContain('reduced by the script');
    expect(w.title).toContain('NOT APPROVED');
    expect(w.file).toContain('not approved');
    expect(w.faults.length).toBeGreaterThan(w.title.length);
    expect(w.says.length).toBeGreaterThan(0);
    for (const s of w.scenes) expect(s.says.length, s.id).toBeGreaterThan(0);
  });

  it('the script carries its two picks, each with the plan\'s silence and its undo, and says by whose word it lays', () => {
    const script = read(SCRIPT).toString('utf8');
    // The head is read as running words: a line's end stands for one blank. What stands before the first PICK is no pick.
    const picks = script.split('\nPICK (').slice(FIRST_PIECE).map((p) => (p.split('\n\n')[0] ?? '').split('\n').join(' '));
    expect(picks.length).toBe(PICKS);
    for (const p of picks) {
      expect(p).toContain('the plan is silent');
      expect(p).toContain('UNDO:');
    }
    expect(script.split('\n').join(' ')).toContain(RULING);
    expect(script.split('\n').join(' ')).toContain('The figure may be your cut of the Round picture reduced by the script, said so on the sheet');
  });

  it('the script calls no remover, and no write line of it holds the letters of the tree\'s root, of public nor of src/ (their letters are held, not where they write)', () => {
    const script = read(SCRIPT).toString('utf8');
    expect(script).not.toMatch(/os\.remove|os\.unlink|rmtree|os\.rmdir/);
    const written = script.split('\n').filter((l) => /\.save\(|open\(.*'wb?'\)/.test(l));
    expect(written.length).toBeGreaterThan(0);
    for (const l of written) expect(l).not.toMatch(/ROOT|public|src\//);
  });
});
