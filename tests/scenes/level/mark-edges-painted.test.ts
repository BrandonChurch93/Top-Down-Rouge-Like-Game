// THE EDGES AS THE TREE'S OWN PAINTER OF THE MARKS LAYS THEM, ASKED AS THE SCENE ASKS (the lead's order of
// Dec 6, 2026, 11:22 PM MT: "a test that a hurting marks two lines are drawn once and only once, with the
// makers and the knights box left out ... your flip and his painter ride ONE round, neither alone"). The view's
// side of the two boxes is mark-edges-view.test.ts; here the two halves meet: the item the model lists AS THE
// SWITCH STANDS is laid by the painter the game installs (src/world/marks/index.ts, installMarks), through
// the scene's own laying (table.ts, layItem), into a sink that answers the two boxes.
// Held, in every window of Phase 1, of a round mark an enemy made and of one the field made:
//  - the model lists it with `edges` once, and that item lays lines (the red control of the bed);
//  - "NEVER OVER THE RIDER": with the knight's box about the whole mark nothing of it is laid; with his box
//    about a half of it, no place of a line lies in that half and the lines stand in the other;
//  - the maker's box the same way, on the mark a body made;
//  - where the sink cannot be asked for the knight (no `riderBox`) NOTHING is laid, and for a mark with a
//    maker where it cannot be asked for him (no `laidBox`): so a sink of the scene's that lost the word would
//    show as a mark with no edges over the weapons, never as a line across the knight;
//  - the first listing of the same mark lays the same whatever the boxes: the fill on the floor is not cut.
// Not a test of the view's zoom: the bed is laid at a view of 1 by name. No number of the game is typed: every
// length is the knight's radius by a count of the test's own.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { ZOOM_NONE, addHazard, ticksOf } from '../../../src/sim/contract/index';
import type { Hazard, HazardShape, State } from '../../../src/sim/contract/index';
import type { LaidBox } from '../../../src/contracts/world';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { MARK_EDGES_LISTED, riderRadius } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import type { PictureSink } from '../../../src/scenes/level/table';
import { ANY, unregister } from '../../../src/world/index';
import { MARK_ROWS, installMarks } from '../../../src/world/marks/index';
import { PHASE_1_WINDOWS, aspectOf, copy, recorder, windowPx } from './run';
import type { Part } from './run';

/** A test's own limit: it lays through the painters of the tree. */
const TEST_MS = 60_000;
beforeAll(() => {
  expect(installMarks()).toBe(MARK_ROWS.length);
});
afterAll(() => {
  for (const [kind, look] of MARK_ROWS) unregister(kind, look, ANY);
});

const R = riderRadius();
const STANDS = ticksOf(settingNumber('arrival_grace_s'));
/** The mark's radius; how far a box of the test's reaches from the mark's middle; and how near a box's side a piece's middle may lie (a line's own breadth and a piece's own length): counts of the test's own. */
const MARK = R * 3;
const PAST = MARK * 4;
const NEAR = MARK / 4;

interface Asks { rider?: LaidBox | null; maker?: LaidBox | null }
/** What the painter of the tree lays of an item into a sink that answers so; an absent key is an absent word. */
function laid(item: DrawItem, state: State, pixelL: number, asks: Asks): Part[] {
  const rec = recorder();
  const sink: PictureSink = Object.assign(rec.sink, { now: state.clock.tick, pixelL });
  if ('rider' in asks) sink.riderBox = () => asks.rider ?? null;
  sink.coverBox = () => null;
  if ('maker' in asks) sink.laidBox = () => asks.maker ?? null;
  expect(layItem(item, sink), 'a painter of the tree laid it').toBe(true);
  return rec.parts;
}
/** How many places of an arc are read: a count of the test's own. */
const SAMPLES = 64;
/**
 * Places on a piece of a line as the painter lays it (src/contracts/world.ts, the shapes of `add`): of a
 * whole ring (`annulus`: its radius, the inner share in p0) the round at the line's middle; of an arc of it
 * (`sector`: its way in `rot`, its half angle in p0, the inner share in p1) the arc; of a small piece (`tri`,
 * `box`) its own middle. A shape the test does not know throws, so that nothing is passed unread.
 */
function placesOf(p: Part): { x: number; y: number }[] {
  if (p.shape === 'tri' || p.shape === 'box' || p.shape === 'fade') return [{ x: p.x, y: p.y }];
  if (p.shape !== 'annulus' && p.shape !== 'sector') throw new Error(`a piece of a line of a shape the test does not read: ${p.shape}`);
  const half = p.shape === 'annulus' ? Math.PI : p.p0;
  const inner = p.shape === 'annulus' ? p.p0 : p.p1;
  const r = (p.sx * (1 + inner)) / 2;
  const out: { x: number; y: number }[] = [];
  for (let i = 0; i <= SAMPLES; i++) {
    const a = p.rot - half + (2 * half * i) / SAMPLES;
    out.push({ x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r });
  }
  return out;
}
/** The places of the laid lines that lie inside a box, deeper than NEAR from its sides: a line left out of the box holds none. */
const inside = (parts: readonly Part[], b: LaidBox): { x: number; y: number }[] => parts.flatMap(placesOf).filter((q) => q.x > b.x0 + NEAR && q.x < b.x1 - NEAR && q.y > b.y0 + NEAR && q.y < b.y1 - NEAR);

describe('the edges of a hurting mark as the marks\' painter lays them for the scene: once, less the knight\'s box and the maker\'s', () => {
  it('holds in every window of Phase 1, as the switch stands', () => {
    expect(MARK_EDGES_LISTED).toBe(true);
    for (const name of PHASE_1_WINDOWS) {
      const px = windowPx(name);
      const dev = demoScene(aspectOf(name), undefined, ZOOM_NONE);
      const state = dev.state;
      state.hazards = [];
      state.shapes = [];
      const { x, y } = state.rider.pos;
      const tick = state.clock.tick;
      const body = state.enemies.find((e) => e.form === 'regular' && !e.gone && e.hp > 0)!;
      const mark = (shape: HazardShape, more: Partial<Hazard>): Hazard => addHazard(state, {
        ownerId: -1, owner: 'enemies', attack: 'a test mark', class: 'Heavy', phase: 'tell',
        shape: shape as unknown as Hazard['shape'],
        liveAt: tick + STANDS, endAt: tick + STANDS * 2, once: false, raw: state.rider.maxHp, own: {}, ...more,
      });
      const at = { x: x + MARK * 2, y };
      const ofBody = mark({ kind: 'circle', x: at.x, y: at.y, r: MARK }, { ownerId: body.id });
      const ofField = mark({ kind: 'circle', x: at.x, y: at.y, r: MARK }, {});
      const model = new SceneModel();
      model.tick(state, dev.events);
      const list = copy(model.list(state, 1));
      const pixelL = 1 / Math.max(px.width / state.view.w, px.height / state.view.h);
      // The boxes of the test: about the whole mark and past it; about its left half.
      const whole: LaidBox = { x0: at.x - PAST, y0: at.y - PAST, x1: at.x + PAST, y1: at.y + PAST };
      const half: LaidBox = { ...whole, x1: at.x };
      const otherHalf: LaidBox = { ...whole, x0: at.x };

      for (const h of [ofBody, ofField]) {
        const where = `${name}, mark ${h.id}`;
        const made = h === ofBody;
        // ONCE AND ONLY ONCE in the list.
        const edges = list.filter((it) => it.kind === 'hazard' && it.id === h.id && it.edges === true);
        expect(edges.length, where).toBe(1);
        const item = edges[0]!;
        expect(item.maker, where).toBe(made ? body.id : undefined);
        const free: Asks = made ? { rider: null, maker: null } : { rider: null };
        // RED CONTROL of the bed: with no body in the way the two lines are laid.
        const lines = laid(item, state, pixelL, free);
        expect(lines.length, `${where}: the lines, nothing in the way`).toBeGreaterThan(0);
        expect(inside(lines, half).length, `${where}: whole, the lines stand in the one half`).toBeGreaterThan(0);
        expect(inside(lines, otherHalf).length, `${where}: whole, the lines stand in the other half`).toBeGreaterThan(0);
        // THE KNIGHT'S BOX left out: whole, nothing; a half, less, and not the same.
        expect(laid(item, state, pixelL, { ...free, rider: whole }), `${where}: the knight over the whole mark`).toEqual([]);
        const cut = laid(item, state, pixelL, { ...free, rider: half });
        expect(cut.length, `${where}: the knight over a half`).toBeGreaterThan(0);
        expect(cut, `${where}: the knight over a half`).not.toEqual(lines);
        expect(inside(cut, half), `${where}: no piece of a line inside the knight's box`).toEqual([]);
        expect(inside(cut, otherHalf).length, `${where}: the lines stand in the half he is not in`).toBeGreaterThan(0);
        // No word for the knight on the sink: NOTHING.
        expect(laid(item, state, pixelL, made ? { maker: null } : {}), `${where}: no riderBox on the sink`).toEqual([]);
        if (made) {
          // THE MAKER'S BOX left out the same way; and no word for him: NOTHING.
          expect(laid(item, state, pixelL, { rider: null, maker: whole }), `${where}: the maker over the whole mark`).toEqual([]);
          const less = laid(item, state, pixelL, { rider: null, maker: half });
          expect(less.length, `${where}: the maker over a half`).toBeGreaterThan(0);
          expect(inside(less, half), `${where}: no piece of a line inside the maker's box`).toEqual([]);
          expect(inside(less, otherHalf).length, `${where}: the lines stand in the half he is not in`).toBeGreaterThan(0);
          // Both at once, a half each: nothing is left.
          expect(inside(laid(item, state, pixelL, { rider: half, maker: otherHalf }), whole), `${where}: the knight over one half, the maker over the other`).toEqual([]);
          expect(laid(item, state, pixelL, { rider: null }), `${where}: no laidBox on the sink`).toEqual([]);
        }
        // The first listing, the fill on the floor: the same whatever the boxes.
        const first = list.find((it) => it.kind === 'hazard' && it.id === h.id && it.edges !== true && it.line !== true)!;
        const floor = laid(first, state, pixelL, free);
        expect(floor.length, `${where}: the first listing`).toBeGreaterThan(0);
        expect(laid(first, state, pixelL, { rider: whole, maker: whole }), `${where}: the first listing, the boxes over it`).toEqual(floor);
      }
    }
  }, TEST_MS);
});
