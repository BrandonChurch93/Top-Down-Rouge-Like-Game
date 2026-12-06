// THE CROWD CLEARED AT A BOSS'S WARNING TURNS TO GREY ASH (the lead's row of Dec 6, 2026, 2:14 PM MT, from
// the capture builder's clip: "THE CROWD CLEARED AT THE WARNING OF A BOSS IS GONE IN ONE FRAME, NO ASH ...
// The scene keeps the picture of each cleared body 0.4 s, crumpling and fading to grey; no change of the
// sim"; the plan, game-plan/ENEMIES-bosses.md l.67: "They do not use their element deaths: each crumples and
// fades to grey ash in 0.4 s, so the clearing reads as the boss's arrival and not as a kill by the rider").
// What the rules say of it: the event fieldCleared on the tick of the clearing (src/sim/boss/index.ts,
// clearField) and, in state.departed, a record of every body taken off on that tick, with no credit.
// Before this the scene kept nothing of such a body.
// No number of the game is typed: the ash's time is the data's (field_clearing_ash_fade_s), the grey is the
// plan's neutral pale (neutral_cue_inner_rgb), every place is read from the made state, and what a part
// becomes is computed from the share the item says.
import { afterEach, describe, expect, it } from 'vitest';
import { proseNumber, settingWord } from '../../../src/data/index';
import { onScreen } from '../../../src/sim/boss/index';
import { ZOOM_NONE, buildData, fieldZoomStart, firstRideStart, ticksOf } from '../../../src/sim/contract/index';
import type { Departure, Enemy, SimEvent, State } from '../../../src/sim/contract/index';
import { ashListedTicks } from '../../../src/scenes/level/bodies';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { ELITE_FORMS, ashColour, bodyLook } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import type { PictureSink } from '../../../src/scenes/level/table';
import { register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** A test's own limit: a demo state and a list, nothing rides the loop. */
const TEST_MS = 60_000;
const DATA = buildData();
/** The view a ride starts at as the data stands: the closer view (the rule that reads the view is held there once more). */
const START = fieldZoomStart(firstRideStart(DATA), DATA);
/** How long the ash is listed: the plan's 0.4 s, read from the data. */
const ASH_TICKS = ticksOf(proseNumber('field_clearing_ash_fade_s'));
/** Where between two ticks a picture is asked. No measure of the game. */
const ALPHAS = [0, 0.5];

interface Bed { state: State; model: SceneModel }

/** A demo state at the view `zoom`, looked at once by the model. */
function bed(zoom: number): Bed {
  const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]), undefined, zoom);
  const model = new SceneModel();
  model.tick(dev.state, dev.events);
  return { state: dev.state, model };
}

/** One more tick with nothing in it: the model looks at the bodies where the test has put them. */
function look(b: Bed): void {
  b.state.clock.tick += 1;
  b.state.departed = b.state.departed.filter((d) => b.state.clock.tick <= d.tick + 1);
  b.model.tick(b.state, []);
}

const recordOf = (e: Enemy, tick: number, credit: boolean): Departure => ({ enemyId: e.id, body: e.body, form: e.form, owner: e.owner, tick, credit, helper: false, weapon: null, pos: { x: e.pos.x, y: e.pos.y } });

/**
 * The bodies `who` leave the list at the next tick, each with a record of no credit, as the field's clearing
 * takes them; `said`: the rules' event of the clearing is in the tick's events.
 */
function clear(b: Bed, who: readonly Enemy[], said = true, credit = false): void {
  const { state, model } = b;
  state.clock.tick += 1;
  const tick = state.clock.tick;
  state.enemies = state.enemies.filter((e) => !who.includes(e));
  state.departed = who.map((e) => recordOf(e, tick, credit));
  const events: SimEvent[] = said ? [{ type: 'fieldCleared', tick, left: who.filter((e) => onScreen(state, e)).length, removed: who.length }] : [];
  model.tick(state, events);
}

const itemsOf = (b: Bed, e: Enemy, alpha = 0): DrawItem[] => copy(b.model.list(b.state, alpha)).filter((it) => it.kind === 'enemy' && it.id === e.id && it.windPart !== true);
const regularOf = (b: Bed): Enemy => b.state.enemies.find((e) => !e.gone && e.owner === 'enemies' && e.form === 'regular' && onScreen(b.state, e))!;

let painted: { look: string; form: string }[] = [];
afterEach(() => {
  for (const p of painted) unregister('enemy', p.look, p.form);
  painted = [];
});

describe('a body the field\'s clearing took is kept as itself for the ash\'s time, crumpling and fading to grey (ENEMIES-bosses.md l.67)', () => {
  it('KEPT: listed at the place it left, as itself, with the share of the ash\'s time run and no death, on every picture of the ash\'s time; then no more; the record may leave the state meanwhile', () => {
    expect(ashListedTicks()).toBe(ASH_TICKS);
    expect(ASH_TICKS).toBeGreaterThan(1);
    const b = bed(ZOOM_NONE);
    const body = regularOf(b);
    const alive = itemsOf(b, body)[0]!;
    expect(alive.ash, 'a living body is no ash').toBeUndefined();
    clear(b, [body]);
    const at = b.state.clock.tick;
    let seen = 0;
    for (let k = 0; k < ASH_TICKS; k++) {
      for (const alpha of ALPHAS) {
        const items = itemsOf(b, body, alpha);
        expect(items.length, `tick ${k} of the ash, alpha ${alpha}`).toBe(1);
        const ash = items[0]!;
        expect([ash.x, ash.y, ash.size]).toEqual([body.pos.x, body.pos.y, body.radius]);
        expect([ash.look, ash.form, ash.facing]).toEqual([alive.look, alive.form, alive.facing]);
        expect(ash.ash, `tick ${k}, alpha ${alpha}: the share run`).toBeCloseTo((b.state.clock.tick + alpha - at) / ASH_TICKS, 12);
        expect(ash.ash).toBeLessThan(1);
        expect(ash.deadAt, 'no element death').toBeUndefined();
        expect(ash.speed).toBe(0);
        seen += 1;
      }
      look(b);
    }
    expect(seen).toBe(ASH_TICKS * ALPHAS.length);
    expect(b.state.departed.length, 'the record left the state long before').toBe(0);
    expect(itemsOf(b, body).length, 'the ash\'s time is over').toBe(0);
  }, TEST_MS);

  it('NOT AN ASH: a leaving with no clearing said, a kill, an elite, a body that perished at its own blast', () => {
    // No event of the clearing: a far removal, a withdrawal, a level's end.
    let b = bed(ZOOM_NONE);
    let body = regularOf(b);
    clear(b, [body], false);
    expect(itemsOf(b, body).length).toBe(0);
    // A record with the credit on the clearing's tick: a kill of the knight's, and its death is its own show.
    b = bed(ZOOM_NONE);
    body = regularOf(b);
    clear(b, [body], true, true);
    expect(itemsOf(b, body).filter((it) => it.ash !== undefined).length).toBe(0);
    // An elite is not the clearing's to take (src/sim/boss/index.ts, clearField): one that left on its tick withdrew.
    b = bed(ZOOM_NONE);
    body = regularOf(b);
    body.form = ELITE_FORMS[0]!;
    look(b);
    clear(b, [body]);
    expect(itemsOf(b, body).length).toBe(0);
    // A body that perished at its own live blast on that tick is kept for its card, not as an ash.
    b = bed(ZOOM_NONE);
    body = regularOf(b);
    b.state.clock.tick += 1;
    const tick = b.state.clock.tick;
    b.state.enemies = b.state.enemies.filter((e) => e !== body);
    const d = recordOf(body, tick, false);
    (d as Departure & { blast?: { strikeUntil: number; recoverUntil: number } }).blast = { strikeUntil: tick + ASH_TICKS, recoverUntil: tick + ASH_TICKS + ASH_TICKS };
    b.state.departed = [d];
    b.model.tick(b.state, [{ type: 'fieldCleared', tick, left: 0, removed: 0 }]);
    expect(itemsOf(b, body).filter((it) => it.ash !== undefined).length).toBe(0);
  }, TEST_MS);

  for (const zoom of [...new Set([ZOOM_NONE, START])]) {
    it(`ON THE SCREEN ALONE, at a view of ${zoom}: of bodies laid about the window's four edges, each a little inside it or a little outside, an ash is kept of exactly those the rules call on the screen`, () => {
      const b = bed(zoom);
      const { state } = b;
      const v = state.view;
      const crowd = state.enemies.filter((e) => !e.gone && e.owner === 'enemies' && e.form === 'regular');
      expect(crowd.length, 'the demo crowd holds bodies for the four edges, inside and outside').toBeGreaterThanOrEqual(8);
      // Each of the first eight: at an edge's middle, its body's breadth inside the line the rules draw or as far outside it.
      const sides: readonly (readonly [number, number])[] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      const put = crowd.slice(0, sides.length + sides.length);
      put.forEach((e, k) => {
        const [sx, sy] = sides[k % sides.length]!;
        const inside = k < sides.length;
        const far = (half: number): number => half + (inside ? 0 : e.radius + e.radius);
        e.pos = { x: v.x + sx * far(v.w / 2), y: v.y + sy * far(v.h / 2) };
        e.prev = { x: e.pos.x, y: e.pos.y };
      });
      look(b);
      const on = put.map((e) => onScreen(state, e));
      expect(on.filter(Boolean).length, 'four on the screen').toBe(sides.length);
      expect(on.filter((o) => !o).length, 'four off it').toBe(sides.length);
      clear(b, put);
      // Every one of them is looked for in the model's kept ashes (the picture's own cull is wider than the rules' screen).
      const kept = b.model.ashes().map((a) => a.id);
      put.forEach((e, k) => expect(kept.includes(e.id), `body ${k} (${on[k] ? 'on' : 'off'} the screen)`).toBe(on[k]));
      // And those on the screen are in the picture.
      put.forEach((e, k) => { if (on[k]) expect(itemsOf(b, e).length, `body ${k} in the picture`).toBe(1); });
    }, TEST_MS);
  }

  it('LAID: all that a painter lays for the ash is crumpled to its foot and thinned by the share run, and its picture turns to the plan\'s neutral grey under a shape of that grey; a stand-in the same', () => {
    const b = bed(ZOOM_NONE);
    const body = regularOf(b);
    const look0 = bodyLook(body.body).id;
    // A painter of the test's own: one picture over the body's foot and one shape, as it would lay a living body.
    const FRAME = 'a frame of the test';
    const lift = body.radius;
    register('enemy', look0, body.form, (it, s) => {
      s.picture(FRAME, it.x, it.y - lift, 1, 1, 0, 0xffffff, 1);
      s.add('disc', it.x, it.y - lift, body.radius, body.radius, 0, 0xffffff, 1);
    });
    painted.push({ look: look0, form: body.form });
    clear(b, [body]);
    look(b);
    const ash = itemsOf(b, body)[0]!;
    const share = ash.ash!;
    expect(share).toBeGreaterThan(0);
    const left = 1 - share;
    const grey = ashColour();
    expect(grey).toBe(parseInt(settingWord('neutral_cue_inner_rgb').slice(1), 16));
    interface Laid { what: string; y: number; sy: number; alpha: number; colour: number }
    const sinkOf = (withShape: boolean): { sink: PictureSink; laid: Laid[] } => {
      const laid: Laid[] = [];
      const sink: PictureSink = {
        add: (_shape, _x, y, _sx, sy, _rot, colour, alpha) => { laid.push({ what: 'shape', y, sy, alpha, colour }); },
        picture: (_frame, _x, y, _sx, sy, _rot, tint, alpha) => { laid.push({ what: 'picture', y, sy, alpha, colour: tint }); },
      };
      if (withShape) sink.shapeOf = (_frame, _x, y, _sx, sy, _rot, rgb, alpha) => { laid.push({ what: 'shapeOf', y, sy, alpha, colour: rgb }); };
      return { sink, laid };
    };
    // A sink that can lay a frame's shape in one colour: the picture, the grey shape over it, the painter's own shape.
    let got = sinkOf(true);
    expect(layItem(ash, got.sink)).toBe(true);
    expect(got.laid.map((l) => l.what)).toEqual(['picture', 'shapeOf', 'shape']);
    for (const l of got.laid) {
      expect(l.y, `${l.what}: drawn down to the foot`).toBeCloseTo(ash.y - lift * left, 12);
      expect(l.sy, `${l.what}: crumpled`).toBeCloseTo((l.what === 'shape' ? body.radius : 1) * left, 12);
    }
    const [pic, shape, own] = got.laid as [Laid, Laid, Laid];
    expect(shape.colour).toBe(grey);
    expect(shape.alpha, 'the grey\'s share of what is left').toBeCloseTo(left * share, 12);
    // What is seen of the two together is what is left, and the grey's part of it is the share run.
    expect(shape.alpha + pic.alpha * (1 - shape.alpha)).toBeCloseTo(left, 12);
    expect(own.alpha).toBeCloseTo(left, 12);
    // A sink that cannot: the picture alone, thinned by what is left.
    got = sinkOf(false);
    expect(layItem(ash, got.sink)).toBe(true);
    expect(got.laid.map((l) => l.what)).toEqual(['picture', 'shape']);
    expect(got.laid[0]!.alpha).toBeCloseTo(left, 12);
    // A stand-in (no painter): every part it lays is no stronger than what is left, and none lies over where the body stood whole.
    unregister('enemy', look0, body.form);
    painted = [];
    const whole = sinkOf(false);
    layItem({ ...ash, ash: undefined }, whole.sink);
    got = sinkOf(false);
    expect(layItem(ash, got.sink)).toBe(false);
    expect(got.laid.length).toBe(whole.laid.length);
    expect(got.laid.length).toBeGreaterThan(0);
    got.laid.forEach((l, k) => {
      const w = whole.laid[k]!;
      expect(l.alpha, `stand-in part ${k}: thinned`).toBeCloseTo(w.alpha * left, 12);
      expect(l.sy, `stand-in part ${k}: crumpled`).toBeCloseTo(w.sy * left, 12);
      expect(l.y, `stand-in part ${k}: drawn to the foot`).toBeCloseTo(ash.y + (w.y - ash.y) * left, 12);
    });
  }, TEST_MS);
});
