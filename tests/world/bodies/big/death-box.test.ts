// The box of a dying big body's own picture (work/OWED.md, O1098; src/world/bodies/big/index.ts, bigDeathBoxL):
// what the effects' painter reads of a dying giant, elite or boss of this folder, by the form of the small
// bodies' `deathBoxL` (src/world/bodies/index.ts). No number of the game is typed: the frame's facts and the
// place of the item are the test's own.
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../../src/contracts/world';
import type { FrameBook, FrameFacts } from '../../../../src/world/bodies/regular';
import { BODIES, TOPS, WAITING, bigDeathBoxL, bigTopL, deathTicks, ogreBody } from '../../../../src/world/bodies/big/index';
import keysJson from '../../../../src/world/bodies/big/keys.json';
import { partKeys } from '../../../../src/world/bodies/big/plan';
import type { PartName } from '../../../../src/world/bodies/big/plan';

const KEYS = Object.keys(keysJson.parts) as PartName[];

/** A frame of a test: wider to the right of its anchor than to the left, taller above it than under it. */
const FACTS: FrameFacts = { wL: 4, hL: 2, ax: 0.25, ay: 0.875 };
const every: FrameBook = () => FACTS;
const partOf = (look: string, form: string): PartName => KEYS.find((k) => partKeys(k).look === look && partKeys(k).form === form)!;
/** A part with a death of its own: one that holds a death clip. The Warchief's standard holds none (the rules fade it with its boss). */
const dies = (look: string, form: string): boolean => partKeys(partOf(look, form)).clips['death'] !== undefined;

describe('bigDeathBoxL: a dying big body\'s own picture', () => {
  it('answers every big body the game names: its first death key about its place, and a death that lasts', () => {
    expect(BODIES.length).toBeGreaterThan(0);
    expect(BODIES.some((b) => dies(b.look, b.form))).toBe(true);
    for (const b of BODIES.filter((l) => dies(l.look, l.form))) {
      const part = partOf(b.look, b.form);
      const only: FrameBook = (asked) => (asked === `${part}/death-1` ? FACTS : null);
      const box = bigDeathBoxL(b.look, b.form, undefined, only);
      expect(box, `${b.look} ${b.form}`).toMatchObject({ left: 1, right: 3, up: 1.75, down: 0.25 });
      expect(box!.ticks, b.look).toBeGreaterThan(0);
    }
  });

  it('grows with the item\'s size as the body\'s top does, and is the size of the data where no size is given', () => {
    for (const t of TOPS.filter((l) => dies(l.look, l.form))) {
      const plain = bigDeathBoxL(t.look, t.form, undefined, every)!;
      const top = bigTopL(t.look, t.form)!, twice = bigTopL(t.look, t.form, 1)! / top;
      const grown = bigDeathBoxL(t.look, t.form, 1, every)!;
      expect(grown.left / plain.left, t.look).toBeCloseTo(twice, 9);
      expect(grown.up / plain.up, t.look).toBeCloseTo(twice, 9);
      expect(grown.right / plain.right, t.look).toBeCloseTo(twice, 9);
      expect(grown.down / plain.down, t.look).toBeCloseTo(twice, 9);
      expect(grown.ticks).toBe(plain.ticks);
      expect(bigDeathBoxL(t.look, t.form, 0, every)).toEqual(plain);
    }
  });

  it('is the box a boss\'s painter lays the first death key in once the hitstop is over, and its ticks are the death\'s', async () => {
    const { bigPainter } = await import('../../../../src/world/bodies/big/painter');
    const body = ogreBody(), frames = every, laid: number[][] = [];
    const first = `${body.part}/death-1`, dead = 100, now = dead + body.clips.times.deathHitstop;
    const sink = { now, add: () => { /* none */ }, picture: (frame: string, x: number, y: number, sx: number, sy: number, _r: number, _t: number, _a: number, ax = 0.5, ay = 0.5) => { if (frame === first) laid.push([x - sx * ax, x + sx * (1 - ax), y - sy * ay, y + sy * (1 - ay)]); } } as unknown as WorldSink;
    bigPainter(body, frames)({ kind: 'enemy', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: body.id, form: 'boss', t: 0, value: 1, flags: 0, deadAt: dead } as WorldItem, sink);
    const box = bigDeathBoxL(body.id, 'boss', undefined, frames)!;
    expect(laid.length).toBeGreaterThan(0);
    for (const b of laid) {
      expect(b[0]).toBeCloseTo(3 - box.left, 9);
      expect(b[1]).toBeCloseTo(3 + box.right, 9);
      expect(b[2]).toBeCloseTo(4 - box.up, 9);
      expect(b[3]).toBeCloseTo(4 + box.down, 9);
    }
    expect(box.ticks).toBe(deathTicks(body.clips));
  });

  it('gives no side under 0 where the anchor lies off the paint', () => {
    const b = BODIES[0]!, off: FrameBook = () => ({ wL: 2, hL: 2, ax: -0.5, ay: 1.5 });
    expect(bigDeathBoxL(b.look, b.form, undefined, off)).toMatchObject({ left: 0, right: 3, up: 3, down: 0 });
  });

  it('is null for a look or a form no big body has, for a body that waits for its pack, and while the pack holds no such key', () => {
    const b = BODIES[0]!;
    expect(bigDeathBoxL('enemy_of_no_land', b.form, undefined, every)).toBeNull();
    expect(bigDeathBoxL(b.look, 'no_such_form', undefined, every)).toBeNull();
    expect(bigDeathBoxL(b.look, b.form, undefined, () => null)).toBeNull();
    for (const w of WAITING) expect(bigDeathBoxL(w.look, w.form, undefined, every), w.look).toBeNull();
  });

  it('is null for a part of a boss that has no death of its own, at every size: the rules fade it with its boss', () => {
    const none = BODIES.filter((b) => !dies(b.look, b.form));
    // such a line is a part laid as an item of its own, under the look of a boss the game names with a death
    for (const b of none) {
      expect(BODIES.some((o) => o.look === b.look && o.form !== b.form && dies(o.look, o.form)), `${b.look} ${b.form}`).toBe(true);
      expect(bigDeathBoxL(b.look, b.form, undefined, every), `${b.look} ${b.form}`).toBeNull();
      expect(bigDeathBoxL(b.look, b.form, 1, every), `${b.look} ${b.form}`).toBeNull();
    }
  });
});
