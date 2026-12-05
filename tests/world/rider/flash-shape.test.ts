// THE FLASH MADE AT THE DRAW, the knight's side (the lead's order of Dec 4, 2026, 6:56 PM MT: `lay sink.shapeOf
// where the sink has it and your stored flash frame where it has not, red first. Your 10 frost-horse flash frames
// stay stored. Both ways stand this round`; the word: src/contracts/world.ts, `WorldSink.shapeOf`, a frame's own
// alpha in one colour laid where and as `picture` lays the frame). The white shape of a whole key is that key's
// own alpha, so a sink that has the word is given the key's name and makes the shape; a sink without it is given
// the stored `flash-` frame, as before the word. The frost's white shape is NOT its frost frame's alpha (it is the
// horse-with-frost's shape less the horse's own, assets-src/mount-destrier/frostcut.py), so it stays stored.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { FLAG } from '../../../src/world/index';
import { CAPE, FLASH_LINE, FROST, KNIGHT, MOUNT, riderPainter } from '../../../src/world/rider/index';
import type { FrameBook, Proof } from '../../../src/world/rider/index';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own, and none stands on
// vitest's. This file's tests read carried files and ride no loop.
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const FLASH = 'flash-';
const item = (over: Partial<WorldItem> = {}): WorldItem => ({ kind: 'rider', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: '', form: '', t: 0, value: 1, flags: 0, speed: 5, ...over });
type Laid = { by: 'picture' | 'shapeOf'; frame: string; x: number; y: number; sx: number; sy: number; rot: number; colour: number; alpha: number; ax: number | undefined; ay: number | undefined; add: boolean };
// A register of the test's own (no size of the game): a key and its white shape have one size and one anchor, as
// the carried files have (the last test), and every other frame another, so that numbers of a wrong frame show.
const book: FrameBook = (name) => {
  const key = name.replace(`/${FLASH}`, '/');
  let n = 0;
  for (const c of key) n += c.charCodeAt(0);
  return { wL: 1 + (n % 7) / 8, hL: 2 + (n % 5) / 8, ax: (1 + (n % 3)) / 4, ay: (1 + (n % 4)) / 8 };
};
type Word = 'has' | 'none' | 'cannot';
/** What the painter lays for an item: `has` a sink with the word, `none` one without, `cannot` one that names it undefined (the scene's sink that cuts a picture, src/scenes/level/table.ts, `cutBy`). */
const paint = (over: Partial<WorldItem>, now: number, word: Word, sinceEnd?: number, proof?: Proof): Laid[] => {
  const laid: Laid[] = [];
  const sink: WorldSink = {
    now,
    ...(sinceEnd === undefined ? {} : { sinceEnd }),
    add: () => { throw new Error('the painted rider lays no stand-in shape'); },
    picture: (frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add) => { laid.push({ by: 'picture', frame, x, y, sx, sy, rot, colour: tint, alpha, ax, ay, add: add === true }); },
    ...(word === 'none' ? {} : word === 'cannot' ? { shapeOf: undefined } : { shapeOf: (frame, x, y, sx, sy, rot, colour, alpha, ax, ay, add) => { laid.push({ by: 'shapeOf', frame, x, y, sx, sy, rot, colour, alpha, ax, ay, add: add === true }); } }),
  } as WorldSink;
  (proof ? riderPainter(book, CAPE, true, FLASH_LINE, proof) : riderPainter(book))(item(over), sink);
  return laid;
};
const frost = (l: Laid): boolean => l.frame.split('/')[1]!.startsWith(`${FLASH}${FROST}-`);
const stored = (l: Laid): boolean => l.by === 'picture' && l.frame.split('/')[1]!.startsWith(FLASH);
/** A shape read as the stored frame it stands for: `<part>/<key>` by `shapeOf` is `<part>/flash-<key>` by `picture`. */
const asStored = (l: Laid): Laid => (l.by === 'shapeOf' ? { ...l, by: 'picture', frame: l.frame.replace('/', `/${FLASH}`) } : l);

// Every way the painter lays a white shape: the hit's (the scene's bit), the hurt's outline (the ticks after a
// hit), both, facing left, at a halt, and the fall's own flash by the sink's ticks since the end.
const fallen: Partial<WorldItem> = { state: 'down', stateSince: 300, flags: FLAG.down | FLAG.flash };
const WAYS: { name: string; over: Partial<WorldItem>; now: number; sinceEnd?: number }[] = [
  { name: 'the hit at a gallop', over: { flags: FLAG.flash }, now: 7 },
  { name: 'the hit at a halt', over: { flags: FLAG.flash, speed: 0 }, now: 7 },
  { name: 'the hit facing left', over: { flags: FLAG.flash, facing: -1 }, now: 7 },
  { name: 'the hurt\'s outline', over: { hitAt: 300 }, now: 302 },
  { name: 'the hurt\'s outline in the hit', over: { hitAt: 300, flags: FLAG.flash }, now: 300 },
  { name: 'the first tick of the fall', over: fallen, now: 300, sinceEnd: 0 },
];
const COLD = `${FROST}1`;

describe('the white shapes of the knight and the Destrier, made at the draw where the sink can', () => {
  it('gives a sink that has `shapeOf` every white shape of a whole key by that word under the key\'s own name, and no stored `flash-` frame of a whole key', () => {
    for (const w of WAYS) {
      const got = paint(w.over, w.now, 'has', w.sinceEnd);
      const shapes = got.filter((l) => l.by === 'shapeOf');
      expect(shapes.length, w.name).toBeGreaterThan(0);
      expect(got.filter((l) => stored(l) && !frost(l)).map((l) => l.frame), w.name).toEqual([]);
      for (const s of shapes) {
        const [part, key] = s.frame.split('/') as [string, string];
        expect([KNIGHT, MOUNT], `${w.name}: ${s.frame}`).toContain(part);
        expect(key.startsWith(FLASH), `${w.name}: ${s.frame}`).toBe(false);
        // the key itself is laid in this picture: the shape is of a layer that is there
        expect(got.some((l) => l.by === 'picture' && l.frame === s.frame), `${w.name}: ${s.frame}`).toBe(true);
      }
    }
  });

  it('lays each shape with the numbers and in the place of the order of the stored frame it stands for: read as stored frames, the lays are those of a sink without the word', () => {
    for (const w of WAYS) {
      for (const look of ['', COLD]) {
        const over = { ...w.over, look };
        expect(paint(over, w.now, 'has', w.sinceEnd).map(asStored), `${w.name} ${look}`).toEqual(paint(over, w.now, 'none', w.sinceEnd));
      }
    }
  });

  it('keeps the frost\'s white shape a stored frame under a sink that has the word, in the hit and in the hurt\'s outline', () => {
    for (const w of WAYS.filter((x) => x.sinceEnd === undefined)) {
      const got = paint({ ...w.over, look: COLD }, w.now, 'has');
      const cold = got.filter(frost);
      expect(cold.length, w.name).toBeGreaterThan(0);
      expect(cold.every((l) => l.by === 'picture'), w.name).toBe(true);
      expect(got.filter((l) => l.by === 'shapeOf' && l.frame.includes(FROST)), w.name).toEqual([]);
    }
  });

  it('lays the stored frames for a sink that names the word and cannot (undefined, as the scene\'s sink that cuts a picture)', () => {
    for (const w of WAYS) {
      const got = paint({ ...w.over, look: COLD }, w.now, 'cannot', w.sinceEnd);
      expect(got.filter((l) => l.by === 'shapeOf'), w.name).toEqual([]);
      expect(got, w.name).toEqual(paint({ ...w.over, look: COLD }, w.now, 'none', w.sinceEnd));
    }
  });

  it('lays the stored frames under a sink that has the word when a proof page asks for them (Proof, `stored`: the two ways side by side on one page); the game asks for none', () => {
    for (const w of WAYS) {
      const got = paint({ ...w.over, look: COLD }, w.now, 'has', w.sinceEnd, { stored: true });
      expect(got.filter((l) => l.by === 'shapeOf'), w.name).toEqual([]);
      expect(got, w.name).toEqual(paint({ ...w.over, look: COLD }, w.now, 'none', w.sinceEnd));
    }
  });
});

describe('the carried white shapes against their keys (assets-src/rider/proof/flash-shape.json, made by build-rig.py)', () => {
  type Row = { part: string; name: string; file: string; sha256: string; key: string; keyFile: string; keySha256: string; sameSize: boolean; sameAnchor: boolean; alphaMostApart: number };
  const sha = (rel: string): string => createHash('sha256').update(readFileSync(join(ROOT, rel))).digest('hex');
  const partOf = (folder: string): { name: string; frames: { name: string; file: string }[] } => JSON.parse(readFileSync(join(ROOT, 'assets-src', folder, 'part.json'), 'utf8'));

  it('is of the files carried, names every `flash-` frame of both parts, and says every whole key\'s white shape is its key\'s size, alpha and anchor exactly, the frost\'s not', () => {
    const proof = JSON.parse(readFileSync(join(ROOT, 'assets-src/rider/proof/flash-shape.json'), 'utf8')) as { frames: Row[] };
    const want: string[] = [];
    for (const folder of [KNIGHT, MOUNT]) for (const f of partOf(folder).frames) if (f.name.startsWith(FLASH)) want.push(`${folder}/${f.name}`);
    expect(proof.frames.map((r) => `${r.part}/${r.name}`).sort()).toEqual(want.sort());
    for (const r of proof.frames) {
      expect(sha(`assets-src/${r.part}/${r.file}`), r.name).toBe(r.sha256);
      expect(sha(`assets-src/${r.part}/${r.keyFile}`), r.name).toBe(r.keySha256);
      const exact = r.sameSize && r.sameAnchor && r.alphaMostApart === 0;
      // what the painter gives to `shapeOf` is exact; what is not exact is the frost's, which it keeps stored
      expect(exact, r.name).toBe(!r.name.startsWith(`${FLASH}${FROST}-`));
    }
  });
});
