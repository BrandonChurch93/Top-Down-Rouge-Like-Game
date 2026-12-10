// The shared ground of the weapons' tests: a fixture with the real weapons module and a stand-in of the
// enemies' damage (the stub deals nothing), still targets, a run of step 7 alone, and the rows of the plan's
// check (game-plan/model/check_weapons.py, kept in the data beside each weapon). No number of the game is
// typed here: every expected number is read from the data or from the plan's own check files.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fusions, settings, weapons as weaponRows } from '../../../src/data/index';
import { ZOOM_NONE, buildData, fieldZoomChoices, fieldZoomStart, firstRideStart, makeFixture, noteDeparture, stepSeconds, stubEnemies } from '../../../src/sim/contract/index';
import type { EnemiesModule, Enemy, EnemyHit, Fixture, FixtureOptions, Slot, Vec } from '../../../src/sim/contract/index';
import { wayForward } from '../../../src/sim/weapons/frame';
import { weapons } from '../../../src/sim/weapons/index';

export const ROOT = join(import.meta.dirname, '..', '..', '..');
export const readPlan = (rel: string) => readFileSync(join(ROOT, 'game-plan', rel), 'utf8');

export interface Landed extends EnemyHit { tick: number }

export interface WeaponFixture extends Fixture {
  /** Every hit sent to the enemies' damage, in order. */
  hits: Landed[];
  slot: Slot;
}

/** The enemies' damage for a test: health falls by the amount, bounded by what is left; a kill marks the body gone. */
export function testEnemies(hits: Landed[]): EnemiesModule {
  return {
    ...stubEnemies,
    // As the real boss module puts its bodies on the field (src/sim/boss/index.ts, spawnBoss): a giant and a
    // boss are the boss module's own (owner 'boss'), which is how the weapons know a body counted by steps.
    spawn(state, ctx, request) {
      const e = stubEnemies.spawn(state, ctx, request);
      if (request.form === 'giant' || request.form === 'boss') e.owner = 'boss';
      return e;
    },
    damage(state, _ctx, hit) {
      hits.push({ ...hit, tick: state.clock.tick });
      const e = state.enemies.find((b) => b.id === hit.enemyId);
      if (!e || e.gone) return { dealt: 0, killed: false };
      const dealt = Math.min(e.hp, hit.amount);
      e.hp -= dealt;
      if (e.hp <= 0) {
        // As the real enemies do (the contract's revision 1): the death is noted in state.departed.
        e.gone = true;
        noteDeparture(state, e, true, hit.weapon);
      }
      return { dealt, killed: e.gone };
    },
  };
}

export type Form = 'base' | 'evolved' | 'fusion';

/**
 * THE VIEW A BED STANDS ON, BY NAME (the lead's rule of Dec 5, 2026, 7:55 PM MT: "before the datas start value
 * moves, every test holds at field_zoom_start 0.75 AND at 1.00 ... (ii) A test that is not about the view lays
 * its bed at a view of 1 BY NAME, so that it says which view it stands on"): the window itself, the contract's
 * ZOOM_NONE, given to the start as RunStart.fieldZoomStart. A unit and a row of field_zoom_start_choices, no
 * number of the game. A test that IS about the view gives its own (`dataView`, `closerViews`).
 */
export const BED_VIEW = ZOOM_NONE;

/** The view the data starts a ride at that gives none (the setting field_zoom_start, by the contract's one reader). */
export const dataView = (): number => fieldZoomStart(firstRideStart(), buildData());

/** The closer views a ride may start at: the rows of field_zoom_start_choices under the window itself, in the list's order. */
export const closerViews = (): number[] => fieldZoomChoices(buildData()).filter((z) => z < ZOOM_NONE);

/**
 * A run at tick 0 that carries `weapon` alone at a rank and a form, with no crit (the plan's check has
 * none: check_weapons.py computes rows without it). It stands on the view of 1 by name (BED_VIEW) unless the
 * test gives a start of its own view (`options.start.fieldZoomStart`: a test about the view).
 */
export function weaponFixture(weapon: string, rank: number, form: Form = 'base', options: FixtureOptions = {}): WeaponFixture {
  const hits: Landed[] = [];
  const fx = makeFixture({ ...options, start: { fieldZoomStart: BED_VIEW, ...options.start }, modules: { weapons, enemies: testEnemies(hits), ...options.modules } });
  fx.state.build.weapons = [{ item: weapon, rank, form, since: fx.state.clock.tick, own: {} }];
  weapons.rebuild(fx.state, fx.ctx);
  fx.state.build.derived.critChancePct = 0;
  // THE PICTURE'S SIDE IS LAID AGAINST THE WAY FORWARD, by name: the side his picture shows (rider.facing;
  // BALANCE-feel.md l.263) is no direction of a weapon (game-plan/GAME-PLAN-systems.md l.92; frame.ts,
  // wayForward), so on this bed it shows the side he has NOT ridden to. A test that lays a body ahead of him
  // by the picture's side then lays it behind him and goes red: the body is laid by `forward(fx)`.
  // (A run's start shows the side of its way forward, state.ts: the bed turns that side about.)
  fx.state.rider.facing = -fx.state.rider.facing as 1 | -1;
  // The mount's mutation lines are taken off: a weapon's rows and the check's columns count no mutation
  // (BALANCE-build.md l.167). A test of the mutations makes the build again (weapons.rebuild) to show them.
  fx.state.build.mutation = {};
  return { ...fx, hits, slot: fx.state.build.weapons[0]! };
}

/**
 * The knight has last ridden along (x, y), a direction of length 1, and stands: the contract's word rider.dir
 * (types.ts: "the last direction ridden, kept at a standstill"; the rider's step writes it), laid by the test's
 * hand on a fixture no rider module rides. THE ONE PLACE of these tests that lays it. The side his PICTURE
 * shows (rider.facing) is not touched: it is the picture's (BALANCE-feel.md l.263) and no weapon reads it.
 */
export function ridden(fx: Fixture, x: number, y: number): void {
  fx.state.rider.dir = { x, y };
}

/** The way forward of the knight's weapons, as they read it (frame.ts, wayForward): for a test that lays bodies ahead of him. */
export const forward = (fx: Fixture): Vec => wayForward(fx.state);

/** A still body that cannot die in a test, at an offset from the knight. */
export function still(fx: Fixture, dx: number, dy: number, form: Enemy['form'] = 'regular'): Enemy {
  const at = fx.state.rider.pos;
  // The body's id is of no weight to a weapon; the stub gives it no role and no size.
  return fx.modules.enemies.spawn(fx.state, fx.ctx, {
    body: 'still_target', form, pos: { x: at.x + dx, y: at.y + dy }, hpMult: 1, hp: Number.MAX_SAFE_INTEGER, slot: -1,
  });
}

/** Step 7 alone for `ticks` ticks: the weapons fire, the clock goes on. `each` runs before every tick's fire. */
export function run(fx: Fixture, ticks: number, each?: (fx: Fixture) => void): void {
  for (let i = 0; i < ticks; i++) {
    each?.(fx);
    weapons.fire(fx.state, fx.ctx);
    fx.state.clock.tick += 1;
  }
}

/**
 * A LOOP IN A TEST HAS A BOUND (the lead's rule of Dec 5, 2026, 7:55 PM MT, (iii)). The bound of a wait for a
 * thing a weapon does: the length of the fixture's own level in ticks (the data's). `more()` is asked once a
 * turn of the loop; a loop that has turned as often as the level has ticks throws, so a thing that never
 * comes is a red that says so and no time limit. No number of the game is typed.
 */
export function bound(fx: Fixture): () => true {
  const most = fx.ctx.ticks(fx.data.level(fx.state.meta.start.level).lengthS);
  let turns = 0;
  return () => {
    if (turns >= most) throw new Error(`a wait of the test outlasted the ${most} ticks of the level ${fx.state.meta.start.level}`);
    turns += 1;
    return true;
  };
}

/** Step 7 alone, a tick at a time, while `more` says so, under the bound above. `each` runs before every tick's fire. */
export function runWhile(fx: Fixture, more: () => boolean, each?: (fx: Fixture) => void): void {
  const turn = bound(fx);
  while (more() && turn()) run(fx, 1, each);
}

/**
 * Takes Rot and Shock off every body: the check's columns count neither (BALANCE-weapons.md l.57: they are
 * cross-weapon bonuses, shown apart), so a row is read with the marks lifted before each tick.
 */
export function liftMarks(fx: Fixture): void {
  for (const e of fx.state.enemies) {
    delete e.status['rot'];
    delete e.status['shock'];
  }
}

/** The knight rides straight along his way forward at the build's mount speed, and every body rides with him. */
export function rideStraight(fx: Fixture): void {
  const r = fx.state.rider;
  const step = fx.state.build.derived.mountSpeed * stepSeconds();
  const way = forward(fx);
  r.prev = { ...r.pos };
  r.pos.x += step * way.x;
  r.pos.y += step * way.y;
  fx.state.view.x += step * way.x;
  fx.state.view.y += step * way.y;
  for (const e of fx.state.enemies) {
    e.prev = { ...e.pos };
    e.pos.x += step * way.x;
    e.pos.y += step * way.y;
  }
}

/** The damage a second sent in `ticks` ticks of step 7, counted from now. */
export function dps(fx: WeaponFixture, ticks: number, each?: (fx: Fixture) => void): number {
  const from = fx.hits.length;
  run(fx, ticks, each);
  let sum = 0;
  for (let i = from; i < fx.hits.length; i++) sum += fx.hits[i]!.amount;
  return sum / (ticks * stepSeconds());
}

export interface CheckRow { label: string; rank: number; form: Form; one: number; crowd: number; unit: number }

/** The rows of the plan's check for one weapon: its `One target` and `Crowd` columns, ranks 1 to 5 and the evolved row. */
export function checkRows(weapon: string): CheckRow[] {
  const table = weaponRows[weapon]!.tables!.find((t) => t.header.includes('One target') && t.header.includes('Crowd'))!;
  return table.rows.map((r, i) => {
    const label = r['Row']!.raw;
    const evolved = label === 'Evolved';
    const raw = r['One target']!.raw;
    return {
      label, rank: evolved ? table.rows.length - 1 : i + 1, form: evolved ? 'evolved' as const : 'base' as const,
      one: Number(raw), crowd: Number(r['Crowd']!.raw),
      // One unit of the last digit the check prints: the precision the column is read to.
      unit: 10 ** -(raw.split('.')[1]?.length ?? 0),
    };
  });
}

/** The row of the plan's check for one fusion: a fusion is carried at the rank cap, in the form 'fusion'. */
export function fusionRow(fusion: string): CheckRow {
  const f = fusions[fusion]!;
  // The data keeps the fusions' one check table beside the last fusion of the plan's file: every fusion is searched.
  const table = Object.values(fusions).flatMap((x) => x.tables ?? []).find((t) => t.header.includes('One target') && t.header.includes('Crowd'))!;
  const r = table.rows.find((x) => x['Fusion']!.raw === f.armoury['Shown name'])!;
  const raw = r['One target']!.raw;
  return {
    label: r['Fusion']!.raw, rank: settings.rank_cap.value as number, form: 'fusion',
    one: Number(raw), crowd: Number(r['Crowd']!.raw), unit: 10 ** -(raw.split('.')[1]?.length ?? 0),
  };
}

/** The tolerance the plan's own check holds a row to (check_weapons.py, TOL). */
export function checkTolerance(): number {
  const m = /^TOL = ([0-9.]+)/m.exec(readPlan('model/check_weapons.py'));
  if (!m) throw new Error('check_weapons.py names no TOL');
  return Number(m[1]);
}

/** The whole counts either side of the crowd a row implies (Crowd over One target), and the share between them. */
export function impliedCrowd(row: CheckRow): { low: number; high: number; share: number } {
  const n = row.crowd / row.one;
  const low = Math.floor(n);
  return { low, high: low + 1, share: n - low };
}

/**
 * The steady damage a second of a weapon whose period is `periodS`: whole periods enough for its marks to
 * stand at their steady count (as many periods as a damage-over-time tick has simulation ticks), and as many
 * again to measure.
 */
export function settled(fx: WeaponFixture, periodS: number, each?: (fx: Fixture) => void): number {
  const span = fx.ctx.ticks(periodS) * fx.ctx.ticks(fx.data.number('status_dot_tick_s'));
  run(fx, span, each);
  return dps(fx, span, each);
}

/**
 * The Crowd column, read between the two whole crowds either side of the crowd the row implies.
 * PICK (game-plan/model/check_weapons.py, the ev_ functions): the model's crowd is no whole count of foes.
 * The crowd a row implies is Crowd over One target; `measure(n)` runs a crowd of n; the reading between the
 * two is held to the check's own tolerance (TOL).
 */
export function crowdReads(row: CheckRow, measure: (n: number) => number): { read: number; off: number } {
  const { low, high, share } = impliedCrowd(row);
  const a = measure(low);
  const b = measure(high);
  const read = a + (b - a) * share;
  return { read, off: Math.abs(read - row.crowd) / row.crowd };
}

/** A setting's value for a check row: the rank's entry of the list, or the `_evolved` setting. */
export function rowSetting(name: string, row: CheckRow): number {
  const s = settings as Record<string, { value: unknown } | undefined>;
  const evolved = s[`${name}_evolved`];
  if (row.form === 'evolved' && evolved) return evolved.value as number;
  const v = s[name]!.value;
  return Array.isArray(v) ? (v[row.rank - 1] as number) : (v as number);
}
