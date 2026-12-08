// A hazard that is no danger mark is read from its effect too (the lead's order of Dec 3, 2026, 10:41 AM
// MT; the manager's BUILD-30, point 2 (e) and (f); src/sim/contract/types.ts, H4 and H5: "a hazard with
// `effect` never hurts ... and it is no danger mark"): whatever its raw says, it is listed on the row
// `warning` and never on `hazard`, no boss's hazard shakes the picture by turning live, and the scene's own rider does not
// flee it. One whose effect is solid has a look of its own and is drawn as
// game-plan/ENEMIES-behaviours.md l.562 has it, with none of danger's shapes (LEAD-RULINGS.md l.377, LR290).
// No hazard with an effect is listed under a danger look (the lead's ruling of Dec 3, 2026, 11:34 AM MT, on
// the Sapper's Dead Fuse and the Captain's Shield-Wall Rally painted as crimson danger circles on main's
// built page): every other effect is listed under the look `neutral`; an event's warning (no effect, raw 0)
// keeps its shape's look.
// The state is the scene's demo state with hazards put on it by hand; every length is the test's own, in
// the knight's radii, and no number of the game is typed.
import { describe, expect, it } from 'vitest';
import { addHazard, shapeBox, stepHz, ticksOf } from '../../../src/sim/contract/index';
import type { AnyShape, Hazard, Shape, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { rideInputs } from '../../../src/scenes/level/dev/ride';
import { DAMAGE_CLASSES, EFFECT_SOLID, HAZARD_SHAPES, WARNING_DANGER_LOOKS, WARNING_LOOKS, WARNING_NEUTRAL, WARNING_SOLID, hazardLook, isNeutralHazard, isPlainNeutral, isSolidHazard, riderRadius, warningLook, isKnight } from '../../../src/scenes/level/kinds';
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
  return copy(b.model.list(b.state, alpha)).filter((it) => it.id === h.id && it.line !== true && (it.kind === 'hazard' || it.kind === 'shot' || it.kind === 'warning'));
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
    // [the hazard, neutral, solid, an effect with no look of its own]
    const rows: [Partial<Hazard>, boolean, boolean, boolean][] = [
      [{}, false, false, false],
      [{ raw }, false, false, false],
      [{ raw: 0 }, true, false, false],
      [{ effect: 'none' }, true, false, true],
      [{ effect: 'none', raw }, true, false, true],
      [{ effect: 'none', raw: 0 }, true, false, true],
      [{ effect: 'slow', share: 1, raw }, true, false, true],
      [{ effect: SOLID }, true, true, false],
      [{ effect: SOLID, raw }, true, true, false],
      [{ effect: SOLID, raw: 0 }, true, true, false],
    ];
    for (const [more, neutral, solid, plain] of rows) {
      const h = lay(b, circle, more);
      expect([isNeutralHazard(h), isSolidHazard(h), isPlainNeutral(h)], JSON.stringify(more)).toEqual([neutral, solid, plain]);
    }
    // The look of a solid's mark is one of the row's, and has its cases.
    expect(WARNING_LOOKS).toContain(WARNING_SOLID);
    expect((HAZARD_SHAPES as readonly string[]).includes(WARNING_SOLID)).toBe(false);
    expect(casesOf('warning').some(([look]) => look === WARNING_SOLID)).toBe(true);
    // So is the look of every other hazard with an effect; and neither is a look of danger's.
    expect(WARNING_LOOKS).toContain(WARNING_NEUTRAL);
    expect(casesOf('warning').some(([look]) => look === WARNING_NEUTRAL)).toBe(true);
    expect(WARNING_NEUTRAL).not.toBe(WARNING_SOLID);
    for (const look of [WARNING_SOLID, WARNING_NEUTRAL]) expect(WARNING_DANGER_LOOKS).not.toContain(look);
    expect(WARNING_DANGER_LOOKS).toEqual(HAZARD_SHAPES);
  });

  it('lists a hazard with an effect on the row `warning` and never on `hazard`, whatever its raw and its class, in the tell and live; one with none stays danger\'s', () => {
    for (const cls of DAMAGE_CLASSES) {
      for (const phase of ['tell', 'live'] as const) {
        const b = bed();
        for (const [i, shape] of shapesAt(b).entries()) {
          const raw = rawOf(b);
          const danger = lay(b, shape, { class: cls, phase, raw });
          const none = lay(b, shape, { class: cls, phase, raw, effect: 'none' });
          const bare = lay(b, shape, { class: cls, phase, effect: 'none' });
          const slow = lay(b, shape, { class: cls, phase, raw, effect: 'slow', share: 1 });
          const event = lay(b, shape, { class: cls, phase, raw: 0 });
          const solid = lay(b, shape, { class: cls, phase, raw, effect: SOLID });
          const kind = HAZARD_SHAPES[i]!;
          expect(shape.kind).toBe(kind);
          expect(itemsOf(b, danger).map((it) => [it.kind, it.look])).toEqual([['hazard', hazardLook(kind, cls)]]);
          // An event's warning (no effect, raw 0) keeps its shape's look, and says no geometry beside it.
          expect(itemsOf(b, event).map((it) => [it.kind, it.look, it.shape])).toEqual([['warning', warningLook(kind), undefined]]);
          const as = itemsOf(b, danger)[0]!;
          for (const [h, look] of [[none, WARNING_NEUTRAL], [bare, WARNING_NEUTRAL], [slow, WARNING_NEUTRAL], [solid, WARNING_SOLID]] as const) {
            const got = itemsOf(b, h);
            expect(got.map((it) => [it.kind, it.look, it.shape, it.form]), `${h.effect}`).toEqual([['warning', look, kind, phase]]);
            // Its geometry is the hazard's own item's, field for field.
            expect([got[0]!.x, got[0]!.y, got[0]!.x2, got[0]!.y2, got[0]!.size, got[0]!.size2, got[0]!.angle, got[0]!.arc]).toEqual([as.x, as.y, as.x2, as.y2, as.size, as.size2, as.angle, as.arc]);
            expect([got[0]!.liveAt, got[0]!.endAt]).toEqual([h.liveAt, h.endAt]);
          }
        }
      }
    }
    // A box is given as the lane that lies in it, a solid's and a neutral's too.
    const b = bed();
    const box = lay(b, shapeBox(b.x + R * 2, b.y, b.x + R * 8, b.y, R) as AnyShape as Shape, { raw: rawOf(b), effect: SOLID });
    expect(itemsOf(b, box).map((it) => [it.kind, it.look, it.shape])).toEqual([['warning', WARNING_SOLID, 'capsule']]);
    const plain = lay(b, shapeBox(b.x + R * 2, b.y, b.x + R * 8, b.y, R) as AnyShape as Shape, { raw: rawOf(b), effect: 'none' });
    expect(itemsOf(b, plain).map((it) => [it.kind, it.look, it.shape])).toEqual([['warning', WARNING_NEUTRAL, 'capsule']]);
  });

  it('lists no hazard with an effect under a danger look, whatever its effect, raw, class, shape and phase (red control: the judge says danger of main\'s listing)', () => {
    /** True for an item a painter paints in a danger family: a hazard's, a shot's, or a warning under one of the event marks' looks. */
    const underDanger = (it: DrawItem): boolean => it.kind === 'hazard' || it.kind === 'shot' || (it.kind === 'warning' && WARNING_DANGER_LOOKS.includes(it.look));
    const effects: [Hazard['effect'], Partial<Hazard>][] = [['none', {}], ['slow', { share: 1 }], [SOLID, {}]];
    let asked = 0;
    for (const cls of DAMAGE_CLASSES) {
      for (const phase of ['tell', 'live'] as const) {
        const b = bed();
        for (const shape of [...shapesAt(b), shapeBox(b.x + R * 2, b.y, b.x + R * 8, b.y, R) as AnyShape as Shape]) {
          for (const [effect, more] of effects) {
            for (const raw of [undefined, 0, rawOf(b)]) {
              const h = lay(b, shape, { class: cls, phase, effect, ...more, ...(raw === undefined ? {} : { raw }) });
              const got = itemsOf(b, h);
              expect(got.length, `${effect} ${shape.kind}`).toBe(1);
              expect(underDanger(got[0]!), `${effect} ${shape.kind} ${cls} ${phase} raw ${raw}: ${got[0]!.kind} ${got[0]!.look}`).toBe(false);
              asked++;
            }
          }
          // RED CONTROL. The same shape with no effect is under a danger look, hurting or not: main 34a176cf
          // listed a hazard with effect none exactly as these two (as a hazard with its raw, as an event's
          // warning with raw 0), and the judge says danger of both.
          expect(underDanger(itemsOf(b, lay(b, shape, { class: cls, phase, raw: rawOf(b) }))[0]!)).toBe(true);
          expect(underDanger(itemsOf(b, lay(b, shape, { class: cls, phase, raw: 0 }))[0]!)).toBe(true);
          // And the judge says danger of an effect's item put back under its shape's look, as main had it.
          const back = itemsOf(b, lay(b, shape, { class: cls, phase, effect: 'none' }))[0]!;
          expect(underDanger({ ...back, look: warningLook(back.shape as (typeof HAZARD_SHAPES)[number]) })).toBe(true);
        }
      }
    }
    expect(asked).toBeGreaterThan(0);
  });

  it('draws a solid\'s mark, and the mark of every other hazard with an effect, with none of danger\'s shapes: pale, no flat fill, thin lines only, in separate pieces that close no loop, nothing that grows with the tell', () => {
    const b = bed();
    for (const [shape, effect] of shapesAt(b).flatMap((sh): [Shape, Hazard['effect']][] => [[sh, SOLID], [sh, 'none']])) {
      const h = lay(b, shape, { raw: rawOf(b), effect });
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

  it('lays every mark of the look `neutral` under all the other marks, whenever it lands, and keeps the order of the marks on each side (red control: by the landing alone the neutral ones lie among danger\'s)', () => {
    // game-plan/ENEMIES-elites.md l.43: the Captain's aura expands "under all danger marks".
    const b = bed();
    const at = (i: number): Shape => ({ kind: 'circle', x: b.x + R * (4 + i), y: b.y, r: R * 2 });
    const tick = b.state.clock.tick;
    const lands = (n: number): Partial<Hazard> => ({ liveAt: tick + SPAN * n, endAt: tick + SPAN * (n + 1) });
    // In the state's order: danger soon, an aura that lands first of all, danger late, an aura that lands
    // last of all, an event's warning between, a solid's tell, danger that is live.
    const soon = lay(b, at(0), { raw: rawOf(b), ...lands(2) });
    const auraFirst = lay(b, at(1), { raw: 0, effect: 'none', ...lands(1) });
    const late = lay(b, at(2), { raw: rawOf(b), ...lands(4) });
    const auraLast = lay(b, at(3), { raw: rawOf(b), effect: 'none', ...lands(5) });
    const notice = lay(b, at(4), { raw: 0, ...lands(3) });
    const solid = lay(b, at(5), { raw: 0, effect: SOLID, ...lands(3) });
    const live = lay(b, at(6), { raw: rawOf(b), phase: 'live', liveAt: tick, endAt: tick + SPAN });
    const all = [soon, auraFirst, late, auraLast, notice, solid, live];
    b.model.tick(b.state, []);
    const list = b.model.list(b.state, 0);
    const ids = new Set(all.map((h) => h.id));
    const drawn = list.filter((it) => (it.kind === 'hazard' || it.kind === 'warning') && it.line !== true && ids.has(it.id));
    expect(drawn.length).toBe(all.length);
    const neutral = drawn.filter((it) => it.look === WARNING_NEUTRAL);
    expect(neutral.map((it) => it.id)).toEqual([auraLast.id, auraFirst.id]);
    // Every neutral one before every other one.
    const lastNeutral = Math.max(...neutral.map((it) => drawn.indexOf(it)));
    const others = drawn.filter((it) => it.look !== WARNING_NEUTRAL);
    expect(Math.min(...others.map((it) => drawn.indexOf(it)))).toBeGreaterThan(lastNeutral);
    // The others keep the order of mark_draw_order: the latest strike first, a live one last; two of one
    // tick in the state's order.
    expect(others.map((it) => it.id)).toEqual([late.id, notice.id, solid.id, soon.id, live.id]);
    // Red control: sorted by the landing alone, the last aura is first and the first aura lies over danger.
    const byLanding = [...all].sort((p, q) => q.liveAt - p.liveAt).map((h) => h.id);
    expect(byLanding).not.toEqual(drawn.map((it) => it.id));
    expect(byLanding.indexOf(auraFirst.id)).toBeGreaterThan(byLanding.indexOf(soon.id));
    // And no mark of them over a body.
    const firstBody = list.findIndex((it) => it.kind === 'enemy' || isKnight(it));
    expect(firstBody).toBeGreaterThan(Math.max(...drawn.map((it) => list.indexOf(it))));
  });

  it('a boss\'s strike that turns live does not shake the picture, one that hurts no more than one with an effect, whatever its raw; the hit on the knight does', () => {
    // The lead's ruling of Dec 6, 2026, 9:55 PM MT (strike-shake.test.ts): the shake is of a HIT, never of a
    // strike that turns live.
    const shaken = (more: Partial<Hazard>, hit = false): number => {
      const b = bed();
      b.model.tick(b.state, []);
      const h = lay(b, shapesAt(b)[0]!, { owner: 'boss', class: 'Crushing', ...more });
      b.state.clock.tick++;
      b.model.tick(b.state, []);
      h.phase = 'live';
      b.state.clock.tick++;
      b.model.tick(b.state, hit ? [{ type: 'riderHit', tick: b.state.clock.tick, class: h.class, raw: 1, taken: 1, attack: h.attack, from: -1 }] : []);
      // Between the tick before the strike and the strike's own.
      b.model.list(b.state, 0.5);
      return b.model.shake.amplitudeL;
    };
    expect(shaken({ raw: 1 })).toBe(0);
    // RED CONTROL of the bed: the same strike landing on the knight shakes it.
    expect(shaken({ raw: 1 }, true)).toBeGreaterThan(0);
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
