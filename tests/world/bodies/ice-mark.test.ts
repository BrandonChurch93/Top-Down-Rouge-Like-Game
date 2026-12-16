// THE LAY BOTH, AND THE CLUSTER THAT GIVES WAY TO A DANGER MARK (the lead's rulings of Dec 4, 2026: 2:20 PM MT,
// of the four lays "BOTH" (the wash at half its strength and the tall cluster: "UPWARD the box is not the
// bound: the tall cluster may rise over its body's head to the take's own height ... its breadth inside the
// box's breadth"); 3:14 PM MT, THE ICE'S ALLOWANCE: "(1) THE CLUSTER GIVES WAY WHERE A MARK IS, AND ONLY
// THERE. A held body any part of whose ice lies over a live danger mark as painted (the mark grown by
// mark_paint_outset_L, as R87 has it) wears NO cluster while that is so. Everywhere else the cluster stands
// as shown at 2:18 PM (the cut's opacity), the lay BOTH." "(3) BY BODY ... one test a tick for held bodies
// alone (the body's ice box against the live marks as painted), not a cut to the pixel." "(4) WHEN. The
// cluster goes on the tick the mark is first painted under it, at once ... Under Reduce Motion: at once both
// ways." "(5) THE TESTS ... (c) a held body clear of every mark wears the cluster at the cut's opacity.").
// The plan's ground: enemy danger marks must stay readable over every effect of the player's
// (game-plan/BALANCE-weapons.md l.1208); floor shown clear is floor the game counts as clear
// (game-plan/BALANCE-feel.md l.190).
// (a) and (b) of the ruling are a browser's measure of the game's stills (assets-src/body-ice/mark-proof.py);
// this file holds the lay and the switch by what the painter lays into a sink.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldShape, WorldSink } from '../../../src/contracts/world';
import { FLAG } from '../../../src/world/index';
import { PAINTED } from '../../../src/world/bodies/index';
import { iceBlock } from '../../../src/world/bodies/plan';
import { GLASS, ICE, MARK_GRID, frozenMarkOf, iceBoxOf, iceOverMark, iceVeil, layIce, noteBody } from '../../../src/world/bodies/ice';
import { regularBody, regularPainter } from '../../../src/world/bodies/regular';
import type { FrameBook } from '../../../src/world/bodies/regular';
import { BODY_TEST_LIMIT_MS } from './limit';
import { withWord } from './made';

vi.setConfig({ testTimeout: BODY_TEST_LIMIT_MS });

const BOAR = PAINTED[0]!;
const ICE_PART = `${GLASS.part}/`;
const item = (over: Partial<WorldItem> = {}): WorldItem => ({ kind: 'enemy', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: BOAR.id, form: 'regular', t: 0, value: 1, flags: 0, ...over });
type Pic = { frame: string; x: number; y: number; sx: number; sy: number; tint: number; alpha: number };
type Box = [x0: number, y0: number, x1: number, y1: number];
/** What a sink can say of the marks: `over` the scene's box answer, `at` its point answer; neither: it cannot say. */
type Says = { over?: (box: Box) => boolean; at?: (x: number, y: number) => boolean };
function sink(now: number, says: Says = {}): { pics: Pic[]; shapes: WorldShape[]; boxes: Box[]; places: [number, number][]; sink: WorldSink } {
  const pics: Pic[] = [], shapes: WorldShape[] = [], boxes: Box[] = [], places: [number, number][] = [];
  return {
    pics, shapes, boxes, places,
    // the sink has the word `shapeOf`: a made flash is written down under its flash frame's name (./made.ts)
    sink: withWord({
      now,
      add: (shape: WorldShape) => { shapes.push(shape); },
      picture: (frame: string, x: number, y: number, sx: number, sy: number, _rot: number, tint: number, alpha: number) => { pics.push({ frame, x, y, sx, sy, tint, alpha }); },
      ...(says.over ? { markOver: (x0: number, y0: number, x1: number, y1: number) => { boxes.push([x0, y0, x1, y1]); return says.over!([x0, y0, x1, y1]); } } : {}),
      ...(says.at ? { inMark: (x: number, y: number) => { places.push([x, y]); return says.at!(x, y); } } : {}),
    } as unknown as WorldSink),
  };
}
const index = JSON.parse(readFileSync(resolve('assets-src/body-ice/pieces/index.json'), 'utf8')) as Record<string, { box: [number, number, number, number] }>;
/** The pieces as a pack says them: their own shapes (the take's pixels), the anchor the middle of the foot line. */
const shape = (name: string) => { const [, , w, h] = index[name.slice(ICE_PART.length)]!.box; return { wL: w / h, hL: 1, ax: 0.5, ay: 1 }; };
/** The Boar Raider's own box (its sides as 3 to 4), a long low one (a hound's), a square one, a tall one. */
const BODIES = [{ wL: 0.75, hL: 1 }, { wL: 2, hL: 1 }, { wL: 1, hL: 1 }, { wL: 1, hL: 2 }];
const bookOf = (body: { wL: number; hL: number }): FrameBook => (name) => (name.startsWith(ICE_PART) ? shape(name) : { ...body, ax: 0.5, ay: 1 });
const BOOK = bookOf(BODIES[0]!);
const isIce = (p: Pic): boolean => p.frame.startsWith(ICE_PART);
const isCluster = (p: Pic): boolean => GLASS.behind.some((n) => p.frame === `${ICE_PART}${n}`);
const regular = (book: FrameBook) => regularPainter(regularBody(BOAR.id, BOAR.part), book);
const held = (now: number, says: Says, over: Partial<WorldItem> = {}, book: FrameBook = BOOK) => {
  const s = sink(now, says);
  regular(book)(item({ flags: FLAG.stunned, ...over }), s.sink);
  return s;
};
const NOWHERE: Says = { over: () => false };
const EVERYWHERE: Says = { over: () => true };

describe('THE LAY BOTH (the lead, Dec 4, 2026, 2:20 PM MT): the wash at half and the tall cluster', () => {
  it('the wash over a held body in the painted ice is at half the strength of the code ice\'s veil; the code ice keeps its own', () => {
    expect(GLASS.wash).toBe(1 / 2);
    expect(iceVeil(BOOK).alpha).toBe(ICE.fill * GLASS.wash);
    expect(iceVeil().alpha).toBe(ICE.fill);
    expect(iceVeil(BOOK).rgb).toBe(iceVeil().rgb);
    const veil = held(40, NOWHERE).pics.find((p) => p.frame.includes('/flash-') && p.tint === iceBlock().rgb)!;
    expect(veil.alpha).toBe(ICE.fill * GLASS.wash);
  });

  it('THE TALL CLUSTER: behind every held body, whatever its box\'s breadth, a cluster stands as high as the lay (the share GLASS.tall of the ice\'s box, by GLASS.tallBy), over the body\'s head, its breadth inside the box\'s', () => {
    for (const body of BODIES) {
      const bw = body.wL * (1 + 2 * ICE.pad), bh = body.hL * (1 + 2 * ICE.pad);
      const worn = new Set<string>();
      for (let id = 0; id < 12; id++) {
        const c = held(40, NOWHERE, { id }, bookOf(body)).pics.filter(isCluster);
        expect(c).toHaveLength(1);
        const p = c[0]!;
        worn.add(JSON.stringify([p.frame, p.sx, p.sy]));
        // as high as the lay, by the body's id
        expect(GLASS.tallBy.some((t) => Math.abs(p.sy - bh * GLASS.tall * t) < 1e-9)).toBe(true);
        // over the body's head: its top above the top of the body's own box
        expect(p.y - p.sy).toBeLessThan(4 - body.hL);
        // no piece leaves its body's box to a side (BUILD-57 point 7 (b); the lead, 1:35 PM MT)
        expect(Math.abs(p.sx)).toBeLessThanOrEqual(bw + 1e-9);
        expect(p.x - Math.abs(p.sx) / 2).toBeGreaterThanOrEqual(3 - bw / 2 - 1e-9);
        expect(p.x + Math.abs(p.sx) / 2).toBeLessThanOrEqual(3 + bw / 2 + 1e-9);
        // a cluster whose own shape at that height stands inside the box keeps its shape; else it is one of those taller than wide, pressed to the box's breadth
        const own = shape(p.frame).wL * p.sy;
        if (own <= bw + 1e-9) expect(Math.abs(p.sx)).toBeCloseTo(own, 9);
        else { expect(Math.abs(p.sx)).toBeCloseTo(bw, 9); expect(shape(p.frame).wL).toBeLessThan(1); }
        expect(p.alpha).toBe(GLASS.seeBehind);
      }
      // a pack of one kind is not one stamp
      expect(worn.size).toBeGreaterThanOrEqual(4);
    }
  });
});

describe('THE CLUSTER GIVES WAY WHERE A MARK IS, AND ONLY THERE (the lead, Dec 4, 2026, 3:14 PM MT)', () => {
  it('(c) a held body clear of every mark wears the cluster at the cut\'s opacity; so does one whose sink cannot say', () => {
    for (const says of [NOWHERE, { at: () => false }, {}] as Says[]) {
      for (let id = 0; id < 6; id++) {
        const c = held(40, says, { id }).pics.filter(isCluster);
        expect(c).toHaveLength(1);
        expect(c[0]!.alpha).toBe(GLASS.seeBehind);
      }
    }
  });

  it('a held body whose ice lies over a mark wears NO cluster, and its row before the feet at HALF its opacity (the probe: the row is what hides the nine patches a lay with no cluster hides; at a half it hides none), AND ITS WASH AT THE WHOLE STRENGTH (the lead, 4:12 PM MT: without it the bodies over a mark read as set free); its panes are laid as on a body clear of every mark', () => {
    // the lead, 3:14 PM MT, point 2: "If it is the ice at the feet, the same switch thins or cuts it over a mark and the allowance goes to none"
    expect(GLASS.rowOnMark).toBe(1 / 2);
    // the lead, 4:12 PM MT: "over a live mark a held body wears NO cluster, the row before the feet at a half, AND ITS WASH AT THE WHOLE STRENGTH"
    expect(GLASS.washOnMark).toBe(1);
    expect(iceVeil(BOOK, true).alpha).toBe(ICE.fill * GLASS.washOnMark);
    expect(iceVeil(BOOK, true).alpha).toBeGreaterThan(iceVeil(BOOK, false).alpha);
    // the code ice's veil knows no mark
    expect(iceVeil(null, true)).toEqual(iceVeil());
    const veil = iceVeil().rgb;
    const isWash = (p: Pic): boolean => p.frame.includes('/flash-') && p.tint === veil;
    const isRow = (p: Pic): boolean => p.frame === `${ICE_PART}${GLASS.row}`;
    for (let id = 0; id < 12; id++) {
      for (const facing of [1, -1] as const) {
        const clear = held(40, NOWHERE, { id, facing }), on = held(40, EVERYWHERE, { id, facing });
        expect(on.pics.filter(isCluster)).toHaveLength(0);
        expect(on.pics.filter(isRow)).toHaveLength(1);
        expect(clear.pics.find(isRow)!.alpha).toBe(GLASS.seeBefore);
        expect(on.pics.find(isRow)!.alpha).toBe(GLASS.seeBefore * GLASS.rowOnMark);
        expect(clear.pics.filter(isWash)).toHaveLength(1);
        expect(on.pics.filter(isWash)).toHaveLength(1);
        expect(clear.pics.find(isWash)!.alpha).toBe(ICE.fill * GLASS.wash);
        expect(on.pics.find(isWash)!.alpha).toBe(ICE.fill * GLASS.washOnMark);
        // but for the cluster, the row's opacity and the wash's strength the two are one picture
        expect(on.pics.map((p) => (isRow(p) ? { ...p, alpha: GLASS.seeBefore } : isWash(p) ? { ...p, alpha: ICE.fill * GLASS.wash } : p))).toEqual(clear.pics.filter((p) => !isCluster(p)));
        expect(on.shapes).toEqual([]);
      }
    }
  });

  it('what is asked is the box of that body\'s own ice, in L: from the top of its cluster to the foot of its row, the ice\'s breadth; one ask a held body a picture', () => {
    for (const body of BODIES) {
      const bw = body.wL * (1 + 2 * ICE.pad), bh = body.hL * (1 + 2 * ICE.pad);
      for (let id = 0; id < 12; id++) {
        const clear = held(40, NOWHERE, { id }, bookOf(body));
        expect(clear.boxes).toHaveLength(1);
        const [x0, y0, x1, y1] = clear.boxes[0]!;
        expect([x0, x1]).toEqual([3 - bw / 2, 3 + bw / 2]);
        const ice = clear.pics.filter(isIce);
        // every piece of the ice lies inside the box asked, and the box is no larger than the pieces reach up and down
        expect(Math.min(...ice.map((p) => p.y - p.sy))).toBeCloseTo(y0, 9);
        expect(Math.max(...ice.map((p) => p.y))).toBeCloseTo(y1, 9);
        for (const p of ice) { expect(p.x - Math.abs(p.sx) / 2).toBeGreaterThanOrEqual(x0 - 1e-9); expect(p.x + Math.abs(p.sx) / 2).toBeLessThanOrEqual(x1 + 1e-9); }
        expect(iceBoxOf(bookOf(body), 3, 4 - body.hL / 2, body.wL, body.hL, id)).toEqual([x0, y0, x1, y1]);
        expect(y1 - y0).toBeGreaterThan(bh);
      }
    }
  });

  it('ONLY THERE: a mark that lies beside the ice\'s box, above it or below it, takes no cluster; one that touches it does', () => {
    const [x0, y0, x1, y1] = held(40, NOWHERE).boxes[0]!;
    const touches = (m: Box) => (b: Box): boolean => m[0] <= b[2] && m[2] >= b[0] && m[1] <= b[3] && m[3] >= b[1];
    const hair = 1e-6;
    for (const beside of [[x1 + hair, y0, x1 + 1, y1], [x0 - 1, y0, x0 - hair, y1], [x0, y0 - 1, x1, y0 - hair], [x0, y1 + hair, x1, y1 + 1]] as Box[]) {
      expect(held(40, { over: touches(beside) }).pics.filter(isCluster)).toHaveLength(1);
    }
    for (const on of [[x1 - hair, y0, x1 + 1, y1], [x0 - 1, y0, x0 + hair, y1], [x0, y0 - 1, x1, y0 + hair], [x0, y1 - hair, x1, y1 + 1], [(x0 + x1) / 2, (y0 + y1) / 2, (x0 + x1) / 2, (y0 + y1) / 2]] as Box[]) {
      expect(held(40, { over: touches(on) }).pics.filter(isCluster)).toHaveLength(0);
    }
  });

  it('AT ONCE, BOTH WAYS (and so under Reduce Motion too): no cluster on the tick the mark is first under the ice, the cluster whole on the first tick it is gone; nothing fades', () => {
    let live = false;
    const says: Says = { over: () => live };
    const seen: number[] = [];
    for (let tick = 40; tick < 52; tick++) {
      live = tick >= 43 && tick < 47;
      const c = held(tick, says, { id: 5 }).pics.filter(isCluster);
      seen.push(c.length);
      for (const p of c) expect(p.alpha).toBe(GLASS.seeBehind);
    }
    expect(seen).toEqual([1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 1, 1]);
  });

  it('FOR HELD BODIES ALONE: a free body, a dying one and a body in the code ice ask nothing of the marks', () => {
    const noIce: FrameBook = (name) => (name.startsWith(ICE_PART) ? null : { ...BODIES[0]!, ax: 0.5, ay: 1 });
    const free = sink(40, { over: () => true, at: () => true });
    regular(BOOK)(item(), free.sink);
    expect([free.boxes.length, free.places.length]).toEqual([0, 0]);
    const code = sink(40, { over: () => true, at: () => true });
    regular(noIce)(item({ flags: FLAG.stunned }), code.sink);
    expect([code.boxes.length, code.places.length]).toEqual([0, 0]);
    expect(code.shapes).toHaveLength(ICE.parts);
    // a dying one: held when it died and its death not yet spent, it is no held body any more (regular.ts,
    // frozenOf: a dead body is not frozen) and its painter puts no ask, whatever the sink would answer
    const dying = held(40, { over: () => true, at: () => true }, { deadAt: 38 });
    expect([dying.boxes.length, dying.places.length]).toEqual([0, 0]);
  });

  it('WHERE THE SINK HAS NO BOX ANSWER it is asked by places: a grid of the ice\'s box, its corners among them, no step wider than a round of the painted mark\'s outset can slip through; a yes at any place takes the cluster', () => {
    expect(MARK_GRID.across * MARK_GRID.down).toBe(12);
    const outset = (JSON.parse(readFileSync(resolve('src/data/settings.json'), 'utf8')) as Record<string, { value: number }>)['mark_paint_outset_L']!.value;
    const clear = held(40, { at: () => false });
    const [x0, y0, x1, y1] = iceBoxOf(BOOK, 3, 4 - BODIES[0]!.hL / 2, BODIES[0]!.wL, BODIES[0]!.hL, 0);
    expect(clear.places).toHaveLength(MARK_GRID.across * MARK_GRID.down);
    for (const corner of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) expect(clear.places.some(([x, y]) => Math.abs(x - corner[0]!) < 1e-9 && Math.abs(y - corner[1]!) < 1e-9)).toBe(true);
    for (const [x, y] of clear.places) { expect(x).toBeGreaterThanOrEqual(x0 - 1e-9); expect(x).toBeLessThanOrEqual(x1 + 1e-9); expect(y).toBeGreaterThanOrEqual(y0 - 1e-9); expect(y).toBeLessThanOrEqual(y1 + 1e-9); }
    // the steps of the grid on the smallest body's ice: a round of the outset's radius whose middle lies in the box holds a place of the grid
    const stepX = (x1 - x0) / (MARK_GRID.across - 1), stepY = (y1 - y0) / (MARK_GRID.down - 1);
    expect(Math.hypot(stepX, stepY) / 2).toBeLessThanOrEqual(outset);
    // a yes at one place alone, whichever, takes the cluster; the asking stops at the first yes
    for (let n = 0; n < clear.places.length; n++) {
      const [mx, my] = clear.places[n]!;
      const on = held(40, { at: (x, y) => x === mx && y === my });
      expect(on.pics.filter(isCluster)).toHaveLength(0);
      expect(on.places).toHaveLength(n + 1);
    }
    // the box answer is the one asked where the sink has both
    const both = held(40, { over: () => false, at: () => true });
    expect(both.places).toHaveLength(0);
    expect(both.pics.filter(isCluster)).toHaveLength(1);
  });

  it('THE CONTRACT\'S WORD (src/contracts/world.ts, WorldSink.markOver, the contract\'s builder\'s 8e3f8ba7): the ice asks the sink\'s own `markOver`, with no shape of its own laid over the contract; where the sink has it, a place that `inMark` alone says yes to (a drawn missile, a warning) takes no cluster; where it is absent the sink "cannot say" and the places are asked', () => {
    // the contract holds the word: this line is a fault of tsc on a tree whose WorldSink has no markOver
    const word: NonNullable<WorldSink['markOver']> = (x0, y0, x1, y1) => x0 > x1 || y0 > y1;
    expect(word(0, 0, 1, 1)).toBe(false);
    // and the ice reads it off the sink as the contract types it: no type of its own for a sink that can say more
    const source = readFileSync(resolve('src/world/bodies/ice.ts'), 'utf8');
    expect(source).toMatch(/sink\.markOver\(/);
    expect(source).not.toMatch(/type\s+\w+\s*=\s*WorldSink\s*&/);
    expect(source).not.toMatch(/sink as (?!unknown)/);
    // a missile beside the ice: inMark says yes at every place, markOver says no mark is there: the cluster stands, the wash at its half
    const missile = held(40, { over: () => false, at: () => true });
    expect(missile.boxes).toHaveLength(1);
    expect(missile.places).toHaveLength(0);
    expect(missile.pics.filter(isCluster)).toHaveLength(1);
    // absent: cannot say, never a no: the places are asked, and a yes there takes the cluster (the fallback, its known fault with it)
    const absent = held(40, { at: () => true });
    expect(absent.boxes).toHaveLength(0);
    expect(absent.places.length).toBeGreaterThan(0);
    expect(absent.pics.filter(isCluster)).toHaveLength(0);
  });

  it('ONE TEST A TICK: the same body asked again in the same tick (its ice under it and over it, the scene\'s frozen item after it) is answered from the first ask; the next tick asks anew', () => {
    const s = sink(40, { at: () => false });
    const [cx, cy, w, h] = [3, 4 - BODIES[0]!.hL / 2, BODIES[0]!.wL, BODIES[0]!.hL];
    expect(iceOverMark(s.sink, BOOK, cx, cy, w, h, 7)).toBe(false);
    const asked = s.places.length;
    expect(asked).toBe(MARK_GRID.across * MARK_GRID.down);
    expect(iceOverMark(s.sink, BOOK, cx, cy, w, h, 7)).toBe(false);
    expect(s.places.length).toBe(asked);
    // another body of the same tick is asked for itself
    expect(iceOverMark(s.sink, BOOK, cx + 1, cy, w, h, 8)).toBe(false);
    expect(s.places.length).toBe(2 * asked);
    // a later picture of the same tick (the share between two ticks) asks nothing; the next tick does
    const clock = s.sink as { now?: number };
    clock.now = 40.5;
    iceOverMark(s.sink, BOOK, cx, cy, w, h, 7);
    expect(s.places.length).toBe(2 * asked);
    clock.now = 41;
    iceOverMark(s.sink, BOOK, cx, cy, w, h, 7);
    expect(s.places.length).toBe(3 * asked);
    // NO STALE ANSWER: the same id at another place in the same tick (another scene's body), and a clock that went back (a new run, a replay), are asked anew
    iceOverMark(s.sink, BOOK, cx + 2, cy, w, h, 7);
    expect(s.places.length).toBe(4 * asked);
    clock.now = 12;
    iceOverMark(s.sink, BOOK, cx + 2, cy, w, h, 7);
    expect(s.places.length).toBe(5 * asked);
    clock.now = 41;
    iceOverMark(s.sink, BOOK, cx + 2, cy, w, h, 7);
    expect(s.places.length).toBe(6 * asked);
  });

  it('a body that tells its box and wears the scene\'s ice (a giant, the boss, the named elite: the item `frozen`) gives way the same', () => {
    for (const [says, clusters] of [[NOWHERE, 1], [EVERYWHERE, 0]] as [Says, number][]) {
      const s = sink(40, says);
      noteBody(s.sink, 9, 3, 3, 2, 2, 1);
      frozenMarkOf(BOOK)(item({ kind: 'status', id: 9, look: 'frozen', form: '', flags: FLAG.stunned }), s.sink);
      expect(s.pics.filter(isCluster)).toHaveLength(clusters);
      expect(s.pics.filter((p) => isIce(p) && !isCluster(p)).length).toBeGreaterThan(0);
    }
    // and the ice laid whole by `layIce` with no painter round it
    const w = sink(41, EVERYWHERE);
    layIce(w.sink, 3, 3, 1, 1, 2, 1, 'whole', BOOK, -1);
    expect(w.pics.filter(isCluster)).toHaveLength(0);
  });
});
