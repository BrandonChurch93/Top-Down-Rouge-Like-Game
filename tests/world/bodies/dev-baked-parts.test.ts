// THE DEV PAGE KNOWS A BAKED PART BY THE PACK'S OWN WORD, a big body's too (src/world/bodies/dev/baked-parts.ts;
// dev.ts, load). Found Dec 11, 2026, 11:37 PM MT, MEASURED: the judge of the outline stopped with
// "enemy_la1_ironclad_captain.namedElite, wide: the painter laid no frame of the outline" once the Ironclad Captain's
// part said "edge": "baked": the page read the word of its own lines' parts alone.
// What a test of vitest cannot hold is the still itself (a browser's); the judge's record does
// (tests/world/bodies/outline-judge.test.ts: every body of the register, each with a frame of the outline).
// No number of the game is typed here.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { bakedOf } from '../../../src/world/bodies/dev/baked-parts';

describe('the parts of a pack whose edge is baked in their keys (the dev page)', () => {
  it('the pack\'s word of each part, and no part without it', () => {
    expect(bakedOf({ parts: { 'body-b': { edge: 'baked' }, 'body-c': {}, 'body-a': { edge: 'baked' }, 'fx-d': { edge: 'pair' } } })).toEqual(['body-a', 'body-b']);
    expect(bakedOf({})).toEqual([]);
  });

  it('the page reads it of every pack it enters', () => {
    const page = readFileSync(resolve('src/world/bodies/dev/dev.ts'), 'utf8');
    expect(/for \(const name of PACKS\) \{\s*const said = await fetch\(`\$\{base\}\$\{name\}\/pack\.json`\);\s*if \(said\.ok\) for \(const part of bakedOf\(/.test(page)).toBe(true);
  });

  it('a part of the tree that says the word is a part the packer says it of (the word is one: part.json\'s "edge")', () => {
    // the packer copies the word of part.json into pack.json (pipeline/art/pack.mjs); this holds that the sources
    // of this tree say it in the one form the page reads, so that no baked part is missed for its spelling
    const root = resolve('assets-src');
    const said = (existsSync(root) ? readdirSync(root) : []).filter((p) => existsSync(resolve(root, p, 'part.json')))
      .map((p) => [p, (JSON.parse(readFileSync(resolve(root, p, 'part.json'), 'utf8')) as { edge?: unknown }).edge] as const)
      .filter(([, edge]) => edge !== undefined);
    expect(said.filter(([, edge]) => edge !== 'baked')).toEqual([]);
  });
});
