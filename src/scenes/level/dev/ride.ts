// A rider for the stills of a real run: he reads the state as a player reads the screen and answers through
// inputs alone, so the state a still shows is one the rules made, never a made-up one. He fights by kiting:
// he rides a slow round, turns away from the bodies and the hit shapes that come near, takes what lies on
// the ground when the way is clear, picks a card from every hand and opens every chest.
// Every number here is the dev rider's own way of riding, not a number of the game.
import { STEER_GRID, wholeOf } from '../../../sim/index';
import { isNeutralHazard } from '../kinds';
import type { HazardShape, InputBody, Sim, SimEvent, State } from '../../../sim/index';

/** The rider's round: seconds for one turn of his idle heading. */
const ROUND_S = 9;
/** How far he looks for bodies, as a share of the view's shorter side, and how far for things to take. */
const LOOK_SHARE = 0.4;
const TAKE_SHARE = 0.45;
/** The weights of his three wishes: away from danger, toward a thing to take, along his round. */
const WEIGHT = { away: 3, take: 0.5, round: 0.35, ring: 2 } as const;

/** Where a shape lies and how far it reaches. A shape with a hole is its whole: he flees the hole too (wholeOf). */
function shapeCentre(holed: HazardShape): { x: number; y: number; r: number } {
  const shape = wholeOf(holed);
  if (shape.kind === 'capsule') return { x: (shape.x0 + shape.x1) / 2, y: (shape.y0 + shape.y1) / 2, r: shape.r };
  if (shape.kind === 'circle') return { x: shape.x, y: shape.y, r: shape.r };
  if (shape.kind === 'box') return { x: shape.x, y: shape.y, r: Math.hypot(Math.hypot(shape.hx, shape.hy), shape.w) };
  return { x: shape.x, y: shape.y, r: shape.rOuter };
}

/** The inputs of one step. `hz` is the rules' steps a second. */
export function rideInputs(state: State, hz: number): InputBody[] {
  const overlay = state.run.overlay;
  if (overlay !== null) {
    if (state.run.gateTick < overlay.inputFrom) return [];
    if (overlay.kind === 'revive') return [{ type: 'prompt', prompt: 'revive', rise: true }];
    if (overlay.kind === 'chest') {
      if (overlay.stage === 'reveal') return [{ type: 'skip' }];
      if (overlay.stage === 'choice') return [{ type: 'prompt', prompt: 'chestChoice', choice: overlay.choices[0] ?? null }];
      return [{ type: 'prompt', prompt: 'chestCollect' }];
    }
    if (overlay.banishAsk !== null) return [{ type: 'cancel' }];
    if (overlay.cards.length === 0) return [{ type: 'skip' }];
    return [{ type: 'pick', position: 0 }];
  }
  const me = state.rider.pos;
  const look = Math.min(state.view.w, state.view.h) * LOOK_SHARE;
  let ax = 0;
  let ay = 0;
  const flee = (x: number, y: number, r: number, weight: number): void => {
    const dx = me.x - x;
    const dy = me.y - y;
    const d = Math.max(Math.hypot(dx, dy) - r, 0.05);
    if (d > look) return;
    const n = Math.hypot(dx, dy) || 1;
    ax += (dx / n) * (weight / (d * d));
    ay += (dy / n) * (weight / (d * d));
  };
  for (const e of state.enemies) flee(e.pos.x, e.pos.y, e.radius, e.form === 'regular' ? 1 : 4);
  for (const h of state.hazards) {
    // No fleeing from a mark that hurts nobody (kinds.ts, isNeutralHazard: by its raw or by its effect).
    if (h.phase === 'spent' || isNeutralHazard(h)) continue;
    const c = shapeCentre(h.shape);
    flee(c.x, c.y, wholeOf(h.shape).kind === 'capsule' ? c.r : c.r * 0.5, 3);
  }
  const away = Math.hypot(ax, ay);
  const turn = (state.clock.tick / (ROUND_S * hz)) * 2 * Math.PI;
  let x = Math.cos(turn) * WEIGHT.round;
  let y = Math.sin(turn) * WEIGHT.round;
  if (away > 0) {
    x += (ax / away) * WEIGHT.away * Math.min(1, away * 2);
    y += (ay / away) * WEIGHT.away * Math.min(1, away * 2);
  }
  // The nearest thing to take: a chest before a pickup before a gem.
  const reach = Math.min(state.view.w, state.view.h) * TAKE_SHARE;
  let best: { x: number; y: number } | null = null;
  let bestD = reach;
  const want = (p: { x: number; y: number }, pull: number): void => {
    const d = Math.hypot(p.x - me.x, p.y - me.y) / pull;
    if (d < bestD) {
      bestD = d;
      best = p;
    }
  };
  for (const c of state.field.chests) if (!c.opened) want(c.pos, 3);
  for (const p of state.field.pickups) want(p.pos, 2);
  for (const g of state.field.gems) want(g.pos, 1);
  for (const c of state.field.coins) want(c.pos, 1);
  if (best !== null) {
    const b = best as { x: number; y: number };
    const d = Math.hypot(b.x - me.x, b.y - me.y) || 1;
    x += ((b.x - me.x) / d) * WEIGHT.take;
    y += ((b.y - me.y) / d) * WEIGHT.take;
  }
  // Inside a boss's ring he keeps off its wall.
  const ring = state.boss?.ring;
  if (ring) {
    const dx = me.x - ring.x;
    const dy = me.y - ring.y;
    const d = Math.hypot(dx, dy);
    const share = ring.r > 0 ? d / ring.r : 0;
    if (share > 0.6 && d > 0) {
      x -= (dx / d) * WEIGHT.ring * (share - 0.6);
      y -= (dy / d) * WEIGHT.ring * (share - 0.6);
    }
  }
  const n = Math.hypot(x, y);
  if (n === 0) return [{ type: 'steer', x: STEER_GRID, y: 0 }];
  // `+ 0` so that no minus zero goes into an input.
  return [{ type: 'steer', x: Math.round((x / n) * STEER_GRID) + 0, y: Math.round((y / n) * STEER_GRID) + 0 }];
}

/** How hard the rider who rides round a body is drawn to his round, against his way along it. */
const ROUND_PULL = 2;

/**
 * The inputs of one step of a rider who rides ROUND a body (dev.ts, dustRide: the Ogre turns to face him and
 * steps): along the round about it, `round` of its radii from its middle, the way the bearing from the body
 * to him grows (`grows`) or the other, drawn back to that round where he is off it. With no such body, or
 * before an overlay, he rides as the dev rider does (rideInputs). Through inputs alone, as every rider here.
 */
export function roundInputs(state: State, hz: number, body: { pos: { x: number; y: number }; radius: number } | undefined, round: number, grows: boolean): InputBody[] {
  if (state.run.overlay !== null || body === undefined) return rideInputs(state, hz);
  const dx = state.rider.pos.x - body.pos.x;
  const dy = state.rider.pos.y - body.pos.y;
  const d = Math.hypot(dx, dy) || 1;
  const pull = Math.max(-1, Math.min(1, (round * body.radius - d) / body.radius)) * ROUND_PULL;
  const side = grows ? 1 : -1;
  const x = (side * -dy) / d + (dx / d) * pull;
  const y = (side * dx) / d + (dy / d) * pull;
  const n = Math.hypot(x, y) || 1;
  // `+ 0` so that no minus zero goes into an input.
  return [{ type: 'steer', x: Math.round((x / n) * STEER_GRID) + 0, y: Math.round((y / n) * STEER_GRID) + 0 }];
}

/** Why a ride stopped. */
export type RideEnd = 'reached' | 'runOver' | 'stepCap';

/**
 * Ride a run until `until` says so, the run ends, or `maxSteps` steps are taken. `each` gets every step's
 * state and events (the scene's tick).
 */
export function rideUntil(sim: Sim, hz: number, maxSteps: number, until: (state: State) => boolean, each: (state: State, events: readonly SimEvent[]) => void): { end: RideEnd; steps: number } {
  for (let steps = 0; steps < maxSteps; steps++) {
    if (until(sim.state)) return { end: 'reached', steps };
    if (sim.state.run.end !== null) return { end: 'runOver', steps };
    const report = sim.step(rideInputs(sim.state, hz));
    each(sim.state, report.events);
  }
  return { end: 'stepCap', steps: maxSteps };
}
