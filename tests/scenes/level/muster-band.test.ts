// THE MUSTER LINE'S ROW IS SEEN WHERE IT HURTS (the lead's rulings of Dec 6, 2026, 3:14 PM MT: "on every tick
// of the march of W4 the row itself is seen where it hurts", and 3:19 PM MT: "first the row seen where it
// hurts with no new word (the band alone from Hazard.shape on every marching tick, red first)"; card W4,
// game-plan/ENEMIES-bosses.md l.519 to l.528: "The row hurts (Hit) along its whole length", "Behind the row
// the mark clears as the row passes"; the mapper's row O1774).
// WHAT IS HELD (src/scenes/level/muster-band.ts; the role's maker's words of 3:23 PM MT):
//  - on a LIVE tick each side's hazard is two items: its printed mark, as it was (the floor still to be
//    struck), and ONE band more, the shape that hurts as the rules hold it on that tick (Hazard.shape, a
//    capsule across the march): its two ends, its half depth, live, a plain danger capsule with no word of a
//    printed mark;
//  - the band lies over every mark's fill and under every body;
//  - in the TELL the shape is the way-out lane and no row: no band; a hazard that is spent: none;
//  - a side with no floor (a point without size, its mark `none`): nothing at all;
//  - a boss's other live capsule with a Stampede's mark is no row: no band;
//  - the band is this tick's and no other's: nothing is kept from the tick before.
// Not a test of the view: the bed is laid at a view of 1 by name (ZOOM_NONE). Every number is read from the
// data or from the made state; the lengths are the test's own, in shares of the ring's radius and in ticks,
// and are no number of the game.
import { afterEach, describe, expect, it } from 'vitest';
import { kitCard } from '../../../src/data/index';
import { ZOOM_NONE, addHazard, shapeBox } from '../../../src/sim/contract/index';
import type { Hazard, HazardMark, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { hazardLook } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { MUSTER_BAND_FORM, MUSTER_BAND_KIND, MUSTER_BAND_LOOK } from '../../../src/scenes/level/muster-band';
import { ANY, lookFor, register, unregister } from '../../../src/world/index';
import { modelLessEdges } from './less-edges';
import { PHASE_1_WINDOWS, aspectOf } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop (a named number of its own). */
const TEST_MS = 60_000;
/** The name the row's two hazards carry: the kit card's own (src/sim/boss/warlord.ts, startMuster). */
const MUSTER = kitCard('W4').name;
/**
 * The made march, in shares of the ring's radius and in ticks: the test's own. `aisle`: the aisle's two
 * edges across the march; `deep`: the row's depth; `front`: the row's front along the march from the ring's
 * middle on the two ticks looked at; `span`: the ticks of a phase.
 */
const AT = { aisle: [-1 / 8, 1 / 8], deep: 1 / 10, front: [-1 / 4, 1 / 5], span: 30 } as const;
/** The two sides of the aisle: to the march's left and to its right (warlord.ts, MUSTER_SIDES). */
const SIDES = [-1, 1] as const;

type Phase = Hazard['phase'];
interface Made { state: State; model: SceneModel; sides: Hazard[] }

/** The ring of the demo's fight: the march runs along x, from its wall at the left to its wall at the right. */
function ringOf(state: State): { x: number; y: number; r: number } {
  const ring = state.boss?.ring;
  if (!ring) throw new Error('the demo scene has no ring');
  return ring;
}

/**
 * One side's row, its front `front` along the march: a capsule across the march from the aisle's edge to the
 * wall, its round ends inside both, half the made depth its radius. The test's own laying: the rules' row
 * reaches the wall on its middle line (warlord.ts, rowOf; held on a made row by muster-wall-cut.test.ts).
 */
function rowOf(state: State, side: number, front: number): Hazard['shape'] {
  const ring = ringOf(state);
  const r = (AT.deep * ring.r) / 2;
  const along = front * ring.r - r;
  const near = (side < 0 ? -AT.aisle[0] : AT.aisle[1]) * ring.r + r;
  const far = Math.sqrt((ring.r - r) * (ring.r - r) - along * along);
  return { kind: 'capsule', x0: ring.x + along, y0: ring.y + side * near, x1: ring.x + along, y1: ring.y + side * far, r };
}

/** One side's printed mark: the floor from `back` along the march to the far wall, from the aisle's edge to the wall (warlord.ts, sideMark). */
function markOf(state: State, side: number, back: number, from: number): HazardMark {
  const ring = ringOf(state);
  const edge = (side < 0 ? -AT.aisle[0] : AT.aisle[1]) * ring.r;
  const across = side * (edge + ring.r) / 2;
  return { kind: 'stampede', shape: shapeBox(ring.x + back * ring.r, ring.y + across, ring.x + ring.r, ring.y + across, (ring.r - edge) / 2), from };
}

/** The way-out lane of the tell (warlord.ts, sidesOf): a capsule ALONG the march, far wider than the row is deep. */
function laneOf(state: State, side: number): Hazard['shape'] {
  const ring = ringOf(state);
  const edge = (side < 0 ? -AT.aisle[0] : AT.aisle[1]) * ring.r;
  const across = side * (edge + ring.r);
  return { kind: 'capsule', x0: ring.x - ring.r, y0: ring.y + across, x1: ring.x + ring.r, y1: ring.y + across, r: ring.r };
}

/** A state whose only hazards are the row's two sides in the phase named, as the role lays them; `attack`: the name they carry. */
function made(phase: Phase, attack: string = MUSTER): Made {
  const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]), undefined, ZOOM_NONE);
  const state = dev.state;
  state.hazards = [];
  const tick = state.clock.tick;
  const live = phase !== 'tell';
  const sides = SIDES.map((side) =>
    addHazard(state, {
      ownerId: state.boss!.enemyId, owner: 'boss', attack, class: 'Hit', phase,
      shape: live ? rowOf(state, side, AT.front[0]) : laneOf(state, side),
      liveAt: live ? tick - 1 : tick + AT.span, endAt: phase === 'spent' ? tick : tick + AT.span * 2, once: false, own: {}, tellAt: tick - AT.span,
      mark: markOf(state, side, live ? AT.front[0] - AT.deep : -1, tick - AT.span),
    }),
  );
  const model = modelLessEdges();
  model.tick(state, []);
  return { state, model, sides };
}

const itemsOf = (list: readonly DrawItem[], h: Hazard): DrawItem[] => list.filter((o) => o.id === h.id && (o.kind === 'hazard' || o.kind === 'warning' || o.kind === 'shot' || o.kind === 'burst'));
/** The bands of a side in a picture: its items that are no printed mark's. */
const bandsOf = (list: readonly DrawItem[], h: Hazard): DrawItem[] => itemsOf(list, h).filter((o) => o.mark === undefined);
const SHARES = [0, 1 / 2, 1] as const;

describe('the Muster Line\'s row is seen where it hurts (card W4; the lead\'s rulings of Dec 6, 2026, 3:14 and 3:19 PM MT)', () => {
  it('RED FIRST: on a live tick each side is its printed mark and ONE band more, the capsule that hurts on that tick, a plain live danger capsule', () => {
    const m = made('live');
    for (const share of SHARES) {
      const list = m.model.list(m.state, share);
      for (const h of m.sides) {
        const what = `side ${h.id}, the picture at ${share}`;
        const items = itemsOf(list, h);
        expect(items.map((o) => [o.kind, o.mark]), what).toEqual([['hazard', h.mark!.kind], ['hazard', undefined]]);
        const band = bandsOf(list, h)[0]!;
        const s = h.shape;
        if (s.kind !== 'capsule') throw new Error('the made row is no capsule');
        expect([band.x, band.y, band.x2, band.y2, band.size], what).toEqual([s.x0, s.y0, s.x1, s.y1, s.r]);
        // A capsule's item says no rectangle (footprint.ts, Lane: "0 and 0 on a capsule").
        expect([band.size2, band.angle], what).toEqual([0, 0]);
        expect(band.form, what).toBe('live');
        expect(band.t, what).toBe(1);
        expect(band.look, what).toBe(hazardLook('capsule', h.class));
        expect([band.liveAt, band.endAt], what).toEqual([h.liveAt, h.endAt]);
        expect(band.part, what).toBeUndefined();
      }
    }
  }, TEST_MS);

  it('RED FIRST: the bands lie over every mark\'s fill and under every body', () => {
    const m = made('live');
    for (const share of SHARES) {
      const list = m.model.list(m.state, share);
      const bands = m.sides.map((h) => list.indexOf(bandsOf(list, h)[0]!));
      expect(bands.every((i) => i >= 0), `the picture at ${share}`).toBe(true);
      const marks = list.map((o, i) => (o.kind === 'hazard' && o.mark !== undefined ? i : -1)).filter((i) => i >= 0);
      const bodies = list.map((o, i) => (o.kind === 'enemy' || o.kind === 'rider' ? i : -1)).filter((i) => i >= 0);
      expect(marks.length, `the picture at ${share}`).toBe(m.sides.length);
      expect(bodies.length, `the picture at ${share}`).toBeGreaterThan(0);
      expect(Math.min(...bands), `the picture at ${share}`).toBeGreaterThan(Math.max(...marks));
      expect(Math.max(...bands), `the picture at ${share}`).toBeLessThan(Math.min(...bodies));
    }
  }, TEST_MS);

  it('RED FIRST: the band is this tick\'s shape and no other\'s: the row marched, the band is where it hurts now', () => {
    const m = made('live');
    m.model.list(m.state, 1);
    m.state.clock.tick += 1;
    m.sides.forEach((h, k) => {
      h.shape = rowOf(m.state, SIDES[k]!, AT.front[1]);
      h.mark = markOf(m.state, SIDES[k]!, AT.front[1] - AT.deep, h.mark!.from);
    });
    m.model.tick(m.state, []);
    for (const share of SHARES) {
      const list = m.model.list(m.state, share);
      for (const h of m.sides) {
        const bands = bandsOf(list, h);
        expect(bands.length, `side ${h.id}, the picture at ${share}`).toBe(1);
        const s = h.shape as { x0: number; y0: number; x1: number; y1: number; r: number };
        expect([bands[0]!.x, bands[0]!.y, bands[0]!.x2, bands[0]!.y2, bands[0]!.size], `side ${h.id}, the picture at ${share}`).toEqual([s.x0, s.y0, s.x1, s.y1, s.r]);
      }
    }
  }, TEST_MS);

  it('in the tell the shape is the way-out lane and no row: each side is its printed mark alone; a spent side is nothing', () => {
    const tell = made('tell');
    for (const share of SHARES) {
      const list = tell.model.list(tell.state, share);
      for (const h of tell.sides) expect(itemsOf(list, h).map((o) => [o.kind, o.mark]), `side ${h.id}, the picture at ${share}`).toEqual([['hazard', h.mark!.kind]]);
    }
    const spent = made('spent');
    for (const share of SHARES) {
      const list = spent.model.list(spent.state, share);
      for (const h of spent.sides) expect(itemsOf(list, h), `side ${h.id}, the picture at ${share}`).toEqual([]);
    }
  }, TEST_MS);

  it('a side with no floor (a point without size, its mark `none`) is nothing at all, and the other side keeps its band', () => {
    const m = made('live');
    const [bare, full] = m.sides as [Hazard, Hazard];
    const s = bare.shape as { x0: number; y0: number };
    bare.shape = { kind: 'capsule', x0: s.x0, y0: s.y0, x1: s.x0, y1: s.y0, r: 0 };
    bare.mark = { ...bare.mark!, kind: 'none' };
    m.model.tick(m.state, []);
    for (const share of SHARES) {
      const list = m.model.list(m.state, share);
      expect(itemsOf(list, bare), `the picture at ${share}`).toEqual([]);
      expect(bandsOf(list, full).length, `the picture at ${share}`).toBe(1);
    }
  }, TEST_MS);

  it('a boss\'s other live capsule with a Stampede\'s mark is no row: its printed mark alone', () => {
    const m = made('live', 'another attack of the test');
    for (const share of SHARES) {
      const list = m.model.list(m.state, share);
      for (const h of m.sides) expect(itemsOf(list, h).map((o) => [o.kind, o.mark]), `side ${h.id}, the picture at ${share}`).toEqual([['hazard', h.mark!.kind]]);
    }
  }, TEST_MS);
});

// THE BAND AS THE EFFECTS' PAINTER'S PICTURE (the scene's five answers to him of Dec 6, 2026, 4:16 PM MT, and
// his ask of 4:50 PM MT for the side): where a painter answers the kind `burst`, the look 'muster.band' and
// the form 'live', the band is listed for it IN PLACE OF the plain capsule: the capsule's two ends (the
// first the gap's, the second the wall's) and its radius, the march's way in `angle`, the share of the march
// done in `t`, and in `value` the side: 1 or -1, so that the way out from the gap is
// (-sin(angle), cos(angle)) * value, on every band, a disc's too (where the rules cut a side's capsule to a
// disc its two ends are one place and say no way).
describe('the Muster Line\'s band as a picture of the effects\' painter (kind burst, look muster.band)', () => {
  let painted = false;
  const paint = (): void => {
    register(MUSTER_BAND_KIND, MUSTER_BAND_LOOK, MUSTER_BAND_FORM, () => undefined);
    painted = true;
  };
  afterEach(() => {
    if (painted) unregister(MUSTER_BAND_KIND, MUSTER_BAND_LOOK, MUSTER_BAND_FORM);
    painted = false;
  });
  /** The way out from the gap as the item says it. */
  const outOf = (o: DrawItem): [number, number] => [-Math.sin(o.angle) * o.value, Math.cos(o.angle) * o.value];

  it('the names are the ones said to the painter', () => {
    expect([MUSTER_BAND_KIND, MUSTER_BAND_LOOK, MUSTER_BAND_FORM]).toEqual(['burst', 'muster.band', 'live']);
    expect(lookFor(MUSTER_BAND_KIND, MUSTER_BAND_LOOK, MUSTER_BAND_FORM)).toBeNull();
  });

  // The effects' painter's finding of Dec 6, 2026, 5:04 PM MT: the effects name the death's painter for the
  // kind `burst` in every look and every form, so the register answers 'muster.band' with the death's
  // painter on every tree with the effects installed. That line is no band's painter.
  it('RED FIRST: a painter named for EVERY look of the kind (the death\'s) is no painter of the band: the plain capsule stands; the band\'s own line beside it is', () => {
    const every = (): undefined => undefined;
    register(MUSTER_BAND_KIND, ANY, ANY, every);
    try {
      expect(lookFor(MUSTER_BAND_KIND, MUSTER_BAND_LOOK, MUSTER_BAND_FORM)).toBe(every);
      const m = made('live');
      for (const h of m.sides) expect(itemsOf(m.model.list(m.state, 0), h).map((o) => [o.kind, o.mark]), `side ${h.id}`).toEqual([['hazard', h.mark!.kind], ['hazard', undefined]]);
      paint();
      for (const h of m.sides) expect(itemsOf(m.model.list(m.state, 0), h).map((o) => [o.kind, o.mark]), `side ${h.id}`).toEqual([['hazard', h.mark!.kind], [MUSTER_BAND_KIND, undefined]]);
    } finally {
      unregister(MUSTER_BAND_KIND, ANY, ANY);
    }
  }, TEST_MS);

  it('RED FIRST: with a painter each live side is its printed mark and ONE band of the painter\'s in place of the plain capsule: ends, radius, the march\'s way, the share of the march, the side', () => {
    paint();
    const m = made('live');
    for (const share of SHARES) {
      const list = m.model.list(m.state, share);
      m.sides.forEach((h, k) => {
        const what = `side ${h.id}, the picture at ${share}`;
        expect(itemsOf(list, h).map((o) => [o.kind, o.mark]), what).toEqual([['hazard', h.mark!.kind], [MUSTER_BAND_KIND, undefined]]);
        const band = bandsOf(list, h)[0]!;
        const s = h.shape;
        const box = h.mark!.shape;
        if (s.kind !== 'capsule' || box.kind !== 'box') throw new Error('the made row is no capsule, or its mark no box');
        expect([band.x, band.y, band.x2, band.y2, band.size], what).toEqual([s.x0, s.y0, s.x1, s.y1, s.r]);
        expect([band.look, band.form], what).toEqual([MUSTER_BAND_LOOK, MUSTER_BAND_FORM]);
        // The march's way is the printed mark's own: its box runs along the march.
        expect(band.angle, what).toBe(Math.atan2(box.hy, box.hx));
        // The share of the march done, from the tick it went live to its end, at this picture.
        expect(band.t, what).toBe(Math.min(1, Math.max(0, (m.state.clock.tick + share - h.liveAt) / (h.endAt - h.liveAt))));
        expect([band.liveAt, band.endAt], what).toEqual([h.liveAt, h.endAt]);
        // The side: 1 or -1, and by it the way out from the gap is the way from the first end to the second.
        expect(band.value, what).toBe(SIDES[k]);
        const out = outOf(band);
        const length = Math.hypot(s.x1 - s.x0, s.y1 - s.y0);
        expect(length, what).toBeGreaterThan(0);
        expect(out[0], what).toBeCloseTo((s.x1 - s.x0) / length);
        expect(out[1], what).toBeCloseTo((s.y1 - s.y0) / length);
      });
      // Over every mark's fill and under every body, as the plain band is.
      const bands = m.sides.map((h) => list.indexOf(bandsOf(list, h)[0]!));
      const marks = list.map((o, i) => (o.kind === 'hazard' && o.mark !== undefined ? i : -1)).filter((i) => i >= 0);
      const bodies = list.map((o, i) => (o.kind === 'enemy' || o.kind === 'rider' ? i : -1)).filter((i) => i >= 0);
      expect(Math.min(...bands), `the picture at ${share}`).toBeGreaterThan(Math.max(...marks));
      expect(Math.max(...bands), `the picture at ${share}`).toBeLessThan(Math.min(...bodies));
    }
  }, TEST_MS);

  it('RED FIRST: a side the rules cut to a disc (its two ends one place) says its side all the same, by its printed mark', () => {
    paint();
    const m = made('live');
    m.sides.forEach((h) => {
      const s = h.shape as { x0: number; y0: number; r: number };
      h.shape = { kind: 'capsule', x0: s.x0, y0: s.y0, x1: s.x0, y1: s.y0, r: s.r };
    });
    m.model.tick(m.state, []);
    const list = m.model.list(m.state, 0);
    m.sides.forEach((h, k) => {
      const band = bandsOf(list, h)[0]!;
      expect(band.kind, `side ${h.id}`).toBe(MUSTER_BAND_KIND);
      expect([band.x, band.y], `side ${h.id}`).toEqual([band.x2, band.y2]);
      expect(band.value, `side ${h.id}`).toBe(SIDES[k]);
      // The way out from the gap points from the ring's middle line to this side's floor.
      const box = h.mark!.shape as { x: number; y: number };
      const ring = ringOf(m.state);
      const out = outOf(band);
      expect(out[0] * (box.x - ring.x) + out[1] * (box.y - ring.y), `side ${h.id}`).toBeGreaterThan(0);
    });
  }, TEST_MS);

  it('the painter gone, the plain capsule stands again; in the tell and spent no band of the painter\'s', () => {
    paint();
    const m = made('live');
    expect(m.sides.map((h) => bandsOf(m.model.list(m.state, 0), h)[0]!.kind)).toEqual([MUSTER_BAND_KIND, MUSTER_BAND_KIND]);
    unregister(MUSTER_BAND_KIND, MUSTER_BAND_LOOK, MUSTER_BAND_FORM);
    painted = false;
    expect(m.sides.map((h) => bandsOf(m.model.list(m.state, 0), h)[0]!.kind)).toEqual(['hazard', 'hazard']);
    paint();
    for (const phase of ['tell', 'spent'] as const) {
      const other = made(phase);
      for (const h of other.sides) expect(bandsOf(other.model.list(other.state, 0), h), phase).toEqual([]);
    }
  }, TEST_MS);
});
