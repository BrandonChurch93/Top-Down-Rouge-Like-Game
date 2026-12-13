// THE BARE COMMAND, AS `npm run art` TYPES IT (pipeline/art/pack.mjs, `main` with no word after it): the road
// the game's whole pack rides on. With no `--src` and no `--out` the command packs THE GAME'S OWN FOLDER, writes
// the list of the packs, and makes the single pictures and the menus' pictures beside them. No test may write
// the game's folder, and `main` knows no root but the one its own file lies in; so until this file no test held
// that the bare command packs at all, that the two lines it prints of the single pictures and the menus'
// pictures are true, that a fault of theirs stops the write, nor the check's exit when they alone are at fault
// (the sweep of Dec 11 and 12, 2026: nine changes of those lines stood).
//
// HOW: the scripts are copied into a root of the test's own, each file at its own place, by following what
// they take in from `pipeline/art/pack.mjs` on; the copy's root is then the made folder, and the bare command
// is typed THERE. The made root holds the pack's test part (pipeline/art/test-part), the game's windows and
// settings as they stand, and a recipe of the test's own for one single picture and one menus' picture.
// What the command must print and write is built by the game's own functions on that root, in the test.
// No number of the game is typed.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { ITEMS, buildItems, checkItems } from '../../../pipeline/art/items.mjs';
import { blank } from '../../../pipeline/art/lib/image.mjs';
import { encodePng } from '../../../pipeline/art/lib/png.mjs';
import { LIST, ROOT, buildAll, checkAll, listText } from '../../../pipeline/art/pack.mjs';
import { PICTURES, buildPictures, checkPictures } from '../../../pipeline/art/pictures.mjs';

/** The time limit of every test of this file and of its making, a limit of the machine's time and no expect of the game. */
const FILE_LIMIT_MS = 180_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });
/** The time a typed command is given: the test part packs in a few seconds. */
const TYPED_LIMIT_MS = 60_000;

const SCRIPT = 'pipeline/art/pack.mjs';
const TEST_PART = 'pipeline/art/test-part';
const SRC = 'assets-src';
const OUT = 'public/assets';
const sha = (bytes: Uint8Array): string => createHash('sha256').update(bytes).digest('hex');
const posix = (p: string): string => p.split('\\').join('/');

type Picture = { width: number; height: number; data: Uint8Array };
type Sheet = { file: string; width: number; height: number; bytes: number; sha256: string; hold?: string };
type PackJson = { sheets: Sheet[]; frames: Record<string, unknown>; memoryBytes: number; maxPx?: number; status?: string };
type Built = { faults: string[]; warnings: string[]; parts: unknown[]; target: { name: string; pxPerL: number }; packs: Map<string, { files: Map<string, Uint8Array>; json: PackJson }> };
type Single = { faults: string[]; json: PackJson | null; files: Map<string, Uint8Array>; facts: { bytes: number }[] };
type Ran = { status: number | null; out: string; err: string };

/** The made root, made as `beforeAll` begins and not as the file is read (why: tiles-words.test.ts, WORK). */
let root = '';
afterAll(() => { if (root !== '') rmSync(root, { recursive: true, force: true }); });
const lay = (rel: string, bytes: Uint8Array | string): void => { mkdirSync(dirname(join(root, rel)), { recursive: true }); writeFileSync(join(root, rel), bytes); };

/** A script and every script it takes in by a path of its own, each copied to the same place under the made root. */
const taken = new Set<string>();
const takeIn = (rel: string): void => {
  if (taken.has(rel)) return;
  taken.add(rel);
  const text = readFileSync(join(ROOT, rel), 'utf8');
  lay(rel, text);
  for (const m of text.matchAll(/(?:^|;[ \t]*)import\s[^'"]*['"](\.{1,2}\/[^'"]+)['"]/gm)) takeIn(posix(relative(ROOT, resolve(dirname(join(ROOT, rel)), m[1]!))));
};

// the test's one original of a single picture and its one menus' picture: a few px each, painted by the test
const SIDE = 12;
const painted = (alpha: number): Picture => {
  const img = blank(SIDE, SIDE) as Picture;
  const [from, to] = [Math.floor(SIDE / 4), SIDE - Math.floor(SIDE / 4)];
  for (let y = from; y < to; y++) for (let x = from; x < to; x++) img.data.set([200, 40, 40, alpha], (y * SIDE + x) * 4);
  return img;
};
const FULL = 255;
const ITEM_PNG = encodePng(painted(FULL)) as Uint8Array;
const ITEM_FILE = 'original/made.png';
const itemsRecipe = (more: Record<string, unknown> = {}): string => JSON.stringify({
  part: 'items', status: 'made by a test', alpha_over: 8, max: { px: SIDE }, quality: { webp: 60, method: 4 },
  items: [{ id: 'whole', original: ITEM_FILE, from: 'made by this test', sha256: sha(ITEM_PNG), box: null, status: 'made by a test' }], ...more,
});
const opaque = (): Picture => { const img = painted(FULL); for (let p = 0; p < SIDE * SIDE; p++) img.data[p * 4 + 3] = FULL; return img; };
const MENU_PNG = encodePng(opaque()) as Uint8Array;
const MENU_AT = `${PICTURES.part}/made/opaque.png`;
const MENU_FROM = 'references/made/first.txt';
const picturesRecipe = (pictures?: unknown): string => JSON.stringify({
  part: 'pictures',
  pictures: pictures ?? [{ id: 'opaque', name: 'picture.opaque', picture: MENU_AT, sha256: sha(MENU_PNG), from: [MENU_FROM], lossless: true, status: 'made by a test' }],
});

/** The command typed in the made root's own copy, with the words given (none: the bare command). */
const typed = (...words: string[]): Ran => {
  const ran = spawnSync(process.execPath, [join(root, SCRIPT), ...words], { cwd: root, encoding: 'utf8', timeout: TYPED_LIMIT_MS, maxBuffer: 16_000_000 });
  return { status: ran.status, out: ran.stdout, err: ran.stderr };
};
/** Every file under a folder of the made root with its sum, by its path: what stands there. */
const standing = (rel: string): Record<string, string> => {
  const got: Record<string, string> = {};
  const walk = (dir: string): void => {
    for (const n of readdirSync(dir).sort()) { const p = join(dir, n); if (statSync(p).isDirectory()) walk(p); else got[posix(relative(root, p))] = sha(readFileSync(p)); }
  };
  if (existsSync(join(root, rel))) walk(join(root, rel));
  return got;
};
const built = (): { r: Built; items: Single; pictures: Single } => ({
  r: buildAll({ src: join(root, SRC), root }) as Built,
  items: buildItems(root) as Single,
  pictures: buildPictures(root) as Single,
});
const word = (n: number): string => (n ? `${n} faults` : 'whole');

beforeAll(() => {
  root = realpathSync(mkdtempSync(join(tmpdir(), 'pack-bare-')));
  takeIn(SCRIPT);
  cpSync(join(ROOT, TEST_PART), join(root, SRC), { recursive: true });
  for (const f of ['config/showcase.json', 'src/data/settings.json']) lay(f, readFileSync(join(ROOT, f)));
  mkdirSync(dirname(join(root, LIST as string)), { recursive: true });
  lay(ITEMS.recipe, itemsRecipe());
  lay(`${ITEMS.part}/${ITEM_FILE}`, ITEM_PNG);
  lay(PICTURES.recipe, picturesRecipe());
  lay(MENU_AT, MENU_PNG);
  lay(MENU_FROM, 'the first original');
});

describe('the bare command in a root of the test\'s own', () => {
  it('the made root is the copy\'s own root, and what it holds builds whole: packs, a single picture, a menus\' picture', () => {
    expect(taken.has(SCRIPT)).toBe(true);
    expect([...taken].every((rel) => existsSync(join(root, rel)))).toBe(true);
    const { r, items, pictures } = built();
    expect([r.faults, items.faults, pictures.faults]).toEqual([[], [], []]);
    expect(r.packs.size).toBeGreaterThan(0);
    expect(items.facts.length).toBeGreaterThan(0);
    expect(pictures.facts.length).toBeGreaterThan(0);
    expect(existsSync(join(root, OUT))).toBe(false);
  });

  it('packs the root\'s own folder: every line it prints, the packs, the list, the single pictures and the menus\' pictures written, exit 0', () => {
    const { r, items, pictures } = built();
    const ran = typed();
    const lines = [`pack: 1 L is at most ${r.target.pxPerL.toFixed(2)} px (${r.target.name}); ${r.parts.length} parts from ${SRC}/`];
    for (const [name, { json }] of r.packs) {
      for (const s of json.sheets) lines.push(`pack: ${OUT}/${name}/${s.file}  ${s.width}x${s.height}  ${s.bytes} bytes  ${s.sha256.slice(0, 12)}`);
      lines.push(`pack: ${name}: ${Object.keys(json.frames).length} frames, ${json.sheets.length} sheets, ${json.sheets.reduce((n, s) => n + s.bytes, 0)} bytes in files, ${json.memoryBytes} bytes of picture memory once loaded`);
    }
    const sum = (facts: { bytes: number }[]): number => facts.reduce((n, f) => n + f.bytes, 0);
    lines.push(`pack: ${ITEMS.out}: ${items.facts.length} single pictures of at most ${items.json!.maxPx} px, ${sum(items.facts)} bytes in files, ${items.json!.memoryBytes} bytes of picture memory if all are held at once (${items.json!.status})`);
    lines.push(`pack: ${PICTURES.out}: ${pictures.facts.length} pictures of the menus, ${sum(pictures.facts)} bytes in files, ${pictures.json!.memoryBytes} bytes of picture memory if all are held at once (${pictures.json!.sheets[0]!.hold})`);
    expect(ran.err).toBe(r.warnings.map((w) => `pack: ${w}\n`).join(''));
    expect(ran.out).toBe(`${lines.join('\n')}\n`);
    expect(ran.status).toBe(0);
    // the bytes of the files the two lines count are above nothing, so a sum that ran the other way would show
    expect(sum(items.facts)).toBeGreaterThan(0);
    expect(sum(pictures.facts)).toBeGreaterThan(0);
    // what stands in the folder is what the functions built, file for file
    const want: Record<string, string> = {};
    for (const [name, { files }] of r.packs) for (const [file, bytes] of files) want[`${OUT}/${name}/${file}`] = sha(bytes);
    const text = (json: unknown): Uint8Array => Buffer.from(`${JSON.stringify(json, null, 1)}\n`);
    for (const [file, bytes] of items.files) want[`${OUT}/${ITEMS.folder}/${file}`] = sha(bytes);
    want[`${OUT}/${ITEMS.folder}/${ITEMS.json}`] = sha(text(items.json));
    for (const [file, bytes] of pictures.files) want[`${OUT}/${PICTURES.folder}/${file}`] = sha(bytes);
    want[`${OUT}/${PICTURES.folder}/${PICTURES.json}`] = sha(text(pictures.json));
    expect(standing(OUT)).toEqual(want);
    expect(readFileSync(join(root, LIST as string), 'utf8')).toBe(listText(r.packs.keys()));
  });

  it('--check there: three lines, whole, exit 0; a single picture that moved, or a menus\' picture that moved, alone: its fault and exit 1', () => {
    const check = (): { lines: string; faults: string[]; bad: boolean } => {
      const [r, it, pic] = [
        checkAll({ src: join(root, SRC), out: join(root, OUT), root, list: join(root, LIST as string) }) as { parts: number; packs: number; sheets: number; frames: number; bytes: number; faults: string[]; notes: string[] },
        checkItems({ root }) as { faults: string[]; files: number; bytes: number },
        checkPictures({ root }) as { faults: string[]; files: number; bytes: number },
      ];
      return {
        lines: [
          `pack --check: ${r.parts} parts, ${r.packs} packs, ${r.sheets} sheets, ${r.frames} frames, ${r.bytes} bytes: ${word(r.faults.length)}`,
          `pack --check: ${ITEMS.out}: ${it.files} single pictures, ${it.bytes} bytes: ${word(it.faults.length)}`,
          `pack --check: ${PICTURES.out}: ${pic.files} pictures of the menus, ${pic.bytes} bytes: ${word(pic.faults.length)}`,
          '',
        ].join('\n'),
        faults: [...r.faults, ...it.faults, ...pic.faults],
        bad: r.faults.length + it.faults.length + pic.faults.length > 0,
      };
    };
    const whole = check();
    expect(whole.faults).toEqual([]);
    const ran = typed('--check');
    expect(ran.out).toBe(whole.lines);
    expect(ran.status).toBe(0);
    // one file of each folder moved in turn and put back: the packs stay whole, so the exit is that folder's alone
    for (const folder of [ITEMS.folder, PICTURES.folder]) {
      const file = Object.keys(standing(`${OUT}/${folder}`)).find((p) => p.endsWith('.webp'))!;
      const was = readFileSync(join(root, file));
      writeFileSync(join(root, file), Buffer.concat([was, Buffer.from('moved')]));
      const moved = check();
      expect(moved.bad, folder).toBe(true);
      expect(moved.faults.every((f) => f.includes(`${OUT}/${folder}`) || f.includes(file)), folder).toBe(true);
      const again = typed('--check');
      expect(again.out, folder).toBe(moved.lines);
      expect(again.status, folder).toBe(1);
      writeFileSync(join(root, file), was);
    }
    expect(typed('--check').status).toBe(0);
  });

  it('a fault of the single pictures, or of the menus\' pictures, alone: named, counted, "nothing was written", exit 1, and nothing is', () => {
    const before = JSON.stringify([standing(OUT), standing(dirname(LIST as string))]);
    const turns: [string, string, string][] = [
      [ITEMS.recipe, itemsRecipe({ status: '' }), itemsRecipe()],
      [PICTURES.recipe, picturesRecipe([]), picturesRecipe()],
    ];
    for (const [recipe, bad, good] of turns) {
      lay(recipe, bad);
      const { r, items, pictures } = built();
      const faults = [...items.faults, ...pictures.faults];
      expect(r.faults, recipe).toEqual([]);
      expect(faults.length, recipe).toBeGreaterThan(0);
      expect(faults.every((f) => f.startsWith(recipe)), recipe).toBe(true);
      const ran = typed();
      expect(ran.err, recipe).toBe([...r.warnings.map((w) => `pack: ${w}`), ...faults.map((f) => `pack: ${f}`), `pack: ${faults.length} faults; nothing was written`, ''].join('\n'));
      expect(ran.out, recipe).toBe('');
      expect(ran.status, recipe).toBe(1);
      lay(recipe, good);
      expect(JSON.stringify([standing(OUT), standing(dirname(LIST as string))]), recipe).toBe(before);
    }
  });

  // PICK: this clause holds the two reading commands to what pipeline/art/PACK.md l.20 and l.22 say of them (its table of
  // commands) and to no word more; no script and no test starts either command. To undo: take this clause out.
  it('the two scripts typed alone there (`--report`): a line a single picture with its size, its bytes and what the rule cleared in its box; a line a menus\' picture with its name, its size, its bytes in the file and once loaded; and nothing is written', () => {
    // NOT ASKED here, for no caller and no written line needs them: the exit, what goes to stderr, the line of sums
    // and every other word of a line. A line is parted at its tabs and held to what its fact gives.
    type ItemFact = { id: string; width: number; height: number; bytes: number; cleared: number };
    type PictureFact = { name: string; width: number; height: number; bytes: number };
    const alone = (script: string): string[][] => {
      const ran = spawnSync(process.execPath, [join(root, script), '--report'], { cwd: root, encoding: 'utf8', timeout: TYPED_LIMIT_MS, maxBuffer: 16_000_000 });
      return ran.stdout.split('\n').map((line) => line.split('\t'));
    };
    // for the clause's time one picture of the test's own, wider than high (a width typed for a height shows), with
    // two painted blocks apart: as a single picture a box holds the first whole and its edge cuts the second, which
    // the rule clears; as a menus' picture it is written whole, the recipe's one row (so it is all the memory). The blocks' places and colour here, and the buffer's 16_000_000 above, are this file's own figures and none of the game's.
    const [WIDE, BOX_WIDE] = [SIDE * 2, SIDE + 4];
    const two = blank(WIDE, SIDE) as Picture;
    for (const [from, to] of [[2, 8], [SIDE, SIDE + 8]] as [number, number][]) for (let y = 3; y < SIDE - 3; y++) for (let x = from; x < to; x++) two.data.set([40, 200, 40, FULL], (y * WIDE + x) * 4);
    const TWO_PNG = encodePng(two) as Uint8Array;
    const [BOXED_AT, WIDE_AT] = [`${ITEMS.part}/original/boxed.png`, `${PICTURES.part}/made/wide.png`];
    const more = JSON.parse(itemsRecipe()) as { items: unknown[] };
    more.items.push({ id: 'boxed', original: 'original/boxed.png', from: 'made by this test', sha256: sha(TWO_PNG), box: [0, 0, BOX_WIDE, SIDE], join: 1, status: 'made by a test' });
    const before = JSON.stringify([standing(OUT), standing(dirname(LIST as string))]);
    lay(BOXED_AT, TWO_PNG);
    lay(WIDE_AT, TWO_PNG);
    lay(ITEMS.recipe, JSON.stringify(more));
    lay(PICTURES.recipe, picturesRecipe([{ id: 'wide', name: 'picture.wide', picture: WIDE_AT, sha256: sha(TWO_PNG), from: [MENU_FROM], lossless: true, status: 'made by a test' }]));
    const items = buildItems(root) as unknown as { faults: string[]; facts: ItemFact[] };
    const pictures = buildPictures(root) as unknown as { faults: string[]; facts: PictureFact[]; json: PackJson };
    expect([items.faults, pictures.faults]).toEqual([[], []]);
    const at = items.facts.findIndex((f) => f.id === 'boxed');
    const boxed = items.facts[at]!;
    expect(boxed.cleared).toBeGreaterThan(0);
    expect(boxed.width).not.toBe(boxed.height);
    expect(pictures.facts.length).toBe(1);
    const wide = pictures.facts[0]!;
    expect(wide.width).not.toBe(wide.height);
    // a line a single picture: its id, its size, its bytes; and, of the one with a box, what the rule cleared in it
    const itemLines = alone('pipeline/art/items.mjs');
    expect(itemLines.slice(0, items.facts.length).map((fields) => fields.slice(0, 3))).toEqual(items.facts.map((f) => [`items: ${f.id}`, `${f.width}x${f.height}`, `${f.bytes} bytes`]));
    expect(itemLines[at]![itemLines[at]!.length - 1]).toMatch(new RegExp(`(^|\\D)${boxed.cleared} px in the box cleared$`));
    // a line a menus' picture: its name, its size, its bytes in the file and once loaded
    const pictureLine = alone('pipeline/art/pictures.mjs')[0]!;
    expect(pictureLine[0]).toBe(`pictures: ${wide.name}`);
    expect(pictureLine).toEqual(expect.arrayContaining([`${wide.width}x${wide.height}`, `${wide.bytes} bytes`, `${pictures.json.memoryBytes} bytes once loaded`]));
    // the recipes and the folders as they were, and nothing written by either command
    lay(ITEMS.recipe, itemsRecipe());
    lay(PICTURES.recipe, picturesRecipe());
    rmSync(join(root, BOXED_AT));
    rmSync(join(root, WIDE_AT));
    expect(JSON.stringify([standing(OUT), standing(dirname(LIST as string))])).toBe(before);
  });
});
