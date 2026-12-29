import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { layoutGroups, pack, playerLayout, unpack } from '../../pipeline/art/layout-packing.mjs';

describe('independent lazy layout tables', () => {
  it('combines the three required exit prompts but not other windows, scales or immediate screens', () => {
    for (const id of ['leave_prompt', 'restart_confirm', 'end_run_confirm']) {
      expect(playerLayout('/src/ui/layout-maps/map_' + id + '.ts')).toBeNull();
      for (const tail of ['computer', 'ipad_t125']) {
        expect(playerLayout('/src/ui/layouts/' + id + '/prompt_' + tail + '.json')).toBe('layouts-' + tail + '-ride-exits');
      }
    }
    for (const id of ['pause', 'level_up']) {
      expect(playerLayout('/src/ui/layout-maps/map_' + id + '.ts')).toBeNull();
      expect(playerLayout('/src/ui/layouts/' + id + '/prompt_computer.json')).toBe('layouts-computer-' + id);
    }
  });

  it('keeps all ride bars in one smaller window without changing any pose or pulling in another screen', () => {
    const groups = [...layoutGroups(process.cwd())].filter(([name]) => /-(hud|boss_bar)$/.test(name));
    const windows = groups.map(([, paths]) => paths.map((path: string) => {
      expect(playerLayout(path)).toBe('layouts-ride-bars');
      return JSON.parse(readFileSync(path, 'utf8'));
    }));
    const poses = windows.flat();
    const before = windows.map(rows => pack(rows).data).join('');
    const { bytes, data } = pack(poses, 64);
    expect(JSON.stringify(unpack(bytes, data))).toBe(JSON.stringify(poses));
    expect(gzipSync(data).length).toBeLessThan(gzipSync(before).length);
  });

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
