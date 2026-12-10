// R88 (kit/REQUESTS.md; game-plan/BALANCE-weapons.md l.1208 to l.1210; src/contracts/world.ts,
// WorldPainter.dimInMark): the view's own bookkeeping of the dim, with no canvas. Where a picture holds a
// danger mark or a drawn enemy missile and a thing whose painter says the word, the view lays, before the
// first such thing, the marks' own shapes and a round about each missile between the turns `write` and
// `written` (dim.ts), and every run of listed things twice: between `out` and `in` as asked, between `in`
// and `off` at the share `effect_in_mark_alpha`. A picture with no mark and no missile, a thing whose painter
// does not say the word, and the stand-in of a look that is no ground look are laid once, as before. The
// stand-in of a ground look is laid twice, as a listed look (row O2162; the last block of this file).
// What the pixels look like is measured on the built dev page (work/reports/scene_builder.md).
// No number of the game is typed: the share and the clear radius are read from the data.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import type { Container } from 'pixi.js';
import { settingNumber } from '../../../src/data/index';
import { addHazard, ticksOf } from '../../../src/sim/contract/index';
import type { AnyShape, Hazard, State, WeaponShape } from '../../../src/sim/contract/index';
import type { WorldPainter } from '../../../src/contracts/world';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { DIM_MODES, DIM_TURN } from '../../../src/scenes/level/dim';
import { shotClearL } from '../../../src/scenes/level/in-mark';
import { GROUND_SHAPE_LOOKS, SHAPES_ON_THE_GROUND, groundAlphaMax, isGroundShape, isSmokeLook, riderRadius } from '../../../src/scenes/level/kinds';
import { WASH_TURN } from '../../../src/scenes/level/wash';
import { lookFor, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, groundPhase, ofTheCap, windowPx } from './run';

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
/** How near two strengths must lie to be the same strength (a quotient and a product of shares): the test's own. */
const PRECISE = 9;
/** The strengths the test's painters ask: the test's own, no numbers of the game. */
const ASKED = [1 / 2, 1 / 4] as const;
/** Looks of the test's own: no weapon of the game bears them, so no painter of the game answers. */
const LISTED = 'a listed test look';
const PLAIN = 'a plain test look';
const NOBODYS = 'a test look with no painter';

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

/** A painter that lays two discs at the thing's place, the second half as wide: the listed one says the word. */
const twoDiscs: WorldPainter = (item, sink) => {
  sink.add('disc', item.x, item.y, R, R, 0, 0xffffff, ASKED[0]);
  sink.add('disc', item.x, item.y, R / 2, R / 2, 0, 0xffffff, ASKED[1]);
};
const listed = (): WorldPainter => Object.assign((item: Parameters<WorldPainter>[0], sink: Parameters<WorldPainter>[1]) => twoDiscs(item, sink), { dimInMark: true as const });

function shape(state: State, id: number, weapon: string, x: number, y: number): WeaponShape {
  const tick = state.clock.tick;
  const circle: AnyShape = { kind: 'circle', x, y, r: R };
  const sh: WeaponShape = { id, slot: 0, weapon, form: 'base', from: tick, until: tick + ticksOf(settingNumber('arrival_grace_s')), phase: groundPhase(weapon), shape: circle };
  state.shapes.push(sh);
  return sh;
}

function mark(state: State, more: Partial<Hazard> = {}): Hazard {
  const tick = state.clock.tick;
  const { x, y } = state.rider.pos;
  return addHazard(state, {
    ownerId: -1, owner: 'enemies', attack: 'a test mark', class: 'Hit', phase: 'live', shape: { kind: 'circle', x, y, r: R * 2 },
    liveAt: tick, endAt: tick + 2, once: false, raw: 1, own: {}, ...more,
  });
}

/** The demo scene with no mark and no weapon's shape of its own, then what `fill` lays into it. */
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
/** The visible children of a box in order, the wash's turns left out: the dim's turns by their word, a part as itself. */
const orderOf = (box: Container): Container[] => (box.children as Container[]).filter((c) => c.visible && c.label !== WASH_TURN && !ofTheCap(c));
/** The words of the dim's turns of a box, in the picture's order. */
const turnsOf = (box: Container): string[] => orderOf(box).filter(isDim).map(modeOf);
/** The parts between the turn `from` (its `nth`) and the next turn after it. */
function between(box: Container, from: string, nth = 0): Container[] {
  const all = orderOf(box);
  let seen = -1;
  const out: Container[] = [];
  let inside = false;
  for (const c of all) {
    if (isDim(c)) {
      if (inside) break;
      if (modeOf(c) === from && ++seen === nth) inside = true;
    } else if (inside) out.push(c);
  }
  return out;
}

describe('the view lays a listed look twice about the dim\'s bit where the picture holds a mark (R88)', () => {
  it('lays the marks for the bit, then a listed thing as asked outside and at the share inside, and clears the bit after the last part', () => {
    paint(LISTED, listed());
    const { dev, scene } = bed((state, x, y) => {
      mark(state);
      shape(state, 1, LISTED, x, y);
    });
    // Twice: the second picture finds the turns of the first in their places.
    for (let round = 0; round < 2; round++) {
      if (round > 0) scene.draw(dev.state, 0);
      const box = boxOf(scene);
      expect(turnsOf(box)).toEqual(['write', 'written', 'out', 'in', 'off', 'clear']);
      // The marks laid for the bit: the mark's own shapes, whole, and no part of the layer's size.
      const bit = between(box, 'write');
      expect(bit.length).toBeGreaterThan(0);
      for (const g of bit) {
        expect(g.alpha).toBe(1);
        expect(g.measurable).toBe(false);
      }
      const out = between(box, 'out');
      const inside = between(box, 'in');
      expect(out.map((g) => g.alpha)).toEqual([...ASKED]);
      expect(inside.map((g) => g.alpha)).toEqual(ASKED.map((a) => a * SHARE));
      inside.forEach((g, i) => {
        const o = out[i]!;
        expect(g.position.x).toBe(o.position.x);
        expect(g.position.y).toBe(o.position.y);
        expect(g.scale.x).toBe(o.scale.x);
        expect(g.scale.y).toBe(o.scale.y);
        expect(g.measurable).toBe(true);
      });
      // Nothing visible stands after the bit is cleared but what closes the picture.
      expect(viewModule.dimFacts.runs).toBe(1);
      expect(viewModule.dimFacts.relaid).toBe(ASKED.length);
      expect(viewModule.dimFacts.stencilParts).toBe(bit.length);
    }
    // The share is a true dim.
    expect(SHARE).toBeLessThan(1);
    expect(SHARE).toBeGreaterThan(0);
  }, TEST_MS);

  it('RED CONTROL: with the dim off the listed thing is laid once, whole, and no turn stands', () => {
    paint(LISTED, listed());
    viewModule.setInMarkDim(false);
    const { scene } = bed((state, x, y) => {
      mark(state);
      shape(state, 1, LISTED, x, y);
    });
    const box = boxOf(scene);
    expect(turnsOf(box)).toEqual([]);
    const whole = orderOf(box).filter((g) => ASKED.includes(g.alpha as never) && g.scale.x <= R);
    expect(whole.length).toBeGreaterThanOrEqual(ASKED.length);
  }, TEST_MS);

  it('lays nothing twice in a picture with no mark and no missile', () => {
    paint(LISTED, listed());
    const { scene } = bed((state, x, y) => { shape(state, 1, LISTED, x, y); });
    expect(turnsOf(boxOf(scene))).toEqual([]);
    expect(viewModule.dimFacts.runs).toBe(0);
  }, TEST_MS);

  it('lays a thing whose painter does not say the word once', () => {
    // The stand-in of a look with no painter left this case when the clause was widened (the last block of this file).
    paint(PLAIN, twoDiscs);
    const { scene } = bed((state, x, y) => {
      mark(state);
      shape(state, 1, PLAIN, x, y);
    });
    expect(turnsOf(boxOf(scene))).toEqual([]);
    expect(viewModule.dimFacts.runs).toBe(0);
    expect(viewModule.dimFacts.stencilParts).toBe(0);
  }, TEST_MS);

  it('lays two listed things that follow each other as one run, and a listed thing after a plain one as a run of its own, the bit written once', () => {
    paint(LISTED, listed());
    paint(PLAIN, twoDiscs);
    const { scene } = bed((state, x, y) => {
      mark(state);
      shape(state, 1, LISTED, x, y);
      shape(state, 2, LISTED, x + R, y);
      shape(state, 3, PLAIN, x, y);
      shape(state, 4, LISTED, x - R, y);
    });
    const box = boxOf(scene);
    expect(turnsOf(box)).toEqual(['write', 'written', 'out', 'in', 'off', 'out', 'in', 'off', 'clear']);
    expect(between(box, 'out', 0).length).toBe(2 * ASKED.length);
    expect(between(box, 'in', 0).length).toBe(2 * ASKED.length);
    expect(between(box, 'out', 1).length).toBe(ASKED.length);
    expect(between(box, 'in', 1).map((g) => g.alpha)).toEqual(ASKED.map((a) => a * SHARE));
    // The plain thing stands between the two runs, once.
    expect(between(box, 'off', 0).length).toBe(ASKED.length);
    expect(viewModule.dimFacts.runs).toBe(2);
  }, TEST_MS);

  it('lays a round of the clear radius about a drawn missile for the bit', () => {
    paint(LISTED, listed());
    const clear = shotClearL();
    expect(clear).toBe(settingNumber('shot_clear_radius_L'));
    const at = { x: 0, y: 0 };
    const { dev, scene } = bed((state, x, y) => {
      // A shot: a live capsule spent by its first hit (model.ts lists it as a missile).
      mark(state, { shape: { kind: 'capsule', x0: x - clear, y0: y, x1: x, y1: y, r: clear / 4 }, once: true, own: { vx: clear, vy: 0 } });
      shape(state, 1, LISTED, x, y);
      at.x = x;
      at.y = y;
    });
    const box = boxOf(scene);
    expect(turnsOf(box)).toEqual(['write', 'written', 'out', 'in', 'off', 'clear']);
    const bit = between(box, 'write');
    expect(bit.length).toBe(1);
    expect(bit[0]!.scale.x).toBe(clear);
    expect(bit[0]!.scale.y).toBe(clear);
    expect(bit[0]!.alpha).toBe(1);
    // About the DRAWN missile: its flight height up the screen from its ground point (kinds.ts, shotLiftL).
    // The shot flies level along the knight's own line, from a radius to his left to his place.
    expect(bit[0]!.y).toBe(at.y - settingNumber('shot_flight_height_L'));
    expect(bit[0]!.x).toBeGreaterThanOrEqual(at.x - clear);
    expect(bit[0]!.x).toBeLessThanOrEqual(at.x);
    void dev;
  }, TEST_MS);

  it('writes the bit in the ground looks\' own layer for a listed ground look, and clears it there', () => {
    const ground = GROUND_SHAPE_LOOKS[0]!;
    paint(ground, listed());
    paint(LISTED, listed());
    const { scene } = bed((state, x, y) => {
      mark(state);
      shape(state, 1, ground, x, y);
      shape(state, 2, LISTED, x, y);
    });
    const box = boxOf(scene);
    const layer = (box.children as Container[]).find((c) => c.label === viewModule.GROUND_LAYER && c.visible)!;
    expect(layer).toBeDefined();
    expect(turnsOf(layer)).toEqual(['write', 'written', 'out', 'in', 'off', 'clear']);
    expect(turnsOf(box)).toEqual(['write', 'written', 'out', 'in', 'off', 'clear']);
    // The marks laid for the bit do not grow the layer's own box (its texture is the size of its parts).
    for (const g of between(layer, 'write')) expect(g.measurable).toBe(false);
    expect(between(layer, 'in').length).toBe(ASKED.length);
  }, TEST_MS);

  // A FAULT NAMED Dec 9, 2026 (found on the keeper's row O2149; game-plan/BALANCE-weapons.md l.1210: "inside an
  // enemy danger mark, the listed weapons draw at this share of their opacity ... the mark itself is never
  // dimmed", l.1208: they "must hold their brightness down inside a mark"): a part of a ground look reaches
  // the screen at its strength and never over the layer's most (kinds.ts, groundAlphaMax), so a part that asks
  // over the most shows at the most outside a mark. Inside a mark its second laying was the share of what it
  // ASKED, laid over the most: a part that asks the whole showed inside a mark as strong as outside it where
  // the share is not under the most, and thinned too little wherever it asked over the most. Held here: the
  // second laying is the share of what the part SHOWS outside, as the Censer's smoke is held to its own most
  // first (view.ts, endRun). The strengths are the layer's own, read by name; none of the game is typed.
  it('inside a mark a listed ground look\'s part is laid at the share of what it shows outside, also where it asks over the layer\'s most', () => {
    const ground = GROUND_SHAPE_LOOKS[0]!;
    expect(isSmokeLook(ground)).toBe(false);
    const most = groundAlphaMax();
    /** What the painter asks: under the most, the most, and the whole (over the most). */
    const asks = [most / 2, most, 1];
    expect(asks[asks.length - 1]!).toBeGreaterThan(most);
    paint(ground, Object.assign((item: Parameters<WorldPainter>[0], sink: Parameters<WorldPainter>[1]) => {
      asks.forEach((ask, k) => sink.add('disc', item.x, item.y, R / (k + 1), R / (k + 1), 0, 0xffffff, ask));
    }, { dimInMark: true as const }));
    const { scene } = bed((state, x, y) => {
      mark(state);
      shape(state, 1, ground, x, y);
    });
    const layer = (boxOf(scene).children as Container[]).find((c) => c.label === viewModule.GROUND_LAYER && c.visible)!;
    expect(layer).toBeDefined();
    const out = between(layer, 'out').map((g) => g.alpha);
    const inside = between(layer, 'in').map((g) => g.alpha);
    expect(out.length).toBe(asks.length);
    expect(inside.length).toBe(asks.length);
    asks.forEach((ask, k) => {
      // Outside: its strength over the layer's most, the whole of the layer at most (the layer is shown at the most).
      expect(out[k]!, `asked ${ask}, outside`).toBeCloseTo(Math.min(1, ask / most), PRECISE);
      // Inside: the share of that, a true dim of what is seen outside.
      expect(inside[k]!, `asked ${ask}, inside`).toBeCloseTo(out[k]! * SHARE, PRECISE);
      expect(inside[k]!, `asked ${ask}`).toBeLessThan(out[k]!);
    });
  }, TEST_MS);

  it('hides the turns of a picture in the next one that holds no mark', () => {
    paint(LISTED, listed());
    const { dev, scene } = bed((state, x, y) => {
      mark(state);
      shape(state, 1, LISTED, x, y);
    });
    expect(turnsOf(boxOf(scene)).length).toBe(DIM_MODES.length);
    dev.state.hazards.length = 0;
    scene.tick(dev.state, dev.events);
    scene.draw(dev.state, 0);
    expect(turnsOf(boxOf(scene))).toEqual([]);
    // And every part of the box is a part of the layer's size again.
    for (const g of orderOf(boxOf(scene))) expect(g.measurable).toBe(true);
  }, TEST_MS);
});

// ROW O2162 (the lead's ruling of Dec 8, 2026, 9:43 PM MT: "The stand-in of a weapon's ground look (no painter)
// thins inside a danger mark as a listed look does, and where the listed looks give way round a drawn
// missile ... thin EVERY ground look's stand-in"; game-plan/BALANCE-weapons.md l.1208 to l.1210).
// A ground look is known as the scene knows it (kinds.ts: GROUND_SHAPE_LOOKS by the look, SHAPES_ON_THE_GROUND
// by the look and the kind of the shape); its stand-in is what the scene lays where no painter is named.
describe('the view lays the stand-in of a ground look twice about the dim\'s bit, as a listed look (row O2162)', () => {
  /** Every ground look the scene knows that a circle can bear: by the look alone, and by the look and the circle. */
  const GROUND: readonly string[] = [...GROUND_SHAPE_LOOKS, ...SHAPES_ON_THE_GROUND.filter(([, kind]) => kind === 'circle').map(([look]) => look)];
  const groundOf = (box: Container): Container | undefined => (box.children as Container[]).find((c) => c.label === viewModule.GROUND_LAYER && c.visible);
  const smokeOf = (box: Container): Container | undefined => (box.children as Container[]).find((c) => c.label === viewModule.SMOKE_LAYER && c.visible);

  it('names ground looks to test, and no painter answers for them here', () => {
    expect(GROUND.length).toBeGreaterThan(GROUND_SHAPE_LOOKS.length);
    for (const look of GROUND) expect(lookFor('shape', look, 'base'), look).toBeNull();
  });

  it('inside a mark: the stand-in as asked outside and at the share inside, in the ground looks\' own layer, for every ground look', () => {
    // Laid plainly (the dev page's control), a part's strength is the one asked, so the share can be read off it.
    for (const capped of [false, true]) {
      for (const look of GROUND) {
        viewModule.setGroundCapped(capped);
        const { scene } = bed((state, x, y) => {
          mark(state);
          shape(state, 1, look, x, y);
        });
        const layer = groundOf(boxOf(scene));
        expect(layer, look).toBeDefined();
        expect(turnsOf(layer!), `${look}, capped ${capped}`).toEqual(['write', 'written', 'out', 'in', 'off', 'clear']);
        const out = between(layer!, 'out');
        const inside = between(layer!, 'in');
        expect(out.length, look).toBeGreaterThan(0);
        expect(inside.length, look).toBe(out.length);
        inside.forEach((g, i) => {
          const o = out[i]!;
          if (capped) expect(g.alpha, look).toBeLessThan(o.alpha);
          else expect(g.alpha, look).toBe(o.alpha * SHARE);
          expect(g.position.x).toBe(o.position.x);
          expect(g.position.y).toBe(o.position.y);
          expect(g.scale.x).toBe(o.scale.x);
          expect(g.scale.y).toBe(o.scale.y);
        });
        // The marks laid for the bit are no part of the layer's size.
        for (const g of between(layer!, 'write')) expect(g.measurable).toBe(false);
        expect(viewModule.dimFacts.runs, look).toBe(1);
        expect(viewModule.dimFacts.relaid, look).toBe(out.length);
      }
    }
  }, TEST_MS);

  it('round a drawn missile: the stand-in gives way as a listed look does', () => {
    const clear = shotClearL();
    const { scene } = bed((state, x, y) => {
      mark(state, { shape: { kind: 'capsule', x0: x - clear, y0: y, x1: x, y1: y, r: clear / 4 }, once: true, own: { vx: clear, vy: 0 } });
      shape(state, 1, GROUND[0]!, x, y);
    });
    const layer = groundOf(boxOf(scene));
    expect(layer).toBeDefined();
    expect(turnsOf(layer!)).toEqual(['write', 'written', 'out', 'in', 'off', 'clear']);
    const bit = between(layer!, 'write');
    expect(bit.length).toBe(1);
    expect(bit[0]!.scale.x).toBe(clear);
  }, TEST_MS);

  it('the stand-in of the Censer\'s smoke thins where it lay, in the ground looks\' layer: the smoke\'s own layer stands for a painted smoke alone', () => {
    const censer = GROUND_SHAPE_LOOKS.find((look) => isSmokeLook(look))!;
    expect(censer).toBeDefined();
    const { scene } = bed((state, x, y) => {
      mark(state);
      shape(state, 1, censer, x, y);
    });
    const box = boxOf(scene);
    expect(smokeOf(box)).toBeUndefined();
    expect(turnsOf(groundOf(box)!)).toEqual(['write', 'written', 'out', 'in', 'off', 'clear']);
  }, TEST_MS);

  it('a stand-in and a listed painter\'s look that follow each other in the layer are one run', () => {
    // Two ground looks of the ground looks' one layer (a painted smoke of the Censer has a layer of its own).
    const [first, second] = GROUND.filter((look) => !isSmokeLook(look));
    paint(second!, listed());
    const { scene } = bed((state, x, y) => {
      mark(state);
      shape(state, 1, first!, x, y);
      shape(state, 2, second!, x + R, y);
    });
    const layer = groundOf(boxOf(scene))!;
    expect(turnsOf(layer)).toEqual(['write', 'written', 'out', 'in', 'off', 'clear']);
    expect(viewModule.dimFacts.runs).toBe(1);
    // The run holds the stand-in's parts and the painter's.
    expect(between(layer, 'in').length).toBeGreaterThan(ASKED.length);
    expect(between(layer, 'in').length).toBe(between(layer, 'out').length);
  }, TEST_MS);

  it('CONTROL: a ground look whose painter does not say the word is laid once still (the painter\'s word rules)', () => {
    paint(GROUND[0]!, twoDiscs);
    const { scene } = bed((state, x, y) => {
      mark(state);
      shape(state, 1, GROUND[0]!, x, y);
    });
    const layer = groundOf(boxOf(scene))!;
    expect(layer).toBeDefined();
    expect(turnsOf(layer)).toEqual([]);
    expect(viewModule.dimFacts.runs).toBe(0);
  }, TEST_MS);

  it('CONTROL: with no mark and no missile the stand-in is laid once, and with the dim off it is laid once inside a mark', () => {
    const none = bed((state, x, y) => { shape(state, 1, GROUND[0]!, x, y); });
    expect(turnsOf(groundOf(boxOf(none.scene))!)).toEqual([]);
    expect(viewModule.dimFacts.runs).toBe(0);
    viewModule.setInMarkDim(false);
    const off = bed((state, x, y) => {
      mark(state);
      shape(state, 1, GROUND[0]!, x, y);
    });
    expect(turnsOf(groundOf(boxOf(off.scene))!)).toEqual([]);
    expect(viewModule.dimFacts.runs).toBe(0);
  }, TEST_MS);
});

describe('the view lays every stand-in of a weapon\'s shape twice about the dim\'s bit, the lines over the bodies too (row O2162, the clause widened)', () => {
  /** A weapon's shape of every kind the rules know, about a place: none of them a ground look under the test's name. */
  const KINDS: readonly AnyShape[] = [
    { kind: 'circle', x: 0, y: 0, r: R },
    { kind: 'capsule', x0: -R, y0: 0, x1: R, y1: 0, r: R / 2 },
    { kind: 'sector', x: 0, y: 0, rInner: 0, rOuter: R, dir: 0, halfAngle: Math.PI / 4 },
    { kind: 'ring', x: 0, y: 0, rInner: R / 2, rOuter: R },
    { kind: 'box', x: 0, y: 0, hx: R, hy: 0, w: R / 2 },
  ];
  function shapeAt(state: State, id: number, weapon: string, of: AnyShape, x: number, y: number): WeaponShape {
    const sh = shape(state, id, weapon, x, y);
    sh.shape = of.kind === 'capsule' ? { ...of, x0: x + of.x0, y0: y + of.y0, x1: x + of.x1, y1: y + of.y1 } : { ...of, x, y };
    return sh;
  }

  it('names a look that is no ground look in any kind of shape, and no painter answers for it', () => {
    for (const of of KINDS) expect(isGroundShape(NOBODYS, of.kind), of.kind).toBe(false);
    expect(lookFor('shape', NOBODYS, 'base')).toBeNull();
  });

  it('inside a mark: the line of the stand-in as asked outside and at the share inside, in the picture\'s own layer, for every kind of shape', () => {
    for (const of of KINDS) {
      const { scene } = bed((state, x, y) => {
        mark(state);
        shapeAt(state, 1, NOBODYS, of, x, y);
      });
      const box = boxOf(scene);
      expect(turnsOf(box), of.kind).toEqual(['write', 'written', 'out', 'in', 'off', 'clear']);
      const out = between(box, 'out');
      const inside = between(box, 'in');
      expect(out.length, of.kind).toBeGreaterThan(0);
      expect(inside.length, of.kind).toBe(out.length);
      inside.forEach((g, i) => {
        const o = out[i]!;
        expect(g.alpha, of.kind).toBe(o.alpha * SHARE);
        expect(g.tint, of.kind).toBe(o.tint);
        expect(g.position.x).toBe(o.position.x);
        expect(g.position.y).toBe(o.position.y);
        expect(g.scale.x).toBe(o.scale.x);
        expect(g.scale.y).toBe(o.scale.y);
        expect(g.rotation).toBe(o.rotation);
      });
      expect(viewModule.dimFacts.runs, of.kind).toBe(1);
      expect(viewModule.dimFacts.relaid, of.kind).toBe(out.length);
    }
  }, TEST_MS);

  it('round a drawn missile: the line of the stand-in gives way as a listed look does', () => {
    const clear = shotClearL();
    const { scene } = bed((state, x, y) => {
      mark(state, { shape: { kind: 'capsule', x0: x - clear, y0: y, x1: x, y1: y, r: clear / 4 }, once: true, own: { vx: clear, vy: 0 } });
      shapeAt(state, 1, NOBODYS, KINDS[0]!, x, y);
    });
    const box = boxOf(scene);
    expect(turnsOf(box)).toEqual(['write', 'written', 'out', 'in', 'off', 'clear']);
    const bit = between(box, 'write');
    expect(bit.length).toBe(1);
    expect(bit[0]!.scale.x).toBe(clear);
  }, TEST_MS);

  it('a line stand-in and a listed painter\'s look that follow each other are one run, the bit written once', () => {
    paint(LISTED, listed());
    const { scene } = bed((state, x, y) => {
      mark(state);
      shapeAt(state, 1, NOBODYS, KINDS[0]!, x, y);
      shape(state, 2, LISTED, x + R, y);
    });
    const box = boxOf(scene);
    expect(turnsOf(box)).toEqual(['write', 'written', 'out', 'in', 'off', 'clear']);
    expect(viewModule.dimFacts.runs).toBe(1);
    expect(between(box, 'in').length).toBeGreaterThan(ASKED.length);
    expect(between(box, 'in').length).toBe(between(box, 'out').length);
  }, TEST_MS);

  it('CONTROL: a shape whose painter does not say the word is laid once still (the painter\'s word rules)', () => {
    paint(PLAIN, twoDiscs);
    const { scene } = bed((state, x, y) => {
      mark(state);
      shape(state, 1, PLAIN, x, y);
    });
    expect(turnsOf(boxOf(scene))).toEqual([]);
    expect(viewModule.dimFacts.runs).toBe(0);
  }, TEST_MS);

  it('CONTROL: with no mark and no missile the line is laid once, and with the dim off it is laid once inside a mark', () => {
    const none = bed((state, x, y) => { shapeAt(state, 1, NOBODYS, KINDS[0]!, x, y); });
    expect(turnsOf(boxOf(none.scene))).toEqual([]);
    expect(viewModule.dimFacts.runs).toBe(0);
    viewModule.setInMarkDim(false);
    const off = bed((state, x, y) => {
      mark(state);
      shapeAt(state, 1, NOBODYS, KINDS[0]!, x, y);
    });
    expect(turnsOf(boxOf(off.scene))).toEqual([]);
    expect(viewModule.dimFacts.runs).toBe(0);
  }, TEST_MS);
});

describe('the second laying of a run wears the flag of the `standins` view as the first does (row O2188)', () => {
  /** The parts of a run's two layings in the `standins` view: a painter's coded shapes and a stand-in's. */
  function flags(look: string): { out: Container[]; inside: Container[] } {
    const name = PHASE_1_WINDOWS[0];
    const dev = demoScene(aspectOf(name));
    dev.state.hazards.length = 0;
    dev.state.shapes = [];
    mark(dev.state);
    shape(dev.state, 1, look, dev.state.rider.pos.x, dev.state.rider.pos.y);
    const size = windowPx(name);
    const scene = new viewModule.LevelView();
    scene.resize(size.width, size.height);
    scene.tick(dev.state, dev.events);
    scene.setDiagnostic('standins');
    scene.draw(dev.state, 0);
    const box = boxOf(scene);
    return { out: between(box, 'out'), inside: between(box, 'in') };
  }

  it('a painted listed look\'s coded shapes wear no flag in either laying', () => {
    paint(LISTED, listed());
    const { out, inside } = flags(LISTED);
    expect(out.length).toBe(ASKED.length);
    expect(inside.length).toBe(out.length);
    // The painter laid white: the flag over white is the flag itself, so a flagged part is not white.
    expect(viewModule.flagged(0xffffff)).not.toBe(0xffffff);
    for (const g of out) expect(g.tint).toBe(0xffffff);
    for (const g of inside) expect(g.tint).toBe(0xffffff);
  }, TEST_MS);

  it('CONTROL: a stand-in\'s shapes wear the flag in both layings', () => {
    const plain = bed((state, x, y) => {
      mark(state);
      shape(state, 1, NOBODYS, x, y);
    });
    const colours = between(boxOf(plain.scene), 'out').map((g) => g.tint);
    const { out, inside } = flags(NOBODYS);
    expect(out.length).toBeGreaterThan(0);
    expect(out.length).toBe(colours.length);
    expect(inside.length).toBe(out.length);
    out.forEach((g, i) => expect(g.tint).toBe(viewModule.flagged(colours[i]!)));
    inside.forEach((g, i) => expect(g.tint).toBe(viewModule.flagged(colours[i]!)));
    // The flag changes the stand-in's colour, so the two readings are apart.
    colours.forEach((c) => expect(viewModule.flagged(c)).not.toBe(c));
  }, TEST_MS);
});
