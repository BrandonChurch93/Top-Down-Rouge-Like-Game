// The bed of the enemies' tests: the contract's fixture with the real enemies module, a stub for every other,
// and doubles that note what the enemies ask of the field, the chests and the boss.
import { vi } from 'vitest';
import { enemyCards, proseNumbers } from '../../../src/data/index';
import type { EnemyCard } from '../../../src/data/index';
import { ZOOM_NONE, fieldZoomChoices, makeFixture, stubModules, wayForward } from '../../../src/sim/contract/index';
import type { DataId, Enemy, EnemyForm, EnemyHit, Fixture, Hazard, LevelId, SimData, SimEvent, State, Vec } from '../../../src/sim/contract/index';
import { eliteSlots, taughtBodies } from '../../../src/sim/director/index';
import { attacking, enemies } from '../../../src/sim/enemies/index';

/**
 * The time limit of one test that rides this bed, in milliseconds: a limit of the test's own and no number
 * of the game (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 240,000 for a test that rides the real
 * loop ...; none stands on vitest's own 5,000"). Every test file that imports this bed takes it; a test
 * that names a longer one of its own keeps that.
 */
export const RIDE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: RIDE_LIMIT_MS });

export interface Calls {
  drops: { id: number; credit: boolean }[];
  chests: { pos: Vec; source: string }[];
  bossHits: { id: number; hit: EnemyHit }[];
}

export interface Bed extends Fixture {
  calls: Calls;
  /** Every event sent so far. */
  events: SimEvent[];
  /** One tick of the enemies' two steps: the move, then the clean-up. */
  step(n?: number, each?: () => void): void;
  put(body: DataId, form: EnemyForm, pos: Vec, hpMult?: number, heading?: Vec): Enemy;
}

/**
 * The view of 1 by name (the lead's rule of Dec 5, 2026, 7:55 PM MT, (ii): "A test that is not about the view
 * lays its bed at a view of 1 BY NAME, so that it says which view it stands on"): the field shown whole, the
 * contract's ZOOM_NONE, a row of the setting `field_zoom_start_choices`. A bed made with it stands on that
 * view whatever the setting `field_zoom_start` holds; a bed made with none stands on the setting.
 */
export const VIEW_OF_ONE = ZOOM_NONE;

/**
 * The closer views the data names: every row of `field_zoom_start_choices` under the view of 1, the closest
 * first. The one test of a rule that reads the view rides each (the same rule, "add ONE test of that rule at
 * the closer view"); no row is typed here.
 */
export function closerViews(data: SimData): number[] {
  return fieldZoomChoices(data).filter((zoom) => zoom < VIEW_OF_ONE).sort((a, b) => a - b);
}

/**
 * `view`: the zoom the bed's field starts at (VIEW_OF_ONE, or a row of closerViews); the data's setting when not given.
 * `level`: the level the bed's ride starts on; the first Ride's when not given.
 */
export function makeBed(seed?: number, view?: number, level?: LevelId): Bed {
  const calls: Calls = { drops: [], chests: [], bossHits: [] };
  const stubs = stubModules();
  const f = makeFixture({
    ...(seed === undefined ? {} : { seed }),
    ...(view === undefined && level === undefined ? {} : { start: { ...(view === undefined ? {} : { fieldZoomStart: view }), ...(level === undefined ? {} : { level }) } }),
    modules: {
      enemies,
      field: { ...stubs.field, drop: (_s, _c, from, credit) => void calls.drops.push({ id: from.id, credit }) },
      chests: { ...stubs.chests, drop: (s, c, pos, source) => { calls.chests.push({ pos, source }); return stubs.chests.drop(s, c, pos, source); } },
      boss: { ...stubs.boss, damage: (_s, _c, enemy, hit) => { calls.bossHits.push({ id: enemy.id, hit }); return { dealt: hit.amount, killed: false }; } },
    },
  });
  const events: SimEvent[] = [];
  const take = (): void => void events.push(...f.ctx.takeEvents());
  return {
    ...f, calls, events,
    step(n = 1, each) {
      for (let i = 0; i < n; i++) {
        f.state.clock.tick += 1;
        enemies.move(f.state, f.ctx);
        enemies.cleanUp(f.state, f.ctx);
        take();
        each?.();
      }
    },
    put(body, form, pos, hpMult = 1, heading) {
      const e = enemies.spawn(f.state, f.ctx, { body, form, pos, hpMult, hp: null, slot: -1, ...(heading ? { heading } : {}) });
      take();
      return e;
    },
  };
}

/** The bodies of the first Ride, by what the data says of them: the two taught roles and the elite slots. */
export function bodiesOf(f: Fixture): { name: string; body: DataId; form: EnemyForm; hpClass: string }[] {
  const level = f.data.level(f.state.meta.start.level);
  const out: { name: string; body: DataId; form: EnemyForm; hpClass: string }[] = taughtBodies(f.data, level).map((b) => ({ name: `${b.name} (${b.role})`, body: b.id, form: 'regular', hpClass: b.hpClass }));
  for (const slot of eliteSlots(f.data, level)) {
    if (!out.some((o) => o.body === slot.body && o.form === slot.form)) out.push({ name: `${slot.body} (${slot.form})`, body: slot.body, form: slot.form, hpClass: slot.hpClass });
  }
  return out;
}

/** The card of an attack's name (the heading before the comma), as the data holds it. */
export function cardOf(attack: string): EnemyCard {
  const card = enemyCards.find((c) => c.heading.split(',')[0]!.trim() === attack);
  if (!card) throw new Error(`The data holds no card "${attack}"`);
  return card;
}

/** The first measure of a unit in a card's field. */
export function first(card: EnemyCard, field: string, unit: string): number {
  const m = card.fields[field]!.measures.find((x) => x.unit === unit);
  if (!m) throw new Error(`The card "${card.heading}" holds no ${unit} in ${field}`);
  return m.value;
}

/** True for a card whose strike is a lane and no cone: its Strike field holds no angle. */
export function isLane(card: EnemyCard): boolean {
  return !card.fields['Strike']!.measures.some((m) => m.unit === 'degree');
}

/** A distance at which the card's "When" holds: the middle of the Cut-in's range for a lane, half the range for a cone. */
export function nearOf(card: EnemyCard): number {
  if (!isLane(card)) return first(card, 'When', 'L') / 2;
  const [least, most] = proseNumbers('cut_in_range_L');
  return (least! + most!) / 2;
}

/**
 * The line of a rider who stands, of length 1: the way forward, by the contract's one function of it
 * (addendum 036, rules 5 and 6: rider.dir, the last direction he rode, GAME-PLAN-systems.md l.92, or what is
 * told while a side is told). The Pack Flanker's halves are counted against it (ENEMIES-behaviours.md l.125,
 * l.129). The beds' rider stands still; a test of a rider who moves reckons his line from his velocity.
 */
export function wayOf(state: State): Vec {
  return wayForward(state);
}

/** How far a place lies off the rider's line, signed: over 0 on the half a side of +1 is given, 0 on the line. */
export function acrossLine(state: State, at: Vec): number {
  const way = wayOf(state);
  return (at.y - state.rider.pos.y) * way.x - (at.x - state.rider.pos.x) * way.y;
}

/** +1 or -1: the half of the rider's line a place lies on; 0 on the line. */
export function halfOfLine(state: State, at: Vec): number {
  return Math.sign(acrossLine(state, at));
}

/** The place `d` off the rider, square to his line, on the half a side (+1 or -1) is given; `d` under 0 is the other half. */
export function besideLine(state: State, side: number, d: number): Vec {
  const way = wayOf(state);
  return { x: state.rider.pos.x - way.y * side * d, y: state.rider.pos.y + way.x * side * d };
}

/**
 * A Pack Flanker stood on its assigned half of the rider's line, as far from him as it was set down: the
 * first cut locks only from there (ENEMIES-behaviours.md l.129). On the line it is turned a quarter round
 * him to its half; on the other half it is laid over the line. Any other body is left where it is.
 */
export function toItsSide(f: Fixture, e: Enemy): Enemy {
  if (e.role !== 'Pack Flanker') return e;
  const rider = f.state.rider;
  const side = e.ai['side'] as number;
  // The bed's rider stands still: his line is the way forward.
  const way = wayOf(f.state);
  const across = acrossLine(f.state, e.pos);
  if (across * side > 0) return e;
  const along = (e.pos.x - rider.pos.x) * way.x + (e.pos.y - rider.pos.y) * way.y;
  // Laid over the line: the place along the line as it was, the place across it turned about.
  const to = across === 0 ? besideLine(f.state, side, Math.abs(along)) : { x: e.pos.x + 2 * across * way.y, y: rider.pos.y + along * way.y - across * way.x };
  e.pos = to;
  e.prev = { x: to.x, y: to.y };
  return e;
}

export function hazardsOf(f: Fixture, e: Enemy): Hazard[] {
  return f.state.hazards.filter((h) => h.ownerId === e.id);
}

export { attacking, enemies };
