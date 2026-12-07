// THE FIGURES OF A ROW (the lead's ruling of Dec 6, 2026, 3:19 PM MT, (1): "the guards of the land from bodies
// the pack holds, each in its own walk, washed pale and see-through, no rim, no bar"; the contract's key
// Hazard.figures, src/sim/contract/types.ts: "the scene lays each figure as a body of that look and washes
// it"; card W4, game-plan/ENEMIES-bosses.md l.522, l.524, l.526).
// WHAT IS HELD (src/scenes/level/row-figures.ts; model.ts; table.ts, paleBy):
//  - a hazard in its tell or live that says figures: for each, ONE item of the kind `enemy`, the look of its
//    body, the form of a regular, at its place, the size a regular of that body has in the rules, walking (no
//    speed and no first tick said), with the scene's own word `pale`; no bar and no status mark of it;
//  - it faces the way of the march, the way of the hazard's printed mark;
//  - it stands among the bodies by its foot: over a body higher up, under one lower down, over the marks;
//  - only where a painter answers the regular look (a pack that holds the body); else nothing;
//  - a spent hazard, an empty list and a hazard without the key: nothing;
//  - LAID: every part a painter lays for it is thinned to the strength, and its picture stands under the
//    plan's pale neutral so that what is seen of both is the strength and the pale's part the rest;
//  - THE STRENGTH (the lead's ruling of Dec 7, 2026, 3:25 AM MT, on the sheet of the guards at the first step
//    of the tell: "At 0.40 the thing that hurts reads as a smudge; at 0.60 the body reads and is still
//    see-through, which is what l.522 asks ... The guards are the strike of an enemy, not an effect of a
//    weapon: l.1209 binds the listed weapons"): the data's `shot_tail_alpha`, a pick until the row has a
//    setting of its own; over what a listed weapon's effect is held to inside a mark, and under 1.
// Not a test of the view: the bed is laid at a view of 1 by name (ZOOM_NONE). Every number is read from the
// data or from the made state; the lengths are the test's own, in shares of the ring's radius and in ticks.
import { afterEach, describe, expect, it } from 'vitest';
import { settingNumber, settingWord } from '../../../src/data/index';
import { ZOOM_NONE, addHazard, shapeBox } from '../../../src/sim/contract/index';
import type { Enemy, Hazard, HazardFigure, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { bodyLook } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { figureStrength } from '../../../src/scenes/level/row-figures';
import { layItem } from '../../../src/scenes/level/table';
import type { PictureSink } from '../../../src/scenes/level/table';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop (a named number of its own). */
const TEST_MS = 60_000;
/** The form a figure wears: a regular's (the ruling: "the guards' own walk poses"; the pack's regular look). */
const REGULAR = 'regular';
/**
 * The made row, in shares of the ring's radius and in ticks: the test's own. `deep`: the row's depth;
 * `front`: its front along the march from the ring's middle; `near`, `far`: its two ends across the march;
 * `at`: where the figures stand across the march; `span`: the ticks of a phase.
 */
const AT = { deep: 1 / 10, front: 1 / 5, near: 1 / 8, far: 3 / 4, at: [1 / 4, 3 / 8, 1 / 2], span: 30 } as const;
const SHARES = [0, 1 / 2, 1] as const;
/** How strong a figure is laid: the data's name the lead's ruling of Dec 7, 2026, 3:25 AM MT picked for it. */
const STRENGTH = settingNumber('shot_tail_alpha');

interface Made { state: State; model: SceneModel; hazard: Hazard; body: Enemy; figures: HazardFigure[]; look: string }
let painted: { look: string; form: string }[] = [];

afterEach(() => {
  for (const p of painted) unregister('enemy', p.look, p.form);
  painted = [];
});

/** A painter of the test's own for the look: one picture and one shape, as it would lay a living body. */
const FRAME = 'a frame of the test';
function paint(look: string): void {
  register('enemy', look, REGULAR, (it, s) => {
    s.picture(FRAME, it.x, it.y, 1, 1, 0, 0xffffff, 1);
    s.add('disc', it.x, it.y, it.size, it.size, 0, 0xffffff, 1);
  });
  painted.push({ look, form: REGULAR });
}

/**
 * A state whose only hazard is one side of a row in the phase named, the march along x to the right (`way`
 * 1) or to the left (-1), with three figures of the body of a regular of the demo, unless `figures` says
 * another list (undefined: the key absent).
 */
function made(phase: Hazard['phase'], way: 1 | -1 = 1, figures?: HazardFigure[] | null, withPainter = true): Made {
  const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]), undefined, ZOOM_NONE);
  const state = dev.state;
  const ring = state.boss?.ring;
  if (!ring) throw new Error('the demo scene has no ring');
  const body = state.enemies.find((e) => e.form === REGULAR && !e.gone);
  if (!body) throw new Error('the demo scene has no regular');
  state.hazards = [];
  const tick = state.clock.tick;
  const r = (AT.deep * ring.r) / 2;
  const along = way * (AT.front * ring.r - r);
  const listed = figures === null ? undefined : figures ?? AT.at.map((p) => ({ body: body.body, x: ring.x + along, y: ring.y + p * ring.r }));
  const live = phase !== 'tell';
  const hazard = addHazard(state, {
    ownerId: state.boss!.enemyId, owner: 'boss', attack: 'a row of the test', class: 'Hit', phase,
    shape: { kind: 'capsule', x0: ring.x + along, y0: ring.y + AT.near * ring.r, x1: ring.x + along, y1: ring.y + AT.far * ring.r, r },
    liveAt: live ? tick - 1 : tick + AT.span, endAt: phase === 'spent' ? tick : tick + AT.span * 2, once: false, own: {}, tellAt: tick - AT.span,
    mark: { kind: 'stampede', shape: shapeBox(ring.x + along - way * r, ring.y + ring.r / 2, ring.x + way * ring.r, ring.y + ring.r / 2, ring.r / 2), from: tick - AT.span },
    ...(listed ? { figures: listed } : {}),
  });
  const look = bodyLook(body.body).id;
  if (withPainter) paint(look);
  const model = new SceneModel();
  model.tick(state, []);
  return { state, model, hazard, body, figures: listed ?? [], look };
}

/** The figures of a picture: the bodies' items that wear the scene's word of a figure. */
const figuresOf = (list: readonly DrawItem[]): DrawItem[] => list.filter((o) => o.kind === 'enemy' && o.pale !== undefined);

describe('the figures of a row are laid as bodies of their look, washed (Hazard.figures; the lead\'s ruling of Dec 6, 2026, 3:19 PM MT)', () => {
  for (const phase of ['tell', 'live'] as const) {
    it(`RED FIRST: in the ${phase} each figure is ONE body's item: its look, a regular, its place, a regular's size, walking, pale; no bar, no status mark`, () => {
      const m = made(phase);
      const strength = STRENGTH;
      for (const share of SHARES) {
        const list = m.model.list(m.state, share);
        const got = figuresOf(list);
        const what = `the picture at ${share}`;
        expect(got.length, what).toBe(m.figures.length);
        expect(got.length, what).toBeGreaterThan(0);
        // In the list's order by their feet: the made figures stand in that order.
        got.forEach((o, k) => {
          const f = m.figures[k]!;
          expect([o.x, o.y], `${what}, figure ${k}`).toEqual([f.x, f.y]);
          expect([o.look, o.form], `${what}, figure ${k}`).toEqual([m.look, REGULAR]);
          expect(o.size, `${what}, figure ${k}`).toBe(m.body.radius);
          expect([o.speed, o.since, o.hitAt, o.deadAt, o.state], `${what}, figure ${k}`).toEqual([undefined, undefined, undefined, undefined, undefined]);
          expect(o.flags, `${what}, figure ${k}`).toBe(0);
          expect(o.pale, `${what}, figure ${k}`).toBe(strength);
          // Its id is no enemy's of the state (the state counts its bodies from one): no bar, no status mark and no number is laid by it.
          expect(m.state.enemies.some((e) => e.id === o.id), `${what}, figure ${k}`).toBe(false);
          expect(list.filter((p) => p.id === o.id && (p.kind === 'health' || p.kind === 'status' || p.kind === 'number')).length, `${what}, figure ${k}`).toBe(0);
        });
        expect(list.filter((o) => o.kind === 'health' || o.kind === 'status').every((o) => m.state.enemies.some((e) => e.id === o.id)), what).toBe(true);
      }
    }, TEST_MS);
  }

  it('RED FIRST: the strength of a figure is the data\'s shot_tail_alpha: over what a weapon\'s effect is held to inside a mark, and see-through still', () => {
    expect(figureStrength()).toBe(STRENGTH);
    expect(figureStrength()).toBeGreaterThan(settingNumber('effect_in_mark_alpha'));
    expect(figureStrength()).toBeLessThan(1);
  }, TEST_MS);

  it('RED FIRST: a figure faces the way of the march, the way of the hazard\'s printed mark', () => {
    for (const way of [1, -1] as const) {
      const m = made('live', way);
      const got = figuresOf(m.model.list(m.state, 0));
      expect(got.length, `the march ${way}`).toBe(m.figures.length);
      for (const o of got) expect(o.facing, `the march ${way}`).toBe(way);
    }
  }, TEST_MS);

  it('RED FIRST: the figures stand among the bodies by their feet: over the marks and the row\'s band, over a body higher up, under one lower down', () => {
    const m = made('live');
    const ring = m.state.boss!.ring!;
    // Two bodies of the demo are stood beside the row: one above every figure, one below every figure.
    const [up, down] = m.state.enemies.filter((e) => e.form === REGULAR && !e.gone);
    if (!up || !down) throw new Error('the demo scene has no two regulars');
    const x = m.figures[0]!.x;
    const lay = (e: Enemy, y: number): void => { e.pos.x = x; e.pos.y = y; e.prev.x = x; e.prev.y = y; e.vel.x = 0; e.vel.y = 0; e.act = undefined; };
    lay(up, ring.y + (AT.at[0] / 2) * ring.r);
    lay(down, ring.y + ((AT.at[2] + AT.far) / 2) * ring.r);
    m.model.tick(m.state, []);
    for (const share of SHARES) {
      const list = m.model.list(m.state, share);
      const at = figuresOf(list).map((o) => list.indexOf(o));
      const what = `the picture at ${share}`;
      expect(at.length, what).toBe(m.figures.length);
      // A mark's listings on the ground and its line; its edges are listed over the weapons' shapes, over every
      // body (mark-edges.test.ts), and are no part of this order.
      const marks = list.map((o, i) => (o.kind === 'hazard' && o.edges !== true ? i : -1)).filter((i) => i >= 0);
      expect(marks.length, what).toBeGreaterThan(0);
      expect(Math.min(...at), what).toBeGreaterThan(Math.max(...marks));
      const body = (e: Enemy): number => list.findIndex((o) => o.kind === 'enemy' && o.pale === undefined && o.id === e.id);
      expect(body(up), what).toBeGreaterThanOrEqual(0);
      expect(body(down), what).toBeGreaterThanOrEqual(0);
      expect(Math.min(...at), what).toBeGreaterThan(body(up));
      expect(Math.max(...at), what).toBeLessThan(body(down));
    }
  }, TEST_MS);

  it('where no painter answers the regular look, where the hazard is spent, where the list is empty and where the key is absent: no figure', () => {
    const none = (m: Made, what: string): void => { for (const share of SHARES) expect(figuresOf(m.model.list(m.state, share)).length, `${what}, the picture at ${share}`).toBe(0); };
    none(made('live', 1, undefined, false), 'no painter');
    none(made('spent'), 'spent');
    none(made('live', 1, []), 'an empty list');
    none(made('live', 1, null), 'no key');
  }, TEST_MS);

  it('RED FIRST, LAID: every part a painter lays for a figure is thinned to the strength; its picture stands under the plan\'s pale neutral, the two together as strong as the strength', () => {
    const m = made('live');
    const fig = figuresOf(m.model.list(m.state, 0))[0]!;
    const strength = STRENGTH;
    const pale = parseInt(settingWord('neutral_cue_inner_rgb').slice(1), 16);
    expect(strength).toBeGreaterThan(0);
    expect(strength).toBeLessThan(1);
    interface Laid { what: string; alpha: number; colour: number }
    const sinkOf = (withShape: boolean): { sink: PictureSink; laid: Laid[] } => {
      const laid: Laid[] = [];
      const sink: PictureSink = {
        add: (_shape, _x, _y, _sx, _sy, _rot, colour, alpha) => { laid.push({ what: 'shape', alpha, colour }); },
        picture: (_frame, _x, _y, _sx, _sy, _rot, tint, alpha) => { laid.push({ what: 'picture', alpha, colour: tint }); },
      };
      if (withShape) sink.shapeOf = (_frame, _x, _y, _sx, _sy, _rot, rgb, alpha) => { laid.push({ what: 'shapeOf', alpha, colour: rgb }); };
      return { sink, laid };
    };
    // A sink that can lay a frame's shape in one colour: the picture, the pale shape over it, the painter's own shape.
    let got = sinkOf(true);
    expect(layItem(fig, got.sink)).toBe(true);
    expect(got.laid.map((l) => l.what)).toEqual(['picture', 'shapeOf', 'shape']);
    const [pic, shape, own] = got.laid as [Laid, Laid, Laid];
    expect(shape.colour).toBe(pale);
    // What is seen of the two together is the strength, and the pale's part of it is the rest of the strength.
    expect(shape.alpha + pic.alpha * (1 - shape.alpha)).toBeCloseTo(strength, 12);
    expect(shape.alpha).toBeCloseTo(strength * (1 - strength), 12);
    expect(own.alpha).toBeCloseTo(strength, 12);
    // A sink that cannot: the picture alone, thinned to the strength.
    got = sinkOf(false);
    expect(layItem(fig, got.sink)).toBe(true);
    expect(got.laid.map((l) => l.what)).toEqual(['picture', 'shape']);
    expect(got.laid[0]!.alpha).toBeCloseTo(strength, 12);
    // The same item without the word is laid whole.
    got = sinkOf(true);
    expect(layItem({ ...fig, pale: undefined }, got.sink)).toBe(true);
    expect(got.laid.map((l) => [l.what, l.alpha])).toEqual([['picture', 1], ['shape', 1]]);
  }, TEST_MS);
  // A line named for every look of the kind (a dev page's stand-in of all bodies) is no pack that holds the
  // body (the lead's yes of Dec 6, 2026, 4:46 PM MT: "only where its lands pack holds the regular look").
  it('RED FIRST: a painter named for EVERY look of the kind is no painter of the body: no figure; the body\'s own line beside it gives the figures', () => {
    register('enemy', ANY, ANY, () => undefined);
    try {
      const bare = made('live', 1, undefined, false);
      expect(figuresOf(bare.model.list(bare.state, 0))).toEqual([]);
      const own = made('live');
      expect(figuresOf(own.model.list(own.state, 0)).length).toBe(own.figures.length);
    } finally {
      unregister('enemy', ANY, ANY);
    }
  }, TEST_MS);
});
