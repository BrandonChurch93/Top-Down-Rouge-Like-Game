// THE SET A FRAME IS LAID WITH (pipeline/art/pack.mjs, setOf and LAYERS): the name of the key it is a layer of,
// itself where it is no layer.
//
// WHY THIS FILE: tests/world/sheets/lay.test.ts asks setOf of the packs as they ship and takes four minutes; the
// sweep of pack.mjs of Dec 11, 2026 (work/reports/sheets_builder.md) found ten changes of the function's six lines
// that no quicker file turned red. These clauses ask the function alone, of names the test makes, in no time.
import { describe, expect, it } from 'vitest';
import { EDGE, LAYERS, setOf } from '../../../pipeline/art/pack.mjs';

const layers = LAYERS as string[];
const edge = EDGE as string;
const set = (key: string, names: string[]): string => (setOf as (key: string, names: Set<string>) => string)(key, new Set(names));

// the test's own names: two parts that hold a key of the same name, and a second key
const PART = 'body';
const OTHER = 'other-body';
const KEY = 'walk_0';
const SECOND = 'walk_1';

describe('the set a frame is laid with', () => {
  it('names the layers, the dark edge among them, each a word that ends in a dash', () => {
    expect(layers.length).toBeGreaterThan(1);
    expect(layers).toContain(edge);
    expect(new Set(layers).size).toBe(layers.length);
    for (const layer of layers) expect(layer).toMatch(/^[a-z]+-$/);
  });

  it('a key that is no layer is its own set, by its part and its name whole', () => {
    expect(set(`${PART}/${KEY}`, [`${PART}/${KEY}`, `${PART}/${SECOND}`])).toBe(`${PART}/${KEY}`);
    expect(set(`${PART}/${SECOND}`, [`${PART}/${KEY}`, `${PART}/${SECOND}`])).toBe(`${PART}/${SECOND}`);
  });

  it('each layer of a key is of the key\'s set: the part kept, the layer\'s word gone, the key whole', () => {
    for (const layer of layers) {
      const names = [`${PART}/${KEY}`, `${PART}/${layer}${KEY}`, `${PART}/${SECOND}`];
      expect(set(`${PART}/${layer}${KEY}`, names)).toBe(`${PART}/${KEY}`);
      expect(set(`${PART}/${KEY}`, names)).toBe(`${PART}/${KEY}`);
    }
  });

  it('a layer of a layer is of the key\'s set too: every pair of two layers, in both orders', () => {
    for (const outer of layers) for (const inner of layers) {
      const names = [`${PART}/${KEY}`, `${PART}/${inner}${KEY}`, `${PART}/${outer}${inner}${KEY}`];
      expect(set(`${PART}/${outer}${inner}${KEY}`, names)).toBe(`${PART}/${KEY}`);
    }
  });

  it('a key that merely begins with a layer\'s word stays a key: what is left of it is no frame of the pack', () => {
    for (const layer of layers) {
      // no frame `${PART}/${KEY}` in the pack
      expect(set(`${PART}/${layer}${KEY}`, [`${PART}/${layer}${KEY}`, `${PART}/${SECOND}`])).toBe(`${PART}/${layer}${KEY}`);
      // the layer of a layer whose key is not there stops at the layer that is
      expect(set(`${PART}/${layer}${edge}${KEY}`, [`${PART}/${layer}${edge}${KEY}`, `${PART}/${edge}${KEY}`])).toBe(`${PART}/${edge}${KEY}`);
    }
  });

  it('what is left must be a frame of the SAME part: the same name in another part makes no set', () => {
    for (const layer of layers) {
      const names = [`${OTHER}/${KEY}`, `${PART}/${layer}${KEY}`];
      expect(set(`${PART}/${layer}${KEY}`, names)).toBe(`${PART}/${layer}${KEY}`);
    }
  });

  it('a frame that is in the pack under a layer\'s name of another key is not taken for it: the word must begin the name', () => {
    // `${KEY}` does not begin with a layer's word, though a frame of the pack ends as it does past a layer's length
    let asked = 0;
    for (const layer of layers) {
      const tail = KEY.slice(layer.length);
      if (!tail) continue;
      asked += 1;
      expect(set(`${PART}/${KEY}`, [`${PART}/${KEY}`, `${PART}/${tail}`])).toBe(`${PART}/${KEY}`);
    }
    // the clause asks something: were every layer's word as long as the key, it would ask nothing
    expect(asked).toBeGreaterThan(0);
  });
});
