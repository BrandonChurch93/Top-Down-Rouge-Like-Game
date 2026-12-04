// The Crow Sweep (game-plan/ENEMIES-behaviours.md l.112 to l.121): the event of the Carrion Crow-Swarm. A
// flock forms outside one edge of the screen, its lane is marked for the stampede's warning, and it crosses
// to the far edge of the view as it stood at the lock; only the front band of the lane hurts. The director
// decides when and where the flock forms (src/sim/director/sweep.ts) and gives each body its heading; all
// that follows is here.
import { addHazard } from '../contract/index';
import type { Ctx, Enemy, Hazard, JsonObject, State, Vec } from '../contract/index';
import type { Hand, Host, Laid } from './frame';
import { bagOf, cardBox, keysOf, laneStandIn, lock, mayBegin } from './hand';
import { classOf, num } from './reads';

const ROLE = 'Swarmer (event)';
const SWEEP = 'Crow Sweep, Carrion Crow-Swarm event only';

/** The word the hazard of a sweep carries in Hazard.own.hand. */
const BAND = 'crow.band';

/** The hand's bag on a body: the sweep it flies in (the tick its flock formed) and whether it has left the ground of the tell. */
interface Play extends JsonObject { sweep: number }

function playOf(e: Enemy): Play {
  return bagOf<Play>(e, 'crow', () => ({ sweep: -1 }));
}

/** The flock's speed in L a second: `crow_sweep_travel_rate`, "8.00 L per 1.15 s regardless of viewport" (l.117). */
export function sweepSpeed(): number {
  return num(SWEEP, 'travelReach_L') / num(SWEEP, 'travelTime_s');
}

/** Where a line from `p` along the unit `d` enters and leaves a rectangle, as distances along it; null when it misses. */
export function throughView(view: { x: number; y: number; w: number; h: number }, p: Vec, d: Vec): { enter: number; leave: number } | null {
  let enter = -Infinity;
  let leave = Infinity;
  for (const [o, dir, mid, half] of [[p.x, d.x, view.x, view.w / 2], [p.y, d.y, view.y, view.h / 2]] as const) {
    if (dir === 0) {
      if (Math.abs(o - mid) > half) return null;
      continue;
    }
    const a = (mid - half - o) / dir;
    const b = (mid + half - o) / dir;
    enter = Math.max(enter, Math.min(a, b));
    leave = Math.min(leave, Math.max(a, b));
  }
  return enter < leave ? { enter, leave } : null;
}

function bandOf(state: State, sweep: number): Hazard | undefined {
  return state.hazards.find((h) => h.own['hand'] === BAND && h.own['sweep'] === sweep);
}

function flockOf(state: State, sweep: number): Enemy[] {
  return state.enemies.filter((o) => o.owner === 'enemies' && !o.gone && o.role === ROLE && playOf(o).sweep === sweep);
}

/**
 * The lock (l.117, "straight from entry edge to the opposite camera boundary sampled at lock"): the lane runs
 * along the flock's heading through the middle of its head row, from where that line enters the view to
 * where it leaves it. The mark is laid for the stampede's warning (l.116) and the band is live from its end
 * for the crossing's time, "the locked distance divided by that speed".
 * The lane is its card's rectangle and the band the rectangle across it, as deep as the band (the manager's
 * BUILD-36 of Dec 3, 2026: "nothing of a lane hurts beyond its card's rectangle"; GAME-PLAN-settings.md
 * l.133). STAND-IN (./hand.ts, laneStandIn): what hurts, what is told and what Keep a way out asks with is
 * the capsule that lies in the rectangle; the rectangle itself is the hazard's mark (`mark`).
 */
interface Lane { from: Vec; len: number; enter: number; r: number; liveAt: number; endAt: number; shape: Hazard['shape']; mark: Hazard['shape'] }

/** The lane a flock would lock on this tick: where it lies and the ticks its band is live in. */
function laneOf(state: State, ctx: Ctx, flock: Enemy[], d: Vec): Lane {
  // The head row: the bodies farthest along the heading; the lane's middle line passes through their middle.
  const along = (o: Enemy): number => o.pos.x * d.x + o.pos.y * d.y;
  const across = (o: Enemy): number => o.pos.y * d.x - o.pos.x * d.y;
  const head = Math.max(...flock.map(along));
  const row = flock.filter((o) => head - along(o) < o.radius);
  const side = (Math.min(...row.map(across)) + Math.max(...row.map(across))) / 2;
  const p = { x: d.x * head - d.y * side, y: d.y * head + d.x * side };
  const cut = throughView(state.view, p, d);
  // A flock whose line misses the view crosses nothing: it flies its recovery and leaves.
  const enter = cut ? Math.max(cut.enter, 0) : 0;
  const len = cut ? cut.leave - enter : 0;
  const from = { x: p.x + d.x * enter, y: p.y + d.y * enter };
  const r = num(SWEEP, 'laneWidth_L') / 2;
  const liveAt = state.clock.tick + ctx.ticks(ctx.data.number('ev_stampede_warn_s'));
  const perTick = sweepSpeed() / ctx.data.stepHz;
  return {
    from, len, enter, r, liveAt, endAt: liveAt + Math.ceil(len / perTick),
    shape: laneStandIn(from.x, from.y, from.x + d.x * len, from.y + d.y * len, r),
    mark: cardBox(from.x, from.y, from.x + d.x * len, from.y + d.y * len, r),
  };
}

/**
 * What a lane would lay, for Keep a way out (l.39): the whole lane for the band's crossing; nothing for a
 * flock whose line misses the view.
 */
function laneLaid(lane: Lane): Laid[] {
  return lane.len > 0 ? [{ shape: lane.shape, from: lane.liveAt, to: lane.endAt }] : [];
}

function lockSweep(state: State, ctx: Ctx, host: Host, lane: Lane, sweep: number, d: Vec): void {
  const cls = classOf(SWEEP);
  const perTick = sweepSpeed() / ctx.data.stepHz;
  addHazard(state, {
    ownerId: -1, owner: 'enemies', attack: SWEEP.split(',')[0]!.trim(), class: cls, phase: 'tell',
    shape: lane.shape,
    liveAt: lane.liveAt, endAt: lane.endAt, once: true, raw: host.raw(cls),
    // The card's rectangle, for the paint (BUILD-36): the whole lane in the tell, the band in the crossing.
    mark: { kind: 'stampede', shape: lane.mark, from: state.clock.tick },
    // The head row is launched early by the time it needs to reach the entry edge as the band does.
    own: { hand: BAND, sweep, stays: true, x: lane.from.x, y: lane.from.y, dx: d.x, dy: d.y, len: lane.len, launch: lane.liveAt - Math.floor(lane.enter / perTick) },
  });
}

export const crowSweep: Hand = {
  // The card under way, for the module's copy into Enemy.act (contract 3, E15).
  card: (): string => SWEEP,

  plays(e: Enemy): boolean {
    return e.owner === 'enemies' && e.role === ROLE;
  },

  /** The bands: each slides down its lane from the tick it is live; one whose flock is gone goes with it. */
  tick(state: State, ctx: Ctx): void {
    const tick = state.clock.tick;
    const perTick = sweepSpeed() / ctx.data.stepHz;
    const depth = num(SWEEP, 'frontDepth_L');
    const wide = num(SWEEP, 'laneWidth_L') / 2;
    for (const h of state.hazards) {
      if (h.own['hand'] !== BAND || h.phase === 'spent') continue;
      const own = h.own as { sweep: number; x: number; y: number; dx: number; dy: number; len: number };
      if (flockOf(state, own.sweep).length === 0) {
        h.phase = 'spent';
        continue;
      }
      if (h.phase !== 'live') continue;
      // The band's leading edge after this tick's step; its rear edge the band's depth behind, never
      // behind the lane's start: the rectangle across the lane, the lane's whole width. STAND-IN
      // (./hand.ts, laneStandIn): the capsule that lies in it hurts; the rectangle is the mark.
      const front = Math.min((tick - h.liveAt + 1) * perTick, own.len);
      const rear = Math.max(front - depth, 0);
      const x0 = own.x + own.dx * rear;
      const y0 = own.y + own.dy * rear;
      const x1 = own.x + own.dx * front;
      const y1 = own.y + own.dy * front;
      h.shape = laneStandIn(x0, y0, x1, y1, wide);
      if (h.mark) h.mark.shape = cardBox(x0, y0, x1, y1, wide);
    }
  },

  think(state: State, ctx: Ctx, e: Enemy, host: Host) {
    const k = keysOf(e);
    const play = playOf(e);
    const tick = state.clock.tick;
    if (play.sweep < 0) {
      // The body's first tick: its flock is the bodies that formed with it, its heading the director's.
      // The heading is SpawnRequest.heading (contract 3, E1), which the module wrote into the body's
      // facing at its spawn.
      play.sweep = e.spawnTick;
      lock(e, { x: k.fx, y: k.fy });
      e.vel = { x: 0, y: 0 };
      k.st = 'tell';
    }
    // "No Hook, no independent crow contacts" (l.114): the band alone hurts, on every tick of the flight.
    e.contact = false;
    let band = bandOf(state, play.sweep);
    if (!band && k.st === 'tell') {
      const flock = state.enemies.filter((o) => o.owner === 'enemies' && !o.gone && o.role === ROLE && o.spawnTick === e.spawnTick);
      // Keep a way out (l.39), before the lane is marked: the flock's first body asks for the lane it
      // would lock on this tick; with none the flock waits where it formed, outside the edge (l.648, "If
      // the start is obstructed, wait for the next safe tick").
      if (flock[0] === e) {
        const d = { x: k.dx, y: k.dy };
        const lane = laneOf(state, ctx, flock, d);
        if (mayBegin(host, e, laneLaid(lane))) lockSweep(state, ctx, host, lane, play.sweep, d);
      }
      band = bandOf(state, play.sweep);
    }
    if (k.st === 'tell') {
      k.until = band ? band.liveAt : tick;
      if (!band) {
        e.vel = { x: 0, y: 0 };
        return 'busy';
      }
      if (tick < (band.own['launch'] as number)) return 'busy';
      k.st = 'strike';
      k.until = band.endAt;
    }
    if (k.st === 'strike' && tick >= k.until) {
      // "0.40 s after crossing, harmless and outside the screen" (l.118): the flock flies on and is gone.
      k.st = 'recover';
      k.until = tick + ctx.ticks(num(SWEEP, 'recovery_s'));
    }
    if (k.st === 'recover' && tick >= k.until) {
      host.escape(e);
      return 'busy';
    }
    const stepLen = sweepSpeed() / ctx.data.stepHz;
    const went = host.step(e, k.dx * stepLen, k.dy * stepLen);
    e.vel = { x: k.dx * sweepSpeed() * went, y: k.dy * sweepSpeed() * went };
    return 'busy';
  },

  hold(): void {
    // A body that is held falls behind its flock; the band is the flock's and goes on.
  },

  leave(): void {
    // The band is the flock's, not a body's: the hand's tick ends it with the last of the flock.
  },
};
