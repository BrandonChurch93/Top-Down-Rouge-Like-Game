// A hazard that is no danger mark is read from its effect too (the lead's order of Dec 3, 2026, 10:41 AM
// MT; the manager's BUILD-30, point 2 (e) and (f); src/sim/contract/types.ts, H4 and H5: "a hazard with
// `effect` never hurts ... and it is no danger mark"): whatever its raw says, it is listed on the row
// `warning` and never on `hazard`, a boss's does not shake the picture, and the scene's own rider does not
// flee it. One whose effect is solid has a look of its own and is drawn as
// game-plan/ENEMIES-behaviours.md l.562 has it, with none of danger's shapes (LEAD-RULINGS.md l.377, LR290).
// The state is the scene's demo state with hazards put on it by hand; every length is the test's own, in
// the knight's radii, and no number of the game is typed.
import { describe, expect, it } from 'vitest';
import { addHazard, shapeBox, stepHz, ticksOf } from '../../../src/sim/contract/index';
import type { AnyShape, DamageClass, Hazard, Shape, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { rideInputs } from '../../../src/scenes/level/dev/ride';
import { EFFECT_SOLID, HAZARD_SHAPES, WARNING_LOOKS, WARNING_SOLID, hazardLook, isNeutralHazard, isSolidHazard, riderRadius, warningLook } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { ALPHA, BRACKET, COLOUR, LIFE_S, RATIO } from '../../../src/scenes/level/standin-style';
import { casesOf, rowOf } from '../../../src/scenes/level/table';
import { PHASE_1_WINDOWS, aspectOf, copy, recorder } from './run';
import type { Part } from './run';

const R = riderRadius();
const SPAN = ticksOf(LIFE_S.number);
/** The slack of a sum of floats, no number of the game. */
const SLACK = 1e-9;
/** The contract's word of this branch's base has no `solid` yet: the test writes it as the rules will. */
const SOLID = EFFECT_SOLID as Hazard['effect'];
/** The shapes a thing lies flat with: danger's (and a notice's), never a solid's mark's. */
const FILLS = ['disc', 'discBig', 'half'];

interface Bed { state: State; model: SceneModel; x: number; y: number }
function bed(): Bed {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  state.hazards = [];
  return { state, model: new SceneModel(), x: state.rider.pos.x, y: state.rider.pos.y };
}
function lay(b: Bed, shape: Shape, more: Partial<Hazard> = {}): Hazard {
  const tick = b.state.clock.tick;
  return addHazard(b.state, { ownerId: -1, owner: 'enemies', attack: 'a test', class: 'Hit', phase: 'tell', shape, liveAt: tick + SPAN, endAt: tick + SPAN * 2, once: false, own: {}, ...more });
}
function itemsOf(b: Bed, h: Hazard, alpha = 0): DrawItem[] {
  b.model.tick(b.state, []);
  return copy(b.model.list(b.state, alpha)).filter((it) => it.id === h.id && (it.kind === 'hazard' || it.kind === 'shot' || it.kind === 'warning'));
}
const partsOf = (it: DrawItem): Part[] => { const rec = recorder(); rowOf(it.kind).parts(it, rec.sink); return rec.parts; };
/** The four shapes a hazard of the rules has, beside the knight, and a box (a reader of Hazard.shape takes AnyShape). */
function shapesAt(b: Bed): Shape[] {
  return [
    { kind: 'circle', x: b.x + R * 6, y: b.y, r: R * 2 },
    { kind: 'capsule', x0: b.x + R * 3, y0: b.y + R * 3, x1: b.x + R * 9, y1: b.y + R * 5, r: R },
    { kind: 'sector', x: b.x, y: b.y, rInner: R * 2, rOuter: R * 6, dir: 1, halfAngle: 0.5 },
    { kind: 'ring', x: b.x, y: b.y, rInner: R * 3, rOuter: R * 4 },
  ];
}
/** A raw that is not 0: the knight's whole health (any would do; this one is read). */
const rawOf = (b: Bed): number => b.state.rider.maxHp;

describe('a hazard that is no danger mark, read from its effect too', () => {
  it('reads neutral from the raw or from the effect, and solid from the effect\'s word', () => {
    const b = bed();
    const circle = shapesAt(b)[0]!;
    const raw = rawOf(b);
    expect(raw).toBeGreaterThan(0);
    const rows: [Partial<Hazard>, boolean, boolean][] = [
      [{}, false, false],
      [{ raw }, false, false],
      [{ raw: 0 }, true, false],
      [{ effect: 'none' }, true, false],
      [{ effect: 'none', raw }, true, false],
      [{ effect: 'slow', share: 1, raw }, true, false],
      [{ effect: SOLID }, true, true],
      [{ effect: SOLID, raw }, true, true],
      [{ effect: SOLID, raw: 0 }, true, true],
    ];
    for (const [more, neutral, solid] of rows) {
      const h = lay(b, circle, more);
      expect([isNeutralHazard(h), isSolidHazard(h)], JSON.stringify(more)).toEqual([neutral, solid]);
    }
    // The look of a solid's mark is one of the row's, and has its cases.
    expect(WARNING_LOOKS).toContain(WARNING_SOLID);
    expect((HAZARD_SHAPES as readonly string[]).includes(WARNING_SOLID)).toBe(false);
    expect(casesOf('warning').some(([look]) => look === WARNING_SOLID)).toBe(true);
  });

  it('lists a hazard with an effect on the row `warning` and never on `hazard`, whatever its raw and its class, in the tell and live; one with none stays danger\'s', () => {
    const classes: DamageClass[] = ['Graze', 'Hit', 'Heavy', 'Crushing'];
    for (const cls of classes) {
      for (const phase of ['tell', 'live'] as const) {
        const b = bed();
        for (const [i, shape] of shapesAt(b).entries()) {
          const raw = rawOf(b);
          const danger = lay(b, shape, { class: cls, phase, raw });
          const none = lay(b, shape, { class: cls, phase, raw, effect: 'none' });
          const bare = lay(b, shape, { class: cls, phase, effect: 'none' });
          const solid = lay(b, shape, { class: cls, phase, raw, effect: SOLID });
          const kind = HAZARD_SHAPES[i]!;
          expect(shape.kind).toBe(kind);
          expect(itemsOf(b, danger).map((it) => [it.kind, it.look])).toEqual([['hazard', hazardLook(kind, cls)]]);
          expect(itemsOf(b, none).map((it) => [it.kind, it.look, it.shape])).toEqual([['warning', warningLook(kind), undefined]]);
          expect(itemsOf(b, bare).map((it) => [it.kind, it.look, it.shape])).toEqual([['warning', warningLook(kind), undefined]]);
          const got = itemsOf(b, solid);
          expect(got.map((it) => [it.kind, it.look, it.shape, it.form])).toEqual([['warning', WARNING_SOLID, kind, phase]]);
          // Its geometry is the hazard's own item's, field for field.
          const as = itemsOf(b, danger)[0]!;
          expect([got[0]!.x, got[0]!.y, got[0]!.x2, got[0]!.y2, got[0]!.size, got[0]!.size2, got[0]!.angle, got[0]!.arc]).toEqual([as.x, as.y, as.x2, as.y2, as.size, as.size2, as.angle, as.arc]);
          expect([got[0]!.liveAt, got[0]!.endAt]).toEqual([solid.liveAt, solid.endAt]);
        }
      }
    }
    // A box is given as the lane that lies in it, a solid's too.
    const b = bed();
    const box = lay(b, shapeBox(b.x + R * 2, b.y, b.x + R * 8, b.y, R) as AnyShape as Shape, { raw: rawOf(b), effect: SOLID });
    expect(itemsOf(b, box).map((it) => [it.kind, it.look, it.shape])).toEqual([['warning', WARNING_SOLID, 'capsule']]);
  });

  it('draws a solid\'s mark with none of danger\'s shapes: pale, no flat fill, thin lines only, in separate pieces that close no loop, nothing that grows with the tell', () => {
    const b = bed();
    for (const shape of shapesAt(b)) {
      const h = lay(b, shape, { raw: rawOf(b), effect: SOLID });
      const item = itemsOf(b, h)[0]!;
      const parts = partsOf(item);
      const line = item.size * RATIO.warningEdge;
      expect(parts.length, shape.kind).toBeGreaterThanOrEqual(BRACKET.pieces);
      for (const p of parts) {
        expect([p.colour, p.alpha]).toEqual([COLOUR.warning, ALPHA.warningEdge]);
        expect(FILLS).not.toContain(p.shape);
        if (p.shape === 'box') expect(p.sy).toBeCloseTo(line, 12);
        else {
          // A piece of an arc: a thin band, and less than its place of the arc wide.
          expect(p.shape).toBe('sector');
          expect(p.sx * (1 - p.p1)).toBeLessThanOrEqual(line + p.sx / (RATIO.lineSteps * RATIO.lineSteps) + SLACK);
          expect(p.p1).toBeGreaterThan(0);
          expect(p.p0).toBeLessThan(Math.PI / BRACKET.pieces);
        }
      }
      // No colour of a hurt.
      const hurts: number[] = [...Object.values(COLOUR.tell), ...Object.values(COLOUR.strike)];
      for (const p of parts) expect(hurts).not.toContain(p.colour);
      // Nothing grows: the same parts at every share of the tell, and live.
      for (const t of [0, 0.5, 1]) expect(partsOf({ ...item, t })).toEqual(parts);
      expect(partsOf({ ...item, form: 'live', t: 1 })).toEqual(parts);
      // The same hazard as danger's lies flat and whole: the test of the fills bites.
      const danger = itemsOf(b, lay(b, shape, { raw: rawOf(b) }))[0]!;
      const dangerParts = partsOf(danger);
      expect(dangerParts.some((p) => FILLS.includes(p.shape) || ((p.shape === 'sector' || p.shape === 'annulus' || p.shape === 'box') && p.alpha < ALPHA.warningEdge))).toBe(true);
    }
    // A circle's edge by its places: round it, pieces and gaps take turns, as many gaps as pieces.
    const round = itemsOf(b, lay(b, shapesAt(b)[0]!, { effect: SOLID }))[0]!;
    const parts = partsOf(round);
    const TURNS = 720;
    const wrap = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));
    const on = (a: number): boolean => parts.some((p) => Math.abs(wrap(a - p.rot)) <= p.p0);
    let gaps = 0;
    for (let i = 0; i < TURNS; i++) if (on((2 * Math.PI * i) / TURNS) && !on((2 * Math.PI * (i + 1)) / TURNS)) gaps++;
    expect(gaps).toBe(parts.length);
    expect(gaps).toBeGreaterThan(1);
    // A geometry the scene has no row for is refused by name.
    expect(() => rowOf('warning').parts({ ...round, shape: 'no_such_shape' }, recorder().sink)).toThrow(/no_such_shape/);
  });

  it('shakes the picture for a boss\'s strike that hurts, and not for one with an effect, whatever its raw', () => {
    const shaken = (more: Partial<Hazard>): number => {
      const b = bed();
      b.model.tick(b.state, []);
      const h = lay(b, shapesAt(b)[0]!, { owner: 'boss', class: 'Crushing', ...more });
      b.state.clock.tick++;
      b.model.tick(b.state, []);
      h.phase = 'live';
      b.state.clock.tick++;
      b.model.tick(b.state, []);
      // Between the tick before the strike and the strike's own.
      b.model.list(b.state, 0.5);
      return b.model.shake.amplitudeL;
    };
    expect(shaken({ raw: 1 })).toBeGreaterThan(0);
    expect(shaken({ raw: 1, effect: SOLID })).toBe(0);
    expect(shaken({ raw: 1, effect: 'none' })).toBe(0);
    expect(shaken({ raw: 0 })).toBe(0);
  });

  it('the scene\'s own rider flees a mark that hurts and rides as if it were not there past one with an effect', () => {
    const steer = (more: Partial<Hazard> | null): string => {
      const b = bed();
      b.state.enemies = [];
      b.state.field.gems = [];
      b.state.field.pickups = [];
      b.state.field.chests = [];
      if (more) lay(b, { kind: 'circle', x: b.x + R * 2, y: b.y + R, r: R }, { phase: 'live', ...more });
      return JSON.stringify(rideInputs(b.state, stepHz()));
    };
    const alone = steer(null);
    expect(steer({ raw: 1 })).not.toBe(alone);
    expect(steer({ raw: 1, effect: SOLID })).toBe(alone);
    expect(steer({ raw: 1, effect: 'none' })).toBe(alone);
    expect(steer({ raw: 0 })).toBe(alone);
  });
});
