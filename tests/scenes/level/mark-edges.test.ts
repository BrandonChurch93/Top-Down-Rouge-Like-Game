// THE EDGES OF A DANGER MARK OVER THE WEAPONS' SHAPES (the lead's rulings of Dec 6, 2026, 9:57 and 10:03 PM
// MT, from the lords' builder's ride of Castellan Vane's V1 with the Greatsword: "THE SWORD'S CUT OVER A
// DANGER MARK. Its arc is drawn over the lord's mark: at V1 step 13 the mark's dark line (36,8,18) reads
// (48,21,32) to (61,38,52) under the cut"; game-plan/ENEMIES-lords.md l.31: "draw marks above weapon
// effects, never over the rider"; the ruling: "the cut's arc stays over the bodies, and the two edge lines of
// every danger mark (the dark outer and the pale inner) are drawn above every weapon effect, the cut's arc
// included; the fill stays on the floor ... every danger mark that hurts is listed once more right after the
// last weapon shape with line true and your word edges true, behind the one switch MARK_EDGES_LISTED, OFF in
// this sha, so nothing of the page moves by it").
// Held here, in every window of Phase 1 and at each part of a picture:
//  - the switch stands ON since the flip (the lead's order of Dec 6, 2026, 11:22 PM MT: "flip the switch red
//    first ... your flip and his painter ride ONE round"; the view's side of it: mark-edges-view.test.ts); with
//    it off (a dev page's measure) the list is as it is with no such word: no item says `edges`;
//  - with it on, every item of the kind hazard (an enemy's mark, the field's, a boss's, a holed one; a tell
//    and a strike) is listed once more AFTER the last of the knight's weapons' shapes, the cut's arc among
//    them, with `edges` and `line` and every other field of its first listing; a shot and an event's warning
//    are not; the first listing stays where it was, under every body, and the rest of the list is the list
//    with the switch off, item for item;
//  - the readers of a picture's marks count a mark once;
//  - the stand-in lays of such an item the two lines alone, the dark outer and the pale inner inside it, no
//    fill; and what it lays is the same WITH AND WITHOUT A WEAPON'S SHAPE OVER THE MARK, and is laid after
//    the shape's own parts (the ruling's red: "the pixels of a mark's lines are equal with and without a
//    weapon effect over them", held here of the stand-in's parts in their order: the painted marks are the
//    marks' painter's, who paints the word when the contract has it).
// Not a test of the view: the bed is laid at a view of 1 by name. No number of the game is typed: every
// length is the knight's radius by a count of the test's own.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { ZOOM_NONE, addHazard, makerOf, shapeBox, shapeHoled, ticksOf } from '../../../src/sim/contract/index';
import type { AnyShape, Hazard, HazardShape, State, WeaponShape } from '../../../src/sim/contract/index';
import { greatsword } from '../../../src/sim/weapons/greatsword';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { hazardsOf } from '../../../src/scenes/level/in-mark';
import { MARK_EDGES_LISTED, SHAPE_REACH, isKnight, riderRadius } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { ALPHA, COLOUR } from '../../../src/scenes/level/standin-style';
import { PHASE_1_WINDOWS, aspectOf, copy, layRow, recorder } from './run';
import type { Part } from './run';

/** A made-up bed that reads no file: the machine's time for it. */
const TEST_MS = 60_000;
const ALPHAS = [0, 0.5, 1] as const;
const R = riderRadius();
/** How long a laid thing stands: a named time of the data, longer than the test's steps. */
const STANDS = ticksOf(settingNumber('arrival_grace_s'));
/** The id of the cut's arc among the weapons' shapes: the test's own. */
const ARC = 1;

interface Bed {
  state: State;
  model: SceneModel;
  /** The marks that hurt, each listed as the kind hazard: an enemy's tell, the field's strike, a boss's strike, a holed tell of a boss's. */
  hurting: Hazard[];
  /** Listed, and never as the kind hazard: an event's warning and a shot in flight. */
  others: Hazard[];
}

/** The demo's crowd with one mark of every sort about the knight and, where `arc`, the Greatsword's cut over them all. */
function bed(name: (typeof PHASE_1_WINDOWS)[number], arc: boolean, edges: boolean | undefined): Bed {
  const dev = demoScene(aspectOf(name), undefined, ZOOM_NONE);
  const state = dev.state;
  state.hazards = [];
  state.shapes = [];
  const { x, y } = state.rider.pos;
  const tick = state.clock.tick;
  const body = state.enemies.find((e) => e.form === 'regular' && !e.gone && e.hp > 0)!;
  const boss = state.boss ? state.boss.enemyId : -1;
  const mark = (shape: HazardShape, phase: Hazard['phase'], more: Partial<Hazard>): Hazard => addHazard(state, {
    ownerId: -1, owner: 'enemies', attack: 'a test mark', class: 'Heavy', phase,
    // The contract's word of this branch's base takes a holed shape by a cast (mark-line.test.ts, mark).
    shape: shape as unknown as Hazard['shape'],
    liveAt: phase === 'tell' ? tick + STANDS : tick, endAt: tick + STANDS * 2, once: false, raw: state.rider.maxHp, own: {}, ...more,
  });
  const hurting = [
    mark({ kind: 'circle', x: x + R * 4, y, r: R * 3 }, 'tell', { ownerId: body.id }),
    mark(shapeBox(x - R * 6, y + R * 3, x + R * 6, y + R * 3, R), 'live', {}),
    mark({ kind: 'ring', x, y, rInner: R * 4, rOuter: R * 6 }, 'live', { owner: 'boss', ownerId: boss }),
    mark(shapeHoled({ kind: 'circle', x: x - R * 4, y, r: R * 3 }, shapeBox(x - R * 5, y, x - R * 3, y, R / 2)), 'tell', { owner: 'boss', ownerId: boss }),
  ];
  const others = [
    mark({ kind: 'circle', x, y: y - R * 4, r: R * 2 }, 'tell', { raw: 0 }),
    mark({ kind: 'capsule', x0: x, y0: y - R * 6, x1: x + R, y1: y - R * 6, r: R / 4 }, 'live', { once: true, own: { vx: R, vy: 0 } }),
  ];
  if (arc) {
    // The cut's arc: the Greatsword's sector, live, about the knight, wide and long enough to lie over every mark.
    const shape: AnyShape = { kind: 'sector', x, y, dir: 0, halfAngle: Math.PI, rInner: 0, rOuter: R * 8 };
    const sh: WeaponShape = { id: ARC, slot: 0, weapon: greatsword.id, form: 'base', from: tick, until: tick + STANDS, phase: 'live', shape };
    state.shapes.push(sh);
  }
  const model = new SceneModel();
  if (edges !== undefined) model.markEdges = edges;
  model.tick(state, dev.events);
  return { state, model, hurting, others };
}

const isEdges = (it: DrawItem): boolean => it.kind === 'hazard' && it.edges === true;
/** An item less the two words of the listing. */
const bare = (it: DrawItem): DrawItem => ({ ...it, line: undefined, edges: undefined, paintCut: undefined });
/** The stand-in's parts of an item, by a sink that answers no box for a maker (he is a stand-in's disk: table.ts, lineStands). */
const partsOf = (it: DrawItem): Part[] => { const rec = recorder(); layRow(it, { ...rec.sink, laidBox: () => null }); return rec.parts; };

describe('the edges of a danger mark over the weapons\' shapes', () => {
  it('the switch stands ON (the flip, in one round with the two lines of the painter of the marks), and the list as it stands is the list with it on; with it off no item says the word', () => {
    expect(MARK_EDGES_LISTED).toBe(true);
    for (const name of PHASE_1_WINDOWS) {
      for (const a of ALPHAS) {
        const asItStands = bed(name, true, undefined);
        const on = bed(name, true, true);
        const off = bed(name, true, false);
        const list = copy(asItStands.model.list(asItStands.state, a));
        expect(list.filter(isEdges).length, `${name}, ${a}`).toBe(asItStands.hurting.length);
        expect(list, `${name}, ${a}`).toEqual(copy(on.model.list(on.state, a)));
        expect(copy(off.model.list(off.state, a)).some((it) => it.edges !== undefined), `${name}, ${a}`).toBe(false);
      }
    }
  }, TEST_MS);

  it('with it on, every mark that hurts is listed once more right after the last weapon\'s shape, with every field of its first; a shot and a warning are not; nothing else of the list moves', () => {
    for (const name of PHASE_1_WINDOWS) {
      for (const a of ALPHAS) {
        const on = bed(name, true, true);
        const off = bed(name, true, false);
        const list = copy(on.model.list(on.state, a));
        const where = `${name}, ${a}`;
        const edges = list.filter(isEdges);
        // Every mark that hurts, once, in the order of the first listings; no other.
        const firsts = list.filter((it) => it.kind === 'hazard' && it.edges !== true && it.line !== true);
        expect(firsts.map((it) => it.id).sort(), where).toEqual(on.hurting.map((h) => h.id).sort());
        expect(edges.map((it) => it.id), where).toEqual(firsts.map((it) => it.id));
        for (const h of on.others) expect(edges.some((it) => it.id === h.id), `${where}: mark ${h.id}`).toBe(false);
        // Each with both words and every other field of its first (the map's walls on a line's own cut aside).
        for (const it of edges) {
          const first = firsts.find((f) => f.id === it.id)!;
          expect(it.line, where).toBe(true);
          expect(bare(it), `${where}: mark ${it.id}`).toEqual(bare(first));
        }
        // The maker: the body that made the mark, a boss's as an enemy's, by the rules' own reading; none on the field's.
        for (const h of on.hurting) {
          expect(edges.find((it) => it.id === h.id)!.maker, `${where}: the maker of mark ${h.id}`).toBe(makerOf(h) ?? undefined);
        }
        expect(on.hurting.filter((h) => makerOf(h) !== null).length, `${where}: the bed holds a body's mark and a boss's`).toBeGreaterThan(1);
        // WHERE: after the last of the weapons' shapes, the cut's arc among them, and in one run right after it.
        const lastShape = list.map((it) => it.kind).lastIndexOf('shape');
        const arc = list.findIndex((it) => it.kind === 'shape' && it.id === ARC && it.state !== SHAPE_REACH);
        expect(arc, where).toBeGreaterThanOrEqual(0);
        expect(list.findIndex(isEdges), where).toBe(lastShape + 1);
        expect(list.slice(lastShape + 1, lastShape + 1 + edges.length).every(isEdges), where).toBe(true);
        expect(lastShape, where).toBeGreaterThanOrEqual(arc);
        // The arc stays over the bodies and the knight; the first listings stay under every body (the fill on the floor).
        const firstBody = list.findIndex((it) => it.kind === 'enemy' || isKnight(it));
        const lastBody = list.reduce((at, it, i) => (it.kind === 'enemy' || isKnight(it) ? i : at), -1);
        expect(arc, where).toBeGreaterThan(lastBody);
        for (const f of firsts) expect(list.indexOf(f), where).toBeLessThan(firstBody);
        // The list less the edges is the list with the switch off, item for item.
        expect(list.filter((it) => !isEdges(it)), where).toEqual(copy(off.model.list(off.state, a)));
        // A reader of the picture's marks counts each once.
        expect(hazardsOf(list, []).map((it) => it.id).sort(), where).toEqual(on.hurting.map((h) => h.id).sort());
      }
    }
  }, TEST_MS);

  it('the stand-in lays of it the dark outer line and the pale inner line alone, the same with and without the cut\'s arc over the mark, and after the arc\'s own parts', () => {
    for (const name of PHASE_1_WINDOWS) {
      const withArc = bed(name, true, true);
      const without = bed(name, false, true);
      const list = copy(withArc.model.list(withArc.state, 1));
      const plain = copy(without.model.list(without.state, 1));
      const where = `${name}`;
      // RED CONTROL of the bed: the arc is there in the one and not in the other, and it lays something.
      const arc = list.find((it) => it.kind === 'shape' && it.id === ARC && it.state !== SHAPE_REACH)!;
      expect(partsOf(arc).length, where).toBeGreaterThan(0);
      expect(plain.some((it) => it.kind === 'shape'), where).toBe(false);
      // The parts of each mark's edges: equal in both pictures.
      const edges = list.filter(isEdges);
      const edgesPlain = plain.filter(isEdges);
      expect(edges.length, where).toBe(withArc.hurting.length);
      expect(edges.map(partsOf), where).toEqual(edgesPlain.map(partsOf));
      // In the order of the picture the edges' parts come after the arc's: nothing of the arc is laid over a line.
      expect(list.indexOf(edges[0]!), where).toBeGreaterThan(list.indexOf(arc));
      // What is laid: for the round mark of an enemy's whose maker is a stand-in's disk, a dark ring on the
      // mark's own edge and a pale ring inside it, and no part more; never the mark's fill.
      const round = edges.find((it) => it.id === withArc.hurting[0]!.id)!;
      const first = list.find((it) => it.kind === 'hazard' && it.id === round.id && it.edges !== true && it.line !== true)!;
      const laid = partsOf(round);
      expect(laid.map((p) => p.colour), where).toEqual([COLOUR.rim, COLOUR.warning]);
      expect(laid.every((p) => p.alpha === ALPHA.warningEdge), where).toBe(true);
      expect(laid[0]!.sx, where).toBe(round.size);
      expect(laid[1]!.sx, where).toBeLessThan(laid[0]!.sx);
      expect(laid[1]!.sx, where).toBeGreaterThan(0);
      const fill = partsOf(first);
      expect(fill.length, where).toBeGreaterThan(0);
      for (const p of laid) expect(fill.some((f) => f.colour === p.colour && f.shape === p.shape && f.sx === p.sx), where).toBe(false);
      // The lane with square ends (the field's): its dark sides and its pale sides inside them.
      const lane = partsOf(edges.find((it) => it.id === withArc.hurting[1]!.id)!);
      expect(new Set(lane.map((p) => p.colour)), where).toEqual(new Set([COLOUR.rim, COLOUR.warning]));
      expect(lane.filter((p) => p.colour === COLOUR.rim).length, where).toBe(lane.filter((p) => p.colour === COLOUR.warning).length);
    }
  }, TEST_MS);
});
