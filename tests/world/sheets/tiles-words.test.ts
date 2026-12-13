// The Bestiary's pictures of the bodies (pipeline/art/tiles.mjs), held where the LIST, the SCREEN, a PART, a FRAME
// or the FOLDER is not what the script needs: every such case must end in a word that names the fault, and never
// in a picture written wrong or a check that says all is well.
// tests/world/sheets/tiles.test.ts holds the game's own pictures; here the screen, its windows, the parts, the
// list and the recipe are made by the test in a scratch root, small enough that each answer is worked out by
// hand beside it.
// No number of the game is typed: the sizes, the boxes, the pixels of a unit and the quality are the test's own.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { blank } from '../../../pipeline/art/lib/image.mjs';
import { decodePng, encodePng } from '../../../pipeline/art/lib/png.mjs';
import { ROOT, TILES, buildTiles, checkTiles, writeTiles } from '../../../pipeline/art/tiles.mjs';

/**
 * The test's own folder. MADE AS `beforeAll` BEGINS, NOT AS THE FILE IS READ: where no clause of a file runs (a
 * filter passes every one over) the runner runs no hook of the file, and a folder made as the file is read is
 * left behind (MEASURED Dec 13, 2026 on this file under a filter no clause answers: one folder more in the
 * temp folder after the ride; made here, none).
 */
let WORK = '';
beforeAll(() => { WORK = mkdtempSync(join(tmpdir(), 'dusk-knight-tiles-words-')); });
afterAll(() => { if (WORK !== '') rmSync(WORK, { recursive: true, force: true }); });
const sha = (bytes: Uint8Array | string): string => createHash('sha256').update(bytes).digest('hex');

type Img = { width: number; height: number; data: Uint8Array };
/** A frame of 64 by 48 with a body of `w` by `h` px at (5, 7): every px of the body opaque, its colour by its place. */
const frameOf = (w: number, h: number): Buffer => {
  const img = blank(64, 48) as Img;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) img.data.set([10 + x, 20 + y, 30, 255], ((y + 7) * 64 + x + 5) * 4);
  return encodePng(img) as Buffer;
};
const EMPTY = encodePng(blank(8, 8)) as Buffer;

const SCREEN = 'src/ui/layouts/made';
const WRITTEN = 'assets-src/made-items/recipe.json';
const QUALITY = { webp: 70, method: 4 };
/** The windows: one px a unit, and two. `wide_phone` is told from `phone` by the longer name. */
const RULES = { shapes: { desk: { px_per_pt: 1 }, phone: { px_per_pt: 2 }, wide_phone: { px_per_pt: 3 } } };
const pic = (id: string, w: number, h: number, fit = 'contain'): object => ({ name: `the picture of ${id}`, box: [1, 2, w, h], picture: `art/cache/${id}.webp`, fit });
/**
 * The screen as the test composes it. The boxes a picture is laid whole in, in px: 10 by 10 (desk), 30 by 10
 * (15 by 5 units of the phone), 12 by 30 (4 by 10 units of the wide phone); the painting's box fills and is none.
 */
const FILES: Record<string, object> = {
  'grid_desk.json': { children: [pic('enemy_made_ram', 10, 10), pic('enemy_made_owl', 10, 10), pic('enemy_other_cat', 10, 10), { children: [pic('MADE_2560', 500, 400, 'cover')] }] },
  'grid_phone.json': { children: [pic('enemy_made_ram_1280', 15, 5), pic('enemy_made_owl.phase2', 15, 5)] },
  'entry_wide_phone_t150.json': { children: [pic('enemy_made_ram', 4, 10)] },
};
const part = (name: string, pack: string, look: string, sets: Record<string, string[]>, frames: string[], more: object[] = []): object => ({
  part: name, pack, looks: [...more, { kind: 'enemy', look, form: 'regular', sets }],
  frames: frames.map((f) => ({ name: f, file: `baked/${f}.png`, from: 'original/key.png' })),
});
const LIST = {
  screen: SCREEN, packs: ['made'], sets: ['idle', 'move'],
  picks: { 'enemy_made_owl.phase2': { part: 'body-made-owl', frame: 'p2-rest-1', why: 'the test\'s pick' } },
  written: WRITTEN, status: 'made by a test, not approved',
};
/** A row of another maker, which the script leaves as it is. */
const OTHER = { id: 'knight', name: 'picture.knight', picture: 'assets-src/made/knight.png', sha256: sha('knight'), from: ['references/made/first.txt'], lossless: true, status: 'made by a test' };

type Change = { list?: unknown; files?: Record<string, object | undefined>; lay?: Record<string, Uint8Array | string | undefined>; rules?: object; held?: object };
let made = 0;
/**
 * A scratch root. The ram: 40 by 20 px, `idle` and `move`; its elite part carries the same look and follows it by
 * name. The owl: 8 by 6 px, `move` alone, and a second phase by the pick. The cat is a body of another pack.
 */
const rootOf = (change: Change = {}): string => {
  const root = join(WORK, `root-${made += 1}`);
  const lay = (path: string, bytes: Uint8Array | string): void => { mkdirSync(dirname(join(root, path)), { recursive: true }); writeFileSync(join(root, path), bytes); };
  const laid: Record<string, Uint8Array | string | undefined> = {
    [TILES.rules]: JSON.stringify(change.rules ?? RULES),
    [WRITTEN]: JSON.stringify({ quality: QUALITY }),
    [TILES.recipe]: `${JSON.stringify({ part: 'pictures', pictures: [OTHER] }, null, 1)}\n`,
    'assets-src/body-made-ram/part.json': JSON.stringify(part('body-made-ram', 'made', 'enemy_made_ram', { move: ['move-1'], idle: ['idle-1', 'idle-2'] }, ['idle-1', 'idle-2', 'move-1'])),
    'assets-src/body-made-ram/baked/idle-1.png': frameOf(40, 20),
    'assets-src/body-made-ram/baked/idle-2.png': frameOf(6, 4),
    'assets-src/body-made-ram/original/key.png': 'the ram\'s original',
    'assets-src/body-made-ram-elite/part.json': JSON.stringify(part('body-made-ram-elite', 'made', 'enemy_made_ram', { idle: ['idle-1'] }, ['idle-1'])),
    'assets-src/body-made-ram-elite/baked/idle-1.png': frameOf(30, 30),
    'assets-src/body-made-ram-elite/original/key.png': 'the elite ram\'s original',
    // the owl's part also carries the ram's name as a look that is no body's: it is not the ram's part
    'assets-src/body-made-owl/part.json': JSON.stringify(part('body-made-owl', 'made', 'enemy_made_owl', { move: ['move-1'] }, ['move-1', 'p2-rest-1'], [{ kind: 'missile', look: 'enemy_made_ram', form: 'regular', sets: { idle: ['move-1'] } }])),
    'assets-src/body-made-owl/baked/move-1.png': frameOf(8, 6),
    'assets-src/body-made-owl/baked/p2-rest-1.png': frameOf(9, 30),
    'assets-src/body-made-owl/original/key.png': 'the owl\'s original',
    'assets-src/body-other-cat/part.json': JSON.stringify(part('body-other-cat', 'other', 'enemy_other_cat', { idle: ['idle-1'] }, ['idle-1'])),
    'assets-src/body-other-cat/baked/idle-1.png': frameOf(5, 5),
    'assets-src/no-part/readme.txt': 'a folder with no manifest is no part',
    ...(change.held ? { [TILES.passed]: JSON.stringify(change.held) } : {}),
    ...(change.list === undefined ? { [TILES.list]: JSON.stringify(LIST) } : change.list === null ? {} : { [TILES.list]: typeof change.list === 'string' ? change.list : JSON.stringify(change.list) }),
    ...change.lay,
  };
  mkdirSync(join(root, SCREEN), { recursive: true });
  for (const [name, file] of Object.entries({ ...FILES, ...change.files })) if (file !== undefined) lay(`${SCREEN}/${name}`, JSON.stringify(file));
  for (const [path, bytes] of Object.entries(laid)) if (bytes !== undefined) lay(path, bytes);
  return root;
};
type Row = { id: string; name: string; picture: string; sha256: string; made: string; from: string[]; lossless: boolean; quality: number; method: number; status: string; what: string };
type Fact = { id: string; file: string; part: string; frame: string; source: string; body: number[]; width: number; height: number; scaled: boolean; memory: number };
type Built = { faults: string[]; rows: Row[]; files: Map<string, Buffer>; facts: Fact[] };
const build = (change: Change = {}): Built => buildTiles(rootOf(change)) as Built;
const faultsOf = (change: Change): string[] => {
  const built = build(change);
  expect(built.files.size, 'a fault makes no picture of the faulty body').toBeLessThan(3);
  return built.faults;
};
const listWord = (t: string): string => `${TILES.list}: ${t}`;

describe('the pictures made of a small screen, each answer worked out by hand', () => {
  it('one picture a body of the list\'s packs: the first part by name, the first frame of the first set, the pick\'s frame; scaled to the largest box and never up', () => {
    const built = build();
    expect(built.faults).toEqual([]);
    // the ram of 40 by 20: whole in 10 by 10 at 0.25, in 30 by 10 at 0.5, in 12 by 30 at 0.3: the most, 0.5
    // the owl of 8 by 6 stands whole in 30 by 10 at its own size; its second phase of 9 by 30 in 12 by 30 too
    expect(built.facts).toEqual([
      { id: 'enemy_made_owl', file: 'enemy_made_owl', part: 'body-made-owl', frame: 'move-1', source: 'assets-src/body-made-owl/baked/move-1.png', body: [8, 6], width: 8, height: 6, scaled: false, memory: 8 * 6 * 4 },
      { id: 'enemy_made_owl.phase2', file: 'enemy_made_owl_phase2', part: 'body-made-owl', frame: 'p2-rest-1', source: 'assets-src/body-made-owl/baked/p2-rest-1.png', body: [9, 30], width: 9, height: 30, scaled: false, memory: 9 * 30 * 4 },
      { id: 'enemy_made_ram', file: 'enemy_made_ram', part: 'body-made-ram', frame: 'idle-1', source: 'assets-src/body-made-ram/baked/idle-1.png', body: [40, 20], width: 20, height: 10, scaled: true, memory: 20 * 10 * 4 },
    ]);
    expect(built.rows.map((r) => [r.id, r.name, r.picture])).toEqual([
      ['enemy_made_owl', 'picture.enemy_made_owl', `${TILES.out}/enemy_made_owl.png`],
      ['enemy_made_owl_phase2', 'picture.enemy_made_owl.phase2', `${TILES.out}/enemy_made_owl_phase2.png`],
      ['enemy_made_ram', 'picture.enemy_made_ram', `${TILES.out}/enemy_made_ram.png`],
    ]);
    for (const r of built.rows) {
      expect(r).toMatchObject({ made: TILES.list, lossless: false, quality: QUALITY.webp, method: QUALITY.method, status: LIST.status, sha256: sha(built.files.get(r.picture)!) });
      expect(r.what).toContain('made by pipeline/art/tiles.mjs, never by hand');
    }
    expect(built.rows[0].from).toEqual(['assets-src/body-made-owl/original/key.png']);
    expect(built.rows[0].what).toContain('its own pixels untouched');
    expect(built.rows[2].what).toContain('scaled from 40 by 20');
    // the owl's picture is the frame's body, px for px
    const owl = decodePng(built.files.get(`${TILES.out}/enemy_made_owl.png`)!, 'owl') as Img;
    expect([owl.width, owl.height]).toEqual([8, 6]);
    expect(Array.from(owl.data.subarray(0, 8))).toEqual([10, 20, 30, 255, 11, 20, 30, 255]);
    expect(Array.from(owl.data.subarray((5 * 8 + 7) * 4))).toEqual([17, 25, 30, 255]);
  });

  it('a body the screen names by a larger cut alone has its row under the plain name', () => {
    const built = build({ files: { 'grid_desk.json': { children: [pic('enemy_made_owl', 10, 10)] }, 'entry_wide_phone_t150.json': undefined } });
    expect(built.faults).toEqual([]);
    // the ram of 40 by 20, named `enemy_made_ram_1280` alone: whole in 30 by 10 at 0.5
    expect(built.rows.map((r) => r.name)).toEqual(['picture.enemy_made_owl', 'picture.enemy_made_owl.phase2', 'picture.enemy_made_ram']);
    expect(built.facts.find((f) => f.id === 'enemy_made_ram')).toMatchObject({ width: 20, height: 10 });
  });

  it('a part the pack passes by is no part: the next by name that carries the look is cut', () => {
    const built = build({ held: { passed: [{ part: 'body-made-ram', why: 'the test\'s' }] } });
    expect(built.faults).toEqual([]);
    // the elite ram of 30 by 30: whole in 12 by 30 at 0.4, in 10 by 10 and 30 by 10 at a third: 12 by 12
    expect(built.facts.find((f) => f.id === 'enemy_made_ram')).toMatchObject({ part: 'body-made-ram-elite', body: [30, 30], width: 12, height: 12, scaled: true });
  });

  it('written, the pictures and their rows stand beside the other makers\' rows and the check says whole; a second writing changes nothing', () => {
    const root = rootOf();
    expect((writeTiles(root) as Built).faults).toEqual([]);
    const text = readFileSync(join(root, TILES.recipe), 'utf8');
    const recipe = JSON.parse(text) as { part: string; pictures: { id: string }[] };
    expect(recipe.part).toBe('pictures');
    expect(recipe.pictures.map((p) => p.id)).toEqual(['knight', 'enemy_made_owl', 'enemy_made_owl_phase2', 'enemy_made_ram']);
    expect(recipe.pictures[0]).toEqual(OTHER);
    expect(text).toBe(`${JSON.stringify(recipe, null, 1)}\n`);
    expect((checkTiles(root) as { faults: string[] }).faults).toEqual([]);
    expect((writeTiles(root) as Built).faults).toEqual([]);
    expect(readFileSync(join(root, TILES.recipe), 'utf8')).toBe(text);
  });
});

describe('the check: a word for each thing that is not as made', () => {
  it('before a writing every picture is named as not there, and the recipe\'s rows as not made', () => {
    const { faults } = checkTiles(rootOf()) as { faults: string[] };
    expect(faults).toEqual([
      `${TILES.out}/enemy_made_owl.png is not there; run node pipeline/art/tiles.mjs --write`,
      `${TILES.out}/enemy_made_owl_phase2.png is not there; run node pipeline/art/tiles.mjs --write`,
      `${TILES.out}/enemy_made_ram.png is not there; run node pipeline/art/tiles.mjs --write`,
      `${TILES.recipe}: its rows made by ${TILES.list} are not the ones made today; run node pipeline/art/tiles.mjs --write, then npm run art`,
    ]);
  });

  it('a frame painted anew, a picture of no body and a row turned by hand are each named', () => {
    const root = rootOf();
    writeTiles(root);
    writeFileSync(join(root, 'assets-src/body-made-owl/baked/move-1.png'), frameOf(7, 6));
    writeFileSync(join(root, TILES.out, 'stray.png'), EMPTY);
    expect((checkTiles(root) as { faults: string[] }).faults).toEqual([
      `${TILES.out}/enemy_made_owl.png is not the picture made of its part today; run node pipeline/art/tiles.mjs --write, then npm run art`,
      `${TILES.out}/stray.png is a picture of no body of the list (the folder is written by the script alone)`,
      `${TILES.recipe}: its rows made by ${TILES.list} are not the ones made today; run node pipeline/art/tiles.mjs --write, then npm run art`,
    ]);
    const again = rootOf();
    writeTiles(again);
    const recipe = JSON.parse(readFileSync(join(again, TILES.recipe), 'utf8')) as { pictures: { status: string }[] };
    recipe.pictures[1].status = 'approved';
    writeFileSync(join(again, TILES.recipe), `${JSON.stringify(recipe, null, 1)}\n`);
    expect((checkTiles(again) as { faults: string[] }).faults).toEqual([`${TILES.recipe}: its rows made by ${TILES.list} are not the ones made today; run node pipeline/art/tiles.mjs --write, then npm run art`]);
    writeFileSync(join(again, TILES.recipe), 'no json');
    expect((checkTiles(again) as { faults: string[] }).faults[0].startsWith(`${TILES.recipe}: `)).toBe(true);
  });

  it('with a fault nothing is written', () => {
    const root = rootOf({ list: { ...LIST, sets: [] } });
    expect((writeTiles(root) as Built).faults).toEqual([listWord('`sets` names no set a standing body is looked for in')]);
    expect(existsSync(join(root, TILES.out))).toBe(false);
    expect(JSON.parse(readFileSync(join(root, TILES.recipe), 'utf8'))).toEqual({ part: 'pictures', pictures: [OTHER] });
  });
});

describe('the list held to its form: a word for each thing it lacks', () => {
  it('no list, a list that is no JSON and one that is no { }', () => {
    expect(faultsOf({ list: null })[0].startsWith(`${TILES.list}: `)).toBe(true);
    expect(faultsOf({ list: 'no json' })[0].startsWith(`${TILES.list}: `)).toBe(true);
    const form = listWord('holds no list (a { } with `screen`, `packs`, `sets`, `picks`, `written`, `status`)');
    expect(faultsOf({ list: [] })).toEqual([form]);
    expect(faultsOf({ list: 'null' })).toEqual([form]);
  });

  it('each field that says nothing, and a folder or a recipe that is not there', () => {
    expect(faultsOf({ list: { ...LIST, screen: '' } })).toEqual([listWord('`screen` names no folder of composed files')]);
    expect(faultsOf({ list: { ...LIST, screen: 'src/ui/layouts/none' } })).toEqual([listWord('`screen` src/ui/layouts/none is not there')]);
    expect(faultsOf({ list: { ...LIST, packs: [] } })).toEqual([listWord('`packs` names no pack whose bodies are cut')]);
    expect(faultsOf({ list: { ...LIST, packs: ['made', ''] } })).toEqual([listWord('`packs` names no pack whose bodies are cut')]);
    expect(faultsOf({ list: { ...LIST, sets: 'idle' } })).toEqual([listWord('`sets` names no set a standing body is looked for in')]);
    expect(faultsOf({ list: { ...LIST, picks: [] } })).toEqual([listWord('`picks` is no { } of an id and its { part, frame }')]);
    expect(faultsOf({ list: { ...LIST, picks: { a: { part: 'body-made-owl', frame: 'move-1' }, b: null, c: { part: 'p', frame: '', why: 'w' } } } })).toEqual(['a', 'b', 'c'].map((id) => listWord(`the pick of ${id} needs \`part\`, \`frame\` and \`why\``)));
    expect(faultsOf({ list: { ...LIST, written: undefined } })).toEqual([listWord('`written` names no recipe whose `quality` the files are written by')]);
    expect(faultsOf({ list: { ...LIST, written: 'assets-src/none.json' } })).toEqual([listWord('`written` assets-src/none.json is not there')]);
    expect(faultsOf({ list: { ...LIST, status: '' } })).toEqual([listWord('`status` says nothing')]);
  });
});

describe('the screen, a part and a frame that are not what the script needs', () => {
  it('a file of no window, a picture laid in no box, and a screen that lays no picture whole', () => {
    expect(faultsOf({ files: { 'grid_tablet.json': {} } })).toEqual([`${SCREEN}/grid_tablet.json: its window has no \`px_per_pt\` in ${TILES.rules}`]);
    expect(faultsOf({ rules: { shapes: { desk: { px_per_pt: 1 }, phone: {}, wide_phone: { px_per_pt: 3 } } } })).toEqual([`${SCREEN}/grid_phone.json: its window has no \`px_per_pt\` in ${TILES.rules}`]);
    for (const none of [0, -1, 'two']) expect(faultsOf({ rules: { shapes: { desk: { px_per_pt: 1 }, phone: { px_per_pt: none }, wide_phone: { px_per_pt: 3 } } } }), String(none)).toEqual([`${SCREEN}/grid_phone.json: its window has no \`px_per_pt\` in ${TILES.rules}`]);
    expect(faultsOf({ files: { 'more_desk.json': { children: [{ picture: 'art/cache/enemy_made_ram.webp', fit: 'contain' }, { picture: 'art/cache/enemy_made_owl.webp', box: [0, 0, 0, 4] }] } } })).toEqual([
      `${SCREEN}/more_desk.json: the picture enemy_made_ram is laid in no box`,
      `${SCREEN}/more_desk.json: the picture enemy_made_owl is laid in no box`,
    ]);
    const fills = (name: string): object => pic(name, 10, 10, 'cover');
    expect(faultsOf({ files: { 'grid_desk.json': { children: [fills('enemy_made_ram'), fills('enemy_made_owl'), fills('enemy_made_owl.phase2')] }, 'grid_phone.json': undefined, 'entry_wide_phone_t150.json': undefined } })).toEqual([`${SCREEN}: no file lays a picture whole into a box`]);
  });

  it('a picture that is no picture of the planning\'s cache is not read', () => {
    const built = build({ files: { 'more_desk.json': { children: [{ picture: 'kit/enemy_made_ram.webp', box: [0, 0, 900, 900], fit: 'contain' }, { picture: 'art/cache/enemy_made_ram.png', box: [0, 0, 900, 900], fit: 'contain' }, { picture: 7 }] } } });
    expect(built.faults).toEqual([]);
    expect(built.facts.find((f) => f.id === 'enemy_made_ram')).toMatchObject({ width: 20, height: 10 });
  });

  it('a pick no file names, a pick of a part of no pack of the list, and a recipe with no quality', () => {
    expect(faultsOf({ list: { ...LIST, picks: { enemy_made_lark: { part: 'body-made-owl', frame: 'move-1', why: 'w' } } } })).toEqual([listWord(`the pick enemy_made_lark is a picture no file of ${SCREEN} names`)]);
    expect(faultsOf({ list: { ...LIST, picks: { 'enemy_made_owl.phase2': { part: 'body-other-cat', frame: 'idle-1', why: 'w' } } } })).toEqual([listWord('the pick of enemy_made_owl.phase2 names body-other-cat, which is no part of the packs made')]);
    expect(faultsOf({ lay: { [WRITTEN]: JSON.stringify({ quality: { webp: 70 } }) } })).toEqual([`${WRITTEN}: \`quality\` holds no \`webp\` and \`method\``]);
  });

  it('a body with none of the sets, a frame the part has not, a frame\'s file or original that is not there, and an empty picture', () => {
    expect(faultsOf({ list: { ...LIST, sets: ['idle'] } })).toEqual([`enemy_made_owl: body-made-owl has none of the sets idle; name its frame in \`picks\` of ${TILES.list}`]);
    expect(faultsOf({ list: { ...LIST, picks: { 'enemy_made_owl.phase2': { part: 'body-made-owl', frame: 'p9-rest-1', why: 'w' } } } })).toEqual(['enemy_made_owl.phase2: body-made-owl has no frame p9-rest-1']);
    expect(faultsOf({ lay: { 'assets-src/body-made-owl/baked/move-1.png': undefined } })).toEqual(['assets-src/body-made-owl/baked/move-1.png is not there (enemy_made_owl)']);
    expect(faultsOf({ lay: { 'assets-src/body-made-ram/original/key.png': undefined } })).toEqual(['enemy_made_ram: the frame idle-1 of body-made-ram is traced to no original that is there']);
    expect(faultsOf({ lay: { 'assets-src/body-made-ram/baked/idle-1.png': EMPTY } })).toEqual(['assets-src/body-made-ram/baked/idle-1.png is an empty picture (enemy_made_ram)']);
    const notPng = faultsOf({ lay: { 'assets-src/body-made-ram/baked/idle-1.png': 'no png' } });
    expect(notPng.length).toBe(1);
    expect(notPng[0]).toContain('assets-src/body-made-ram/baked/idle-1.png');
  });

  it('a file that is read and is no JSON is named by its path, and no picture is made', () => {
    for (const path of [TILES.rules, `${SCREEN}/grid_desk.json`, TILES.passed, WRITTEN]) {
      const faults = faultsOf({ lay: { [path]: 'no json' } });
      expect(faults.length, path).toBe(1);
      expect(faults[0].startsWith(`${path}: `), `${path}: ${faults[0]}`).toBe(true);
    }
    const rows = faultsOf({ lay: { [TILES.passed]: JSON.stringify({ passed: [null] }) } });
    expect(rows.length).toBe(1);
    expect(rows[0].startsWith(`${TILES.passed}: `)).toBe(true);
  });

  it('a recipe that cannot take the rows: nothing is written, the pictures neither', () => {
    for (const [text, word] of [['no json', ''], ['null', 'holds no `pictures` the rows stand in'], ['{"part":"pictures"}', 'holds no `pictures` the rows stand in']]) {
      const root = rootOf({ lay: { [TILES.recipe]: text } });
      const { faults } = writeTiles(root) as Built;
      expect(faults.length, text).toBe(1);
      expect(faults[0].startsWith(`${TILES.recipe}: ${word}`), `${text}: ${faults[0]}`).toBe(true);
      expect(existsSync(join(root, TILES.out)), text).toBe(false);
      expect(readFileSync(join(root, TILES.recipe), 'utf8')).toBe(text);
      expect((checkTiles(root) as { faults: string[] }).faults.some((f) => f.startsWith(`${TILES.recipe}: `)), text).toBe(true);
    }
  });

  it('a body painted in layers has no standing key that is surely whole: without a pick it is named, with one it is cut', () => {
    const layered = { [`assets-src/body-made-ram/${TILES.layers}`]: '{}' };
    expect(faultsOf({ lay: layered })).toEqual([`enemy_made_ram: body-made-ram is painted in layers (assets-src/body-made-ram/${TILES.layers}), so no key of its sets is surely the whole body; name a whole key in \`picks\` of ${TILES.list}`]);
    const built = build({ lay: layered, list: { ...LIST, picks: { ...LIST.picks, enemy_made_ram: { part: 'body-made-ram', frame: 'idle-2', why: 'the test\'s whole key' } } } });
    expect(built.faults).toEqual([]);
    expect(built.facts.find((f) => f.id === 'enemy_made_ram')).toMatchObject({ part: 'body-made-ram', frame: 'idle-2', body: [6, 4] });
    // the elite part of the same look carries no layers' book: with the plain part passed by, it needs no pick
    expect(build({ lay: layered, held: { passed: [{ part: 'body-made-ram', why: 'the test\'s' }] } }).faults).toEqual([]);
  });

  it('two ids that would be written to one file\'s name: the second is named and has no picture', () => {
    const twin = 'enemy_made_owl_phase2';
    const built = build({
      files: { 'more_desk.json': { children: [pic(twin, 10, 10)] } },
      lay: {
        'assets-src/body-made-twin/part.json': JSON.stringify(part('body-made-twin', 'made', twin, { idle: ['idle-1'] }, ['idle-1'])),
        'assets-src/body-made-twin/baked/idle-1.png': frameOf(4, 4),
        'assets-src/body-made-twin/original/key.png': 'the twin\'s original',
      },
    });
    expect(built.faults).toEqual([`${twin}: its file's name ${twin} stands twice`]);
    expect(built.rows.map((r) => r.name)).toEqual(['picture.enemy_made_owl', 'picture.enemy_made_owl.phase2', 'picture.enemy_made_ram']);
  });

  it('a manifest that is no JSON or no { } is no part, and its body has no row', () => {
    for (const text of ['no json', 'null', '[]']) {
      const built = build({ lay: { 'assets-src/body-made-ram/part.json': text } });
      expect(built.faults, text).toEqual([]);
      // the elite part carries the look and is the first by name that is a part
      expect(built.facts.find((f) => f.id === 'enemy_made_ram'), text).toMatchObject({ part: 'body-made-ram-elite' });
    }
  });
});

describe('the command', () => {
  it('a word it does not know, and two words at once, end at once with the words it knows', () => {
    const run = (...flags: string[]): { status: number; err: string } => {
      try { execFileSync('node', [join(ROOT, 'pipeline/art/tiles.mjs'), ...flags], { stdio: 'pipe' }); return { status: 0, err: '' }; } catch (e) { const r = e as { status: number; stderr: Buffer }; return { status: r.status, err: String(r.stderr).trim() }; }
    };
    expect(run('--paint')).toEqual({ status: 2, err: 'tiles: unknown: --paint (--check, --write, --report)' });
    expect(run('--check', '--report')).toEqual({ status: 2, err: 'tiles: one word at a time (--check, --write, --report)' });
  });
});
