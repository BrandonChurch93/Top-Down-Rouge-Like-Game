// THE FALSE FIGURES OF A LORD (row O760; the contract's key BossFight.figures, src/sim/contract/types.ts, B14:
// "a false figure of a lord. It has no collision and deals no damage ... only the scene reads it"; the plan:
// game-plan/ENEMIES-lords.md l.575 "one translucent copy", l.576 "No floor art, shadow decal, impact cue or
// sound comes from either copy", l.619 "one pale false silhouette", l.626 "no collision, targeting, sound,
// reward or mark"; written by src/sim/boss/lords/queen.ts, showFigures).
// WHAT IS HELD (src/scenes/level/row-figures.ts; model.ts; table.ts, paleBy):
//  - a fight that says figures: for each, ONE item of the kind `enemy`, the look of its body, the form of the
//    fight's own body, at its place, the size of the fight's own body, facing as the figure says, with the
//    scene's own word `pale` at the strength of a row's figure; no flag, no act, no bar, no status mark, no
//    number, and no mark on the ground of it;
//  - it stands among the bodies by its foot: after the lord's own item when it stands lower down, before it
//    when it stands higher up;
//  - only where a painter answers the look in that form by the body's own line (a pack that holds the body);
//    else nothing: the scene has no stand-in for a false figure;
//  - a fight with an empty list and a fight without the key: nothing.
// Not a test of the view: the bed is laid at a view of 1 by name (ZOOM_NONE). Every number is read from the
// data or from the made state; the lengths are the test's own, in shares of the ring's radius and in ticks.
import { afterEach, describe, expect, it } from 'vitest';
import { ZOOM_NONE } from '../../../src/sim/contract/index';
import type { BossFigure, Enemy, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { bodyLook } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { figureStrength } from '../../../src/scenes/level/row-figures';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop (a named number of its own). */
const TEST_MS = 60_000;
/** Where the made figures stand from the lord, in shares of the ring's radius: one higher up, one lower down. */
const AT = { side: 1 / 4, up: -1 / 5, down: 1 / 5, span: 30 } as const;
const SHARES = [0, 1 / 2, 1] as const;
/** The owner's word for which figure it is: the test's own (the scene reads none of it). */
const WORD = 'a copy of the test';

interface Made { state: State; model: SceneModel; lord: Enemy; figures: BossFigure[]; look: string }
let painted: { look: string; form: string }[] = [];

afterEach(() => {
  for (const p of painted) unregister('enemy', p.look, p.form);
  painted = [];
});

/** A state whose fight says two figures of the lord's own body (`figures` another list; null: the key absent). */
function made(figures?: BossFigure[] | null, withPainter = true): Made {
  const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]), undefined, ZOOM_NONE);
  const state = dev.state;
  const fight = state.boss;
  const ring = fight?.ring;
  if (!fight || !ring) throw new Error('the demo scene has no fight with a ring');
  const lord = state.enemies.find((e) => e.id === fight.enemyId);
  if (!lord) throw new Error('the demo scene has no body of the fight');
  state.hazards = [];
  const tick = state.clock.tick;
  const listed = figures === null ? undefined : figures ?? [
    { id: 1, kind: WORD, body: lord.body, x: lord.pos.x - AT.side * ring.r, y: lord.pos.y + AT.up * ring.r, facing: -1 as const, since: tick - AT.span, until: tick + AT.span },
    { id: 2, kind: WORD, body: lord.body, x: lord.pos.x + AT.side * ring.r, y: lord.pos.y + AT.down * ring.r, facing: 1 as const, since: tick - AT.span, until: tick + AT.span },
  ];
  if (listed) fight.figures = listed;
  else delete fight.figures;
  const look = bodyLook(lord.body).id;
  if (withPainter) {
    register('enemy', look, lord.form, (it, s) => { s.add('disc', it.x, it.y, it.size, it.size, 0, 0xffffff, 1); });
    painted.push({ look, form: lord.form });
  }
  const model = new SceneModel();
  model.tick(state, []);
  return { state, model, lord, figures: listed ?? [], look };
}

/** The figures of a picture: the bodies' items that wear the scene's word of a figure. */
const figuresOf = (list: readonly DrawItem[]): DrawItem[] => list.filter((o) => o.kind === 'enemy' && o.pale !== undefined);

describe('the false figures of a lord are laid as bodies of their look, washed (BossFight.figures, B14; row O760)', () => {
  it('RED FIRST: each figure is ONE body\'s item: its look, the form and the size of the fight\'s own body, its place, its facing, pale; no flag, no act, no bar, no status mark, no number', () => {
    const m = made();
    const strength = figureStrength();
    for (const share of SHARES) {
      const list = m.model.list(m.state, share);
      const got = figuresOf(list);
      const what = `the picture at ${share}`;
      expect(got.length, what).toBe(m.figures.length);
      expect(got.length, what).toBeGreaterThan(0);
      // In the list's order by their feet: the made figures stand in that order, the higher first.
      got.forEach((o, k) => {
        const f = m.figures[k]!;
        expect([o.x, o.y], `${what}, figure ${k}`).toEqual([f.x, f.y]);
        expect([o.look, o.form], `${what}, figure ${k}`).toEqual([m.look, m.lord.form]);
        expect(o.size, `${what}, figure ${k}`).toBe(m.lord.radius);
        expect(o.facing, `${what}, figure ${k}`).toBe(f.facing);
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

  it('RED FIRST: a figure lays no mark on the ground: the picture holds the same hazards and warnings with the figures as without them', () => {
    const marks = (list: readonly DrawItem[]): string[] => list.filter((o) => o.kind === 'hazard' || o.kind === 'warning').map((o) => `${o.kind}|${o.id}|${o.look}|${o.x}|${o.y}`);
    const withThem = made();
    const without = made(null);
    expect(figuresOf(withThem.model.list(withThem.state, 1)).length).toBe(withThem.figures.length);
    expect(marks(withThem.model.list(withThem.state, 1))).toEqual(marks(without.model.list(without.state, 1)));
  }, TEST_MS);

  it('RED FIRST: the figures stand among the bodies by their feet: the one higher up before the lord\'s own item, the one lower down after it', () => {
    const m = made();
    const list = m.model.list(m.state, 1);
    const own = list.findIndex((o) => o.kind === 'enemy' && o.pale === undefined && o.id === m.lord.id);
    const at = (f: BossFigure): number => list.findIndex((o) => o.kind === 'enemy' && o.pale !== undefined && o.x === f.x && o.y === f.y);
    const [up, down] = [at(m.figures[0]!), at(m.figures[1]!)];
    expect(own).toBeGreaterThanOrEqual(0);
    expect(up).toBeGreaterThanOrEqual(0);
    expect(up).toBeLessThan(own);
    expect(down).toBeGreaterThan(own);
  }, TEST_MS);

  it('where no painter answers the look in the lord\'s form, where the list is empty and where the key is absent: no figure', () => {
    // Each made and read in its turn: the first is read before the others name their painter.
    for (const make of [() => made(undefined, false), () => made([]), () => made(null)]) {
      const m = make();
      for (const share of SHARES) expect(figuresOf(m.model.list(m.state, share)).length).toBe(0);
    }
  }, TEST_MS);

  it('a painter named for EVERY look of the kind is no painter of the body: no figure', () => {
    register('enemy', ANY, ANY, () => undefined);
    try {
      const m = made(undefined, false);
      expect(figuresOf(m.model.list(m.state, 1)).length).toBe(0);
    } finally {
      unregister('enemy', ANY, ANY);
    }
  }, TEST_MS);
});
