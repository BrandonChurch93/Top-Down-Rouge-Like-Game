// The schedules of the wave clock, held clause by clause: the breakables, the food opportunity, the marks.
//  - game-plan/BALANCE-build.md l.122: food, "One opportunity every `food_every_s` ... wave s"; "mark the
//    next eligible regular in stable order"; "the first legal location"; the wait of
//    `food_carrier_fallback_s`.
//  - l.130: "eligible non-food carriers": a natural, payout-eligible ordinary regular; one standard prop every
//    `breakable_every_s`.
//  - l.132: the limits count "reserved+loose"; "Breakables exist only while legal on playable floor;
//    placements and fallback use the feel sheet".
//  - game-plan/BALANCE-feel.md l.398 (an enemy's spawn, taken for a breakable by the field's pick at
//    placeProp: "strictly inside the map walls at legally off-camera locations ...; if a spawn arc has no
//    legally off-camera spot inside the walls on a given tick, that spawn shifts ... or defers") and l.404
//    (nothing appears in sight from nothing).
// Found by the sweep of Dec 9, 2026, of the schedules (98 changes of src/sim/field/index.ts): with a gone
// body let carry, with half the bearings drawn, with a prop pushed off a solid by the shortest way, with a
// prop laid in sight on a walled map, with a newer prop laid before an older that waits, with the waiting
// ones tried newest first, with the mark kept after its fallback, with a waiting mark left out of the count
// and with the schedules run in every phase, every test was green. These hold each clause.
// No number of the game is typed: every length and time is a setting's, a sum of settings or the level's own.
import { describe, expect, it, vi } from 'vitest';
import { levels, planTable, settingNumber } from '../../../src/data/index';
import { buildData, fieldZoomChoices, levelId, solidGap, ticksOf, viewOf } from '../../../src/sim/contract/index';
import type { Enemy, LevelId, RunPhase, SolidShape, Vec } from '../../../src/sim/contract/index';
import { PICKUP, PROP, field } from '../../../src/sim/field/index';
import { OPEN_FIELD, WALLED_COURTYARD } from '../../../src/sim/field/maps';
import { solidsNear, wayClear } from '../../../src/sim/field/solids';
import { body, planTables } from '../rider/helpers';
import { fieldFixture, tick } from './helpers';
import type { FieldFixture } from './helpers';
import { RIDE_LIMIT_MS } from '../rider/ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts): one of
// these walks the field's two steps through a whole level's length.
vi.setConfig({ testTimeout: RIDE_LIMIT_MS });

const TWO = 1 + 1;
const PROP_R = settingNumber('prop_small_radius_L');
const MARGIN = settingNumber('spawn_ring_margin_L');
const EVERY = ticksOf(settingNumber('breakable_every_s'));
const FOOD = ticksOf(settingNumber('food_every_s'));
const WAIT = ticksOf(settingNumber('food_carrier_fallback_s'));
const CAP = settingNumber('food_field_cap');
const never = Number.MAX_SAFE_INTEGER;
/** A hair of a length: what the arithmetic of a place may be off by. */
const hair = (size: number): number => Math.sqrt(Number.EPSILON) * Math.max(1, Math.abs(size));

/** The plan's levels and their map shapes (GAME-PLAN-systems.md, How the ten levels differ). */
const LEVEL_OF = (shape: string): number => {
  const table = planTable('GAME-PLAN-systems').tables.find((t) => t.header.includes('Map shape'))!;
  const row = table.rows.find((r) => r[table.header.indexOf('Map shape')] === shape)!;
  return Number(row[table.header.indexOf('Level')]);
};
const LAND = levels[0]!.number;
const OPEN_LEVEL = levelId({ land: LAND, level: LEVEL_OF(OPEN_FIELD) });
const COURT_LEVEL = levelId({ land: LAND, level: LEVEL_OF(WALLED_COURTYARD) });
/** The plan's widest window (BALANCE-feel.md l.55), by its reference size. */
const WIDEST: number = Math.max(...planTables('BALANCE-feel').find((t) => t.header.includes('Top HUD share'))!.rows.map((row) => {
  const size = /`(\d+)x(\d+)`/.exec(row[0]!)!;
  return Number(size[1]) / Number(size[2]);
}));
/** The rows a ride may start its field's view at (the data's list field_zoom_start_choices), every one. */
const ROWS: readonly number[] = fieldZoomChoices(buildData());
/** The seeds tried for a bed, in order: the test's own count, no number of the game. */
const SEEDS_TRIED = 16;
const FIRST_SEED = 1;

interface Own { propOwed?: string[]; foodMarkUntil: number; foodCarriers: number[]; carriers: Record<string, string> }
const own = (f: FieldFixture): Own => f.state.field.own as unknown as Own;
const foodProps = (f: FieldFixture): number => f.state.field.props.filter((p) => p.kind === PROP.food).length;
const kinds = (f: FieldFixture): string[] => f.state.field.props.map((p) => p.kind);
/** A place out of the knight's reach and out of the view: past the window itself (view.base). */
const farPlace = (f: FieldFixture): Vec => ({ x: f.state.view.base.w, y: f.state.view.base.h });
const comes = (f: FieldFixture, over: Partial<Enemy> = {}): Enemy => body(f, farPlace(f).x, farPlace(f).y, over);
/** How far past the edge of the rectangle shown a place lies: under 0 inside it. */
function past(f: FieldFixture, p: Vec): number {
  const v = f.state.view;
  return Math.max(Math.abs(p.x - v.x) - v.w / TWO, Math.abs(p.y - v.y) - v.h / TWO);
}
/** A fixture read for the data's own lengths alone. */
const ONE = fieldFixture();
const circle = (at: Vec, r: number): SolidShape => ({ kind: 'circle', x: at.x, y: at.y, r });
const raise = (f: FieldFixture, shape: SolidShape): number => field.raise(f.state, f.ctx, { shape, until: never, owner: 'enemies' });

describe('who may carry (BALANCE-build.md l.122, l.130)', () => {
  it('a regular that is gone on the tick it came takes no food mark: the mark still waits, and the next that comes takes it', () => {
    const f = fieldFixture();
    f.state.clock.wave = FOOD + FOOD - 1;
    tick(f);
    expect(own(f).foodMarkUntil).toBeGreaterThanOrEqual(0);
    const lost = comes(f);
    lost.gone = true;
    tick(f);
    expect(own(f).foodCarriers).toEqual([]);
    expect(own(f).foodMarkUntil).toBeGreaterThanOrEqual(0);
    const carrier = comes(f);
    tick(f);
    expect(own(f).foodCarriers).toEqual([carrier.id]);
    expect(own(f).foodMarkUntil).toBeLessThan(0);
  });

  it('a regular that is gone on the tick it came is not drawn for a tactical item; one that lives is', () => {
    const f = fieldFixture();
    const stream = f.ctx.stream('prop.drop');
    tick(f);
    const before = stream.draws;
    const lost = comes(f);
    lost.gone = true;
    tick(f);
    expect(stream.draws).toBe(before);
    expect(own(f).carriers).toEqual({});
    comes(f);
    tick(f);
    expect(stream.draws).toBeGreaterThan(before);
  });
});

describe('where a breakable is laid (BALANCE-build.md l.122, l.132; BALANCE-feel.md l.398, l.404)', () => {
  it('over a level\'s length the breakables come on every side of the rectangle shown: left and right of it, above and below', () => {
    const f = fieldFixture({ level: OPEN_LEVEL });
    const length = ticksOf(f.ctx.data.level(f.state.meta.start.level).lengthS);
    tick(f, length);
    const v = f.state.view;
    expect(f.state.field.props.length).toBeGreaterThanOrEqual(Math.floor(length / EVERY));
    const xs = new Set(f.state.field.props.map((p) => Math.sign(p.pos.x - v.x)));
    const ys = new Set(f.state.field.props.map((p) => Math.sign(p.pos.y - v.y)));
    expect(xs.has(1) && xs.has(-1), `left and right: ${[...xs].join(' ')}`).toBe(true);
    expect(ys.has(1) && ys.has(-1), `above and below: ${[...ys].join(' ')}`).toBe(true);
  });

  /**
   * The first breakable of a level on a seed, laid with nothing in its way, and the fixture it was laid on.
   * Null where one of the level's own solids stands within `reach` of the place: that seed is no bed.
   */
  function firstLaid(level: LevelId, seed: number, reach: number, view?: ReturnType<typeof viewOf>, row?: number): { f: FieldFixture; at: Vec } | null {
    const f = fieldFixture({ level, ...(view === undefined ? {} : { view }), ...(row === undefined ? {} : { fieldZoomStart: row }) }, {}, seed);
    tick(f, EVERY);
    const p = f.state.field.props[0];
    if (p === undefined) return null;
    if (solidsNear(f.state, f.ctx, p.pos, reach).some((s) => s.class !== 'wall' && s.class !== 'gate')) return null;
    return { f, at: { x: p.pos.x, y: p.pos.y } };
  }

  it('on the open field a breakable whose place a solid has goes on along its bearing to the solid\'s far side, never nearer the rectangle shown, and free of the solid by the knight\'s way', () => {
    let beds = 0;
    for (let seed = FIRST_SEED; seed < FIRST_SEED + SEEDS_TRIED; seed++) {
      // No solid of the level within the whole way of the prop past the solid laid here.
      const twin = firstLaid(OPEN_LEVEL, seed, (PROP_R + PROP_R + wayClear(ONE.ctx)) * TWO);
      if (twin === null) continue;
      beds += 1;
      const v = twin.f.state.view;
      const len = Math.sqrt((twin.at.x - v.x) * (twin.at.x - v.x) + (twin.at.y - v.y) * (twin.at.y - v.y));
      const way = { x: (twin.at.x - v.x) / len, y: (twin.at.y - v.y) / len };
      // The same level on the same seed, with a solid of a small prop's size laid a little past the place on
      // its bearing: the shortest way out of it leads back, toward the rectangle shown.
      const f = fieldFixture({ level: OPEN_LEVEL }, {}, seed);
      const shape = circle({ x: twin.at.x + way.x * PROP_R / TWO, y: twin.at.y + way.y * PROP_R / TWO }, PROP_R);
      raise(f, shape);
      tick(f, EVERY);
      expect(f.state.field.props, `seed ${seed}`).toHaveLength(1);
      const p = f.state.field.props[0]!;
      // The bed: the place drawn lies in the solid.
      expect(solidGap(shape, twin.at.x, twin.at.y, PROP_R + wayClear(f.ctx)), `seed ${seed}: the bed`).toBeLessThan(0);
      // Free of the solid by the knight's way.
      expect(solidGap(shape, p.pos.x, p.pos.y, PROP_R + wayClear(f.ctx)), `seed ${seed}: free of the solid`).toBeGreaterThanOrEqual(-hair(len));
      // On its bearing still, and past the solid.
      const side = (p.pos.x - v.x) * way.y - (p.pos.y - v.y) * way.x;
      expect(Math.abs(side), `seed ${seed}: off its bearing by ${side}`).toBeLessThanOrEqual(hair(len));
      expect((p.pos.x - shape.x) * way.x + (p.pos.y - shape.y) * way.y, `seed ${seed}: past the solid`).toBeGreaterThan(0);
      // Never nearer: out of the rectangle by the margin and its own radius, or more.
      expect(past(f, p.pos), `seed ${seed}: past the edge`).toBeGreaterThanOrEqual(MARGIN + PROP_R - hair(len));
      expect(past(f, p.pos), `seed ${seed}: never nearer`).toBeGreaterThanOrEqual(past(twin.f, twin.at) - hair(len));
    }
    expect(beds).toBeGreaterThan(1);
  });

  /**
   * A walled yard on a seed whose first breakables stand beside the rectangle shown (not past a corner of
   * it), with a solid laid just past the first one's place, so that the solid pushes that prop back until
   * its edge is in sight: by half its radius. `row`: the row of the list the ride gives as its field's view
   * (RunStart.fieldZoomStart).
   */
  function yardBed(seed: number, row: number): { f: FieldFixture; barrier: number; at: Vec; twin: FieldFixture } | null {
    const view = viewOf(WIDEST);
    // No solid of the level within the solid laid here and the prop's way out of it.
    const twin = firstLaid(COURT_LEVEL, seed, (MARGIN + PROP_R + PROP_R + wayClear(ONE.ctx)) * TWO, view, row);
    if (twin === null) return null;
    const v = twin.f.state.view;
    const dx = Math.abs(twin.at.x - v.x) - v.w / TWO;
    const dy = Math.abs(twin.at.y - v.y) - v.h / TWO;
    // Beside the rectangle: past one edge of it and within the other two.
    if (dx > 0 === dy > 0) return null;
    const out = dx > 0 ? { x: Math.sign(twin.at.x - v.x), y: 0 } : { x: 0, y: Math.sign(twin.at.y - v.y) };
    const f = fieldFixture({ level: COURT_LEVEL, view, fieldZoomStart: row }, {}, seed);
    // The solid's radius is the margin and the prop's own: its push is then MARGIN + PROP_R / 2 back, which
    // leaves the prop's centre out of the rectangle and its edge in it.
    const r = MARGIN + PROP_R;
    const beyond = PROP_R + PROP_R / TWO + wayClear(f.ctx);
    const barrier = raise(f, circle({ x: twin.at.x + out.x * beyond, y: twin.at.y + out.y * beyond }, r));
    return { f, barrier, at: twin.at, twin: twin.f };
  }

  // RIDDEN AT EVERY ROW of field_zoom_start_choices (row O3209 of the keeper's list, found by floor reader 5 on
  // Dec 11, 2026). Every try of one that waits draws its bearing anew (src/sim/field/index.ts, owedProps and
  // placeProp), and a place drawn beside one of the yard's own pillars is moved by it; where that moves it
  // into sight it waits again, and the ones behind it with it. At the wider rows the grown rectangle passes
  // the pillars so, and a bed that asked every one laid on the first tick stood on the stored row. What the
  // rule says at every row: tick by tick the ones laid are the oldest of those that waited, in their order,
  // and the rest wait in theirs; none is laid in sight; all are laid before the next standard prop is due.
  it('on a walled yard, at every start of the field\'s view, a breakable that a solid moves into sight is not laid: it waits, the ones due after it wait behind it with no draw, and when the place is free they are laid oldest first, tick by tick, none in sight, all before the next is due', () => {
    for (const row of ROWS) {
      let beds = 0;
      let atOnce = 0;
      for (let seed = FIRST_SEED; seed < FIRST_SEED + SEEDS_TRIED; seed++) {
        const bed = yardBed(seed, row);
        if (bed === null) continue;
        beds += 1;
        const at = `a start of ${row}, seed ${seed}`;
        const { f, twin } = bed;
        const stream = f.ctx.stream('prop.drop');
        // The first food opportunity: with it the breakables of all the time before are due on one tick, and
        // then the food, a food prop.
        const due = Math.floor(FOOD / EVERY);
        expect(due, 'the bed: more than one standard prop is due before the first food').toBeGreaterThan(1);
        twin.state.field.props = [];
        (twin.state.field.own as unknown as { propNext: number }).propNext = 1;
        twin.state.clock.wave = FOOD - 1;
        f.state.clock.wave = FOOD - 1;
        const before = stream.draws;
        tick(f);
        // The first is drawn (one draw, its bearing), moved into sight by the solid, and not laid; no other is drawn.
        expect(f.state.field.props, `${at}: laid in sight at ${JSON.stringify(f.state.field.props.map((p) => p.pos))}`).toEqual([]);
        expect(stream.draws - before, `${at}: the draws of the tick`).toBe(1);
        const waiting = [...Array.from({ length: due }, () => PROP.standard as string), PROP.food];
        expect(own(f).propOwed, at).toEqual(waiting);
        // The solid is gone: from the next tick of the wave clock on, the ones that waited are laid, oldest
        // first, each with its whole body out of the rectangle shown on the tick it is laid.
        expect(field.lower(f.state, f.ctx, bed.barrier)).toBe(true);
        // The ticks until the next standard prop falls due: the ones that waited are all laid by then.
        const room = (due + 1) * EVERY - f.state.clock.wave;
        expect(room, `${at}: the bed, ticks before the next prop is due`).toBeGreaterThan(1);
        let ticks = 0;
        let seen = 0;
        while (own(f).propOwed !== undefined && ticks < room - 1) {
          tick(f);
          ticks += 1;
          // Oldest first, none passed over: the ones laid and the ones that wait are the list, in its order.
          expect([...kinds(f), ...(own(f).propOwed ?? [])], `${at}, tick ${ticks} after the solid went`).toEqual(waiting);
          // None in sight on the tick it is laid (nothing of the fixture moves the rectangle shown).
          for (const p of f.state.field.props.slice(seen)) expect(past(f, p.pos), `${at}, tick ${ticks} after the solid went`).toBeGreaterThan(p.radius);
          seen = f.state.field.props.length;
        }
        expect(own(f).propOwed, `${at}: after ${ticks} ticks of ${room - 1}`).toBeUndefined();
        expect(kinds(f), at).toEqual(waiting);
        for (const p of f.state.field.props) expect(past(f, p.pos), at).toBeGreaterThan(p.radius);
        if (ticks === 1) atOnce += 1;
      }
      // The bed, row by row: more than one seed is a bed, and on one of them at least every one that waited
      // is laid on the first tick the place is free.
      expect(beds, `a start of ${row}: beds`).toBeGreaterThan(1);
      expect(atOnce, `a start of ${row}: beds where all are laid on the first tick`).toBeGreaterThan(0);
    }
  });
});

describe('the food mark and its fallback (BALANCE-build.md l.122, l.132)', () => {
  it('the fallback is made once: one food prop after food_carrier_fallback_s, none on the ticks after, and one who comes then takes no food mark', () => {
    const f = fieldFixture();
    f.state.clock.wave = FOOD + FOOD - 1;
    tick(f);
    const first = foodProps(f);
    tick(f, WAIT);
    expect(foodProps(f)).toBe(first + 1);
    expect(own(f).foodMarkUntil).toBeLessThan(0);
    comes(f);
    tick(f, WAIT);
    expect(foodProps(f)).toBe(first + 1);
    expect(own(f).foodCarriers).toEqual([]);
  });

  it('a mark that waits is counted to the limit ("reserved+loose"): with a food prop, the waiting mark and loose food to the limit, the next opportunity is skipped', () => {
    const f = fieldFixture();
    // The first opportunity, a food prop; the second, a mark that waits.
    f.state.clock.wave = FOOD + FOOD - 1;
    tick(f);
    expect(foodProps(f)).toBe(1);
    expect(own(f).foodMarkUntil).toBeGreaterThanOrEqual(0);
    // Loose food, out of his touch, until the prop, the mark and the loose make the limit.
    const reach = f.state.view.base.w;
    for (let i = 0; i < CAP - TWO; i++) {
      field.place(f.state, f.ctx, { kind: 'pickup', pos: { x: reach * (i + TWO), y: reach }, pickup: PICKUP.food, amount: settingNumber('food_heal') });
    }
    expect(f.state.field.pickups.filter((p) => p.kind === PICKUP.food)).toHaveLength(CAP - TWO);
    // The third opportunity, a food prop of its own, falls due with the limit full: it is skipped. On the
    // same tick the mark's wait is over and its fallback is laid: one food prop more, not two.
    f.state.clock.wave = FOOD + FOOD + FOOD - 1;
    tick(f);
    expect(foodProps(f)).toBe(TWO);
    expect(own(f).foodMarkUntil).toBeLessThan(0);
  });
});

describe('the schedules stand when the run is not live (the field\'s clean-up, step 15)', () => {
  /** Every phase of a run but the live one (src/sim/contract/types.ts, RunPhase). */
  const NOT_LIVE: Exclude<RunPhase, 'live'>[] = ['settling', 'victory', 'defeat', 'ended'];

  it.each(NOT_LIVE)('in the phase "%s" no breakable and no food is laid, no body is marked or drawn for, and nothing is owed for later', (phase) => {
    const f = fieldFixture();
    const stream = f.ctx.stream('prop.drop');
    // A mark that waits, as the run ends.
    f.state.clock.wave = FOOD + FOOD - 1;
    tick(f);
    expect(own(f).foodMarkUntil).toBeGreaterThanOrEqual(0);
    const laid = f.state.field.props.length;
    const before = stream.draws;
    f.state.run.phase = phase;
    comes(f);
    // Past the mark's wait, the next breakable and the next food opportunity.
    tick(f, FOOD);
    expect(f.state.field.props).toHaveLength(laid);
    expect(stream.draws).toBe(before);
    expect(own(f).foodCarriers).toEqual([]);
    expect(own(f).carriers).toEqual({});
    expect(own(f).propOwed).toBeUndefined();
  });
});
