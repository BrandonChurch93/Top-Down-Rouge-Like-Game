// THE READERS OF THE KIT'S PICTURES MEASURE A PACKED ROW AS THE WHOLE IT STANDS FOR (kit/REQUESTS.md R210, line 1;
// the lead's g3p12 of Dec 9, 2026, 9:12 PM MT: "frame-faces.py and part-edges.py reading a packed file: yours").
// A row that carries `strips` names a pack, which is not the size its row tells. The two scripts that read the
// kit's pictures into the tables the words are laid by (src/ui/part-edges.json, src/ui/frame-faces.json) left out
// a row whose file is not its row's size, with no word: a packed page frame would lose its paint in the table and
// the words on it their place. Both open a picture by `strips.whole_of`, and the tables do not move.
// Held on a copy of the kit on hand (tests/ui/kit-register/packed-kit.py) in the host's folder for such files: the
// pieces with a clear middle packed by their reach, the frames that paint their own middle by their two halves.
// THE KIT SHIPS PACKS OF ITS OWN since its half of R210 (the rows of pipeline/art/ui_kit.mjs `WRITTEN_AS_STRIPS`,
// read in ./written.ts): the script leaves such a file as it is (it is not its row's size), so the copy holds the
// kit's own packs beside the ones the script packs, and the readers are held on both.
// No part is named and no number of the game is typed.
import '../fit/limit-files';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { COMMITTED } from '../../../src/ui/kit-register';
import { NONE, WRITTEN, carrying, madeWrong, mistold } from './written';

/** Whether python3 with Pillow answers here (the scripts that read the kit's pictures need both). */
const PILLOW = spawnSync('python3', ['-c', 'import PIL'], { encoding: 'utf8' }).status === 0;
/** A test that packs pictures and reads every picture of the kit: four times the least of one that decodes pictures. */
const LIMIT_MS = 240_000;
const at = (path: string): string => fileURLToPath(new URL(path, import.meta.url));
const run = (script: string, ...args: string[]): { status: number | null; said: string } => {
  const ran = spawnSync('python3', [at(script), ...args], { encoding: 'utf8' });
  return { status: ran.status, said: `${ran.stdout.trim()}${ran.stderr.trim()}` };
};
/** The kit on hand: its folder and its register. */
const ON_HAND = at('../../../public/assets/ui');
const REGISTER = join('kit', 'register.json');
/** A register as a file tells it, as far as these clauses read a row. */
interface Told { parts: Record<string, { strips?: unknown; kind?: string; file: string; size: number[] }> }
const told = (root: string): Told => JSON.parse(readFileSync(join(root, REGISTER), 'utf8')) as Told;
/** The kinds of row the script packs (tests/ui/kit-register/packed-kit.py): a piece laid whole, a frame. */
const [PIECE, FRAME] = ['piece', 'frame'];
/** The size of each picture as its file holds it, in the order asked. */
const READ_SIZES = 'import json, sys\nfrom PIL import Image\nprint(json.dumps([list(Image.open(path).size) for path in sys.argv[1:]]))';
const sizesOf = (root: string, files: readonly string[]): number[][] => {
  const ran = spawnSync('python3', ['-c', READ_SIZES, ...files.map((file) => join(root, file))], { encoding: 'utf8' });
  expect(ran.status, ran.stderr).toBe(0);
  return JSON.parse(ran.stdout) as number[][];
};

describe.skipIf(!PILLOW)('the readers of the kit\'s pictures on a copy of the kit with rows written as strips (R210)', () => {
  let copy = '';
  let packed: Record<'pieces' | 'frames', Record<string, number[]>> = { pieces: {}, frames: {} };
  /** The register of the kit on hand, byte for byte, as it stood before the copy was made. */
  let before = Buffer.alloc(0);
  /** The rows the script packed, and every row of the copy that is written as strips: those and the kit's own packs. */
  const packedNames = (): string[] => [...Object.keys(packed.pieces), ...Object.keys(packed.frames)].sort();
  const packs = (): string[] => [...WRITTEN, ...packedNames()].sort();
  beforeAll(() => {
    before = readFileSync(join(ON_HAND, REGISTER));
    copy = mkdtempSync(join(tmpdir(), 'kit-strips-'));
    const made = run('./packed-kit.py', copy);
    expect(made.status, made.said).toBe(0);
    packed = JSON.parse(made.said) as typeof packed;
  }, LIMIT_MS);
  afterAll(() => {
    if (copy !== '') rmSync(copy, { recursive: true, force: true });
  });

  it('THE COPY HOLDS PACKS: more than one piece with a clear middle, the kit\'s own packs counted with the ones the script packs, and a frame that paints its own middle, each in a file that is not the size its row tells', () => {
    const copied = told(copy);
    // The rows of the copy written as strips are the kit's own packs and the ones the script packed, no more and no fewer.
    expect(mistold(copied.parts, packs())).toEqual(NONE);
    expect(packedNames().filter((name) => WRITTEN.includes(name))).toEqual([]);
    // More than one piece, of which the script packs one at least (the pieces the kit ships as packs it leaves as they are), and a frame.
    expect(packs().filter((name) => copied.parts[name]!.kind === PIECE).length).toBeGreaterThan(1);
    expect(Object.keys(packed.pieces).length).toBeGreaterThan(0);
    for (const name of Object.keys(packed.pieces)) expect(copied.parts[name]!.kind, name).toBe(PIECE);
    expect(Object.keys(packed.frames).length).toBeGreaterThan(0);
    for (const name of Object.keys(packed.frames)) expect(copied.parts[name]!.kind, name).toBe(FRAME);
    // Each pack's file is not the size its row tells: read from the file itself, the kit's own packs too.
    const sizes = sizesOf(copy, packs().map((name) => copied.parts[name]!.file));
    packs().forEach((name, at) => {
      expect(sizes[at], name).not.toEqual(copied.parts[name]!.size);
      expect(copied.parts[name]!.size, name).toEqual(COMMITTED.parts[name]!.size);
    });
    for (const [name, size] of [...Object.entries(packed.pieces), ...Object.entries(packed.frames)]) {
      expect(size, name).not.toEqual(COMMITTED.parts[name]!.size);
      expect(size, name).toEqual(sizes[packs().indexOf(name)]);
    }
    // The judge on what it must fail: a row with the word outside the list, and a listed row without it.
    const wrong = madeWrong(copied.parts, packs(), copied.parts[packs()[0]!]!.strips);
    expect(wrong.length).toBeGreaterThan(1);
    for (const { what, got, want } of wrong) expect(got, what).toEqual(want);
  }, LIMIT_MS);

  it('THE TABLE OF THE PARTS\' EDGES is the carried one, read from the copy: a packed piece keeps its paint and its ends', () => {
    const said = run('../fit/part-edges.py', '--check', `--kit=${copy}`);
    expect(`${said.status} ${said.said}`).toMatch(/^0 part-edges: \d+ parts, as carried$/);
  }, LIMIT_MS);

  it('THE TABLE OF THE FRAMES\' FACES is the carried one, read from the copy: a packed frame keeps its face', () => {
    const said = run('../frame-faces.py', '--check', `--kit=${copy}`);
    expect(`${said.status} ${said.said}`).toMatch(/^0 src\/ui\/frame-faces\.json: \d+ frames, as the pictures tell them\.$/);
  }, LIMIT_MS);

  it('THE KIT ON HAND IS NOT WRITTEN by the making of the copy: its register reads byte for byte as before, tells as strips the kit\'s own list and no row the copy packed, and the packed rows\' files on hand are still whole', () => {
    // The register on hand is the file it was before the copy was made.
    expect(readFileSync(join(ON_HAND, REGISTER)).equals(before)).toBe(true);
    // It tells as strips the rows of the kit's own list, no more and no fewer: so none of the rows the copy packed.
    const own = told(ON_HAND);
    expect(mistold(own.parts, WRITTEN)).toEqual(NONE);
    expect(packedNames().length).toBeGreaterThan(0);
    for (const name of packedNames()) expect(own.parts[name]!.strips, name).toBeUndefined();
    // The files of the rows the copy packed are on hand the size their rows tell: no pack was written through a link.
    const sizes = sizesOf(ON_HAND, packedNames().map((name) => own.parts[name]!.file));
    packedNames().forEach((name, at) => expect(sizes[at], name).toEqual(own.parts[name]!.size));
    // The copy tells as strips the kit's own packs and the ones it packed.
    const copied = told(copy);
    expect(carrying(copied.parts)).toEqual(packs());
    // The judge on what it must fail: a row with the word outside the list, and a listed row without it.
    const wrong = madeWrong(own.parts, WRITTEN, copied.parts[packs()[0]!]!.strips);
    expect(wrong.length).toBeGreaterThan(1);
    for (const { what, got, want } of wrong) expect(got, what).toEqual(want);
  }, LIMIT_MS);

  it('A TABLE IS WRITTEN FROM THE GAME\'S OWN KIT ONLY: with another kit named and no --check, each script writes nothing and says so', () => {
    for (const script of ['../fit/part-edges.py', '../frame-faces.py']) expect(run(script, `--kit=${copy}`).status, script).toBe(1);
    expect(run('../frame-faces.py', '--check').status).toBe(0);
  }, LIMIT_MS);
});
