// What every hand of this folder shares (Phase 2, wave 0): the keys of a body's bag a hand reads and writes,
// the stages of a card, the bearing to the rider, the count of a card's attacks in progress. No rule of a
// card stands here and no number of the game.
import { hypot } from '../../core/math';
import type { Ctx, Enemy, Hazard, JsonObject, State, Vec } from '../contract/index';
import type { CardKeys, CardStage } from './frame';
import { rosterBody } from './bodies';
import { cardOf } from './reads';

/** The keys of the module's bag a hand uses: the frame's, the cooldowns and the body's side. */
export type Keys = CardKeys & { cds: number[]; side: number };

export function keysOf(e: Enemy): Keys {
  return e.ai as unknown as Keys;
}

/** A hand's own bag under a key of the body's bag, made on the first ask. */
export function bagOf<T extends JsonObject>(e: Enemy, key: string, make: () => T): T {
  if (e.ai[key] === undefined) e.ai[key] = make();
  return e.ai[key] as T;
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

/** The bodies of a role that are in a tell, a strike or a recovery: a card's attacks in progress. */
export function inProgress(state: State, role: string): number {
  let n = 0;
  for (const o of state.enemies) if (o.owner === 'enemies' && !o.gone && o.role === role && keysOf(o).st !== 'move') n += 1;
  return n;
}

/** True while the first lesson beat of a role runs (the director keeps its end in its own bag: a stand-in). */
export function inLesson(state: State): boolean {
  const lesson = state.director.own['lessonUntil'];
  return typeof lesson === 'number' && state.clock.tick < lesson;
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
