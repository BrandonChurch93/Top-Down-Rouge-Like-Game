// The Skirmisher (game-plan/ENEMIES-behaviours.md l.236 to l.261): a body that keeps the FireBand, strafes in
// it and shoots. Its cards here: Single Bolt (the regular) and Fan Shot (the elite). The Venom Toad's Acid
// Glob and Puddle (l.263), the LA8 Cantor's cardinal ray (l.603) and the land rules that hang on a Bolt's end
// (l.537, l.548, l.570, l.592) are not built: a body whose card they are plays the plain card of its form.
import { atan2, cos, sin } from '../../core/math';
import { addHazard } from '../contract/index';
import type { Ctx, Enemy, JsonObject, State, Vec } from '../contract/index';
import type { Hand, Host } from './frame';
import { bagOf, bearing, dist, enter, faceRider, holdHazard, inLesson, inProgress, keysOf, lock, over } from './hand';
import { classOf, has, marked, num, tierNum } from './reads';
import { radians } from './bodies';

const ROLE = 'Skirmisher';
const REGULAR = 'Single Bolt, Skirmisher';
const ELITE = 'Fan Shot, elite Skirmisher';

/** The word a shot of this hand carries in Hazard.own.hand. */
const SHOT = 'skirmisher.shot';

/** The hand's own bag on a body: the marks of the tell under way. */
interface Play extends JsonObject { marks: number[] }

function playOf(e: Enemy): Play {
  return bagOf<Play>(e, 'skirmisher', () => ({ marks: [] }));
}

function headingOf(e: Enemy): string {
  return e.form === 'elite' || e.form === 'namedElite' ? ELITE : REGULAR;
}

/**
 * The most Skirmishers attacking at once on this level (l.242): the lessons' count, the usual count through
 * the early lands and the later count from the land the card names.
 * PICK (ENEMIES-behaviours.md l.242, "in early lessons": the card names no time): the first lesson beat of
 * a role, the director's lessonUntil, as the Cut-in's lesson cap reads it today.
 * NOT BUILT: "when the safe gap remains" (l.242) and "a visible free line" (l.242): no solid of the field
 * stops a shot (BALANCE-feel.md l.326, the contract's Solid), so nothing in the state can hide a line.
 */
export function skirmisherCap(state: State): number {
  if (inLesson(state)) return num(REGULAR, 'capInLessons');
  return state.meta.level.land >= num(REGULAR, 'capLaterFromLand') ? num(REGULAR, 'capLater') : num(REGULAR, 'cap');
}

/** The bearings of a card's rays round the locked aim: the centre, then a pair to each side for a fan. */
export function rayBearings(heading: string, aim: Vec): Vec[] {
  const out = [aim];
  if (!has(heading, 'raySpread_deg')) return out;
  const spread = radians(num(heading, 'raySpread_deg'));
  const centre = atan2(aim.y, aim.x);
  const pairs = (num(heading, 'rays') - out.length) / (out.length + out.length);
  for (let i = 1; i <= pairs; i++) {
    out.push({ x: cos(centre - spread * i), y: sin(centre - spread * i) });
    out.push({ x: cos(centre + spread * i), y: sin(centre + spread * i) });
  }
  return out;
}

function startTell(state: State, ctx: Ctx, e: Enemy, host: Host, heading: string): void {
  // The aim is taken once, at the rider's ground centre, and never steered after (l.242, l.245, l.256).
  const k = keysOf(e);
  const aim = bearing(e.pos, state.rider.pos, { x: k.fx, y: k.fy });
  lock(e, aim);
  enter(state, ctx, e, 'tell', num(heading, 'tell_s'));
  e.vel = { x: 0, y: 0 };
  const play = playOf(e);
  play.marks = [];
  k.hz = -1;
  // A regular's wind-up is its only warning (l.243: "No ground mark for a regular before release"). Any other
  // body lays a Bolt line for each ray, as wide as the bolt's damage, to the bolt's far end (l.244, l.255).
  // PICK (the contract holds no mark apart from a hazard): a line is a hazard that is spent on the tick its
  // tell ends, so it is drawn as a tell and never hurts; the shots are laid at the release.
  if (!marked(heading, e.form === 'regular')) return;
  const cls = classOf(heading);
  const reach = num(heading, 'shotReach_L');
  for (const dir of rayBearings(heading, aim)) {
    const h = addHazard(state, {
      ownerId: e.id, owner: 'enemies', attack: heading.split(',')[0]!.trim(), class: cls, phase: 'tell',
      shape: { kind: 'capsule', x0: e.pos.x, y0: e.pos.y, x1: e.pos.x + dir.x * reach, y1: e.pos.y + dir.y * reach, r: num(heading, 'shotDiameter_L') / 2 },
      liveAt: k.until, endAt: k.until, once: true, raw: host.raw(cls), own: { hand: 'skirmisher.line' },
    });
    play.marks.push(h.id);
  }
  k.hz = play.marks[0] ?? -1;
}

/** The release (l.246, l.257): a disk a ray, each flying its whole reach in the travel's time. */
function release(state: State, ctx: Ctx, e: Enemy, host: Host, heading: string): void {
  const k = keysOf(e);
  const cls = classOf(heading);
  const ticks = ctx.ticks(num(heading, 'shotTravel_s'));
  const step = num(heading, 'shotReach_L') / ticks;
  const dirs = rayBearings(heading, { x: k.dx, y: k.dy });
  let group = -1;
  for (const dir of dirs) {
    // The shot's first step is flown on the tick of its release, so that its last ends at the reach.
    const h = addHazard(state, {
      ownerId: e.id, owner: 'enemies', attack: heading.split(',')[0]!.trim(), class: cls, phase: 'live',
      shape: { kind: 'capsule', x0: e.pos.x, y0: e.pos.y, x1: e.pos.x + dir.x * step, y1: e.pos.y + dir.y * step, r: num(heading, 'shotDiameter_L') / 2 },
      liveAt: state.clock.tick, endAt: state.clock.tick + ticks, once: true, raw: host.raw(cls),
      own: { hand: SHOT, vx: dir.x * step, vy: dir.y * step, group: -1, rays: dirs.length },
    });
    if (group < 0) group = h.id;
    h.own['group'] = group;
  }
}

export const skirmisher: Hand = {
  plays(e: Enemy): boolean {
    return e.owner === 'enemies' && e.role === ROLE && (e.form === 'regular' || e.form === 'elite');
  },

  /** The shots in flight: each a capsule from where it was to where it is (the swept test). */
  tick(state: State): void {
    const left = new Map<number, number>();
    for (const h of state.hazards) {
      if (h.own['hand'] !== SHOT || h.phase !== 'live') continue;
      const group = h.own['group'] as number;
      left.set(group, (left.get(group) ?? 0) + 1);
    }
    for (const h of state.hazards) {
      if (h.own['hand'] !== SHOT || h.phase !== 'live' || h.shape.kind !== 'capsule') continue;
      // "The fan deals one Hit maximum to the rider, not one per ray" (l.257): a ray that landed is gone from
      // the list, and the rays that flew with it go with it.
      if ((left.get(h.own['group'] as number) ?? 0) < (h.own['rays'] as number)) {
        h.phase = 'spent';
        continue;
      }
      const { x1, y1, r } = h.shape;
      h.shape = { kind: 'capsule', x0: x1, y0: y1, x1: x1 + (h.own['vx'] as number), y1: y1 + (h.own['vy'] as number), r };
    }
  },

  think(state: State, ctx: Ctx, e: Enemy, host: Host) {
    const k = keysOf(e);
    const heading = headingOf(e);
    const tick = state.clock.tick;
    if (k.st === 'tell' && over(state, e)) {
      enter(state, ctx, e, 'strike', num(heading, 'strike_s'));
      release(state, ctx, e, host, heading);
      k.hz = -1;
      playOf(e).marks = [];
    } else if (k.st === 'strike' && over(state, e)) {
      enter(state, ctx, e, 'recover', num(heading, 'recovery_s'));
    } else if (k.st === 'recover' && over(state, e)) {
      k.st = 'move';
      // The cooldown runs from the recovery's end (l.254); the tougher tier's is the regular's alone (l.250).
      k.cds[0] = tick + ctx.ticks(e.form === 'regular' ? tierNum(state, ctx, heading, 'cooldown_s') : num(heading, 'cooldown_s'));
    }
    if (k.st !== 'move') {
      e.vel = { x: 0, y: 0 };
      return 'busy';
    }

    const d = dist(e.pos, state.rider.pos);
    const from = num(heading, 'rangeFrom_L');
    const to = num(heading, 'range_L');
    // Farther than the band: the module's pursuit at the body's gait brings it in.
    if (d > to) return 'free';
    const away = bearing(state.rider.pos, e.pos, { x: -k.fx, y: -k.fy });
    let stepLen = 0;
    let dir = away;
    if (d < from) {
      // Nearer than the band: "retreat at Run directly away" (l.238).
      stepLen = host.stride(e, 'Run');
    } else {
      // "Wait for the projectile to leave play before starting its next tell" (l.247, l.258).
      const inPlay = state.hazards.some((h) => h.ownerId === e.id && h.own['hand'] === SHOT && h.phase !== 'spent');
      if (!inPlay && host.mayStart(e) && tick >= (k.cds[0] ?? 0) && inProgress(state, ROLE) < skirmisherCap(state)) {
        startTell(state, ctx, e, host, heading);
        return 'busy';
      }
      // In the band with no place to shoot from: "strafe with assigned side" (l.238), at its Walk.
      stepLen = host.stride(e, 'Walk');
      dir = { x: -away.y * k.side, y: away.x * k.side };
    }
    const went = host.step(e, dir.x * stepLen, dir.y * stepLen);
    const dt = 1 / ctx.data.stepHz;
    e.vel = { x: dir.x * stepLen * went / dt, y: dir.y * stepLen * went / dt };
    faceRider(state, e);
    return 'busy';
  },

  hold(state: State, _ctx: Ctx, e: Enemy): void {
    // The module shifts the first line (ai.hz); the fan's other lines are shifted here.
    for (const id of playOf(e).marks.slice(1)) holdHazard(state, id);
  },

  /**
   * The body leaves: the lines of a tell under way go with it.
   * PICK (ENEMIES-behaviours.md l.246, l.257: the Bolt's cards do not say what a shot in flight does when its
   * shooter falls; l.268 says it of the glob alone): a shot in flight goes with its shooter, as every hazard
   * of a body that leaves does today (the module's own leaving).
   */
  leave(state: State, _ctx: Ctx, e: Enemy): void {
    for (const h of state.hazards) if (h.ownerId === e.id && h.owner === 'enemies' && h.phase !== 'spent') h.phase = 'spent';
  },
};
