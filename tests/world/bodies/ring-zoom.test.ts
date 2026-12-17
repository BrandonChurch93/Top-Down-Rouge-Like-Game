// A BODY INSIDE A RING'S ZOOM BESIDE THE SAME BODY IN THE FIELD: THE GAME'S OWN STILLS ON A SHEET (work/OWED.md l.2964, row
// O1007: "No still of a body inside a ring's zoom: none of the bodies' rides catches one"; "UNKNOWN: how a body reads inside a
// ring's zoom"; the lead's rule said there, of Dec 4, 2026, 1:48 AM MT: "a body's picture is asked at every zoom from 1.00 to
// 1.25 in a ring; the sheets name the zoom beside the window").
// WHAT STANDS HERE: the record of the sheet (assets-src/body-common/proof/ring-zoom.json), written by
// assets-src/body-common/ring-zoom-proof.py from the stills of src/world/bodies/dev/ring-zoom-still.mjs: in each of the four
// windows two ticks of one ride of the real rules, a painted regular before any fight and a body of the same part on a locked
// ring's floor, each once the rules' zoom has stood still. Nothing is laid by the page: every body is drawn by its own painter.
// PICK (the lead's rule above gives a ring's zooms as two figures; HOW WE WORK 4: no number of the game is typed): THE RING'S ZOOM
// IS ASKED OF THE RULES: the record's zoom is the camera's own fit (src/sim/rider/index.ts, ringFit, read only) with
// the window's sides and the ring's radius the still names. Undo: the two figures by their names in the data alone.
// THE PAGE'S OWN PICKS, each said in the record and none a number of the game: the rider (the slow round, kept alive) and how
// long the zoom has stood before a still.
// A sheet is a look SHOWN. It judges no look and calls none finished (the lead's b5).
// No size, zoom or time of the game is typed here: the zooms, the caps and the step rate are read by name.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { buildData } from '../../../src/sim/contract/data';
import { ZOOM_NONE } from '../../../src/sim/contract/state';
import { ringFit } from '../../../src/sim/rider/index';
import { PAINTED } from '../../../src/world/bodies/index';
import { regularBody } from '../../../src/world/bodies/regular';
import type { ClipName } from '../../../src/world/bodies/clip';

/** The window's sides in L at no zoom with the HUD's strip, as the rules hold them (State.view.base). */
type Base = { w: number; h: number; hudTop: number };
/** One still: its sum, its tick, the body and its place in px of the window, the px a L drawn, the window's own px a L, the rules' zoom and how many ticks it has stood, the fight. */
type Still = { sha256: string; tick: number; id: number; look: string; form: string; px: number; py: number; radiusPx: number; pxPerL: number; basePxPerL: number; zoom: number; stood: number; key: string; clear: { weaponShapes: number; hazards: number; hit: boolean; entryMarks: number; lately: number }; card: string; fight: number; lord: number; base: Base; paintedInView: number };
type Window = { width: number; height: number; part: string; drawnL: number; game: { painted: { rider: boolean; spark: boolean } }; field: Still & { ring: null }; ring: Still & { ring: { px: number; py: number; rPx: number; r: number } }; drawnPx: { field: number; ring: number }; ringShareOfField: number };
const RECORD = 'assets-src/body-common/proof/ring-zoom.json';
const M = (existsSync(resolve(RECORD)) ? JSON.parse(readFileSync(resolve(RECORD), 'utf8')) : null) as null | {
  tree: string; seed: number; level: string; rider: string; keptAlive: boolean; steadyS: number; steadyTicks: number;
  sources: Record<string, string>; notShown: string[]; windows: Record<string, Window>; sheets: string[];
};
const WINDOWS = ['ipad', 'phoneSideways', 'phoneUpright', 'wide'];
/** The proof sheets' limit in bytes, read by its name out of the sheets' own script (assets-src/body-common/sheet.py, LIMIT: "no proof over 3 MB"). */
const LIMIT_LINE = /^LIMIT = ([\d_]+)\b/m.exec(readFileSync(resolve('assets-src/body-common/sheet.py'), 'utf8'));
const PROOF_SHEET_BYTES = LIMIT_LINE === null ? NaN : Number(LIMIT_LINE[1]!.split('_').join(''));
/** How near two reckonings of one length in px must lie: the record rounds a length to hundredths. Not a number of the game. */
const NEAR_PX = 0.01;
/**
 * PICK (work/OWED.md l.2964 asks a body inside a ring's zoom and names no moment of it): THE BODY IS SHOWN IN ITS WALK, the clip a
 * player meets most, and the field's still shows the ring's own key: the same frame both sides. Never in its arrival, which a
 * helper is at the tick its fight calls it, on its arrival's mark at the ring's edge (stills run A of Dec 13, 2026, 7:00 AM MT
 * caught both so). The clip's name is the painters' own (src/world/bodies/clip.ts, ClipName). Undo: any key the part names.
 */
const WALKING: ClipName = 'move';
/**
 * PICK (work/OWED.md l.2964 again; the sheet says "as the game draws it"): THE BODY STANDS CLEAR, and the world about it is laid by
 * THE GAME'S OWN PAINTERS (the knight, his weapons, a hit's spark: dev.ts, gameOn), not by the scene's stand-ins. Clear: no shape of
 * a weapon of the knight and no hazard's on the body, no hit on it in the ride, no entry mark of a call standing (stills run B of
 * Dec 13, 2026, 7:22 AM MT caught a field's body under the knight's weapon and every ring's helper at its entry mark). Undo: the
 * clause THE BODY STANDS CLEAR, and `clear` and `game` out of the record. LATELY: the painters' spark, drops and fan outlast the hit and
 * the shape (stills run C, 7:43 AM MT: a field's body under a neighbour's hit), so the looker remembers them for its steady time.
 */
const SUM = /^[0-9a-f]{64}$/;
const sumOf = (path: string): string => createHash('sha256').update(readFileSync(resolve(path))).digest('hex');
/** A JPEG's own width and height as `<W>x<H>`, read from its frame header (the bytes are the file format's). `null`: no such segment. */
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
const data = buildData();

describe('A BODY INSIDE A RING\'S ZOOM BESIDE THE SAME BODY IN THE FIELD, THE GAME\'S OWN STILLS (assets-src/body-common/proof/ring-zoom.json)', () => {
  it('the record stands, is of these two files and of a clean tree, of the build\'s seed, and names its ride (else: ring-zoom-still.mjs and ring-zoom-proof.py again)', () => {
    expect(M, `${RECORD} is not there: node src/world/bodies/dev/ring-zoom-still.mjs --seed <seed> --level <level>, then python3 assets-src/body-common/ring-zoom-proof.py`).not.toBeNull();
    expect(Object.keys(M!.sources)).toEqual(['src/world/bodies/dev/ring-zoom-still.mjs', 'assets-src/body-common/ring-zoom-proof.py']);
    for (const [path, sum] of Object.entries(M!.sources)) expect(`${path} ${sumOf(path)}`).toBe(`${path} ${sum}`);
    expect(M!.tree).toMatch(/^TREE: [0-9a-f]{40}, no uncommitted file of src\/ or assets-src\/$/);
    expect(M!.seed).toBe(JSON.parse(readFileSync(resolve('config/showcase.json'), 'utf8')).seed);
    expect(M!.level).toMatch(/^LA\d+\.\d+$/);
    expect(typeof M!.rider === 'string' && M!.rider.length > 0 && typeof M!.keptAlive === 'boolean', 'the record names its rider and whether he was kept alive').toBe(true);
  });

  it('the record is of the four windows at the sizes config/showcase.json gives them, two stills a window by their sums, each taken once the rules\' zoom had stood still for the time the record names', () => {
    const config = JSON.parse(readFileSync(resolve('config/showcase.json'), 'utf8')) as { windows: Record<string, { width: number; height: number }> };
    expect(Object.keys(M!.windows).sort()).toEqual(WINDOWS);
    expect(M!.steadyS).toBeGreaterThan(0);
    expect(M!.steadyTicks).toBe(M!.steadyS * settingNumber('sim_step_hz'));
    for (const name of WINDOWS) {
      const w = M!.windows[name]!;
      expect({ width: w.width, height: w.height }, name).toEqual({ width: config.windows[name]!.width, height: config.windows[name]!.height });
      for (const s of [w.field, w.ring]) {
        expect(s.sha256, name).toMatch(SUM);
        expect(s.stood, `${name}: no still of the camera's ease`).toBeGreaterThanOrEqual(M!.steadyTicks);
        expect(s.px > 0 && s.px < w.width && s.py > 0 && s.py < w.height, `${name}: the body stands in the window`).toBe(true);
        expect(Math.abs(s.pxPerL * s.zoom - s.basePxPerL), `${name}: what is drawn is the window's scale over the zoom`).toBeLessThan(NEAR_PX);
      }
      expect(w.field.sha256, `${name}: two stills`).not.toBe(w.ring.sha256);
      expect(w.ring.basePxPerL, `${name}: one window`).toBe(w.field.basePxPerL);
    }
  });

  it('LIKE FOR LIKE: in each window the two bodies are of one painted regular, a body its own painter draws, and the ring\'s is not the fight\'s own body; its drawn length in px is the painter\'s length at the still\'s scale', () => {
    for (const name of WINDOWS) {
      const w = M!.windows[name]!;
      const b = PAINTED.find((x) => x.part === w.part && x.elite !== true);
      expect(b, `${name}: ${w.part} is a painted regular`).toBeDefined();
      for (const s of [w.field, w.ring]) {
        expect(s.look, name).toBe(b!.id);
        expect(b!.forms, name).toContain(s.form);
      }
      expect(w.ring.id, `${name}: a helper, not the fight's body`).not.toBe(w.ring.lord);
      expect(w.drawnL, name).toBe(regularBody(b!.id, b!.part).drawnL);
      expect(Math.abs(w.drawnPx.field - w.drawnL * w.field.pxPerL), name).toBeLessThan(NEAR_PX);
      expect(Math.abs(w.drawnPx.ring - w.drawnL * w.ring.pxPerL), name).toBeLessThan(NEAR_PX);
      expect(w.ringShareOfField, name).toBeCloseTo(w.ring.pxPerL / w.field.pxPerL, 3);
    }
  });

  it('THE SAME FRAME: in each window the two bodies show one key, a frame the part\'s own part.json names, and it is of the walk: neither body is caught in its arrival', () => {
    for (const name of WINDOWS) {
      const w = M!.windows[name]!;
      const frames = (JSON.parse(readFileSync(resolve('assets-src', w.part, 'part.json'), 'utf8')) as { frames: { name: string }[] }).frames.map((f) => f.name);
      expect(frames, `${name}: ${w.ring.key} is a frame of ${w.part}`).toContain(w.ring.key);
      expect(w.ring.key.startsWith(`${WALKING}-`), `${name}: the ring's body is in its walk (${w.ring.key})`).toBe(true);
      expect(w.field.key, `${name}: the field's still shows the ring's own key`).toBe(w.ring.key);
    }
  });

  it('THE BODY STANDS CLEAR AND THE WORLD ABOUT IT IS THE GAME\'S OWN: on neither still does a shape of a weapon of the knight or a hazard\'s touch the body, it was not hit in the ride, no entry mark of a call stands, and nothing of a weapon or of a hit fell on its place within the steady time; the knight and a hit\'s spark are laid by the game\'s painters, not by the scene\'s stand-ins', () => {
    // each count is of things that must not be: none. No number of the game.
    const NONE = { weaponShapes: 0, hazards: 0, hit: false, entryMarks: 0, lately: 0 };
    for (const name of WINDOWS) {
      const w = M!.windows[name]!;
      expect(w.game?.painted, `${name}: the game's own painters`).toMatchObject({ rider: true, spark: true });
      expect(w.field.clear, `${name}: the field's body`).toEqual(NONE);
      expect(w.ring.clear, `${name}: the ring's body`).toEqual(NONE);
    }
  });

  it('THE FIELD\'S STILL is before any fight, at a zoom of the field: from the level\'s start value to no zoom', () => {
    for (const name of WINDOWS) {
      const f = M!.windows[name]!.field;
      expect({ card: f.card, fight: f.fight, lord: f.lord }, name).toEqual({ card: '', fight: -1, lord: -1 });
      expect(f.ring, `${name}: no ring`).toBeNull();
      expect(f.zoom, name).toBeGreaterThanOrEqual(settingNumber('field_zoom_start'));
      expect(f.zoom, name).toBeLessThanOrEqual(ZOOM_NONE);
    }
  });

  it('THE RING\'S STILL STANDS AT THE RULES\' OWN ZOOM OF THAT RING: the camera\'s fit of the ring the still names, in the window\'s own sides; never under no zoom, never past the window\'s cap; the body whole on the ring\'s floor', () => {
    for (const name of WINDOWS) {
      const w = M!.windows[name]!, r = w.ring;
      expect(r.card, `${name}: a fight`).not.toBe('');
      expect(r.fight, name).toBeGreaterThanOrEqual(0);
      expect(r.ring.r, name).toBeGreaterThan(0);
      expect(r.base.w / r.base.h, `${name}: the window's own shape`).toBeCloseTo(w.width / w.height, 6);
      const fit = ringFit(data, r.base, r.ring.r);
      expect(r.zoom, `${name}: the camera's fit of a ring of ${r.ring.r} L`).toBe(fit.zoom);
      expect(r.zoom, name).toBeGreaterThanOrEqual(ZOOM_NONE);
      expect(r.zoom, name).toBeLessThanOrEqual(data.number(w.height > w.width ? 'boss_camera_phone_portrait_max_zoom_out' : 'boss_camera_max_zoom_out'));
      expect(Math.abs(r.ring.rPx - r.ring.r * r.pxPerL), name).toBeLessThan(NEAR_PX);
      expect(Math.hypot(r.px - r.ring.px, r.py - r.ring.py) + r.radiusPx, `${name}: whole on the ring's floor`).toBeLessThanOrEqual(r.ring.rPx + NEAR_PX);
    }
    expect(WINDOWS.some((name) => M!.windows[name]!.ring.zoom > ZOOM_NONE), 'a window whose ring stands past no zoom is among them').toBe(true);
  });

  it('WHAT IS NOT SHOWN IS NAMED: the zooms between, a lord\'s wider ring, the field after a ring, the other bodies, the HUD', () => {
    for (const word of ['zooms between', 'lord', 'after a ring', 'other body', 'HUD']) expect(M!.notShown.some((l) => l.includes(word)), word).toBe(true);
  });

  it('the sheets it names lie beside it, a window a sheet, each a JPEG under the proof sheets\' size whose name says a working picture and its true size (read from the file\'s own frame header)', () => {
    expect(PROOF_SHEET_BYTES, 'assets-src/body-common/sheet.py names its limit').toBeGreaterThan(0);
    expect((M!.sheets ?? []).length, 'a window a sheet').toBe(WINDOWS.length);
    for (const name of M!.sheets) {
      const sheet = resolve('assets-src/body-common/proof', name);
      expect(name).toMatch(/^Dusk Knight - .*WORKING PICTURE NOT APPROVED.* - \d+x\d+\.jpg$/);
      expect(existsSync(sheet), name).toBe(true);
      expect(statSync(sheet).size, name).toBeLessThanOrEqual(PROOF_SHEET_BYTES);
      expect(name.endsWith(` - ${jpegSize(readFileSync(sheet))}.jpg`), `${name}: the file is ${jpegSize(readFileSync(sheet))}`).toBe(true);
    }
  });
});
