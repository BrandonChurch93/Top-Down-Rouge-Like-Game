// Geometric Formation, the land rule of LA8 (game-plan/ENEMIES-behaviours.md l.603 to l.612; the table's row
// l.515; its cap l.533; what the rules share l.517 to l.523): "Read straight files, cardinal shots and
// independent parallel charge warnings as a grid with gaps". An authored variant of three bodies' own attacks
// (l.504: "not new enemy classes"): the Choir Cantor's Single Bolt goes down a floor axis, the Dawn Lancer's
// Ram goes down a floor axis, the Marble Acolytes enter in a file.
// BUILT HERE: the Cantor's and the Lancer's axis (gridAim) and the rule's count of them.
// NOT BUILT HERE: the Acolytes' file (l.605, "the waves' rostered column budget"): it waits for the side
// that sends a file onto the field.
// The parent attack is the hand's own from its tell to its recovery (l.606 to l.609: its warning, its hit,
// its times, its push); the rule gives the aim alone. The way out and the land's place stay the host's
// (Host.place, asked by the hand of the shapes on the axis), and so does StartGap (l.606, "each lane starts
// independently at least `StartGap` apart"; l.612, "Never synchronize the two damage beats").
import { CLOCKWISE } from '../contract/index';
import type { Ctx, Enemy, JsonObject, State, Vec } from '../contract/index';
import { enemyCardNumber } from '../../data/index';
import { measure, rosterBody } from './bodies';
import type { Host, LandRule } from './frame';
import { bagOf, inLesson, keysOf } from './hand';
import { ruleCap } from './landrule';
import { COUNT_WORDS, cardOf } from './reads';

const CARD = 'Geometric Formation, LA8 Swarmer, Skirmisher and Charger';
/** The rule's name, as the plan's table has it (l.515). */
export const FORMATION_RULE = CARD.split(',')[0]!.trim();

/**
 * The bodies that carry the rule (l.515, the land rule table: "Marble Acolyte | Choir Cantor | Dawn Lancer";
 * l.517: "Other regular bodies of that role and arena helpers keep the plain attack").
 */
export const FORMATION_CARRIERS = { file: 'Marble Acolyte', bolt: 'Choir Cantor', ram: 'Dawn Lancer' } as const;

/**
 * The floor's axes, a quarter turn apart, in the order the player sees as clockwise (the contract's ground:
 * y grows down the screen, CLOCKWISE is the way the state's angle grows).
 * PICK (l.605, "a clear ground-axis ray", "a legal grid-axis Ram"; l.608, "the locked cardinal ray"; the
 * plan names no bearing of the grid in any field of the data): the grid's axes are the state's own x and y.
 * To undo: this list.
 */
export const GRID_AXES: readonly Vec[] = [{ x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 0, y: -1 }];

/** A length of the card's When, by its place among the lengths of that field. */
function whenLength(n: number): number {
  const v = measure(cardOf(CARD), 'When', 'L', n);
  if (v === null) throw new Error(`The card "${CARD}" holds no length ${n} in its When`);
  return v;
}

/**
 * The rule's measures (l.605). PICK (the data names `from_L` and `to_L` of the card's When and holds its
 * two sideways bounds as `within_L` twice, unclear by name): the Cantor's bound is read as the second length
 * of the When ("within 0.45 L sideways of the rider") and the Lancer's as the fourth ("within 0.60 L sideways
 * of its lane centre"), by place as the frame reads a card outside the view (bodies.ts, CARD_READS). To
 * undo: the two places below, when the data names them.
 */
export function formationMeasures(): { boltSide: number; ramSide: number; ramFrom: number; ramTo: number } {
  return { boltSide: whenLength(1), ramSide: whenLength(3), ramFrom: enemyCardNumber(CARD, 'When', 'from_L'), ramTo: enemyCardNumber(CARD, 'When', 'to_L') };
}

/** "After the lesson at most two parallel Lancers may advertise" (l.605): the count, by its word on the card. */
export function parallelLancers(): number {
  const word = /at most (\w+) parallel Lancers/.exec(cardOf(CARD).fields['When']?.raw ?? '')?.[1];
  const n = COUNT_WORDS.findIndex((w) => w === word);
  if (n < 0) throw new Error(`The card "${CARD}" names no count of parallel Lancers in its When`);
  return n;
}

/** What a body does in the grid: a Cantor's bolt, a Lancer's ram; null for a body that carries neither. */
export function gridPart(ctx: Ctx, e: Enemy): 'bolt' | 'ram' | null {
  if (e.owner !== 'enemies' || (e.form !== 'regular' && e.form !== 'elite')) return null;
  const name = rosterBody(ctx.data, e.body).name;
  if (name === FORMATION_CARRIERS.bolt) return 'bolt';
  return name === FORMATION_CARRIERS.ram ? 'ram' : null;
}

/** The rule's note in a body's bag: the tick the rule gave it an axis (-1: none), and the axis. */
interface Note extends JsonObject { at: number; x: number; y: number }

const KEY = 'formation';
const noteOf = (e: Enemy): Note => bagOf<Note>(e, KEY, () => ({ at: -1, x: 0, y: 0 }));

/** True while a hazard of the body can hurt (a bolt in flight, a charge's front). */
const flies = (state: State, e: Enemy): boolean => state.hazards.some((h) => h.owner === 'enemies' && h.ownerId === e.id && h.phase === 'live');

/**
 * True while a body's pattern is announced or travelling (l.605: "each announced or travelling axis Bolt or
 * Ram, each through the end of its pattern"): the rule gave it an axis, and its card is in its tell or its
 * strike on that axis, or a hazard of its card can still hurt (a bolt in flight after the body's recovery).
 * A start the host refused left the body moving with nothing laid, and counts for nothing.
 */
export function inPattern(state: State, e: Enemy): boolean {
  const note = e.ai[KEY] as Note | undefined;
  if (!note || note.at < 0 || e.gone) return false;
  const k = keysOf(e);
  if ((k.st === 'tell' || k.st === 'strike') && k.dx === note.x && k.dy === note.y) return true;
  return flies(state, e);
}

/**
 * The instances of the rule in play, but for one body's own (l.605: "`LandRule.GeometricFormationCap` counts
 * each active file, plus each announced or travelling axis Bolt or Ram"; l.523: "each Lancer lane counts
 * separately"). The count is the rule's own over the bodies' bags: a regular Cantor's tell lays no hazard
 * (l.606), so the frame's count of hazards (ruleInPlay) cannot see it.
 */
export function formationInPlay(state: State, but = -1): number {
  let n = 0;
  for (const o of state.enemies) if (o.id !== but && o.owner === 'enemies' && inPattern(state, o)) n += 1;
  return n;
}

/** The axes of the Lancers' lanes announced or travelling, but for one body's own. */
function lanesInPlay(state: State, ctx: Ctx, but: number): Vec[] {
  const out: Vec[] = [];
  for (const o of state.enemies) {
    if (o.id === but || o.owner !== 'enemies' || !inPattern(state, o) || gridPart(ctx, o) !== 'ram') continue;
    const note = o.ai[KEY] as Note;
    out.push({ x: note.x, y: note.y });
  }
  return out;
}

/**
 * The legal axis for a body: "Pick the legal axis with least perpendicular distance to the rider, ties by the
 * nearest clockwise bearing" (l.605). `legal` says whether an axis may be taken, given how far the rider is
 * along it and to its side. PICK ("the nearest clockwise bearing" names nothing it is clockwise of): of the
 * body's bearing to the rider; of two axes as near, the one a clockwise turn from that bearing wins. To undo:
 * the second key of the comparison.
 */
function pickAxis(e: Enemy, rider: Vec, plain: Vec, legal: (axis: Vec, along: number, side: number) => boolean): Vec | null {
  const dx = rider.x - e.pos.x;
  const dy = rider.y - e.pos.y;
  let best: Vec | null = null;
  let bestSide = 0;
  let bestTurn = 0;
  for (const axis of GRID_AXES) {
    const along = dx * axis.x + dy * axis.y;
    const side = Math.abs(dx * axis.y - dy * axis.x);
    if (!legal(axis, along, side)) continue;
    // 0 for an axis a clockwise turn from the bearing (or on it), 1 for one the other way round.
    const turn = CLOCKWISE * (plain.x * axis.y - plain.y * axis.x) >= 0 ? 0 : 1;
    if (best === null || side < bestSide || (side === bestSide && turn < bestTurn)) {
      best = axis;
      bestSide = side;
      bestTurn = turn;
    }
  }
  return best;
}

/**
 * The aim of a Cantor's bolt or a Lancer's ram that would begin on this tick: the hand asks it where it takes
 * its aim, before the land's place, and what comes back is the one aim of the shapes it would lay, of its
 * lock and of its mark. `plain`: the hand's own aim, at the rider. A body that carries neither gets `plain`.
 *
 * THE CANTOR (l.605: "Choir Cantor seeks within Single Bolt's `FireBand` a clear ground-axis ray within 0.45 L
 * sideways of the rider"): the hand asks in its band. An axis ray that holds the rider within the bound is
 * the aim. With none: null, no start on this tick, and the body moves on in its band as the hand moves it.
 * PICK ("seeks" names no way of seeking and no time after which the search is given up): the search is the
 * Skirmisher's own strafe round the rider, which crosses an axis each quarter turn, and it is not given up
 * while a place of the rule is free. To undo: answer `plain` in place of null once taught.
 * NOT BUILT: "clear": no solid of the field stops a shot (the Skirmisher's own note, skirmisher.ts), so
 * nothing in the state can stand in a ray.
 *
 * THE LANCER (l.605: "Dawn Lancer looks for a legal grid-axis Ram from 1.10 to 3.00 L and within 0.60 L
 * sideways of its lane centre"): an axis is legal when the rider stands that far along it and within the
 * bound to its side, the way to him along it is passable, and it runs along the lanes already announced
 * ("at most two parallel Lancers ... No second crossing direction"; in a lesson a single lane, l.612).
 * With none, once taught: the plain Ram (l.609, "a denied formation may fall back to the fully warned plain
 * parent move if independently legal"; that it crosses no announced lane is the Charger's own rule), but
 * null while the body's walk at the rider can still bring an axis in reach.
 * PICK ("looks for" names no time to look): the Lancer walks straight at the rider, so the rider's share to
 * the side of an axis shrinks with the distance; while that share can still fall within the sideways bound
 * before the near bound is passed (side / along no greater than the sideways bound over the near bound) the
 * body walks on and asks again, and beyond it the formation is denied at once. To undo: `closing` below.
 *
 * DENIED (both): the rule's cap is full (l.605, l.523). In the lesson: null ("During its lesson a carrier
 * repositions for a valid preview", l.609); once taught: `plain`.
 */
export function gridAim(state: State, ctx: Ctx, host: Host, e: Enemy, plain: Vec): Vec | null {
  const part = gridPart(ctx, e);
  if (part === null) return plain;
  // A body whose own pattern or shot is still in play starts nothing: the hand's own rule; nothing is noted.
  if (inPattern(state, e) || flies(state, e)) return plain;
  const note = noteOf(e);
  note.at = -1;
  const taught = !inLesson(state);
  const denied = taught ? plain : null;
  if (formationInPlay(state, e.id) >= ruleCap(state, ctx, 'LandRule.GeometricFormationCap')) return denied;
  const m = formationMeasures();
  const rider = state.rider.pos;
  let axis: Vec | null;
  if (part === 'bolt') {
    axis = pickAxis(e, rider, plain, (_a, along, side) => along > 0 && side <= m.boltSide);
    if (axis === null) return null;
  } else {
    const lanes = lanesInPlay(state, ctx, e.id);
    if (lanes.length >= (taught ? parallelLancers() : 1)) return denied;
    const runsAlong = (a: Vec): boolean => lanes.every((l) => a.x * l.y - a.y * l.x === 0);
    axis = pickAxis(e, rider, plain, (a, along, side) => along >= m.ramFrom && along <= m.ramTo && side <= m.ramSide && runsAlong(a) && host.way(e, a.x * along, a.y * along) >= 1);
    if (axis === null) {
      const closing = pickAxis(e, rider, plain, (a, along, side) => along >= m.ramFrom && side > m.ramSide && side * m.ramFrom <= along * m.ramSide && runsAlong(a)) !== null;
      return closing ? null : denied;
    }
  }
  note.at = state.clock.tick;
  note.x = axis.x;
  note.y = axis.y;
  return { x: axis.x, y: axis.y };
}

/**
 * The rule as the module's list holds it (rules.ts): its name, and the one call it answers. `aim`: asked by
 * the Skirmisher's hand and the Charger's where a card takes its aim, before the land's place (the call is
 * the frame's, placed by its owner); `heading` is the card that would begin.
 */
export const formation: LandRule & { aim(state: State, ctx: Ctx, host: Host, e: Enemy, heading: string, plain: Vec): Vec | null } = {
  rule: FORMATION_RULE,
  aim: (state, ctx, host, e, _heading, plain) => gridAim(state, ctx, host, e, plain),
};
