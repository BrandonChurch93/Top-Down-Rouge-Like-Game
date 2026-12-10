// THE DARK EDGE BAKED INTO THE KEYS OF THE FOUR BODIES THE KNIGHT'S PAINTER HOLDS (the Brigand Crossbowman, the
// Warhorn Herald and their two tougher forms). The lead's ruling of Dec 6, 2026, 12:49 AM MT (the dark edge baked
// into its key: the pack holds ONE frame a key) and his word of Dec 6, 2026, 8:59 AM MT: "THE BAKE in your four
// folders: YES, build it now on the head, red first, running the bodies builder's bake.py from his f659d808 without
// committing it". The bake is the bodies builder's script (assets-src/body-common/bake.py): it lays edge/<key>.png
// over keys/<key>.png on the key's own canvas into baked/<key>.png, names that file as the key's frame with the two
// it is made `of`, drops the frames named edge-<key> and writes the word "edge": "baked" into part.json.
// What is held here is read from each folder as it lies; no count and no size is typed.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own, and none stands on
// vitest's. This file's tests decode a body's keys three times over (the key, its edge, the baked) and ride no loop
// of the game.
const LIMIT_MS = 120_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const BODIES = ['body-la1-brigand-crossbowman', 'body-la1-warhorn-herald', 'body-la1-brigand-crossbowman-tougher', 'body-la1-warhorn-herald-tougher'] as const;
const WORD = 'baked';
const EDGE = 'edge-';
const BAKER = '../body-common/bake.py';
/** The most a channel holds (8 bits). */
const FULL = 255;
/** Half a step of a channel: the rounding of the baked picture to 8 bits, and a hair for the arithmetic. */
const ROUNDING = 0.5 + 1e-9;

interface Frame { name: string; file: string; from?: string; of?: string[] }
interface Part { part: string; edge?: string; frames: Frame[]; looks: { sets: Record<string, string[]> }[] }
interface Marks { made_by: string[]; files: Record<string, { original: string; sha256: string }> }
interface Picture { width: number; height: number; data: Uint8Array }
const json = <T>(rel: string): T => JSON.parse(readFileSync(join(ROOT, rel), 'utf8')) as T;
const picture = (rel: string): Picture => decodePng(readFileSync(join(ROOT, rel)), rel) as Picture;
const pngs = (rel: string): string[] => (existsSync(join(ROOT, rel)) ? readdirSync(join(ROOT, rel)).filter((n) => n.endsWith('.png')).sort() : []);

describe.each(BODIES)('%s: its dark edge baked into its keys', (body) => {
  const dir = join('assets-src', body);
  const part = (): Part => json<Part>(join(dir, 'part.json'));
  /** The keys as they lie cut in the folder: one picture a key under keys/. */
  const cut = (): string[] => pngs(join(dir, 'keys')).map((n) => n.slice(0, -'.png'.length));

  it('says the word in its part.json', () => {
    expect(part().edge).toBe(WORD);
  });

  it('names no frame of an edge: the pack holds one frame a key', () => {
    expect(cut().length).toBeGreaterThan(0);
    expect(part().frames.filter((f) => f.name.startsWith(EDGE) || f.file.startsWith('edge/')).map((f) => f.name)).toEqual([]);
    expect(part().frames.map((f) => f.name).sort()).toEqual(cut());
  });

  it('names every key as the frame of its baked picture, made of its key and its edge', () => {
    for (const f of part().frames) {
      expect(f.file, f.name).toBe(`baked/${f.name}.png`);
      expect(f.of, f.name).toEqual([`keys/${f.name}.png`, `edge/${f.name}.png`]);
    }
  });

  it('holds under baked/ one picture a key and nothing else, and keeps keys/ and edge/ whole for the derive script and the outline\'s judge', () => {
    const want = cut().map((key) => `${key}.png`);
    expect(pngs(join(dir, 'baked'))).toEqual(want);
    expect(existsSync(join(ROOT, dir, 'baked')) ? readdirSync(join(ROOT, dir, 'baked')).sort() : []).toEqual(want);
    expect(pngs(join(dir, 'edge'))).toEqual(want);
  });

  it('every baked picture is its edge laid over its key on the key\'s own canvas, pixel for pixel within the rounding to 8 bits', () => {
    const frames = part().frames.filter((f) => f.of !== undefined);
    expect(frames.map((f) => f.name).sort()).toEqual(cut());
    for (const f of frames) {
      const made = picture(join(dir, f.file)), key = picture(join(dir, f.of![0]!)), edge = picture(join(dir, f.of![1]!));
      expect([made.width, made.height, key.width, key.height], f.name).toEqual([edge.width, edge.height, edge.width, edge.height]);
      let most = 0;
      for (let i = 0; i < made.data.length; i += 4) {
        const ea = edge.data[i + 3]! / FULL, ka = key.data[i + 3]! / FULL, out = ea + ka * (1 - ea);
        most = Math.max(most, Math.abs(made.data[i + 3]! - out * FULL));
        if (out > 0) for (let c = 0; c < 3; c += 1) most = Math.max(most, Math.abs(made.data[i + c]! - (edge.data[i + c]! * ea + key.data[i + c]! * ka * (1 - ea)) / out));
      }
      expect(`${f.name} ${most <= ROUNDING}`).toBe(`${f.name} true`);
    }
  });

  it('where the edge holds no ink the baked picture is the key, byte for byte: the bake moves no pixel outside the edge', () => {
    for (const f of part().frames.filter((x) => x.of !== undefined)) {
      const made = picture(join(dir, f.file)), key = picture(join(dir, f.of![0]!)), edge = picture(join(dir, f.of![1]!));
      let inked = 0, moved = 0;
      for (let i = 0; i < made.data.length; i += 4) {
        if (edge.data[i + 3]! > 0) { inked += 1; continue; }
        // a pixel with no paint at all holds no colour to tell
        if (key.data[i + 3]! === 0 && made.data[i + 3]! === 0) continue;
        for (let c = 0; c < 4; c += 1) if (made.data[i + c]! !== key.data[i + c]!) { moved += 1; break; }
      }
      expect(inked, `${f.name}: no edge laid`).toBeGreaterThan(0);
      expect(`${f.name} ${moved}`).toBe(`${f.name} 0`);
    }
  });

  it('the trail of its marks names the baker and every baked picture with its key\'s original', () => {
    const marks = json<Marks>(join(dir, 'marks.json'));
    expect(marks.made_by).toContain(BAKER);
    const at = (file: string): string => `assets-src/${body}/${file}`;
    for (const f of part().frames) {
      expect(marks.files[at(f.file)], f.file).toBeDefined();
      expect(marks.files[at(f.file)], f.file).toEqual(marks.files[at(`keys/${f.name}.png`)]);
    }
  });
});
