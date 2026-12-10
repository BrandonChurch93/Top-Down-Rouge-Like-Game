// THE BOXES OF ONE CAST ARE HANDED AS ONE BOARD (row O2228 of work/OWED.md, the lead's word of Dec 9, 2026,
// 3:31 AM MT: "the scene hands the boxes of one cast as one board, as the discs of a cast are handed";
// src/contracts/world.ts, WorldItem.board, the contract builder's b124812eeff9a408f5f696062d98d2ece2d6b966
// on agent/door-cover; kinds.ts, DrawItem.board). The plan's case: game-plan/ENEMIES-lords.md l.697, the
// Dawn Archon's four slabs.
// WHAT IS HELD, by the word's own sentence:
//  - "on an item whose hazard's shape is a box ... and shares its Hazard.group with at least one other such
//    hazard that the picture lists: the boxes of every one of them, in its tell and live alike, in ascending
//    hazard id; each as the state holds it on the picture's tick ... the SAME array on each of them and on
//    the line of each";
//  - "Absent: on a box alone in its group or with no group, on a hazard whose shape is no box, and on every
//    other item".
// RED before this row: no item said a board.
// Every length is the knight's radius by the test's own counts; no number of the game is typed.
import { describe, expect, it } from 'vitest';
import { addHazard, shapeBox } from '../../../src/sim/contract/index';
import type { BoxShape, Hazard, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { riderRadius } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop (a named number of its own). */
const TEST_MS = 60_000;
const R = riderRadius();
/** The made slabs, in the knight's radii and in ticks: the test's own. */
const AT = { half: 2, step: 5, span: 30 } as const;
/** The corners of the made board, in steps: not in the order of their ids. */
const PLACES = [[1, 1], [0, 0], [1, 0], [0, 1]] as const;

type Box = Omit<BoxShape, 'kind'>;
/** The board as a painter reads it (the word stands on another branch until the two are joined). */
const boardOf = (o: DrawItem): readonly Box[] | undefined => (o as unknown as { board?: readonly Box[] }).board;

interface Made { state: State; model: SceneModel; slabs: Hazard[] }
interface Opts { live?: (i: number) => boolean; group?: (i: number) => number | undefined; round?: (i: number) => boolean }

/** A state whose only hazards are the made ones: `count` slabs, each a box (or a circle where `round`), live or in its tell. */
function made(count: number, opts: Opts = {}): Made {
  const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
  const state = dev.state;
  state.hazards = [];
  const tick = state.clock.tick;
  const { x, y } = state.rider.pos;
  const slabs: Hazard[] = [];
  let cast: number | undefined;
  for (let i = 0; i < count; i++) {
    const live = opts.live ? opts.live(i) : false;
    const [px, py] = PLACES[i % PLACES.length]!;
    const cx = x + px * AT.step * R;
    const cy = y + py * AT.step * R;
    const shape = opts.round?.(i) ? { kind: 'circle' as const, x: cx, y: cy, r: R * AT.half } : shapeBox(cx - R * AT.half, cy, cx + R * AT.half, cy, R * AT.half);
    const h = addHazard(state, {
      ownerId: -1, owner: 'boss', attack: 'a slab of the test', class: 'Hit', phase: live ? 'live' : 'tell',
      shape, liveAt: live ? tick : tick + AT.span, endAt: tick + AT.span * 2, once: true, own: {}, tellAt: tick - AT.span,
    });
    // The cast's number is its maker's, "a hazard id of the cast serves" (types.ts, Hazard.group): the first one's.
    if (cast === undefined) cast = h.id;
    const group = opts.group ? opts.group(i) : cast;
    if (group !== undefined) h.group = group;
    slabs.push(h);
  }
  const model = new SceneModel();
  model.tick(state, []);
  return { state, model, slabs };
}

function itemsOf(list: readonly DrawItem[], h: Hazard): DrawItem[] {
  return list.filter((o) => (o.kind === 'hazard' || o.kind === 'warning') && o.id === h.id);
}

/** The boxes of the given hazards as the state holds them, in ascending id. */
function boxesOf(hs: readonly Hazard[]): Box[] {
  return [...hs].sort((p, q) => p.id - q.id).map((h) => {
    const s = h.shape;
    if (s.kind !== 'box') throw new Error('a made slab is a box');
    return { x: s.x, y: s.y, hx: s.hx, hy: s.hy, w: s.w };
  });
}

describe('the boxes of one cast are handed as one board (WorldItem.board)', () => {
  it('RED FIRST: every box of a cast carries the boxes of the whole cast, in the order of their ids, the same array on each, in the tell and live alike', () => {
    for (const live of [() => false, () => true, (i: number) => i % 2 === 0]) {
      const m = made(PLACES.length, { live });
      const list = m.model.list(m.state, 0);
      const want = boxesOf(m.slabs);
      let first: readonly Box[] | undefined;
      for (const h of m.slabs) {
        const items = itemsOf(list, h);
        expect(items.length).toBeGreaterThan(0);
        for (const item of items) {
          expect(boardOf(item)).toEqual(want);
          if (first === undefined) first = boardOf(item);
          expect(boardOf(item), 'one array for the whole board').toBe(first);
          // Its own box is among them, by its own item's middle.
          expect(boardOf(item)!.some((b) => b.x === item.x && b.y === item.y)).toBe(true);
        }
      }
      // And no other item of the picture carries one.
      for (const o of list) if (!m.slabs.some((h) => h.id === o.id && (o.kind === 'hazard' || o.kind === 'warning'))) expect(boardOf(o)).toBeUndefined();
    }
  }, TEST_MS);

  it('RED FIRST: the pale line of a box, where the scene lists one, carries the same array', () => {
    const m = made(PLACES.length);
    m.model.markLine = true;
    const list = m.model.list(m.state, 0);
    let lines = 0;
    for (const h of m.slabs) {
      const items = itemsOf(list, h);
      const board = boardOf(items[0]!);
      expect(board).toBeDefined();
      for (const item of items) expect(boardOf(item)).toBe(board);
      lines += items.filter((o) => o.line === true).length;
    }
    expect(lines).toBeGreaterThan(0);
  }, TEST_MS);

  it('RED FIRST: a hazard of the cast whose shape is no box carries none and is not among the boxes; a box that is spent is not among them', () => {
    // Two boxes and a circle of one cast.
    const mixed = made(PLACES.length - 1, { round: (i) => i === 0 });
    const list = mixed.model.list(mixed.state, 0);
    const [round, ...boxes] = mixed.slabs;
    for (const item of itemsOf(list, round!)) expect(boardOf(item)).toBeUndefined();
    for (const h of boxes) for (const item of itemsOf(list, h)) expect(boardOf(item)).toEqual(boxesOf(boxes));
    // Three boxes, one spent: the board is the two the picture lists.
    const spent = made(PLACES.length - 1);
    spent.slabs[0]!.phase = 'spent';
    spent.state.clock.tick++;
    spent.model.tick(spent.state, []);
    const left = spent.slabs.slice(1);
    const after = spent.model.list(spent.state, 0);
    expect(itemsOf(after, spent.slabs[0]!).length).toBe(0);
    for (const h of left) for (const item of itemsOf(after, h)) expect(boardOf(item)).toEqual(boxesOf(left));
  }, TEST_MS);

  it('a box alone in its group, a box with no group, and a box whose only fellow is no box carry none; the item of a later picture with no board carries none', () => {
    const alone = made(1);
    for (const item of itemsOf(alone.model.list(alone.state, 0), alone.slabs[0]!)) expect(boardOf(item)).toBeUndefined();
    const loose = made(PLACES.length, { group: () => undefined });
    for (const h of loose.slabs) for (const item of itemsOf(loose.model.list(loose.state, 0), h)) expect(boardOf(item)).toBeUndefined();
    const pair = made(2, { round: (i) => i === 0 });
    for (const h of pair.slabs) for (const item of itemsOf(pair.model.list(pair.state, 0), h)) expect(boardOf(item)).toBeUndefined();
    // The pool: a board of this picture is on no item of the next, with the cast gone.
    const m = made(PLACES.length);
    expect(m.model.list(m.state, 0).length).toBeGreaterThan(0);
    m.state.hazards = [];
    m.state.clock.tick++;
    m.model.tick(m.state, []);
    for (const o of m.model.list(m.state, 0)) expect(boardOf(o)).toBeUndefined();
  }, TEST_MS);
});
