// THE THAW (the manager's BUILD-56 point 1, RULED: "A THAW IS SHOWN"; "THE ICE NEVER LEAVES A LIVING BODY IN ONE
// FRAME: IT BREAKS AND FALLS AWAY"; the lead's order of Dec 4, 2026, 11:07 AM MT: "red first: a body that lives
// through a hold's end shows the break and is not counted or drawn as a death; a pack of 40 thawing on one tick
// holds the frame time; Reduce Motion a plain fade").
// (b) "the break begins on that tick, its first picture already broken, and the body moves while the pieces
// fall"; (c) "the thaw is the lesser of the two in every measure, smaller, weaker and shorter"; "it leaves
// nothing on the floor"; "The pieces fall at the body's feet and are gone; none flies like a shot"; (d) "No flash
// at a thaw"; "Under Reduce Motion the ice fades plainly and no piece flies"; (e) "the pieces are shared by every
// body".
// The frame's time itself is measured in the browser, on the sheet BUILD-53 6 (d) owes; here its ground is
// held: what a thaw lays, counted.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldShape, WorldSink } from '../../../src/contracts/world';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { settingNumber } from '../../../src/data/index';
import { ANY, FLAG, lookFor, register, unregister } from '../../../src/world/index';
import { PAINTED, STATUS_FORM, bodyLines, installBodies } from '../../../src/world/bodies/index';
import { THAW_OF_DEATH, eliteClipTable, heavyClipTable, iceBlock, regularClipTable, thawTimes } from '../../../src/world/bodies/plan';
import { GLASS, ICE, THAW, THAWED_ITEM, icedBox, layGlass, layThaw, thawMarkOf, thawStands } from '../../../src/world/bodies/ice';
import { mixRgb } from '../../../src/world/bodies/colour';
import { regularBody, regularPainter } from '../../../src/world/bodies/regular';
import type { FrameBook } from '../../../src/world/bodies/regular';
import { BODY_TEST_LIMIT_MS } from './limit';

vi.setConfig({ testTimeout: BODY_TEST_LIMIT_MS });

const BOAR = PAINTED[0]!;
const item = (over: Partial<WorldItem> = {}): WorldItem => ({ kind: 'enemy', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: BOAR.id, form: 'regular', t: 0, value: 1, flags: 0, ...over });
type Pic = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; ax: number; ay: number; add: boolean };
type Shape = { shape: WorldShape; x: number; y: number; sx: number; sy: number; colour: number; alpha: number };
function sink(now: number): { pics: Pic[]; shapes: Shape[]; sink: WorldSink } {
  const pics: Pic[] = [], shapes: Shape[] = [];
  return {
    pics, shapes,
    sink: {
      now,
      add: (shape, x, y, sx, sy, _rot, colour, alpha) => { shapes.push({ shape, x, y, sx, sy, colour, alpha }); },
      picture: (frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add) => { pics.push({ frame, x, y, sx, sy, rot, tint, alpha, ax: ax ?? 1 / 2, ay: ay ?? 1 / 2, add: add === true }); },
    } as WorldSink,
  };
}
const ICE_PART = `${GLASS.part}/`;
/** The frames of a body: 1 L by 2 L on the ground, the anchor at the middle of the foot line. */
const BODY = { wL: 1, hL: 2, ax: 0.5, ay: 1 };
/** The pieces as they are cut (assets-src/body-ice/pieces/index.json: each piece's box on the take), a hundred of the take's px to one L, each set by the middle of its foot line. */
const CUT = JSON.parse(readFileSync(resolve('assets-src/body-ice/pieces/index.json'), 'utf8')) as Record<string, { box: [number, number, number, number] }>;
const PX = 100;
const withIce: FrameBook = (name) => {
  if (!name.startsWith(ICE_PART)) return BODY;
  const cut = CUT[name.slice(ICE_PART.length)];
  return cut ? { wL: cut.box[2] / PX, hL: cut.box[3] / PX, ax: 0.5, ay: 1 } : null;
};
const noIce: FrameBook = (name) => (name.startsWith(ICE_PART) ? null : BODY);
const WHITE = 0xffffff;
/** The body's box in the tests: its foot at the place it stood at the thaw's tick. */
const BOX = { cx: 3, cy: 4 - BODY.hL / 2, w: BODY.wL, h: BODY.hL };
const bw = BOX.w * (1 + 2 * ICE.pad), bh = BOX.h * (1 + 2 * ICE.pad), foot = BOX.cy + bh / 2;
const HEAP = `${ICE_PART}${THAW.heap}`, CHUNK = `${ICE_PART}${THAW.chunk}`;
const HELD = [...GLASS.behind, GLASS.row, ...GLASS.panes].map((n) => `${ICE_PART}${n}`);
/** The thaw of one body round the tests' box, `t` of its life spent. */
const thaw = (t: number, id = 0, reduce = false, book: FrameBook | null = withIce, stood?: 'over' | 'whole') => {
  const s = sink(40);
  const laid = stood === undefined ? layThaw(s.sink, book, BOX.cx, BOX.cy, BOX.w, BOX.h, id, 1, t, reduce) : layThaw(s.sink, book, BOX.cx, BOX.cy, BOX.w, BOX.h, id, 1, t, reduce, -1, stood);
  return { ...s, laid };
};
/** The shares of the thaw's life at its whole ticks, from the thaw's own tick to its last. */
const shares = (): number[] => Array.from({ length: thawTimes().ticks }, (_, k) => k / thawTimes().ticks);
const left = (p: Pic): number => p.x - (p.sx < 0 ? 1 - p.ax : p.ax) * Math.abs(p.sx);
const top = (p: Pic): number => p.y - p.ay * p.sy;
const area = (ps: Pic[]): number => ps.reduce((sum, p) => sum + Math.abs(p.sx * p.sy), 0);
/** The ice of the same body held round the same box, as the lay GLASS lays it: the cluster behind, the panes and the row before. */
const held = (id = 0, behind = true) => {
  const s = sink(40);
  if (behind) layGlass(s.sink, withIce, BOX.cx, BOX.cy, BOX.w, BOX.h, id, 1, 'behind');
  layGlass(s.sink, withIce, BOX.cx, BOX.cy, BOX.w, BOX.h, id, 1, 'before');
  expect(s.pics.length).toBeGreaterThan(0);
  expect(s.pics.every((p) => HELD.includes(p.frame))).toBe(true);
  return s.pics;
};

describe('the thaw: the ice of a hold that ends on a living body breaks and falls away (BUILD-56 point 1)', () => {
  it('its two times are the plan\'s by name: the break is shorter than every death of the clip table, the plain fade is the plan\'s named fade', () => {
    const times = thawTimes();
    expect(times.breakTicks).toBe(ticksOf(regularClipTable().deathS * THAW_OF_DEATH));
    expect(times.fadeTicks).toBe(ticksOf(settingNumber('mark_preview_close_s')));
    expect(times.ticks).toBe(Math.max(times.breakTicks, times.fadeTicks));
    expect(THAW_OF_DEATH).toBeLessThan(1);
    for (const death of [regularClipTable().deathS, eliteClipTable().deathS, heavyClipTable().deathS]) expect(times.ticks).toBeLessThan(ticksOf(death));
    expect(times.breakTicks).toBeGreaterThan(1);
    expect(times.fadeTicks).toBeGreaterThan(1);
  });

  it('the pieces are the two fallen pieces of the part, shared by every body: a book without them is no painted thaw', () => {
    expect([THAW.heap, THAW.chunk]).toEqual([...GLASS.fallen]);
    expect(thawStands(withIce)).toBe(true);
    expect(thawStands(noIce)).toBe(false);
    expect(thawStands(null)).toBe(false);
    for (const lost of [THAW.heap, THAW.chunk]) expect(thawStands((name) => (name === `${ICE_PART}${lost}` ? null : withIce(name)))).toBe(false);
  });

  it('the first picture is already broken: on the thaw\'s own tick no piece of the held ice stands, no shape, a heap at the feet and a chunk beside the body', () => {
    for (const id of [0, 1, 2, 3, 7, 40]) {
      const s = thaw(0, id);
      expect(s.shapes).toHaveLength(0);
      expect(s.pics.some((p) => HELD.includes(p.frame))).toBe(false);
      expect(s.pics.map((p) => p.frame).sort()).toEqual(id % 2 === 1 ? [CHUNK, CHUNK, HEAP] : [CHUNK, HEAP]);
      expect(s.laid).toBe(s.pics.length);
      expect(s.pics.length).toBeLessThanOrEqual(THAW.pictures);
      // the heap lies before the feet, where the row stood; a chunk hangs above the foot line still
      const heap = s.pics.find((p) => p.frame === HEAP)!;
      expect(heap.y).toBeCloseTo(foot + bh * GLASS.footBefore, 9);
      for (const c of s.pics.filter((p) => p.frame === CHUNK)) expect(c.y).toBeLessThan(foot);
    }
  });

  it('lesser than the hold it ends, in every measure: fewer pictures, less of the picture covered, each piece weaker; and no flash: nothing added, nothing tinted, no shape', () => {
    for (const id of [0, 1, 2, 3, 7, 40]) {
      const was = held(id);
      const weakest = Math.min(...was.map((p) => p.alpha));
      for (const t of shares()) {
        const s = thaw(t, id);
        expect(s.pics.length).toBeLessThan(was.length);
        expect(s.pics.length).toBeLessThanOrEqual(THAW.pictures);
        expect(THAW.pictures).toBeLessThan(GLASS.pictures);
        expect(area(s.pics)).toBeLessThan(area(was));
        for (const p of s.pics) {
          expect(p.alpha).toBeLessThanOrEqual(Math.max(THAW.seeHeap, THAW.seeChunk));
          expect(p.add).toBe(false);
          expect(p.tint).toBe(WHITE);
          expect(p.rot).toBe(0);
        }
        expect(s.shapes).toHaveLength(0);
      }
      // weaker than the row and the cluster of the hold; the panes alone were thinner
      expect(Math.max(THAW.seeHeap, THAW.seeChunk)).toBeLessThan(Math.min(GLASS.seeBehind, GLASS.seeBefore));
      expect(weakest).toBeGreaterThan(0);
    }
  });

  it('the pieces fall at the feet and none flies: no piece moves sideways, none rises, none grows, none leaves the ice\'s box sideways, a chunk is down before the break ends', () => {
    for (const id of [0, 1, 2, 3]) {
      const first = thaw(0, id).pics;
      let before = first;
      for (const t of shares().slice(1)) {
        const now = thaw(t, id).pics;
        if (now.length === 0) break;
        expect(now.map((p) => p.frame)).toEqual(first.map((p) => p.frame));
        now.forEach((p, k) => {
          expect(p.x).toBe(first[k]!.x);
          expect(p.sx).toBe(first[k]!.sx);
          expect(p.sy).toBe(first[k]!.sy);
          expect(p.y).toBeGreaterThanOrEqual(before[k]!.y);
          expect(p.alpha).toBeLessThanOrEqual(before[k]!.alpha);
          expect(left(p)).toBeGreaterThanOrEqual(BOX.cx - bw / 2 - 1e-9);
          expect(left(p) + Math.abs(p.sx)).toBeLessThanOrEqual(BOX.cx + bw / 2 + 1e-9);
          // nothing of the thaw stands over the body's head: the ice that stood there is gone
          expect(top(p)).toBeGreaterThan(BOX.cy - BOX.h / 2);
        });
        before = now;
      }
      // down: at the share THAW.down of the break every chunk lies on the foot line, and stays
      const down = thaw((THAW.down * thawTimes().breakTicks) / thawTimes().ticks, id).pics.filter((p) => p.frame === CHUNK);
      expect(down.length).toBeGreaterThan(0);
      for (const c of down) expect(c.y).toBeCloseTo(foot, 9);
      // and it has dropped a way worth seeing from where it hung
      for (const c of first.filter((p) => p.frame === CHUNK)) expect(foot - c.y).toBeGreaterThan(bh * 0.1);
    }
  });

  it('it leaves nothing on the floor: it thins to nothing and at the end of the break nothing is laid, nor after', () => {
    const times = thawTimes();
    const last = thaw((times.breakTicks - 1) / times.ticks);
    expect(last.pics.length).toBeGreaterThan(0);
    for (const p of last.pics) expect(p.alpha).toBeLessThan(THAW.seeHeap * 0.2);
    for (const t of [times.breakTicks / times.ticks, 1, 1.5, 40]) {
      const s = thaw(t);
      expect(s.pics).toHaveLength(0);
      expect(s.shapes).toHaveLength(0);
      expect(s.laid).toBe(0);
    }
    // a share that is no share lays nothing
    for (const t of [-0.1, Number.NaN]) expect(thaw(t).laid).toBe(0);
  });

  it('neighbours do not thaw as one stamp: the side the chunk drops on follows the body\'s back, every second body drops two, the heap lies aside of the middle', () => {
    const one = thaw(0, 0).pics, two = thaw(0, 1).pics;
    expect(one.filter((p) => p.frame === CHUNK)).toHaveLength(1);
    expect(two.filter((p) => p.frame === CHUNK)).toHaveLength(2);
    // back = -1 (the default: the body looks to the right): the first chunk on the left of the middle
    expect(one.find((p) => p.frame === CHUNK)!.x).toBeLessThan(BOX.cx);
    const s = sink(40);
    layThaw(s.sink, withIce, BOX.cx, BOX.cy, BOX.w, BOX.h, 0, 1, 0, false, 1);
    expect(s.pics.find((p) => p.frame === CHUNK)!.x).toBeGreaterThan(BOX.cx);
    expect(one.find((p) => p.frame === HEAP)!.x).not.toBe(two.find((p) => p.frame === HEAP)!.x);
    // the second chunk is the smaller and hangs lower
    const [a, b] = two.filter((p) => p.frame === CHUNK);
    expect(Math.abs(b!.sy)).toBeLessThan(Math.abs(a!.sy));
    expect(b!.y).toBeGreaterThan(a!.y);
  });

  it('A PACK OF 40 THAWING ON ONE TICK: no picture made for a body, two shared frames in all, at most THAW.pictures a body and fewer pictures than the same pack held', () => {
    const PACK = 40;
    const s = sink(40);
    let laid = 0;
    for (let id = 1; id <= PACK; id++) laid += layThaw(s.sink, withIce, BOX.cx + id, BOX.cy, BOX.w, BOX.h, id, 1, 0, false);
    expect(new Set(s.pics.map((p) => p.frame))).toEqual(new Set([HEAP, CHUNK]));
    expect(s.pics.length).toBe(laid);
    expect(s.pics.length).toBeLessThanOrEqual(PACK * THAW.pictures);
    expect(s.shapes).toHaveLength(0);
    let was = 0;
    for (let id = 1; id <= PACK; id++) was += held(id).length;
    expect(s.pics.length).toBeLessThan(was);
  });

  it('REDUCE MOTION, A PLAIN FADE: the ice that stood BEFORE the body as it stood, nothing moves, no fallen piece, weaker than held from the first picture and gone by the plan\'s fade; THE CLUSTER THAT STOOD BEHIND THE BODY IS NOT LAID (the thaw is laid after its body: what stood behind it would step before it); round a body whose ice lay whole over it (a stand-in), the whole ice', () => {
    const times = thawTimes();
    const BEHIND = GLASS.behind.map((n) => `${ICE_PART}${n}`);
    for (const id of [0, 1]) {
      // a stand-in's ice lay whole over it: the whole of it fades
      const whole = thaw(0, id, true, withIce, 'whole');
      expect(whole.pics.map((p) => p.frame)).toEqual(held(id).map((p) => p.frame));
      expect(whole.pics.some((p) => BEHIND.includes(p.frame))).toBe(true);
      const was = held(id, false);
      const first = thaw(0, id, true);
      expect(first.pics.some((p) => BEHIND.includes(p.frame))).toBe(false);
      expect(first.shapes).toHaveLength(0);
      expect(first.pics.map((p) => p.frame)).toEqual(was.map((p) => p.frame));
      expect(first.pics.some((p) => p.frame === HEAP || p.frame === CHUNK)).toBe(false);
      first.pics.forEach((p, k) => {
        expect([p.x, p.y, p.sx, p.sy]).toEqual([was[k]!.x, was[k]!.y, was[k]!.sx, was[k]!.sy]);
        expect(p.alpha).toBeCloseTo(was[k]!.alpha * THAW.fadeFrom, 9);
        expect(p.add).toBe(false);
      });
      let before = first.pics;
      for (let k = 1; k < times.fadeTicks; k++) {
        const now = thaw(k / times.ticks, id, true).pics;
        expect(now.map((p) => [p.frame, p.x, p.y, p.sx, p.sy])).toEqual(first.pics.map((p) => [p.frame, p.x, p.y, p.sx, p.sy]));
        now.forEach((p, j) => expect(p.alpha).toBeLessThan(before[j]!.alpha));
        before = now;
      }
      for (const t of [times.fadeTicks / times.ticks, 1]) expect(thaw(t, id, true).laid).toBe(0);
    }
    expect(THAW.fadeFrom).toBeLessThan(1);
  });

  it('THE ICE OF CODE (a pack made before the cut): the foot\'s shards alone, low and sinking, in the ice\'s own colours, never a picture; under Reduce Motion the same low shards, still and thinning (never the tall crystal: over a body that has walked on it stood larger than the hold)', () => {
    const ice = iceBlock();
    const first = thaw(0, 0, false, noIce);
    expect(first.pics).toHaveLength(0);
    expect(first.shapes).toHaveLength(THAW.shapes);
    expect(first.laid).toBe(THAW.shapes);
    expect(THAW.shapes).toBeLessThan(ICE.parts);
    expect(first.shapes.every((p) => p.shape === 'tri')).toBe(true);
    // WEAKER THAN THEY STOOD (the sheet's gate, Dec 4, 2026, 2:46 PM MT: a solid shard changed its few pixels MORE than the hold changed its many): no shard is laid solid, each as see-through as the painted thaw's heap at the most
    first.shapes.forEach((p) => {
      expect(p.alpha).toBeLessThanOrEqual(THAW.seeHeap);
      expect(p.alpha).toBeGreaterThan(0);
    });
    const half = thaw(0.5, 0, false, noIce);
    // the shards stand at the half, every one: what is asked of each below is asked of no empty list
    expect(half.shapes).toHaveLength(THAW.shapes);
    half.shapes.forEach((p, k) => {
      // each point is shorter than it was and thinner, and stands where it stood: none flies
      expect(p.sx).toBeLessThan(first.shapes[k]!.sx);
      expect(p.alpha).toBeLessThan(first.shapes[k]!.alpha);
      expect(p.colour).toBe(first.shapes[k]!.colour);
    });
    // each shard: its dark line under its face
    first.shapes.forEach((p, k) => { if (k % 2 === 0) expect(p.colour).toBe(ice.darkRgb); });
    // and its face in the tone the plan's shard names (ICE.shards: 0 the ice's colour, 1 the pale, 2 the deep, mixed of the plan's colours)
    const TONES = [ice.rgb, mixRgb(ice.rgb, ice.lightRgb, ICE.pale), mixRgb(ice.rgb, ice.darkRgb, ICE.deep)] as const;
    expect(first.shapes.filter((_, k) => k % 2 === 1).map((p) => p.colour)).toEqual(ICE.shards.map((s) => TONES[s[4]]));
    expect(thaw(thawTimes().breakTicks / thawTimes().ticks, 0, false, noIce).laid).toBe(0);
    const calm = thaw(0, 0, true, noIce);
    expect(calm.pics).toHaveLength(0);
    // the foot's shards as the moving thaw's first picture has them, weaker by the fade's own start; the tall crystal is not laid, whichever way the ice stood (the sheet's gate, Dec 4, 2026, 2:58 PM MT)
    for (const c of [calm, thaw(0, 0, true, noIce, 'whole')]) {
      expect(c.shapes).toHaveLength(THAW.shapes);
      expect(c.laid).toBe(THAW.shapes);
      c.shapes.forEach((p, k) => {
        expect([p.shape, p.x, p.y, p.sx, p.sy, p.colour]).toEqual([first.shapes[k]!.shape, first.shapes[k]!.x, first.shapes[k]!.y, first.shapes[k]!.sx, first.shapes[k]!.sy, first.shapes[k]!.colour]);
        expect(p.alpha).toBeCloseTo(first.shapes[k]!.alpha * THAW.fadeFrom, 9);
      });
    }
    expect(thaw(thawTimes().fadeTicks / thawTimes().ticks, 0, true, noIce).laid).toBe(0);
    const later = thaw(1 / thawTimes().ticks, 0, true, noIce);
    // the shards stand a tick on under Reduce Motion, every one: the thinning below is asked of no empty list
    expect(later.shapes).toHaveLength(THAW.shapes);
    later.shapes.forEach((p, k) => {
      expect([p.shape, p.x, p.y, p.sx, p.sy]).toEqual([calm.shapes[k]!.shape, calm.shapes[k]!.x, calm.shapes[k]!.y, calm.shapes[k]!.sx, calm.shapes[k]!.sy]);
      expect(p.alpha).toBeLessThan(calm.shapes[k]!.alpha);
    });
  });
});

describe('the thaw\'s item of the scene (`status`, `thawed`): a living body, drawn free, and its ice falling where it stood', () => {
  const regular = regularPainter(regularBody(BOAR.id, BOAR.part), withIce);
  const mark = (over: Partial<WorldItem> = {}): WorldItem => ({ ...item(over), kind: THAWED_ITEM.kind, look: THAWED_ITEM.look, form: THAWED_ITEM.form } as WorldItem);

  it('is named with the bodies\' painters, once a pack, with the register\'s own book', () => {
    expect(THAWED_ITEM).toEqual({ kind: 'status', look: 'thawed', form: '' });
    // named for EVERY form (the scene's ask of Dec 5, 2026, 8:30 AM MT: a status item says its body's form
    // from the scene's next rev on, so that a mark can be laid at a big form's heels): the form '' as before
    // and a body's form find the one painter
    expect(STATUS_FORM).toBe(ANY);
    const named: { pack: string; kind: string; look: string; form: string; painter: (i: WorldItem, s: WorldSink) => void }[] = [];
    installBodies({ paint: (pack, kind, look, form, painter) => { named.push({ pack, kind, look, form, painter }); }, frameInfo: withIce });
    const thawed = named.filter((n) => n.kind === THAWED_ITEM.kind && n.look === THAWED_ITEM.look && n.form === STATUS_FORM);
    expect(thawed.map((n) => n.pack).sort()).toEqual([...new Set(bodyLines().map((l) => l.pack))].sort());
    const s = sink(40);
    thawed[0]!.painter(mark({ id: 5, size: 0.5 }), s.sink);
    expect(s.pics.map((p) => p.frame).sort()).toEqual([CHUNK, CHUNK, HEAP]);
  });

  it('reaches its painter, and the ice its own, by the form \'\' and by a body\'s form alike', () => {
    const lines: [WorldItem['kind'], string, string][] = [];
    installBodies({ paint: (_pack, kind, look, form, painter) => { register(kind, look, form, painter); lines.push([kind, look, form]); }, frameInfo: withIce });
    try {
      for (const look of [THAWED_ITEM.look, 'frozen']) {
        const plain = lookFor(THAWED_ITEM.kind, look, '');
        expect(plain, look).not.toBeNull();
        for (const form of ['regular', 'elite', 'giant', 'helper']) expect(lookFor(THAWED_ITEM.kind, look, form), `${look} ${form}`).toBe(plain);
      }
    } finally {
      for (const l of lines) unregister(...l);
    }
  });

  it('A BODY THAT LIVES THROUGH A HOLD\'S END IS DRAWN FREE AND WHOLE, NOT HELD AND NOT DEAD: its own pictures as a free body\'s, no wash, no ice of the hold; the thaw lays nothing of a body', () => {
    // the body on the thaw's own tick: the rules show it free (no `stunned`), it lives (no `deadAt`), and it has moved on from where it stood
    const stood = { x: 3, y: 4 }, nowAt = { x: 3.4, y: 4.1 };
    const free = sink(40);
    regular(item({ id: 7, ...nowAt }), free.sink);
    const s = sink(40);
    regular(item({ id: 7, ...nowAt }), s.sink);
    thawMarkOf(withIce)(mark({ id: 7, ...stood, x2: nowAt.x, y2: nowAt.y, size: 0.5, t: 0 }), s.sink);
    const body = s.pics.filter((p) => !p.frame.startsWith(ICE_PART)), ice = s.pics.filter((p) => p.frame.startsWith(ICE_PART));
    // the body: picture for picture a free body's (whole, at full strength, no wash of the ice over its shape)
    expect(body).toEqual(free.pics);
    expect(body.some((p) => p.frame.includes('death'))).toBe(false);
    expect(body.some((p) => p.tint === iceBlock().rgb)).toBe(false);
    // the thaw: after the body, the fallen pieces alone, and no frame of any body's part
    expect(s.pics.slice(body.length)).toEqual(ice);
    expect(new Set(ice.map((p) => p.frame))).toEqual(new Set([HEAP, CHUNK]));
    expect(icedBox()).toBeNull();
    // WHERE THE ICE STOOD: round the box the body has, set where the body stood at the thaw's tick, not where the body is now
    const at = sink(40);
    regular(item({ id: 7, ...stood, flags: FLAG.stunned }), at.sink);
    const box = icedBox()!;
    expect(box.id).toBe(7);
    const direct = sink(40);
    layThaw(direct.sink, withIce, box.cx, box.cy, box.w, box.h, 7, 1, 0, false);
    expect(ice).toEqual(direct.pics);
    const wide = box.w * (1 + 2 * ICE.pad);
    for (const p of ice) {
      expect(left(p)).toBeGreaterThanOrEqual(box.cx - wide / 2 - 1e-9);
      expect(left(p) + Math.abs(p.sx)).toBeLessThanOrEqual(box.cx + wide / 2 + 1e-9);
    }
    // and the body's own pictures stand elsewhere: it has moved on
    expect(body.some((p) => p.x === nowAt.x && p.y === nowAt.y)).toBe(true);
    // the same thaw a tick later with the body farther on: the pieces have not gone with it
    const later = sink(41);
    regular(item({ id: 7, x: 3.9, y: 4.3 }), later.sink);
    thawMarkOf(withIce)(mark({ id: 7, ...stood, x2: 3.9, y2: 4.3, size: 0.5, t: 0 }), later.sink);
    expect(later.pics.filter((p) => p.frame.startsWith(ICE_PART))).toEqual(ice);
  });

  it('a held body is not thawed and a thawed body is not held: the hold lays no fallen piece, the thaw no piece of the hold', () => {
    const h = sink(40);
    regular(item({ id: 7, flags: FLAG.stunned }), h.sink);
    expect(h.pics.some((p) => p.frame === HEAP || p.frame === CHUNK)).toBe(false);
    const t = sink(40);
    thawMarkOf(withIce)(mark({ id: 7, size: 0.5 }), t.sink);
    expect(t.pics.some((p) => HELD.includes(p.frame))).toBe(false);
  });

  it('Reduce Motion is the item\'s own bit; a body no painter told of (a stand-in) thaws round the disc of its radius', () => {
    const calm = sink(40);
    thawMarkOf(withIce)(mark({ id: 9, size: 0.5, flags: FLAG.reduceMotion }), calm.sink);
    expect(calm.pics.length).toBeGreaterThan(0);
    expect(calm.pics.every((p) => HELD.includes(p.frame))).toBe(true);
    // no painter laid a half under the stand-in: its ice lay whole over it, and the whole of it fades
    expect(calm.pics.some((p) => GLASS.behind.some((n) => p.frame === `${ICE_PART}${n}`))).toBe(true);
    // a body its painter told of at its own moment stood IN its ice: the half over it alone
    const told = sink(41);
    regular(item({ id: 9 }), told.sink);
    const before = told.pics.length;
    thawMarkOf(withIce)(mark({ id: 9, size: 0.5, flags: FLAG.reduceMotion }), told.sink);
    const fade = told.pics.slice(before);
    expect(fade.length).toBeGreaterThan(0);
    expect(fade.some((p) => GLASS.behind.some((n) => p.frame === `${ICE_PART}${n}`))).toBe(false);
    const s = sink(40);
    thawMarkOf(withIce)(mark({ id: 9, size: 0.5 }), s.sink);
    const disc = sink(40);
    layThaw(disc.sink, withIce, 3, 4, 1, 1, 9, 1, 0, false, -1);
    expect(s.pics).toEqual(disc.pics);
    // told at another moment of the rules, the body's box is not this picture's: the disc again
    const old = sink(39);
    regular(item({ id: 9 }), old.sink);
    const next = sink(40);
    thawMarkOf(withIce)(mark({ id: 9, size: 0.5 }), next.sink);
    expect(next.pics).toEqual(disc.pics);
    // a body that looks to the left has its back on the right: the first chunk drops there
    const turned = sink(40);
    thawMarkOf(withIce)(mark({ id: 8, size: 0.5, facing: -1 }), turned.sink);
    expect(turned.pics.find((p) => p.frame === CHUNK)!.x).toBeGreaterThan(3);
  });
});
