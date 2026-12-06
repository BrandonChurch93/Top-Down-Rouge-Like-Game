// The barriers (Contract 3, S1; src/sim/contract/types.ts, Barrier; modules.ts, FieldModule.raise and
// lower): a solid another module lays for a time, which blocks and never hurts. A Sand Ridge
// (game-plan/ENEMIES-behaviours.md l.510, l.562, l.564; ENEMIES-elites.md l.242, l.253), the Great Roc's
// drum (ENEMIES-bosses.md l.444), a lord's wall (ENEMIES-lords.md l.87). The field alone writes
// state.field.barriers: at the raise, at the lowering, and in step 15 of each tick (barriersStep).
// The contract's reader of the solids (solidsOf) and the field's solidsNear (solids.ts) give the live
// barriers with the level's solids, so every body that a solid stops is stopped by a barrier too.
import { RIDER_PASSING, barrierEnd, solidGap } from '../contract/index';
import type { Barrier, BarrierAsk, BarrierLowerHow, Ctx, State } from '../contract/index';
import { freePlace } from './solids';

/** The field's own count of the barriers it laid in this level (state.field.own), so that no id is used twice. */
const LAID = 'barriersLaid';

/**
 * A barrier's id: no solid of the level and no other barrier has it (types.ts, Barrier).
 * PICK (src/sim/contract/types.ts l.923 to l.924 says whose the id is and not what it is): the ids fall
 * from -1. A solid of a cell has the cell's own number, zero or more (solids.ts, cellId), and a pillar its
 * place in the plan's order, zero or more, so no id under zero is a solid's. The list is kept in rising
 * id order (types.ts l.966), so the barrier laid last stands first in it. To undo: another rule here.
 */
function nextId(state: State): number {
  const laid = state.field.own[LAID];
  const n = (typeof laid === 'number' ? laid : 0) + 1;
  state.field.own[LAID] = n;
  return -n;
}

/** True where a circle lies over a barrier's shape. */
function under(b: Barrier, x: number, y: number, radius: number): boolean {
  return solidGap(b.shape, x, y, radius) < 0;
}

/**
 * Lay a barrier as asked and give its id. At the raise the gems, the coins, the pickups and the props under
 * it go to the nearest free place (the field's own freePlace, which counts the new barrier with every
 * other solid and the walls), and with `passUntilClear` the bodies and the knight that overlap it are
 * noted as passing (Barrier.passing: enemy ids in the list's order, then RIDER_PASSING).
 * T49 (src/sim/contract/types.ts, Barrier.from, Barrier.what): the barrier carries the tick of its raise,
 * written here and never moved, and its maker's word of what it is where the ask says one.
 */
export function raiseBarrier(state: State, ctx: Ctx, ask: BarrierAsk): number {
  const id = nextId(state);
  const barrier: Barrier = { id, class: 'barrier', shape: { ...ask.shape }, until: ask.until, owner: ask.owner, from: state.clock.tick };
  if (ask.ownerId !== undefined) barrier.ownerId = ask.ownerId;
  if (ask.what !== undefined) barrier.what = ask.what;
  if (ask.stopsShots !== undefined) barrier.stopsShots = ask.stopsShots;
  if (ask.passUntilClear !== undefined) {
    barrier.passUntilClear = ask.passUntilClear;
    if (ask.passUntilClear) {
      const passing: number[] = [];
      for (const e of state.enemies) if (!e.gone && under(barrier, e.pos.x, e.pos.y, e.radius)) passing.push(e.id);
      if (under(barrier, state.rider.pos.x, state.rider.pos.y, ctx.data.number('rider_body_radius_L'))) passing.push(RIDER_PASSING);
      barrier.passing = passing;
    }
  }
  state.field.barriers = [barrier, ...(state.field.barriers ?? [])];
  const f = state.field;
  for (const g of f.gems) if (under(barrier, g.pos.x, g.pos.y, 0)) g.pos = freePlace(state, ctx, g.pos, 0);
  for (const c of f.coins) if (under(barrier, c.pos.x, c.pos.y, 0)) c.pos = freePlace(state, ctx, c.pos, 0);
  for (const p of f.pickups) if (under(barrier, p.pos.x, p.pos.y, 0)) p.pos = freePlace(state, ctx, p.pos, 0);
  for (const p of f.props) if (under(barrier, p.pos.x, p.pos.y, p.radius)) p.pos = freePlace(state, ctx, p.pos, p.radius);
  return id;
}

/** Take a barrier off before its `until`. True when there was one of that id. */
export function lowerBarrier(state: State, id: number): boolean {
  const barriers = state.field.barriers;
  if (barriers === undefined || !barriers.some((b) => b.id === id)) return false;
  state.field.barriers = barriers.filter((b) => b.id !== id);
  return true;
}

/**
 * T49, the end's own word, at an early end (src/sim/contract/modules.ts, FieldModule.lower): the barrier of
 * that id is told once (the event barrierEnded, made by the contract's barrierEnd from the barrier as it
 * stood) by its owner's word, 'lowered' where the owner says none, and taken off. A lowering that finds
 * none tells nothing. This is the field's door; lowerBarrier above is the taking off alone, kept for the
 * callers that hold no context of a tick.
 */
export function lowerBarrierTold(state: State, ctx: Ctx, id: number, how?: BarrierLowerHow): boolean {
  const lowered = state.field.barriers?.find((b) => b.id === id);
  if (lowered === undefined) return false;
  ctx.emit(barrierEnd(lowered, how ?? 'lowered'));
  return lowerBarrier(state, id);
}

/**
 * T49, the end's own word, at a barrier's own end: each barrier that step 15 takes off in this tick (the
 * first tick at or past its `until`) is told once as spent, in the list's order, and then the step runs.
 * A barrier that stands tells nothing. This is the field's door; barriersStep below is the step alone.
 */
export function barriersStepTold(state: State, ctx: Ctx): void {
  const now = state.clock.tick;
  for (const b of state.field.barriers ?? []) if (b.until <= now) ctx.emit(barrierEnd(b, 'spent'));
  barriersStep(state, ctx);
}

/**
 * Step 15 of a tick: a barrier is taken off in the first tick at or past its `until`; of a barrier that
 * is passed until clear, a body that is gone or once clear of it, and the knight once clear of it, pass it
 * no longer.
 */
export function barriersStep(state: State, ctx: Ctx): void {
  const barriers = state.field.barriers;
  if (barriers === undefined || barriers.length === 0) return;
  const now = state.clock.tick;
  if (barriers.some((b) => b.until <= now)) state.field.barriers = barriers.filter((b) => b.until > now);
  const body = ctx.data.number('rider_body_radius_L');
  for (const b of state.field.barriers ?? []) {
    if (b.passing === undefined || b.passing.length === 0) continue;
    b.passing = b.passing.filter((who) => {
      if (who === RIDER_PASSING) return under(b, state.rider.pos.x, state.rider.pos.y, body);
      const e = state.enemies.find((x) => x.id === who);
      return e !== undefined && !e.gone && under(b, e.pos.x, e.pos.y, e.radius);
    });
  }
}
