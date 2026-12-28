// The Telegraphed Charger (game-plan/ENEMIES-behaviours.md l.199 to l.223): a body that walks after the
// rider, locks a lane, and runs it. Its cards: Ram (the regular) and Turnback Ram (the elite, two legs). The
// Giant Ram (l.225) is the boss's hand's.
// "Follow the rider and align on its last visible straight route; no charging while turning a blind corner"
// (l.201) is held by the Ram's own When (l.205: "a straight passable lane"): the lane is aimed from the
// body's feet at the rider and asked passable over its whole length (think: host.way), so a solid of the
// field that cuts the straight line from the feet to the rider bars the charge, and the body walks round it
// (./index.ts, wayRound) until the line is open.
// PICK (game-plan/ENEMIES-behaviours.md l.201 names a "last visible straight route" and no measure of
// sight): the route is the lane itself, visible where no solid of the field bars it; no second sight line
// is kept and no place where the rider was last seen. Held by tests/sim/enemies/charger-blind-corner.test.ts.
import { addHazard } from '../contract/index';
import type { BoxShape, Ctx, Enemy, JsonObject, State, Vec } from '../contract/index';
import type { Hand, Host, Laid } from './frame';
import { bagOf, bearing, cardBox, dist, enter, hasRoom, faceRider, hazardBy, keysOf, lock, over, rooted, spendOwn, takePlace, tierOf } from './hand';
import { classOf, num, tierNum } from './reads';

const ROLE = 'Telegraphed Charger';
const RAM = 'Ram, Telegraphed Charger';
const TURNBACK = 'Turnback Ram, elite Telegraphed Charger';

/** The word the hazard of a charge carries in Hazard.own.hand. */
const LANE = 'charger.lane';

/** The hand's bag on a body: the lane under way (its locked origin, its length, the ticks of its travel) and the leg. */
interface Play extends JsonObject { ox: number; oy: number; len: number; n: number; leg: number }

function playOf(e: Enemy): Play {
  return bagOf<Play>(e, 'charger', () => ({ ox: 0, oy: 0, len: 0, n: 0, leg: 0 }));
}

function headingOf(e: Enemy): string {
  return tierOf(e) === 'elite' ? TURNBACK : RAM;
}

/** The lane of a leg of a body: its length and the seconds of its travel (l.212: the tougher tier's is a tougher regular's). */
export function legOf(_state: State, _ctx: Ctx, e: Enemy, leg: number): { len: number; seconds: number; tell: number } {
  if (tierOf(e) !== 'elite') return { len: tierNum(e, RAM, 'laneLength_L'), seconds: tierNum(e, RAM, 'strike_s'), tell: num(RAM, 'tell_s') };
  return leg === 0
    ? { len: num(TURNBACK, 'laneLength_L'), seconds: num(TURNBACK, 'strike_s'), tell: num(TURNBACK, 'tell_s') }
    : { len: num(TURNBACK, 'returnLength_L'), seconds: num(TURNBACK, 'returnStrike_s'), tell: num(TURNBACK, 'returnTell_s') };
}

/** True when two spines cross (each from a to b). */
function cross(a0: Vec, a1: Vec, b0: Vec, b1: Vec): boolean {
  const side = (p: Vec, q: Vec, r: Vec): number => Math.sign((q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x));
  return side(a0, a1, b0) !== side(a0, a1, b1) && side(b0, b1, a0) !== side(b0, b1, a1);
}

/**
 * True when one more charge may start (l.205): the card's count of Chargers active through the early lands;
 * after them one more, "if non-crossing".
 * PICK (ENEMIES-behaviours.md l.205, "non-crossing and safe": the card names no measure of either): two
 * lanes cross when their centre lines do; "safe" is the host's own leave to start.
 */
function mayCharge(state: State, e: Enemy, dir: Vec, len: number, returning = false): boolean {
  const active = state.enemies.filter((o) => o.owner === 'enemies' && !o.gone && o.role === ROLE && o.id !== e.id && keysOf(o).st !== 'move');
  const cap = state.meta.level.land > num(RAM, 'capThroughLand') ? num(RAM, 'capLater') : num(RAM, 'cap');
  if (!returning && active.length >= cap) return false;
  const end = { x: e.pos.x + dir.x * len, y: e.pos.y + dir.y * len };
  return active.every((o) => {
    const k = keysOf(o);
    if (returning && k.st !== 'tell' && k.st !== 'strike') return true;
    const p = playOf(o);
    return !cross(e.pos, end, { x: p.ox, y: p.oy }, { x: p.ox + k.dx * p.len, y: p.oy + k.dy * p.len });
  });
}

/**
 * The tell of a leg: the lane is locked from the body's feet at the rider and laid as the mark (l.206, l.217).
 * The whole lane of a leg from the body's feet along a bearing, as wide as the lane, from the origin to the
 * lane's far end (the manager's BUILD-36 of Dec 3, 2026: "nothing of a lane hurts beyond its card's
 * rectangle"; GAME-PLAN-settings.md l.133): the card's rectangle itself, square at its two ends (./hand.ts,
 * cardBox; the keeper's row O778), what is told, what hurts and what Keep a way out asks with; the hazard's
 * mark is the same rectangle.
 */
function laneOf(e: Enemy, heading: string, dir: Vec, len: number): BoxShape {
  return cardBox(e.pos.x, e.pos.y, e.pos.x + dir.x * len, e.pos.y + dir.y * len, num(heading, 'laneWidth_L') / 2);
}

/** What a leg would lay if its tell began on this tick, for Keep a way out (l.39): the whole lane the charge crosses, from the tell's end through the travel. */
function legLaid(state: State, ctx: Ctx, e: Enemy, heading: string, leg: number, dir: Vec): Laid[] {
  const lane = legOf(state, ctx, e, leg);
  const from = state.clock.tick + ctx.ticks(lane.tell);
  return [{ shape: laneOf(e, heading, dir, lane.len), from, to: from + ctx.ticks(lane.seconds) }];
}

function startTell(state: State, ctx: Ctx, e: Enemy, host: Host, heading: string, leg: number, dir: Vec): void {
  const k = keysOf(e);
  const play = playOf(e);
  const lane = legOf(state, ctx, e, leg);
  lock(e, dir);
  enter(state, ctx, e, 'tell', lane.tell);
  e.vel = { x: 0, y: 0 };
  play.ox = e.pos.x;
  play.oy = e.pos.y;
  play.len = lane.len;
  play.n = ctx.ticks(lane.seconds);
  play.leg = leg;
  const cls = classOf(heading);
  const h = addHazard(state, {
    ownerId: e.id, owner: 'enemies', attack: heading.split(',')[0]!.trim(), class: cls, phase: 'tell',
    shape: laneOf(e, heading, dir, lane.len),
    liveAt: k.until, endAt: k.until + play.n, once: true, raw: host.raw(cls), own: { hand: LANE },
    // The card's rectangle, for the paint (BUILD-36): the whole lane in the tell, the front in the charge.
    mark: { kind: 'lane', shape: cardBox(e.pos.x, e.pos.y, e.pos.x + dir.x * lane.len, e.pos.y + dir.y * lane.len, num(heading, 'laneWidth_L') / 2), from: state.clock.tick },
  });
  k.hz = h.id;
}

/**
 * One tick of the charge (l.208, l.219): the body goes a tick's share of the lane, and the hurtbox is the
 * front of the lane behind its leading edge, as deep as the card says, its rear edge never behind the
 * locked origin. True when the body went the whole step.
 * PICK (ENEMIES-behaviours.md l.208, "Move the front of a 0.75 L deep hurtbox along the lane": the card does
 * not say where the body stands on it): the leading edge is where the body's centre is, since both go the
 * lane's length in the strike's time.
 */
function advance(state: State, ctx: Ctx, e: Enemy, host: Host, heading: string): boolean {
  const k = keysOf(e);
  const play = playOf(e);
  const r = num(heading, 'laneWidth_L') / 2;
  const depth = num(heading, 'frontDepth_L');
  const was = (e.pos.x - play.ox) * k.dx + (e.pos.y - play.oy) * k.dy;
  const stepLen = play.len / play.n;
  const went = host.step(e, k.dx * stepLen, k.dy * stepLen);
  const front = (e.pos.x - play.ox) * k.dx + (e.pos.y - play.oy) * k.dy;
  const h = hazardBy(state, k.hz);
  if (h && h.phase !== 'spent') {
    // The swept test: from the rear edge the hurtbox had on the tick before to the front edge it has now,
    // the rear never behind the locked origin (l.208). Nothing of it hurts behind the feet, past the leading
    // edge or outside the lane's width (BUILD-36): that rectangle hurts, corner to corner, and is the mark
    // (./hand.ts, cardBox; the keeper's row O778).
    const rear = Math.max(Math.min(was, front) - depth, 0);
    const x0 = play.ox + k.dx * rear;
    const y0 = play.oy + k.dy * rear;
    const x1 = play.ox + k.dx * front;
    const y1 = play.oy + k.dy * front;
    h.shape = cardBox(x0, y0, x1, y1, r);
    if (h.mark) h.mark.shape = cardBox(x0, y0, x1, y1, r);
  }
  const speed = stepLen * went * ctx.data.stepHz;
  e.vel = { x: k.dx * speed, y: k.dy * speed };
  // At a wall tangent to the locked endpoint, accumulated steps can leave
  // the last share just below one. Keep that completed sweep, not a cut lane.
  return went >= 1 || (state.clock.tick + 1 === k.until && Math.abs(front - play.len) <= 1e-9);
}

/** A leg's end as the land rules of the list are told of it (Host.ended): the stopped feet, the leg's locked bearing. */
function tellEnd(e: Enemy, host: Host, heading: string, blocked: boolean): void {
  const k = keysOf(e);
  host.ended?.(e, { at: { x: e.pos.x, y: e.pos.y }, dir: { x: k.dx, y: k.dy }, card: heading, blocked });
}

/** The travel is over; `blocked`: a solid or a root stopped it short of the lane's end. */
function endStrike(state: State, ctx: Ctx, e: Enemy, host: Host, heading: string, blocked: boolean): void {
  const k = keysOf(e);
  const play = playOf(e);
  const h = hazardBy(state, k.hz);
  if (h) h.phase = 'spent';
  k.hz = -1;
  e.vel = { x: 0, y: 0 };
  enter(state, ctx, e, 'recover', num(heading, 'recovery_s'));
  // "Only the last completed movement of a pair" (l.568): a regular's Ram and an elite's return end here;
  // an elite's first leg ends at its recovery's end, when no return follows (the note is kept until then).
  if (tierOf(e) === 'elite' && play.leg === 0) {
    if (blocked) play['short'] = 1;
  } else tellEnd(e, host, heading, blocked);
}

export const charger: Hand = {
  // The lane is locked from the feet for the tell, and no push moves the charge ("Ignore external push
  // during authored strike travel", ENEMIES-behaviours.md l.28).
  // PICK (ENEMIES-behaviours.md l.36 names the close strikes and the shots as planted for the tell, and the
  // Ram is neither; its card, l.205: "no turning during the tell"; l.207: "W3 holds a taut line, no creeping";
  // l.208: "clipping its rear edge at the locked origin"; l.209, the Recovery alone: "class-table push"): the
  // Ram's tell is planted as well, so the lane the rider is shown starts at the feet it was locked from. To
  // undo: `keysOf(e).st === 'strike'` here, and the feet's line of tests/sim/enemies/build26.test.ts.
  planted: (): boolean => true,

  // The card under way, for the module's copy into Enemy.act (contract 3, E15).
  card: (_ctx: Ctx, e: Enemy): string => headingOf(e),

  plays(e: Enemy): boolean {
    return e.role === ROLE && tierOf(e) !== null;
  },

  think(state: State, ctx: Ctx, e: Enemy, host: Host) {
    const k = keysOf(e);
    const play = playOf(e);
    const heading = headingOf(e);
    const tick = state.clock.tick;
    const toRider = (): Vec => bearing(e.pos, state.rider.pos, { x: k.fx, y: k.fy });
    const inRange = (): boolean => {
      const d = dist(e.pos, state.rider.pos);
      return d >= num(heading, 'rangeFrom_L') && d <= num(heading, 'range_L');
    };

    if (k.st === 'tell' && over(state, e)) {
      // The charge: a step on each tick of the strike's time, the first on the tick the tell ends.
      k.st = 'strike';
      k.until = tick + play.n;
    }
    if (k.st === 'strike') {
      // "Stop the body at a wall, pillar or ridge and cut the remaining lane; no extra collision hit" (l.208).
      // A root stops the travel as a solid does: the unreached lane is cleared and the Recovery begins where
      // the body stands (l.28; BALANCE-build.md LR80).
      const done = over(state, e);
      const blocked = !done && (rooted(state, e) || !advance(state, ctx, e, host, heading));
      if (done || blocked) endStrike(state, ctx, e, host, heading, blocked);
      return 'busy';
    }
    if (k.st === 'recover') {
      e.vel = { x: 0, y: 0 };
      // "During the first, point toward the rider only after travel is done" (l.220).
      if (tierOf(e) === 'elite' && play.leg === 0) faceRider(state, e);
      if (!over(state, e)) return 'busy';
      // The return (l.216): "test again from the real landed feet; skip the return if the rider, terrain or
      // safe route fails".
      if (tierOf(e) === 'elite' && play.leg === 0) {
        const short = play['short'] === 1;
        delete play['short'];
        // The return's bearing: at the rider from the landed feet, or a land rule's, asked as the first leg
        // asks it (the lead's ruling of 10:09 PM MT, Dec 3, O875; l.605, "a legal grid-axis Ram"); null, and
        // "the return is skipped" (l.216). Asked only when the rider is in the card's range, as the first is.
        const plain = toRider();
        const dir = !inRange() ? null : host.aim ? host.aim(e, heading, plain) : plain;
        const back = legOf(state, ctx, e, 1);
        // The place is held, not the lane. Another Ram may have locked
        // during recovery, including across a denied axis's plain fallback.
        if (dir !== null && host.way(e, dir.x * back.len, dir.y * back.len) >= 1 &&
            mayCharge(state, e, dir, back.len, true) && hasRoom(host, e, legLaid(state, ctx, e, heading, 1, dir))) {
          startTell(state, ctx, e, host, heading, 1, dir);
          return 'busy';
        }
        // The first leg was the last completed movement: no return follows it.
        tellEnd(e, host, heading, short);
      }
      k.st = 'move';
      // PICK (ENEMIES-behaviours.md l.205 names the Ram's cooldown and not what it runs from; l.216, "Cooldown
      // 3.80 s after the final recovery"): from the recovery's end for both cards.
      k.cds[0] = tick + ctx.ticks(num(heading, 'cooldown_s'));
      return 'free';
    }
    if (k.st === 'tell') {
      e.vel = { x: 0, y: 0 };
      return 'busy';
    }

    // Between attacks the module walks the body after the rider (l.201).
    if (tick < (k.cds[0] ?? 0) || !inRange() || !host.mayStart(e)) return 'free';
    // The first leg's bearing: at the rider, or a land rule's (Host.aim; Geometric Formation, l.605, "a legal
    // grid-axis Ram"); null is no Ram on this tick. The return leg asks the same way, above.
    const plain = toRider();
    const dir = host.aim ? host.aim(e, heading, plain) : plain;
    if (dir === null) return 'free';
    const lane = legOf(state, ctx, e, 0);
    // "With a straight passable lane" (l.205).
    if (host.way(e, dir.x * lane.len, dir.y * lane.len) < 1 || !mayCharge(state, e, dir, lane.len)) return 'free';
    // The land's place, asked last (Host.place; ENEMIES-behaviours.md l.38).
    if (!takePlace(host, e, () => legLaid(state, ctx, e, heading, 0, dir))) return 'free';
    startTell(state, ctx, e, host, heading, 0, dir);
    return 'busy';
  },

  // "One place for both legs" of the Turnback Ram (l.216): the first recovery keeps the place.
  keeps: (_state: State, _ctx: Ctx, e: Enemy): boolean => tierOf(e) === 'elite' && keysOf(e).st === 'recover' && playOf(e).leg === 0,

  hold(): void {
    // One hazard, the module's to shift (ai.hz); the hand keeps no clock of its own.
  },

  leave(state: State, _ctx: Ctx, e: Enemy): void {
    spendOwn(state, e);
  },
};
