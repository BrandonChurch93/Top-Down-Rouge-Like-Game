// The Crow Sweep (game-plan/ENEMIES-behaviours.md l.112 to l.121): the event of the Carrion Crow-Swarm. A
// flock forms outside one edge of the screen, its lane is marked for the stampede's warning, and it crosses
// to the far edge of the view as it stood at the lock; only the front band of the lane hurts. The director
// decides when and where the flock forms (src/sim/director/sweep.ts) and gives each body its heading; all
// that follows is here.
import { addHazard, insideBounds } from '../contract/index';
import type { AnyShape, Ctx, Enemy, Hazard, JsonObject, State, Vec } from '../contract/index';
import type { Hand, Host, Laid } from './frame';
import { bagOf, cardBox, keysOf, lock, mayBegin, rooted } from './hand';
import { classOf, num } from './reads';

const ROLE = 'Swarmer (event)';
const SWEEP = 'Crow Sweep, Carrion Crow-Swarm event only';

/** The word the hazard of a sweep carries in Hazard.own.hand. */
const BAND = 'crow.band';

/**
 * The word in the bag of a crow whose flock a take-up found before its launch (O3475; `anew`, below): true
 * from the door to the body's first thought after it, absent on every other body. The director reads it by
 * the same word in its own door, which runs after this module's (src/sim/director/sweep.ts, SWEEP_KEPT): it
 * leaves such a body where its flock formed and says the sweep again.
 */
export const KEPT_FLOCK = 'flockKept';

/**
 * The hand's bag on a body: the sweep it flies in (the tick its flock formed); how far its crossing takes
 * it from where it stood at the lock and how far of that it has flown (L); the tick its recovery ends (-1
 * until its crossing has ended). A body a root stopped in its flight carries `short` 1 beside them from that
 * tick (written by its name, as the Charger's; absent on any other).
 */
interface Play extends JsonObject { sweep: number; fly: number; flown: number; rest: number }

/** True for a body a root stopped in its flight: it flies no more of its crossing. */
const stopped = (o: Enemy): boolean => playOf(o)['short'] === 1;

function playOf(e: Enemy): Play {
  return bagOf<Play>(e, 'crow', () => ({ sweep: -1, fly: 0, flown: 0, rest: -1 }));
}

/**
 * The steps a body that still flies has left to the last step of its crossing: the flight's own sum, step
 * for step as `think` flies it, so that the count is the one the flight will make.
 */
function stepsLeft(ctx: Ctx, play: Play): number {
  const perTick = sweepSpeed() / ctx.data.stepHz;
  let flown = play.flown;
  let steps = 0;
  while (flown < play.fly) {
    const stepLen = Math.min(perTick, play.fly - flown);
    if (!(stepLen > 0)) break;
    flown += stepLen;
    steps += 1;
  }
  return steps;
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

/** The bodies of a flock that still fly their sweep: all but those a root stopped. */
function flyingOf(state: State, sweep: number): Enemy[] {
  return flockOf(state, sweep).filter((o) => !stopped(o));
}

/**
 * The lock (l.117, "straight from entry edge to the opposite camera boundary sampled at lock"): the lane runs
 * along the flock's heading through the middle of its head row, from where that line enters the view to
 * where it leaves it. The mark is laid for the stampede's warning (l.115) and the band is live from its end
 * for the crossing's time, "the locked distance divided by that speed".
 * The lane is its card's rectangle and the band the rectangle across it, as deep as the band (the manager's
 * BUILD-36 of Dec 3, 2026: "nothing of a lane hurts beyond its card's rectangle"; GAME-PLAN-settings.md
 * l.133): what hurts, what is told and what Keep a way out asks with is the rectangle itself, corner to
 * corner (./hand.ts, cardBox; the keeper's row O778); the hazard's mark (`mark`) is the same rectangle.
 */
interface Lane {
  from: Vec; len: number; enter: number; r: number; liveAt: number; endAt: number; shape: AnyShape; mark: AnyShape;
  /**
   * How far the crossing takes every body of the flock from where it stands at the lock (L). The crossing's
   * end is the whole flock's (l.118, "Recovery: 0.40 s after crossing, harmless and outside the screen"; the
   * manager's reading BUILD-41A 4 (a) of Dec 4, 2026: "the whole group past the far view edge as locked ...
   * at the crossing's end"): its hindmost body then stands its radius and `spawn_ring_margin_L` past the far
   * edge of the view as locked, the near end's mirror, and the head row the flock's own depth further out.
   */
  fly: number;
}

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
  const depth = head - Math.min(...flock.map(along));
  const out = ctx.data.number('spawn_ring_margin_L') + Math.max(...flock.map((o) => o.radius));
  return {
    from, len, enter, r, liveAt, endAt: liveAt + Math.ceil(len / perTick), fly: enter + len + out + depth,
    shape: cardBox(from.x, from.y, from.x + d.x * len, from.y + d.y * len, r),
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

/**
 * Both ends of a crossing lie inside the walls (the manager's reading of Dec 4, 2026, BUILD-41A 4 (a): "a
 * body pressed to a wall in view is neither" harmless nor outside the screen): every body of the flock is
 * strictly inside them where it stands and where the crossing would leave it. On an Open Field always.
 */
function endsInside(state: State, flock: Enemy[], lane: Lane, d: Vec): boolean {
  const b = state.field.bounds;
  if (b === undefined || b === null) return true;
  return flock.every((o) => insideBounds(b, o.pos.x, o.pos.y, o.radius) && insideBounds(b, o.pos.x + d.x * lane.fly, o.pos.y + d.y * lane.fly, o.radius));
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
    own: { hand: BAND, sweep, stays: true, x: lane.from.x, y: lane.from.y, dx: d.x, dy: d.y, len: lane.len, launch: lane.liveAt - Math.floor(lane.enter / perTick), fly: lane.fly },
  });
}

export const crowSweep: Hand = {
  // O158 (Hand.anew), and the keeper's row O3475 behind it: what a take-up from the store makes of a sweep.
  // A FLOCK THAT WAS LAUNCHED (a body of it stood in its strike or past it at the save) flies no second
  // sweep. PICK (the row's "a warned event of the director begins its warning again whole" speaks of the
  // events the director marks; a sweep under way is its flock's own, and the take-up puts each body on a
  // place of its own, so the flock that flew it is no more; ENEMIES-behaviours.md l.118 gives the flock its
  // end, "after crossing, harmless ... disperses"): the body's crossing is over. It rests its card's Recovery
  // where the take-up puts it, harmless, and leaves as every crow does (Host.escape: no kill, no reward);
  // the next sweep comes at its own time. A crow that was held back while its flock was launched goes with
  // its flock.
  // A FLOCK NOT YET LAUNCHED (O3475: "a crow flock not launched at the save is warned again whole and sweeps
  // once"; exact-rules l.119, H1, "Do not attempt to save ... tell progress": the tell is not kept, the
  // sweep is): the body's bag is left new, so on its first thought it forms its flock again with the bodies
  // of its birth tick, heading as the director told it (the heading of its bag, which the door keeps), and
  // the flock's first body marks the lane anew for a whole warning of the stampede from that tick (think,
  // below). The word KEPT_FLOCK tells the director to leave the body where its flock formed.
  // PICK (H4, "place the saved enemy counts at legal screen-edge positions", l.125, speaks of the waves; a
  // flock stands formed "outside one screen edge", ENEMIES-behaviours.md l.114, which is such a place, and a
  // flock put on drawn places is no flock): it stands where it formed, and its lane is locked on the view of
  // the tick it is marked on, as a flock whose lock waited is. To undo: ask the director for a new plan of
  // the flock (pickSweep) in its door.
  // PICK (no line names a flock of which one crow alone was not launched and every launched one is gone at
  // the save): that crow is a flock not launched, of one. To undo: a word of the sweep kept in the bag of
  // each body at its launch.
  // The door lays the bodies anew one after another in the list's order: a body before this one in the
  // list is read by its new bag (rested here: `rest` set), one after it by the bag it was saved with.
  anew(state: State, ctx: Ctx, e: Enemy, old: JsonObject): void {
    const launched = (bag: JsonObject): boolean => {
      const flew = bag['crow'] as Play | undefined;
      return bag['st'] === 'strike' || bag['st'] === 'recover' || (flew !== undefined && flew.rest >= 0);
    };
    const flock = state.enemies.filter((o) => o.owner === 'enemies' && !o.gone && o.role === ROLE && o.spawnTick === e.spawnTick);
    if (!flock.some((o) => launched(o === e ? old : o.ai))) {
      e.ai[KEPT_FLOCK] = true;
      return;
    }
    const play = playOf(e);
    play.sweep = e.spawnTick;
    play.rest = state.clock.tick + ctx.ticks(num(SWEEP, 'recovery_s'));
  },

  // "No knockback during crossing, ordinary push if hit before launch" (l.118; O347; l.28, "Ignore external
  // push during authored strike travel"): from its launch until the band has reached the far edge no push
  // moves a body; the tell before the launch keeps the class's push. The frame asks a hand of a body in its
  // tell or its strike alone (./index.ts, planted): in the flight out past the far edge, after the band's
  // end, the body stands in 'recover' and takes its class's push as in the Recovery.
  planted: (e: Enemy): boolean => keysOf(e).st === 'strike',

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
      // A band none of whose flock flies on is gone: the flock is gone, or a root stopped the last of it.
      if (flyingOf(state, own.sweep).length === 0) {
        h.phase = 'spent';
        continue;
      }
      if (h.phase !== 'live') continue;
      // The band's leading edge after this tick's step; its rear edge the band's depth behind, never
      // behind the lane's start: the rectangle across the lane, the lane's whole width, which hurts corner
      // to corner and is the mark (./hand.ts, cardBox; the keeper's row O778).
      const front = Math.min((tick - h.liveAt + 1) * perTick, own.len);
      const rear = Math.max(front - depth, 0);
      const x0 = own.x + own.dx * rear;
      const y0 = own.y + own.dy * rear;
      const x1 = own.x + own.dx * front;
      const y1 = own.y + own.dy * front;
      h.shape = cardBox(x0, y0, x1, y1, wide);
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
      // After a take-up before the launch (O3475, `anew`) this is the flock's first tick again: the word
      // the director read in its door has done its work.
      play.sweep = e.spawnTick;
      delete e.ai[KEPT_FLOCK];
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
        // On a level with walls a lane is locked only where both its ends lie inside them (endsInside): the
        // director forms the flock at such an edge (its sweep.ts), and a flock whose lock waited is asked
        // again with the view of the tick it locks on.
        if (endsInside(state, flock, lane, d) && mayBegin(host, e, laneLaid(lane))) lockSweep(state, ctx, host, lane, play.sweep, d);
      }
      band = bandOf(state, play.sweep);
    }
    if (k.st === 'tell') {
      // The tell ends on the step the body is launched (contract 3, E15, "`until` the tick it ends"; the
      // keeper's row O3046), which is the band's `launch` and not the step the band goes live: the head row
      // leaves early by the time it needs to reach the entry edge. A flock that waits for its lane names
      // this step: its end is not known before the lane is marked.
      k.until = band ? (band.own['launch'] as number) : tick;
      if (!band) {
        e.vel = { x: 0, y: 0 };
        return 'busy';
      }
      if (tick < (band.own['launch'] as number)) return 'busy';
      k.st = 'strike';
      k.until = band.endAt;
      play.fly = band.own['fly'] as number;
      play.flown = 0;
    }
    if (play.rest < 0 && rooted(state, e)) {
      // A root in the crossing (O347; l.28: "If Root interrupts a travelling strike, stop the body, clear the
      // unreached mark immediately and enter Recovery at the stop point"; BALANCE-build.md LR80, "A root
      // stops travel and nothing else: a tell runs on"; a root that still holds at the launch stops the
      // crossing on its first tick): the body flies no farther and its Recovery begins where it is. The band
      // is the flock's and no body's: it slides on before the bodies that still fly, and is cleared on the
      // tick the last of them is stopped.
      // PICK (l.118 gives the Recovery "after crossing, harmless and outside the screen" and names none for a
      // body stopped inside it): the card's own Recovery, where the body stands, and at its end the body
      // leaves as every crow does (Host.escape: no kill, no reward). The flight out past the far edge, after
      // the band's end, is the same travel and stops the same way. To undo: this block and `stopped`.
      play['short'] = 1;
      play.flown = play.fly;
      k.st = 'recover';
      play.rest = tick + ctx.ticks(num(SWEEP, 'recovery_s'));
      k.until = play.rest;
      if (band && flyingOf(state, play.sweep).length === 0) band.phase = 'spent';
    }
    // The band has reached the far edge: from here the flock is harmless (l.118).
    if (k.st === 'strike' && tick >= k.until) k.st = 'recover';
    if (play.rest >= 0) {
      // "0.40 s after crossing, harmless and outside the screen" (l.118): the recovery, then the flock is gone.
      // PICK (l.118 names the recovery's poses, "flock opens ... banks up ... disperses", and no way for it):
      // the body rests where its crossing ended, its whole circle past the screen; the flight does not go on
      // through the recovery, so that the crossing's far end is one place, which a wall may be asked of. To
      // undo: step on below while `tick < play.rest`.
      e.vel = { x: 0, y: 0 };
      if (tick >= play.rest) host.escape(e);
      return 'busy';
    }
    // The crossing: each body flies its heading until the flock's hindmost body is out past the far edge
    // (Lane.fly), the last step cut to end on that place.
    const stepLen = Math.min(sweepSpeed() / ctx.data.stepHz, play.fly - play.flown);
    let went = 0;
    if (stepLen > 0) {
      went = host.step(e, k.dx * stepLen, k.dy * stepLen);
      play.flown += stepLen * went;
    }
    e.vel = { x: k.dx * sweepSpeed() * went, y: k.dy * sweepSpeed() * went };
    // A body a wall stops has ended its crossing where it stands: none flies on at a wall.
    if (stepLen <= 0 || went < 1 || play.flown >= play.fly) {
      play.flown = play.fly;
      k.st = 'recover';
      play.rest = tick + ctx.ticks(num(SWEEP, 'recovery_s'));
      k.until = play.rest;
    } else if (k.st === 'recover') {
      // The flight out past the far edge, after the band's end: the recovery ends on the step the body is
      // gone, its flight's last step and the Recovery's time after it (E15; the keeper's row O3047).
      k.until = tick + stepsLeft(ctx, play) + ctx.ticks(num(SWEEP, 'recovery_s'));
    }
    return 'busy';
  },

  hold(state: State, _ctx: Ctx, e: Enemy): void {
    // RULED, the reading stands (the manager's BUILD-57, point 10 (c), work/manager/BUILD-57.md l.62, "The
    // other two picks stand", of the lead's mail 43, point 7: "a crow frozen before the launch falls
    // behind"). The lane and the band (ENEMIES-behaviours.md l.112 to l.121) are one mark of the whole
    // flock. What the band times: the flock's crossing (liveAt, the end of the stampede's warning; endAt, the
    // tick it reaches the far edge; own.launch, the tick the head row leaves). Whose it is: the flock's (one
    // hazard a sweep, of no one bird), so LR80, which stops the frozen body's own clocks and marks
    // (BALANCE-build.md l.94), does not stop it: the band goes on and a bird that is held falls behind it.
    // A bird's own clock, its recovery, stands with it (LR80).
    const play = playOf(e);
    if (play.rest >= 0) play.rest += 1;
    // What the body's act names as its end (contract 3, E15; the keeper's row O3046). The frame has moved
    // it a step on with every other clock of the body (./index.ts, standStill), which is the truth of the
    // strike, of the flight out and of the rest: each is the body's own and stands with it. The tell's end
    // is not the body's: it is launched on the band's `launch`, or on the step its hold ends when that is
    // later (the ruling above: the band goes on and the held bird falls behind).
    const k = keysOf(e);
    const band = k.st === 'tell' ? bandOf(state, play.sweep) : undefined;
    if (band) k.until = Math.max(band.own['launch'] as number, e.stunUntil);
  },

  leave(): void {
    // The band is the flock's, not a body's: the hand's tick ends it with the last of the flock.
  },
};
