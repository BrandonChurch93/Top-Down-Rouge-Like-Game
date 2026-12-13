// The Plunderer (game-plan/ENEMIES-behaviours.md l.486 to l.500): a body that flees the rider with its gold,
// bursts into a Sprint when he is close, wards a straight chase off once with a Back Kick, and escapes when
// its clock is over: off the camera on an Open Field, by an escape gate on a field with walls (l.488;
// BALANCE-feel.md l.307, the gates; the contract's FieldGate, gatesNear and GATE_PASSER). It never hunts: the
// hand moves the body on every tick.
// "If the safe escape for the rider is not clear, continue running" (l.492): the kick asks the rider's way
// out of the host's door for a place, last of its questions, with the cone it would lay (Keep a way out,
// l.39); refused, it runs on and its one kick is still its own (tests/sim/enemies/plunderer-wayout.test.ts).
import { atan2, cos } from '../../core/math';
import { GATE_PASSER, addHazard, firstHit, gatesNear, moveRound, solidsOf, stopsFlier, stopsGround } from '../contract/index';
import type { Bounds, Ctx, Enemy, FieldGate, JsonObject, Solid, State, Vec } from '../contract/index';
import { radians } from './bodies';
import type { Gait, Hand, Host, Laid } from './frame';
import { bagOf, bearing, dist, enter, hazardBy, keysOf, lock, over, spendOwn, strikeClass, takePlace, tierOf } from './hand';
import { classOf, has, marked, num, tougher, unmarked } from './reads';

const ROLE = 'Plunderer';
const KICK = 'Back Kick, Plunderer';

// The role's own measures (`burstWithin_L`, `plunderer_burst_s`, `plunderer_burst_rest_s`: ENEMIES-behaviours.md
// l.488) are asked of the data, each by its name (burstOf below): where the data names all three the body
// bursts, and where it names none of them it runs with no burst.

/** The hand's bag on a body: the tick it was first seen, its burst's two clocks, and its one kick. (Read by the tests' bed, which lays a spent burst before a kick.) */
export interface Play extends JsonObject { seenAt: number; burstUntil: number; restUntil: number; kicked: boolean }

export function playOf(e: Enemy): Play {
  return bagOf<Play>(e, 'plunderer', () => ({ seenAt: -1, burstUntil: 0, restUntil: 0, kicked: false }));
}

/** The burst of the role: how near the rider starts it, how long it runs, how long the body then only runs. */
export interface Burst { within_L: number; burst_s: number; rest_s: number }

/**
 * The burst as the data names it (l.488; l.500, "Tougher tier ... shortens `plunderer_burst_rest_s`"), or
 * null while the data names no part of it. The rest is the body's own: the shorter one of a tougher body
 * (./reads.ts, tougher: the director's word, no number of the level), the data's of a plain one and where
 * no body is asked of.
 */
export function burstOf(_state: State, ctx: Ctx, e?: Enemy): Burst | null {
  const settings = ctx.data.tables.settings as Record<string, { value: unknown } | undefined>;
  const setting = (name: string): number | null => {
    const v = settings[name]?.value;
    return typeof v === 'number' ? v : null;
  };
  const burst = setting('plunderer_burst_s');
  const rest = setting('plunderer_burst_rest_s');
  if (burst === null || rest === null || !has(KICK, 'burstWithin_L')) return null;
  return { within_L: num(KICK, 'burstWithin_L'), burst_s: burst, rest_s: e !== undefined && tougher(e) ? num(KICK, 'tougher_burstRest_s') : rest };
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

// THE GATES (the lead's order of Dec 4, 2026, 12:18 AM MT; ENEMIES-behaviours.md l.488, "In Walled Courtyard
// and Bridge flee toward a legal authored NPC-only escape gate ... never through a wall or merely out of
// view"; BALANCE-feel.md l.307, "solid to the knight and ordinary enemies, passable only by an escaping
// Plunderer once its chase timer ends").

type Side = 'x0' | 'x1' | 'y0' | 'y1';

/** The walls of the field, or null on an Open Field. */
function wallsOf(state: State): Bounds | null {
  const b = state.field.bounds;
  return b === undefined || b === null ? null : b;
}

/** The side of the walls a gate stands in: its middle lies exactly on that bound's line (the contract's FieldGate). */
function sideOf(b: Bounds, g: FieldGate): Side {
  if (g.along === 'x') return g.y === b.y0 ? 'y0' : 'y1';
  return g.x === b.x0 ? 'x0' : 'x1';
}

/** The unit way out of the field through a gate: across its wall. */
function outOf(b: Bounds, g: FieldGate): Vec {
  const side = sideOf(b, g);
  return { x: side === 'x0' ? -1 : side === 'x1' ? 1 : 0, y: side === 'y0' ? -1 : side === 'y1' ? 1 : 0 };
}

/** The gate's mouth for a body of this radius: the place before its middle where the body's edge is on the bound's line. */
function mouthOf(b: Bounds, g: FieldGate, r: number): Vec {
  const out = outOf(b, g);
  return { x: g.x - out.x * r, y: g.y - out.y * r };
}

/** How far a place lies from the gate's middle along its wall, and how far past the bound's line (over 0: past it). */
function inGate(b: Bounds, g: FieldGate, p: Vec): { off: number; past: number } {
  const out = outOf(b, g);
  return { off: Math.abs(g.along === 'x' ? p.x - g.x : p.y - g.y), past: (p.x - g.x) * out.x + (p.y - g.y) * out.y };
}

/** True when the straight way from a place to another passes within `r` L of a third. */
function passesBy(from: Vec, to: Vec, at: Vec, r: number): boolean {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len2 = dx * dx + dy * dy;
  const t = len2 > 0 ? Math.min(1, Math.max(0, ((at.x - from.x) * dx + (at.y - from.y) * dy) / len2)) : 0;
  return dist({ x: from.x + dx * t, y: from.y + dy * t }, at) < r;
}

/**
 * How far round a body the gates are asked of the field.
 * PICK (ENEMIES-behaviours.md l.488 names "reachable gates" and no reach; BALANCE-feel.md l.307, the Bridge's
 * gates stand "so a reachable gate away from the knight always lies nearby"): the walls' own measure, each
 * walled way's width, and one spacing of the Bridge's gates more where a way is open, so that every gate of
 * a Courtyard and the nearest of each parapet both ways along a Bridge are asked. To undo: the sum below.
 */
export function gateReach(state: State, ctx: Ctx): number {
  const b = wallsOf(state);
  if (b === null) return 0;
  const span = (lo: number | null, hi: number | null): number | null => (lo === null || hi === null ? null : hi - lo);
  const w = span(b.x0, b.x1);
  const h = span(b.y0, b.y1);
  return (w ?? 0) + (h ?? 0) + (w === null || h === null ? ctx.data.number('bridge_escape_gate_spacing_L') : 0);
}

/**
 * The gate a fleeing body makes for (l.488): "Prefer reachable gates on the half away from the rider, then
 * the shortest legal path, then gate authoring order. If all gates on that half are blocked, select the
 * nearest reachable gate on the other half without crossing the rider's body"; null when none is reachable
 * ("If none is reachable yet, keep running along clear floor away from the rider and recheck on the next
 * steering update"). `gates` is the field's list in its authoring order; `solids` what stands on the floor
 * between the walls.
 * PICK (l.488 names a "legal path" and no way to find one; BALANCE-feel.md l.305 keeps "clear axial lanes
 * to all four gates"): a gate is reachable when the body's circle goes straight from where it stands to the
 * gate's mouth and meets no solid; its path is that line. To undo: the test of `firstHit` below.
 * PICK (l.488, "the half away from the rider", names no line that halves the field): the half is cut at the
 * body's own place, across the line from the rider to it: a gate is on it when the way to it leads no
 * nearer the rider. To undo: the sign below.
 */
export function pickGate(gates: readonly FieldGate[], b: Bounds, pos: Vec, r: number, rider: Vec, riderR: number, solids: readonly Solid[]): FieldGate | null {
  let best: FieldGate | null = null;
  let bestD = 0;
  let bestAway = false;
  for (const g of gates) {
    const m = mouthOf(b, g, r);
    if (firstHit(solids, pos.x, pos.y, m.x, m.y, r) !== null) continue;
    const away = (g.x - pos.x) * (pos.x - rider.x) + (g.y - pos.y) * (pos.y - rider.y) >= 0;
    if (!away && passesBy(pos, m, rider, r + riderR)) continue;
    const d = dist(pos, m);
    if (best === null || (away && !bestAway) || (away === bestAway && d < bestD)) {
      best = g;
      bestD = d;
      bestAway = away;
    }
  }
  return best;
}

/** True for a Plunderer on a field with walls: his escape is by a gate alone. */
export function gateRunner(state: State, e: Enemy): boolean {
  return e.role === ROLE && tierOf(e) !== null && wallsOf(state) !== null;
}

/**
 * True for a Plunderer in its own escape sequence (ENEMIES-behaviours.md l.29, "Do not cull an active
 * edge-cued attack or a Plunderer in its own escape sequence"): the far removal leaves it on any field.
 * PICK (ENEMIES-behaviours.md l.29 names the sequence and not its first tick; l.488, "Start
 * `gold_runner_escape_s` ... on first visible entry. Do not escape before that clock expires ... no
 * disappearance short of it"; BALANCE.md l.197, "flees, escapes after 20 s off screen"): the sequence runs
 * from the tick the escape's clock starts, the tick the body is first seen, to its escape; a runner that
 * was never seen is in none. To undo: read `clockOver` here for `seenAt`, with the state and the ctx.
 */
export function escaping(e: Enemy): boolean {
  return e.role === ROLE && tierOf(e) !== null && playOf(e).seenAt >= 0;
}

function clockOver(state: State, ctx: Ctx, play: Play): boolean {
  return play.seenAt >= 0 && state.clock.tick >= play.seenAt + ctx.ticks(ctx.data.number('gold_runner_escape_s'));
}

/**
 * True for the one body a gate lets through (BALANCE-feel.md l.307; the contract's GATE_PASSER: "Its asker
 * hands it ONLY for a Plunderer whose escape clock has run out"): a Plunderer on a field with walls whose
 * `gold_runner_escape_s` is over (l.488, "Do not escape before that clock expires").
 */
export function passesGates(state: State, ctx: Ctx, e: Enemy): boolean {
  return gateRunner(state, e) && clockOver(state, ctx, playOf(e));
}

/**
 * Where the escaping Plunderer stands in a gate, for the hold at the walls: the side of the walls whose line
 * he may pass (his middle lies in the gate's opening, his whole circle clear of its two jambs), and whether
 * he has crossed (l.488, "only crossing an authored gate on a walled field ... finishes the escape": his
 * middle past the bound's line within the gate's width, the contract's FieldGate). Null for every other
 * body, and for him anywhere else.
 */
export function gatePass(state: State, ctx: Ctx, e: Enemy): { side: Side; crossed: boolean } | null {
  if (!passesGates(state, ctx, e)) return null;
  const b = wallsOf(state)!;
  let best: { side: Side; crossed: boolean } | null = null;
  let bestPast = 0;
  // The gates whose middle lies within one gate's width of him: the opening's half and his own depth in it.
  for (const g of gatesNear(state, ctx, e.pos, ctx.data.number('escape_gate_width_L'))) {
    const at = inGate(b, g, e.pos);
    if (at.off > g.width / 2 - e.radius) continue;
    if (best === null || at.past > bestPast) {
      best = { side: sideOf(b, g), crossed: at.past > 0 };
      bestPast = at.past;
    }
  }
  return best;
}

/** The escape's end (l.488, "Escape pays nothing"): the beat of it (contract 3, V2; SOUND.md, E034), and the body leaves. */
export function escapes(ctx: Ctx, e: Enemy, host: Host): void {
  ctx.emit({ type: 'enemyBeat', id: e.id, body: e.body, beat: 'escape' });
  host.escape(e);
}

/** The solids that stop him on this tick: every one that stops a ground body, but a gate once his clock is over. */
function floorOf(state: State, eligible: boolean): readonly Solid[] {
  return solidsOf(state).filter((s) => (eligible ? stopsGround(s, GATE_PASSER) : stopsGround(s)));
}

/** A place held inside the walls, the body's edge on a bound's line at the most. */
function heldIn(b: Bounds, p: Vec, r: number): Vec {
  let x = p.x;
  let y = p.y;
  if (b.x0 !== null && x < b.x0 + r) x = b.x0 + r;
  if (b.x1 !== null && x > b.x1 - r) x = b.x1 - r;
  if (b.y0 !== null && y < b.y0 + r) y = b.y0 + r;
  if (b.y1 !== null && y > b.y1 - r) y = b.y1 - r;
  return { x, y };
}

/**
 * The step of a body that keeps "running along clear floor away from the rider" (l.488), and of one that
 * came to a gate before its clock was over ("If at a gate early, take the open tangent that increases
 * distance from the rider"): of the straight way from him and the four ways along the walls, each taken
 * round the solids and held inside the walls, the one that ends farthest from the rider; the place it ends.
 * PICK (l.488 says what the body does where a way from the rider is open and nothing of a body with none, in
 * a corner with the rider before it): a step that would not leave it farther from the rider is not taken;
 * it stands until one opens or its clock is over. To undo: the test of `gain` below.
 */
function clearStep(b: Bounds, solids: readonly Solid[], e: Enemy, rider: Vec, away: Vec, len: number): Vec {
  const from = dist(e.pos, rider);
  let best: Vec = e.pos;
  let gain = 0;
  for (const d of [away, ...AXES]) {
    const to = heldIn(b, moveRound(solids, e.pos.x, e.pos.y, e.radius, d.x * len, d.y * len), e.radius);
    const g = dist(to, rider) - from;
    if (g > gain) {
      best = to;
      gain = g;
    }
  }
  return best;
}

/** The solids of the floor between the walls round a place: what a path to a gate may meet (props, pillars, barriers; never a wall). */
function floorNear(state: State, ctx: Ctx, pos: Vec, reach: number): Solid[] {
  const near = ctx.modules.field.solidsNear?.(state, ctx, pos, reach) ?? state.field.solids ?? [];
  return [...near, ...(state.field.barriers ?? [])].filter((s) => stopsGround(s) && !stopsFlier(s));
}

/**
 * The flight on a field with walls (l.488): the place the body stands after this tick's step of `len` L.
 * Toward the gate it picks; through it once its clock is over (to the mouth, then straight out along the
 * gate's own middle line, clear of both jambs); from a gate reached early, and with no gate reachable,
 * along clear floor away from the rider.
 * PICK (l.488, "If at a gate early ... turn back when eligible", names no moment a body that left a gate
 * early makes for one again before its clock is over): from the tick it stood at a gate's mouth early it
 * only keeps away from the rider, and makes for a gate again when its clock is over. To undo: the bag's
 * `early`.
 * PICK (l.488 names no measure of "at a gate"): the body is at a gate when one step would carry it to the
 * mouth. To undo: the test of `len` below.
 */
function gateStep(state: State, ctx: Ctx, e: Enemy, play: Play, eligible: boolean, len: number, away: Vec): Vec {
  const b = wallsOf(state)!;
  const rider = state.rider.pos;
  const solids = floorOf(state, eligible);
  if (eligible || play['early'] !== true) {
    const reach = gateReach(state, ctx);
    const g = pickGate(gatesNear(state, ctx, e.pos, reach), b, e.pos, e.radius, rider, ctx.data.number('rider_body_radius_L'), floorNear(state, ctx, e.pos, reach));
    if (g !== null) {
      const m = mouthOf(b, g, e.radius);
      const out = outOf(b, g);
      // Through: on the gate's own middle line (within a step of it) straight out; else to the mouth.
      if (eligible && inGate(b, g, e.pos).off <= len) return moveRound(solids, e.pos.x, e.pos.y, e.radius, out.x * len, out.y * len);
      const d = dist(e.pos, m);
      if (d > len) {
        const way = bearing(e.pos, m, out);
        return moveRound(solids, e.pos.x, e.pos.y, e.radius, way.x * len, way.y * len);
      }
      if (eligible) return m;
      play['early'] = true;
    }
  }
  return clearStep(b, solids, e, rider, away, len);
}

export const plunderer: Hand = {
  // O158 (Hand.anew): the one kick of a runner is spent for good (l.488, the card's one use): a runner that
  // has kicked has kicked after a take-up.
  // PICK (exact-rules l.125, H4, keeps "the saved Runner live-time budget" of a boss's Runner and names no
  // clock of this runner; it is put past the screen's edge again, "a respawn by H4"): the clock of its
  // escape begins when it is next seen, as a runner's newly come, and its burst with it. To undo: copy
  // `seenAt` from the old bag here.
  anew(_state: State, _ctx: Ctx, e: Enemy, old: JsonObject): void {
    const was = old['plunderer'] as Play | undefined;
    if (was !== undefined && was.kicked) playOf(e).kicked = true;
  },

  // O297 (Hand.walks): the flight from the rider and the way to a gate (l.488) are the body's walk between
  // its cards; a boss's pause and sending take them (no boss's list names a Plunderer today).
  walks: true,

  // The body stays planted for the tell of its close strike or its shot (ENEMIES-behaviours.md l.36), and
  // for the strike (l.496, "feet anchor stays until Recovery"; the manager's BUILD-31, item 7 (f): no push in a pose
  // written planted). The Recovery takes the class's push.
  planted: (e: Enemy): boolean => keysOf(e).st === 'tell' || keysOf(e).st === 'strike',

  // The card under way, for the module's copy into Enemy.act (contract 3, E15).
  card: (): string => KICK,

  plays(e: Enemy): boolean {
    return e.role === ROLE && tierOf(e) !== null;
  },

  // The Back Kick of a body it lays no mark for (l.493): the cone behind it, as the strike lays it below.
  told(state: State, ctx: Ctx, e: Enemy) {
    const k = keysOf(e);
    if (k.st !== 'tell' || hazardBy(state, k.hz)) return [];
    return [{ shape: coneOf(e), ticks: ctx.ticks(num(KICK, 'strike_s')) }];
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
    const eligible = clockOver(state, ctx, play);
    // A field with walls: the escape is by a gate alone, "never ... merely out of view" (l.488).
    const walled = wallsOf(state) !== null;
    if (!walled && eligible && past(state.view, e.pos) >= e.radius) {
      // Off the camera with its clock over: the escape is done, and pays nothing (l.488). Contract 3, V2
      // (SOUND.md, E034, "A plunderer gets away").
      escapes(ctx, e, host);
      return 'busy';
    }
    const d = dist(e.pos, rider);
    const burst = burstOf(state, ctx, e);
    const gait = gaitAt(play, tick, burst !== null && d <= burst.within_L, burst ? ctx.ticks(burst.burst_s) : 0, burst ? ctx.ticks(burst.rest_s) : 0);
    const len = host.stride(e, gait);
    // PICK (ENEMIES-behaviours.md l.488, "Start `gold_runner_escape_s` on first visible entry", says nothing
    // of the way it comes into view): until it is seen it runs at the rider, as an arrival of the waves does.
    // Between walls, once seen, the step is the gates' (gateStep); the flee bearing of the kick is then the
    // straight way from the rider.
    const gated = walled && play.seenAt >= 0;
    const way = play.seenAt < 0 ? bearing(e.pos, rider, { x: k.fx, y: k.fy })
      : gated ? bearing(rider, e.pos, { x: k.fx, y: k.fy })
      : fleeWay(state.view, e.pos, rider, !eligible, len, { x: k.fx, y: k.fy });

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

    if (gated) {
      const to = gateStep(state, ctx, e, play, eligible, len, way);
      const went = dist(e.pos, to);
      e.vel = { x: (to.x - e.pos.x) * ctx.data.stepHz, y: (to.y - e.pos.y) * ctx.data.stepHz };
      if (went > 0) {
        k.fx = (to.x - e.pos.x) / went;
        k.fy = (to.y - e.pos.y) / went;
      }
      e.pos = to;
      return 'busy';
    }
    const went = host.step(e, way.x * len, way.y * len);
    const speed = len * ctx.data.stepHz * went;
    e.vel = { x: way.x * speed, y: way.y * speed };
    k.fx = way.x;
    k.fy = way.y;
    return 'busy';
  },

  hold(state: State, _ctx: Ctx, e: Enemy): void {
    // One hazard, the module's to shift (ai.hz). The burst and the rest after it are clocks of the body
    // (BALANCE-build.md l.94, LR80, "its body and all its clocks stop ... At the thaw the body, clocks and
    // marks resume from the same point"): what is left of each at the freeze is left at the thaw. One that
    // is over is not moved, so a freeze gives no step of a Sprint and takes none of a rest.
    // The escape's clock (seenAt, l.488) is a clock of the body too and stands with it (the lead's ruling of
    // Dec 5, 2026, 4:49 AM MT; LEAD-RULINGS.md l.106, LR80, "stops the body and all its clocks").
    const play = playOf(e);
    const tick = state.clock.tick;
    if (tick < play.burstUntil) play.burstUntil += 1;
    if (tick < play.restUntil) play.restUntil += 1;
    if (play.seenAt >= 0) play.seenAt += 1;
  },

  leave(state: State, _ctx: Ctx, e: Enemy): void {
    spendOwn(state, e);
  },
};

/** The kick's cone: behind the body's locked exit bearing, from its place (l.496). */
function coneOf(e: Enemy, k: { dx: number; dy: number } = keysOf(e)): { kind: 'sector'; x: number; y: number; rInner: number; rOuter: number; dir: number; halfAngle: number } {
  return { kind: 'sector', x: e.pos.x, y: e.pos.y, rInner: 0, rOuter: num(KICK, 'reach_L'), dir: atan2(0 - k.dy, 0 - k.dx), halfAngle: radians(num(KICK, 'cone_deg')) / 2 };
}
