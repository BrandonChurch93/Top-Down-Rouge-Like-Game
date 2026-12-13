// The Bestiary's pictures of the bodies (OWED O1722; pipeline/art/tiles.mjs): one picture a body of Land 1, cut
// from a frame of the body's own part, a row of the menus' recipe each (the lead's wsb223 and wsb224 of Dec 12,
// 2026, 7:33 and 7:39 PM MT). Held here, on the tree as it stands: the pictures and their rows are the ones the
// script makes today; every body the screen names that a part of the list's packs paints has its row, under the
// name the app asks (src/ui/menu-pictures.ts: `picture.<id>`, the tail of a larger cut taken off); no file's
// name reads as a land's own sheet to the ledger; a picture is its frame's own pixels cut to the body's bounds,
// or that scaled down to stand whole in the largest box a file of the screen lays a picture whole in, and never
// scaled up; each is written as the items are and held by the menus.
// No number of the game is typed: the ids, the boxes and the sizes are read from the composed files, the parts
// and the rules; the numbers of the two small clauses at the end are the test's own.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { alphaBox, crop } from '../../../pipeline/art/lib/image.mjs';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { PICTURES, buildPictures } from '../../../pipeline/art/pictures.mjs';
import { ROOT, TILES, askedOf, checkTiles, fileOf, partsOf, readList, scaleOf } from '../../../pipeline/art/tiles.mjs';
import { HOLD_FIELD, MENUS, groupOf, landCodes } from '../../../src/app/doorways/picture-memory.mjs';

/**
 * The time limit of every test of this file, a named number of its own (the lead's rule of Dec 4, 1:22 AM MT:
 * at least 60,000 ms for a test that decodes pictures). A limit of the machine's time, not an expect of the game.
 */
const FILE_LIMIT_MS = 120_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

type Img = { width: number; height: number; data: Uint8Array };
type Row = { id: string; name: string; picture: string; sha256: string; made?: string; from: string[]; lossless: boolean; quality?: number; method?: number; status: string };
type Fact = { id: string; file: string; part: string; frame: string; source: string; body: [number, number]; width: number; height: number; scaled: boolean; memory: number };
type List = { screen: string; packs: string[]; sets: string[]; picks: Record<string, { part: string; frame: string }>; written: string; status: string };

const json = <T>(path: string): T => JSON.parse(readFileSync(join(ROOT, path), 'utf8')) as T;
const { list } = readList() as { list: List; faults: string[] };
const checked = checkTiles() as { faults: string[]; built: { rows: Row[]; facts: Fact[]; files: Map<string, Buffer> } };
const recipe = json<{ pictures: Row[] }>(TILES.recipe);
const mine = recipe.pictures.filter((p) => p.made === TILES.list);
const asked = askedOf(ROOT, list.screen) as { ids: Set<string>; boxes: [number, number][]; faults: string[] };

describe('the Bestiary\'s pictures of the bodies: made by the script, of the tree as it stands', () => {
  it('the pictures and their rows of the recipe are the ones the script makes today, and nothing else lies in their folder', () => {
    expect(checked.faults).toEqual([]);
    expect(checked.built.rows.length).toBeGreaterThan(0);
    expect(mine).toEqual([...checked.built.rows].sort((a, b) => (a.id < b.id ? -1 : 1)));
    expect(readdirSync(join(ROOT, TILES.out)).sort()).toEqual(mine.map((p) => `${p.id}.png`).sort());
  });

  it('every body the screen names that a part of the list\'s packs paints, and every pick, has one row under the name the app asks', () => {
    const { byLook } = partsOf(ROOT, list.packs) as { byLook: Map<string, unknown> };
    const bodies = [...asked.ids].filter((id) => byLook.has(id) || Object.hasOwn(list.picks, id)).sort();
    expect(bodies.length).toBeGreaterThan(Object.keys(list.picks).length);
    expect(mine.map((p) => p.name).sort()).toEqual(bodies.map((id) => `${TILES.row}${id}`).sort());
    // every pick is a picture the screen names, and the lord's two further phases are among the rows (wsb224)
    for (const id of Object.keys(list.picks)) expect(asked.ids.has(id), id).toBe(true);
    // a body of another pack has no row: the hold by screen stays owed for the other lands (wsb223)
    const others = [...asked.ids].filter((id) => !bodies.includes(id));
    expect(others.length).toBeGreaterThan(0);
    for (const id of others) expect(mine.some((p) => p.name === `${TILES.row}${id}`), id).toBe(false);
  });

  it('no file\'s name reads as a land\'s own sheet to the ledger, and the id stands on the row\'s name alone', () => {
    const codes = landCodes() as string[];
    for (const p of mine) {
      expect(groupOf(`assets/${PICTURES.folder}/${p.id}.webp`, codes, MENUS), p.id).toBe(MENUS);
      expect(p.id, p.name).toBe(fileOf(p.name.slice(TILES.row.length)));
      expect(p.picture).toBe(`${TILES.out}/${p.id}.png`);
    }
    // the same file under the id's own words would be a land's: the rule is not idle
    const first = mine[0].name.slice(TILES.row.length);
    expect(codes).toContain(groupOf(`assets/${PICTURES.folder}/${first}.webp`, codes, MENUS));
  });

  it('a picture is its frame\'s own pixels cut to the body\'s bounds, or that scaled down to the largest box; never scaled up', () => {
    expect(asked.boxes.length).toBeGreaterThan(0);
    let own = 0;
    for (const f of checked.built.facts) {
      const frame = decodePng(readFileSync(join(ROOT, f.source)), f.source) as Img;
      const box = alphaBox(frame) as [number, number, number, number];
      const [w, h] = [box[2] - box[0], box[3] - box[1]];
      expect(f.body, f.id).toEqual([w, h]);
      const made = decodePng(readFileSync(join(ROOT, `${TILES.out}/${f.file}.png`)), f.file) as Img;
      expect([made.width, made.height], f.id).toEqual([f.width, f.height]);
      expect(f.width <= w && f.height <= h, `${f.id} is not scaled up`).toBe(true);
      // it stands whole in a box of the screen, and no box of the screen draws it larger than it is
      expect(asked.boxes.some(([bw, bh]) => f.width <= bw && f.height <= bh) || !f.scaled, f.id).toBe(true);
      const most = scaleOf(w, h, asked.boxes);
      expect([f.width, f.height], f.id).toEqual([Math.max(1, Math.round(w * most)), Math.max(1, Math.round(h * most))]);
      expect(f.scaled, f.id).toBe(most !== 1);
      if (!f.scaled) {
        own += 1;
        const cut = crop(frame, box[0], box[1], box[2], box[3]) as Img;
        // the frame's own pixels: every px that shows is the frame's, byte for byte (colour under a clear px is not held)
        let differ = 0;
        for (let i = 0; i < cut.data.length; i += 4) if (cut.data[i + 3] !== made.data[i + 3] || (cut.data[i + 3] !== 0 && (cut.data[i] !== made.data[i] || cut.data[i + 1] !== made.data[i + 1] || cut.data[i + 2] !== made.data[i + 2]))) differ += 1;
        expect(differ, f.id).toBe(0);
      }
    }
    expect(own).toBeGreaterThan(0);
  });

  it('each row is written as the items are, traced to its frame\'s originals, a working look, and the menus hold it', () => {
    const quality = json<{ quality: { webp: number; method: number } }>(list.written).quality;
    for (const p of mine) {
      expect(p, p.id).toMatchObject({ lossless: false, quality: quality.webp, method: quality.method, status: list.status });
      expect(p.from.length, p.id).toBeGreaterThan(0);
      for (const o of p.from) expect(o.startsWith(`${TILES.parts}/`), o).toBe(true);
    }
    expect(list.status).toContain('not approved');
    // the menus' pack as it would be made of this recipe: every row of mine is there, held by the menus
    const built = buildPictures() as { faults: string[]; json: { sheets: { file: string; name: string; width: number; height: number; [k: string]: unknown }[] } };
    expect(built.faults).toEqual([]);
    for (const f of checked.built.facts) {
      const row = built.json.sheets.find((s) => s.name === `${TILES.row}${f.id}`)!;
      expect(row, f.id).toMatchObject({ file: `${f.file}.webp`, width: f.width, height: f.height, [HOLD_FIELD]: MENUS, lossy: quality.webp, method: quality.method });
    }
  });

  it('a body the game lays of layers is shown by a whole key: the list picks it, and the pick is no key a layer is laid over or under', () => {
    // FOUND Dec 12, 2026, 8:38 PM MT on the proof sheet of the 24 files: the Fox Plunder-Rider's first key of the
    // walk is the boar alone, no fox on it (src/world/bodies/big/fox.ts: "the boar's eight keys of the gallop under,
    // a rider key over them"), and the Quarrelmaster's is the body with "no bow and no arms"
    // (assets-src/body-la1-brigand-quarrelmaster/layers.json, `why`).
    // The game's own books of the layered bodies: the keys a layer is laid over, the mount's keys and the rider's.
    const layers = json<{ parts: Record<string, { keys: Record<string, unknown> }> }>('src/world/bodies/big/layers.json').parts;
    const saddles = json<{ parts: Record<string, { ride: string[]; down: Record<string, unknown> }> }>('src/world/bodies/big/saddles.json').parts;
    const bare = new Map<string, Set<string>>();
    for (const [part, book] of Object.entries(layers)) bare.set(part, new Set(Object.keys(book.keys)));
    for (const [part, book] of Object.entries(saddles)) bare.set(part, new Set([...(bare.get(part) ?? []), ...book.ride, ...Object.keys(book.down)]));
    const layered = checked.built.facts.filter((f) => bare.has(f.part));
    // the red control: the books name bodies of this list, and keys of theirs
    expect(layered.length).toBeGreaterThan(0);
    for (const keys of bare.values()) expect(keys.size).toBeGreaterThan(0);
    for (const f of layered) {
      expect(Object.hasOwn(list.picks, f.id), `${f.id} of ${f.part}, painted in layers, is picked by the list`).toBe(true);
      expect(bare.get(f.part)!.has(f.frame), `${f.id}: ${f.frame} is a key the game lays a layer over or under`).toBe(false);
    }
    // and a part that carries a layers' book of its own is in the game's books: the script's rule reads that file
    const { byLook } = partsOf(ROOT, list.packs) as { byLook: Map<string, { part: string }> };
    for (const { part } of byLook.values()) expect(bare.has(part), part).toBe(readdirSync(join(ROOT, TILES.parts, part)).includes(TILES.layers));
  });
});

describe('the rules of a picture\'s size and of its file\'s name, on the test\'s own numbers', () => {
  it('a body is scaled to the box that draws it largest, its shape kept, and never over its own pixels', () => {
    // 100 by 50 into 40 by 40 stands at 0.4; into 60 by 10 at 0.2; the larger of the two is taken
    expect(scaleOf(100, 50, [[40, 40], [60, 10]])).toBe(0.4);
    // a tall box draws a tall body larger than a wide one does
    expect(scaleOf(50, 100, [[80, 40], [30, 90]])).toBe(0.6);
    // a box larger than the body leaves it as it is
    expect(scaleOf(100, 50, [[400, 300]])).toBe(1);
    expect(scaleOf(100, 50, [[100, 50]])).toBe(1);
  });

  it('a land\'s code in an id is written out in the file\'s name, and every other word is kept', () => {
    expect(fileOf('enemy_la1_boar_raider')).toBe('enemy_land1_boar_raider');
    expect(fileOf('enemy_la1_castellan_vane.phase2')).toBe('enemy_land1_castellan_vane_phase2');
    expect(fileOf('enemy_LA8_dawn_lancer')).toBe('enemy_land8_dawn_lancer');
    // a word that only begins as a code is no code
    expect(fileOf('enemy_la1x_lark')).toBe('enemy_la1x_lark');
    expect(fileOf('knight')).toBe('knight');
  });
});
