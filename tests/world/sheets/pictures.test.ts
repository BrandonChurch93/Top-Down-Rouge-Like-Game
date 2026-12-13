// The menus' pictures (OWED O1501 to O1503; pipeline/art/pictures.mjs inside npm run art): single pictures a
// screen of the menus places by name, each at its own size. Held here: the recipe's pictures are whole and
// named once; the knight is the knight's painter's plinth picture, untouched, traced to the originals of the
// keys it was made from; land 1 is the approved key picture, a byte copy; the files are the ones the script
// makes, each of its picture's own size, each marked with the ledger's word of the menus, and the ledger
// counts each with the menus and with no land.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { afterAll, describe, expect, it, vi } from 'vitest';
import { webpSize } from '../../../pipeline/art/items.mjs';
import { LIST, mine } from '../../../pipeline/art/pack.mjs';
import { PICTURES, ROOT, buildPictures, checkPictures, readRecipe, writePictures } from '../../../pipeline/art/pictures.mjs';
import { TILES } from '../../../pipeline/art/tiles.mjs';
import { HOLD_FIELD, MENUS, PACK_FILE, groupOf, holdsOf, landCodes } from '../../../src/app/doorways/picture-memory.mjs';

/**
 * The time limit of every test of this file, a named number of its own (the lead's rule of Dec 4, 1:22 AM MT:
 * at least 60,000 ms for a test that reads a pack, a carried file or decodes pictures). A limit of the
 * machine's time, not an expect of the game.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });
/** The time allowed a test that writes pictures anew, on a machine that also runs the whole set. */
const SLOW_MS = 120_000;

type Picture = { id: string; name: string; picture: string; sha256: string; made?: string; copyOf?: string; from: string[]; lossless: boolean; quality?: number; status: string };
type Sheet = { file: string; name?: string; width: number; height: number; bytes: number; sha256: string; lossy?: number; hold?: string };
type Pack = { packer: string; sheets: Sheet[]; frames: Record<string, { sheet: number; from: string[] }>; originals: Record<string, string>; pictures: Record<string, string>; memoryBytes: number };

const WORK = join(ROOT, 'out/work/pictures-vitest');
const sha = (b: Uint8Array) => createHash('sha256').update(b).digest('hex');
const recipe = JSON.parse(readFileSync(join(ROOT, PICTURES.recipe), 'utf8')) as { pictures: Picture[] };
const pack = JSON.parse(readFileSync(join(ROOT, PICTURES.out, PICTURES.json), 'utf8')) as Pack;
const git = (...args: string[]) => execFileSync('git', args, { cwd: ROOT }).toString().trim();
/** A PNG's width and height by its own header. */
const pngSize = (path: string): [number, number] => { const b = readFileSync(join(ROOT, path)); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
const of = (name: string): Picture => recipe.pictures.find((p) => p.name === name)!;
/** The names the screens ask (the app's builder's lines of Dec 5, 2026, 9:28 and 9:53 AM MT). */
const KNIGHT = 'picture.knight';
const LAND_1 = 'picture.LA1';
/** A pixel in memory: red, green, blue, alpha, a byte each (the ledger's own count). */
const BYTES_A_PIXEL = 4;

afterAll(() => rmSync(WORK, { recursive: true, force: true }));

describe('the menus\' pictures: the recipe', () => {
  it('is whole, and names the knight of the Loadout and land 1, each once, beside the rows the Bestiary\'s script lays in', () => {
    expect(readRecipe().faults).toEqual([]);
    // the Bestiary's rows carry their list as `made` and are held by tests/world/sheets/tiles.test.ts
    const laid = recipe.pictures.filter((p) => p.made === TILES.list);
    expect(recipe.pictures.filter((p) => !laid.includes(p)).map((p) => p.name).sort()).toEqual([LAND_1, KNIGHT].sort());
    expect(new Set(recipe.pictures.map((p) => p.name)).size).toBe(recipe.pictures.length);
    expect(new Set(recipe.pictures.map((p) => p.id)).size).toBe(recipe.pictures.length);
  });

  it('names no file by a land\'s code as a word of its own: the ledger would count it as that land\'s sheet', () => {
    const codes = landCodes() as string[];
    expect(codes.length).toBeGreaterThan(0);
    for (const p of recipe.pictures) expect(groupOf(`assets/${PICTURES.folder}/${p.id}.webp`, codes, MENUS), p.id).toBe(MENUS);
    // the red control: the land's code as the file's name is its land's
    expect(groupOf(`assets/${PICTURES.folder}/${codes[0]}.webp`, codes, MENUS)).toBe(codes[0]);
  });

  it('takes the knight as the knight\'s painter made him: the plinth\'s picture by its own record, traced to the originals of its keys', () => {
    const p = of(KNIGHT);
    const record = JSON.parse(readFileSync(join(ROOT, p.made!), 'utf8')) as { file: string; width: number; height: number; sha256: string; keys: Record<string, string> };
    expect(p.picture).toBe(`${dirname(p.made!)}/${record.file}`);
    expect(p.sha256).toBe(record.sha256);
    expect(sha(readFileSync(join(ROOT, p.picture)))).toBe(record.sha256);
    expect(pngSize(p.picture)).toEqual([record.width, record.height]);
    expect(p.lossless).toBe(true);
    // the keys the record names are the keys of now, and each key is a frame of the shared pack, whose
    // originals (pack.json, `from`) are the ones the recipe traces the picture to
    const common = JSON.parse(readFileSync(join(ROOT, 'public/assets/common', PACK_FILE), 'utf8')) as { frames: Record<string, { from?: string[] }>; originals: Record<string, string> };
    const from = new Set<string>();
    expect(Object.keys(record.keys).length).toBeGreaterThan(0);
    for (const [key, sum] of Object.entries(record.keys)) {
      expect(sha(readFileSync(join(ROOT, key))), key).toBe(sum);
      const frame = common.frames[`${key.split('/')[1]}/${basename(key, '.png')}`];
      expect(frame?.from?.length, key).toBeGreaterThan(0);
      for (const o of frame.from!) from.add(o);
    }
    expect([...p.from].sort()).toEqual([...from].sort());
    for (const o of p.from) expect(pack.originals[o], o).toBe(common.originals[o]);
  });

  it('takes land 1 as the approved key picture, byte for byte (git\'s own sum of each), opaque, and says the quality of its file', () => {
    const p = of(LAND_1);
    expect(p.copyOf).toMatch(/^references\/approved\//);
    expect(p.picture.startsWith(`${PICTURES.part}/original/`)).toBe(true);
    expect(basename(p.picture)).toBe(basename(p.copyOf!));
    // the file on disk by git's own sum of a file, against the approved picture's sum in the tree at hand
    expect(git('hash-object', '--', p.picture)).toBe(git('rev-parse', `HEAD:${p.copyOf}`));
    expect(p.from).toEqual([p.picture]);
    expect(p.lossless).toBe(false);
    expect(pack.sheets.find((s) => s.name === LAND_1)!.lossy).toBe(p.quality);
  });
});

describe('the menus\' pictures: the files of public/assets/pictures/', () => {
  it('are whole by the check of npm run art -- --check', () => {
    const r = checkPictures();
    expect(r.faults).toEqual([]);
    expect(r.files).toBe(recipe.pictures.length);
  });

  it('are one file a picture, named by its id, with its name on its row, of its picture\'s own size: never scaled', () => {
    expect(pack.sheets.map((s) => s.file).sort()).toEqual(recipe.pictures.map((p) => `${p.id}.webp`).sort());
    let memory = 0;
    for (const p of recipe.pictures) {
      const s = pack.sheets.find((x) => x.file === `${p.id}.webp`)!;
      expect(s.name).toBe(p.name);
      const [w, h] = webpSize(readFileSync(join(ROOT, PICTURES.out, s.file)), s.file);
      expect([p.id, w, h]).toEqual([p.id, ...pngSize(p.picture)]);
      expect([s.width, s.height]).toEqual([w, h]);
      memory += w * h * BYTES_A_PIXEL;
    }
    expect(pack.memoryBytes).toBe(memory);
  });

  it('carry the ledger\'s word of the menus, each on its row, and the ledger reads it so', () => {
    expect(PICTURES.hold).toBe(MENUS);
    const read = holdsOf(join(ROOT, 'public')) as Map<string, string>;
    for (const s of pack.sheets) {
      expect((s as Record<string, unknown>)[HOLD_FIELD], s.file).toBe(MENUS);
      expect(read.get(`assets/${PICTURES.folder}/${s.file}`), s.file).toBe(MENUS);
    }
  });

  it('lie in a folder the pack leaves alone, in the shape npm run marks reads', () => {
    expect(mine(join(ROOT, PICTURES.out))).toBe(false);
    for (const p of recipe.pictures) {
      const f = pack.frames[`${p.id}/whole`];
      expect(pack.sheets[f.sheet].file).toBe(`${p.id}.webp`);
      expect(f.from).toEqual(p.from);
      for (const o of f.from) expect(pack.originals[o], o).toBe(sha(readFileSync(join(ROOT, o))));
    }
  });

  it('have no size a sheet of a pack has: the played check tells a land\'s sheets by their sizes', () => {
    const sizes = new Set<string>();
    for (const name of (JSON.parse(readFileSync(join(ROOT, LIST), 'utf8')) as { packs: string[] }).packs) {
      const json = JSON.parse(readFileSync(join(ROOT, 'public/assets', name, PACK_FILE), 'utf8')) as { sheets: { width: number; height: number }[] };
      for (const s of json.sheets) sizes.add(`${s.width}x${s.height}`);
    }
    expect(sizes.size).toBeGreaterThan(0);
    for (const s of pack.sheets) expect(sizes.has(`${s.width}x${s.height}`), s.file).toBe(false);
  });

  it('are the files the script makes, and the check names a file, a row, the recipe or a picture that moves (the red controls)', () => {
    rmSync(WORK, { recursive: true, force: true });
    const root = join(WORK, 'root');
    const copy = (path: string) => { mkdirSync(dirname(join(root, path)), { recursive: true }); cpSync(join(ROOT, path), join(root, path)); };
    copy(PICTURES.recipe);
    for (const p of recipe.pictures) { copy(p.picture); for (const o of p.from) copy(o); }
    const out = join(root, PICTURES.out);
    const built = buildPictures(root);
    expect(built.faults).toEqual([]);
    writePictures(out, built);
    expect(checkPictures({ root, out }).faults).toEqual([]);
    // the same recipe and pictures give the same bytes, and they are the game's own files
    const again = buildPictures(root);
    for (const [file, bytes] of built.files) {
      expect(sha(again.files.get(file)!)).toBe(sha(bytes));
      expect(sha(readFileSync(join(ROOT, PICTURES.out, file)))).toBe(sha(bytes));
    }
    const faults = () => checkPictures({ root, out }).faults.join('\n');
    // a stray file
    writeFileSync(join(out, 'stray.webp'), 'x');
    expect(faults()).toMatch(/stray\.webp is not named by pack\.json/);
    rmSync(join(out, 'stray.webp'));
    // a file changed by hand
    const file = join(out, `${recipe.pictures[0].id}.webp`);
    const kept = readFileSync(file);
    writeFileSync(file, Buffer.concat([kept, Buffer.from([0])]));
    expect(faults()).toMatch(/is not the file pack\.json names/);
    writeFileSync(file, kept);
    // a row that lost its word, and a row that lost its name
    const json = readFileSync(join(out, PICTURES.json), 'utf8');
    const rows = JSON.parse(json) as { sheets: Record<string, unknown>[] };
    delete rows.sheets[0][HOLD_FIELD];
    delete rows.sheets[1][PICTURES.nameField];
    writeFileSync(join(out, PICTURES.json), JSON.stringify(rows));
    expect(faults()).toMatch(new RegExp(`${String(rows.sheets[0].file)}: its row carries ${HOLD_FIELD} null`));
    expect(faults()).toMatch(new RegExp(`${String(rows.sheets[1].file)}: its row carries the name null`));
    writeFileSync(join(out, PICTURES.json), json);
    expect(faults()).toBe('');
    // the recipe changed after the files were made
    const text = readFileSync(join(root, PICTURES.recipe), 'utf8');
    writeFileSync(join(root, PICTURES.recipe), `${text}\n`);
    expect(faults()).toMatch(/the recipe has changed since the files were made/);
    writeFileSync(join(root, PICTURES.recipe), text);
    // a picture made anew without the recipe's word: the check and the script both say so, and nothing is written
    const picture = join(root, recipe.pictures[0].picture);
    writeFileSync(picture, Buffer.concat([readFileSync(picture), Buffer.from([0])]));
    expect(faults()).toMatch(/is not the picture the recipe names/);
    const late = buildPictures(root);
    expect(late.faults.join('\n')).toMatch(/is not the picture the recipe names/);
    expect(late.files.has(`${recipe.pictures[0].id}.webp`)).toBe(false);
  }, SLOW_MS);

  it('refuses a lossy file of a picture with a clear ground: the colour at an edge would wash out', () => {
    const root = join(WORK, 'clear');
    rmSync(root, { recursive: true, force: true });
    const knight = of(KNIGHT);
    const copy = (path: string) => { mkdirSync(dirname(join(root, path)), { recursive: true }); cpSync(join(ROOT, path), join(root, path)); };
    copy(knight.picture);
    for (const o of knight.from) copy(o);
    mkdirSync(dirname(join(root, PICTURES.recipe)), { recursive: true });
    writeFileSync(join(root, PICTURES.recipe), JSON.stringify({ ...recipe, pictures: [{ ...knight, lossless: false, quality: of(LAND_1).quality }] }));
    const built = buildPictures(root);
    expect(built.faults.join('\n')).toMatch(/are not opaque/);
    expect(built.files.size).toBe(0);
  }, SLOW_MS);
});
