// THE FLASH MADE AT THE DRAW, the knight's side (the word: src/contracts/world.ts, `WorldSink.shapeOf`, a frame's
// own alpha in one colour laid where and as `picture` lays the frame; the lead's order of Dec 4, 2026, 6:56 PM MT,
// and its ruling of 11:03 PM MT: the 25 `flash-` frames of the whole keys are OUT OF THE PACK, their files kept in
// assets-src). The white shape of a whole key is that key's own alpha, so a sink that has the word is given the
// key's name and makes the shape; a sink without it is laid none, for no register holds such a frame. The frost's
// white shape is NOT its frost frame's alpha (it is the horse-with-frost's shape less the horse's own,
// assets-src/mount-destrier/frostcut.py), so it stays a stored frame of the pack, laid by `picture`. The near
// wing's (the lead's order of Dec 7, 2026, 12:53 AM MT) is such a one too: the wing's shape where the horse's own
// is not whole (assets-src/mount-destrier/wingcut.py), and its frame holds a shade that is no part of its shape.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { FLAG } from '../../../src/world/index';
import { FROST, HOLY, KNIGHT, MOUNT, WING, riderPainter } from '../../../src/world/rider/index';
import type { FrameBook } from '../../../src/world/rider/index';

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
const paint = (over: Partial<WorldItem>, now: number, word: Word, sinceEnd?: number, register: FrameBook = book): Laid[] => {
  const laid: Laid[] = [];
  const sink: WorldSink = {
    now,
    ...(sinceEnd === undefined ? {} : { sinceEnd }),
    add: () => { throw new Error('the painted rider lays no stand-in shape'); },
    picture: (frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add) => { laid.push({ by: 'picture', frame, x, y, sx, sy, rot, colour: tint, alpha, ax, ay, add: add === true }); },
    ...(word === 'none' ? {} : word === 'cannot' ? { shapeOf: undefined } : { shapeOf: (frame, x, y, sx, sy, rot, colour, alpha, ax, ay, add) => { laid.push({ by: 'shapeOf', frame, x, y, sx, sy, rot, colour, alpha, ax, ay, add: add === true }); } }),
  } as WorldSink;
  riderPainter(register)(item(over), sink);
  return laid;
};
const frost = (l: Laid): boolean => l.frame.split('/')[1]!.startsWith(`${FLASH}${FROST}-`);
const wing = (l: Laid): boolean => l.frame.split('/')[1]!.startsWith(`${FLASH}${WING}-`);
/** A `flash-` frame that is not a whole key's white shape, by its name: the frost's and the wing's. */
const cut = (name: string): boolean => name.startsWith(`${FLASH}${FROST}-`) || name.startsWith(`${FLASH}${WING}-`);
const stored = (l: Laid): boolean => l.by === 'picture' && l.frame.split('/')[1]!.startsWith(FLASH);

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
// the stage that wears the wing is the rig's own word (rig.json `wing.fromStage`). A stage far over it wears, from
// the cut of Holy stage 3 (the lead's ruling of Dec 7, 2026, 6:44 AM MT), three whole pictures instead, whitened by
// the sink's word as every whole key (tests/world/rider/holy-three.test.ts holds what is laid of them)
const HIGH = 9;
const WINGED = `${HOLY}${(JSON.parse(readFileSync(join(ROOT, 'src/world/rider/rig.json'), 'utf8')) as { wing: { fromStage: number } }).wing.fromStage}`;
const GLORY = `${HOLY}${HIGH}`;

describe('the white shapes of the knight and the Destrier, made at the draw where the sink can', () => {
  it('gives a sink that has `shapeOf` every white shape of a whole key by that word under the key\'s own name, and no stored `flash-` frame of a whole key', () => {
    for (const w of WAYS) {
      const got = paint(w.over, w.now, 'has', w.sinceEnd);
      const shapes = got.filter((l) => l.by === 'shapeOf');
      expect(shapes.length, w.name).toBeGreaterThan(0);
      expect(got.filter((l) => stored(l) && !frost(l) && !wing(l)).map((l) => l.frame), w.name).toEqual([]);
      for (const s of shapes) {
        const [part, key] = s.frame.split('/') as [string, string];
        expect([KNIGHT, MOUNT], `${w.name}: ${s.frame}`).toContain(part);
        expect(key.startsWith(FLASH), `${w.name}: ${s.frame}`).toBe(false);
        // the key itself is laid in this picture: the shape is of a layer that is there
        expect(got.some((l) => l.by === 'picture' && l.frame === s.frame), `${w.name}: ${s.frame}`).toBe(true);
      }
    }
  });

  it('lays each shape with the key\'s own numbers of the register, and beside the shapes what a sink without the word is laid: that sink is laid no white shape of a whole key', () => {
    for (const w of WAYS) {
      for (const look of ['', COLD, WINGED, GLORY, `${COLD} ${WINGED}`, `${COLD} ${GLORY}`]) {
        const over = { ...w.over, look };
        const got = paint(over, w.now, 'has', w.sinceEnd);
        for (const s of got.filter((l) => l.by === 'shapeOf')) {
          const f = book(s.frame)!;
          expect([Math.abs(s.sx), s.sy, s.ax, s.ay], `${w.name} ${look}: ${s.frame}`).toEqual([f.wL, f.hL, f.ax, f.ay]);
        }
        expect(got.filter((l) => l.by !== 'shapeOf'), `${w.name} ${look}`).toEqual(paint(over, w.now, 'none', w.sinceEnd));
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

  it('keeps the wing\'s white shape a stored frame under a sink that has the word, in the hit and in the hurt\'s outline', () => {
    for (const w of WAYS.filter((x) => x.sinceEnd === undefined)) {
      const got = paint({ ...w.over, look: WINGED }, w.now, 'has');
      const shapes = got.filter(wing);
      expect(shapes.length, w.name).toBeGreaterThan(0);
      expect(shapes.every((l) => l.by === 'picture'), w.name).toBe(true);
      expect(got.filter((l) => l.by === 'shapeOf' && l.frame.includes(`${WING}-`)), w.name).toEqual([]);
    }
  });

  // THE 25 FRAMES OUT OF THE PACK (the lead's ruling of Dec 4, 2026, 11:03 PM MT: `THE 25 FLASH FRAMES: YES. Out of
  // the PACK, the files kept in assets-src, red first`; 11:50 PM: in one change with the bodies'). No register holds
  // a whole key's `flash-` frame any more, so the painter names none, under any sink and to its register.
  it('names no `flash-` frame of a whole key under any sink, by `picture` or to its register: the stored shapes of the frost and of the wing alone carry the name', () => {
    for (const word of ['has', 'none', 'cannot'] as Word[]) {
      for (const w of WAYS) {
        for (const look of ['', COLD, WINGED, GLORY, `${COLD} ${WINGED}`, `${COLD} ${GLORY}`]) {
          const asked: string[] = [];
          const got = paint({ ...w.over, look }, w.now, word, w.sinceEnd, (name) => { asked.push(name); return book(name); });
          const named = [...asked, ...got.map((l) => l.frame)].filter((n) => n.split('/')[1]!.startsWith(FLASH));
          expect(named.filter((n) => !cut(n.split('/')[1]!)), `${word}, ${w.name} ${look}`).toEqual([]);
          if (word !== 'has') expect(got.filter((l) => l.by === 'shapeOf'), `${word}, ${w.name}`).toEqual([]);
        }
      }
    }
  });

  it('lays a sink that names the word and cannot (undefined, as the scene\'s sink that cuts a picture) what it lays one without the word', () => {
    for (const w of WAYS) for (const look of [COLD, WINGED, GLORY]) expect(paint({ ...w.over, look }, w.now, 'cannot', w.sinceEnd), w.name).toEqual(paint({ ...w.over, look }, w.now, 'none', w.sinceEnd));
  });
});

describe('the carried white shapes against their keys (assets-src/rider/proof/flash-shape.json, made by build-rig.py)', () => {
  type Row = { part: string; name: string; file: string; sha256: string; key: string; keyFile: string; keySha256: string; stored: boolean; sameSize: boolean; sameAnchor: boolean | null; alphaMostApart: number };
  const sha = (rel: string): string => createHash('sha256').update(readFileSync(join(ROOT, rel))).digest('hex');
  const partOf = (folder: string): { name: string; frames: { name: string; file: string }[] } => JSON.parse(readFileSync(join(ROOT, 'assets-src', folder, 'part.json'), 'utf8'));

  it('is of the files carried, names the white shape of every key of both parts and every stored `flash-` frame, and says every whole key\'s white shape is its key\'s size and alpha exactly, the frost\'s and the wing\'s not', () => {
    const proof = JSON.parse(readFileSync(join(ROOT, 'assets-src/rider/proof/flash-shape.json'), 'utf8')) as { frames: Row[] };
    const want: string[] = [];
    for (const folder of [KNIGHT, MOUNT]) {
      for (const f of partOf(folder).frames) {
        if (f.file.startsWith('keys/')) want.push(`${folder}/${FLASH}${f.name}`);
        if (f.name.startsWith(FLASH)) want.push(`${folder}/${f.name}`);
      }
    }
    expect(proof.frames.map((r) => `${r.part}/${r.name}`).sort()).toEqual(want.sort());
    for (const r of proof.frames) {
      expect(sha(`assets-src/${r.part}/${r.file}`), r.name).toBe(r.sha256);
      expect(sha(`assets-src/${r.part}/${r.keyFile}`), r.name).toBe(r.keySha256);
      const cold = cut(r.name);
      // what the painter gives to `shapeOf` is exact and no frame of the pack; what is not exact is the frost's or the wing's, stored
      expect(r.sameSize && r.alphaMostApart === 0, r.name).toBe(!cold);
      expect(r.stored, r.name).toBe(cold);
      if (r.stored) expect(typeof r.sameAnchor, r.name).toBe('boolean');
    }
  });

  it('holds the 25 white shapes of the whole keys out of the pack: neither part.json names a `flash-` frame but the frost\'s and the wing\'s, and each key\'s white shape is still a file of assets-src', () => {
    let kept = 0;
    for (const folder of [KNIGHT, MOUNT]) {
      const frames = partOf(folder).frames;
      expect(frames.filter((f) => f.name.startsWith(FLASH) && !cut(f.name)).map((f) => f.name), folder).toEqual([]);
      expect(frames.filter((f) => f.file.startsWith('flash/')).map((f) => f.file), folder).toEqual([]);
      for (const f of frames.filter((x) => x.file.startsWith('keys/'))) {
        expect(existsSync(join(ROOT, 'assets-src', folder, 'flash', `${f.name}.png`)), `${folder}/flash/${f.name}.png`).toBe(true);
        kept++;
      }
    }
    const proof = JSON.parse(readFileSync(join(ROOT, 'assets-src/rider/proof/flash-shape.json'), 'utf8')) as { frames: Row[] };
    expect(proof.frames.filter((r) => !r.stored)).toHaveLength(kept);
  });
});
