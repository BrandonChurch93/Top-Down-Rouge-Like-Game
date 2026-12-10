// What every hand of this folder shares (Phase 2, wave 0): the keys of a body's bag a hand reads and writes,
// the stages of a card, the bearing to the rider, the count of a card's attacks in progress. No rule of a
// card stands here and no number of the game.
import { atan2, hypot } from '../../core/math';
import { isHoled, lessonOf, shapeBox, sharedStatus, touchesHoled } from '../contract/index';
import type { BoxShape, Ctx, DamageClass, Enemy, Hazard, HazardShape, JsonObject, State, Vec } from '../contract/index';
import type { CardKeys, CardStage, Host, Laid } from './frame';
import { rosterBody } from './bodies';
import { cardOf } from './reads';

/** The keys of the module's bag a hand uses: the frame's, the cooldowns and the body's side. */
export type Keys = CardKeys & { cds: number[]; side: number };

export function keysOf(e: Enemy): Keys {
  return e.ai as unknown as Keys;
}

/** The damage classes by their words (the contract's DamageClass). */
const DAMAGE_CLASSES: readonly DamageClass[] = ['Graze', 'Hit', 'Heavy', 'Crushing'];

/**
 * The class a body's strike takes (BALANCE.md l.194, a rally: "their next Graze strike becomes Hit 10;
 * contact and other strikes never change"): the card's own, or `rally_strike_class` for the one next Graze
 * strike of a body a live rally links, which spends the rally's raise. The module's own cards and the
 * hands' ask it where the strike's hazard is laid, so the rule stands here once.
 */
export function strikeClass(state: State, ctx: Ctx, e: Enemy, cls: DamageClass): DamageClass {
  const ai = e.ai as unknown as { rallyUntil: number; rallyHit: number };
  if (cls !== 'Graze' || !(state.clock.tick < ai.rallyUntil) || ai.rallyHit !== 1) return cls;
  const word = ctx.data.word('rally_strike_class');
  const raised = DAMAGE_CLASSES.find((c) => c === word);
  if (!raised) throw new Error(`rally_strike_class is no damage class: "${word}"`);
  ai.rallyHit = 0;
  return raised;
}

/** A hand's own bag under a key of the body's bag, made on the first ask. */
export function bagOf<T extends JsonObject>(e: Enemy, key: string, make: () => T): T {
  if (e.ai[key] === undefined) e.ai[key] = make();
  return e.ai[key] as T;
}

/**
 * The card's rectangle of a lane from (x0, y0) to (x1, y1), `halfWidth` to each side, square at its two
 * ends, for the hazard's mark (the manager's BUILD-36: "a lane hurts and is painted as its card's
 * rectangle"; the lead's order of 5:27 PM MT: "the card's rectangle is carried in the hazard's mark as a
 * box for the paint"). The box's half length lies along the rectangle's longer side, since the painter reads
 * a box longer than wide rightly (work/INTEGRATION.md, the readers of a box): the same rectangle either way.
 */
export function cardBox(x0: number, y0: number, x1: number, y1: number, halfWidth: number): BoxShape {
  const len = hypot(x1 - x0, y1 - y0);
  if (len === 0 || len >= halfWidth + halfWidth) return shapeBox(x0, y0, x1, y1, halfWidth);
  const ux = (x1 - x0) / len;
  const uy = (y1 - y0) / len;
  const mx = (x0 + x1) / 2;
  const my = (y0 + y1) / 2;
  return shapeBox(mx + uy * halfWidth, my - ux * halfWidth, mx - uy * halfWidth, my + ux * halfWidth, len / 2);
}

export function dist(a: Vec, b: Vec): number {
  return hypot(a.x - b.x, a.y - b.y);
}

/** The unit bearing from a place to another; the fallback when the two are one place. */
export function bearing(from: Vec, to: Vec, fallback: Vec): Vec {
  const d = dist(from, to);
  return d > 0 ? { x: (to.x - from.x) / d, y: (to.y - from.y) / d } : fallback;
}

/**
 * The cards of a body by its form: the regular's for a body of the waves, of an event or of a fight's
 * helpers, the elite's for an elite form of a regular body; null for a body whose cards are another hand's
 * (a named elite, a giant, a boss).
 */
export function tierOf(e: Enemy): 'regular' | 'elite' | null {
  if (e.owner !== 'enemies') return null;
  if (e.form === 'regular' || e.form === 'event' || e.form === 'helper') return 'regular';
  return e.form === 'elite' ? 'elite' : null;
}

/** Enter a stage of a card for its seconds. */
export function enter(state: State, ctx: Ctx, e: Enemy, st: CardStage, seconds: number): void {
  const k = keysOf(e);
  k.st = st;
  k.until = state.clock.tick + ctx.ticks(seconds);
}

/** True on the tick the stage under way ends. */
export function over(state: State, e: Enemy): boolean {
  return state.clock.tick >= keysOf(e).until;
}

/**
 * True while a root holds the body (SharedStatus.rootUntil; the weapons write it).
 * PICK (BALANCE-build.md l.108 says what a root does that lands in a travelling strike, "the body stops where
 * it is ... and the strike ends into its recovery", and not what one does that still holds when a tell ends
 * and the travel would begin): the same at the strike's first tick, in every hand that asks this: the tell
 * runs its whole time, no step is gone, the unreached mark is cleared and the recovery begins where the body
 * stands. To undo: in each hand, let the strike wait for the root's end before its first step.
 */
export function rooted(state: State, e: Enemy): boolean {
  const until = sharedStatus(e).rootUntil;
  return until !== undefined && state.clock.tick < until;
}

/**
 * In its recovery a Burrower that broke out under the knight pulls clear of him (ENEMIES-behaviours.md l.462,
 * l.470: "R2 pulls hind or lower body clear, R3 shakes loose soil and walks").
 * RULED (the lead's wh21, Dec 10, 2026, 1:16 PM MT, (2b), on ENEMIES-behaviours.md l.26): "May an Elite-row
 * body pass through a standing knight: in a walk or a run, NO, by l.26: soft body circles". The keeper's row
 * O2807: a Burrower that broke out under a standing knight stood on his very centre, its contact on, for as
 * long as he stood: the chase ends at touch, and it had no way to walk.
 * PICK (the ruling names the fault and not the cure; where the card breaks out stays as the card has it;
 * l.462 has a harmless emergence come up "outside rider overlap"): through its recovery the body is carried
 * straight off him, no farther a step than the separation's cap (BALANCE-feel.md l.248,
 * enemy_sep_push_L_s), until its circle is off his body circle (`rider_body_radius_L`, l.26), so that its
 * walk begins clear of him; on his very centre, along `fallback`. A solid stops it (Host.step), and a root
 * ("A root stops travel and nothing else", BALANCE-build.md l.108). The strike is over when a recovery
 * begins: no mark and no strike origin is moved (l.248). A lane's rush is not asked this (index.ts,
 * roundKnight: its card has the body stand at its landed feet). To undo: the call in burrower.ts.
 */
export function offKnight(state: State, ctx: Ctx, e: Enemy, host: Host, fallback: Vec): void {
  if (rooted(state, e) || !(e.slowMult > 0)) return;
  const clear = e.radius + ctx.data.number('rider_body_radius_L');
  const gap = dist(e.pos, state.rider.pos);
  if (gap >= clear) return;
  const out = bearing(state.rider.pos, e.pos, fallback);
  const far = Math.min(clear - gap, ctx.data.number('enemy_sep_push_L_s') / ctx.data.stepHz);
  host.step(e, out.x * far, out.y * far);
}

/** Lock the bearing of an attack and turn the body to it. */
export function lock(e: Enemy, dir: Vec): void {
  const k = keysOf(e);
  k.dx = dir.x;
  k.dy = dir.y;
  k.fx = dir.x;
  k.fy = dir.y;
}

/** Turn a body that moves to face the rider. */
export function faceRider(state: State, e: Enemy): void {
  const k = keysOf(e);
  const to = bearing(e.pos, state.rider.pos, { x: k.fx, y: k.fy });
  k.fx = to.x;
  k.fy = to.y;
}

/**
 * The land's place for a card that would begin on this tick (Host.place; ENEMIES-behaviours.md l.38): the
 * last question a hand asks. A host that holds no count (a bed of one hand) gives every body a place.
 * `laid`: the damage shapes the card would lay, for Keep a way out (l.39), asked for only when a place is free.
 */
export function takePlace(host: Host, e: Enemy, laid?: () => readonly Laid[]): boolean {
  return host.place ? host.place(e, laid) : true;
}

/**
 * Keep a way out for a later warning of a card under way (Host.room; ENEMIES-behaviours.md l.39). A host
 * that asks no way out (a bed of one hand) lets every warning begin.
 */
export function hasRoom(host: Host, e: Enemy | null, laid: readonly Laid[]): boolean {
  return host.room ? host.room(e, laid) : true;
}

/**
 * Keep a way out for a start that takes no place of the land (Host.hold; ENEMIES-behaviours.md l.39): false
 * while the start is held for want of one. A host that asks no way out lets every start begin.
 */
export function mayBegin(host: Host, e: Enemy, laid: readonly Laid[]): boolean {
  return host.hold ? host.hold(e, laid) : true;
}

/** The bodies of a role that are in a tell, a strike or a recovery: a card's attacks in progress. */
export function inProgress(state: State, role: string): number {
  let n = 0;
  for (const o of state.enemies) if (o.owner === 'enemies' && !o.gone && o.role === role && keysOf(o).st !== 'move') n += 1;
  return n;
}

/**
 * True while a body is linked by a rally, whoever laid it: the War Banner's own record (`ai.rally`) or the
 * module's (`ai.rallyUntil`, what Host.link writes once the hands are wired). A rally's "unlinked" reads this.
 */
export function linked(state: State, o: Enemy): boolean {
  const link = o.ai['rally'] as { until?: number } | undefined;
  if (link && typeof link.until === 'number' && state.clock.tick < link.until) return true;
  const until = o.ai['rallyUntil'];
  return typeof until === 'number' && state.clock.tick < until;
}

/** True while the first lesson beat of a role runs: the contract's one reading of the director's words (lessonOf). */
export function inLesson(state: State): boolean {
  return lessonOf(state) !== null;
}

/**
 * Spend the hazards of a body that leaves, but for those that are to outlive it (own.stays: a blast laid at
 * its death, a pool).
 */
export function spendOwn(state: State, e: Enemy): void {
  for (const h of state.hazards) if (h.owner === 'enemies' && h.ownerId === e.id && h.phase !== 'spent' && h.own['stays'] !== true) h.phase = 'spent';
}

/** The other bodies of the enemies' own whose hurt circle lies in or on a disk. */
export function bodiesIn(state: State, centre: Vec, radius: number, but: number): Enemy[] {
  return state.enemies.filter((o) => o.owner === 'enemies' && !o.gone && o.id !== but && dist(o.pos, centre) <= radius + o.hurtRadius);
}

/** A hazard by its id; undefined when it left the list. */
export function hazardBy(state: State, id: number): Hazard | undefined {
  return id < 0 ? undefined : state.hazards.find((h) => h.id === id);
}

/** Shift a hazard's two ticks by one: a tick the body that made it is held. */
export function holdHazard(state: State, id: number): void {
  const h = hazardBy(state, id);
  if (h && h.phase !== 'spent') {
    h.liveAt += 1;
    h.endAt += 1;
  }
}

/**
 * The heading of the card a body plays among a role's: the card that names the body itself (\"LA3 Venom
 * Toad\") where one does, else the elite's for an elite form, else the regular's. Null when none of the
 * headings given is the body's.
 */
export function headingFor(ctx: Ctx, e: Enemy, regular: string, elite: string, byBody: readonly string[] = []): string | null {
  const name = rosterBody(ctx.data, e.body).name;
  const own = byBody.find((h) => h.includes(name));
  if (own) return cardOf(own).heading;
  if (e.form === 'regular' || e.form === 'event' || e.form === 'helper') return regular;
  return e.form === 'elite' ? elite : null;
}

/**
 * True when a circle touches a hazard's shape. A sector is read by the bearing of the circle's centre. A box
 * (contract 3, H1: a middle, a half length as a vector, a half width across) is read in its own two axes:
 * the circle touches it where its centre lies no farther than its radius from the rectangle. A box of no
 * length is its middle point alone.
 * A shape with a hole (contract 3, HoledShape; LA7-gloaming-glade.md l.53, l.54) is asked by the contract's
 * own reading of it (touchesHoled): its whole shape touched, and the circle not wholly in the hole.
 */
export function shapeTouches(shape: HazardShape, p: Vec, r: number): boolean {
  if (isHoled(shape)) return touchesHoled(shape, p.x, p.y, r, (whole) => shapeTouches(whole, p, r));
  if (shape.kind === 'box') {
    const half = hypot(shape.hx, shape.hy);
    // A box of no length has no normal for its width to lie along (the contract: "plus and minus the unit
    // normal of (hx, hy) times w"): it is its own middle only, as the rider's reader has it
    // (src/sim/rider/geometry.ts, boxTouchesRider; the lead's order of Dec 3, 2026, 4:12 PM MT).
    if (half === 0) return hypot(p.x - shape.x, p.y - shape.y) <= r;
    const ux = shape.hx / half;
    const uy = shape.hy / half;
    const along = Math.abs((p.x - shape.x) * ux + (p.y - shape.y) * uy);
    const across = Math.abs((p.y - shape.y) * ux - (p.x - shape.x) * uy);
    return hypot(Math.max(along - half, 0), Math.max(across - shape.w, 0)) <= r;
  }
  if (shape.kind === 'capsule') {
    const ax = shape.x1 - shape.x0;
    const ay = shape.y1 - shape.y0;
    const len2 = ax * ax + ay * ay;
    const t = len2 > 0 ? Math.min(Math.max(((p.x - shape.x0) * ax + (p.y - shape.y0) * ay) / len2, 0), 1) : 0;
    return hypot(p.x - shape.x0 - ax * t, p.y - shape.y0 - ay * t) <= shape.r + r;
  }
  const d = hypot(p.x - shape.x, p.y - shape.y);
  if (shape.kind === 'circle') return d <= shape.r + r;
  if (d > shape.rOuter + r || d < shape.rInner - r) return false;
  if (shape.kind === 'ring' || d <= r) return true;
  const turn = Math.PI + Math.PI;
  const off = Math.abs(atan2(p.y - shape.y, p.x - shape.x) - shape.dir) % turn;
  return Math.min(off, turn - off) <= shape.halfAngle;
}

/**
 * The wall of a locked ring, while the fight is not dead (ENEMIES-bosses.md l.84, "Ours is a solid wall"; read
 * as ./clip.ts reads it for a push); null when no such wall stands.
 */
export function ringWall(state: State): { x: number; y: number; r: number } | null {
  const fight = state.boss;
  if (fight === null || fight.ring === null || !fight.ring.locked || fight.stage === 'dead') return null;
  return fight.ring;
}

/**
 * True where a body's circle lies inside the wall of a locked ring, or no such wall stands (the manager's
 * BUILD-55, point 6 (f), Dec 4, 2026: "a child is never born where the knight cannot come to it, past a
 * ring's wall or a map's wall"; point 6 (e): touching the wall's line is inside). The map's wall is the
 * field's own answer of a free place for a ground body.
 */
export function insideRing(state: State, p: Vec, r: number): boolean {
  const ring = ringWall(state);
  return ring === null || hypot(p.x - ring.x, p.y - ring.y) + r <= ring.r;
}

/**
 * Clear ground for a body to appear on (ENEMIES-behaviours.md l.340, "clear ground not inside the rider or a
 * live hazard"): no solid of the field, not on the rider's body, in no live hazard, and inside the wall of a
 * locked ring.
 * A live hazard of effect 'none' closes no ground (the lead's ruling of Dec 5, 2026, 8:00 AM MT, on the
 * elites' builder's finding: an aura's ring is live for its card's Strike and hurts nobody, and a Splitter's
 * children and a Summoner's spots under it were moved or skipped): a mark that does nothing is no hazard of
 * l.340. A slow patch and a solid close their ground as before.
 */
export function clearAt(state: State, ctx: Ctx, p: Vec, r: number): boolean {
  if (!insideRing(state, p, r)) return false;
  const free = ctx.modules.field.freePlace?.(state, ctx, p, r);
  if (free !== undefined && (free.x !== p.x || free.y !== p.y)) return false;
  if (dist(p, state.rider.pos) < r + ctx.data.number('rider_body_radius_L')) return false;
  return !state.hazards.some((h) => h.phase === 'live' && h.effect !== 'none' && shapeTouches(h.shape, p, r));
}
