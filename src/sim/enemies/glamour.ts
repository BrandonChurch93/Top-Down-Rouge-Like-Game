// Fae Glamour, the land rule of LA7 (game-plan/ENEMIES-behaviours.md l.592 to l.601; the table's row l.514;
// its cap l.532; what the rules share l.517 to l.523): "Hit or ride through the shadowless copy, or keep it
// and the carrier on the same side. If the carrier steps to it, read the full warning from the new origin."
// An authored variant of three bodies' own first attack (l.504: "not new enemy classes"): once in its life
// a Gloam Hound, a Will-o'-Wisp or a Glamour Changeling shows a copy of itself beside it, which hurts
// nothing; when its card is ready it may step to where the copy stands and attack from there, with the
// card's whole warning.
// THE COPY is a hazard that hurts nothing (Hazard.effect 'none'): a circle of the carrier's body radius
// (l.597, "Its pop-only circle is the carrier's body radius") that the rule moves beside the carrier. The
// contract holds no copy of a body; what the picture draws on the circle is the picture's.
// THE PARENT ATTACK is the hand's own from its tell to its recovery (l.596, "immediately run the full parent
// Wind-up from that actual origin"; l.598, "Parent attack Recovery, health and push use their existing
// card"): the rule moves the body to the copy's point and gives the tick back to the hand.
// THE CALLS (frame.ts, LandRule; each placed by the frame's owner in its own files): `tick` once a tick
// before any body thinks; `step` once a tick for a carrier between its cards; `start` where a carrier's
// card is ready, before its feet's own tests and before the land's place. The place a step took is the
// frame's to keep through the step (a stun between included) and to give back on the tick the step ends
// with no tell begun.
// NOT BUILT HERE: a weapon's touch on the copy (l.597, "a swept rider weapon hitbox touching that circle
// ... pops it"): the weapons aim at bodies and the copy is none; it is with the contract's owner. The
// outline's threads, ribbons and wisps (l.595, l.598), the step's body keys (l.596), the sounds: the
// picture's and the sound's (the rule sends two words for the sound: the pop's, `pop` below, and the
// step's, in `start`). The Huntsman of the Glade carries the rule as the named elite he is (l.601,
// GLAMOUR_NAMED); his cards, and where they ask the rule's `start`, are the second hand's.
import { CLOCKWISE, addHazard, isHoled, touchesHoled } from '../contract/index';
import type { Ctx, Enemy, Hazard, HazardShape, JsonObject, State, Vec } from '../contract/index';
import { hypot } from '../../core/math';
import { enemyCardNumber } from '../../data/index';
import { measure, rosterBody } from './bodies';
import type { Host, Laid, LandRule } from './frame';
import { bagOf, hazardBy, inLesson, keysOf, rooted, shapeTouches, takePlace } from './hand';
import { carries, onFloor, ruleCap, ruleInPlay } from './landrule';
import { COUNT_WORDS, NEUTRAL_CLASS, cardOf } from './reads';
import { onRuleLand } from './ruleland';

const CARD = 'Fae Glamour, LA7 Flanker, Skirmisher and Splitter';
/** The rule's name, as the plan's table has it (l.514). */
export const GLAMOUR_RULE = cardOf(CARD).heading.split(',')[0]!.trim();
/** The copy's hazard, by its `own.hand`. */
export const COPY = 'landrule.glamour';

/**
 * The bodies that carry the rule (l.514, the land rule table: "Gloam Hound | Will-o'-Wisp | Glamour
 * Changeling"; l.517: "Other regular bodies of that role and arena helpers keep the plain attack").
 */
export const GLAMOUR_CARRIERS: readonly string[] = ['Gloam Hound', "Will-o'-Wisp", 'Glamour Changeling'];

/**
 * The named elite that carries the rule (l.601: "The Huntsman, Giant Gloam Hound and Horse-Thief's named
 * hounds use the same formula, cues, timing, caps and cancellation rules"; ENEMIES-elites.md l.439: "Once per
 * life, after `arrival_grace_s` and before his first authored attack (LR467 (8)), Huntsman claims one shared
 * `LandRule.FaeGlamourCap` slot (... across regulars, elites and fight carriers) on first clean view to
 * project one shadowless teal-white outline copy"). One rule and one cap (the lead's word of Dec 4, 2026,
 * 3:23 AM MT, by the second hand's agent's mail): his copy is this file's, his cards the second hand's
 * (elites/play.ts), which asks the rule's `start` where his Glamour Spear-Vault is ready.
 * NOT HERE: the Giant Gloam Hound and the Horse-Thief's named hounds, bodies of a fight (the lords' and the
 * giants' own); no one asked for them.
 */
export const GLAMOUR_NAMED: readonly string[] = ['Huntsman of the Glade'];

/**
 * The name's answer by a body's id, kept by the data it was read from (as bodies.ts keeps its bodies): the
 * rule is asked of every body on every tick on its land, and the name's test walks the catalogue and the
 * rosters (landrule.carries, rosterBody). Nothing of a run stands here: the data's own answer, read once.
 * On a level of another land the rule's calls ask the land first and no body at all (ruleland.ts).
 */
const kept = new WeakMap<Ctx['data'], Map<Enemy['body'], boolean>>();
/** The same for a body that comes as a named elite: its own answer, kept apart from its body's as a regular. */
const keptNamed = new WeakMap<Ctx['data'], Map<Enemy['body'], boolean>>();

/**
 * True for a body that can show a copy: one of the rule's three, as a regular or an elite (l.601), or the
 * named elite that carries it (GLAMOUR_NAMED), as a named elite alone. For the three the answer is
 * landrule.carries' own: its test of the owner and the form first, as it makes it, then the name's, kept by
 * the body's id; a named elite's name is read from the roster as that test reads it.
 */
export function carriesGlamour(ctx: Ctx, e: Enemy): boolean {
  if (e.owner !== 'enemies') return false;
  const named = e.form === 'namedElite';
  if (!named && e.form !== 'regular' && e.form !== 'elite') return false;
  const book = named ? keptNamed : kept;
  let of = book.get(ctx.data);
  if (!of) book.set(ctx.data, (of = new Map<Enemy['body'], boolean>()));
  let yes = of.get(e.body);
  if (yes === undefined) of.set(e.body, (yes = named ? GLAMOUR_NAMED.includes(rosterBody(ctx.data, e.body).name) : carries(ctx, e, GLAMOUR_CARRIERS)));
  return yes;
}

/** A measure of the card by its place among the measures of one unit in one field. */
function placed(field: string, unit: string, n: number): number {
  const v = measure(cardOf(CARD), field, unit, n);
  if (v === null) throw new Error(`The card "${CARD}" holds no ${unit} ${n} in its ${field}`);
  return v;
}

/**
 * The rule's measures. PICK (the data names one measure of this card, its Recovery's `time_s`, which is
 * `GlamourDissolve`; `GlamourOffset`, `GlamourClearance`, `GlamourAppear` and `GlamourStep` are no settings
 * and no named measures): the four are read by place, as the frame reads a card outside the views
 * (bodies.ts, CARD_READS): the When's first length ("`GlamourOffset` 0.75 L") and second ("`GlamourClearance`
 * 0.10 L", l.594), the Tell's first time ("`GlamourAppear` 0.25 s") and second ("`GlamourStep` 0.22 s",
 * l.595). To undo: the four places below, when the data names them.
 */
export function glamourMeasures(): { offset: number; clearance: number; appear: number; step: number; dissolve: number } {
  return { offset: placed('When', 'L', 0), clearance: placed('When', 'L', 1), appear: placed('Tell', 's', 0), step: placed('Tell', 's', 1), dissolve: enemyCardNumber(CARD, 'Recovery', 'time_s') };
}

/**
 * The cap while a lesson's beat runs (l.594, "cap one in lessons, three at levels 4 to 10"): the count the
 * card's sentence names, read as the frame reads a count in words.
 */
export function lessonCap(): number {
  const word = /cap (\w+) in lessons/.exec(cardOf(CARD).fields['When']?.raw ?? '')?.[1];
  const n = COUNT_WORDS.findIndex((w) => w === word);
  if (n < 0) throw new Error(`The card "${CARD}" names no cap in lessons in its When`);
  return n;
}

/** "Offset is the greater of `GlamourOffset` 0.75 L or twice the carrier's body radius plus `GlamourClearance` 0.10 L" (l.594). */
export function copyOffset(e: Enemy): number {
  const m = glamourMeasures();
  return Math.max(m.offset, e.radius + e.radius + m.clearance);
}

/** Where a body's copy stands in its life: none yet, a copy beside it, the step to it, and no copy ever again. */
export type GlamourStage = 'none' | 'copy' | 'step' | 'over';
const STAGES: readonly GlamourStage[] = ['none', 'copy', 'step', 'over'];

/**
 * The rule's note in a body's bag. `st`: the place of its stage in STAGES. `hz`: the copy's hazard. `ox`,
 * `oy`: the copy's fixed offset from the body. `hp`: the body's health when the rule last looked. `left`:
 * the ticks of the step still to go. `seen`: the tick the rule last looked.
 */
/**
 * `far`: how far the body's feet stood from the rider when it was last looked at; `came`: 1 while that look
 * found them nearer than the look before, else 0 (`start`, the rule's wait for its point).
 */
interface Note extends JsonObject { st: number; hz: number; ox: number; oy: number; hp: number; left: number; seen: number; far: number; came: number }

const KEY = 'glamour';
const noteOf = (e: Enemy): Note => bagOf<Note>(e, KEY, () => ({ st: 0, hz: -1, ox: 0, oy: 0, hp: e.hp, left: 0, seen: -1, far: Number.MAX_SAFE_INTEGER, came: 0 }));

/** The stage of a body's copy. */
export function glamourStage(e: Enemy): GlamourStage {
  const note = e.ai[KEY] as Note | undefined;
  return note ? STAGES[note.st]! : 'none';
}

/** A body's copy while it stands; undefined when it has none. */
export function copyOf(state: State, e: Enemy): Hazard | undefined {
  const note = e.ai[KEY] as Note | undefined;
  if (!note || note.hz < 0) return undefined;
  const h = hazardBy(state, note.hz);
  return h && h.phase !== 'spent' && h.own['hand'] === COPY ? h : undefined;
}

/** True once the copy's outline has threaded in (l.595, "threads in over `GlamourAppear` 0.25 s"). */
export function formed(state: State, h: Hazard): boolean {
  return state.clock.tick >= (h.own['formedAt'] as number);
}

const centre = (h: Hazard): Vec => (h.shape.kind === 'circle' ? { x: h.shape.x, y: h.shape.y } : { x: 0, y: 0 });

/** True when the whole of a disk lies inside the camera rectangle ("the visible boundary", l.594). */
function wholeInView(state: State, at: Vec, r: number): boolean {
  return Math.max(Math.abs(at.x - state.view.x) - state.view.w / 2, Math.abs(at.y - state.view.y) - state.view.h / 2) + r <= 0;
}

/**
 * True when a disk stands on a copy of another body or on a danger mark (l.594: "Do not create it on ...
 * another copy or an existing danger edge"; "crossing ... another copy ... or an active warning edge ends it
 * harmlessly").
 * PICK ("edge" names the line round a warning; the frame's test of a shape and a disk reads the shape
 * whole): a copy that meets a warning's shape anywhere, on its line or within it, is on its edge. To undo:
 * a test of the shape's outline alone.
 */
function crowded(state: State, at: Vec, r: number, but: number): boolean {
  for (const h of state.hazards) {
    if (h.id === but || h.phase === 'spent') continue;
    if (h.own['hand'] === COPY) {
      if (meets(h.shape, at, r)) return true;
    } else if (h.effect === undefined && meets(h.shape, at, r)) return true;
  }
  return false;
}

/**
 * True when a disk meets a hazard's shape, a shape with a hole among them (CONTRACT 3C, shapes.ts).
 * PICK (l.594 names "an existing danger edge" and no shape with a hole; LA7-gloaming-glade.md l.53, l.54:
 * the floor in the hole is clear): the contract's one rule, touchesHoled, over the frame's own test of the
 * whole. A copy whose whole disk lies in the hole stands on no warning; with any part over the hole's edge
 * it is on it. To undo: the frame's test of `wholeOf(shape)`, which takes the hole for a warning too.
 */
function meets(shape: HazardShape, at: Vec, r: number): boolean {
  return isHoled(shape) ? touchesHoled(shape, at.x, at.y, r, (whole) => shapeTouches(whole, at, r)) : shapeTouches(shape, at, r);
}

/** True when a disk may hold a copy: floor, in view, not on the rider, on no other copy and no danger mark. */
function clean(state: State, ctx: Ctx, at: Vec, r: number, but: number): boolean {
  if (!onFloor(state, ctx, at, r) || !wholeInView(state, at, r)) return false;
  if (hypot(at.x - state.rider.pos.x, at.y - state.rider.pos.y) < r + ctx.data.number('rider_body_radius_L')) return false;
  return !crowded(state, at, r, but);
}

/** Turn a body to a point (the module's facing keys). */
function face(e: Enemy, to: Vec): void {
  const len = hypot(to.x - e.pos.x, to.y - e.pos.y);
  if (len === 0) return;
  const k = keysOf(e);
  k.fx = (to.x - e.pos.x) / len;
  k.fy = (to.y - e.pos.y) / len;
}

/** How near the origin a segment comes. */
function nearest(ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax;
  const dy = by - ay;
  const len2 = dx * dx + dy * dy;
  const t = len2 > 0 ? Math.min(Math.max(-(ax * dx + ay * dy) / len2, 0), 1) : 0;
  return hypot(ax + dx * t, ay + dy * t);
}

/** Drop a body's copy (l.598: "At pop, use, source death or exit, drop the outline and release its cap place immediately") and close its one chance. `how`: what ended it, for whoever counts them (l.532, "Track pop and safe-route failures separately"). */
function drop(state: State, e: Enemy, how: 'pop' | 'end' | 'used'): void {
  const note = noteOf(e);
  const h = copyOf(state, e);
  if (h) {
    h.own['out'] = how;
    h.phase = 'spent';
  }
  note.st = STAGES.indexOf('over');
  note.left = 0;
}

/**
 * The copy pops (l.597: "a rider or weapon touch pops it"; "A landed rider-weapon hit on the real carrier
 * also pops its copy"): the word of it for the sound, then the drop. The lead's ruling of Dec 3, 2026,
 * 4:05 PM MT: an attackBeat 'strike' with the rule's name, the class 'none', the hazard -1, the carrier's
 * number and its data id, at the copy's place, "on the tick a false copy is popped and at no other end of
 * a copy (used, timed out: nothing)". The data keys the pop's cue so (src/data/sound-triggers.json, A062,
 * `*|Fae Glamour|strike`; game-plan/SOUND.md l.1617, "a false copy pops"; l.2532, "the false copy appears
 * in silence ...; its pop has a sound"). A pop is no strike by the contract's words (events.ts, "on the
 * tick the hazard goes live or the shot leaves"): it is sent so because the sound's key is so (the same
 * ruling).
 */
function pop(state: State, ctx: Ctx, e: Enemy): void {
  const h = copyOf(state, e);
  if (h) ctx.emit({ type: 'attackBeat', id: e.id, hazard: -1, body: e.body, attack: GLAMOUR_RULE, class: 'none', beat: 'strike', pos: centre(h) });
  drop(state, e, 'pop');
}

/**
 * Where a body's copy would first stand (l.594): "beside the carrier perpendicular to its recent movement,
 * on the side assigned at spawn ... If moving direction is zero, use the last facing".
 * PICK (the module gives each body a side at its birth, one of two, and the plan names neither): the side
 * the module wrote is a quarter turn the way the state's angle grows from the movement, the other side a
 * quarter turn back. To undo: the sign below.
 */
function beside(e: Enemy): Vec {
  const k = keysOf(e);
  let dx = e.pos.x - e.prev.x;
  let dy = e.pos.y - e.prev.y;
  let len = hypot(dx, dy);
  if (len === 0) {
    dx = k.fx;
    dy = k.fy;
    len = hypot(dx, dy);
  }
  if (len === 0) {
    dx = 1;
    dy = 0;
    len = 1;
  }
  const turn = CLOCKWISE * (k.side < 0 ? -1 : 1);
  const off = copyOffset(e);
  return { x: (-dy / len) * turn * off, y: (dx / len) * turn * off };
}

/**
 * Look at one carrier once on this tick, before it thinks: what became of its copy since the last tick.
 *  - "If the first parent tell begins without a completed step, this body cannot attempt another copy"
 *    (l.594): a body seen in a card with no step behind it has had its chance, copy or none.
 *  - "A landed rider-weapon hit on the real carrier also pops its copy" (l.597).
 *    PICK (a rule is told of no hit: the event is sent out of the rules, not to them): a body whose health
 *    is lower than when the rule last looked took a landed hit. A hit that takes no health pops nothing.
 *    To undo: a call of the frame's where a hit lands.
 *  - "Until the step, translate the copy by the carrier's actual movement with that same fixed offset.
 *    Check the swept copy on each update: a rider or weapon touch pops it, and crossing a solid, another
 *    copy, the visible boundary or an active warning edge ends it harmlessly" (l.594). The rider's body is
 *    swept against the copy's own movement of the tick; a solid is asked along the copy's way as a body's
 *    is (Host.way).
 *    PICK (the other three are read where the copy stands at the tick's end, not along its way: the frame
 *    has no swept test of a disk and a shape). To undo: `crowded` and `wholeInView` asked along the way.
 *  - During the step the copy stands locked (l.595, "lock the copy's current ground point"), and is read
 *    the same way: "If the copy pops ... or a new obstruction or route failure occurs while the step is
 *    running, end the step at the last legal foot point" (l.597).
 *  - A place the step reserved and no tell took is given back by the frame on the tick the step ended
 *    (l.597, "otherwise release the reserved place and reposition once free").
 */
function look(state: State, ctx: Ctx, host: Host, e: Enemy): void {
  const note = noteOf(e);
  const tick = state.clock.tick;
  if (note.seen === tick) return;
  note.seen = tick;
  const hpWas = note.hp;
  note.hp = e.hp;
  const k = keysOf(e);
  const stage = STAGES[note.st]!;
  if (stage === 'over') return;
  // Whether the body came nearer the rider since the last look (`start`: the wait for the copy's point).
  const far = hypot(e.pos.x - state.rider.pos.x, e.pos.y - state.rider.pos.y);
  note.came = far < note.far ? 1 : 0;
  note.far = far;
  if (stage === 'none') {
    if (k.st !== 'move') note.st = STAGES.indexOf('over');
    return;
  }
  const h = copyOf(state, e);
  if (!h || h.shape.kind !== 'circle') return drop(state, e, 'end');
  if (stage === 'copy' && k.st !== 'move') return drop(state, e, 'end');
  if (e.hp < hpWas) return pop(state, ctx, e);
  const r = h.shape.r;
  const from = { x: h.shape.x, y: h.shape.y };
  const to = stage === 'copy' ? { x: e.pos.x + note.ox, y: e.pos.y + note.oy } : from;
  const rider = state.rider;
  if (nearest(rider.prev.x - from.x, rider.prev.y - from.y, rider.pos.x - to.x, rider.pos.y - to.y) <= r + ctx.data.number('rider_body_radius_L')) return pop(state, ctx, e);
  if (host.way({ ...e, pos: from }, to.x - from.x, to.y - from.y) < 1) return drop(state, e, 'end');
  if (!onFloor(state, ctx, to, r) || !wholeInView(state, to, r) || crowded(state, to, r, h.id)) return drop(state, e, 'end');
  h.shape = { kind: 'circle', x: to.x, y: to.y, r };
}

/**
 * Once a tick, before any body thinks: look at every carrier, then show the copies that may begin.
 * "Once per life, a Gloam Hound, Will-o'-Wisp or Glamour Changeling can show a copy after arrival grace and
 * before its first authored attack ... Claim one `LandRule.FaeGlamourCap` place from the first visible
 * thread until the copy pops or is used; cap one in lessons, three at levels 4 to 10 ... First clean view
 * wins, ties by arrival" (l.594): the carriers are asked in the order they came on screen, each a body
 * that may start a tell (Host.mayStart: its grace over, on screen, held back by no lord) and has begun
 * none, and the first whose copy would stand on clean ground takes the free place. A body with no clean
 * ground asks again on the next tick.
 */
function tick(state: State, ctx: Ctx, host: Host): void {
  // The land first (ruleland.ts): on a level of another land nothing is asked of a body.
  if (!onRuleLand(state, ctx, GLAMOUR_CARRIERS)) return;
  const all = state.enemies.filter((e) => !e.gone && carriesGlamour(ctx, e));
  if (all.length === 0) return;
  all.sort((a, b) => a.onScreenTick - b.onScreenTick || a.id - b.id);
  for (const e of all) look(state, ctx, host, e);
  const own = ruleCap(state, ctx, 'LandRule.FaeGlamourCap');
  const cap = inLesson(state) ? Math.min(lessonCap(), own) : own;
  const m = glamourMeasures();
  for (const e of all) {
    if (ruleInPlay(state, GLAMOUR_RULE) >= cap) return;
    const note = noteOf(e);
    if (STAGES[note.st] !== 'none' || keysOf(e).st !== 'move' || !host.mayStart(e)) continue;
    const off = beside(e);
    const at = { x: e.pos.x + off.x, y: e.pos.y + off.y };
    // "Do not create it on the rider, a solid, another copy or an existing danger edge" (l.594): the solids
    // are asked along the body's own way to the point, as its step would go.
    if (!clean(state, ctx, at, e.radius, -1) || host.way(e, off.x, off.y) < 1) continue;
    const never = Number.MAX_SAFE_INTEGER;
    // "Copy has no danger mark or ground shadow" (l.595): a mark that hurts nothing, never live.
    note.hz = addHazard(state, {
      ownerId: e.id, owner: 'enemies', attack: GLAMOUR_RULE, class: NEUTRAL_CLASS, phase: 'tell',
      shape: { kind: 'circle', x: at.x, y: at.y, r: e.radius }, liveAt: never, endAt: never, once: false, raw: 0,
      effect: 'none', tellAt: state.clock.tick, card: CARD,
      own: { hand: COPY, rule: GLAMOUR_RULE, effect: 'none', formedAt: state.clock.tick + ctx.ticks(m.appear) },
    }).id;
    note.st = STAGES.indexOf('copy');
    note.ox = off.x;
    note.oy = off.y;
  }
}

/** The hand's answer for its card with the body's feet set on a point (l.595); the feet are put back. */
function readyAt(e: Enemy, at: Vec, ready: () => readonly Laid[] | null): readonly Laid[] | null {
  const feet = e.pos;
  e.pos = { x: at.x, y: at.y };
  try {
    return ready();
  } finally {
    e.pos = feet;
  }
}

/**
 * The copy's point, where the card may not begin, is only too far, and the body's straight walk to the
 * rider brings it into the card's range (`start`, the PICK's first asking). The point stands at a fixed
 * offset of the feet (`look`): with the feet `t` from the rider on their line to him, it stands
 * hypot(t + along, across) from him, `along` and `across` the offset's shares along that line and across
 * it; `t` goes from where the feet stand down to body against body.
 */
function reaches(state: State, ctx: Ctx, e: Enemy, at: Vec, ready: () => readonly Laid[] | null): boolean {
  const rider = state.rider.pos;
  const feet = hypot(e.pos.x - rider.x, e.pos.y - rider.y);
  const point = hypot(at.x - rider.x, at.y - rider.y);
  if (feet === 0 || point <= feet) return false;
  const ux = (e.pos.x - rider.x) / feet;
  const uy = (e.pos.y - rider.y) / feet;
  const along = (at.x - e.pos.x) * ux + (at.y - e.pos.y) * uy;
  const across = (at.y - e.pos.y) * ux - (at.x - e.pos.x) * uy;
  const pressed = Math.min(feet, e.radius + ctx.data.number('rider_body_radius_L'));
  const nearest = hypot(Math.min(Math.max(-along, pressed), feet) + along, across);
  const reach = Math.max(feet, nearest);
  if (reach >= point) return false;
  const k = reach / point;
  return readyAt(e, { x: rider.x + (at.x - rider.x) * k, y: rider.y + (at.y - rider.y) * k }, ready) !== null;
}

/**
 * A carrier's card is ready to make its attempt but for where its feet are (the hand asks before its own
 * tests of the feet and before the land's place). True: a step began (a place is the body's), or the rule
 * waits for its point (no place taken); the hand starts nothing on this tick. False: the hand goes on to
 * its plain tests and its plain start.
 * `ready`: the hand's own tests of the card where the body stands (its range, its aim, its lane), and the
 * shapes it would lay from there; null when the card may not begin there. It changes nothing. The rule asks
 * it with the body's feet on the copy's point (l.595: "test the fully formed copy's position first, rather
 * than requiring the original feet to be in range. Check that point against parent range, aim, terrain,
 * visibility and escape, and verify a clear swept approach for the body"): the range and the aim are the
 * hand's, the terrain and the view are asked of the point, the approach of the body's way to it (Host.way),
 * the escape with the land's place (Host.place asks Keep a way out of the shapes laid from the point).
 * "If its position fails against the rest of the tests or the copy is not fully formed, end the copy and
 * try the plain parent attack independently. Otherwise reserve the ordinary attack place and lock the copy's
 * current ground point for a separate `GlamourStep` 0.22 s" (l.595).
 * PICK (l.595, "When the current card is ready to make an attempt", does not say what a card is whose
 * range holds neither the copy's point nor the feet): no attempt is ready there and the copy stays, "then
 * matches the carrier's approach gait" (l.595); the copy ends for a point that fails only where the card
 * may begin from the feet. To undo: drop the copy on every null from the point.
 * The lead's ruling of Dec 4, 2026, 6:12 AM MT (O1029; l.595, "rather than requiring the original feet to
 * be in range"; LEAD-RULINGS.md l.81, "Fae Glamour must cost a rider who ignores it"): "While a fully formed
 * copy stands, the card's range is asked of the copy's point and not of the boots. A carrier whose point is
 * still too far goes on approaching with its copy though its boots are in range ..., then steps, and gives
 * its whole tell from there. The copy ends and the plain attack is tried from the boots (l.595 "end the copy
 * and try the plain parent attack independently") where the point fails by aim, terrain, view, the way out
 * or the swept path; where it lies nearer than the card's least range; and where approaching does not bring
 * it into range: a carrier that can come no nearer never holds its card for the copy." So where the card
 * may begin from the feet and not from the point, the rule waits (true, no place taken: LandRule.start, "the
 * rule waits ...; no card begins on this tick and the body moves as ever") while all of `reaches` holds,
 * and ends the copy where any of it fails.
 * PICK (the ruling: "How that last case is told is the land rules' agent's marked pick"; l.595 gives the
 * rule the hand's one answer, card or no card, and no reason for a no): three askings tell it, in `reaches`.
 *  1. The point is too far and nothing else: it stands farther from the rider than the feet, and the card
 *     may begin from the same bearing of the rider at a distance the point comes to on the body's straight
 *     walk to him (the feet's own distance, or the nearest the point comes with the body pressed to the
 *     knight, whichever is farther). A no there is the aim's, or a point no walk brings in (pressed to the
 *     knight): the copy ends.
 *  2. The body came nearer the rider over the last tick (`look`, Note.came). A carrier at a solid, a rooted
 *     or a held one, one whose hand walks another way, one the rider outruns: it comes no nearer, and the
 *     copy ends at the first asking after the tick that brought it none. A carrier that stood there already
 *     when its card came due is not held one tick.
 *  3. The copy is whole and the body's straight way to it is free, as for the step itself (l.595).
 * To undo: `if (ready() !== null) drop(state, e, 'end'); return false;` alone in the branch, as it was
 * through rev 21 (the plain attack from the feet on the first tick they are in range).
 * "If a slot or `StartGap` is the only thing missing, keep approaching with the copy and try again
 * normally" (l.595): a place refused for want of a slot or by the gap keeps the copy and the hand goes on
 * to its plain start, which asks the same place and is refused as well; the body walks on with its copy.
 * A place refused by the way out is the point failing "against the rest of the tests" ("escape", l.595):
 * the copy ends, with no pop and no step, and the plain card is the body's to try from its feet. What
 * refused the place is read from the frame's own order, with no new word of the host: Host.place asks for
 * the shapes "only when a place is the body's to take" and asks Keep a way out of them last, so a refusal
 * after the shapes were asked for is the way out's, and one before it is a slot's, the gap's or a hold's.
 * PICK (l.595, "end the copy and try the plain parent attack independently", gives no time; l.39, "delay
 * the later attack"): the frame holds a start it refused for want of a way out and asks the way out again
 * no sooner than one step of its probe later, so the plain card asks from the feet at that asking and not
 * on the tick the copy ended. To undo: keep the copy on every refusal (`return false` alone below), as it
 * was until rev 12; the copy's point was then asked first at every asking and the plain card never.
 */
function start(state: State, ctx: Ctx, host: Host, e: Enemy, ready: () => readonly Laid[] | null): boolean {
  if (!onRuleLand(state, ctx, GLAMOUR_CARRIERS) || !carriesGlamour(ctx, e)) return false;
  look(state, ctx, host, e);
  const note = noteOf(e);
  if (STAGES[note.st] !== 'copy') return false;
  const h = copyOf(state, e);
  if (!h) return false;
  const at = centre(h);
  let laid: readonly Laid[] | null = null;
  // The terrain and the view of the point were asked on this tick already, before any body thought (`look`:
  // a copy off the floor, out of view, on another copy or on a warning has ended).
  const whole = formed(state, h) && host.way(e, at.x - e.pos.x, at.y - e.pos.y) >= 1;
  if (whole) laid = readyAt(e, at, ready);
  if (laid === null) {
    // Neither the point nor the feet: no attempt is ready, the copy stays.
    if (ready() === null) return false;
    // The feet and not the point: the rule waits while the body's approach brings the point in (true with
    // no place taken); else the copy ends and the card is the feet's.
    if (whole && note.came === 1 && reaches(state, ctx, e, at, ready)) return true;
    drop(state, e, 'end');
    return false;
  }
  const shapes = laid;
  let asked = false;
  const taken = takePlace(host, e, () => {
    asked = true;
    return shapes;
  });
  if (!taken) {
    if (asked) drop(state, e, 'end');
    return false;
  }
  note.st = STAGES.indexOf('step');
  note.left = Math.max(1, ctx.ticks(glamourMeasures().step));
  // The step's word for the sound (contract 3, V2, events.ts, ENEMY_BEATS 'copyStep'; SOUND.md l.575, L078,
  // "the Fae Glamour copy takes its step and has not been popped"; l.1934 names the three carriers; the
  // lead's ruling of Dec 3, 2026, 4:05 PM MT: "id the carrier's number, body its data id").
  // PICK (l.575 names the step and no key of it; l.596 gives it three, P1 to P3): on the tick the step
  // begins, P1, once; the copy stands then, looked at on this tick. To undo: send it from `step` at 'used'.
  ctx.emit({ type: 'enemyBeat', id: e.id, body: e.body, beat: 'copyStep' });
  // P1 (l.596, "plants the real leading foot and turns its full body toward the copy"): the body stands
  // this tick, turned to the copy; its walk is the next `GlamourStep` of ticks.
  face(e, at);
  e.vel = { x: 0, y: 0 };
  return true;
}

/**
 * The top of a carrier's thought. True while the step runs: the rule moved the body and the hand does
 * nothing on this tick. False: the hand thinks as ever; on the tick the step lands that is the parent's
 * own start from the new feet (l.596: "If arrival passes the retest, pop the copy at P3 and immediately run
 * the full parent Wind-up from that actual origin, locking the true shape and aim once. The step adds time;
 * it never replaces any warning key or time"; l.595: "Retest the real tell at arrival, using current rider
 * position and aim rules before the true tell locks": the hand's own tests of its card).
 * The step is a straight walk to the copy's locked point in `GlamourStep`, under the solids' rule
 * (Host.step; l.596, "Do not teleport, phase through solids, or move the rider"), the body turned to the
 * copy since the step began (l.596, "turns its full body toward the copy"); the touch is taken away by the frame on every tick
 * the rule answers true (l.597, "During the step the real carrier stays hittable, but causes no body
 * touch").
 * "Freeze pauses a regular or elite's step at its current pose and progress" (l.597): a stunned body does
 * not think, so nothing moves and nothing is counted. "Root stops the carrier's travel, or a new
 * obstruction or route failure occurs while the step is running, end the step at the last legal foot point.
 * Try the plain attack from there with its full warning if legal" (l.597): the copy is dropped and the hand
 * thinks on this tick, the reserved place still the body's. "On a same-tick pop and arrival, pop wins"
 * (l.597): the copy is looked at before the body moves.
 */
function step(state: State, ctx: Ctx, host: Host, e: Enemy): boolean {
  if (!onRuleLand(state, ctx, GLAMOUR_CARRIERS) || !carriesGlamour(ctx, e)) return false;
  look(state, ctx, host, e);
  const note = noteOf(e);
  if (STAGES[note.st] !== 'step') return false;
  const h = copyOf(state, e);
  if (!h || rooted(state, e)) {
    drop(state, e, 'end');
    return false;
  }
  const at = centre(h);
  const dx = (at.x - e.pos.x) / note.left;
  const dy = (at.y - e.pos.y) / note.left;
  if (host.step(e, dx, dy) < 1) {
    e.vel = { x: 0, y: 0 };
    drop(state, e, 'end');
    return false;
  }
  note.left -= 1;
  if (note.left > 0) {
    e.vel = { x: dx * ctx.data.stepHz, y: dy * ctx.data.stepHz };
    return true;
  }
  e.vel = { x: 0, y: 0 };
  drop(state, e, 'used');
  return false;
}

/**
 * The rule as the module's list holds it (rules.ts): its name, and the three calls it answers.
 * `keep`: "No second copy for the same source, including after a straggler re-entry or boss withdrawal"
 * (l.598). An elite withdrawn at a boss's warning returns as a new body (ENEMIES-bosses.md l.71), so the
 * rule's note of its one copy rides with it by the frame's word (frame.ts, LandRule.keep): a body whose
 * chance is over returns with it over. One whose copy stood when it left returns with a note of a copy that
 * is spent (the frame spends a withdrawn body's hazards), and the first look at it closes its chance
 * (`look`: no copy stands). The note names no body: its `hz` is the copy's hazard, the old body's.
 */
export const glamour: LandRule = { rule: GLAMOUR_RULE, keep: KEY, tick, step, start };
