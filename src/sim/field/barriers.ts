// The barriers (Contract 3, S1; src/sim/contract/types.ts, Barrier; modules.ts, FieldModule.raise and
// lower): a solid another module lays for a time, which blocks and never hurts. A Sand Ridge
// (game-plan/ENEMIES-behaviours.md l.510, l.562, l.564; ENEMIES-elites.md l.242, l.253), the Great Roc's
// drum (ENEMIES-bosses.md l.444), a lord's wall (ENEMIES-lords.md l.87). The field alone writes
// state.field.barriers: at the raise, at the lowering, and in step 15 of each tick (barriersStep).
// The contract's reader of the solids (solidsOf) and the field's solidsNear (solids.ts) give the live
// barriers with the level's solids, so every body that a solid stops is stopped by a barrier too.
import { RIDER_PASSING, barrierEnd, liesInSolid, solidGap } from '../contract/index';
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
 * True where a body (an enemy's or the knight's) lies IN a barrier: over it by more than the rounding of the
 * sums that put a body on an edge (the machine's own step of a number, on the size of the places summed).
 * This is who passes it (Barrier.passing): at the raise, and in step 15 until he is once clear.
 * THE FAULT IT CURES (the lead's mail of Dec 5, 2026, 8:44 PM MT, from the lords builder's probe on the real
 * loop): a knight held against the round end of a standing row rests on its edge but for the last digit
 * (a gap of -1.11e-16 L); a second row raised on that very place read him as under it by `under` above, noted
 * him as passing, and he rode through the row's tip at his whole stride.
 * PICK (src/sim/contract/types.ts, Barrier, "a body or the knight that overlaps it at the raise passes it
 * until he is once clear of it"; game-plan/ENEMIES-behaviours.md l.562 and ENEMIES-lords.md l.87 lay the
 * solids and do not say how deep an overlap is one): a body on the edge to the rounding does not overlap it.
 * The measure is the one the rider's own hold lets through (src/sim/rider/index.ts, freeAt), so "in a
 * solid" is one thing for his hold and for his pass; a way out of a solid cannot promise a gap of nought or
 * more to the bit on a round end, where the place is a sum of a square root's parts. The gems, the coins,
 * the pickups and the props keep `under` (the law of freePlace: what is under a barrier is moved). To undo:
 * the two callers below read `under` again.
 * ONE COPY (the contract builder's offer of Dec 8, 2026, 12:23 AM MT; the lead's yes of 12:15 PM MT): the sum
 * itself stands in the contract (src/sim/contract/solids.ts, liesInSolid), where the stub field reads it
 * too; these lines were its first writing and hold no copy of it now
 * (tests/sim/field/barrier-one-measure.test.ts guards that). The fault, the pick and its undoing stay here.
 */
function within(b: Barrier, x: number, y: number, radius: number): boolean {
  return liesInSolid(b.shape, x, y, radius);
}

/**
 * The radius a chest is moved with at a raise: the one its own lay has (src/sim/chests/index.ts,
 * CHEST_PLACE_RADIUS: a chest is placed as a point, as the field places its own floor pickups).
 * PICK (game-plan/BALANCE-feel.md l.193 names chests among the direct floor pickups and gives a chest no
 * body; the lead's order of Dec 8, 2026, 9:43 PM MT: "how the field reads it is your pick"): the field holds
 * the figure under a name of its own. The field reads no other module's file and takes none on for one
 * figure (the chests' index brings the cards' and the weapons' with it; the contract, where the field meets
 * the others, holds no word for it), and tests/sim/field/chest-under-raise.test.ts asks every moved
 * place of the chests' own CHEST_PLACE_RADIUS, so a change of theirs is red there until this follows.
 * To undo: read the chests' name here, or a word of the contract once it holds one.
 */
const CHEST_RADIUS = 0;

/**
 * Lay a barrier as asked and give its id. At the raise the gems, the coins, the pickups, the props and the
 * chests not yet opened under it go to the nearest free place (the field's own freePlace, which counts the
 * new barrier with every other solid and the walls), and with `passUntilClear` the bodies and the knight that lie in it (`within`:
 * over it by more than a rounding) are noted as passing (Barrier.passing: enemy ids in the list's order, then RIDER_PASSING).
 * THE CHESTS (the lead's ruling of Dec 8, 2026, 9:43 PM MT, a mend that follows the plan: BALANCE-feel.md
 * l.193, chests among the direct floor pickups; GAME-PLAN-systems.md l.281, a chest opens when touched and
 * left on the ground it waits): a chest left under a barrier lay farther from the knight's nearest free
 * stand than his touch, so it could not be opened while the barrier stood. An opened chest is not moved, as
 * the ring's wall leaves it (./index.ts): nothing is left of it to touch.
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
      for (const e of state.enemies) if (!e.gone && within(barrier, e.pos.x, e.pos.y, e.radius)) passing.push(e.id);
      if (within(barrier, state.rider.pos.x, state.rider.pos.y, ctx.data.number('rider_body_radius_L'))) passing.push(RIDER_PASSING);
      barrier.passing = passing;
    }
  }
  state.field.barriers = [barrier, ...(state.field.barriers ?? [])];
  const f = state.field;
  for (const g of f.gems) if (under(barrier, g.pos.x, g.pos.y, 0)) g.pos = freePlace(state, ctx, g.pos, 0);
  for (const c of f.coins) if (under(barrier, c.pos.x, c.pos.y, 0)) c.pos = freePlace(state, ctx, c.pos, 0);
  for (const p of f.pickups) if (under(barrier, p.pos.x, p.pos.y, 0)) p.pos = freePlace(state, ctx, p.pos, 0);
  for (const c of f.chests) if (!c.opened && under(barrier, c.pos.x, c.pos.y, CHEST_RADIUS)) c.pos = freePlace(state, ctx, c.pos, CHEST_RADIUS);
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
      if (who === RIDER_PASSING) return within(b, state.rider.pos.x, state.rider.pos.y, body);
      const e = state.enemies.find((x) => x.id === who);
      return e !== undefined && !e.gone && within(b, e.pos.x, e.pos.y, e.radius);
    });
  }
}
