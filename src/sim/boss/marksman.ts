// The Marksman (game-plan/ENEMIES-bosses.md section 2.2, l.300 to l.354): the kit's loop of M1 Fan Volley,
// M2 Tracking Burst, the trigger M3 Fall Back and, on the stronger form, M4 Bolt Wall. "It is the one boss the
// rider has to chase" (l.304): it keeps its distance, backing off at Run and circling sideways at Walk, and
// never closes in. Helpers: none.
//
// It stands on the seam of role.ts: one object, its state under the one key `marksman` of fight.own, plain
// data. The frame keeps the warning, the ring, the body, the damage and the death. A land's signature changes
// it only through MarksmanSeams (below) and the seams every role has (beat.ts).
//
// No number of the game is typed here: every one is read by its name (the settings marksman.*, the kit cards
// M1 to M4). What a card's field holds without a measure of its own is read by the data's view of the kit
// cards' numbers (kitNumber).
//
// THE CLOCKS. A bolt's line is a hazard on its own clock (`shots` of the bag): it locks, it flies when its
// tell ends (its hazard is then the piece of the line the bolt flies through on the tick, l.156), it is
// spent when its strike ends, whatever the Marksman does meanwhile ("A mark and its strike
// never come apart", l.161). The caltrops of a Fall Back lie on their own clock too (`patches`).
// They are lingering ground (l.158 "touching any number of patches of the same attack is one Graze at most
// once a second, on one shared clock"; l.338 "Each ring touched is a Graze, at most once a second"): hazards
// that stay (`once` false), one group, landing again at most once in lingering_ground_every_s (role.ts,
// lingering).
//
// WAITS:
// - The weapon point of the body card (l.153 "a shot leaves from the weapon point the body card names (the
//   bow ...)"): the data names none. Until it does the bolts leave the edge of its body on its line of aim.
// - A solid on a bolt's line (l.154 "a mark that would pass ... a solid block is drawn only up to it"; l.156
//   "a shot ... stops at the first solid thing"; LR71: the props "stop no shot, mark or weapon"): a bolt's
//   line ends at the first wall, the ring's or the map's where the field wrote one (ENEMIES-behaviours.md
//   l.246; role.ts, toFirstWall), and passes over the props as LR71 has it. The body is stopped by the
//   props (GAME-PLAN-systems.md l.449): its rests ride round them and its leap ends at one (role.ts, footing).
//
// A line of a shape that is no straight one (LA7's arc, LA7-gloaming-glade.md l.76) waits no more: the
// signature answers it through `lines` as the pieces of ONE bolt (`pieceOf`; marksman-la7-lure.ts), and the
// role carries the pieces as one bolt (lock, clocks). A line with no `pieceOf` is one capsule, as before.
import { asin } from '../../core/math';
import { bossHelperCap, kitCard, kitCardDurationS, kitCardNumber, kitNumber, proseNumber } from '../../data/index';
import { CLOCKWISE, addHazard } from '../contract/index';
import type { AnyShape, BossFight, Ctx, DamageClass, Enemy, Shape, SimData, State, Tick, Vec } from '../contract/index';
import { beats, beatsOwn, sameShape } from './beat';
import { PIECE_OF, sayMoment } from './beats';
import type { BeatMark, BeatSeams, BeatsOwn, Ground, ToldMark } from './beat';
import { rad } from './kit';
import { angleTo, boltMark, boltTold, dist, fleeStep, flownPart, footingOf, held, holdOnGround, layOwn, lingering, lyingOf, noRound, ownOf, roundSolids, sayCaltrops, seamsOf, setOpen, spendButLying, stepBody, strongerForm, tellSeconds, toFirstWall, toSolid, unitOf, stamped } from './role';
import type { Frame, LaneLine, LoopOwn, Role, RoleKit, Round, Signature } from './role';
import { committedOf } from './role';

/** The key of fight.own this role keeps its state under. */
export const MARKSMAN_KEY = 'marksman';

/** The Arbiter of Rays' patch of sparks fizzes on the floor (LA8), a loop: a moment no attack's beat carries (beats.ts, sayMoment). */
const SPARKS = 'B368';

/** Its attacks, by the word a joint and a seam name them: M1, M2, M4, and the trigger M3. */
export type MarksmanAttack = 'fan' | 'burst' | 'wall' | 'fallback';
/** The attacks that are lines of bolts. */
export type MarksmanVolley = 'fan' | 'burst' | 'wall';

export type MarksmanPhase = 'start' | 'tell' | 'strike' | 'recovery' | 'rest' | 'opening' | 'beat';

/** A bolt's line: from the bow to where it ends, in world space. */
export interface Bolt {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** A bolt whose strike is over, as a signature is told of it. */
export interface Flown extends Bolt {
  attack: MarksmanVolley;
  /** Its number among the lines of its attack, from 0, in the order they locked. */
  nth: number;
  /** True when it hit the knight. */
  hit: boolean;
}

/** An unseen leap is over, or broken off: the body is a target again, and the bag's word of it is gone. */
function seen(own: { unseen?: boolean }, body: Enemy): void {
  if (own.unseen === undefined) return;
  delete own.unseen;
  body.targetable = true;
}

/** A Fall Back that has locked. */
export interface Leap {
  from: Vec;
  to: Vec;
  rings: { x: number; y: number; r: number }[];
  tellS: number;
}

/**
 * The seams of the Marksman, besides those every role has (BeatSeams: begin, tick, beat, beatTick, hit).
 * Every seam is optional; null or no answer is "as the plain kit". The words of its loop, as a joint names
 * them: `fan`, `burst`, `wall`, `fallback` (asked when the Fall Back would begin), `rest`, `opening`.
 */
export interface MarksmanSeams extends BeatSeams {
  /**
   * Asked each time an attack of the loop would begin, and again after each stand it answered. With a place
   * the Marksman comes there at Walk and stands for the seconds, open while they are more than none, and
   * the attack is asked for again; with `skip` the attack is left out and what follows it follows.
   * `waitS`: having come there it first stands that long, shut, and the open seconds follow the wait (a
   * stand of a wait alone is never open: LA8-dawnreach-terrace.md, the Arbiter's sidestep).
   */
  before?(state: State, ctx: Ctx, fight: BossFight, body: Enemy, attack: MarksmanVolley): { at: Vec | null; openS: number; waitS?: number } | { skip: true } | null;
  /**
   * Asked when lines would lock, before their way-out check: the five of a Fan Volley, each line of a
   * Tracking Burst (`nth` its number, from 0), the ten of a Bolt Wall. The answer's lines stand in the place
   * of the kit's (a shorter line, a line on another bearing, a bent line as several); `also` are marks that
   * lock, tell and strike with them and are checked with them (a class null is a neutral mark, no hazard);
   * `delayS` is how long after the tell's end each line flies, a number a line.
   * `pieceOf` is for a bent line (LA7-gloaming-glade.md l.76, the arc): the bolt each answered line is a
   * piece of, a number a line, from nought and never falling; the pieces of a bolt stand one after another
   * from the bow, each beginning where the one before ends. They are ONE bolt: one number (`nth`), one tell
   * and one strike (beats.ts, PIECE_OF), one hit (Hazard.group), the card's strike time for the whole of
   * its way, one `flown`; its `delayS` is its first piece's. Absent: each line is a bolt of its own.
   * (This `pieceOf` is the seam's own, a bolt's number among the answered lines. The role writes the
   * contract's word of the same name, `Hazard.pieceOf`, on the hazards it lays: the first piece's id.)
   */
  lines?(state: State, ctx: Ctx, fight: BossFight, body: Enemy, attack: MarksmanVolley, nth: number, lines: Bolt[]): { lines: Bolt[]; also?: BeatMark[]; delayS?: number[]; pieceOf?: number[] } | null;
  /** Told when lines have locked (they passed the check): as they stand, `nth` the number of the first. */
  locked?(state: State, ctx: Ctx, fight: BossFight, body: Enemy, attack: MarksmanVolley, nth: number, lines: Bolt[]): void;
  /** Told when a line's strike is over. The answer is ground laid beside the loop (beat.ts). */
  flown?(state: State, ctx: Ctx, fight: BossFight, body: Enemy, bolt: Flown): Ground | null;
  /**
   * Asked once on every tick the Marksman is moved, a held tick too, after its clocks (what `flown` told on
   * this tick is known). Each ground of the answer is laid beside the loop as `flown`'s is (beat.ts,
   * `ground`: its own check, its own tell, lingering when it stays); one with no way out is not laid. A
   * signature finds what was laid among state.hazards by the ground's name and the body's id.
   */
  lays?(state: State, ctx: Ctx, fight: BossFight, body: Enemy): Ground[] | null;
  /**
   * Asked on every tick but those of the walk in, an opening, a beat and the leap of a Fall Back. An answer
   * breaks off what it does: lines and rings not yet live are cleared, lines that fly finish (l.160), it
   * stands open for the seconds, and what follows the attack follows the stand.
   */
  staggers?(state: State, ctx: Ctx, fight: BossFight, body: Enemy): { openS: number } | null;
  /** Replace recovery with an open stand, or keep a counter available before the loop's Reload. */
  recovers?(state: State, ctx: Ctx, fight: BossFight, body: Enemy, attack: MarksmanAttack): { openS: number } | { beforeReloadTicks: number } | null;
  /**
   * Told of a Rise again ('rose': the role has spent its marks and begun its rest) and of the fight's end
   * ('died'), each once and apart: what a signature raised or keeps waiting for the whole fight is its own
   * to lower then (LA4-scorched-wastes.md l.70; LA3-blighted-mire.md l.85 "vent once per fight").
   */
  ended?(state: State, ctx: Ctx, fight: BossFight, body: Enemy, why: 'rose' | 'died'): void;
  /**
   * Asked on every tick of each line not yet live, never of one in flight: true clears that line alone (its
   * mark spent, no `flown` told of it), the others fly, and the strike is over when the lines that are left
   * have flown (LA4-scorched-wastes.md l.72 "cancels the reflected shot").
   */
  drops?(state: State, ctx: Ctx, fight: BossFight, body: Enemy, shot: { attack: MarksmanVolley; nth: number; x0: number; y0: number; x1: number; y1: number; liveAt: Tick }): boolean;
  /** The length of the Fall Back's leap in the place of the card's, in L. */
  retreatL?(state: State, ctx: Ctx, fight: BossFight, body: Enemy): number | null;
  /**
   * Told when a Fall Back has locked: where it leaps from and to, and its rings. An answer of `unseen`
   * has it be no target on every tick of that leap (the phase 'strike' of the attack 'fallback') and a
   * target again on the tick it is out, the first of its recovery, at the leap's end
   * (LA7-gloaming-glade.md l.77 "through the arches (unseen, same 3 L in 0.4 s)"); a Rise again in the
   * leap makes it a target again. Null or no answer: the kit's leap.
   */
  leaps?(state: State, ctx: Ctx, fight: BossFight, body: Enemy, leap: Leap): { unseen: true } | null | void;
}

interface Card {
  name: string;
  tellS: number;
  recoveryS: number;
}

export interface MarksmanKit extends RoleKit {
  ringR: number;
  /** The land's rest between two attacks and the opening at the loop's end. */
  restS: number;
  openingS: number;
  /** Its Walk and its Run, in L a second, and how far it keeps from the rider (l.304). */
  walkLs: number;
  runLs: number;
  keepL: number;
  helperCap: number;
  fan: Card & { class: DamageClass; whenL: number; count: number; fan: number; wideL: number; strikeS: number };
  burst: Card & { class: DamageClass; count: number; gapS: number; wideL: number; strikeS: number };
  fallback: Card & { class: DamageClass; withinL: number; count: number; radiusL: number; spacingL: number; leapL: number; insideL: number; leapS: number; lifeS: number };
  wall: Card & { class: DamageClass; slots: number; gapSlots: number; riderSlot: number; over: number; fan: number; gapL: number; fitL: number; wideL: number; strikeS: number };
}

const cache = new WeakMap<SimData, Map<number, MarksmanKit>>();

/** The Marksman's kit in a land (the rest between attacks is the land's: boss_rest_by_land_s). */
export function marksmanKit(data: SimData, land: number): MarksmanKit {
  let byLand = cache.get(data);
  if (!byLand) {
    byLand = new Map();
    cache.set(data, byLand);
  }
  const kept = byLand.get(land);
  if (kept) return kept;
  const rest = data.numbers('boss_rest_by_land_s')[land - 1];
  if (rest === undefined) throw new Error(`boss_rest_by_land_s holds no rest for land ${land}`);
  const ride = data.number('knight_ride_speed_L_s');
  const kit: MarksmanKit = {
    entryS: proseNumber('boss_entry_s'),
    bodyR: data.number('enemy_boss_body_radius_L'),
    hurtR: data.number('enemy_boss_hurt_radius_L'),
    openBonus: data.number('open_bonus_boss'),
    ringR: data.number('boss_arena_radius_L'),
    restS: rest,
    openingS: data.number('boss_opening_s'),
    walkLs: data.number('speed_walk') * ride,
    runLs: data.number('speed_run') * ride,
    keepL: data.number('marksman.keep_L'),
    helperCap: bossHelperCap('Marksman'),
    fan: {
      name: kitCard('M1').name,
      // Card M1, Strike (l.317): "Each bolt that touches the knight is a Hit".
      class: 'Hit',
      // "the rider is 2.5 L or more away" (l.314).
      whenL: kitNumber('M1', 'When', 'from_L'),
      count: kitNumber('M1', 'Tell', 'count'),
      // "in a fan of 40 degrees" (l.315).
      fan: rad(data.number('marksman.fan.angle_deg')),
      wideL: kitCardNumber('M1', 'Tell', 'wide_L'),
      tellS: data.number('marksman.fan.tell_s'),
      strikeS: kitCardDurationS('M1', 'Strike'),
      recoveryS: kitCardDurationS('M1', 'Recovery'),
    },
    burst: {
      name: kitCard('M2').name,
      // Card M2, Strike (l.327): "Hit each".
      class: 'Hit',
      count: kitNumber('M2', 'Tell', 'count'),
      gapS: data.number('marksman.burst.gap_s'),
      wideL: kitCardNumber('M2', 'Strike', 'wide_L'),
      tellS: data.number('marksman.burst.tell_s'),
      strikeS: kitCardNumber('M2', 'Strike', 'time_s'),
      recoveryS: kitCardDurationS('M2', 'Recovery'),
    },
    fallback: {
      name: kitCard('M3').name,
      // Card M3, Strike (l.338): "Each ring touched is a Graze".
      class: 'Graze',
      withinL: kitCardNumber('M3', 'When', 'within_L'),
      count: kitNumber('M3', 'Tell', 'count'),
      radiusL: kitCardNumber('M3', 'Tell', 'radius_L'),
      // "the next three 1.4 L apart toward the rider", "Its landing spot is 3 L straight away from the
      // rider, moved along the wall to stay 1 L inside it" (l.336).
      spacingL: kitNumber('M3', 'Tell', 'apart_L'),
      leapL: kitNumber('M3', 'Strike', 'leap_L'),
      insideL: kitNumber('M3', 'Tell', 'inside_L'),
      leapS: kitCardNumber('M3', 'Strike', 'in_s'),
      lifeS: kitCardNumber('M3', 'Strike', 'for_s'),
      tellS: data.number('marksman.fallback.tell_s'),
      recoveryS: kitCardDurationS('M3', 'Recovery'),
    },
    wall: {
      name: kitCard('M4').name,
      // Card M4, Strike (l.350): "ten bolts fly together. Hit."
      class: 'Hit',
      slots: data.number('marksman.wall.slots'),
      // "Two neighbouring slots are left empty as the one gap", "the line in slot 6 is aimed at the rider"
      // (l.349).
      gapSlots: kitNumber('M4', 'Tell', 'gap_slots'),
      riderSlot: kitNumber('M4', 'Tell', 'rider_slot'),
      over: data.number('marksman.wall.gap_lines_over'),
      fan: rad(data.number('marksman.wall.fan_deg')),
      gapL: data.number('marksman.wall.gap_L'),
      fitL: data.number('marksman.wall.gap_fit_min_range_L'),
      wideL: kitCardNumber('M4', 'Tell', 'wide_L'),
      tellS: data.number('marksman.wall.tell_s'),
      strikeS: kitCardDurationS('M4', 'Strike'),
      recoveryS: kitCardDurationS('M4', 'Recovery'),
    },
  };
  byLand.set(land, kit);
  return kit;
}

/** A line of bolts on its own clock. */
export type Shot = Bolt & {
  /** Its hazard. */
  id: number;
  attack: MarksmanVolley;
  nth: number;
  liveAt: Tick;
  endAt: Tick;
  /** The card's width of its line. */
  wideL: number;
  /**
   * A piece of a bent bolt (MarksmanSeams.lines, `pieceOf`); absent on a line that is a bolt whole.
   * `head`: the hazard of the bolt's first piece. `from` and `until`: the ticks the whole bolt flies from and
   * to (the piece's own `liveAt` and `endAt` are the ticks the bolt is on it). `before` and `whole`: the
   * length of the bolt's way before this piece, and of all of it. `lead` and `trail`: how far the piece's
   * line as it is told reaches past its first and its last end, half the line's width at a joint with a
   * neighbour and nought at the bolt's own two ends. `last`: the piece at the bolt's far end. `mx`, `my`: the
   * bolt's mouth.
   */
  bent?: { head: number; from: Tick; until: Tick; before: number; whole: number; lead: number; trail: number; last: boolean; mx: number; my: number };
};

export type MarksmanOwn = LoopOwn & BeatsOwn & {
  phase: MarksmanPhase;
  strong: boolean;
  /** The lines that have locked and whose strike is not over. */
  shots: Shot[];
  /** A signature's marks that locked with lines: their hazards, and the neutral ones for the drawing. */
  also: { id: number; liveAt: Tick; endAt: Tick }[];
  neutral: AnyShape[];
  /**
   * Every mark a signature answered as `also` at a lock, while it stands, with the tick it locked and the
   * tick its tell is over (beat.ts, ToldMark; Ground.told). Left out until a signature answers one: the
   * plain kit's bag is as it was.
   */
  told?: ToldMark[];
  /** The caltrops that lie or are about to (card M3): each patch's hazard, the tick it is live, the tick it ends. */
  patches: { id: number; liveAt: Tick; endAt: Tick }[];
  /** A Tracking Burst under way: the tick it began, the lines shown, whether a failed check cancelled the rest, and the tick its last shown line ends. */
  burst: { began: Tick; shown: number; cancelled: boolean; ends: Tick };
  /** The gap of the Bolt Wall as it locked: its side (-1 the bow's left, 1 its right), how many lines over from the rider, and how far the lines beyond it swung out, in radians. */
  gap: { side: number; over: number; swing: number };
  /**
   * A Fall Back: whether this loop had its one, whether a failed check keeps it out of this rest, where the
   * leap goes from and to, and the share of the leap's length a solid block left it (1: all of it).
   */
  fellBack: boolean;
  noFall: boolean;
  leap: { x0: number; y0: number; x1: number; y1: number };
  leapShare: number;
  /** True from the lock of a Fall Back whose `leaps` answered `unseen` to that leap's end; left out otherwise. */
  unseen?: boolean;
  /** The turn it keeps round a solid prop in its way (role.ts, roundSolids). */
  round: Round;
  /** Its ride while it rests: where it heads, the side it circles to, whether its last stride was along the wall. */
  head: number;
  turn: number;
  wall: boolean;
};

export function marksmanOwn(fight: BossFight): MarksmanOwn {
  return ownOf<MarksmanOwn>(fight, MARKSMAN_KEY);
}

/** Its loop (l.308; the stronger form's l.346 "slotted between Tracking Burst and the second Fan Volley"). */
function orderOf(own: MarksmanOwn): MarksmanVolley[] {
  return own.strong ? ['fan', 'burst', 'wall', 'fan'] : ['fan', 'burst', 'fan'];
}

/**
 * A bolt's line as it is told and as the way-out check asks it: as wide as the card, from the bow to the
 * wall and past neither (BUILD-36; role.ts, boltOn: the path the shot's disc sweeps). It carries no box, told
 * or in a mark: a Bolt's track is painted with round ends (rulings/LR490.md l.45).
 * A bolt of one line says this capsule as its printed footprint (role.ts, boltMark; the keeper's row O2442).
 */
const capsule = (b: Bolt, wideL: number): Shape => boltTold(lineOf(b), wideL);

/**
 * A piece of a bent bolt as a lane of its own: its line, reaching `lead` past its first end and `trail`
 * past its last. Told and flown through `boltOn`, which draws a line in by half its width at both ends, a
 * piece that reaches half the width past a joint has its round end's middle ON the joint: the pieces of a
 * bolt join with no gap and no notch, and at the bolt's own two ends (no reach) nothing is past the bow's
 * mouth or the wall (BUILD-36).
 */
function pieceLine(b: Bolt, lead: number, trail: number): LaneLine {
  const line = lineOf(b);
  const ux = line.length > 0 ? (line.x1 - line.x0) / line.length : 1;
  const uy = line.length > 0 ? (line.y1 - line.y0) / line.length : 0;
  return { x0: line.x0 - ux * lead, y0: line.y0 - uy * lead, x1: line.x1 + ux * trail, y1: line.y1 + uy * trail, length: line.length + lead + trail };
}

/** A bolt's line with its length. */
const lineOf = (b: { x0: number; y0: number; x1: number; y1: number }): LaneLine => ({ x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1, length: dist({ x: b.x0, y: b.y0 }, { x: b.x1, y: b.y1 }) });

/** The Marksman, on the frame's hand. */
export function marksman(frame: Frame, signs: readonly Signature<MarksmanSeams>[] = []): Role<MarksmanKit> {
  function kitFor(state: State, ctx: Ctx): MarksmanKit {
    return marksmanKit(ctx.data, state.meta.level.land);
  }

  /** The seams of the land's signature; null in a land whose signature was not handed in. */
  function seamsFor(state: State): MarksmanSeams | null {
    return seamsOf(signs, 'Marksman', state.meta.level.land);
  }

  function phase(state: State, ctx: Ctx, own: MarksmanOwn, name: MarksmanPhase, seconds: number): void {
    own.phase = name;
    own.from = state.clock.tick;
    own.until = state.clock.tick + ctx.ticks(seconds);
  }

  /** A tell begins. */
  function tell(state: State, ctx: Ctx, fight: BossFight, own: MarksmanOwn, attack: MarksmanAttack, tellS: number): Tick {
    own.attack = attack;
    bt.count(fight, attack);
    phase(state, ctx, own, 'tell', tellS);
    return own.until;
  }

  /**
   * The bow's mouth for an aim.
   * PICK (l.153 "a shot leaves from the weapon point the body card names (the bow, the hand, the mouth)";
   * the body card's point WAITS for the data): the bolts leave the edge of its body on its line of aim.
   */
  function mouth(body: Enemy, aim: number): Vec {
    const u = unitOf(aim);
    return { x: body.pos.x + u.x * body.hurtRadius + 0, y: body.pos.y + u.y * body.hurtRadius + 0 };
  }

  /** A line from a place along an aim to the first wall, the ring's or the map's (l.154, l.156; role.ts, toFirstWall). */
  function toWall(state: State, fight: BossFight, from: Vec, aim: number): Bolt {
    const u = unitOf(aim);
    const length = toFirstWall(state.field.bounds ?? null, fight.ring!, from, aim);
    return { x0: from.x + 0, y0: from.y + 0, x1: from.x + u.x * length + 0, y1: from.y + u.y * length + 0 };
  }

  /**
   * Lines lock: the signature may change them, the way-out check runs on all that locks together (LR29;
   * l.144), and each line is a hazard on its own clock. Gives false when the check finds no way out:
   * nothing was laid.
   */
  function lock(
    state: State, ctx: Ctx, fight: BossFight, body: Enemy,
    card: { name: string; class: DamageClass; wideL: number; strikeS: number },
    attack: MarksmanVolley, nth: number, kitLines: Bolt[], tellS: number, inGap?: (centre: Vec) => boolean,
  ): boolean {
    const own = marksmanOwn(fight);
    const seams = seamsFor(state);
    const changed = seams?.lines?.(state, ctx, fight, body, attack, nth, kitLines) ?? null;
    const lines = changed?.lines ?? kitLines;
    const also = changed?.also ?? [];
    // The bolts: a line is a bolt whole, or the pieces of a bent one stand together (`pieceOf`).
    const bolts: number[][] = [];
    lines.forEach((_, k) => {
      const of = changed?.pieceOf?.[k];
      const before = k > 0 ? changed?.pieceOf?.[k - 1] : undefined;
      if (of !== undefined && of === before) bolts[bolts.length - 1]!.push(k);
      else bolts.push([k]);
    });
    // What is told of each line: a whole bolt's capsule; a piece's reaches to its joints (pieceLine).
    const half = card.wideL / 2;
    const told: Shape[] = [];
    for (const bolt of bolts) bolt.forEach((k, i) => told.push(bolt.length === 1 ? capsule(lines[k]!, card.wideL) : boltTold(pieceLine(lines[k]!, i > 0 ? half : 0, i < bolt.length - 1 ? half : 0), card.wideL)));
    const marks: AnyShape[] = [...told];
    // What hurts is checked, and a neutral mark that tells ground to come there (`lands`).
    for (const m of also) if (m.class !== null || m.lands === true) marks.push(m.shape);
    if (marks.length === 0 || !frame.wayOut(state, ctx, fight, state.rider.pos, tellS, marks, undefined, inGap)) return false;
    const liveAt = state.clock.tick + ctx.ticks(tellS);
    const strike = Math.max(1, ctx.ticks(card.strikeS));
    const raw = frame.raw(state, ctx, card.class);
    bolts.forEach((bolt, j) => {
      const from = liveAt + ctx.ticks(changed?.delayS?.[bolt[0]!] ?? 0);
      if (bolt.length === 1) {
        const l = lines[bolt[0]!]!;
        // A shot is spent by its first landed hit (l.156 "A volley is one attack: it can hit the knight once").
        const line = capsule(l, card.wideL);
        const hazard = addHazard(state, {
          ownerId: body.id, owner: 'boss', attack: card.name, class: card.class, phase: 'tell', shape: line,
          liveAt: from, endAt: from + strike, once: true, raw, own: {}, mark: boltMark(line, state.clock.tick),
          // The Hydra locks the whole wall together, but spits on two beats.
          ...(attack === 'wall' && changed?.delayS ? { strikeBeat: from === liveAt ? 1 : 2 } : {}),
        });
        own.shots.push({ id: hazard.id, attack, nth: nth + j, x0: l.x0, y0: l.y0, x1: l.x1, y1: l.y1, liveAt: from, endAt: from + strike, wideL: card.wideL });
        return;
      }
      // A bent bolt: its pieces are one group, spent by one hit (types.ts, H2), one mark (beats.ts,
      // PIECE_OF: every further piece names the first, which is laid first) and one drawn thing (pieceOf). "a shot covers its whole
      // line in the card's strike time" (l.156): each piece is live on the ticks the bolt is on it.
      const lengths = bolt.map((k) => lineOf(lines[k]!).length);
      const whole = lengths.reduce((sum, length) => sum + length, 0);
      const mouth = lines[bolt[0]!]!;
      let head = -1;
      let before = 0;
      bolt.forEach((k, i) => {
        const l = lines[k]!;
        const last = i === bolt.length - 1;
        const on = whole > 0 ? Math.min(strike - 1, Math.floor((before * strike) / whole)) : 0;
        const off = last || !(whole > 0) ? strike : Math.min(strike, Math.max(on + 1, Math.ceil(((before + lengths[i]!) * strike) / whole)));
        const hazard = addHazard(state, {
          ownerId: body.id, owner: 'boss', attack: card.name, class: card.class, phase: 'tell', shape: { ...told[k]! },
          liveAt: from + on, endAt: from + off, once: true, raw, own: {},
        });
        if (i === 0) head = hazard.id;
        else {
          hazard.own[PIECE_OF] = head;
          // The contract's word for the picture (types.ts, Hazard.pieceOf: "a piece of the one drawn thing
          // whose first piece has this id, laid first piece first"), beside the bag's word the look reads.
          hazard.pieceOf = head;
        }
        hazard.group = head;
        hazard.groupUntil = from + strike;
        own.shots.push({
          id: hazard.id, attack, nth: nth + j, x0: l.x0, y0: l.y0, x1: l.x1, y1: l.y1, liveAt: from + on, endAt: from + off, wideL: card.wideL,
          bent: { head, from, until: from + strike, before, whole, lead: i > 0 ? half : 0, trail: last ? 0 : half, last, mx: mouth.x0 + 0, my: mouth.y0 + 0 },
        });
        before += lengths[i]!;
      });
    });
    for (const m of also) {
      // What the signature tells with the attack, kept while it stands (Ground.told).
      (own.told ??= []).push({ shape: { ...m.shape }, from: state.clock.tick, liveAt: state.clock.tick + ctx.ticks(tellS), counted: marks.some((c) => sameShape(c, m.shape)) });
      if (m.class === null) {
        own.neutral.push(m.shape);
        continue;
      }
      const hazard = addHazard(state, {
        ownerId: body.id, owner: 'boss', attack: card.name, class: m.class, phase: 'tell', shape: m.shape,
        liveAt, endAt: liveAt + strike, once: m.once ?? false, raw: frame.raw(state, ctx, m.class), own: {},
      });
      own.also.push({ id: hazard.id, liveAt, endAt: liveAt + strike });
    }
    seams?.locked?.(state, ctx, fight, body, attack, nth, lines);
    return true;
  }

  /** The tick the last of an attack's lines ends. */
  function lastEnd(own: MarksmanOwn, attack: MarksmanVolley): Tick {
    let end = 0;
    for (const s of own.shots) if (s.attack === attack && s.endAt > end) end = s.endAt;
    return end;
  }

  /** The clocks of the lines, of a signature's marks and of the caltrops: live when the tell ends, spent when the strike does. */
  function clocks(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const own = marksmanOwn(fight);
    const tick = state.clock.tick;
    const seams = seamsFor(state);
    if (own.shots.length > 0) {
      const over: Shot[] = [];
      const dropped: Shot[] = [];
      for (const s of own.shots) {
        const hazard = state.hazards.find((h) => h.id === s.id);
        const bent = s.bent;
        if (tick < (bent ? bent.from : s.liveAt)) {
          // A line still in its tell is the signature's to drop (drops): it alone is cleared. A bent bolt
          // is asked of once, by its first piece, and dropped whole.
          if (bent && bent.head !== s.id) {
            if (dropped.some((d) => d.id === bent.head)) {
              if (hazard) hazard.phase = 'spent';
              dropped.push(s);
            }
          } else if (seams?.drops?.(state, ctx, fight, body, { attack: s.attack, nth: s.nth, x0: s.x0, y0: s.y0, x1: s.x1, y1: s.y1, liveAt: s.liveAt }) === true) {
            if (hazard) hazard.phase = 'spent';
            dropped.push(s);
          }
        } else if (tick >= s.endAt) {
          over.push(s);
          // A shot that landed is spent by the rider's hand before its strike ends.
          const hit = !hazard || hazard.phase === 'spent';
          if (hazard) hazard.phase = 'spent';
          // A bent bolt flies on over its next piece: `flown` is told of it once, at its far end. A hit on
          // any piece has spent them all by then, the last with them (the rider's hand: types.ts, H2, "A
          // landed hit spends every live `once` hazard of its group", and a mark of a spent group "is spent
          // from its first tick").
          if (bent && !bent.last) continue;
          const ground = seams?.flown?.(state, ctx, fight, body, { attack: s.attack, nth: s.nth, x0: bent ? bent.mx : s.x0, y0: bent ? bent.my : s.y0, x1: s.x1, y1: s.y1, hit }) ?? null;
          if (ground) bt.ground(state, ctx, fight, body, ground);
        } else if (bent && tick >= s.liveAt && hazard && hazard.phase !== 'spent') {
          // A piece of a bent bolt: the part of the bolt's way flown on this tick that lies on it, with
          // the joint's round end where the bolt comes on from a neighbour or goes on to one. Its mouth is
          // the bolt's, and the way behind it is along the bent path (types.ts, T49: "not the straight
          // line, where it turns").
          hazard.phase = 'live';
          const line = lineOf(s);
          const span = Math.max(1, bent.until - bent.from);
          const a = Math.min(Math.max((bent.whole * (tick - bent.from)) / span - bent.before, 0), line.length);
          const b = Math.min(Math.max((bent.whole * Math.min(span, tick - bent.from + 1)) / span - bent.before, 0), line.length);
          hazard.mouth ??= { x: bent.mx + 0, y: bent.my + 0 };
          hazard.flown = bent.before + a + 0;
          hazard.shape = flownPart(pieceLine(s, bent.lead, bent.trail), s.wideL, a + bent.lead, b + bent.lead);
        } else if (tick >= s.liveAt && hazard && hazard.phase !== 'spent') {
          hazard.phase = 'live';
          // "a shot covers its whole line in the card's strike time" (l.156): it hurts where it is on this
          // tick, the part of its line it flew through since the last (as the Runner's knives).
          // Nothing of it hurts behind the bow's end of the line or beyond its far end (BUILD-36; role.ts,
          // flownPart: a Bolt line's part, round at its ends).
          const line = lineOf(s);
          const span = Math.max(1, s.endAt - s.liveAt);
          // T49 (src/sim/contract/types.ts, Hazard.mouth and Hazard.flown): the bolt's mouth, the place it
          // left the bow, is the first point of its line as it locked (`mouth`, or the point a signature's
          // line begins at, MarksmanSeams.lines), written once, on the tick of the release, as a point of the
          // hazard's own; and the way behind it, nought at the release and a tick's step more on each tick
          // it is laid again. A bolt a hit has spent is laid no more and keeps both as they stood.
          // PICK (src/sim/contract/types.ts l.1129 to 1131, "nought at the release, and its maker adds
          // each tick's step on the tick it lays the shot again", does not say whether a tick's own step is
          // behind the shot on that tick; game-plan/ENEMIES-bosses.md l.156, "a shot covers its whole line
          // in the card's strike time"): `flown` is the way to the near end of this tick's piece, where the
          // bolt stood as the tick began, as the Runner's knives say it (runner.ts, `act`). The contract's
          // builder's word of Dec 6, 2026, 1:41 AM MT: it stands. To undo: the far end, `b` of the piece
          // below.
          hazard.mouth ??= { x: s.x0 + 0, y: s.y0 + 0 };
          hazard.flown = (line.length * (tick - s.liveAt)) / span + 0;
          if (line.length > 0) {
            const a = (line.length * (tick - s.liveAt)) / span;
            const b = (line.length * Math.min(span, tick - s.liveAt + 1)) / span;
            hazard.shape = flownPart(line, s.wideL, a, b);
          }
        }
      }
      if (over.length > 0) own.shots = own.shots.filter((s) => !over.includes(s));
      if (dropped.length > 0) {
        own.shots = own.shots.filter((s) => !dropped.includes(s));
        // The strike is over when the lines that are left have flown; a burst's lines yet to show keep
        // their own ticks (burstOn).
        if (dropped.some((s) => s.attack === 'burst')) own.burst.ends = lastEnd(own, 'burst');
        const volley = own.attack === 'fan' || own.attack === 'burst' || own.attack === 'wall' ? own.attack : null;
        const toShow = volley === 'burst' && !own.burst.cancelled && own.burst.shown < kitFor(state, ctx).burst.count;
        if (volley !== null && own.phase === 'strike' && !toShow && dropped.some((s) => s.attack === volley)) own.until = Math.max(tick, lastEnd(own, volley));
      }
    }
    for (const list of [own.also, own.patches]) {
      for (const p of list) {
        const hazard = state.hazards.find((h) => h.id === p.id);
        if (!hazard) continue;
        if (tick >= p.endAt) hazard.phase = 'spent';
        else if (tick >= p.liveAt && hazard.phase === 'tell') hazard.phase = 'live';
      }
    }
    if (own.also.some((p) => tick >= p.endAt)) own.also = own.also.filter((p) => tick < p.endAt);
    if (own.patches.some((p) => tick >= p.endAt)) own.patches = own.patches.filter((p) => tick < p.endAt);
  }

  // -------------------------------------------------------------------------------------------------
  // The tells

  /**
   * Card M1, Fan Volley (l.312 to l.321): the card's count of Bolt lines in a fan of the card's angle aimed
   * at the rider, from the bow to the ring wall, locked together and checked as one mark ("The gaps between
   * the lines are too tight to count as a way out", l.320; LR471 (3) point 1).
   * PICK (l.315 "a fan of 40 degrees aimed at the rider" names no reading of the angle; as the Runner's
   * Knife Flick): the angle is the whole fan, from its first line to its last, and its middle is on the rider.
   */
  function startFan(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const kit = kitFor(state, ctx);
    const own = marksmanOwn(fight);
    const c = kit.fan;
    const aim = angleTo(body.pos, state.rider.pos, own.aim);
    const from = mouth(body, aim);
    const lines: Bolt[] = [];
    for (let k = 0; k < c.count; k++) lines.push(toWall(state, fight, from, aim + (c.count > 1 ? k / (c.count - 1) - 1 / 2 : 0) * c.fan));
    const tellS = tellSeconds(ctx.data, own, c.tellS);
    // No way out of the fan (l.144): the plain attack is played in its place.
    if (!lock(state, ctx, fight, body, c, 'fan', 0, lines, tellS)) return plainInstead(state, ctx, fight, body);
    own.aim = aim + 0;
    tell(state, ctx, fight, own, 'fan', tellS);
  }

  /**
   * A line of the Tracking Burst shows: "each aimed where the rider is at the moment it appears and fired
   * 0.9 s after it appears", "from where the bow was when that line appeared" (l.325, l.327). Each line has
   * its own way-out check when it shows (l.158). Gives false when the check fails.
   */
  function showLine(state: State, ctx: Ctx, fight: BossFight, body: Enemy): boolean {
    const kit = kitFor(state, ctx);
    const own = marksmanOwn(fight);
    const c = kit.burst;
    const aim = angleTo(body.pos, state.rider.pos, own.aim);
    const tellS = tellSeconds(ctx.data, own, c.tellS);
    if (!lock(state, ctx, fight, body, c, 'burst', own.burst.shown, [toWall(state, fight, mouth(body, aim), aim)], tellS)) return false;
    // "the bow turns to each new aim" (l.326).
    own.aim = aim + 0;
    own.burst.shown += 1;
    own.burst.ends = lastEnd(own, 'burst');
    return true;
  }

  /**
   * Card M2, Tracking Burst (l.323 to l.330), the Marksman's plain attack (l.145): the card's count of
   * single Bolt lines, shown one after another. `failed` says what follows when the first line's check finds
   * no way out: the rest (l.145).
   */
  function startBurst(state: State, ctx: Ctx, fight: BossFight, body: Enemy, failed: () => void): void {
    const kit = kitFor(state, ctx);
    const own = marksmanOwn(fight);
    own.burst = { began: state.clock.tick, shown: 0, cancelled: false, ends: 0 };
    if (!showLine(state, ctx, fight, body)) return failed();
    tell(state, ctx, fight, own, 'burst', tellSeconds(ctx.data, own, kit.burst.tellS));
  }

  /** The later lines of a Tracking Burst show on their ticks; one that fails its check cancels itself and those after it (l.158). */
  function burstOn(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const kit = kitFor(state, ctx);
    const own = marksmanOwn(fight);
    const b = own.burst;
    if (own.attack !== 'burst' || (own.phase !== 'tell' && own.phase !== 'strike') || b.cancelled || b.shown >= kit.burst.count) return;
    if (state.clock.tick < b.began + ctx.ticks(b.shown * kit.burst.gapS)) return;
    if (showLine(state, ctx, fight, body)) {
      if (own.phase === 'strike') own.until = Math.max(own.until, b.ends);
      return;
    }
    b.cancelled = true;
    // "it and the ones after it are cancelled and the recovery starts" (l.158): when the lines that
    // locked have flown.
    if (own.phase === 'strike') own.until = Math.max(state.clock.tick, b.ends);
  }

  /**
   * The lines of a Bolt Wall for a gap on a side (-1 the bow's left, 1 its right) and a count of lines over
   * from the rider (l.349): the fan's slots evenly spaced from its first to its last, the rider's slot on
   * the rider, the slots of the gap empty. "The gap is at least 2.1 L clear at the rider's distance ... when
   * the rider is nearer the two lines beyond the gap swing outward until it is, no farther than the fit for a
   * rider at 2.5 L". The clear width between two lines at a distance from the bow is the chord between them
   * less a line's width: by it two slots give the card's width from the card's 4.17 L.
   * PICK (the same line names no rule of the swing of the two): the lines beyond the gap swing by one angle
   * and keep their spacing.
   */
  function wallLines(state: State, fight: BossFight, kit: MarksmanKit, from: Vec, aim: number, away: number, side: number, over: number): { lines: Bolt[]; swing: number } {
    const w = kit.wall;
    const spacing = w.slots > 1 ? w.fan / (w.slots - 1) : 0;
    const first = w.riderSlot + over + 1;
    const last = first + w.gapSlots - 1;
    const range = Math.max(away, w.fitL);
    const needs = 2 * asin(Math.min(1, (w.gapL + w.wideL) / (2 * range)));
    const swing = Math.max(0, needs - (w.gapSlots + 1) * spacing);
    const lines: Bolt[] = [];
    for (let slot = 1; slot <= w.slots; slot++) {
      if (slot >= first && slot <= last) continue;
      lines.push(toWall(state, fight, from, aim + side * ((slot - w.riderSlot) * spacing + (slot > last ? swing : 0))));
    }
    return { lines, swing };
  }

  /**
   * Card M4, Bolt Wall (l.346 to l.353), the stronger form's: the gap "to his left as the bow sees him in
   * odd loops and to his right in even ones". "If the way-out check finds no counted part of the gap in
   * reach ... the gap is tried on the other side, then one line over on each side, and if none passes the
   * attack is swapped" (l.349; LR471 (4)).
   * PICK (l.349 "to his left as the bow sees him" names no reading): the bow's own left hand as it faces
   * the rider; the loops are counted from one, so the fight's first loop is an odd one.
   */
  function startWall(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const kit = kitFor(state, ctx);
    const own = marksmanOwn(fight);
    const c = kit.wall;
    const rider = state.rider.pos;
    const aim = angleTo(body.pos, rider, own.aim);
    const from = mouth(body, aim);
    const away = dist(from, rider);
    // The left of a facing is a turn against the clock (contract, ground.ts, leftOf).
    const side = own.loop % 2 === 0 ? -CLOCKWISE : CLOCKWISE;
    const tellS = tellSeconds(ctx.data, own, c.tellS);
    for (const over of [c.over, c.over - 1]) {
      for (const s of [side, -side]) {
        const wall = wallLines(state, fight, kit, from, aim, away, s, over);
        // The Arbiter's M4 is not a compass volley. Its two bordering
        // rays already include the close-range swing and the retry side.
        const firstBeyond = c.riderSlot + over;
        const cross = (ray: Bolt, p: Vec) => (ray.x1 - from.x) * (p.y - from.y) - (ray.y1 - from.y) * (p.x - from.x);
        const inGap = state.meta.level.land === 8 ? (p: Vec) =>
          s * cross(wall.lines[firstBeyond - 1]!, p) > 0 && s * cross(wall.lines[firstBeyond]!, p) < 0 : undefined;
        if (!lock(state, ctx, fight, body, c, 'wall', 0, wall.lines, tellS, inGap)) continue;
        own.aim = aim + 0;
        own.gap = { side: s, over, swing: wall.swing + 0 };
        tell(state, ctx, fight, own, 'wall', tellS);
        return;
      }
    }
    plainInstead(state, ctx, fight, body);
  }

  /** The plain attack in the place of an attack with no way out (l.144), or the rest if it has none either (l.145). */
  function plainInstead(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    startBurst(state, ctx, fight, body, () => restNow(state, ctx, fight, body));
  }

  /** True when the Fall Back's When holds: "the rider comes within 2.5 L; at most once per loop" (l.335). */
  function mayFall(state: State, ctx: Ctx, fight: BossFight, body: Enemy): boolean {
    const own = marksmanOwn(fight);
    return !own.fellBack && !own.noFall && dist(body.pos, state.rider.pos) <= kitFor(state, ctx).fallback.withinL;
  }

  /**
   * Card M3, Fall Back (l.333 to l.342), the trigger: the card's count of Landing rings in a row, the first
   * on its feet and the others toward the rider, and its landing spot straight away from him. Gives false
   * when it is not played: the check found no way out of its rings.
   * PICK (l.336 "moved along the wall to stay 1 L inside it" names no rule of the move): where the spot
   * straight away would lie nearer the wall than that, the spot is the place that far inside the wall which
   * is the leap's length from the Marksman, on the side of the spot straight away: the leap keeps its
   * length and its time (l.338 "it leaps back 3 L in 0.4 s").
   * PICK (l.144 swaps an attack with no way out for the plain attack, and names no fate of a trigger that
   * stands in a rest's place): the Fall Back is not played and the rest is; it is not tried again in that rest.
   */
  function startFallback(state: State, ctx: Ctx, fight: BossFight, body: Enemy): boolean {
    const kit = kitFor(state, ctx);
    const own = marksmanOwn(fight);
    const ring = fight.ring!;
    const rider = state.rider.pos;
    const seams = seamsFor(state);
    const c = kit.fallback;
    if (bt.joint(state, ctx, fight, body, 'fallback')) return true;
    const toward = angleTo(body.pos, rider, own.aim);
    const u = unitOf(toward);
    const marks: Shape[] = [];
    for (let k = 0; k < c.count; k++) {
      const at = { x: body.pos.x + u.x * k * c.spacingL + 0, y: body.pos.y + u.y * k * c.spacingL + 0 };
      if (dist(at, ring) <= ring.r) marks.push({ kind: 'circle', x: at.x, y: at.y, r: c.radiusL });
    }
    const tellS = tellSeconds(ctx.data, own, c.tellS);
    if (marks.length === 0 || !frame.wayOut(state, ctx, fight, rider, tellS, marks)) {
      own.noFall = true;
      return false;
    }
    // The landing spot.
    const leapL = seams?.retreatL?.(state, ctx, fight, body) ?? c.leapL;
    let to = { x: body.pos.x - u.x * leapL, y: body.pos.y - u.y * leapL };
    const most = ring.r - c.insideL;
    if (dist(to, ring) > most) {
      // Where the circle of the leap's length about the Marksman meets the circle that far inside the wall.
      const out = dist(body.pos, ring);
      if (out > 0 && out + leapL >= most && out + most >= leapL && leapL + most >= out) {
        const nx = (body.pos.x - ring.x) / out;
        const ny = (body.pos.y - ring.y) / out;
        // Along the line from the ring's middle through the Marksman, and across it.
        const along = (most * most - leapL * leapL - out * out) / (2 * out);
        const across = Math.sqrt(Math.max(0, leapL * leapL - along * along));
        const a = { x: body.pos.x + nx * along + -ny * across, y: body.pos.y + ny * along + nx * across };
        const b = { x: body.pos.x + nx * along - -ny * across, y: body.pos.y + ny * along - nx * across };
        to = dist(a, to) <= dist(b, to) ? a : b;
      } else {
        const far = dist(to, ring);
        to = { x: ring.x + ((to.x - ring.x) / far) * most, y: ring.y + ((to.y - ring.y) / far) * most };
      }
    }
    /**
     * PICK (l.338 "a travel move ..., not a gait" names no word on a prop in the leap's way; l.154: "A
     * travelling body stops with its front edge at the first solid thing on its lane. Its travel time is
     * the clipped length divided by the card's pace"): the leap is a travelling body's: it ends where its
     * body meets a solid prop, in its share of the leap's time. It is no flight over the prop.
     */
    const whole = dist(body.pos, to);
    own.leapShare = 1;
    if (whole > 0) {
      const lx = (to.x - body.pos.x) / whole;
      const ly = (to.y - body.pos.y) / whole;
      const cut = toSolid(footingOf(state), body.pos, lx, ly, body.radius, body.radius, whole);
      if (cut < whole) {
        to = { x: body.pos.x + lx * cut, y: body.pos.y + ly * cut };
        own.leapShare = cut / whole;
      }
    }
    own.aim = toward + 0;
    own.leap = { x0: body.pos.x + 0, y0: body.pos.y + 0, x1: to.x + 0, y1: to.y + 0 };
    own.fellBack = true;
    const liveAt = tell(state, ctx, fight, own, 'fallback', tellS);
    const endAt = liveAt + Math.max(1, ctx.ticks(c.lifeS));
    const raw = frame.raw(state, ctx, c.class);
    // The word of each caltrop's footprint is its maker's to write (the keeper's row O1467; the contract's
    // types.ts, DANGER_MARK_KINDS, 'patch': "lingering ground, printed as a disc"): the ring itself, a thing of
    // the mark's own, from the tick its tell begins. The marks' painter paints a patch only where the word
    // stands; without it the caltrops were the generic live circle.
    const patches = marks.map((shape) =>
      addHazard(state, {
        ownerId: body.id, owner: 'boss', attack: c.name, class: c.class, phase: 'tell', shape, liveAt, endAt, once: false, raw, own: {},
        mark: { kind: 'patch', shape: { ...shape }, from: state.clock.tick },
      }),
    );
    // The caltrops of one Fall Back are lingering ground on one shared clock (l.158, l.338): one cast, which
    // the scene hands a painter together (Hazard.group).
    lingering(ctx, patches);
    for (const hazard of patches) own.patches.push({ id: hazard.id, liveAt, endAt });
    const leapt = seams?.leaps?.(state, ctx, fight, body, {
      from: { x: own.leap.x0, y: own.leap.y0 }, to: { x: own.leap.x1, y: own.leap.y1 },
      rings: marks.map((m) => (m.kind === 'circle' ? { x: m.x, y: m.y, r: m.r } : { x: 0, y: 0, r: 0 })), tellS,
    });
    if (leapt && leapt.unseen === true) own.unseen = true;
    else delete own.unseen;
    return true;
  }

  /**
   * The land's rest (l.135). The joint `rest` is asked first; then the trigger: "Fall Back, once per loop,
   * in place of the next rest, when the rider comes within 2.5 L" (l.308).
   */
  function restNow(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const own = marksmanOwn(fight);
    own.attack = '';
    own.noFall = false;
    if (bt.joint(state, ctx, fight, body, 'rest')) return;
    if (mayFall(state, ctx, fight, body) && startFallback(state, ctx, fight, body)) return;
    phase(state, ctx, own, 'rest', kitFor(state, ctx).restS);
  }

  // -------------------------------------------------------------------------------------------------
  // The signature's beats and stands (beat.ts)

  const bt = beats({
    frame,
    bag: marksmanOwn,
    told: (fight) => marksmanOwn(fight).told ?? [],
    seams: seamsFor,
    round: (fight) => marksmanOwn(fight).round,
    go(state, ctx, fight, body, next, instead) {
      const own = marksmanOwn(fight);
      switch (next) {
        case 'rest':
          if (!instead) return restNow(state, ctx, fight, body);
          return beginStep(state, ctx, fight, body, own.step + 1);
        case 'opening':
          if (!instead) return beginStep(state, ctx, fight, body, orderOf(own).length);
          return newLoop(state, ctx, fight, body);
        case 'fallback':
          // What follows a Fall Back is the loop's next place: it took the rest's place (l.339).
          if (instead) return beginStep(state, ctx, fight, body, own.step + 1);
          if (startFallback(state, ctx, fight, body)) return;
          own.attack = '';
          return phase(state, ctx, own, 'rest', kitFor(state, ctx).restS);
        default:
          // An attack of the loop, by its name.
          if (!instead) return beginStep(state, ctx, fight, body, Math.max(0, own.step));
          return after(state, ctx, fight, body);
      }
    },
    cut(state, ctx, fight) {
      const own = marksmanOwn(fight);
      const tick = state.clock.tick;
      const word = own.phase === 'opening' ? 'opening' : own.phase === 'rest' || own.attack === '' ? 'rest' : own.attack;
      // "its marks not yet live are cleared; marks already striking finish" (l.160).
      const unlit = new Set<number>();
      // A bent bolt that flies finishes whole: its pieces yet to be flown over are no marks not yet live.
      for (const s of own.shots) if (tick < (s.bent ? s.bent.from : s.liveAt)) unlit.add(s.id);
      for (const p of own.also) if (tick < p.liveAt) unlit.add(p.id);
      for (const p of own.patches) if (tick < p.liveAt) unlit.add(p.id);
      if (unlit.size > 0) {
        for (const h of state.hazards) if (unlit.has(h.id)) h.phase = 'spent';
        own.shots = own.shots.filter((s) => !unlit.has(s.id));
        own.also = own.also.filter((p) => !unlit.has(p.id));
        own.patches = own.patches.filter((p) => !unlit.has(p.id));
      }
      own.neutral = [];
      if (own.told !== undefined) own.told = [];
      own.burst.cancelled = true;
      if (fight.open) setOpen(state, ctx, fight, false, tick);
      return word;
    },
    busy(_state, fight) {
      const own = marksmanOwn(fight);
      return own.phase === 'start' || own.phase === 'tell' || own.phase === 'strike';
    },
    // To a stand's place it walks: its own gait where it does not back off (l.304).
    stride: (state, ctx, fight, body) => ((marksmanOwn(fight).pace ?? kitFor(state, ctx).walkLs) * body.slowMult) / ctx.data.stepHz,
    plain(state, ctx, fight, body, next) {
      if (next === 'rest' || next === 'opening') return false;
      plainInstead(state, ctx, fight, body);
      return true;
    },
    helpers(state, ctx, fight, body, behaviour, count, at) {
      // "Helpers: none" (l.304): the cap leaves room for none of the kit's; a signature's come in at the
      // ring wall behind it, under the cap.
      const kit = kitFor(state, ctx);
      const ring = fight.ring!;
      let live = 0;
      for (const e of state.enemies) if (e.form === 'helper' && !e.gone) live += 1;
      const u = unitOf(angleTo(state.rider.pos, body.pos, marksmanOwn(fight).aim));
      let room = Math.min(count, kit.helperCap - live);
      if (at) {
        for (const mark of at) {
          if (room <= 0) break;
          if (frame.helper(state, ctx, fight, behaviour, mark)) room -= 1;
        }
        return;
      }
      for (; room > 0; room--) {
        frame.helper(state, ctx, fight, behaviour, { x: ring.x + u.x * ring.r, y: ring.y + u.y * ring.r });
      }
    },
  });

  // -------------------------------------------------------------------------------------------------
  // The loop

  function newLoop(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const own = marksmanOwn(fight);
    own.loop += 1;
    bt.fresh(fight);
    own.fellBack = false;
    beginStep(state, ctx, fight, body, 0);
  }

  function beginStep(state: State, ctx: Ctx, fight: BossFight, body: Enemy, step: number): void {
    const kit = kitFor(state, ctx);
    const own = marksmanOwn(fight);
    const order = orderOf(own);
    own.step = step;
    if (step >= order.length) {
      // The loop's end: the Reload, on one knee, open (l.310).
      own.attack = '';
      if (bt.joint(state, ctx, fight, body, 'opening')) return;
      phase(state, ctx, own, 'opening', kit.openingS);
      setOpen(state, ctx, fight, true, own.until);
      return;
    }
    const attack = order[step]!;
    if (bt.joint(state, ctx, fight, body, attack)) return;
    const first = seamsFor(state)?.before?.(state, ctx, fight, body, attack) ?? null;
    if (first) {
      if ('skip' in first) return after(state, ctx, fight, body);
      return bt.stand(state, ctx, fight, body, first.openS, first.at, attack, false, first.waitS ?? 0);
    }
    switch (attack) {
      case 'fan':
        // "When: the rider is 2.5 L or more away" (l.314).
        // PICK (the card names no fate of a Fan Volley whose When does not hold): the plain attack, whose
        // When is "any range" (l.324), is played in its place, as for an attack with no way out (l.144).
        if (dist(body.pos, state.rider.pos) < kit.fan.whenL) return plainInstead(state, ctx, fight, body);
        return startFan(state, ctx, fight, body);
      case 'burst':
        return startBurst(state, ctx, fight, body, () => restNow(state, ctx, fight, body));
      case 'wall':
        return startWall(state, ctx, fight, body);
    }
  }

  /** What follows an attack: the land's rest, or after the loop's last attack the opening (l.308). */
  function after(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const own = marksmanOwn(fight);
    own.attack = '';
    if (own.step + 1 >= orderOf(own).length) return beginStep(state, ctx, fight, body, own.step + 1);
    restNow(state, ctx, fight, body);
  }

  /** An attack's recovery begins; the land's signature may have it stand open in its place. */
  function recover(state: State, ctx: Ctx, fight: BossFight, body: Enemy, attack: MarksmanAttack, seconds: number, open: boolean): void {
    const own = marksmanOwn(fight);
    own.neutral = [];
    if (own.told !== undefined) own.told = [];
    const counter = seamsFor(state)?.recovers?.(state, ctx, fight, body, attack);
    if (counter && 'openS' in counter) return bt.stand(state, ctx, fight, body, counter.openS, null, attack, true);
    phase(state, ctx, own, 'recovery', seconds);
    // The final volley has no rest to carry the crank's remaining turns.
    if (counter && own.step + 1 === orderOf(own).length)
      own.until = Math.max(own.until, own.from + counter.beforeReloadTicks);
    // "Open for this recovery" (card M4, l.351).
    if (open) setOpen(state, ctx, fight, true, own.until);
  }

  /** The phase ends: what follows it. */
  function next(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const kit = kitFor(state, ctx);
    const own = marksmanOwn(fight);
    const tick = state.clock.tick;
    switch (own.phase) {
      case 'start':
        return beginStep(state, ctx, fight, body, 0);
      case 'tell':
        own.phase = 'strike';
        own.from = tick;
        switch (own.attack) {
          case 'fan':
          case 'wall':
            own.until = Math.max(tick, lastEnd(own, own.attack));
            return;
          case 'burst': {
            // The strike lasts until the last line has flown: those to come show on their own ticks.
            const b = own.burst;
            const c = kit.burst;
            const left = b.cancelled ? 0 : c.count - b.shown;
            const last = left > 0
              ? b.began + ctx.ticks((c.count - 1) * c.gapS) + ctx.ticks(tellSeconds(ctx.data, own, c.tellS)) + Math.max(1, ctx.ticks(c.strikeS))
              : b.ends;
            own.until = Math.max(tick, last);
            return;
          }
          default:
            // Card M3, Strike (l.338): "it leaps back 3 L in 0.4 s".
            own.until = tick + Math.max(1, ctx.ticks(kit.fallback.leapS * own.leapShare));
            // "the caltrops land in the four rings" (l.338; the family's cue, "the patch is thrown and
            // lands", role.ts, sayCaltrops): on the tick they land, where a patch of this Fall Back lands.
            if (own.patches.some((p) => p.liveAt === tick)) sayCaltrops(ctx, body);
            // "ground effect that stays (M3)" (game-plan/sound/cues.tsv, the Arbiter's spark_patch_fizz, a
            // loop; LA8-dawnreach-terrace.md l.80 "then the striped patch, drawn as scattered gold sparks"):
            // begun on the tick the patches of this Fall Back lie; the data ends it with the patch's own end.
            if (own.patches.some((p) => p.liveAt === tick)) sayMoment(ctx, body, SPARKS);
            // A leap the signature called unseen: no target from its first tick to its end.
            if (own.unseen) body.targetable = false;
            return;
        }
      case 'strike':
        switch (own.attack) {
          case 'fan': return recover(state, ctx, fight, body, 'fan', kit.fan.recoveryS, false);
          case 'burst': return recover(state, ctx, fight, body, 'burst', kit.burst.recoveryS, false);
          case 'wall': return recover(state, ctx, fight, body, 'wall', kit.wall.recoveryS, true);
          default:
            body.pos.x = own.leap.x1;
            body.pos.y = own.leap.y1;
            seen(own, body);
            return recover(state, ctx, fight, body, 'fallback', kit.fallback.recoveryS, false);
        }
      case 'recovery':
        if (fight.open) setOpen(state, ctx, fight, false, tick);
        // "then the loop continues" (card M3, l.339): the Fall Back took the rest's place.
        if (own.attack === 'fallback') return beginStep(state, ctx, fight, body, own.step + 1);
        return after(state, ctx, fight, body);
      case 'rest':
        return beginStep(state, ctx, fight, body, own.step + 1);
      case 'opening':
        setOpen(state, ctx, fight, false, tick);
        return newLoop(state, ctx, fight, body);
      default:
        return;
    }
  }

  /**
   * What the body does this tick.
   * PICK (l.304 "keeps 4 to 5 L from the rider ... backing off at Run and circling sideways at Walk" names
   * no time of its moving; l.152 locks a mark from where the boss stands, l.135 "The boss stands or walks at
   * Walk and does not attack" names the rest as the time a boss walks, and its cards stand it still: "the
   * cloak stops moving" (l.316), "drops to one knee" (l.310)): it moves in its rests and in the leap of its
   * Fall Back only.
   * Nearer than the kept length (marksman.keep_L) it backs off at Run, by the fleeing stride every role
   * shares (role.ts, fleeStep), no farther than the kept length; else it circles at Walk. It never closes in.
   * PICK (the same line names no side of the circling): the side it keeps in its bag; where the ring wall
   * is in its way it goes along the wall, and it turns about when the wall stops its stride.
   */
  function act(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const kit = kitFor(state, ctx);
    const own = marksmanOwn(fight);
    const tick = state.clock.tick;
    const ring = fight.ring!;
    if (own.phase === 'strike' && own.attack === 'fallback') {
      // A travel move at the card's pace, the leap's length in the leap's time (l.338); it does not hurt.
      const share = Math.min(1, (tick - own.from + 1) / Math.max(1, own.until - own.from));
      body.pos.x = own.leap.x0 + (own.leap.x1 - own.leap.x0) * share + 0;
      body.pos.y = own.leap.y0 + (own.leap.y1 - own.leap.y0) * share + 0;
    } else if (own.phase === 'rest') {
      const rider = state.rider.pos;
      const away = dist(body.pos, rider);
      own.aim = angleTo(body.pos, rider, own.aim) + 0;
      if (away < kit.keepL) {
        const stride = Math.min(((own.pace ?? kit.runLs) * body.slowMult) / ctx.data.stepHz, kit.keepL - away);
        const to = fleeStep(ring, body.radius, rider, { x: body.pos.x, y: body.pos.y, head: own.head, turn: own.turn, wall: own.wall, round: own.round }, stride, footingOf(state));
        body.pos.x = to.x;
        body.pos.y = to.y;
        own.head = to.head;
        own.turn = to.turn;
        own.wall = to.wall;
        if (to.round) own.round = to.round;
      } else if (away > 0) {
        const stride = ((own.pace ?? kit.walkLs) * body.slowMult) / ctx.data.stepHz;
        const most = ring.r - body.radius;
        const sx = -(body.pos.y - rider.y) / away;
        const sy = (body.pos.x - rider.x) / away;
        // A stride to a side, held inside the wall.
        const stepTo = (turn: number): Vec => {
          const to = { x: body.pos.x + sx * turn * stride, y: body.pos.y + sy * turn * stride };
          const out = dist(to, ring);
          return out > most && out > 0 ? { x: ring.x + ((to.x - ring.x) / out) * most, y: ring.y + ((to.y - ring.y) / out) * most } : to;
        };
        let to = stepTo(own.turn);
        if (dist(to, body.pos) < stride / 2) {
          own.turn = -own.turn;
          to = stepTo(own.turn);
        }
        // Round a solid prop in the way of its circling (role.ts, roundSolids).
        const footing = footingOf(state);
        const wished = to;
        to = roundSolids(footing, ring, body.radius, { x: body.pos.x, y: body.pos.y }, to, footing.aheadL, own.round);
        // Held on that side by a wall of the map or in a prop's corner: it circles the other way next.
        if (to !== wished && dist(to, body.pos) < stride / 2) own.turn = -own.turn;
        body.pos.x = to.x + 0;
        body.pos.y = to.y + 0;
        own.wall = false;
      }
    }
    holdOnGround(footingOf(state), ring, body);
  }

  return stamped({
    role: 'Marksman',
    key: MARKSMAN_KEY,
    kitOf: marksmanKit,
    ringR: (data) => data.number('boss_arena_radius_L'),
    bodySize: (data, land) => {
      const kit = marksmanKit(data, land);
      return { bodyR: kit.bodyR, hurtR: kit.hurtR };
    },

    begin(state, ctx, fight, body) {
      layOwn<MarksmanOwn>(fight, MARKSMAN_KEY, {
        phase: 'start',
        attack: '',
        step: 0,
        loop: 0,
        from: state.clock.tick,
        until: 0,
        aim: 0,
        rose: false,
        unheld: 0,
        strong: strongerForm(state, ctx, fight),
        shots: [],
        also: [],
        neutral: [],
        patches: [],
        burst: { began: 0, shown: 0, cancelled: false, ends: 0 },
        gap: { side: 0, over: 0, swing: 0 },
        fellBack: false,
        noFall: false,
        leap: { x0: body.pos.x, y0: body.pos.y, x1: body.pos.x, y1: body.pos.y },
        leapShare: 1,
        round: noRound(),
        head: 0,
        turn: 1,
        wall: false,
        ...beatsOwn(),
      });
      seamsFor(state)?.begin?.(state, ctx, fight, body);
    },

    /**
     * A tick of the entry (role.ts, `entry`; ENEMIES-bosses.md l.227): the kit itself says nothing on an entry
     * key; the land's signature is asked, and says the moments its card's sounds name by one (beat.ts,
     * BeatSeams.entry).
     */
    entry(state, ctx, fight, body) {
      seamsFor(state)?.entry?.(state, ctx, fight, body);
    },

    move(state, ctx, fight, body) {
      const own = marksmanOwn(fight);
      const tick = state.clock.tick;
      stepBody(ctx, body, () => {
        bt.pre(state, ctx, fight, body);
        clocks(state, ctx, fight, body);
        // Ground the land's signature lays on a tick of its own.
        for (const ground of seamsFor(state)?.lays?.(state, ctx, fight, body) ?? []) bt.ground(state, ctx, fight, body, ground);
        // A Freeze holds its rest, its recovery and its opening, and no tell and no strike (LR67).
        if (own.phase !== 'start' && held(state, fight, body, own, committedOf(own))) return;
        // The land's signature may stagger it; the leap of a Fall Back is never broken.
        if (own.phase !== 'start' && own.phase !== 'opening' && own.phase !== 'beat' && !(own.phase === 'strike' && own.attack === 'fallback')) {
          const stagger = seamsFor(state)?.staggers?.(state, ctx, fight, body) ?? null;
          if (stagger) bt.stand(state, ctx, fight, body, stagger.openS, null, bt.cut(state, ctx, fight, body), true);
        }
        if (own.phase === 'beat') bt.step(state, ctx, fight, body);
        else if (tick >= own.until) next(state, ctx, fight, body);
        burstOn(state, ctx, fight, body);
        // "Triggers come before rests and never cut a tell short" (l.162).
        // PICK (l.308 "in place of the next rest, when the rider comes within 2.5 L" names no moment of the
        // rest): asked when a rest would begin and on every tick of a rest; a Fall Back that begins in a
        // rest takes the place of what is left of it.
        if (own.phase === 'rest' && mayFall(state, ctx, fight, body)) startFallback(state, ctx, fight, body);
        act(state, ctx, fight, body);
      });
    },

    /**
     * A Rise again (LR34; l.196): its marks are spent and the ground that lies stays (row O3173), an opening
     * closes, it rests for the seconds given and starts its loop again from the first attack, with plain tells.
     */
    rest(state, ctx, fight, body, seconds) {
      const own = marksmanOwn(fight);
      const tick = state.clock.tick;
      if (own.phase === 'start') return;
      // What lies stays (l.196 "Lingering pools, clouds and caltrop patches stay"; role.ts, lyingOf): a Fall Back's
      // caltrops that lie live, on their own clock as before, and a signature's ground that stays; caltrops still
      // in their tell are marks and go.
      const stays = [...lyingOf(state, own.patches.map((p) => p.id)), ...bt.lying(state, fight)];
      spendButLying(state, body, stays);
      own.shots = [];
      own.also = [];
      own.neutral = [];
      if (own.told !== undefined) own.told = [];
      own.patches = own.patches.filter((p) => stays.includes(p.id));
      own.burst.cancelled = true;
      own.fellBack = false;
      // G2: Fall Back can replace an ordinary rest, not the protected
      // rest after Rise. restNow clears this for the next ordinary rest.
      own.noFall = true;
      seen(own, body);
      if (fight.open) setOpen(state, ctx, fight, false, tick);
      bt.clear(state, fight);
      own.attack = '';
      phase(state, ctx, own, 'rest', seconds);
      // The place before the loop's first: the rest's end begins the place after it.
      own.step = -1;
      own.rose = true;
      body.vel.x = 0;
      body.vel.y = 0;
      seamsFor(state)?.ended?.(state, ctx, fight, body, 'rose');
    },

    /**
     * The Marksman dies: its land's signature is told (ended). The role keeps nothing that outlives it.
     * Killed in a leap its signature called unseen (a tick of a status pays on her there: BUILD-57 point 3
     * (a), state 5), she is set where she is next seen, at her leap's landing, a target again, so that her
     * death is played and the frame lays what it pays where it is seen (BUILD-57 point 3 (d) "A BOSS'S
     * DEATH IS SEEN WHOLE AND PAYS ONCE"; the frame's die() reads the body's place after this). The landing
     * is the leap's own end, cut at a solid where one stood on its way (fallBack, toSolid): a place she
     * stands on. A leap that is seen, and the tell of an unseen one, leave her where she is.
     */
    died(state, ctx, fight, body) {
      const own = marksmanOwn(fight);
      // `unseen` stands from the leap's lock: through its tell she is seen, and dies where she stands.
      if (own.unseen === true && own.phase === 'strike' && own.attack === 'fallback') {
        body.pos.x = own.leap.x1;
        body.pos.y = own.leap.y1;
        seen(own, body);
      }
      seamsFor(state)?.ended?.(state, ctx, fight, body, 'died');
    },

    /** The body is shut while a beat holds it under (Role.shut, role.ts; beat.ts): no tick of a status pays. */
    shut(_state, _ctx, fight) {
      return bt.shut(fight);
    },

    /** A hit on the Marksman's own body goes to its signature's `hit` (beat.ts). */
    hit(state, ctx, fight, body, dealt, hit) {
      const own = marksmanOwn(fight);
      if (own.phase === 'start') return;
      if (body.id === fight.enemyId) bt.hit(state, ctx, fight, body, dealt, hit);
    },
  }, { fan: 'M1', burst: 'M2', fallback: 'M3', wall: 'M4' });
}
