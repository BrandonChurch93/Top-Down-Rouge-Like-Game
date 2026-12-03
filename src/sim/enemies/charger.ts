// The Telegraphed Charger (game-plan/ENEMIES-behaviours.md l.199 to l.224): a body that walks after the
// rider, locks a lane, and runs it. Its cards: Ram (the regular) and Turnback Ram (the elite, two legs). The
// Giant Ram (l.226) is the boss's hand's. NOT BUILT: "align on its last visible straight route; no charging
// while turning a blind corner" (l.201: the state holds no sight line).
import { addHazard } from '../contract/index';
import type { Ctx, Enemy, JsonObject, State, Vec } from '../contract/index';
import type { Hand, Host } from './frame';
import { bagOf, bearing, dist, enter, faceRider, hazardBy, keysOf, lock, over, spendOwn, tierOf } from './hand';
import { LOW, at, classOf, num, standIns, tierNum, words } from './reads';

const ROLE = 'Telegraphed Charger';
const RAM = 'Ram, Telegraphed Charger';
const TURNBACK = 'Turnback Ram, elite Telegraphed Charger';

// STAND-INS until DATA2 names them (EB = ENEMIES-behaviours.md).
standIns({
  // EB l.205 to l.212.
  [RAM]: {
    rangeFrom_L: words('When', LOW), range_L: at('When', 'L', 0), cooldown_s: at('When', 's', 0), tell_s: at('Tell', 's', 0),
    strike_s: at('Strike', 's', 0), laneLength_L: at('Strike', 'L', 0), laneWidth_L: at('Strike', 'L', 1), frontDepth_L: at('Strike', 'L', 2),
    recovery_s: at('Recovery', 's', 0), tougher_laneLength_L: at('Changes', 'L', 0), tougher_strike_s: at('Changes', 's', 0),
    cap: words('When', '(\\w+) active through'), capLater: words('When', ', (\\w+) thereafter'), capThroughLand: words('When', 'active through LA(\\d)'),
  },
  // EB l.216 to l.223.
  [TURNBACK]: {
    rangeFrom_L: words('When', LOW), range_L: at('When', 'L', 0), cooldown_s: at('When', 's', 0),
    tell_s: at('Tell', 's', 0), returnTell_s: at('Tell', 's', 1),
    laneLength_L: at('Strike', 'L', 0), strike_s: at('Strike', 's', 0), returnLength_L: at('Strike', 'L', 1), returnStrike_s: at('Strike', 's', 1),
    laneWidth_L: at('Strike', 'L', 2), frontDepth_L: at('Strike', 'L', 3), recovery_s: at('Recovery', 's', 0),
  },
});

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

/** The lane of a leg on this level: its length and the seconds of its travel (l.212: the tougher tier's is the regular's). */
export function legOf(state: State, ctx: Ctx, e: Enemy, leg: number): { len: number; seconds: number; tell: number } {
  if (tierOf(e) !== 'elite') return { len: tierNum(state, ctx, RAM, 'laneLength_L'), seconds: tierNum(state, ctx, RAM, 'strike_s'), tell: num(RAM, 'tell_s') };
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
function mayCharge(state: State, e: Enemy, dir: Vec, len: number): boolean {
  const active = state.enemies.filter((o) => o.owner === 'enemies' && !o.gone && o.role === ROLE && o.id !== e.id && keysOf(o).st !== 'move');
  const cap = state.meta.level.land > num(RAM, 'capThroughLand') ? num(RAM, 'capLater') : num(RAM, 'cap');
  if (active.length >= cap) return false;
  const end = { x: e.pos.x + dir.x * len, y: e.pos.y + dir.y * len };
  return active.every((o) => {
    const p = playOf(o);
    const k = keysOf(o);
    return !cross(e.pos, end, { x: p.ox, y: p.oy }, { x: p.ox + k.dx * p.len, y: p.oy + k.dy * p.len });
  });
}

/**
 * The tell of a leg: the lane is locked from the body's feet at the rider and laid as the mark (l.206, l.217).
 * PICK (the contract's Shape holds no rectangle before CONTRACT 3's `box`): the lane is the capsule that
 * lies in the rectangle, its ends rounded: as wide as the lane, from the origin to the lane's far end.
 */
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
  const r = num(heading, 'laneWidth_L') / 2;
  const cls = classOf(heading);
  const h = addHazard(state, {
    ownerId: e.id, owner: 'enemies', attack: heading.split(',')[0]!.trim(), class: cls, phase: 'tell',
    shape: { kind: 'capsule', x0: e.pos.x + dir.x * r, y0: e.pos.y + dir.y * r, x1: e.pos.x + dir.x * (lane.len - r), y1: e.pos.y + dir.y * (lane.len - r), r },
    liveAt: k.until, endAt: k.until + play.n, once: true, raw: host.raw(cls), own: { hand: LANE },
  });
  k.hz = h.id;
}

/**
 * One tick of the charge (l.207, l.218): the body goes a tick's share of the lane, and the hurtbox is the
 * front of the lane behind its leading edge, as deep as the card says, its rear edge never behind the
 * locked origin. True when the body went the whole step.
 * PICK (ENEMIES-behaviours.md l.207, "Move the front of a 0.75 L deep hurtbox along the lane": the card does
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
    // The swept test: from where the hurtbox's middle line began on the tick before to where it ends now.
    const head = Math.max(front - r, 0);
    const tail = Math.min(Math.max(was - r, 0), Math.max(front - depth + r, 0));
    h.shape = { kind: 'capsule', x0: play.ox + k.dx * tail, y0: play.oy + k.dy * tail, x1: play.ox + k.dx * head, y1: play.oy + k.dy * head, r };
  }
  const speed = stepLen * went * ctx.data.stepHz;
  e.vel = { x: k.dx * speed, y: k.dy * speed };
  return went >= 1;
}

function endStrike(state: State, ctx: Ctx, e: Enemy, heading: string): void {
  const k = keysOf(e);
  const h = hazardBy(state, k.hz);
  if (h) h.phase = 'spent';
  k.hz = -1;
  e.vel = { x: 0, y: 0 };
  enter(state, ctx, e, 'recover', num(heading, 'recovery_s'));
}

export const charger: Hand = {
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
      // "Stop the body at a wall, pillar or ridge and cut the remaining lane; no extra collision hit" (l.207).
      if (over(state, e) || !advance(state, ctx, e, host, heading)) endStrike(state, ctx, e, heading);
      return 'busy';
    }
    if (k.st === 'recover') {
      e.vel = { x: 0, y: 0 };
      // "During the first, point toward the rider only after travel is done" (l.219).
      if (tierOf(e) === 'elite' && play.leg === 0) faceRider(state, e);
      if (!over(state, e)) return 'busy';
      // The return (l.216): "test again from the real landed feet; skip the return if the rider, terrain or
      // safe route fails".
      if (tierOf(e) === 'elite' && play.leg === 0) {
        const dir = toRider();
        const back = legOf(state, ctx, e, 1);
        if (inRange() && host.way(e, dir.x * back.len, dir.y * back.len) >= 1) {
          startTell(state, ctx, e, host, heading, 1, dir);
          return 'busy';
        }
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
    const dir = toRider();
    const lane = legOf(state, ctx, e, 0);
    // "With a straight passable lane" (l.205).
    if (host.way(e, dir.x * lane.len, dir.y * lane.len) < 1 || !mayCharge(state, e, dir, lane.len)) return 'free';
    startTell(state, ctx, e, host, heading, 0, dir);
    return 'busy';
  },

  hold(): void {
    // One hazard, the module's to shift (ai.hz); the hand keeps no clock of its own.
  },

  leave(state: State, _ctx: Ctx, e: Enemy): void {
    spendOwn(state, e);
  },
};
