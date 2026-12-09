// The gold cue of an elite that comes on OVER THE TOP beside a side edge (kinds.ts, RING_COMING; model.ts,
// comingWay): the lead's ruling of Dec 9, 2026, 5:46 AM MT, on the scene's trace of 35 cues over four stored
// rides (work/reports/scene_builder.md, THE CUE OF ONE OVER THE TOP), where four cues named the right edge
// for one who came over the top, and the 35th named it for one who never showed under the strip:
// "The cue reads outside by the rectangle its time is counted by already, the view less the strip; while
// none of his box is in it the way is set anew each step from the four distances to its edges, the top
// being the strips foot; once he is in it the way is kept and the time runs, as now. No rule touched ...
// A failing test first with the four cues of your trace and the 35th as cases."
// And his two cases of 7:00 AM MT, from the marks' painter's sheet (the cue's grace runs out on an elite who
// is not in the field): elite 445 of the upright phone's ride of LA1.1, seed 20261210, and elite 1513 of the
// computer's, seed 20261214; the scene made both rides anew and read them (the report, the same section).
// The cases are the five of the trace, each laid by hand in the scene's demo state as the trace found it:
// which edges he was beyond, where the rules first had him on screen, and where he went. The trace's own
// distances are said beside each (of his middle to the view's edges, in L, less than 0: outside); the test
// lays them as shares of his radius, of the strip and of the view, so that each holds in every window, and
// says before it asks that the case is the trace's (what of him is in the field, what the rules have).
// THE TIME BY HIS PLACE (the lead's YES of Dec 9, 2026, 7:56 AM MT, on the scene's read of elite 1513, whose
// cue began at step 26080 with 0.03 L of the foot of his box under the strip's foot and was done at 26104
// with his place still behind the strip: "the time counted from the first step his PLACE is in the field,
// the way still read by his box ... It is l.405 again: the marker is the plans while his centre lies
// outside; and a cue that ends on one who is still behind the strip ... tells the player nothing. A failing
// test first with 1513"; game-plan/BALANCE-feel.md l.405). So the time asked here runs from the first tick
// the rules have him and his place is in the field; 1513 stands with the foot of his box under the strip's
// foot for longer than his grace, his cue at 0, and the other cases cross the strip's foot the same way.
// No number of the game is typed: every length is one of the state's times a share of the test's.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { stepSeconds, ticksOf } from '../../../src/sim/contract/index';
import type { Enemy, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { ELITE_FORMS, RING_COMING, eliteComingS } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** Shares of the way between two ticks a picture is asked at: no number of the game. */
const SHARES = [0, 0.5] as const;
/** A strip and a zoom to try, as coming-corner.test.ts tries them: shares of the test's own. */
const STRIP_SHARE = 0.125;
const ZOOMS = [1, 1.5] as const;

const EDGES = ['left', 'right', 'up', 'down'] as const;
type Edge = (typeof EDGES)[number];
/** The way into the view through each edge. */
const INTO: Record<Edge, { dx: number; dy: number }> = { left: { dx: 1, dy: 0 }, right: { dx: -1, dy: 0 }, up: { dx: 0, dy: 1 }, down: { dx: 0, dy: -1 } };

/** A rectangle of the world, in L. */
interface Box { left: number; right: number; top: number; bottom: number }
/** The view as the rules hold it. */
function viewOf(state: State): Box {
  const v = state.view;
  return { left: v.x - v.w / 2, right: v.x + v.w / 2, top: v.y - v.h / 2, bottom: v.y + v.h / 2 };
}
/** The field: the view, less the top strip the rules hold (the rectangle the cue's time is counted by). */
function fieldOf(state: State): Box {
  const v = state.view;
  return { ...viewOf(state), top: v.y - v.h / 2 + v.base.hudTop * v.zoom };
}
/** His place is in a rectangle (game-plan/BALANCE-feel.md l.405: his centre). */
const placeIn = (b: Box, e: Enemy): boolean => e.pos.x > b.left && e.pos.x < b.right && e.pos.y > b.top && e.pos.y < b.bottom;
/** Some of his box is in a rectangle: the rules' own word for "on screen" (game-plan/BALANCE-feel.md l.404), asked of that rectangle. */
const boxIn = (b: Box, e: Enemy): boolean => e.pos.x + e.radius > b.left && e.pos.x - e.radius < b.right && e.pos.y + e.radius > b.top && e.pos.y - e.radius < b.bottom;
/** The edge of a rectangle he is nearest to coming through: the least of the four distances, of two equal the first of left, right, up, down (model.ts, comingWay). */
function nearest(b: Box, e: Enemy): Edge {
  const far: Record<Edge, number> = { left: e.pos.x - b.left, right: b.right - e.pos.x, up: e.pos.y - b.top, down: b.bottom - e.pos.y };
  let got: Edge = EDGES[0];
  for (const edge of EDGES) if (far[edge] < far[got]) got = edge;
  return got;
}

/** The lengths a case is laid by: his radius, the strip's height in the view shown, how far out the rules bring one on, the view's width. */
interface Lengths { r: number; strip: number; out: number; w: number }
/** A place: how far inside a side edge of the view his middle is, and how far under the view's own top (less than 0: outside, above). */
interface Place { side: 'left' | 'right'; inX: number; under: number }
/**
 * What the test says of a place before it asks: whether the rules have had him on screen by then, whether
 * some of his box is in the field, and, where it is said, the edge the view's own edges name there and the
 * edge the field's name.
 */
interface Leg {
  to: (l: Lengths) => Place; rules: boolean; field: boolean; view?: Edge; names?: Edge;
  /** His place is in the field there; where not said, as `field` says of his box. */
  place?: boolean;
  /** He stands there for longer than his arrival's grace before he goes on. */
  stands?: boolean;
}
interface Case {
  said: string;
  /** Where he is first seen by the scene, not yet on screen for the rules. */
  from: (l: Lengths) => Place;
  /** The side edge the view's own edges name there, where the field's name the top (the right, where not said). */
  side?: Edge;
  /** Where he goes from there, a straight leg to each; at the last he stands until his cue is done. */
  legs: Leg[];
  /** The way his cue has when some of him is first in the field, and to its end. */
  kept: Edge;
}

/** Straight down from a place into the field, clear of the strip's foot. */
const downFrom = (p: (l: Lengths) => Place): ((l: Lengths) => Place) => (l) => ({ ...p(l), under: l.strip + 3 * l.r });

// Cue 1 (ride la1-1 seed 20261202 wide, body 660): outside beyond the upper right corner, right -2.04 and
// top -1.95, the rules not yet having him; he came on over the top.
const cue1Out = (l: Lengths): Place => ({ side: 'right', inX: -l.out, under: -l.out * 0.95 });
const cue1Over = (l: Lengths): Place => ({ side: 'right', inX: 3 * l.r, under: -l.out * 0.95 });
// Cue 4 (seed 20261202 ipad, body 677): the same nearer the corner, right -0.48 and top -0.45.
const cue4Out = (l: Lengths): Place => ({ side: 'right', inX: -1.1 * l.r, under: -1.05 * l.r });
const cue4Over = (l: Lengths): Place => ({ side: 'right', inX: 3 * l.r, under: -1.05 * l.r });
// Cue 2 (seed 20261203 wide, body 3391): last outside at right -0.43 and top 0.13 (beside the strip); the
// rules first had him at right -0.38 and top 0.07, behind the strip in the upper right corner; later at top
// -0.05, above the view; first seen crossing the strip's foot at top 2.19 of a strip of 2.59, right 2.65.
const cue2Out = (l: Lengths): Place => ({ side: 'right', inX: -1.05 * l.r, under: 0.3 * l.r });
const cue2Rules = (l: Lengths): Place => ({ side: 'right', inX: -0.9 * l.r, under: 0.15 * l.r });
const cue2Above = (l: Lengths): Place => ({ side: 'right', inX: 3 * l.r, under: -0.1 * l.r });
const cue2Foot = (l: Lengths): Place => ({ side: 'right', inX: 6 * l.r, under: l.strip - 0.9 * l.r });
// Cue 3 (seed 20261202 ipad, body 675): last outside at right -0.42 and top 0.03; the rules first had him
// at right -0.33 and top 0.02; he went behind the strip to left 5.26 at top -0.09; first seen at top 2.82
// of a strip of 3.21.
const cue3Out = (l: Lengths): Place => ({ side: 'right', inX: -1.05 * l.r, under: 0.1 * l.r });
const cue3Rules = (l: Lengths): Place => ({ side: 'right', inX: -0.8 * l.r, under: 0.05 * l.r });
const cue3Far = (l: Lengths): Place => ({ side: 'left', inX: l.w * 0.3, under: -0.2 * l.r });
const cue3Foot = (l: Lengths): Place => ({ side: 'left', inX: l.w * 0.3, under: l.strip - 0.9 * l.r });
// The 35th (seed 20261202 ipad, body 675 come back): the rules first had him at right -0.38 and top -0.33,
// beyond the right and the top; he went behind the strip to the left and out past the left edge, at left
// -2.01 and top 0.68 of a strip of 3.21, none of him ever under the strip; he went down outside the left
// edge and came on through it (first seen at left -0.40, top 11.36).
const cue35Out = (l: Lengths): Place => ({ side: 'right', inX: -1.2 * l.r, under: -1.1 * l.r });
const cue35Rules = (l: Lengths): Place => ({ side: 'right', inX: -0.9 * l.r, under: -0.8 * l.r });
const cue35Behind = (l: Lengths): Place => ({ side: 'left', inX: l.w * 0.3, under: l.strip * 0.2 });
const cue35Past = (l: Lengths): Place => ({ side: 'left', inX: -Math.min(l.strip * 0.6, l.out), under: l.strip * 0.2 });
const cue35Down = (l: Lengths): Place => ({ ...cue35Past(l), under: l.strip + 3 * l.r });
const cue35On = (l: Lengths): Place => ({ side: 'left', inX: 3 * l.r, under: l.strip + 3 * l.r });

// Elite 445 (the upright phone, LA1.1 seed 20261210, a strip of 5.96): the rules first had him at right
// -0.37 and top -0.36; he went behind the strip to the left and out past the left edge; at step 42357 he
// stood at left -1.14, his place 0.39 over the strip's foot (so his box's foot under its line, beside the
// field), and at 42378 at left -1.72, 0.16 over it: there the cue's time had run out. He came on over the
// strip's foot (first seen at left 0.98, 0.41 over it).
const s445Out = (l: Lengths): Place => ({ side: 'right', inX: -1.2 * l.r, under: -1.1 * l.r });
const s445Rules = (l: Lengths): Place => ({ side: 'right', inX: -0.9 * l.r, under: -0.85 * l.r });
const s445Behind = (l: Lengths): Place => ({ side: 'left', inX: l.w * 0.3, under: l.strip * 0.2 });
const s445Beside = (l: Lengths): Place => ({ side: 'left', inX: -l.out * 0.8, under: l.strip - 0.9 * l.r });
const s445Farther = (l: Lengths): Place => ({ side: 'left', inX: -l.out, under: l.strip - 0.4 * l.r });
const s445Up = (l: Lengths): Place => ({ side: 'left', inX: -l.out, under: l.strip - 3.5 * l.r });
const s445Back = (l: Lengths): Place => ({ side: 'left', inX: 2 * l.r, under: l.strip - 2.5 * l.r });
const s445Foot = (l: Lengths): Place => ({ side: 'left', inX: 2 * l.r, under: l.strip - 0.9 * l.r });
// Elite 1513 (the computer, LA1.1 seed 20261214, a strip of 2.59): outside at left -1.14 and top 0.36,
// beside the strip; the rules first had him at left -0.34 and top 1.16, behind the strip; he roamed behind
// it, and was first seen with the foot of his box under the strip's foot (left 0.13, his place 0.40 over it).
const s1513Out = (l: Lengths): Place => ({ side: 'left', inX: -l.out * 0.95, under: l.strip * 0.15 });
const s1513Rules = (l: Lengths): Place => ({ side: 'left', inX: -0.8 * l.r, under: l.strip * 0.45 });
const s1513Roams = (l: Lengths): Place => ({ side: 'left', inX: 3 * l.r, under: l.strip * 0.3 });
const s1513Foot = (l: Lengths): Place => ({ side: 'left', inX: 0.3 * l.r, under: l.strip - 0.93 * l.r });

const CASES: Case[] = [
  { said: 'cue 1: beyond the upper right corner, then over the top', from: cue1Out, legs: [{ to: cue1Over, rules: false, field: false }, { to: downFrom(cue1Over), rules: true, field: true }], kept: 'up' },
  { said: 'cue 4: just beyond the upper right corner, then over the top', from: cue4Out, legs: [{ to: cue4Over, rules: false, field: false }, { to: downFrom(cue4Over), rules: true, field: true }], kept: 'up' },
  { said: 'cue 2: on behind the strip at the upper right corner, above the view, then under the strip\'s foot', from: cue2Out, legs: [{ to: cue2Rules, rules: true, field: false }, { to: cue2Above, rules: true, field: false }, { to: cue2Foot, rules: true, field: true, place: false }, { to: downFrom(cue2Foot), rules: true, field: true }], kept: 'up' },
  { said: 'cue 3: on behind the strip at the upper right corner, far along behind it, then under its foot', from: cue3Out, legs: [{ to: cue3Rules, rules: true, field: false }, { to: cue3Far, rules: true, field: false }, { to: cue3Foot, rules: true, field: true, place: false }, { to: downFrom(cue3Foot), rules: true, field: true }], kept: 'up' },
  { said: 'the 35th: on beyond the right and the top, behind the strip to the left and out past the left edge, down outside it, then on through it', from: cue35Out, legs: [{ to: cue35Rules, rules: true, field: false }, { to: cue35Behind, rules: true, field: false }, { to: cue35Past, rules: true, field: false, view: 'left', names: 'up' }, { to: cue35Down, rules: true, field: false, view: 'left', names: 'left' }, { to: cue35On, rules: true, field: true }], kept: 'left' },
  { said: 'elite 445: on behind the strip at the upper right corner, out past the left edge beside the field for longer than his grace, then on over the strip\'s foot', from: s445Out, legs: [{ to: s445Rules, rules: true, field: false }, { to: s445Behind, rules: true, field: false }, { to: s445Beside, rules: true, field: false, view: 'left', names: 'left' }, { to: s445Farther, rules: true, field: false, view: 'left', names: 'left', stands: true }, { to: s445Up, rules: true, field: false, names: 'up' }, { to: s445Back, rules: true, field: false, names: 'up' }, { to: s445Foot, rules: true, field: true, place: false }, { to: downFrom(s445Foot), rules: true, field: true }], kept: 'up' },
  { said: 'elite 1513: outside the left edge beside the strip, on behind it and roaming there for longer than his grace, then the foot of his box under the strip\'s foot for longer than his grace, then down into the field', from: s1513Out, side: 'left', legs: [{ to: s1513Rules, rules: true, field: false, names: 'up' }, { to: s1513Roams, rules: true, field: false, names: 'up', stands: true }, { to: s1513Foot, rules: true, field: true, place: false, stands: true }, { to: downFrom(s1513Foot), rules: true, field: true }], kept: 'up' },
];

/** The window at 1.00x with a strip, and a zoom that stands (coming-corner.test.ts, withStrip). */
function withStrip(state: State, zoom: number): void {
  const base = state.view.base;
  expect(base.hudTop).toBe(0);
  base.hudTop = base.h * STRIP_SHARE;
  state.view.zoom = zoom;
  state.view.w = base.w * zoom;
  state.view.h = base.h * zoom;
}
function pointOf(state: State, p: Place): { x: number; y: number } {
  const b = viewOf(state);
  return { x: p.side === 'right' ? b.right - p.inX : b.left + p.inX, y: b.top + p.under };
}
/** One tick as the rules run a body (coming.test.ts, walk): the tick, where it was, its first tick on screen, then its move. */
function walk(state: State, e: Enemy, dx: number, dy: number): void {
  state.clock.tick++;
  e.prev = { x: e.pos.x, y: e.pos.y };
  if (e.onScreenTick < 0 && boxIn(viewOf(state), e)) e.onScreenTick = state.clock.tick;
  e.pos = { x: e.pos.x + dx, y: e.pos.y + dy };
}
const cues = (model: SceneModel, state: State, alpha: number): DrawItem[] => copy(model.list(state, alpha).filter((o) => o.kind === 'ring' && o.look === RING_COMING));
const eliteOf = (state: State, form: string): Enemy => state.enemies.find((o) => o.form === form)!;
const angleOf = (edge: Edge): number => Math.atan2(INTO[edge].dy, INTO[edge].dx);

describe('the gold cue of an elite who comes on over the top beside a side edge', () => {
  const grace = ticksOf(eliteComingS());
  const step = settingNumber('speed_run') * settingNumber('knight_ride_speed_L_s') * stepSeconds();

  for (const c of CASES) {
    it(`${c.said}: the way is set anew by the field's edges at every tick none of his box is in the field, kept from the tick some of it is, and the time runs from the first tick his place is in it`, () => {
      for (const n of PHASE_1_WINDOWS) {
        for (const zoom of ZOOMS) {
          for (const form of ELITE_FORMS) {
            const said = `window ${n}, x${zoom}, ${form}`;
            const state = demoScene(aspectOf(n)).state;
            withStrip(state, zoom);
            const e = eliteOf(state, form);
            const v = state.view;
            const l: Lengths = { r: e.radius, strip: v.base.hudTop * v.zoom, out: settingNumber('spawn_ring_margin_L') + e.radius, w: v.w };
            const field = fieldOf(state);
            const start = pointOf(state, c.from(l));
            e.pos = { ...start };
            e.prev = { ...start };
            e.vel = { x: 0, y: 0 };
            e.onScreenTick = -1;
            // The case is the trace's: outside the view for the rules, none of his box in the field, and the
            // view's own edges name a side edge where the field's name the top.
            expect(boxIn(viewOf(state), e), said).toBe(false);
            expect(boxIn(field, e), said).toBe(false);
            expect(nearest(viewOf(state), e), said).toBe(c.side ?? 'right');
            expect(nearest(field, e), said).toBe('up');

            const model = new SceneModel();
            model.tick(state, []);
            // The rulings, kept by the test: the way of his last tick with none of his box in the field; the
            // tick the time runs from, -1 until his place is in the field and the rules have him.
            let way: Edge = nearest(field, e);
            let from = -1;
            let ended = false;
            let hidden = 0;
            const ask = (at: string): void => {
              const now = state.clock.tick;
              const inField = boxIn(field, e);
              if (from < 0) {
                if (!inField) way = nearest(field, e);
                if (placeIn(field, e) && e.onScreenTick >= 0) from = now;
                else if (e.onScreenTick >= 0) hidden++;
              }
              for (const alpha of SHARES) {
                const spent = from < 0 ? 0 : (now + alpha - from) / grace;
                const got = cues(model, state, alpha);
                if (spent >= 1) {
                  expect(got, `${said}, ${at}, tick ${now} share ${alpha}`).toEqual([]);
                  ended = true;
                  continue;
                }
                expect(got.length, `${said}, ${at}, tick ${now} share ${alpha}`).toBe(1);
                expect(got[0]!.angle, `${said}, ${at}, tick ${now} share ${alpha}: the way`).toBeCloseTo(angleOf(way), 12);
                expect(got[0]!.t, `${said}, ${at}, tick ${now} share ${alpha}: the time`).toBeCloseTo(spent, 12);
              }
            };
            ask('where he is first seen');

            c.legs.forEach((leg, i) => {
              const to = pointOf(state, leg.to(l));
              const far = Math.hypot(to.x - e.pos.x, to.y - e.pos.y);
              const ticks = Math.max(1, Math.ceil(far / step));
              const dx = (to.x - e.pos.x) / ticks;
              const dy = (to.y - e.pos.y) / ticks;
              for (let k = 0; k < ticks && !ended; k++) {
                walk(state, e, dx, dy);
                model.tick(state, []);
                ask(`leg ${i + 1}`);
              }
              // One tick standing there: the rules' own tick at the place (they ask before he moves); or
              // longer than his arrival's grace, where the case has him stand.
              for (let k = 0; k < (leg.stands ? grace + grace : 1) && !ended; k++) {
                walk(state, e, 0, 0);
                model.tick(state, []);
                ask(`the end of leg ${i + 1}`);
              }
              if (ended) return;
              // The place is the trace's: what the rules have of him there, and what of him is in the field.
              expect(e.onScreenTick >= 0, `${said}, leg ${i + 1}: the rules`).toBe(leg.rules);
              expect(boxIn(field, e), `${said}, leg ${i + 1}: the field`).toBe(leg.field);
              expect(placeIn(field, e), `${said}, leg ${i + 1}: his place`).toBe(leg.place ?? leg.field);
              if (leg.view) expect(nearest(viewOf(state), e), `${said}, leg ${i + 1}: by the view`).toBe(leg.view);
              if (leg.names) expect(nearest(field, e), `${said}, leg ${i + 1}: by the field`).toBe(leg.names);
              // Behind the strip or beside the field for longer than his arrival's grace, or with his place
              // over the strip's foot for so long (1513), his cue stands at 0.
              if (leg.view || leg.stands) { expect(from, `${said}, leg ${i + 1}`).toBe(-1); expect(hidden, `${said}, leg ${i + 1}`).toBeGreaterThan(grace); }
            });

            // He stands where he came to until his cue is done: its time whole from the tick it began.
            for (let k = 0; k <= grace && !ended; k++) {
              walk(state, e, 0, 0);
              model.tick(state, []);
              ask('standing');
            }
            expect(ended, said).toBe(true);
            expect(from, said).toBeGreaterThanOrEqual(e.onScreenTick);
            expect(way, said).toBe(c.kept);
          }
        }
      }
    });
  }
});
