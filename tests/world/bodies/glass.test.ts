// THE PAINTED ICE AS CUT: the lay GLASS (the lead's ruling of Dec 4, 2026, 11:59 AM MT, on the manager's
// BUILD-56 point 3: "GLASS IS THE LAY THAT IS CUT"; "lay the feet's row uneven (pieces of unequal height, not
// mirrored about the body's middle, two or three and not a full fan)"; the lead's mail of 11:07 AM MT: "keep
// the pale wash the code ice lays over the whole body, and let one or two thin see-through pieces stand before
// the body above the feet, never over the face").
// The pieces are frames of the shared pack (assets-src/body-ice/part.json). Where a painter's book holds them
// the ice is laid of them; where it does not (no pack entered, a pack made before the cut) the code ice
// stands, as tests/world/bodies/frozen.test.ts holds it.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldShape, WorldSink } from '../../../src/contracts/world';
import { FLAG } from '../../../src/world/index';
import { PAINTED, installBodies } from '../../../src/world/bodies/index';
import { drawnLengthL, eliteRim, iceBlock } from '../../../src/world/bodies/plan';
import { FROZEN_ITEM, GLASS, ICE, frozenMark, frozenMarkOf, glassStands, icedBox, layIce } from '../../../src/world/bodies/ice';
import { regularBody, regularPainter } from '../../../src/world/bodies/regular';
import type { FrameBook } from '../../../src/world/bodies/regular';
import { BODY_TEST_LIMIT_MS } from './limit';
import { withWord } from './made';

vi.setConfig({ testTimeout: BODY_TEST_LIMIT_MS });

const BOAR = PAINTED[0]!;
const ELITE = PAINTED.find((b) => b.elite && b.id === BOAR.id)!;
const item = (over: Partial<WorldItem> = {}): WorldItem => ({ kind: 'enemy', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: BOAR.id, form: 'regular', t: 0, value: 1, flags: 0, ...over });
type Pic = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; ax: number; ay: number; add: boolean };
function sink(now: number): { pics: Pic[]; shapes: WorldShape[]; order: string[]; sink: WorldSink } {
  const pics: Pic[] = [], shapes: WorldShape[] = [], order: string[] = [];
  return {
    pics, shapes, order,
    // the sink has the word `shapeOf`: a made flash is written down under its flash frame's name (./made.ts)
    sink: withWord({
      now,
      add: (shape) => { shapes.push(shape); order.push(`shape ${shape}`); },
      picture: (frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add) => { pics.push({ frame, x, y, sx, sy, rot, tint, alpha, ax: ax ?? 1 / 2, ay: ay ?? 1 / 2, add: add === true }); order.push(frame); },
    } as WorldSink),
  };
}
const ICE_PART = `${GLASS.part}/`;
/** The frames of a body: 1 L by 2 L on the ground, the anchor at the middle of the foot line. */
const BODY = { wL: 1, hL: 2, ax: 0.5, ay: 1 };
/** A piece of the ice: 1 L by 6 L as the pack would say it (slim: no piece of the tests' is made smaller to stay in the ice's box, but where a test says so), its anchor the middle of its foot line. */
const PIECE = { wL: 1, hL: 6, ax: 0.5, ay: 1 };
/** A book whose shared pack holds the painted ice, and one whose pack was made before the cut. */
const withIce: FrameBook = (name) => (name.startsWith(ICE_PART) ? PIECE : BODY);
const noIce: FrameBook = (name) => (name.startsWith(ICE_PART) ? null : BODY);
const isIce = (p: { frame: string }): boolean => p.frame.startsWith(ICE_PART);
const WHITE = 0xffffff;
/** The body's box in the tests: its foot at the item's place. */
const BOX = { cx: 3, cy: 4 - BODY.hL / 2, w: BODY.wL, h: BODY.hL };
const bw = BOX.w * (1 + 2 * ICE.pad), bh = BOX.h * (1 + 2 * ICE.pad), foot = BOX.cy + bh / 2;

describe('the painted ice as cut, the lay GLASS (the lead\'s ruling of Dec 4, 2026, 11:59 AM MT; BUILD-56 point 3)', () => {
  const regular = (book: FrameBook) => regularPainter(regularBody(BOAR.id, BOAR.part), book);
  const held = (over: Partial<WorldItem> = {}, book: FrameBook = withIce) => {
    const s = sink(40);
    regular(book)(item({ flags: FLAG.stunned, ...over }), s.sink);
    return s;
  };

  it('the part is the take\'s pieces, each from the tool\'s own file, and its size is the plan\'s: the tallest cluster stands for the cluster behind a Giant', () => {
    const part = JSON.parse(readFileSync(resolve('assets-src/body-ice/part.json'), 'utf8')) as { part: string; pack: string; size: { px: number; L: number; pick: string }; from: string; alpha: string; frames: { name: string; file: string; anchor: [number, number] }[] };
    const index = JSON.parse(readFileSync(resolve('assets-src/body-ice/pieces/index.json'), 'utf8')) as Record<string, { box: [number, number, number, number] }>;
    expect([part.part, part.pack, part.from, part.alpha]).toEqual([GLASS.part, 'common', 'original/t2_ice.png', 'asis']);
    const names = part.frames.map((f) => f.name);
    expect([...names].sort()).toEqual([...GLASS.behind, GLASS.row, ...GLASS.panes, ...GLASS.fallen].sort());
    // every piece is set by the middle of its foot line
    for (const f of part.frames) {
      const [, , w, h] = index[f.name]!.box;
      expect(f.anchor).toEqual([w / 2, h]);
    }
    const tallest = Math.max(...GLASS.behind.map((n) => index[n]!.box[3]));
    expect(part.size.px).toBe(tallest);
    expect(part.size.L).toBeCloseTo(drawnLengthL('Giant') * (1 + 2 * ICE.pad) * GLASS.tall, 4);
    expect(part.size.pick).toMatch(/BALANCE-feel\.md l\.\d+/);
  });

  it('RED CONTROL: a book with no piece of the ice gives the code ice, of shapes alone, and no picture of the ice', () => {
    expect(glassStands(noIce)).toBe(false);
    const s = held({}, noIce);
    expect(s.shapes).toHaveLength(ICE.parts);
    expect(s.pics.some(isIce)).toBe(false);
    // a book that lacks one piece of the lay is no painted ice either: no body is laid of half a look
    for (const lost of [...GLASS.behind, GLASS.row, ...GLASS.panes]) {
      const lacks: FrameBook = (name) => (name === `${ICE_PART}${lost}` ? null : withIce(name));
      expect(glassStands(lacks)).toBe(false);
      expect(held({}, lacks).pics.some(isIce)).toBe(false);
    }
  });

  it('a held body with the pieces: no shape at all; the cluster BEHIND the body, then the body, then the pale wash over its own shape, then the pane, then the row before its feet', () => {
    expect(glassStands(withIce)).toBe(true);
    const s = held();
    expect(s.shapes).toHaveLength(0);
    const ice = s.pics.filter(isIce);
    expect(ice.length).toBeLessThanOrEqual(GLASS.pictures);
    const at = (name: string): number => s.order.findIndex((o) => o === name);
    const cluster = s.order.findIndex((o) => GLASS.behind.some((n) => o === `${ICE_PART}${n}`));
    const body = s.order.findIndex((o) => o.startsWith(`${BOAR.part}/`) && !o.includes('/flash-') && !o.includes('/edge-'));
    const veilAt = s.pics.findIndex((p) => p.frame.includes('/flash-') && p.tint === iceBlock().rgb);
    const veil = s.pics[veilAt]!;
    const pane = Math.min(...GLASS.panes.map((n) => at(`${ICE_PART}${n}`)).filter((n) => n >= 0));
    const row = at(`${ICE_PART}${GLASS.row}`);
    expect(cluster).toBeGreaterThanOrEqual(0);
    expect(cluster).toBeLessThan(body);
    expect(body).toBeLessThan(veilAt);
    expect(veilAt).toBeLessThan(pane);
    expect(pane).toBeLessThan(row);
    expect(row).toBe(s.order.length - 1);
    // the wash: the body's own shape at the body's place in the plan's ice, at half the code ice's shaft (GLASS.wash: the lay BOTH, the lead, Dec 4, 2026, 2:20 PM MT; tests/world/bodies/ice-mark.test.ts)
    expect([veil.x, veil.y, veil.alpha, veil.add]).toEqual([3, 4, ICE.fill * GLASS.wash, false]);
    // THE WASH IS THE BODY'S ONE SHAPE: it is found above as the first shape in the ice's colour, so a second shape of any other colour was
    // counted by no clause; here every shape of the held body is counted
    expect(s.pics.filter((p) => p.frame.includes('/flash-'))).toHaveLength(1);
    // the ice is told round the body's own box
    expect(icedBox()).toEqual({ id: 0, ...BOX, alpha: 1 });
  });

  it('every piece is seen through, stands on its own foot, keeps its own shape and is laid white (no tint, not added)', () => {
    for (let id = 0; id < 12; id++) {
      const ice = held({ id }).pics.filter(isIce);
      for (const p of ice) {
        expect(p.alpha).toBeGreaterThan(0);
        expect(p.alpha).toBeLessThan(1);
        expect([p.tint, p.add, p.rot, p.ax, p.ay]).toEqual([WHITE, false, 0, PIECE.ax, PIECE.ay]);
        expect(Math.abs(p.sx) / p.sy).toBeCloseTo(PIECE.wL / PIECE.hL, 9);
      }
      const see = (names: readonly string[]): number[] => ice.filter((p) => names.some((n) => p.frame === `${ICE_PART}${n}`)).map((p) => p.alpha);
      expect(see(GLASS.behind)).toEqual([GLASS.seeBehind]);
      expect(see([GLASS.row])).toEqual([GLASS.seeBefore]);
      expect(new Set(see(GLASS.panes))).toEqual(new Set([GLASS.seePane]));
    }
  });

  it('the cluster stands behind the feet as high as the code crystal stood; the row stands before the feet, no wider than the ice\'s box', () => {
    const s = held();
    const cluster = s.pics.find((p) => GLASS.behind.some((n) => p.frame === `${ICE_PART}${n}`))!;
    // the body of id 0 wears the lay's whole height (GLASS.tallBy, the first)
    expect(cluster.sy).toBeCloseTo(bh * (ICE.shaft + ICE.point), 9);
    expect(cluster.x).toBe(BOX.cx);
    expect(cluster.y).toBeLessThan(foot);
    const row = s.pics.find((p) => p.frame === `${ICE_PART}${GLASS.row}`)!;
    expect(row.y).toBeGreaterThan(foot);
    expect(Math.abs(row.sx)).toBeLessThanOrEqual(bw);
  });

  it('THE FEET\'S ROW IS UNEVEN (the lead, 11:59 AM MT): one piece of three unequal shards, never the lotus, set aside of the body\'s middle and not laid twice about it', () => {
    expect(GLASS.row).toBe('row');
    for (let id = 0; id < 12; id++) {
      const rows = held({ id }).pics.filter((p) => p.frame === `${ICE_PART}${GLASS.row}`);
      expect(rows).toHaveLength(1);
      expect(Math.abs(rows[0]!.x - BOX.cx)).toBeCloseTo(bw * GLASS.rowAside, 9);
      // it lies inside the ice's box on its own side: no fan past the box
      expect(Math.abs(rows[0]!.x - BOX.cx) + Math.abs(rows[0]!.sx) / 2).toBeLessThanOrEqual(bw / 2 + 1e-9);
    }
    // in a pack it stands now on the one side and now on the other
    const sides = new Set(Array.from({ length: 12 }, (_, id) => Math.sign(held({ id }).pics.find((p) => p.frame === `${ICE_PART}${GLASS.row}`)!.x - BOX.cx)));
    expect(sides).toEqual(new Set([1, -1]));
  });

  it('THE PANES: one or two, never over the face: the first before the body\'s BACK side, the second (on every second body) before its front and lower than the body\'s middle', () => {
    for (const facing of [1, -1] as const) {
      const counts = new Set<number>();
      for (let id = 0; id < 12; id++) {
        const panes = held({ id, facing }).pics.filter((p) => GLASS.panes.some((n) => p.frame === `${ICE_PART}${n}`));
        counts.add(panes.length);
        expect(panes.length === 1 || panes.length === 2).toBe(true);
        // the back is the side the body does not look to
        expect(Math.sign(panes[0]!.x - BOX.cx)).toBe(-facing);
        expect(panes[0]!.y).toBeCloseTo(foot, 9);
        if (panes[1]) {
          expect(Math.sign(panes[1].x - BOX.cx)).toBe(facing);
          // its top lies under the middle of the box: the face is in the upper half of an upright body
          expect(panes[1].y - panes[1].sy).toBeGreaterThan(BOX.cy);
        }
      }
      expect(counts).toEqual(new Set([1, 2]));
    }
  });

  it('EVERY PIECE STAYS WITH ITS BODY (BUILD-57 point 7 (b): the solid parts of the ice of a body stay with that body and close no gap to the next): with the own shapes of the pieces, round a tall, a square and a wide body, no piece leaves the box of the ice sideways', () => {
    const index = JSON.parse(readFileSync(resolve('assets-src/body-ice/pieces/index.json'), 'utf8')) as Record<string, { box: [number, number, number, number] }>;
    // the pieces as a pack says them: their own shapes (the take's pixels), the anchor the middle of the foot line
    const shape = (name: string) => { const [, , w, h] = index[name.slice(ICE_PART.length)]!.box; return { wL: w / h, hL: 1, ax: 0.5, ay: 1 }; };
    let seen = 0;
    for (const body of [{ wL: 1, hL: 2 }, { wL: 1, hL: 1 }, { wL: 2, hL: 1 }, { wL: 1, hL: 3 }]) {
      const book: FrameBook = (name) => (name.startsWith(ICE_PART) ? shape(name) : { ...body, ax: 0.5, ay: 1 });
      const half = (body.wL * (1 + 2 * ICE.pad)) / 2;
      for (const facing of [1, -1] as const) {
        for (let id = 0; id < 12; id++) {
          for (const p of held({ id, facing }, book).pics.filter(isIce)) {
            const wide = Math.abs(p.sx);
            expect(p.x - wide / 2).toBeGreaterThanOrEqual(3 - half - 1e-9);
            expect(p.x + wide / 2).toBeLessThanOrEqual(3 + half + 1e-9);
            // and each keeps its own shape where it was made smaller to stay; but the TALL CLUSTER (the lay BOTH), which is pressed to the box's breadth where no cluster stands inside it at the lay's height (tests/world/bodies/ice-mark.test.ts)
            if (GLASS.behind.some((n) => p.frame === `${ICE_PART}${n}`)) expect(wide / p.sy).toBeLessThanOrEqual(shape(p.frame).wL + 1e-9);
            else expect(wide / p.sy).toBeCloseTo(shape(p.frame).wL, 9);
            seen++;
          }
        }
      }
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('THE CLUSTER BEHIND A BODY, by the body\'s id: one cluster a held body, a pack of one kind wears different clusters by piece, side and height; the shares of the lay\'s height (how high and how wide it stands is the TALL CLUSTER\'s, the lay BOTH: tests/world/bodies/ice-mark.test.ts)', () => {
    const index = JSON.parse(readFileSync(resolve('assets-src/body-ice/pieces/index.json'), 'utf8')) as Record<string, { box: [number, number, number, number] }>;
    const shape = (name: string) => { const [, , w, h] = index[name.slice(ICE_PART.length)]!.box; return { wL: w / h, hL: 1, ax: 0.5, ay: 1 }; };
    const isCluster = (p: Pic): boolean => GLASS.behind.some((n) => p.frame === `${ICE_PART}${n}`);
    // a tall body, the Boar Raider's own box (its sides as 3 to 4), a square one and a long low one (a hound's)
    for (const body of [{ wL: 1, hL: 2 }, { wL: 3, hL: 4 }, { wL: 1, hL: 1 }, { wL: 2, hL: 1 }]) {
      const book: FrameBook = (name) => (name.startsWith(ICE_PART) ? shape(name) : { ...body, ax: 0.5, ay: 1 });
      const worn = new Set<string>();
      for (let id = 0; id < 12; id++) {
        const c = held({ id }, book).pics.filter(isCluster);
        expect(c).toHaveLength(1);
        worn.add(JSON.stringify([c[0]!.frame, c[0]!.sx, c[0]!.sy]));
      }
      expect(worn.size).toBeGreaterThanOrEqual(4);
    }
    // the shares of the lay's height by which a pack's clusters stand unequal: the first the whole, none under the code crystal's shaft
    expect(GLASS.tallBy[0]).toBe(1);
    for (const t of GLASS.tallBy) expect(GLASS.tall * t).toBeGreaterThanOrEqual(1);
  });

  it('a held pack is not one stamp, and the same body wears the same ice at every moment and in a replay', () => {
    const wear = (id: number, now = 40): string => {
      const s = sink(now);
      regular(withIce)(item({ id, flags: FLAG.stunned }), s.sink);
      return JSON.stringify(s.pics.filter(isIce));
    };
    expect(new Set(Array.from({ length: 12 }, (_, id) => wear(id))).size).toBeGreaterThanOrEqual(6);
    for (let id = 0; id < 12; id++) for (const now of [0, 1, 40, 4000]) expect(wear(id, now)).toBe(wear(id));
  });

  it('A PACK OF 40 HELD shares its pieces: no more pictures a body than the lay names, of the lay\'s frames alone, and no shape', () => {
    const s = sink(40);
    const paint = regular(withIce);
    for (let id = 0; id < 40; id++) paint(item({ id, x: id, flags: FLAG.stunned }), s.sink);
    expect(s.shapes).toHaveLength(0);
    const ice = s.pics.filter(isIce);
    expect(ice.length).toBeLessThanOrEqual(40 * GLASS.pictures);
    expect(ice.length).toBeLessThan(40 * ICE.parts);
    const lay = new Set([...GLASS.behind, GLASS.row, ...GLASS.panes].map((n) => `${ICE_PART}${n}`));
    expect(ice.every((p) => lay.has(p.frame))).toBe(true);
  });

  it('a body that fades takes its ice with it, a dead body wears none, a body that is not held wears none', () => {
    const half = held({ flags: FLAG.stunned | FLAG.untargetable });
    const whole = held();
    const ice = half.pics.filter(isIce), full = whole.pics.filter(isIce);
    expect(ice).toHaveLength(full.length);
    const share = ice[0]!.alpha / full[0]!.alpha;
    expect(share).toBeGreaterThan(0);
    expect(share).toBeLessThan(1);
    ice.forEach((p, n) => expect(p.alpha).toBeCloseTo(full[n]!.alpha * share, 9));
    expect(held({ deadAt: 30 }).pics.some(isIce)).toBe(false);
    expect(held({ flags: 0 }).pics.some(isIce)).toBe(false);
    expect(held({ flags: FLAG.stunned, form: 'helper' }).pics.some(isIce)).toBe(false);
  });

  it('A HELD ELITE keeps its gold rim over the cluster: the cluster first, then the rim\'s lines at their full strength, the body, the wash, the pane and the row', () => {
    const elite = regularPainter(regularBody(ELITE.id, ELITE.part, true), withIce);
    const rim = eliteRim();
    const s = sink(40);
    elite(item({ form: 'elite', flags: FLAG.stunned }), s.sink);
    expect(s.shapes).toHaveLength(0);
    const cluster = s.pics.findIndex((p) => GLASS.behind.some((n) => p.frame === `${ICE_PART}${n}`));
    const gold = s.pics.map((p, n) => (p.tint === rim.goldRgb ? n : -1)).filter((n) => n >= 0);
    expect(gold.length).toBeGreaterThan(0);
    expect(cluster).toBeLessThan(Math.min(...gold));
    expect(gold.every((n) => s.pics[n]!.alpha === 1)).toBe(true);
    const veil = s.pics.findIndex((p) => p.frame.includes('/flash-') && p.tint === iceBlock().rgb);
    expect(veil).toBeGreaterThan(Math.max(...gold));
    // THE ELITE'S SHAPES ARE ITS RIM'S LINES AND THE WASH, AND NOT ONE MORE: the gold is found above by its colour and the wash by the ice's, so
    // the rim's dark lines and a shape of any other colour were counted by no clause; held, it lays the shapes the same elite lays not held and
    // one more, the wash
    const free = sink(40);
    elite(item({ form: 'elite' }), free.sink);
    const shapes = (pics: Pic[]): number => pics.filter((p) => p.frame.includes('/flash-')).length;
    expect(shapes(s.pics)).toBe(shapes(free.pics) + 1);
    const before = s.pics.map((p, n) => (isIce(p) && n !== cluster ? n : -1)).filter((n) => n >= 0);
    expect(before.length).toBeGreaterThanOrEqual(2);
    expect(Math.min(...before)).toBeGreaterThan(veil);
  });

  it('the scene\'s item `frozen`: no second ice on a body that wears it; round a stand-in the pieces over its disc, the pane by the item\'s facing; `frozenMark` itself stays the code ice', () => {
    const mark = frozenMarkOf(withIce);
    const frozen = (over: Partial<WorldItem> = {}): WorldItem => item({ kind: FROZEN_ITEM.kind as WorldItem['kind'], look: FROZEN_ITEM.look, form: FROZEN_ITEM.form, flags: FLAG.stunned, ...over });
    // after a painted body that wears its ice: nothing more
    const s = sink(40);
    regular(withIce)(item({ flags: FLAG.stunned }), s.sink);
    const worn = s.pics.length;
    mark(frozen(), s.sink);
    expect(s.pics).toHaveLength(worn);
    expect(s.shapes).toHaveLength(0);
    // with no painted body before it (a stand-in): the cluster, the pane and the row round the disc, and no shape
    for (const facing of [1, -1] as const) {
      // each at a tick of its own: on one tick the same body's ice is laid once
      const t = sink(facing > 0 ? 41 : 43);
      mark(frozen({ id: 7, size: 0.5, facing }), t.sink);
      expect(t.shapes).toHaveLength(0);
      expect(t.pics.every(isIce)).toBe(true);
      expect(t.pics.length).toBeGreaterThanOrEqual(3);
      expect(t.pics.length).toBeLessThanOrEqual(GLASS.pictures);
      expect(icedBox()).toEqual({ id: 7, cx: 3, cy: 4, w: 1, h: 1, alpha: 1 });
      const pane = t.pics.find((p) => GLASS.panes.some((n) => p.frame === `${ICE_PART}${n}`))!;
      expect(Math.sign(pane.x - 3)).toBe(-facing);
    }
    // `frozenMark`, the painter of code alone, lays no picture whatever the packs hold; with a book that holds no piece, the same
    for (const [n, code] of [frozenMark, frozenMarkOf(noIce)].entries()) {
      const c = sink(45 + 2 * n);
      code(frozen({ id: 9, size: 0.5 }), c.sink);
      expect(c.pics).toHaveLength(0);
      expect(c.shapes).toHaveLength(ICE.parts);
    }
  });

  it('`layIce` in halves round a body: `under` lays the cluster alone and is no ice worn yet, `over` the rest; with no book, the code ice', () => {
    const u = sink(40);
    layIce(u.sink, BOX.cx, BOX.cy, BOX.w, BOX.h, 3, 1, 'under', withIce, -1);
    expect(u.pics.map((p) => p.frame)).toEqual([`${ICE_PART}${GLASS.behind[3 % GLASS.behind.length]}`]);
    const o = sink(40);
    layIce(o.sink, BOX.cx, BOX.cy, BOX.w, BOX.h, 3, 1, 'over', withIce, -1);
    expect(o.pics.every((p) => !GLASS.behind.some((n) => p.frame === `${ICE_PART}${n}`))).toBe(true);
    expect(o.pics[o.pics.length - 1]!.frame).toBe(`${ICE_PART}${GLASS.row}`);
    const c = sink(40);
    layIce(c.sink, BOX.cx, BOX.cy, BOX.w, BOX.h, 3, 1);
    expect([c.pics.length, c.shapes.length]).toEqual([0, ICE.parts]);
    // nothing is laid round no box and at no opacity
    for (const [w, h, a] of [[0, 1, 1], [1, 0, 1], [1, 1, 0]] as const) {
      const n = sink(40);
      layIce(n.sink, BOX.cx, BOX.cy, w, h, 3, a, 'whole', withIce, -1);
      expect(n.pics).toHaveLength(0);
    }
  });

  it('is named with the bodies\' painters with the register\'s own book: the scene\'s `frozen` item lays the pieces where the register holds them', () => {
    const named: { kind: string; look: string; painter: (i: WorldItem, s: WorldSink) => void }[] = [];
    installBodies({ paint: (_pack, kind, look, _form, painter) => { named.push({ kind, look, painter }); }, frameInfo: withIce });
    const mark = named.find((n) => n.kind === FROZEN_ITEM.kind && n.look === FROZEN_ITEM.look)!;
    const s = sink(40);
    mark.painter(item({ kind: FROZEN_ITEM.kind as WorldItem['kind'], look: FROZEN_ITEM.look, form: FROZEN_ITEM.form, id: 5, size: 0.5, flags: FLAG.stunned }), s.sink);
    expect(s.shapes).toHaveLength(0);
    expect(s.pics.length).toBeGreaterThan(0);
    expect(s.pics.every(isIce)).toBe(true);
  });
});
