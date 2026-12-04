// The proof sheets' tools write no sheet where two of the pictures they set side by side are one and the same
// (the lead's rule of Dec 3, 2026, 11:33 PM MT: "every sheet that sets two states side by side ... is made by
// a script that PROVES the stills differ before the sheet is mailed (not equal pixel for pixel ...)").
// src/world/marks/dev/differ.py holds the proof (refuse_equal); sheet.py and rows.py call it before they
// write. The test makes its own small pictures with the same python3 the sheets are made with, and runs
// where that python3 answers with Pillow and numpy (as tests/world/kit/ui_kit.proof.test.ts does for its
// cutter); every size and colour here is the test's own and reaches no picture of the game.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

const DEV = fileURLToPath(new URL('../../../src/world/marks/dev/', import.meta.url));
const py = (args: string[]) => spawnSync('python3', args, { encoding: 'utf8', env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } });
const answers = py(['-c', 'import PIL, numpy']).status === 0;
// The test's own pictures: two that differ in one square, and a copy of the first under another name.
const WIDE = 96, HIGH = 64, BOX = '8,8,48,40';
const MAKE = `
import sys
from PIL import Image, ImageDraw
w, h, d = ${WIDE}, ${HIGH}, sys.argv[1]
a = Image.new('RGB', (w, h), (40, 40, 48)); ImageDraw.Draw(a).rectangle((10, 10, 30, 30), fill=(200, 30, 70))
b = Image.new('RGB', (w, h), (40, 40, 48)); ImageDraw.Draw(b).rectangle((10, 10, 30, 30), fill=(230, 60, 100))
a.save(d + '/a.png'); a.save(d + '/a-again.png'); b.save(d + '/b.png')
`;
const ROWS = `
import sys
sys.path.insert(0, sys.argv[1])
from PIL import Image
from rows import rows
left, right = (Image.open(p) for p in sys.argv[2:4])
rows([[(left, 'the one'), (right, 'the other')]], sys.argv[4], 'a head')
`;

describe.skipIf(!answers)('the proof sheets refuse two pictures that are one and the same', () => {
  let dir = '';
  const at = (name: string) => join(dir, name);
  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), 'marks-differ-'));
    const made = py(['-c', MAKE, dir]);
    expect(made.status, made.stderr).toBe(0);
  });
  afterAll(() => { if (dir) rmSync(dir, { recursive: true, force: true }); });

  it('differ.py stills: two pictures that differ pass, with the count of the pixels that differ', () => {
    const ran = py([join(DEV, 'differ.py'), 'stills', at('a.png'), at('b.png')]);
    expect(ran.status, ran.stderr).toBe(0);
    // The square the two differ in, both edges counted, of the whole picture.
    expect(ran.stdout).toContain(`${21 * 21} of ${WIDE * HIGH} px differ`);
  });
  it('differ.py stills: a picture and its copy end with a fault', () => {
    const ran = py([join(DEV, 'differ.py'), 'stills', at('a.png'), at('a-again.png')]);
    expect(ran.status).not.toBe(0);
    expect(ran.stderr).toContain('REFUSED');
    expect(ran.stderr).toContain('one and the same picture');
  });
  it('differ.py stills: three pictures of which two are one end with a fault that names the two', () => {
    const ran = py([join(DEV, 'differ.py'), 'stills', at('a.png'), at('b.png'), at('a-again.png')]);
    expect(ran.status).not.toBe(0);
    expect(ran.stderr).toContain(`${at('a.png')} and ${at('a-again.png')}`);
  });
  it('differ.py stills: two pictures that differ outside the asked box alone are one in the box', () => {
    const ran = py([join(DEV, 'differ.py'), 'stills', '--box', '40,40,90,60', at('a.png'), at('b.png')]);
    expect(ran.status).not.toBe(0);
    expect(ran.stderr).toContain('REFUSED');
  });
  it('differ.py colour: counts the pixels of a colour and says the box they span', () => {
    const ran = py([join(DEV, 'differ.py'), 'colour', 'C81E46', at('a.png'), at('b.png')]);
    expect(ran.status, ran.stderr).toBe(0);
    const lines = ran.stdout.trim().split('\n');
    expect(lines[0]).toContain(`${21 * 21} px of #C81E46`);
    expect(lines[0]).toContain('they span x 10 to 30, y 10 to 30');
    expect(lines[1]).toContain('0 px of #C81E46');
  });
  it('sheet.py field: two stills that differ make the sheet, and the proof is said', () => {
    const out = at('field.png');
    const ran = py([join(DEV, 'sheet.py'), 'field', '--out', out, '--box', BOX, at('a.png'), at('b.png')]);
    expect(ran.status, ran.stderr).toBe(0);
    expect(ran.stdout).toContain('sheet: differ:');
    expect(existsSync(out)).toBe(true);
  });
  it('sheet.py field: a still beside its copy makes no sheet', () => {
    const out = at('field-one.png');
    const ran = py([join(DEV, 'sheet.py'), 'field', '--out', out, '--box', BOX, at('a.png'), at('a-again.png')]);
    expect(ran.status).not.toBe(0);
    expect(ran.stderr).toContain('REFUSED');
    expect(existsSync(out)).toBe(false);
  });
  it('rows.py: two pictures that differ make the sheet; a picture beside its copy makes none', () => {
    const good = py(['-c', ROWS, DEV, at('a.png'), at('b.png'), at('rows.png')]);
    expect(good.status, good.stderr).toBe(0);
    expect(good.stdout).toContain('rows: differ:');
    expect(existsSync(at('rows.png'))).toBe(true);
    const bad = py(['-c', ROWS, DEV, at('a.png'), at('a-again.png'), at('rows-one.png')]);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain('REFUSED');
    expect(existsSync(at('rows-one.png'))).toBe(false);
  });
});
