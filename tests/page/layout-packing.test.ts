import { describe, expect, it } from 'vitest';
import { pack, unpack } from '../../pipeline/art/layout-packing.mjs';

describe('independent lazy layout tables', () => {
  it('round-trips UTF-8, long runs, distant repeats and every literal boundary', () => {
    const distinct = Array.from({ length: 40000 }, (_, n) => String.fromCodePoint(0x10000 + n)).join('');
    for (const size of [0, 1, 3, 4, 127, 128, 129, 131, 132, 65535, 65536]) {
      const value = ['x'.repeat(size), distinct.slice(0, size), 'é 中', null, false, 1.25, distinct.slice(0, 300)];
      const { bytes, data } = pack(value);
      expect(data).toMatch(/^[A-Za-z0-9_-]+$/);
      expect(unpack(bytes, data)).toStrictEqual(value);
    }
  });

  it('makes a fresh object at every occurrence without changing property order', () => {
    const row = { z: [{ box: [1, 2] }], a: { text: 'letters' } };
    const { bytes, data } = pack([row, row]);
    const copy = unpack(bytes, data);
    expect(JSON.stringify(copy)).toBe(JSON.stringify([row, row]));
    copy[0].z[0].box[0] = 7;
    expect(copy[1]).toStrictEqual(row);
    expect(unpack(bytes, data)).toStrictEqual([row, row]);
  });

  it('rejects bad distances, truncation and length mismatches instead of falling back', () => {
    const { bytes, data } = pack(['same'.repeat(200)]);
    expect(() => unpack(bytes, data.slice(0, -2))).toThrow();
    expect(() => unpack(bytes - 1, data)).toThrow();
    expect(() => unpack(bytes + 1, data)).toThrow();
    expect(() => unpack(4, 'gAAA')).toThrow();
  });
});
