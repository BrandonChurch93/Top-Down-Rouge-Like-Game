// No source in a hold: what the field owes waits while the wave clock stands.
//  - game-plan/BALANCE-build.md l.132: "No tactical or food source is created by time spent in a fight
//    with the wave clock stopped."; l.122 (food, "One opportunity every `food_every_s` ... wave s"); l.130
//    (the breakables, by the wave clock).
//  - The lead's ruling of Dec 9, 2026, 2:16 AM MT: "a source laid while the wave clock stands is made by
//    time spent in the fight, whenever it fell due; so a prop or a food source owed from before waits and is
//    laid when the wave clock moves again."
// The sweep of Dec 9 (change E10: the schedule goes on in a hold) left every fast test of the field green:
// these hold the clause. No expected number is typed: each is a setting or computed from settings.
import { describe, expect, it, vi } from 'vitest';
import { levels, planTable, settingNumber } from '../../../src/data/index';
import { levelId, ticksOf, viewOf } from '../../../src/sim/contract/index';
import type { ClockHold } from '../../../src/sim/contract/index';
import { PROP, field } from '../../../src/sim/field/index';
import { WALLED_COURTYARD } from '../../../src/sim/field/maps';
import { planTables } from '../rider/helpers';
import { fieldFixture, tick } from './helpers';
import type { FieldFixture } from './helpers';
import { TEST_LIMIT_MS } from '../rider/ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const TWO = 1 + 1;
const COURT_HALF = settingNumber('courtyard_size_L') / TWO;
const PROP_R = settingNumber('prop_small_radius_L');
const MARGIN = settingNumber('spawn_ring_margin_L');
const EVERY = ticksOf(settingNumber('breakable_every_s'));
const FOOD = ticksOf(settingNumber('food_every_s'));
/** Every hold of the wave clock (src/sim/contract/types.ts, ClockHold): the warning, the fight, the cleared ring. */
const HOLDS: Exclude<ClockHold, 'none'>[] = ['warning', 'fight', 'cleared'];

/** The level of land 1 whose map is a Walled Courtyard (GAME-PLAN-systems.md, How the ten levels differ). */
const COURT_LEVEL: number = (() => {
  const table = planTable('GAME-PLAN-systems').tables.find((t) => t.header.includes('Map shape'))!;
  const row = table.rows.find((r) => r[table.header.indexOf('Map shape')] === WALLED_COURTYARD)!;
  return Number(row[table.header.indexOf('Level')]);
})();
/** The plan's widest window (BALANCE-feel.md l.55), by its reference size. */
const WIDEST: number = Math.max(...planTables('BALANCE-feel').find((t) => t.header.includes('Top HUD share'))!.rows.map((row) => {
  const size = /`(\d+)x(\d+)`/.exec(row[0]!)!;
  return Number(size[1]) / Number(size[2]);
}));

const owed = (f: FieldFixture): string[] | undefined => (f.state.field.own as { propOwed?: string[] }).propOwed;
/** One tick of the field's two steps with the wave clock standing: the tick moves, the wave does not. */
function stand(f: FieldFixture, n = 1): void {
  for (let i = 0; i < n; i++) {
    f.state.clock.tick += 1;
    field.collect(f.state, f.ctx);
    field.cleanUp(f.state, f.ctx);
  }
}

describe.each(HOLDS)('with the wave clock held, the hold "%s" (BALANCE-build.md l.132)', (hold) => {
  it('a prop owed from before, on a yard with no place off the screen, is not laid in the hold though a place is there; it is laid on the first tick the wave clock moves again', () => {
    const f = fieldFixture({ level: levelId({ land: levels[0]!.number, level: COURT_LEVEL }), view: viewOf(WIDEST) });
    f.state.rider.pos = { x: 0, y: 0 };
    f.state.rider.prev = { x: 0, y: 0 };
    f.state.view.x = 0;
    f.state.view.y = 0;
    const small = { w: f.state.view.w, h: f.state.view.h };
    // A window that shows the whole yard and the margin: no place off the screen, the props wait.
    const whole = (COURT_HALF + MARGIN + PROP_R) * TWO;
    f.state.view.w = whole;
    f.state.view.h = whole;
    tick(f, EVERY * TWO);
    expect(f.state.field.props).toEqual([]);
    const waiting = [...owed(f)!];
    expect(waiting.length).toBeGreaterThanOrEqual(TWO);
    // The fight: the wave clock stands, and the window is the plan's again, so there is a place off the screen.
    f.state.clock.held = hold;
    f.state.view.w = small.w;
    f.state.view.h = small.h;
    const stream = f.ctx.stream('prop.drop');
    const before = stream.draws;
    stand(f, EVERY);
    expect(f.state.field.props).toEqual([]);
    expect(owed(f)).toEqual(waiting);
    expect(stream.draws).toBe(before);
    // The fight is over: the wave clock moves, and every one that waited is laid on that tick.
    f.state.clock.held = 'none';
    tick(f);
    expect(owed(f)).toBeUndefined();
    expect(f.state.field.props.map((p) => p.kind)).toEqual(waiting);
  });

  it('a breakable that falls due on the tick the hold begins is not laid in the hold; it is laid on the first tick the wave clock moves again', () => {
    const f = fieldFixture();
    // The wave clock reaches the first breakable's time on the tick the fight holds it.
    f.state.clock.wave = EVERY;
    f.state.clock.held = hold;
    stand(f, EVERY);
    expect(f.state.field.props).toEqual([]);
    f.state.clock.held = 'none';
    tick(f);
    expect(f.state.field.props.map((p) => p.kind)).toEqual([PROP.standard]);
  });

  it('food that falls due on the tick the hold begins is not laid in the hold; it is laid on the first tick the wave clock moves again', () => {
    const f = fieldFixture();
    f.state.clock.wave = FOOD - 1;
    f.state.clock.held = hold;
    // The bed holds: the tick before its time, in or out of a hold, there is no food.
    stand(f);
    const foodProps = (): number => f.state.field.props.filter((p) => p.kind === PROP.food).length;
    f.state.clock.wave = FOOD;
    stand(f, EVERY);
    expect(foodProps()).toBe(0);
    expect(f.state.field.props).toEqual([]);
    f.state.clock.held = 'none';
    tick(f);
    expect(foodProps()).toBe(1);
  });
});
