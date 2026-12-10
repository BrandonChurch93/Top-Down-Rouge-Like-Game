// Row O2126 (the lead's ruling of Dec 8, 2026, 2:32 PM MT): "AN EVENTS WARNING THINS THE LISTED LOOKS AS A
// DANGER MARK DOES. The plan calls the lane a danger mark: game-plan/BALANCE-feel.md l.127 (paired with the
// lanes full ground danger mark) and game-plan/BALANCE.md l.325 (1.50 s stampede lane mark); so
// game-plan/BALANCE-weapons.md l.1210 holds inside it, by the mark as painted (R87), and nothing else
// changes: the mark itself is never dimmed."
// WHICH (his ruling of 2:55 PM MT): "ALL THREE COUNT, the lane, the ring and the landing ring ... THE BOUNDS:
// by the mark as painted, as ruled at 2:32 PM, so the band of the ring and not the ground inside it, and the
// landing ring as it is drawn; the gold runners sign at the edge is no danger mark ... and does not count;
// nothing of the marks themselves is dimmed." And of `sink.markOver`: "YES, it stays as it is".
//
// The fault it cures (found on the ride of the proof of rule 7, land 1 level 1, the Stampede's tell): the
// director's warnings have `raw` 0 and no maker (src/sim/director/index.ts, markEvent), so the scene lists
// them as the kind `warning` (model.ts, hazard: isNeutralHazard), and the dim and `sink.inMark` counted the
// kind `hazard` alone (view.ts, holdsMark; in-mark.ts, inMark): the Censer's smoke lay whole across the lane.
//
// The three are laid here by hand in the director's own form (markEvent: the hazard's words, the lane's
// mark by the contract's shapeBox, the ring's gap), and the test says of the list that each is the row it
// means. No number of the game is typed: the lane's width, the share, the outset and the gap are read by name.
//
// ROW O2149 (the lead's row of Dec 8, 2026, 7:46 PM MT: "whether a mutations look thins inside an events
// warning is UNKNOWN; owner the scene builder"; taken by my own pick under Rule 24 (6)). ANSWERED HERE, the
// last block: each mutation line's look (kinds.ts, shapeCases, the lines of the data) is laid as a shape of
// the rules on the paint of each of the three warnings, once with no painter named (the scene's stand-in,
// view.ts, STAND_INS_THIN) and once with a painter that says the listed word, as the effects' painters of
// every mutation line do (tests/world/effects/weapons.test.ts l.240 holds that word on each of them): in both
// it is laid twice about the dim's bit, at its own strength outside and at the share inside.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import type { Container } from 'pixi.js';
import { settingNumber } from '../../../src/data/index';
import { addHazard, shapeBox, ticksOf } from '../../../src/sim/contract/index';
import type { AnyShape, Hazard, State, WeaponShape } from '../../../src/sim/contract/index';
import { EVENT_KINDS, stampedeLaneWidthL } from '../../../src/sim/director/index';
import { shapeTouchesRider } from '../../../src/sim/rider/geometry';
import type { WorldPainter } from '../../../src/contracts/world';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { DIM_MODES, DIM_TURN } from '../../../src/scenes/level/dim';
import { EVENT_WARNINGS_THINNING, hazardsOf, inMark, isEventMark, isThinningMark, markOutsetL, markOver } from '../../../src/scenes/level/in-mark';
import { WARNING_DANGER_LOOKS, WARNING_NEUTRAL, groundAlphaMax, isMutationLine, riderRadius, shapeCases } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { WASH_TURN } from '../../../src/scenes/level/wash';
import { register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, ofTheCap, windowPx } from './run';

type ViewModule = typeof import('../../../src/scenes/level/view');
let viewModule: ViewModule;

beforeAll(async () => {
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  const pixi = await import('pixi.js');
  pixi.DOMAdapter.set({ ...pixi.DOMAdapter.get(), createCanvas: () => ({ getContext: () => null }) as never });
  viewModule = await import('../../../src/scenes/level/view');
});

/** A test's own limit: the view is built with no canvas and nothing rides the loop. */
const TEST_MS = 60_000;
const SHARE = settingNumber('effect_in_mark_alpha');
const R = riderRadius();
/** A length of the plan to size the test's lane and rings by: a boss's ring. */
const FIELD = settingNumber('boss_arena_radius_L');
/** The way of the test's lane: the test's own slant, no number of the game. */
const WAY = Math.PI / 7;
/** The strengths the test's painter asks: the test's own. */
const ASKED = [1 / 2, 1 / 4] as const;
/** A look of the test's own: no weapon of the game bears it, so no painter of the game answers. */
const LISTED = 'a listed test look';
/** The count of places a side of the test's grid has: the test's own. */
const GRID = 29;
/** How near two strengths must lie to be the same strength (a product of two shares): the test's own. */
const PRECISE = 9;

const lines: [string, string][] = [];
function paint(look: string, painter: WorldPainter): void {
  register('shape', look, 'base', painter);
  lines.push([look, 'base']);
}
afterEach(() => {
  for (const [look, form] of lines.splice(0)) unregister('shape', look, form);
  viewModule.setInMarkDim(true);
  viewModule.setGroundCapped(true);
});

/** A painter that lays two discs at the thing's place and says the word of the listed looks (R88). */
const listed = (): WorldPainter => Object.assign((item: Parameters<WorldPainter>[0], sink: Parameters<WorldPainter>[1]) => {
  sink.add('disc', item.x, item.y, R, R, 0, 0xffffff, ASKED[0]);
  sink.add('disc', item.x, item.y, R / 2, R / 2, 0, 0xffffff, ASKED[1]);
}, { dimInMark: true as const });

function shape(state: State, id: number, x: number, y: number, weapon: string = LISTED): WeaponShape {
  const tick = state.clock.tick;
  const circle: AnyShape = { kind: 'circle', x, y, r: R };
  const sh: WeaponShape = { id, slot: 0, weapon, form: 'base', from: tick, until: tick + ticksOf(settingNumber('arrival_grace_s')), phase: 'live', shape: circle };
  state.shapes.push(sh);
  return sh;
}

/** The director's three events, each by its own word of his list (src/sim/director/index.ts, EVENT_KINDS). */
function eventWord(word: (typeof EVENT_KINDS)[number]): string {
  expect(EVENT_KINDS).toContain(word);
  return word;
}

/** An event's warning as the director lays one (src/sim/director/index.ts, markEvent, `mark`): no maker, nothing dealt. */
function eventMark(state: State, attack: string, shape: Hazard['shape'], own: Hazard['own'], more: Partial<Hazard> = {}): Hazard {
  const at = state.clock.tick + ticksOf(settingNumber('ev_stampede_warn_s'));
  return addHazard(state, {
    ownerId: -1, owner: 'enemies', attack, class: 'Graze', phase: 'tell', shape, liveAt: at, endAt: at, once: false,
    raw: 0, own, ...more,
  });
}

/** The Stampede's lane through (x, y) along WAY, as markEvent lays it: the capsule, and its mark's word and box. */
function lane(state: State, x: number, y: number, more: Partial<Hazard> = {}): Hazard {
  const cx = Math.cos(WAY) * FIELD;
  const cy = Math.sin(WAY) * FIELD;
  const laid = { kind: 'capsule' as const, x0: x - cx, y0: y - cy, x1: x + cx, y1: y + cy, r: stampedeLaneWidthL() / 2 };
  const h = eventMark(state, 'Stampede lane', laid, { event: eventWord('stampede'), dir: WAY }, more);
  h.mark = { kind: 'stampede', shape: shapeBox(laid.x0, laid.y0, laid.x1, laid.y1, laid.r), from: state.clock.tick };
  return h;
}

/** The Ring about (x, y), as markEvent lays it on an Open Field: the gap's two words on the hazard and in its bag. */
const RING = { rInner: FIELD / 2 - R, rOuter: FIELD / 2 + R };
function ring(state: State, x: number, y: number): Hazard {
  const gapL = settingNumber('ev_ring_gap_L');
  const h = eventMark(state, 'Ring', { kind: 'ring', x, y, ...RING }, { event: eventWord('ring'), gapDir: WAY, gapL, landR: FIELD / 2 });
  h.gapDir = WAY;
  h.gapL = gapL;
  return h;
}

/** A Landing ring at (x, y), as markEvent lays one of an ambush. */
const LANDING_R = 2 * R;
function landing(state: State, x: number, y: number): Hazard {
  return eventMark(state, 'Landing ring', { kind: 'circle', x, y, r: LANDING_R }, { event: eventWord('ambush') });
}

/** An arc of the Ring between the walls about (x, y), as ringAtWalls lays one: a piece of the band, cut at the walls by the contract. */
const ARC = { dir: WAY + Math.PI, halfAngle: Math.PI / 3 };
function arc(state: State, x: number, y: number): Hazard {
  return eventMark(state, 'Ring', { kind: 'sector', x, y, ...RING, ...ARC }, { event: eventWord('ring') });
}

/** The three events' warnings about (x, y), each with a place on its paint for a listed thing and the shape the rules' test judges its paint by. */
interface Laid { h: Hazard; at: [number, number]; card: AnyShape }
const KINDS: Readonly<Record<string, (state: State, x: number, y: number) => Laid>> = {
  'the Stampede\'s lane': (s, x, y) => {
    const h = lane(s, x, y);
    return { h, at: [x, y], card: h.mark!.shape as AnyShape };
  },
  // The band, a wedge that faces away from the gap (src/world/marks/paint.ts, CARD_OF.ring): the thing on the band, opposite the gap.
  'the Ring, whole with its gap': (s, x, y) => {
    const h = ring(s, x, y);
    const mid = (RING.rInner + RING.rOuter) / 2;
    const half = Math.PI - Math.min(Math.PI, h.gapL! / 2 / mid);
    return { h, at: [x - Math.cos(WAY) * mid, y - Math.sin(WAY) * mid], card: { kind: 'sector', x, y, ...RING, dir: WAY + Math.PI, halfAngle: half } };
  },
  'an arc of the Ring between the walls': (s, x, y) => {
    const h = arc(s, x, y);
    const mid = (RING.rInner + RING.rOuter) / 2;
    return { h, at: [x + Math.cos(ARC.dir) * mid, y + Math.sin(ARC.dir) * mid], card: { kind: 'sector', x, y, ...RING, ...ARC } };
  },
  'a Landing ring': (s, x, y) => {
    const h = landing(s, x, y);
    return { h, at: [x, y], card: { kind: 'circle', x, y, r: LANDING_R } };
  },
};
const NAMES = Object.keys(KINDS);

/** A demo state with no hazard and no weapon's shape of its own. */
function bare(): State {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  state.hazards.length = 0;
  state.shapes = [];
  return state;
}

/** The demo scene laid bare, then what `fill` lays into it, drawn once by a view with no canvas. */
function bed(fill: (state: State, x: number, y: number) => void) {
  const name = PHASE_1_WINDOWS[0];
  const dev = demoScene(aspectOf(name));
  dev.state.hazards.length = 0;
  dev.state.shapes = [];
  fill(dev.state, dev.state.rider.pos.x, dev.state.rider.pos.y);
  const size = windowPx(name);
  const scene = new viewModule.LevelView();
  scene.resize(size.width, size.height);
  scene.tick(dev.state, dev.events);
  scene.draw(dev.state, 0);
  return { dev, scene };
}

const boxOf = (scene: { root: Container }): Container => scene.root.children[0] as Container;
const isDim = (c: Container): boolean => typeof c.label === 'string' && c.label.startsWith(DIM_TURN);
const modeOf = (c: Container): string => c.label.slice(DIM_TURN.length + 1);
/** The visible children of a box in order, the wash's turns and the cap's left out. */
const orderOf = (box: Container): Container[] => (box.children as Container[]).filter((c) => c.visible && c.label !== WASH_TURN && !ofTheCap(c));
/** The words of the dim's turns of a box, in the picture's order. */
const turnsOf = (box: Container): string[] => orderOf(box).filter(isDim).map(modeOf);
/** The parts between the turn `from` and the next turn after it. */
function between(box: Container, from: string): Container[] {
  const out: Container[] = [];
  let inside = false;
  for (const c of orderOf(box)) {
    if (isDim(c)) {
      if (inside) break;
      if (modeOf(c) === from) inside = true;
    } else if (inside) out.push(c);
  }
  return out;
}
/** The parts of a picture that are seen at their own strength: all but the marks laid for the bit and the second laying of a run. */
function seenOf(box: Container): Container[] {
  const out: Container[] = [];
  let skip = false;
  for (const c of orderOf(box)) {
    if (isDim(c)) skip = modeOf(c) === 'write' || modeOf(c) === 'in';
    else if (!skip) out.push(c);
  }
  return out;
}

/** The places of the grid about (cx, cy), FIELD each way. */
function grid(cx: number, cy: number): [number, number][] {
  const out: [number, number][] = [];
  const step = (2 * FIELD) / GRID;
  for (let i = 0; i < GRID; i++) for (let j = 0; j < GRID; j++) out.push([cx - FIELD + (i + 1 / Math.E) * step, cy - FIELD + (j + 1 / Math.PI) * step]);
  return out;
}

/** The one row of the list that is the warning of `h`: of the kind `warning`, in its tell (model.ts, hazard). */
function rowOf(list: readonly DrawItem[], h: Hazard): DrawItem {
  const rows = list.filter((it) => it.id === h.id && (it.kind === 'warning' || it.kind === 'hazard'));
  expect(rows.length).toBe(1);
  const row = rows[0]!;
  expect(row.kind).toBe('warning');
  expect(row.form).toBe('tell');
  expect(row.mark).toBe(h.mark?.kind);
  return row;
}

describe('O2126: an event\'s warning thins the listed looks as a danger mark does', () => {
  it.each(NAMES)('%s: laid for the dim\'s bit, then a listed thing on it as asked outside and at the share inside', (name) => {
    paint(LISTED, listed());
    const { scene } = bed((state, x, y) => {
      const laid = KINDS[name]!(state, x, y);
      shape(state, 1, laid.at[0], laid.at[1]);
    });
    const box = boxOf(scene);
    expect(turnsOf(box)).toEqual([...DIM_MODES]);
    // The warning laid for the bit: its own painter's parts, whole, and no part of the layer's size.
    const bit = between(box, 'write');
    expect(bit.length).toBeGreaterThan(0);
    for (const g of bit) {
      expect(g.alpha).toBe(1);
      expect(g.measurable).toBe(false);
    }
    expect(between(box, 'out').map((g) => g.alpha)).toEqual([...ASKED]);
    expect(between(box, 'in').map((g) => g.alpha)).toEqual(ASKED.map((a) => a * SHARE));
    expect(viewModule.dimFacts.runs).toBe(1);
    expect(viewModule.dimFacts.stencilParts).toBe(bit.length);
    // The share is a true dim.
    expect(SHARE).toBeLessThan(1);
    expect(SHARE).toBeGreaterThan(0);
  }, TEST_MS);

  it.each(NAMES)('%s: the mark itself is never dimmed, every part seen at its own strength is the part of the picture laid with the dim off', (name) => {
    paint(LISTED, listed());
    const fill = (state: State, x: number, y: number): void => {
      const laid = KINDS[name]!(state, x, y);
      shape(state, 1, laid.at[0], laid.at[1]);
    };
    const partsOf = (box: Container): unknown[][] => seenOf(box).map((g) => [g.label, g.position.x, g.position.y, g.scale.x, g.scale.y, g.alpha, g.tint]);
    const on = bed(fill);
    expect(turnsOf(boxOf(on.scene))).toEqual([...DIM_MODES]);
    const dimmed = partsOf(boxOf(on.scene));
    viewModule.setInMarkDim(false);
    const off = bed(fill);
    expect(turnsOf(boxOf(off.scene))).toEqual([]);
    const whole = partsOf(boxOf(off.scene));
    expect(dimmed).toEqual(whole);
    // And the warning has parts of its own among them: more is seen than the listed thing's.
    expect(whole.length).toBeGreaterThan(ASKED.length);
  }, TEST_MS);

  it.each(NAMES)('%s: sink.inMark answers by the mark as painted (R87), the rules\' own test of its card with a round of the outset', (name) => {
    const state = bare();
    const at = state.rider.pos;
    const { h, card } = KINDS[name]!(state, at.x, at.y);
    const list = new SceneModel().list(state, 0);
    rowOf(list, h);
    const outset = markOutsetL();
    let inside = 0;
    let border = 0;
    let outside = 0;
    for (const [x, y] of grid(at.x, at.y)) {
      const p = { x, y };
      const rules = shapeTouchesRider(card, p, p, outset);
      expect(inMark(list, x, y), `${name} at ${x}, ${y}`).toBe(rules);
      if (!rules) outside++;
      else if (shapeTouchesRider(card, p, p, 0)) inside++;
      else border++;
    }
    // The grid bites: places in the card, places of the paint's border alone, and places outside.
    expect(Math.min(inside, border, outside)).toBeGreaterThan(0);
  }, TEST_MS);

  it('the band of the Ring and not the ground inside it, and not its open gap', () => {
    const state = bare();
    const at = state.rider.pos;
    const h = ring(state, at.x, at.y);
    const list = new SceneModel().list(state, 0);
    const row = rowOf(list, h);
    const mid = (RING.rInner + RING.rOuter) / 2;
    // The scene's own reading of the gap (model.ts, hazard): its bearing, and half its arc at the band's middle.
    expect(row.angle).toBe(h.gapDir);
    expect(row.arc).toBeGreaterThan(0);
    // The band's hole is wider than the paint's outset twice, so its middle is no paint; and so is the gap.
    expect(RING.rInner).toBeGreaterThan(markOutsetL());
    expect(h.gapL! / 2).toBeGreaterThan(markOutsetL());
    expect(inMark(list, at.x, at.y)).toBe(false);
    expect(inMark(list, at.x + Math.cos(WAY) * mid, at.y + Math.sin(WAY) * mid)).toBe(false);
    expect(inMark(list, at.x - Math.cos(WAY) * mid, at.y - Math.sin(WAY) * mid)).toBe(true);
  }, TEST_MS);
});

describe('O2126: the scene\'s named list of the events whose warning thins', () => {
  it('holds the director\'s three events, each once, and no word that is not his', () => {
    expect([...EVENT_WARNINGS_THINNING].sort()).toEqual([...EVENT_KINDS].sort());
  });

  it.each(NAMES)('%s: its row says the event in the director\'s own word, and is known by it and by its look of the danger family', (name) => {
    const state = bare();
    const at = state.rider.pos;
    const { h } = KINDS[name]!(state, at.x, at.y);
    const row = rowOf(new SceneModel().list(state, 0), h);
    expect(row.event).toBe(h.own['event']);
    expect(EVENT_WARNINGS_THINNING).toContain(row.event);
    expect(WARNING_DANGER_LOOKS).toContain(row.look);
    expect(isEventMark(row)).toBe(true);
    expect(isThinningMark(row)).toBe(true);
    // Known by the word, by no size and no place: the same row with no event, or with one that is not of the list, is none.
    expect(isEventMark({ ...row, event: undefined })).toBe(false);
    expect(isEventMark({ ...row, event: `not ${row.event}` })).toBe(false);
    // And by the look: a warning that is not of the danger family is none, whatever event it says.
    expect(isEventMark({ ...row, look: WARNING_NEUTRAL })).toBe(false);
  });

  it('says no event on a danger mark, which thins as it did', () => {
    const state = bare();
    const at = state.rider.pos;
    const h = lane(state, at.x, at.y, { raw: 1 });
    const rows = new SceneModel().list(state, 0).filter((it) => it.id === h.id && it.kind === 'hazard');
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) {
      expect(row.event).toBeUndefined();
      expect(isEventMark(row)).toBe(false);
      expect(isThinningMark(row)).toBe(row.line !== true);
    }
  });
});

describe('O2126: a warning that hurts nobody thins nothing', () => {
  it.each(NAMES)('%s with an effect, the same in every other word: the contract\'s "it is no danger mark"', (name) => {
    paint(LISTED, listed());
    let laid: Laid | undefined;
    const { dev, scene } = bed((state, x, y) => {
      laid = KINDS[name]!(state, x, y);
      laid.h.effect = 'none';
      shape(state, 1, laid.at[0], laid.at[1]);
    });
    const list = new SceneModel().list(dev.state, 0);
    const row = list.find((it) => it.id === laid!.h.id && it.kind === 'warning')!;
    expect(row.look).toBe(WARNING_NEUTRAL);
    expect(row.event).toBeUndefined();
    expect(isThinningMark(row)).toBe(false);
    expect(turnsOf(boxOf(scene))).toEqual([]);
    expect(inMark(list, laid!.at[0], laid!.at[1])).toBe(false);
  }, TEST_MS);
});

describe('O2126: nothing else changes', () => {
  // The lead's yes of Dec 8, 2026, 2:55 PM MT ("it stays as it is (the ice of a held body and the War Banner
  // are no warning by my word of Dec 4 as you quote it, and the ruling names the listed looks of l.1210
  // alone)"): `sink.markOver` and its list answer of an event's warning what they answered.
  it.each(NAMES)('%s: sink.markOver does not count it', (name) => {
    const state = bare();
    const at = state.rider.pos;
    const { h, at: on } = KINDS[name]!(state, at.x, at.y);
    const list = new SceneModel().list(state, 0);
    rowOf(list, h);
    expect(hazardsOf(list, []).length).toBe(0);
    expect(markOver(list, on[0] - R, on[1] - R, on[0] + R, on[1] + R)).toBe(false);
  }, TEST_MS);
});

/**
 * The boxes of a picture the dim can turn in: the picture's own, and each box inside it that holds a turn of
 * its own (the ground looks' layer, view.ts: a ground look's fill is laid twice there, in the layer where it lay).
 */
function dimBoxes(box: Container): Container[] {
  return [box, ...orderOf(box).filter((c) => ((c.children ?? []) as Container[]).some(isDim))];
}
/** The runs of the dim in a box's order: the parts of each turn of each run, a run from its `write` to the next. */
function runsIn(box: Container): Record<string, Container[]>[] {
  const runs: Record<string, Container[]>[] = [];
  let mode = '';
  for (const c of orderOf(box)) {
    if (isDim(c)) {
      mode = modeOf(c);
      if (mode === DIM_MODES[0]) runs.push({});
    } else if (mode !== '' && runs.length > 0) (runs[runs.length - 1]![mode] ??= []).push(c);
  }
  return runs;
}

describe('O2149: a mutation line\'s look thins inside an event\'s warning, as its stand-in and with a listed painter', () => {
  /** The looks of the mutation lines, as the rules name their shapes: the lines of the data, none typed. */
  const LINES = shapeCases().filter(([look]) => isMutationLine(look)).map(([look]) => look);
  /**
   * A painter that says the listed word and asks no part over the most of a ground look (kinds.ts,
   * groundAlphaMax), as the effects' painters of the ground looks are handed that most to hold to
   * (src/world/effects/index.ts, mutationLines: trailFire and sporePuff take `weapon_ground_alpha_max`): so
   * one sentence holds in the picture's own layer and in the ground looks' (a part of that layer is laid at
   * its strength over the most, view.ts). NOT HELD HERE: a part of a ground look that asks over that most.
   */
  const held = (): WorldPainter => Object.assign((item: Parameters<WorldPainter>[0], sink: Parameters<WorldPainter>[1]) => {
    sink.add('disc', item.x, item.y, R, R, 0, 0xffffff, ASKED[0] * groundAlphaMax());
    sink.add('disc', item.x, item.y, R / 2, R / 2, 0, 0xffffff, ASKED[1] * groundAlphaMax());
  }, { dimInMark: true as const });
  /** The ways a line's shape is drawn: by the scene's stand-in (no painter named), and by a painter that says the listed word. */
  const WAYS: [string, (look: string) => void][] = [
    ['the stand-in', () => undefined],
    ['a listed painter', (look) => paint(look, held())],
  ];

  it('the data names mutation lines, each a look of its own', () => {
    expect(LINES.length).toBeGreaterThan(0);
    expect(new Set(LINES).size).toBe(LINES.length);
  });

  it.each(NAMES)('%s: each line\'s shape on its paint is laid whole outside and at the share inside, in every run of the dim', (name) => {
    for (const look of LINES) {
      for (const [way, name2] of WAYS) {
        const said = `${look}, ${way}`;
        name2(look);
        const fill = (state: State, x: number, y: number): void => {
          const laid = KINDS[name]!(state, x, y);
          shape(state, 1, laid.at[0], laid.at[1], look);
        };
        const { scene } = bed(fill);
        const box = boxOf(scene);
        const boxes = dimBoxes(box);
        const runs = boxes.flatMap(runsIn);
        // The dim turns, whole runs of it and no loose turn.
        expect(runs.length, said).toBeGreaterThan(0);
        expect(boxes.flatMap(turnsOf), said).toEqual(runs.flatMap(() => [...DIM_MODES]));
        expect(viewModule.dimFacts.runs, said).toBe(runs.length);
        for (const run of runs) {
          // The warning laid for the bit, whole.
          const bit = run['write'] ?? [];
          expect(bit.length, said).toBeGreaterThan(0);
          for (const g of bit) expect(g.alpha, said).toBe(1);
          // The line's shape twice: as asked outside, at the share inside, part by part.
          const out = (run['out'] ?? []).map((g) => g.alpha);
          const inside = (run['in'] ?? []).map((g) => g.alpha);
          expect(out.length, said).toBeGreaterThan(0);
          expect(inside.length, said).toBe(out.length);
          for (let k = 0; k < out.length; k++) {
            expect(out[k]!, said).toBeGreaterThan(0);
            expect(inside[k]!, said).toBeCloseTo(out[k]! * SHARE, PRECISE);
          }
        }
        // RED CONTROL: with the dim off the same picture has no turn of it.
        viewModule.setInMarkDim(false);
        expect(dimBoxes(boxOf(bed(fill).scene)).flatMap(turnsOf), said).toEqual([]);
        viewModule.setInMarkDim(true);
        // RED CONTROL: the same shape with no warning laid has no turn of it: the turn is the warning's.
        expect(dimBoxes(boxOf(bed((state, x, y) => { shape(state, 1, x, y, look); }).scene)).flatMap(turnsOf), said).toEqual([]);
        for (const [l, form] of lines.splice(0)) unregister('shape', l, form);
      }
    }
    // The share is a true dim.
    expect(SHARE).toBeLessThan(1);
    expect(SHARE).toBeGreaterThan(0);
  }, TEST_MS);
});
