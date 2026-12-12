// THE PACKER TAKEN IN BY ANOTHER SCRIPT (pipeline/art/pack.mjs, its last line): the packer runs its command
// only when it is the script that was typed. A script that takes it in for its functions must get them and
// nothing run. This file does NOT take the packer in itself: a packer that ran on being taken in would run
// here, inside the test, on the game's own folder. The other script is a file the test writes in a folder of
// its own, and it is handed a word the command refuses with exit 2 before it reads any folder, so a packer
// that ran writes nothing. No number of the game is typed.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, realpathSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { afterAll, describe, expect, it, vi } from 'vitest';

/** The time limit of the file's test, a limit of the machine's time and no expect of the game. */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });
/** The time the other script is given; the game's whole pack takes many times this, so a packer sent at the game's folder is stopped before it writes. */
const TYPED_LIMIT_MS = 30_000;

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const SCRIPT = 'pipeline/art/pack.mjs';
const made: string[] = [];
afterAll(() => { for (const dir of made) rmSync(dir, { recursive: true, force: true }); });
/** The game's own folders as they stand: nothing of the game's may move by this file. */
const game = (): string => JSON.stringify(['public/assets', 'assets-src'].map((p) => [p, statSync(join(ROOT, p)).mtimeMs]));

describe('the packer taken in by another script', () => {
  it('runs nothing: the other script gets the functions and goes on to its own end, exit 0, no line of the pack on either stream, nothing of the game moved', () => {
    const before = game();
    const dir = realpathSync(mkdtempSync(join(tmpdir(), 'pack-taken-in-')));
    made.push(dir);
    const other = join(dir, 'other.mjs');
    const SAID = 'the other script reached its end';
    writeFileSync(other, [
      `const pack = await import(${JSON.stringify(pathToFileURL(join(ROOT, SCRIPT)).href)});`,
      `for (const name of ['flagsOf', 'checkAll', 'buildAll']) if (typeof pack[name] !== 'function') throw new Error(name + ' did not come');`,
      `console.log(${JSON.stringify(SAID)});`,
      '',
    ].join('\n'));
    const ran = spawnSync(process.execPath, [other, '--no-word-of-the-pack'], { cwd: ROOT, encoding: 'utf8', timeout: TYPED_LIMIT_MS });
    expect(ran.stderr).toBe('');
    expect(ran.stdout).toBe(`${SAID}\n`);
    expect(ran.status).toBe(0);
    expect(game()).toBe(before);
  });
});
