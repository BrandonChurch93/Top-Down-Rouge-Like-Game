// The rider's keys on disk: every frame the code lays is in a manifest, every frame names the tool's untouched
// file it was cut from, and that file is the one the recipe hashed.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { KNIGHT, MOUNT, PACK } from '../../../src/world/rider/index';
import rig from '../../../src/world/rider/rig.json';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own, and none stands on
// vitest's. This file's tests read carried files and ride no loop.
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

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

  it('hold every frame the painter lays: each key and its outline pair; its white shape is made at the draw of the key itself and is no frame of the pack (the lead\'s ruling of Dec 4, 2026, 11:03 PM MT)', () => {
    const names = (m: Part) => new Set(m.frames.map((f) => f.name));
    const horse = [...rig.gallop, ...rig.halt, ...rig.rear].map((s) => `horse-${s}`);
    for (const key of [...horse, ...rig.mane, ...rig.tail]) for (const pre of ['', 'edge-']) expect(names(mount), `${pre}${key}`).toContain(`${pre}${key}`);
    for (const key of ['knight', ...rig.fall, ...rig.cape, ...rig.capeHang]) for (const pre of ['', 'edge-']) expect(names(knight), `${pre}${key}`).toContain(`${pre}${key}`);
    for (const key of [...horse, ...rig.mane, ...rig.tail]) expect(names(mount), `flash-${key}`).not.toContain(`flash-${key}`);
    for (const key of ['knight', ...rig.fall, ...rig.cape, ...rig.capeHang]) expect(names(knight), `flash-${key}`).not.toContain(`flash-${key}`);
    expect(Object.keys(rig.states).sort()).toEqual([...rig.gallop, ...rig.halt, ...rig.rear].sort());
    // the death moment plays on keys the rig holds
    expect(rig.rear.length).toBeGreaterThan(0);
    expect(rig.fall).toHaveLength(2);
    for (const [, key] of rig.fallPlay.keys as [number, string][]) expect(['halt', ...rig.rear]).toContain(key);
  });

  it('leave the narrow gaps open (BALANCE-feel l.214): the cut says, for every key with an edge, how many pixels of gap it left unfilled, and the legs, the hair and the knight have some', () => {
    for (const folder of ['assets-src/mount-destrier', 'assets-src/rider']) {
      const index = JSON.parse(readFileSync(join(ROOT, folder, 'keys/index.json'), 'utf8')) as { keys: Record<string, { openGapPx?: number }> };
      const part = JSON.parse(readFileSync(join(ROOT, folder, 'part.json'), 'utf8')) as { frames: { name: string }[] };
      const edged = part.frames.filter((f) => f.name.startsWith('edge-')).map((f) => f.name.slice('edge-'.length));
      expect(edged.length).toBeGreaterThan(0);
      for (const key of edged) expect(index.keys[key]!.openGapPx, key).toBeGreaterThan(0);
      for (const [key, k] of Object.entries(index.keys)) if (!edged.includes(key)) expect(k.openGapPx, key).toBeUndefined();
    }
  });

  it('stand on the ground: a key that stands on a hoof has its lowest hoof where the standing horse has it, and a key in the air is not below it', () => {
    const states = rig.states as Record<string, { hoof: number; touch: boolean }>;
    const standing = states[rig.halt[0]!]!.hoof;
    const onHoof = rig.gallop.filter((k) => states[k]!.touch);
    // the stride has keys on the ground and keys in the air
    expect(onHoof.length).toBeGreaterThanOrEqual(2);
    expect(onHoof.length).toBeLessThan(rig.gallop.length);
    for (const k of [...rig.gallop, ...rig.halt, ...rig.rear]) {
      if (states[k]!.touch) expect(states[k]!.hoof, k).toBeCloseTo(standing, 3);
      else expect(states[k]!.hoof, k).toBeLessThan(standing);
    }
  });

  it('name, frame by frame, a file that is there and the tool\'s untouched original it comes from, by the sha256 kept at the cut', () => {
    for (const m of [mount, knight]) {
      const index = (JSON.parse(readFileSync(join(folder(m.part), 'keys', 'index.json'), 'utf8')) as { keys: Record<string, { sheet: string; sheetSha256: string }> }).keys;
      const recipe = readFileSync(join(folder(m.part), 'RECIPE.md'), 'utf8');
      for (const f of m.frames) {
        expect(existsSync(join(folder(m.part), f.file)), f.file).toBe(true);
        expect(f.from).toMatch(/^original\/[\w-]+\.png$/);
        if (f.name.startsWith('aura-')) {
          // the ring's segment and the fleck of the safety after a rise: cut from a byte copy of the effects' untouched sheet
          const theirs = JSON.parse(readFileSync(join(ROOT, 'assets-src', 'fx-rings', 'pieces', 'index.json'), 'utf8')) as { sheet: string; sha256: string };
          expect(f.from).toBe(theirs.sheet);
          expect(sha(join(folder(m.part), f.from)), f.from).toBe(theirs.sha256);
          expect(recipe).toContain(theirs.sha256);
          continue;
        }
        // a frame of the frost on the horse's nose is cut from its own take (assets-src/mount-destrier/frostcut.py)
        // and a frame of the near wing from its own (assets-src/mount-destrier/wingcut.py); each of the three pictures
        // of Holy stage 3 from its own (assets-src/mount-destrier/holycut.py)
        const cut = ['frost', 'wing', 'holy', 'halo', 'wear'].find((dir) => f.file.startsWith(`${dir}/`));
        const own = cut ? (JSON.parse(readFileSync(join(folder(m.part), cut, 'index.json'), 'utf8')) as { keys: typeof index }).keys : index;
        const key = own[f.name.replace(/^(edge|flash|rim)-/, '')]!;
        expect(join(ROOT, key.sheet)).toBe(join(folder(m.part), f.from));
        expect(sha(join(folder(m.part), f.from)), f.from).toBe(key.sheetSha256);
        expect(recipe).toContain(key.sheetSha256);
      }
    }
  });
});
