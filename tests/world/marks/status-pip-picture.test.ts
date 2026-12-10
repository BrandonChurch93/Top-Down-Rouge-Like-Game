// MARKS 199. CHILL'S STACK PIP FROM ITS PICTURE (src/world/marks/status.ts, STATUS_PIP_PICTURE, layStatusPips).
// WHY (MARKS 192; the keeper's row O2039; the lead's word of Dec 8, 2026, 5:49 AM MT: "the pips over a
// walking foe: no mend now, a row of its own"): the renderer has no antialias, so a pip laid by code, a
// round of about seven pixels, takes another shape at every sub-pixel place of a walking foe. A picture
// carries its own soft edge. The lead's mp29 (Dec 9): "The painted Chill pip is ORDERED now: ask the sheets
// builder direct"; his mp30: "The Chill pip as you asked it of the sheets builder; O2039 stays open until
// then."
// THE FRAME (the sheets builder's mail of Dec 9, 2026, 3:38 PM MT; his sha f7e6cb2c on
// agent/world-sheets-table): "THE FRAME'S NAME DIFFERS: `status-pip/pip`, a part of its own ... ITS PX:
// 16x16, anchor 0.5 / 0.5, clear outside, soft edge. The round is 15.295 px across on the picture's middle
// (2 x (r + rim) of the mark's size at your cut's px a L) ... The part says the same px a L and closer cut
// as your five ... the frame's wL and hL are 16 px at that scale (0.1088 L), a little more than the round
// (0.104 L): fit the picture so that the ROUND is your 0.26 of the mark's size, that is the frame at
// 16 / 15.295 of it. THE LOOK IS YOURS, FLAT: your blue (STATUS_PIP.blue) and your outline".
//
// THE LAW:
//   - the frame's name is `status-pip/pip`, written in status.ts and nowhere else of the game;
//   - a row laid FROM THE PICTURES (the sink lays pictures and the row is asked so) whose pips are of the
//     working look (blue) lays each pip as ONE picture of that frame where the register holds it: its
//     anchor on the place the pip by code has its middle, unturned, untinted, at the row's strength, over
//     the mark's picture, and no shape of a pip beside it;
//   - ITS SIZE: the frame's own size on the ground (the pack's `wL`, `hL`: what it stands for beside a mark
//     of the plan's size, `status_icon_L`, which the cut of the five is made at) times the mark's size over
//     the plan's. So the round in the picture is 2 x (r + rim) of the mark's size, as the pip by code is,
//     at every size a mark is laid at;
//   - BY CODE, as before, to the last part: where the register holds no such frame (a pack that did not
//     come, a build before the sheets' sha), a frame of no size, a row by code, a sink that lays no
//     picture, and a pip of another look (the frame is the blue one's alone). A stack is never left unsaid;
//   - the scene's item `status` (status-item.ts) comes to it with nothing handed by hand.
//
// Written BEFORE the painter (red first; two faults of the test's own cured before the painter, at 4:00 PM MT,
// Dec 9, 2026: three pips asked where a mark carries two at the most, and FLAG read from the wrong file). No picture is opened: the frame is a record the test writes, by
// the sheets builder's numbers, beside the list of the five's cut.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { proseNumber } from '../../../src/data/index';
import * as status from '../../../src/world/marks/status';
import { STATUS_MARK, STATUS_PIP, STATUS_PIP_WAYS, layStatusPips, layStatusRow, statusFrame, statusPipMost, statusPipParts, type StatusPipLook } from '../../../src/world/marks/status';
import { statusItem } from '../../../src/world/marks/status-item';
import { FLAG } from '../../../src/world/index';
import { drop, hold, type FrameInfo, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

const ROOT = join(__dirname, '../../..');
/** The cut's list of the five marks, in the packs' own form. */
const LIST = 'assets-src/marks/status/pack.json';
/** The frame's name, as the sheets builder packed it. */
const NAME = 'status-pip/pip';
/** The frame's side in pixels (his mail). */
const SIDE_PX = 16;
const EPS = 1e-9;
/** A place no law depends on. */
const AT = { x: 7, y: -3 };

const list = (): PackJson => JSON.parse(readFileSync(join(ROOT, LIST), 'utf8')) as PackJson;
const PLAN_L = proseNumber('status_icon_L');
/** The px to one L the five are cut at, which the pip's part says too (his mail). */
const PX_PER_L = (list().parts as Record<string, { sizeL: number; pxPerL: number }>)['status-mark']!.pxPerL;
/** The round in the picture, across, in pixels: 2 x (r + rim) of the mark's size at the cut's px a L (15.295 by his mail). */
const ROUND_PX = 2 * (STATUS_PIP.r + STATUS_MARK.rim) * PLAN_L * PX_PER_L;
/** The pip's frame as his packer writes it: 16 px a side, standing for 16 px of the cut on the ground. */
const FRAME: FrameInfo = { sheet: 0, x: 0, y: 64, w: SIDE_PX, h: SIDE_PX, wL: SIDE_PX / PX_PER_L, hL: SIDE_PX / PX_PER_L, ax: 0.5, ay: 0.5 };

interface Laid { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; ax: number | undefined; ay: number | undefined; add: boolean | undefined }
/** A sink that keeps the shapes and the pictures laid, and the order of both. */
function keeper(pointL = 0): { sink: WorldSink; parts: Part[]; pictures: Laid[]; order: string[] } {
  const { sink, parts } = recorder(pointL, 0);
  const pictures: Laid[] = [];
  const order: string[] = [];
  const both: WorldSink = {
    ...sink,
    add(...a) { order.push('shape'); sink.add(...a); },
    picture(frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add) { order.push(frame); pictures.push({ frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add }); },
  };
  return { sink: both, parts, pictures, order };
}

let held: PackJson | null = null;
afterEach(() => { if (held) drop(held); held = null; });
/** Hold the five's cut, and with it the pip's frame (or a frame handed in its place). */
function holdPack(pip: FrameInfo | null): PackJson {
  const json = list();
  held = pip ? { ...json, frames: { ...json.frames, [NAME]: pip } } : json;
  hold(held);
  return held;
}
/** The middles of the pips by code, in the mark's box (shares of its size): the parts laid over their outlines. */
function middles(count: number, way: (typeof STATUS_PIP_WAYS)[number]): { x: number; y: number }[] {
  const parts = statusPipParts('chill', count, way);
  expect(parts.length).toBe(count * 2);
  return parts.slice(count).map((p) => ({ x: p.x, y: p.y }));
}
const same = (a: Part, b: Part): boolean => a.shape === b.shape && a.colour === b.colour && a.alpha === b.alpha
  && Math.abs(a.x - b.x) < EPS && Math.abs(a.y - b.y) < EPS && Math.abs(a.sx - b.sx) < EPS && Math.abs(a.sy - b.sy) < EPS && Math.abs(a.rot - b.rot) < EPS;

describe('MARKS 199: Chill\'s stack pip from its picture (status.ts, STATUS_PIP_PICTURE)', () => {
  it('the frame\'s name is the sheets builder\'s, a part of its own, and it is written in status.ts', () => {
    const named = status as unknown as { STATUS_PIP_PICTURE?: { part: string; frame: string }; statusPipFrame?: () => string };
    expect(named.STATUS_PIP_PICTURE).toEqual({ part: 'status-pip', frame: 'pip' });
    expect(named.statusPipFrame?.()).toBe(NAME);
    // Not a frame of the five's part: his test holds that part to the five cuts.
    expect(NAME.startsWith(`${statusFrame('chill').split('/')[0]}/`)).toBe(false);
    // The test's own numbers are his mail's.
    expect(ROUND_PX).toBeCloseTo(15.295, 3);
    expect(FRAME.wL).toBeCloseTo(0.1088, 4);
    expect(ROUND_PX / PX_PER_L).toBeCloseTo(0.104, 6);
  });

  it('a pictured row whose pack holds the frame lays each pip as one picture of it, on the pip\'s own middle, over the mark\'s picture, and no shape of a pip', () => {
    holdPack(FRAME);
    const most = statusPipMost('chill');
    expect(most).toBeGreaterThan(1);
    for (const size of [PLAN_L, 0.25, 2]) {
      for (const way of STATUS_PIP_WAYS) {
        for (let n = 1; n <= most; n++) {
          const k = keeper();
          const laid = layStatusPips(k.sink, 'chill', AT.x, AT.y, size, n, 1, way, STATUS_PIP.look, true);
          const say = `${way}, ${n} at ${size}`;
          expect(laid, say).toBe(n);
          expect(k.parts.length, say).toBe(0);
          expect(k.pictures.length, say).toBe(n);
          const at = middles(n, way);
          k.pictures.forEach((p, i) => {
            expect(p.frame, say).toBe(NAME);
            expect(p.x, say).toBeCloseTo(AT.x + at[i]!.x * size, 9);
            expect(p.y, say).toBeCloseTo(AT.y + at[i]!.y * size, 9);
            expect(p.rot, say).toBe(0);
            expect(p.tint, say).toBe(0xffffff);
            expect(p.alpha, say).toBe(1);
            expect(p.ax, say).toBe(FRAME.ax);
            expect(p.ay, say).toBe(FRAME.ay);
            expect(p.add === true, say).toBe(false);
          });
        }
      }
    }
    // In a row: the mark's picture first, then its pips.
    const k = keeper();
    layStatusRow(k.sink, ['chill'], AT.x, AT.y, PLAN_L, 1, true, { chill: 2 });
    expect(k.order).toEqual([statusFrame('chill'), NAME, NAME]);
    expect(k.parts.length).toBe(0);
  });

  it('its size: the frame\'s own on the ground times the mark\'s size over the plan\'s, so the round in the picture is 2 x (r + rim) of the mark\'s size at every size', () => {
    holdPack(FRAME);
    for (const size of [PLAN_L, 0.25, 0.47, 2]) {
      const k = keeper();
      layStatusPips(k.sink, 'chill', AT.x, AT.y, size, 1, 1, STATUS_PIP.way, STATUS_PIP.look, true);
      const p = k.pictures[0]!;
      expect(p.sx, `${size}`).toBeCloseTo((FRAME.wL * size) / PLAN_L, 12);
      expect(p.sy, `${size}`).toBeCloseTo((FRAME.hL * size) / PLAN_L, 12);
      // The round is the share of the frame his picture gives it.
      expect((p.sx * ROUND_PX) / SIDE_PX, `${size}`).toBeCloseTo(2 * (STATUS_PIP.r + STATUS_MARK.rim) * size, 12);
      // His words: "the frame at 16 / 15.295 of it".
      expect(p.sx / (2 * (STATUS_PIP.r + STATUS_MARK.rim) * size), `${size}`).toBeCloseTo(16 / 15.295, 4);
    }
    // A frame that is not square keeps its own shape.
    drop(held!);
    holdPack({ ...FRAME, hL: FRAME.wL * 1.5, ax: 0.25, ay: 0.75 });
    const k = keeper();
    layStatusPips(k.sink, 'chill', AT.x, AT.y, 1, 1, 1, STATUS_PIP.way, STATUS_PIP.look, true);
    expect(k.pictures[0]!.sy / k.pictures[0]!.sx).toBeCloseTo(1.5, 12);
    expect(k.pictures[0]!.ax).toBe(0.25);
    expect(k.pictures[0]!.ay).toBe(0.75);
  });

  it('the row\'s strength is the picture\'s; no strength, no size, no stack: nothing laid', () => {
    holdPack(FRAME);
    const k = keeper();
    expect(layStatusPips(k.sink, 'chill', AT.x, AT.y, 1, 2, 0.4, STATUS_PIP.way, STATUS_PIP.look, true)).toBe(2);
    expect(k.pictures.map((p) => p.alpha)).toEqual([0.4, 0.4]);
    for (const [size, stacks, alpha] of [[1, 2, 0], [0, 2, 1], [1, 0, 1], [NaN, 2, 1], [1, NaN, 1], [1, 2, NaN]] as [number, number, number][]) {
      const none = keeper();
      expect(layStatusPips(none.sink, 'chill', AT.x, AT.y, size, stacks, alpha, STATUS_PIP.way, STATUS_PIP.look, true), `${size} ${stacks} ${alpha}`).toBe(0);
      expect(none.pictures.length + none.parts.length, `${size} ${stacks} ${alpha}`).toBe(0);
    }
    // A mark that carries no pip.
    const other = keeper();
    expect(layStatusPips(other.sink, 'burn', AT.x, AT.y, 1, 2, 1, STATUS_PIP.way, STATUS_PIP.look, true)).toBe(0);
    expect(other.pictures.length + other.parts.length).toBe(0);
  });

  it('by code, as before, to the last part: no frame held, a frame of no size, a row by code, a sink that lays no picture, a pip of another look', () => {
    const code = (size: number, n: number, look: StatusPipLook = STATUS_PIP.look): Part[] => {
      const r = recorder();
      layStatusPips(r.sink, 'chill', AT.x, AT.y, size, n, 1, STATUS_PIP.way, look);
      expect(r.parts.length).toBe(n * 2);
      return r.parts;
    };
    const asCode = (k: { parts: Part[]; pictures: Laid[] }, want: Part[], say: string): void => {
      expect(k.pictures.length, say).toBe(0);
      expect(k.parts.length, say).toBe(want.length);
      k.parts.forEach((p, i) => expect(same(p, want[i]!), `${say}: part ${i}`).toBe(true));
    };
    // No frame held: the five's cut alone, as on a build before the sheets' sha.
    holdPack(null);
    let k = keeper();
    expect(layStatusPips(k.sink, 'chill', AT.x, AT.y, 1, 2, 1, STATUS_PIP.way, STATUS_PIP.look, true)).toBe(4);
    asCode(k, code(1, 2), 'no frame held');
    k = keeper();
    layStatusRow(k.sink, ['chill'], AT.x, AT.y, PLAN_L, 1, true, { chill: 2 });
    expect(k.order, 'no frame held: the row').toEqual([statusFrame('chill'), 'shape', 'shape', 'shape', 'shape']);
    drop(held!);
    // A frame of no size.
    for (const bad of [{ wL: 0 }, { hL: 0 }, { wL: NaN }, { hL: Infinity }, { wL: -1 }] as Partial<FrameInfo>[]) {
      holdPack({ ...FRAME, ...bad });
      k = keeper();
      expect(() => layStatusPips(k.sink, 'chill', AT.x, AT.y, 1, 2, 1, STATUS_PIP.way, STATUS_PIP.look, true), JSON.stringify(bad)).not.toThrow();
      asCode(k, code(1, 2), `a frame of no size ${JSON.stringify(bad)}`);
      drop(held!);
    }
    holdPack(FRAME);
    // A row by code: not asked from the pictures (the word left out, and said false).
    k = keeper();
    layStatusPips(k.sink, 'chill', AT.x, AT.y, 1, 2, 1, STATUS_PIP.way, STATUS_PIP.look);
    asCode(k, code(1, 2), 'not asked from the pictures');
    k = keeper();
    layStatusPips(k.sink, 'chill', AT.x, AT.y, 1, 2, 1, STATUS_PIP.way, STATUS_PIP.look, false);
    asCode(k, code(1, 2), 'asked by code');
    k = keeper();
    layStatusRow(k.sink, ['chill'], AT.x, AT.y, PLAN_L, 1, false, { chill: 2 });
    expect(k.pictures.length, 'a row by code').toBe(0);
    // A sink that lays no picture (the recorder's throws where one is asked of it).
    const bare = recorder();
    const noPicture = { add: bare.sink.add };
    expect(layStatusPips(noPicture, 'chill', AT.x, AT.y, 1, 2, 1, STATUS_PIP.way, STATUS_PIP.look, true)).toBe(4);
    asCode({ parts: bare.parts, pictures: [] }, code(1, 2), 'a sink that lays no picture');
    // A pip of another look: the frame is the blue one's alone.
    for (const look of ['plain', 'wide'] as StatusPipLook[]) {
      k = keeper();
      layStatusPips(k.sink, 'chill', AT.x, AT.y, 1, 2, 1, STATUS_PIP.way, look, true);
      asCode(k, code(1, 2, look), `the look ${look}`);
    }
    expect(STATUS_PIP.look).toBe('blue');
  });

  it('the scene\'s item `status` comes to it with nothing handed by hand: a Chilled foe\'s two stacks are two pictures over the flake\'s, faint with it over a body that cannot be aimed at', () => {
    holdPack(FRAME);
    for (const flags of [0, FLAG.untargetable]) {
      const k = keeper(1 / 96);
      statusItem(item('status', { look: 'chill', form: 'elite', x: AT.x, y: AT.y, size: 0.4, value: 2, flags } as Partial<WorldItem>), k.sink);
      expect(k.order, `${flags}`).toEqual([statusFrame('chill'), NAME, NAME]);
      expect(k.parts.length, `${flags}`).toBe(0);
      const mark = k.pictures[0]!;
      for (const p of k.pictures.slice(1)) {
        expect(p.alpha, `${flags}`).toBe(mark.alpha);
        expect(p.sx, `${flags}`).toBeGreaterThan(0);
        expect(p.sx, `${flags}`).toBeLessThan(mark.sx);
      }
      if (flags) expect(mark.alpha).toBeLessThan(1);
    }
    // And a row of all five with stacks: the five's pictures and Chill's pips, no shape.
    const k = keeper(1 / 96);
    statusItem(item('status', { look: 'bleed burn chill rot shock', form: 'elite', x: AT.x, y: AT.y, size: 0.4, value: 3 } as Partial<WorldItem>), k.sink);
    expect(k.parts.length).toBe(0);
    expect(k.pictures.filter((p) => p.frame === NAME).length).toBe(Math.min(3, statusPipMost('chill')));
    expect(k.pictures.length).toBe(5 + Math.min(3, statusPipMost('chill')));
  });
});
