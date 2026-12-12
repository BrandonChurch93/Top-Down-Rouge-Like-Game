// The field's own places on the walled maps (game-plan/BALANCE-build.md l.122, l.132; BALANCE-feel.md
// l.304, l.306, l.398, l.404): a breakable is laid whole inside the walls and off the screen, or waits; a
// gem, a coin and a pickup that fall outside the walls lie inside them. No expected number is typed: each
// is a setting, a number computed from settings, or a row of the plan.
import { describe, expect, it, vi } from 'vitest';
import { levels, planTable, settingNumber } from '../../../src/data/index';
import { buildData, fieldZoomChoices, levelId, solidGap, viewOf } from '../../../src/sim/contract/index';
import { LINE, PICKUP, field } from '../../../src/sim/field/index';
import { BRIDGE, OPEN_FIELD, WALLED_COURTYARD, borderInside, nearestOnBorder } from '../../../src/sim/field/maps';
import type { Walls } from '../../../src/sim/field/maps';
import { wayClear } from '../../../src/sim/field/solids';
import { BED_SEEDS } from '../integration/bed';
import { planTables } from '../rider/helpers';
import { fieldFixture, tick } from './helpers';
import type { FieldFixture } from './helpers';
import { TEST_LIMIT_MS } from '../rider/ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const TWO = 1 + 1;
const COURT_HALF = settingNumber('courtyard_size_L') / TWO;
const BRIDGE_HALF = settingNumber('bridge_width_L') / TWO;
const PROP_R = settingNumber('prop_small_radius_L');
const MARGIN = settingNumber('spawn_ring_margin_L');
const BODY = settingNumber('rider_body_radius_L');

/** The plan's map shape of each level's number (GAME-PLAN-systems.md, How the ten levels differ). */
const SHAPE_OF: ReadonlyMap<number, string> = (() => {
  const table = planTable('GAME-PLAN-systems').tables.find((t) => t.header.includes('Map shape'))!;
  return new Map(table.rows.map((row) => [Number(row[table.header.indexOf('Level')]), row[table.header.indexOf('Map shape')] as string]));
})();
const levelOf = (shape: string): number => [...SHAPE_OF].find(([, s]) => s === shape)![0];

/** The plan's windows (BALANCE-feel.md l.55, the table with the top HUD share): each one's aspect, by its reference size. */
const ASPECTS: number[] = (() => {
  const shapes = planTables('BALANCE-feel').find((t) => t.header.includes('Top HUD share'));
  if (!shapes) throw new Error('the plan has no table of the windows (BALANCE-feel.md l.55)');
  return shapes.rows.map((row) => {
    const size = /`(\d+)x(\d+)`/.exec(row[0]!)!;
    return Number(size[1]) / Number(size[2]);
  });
})();

/** The rows a ride may start its field's view at (the data's list field_zoom_start_choices), every one. */
const ROWS: readonly number[] = fieldZoomChoices(buildData());

/**
 * A fixture on a level of that shape, the camera's middle at a place, in a window of that aspect. `row`: the
 * row of the list the ride gives as its field's view (RunStart.fieldZoomStart), else the data's own start.
 */
function on(shape: string, at: { x: number; y: number }, aspect = ASPECTS[0]!, seed?: number, row?: number): FieldFixture {
  const f = fieldFixture({ level: levelId({ land: levels[0]!.number, level: levelOf(shape) }), view: viewOf(aspect), ...(row === undefined ? {} : { fieldZoomStart: row }) }, {}, seed);
  f.state.rider.pos = { ...at };
  f.state.rider.prev = { ...at };
  f.state.view.x = at.x;
  f.state.view.y = at.y;
  return f;
}

/** True when the whole prop lies out of the rectangle shown (BALANCE-feel.md l.404, logical off screen). */
const offScreen = (f: FieldFixture, p: { pos: { x: number; y: number }; radius: number }): boolean =>
  Math.abs(p.pos.x - f.state.view.x) >= f.state.view.w / TWO + p.radius || Math.abs(p.pos.y - f.state.view.y) >= f.state.view.h / TWO + p.radius;

/** Runs the wave clock for `count` standard props' time; every prop is judged on the tick it is laid. */
function lay(f: FieldFixture, count: number, judge: (p: FieldFixture['state']['field']['props'][number]) => void): number {
  const every = f.ctx.ticks(settingNumber('breakable_every_s'));
  const seen = new Set<number>();
  for (let i = 0; i < every * count; i++) {
    tick(f);
    for (const p of f.state.field.props) {
      if (seen.has(p.id)) continue;
      seen.add(p.id);
      judge(p);
    }
  }
  return seen.size;
}

const owed = (f: FieldFixture): string[] | undefined => (f.state.field.own as { propOwed?: string[] }).propOwed;

describe('the plan\'s windows are read from its own table', () => {
  it('there are windows, wider and taller than a square', () => {
    expect(ASPECTS.length).toBeGreaterThan(1);
    expect(Math.max(...ASPECTS)).toBeGreaterThan(1);
    expect(Math.min(...ASPECTS)).toBeLessThan(1);
  });
});

describe('a breakable on a Walled Courtyard is laid inside the walls and off the screen (BALANCE-build.md l.132; BALANCE-feel.md l.398, l.404)', () => {
  const corner = COURT_HALF - BODY;
  const places = [
    { name: 'at the start', at: { x: 0, y: 0 } },
    { name: 'in the corner at +x, +y', at: { x: corner, y: corner } },
    { name: 'in the corner at -x, +y', at: { x: -corner, y: corner } },
    { name: 'in the corner at -x, -y', at: { x: -corner, y: -corner } },
    { name: 'against the wall at +x', at: { x: corner, y: 0 } },
    { name: 'against the wall at -y', at: { x: 0, y: -corner } },
  ];
  for (const place of places) {
    for (const aspect of ASPECTS) {
      it(`the knight ${place.name}, a window of aspect ${aspect.toFixed(TWO)}: every prop lies whole inside the walls, whole out of the rectangle on its tick, free by the field's own word`, () => {
        const f = on(WALLED_COURTYARD, place.at, aspect);
        const laid = lay(f, settingNumber('courtyard_pillar_count'), (p) => {
          expect(Math.abs(p.pos.x) + p.radius).toBeLessThanOrEqual(COURT_HALF);
          expect(Math.abs(p.pos.y) + p.radius).toBeLessThanOrEqual(COURT_HALF);
          expect(offScreen(f, p)).toBe(true);
          expect(field.freePlace!(f.state, f.ctx, p.pos, p.radius)).toEqual(p.pos);
        });
        // The windows of the plan never show the whole yard: none waits.
        expect(laid).toBeGreaterThan(0);
        expect(owed(f)).toBeUndefined();
      });
    }
  }

  it('at every start of the field\'s view, in every window of the plan: a place drawn inside the walls and free of the pillars stands as it is drawn: at the start such a prop lies on the rectangle grown by the margin and its radius; one drawn too near a pillar lies free of it, at the way\'s clear from its edge', () => {
    // Mended on Dec 3, 2026, when the Courtyard got its eight pillars (BALANCE-feel.md l.305): until then
    // nothing stood in the yard and every place drawn inside the walls stood as drawn. It asks what it
    // asked of every place that is free, and of the others that they are free and no farther than need be.
    // RIDDEN AT EVERY ROW of field_zoom_start_choices, in every window (row O3203 of the keeper's list, found
    // by floor reader 5 on Dec 11, 2026): which places a pillar moves hangs on where the grown rectangle
    // passes the pillars, and so on the view. In the widest window at the closest row it passes none of
    // them, and a bed of that one window at the data's own start stood on the stored row.
    const tol = COURT_HALF * Number.EPSILON * TWO;
    const near = COURT_HALF * Math.sqrt(Number.EPSILON);
    for (const row of ROWS) {
      let asDrawn = 0;
      let moved = 0;
      for (const aspect of ASPECTS) {
        for (const seed of BED_SEEDS) {
          const at = `a start of ${row}, a window of aspect ${aspect.toFixed(TWO)}, seed ${seed}`;
          const f = on(WALLED_COURTYARD, { x: 0, y: 0 }, aspect, seed, row);
          const hw = f.state.view.w / TWO + MARGIN + PROP_R;
          const hh = f.state.view.h / TWO + MARGIN + PROP_R;
          // In every window of the plan, at every row, the grown rectangle lies whole inside the yard.
          expect(hw + PROP_R, at).toBeLessThan(COURT_HALF);
          expect(hh + PROP_R, at).toBeLessThan(COURT_HALF);
          // The yard's walls are solids too (./map-walls.test.ts): the pillars are the rest.
          const pillars = field.solidsNear!(f.state, f.ctx, { x: 0, y: 0 }, COURT_HALF * TWO).filter((s) => s.class !== 'wall' && s.class !== 'gate');
          expect(pillars.length, at).toBe(settingNumber('courtyard_pillar_count'));
          lay(f, settingNumber('courtyard_pillar_count'), (p) => {
            const onX = Math.abs(Math.abs(p.pos.x) - hw) <= tol && Math.abs(p.pos.y) <= hh + tol;
            const onY = Math.abs(Math.abs(p.pos.y) - hh) <= tol && Math.abs(p.pos.x) <= hw + tol;
            // Laid free of every pillar, whichever it is.
            expect(field.freePlace!(f.state, f.ctx, p.pos, p.radius), at).toEqual(p.pos);
            if (onX || onY) {
              asDrawn++;
              return;
            }
            // Not as drawn: a pillar moved it. It lies at the clear from that pillar's edge and no farther, and
            // it is whole out of the rectangle shown.
            moved++;
            const gap = Math.min(...pillars.map((s) => solidGap(s.shape, p.pos.x, p.pos.y, p.radius)));
            expect(Math.abs(gap - wayClear(f.ctx)), at).toBeLessThanOrEqual(near);
            expect(offScreen(f, p), at).toBe(true);
          });
        }
      }
      // The bed, row by row: the seeds of the bed and the plan's windows hold both at every row, a place
      // that stood and a place a pillar moved. (Should a change of the data leave none moved at a row, this
      // line says so, and the arm above is then asked nothing there.)
      expect(asDrawn, `a start of ${row}: places that stood as drawn`).toBeGreaterThan(0);
      expect(moved, `a start of ${row}: places a pillar moved`).toBeGreaterThan(0);
    }
  });

  it('a place drawn outside the walls goes to the nearest place of the same edge inside them', () => {
    const walls: Walls = { halfX: COURT_HALF, halfY: COURT_HALF };
    const f = on(WALLED_COURTYARD, { x: corner, y: corner }, Math.max(...ASPECTS));
    const hw = f.state.view.w / TWO + MARGIN + PROP_R;
    const hh = f.state.view.h / TWO + MARGIN + PROP_R;
    const open = borderInside(walls, corner, corner, hw, hh, PROP_R);
    // In the corner at +x, +y two sides of the grown rectangle have a part inside the yard: the side at -x and the side at -y.
    expect(open.length).toBe(TWO);
    for (const part of open) {
      for (const end of [{ x: part.x0, y: part.y0 }, { x: part.x1, y: part.y1 }]) {
        expect(Math.abs(end.x) + PROP_R).toBeLessThanOrEqual(COURT_HALF);
        expect(Math.abs(end.y) + PROP_R).toBeLessThanOrEqual(COURT_HALF);
      }
    }
    // A place past the wall at +x, level with the knight: its nearest legal place is on the side at -y, at the wall.
    const far = nearestOnBorder(open, corner + hw, corner)!;
    expect(far).toEqual({ x: COURT_HALF - PROP_R, y: corner - hh });
    // Every prop laid lies on one of the two parts.
    const tol = COURT_HALF * Number.EPSILON * TWO;
    const laid = lay(f, settingNumber('courtyard_pillar_count'), (p) => {
      const near = nearestOnBorder(open, p.pos.x, p.pos.y)!;
      expect(Math.abs(near.x - p.pos.x)).toBeLessThanOrEqual(tol);
      expect(Math.abs(near.y - p.pos.y)).toBeLessThanOrEqual(tol);
    });
    expect(laid).toBeGreaterThan(0);
  });

  it('a window that shows the whole yard has no place off the screen: the props wait, oldest first, draw nothing, and are laid when there is a place', () => {
    // A window grown from the plan's widest until it shows the yard and the margin on every side.
    const widest = Math.max(...ASPECTS);
    const f = on(WALLED_COURTYARD, { x: 0, y: 0 }, widest);
    const small = { w: f.state.view.w, h: f.state.view.h };
    const whole = (COURT_HALF + MARGIN + PROP_R) * TWO;
    f.state.view.w = whole;
    f.state.view.h = whole;
    const stream = f.ctx.stream('prop.drop');
    const before = stream.draws;
    const every = f.ctx.ticks(settingNumber('breakable_every_s'));
    tick(f, every * TWO);
    expect(f.state.field.props).toEqual([]);
    expect(owed(f)!.length).toBeGreaterThanOrEqual(TWO);
    // No stream was read while they waited.
    expect(stream.draws).toBe(before);
    const waiting = [...owed(f)!];
    // The window is the plan's again: there is ground off the screen, and every one that waited is laid on the next tick.
    f.state.view.w = small.w;
    f.state.view.h = small.h;
    tick(f);
    expect(stream.draws).toBeGreaterThan(before);
    expect(owed(f)).toBeUndefined();
    expect(f.state.field.props.map((p) => p.kind)).toEqual(waiting);
    for (const p of f.state.field.props) expect(offScreen(f, p)).toBe(true);
  });
});

describe('a breakable on a Bridge is laid between the rails and off the screen', () => {
  for (const side of [1, -1]) {
    for (const aspect of ASPECTS) {
      it(`the knight against the rail at ${side > 0 ? '+y' : '-y'}, a window of aspect ${aspect.toFixed(TWO)}`, () => {
        const f = on(BRIDGE, { x: COURT_HALF * TWO, y: side * (BRIDGE_HALF - BODY) }, aspect);
        const laid = lay(f, settingNumber('courtyard_pillar_count'), (p) => {
          expect(Math.abs(p.pos.y) + p.radius).toBeLessThanOrEqual(BRIDGE_HALF);
          expect(offScreen(f, p)).toBe(true);
          expect(field.freePlace!(f.state, f.ctx, p.pos, p.radius)).toEqual(p.pos);
        });
        // The Bridge has no end along x: there is always ground off the screen.
        expect(laid).toBeGreaterThan(0);
        expect(owed(f)).toBeUndefined();
      });
    }
  }
});

describe('what falls outside the walls lies inside them (BALANCE-build.md l.132, "legal on playable floor")', () => {
  const drop = (f: FieldFixture, at: { x: number; y: number }): { x: number; y: number }[] => {
    field.place(f.state, f.ctx, { kind: 'gem', pos: { ...at }, xp: settingNumber('xp_fodder') });
    field.place(f.state, f.ctx, { kind: 'coin', pos: { ...at }, gold: settingNumber('coin'), line: LINE.coin });
    field.place(f.state, f.ctx, { kind: 'pickup', pos: { ...at }, pickup: PICKUP.food, amount: settingNumber('food_heal') });
    return [f.state.field.gems[f.state.field.gems.length - 1]!.pos, f.state.field.coins[f.state.field.coins.length - 1]!.pos, f.state.field.pickups[f.state.field.pickups.length - 1]!.pos];
  };

  it('Walled Courtyard: a gem, a coin and a pickup dropped past a wall lie at the wall\'s face, level with where they fell; past a corner, in the corner', () => {
    const f = on(WALLED_COURTYARD, { x: 0, y: 0 });
    const past = COURT_HALF + BODY;
    for (const p of drop(f, { x: past, y: BODY })) expect(p).toEqual({ x: COURT_HALF, y: BODY });
    for (const p of drop(f, { x: -BODY, y: -past })) expect(p).toEqual({ x: -BODY, y: -COURT_HALF });
    for (const p of drop(f, { x: -past, y: past })) expect(p).toEqual({ x: -COURT_HALF, y: COURT_HALF });
  });

  it('Walled Courtyard: what falls inside the walls lies where it fell', () => {
    const f = on(WALLED_COURTYARD, { x: 0, y: 0 });
    const at = { x: COURT_HALF - BODY, y: -BODY };
    for (const p of drop(f, at)) expect(p).toEqual(at);
  });

  it('Bridge: past a rail it lies at the rail\'s face; along the bridge it lies where it fell, however far', () => {
    const f = on(BRIDGE, { x: 0, y: 0 });
    const far = COURT_HALF * COURT_HALF;
    for (const p of drop(f, { x: far, y: BRIDGE_HALF + BODY })) expect(p).toEqual({ x: far, y: BRIDGE_HALF });
    for (const p of drop(f, { x: -far, y: -BRIDGE_HALF - BODY })) expect(p).toEqual({ x: -far, y: -BRIDGE_HALF });
    for (const p of drop(f, { x: far, y: BODY })) expect(p).toEqual({ x: far, y: BODY });
  });

  it('a thing with a radius is held whole inside: its edge at the wall\'s face', () => {
    const f = on(WALLED_COURTYARD, { x: 0, y: 0 });
    expect(field.freePlace!(f.state, f.ctx, { x: COURT_HALF, y: 0 }, PROP_R)).toEqual({ x: COURT_HALF - PROP_R, y: 0 });
    const b = on(BRIDGE, { x: 0, y: 0 });
    expect(field.freePlace!(b.state, b.ctx, { x: COURT_HALF, y: -BRIDGE_HALF }, PROP_R)).toEqual({ x: COURT_HALF, y: -BRIDGE_HALF + PROP_R });
  });

  it('Open Field: no wall holds a thing; a place past where a wall would stand, free of the solids, stays', () => {
    const f = on(OPEN_FIELD, { x: 0, y: 0 });
    const at = { x: COURT_HALF + BODY, y: BRIDGE_HALF + BODY };
    const free = field.freePlace!(f.state, f.ctx, at, 0);
    // Free of the solids by the field's word, and no nearer the start than the walls would have let it lie.
    expect(field.freePlace!(f.state, f.ctx, free, 0)).toEqual(free);
    expect(Math.max(Math.abs(free.x) - COURT_HALF, Math.abs(free.y) - BRIDGE_HALF)).toBeGreaterThan(0);
  });
});
