// THE COLOUR OF A HIT'S PULSE ON A BIG BODY (addendum 047, kit/addenda/047-a-hits-pulse-is-warm-white.md: "every
// painter that lays the pulse reads the colour from the data and none types it"). Two things are held here:
// (1) the colour the big bodies' painters lay is the data's setting `HitFlash_rgb`, read by its name, and
// (2) no line of a painter of this folder that lays a hit's shape types a colour, and no file of the folder types
//     the setting's value.
// The tint under Flashing reduced is the bodies' plan's (src/world/bodies/plan.ts, reducedHitTint): these painters
// lay what it hands. What each painter lays, call for call, is held by flash.test.ts and by each painter's own test.
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingWord } from '../../../../src/data/index';
import { hitPulseRgb } from '../../../../src/world/bodies/big/plan';

const ROOT = resolve(__dirname, '../../../..');
const DIR = join(ROOT, 'src/world/bodies/big');
/** The painters' files: the code of the folder, not its makers of pictures (dev/). */
const FILES = readdirSync(DIR).filter((f) => f.endsWith('.ts')).sort();
const WORD = settingWord('HitFlash_rgb');

/**
 * The lines of a file that lay a hit's shape: a call of `layShape` (shape.ts) or of a painter's own `shape`
 * helper, the file's import and the helper's own definition aside. A fault: a line of them that names WHITE or
 * types a colour as a number.
 */
function typed(file: string, text: string): string[] {
  const out: string[] = [];
  text.split('\n').forEach((line, i) => {
    const code = line.replace(/\/\/.*$/, '');
    if (!/\b(layShape|shape)\(/.test(code) || /^\s*import\b/.test(code) || /^\s*export function layShape\b/.test(code)) return;
    if (/\bWHITE\b/.test(code) || /0x[0-9a-fA-F]{6}\b/.test(code) || /#[0-9a-fA-F]{6}\b/.test(code)) out.push(`${file} l.${i + 1}`);
  });
  return out;
}

describe('the colour of a hit\'s pulse on a big body is the data\'s HitFlash_rgb', () => {
  it('is a colour as the plan writes one, and the big bodies read it by its name', () => {
    expect(WORD).toMatch(/^#[0-9A-Fa-f]{6}$/);
    expect(hitPulseRgb()).toBe(parseInt(WORD.slice(1), 16));
  });

  it('no line that lays a hit\'s shape types a colour or names the picture\'s plain white', () => {
    expect(FILES.length).toBeGreaterThan(5);
    const faults = FILES.flatMap((f) => typed(f, readFileSync(join(DIR, f), 'utf8')));
    expect(faults).toEqual([]);
  });

  it('every file that asks how a hit looks reads the pulse\'s colour by the one reader, and the reader names the setting', () => {
    const asking = FILES.filter((f) => /\bhitLookOf\(/.test(readFileSync(join(DIR, f), 'utf8')));
    expect(asking.length).toBeGreaterThan(0);
    for (const f of asking) expect(readFileSync(join(DIR, f), 'utf8'), f).toMatch(/\bhitPulseRgb\(\)/);
    const plan = readFileSync(join(DIR, 'plan.ts'), 'utf8');
    const reader = plan.slice(plan.indexOf('export function hitPulseRgb'));
    expect(reader.slice(0, reader.indexOf('\n}\n'))).toContain('settingWord(\'HitFlash_rgb\')');
  });

  it('no file of the big bodies types the setting\'s value: the code, its makers under dev/ and the tests of this folder (a second reader is no second copy)', () => {
    const value = WORD.slice(1).toLowerCase();
    const walk = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : /\.(ts|mjs|js|py|json|html|md)$/.test(e.name) ? [join(dir, e.name)] : []));
    const files = [...walk(DIR), ...walk(resolve(__dirname))];
    expect(files.length).toBeGreaterThan(FILES.length);
    const typing = files.filter((f) => readFileSync(f, 'utf8').toLowerCase().includes(value)).map((f) => f.slice(ROOT.length + 1));
    expect(typing).toEqual([]);
  });

  it('red control: a line that lays the shape in the plain white, or in a typed colour, is a fault; one that names the reader\'s colour is none', () => {
    expect(typed('a.ts', 'layShape(sink, frames, part, key, f, size, x, y, rot, hit === \'tint\' ? tint.rgb : WHITE, alpha);')).toEqual(['a.ts l.1']);
    expect(typed('a.ts', '\n      if (hit === \'white\') shape(0xfafafa, alpha);')).toEqual(['a.ts l.2']);
    expect(typed('a.ts', 'layShape(sink, frames, part, key, f, size, x, y, rot, hit === \'tint\' ? tint.rgb : pulse, alpha);')).toEqual([]);
    expect(typed('a.ts', 'import { layShape } from \'./shape\'; // WHITE')).toEqual([]);
  });
});
