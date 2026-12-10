// THE READERS OF THE KIT'S PICTURES MEASURE A PACKED ROW AS THE WHOLE IT STANDS FOR (kit/REQUESTS.md R210, line 1;
// the lead's g3p12 of Dec 9, 2026, 9:12 PM MT: "frame-faces.py and part-edges.py reading a packed file: yours").
// A row that carries `strips` names a pack, which is not the size its row tells. The two scripts that read the
// kit's pictures into the tables the words are laid by (src/ui/part-edges.json, src/ui/frame-faces.json) left out
// a row whose file is not its row's size, with no word: a packed page frame would lose its paint in the table and
// the words on it their place. Both open a picture by `strips.whole_of`, and the tables do not move.
// Held on a copy of the kit on hand (tests/ui/kit-register/packed-kit.py) in the host's folder for such files: the
// pieces with a clear middle packed by their reach, the frames that paint their own middle by their two halves.
// No part is named and no number of the game is typed.
import '../fit/limit-files';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { COMMITTED } from '../../../src/ui/kit-register';

/** Whether python3 with Pillow answers here (the scripts that read the kit's pictures need both). */
const PILLOW = spawnSync('python3', ['-c', 'import PIL'], { encoding: 'utf8' }).status === 0;
/** A test that packs pictures and reads every picture of the kit: four times the least of one that decodes pictures. */
const LIMIT_MS = 240_000;
const at = (path: string): string => fileURLToPath(new URL(path, import.meta.url));
const run = (script: string, ...args: string[]): { status: number | null; said: string } => {
  const ran = spawnSync('python3', [at(script), ...args], { encoding: 'utf8' });
  return { status: ran.status, said: `${ran.stdout.trim()}${ran.stderr.trim()}` };
};

describe.skipIf(!PILLOW)('the readers of the kit\'s pictures on a copy of the kit with rows written as strips (R210)', () => {
  let copy = '';
  let packed: Record<'pieces' | 'frames', Record<string, number[]>> = { pieces: {}, frames: {} };
  beforeAll(() => {
    copy = mkdtempSync(join(tmpdir(), 'kit-strips-'));
    const made = run('./packed-kit.py', copy);
    expect(made.status, made.said).toBe(0);
    packed = JSON.parse(made.said) as typeof packed;
  }, LIMIT_MS);
  afterAll(() => {
    if (copy !== '') rmSync(copy, { recursive: true, force: true });
  });

  it('THE COPY HOLDS PACKS: more than one piece with a clear middle and a frame that paints its own middle, each in a file that is not the size its row tells', () => {
    expect(Object.keys(packed.pieces).length).toBeGreaterThan(1);
    expect(Object.keys(packed.frames).length).toBeGreaterThan(0);
    for (const [name, size] of [...Object.entries(packed.pieces), ...Object.entries(packed.frames)]) expect(size, name).not.toEqual(COMMITTED.parts[name]!.size);
  }, LIMIT_MS);

  it('THE TABLE OF THE PARTS\' EDGES is the carried one, read from the copy: a packed piece keeps its paint and its ends', () => {
    const said = run('../fit/part-edges.py', '--check', `--kit=${copy}`);
    expect(`${said.status} ${said.said}`).toMatch(/^0 part-edges: \d+ parts, as carried$/);
  }, LIMIT_MS);

  it('THE TABLE OF THE FRAMES\' FACES is the carried one, read from the copy: a packed frame keeps its face', () => {
    const said = run('../frame-faces.py', '--check', `--kit=${copy}`);
    expect(`${said.status} ${said.said}`).toMatch(/^0 src\/ui\/frame-faces\.json: \d+ frames, as the pictures tell them\.$/);
  }, LIMIT_MS);

  it('THE KIT ON HAND IS NOT WRITTEN by the making of the copy: its register tells no row as strips', () => {
    const own = JSON.parse(readFileSync(at('../../../public/assets/ui/kit/register.json'), 'utf8')) as { parts: Record<string, { strips?: unknown }> };
    expect(Object.keys(own.parts).filter((name) => own.parts[name]!.strips !== undefined)).toEqual([]);
    const told = JSON.parse(readFileSync(join(copy, 'kit', 'register.json'), 'utf8')) as typeof own;
    expect(Object.keys(told.parts).filter((name) => told.parts[name]!.strips !== undefined).sort()).toEqual([...Object.keys(packed.pieces), ...Object.keys(packed.frames)].sort());
  }, LIMIT_MS);

  it('A TABLE IS WRITTEN FROM THE GAME\'S OWN KIT ONLY: with another kit named and no --check, each script writes nothing and says so', () => {
    for (const script of ['../fit/part-edges.py', '../frame-faces.py']) expect(run(script, `--kit=${copy}`).status, script).toBe(1);
    expect(run('../frame-faces.py', '--check').status).toBe(0);
  }, LIMIT_MS);
});
