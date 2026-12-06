// THE PART OF THE TWO BODIES THE KNIGHT'S PAINTER CUT (assets-src/body-la1-brigand-crossbowman and
// assets-src/body-la1-warhorn-herald). The lead's word of Dec 5, 2026, 12:20 AM MT: "both part.json.offer of the
// Crossbowman and the Herald become part.json in your own folders (the 23 keys and their 23 edge frames, no flash
// frame, 46 a body)". The shape is the bodies' builder's (assets-src/body-la1-boar-raider/part.json): a key is the
// frame `<key>` of keys/<key>.png, its dark edge the frame `edge-<key>` of edge/<key>.png, each with the sheet it is
// from; the white shape of a hit is made by the draw (src/world/bodies/flash.ts) and is no frame of a part.
// What is held here is read from each folder as it lies: keys/index.json names the keys, and no count is typed.
// SINCE THE BAKE (the lead's ruling of Dec 6, 2026, 12:49 AM MT, and his word of 8:59 AM MT for these folders): the
// dark edge is baked into its key by assets-src/body-common/bake.py, so a key is the frame `<key>` of
// baked/<key>.png, made `of` keys/<key>.png and edge/<key>.png, and the part names no frame `edge-<key>`; the
// bake itself is held by tests/world/rider/bodies-baked.test.ts.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own, and none stands on
// vitest's. This file's tests read a few small text files from the disk and ride no loop of the game.
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const BODIES = ['body-la1-brigand-crossbowman', 'body-la1-warhorn-herald'] as const;

interface Frame { name: string; file: string; from?: string; of?: string[] }
interface Part { part: string; frames: Frame[]; looks: { sets: Record<string, string[]> }[] }
const json = <T>(rel: string): T => JSON.parse(readFileSync(join(ROOT, rel), 'utf8')) as T;

describe.each(BODIES)('%s: its part as the pack reads it', (body) => {
  const dir = join('assets-src', body);
  const at = join(dir, 'part.json');
  const part = (): Part => json<Part>(at);
  const keys = (): Record<string, { sheet: string }> => json<{ keys: Record<string, { sheet: string }> }>(join(dir, 'keys', 'index.json')).keys;

  it('is a part.json, and the offer it was is gone', () => {
    expect(existsSync(join(ROOT, at)), at).toBe(true);
    expect(existsSync(join(ROOT, dir, 'part.json.offer')), 'part.json.offer').toBe(false);
    expect(part().part).toBe(body);
  });

  it('names every cut key as the frame of its baked picture, made of its own picture under keys/ and its dark edge under edge/', () => {
    const frames = new Map(part().frames.map((f) => [f.name, f]));
    for (const key of Object.keys(keys())) {
      expect(frames.get(key)?.file, key).toBe(`baked/${key}.png`);
      expect(frames.get(key)?.of, key).toEqual([`keys/${key}.png`, `edge/${key}.png`]);
    }
  });

  it('names no key\'s dark edge as a frame of its own: the edge is in the key', () => {
    expect(part().frames.filter((f) => f.name.startsWith('edge-')).map((f) => f.name)).toEqual([]);
  });

  it('names no flash frame: the draw makes the white shape of a hit from the key', () => {
    expect(part().frames.filter((f) => f.name.startsWith('flash-') || f.file.startsWith('flash/')).map((f) => f.name)).toEqual([]);
  });

  it('names nothing beside a key, and no frame twice', () => {
    const want = Object.keys(keys()).sort();
    expect(part().frames.map((f) => f.name).sort()).toEqual(want);
  });

  it('names for every frame a picture that lies in the folder and the sheet its key was cut from', () => {
    const cut = keys();
    for (const f of part().frames) {
      expect(existsSync(join(ROOT, dir, f.file)), f.file).toBe(true);
      for (const of of f.of ?? ['no file it is made of']) expect(existsSync(join(ROOT, dir, of)), `${f.name}: ${of}`).toBe(true);
      expect(f.from, f.name).toBe(cut[f.name]?.sheet);
      expect(existsSync(join(ROOT, dir, f.from ?? 'no sheet')), `${f.name}: ${f.from}`).toBe(true);
    }
  });

  it('plays in its sets only keys it names, and every key in one set', () => {
    const sets = part().looks.flatMap((l) => Object.values(l.sets).flat()).sort();
    expect(sets).toEqual(Object.keys(keys()).sort());
  });
});
