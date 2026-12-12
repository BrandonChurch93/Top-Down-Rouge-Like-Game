// THE TARGET HANDED TO THE PACKER BY THE EFFECTS' TESTS (the sheets' builder's line of Dec 10, 2026, 5:49 PM MT:
// "Nine of your files hand buildPart the whole answer of sharpest() where it takes the pixels for 1 L ... wL, hL,
// ax, ay come out the same both ways; the pictures (f.img) come out NaN wide and of no byte ... one that later reads
// a picture there would read nothing"). buildPart (pipeline/art/pack.mjs) takes the pixels for 1 L, a number: the
// answer of sharpest() is an object that holds that number by the name pxPerL. This clause reads the test files of
// this folder as text and holds every call to that number, so that the packer may refuse a target that is none.
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const HERE = dirname(fileURLToPath(import.meta.url));
const SELF = 'pack-target.test.ts';

/** The second thing handed in every call of buildPart in a file's text: from the first comma at the call's own depth to the call's end. */
function targets(text: string): string[] {
  const out: string[] = [];
  const call = 'buildPart' + '(';
  for (let at = text.indexOf(call); at >= 0; at = text.indexOf(call, at + 1)) {
    let depth = 1, comma = -1, i = at + call.length;
    for (; i < text.length && depth > 0; i++) {
      const c = text[i]!;
      if (c === '(' || c === '[' || c === '{') depth++;
      else if (c === ')' || c === ']' || c === '}') depth--;
      else if (c === ',' && depth === 1 && comma < 0) comma = i;
    }
    if (comma < 0) continue; // the name in an import or a comment: no call with a target
    let end = i - 1;
    // a third thing handed (the root) ends the target
    for (let j = comma + 1, d = 0; j < i - 1; j++) {
      const c = text[j]!;
      if (c === '(' || c === '[' || c === '{') d++;
      else if (c === ')' || c === ']' || c === '}') d--;
      else if (c === ',' && d === 0) { end = j; break; }
    }
    out.push(text.slice(comma + 1, end).trim());
  }
  return out;
}

describe('the target the effects\' tests hand the packer', () => {
  it('reads a call\'s target as written (the reader of this clause is itself held)', () => {
    const name = 'buildPart';
    expect(targets(`const a = ${name}(read.part, sharpest());`)).toEqual(['sharpest()']);
    expect(targets(`for (const f of (${name}(read.part, sharpest().pxPerL) as { frames: X[] }).frames) go(f);`)).toEqual(['sharpest().pxPerL']);
    expect(targets(`${name}(read.part, (sharpest() as { pxPerL: number }).pxPerL, root)`)).toEqual(['(sharpest() as { pxPerL: number }).pxPerL']);
    expect(targets(`import { ${name}, sharpest } from 'x';`)).toEqual([]);
  });
  it('EVERY CALL OF buildPart IN THIS FOLDER HANDS THE PIXELS FOR 1 L, A NUMBER BY ITS NAME pxPerL, never the whole answer of sharpest()', () => {
    const files = readdirSync(HERE).filter((f) => f.endsWith('.test.ts') && f !== SELF).sort();
    expect(files.length).toBeGreaterThan(20);
    const calls = files.flatMap((f) => targets(readFileSync(join(HERE, f), 'utf8')).map((t) => ({ f, t })));
    // the clause holds something: the folder's tests do pack parts
    expect(calls.length).toBeGreaterThan(20);
    const whole = calls.filter((c) => !c.t.endsWith('.pxPerL')).map((c) => `${c.f}: ${c.t}`);
    expect(whole).toEqual([]);
  });
});
