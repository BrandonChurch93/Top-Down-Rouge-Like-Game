// The rider's keys on disk: every frame the code lays is in a manifest, every frame names the tool's untouched
// file it was cut from, and that file is the one the recipe hashed.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { KNIGHT, MOUNT, PACK } from '../../../src/world/rider/index';
import rig from '../../../src/world/rider/rig.json';

const ROOT = resolve(__dirname, '..', '..', '..');
const folder = (part: string): string => join(ROOT, 'assets-src', part);
interface Frame { name: string; file: string; anchor: number[]; from: string }
interface Part { part: string; pack: string; size: { px: number; L: number; pick: string }; frames: Frame[] }
const manifest = (part: string): Part => JSON.parse(readFileSync(join(folder(part), 'part.json'), 'utf8')) as Part;
const sha = (path: string): string => createHash('sha256').update(readFileSync(path)).digest('hex');

describe('the keys of the knight on the Destrier', () => {
  const mount = manifest(MOUNT), knight = manifest(KNIGHT);

  it('go to the pack the painter is named for, at a size picked with the plan\'s file and line', () => {
    for (const m of [mount, knight]) {
      expect(m.pack).toBe(PACK);
      expect(m.size.L).toBe(1);
      expect(m.size.pick).toMatch(/game-plan\/BALANCE-feel\.md l\.\d+/);
    }
  });

  it('hold every frame the painter lays: each key, its outline pair (the cape has none) and its white shape', () => {
    const names = (m: Part) => new Set(m.frames.map((f) => f.name));
    const horse = [...rig.gallop, ...rig.halt].map((s) => `horse-${s}`);
    for (const key of [...horse, ...rig.mane, ...rig.tail]) for (const pre of ['', 'edge-', 'flash-']) expect(names(mount), `${pre}${key}`).toContain(`${pre}${key}`);
    for (const key of ['knight', ...rig.cape]) for (const pre of ['', 'flash-']) expect(names(knight), `${pre}${key}`).toContain(`${pre}${key}`);
    expect(names(knight)).toContain('edge-knight');
    for (const cape of rig.cape) expect(names(knight)).not.toContain(`edge-${cape}`);
    expect(Object.keys(rig.states).sort()).toEqual([...rig.gallop, ...rig.halt].sort());
  });

  it('name, frame by frame, a file that is there and the tool\'s untouched original it comes from, by the sha256 kept at the cut', () => {
    for (const m of [mount, knight]) {
      const index = (JSON.parse(readFileSync(join(folder(m.part), 'keys', 'index.json'), 'utf8')) as { keys: Record<string, { sheet: string; sheetSha256: string }> }).keys;
      const recipe = readFileSync(join(folder(m.part), 'RECIPE.md'), 'utf8');
      for (const f of m.frames) {
        expect(existsSync(join(folder(m.part), f.file)), f.file).toBe(true);
        expect(f.from).toMatch(/^original\/[\w-]+\.png$/);
        const key = index[f.name.replace(/^(edge|flash)-/, '')]!;
        expect(join(ROOT, key.sheet)).toBe(join(folder(m.part), f.from));
        expect(sha(join(folder(m.part), f.from)), f.from).toBe(key.sheetSha256);
        expect(recipe).toContain(key.sheetSha256);
      }
    }
  });
});
