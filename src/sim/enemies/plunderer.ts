// The Plunderer (game-plan/ENEMIES-behaviours.md l.486 to l.500): a body that flees the rider with its gold,
// bursts into a Sprint when he is close, wards a straight chase off once with a Back Kick, and escapes off
// the camera when its clock is over. It never hunts: the hand moves the body on every tick.
// "If the safe escape for the rider is not clear, continue running" (l.492): the kick asks the rider's way
// out of the host's door for a place, last of its questions, with the cone it would lay (Keep a way out,
// l.39); refused, it runs on and its one kick is still its own (tests/sim/enemies/plunderer-wayout.test.ts).
// NOT BUILT: the escape gates of the Walled Courtyard and the Bridge (l.488, BALANCE-feel.md l.307: the
// contract holds no gate; on every field the body flees as on the Open Field).
import { atan2, cos } from '../../core/math';
import { addHazard } from '../contract/index';
import type { Ctx, Enemy, JsonObject, State, Vec } from '../contract/index';
import { radians } from './bodies';
import type { Gait, Hand, Host, Laid } from './frame';
import { bagOf, bearing, dist, enter, hazardBy, keysOf, lock, over, spendOwn, strikeClass, takePlace, tierOf } from './hand';
import { classOf, has, marked, num, tougher, unmarked } from './reads';

const ROLE = 'Plunderer';
const KICK = 'Back Kick, Plunderer';

// The role's own measures (`burstWithin_L`, `plunderer_burst_s`, `plunderer_burst_rest_s`: ENEMIES-behaviours.md
// l.488) stand in the plan's prose alone and the data names none of them: the body runs with no burst until
// it does (burstOf below asks for each by its name).

/** The hand's bag on a body: the tick it was first seen, its burst's two clocks, and its one kick. */
interface Play extends JsonObject { seenAt: number; burstUntil: number; restUntil: number; kicked: boolean }

function playOf(e: Enemy): Play {
  return bagOf<Play>(e, 'plunderer', () => ({ seenAt: -1, burstUntil: 0, restUntil: 0, kicked: false }));
}

/** The burst of the role: how near the rider starts it, how long it runs, how long the body then only runs. */
export interface Burst { within_L: number; burst_s: number; rest_s: number }

/**
 * The burst as the data names it (l.488; l.500, "Tougher tier ... shortens `plunderer_burst_rest_s`"), or
 * null while the data names no part of it.
 */
export function burstOf(state: State, ctx: Ctx): Burst | null {
  const settings = ctx.data.tables.settings as Record<string, { value: unknown } | undefined>;
  const setting = (name: string): number | null => {
    const v = settings[name]?.value;
    return typeof v === 'number' ? v : null;
  };
  const burst = setting('plunderer_burst_s');
  const rest = setting('plunderer_burst_rest_s');
  if (burst === null || rest === null || !has(KICK, 'burstWithin_L')) return null;
  return { within_L: num(KICK, 'burstWithin_L'), burst_s: burst, rest_s: tougher(state, ctx) ? num(KICK, 'tougher_burstRest_s') : rest };
}

/**
 * The gait of this tick (l.488): "Once within 1.20 L of the rider, can Sprint for `plunderer_burst_s`, then
 * Run for at least `plunderer_burst_rest_s` before bursting again."
 */
export function gaitAt(play: { burstUntil: number; restUntil: number }, tick: number, near: boolean, burstTicks: number, restTicks: number): Gait {
  if (tick < play.burstUntil) return 'Sprint';
  if (near && tick >= play.restUntil) {
    play.burstUntil = tick + burstTicks;
    play.restUntil = play.burstUntil + restTicks;
    return 'Sprint';
  }
  return 'Run';
}

/** How far a place lies past the edge of the view (0 or less: inside it). */
function past(view: State['view'], p: Vec): number {
  return Math.max(Math.abs(p.x - view.x) - view.w / 2, Math.abs(p.y - view.y) - view.h / 2);
}

const AXES: readonly Vec[] = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }];

/**
 * The way a body flees (l.488, the Open Field: "flee toward the camera edge away from the rider"): straight
 * away from him. While its clock runs ("Do not escape before that clock expires") a step that would carry
 * it off the camera is not taken.
 * PICK (ENEMIES-behaviours.md l.488 says of a gate reached early, "take the open tangent that increases
 * distance from the rider and turn back when eligible", and of the Open Field's edge nothing): the edge of
 * the camera is read as that gate: of the ways along the edge that keep the body on camera, the one most
 * away from the rider.
 */
export function fleeWay(view: State['view'], pos: Vec, rider: Vec, held: boolean, len: number, fallback: Vec): Vec {
  const away = bearing(rider, pos, fallback);
  if (!held) return away;
  // A body not yet on camera may come nearer, never go farther out.
  const limit = Math.max(past(view, pos), 0);
  const legal = (d: Vec): boolean => past(view, { x: pos.x + d.x * len, y: pos.y + d.y * len }) <= limit;
  if (legal(away)) return away;
  let best: Vec | null = null;
  let bestDot = -Infinity;
  for (const d of AXES) {
    const dot = d.x * away.x + d.y * away.y;
    if (legal(d) && dot > bestDot) {
      best = d;
      bestDot = dot;
    }
  }
  return best ?? away;
}

export const plunderer: Hand = {
  // The body stays planted for the tell of its close strike or its shot (ENEMIES-behaviours.md l.36), and
  // for the strike (l.496, "feet anchor stays until Recovery"; the manager's BUILD-31, item 7 (f): no push in a pose
  // written planted). The Recovery takes the class's push.
  planted: (e: Enemy): boolean => keysOf(e).st === 'tell' || keysOf(e).st === 'strike',

  // The card under way, for the module's copy into Enemy.act (contract 3, E15).
  card: (): string => KICK,

  plays(e: Enemy): boolean {
    return e.role === ROLE && tierOf(e) !== null;
  },

  think(state: State, ctx: Ctx, e: Enemy, host: Host) {
    const k = keysOf(e);
    const play = playOf(e);
    const tick = state.clock.tick;
    const rider = state.rider.pos;
    if (k.st === 'tell') {
      e.vel = { x: 0, y: 0 };
      if (!over(state, e)) return 'busy';
      // S1 (l.496): the cone behind the body, where it stood through the tell ("Do not move the Cone").
      enter(state, ctx, e, 'strike', num(KICK, 'strike_s'));
      if (!hazardBy(state, k.hz)) {
        const cls = strikeClass(state, ctx, e, classOf(KICK));
        const shape = coneOf(e);
        const none = unmarked(KICK, tierOf(e) === 'regular', shape, tick);
        k.hz = addHazard(state, {
          ownerId: e.id, owner: 'enemies', attack: KICK.split(',')[0]!.trim(), class: cls, phase: 'live',
          shape, liveAt: tick, endAt: k.until, once: true, raw: host.raw(cls), own: {},
          ...(none ? { mark: none } : {}),
        }).id;
      }
      return 'busy';
    }
    if (k.st === 'strike') {
      if (over(state, e)) enter(state, ctx, e, 'recover', num(KICK, 'recovery_s'));
      return 'busy';
    }
    if (k.st === 'recover') {
      if (!over(state, e)) return 'busy';
      // R3 (l.497): back to the Run away from the rider; "It does not gain a free Sprint because it attacked".
      k.st = 'move';
      k.hz = -1;
    }

    // The clock of its escape starts when it is first seen (l.488, "on first visible entry").
    if (play.seenAt < 0 && past(state.view, e.pos) < e.radius) play.seenAt = tick;
    const eligible = play.seenAt >= 0 && tick >= play.seenAt + ctx.ticks(ctx.data.number('gold_runner_escape_s'));
    if (eligible && past(state.view, e.pos) >= e.radius) {
      // Off the camera with its clock over: the escape is done, and pays nothing (l.488). Contract 3, V2
      // (SOUND.md, E034, "A plunderer gets away").
      ctx.emit({ type: 'enemyBeat', id: e.id, body: e.body, beat: 'escape' });
      host.escape(e);
      return 'busy';
    }
    const d = dist(e.pos, rider);
    const burst = burstOf(state, ctx);
    const gait = gaitAt(play, tick, burst !== null && d <= burst.within_L, burst ? ctx.ticks(burst.burst_s) : 0, burst ? ctx.ticks(burst.rest_s) : 0);
    const len = host.stride(e, gait);
    // PICK (ENEMIES-behaviours.md l.488, "Start `gold_runner_escape_s` on first visible entry", says nothing
    // of the way it comes into view): until it is seen it runs at the rider, as an arrival of the waves does.
    const way = play.seenAt < 0 ? bearing(e.pos, rider, { x: k.fx, y: k.fy }) : fleeWay(state.view, e.pos, rider, !eligible, len, { x: k.fx, y: k.fy });

    // Back Kick (l.492): the rider trails within its range and behind the flee bearing, the body is in no
    // burst, and it has not kicked in this life.
    // PICK (ENEMIES-behaviours.md l.492, "behind the flee bearing", names no angle): behind is inside the
    // kick's own cone about the reverse of the flee bearing, so that no warning starts for a rider the
    // cone could not reach.
    const toRider = bearing(e.pos, rider, { x: 0 - way.x, y: 0 - way.y });
    const behind = 0 - (toRider.x * way.x + toRider.y * way.y) >= cos(radians(num(KICK, 'cone_deg')) / 2);
    // Keep a way out (l.39): the cone behind the exit bearing, from the tell's end through the strike.
    const laid = (): Laid[] => {
      const from = tick + ctx.ticks(num(KICK, 'tell_s'));
      return [{ shape: coneOf(e, { dx: way.x, dy: way.y }), from, to: from + ctx.ticks(num(KICK, 'strike_s')) }];
    };
    if (!play.kicked && play.seenAt >= 0 && gait !== 'Sprint' && d <= num(KICK, 'range_L') && behind && host.mayStart(e) && takePlace(host, e, laid)) {
      play.kicked = true;
      // W3 (l.495): "The grounded exit bearing and warning lock together."
      lock(e, way);
      e.vel = { x: 0, y: 0 };
      enter(state, ctx, e, 'tell', num(KICK, 'tell_s'));
      k.hz = -1;
      // No ground mark for a regular (l.493); the cone from W1 for an elite, a giant, a boss or a lord (l.494).
      if (marked(KICK, tierOf(e) === 'regular')) {
        const cls = strikeClass(state, ctx, e, classOf(KICK));
        k.hz = addHazard(state, {
          ownerId: e.id, owner: 'enemies', attack: KICK.split(',')[0]!.trim(), class: cls, phase: 'tell',
          shape: coneOf(e), liveAt: k.until, endAt: k.until + ctx.ticks(num(KICK, 'strike_s')), once: true, raw: host.raw(cls), own: {},
        }).id;
      }
      return 'busy';
    }

    const went = host.step(e, way.x * len, way.y * len);
    const speed = len * ctx.data.stepHz * went;
    e.vel = { x: way.x * speed, y: way.y * speed };
    k.fx = way.x;
    k.fy = way.y;
    return 'busy';
  },

  hold(): void {
    // One hazard, the module's to shift (ai.hz); the escape's clock is the level's and runs on.
  },

  leave(state: State, _ctx: Ctx, e: Enemy): void {
    spendOwn(state, e);
  },
};

/** The kick's cone: behind the body's locked exit bearing, from its place (l.496). */
function coneOf(e: Enemy, k: { dx: number; dy: number } = keysOf(e)): { kind: 'sector'; x: number; y: number; rInner: number; rOuter: number; dir: number; halfAngle: number } {
  return { kind: 'sector', x: e.pos.x, y: e.pos.y, rInner: 0, rOuter: num(KICK, 'reach_L'), dir: atan2(0 - k.dy, 0 - k.dx), halfAngle: radians(num(KICK, 'cone_deg')) / 2 };
}
