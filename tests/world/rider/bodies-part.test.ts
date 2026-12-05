// THE PART OF THE TWO BODIES THE KNIGHT'S PAINTER CUT (assets-src/body-la1-brigand-crossbowman and
// assets-src/body-la1-warhorn-herald). The lead's word of Dec 5, 2026, 12:20 AM MT: "both part.json.offer of the
// Crossbowman and the Herald become part.json in your own folders (the 23 keys and their 23 edge frames, no flash
// frame, 46 a body)". The shape is the bodies' builder's (assets-src/body-la1-boar-raider/part.json): a key is the
// frame `<key>` of keys/<key>.png, its dark edge the frame `edge-<key>` of edge/<key>.png, each with the sheet it is
// from; the white shape of a hit is made by the draw (src/world/bodies/flash.ts) and is no frame of a part.
// What is held here is read from each folder as it lies: keys/index.json names the keys, and no count is typed.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own, and none stands on
// vitest's. This file's tests read a few small text files from the disk and ride no loop of the game.
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const BODIES = ['body-la1-brigand-crossbowman', 'body-la1-warhorn-herald'] as const;

interface Frame { name: string; file: string; from?: string }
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

  it('names every cut key as the frame of its own picture under keys/', () => {
    const frames = new Map(part().frames.map((f) => [f.name, f]));
    for (const key of Object.keys(keys())) expect(frames.get(key)?.file, key).toBe(`keys/${key}.png`);
  });

  it('names every key\'s dark edge as the frame edge-<key> of its picture under edge/', () => {
    const frames = new Map(part().frames.map((f) => [f.name, f]));
    for (const key of Object.keys(keys())) expect(frames.get(`edge-${key}`)?.file, key).toBe(`edge/${key}.png`);
  });

  it('names no flash frame: the draw makes the white shape of a hit from the key', () => {
    expect(part().frames.filter((f) => f.name.startsWith('flash-') || f.file.startsWith('flash/')).map((f) => f.name)).toEqual([]);
  });

  it('names nothing beside a key and its edge, and no frame twice', () => {
    const want = Object.keys(keys()).flatMap((key) => [key, `edge-${key}`]).sort();
    expect(part().frames.map((f) => f.name).sort()).toEqual(want);
  });

  it('names for every frame a picture that lies in the folder and the sheet its key was cut from', () => {
    const cut = keys();
    for (const f of part().frames) {
      expect(existsSync(join(ROOT, dir, f.file)), f.file).toBe(true);
      expect(f.from, f.name).toBe(cut[f.name.replace(/^edge-/, '')]?.sheet);
      expect(existsSync(join(ROOT, dir, f.from ?? 'no sheet')), `${f.name}: ${f.from}`).toBe(true);
    }
  });

  it('plays in its sets only keys it names, and every key in one set', () => {
    const sets = part().looks.flatMap((l) => Object.values(l.sets).flat()).sort();
    expect(sets).toEqual(Object.keys(keys()).sort());
  });
});
