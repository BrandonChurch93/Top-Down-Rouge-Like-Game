// The frame of a lord's fight (game-plan/ENEMIES-lords.md l.12 to l.46, "Rules every lord follows"): the
// entrance and its warning, the ring, the three phases and their gates, the loop of a phase (a slot is a walk
// up when the card asks a range, the tell, the strike, the recovery plain or open, the rest), the helpers, the
// death, the Rise again. A lord is his section of the plan (numbers.ts: the order of his cards, his fallback,
// his signature, his mount and the land he opens) and his cards (one file a lord: vane.ts ...). This file
// holds no number of the game and no word of any one lord.
//
// It is built to the frame of the two built bosses (src/sim/boss/index.ts): the same warning, the same field
// clearing, the same hazards (a tell is a hazard that cannot hurt yet), the same opening (BossFight.open and
// `bossOpen`), the same payment through the cards, the same record of a body that left. What a lord needs and
// today's contract does not carry stands behind one seam, seam.ts.
import { atan2, hypot } from '../../../core/math';
import { HAZARD_SEENS, addEnemy, addHazard, enemyById, firstHit, hitKindTold, moveRound, noteDeparture, placeFree, solidCircle, solidsOf, seenSpent } from '../../contract/index';
import type { AnyShape, BarrierLowerHow, BarrierWhat, BossFight, BoxShape, Ctx, DamageClass, DangerMarkKind, DataId, Enemy, EnemyAct, EnemyHit, EnemyHitResult, Hazard, HazardShape, JsonObject, PickupKind, Solid, SolidShape, State, Tick, ToldBlow, Vec } from '../../contract/index';
import { bodyIdOf } from '../kit';
import { marksOf, sayBeat, sayMarks } from './beats';
import type { StoodMark } from './beats';
import { TURN, along, dist, gateAngle, inShape, laneBox, unitOf } from './geometry';
import { gateHealth, lordHealth, lordKit, lordRaw, lordSection } from './numbers';
import type { LordKit, LordSection } from './numbers';
import { LORD_ROLE, clearSolids, owe, shows } from './seam';
import type { LordMark, LordOwed, LordProp } from './seam';

/** Where a lord is in his fight. */
export type LordStep =
  /** The entrance: he marches in from the gate, harmless; no weapon can hit him. */
  | 'warning'
  /** A slot whose card asks a range: he walks up, for the approach time at most. */
  | 'approach'
  | 'tell'
  | 'strike'
  | 'recovery'
  | 'rest'
  /**
   * The named Hit follow-up found no way out beside the mark the card before it left live: he waits for that
   * mark to drain, then tries the plain fallback once (l.33).
   */
  | 'wait'
  /** A gate was reached: unhittable and harmless for lord_phase_break_s. */
  | 'break'
  /** Victory is locked: lord_death_s, then the ring breaks into gems. */
  | 'dying';

/**
 * Addendum 009, rule 7 (kit/addenda/009-a-lords-ring.md): "The clearing sits behind one switch, on. Off gives
 * the field as built at rev 8bffc41." On: when a lord's ring locks the frame asks the field to clear every
 * solid prop of which any part lies inside the ring's outer edge (rule 2), and on his walk in the ones his
 * body comes to (rule 6). Off: the frame asks the field nothing.
 * A lord's ring takes no slide off a prop either way (rule 1): it locks at the rider's point (l.27).
 */
export const LORD_RING_CLEARS_PROPS: boolean = true;

/** The lord's own bag (BossFight.own). A type, not an interface, so that it is a JsonObject. */
export type LordOwn = {
  kind: 'lord';
  land: number;
  /** The tick the field clears, and whether it has. */
  clearAt: number;
  cleared: boolean;
  /** The tick the entrance began. */
  enteredAt: number;
  /** The phase, from 1. */
  phase: number;
  step: LordStep;
  from: number;
  until: number;
  /** The slot of the phase's loop, from 0, and the loops of this phase that are whole. */
  slot: number;
  loop: number;
  /** The card under way (its code), '' when none; whether it stands in for the slot's own card. */
  card: string;
  fallback: boolean;
  /** The ticks of the strike of the card under way. */
  strikeTicks: number;
  /** True once he rose again or a gate was reached: no first-pass hold after either (l.33). */
  plainTells: boolean;
  /** The locked aim of the card under way, and the way he faces. */
  aim: number;
  face: number;
  /** The hazards of the card under way, by id. */
  hazards: number[];
  /**
   * The marks that outlive their card into the named Hit follow-up (l.33): the hazard's id, the code of the
   * card that laid it and the tick it drains.
   */
  held: { id: number; card: string; until: number; cast?: number }[];
  /** The tick a strike of his last landed on the rider; -1 when none has. */
  landedAt: number;
  /** His helpers: the body's id and the tick it stepped out. */
  helpers: { id: number; born: number }[];
  /** True while the helpers may attack (the post-call rest), and the helper that holds the reservation, -1 when none. */
  window: boolean;
  reserved: number;
  /** Where he stood when a break began (he resets to his stand in it). */
  breakFrom: { x: number; y: number };
  /** The card's own memory, emptied when a card ends. */
  mem: JsonObject;
  /**
   * The number the marks of the card under way are laid under (the contract's Hazard.group; types.ts, H2: "The
   * number is its maker's, taken once for the whole cast (a hazard id of the cast serves)"): the id of the
   * first mark this play of the card laid. Absent until the play lays a mark, and taken away with the card's
   * memory (`forget`), so that the next play, of this card or another, takes a number of its own.
   */
  cast?: number;
  /**
   * The lord's own memory that outlives a card (`mem` is emptied at each tell): the frame never reads it and
   * never empties it; it lasts the fight. Absent until a lord writes it, so a fight that keeps nothing
   * carries the state it carried before. Asked by L2 (a count of the Queen's figures), Dec 3, 2026, 5:10 AM MT.
   */
  keep?: JsonObject;
  /** The Freeze of LR67: a stun older than this tick is not held again. */
  unheld: number;
  /**
   * Addendum 009, rule 8: the solid props the field cleared when the ring locked (their count; -1 before the
   * lock and with the switch off), and the ones it cleared for his walk in (rule 6).
   */
  propsCleared: number;
  propsClearedOnWay: number;
  /**
   * The march (l.840): the last tick he marched (-1 before the first), and the length marched since the
   * weight transfer under way began.
   */
  marchTick: number;
  marched: number;
  /**
   * A card's own shield outside a break. THE MANAGER'S RULING (the manager's mail BUILD-22, Dec 3, 2026,
   * 3:39 AM MT, C.3: the wait of the Winter Sovereign's F3): while the rider is outside the wall drawn in,
   * the lord is "as in a phase break, unhittable and harmless (l.38), shown as one (shield hatch and text
   * cue, l.42)". A card turns it on and off with `shield`; the frame turns every hit away while it is on,
   * shows it as a break's shield (seam.ts lordView) and drops it when the card ends another way (a Rise
   * again's rest, the next tell). A gate or the death cannot come while it is on: both come by a hit, and
   * every hit is turned away. Absent in a fight saved before it: read as off.
   */
  shielded: boolean;
  /** The weapon of the blow that locked victory. */
  killer: string | null;
  /** The neutral marks that stand, each a hazard with the effect `none` named by its id (neutralMark, O126). */
  marks: LordMark[];
  /** THE SEAM (seam.ts): what waits for CONTRACT 3. */
  props: LordProp[];
  owed: LordOwed[];
  /**
   * What the latest way-out check found, null where it found none: the way out of the lord's body where the
   * knight lay over it, and the place that counted (addendum 008, rule 3). Written for the proof of its rule 6;
   * no rule reads it.
   */
  way: LordWay | null;
};

export function lordOwn(fight: BossFight): LordOwn {
  return fight.own as LordOwn;
}

/** True when a fight is a lord's. */
export function isLordFight(fight: BossFight | null): fight is BossFight {
  return fight !== null && fight.own['kind'] === 'lord';
}

/**
 * The contract's door `committed` for a lord (src/sim/contract/modules.ts, BossModule.committed; LR67,
 * BALANCE-build.md l.96: "A giant, boss or lord may hard-freeze only in a move, rest or recovery without a
 * committed hostile tell or strike"; the lead's ruling ct77 of Dec 10, 2026, 5:43 PM MT: "A WINDUP IS
 * COMMITTED"). The contract's form, by the lord's own steps: true "from the first step of a windup to the end
 * of its strike", his tell and his strike (a lord has no windup apart from his tell: the tell is the first
 * step of a card); false "while the fight says the body walks, rests or recovers (an opening with them)",
 * every other step; undefined "for a body that is not the module's, gone or unknown", every id but the
 * lord's own and the lord once his body is gone. It reads the fight's step and writes nothing.
 * PICK (the contract names the walk, the rest and the recovery, and not the wait for a mark to drain, the
 * phase break or the dying): each of the three is a step in which he attacks nothing, so each says false.
 * PICK (the contract: "a role's frame where a role has a windup of its own"): a helper and a prop of a lord
 * have no step in his fight, so the frame says nothing of them and the hazards are read as before the word.
 */
export function lordCommitted(state: State, enemyId: number): boolean | undefined {
  const fight = state.boss;
  if (!isLordFight(fight) || enemyId !== fight.enemyId) return undefined;
  const body = enemyById(state, enemyId);
  if (!body || body.gone) return undefined;
  const step = lordOwn(fight).step;
  return step === 'tell' || step === 'strike';
}

/** What a card is handed. */
export interface CardCtx {
  state: State;
  ctx: Ctx;
  fight: BossFight;
  own: LordOwn;
  body: Enemy;
  kit: LordKit;
  lord: Lord;
}

/** One attack card of a lord. */
export interface LordCard {
  /** Its code in the plan (V1) and the name on its card, which its hazards carry (Hazard.attack). */
  code: string;
  name: string;
  /** Its damage class; null for a card that hurts nobody (a call). */
  cls: DamageClass | null;
  tellS: number;
  /** The plain recovery, and the open one where the card has one. */
  recoveryS: number;
  openS: number | null;
  /** True when the card calls helpers: the rest after it is the post-call rest while one lives (l.41). */
  call: boolean;
  /** True when its slot may start it now (its range); a card of any range is always ready. */
  ready(c: CardCtx): boolean;
  /**
   * False when the card itself has no placement at this lock and names the plain fallback for it (D3 "If no
   * visible seam fits, use D4"): the fallback takes the slot at once, with no walk. Asked after the aim locks.
   */
  fits?(c: CardCtx): boolean;
  /**
   * The tell starts. The aim is locked (own.aim). The card lays its marks (lay, neutralMark) for a strike
   * that begins at `strikeAt`, and gives the ticks of that strike.
   */
  tell(c: CardCtx, strikeAt: Tick): number;
  /**
   * The tell stands: the way-out check let the card through, on the tick its tell begins. For a card's own
   * moment at its wind-up (contract 3, V3: `moment`), which a card that was swapped for the fallback never says.
   */
  told?(c: CardCtx): void;
  /** A tick of the strike: `t` from 0, of `of` ticks. The card makes its marks live and moves them. */
  strike(c: CardCtx, t: number, of: number): void;
  /** Every tick of the tell and of the strike, after the strike's own: what the card does beside its marks (W5's wolves). */
  tend?(c: CardCtx): void;
  /** Where the card itself says a place is no way out though no mark lies on it (B5's notch near the seal). */
  refuge?(c: CardCtx, p: Vec): boolean;
  /**
   * Places the card itself names as its way out (D7 "a reachable shared intersection"): the way-out check
   * tries each of them as it tries the rider's own place, before its grid. A place of the card's is counted
   * by the same measure as any other; the card only says where to look.
   */
  places?(c: CardCtx): Vec[];
  /**
   * A second way out the card itself names, asked where the check over all its marks found none (D7 "or a
   * validated route during the harmless pivot"): true when the rider has it. `tellS`: the seconds of the tell
   * now; `held`: the marks a card before left live. The card answers by the same check (wayOut, ridesOn).
   */
  orElse?(c: CardCtx, tellS: number, held: HazardShape[]): boolean;
  /** The strike ended (its hazards are spent by the frame). */
  after?(c: CardCtx): void;
  /** The recovery ended. */
  done?(c: CardCtx): void;
}

/** The helpers a lord calls (l.41 and his own Helpers line). */
export interface LordHelpers {
  /** The shown name of the land's regular (the catalogue gives its id). */
  name: string;
  /** The body's id, where the data names it (DV16's view of the lords' fights); else the frame finds it by `name`. */
  body?: DataId;
  cap: number;
  postCallRestS: number;
}

/** A lord: his section of the plan and his cards. */
export interface Lord {
  section: LordSection;
  cards: Record<string, LordCard>;
  helpers: LordHelpers | null;
  /**
   * Every tick of the fight, after a landed strike is noted and before the step under way is asked whether it
   * has run out: what a lord keeps beside his cards (figures and marks that outlive a card; a strike held by
   * moving own.until while its own condition waits). On a tick a Freeze holds him it is called after the hold
   * has moved the end of his step (frozen), so own.until is the end as it stands at the tick's end (row O3672).
   */
  tend?(c: CardCtx): void;
  /**
   * Wherever the frame writes what the fight says of itself (seam.ts shows: at the warning and at the end of
   * the module's move, damage and rest for a lord), right after it: what a lord writes on the fight beside
   * the frame's words (the Queen's copies, BossFight.figures), so that it is true on the tick a gate, the
   * death or a Rise again took his things off, not a tick later at his next `tend`. It writes what is shown
   * and changes nothing the rules read. Asked by L2, Dec 3, 2026, 5:10 AM MT.
   */
  shown?(c: CardCtx): void;
}

/** Makes the lord of a land from the data. */
export type LordMaker = (ctx: Ctx, section: LordSection, kit: LordKit) => Lord;

const makers = new Map<number, LordMaker>();
const made = new WeakMap<object, Map<number, Lord>>();

/** Register the lord of a land (one call a lord's file, from index.ts). */
export function registerLord(land: number, maker: LordMaker): void {
  makers.set(land, maker);
}

/** True when the lord of a land is built. */
export function hasLord(land: number): boolean {
  return makers.has(land);
}

export function lordOf(ctx: Ctx, land: number): Lord {
  let byLand = made.get(ctx.data);
  if (!byLand) made.set(ctx.data, (byLand = new Map()));
  const have = byLand.get(land);
  if (have) return have;
  const maker = makers.get(land);
  if (!maker) throw new Error(`The lord of land ${land} is not built: src/sim/boss/lords/ holds the lords of lands ${[...makers.keys()].sort().join(', ')}`);
  const section = lordSection(ctx.data, land);
  const lord = maker(ctx, section, lordKit(ctx.data, land));
  for (const code of [...section.order.flat(), ...section.entry.filter((e): e is string => e !== null), section.fallback, section.signature]) {
    if (!lord.cards[code]) throw new Error(`${section.name}: the card ${code} of his fight order has no code in src/sim/boss/lords/`);
  }
  byLand.set(land, lord);
  return lord;
}

function ctxOf(state: State, ctx: Ctx, fight: BossFight, body: Enemy): CardCtx {
  const own = lordOwn(fight);
  return { state, ctx, fight, own, body, kit: lordKit(ctx.data, own.land), lord: lordOf(ctx, own.land) };
}

// ---------------------------------------------------------------------------------------------------
// What the cards use

/** The point at the front edge of the body on an aim: "the front foot" of the cards. */
export function frontFoot(c: CardCtx, aim: number): Vec {
  // PICK (V1 l.66 "from the front foot" names no distance): the front edge of the body is its hurt radius
  // from its centre, as the two built bosses take "the front edge of the body" (src/sim/boss/index.ts, front).
  return along(c.body.pos, aim, c.body.hurtRadius);
}

/**
 * Lay a mark of the card under way: a hazard that cannot hurt until the card makes it live. Its shape is any
 * shape of the contract (CONTRACT 3, H1: Hazard.shape is an AnyShape), so that a box can be laid and checked;
 * no card lays one as what hurts until the lead rules that every reader of a box reads it rightly (his mail
 * of Dec 3, 2026, 5:27 PM MT): a lane is laid by `layLane`.
 */
export function lay(c: CardCtx, card: LordCard, shape: AnyShape, strikeAt: Tick, strikeTicks: number): Hazard {
  if (card.cls === null) throw new Error(`${card.code} has no damage class and lays no danger mark`);
  const h = addHazard(c.state, {
    ownerId: c.body.id,
    owner: 'boss',
    attack: card.name,
    class: card.cls,
    phase: 'tell',
    shape,
    liveAt: strikeAt,
    endAt: strikeAt + strikeTicks,
    // One damage event a card (l.34): a hazard of a lord is spent by its first landed hit, and the frame
    // spends its fellows of the same card on the next tick (noteLanded).
    once: true,
    raw: lordRaw(c.ctx.data, c.kit, c.state.meta.level.level, card.cls),
    // The contract's word of the card a mark plays (types.ts, H8: "the code of the card it plays, the key the
    // data's tables of the cards are read by"), as the entry mark says it (neutralMark): what a hand outside
    // this frame reads a lord's mark by (the scene's marks row; the lead's order LD5Q of Dec 10, 2026,
    // 1:08 AM MT, the keeper's row O2565: the two signs of B5 The Toll Returns had no card to be read by).
    // The own bag keeps the same code for this frame's own readers.
    card: card.code,
    own: { card: card.code },
  });
  // The marks of one play of a card are one cast (l.34 "One damage event per card, even if more than one
  // patch overlaps the rider"; types.ts, H2): a landed hit spends its live fellows in the rider's own step,
  // and the scene hands the boxes of the cast as one board and its discs as one wash (src/contracts/world.ts,
  // `board`, `cast`).
  // PICK (the contract builder's ask of Dec 9, 2026, 7:56 PM MT names "the cards whose boxes make one board
  // (R4 Marble Sentence first)"; l.34 says it of every card): every mark of every card carries the number,
  // so that no card is told from another here. To undo: write the number in the card that asks it.
  // No `groupUntil` (types.ts, H2: a later `once` mark of the cast "sets `groupUntil` past the step that mark
  // goes live: the duty is the maker's"): a later mark of a card whose hit has landed is ended by this frame
  // on the tick after the hit, before the rider's step reads it (noteLanded, endFellows), and one laid to be
  // seen to its strike's end keeps the group spent while it stands.
  c.own.cast ??= h.id;
  h.group = c.own.cast;
  c.own.hazards.push(h.id);
  return h;
}

/**
 * The beats a card's marks strike on, as the contract counts them (types.ts, Hazard.strikeBeat: "1 on the marks
 * that go live first, 2 on those that go live second"): places of a count, no numbers of the game. A card
 * whose tell counts the sign of its beats writes them on its marks as it lays them.
 */
export const FIRST_BEAT = 1;
export const SECOND_BEAT = 2;

/** The card's own memory is emptied, and the number of its cast with it (LordOwn.cast). */
function forget(own: LordOwn): void {
  own.mem = {};
  delete own.cast;
}

/** The contract's word of a hazard laid to be seen to the end of its strike (types.ts, HAZARD_SEENS: its first). */
const [SEEN_HURTING] = HAZARD_SEENS;
/** The key of a hazard's own bag that says the frame has counted its one hit (noteLanded). No word of the contract. */
const HIT_NOTED = 'hitNoted';

/**
 * The hazard is to be SEEN TO THE END OF ITS STRIKE, whether its hit lands or not (the contract's Hazard.seen;
 * the lead's order of Dec 6, 2026, 3:30 PM MT: "a hazard that is seen and hurts no more stays in the lists to
 * the end of its strike"). The plan: "One damage event per card" (l.34) ends the hurt at the hit, and the
 * strike goes on before the player's eyes: "The blade crosses a 115-degree fan" (V1, l.66), "sweeps the
 * marked angle at steady pace; only the beam hurts" (F1, l.389), "Marks that outlast the wind-up remain as an
 * active outline until the last damaging frame" (l.31). The maker writes 'hurting' as it lays the hazard; the
 * rider's rule, and no other hand, writes 'spent' at the hit and leaves the phase; the frame then counts the
 * hit (noteLanded) and the card goes on rewriting the shape to the strike's last tick. Of a hazard a hit
 * spends alone (`once`; the contract's guard seenStrays).
 */
export function seenToItsEnd(h: Hazard): void {
  h.seen = SEEN_HURTING;
}

/**
 * The class a hazard that hurts nobody carries: "`class` is still written (the type asks one) and says
 * nothing on such a hazard" (types.ts, Hazard.effect). The least word of the type, as the enemies' neutral
 * cues carry it (src/sim/enemies/reads.ts, NEUTRAL_CLASS); no reader of a hazard with an effect reads it.
 */
const NO_CLASS: DamageClass = 'Graze';

/**
 * Lay a neutral mark of the card under way (O126): a helper's entry circle, "non-damaging" (l.41), a
 * "broken neutral entry cue" (FX6, l.32). It is the contract's hazard that hurts nobody (CONTRACT 3, H4:
 * `effect: 'none'`, "a mark on the ground only (a spawn circle, an entry circle ...)") under the neutral
 * mark `spot` ("a neutral broken circle where a body will stand", R71), told from this tick (H6). It is
 * no danger mark: it stands in `LordOwn.marks` by its id and never in `LordOwn.hazards`, so the way-out
 * check, the one-hit cap and the beats (beats.ts) never read it. `own.effect` says the same in the bag, as
 * the enemies' cues do, for a reader of the older stand-in. The card makes it live (`liveNeutral`) and ends
 * it (`endNeutral`); a gate, the death and a Rise again end it with every other mark.
 */
export function neutralMark(c: CardCtx, card: LordCard, at: Vec, r: number, strikeAt: Tick, strikeTicks: number): Hazard {
  const tick = c.state.clock.tick;
  const shape = { kind: 'circle' as const, x: at.x, y: at.y, r };
  const h = addHazard(c.state, {
    ownerId: c.body.id,
    owner: 'boss',
    attack: card.name,
    card: card.code,
    class: NO_CLASS,
    phase: 'tell',
    shape,
    liveAt: strikeAt,
    endAt: strikeAt + strikeTicks,
    once: false,
    raw: 0,
    effect: 'none',
    tellAt: tick,
    mark: { kind: 'spot', shape: { ...shape }, from: tick },
    own: { card: card.code, effect: 'none' },
  });
  c.own.marks.push({ id: h.id, card: card.code, kind: 'entry', x: at.x, y: at.y, r, from: tick, until: strikeAt + strikeTicks });
  return h;
}

/** The neutral marks of a card stand live: the strike they were told for has begun (the helpers step out in them). */
export function liveNeutral(c: CardCtx, code: string): void {
  for (const m of c.own.marks) {
    if (m.card !== code) continue;
    const h = c.state.hazards.find((x) => x.id === m.id);
    if (h && h.phase === 'tell') h.phase = 'live';
  }
}

/** The neutral marks of a card are ended, or with no code every neutral mark of his. */
export function endNeutral(c: CardCtx, code?: string): void {
  const keep: LordMark[] = [];
  for (const m of c.own.marks) {
    if (code !== undefined && m.card !== code) {
      keep.push(m);
      continue;
    }
    const h = c.state.hazards.find((x) => x.id === m.id);
    if (h) h.phase = 'spent';
  }
  c.own.marks = keep;
}

/**
 * The paint of a lane: its card's rectangle, carried in the hazard's mark as the contract's box under the
 * family the card's Tell names (types.ts, HazardMark; "Charge lane" is 'lane', "Stampede" 'stampede', "Bolt
 * line" 'boltLine', "Fissure" 'fissure'). It is set at the tell and stays the whole rectangle while a moving
 * head hurts, as the two built bosses keep it (src/sim/boss/index.ts): the picture cuts a live lane behind
 * what hurts by itself. The mark shows from the tick it is set.
 */
export function printLane(c: CardCtx, h: Hazard, family: DangerMarkKind, box: BoxShape): void {
  h.mark = { kind: family, shape: box, from: c.state.clock.tick };
}

/**
 * True when a stretch of a lane gets a tick of its strike: "A rim-shortened lane takes proportionally less
 * time" (V4, l.99), read to its end (O824, the lead's word of Dec 3, 2026, 7:56 PM MT): a stretch whose
 * proportional time, its length over the card's pace, comes to no tick lays no hazard and plays no tell for
 * it. The time is counted as every time of the game is (ctx.ticks, LR86); no measure is this file's.
 */
export function runs(c: CardCtx, length: number, pace: number): boolean {
  return c.ctx.ticks(length / pace) > 0;
}

/**
 * Lay a lane of a card: from a point along an aim, a length and a full width, as the card states them.
 * What is told, what hurts and what the way out asks is the card's rectangle, the contract's box
 * (geometry.ts `laneBox`; the lead's ruling on the keeper's row O823, "it ends with the box"), and the same
 * rectangle rides in the hazard's mark for the paint (`printLane`): the paint, the tell and the hurt are one
 * rectangle. Until Dec 10, 2026 a capsule stood in for the first three, its four corners short (the lead's
 * rule of Dec 3, 2026, 5:27 PM MT, BUILD-36: "until every reader of a box reads it rightly").
 */
export function layLane(c: CardCtx, card: LordCard, family: DangerMarkKind, from: Vec, aim: number, length: number, wide: number, strikeAt: Tick, strikeTicks: number): Hazard {
  const h = lay(c, card, laneBox(from, aim, length, wide), strikeAt, strikeTicks);
  printLane(c, h, family, laneBox(from, aim, length, wide));
  return h;
}

/** The hazards of the card under way that still stand, in the order they were laid. */
export function laid(c: CardCtx): Hazard[] {
  const out: Hazard[] = [];
  for (const id of c.own.hazards) {
    const h = c.state.hazards.find((x) => x.id === id);
    if (h && h.phase !== 'spent') out.push(h);
  }
  return out;
}

/**
 * A card keeps one of its own marks past its strike (l.33 "Only the named Hit follow-up can start while a
 * warning-marked area from the previous card remains live: D6 to D4, F5 to F2, A5 to A4, G7 to G1, R8 to R7"):
 * the mark stays as the card left it (live, or to be made live by nobody else) through the recovery, the rest
 * and the follow-up's tell until `until`, when the frame drains it. It stays under its card's one damage
 * event: a landing of it or of a fellow ends them all. The follow-up's room to answer is checked against it
 * (startTell). A gate, the death and a Rise again end it with every other mark.
 */
export function hold(c: CardCtx, h: Hazard, until: Tick): void {
  if (!c.own.hazards.includes(h.id)) throw new Error(`${c.own.card} holds a mark that is not its own`);
  c.own.hazards = c.own.hazards.filter((id) => id !== h.id);
  // The number of its cast goes with it (beats.ts, one hit a cast): `own.cast` is the next card's by then.
  c.own.held.push({ id: h.id, card: c.own.card, until, ...(h.group === undefined ? {} : { cast: h.group }) });
  h.endAt = until;
}

/** The marks kept past their card that still stand. */
export function heldMarks(c: CardCtx): Hazard[] {
  const out: Hazard[] = [];
  for (const m of c.own.held) {
    const h = c.state.hazards.find((x) => x.id === m.id);
    if (h && h.phase !== 'spent') out.push(h);
  }
  return out;
}

/** The code of the card of the slot after the one under way (the loop's first after its last, and after a phase's entry card). */
export function followedBy(c: CardCtx): string {
  const slots = slotsOf(c);
  return slots[(c.own.slot + 1) % slots.length]!;
}

/** A card ends one of its own marks before the strike does (a stamp that hurt at its one instant). */
export function spend(c: CardCtx, h: Hazard): void {
  h.phase = 'spent';
  c.own.hazards = c.own.hazards.filter((id) => id !== h.id);
}

/**
 * T49 (src/sim/contract/types.ts, BARRIER_WHATS: "'pikes', a lord's solid prop (ENEMIES-lords.md l.87)"; the
 * contract builder's words of Dec 5, 2026, 11:13 AM MT: "each maker its what"): the word a lord's solid prop
 * says of itself in the ask of its raise. The field copies it onto the barrier and tells it at the barrier's
 * end (the event barrierEnded: SOLID_PROP_END by sinkProps, below).
 */
const SOLID_PROP: BarrierWhat = 'pikes';

/**
 * O3163 (R181, src/sim/contract/types.ts, BARRIER_ENDS: "'sunk': where the plan's word for that end is a
 * sinking"; "Which word a call says is its owner's"): the word sinkProps says to the field as it takes a
 * solid prop's barrier off. The plan's word for the end of the pike rows is a sinking (ENEMIES-lords.md l.89:
 * "the pikes sink before the next tell"; l.90: "Paint a separate pike row rising, standing and sinking").
 *
 * PICK (ENEMIES-lords.md l.89, l.90; l.38, l.43): one word at every end the frame gives a row: the
 * recovery's end (l.89), a gate (l.38) and the death (l.43). The plan gives the row three pictures and one
 * of them an end, the sinking (l.90), and names no other end for it at a gate or at the death. To undo: say
 * the word at the plain end alone, and none (the field's 'lowered') in cancel and at the death.
 */
const SOLID_PROP_END: BarrierLowerHow = 'sunk';

/**
 * A card stands a thing in the ring for a while (V3's upright pikes). A solid one is laid with the field as a
 * barrier (contract 3, S1: `field.raise?`), which "blocks and never hurts": a round-ended row shape of a card
 * (geometry.ts `lane`) is the barrier's capsule point for point.
 * PICK (types.ts, SolidShape holds a circle and a capsule and no box; ENEMIES-lords.md l.28 "a band or lane
 * by full width"): a solid prop that is a box is laid as the STAND-IN of a lane, the capsule that lies in it,
 * as wide as the box and drawn in at both ends, as round as the box is long where it is shorter than wide;
 * the prop keeps the box for the picture. No lord stands a box today. To undo: a box among the solids. `passUntilClear`: "If the rider occupies a
 * pike segment as it locks, do not move or pin the rider: that segment stays non-solid to the rider until
 * they leave its footprint once" (ENEMIES-lords.md, V3's Strike). A field with no `raise` lays nothing and
 * the prop stands for the picture alone.
 */
export function standProp(c: CardCtx, prop: LordProp): void {
  const { state, ctx, body } = c;
  const row = prop.shape;
  let shape: SolidShape | null = null;
  if (row.kind === 'capsule') {
    shape = { kind: 'capsule', x: (row.x0 + row.x1) / 2, y: (row.y0 + row.y1) / 2, hx: (row.x1 - row.x0) / 2, hy: (row.y1 - row.y0) / 2, r: row.r };
  } else if (row.kind === 'box') {
    const half = hypot(row.hx, row.hy);
    const r = Math.min(row.w, half);
    const part = half > 0 ? (half - r) / half : 0;
    shape = { kind: 'capsule', x: row.x, y: row.y, hx: row.hx * part, hy: row.hy * part, r };
  }
  if (prop.solid && shape !== null) {
    const id = ctx.modules.field.raise?.(state, ctx, { shape, until: prop.until, owner: 'boss', ownerId: body.id, passUntilClear: true, what: SOLID_PROP });
    if (id !== undefined) prop.barrier = id;
  }
  c.own.props.push(prop);
}

/**
 * The props for which `goes` says so sink: off the bag's list, a laid barrier is taken off the field, and the
 * moment a prop names for its end (`LordProp.sinks`) is said, once a name.
 */
export function sinkProps(c: CardCtx, goes: (prop: LordProp) => boolean): number {
  const { state, ctx, own, body } = c;
  const kept: LordProp[] = [];
  const said: string[] = [];
  let sank = 0;
  for (const prop of own.props) {
    if (!goes(prop)) {
      kept.push(prop);
      continue;
    }
    sank += 1;
    if (prop.barrier !== undefined) ctx.modules.field.lower?.(state, ctx, prop.barrier, SOLID_PROP_END);
    if (prop.sinks !== undefined && !said.includes(prop.sinks)) said.push(prop.sinks);
  }
  own.props = kept;
  for (const name of said) moment(ctx, body, name);
  return sank;
}

/**
 * How many helpers of his live: the state's bodies of form 'helper', as the role bosses count theirs
 * (src/sim/boss/index.ts, liveHelpers). "Per-phase live caps below include any helper subspawn, but never
 * ordinary waves" (l.41): a helper's child is born a helper by the enemies' module (ENEMIES-behaviours.md
 * l.699, "including anything those helpers spawn") and the lord did not call it, so his own list does not
 * know it until his next step (tendHelpers); the state does. One fight stands at a time, so every helper of
 * the state is of this lord's fight.
 */
export function helpersAlive(c: CardCtx): number {
  let live = 0;
  for (const e of c.state.enemies) if (e.form === 'helper' && !e.gone) live += 1;
  return live;
}

/**
 * The helpers step out (l.41): at each place in turn until the cap is met. A helper is the land's regular
 * (form 'helper': no experience, no gold, no chest, by the enemies' own rule for the form); it can be hit as
 * it enters and cannot hit; it never deals contact damage.
 */
export function callHelpers(c: CardCtx, places: Vec[]): void {
  const helpers = c.lord.helpers;
  if (!helpers) return;
  const { state, ctx, own } = c;
  const level = ctx.data.level(state.meta.start.level);
  const bodyId = helpers.body ?? bodyIdOf(ctx.data, level.land, helpers.name);
  // PICK (l.41 "All are the land's base regulars" names no strength): the growth of the level and the land a
  // regular of this level has, with the clock's growth at the lord's parked clock, as the built giant calls
  // its helpers (src/sim/boss/index.ts, callHelpers).
  const n = ctx.data.number;
  const clock = 1 + n('hp_clock_growth') * (state.clock.wave / ctx.ticks(level.lengthS));
  const hpMult = clock * (1 + n('level_hp_step') * (level.level - 1)) * (1 + n('land_hp_step') * (level.land - 1));
  let called = 0;
  for (const pos of places) {
    if (helpersAlive(c) >= helpers.cap) break;
    const e = ctx.modules.enemies.spawn(state, ctx, { body: bodyId, form: 'helper', pos: { ...pos }, hpMult, hp: null, slot: -1 });
    // "Outside that window helpers never attack, deal contact damage or block the rider's escape" (l.41).
    e.contact = false;
    holdHelper(c, e);
    own.helpers.push({ id: e.id, born: state.clock.tick });
    called += 1;
  }
  // Contract 3 (V3): the lords' moment, once a call that brought a helper out.
  if (called > 0) moment(ctx, c.body, 'helpersCalled');
}

/**
 * A helper may start no attack outside the post-call rest (l.41), and paces on: "if none qualify, keep pacing
 * and recheck while time remains"; l.135 and l.558, "The other paces". The frame holds it back from a tell
 * by the contract's word (Enemy.holdAttackUntil, E7 (c): "the body starts no tell before this tick"), to the
 * end of its life; its feet stay its own, and Enemy.stunUntil stays the weapons'.
 * "Outside that window helpers never attack, deal contact damage" (l.41): a body that walks has its `contact`
 * written by its owner on every step, so the touch is held off by the contract's word for it
 * (Enemy.harmlessUntil: "the body's touch lands no hit on the rider"), to the same tick.
 */
function holdHelper(c: CardCtx, e: Enemy): void {
  const born = c.own.helpers.find((h) => h.id === e.id)?.born ?? c.state.clock.tick;
  const until = born + c.ctx.ticks(c.kit.helperLifeS) + LAST_STEP;
  e.holdAttackUntil = Math.max(e.holdAttackUntil ?? 0, until);
  e.harmlessUntil = Math.max(e.harmlessUntil ?? 0, until);
}

/**
 * The hold of a helper stands over the tick its life runs out: the loop's step 6 calls enemies.move before
 * boss.move, so on that tick the body takes one step more before the frame takes it off (tendHelpers), and
 * the contract's words end ON the tick they name ("the body starts no tell before this tick"). FOUND by the
 * Land 7 builder on the real loop (his mail of Dec 9, 2026, 9:24 PM MT): the first-born said a tell of its
 * own on the very tick it was taken off; l.41 "Outside that window helpers never attack". A count of the
 * loop's order, no number of the game.
 */
const LAST_STEP = 1;

/**
 * A helper whose own tell or strike still stands when the window shuts: "no reservation crosses the next
 * lord tell" (l.41). Its marks are spent and the body is stopped where it is to the end of its life.
 * PICK (l.41 names no way a helper's card under way ends at the lord's tell): THE SEAM (seam.ts, NOT DONE):
 * Enemy.holdAttackUntil lets a card under way go on, and the contract gives the lord no word that ends a card
 * of the enemies', so the frame stops this one body by `stunUntil`, as it held every helper before the word.
 * A card under way is known two ways. A hazard of the body's that is not spent: the mark of its tell or the
 * blow of its strike. A blow that is told and not yet laid (`told`, the contract's EnemiesModule.toldBlows):
 * the tell of a card that lays no mark, whose strike would be laid after the shut, "Outside that window
 * helpers never attack" (l.41). FOUND on the real loop of Land 2 (helper-told-cut.test.ts): the Dire Wolf let
 * go began its Cut-in on the last tick of the rest and the blow was laid while the lord approached.
 * A body stopped in its tell stays in it (the enemies' word: "A body held in its tell ... keeps its entry
 * with the thaw counted in"), and its hold ends with its life, so the blow is never laid.
 * A helper with no card under way is not stopped: it paces. To undo: the line that writes `stunUntil` here,
 * the day the enemies' module ends a card at a word of the lord's.
 */
function cutHelper(c: CardCtx, e: Enemy, told: readonly ToldBlow[]): void {
  let cut = told.some((blow) => blow.ownerId === e.id);
  for (const z of c.state.hazards) {
    if (z.ownerId !== e.id || z.phase === 'spent') continue;
    z.phase = 'spent';
    cut = true;
  }
  if (cut) e.stunUntil = Math.max(e.stunUntil, e.holdAttackUntil ?? 0);
}

/** His living helpers' bodies, first-born first. */
export function helperBodies(c: CardCtx): Enemy[] {
  const out: Enemy[] = [];
  for (const h of c.own.helpers) {
    const e = enemyById(c.state, h.id);
    if (e && !e.gone) out.push(e);
  }
  return out;
}

/**
 * A card paces a helper toward a place, harmless (W5 l.185 "Living wolves pace to opposite flanks harmlessly").
 * PICK (the card names no pace, and the regular's gait is the enemies' module's to read): at the lord's own
 * Walk (l.34 "Walk or Slow between marks unless listed"), held inside the ring. The frame steps the body, and
 * stands its own feet still while it does (Enemy.pausedUntil, read by its owner one tick later: the feet
 * alone), so that the body's own chase is not laid on the card's step; the pause runs out by itself on the
 * tick after the card paces it no more.
 */
export function paceHelper(c: CardCtx, e: Enemy, to: Vec): void {
  e.pausedUntil = c.state.clock.tick + PACED_TICKS;
  const away = dist(e.pos, to);
  if (away <= 0) return;
  const stride = Math.min(away, (c.kit.walkLs * e.slowMult) / c.ctx.data.stepHz);
  e.pos.x += ((to.x - e.pos.x) / away) * stride;
  e.pos.y += ((to.y - e.pos.y) / away) * stride;
  holdInRing(c.fight, e);
}

/**
 * How far ahead a paced helper's pause is written: over the owner's next step and no further (the loop's
 * step 6 calls enemies.move before boss.move, so the word is read one tick after it is written). A count of
 * the loop's order, no number of the game.
 */
const PACED_TICKS = 2;

// ---------------------------------------------------------------------------------------------------
// The field clearing and the entrance

function onScreen(state: State, e: Enemy): boolean {
  const v = state.view;
  return Math.abs(e.pos.x - v.x) < v.w / 2 + e.radius && Math.abs(e.pos.y - v.y) < v.h / 2 + e.radius;
}

/**
 * The shared field clearing (l.26; ENEMIES-bosses.md l.63 to l.72), as the two built bosses do it: every
 * ordinary body leaves without a kill, one on screen leaving its gems and its coin. The elites are not its
 * to take: they withdrew through the director on the warning's first tick (`lordWarning`; LR4), and one
 * that is on the field at the clearing is left where it is.
 */
function clearField(state: State, ctx: Ctx, lordId: number): void {
  let left = 0;
  let removed = 0;
  for (const e of [...state.enemies]) {
    if (e.gone || e.owner !== 'enemies' || e.id === lordId) continue;
    if (e.form === 'elite' || e.form === 'namedElite') continue;
    const seen = onScreen(state, e);
    ctx.modules.enemies.remove(state, ctx, e.id, seen ? 'clearedOnScreen' : 'silent');
    if (seen) left += 1;
    removed += 1;
  }
  // "Clear existing hostile shots and damaging ground" (l.26).
  // PICK (l.26 names shots and damaging ground; ENEMIES-bosses.md l.72 "Enemy shots and harmful ground marks
  // still on screen vanish"): a hazard that stands as a wall (contract 3B, Hazard.effect 'solid': a Sand
  // Ridge) is neither, and its barrier is its maker's to lower: spent here, the hazard left the list in the
  // clean-up of this tick and its crest stood on to its `until` with no hazard (MEASURED, Sand Ridges 4).
  // It is left to its maker, which drops it on the tick the ring locks (ENEMIES-behaviours.md l.517, "Drop
  // pending or live land effects on an arena boundary"), as in a middle boss's warning.
  for (const h of state.hazards) if (h.phase !== 'spent' && h.effect !== 'solid') h.phase = 'spent';
  ctx.emit({ type: 'fieldCleared', left, removed });
}

/** His stand: on the gate line, toward the gate from the ring's middle (l.27). */
function standOf(fight: BossFight, kit: LordKit): Vec {
  return along(fight.ring!, gateAngle(), kit.standL);
}

function setOpen(state: State, ctx: Ctx, fight: BossFight, open: boolean, until: Tick): void {
  if (fight.open !== open) ctx.emit({ type: 'bossOpen', fight: fight.fight, open });
  fight.open = open;
  fight.openUntil = open ? until : state.clock.tick;
}

function departs(state: State, enemy: Enemy, credit: boolean, weapon: DataId | null): void {
  const tick = state.clock.tick;
  if (state.departed.some((d) => d.enemyId === enemy.id && d.tick === tick)) return;
  noteDeparture(state, enemy, credit, weapon);
}

/** Step 14 for a lord's fight: the entrance begins (l.26, l.27). */
/**
 * Contract 3 (V3): "a boss card's own moment that no attack's beat carries", by its short name. The names of
 * lands 1 to 4 (events.ts lists them; work/reports/lords_builder.md): 'lordEnters', 'gateReached',
 * 'breakEnds', 'victoryLocked', 'ringBreaks', 'helpersCalled', 'helperReleased', 'helpersMoved', 'propsRise',
 * 'propsSink', 'bodySinks', 'bodyRises', 'pivot', and the march's 'step'.
 */
export function moment(ctx: Ctx, body: Enemy, name: string): void {
  ctx.emit({ type: 'bossBeat', id: body.id, body: body.body, moment: name });
}

export function lordWarning(state: State, ctx: Ctx, index: number): void {
  const level = ctx.data.level(state.meta.start.level);
  const row = level.fights[index]!;
  const kit = lordKit(ctx.data, level.land);
  const lord = lordOf(ctx, level.land);
  const tick = state.clock.tick;
  // "Suspend waves and freeze the level clock" (l.26).
  state.clock.held = 'warning';
  // Contract 3 (B6): the entry side stands on the ring from the warning's first tick.
  const ring = { x: state.rider.pos.x, y: state.rider.pos.y, r: kit.ringR, locked: false, gate: gateAngle() };
  // "At that beat the lord appears harmless at the entry gate" (l.26): the gate is the rim point at the top.
  const pos = along(ring, gateAngle(), kit.ringR - kit.bodyR);
  const hp = lordHealth(ctx.data, level.land, level.level);
  const body = addEnemy(state, {
    body: bodyIdOf(ctx.data, level.land, lord.section.name),
    // PICK (Enemy.role is "the role word of the plan"; a lord has no role word): the word the level's row
    // gives the fight, "the lord".
    role: row.row.who,
    hpClass: 'Lord',
    // PICK (EnemyForm has no form of a lord; asked of CONTRACT 3 as "no new form"): 'boss'. The rider and the
    // field tell a lord by hpClass 'Lord' (src/sim/rider/index.ts kindOf; src/sim/field/index.ts l.461).
    form: 'boss',
    owner: 'boss',
    pos,
    prev: { ...pos },
    vel: { x: 0, y: 0 },
    radius: kit.bodyR,
    hurtRadius: kit.hurtR,
    hp,
    maxHp: hp,
    spawnTick: tick,
    onScreenTick: tick,
    // Harmless and not yet in his fight: no weapon aims at him before the ring locks.
    targetable: false,
    // "contact a soft shove, no damage" (BALANCE.md l.178): his body never hurts; every strike is a hazard.
    contact: false,
    contactClass: 'Hit',
    slowMult: 1,
    stunUntil: 0,
    carriesGold: false,
    gone: false,
    status: {},
    ai: {},
  });
  ctx.emit({ type: 'enemySpawned', id: body.id, body: body.body, form: body.form, pos: { ...pos } });
  const own: LordOwn = {
    kind: 'lord',
    land: level.land,
    clearAt: tick + ctx.ticks(kit.clearAtS),
    cleared: false,
    enteredAt: tick,
    phase: 1,
    step: 'warning',
    from: tick,
    until: tick + ctx.ticks(kit.warningS),
    slot: 0,
    loop: 0,
    card: '',
    fallback: false,
    strikeTicks: 0,
    plainTells: false,
    aim: atan2(ring.y - pos.y, ring.x - pos.x),
    face: atan2(ring.y - pos.y, ring.x - pos.x),
    hazards: [],
    held: [],
    landedAt: -1,
    propsCleared: -1,
    propsClearedOnWay: 0,
    marchTick: -1,
    marched: 0,
    shielded: false,
    helpers: [],
    window: false,
    reserved: -1,
    breakFrom: { x: pos.x, y: pos.y },
    mem: {},
    unheld: 0,
    killer: null,
    marks: [],
    props: [],
    owed: [],
    way: null,
  };
  state.boss = {
    fight: index,
    last: row.last,
    // PICK (the level's row names the fight "the lord", l.26 "Show the title"): the fight's card is the
    // lord's own name, which the HUD's plate shows.
    card: lord.section.name,
    enemyId: body.id,
    stage: 'warning',
    warningUntil: own.until,
    // The contract's key (BossFight.clearAt; ENEMIES-lords.md l.26, "At 1.0 s into the warning, apply the
    // shared field clearing"): the tick the bag clears the field on, told here once and never moved.
    clearAt: own.clearAt,
    ring,
    open: false,
    openUntil: 0,
    own,
  };
  showsFight(state, ctx);
  ctx.emit({ type: 'bossWarning', fight: index, card: lord.section.name, role: LORD_ROLE });
  moment(ctx, body, 'lordEnters');
  // The elites withdraw on the warning's first tick, as at a middle boss's (ENEMIES-elites.md l.19, "The
  // instant a boss or lord `boss_warning_s` 3.00 s warning begins ... every living elite halts ... and
  // withdraws"; the contract's word at DirectorModule.withdrawElites, "a warning starts"), and do not come
  // back in this last fight (l.26, LR4). l.26 puts "At 1.0 s into the warning" on the shared field clearing
  // (the ordinary bodies, the shots, the damaging ground); its sentence of the elites names no moment. The
  // one call of the director's withdrawal is here, before the checkpoint: a run resumed from it holds no
  // elite on the field. (The lead's order of Dec 3, 2026, 4:12 PM MT, on the enemies' agent's measure.)
  ctx.modules.director.withdrawElites(state, ctx);
  ctx.checkpoint('bossWarning');
}

// ---------------------------------------------------------------------------------------------------
// The loop

function cardNow(c: CardCtx): LordCard | null {
  return c.own.card === '' ? null : (c.lord.cards[c.own.card] ?? null);
}

function slotsOf(c: CardCtx): string[] {
  const slots = c.lord.section.order[c.own.phase - 1];
  if (!slots) throw new Error(`${c.lord.section.name} has no loop for phase ${c.own.phase}`);
  return slots;
}

/** Every mark of the card under way is ended (a card that tries a placement and takes another calls it too). */
export function endHazards(c: CardCtx): void {
  for (const id of c.own.hazards) {
    const h = c.state.hazards.find((x) => x.id === id);
    if (h) h.phase = 'spent';
  }
  c.own.hazards = [];
}

/**
 * One damage event a card (l.34): a hazard of his that the rider's step spent (it landed) ends its fellows.
 * The rider's step 10 runs after this module's step 6, so this is read on the tick after the hit; on the tick
 * of the hit itself the rider's own safety turns the fellows away.
 */
function noteLanded(c: CardCtx): void {
  const { state, own } = c;
  const tick = state.clock.tick;
  /** The cards a mark of which landed. */
  const landed: string[] = [];
  const still: number[] = [];
  for (const id of own.hazards) {
    const h = state.hazards.find((x) => x.id === id);
    // Spent by the rider's step, or spent and already swept away by the clean-up: it landed. (A mark the
    // frame or a card ends itself leaves this list as it is ended.)
    if (!h || h.phase === 'spent') {
      landed.push(own.card);
      continue;
    }
    // Seen and hurting no more (the contract's Hazard.seen, read by its ONE reading, seenSpent): its hit
    // landed as well, and the rider's rule left its phase so that it is seen to the strike's end. The hit is
    // counted ONCE, on the tick after it (the hazard's own bag remembers it), and the hazard stays this
    // card's: `laid` goes on giving it to the strike, which rewrites its shape, and the strike's end ends it.
    if (seenSpent(h) && h.own[HIT_NOTED] !== true) {
      h.own[HIT_NOTED] = true;
      landed.push(own.card);
    }
    still.push(id);
  }
  own.hazards = still;
  // The marks kept past their card (hold): landed the same way, or drained at their tick.
  const kept: LordOwn['held'] = [];
  for (const m of own.held) {
    const h = state.hazards.find((x) => x.id === m.id);
    if (!h || h.phase === 'spent') landed.push(m.card);
    else if (tick >= m.until) h.phase = 'spent';
    else kept.push(m);
  }
  own.held = kept;
  if (landed.length === 0) return;
  own.landedAt = tick;
  // "the same one-hit cap applies" (D6, l.356): the fellows of a mark that landed end, kept or not.
  if (landed.includes(own.card)) endFellows(c);
  own.held = own.held.filter((m) => {
    if (!landed.includes(m.card)) return true;
    const h = state.hazards.find((x) => x.id === m.id);
    if (h) h.phase = 'spent';
    return false;
  });
}

/**
 * The marks of the card under way end at its one hit, but those laid to be seen to the end of their strike
 * (seenToItsEnd): such a one stays the card's, to be rewritten by the strike and ended with it. Whether it
 * hurts still is the rider's rule's to write, not the frame's ("written by the rider's rule, and by no other
 * hand": the hazard that was hit says 'spent' already, and the group's rule of the rider spends its fellows).
 * Today no card lays more than one hazard of this kind.
 */
function endFellows(c: CardCtx): void {
  const stay: number[] = [];
  for (const id of c.own.hazards) {
    const h = c.state.hazards.find((x) => x.id === id);
    if (!h) continue;
    if (h.seen !== undefined) stay.push(id);
    else h.phase = 'spent';
  }
  c.own.hazards = stay;
}

/** The grid of places the way-out check tries: a fineness of the check, no number of the game. */
const WAY_OUT_RINGS = 8;
const WAY_OUT_SPOKES = 32;

/** The id the lord's own body stands under in the way-out check's list of solids: no prop's (a prop's is 0 or more). */
const BODY_AS_SOLID = -1;
/** The width of the arithmetic: a path that touches an edge is not one that enters it. No measure of the game. */
const EDGE = 1e-9;
/** A tick that moves the knight less than this share of his stride got him nowhere. No measure of the game. */
const HELD_SHARE = 1 / 16;

/**
 * THE WAY-OUT CHECK (wayOut, below) and the solids it counts (blocks: the solid props and the lord's body).
 * Room to answer (l.30): a place where a clear disk way_out_clear_L across fits, its centre boss_safe_gap_L / 2
 * or more from every mark of the card and way_out_clear_L / 2 or more from the ring's wall and from every
 * solid, that the rider can reach in the tell less boss_reach_margin_s at his plain riding speed.
 * PICK (l.30 gives the measure and no way to search): the rider's own place, then the places the card names
 * (LordCard.places), then a fixed grid of places round him out to his reach; the two built bosses solve their
 * three shapes exactly (src/sim/boss/index.ts, wayOut), and a lord's cards have too many shapes for one
 * closed form.
 * A place that TOUCHES the distance it must keep counts (the arithmetic's own width, EDGE, as the boss agent's
 * `beyond` and its `placeFree(..., fromSolid - EDGE)` have it). Two cards leave a gap of exactly
 * boss_safe_gap_L "with no margin" (D7's corridor and its intersection, l.363; D1's seam, l.298): the one
 * place a clear disk fits there is at exactly the distance from both lines, and without the width the rounding
 * of the last digit decided whether it counted (MEASURED before this line: D7's intersection, the rider
 * standing on its middle, counted at 412 of 1,825 places in an open ring; the check found its way out at a
 * place outside the four lines instead).
 * The solids are the solid props of the state's list (solidsOf; BALANCE-feel.md l.326 "boss way-out checks
 * treat pillars as solid") and the lord's own body, whole (kit/addenda/007-a-ring-and-the-solids.md, rule 1;
 * the lead's ruling of Dec 3, 2026, 12:13 AM MT; read from the boss agent's wayOut as main d3960359 has it,
 * src/sim/boss/index.ts, by the lead's word of Dec 3, 2026, 2:28 AM MT): no place counts within
 * way_out_clear_L / 2 of the body's edge and no path runs through it.
 * THE KNIGHT OVER THE BODY (kit/addenda/008-a-boss-over-the-knight.md, rules 3, 4 and 7; l.28 "a non-damaging
 * soft shove releases overlaps without blocking an escape"): where his circle lies over the lord's body as a
 * tell locks, the body does not shut him in where he can ride out of it. The way out of it is the shove's own
 * way for a knight who does not steer, one function of the rider's module (shoveWay, on main since trial t22,
 * fa0ae7a1), READ here as the boss agent's check reads it (src/sim/boss/index.ts, wayOutOf) and built nowhere
 * in this folder. The check then starts from the place where his circle is first clear, with the ride less
 * what coming clear takes, and from there the body stands whole: no place inside it and no path across it.
 * Where the rider's module answers no way (both sides shut), or coming clear leaves no ride, the check fails
 * (rule 4) and the frame's own order follows: the plain fallback, then the harmless recovery of l.30.
 * PICK (rule 3, "How the time is reckoned is the Builder's pick, so long as the check never counts him clear
 * sooner than the game's own movement brings him clear at the no-upgrades riding speed"; the boss agent's
 * pick, taken so that a boss and a lord count alike): the length of the way out over the no-upgrades stride
 * of a tick, rounded up to whole ticks, taken from the ride. To undo: take the bare length.
 * The method is the contract's (contract 3, R12: RiderModule.shoveWay, optional, "a rider that has none is
 * read guarded"): with a rider's module that has none the check runs from his own place with the body whole
 * and NO time is taken for coming clear.
 * The path is the straight line from his place, clear of every solid by rider_body_radius_L; where a solid
 * stands in that line, the ride of a knight steered straight at the place for the ticks of his reach, the
 * solid sliding him along its edge and the ring's wall holding him (ridesTo, after the boss agent's). No mark of
 * the lord's is live while a tell is laid, but for the named Hit follow-up, whose card hands the old mark in
 * with its own.
 */
export function blocks(c: CardCtx): readonly Solid[] {
  const { state, body } = c;
  return body.gone
    ? solidsOf(state)
    : [...solidsOf(state), { id: BODY_AS_SOLID, class: 'small', shape: solidCircle(body.pos.x, body.pos.y, body.radius) }];
}

/** Room to answer (l.30) for the marks of a card: see the note above `blocks`. What it found is kept in own.way. */
export function wayOut(c: CardCtx, shapes: HazardShape[], tellS: number, refuge?: (p: Vec) => boolean, places: Vec[] = []): boolean {
  const way = wayOutOf(c, shapes, tellS, refuge, places);
  c.own.way = way;
  return way !== null;
}

/** The way a way-out check found: the way out of the lord's body where the knight lay over it, and the place that counts. Plain data. */
export type LordWay = {
  /** The place his circle is first clear of the body and the ticks the ride there was counted at; null where he was not over it, or no rider's module told the way. */
  clear: { at: { x: number; y: number }; ticks: number } | null;
  /** The centre of the clear disk that counts and is in reach. */
  place: { x: number; y: number };
};

/**
 * The measure of the way-out check for a knight at `rider` with so many ticks and so much floor to ride:
 * how far a place that counts may lie, which places count against the marks, and which he reaches.
 */
function rideOf(c: CardCtx, rider: Vec, rideTicks: number, ride: number, shapes: HazardShape[], refuge: ((p: Vec) => boolean) | undefined): { reach: number; counts: (p: Vec) => boolean; reached: (p: Vec) => boolean } {
  const ring = c.fight.ring!;
  const fromSolid = c.kit.wayOutClearL / 2;
  const fromDamage = c.kit.safeGapL / 2;
  const riderR = c.ctx.data.number('rider_body_radius_L');
  const stride = c.kit.rideLs / c.ctx.data.stepHz;
  const solids = blocks(c);
  // The nearest centre that counts may be half the disk farther than he can ride.
  const reach = ride + fromSolid;
  const counts = (p: Vec): boolean =>
    dist(p, ring) <= ring.r - fromSolid + EDGE && shapes.every((s) => !inShape(s, p, fromDamage - EDGE)) && placeFree(solids, p.x, p.y, 0, fromSolid - EDGE)
    && (refuge === undefined || refuge(p));
  const reached = (p: Vec): boolean =>
    firstHit(solids, rider.x, rider.y, p.x, p.y, riderR - EDGE) === null
    || ridesTo(solids, ring, rider, p, riderR, fromSolid, stride, rideTicks, 1)
    || ridesTo(solids, ring, rider, p, riderR, fromSolid, stride, rideTicks, -1);
  return { reach, counts, reached };
}

/**
 * A second ride of the same check, for a card whose strike holds a harmless pause between two sets of marks
 * (D7, l.363: "a validated route during the harmless pivot"): true when the place `to` counts against
 * `shapes` by the measures of the way-out check and a knight at `from` reaches it in `seconds` at his plain
 * riding speed, round the solids as the check rides.
 * PICK (l.30, "The route must fit in the printed warning minus 0.30 s of read time", speaks of a warning; a
 * pause in a strike is none, and the marks that follow it were warned with the first through the whole
 * tell): no read time is taken off the seconds. To undo: take boss_reach_margin_s off them here.
 * `from` is the middle of the clear disk the first ride ended in, and he may stand anywhere in it; `to` is the
 * middle of the disk he must be in at the end. From the far side of the one into the near side of the other
 * is the distance between the two middles, so that is what he must be able to ride: the half disk the first
 * ride is given (rideOf, `reach`) is not given a second time.
 */
export function ridesOn(c: CardCtx, from: Vec, to: Vec, shapes: HazardShape[], seconds: number): boolean {
  const s = Math.max(0, seconds);
  const { counts, reached } = rideOf(c, from, c.ctx.ticks(s), s * c.kit.rideLs, shapes, undefined);
  return dist(to, from) <= s * c.kit.rideLs + EDGE && counts(to) && reached(to);
}

function wayOutOf(c: CardCtx, shapes: HazardShape[], tellS: number, refuge: ((p: Vec) => boolean) | undefined, places: Vec[]): LordWay | null {
  const { state, ctx, body } = c;
  const riderR = ctx.data.number('rider_body_radius_L');
  const stride = c.kit.rideLs / ctx.data.stepHz;
  let from: Vec = state.rider.pos;
  let rideTicks = ctx.ticks(Math.max(0, tellS - c.kit.reachMarginS));
  let ride = Math.max(0, tellS - c.kit.reachMarginS) * c.kit.rideLs;
  let clear: LordWay['clear'] = null;
  const riders = ctx.modules.rider;
  if (riders.shoveWay && !body.gone && dist(from, body.pos) < body.radius + riderR - EDGE) {
    const way = riders.shoveWay(state, ctx, body, from);
    if (way === null) return null;
    const ticks = Math.ceil(way.far / stride);
    rideTicks -= ticks;
    ride -= ticks * stride;
    if (rideTicks <= 0 || ride <= 0) return null;
    from = { x: way.at.x, y: way.at.y };
    clear = { at: { x: way.at.x, y: way.at.y }, ticks };
  }
  const rider = from;
  const { reach, counts, reached } = rideOf(c, rider, rideTicks, ride, shapes, refuge);
  if (counts(rider)) return { clear, place: { x: rider.x, y: rider.y } };
  for (const p of places) if (dist(p, rider) <= reach && counts(p) && reached(p)) return { clear, place: { x: p.x, y: p.y } };
  for (let i = 1; i <= WAY_OUT_RINGS; i++) {
    for (let j = 0; j < WAY_OUT_SPOKES; j++) {
      const p = along(rider, (TURN * j) / WAY_OUT_SPOKES, (reach * i) / WAY_OUT_RINGS);
      if (counts(p) && reached(p)) return { clear, place: { x: p.x, y: p.y } };
    }
  }
  return null;
}

/**
 * True when a knight steered straight at a place gets his pivot within `near` of it in so many ticks, a solid
 * in his way sliding him along its edge as it does on the field (the contract's moveRound, by his body's
 * radius) and the ring's wall holding him.
 * PICK (the boss agent's ride ends where a solid stops the knight dead; a knight steered at the very middle of
 * a round body is stopped so, and a player there turns aside): on a tick that gets him nowhere he steps
 * square to his line, to the side `turn` names, and steers at the place again from there. The check rides
 * once to each side. A knight the lord's body holds on the ring's wall gets nowhere by either step and has no
 * ride (tests/sim/boss/lords/way-out.test.ts, the pinned knight), as with the boss agent's on main.
 * A knight whose circle lies over the lord's body does not start this ride from there: wayOut starts it where
 * the shove's own way brings him clear (addendum 008, rule 3). Only with a rider's module that has no shoveWay
 * does the contract's moveRound put him clear in one step here, which is sooner than the soft shove does.
 */
function ridesTo(solids: readonly Solid[], ring: { x: number; y: number; r: number }, from: Vec, to: Vec, bodyR: number, near: number, stride: number, ticks: number, turn: 1 | -1): boolean {
  let x = from.x;
  let y = from.y;
  const most = ring.r - bodyR;
  const stepTo = (dx: number, dy: number): Vec | null => {
    const next = moveRound(solids, x, y, bodyR, dx, dy);
    const out = dist(next, ring);
    if (out > most && out > 0) {
      next.x = ring.x + ((next.x - ring.x) / out) * most;
      next.y = ring.y + ((next.y - ring.y) / out) * most;
    }
    // Held where he is, by a solid's face or in the corner of a solid and the wall: no step.
    if (!placeFree(solids, next.x, next.y, bodyR, -EDGE)) return null;
    if (dist(next, { x, y }) <= stride * HELD_SHARE) return null;
    return next;
  };
  for (let i = 0; ; i++) {
    const d = dist({ x, y }, to);
    if (d <= near) return true;
    if (i >= ticks) return false;
    const step = Math.min(stride, d);
    const ux = (to.x - x) / d;
    const uy = (to.y - y) / d;
    const next = stepTo(ux * step, uy * step) ?? stepTo(-uy * turn * stride, ux * turn * stride);
    if (next === null) return false;
    x = next.x;
    y = next.y;
  }
}

/**
 * The seconds of a card's tell now: "Add 0.20 s to every tell in the first pass through the Phase I loop,
 * including fallbacks ... Do not repeat the bonus after a gate or revive" (l.33).
 */
export function tellSOf(c: CardCtx, card: LordCard): number {
  const first = c.own.phase === 1 && c.own.loop === 0 && !c.own.plainTells;
  return card.tellS + (first ? c.kit.firstLoopExtraS : 0);
}

/** True when the marks a card has laid leave the rider a way out in its tell (l.30): a card's own try of a placement. */
export function answerable(c: CardCtx, card: LordCard): boolean {
  // A mark that is a preview yet ("shown as an outline only and cannot hurt yet", types.ts HazardMark.preview)
  // closes no floor: it is left out until its card clears the key.
  const shapes = laid(c).filter((h) => h.mark?.preview !== true).map((h) => h.shape);
  if (shapes.length === 0) return true;
  // "Recheck LR29 at the follow-up lock against the full current mark and revised rider position" (l.33): a
  // mark the card before left live counts with the card's own.
  const held = heldMarks(c).map((h) => h.shape);
  shapes.push(...held);
  if (wayOut(c, shapes, tellSOf(c, card), card.refuge ? (p) => card.refuge!(c, p) : undefined, card.places ? card.places(c) : [])) return true;
  // A card that names a second way out is asked for it where the first is not there.
  return card.orElse !== undefined && card.orElse(c, tellSOf(c, card), held);
}

/**
 * For a card: the lord's shield outside a break, on or off (`LordOwn.shielded`, the manager's ruling named
 * there). On, no hit deals and nothing targets him; off, he is hittable again. In a break or once victory is
 * locked the frame holds the body untargetable itself and this leaves it so.
 */
export function shield(c: CardCtx, on: boolean): void {
  c.own.shielded = on;
  if (c.own.step !== 'break' && c.own.step !== 'dying') c.body.targetable = !on;
}

/**
 * For a card: while it is on, the knight's health does not mend by time (the contract's R110,
 * `BossFight.regenHeld`, a presence: `true` or absent; the rider reads it in rider.regen through
 * isRegenHeld). The card that asks says on and off itself, tick by tick; the frame takes the key away
 * with the card at a gate and at the death (cancel) and at a Rise again (restLord), so that it never
 * outlives the wait that wrote it. Nothing of the knight is touched here.
 */
export function holdMend(c: CardCtx, on: boolean): void {
  if (on) c.fight.regenHeld = true;
  else delete c.fight.regenHeld;
}

/** "Take a harmless plain recovery" (l.30): the plain fallback's own recovery, with no tell and no strike before it. */
function plainRecovery(c: CardCtx, card: LordCard): void {
  const tick = c.state.clock.tick;
  c.own.fallback = true;
  c.own.step = 'recovery';
  c.own.from = tick;
  c.own.until = tick + c.ctx.ticks(card.recoveryS);
}

/** A tell starts: the aim locks on the rider and the card lays its marks (l.28, l.33). */
function startTell(c: CardCtx, card: LordCard, fallback: boolean): void {
  const { state, ctx, own, body } = c;
  const tick = state.clock.tick;
  const rider = state.rider.pos;
  if (dist(rider, body.pos) > 0) own.aim = atan2(rider.y - body.pos.y, rider.x - body.pos.x);
  else own.aim = own.face;
  own.face = own.aim;
  own.card = card.code;
  own.fallback = fallback;
  forget(own);
  // A card that lays no mark in its tell asks no way out (answerable): the way of the card before is not its.
  own.way = null;
  // A card's shield does not outlive its card.
  if (own.shielded) shield(c, false);
  if (card.fits && !card.fits(c)) {
    const plain = c.lord.cards[c.lord.section.fallback]!;
    if (card.code !== plain.code) return startTell(c, plain, true);
    // The plain fallback itself has no placement at this lock (W1 against the wall, O824): "If even the plain
    // fallback cannot be read safely, take a harmless plain recovery" (l.30). No mark is laid and no tell
    // is played for it.
    return plainRecovery(c, card);
  }
  const tellS = tellSOf(c, card);
  const tellTicks = ctx.ticks(tellS);
  own.strikeTicks = Math.max(1, card.tell(c, tick + tellTicks));
  // Room to answer (l.30): "If no path fits, use that phase's named plain fallback ... If even the plain
  // fallback cannot be read safely, take a harmless plain recovery".
  // PICK (l.30 "Try the card's legal placement, then mirror and nearest legal rotation"): a card whose aim is
  // the locked rider has one placement; the mirror and the rotation are a card's own to try in its tell.
  if (!answerable(c, card)) {
    endHazards(c);
    endNeutral(c);
    const plain = c.lord.cards[c.lord.section.fallback]!;
    if (heldMarks(c).length > 0) {
      // "If no safe layout exists, wait for the old area to expire, then try the plain fallback once" (l.33).
      own.card = plain.code;
      own.fallback = true;
      forget(own);
      own.step = 'wait';
      own.from = tick;
      own.until = Math.max(tick, ...own.held.map((m) => m.until));
      return;
    }
    if (card.code !== plain.code) return startTell(c, plain, true);
    return plainRecovery(c, card);
  }
  own.step = 'tell';
  own.from = tick;
  own.until = tick + tellTicks;
  // A card that hurts nobody lays no mark to say its tell (beats.ts says a mark's beats): the frame says it.
  if (card.cls === null) sayBeat(ctx, body, card.name, null, 'tell', own.until);
  card.told?.(c);
}

/** A slot begins: its card at once when it is ready, or a walk up first (l.40). */
function beginSlot(c: CardCtx): void {
  const { state, ctx, own, kit } = c;
  const card = c.lord.cards[slotsOf(c)[own.slot]!]!;
  own.card = card.code;
  own.fallback = false;
  if (card.ready(c)) return startTell(c, card, false);
  own.step = 'approach';
  own.from = state.clock.tick;
  own.until = state.clock.tick + ctx.ticks(kit.approachS);
}

function lastSlot(c: CardCtx): boolean {
  return c.own.slot === slotsOf(c).length - 1;
}

/** The step under way has run out: the next begins. */
function nextStep(c: CardCtx): void {
  const { state, ctx, fight, own, body, kit } = c;
  const tick = state.clock.tick;
  switch (own.step) {
    case 'approach':
      // "Approach at Walk up to 1.2 s if needed; when that fails use the named plain fallback and consume
      // that slot" (l.40).
      startTell(c, c.lord.cards[c.lord.section.fallback]!, true);
      return;
    case 'wait':
      // The old area has drained (noteLanded runs before this): the plain fallback, once.
      startTell(c, c.lord.cards[c.lord.section.fallback]!, true);
      return;
    case 'tell': {
      const card = cardNow(c);
      own.step = 'strike';
      own.from = tick;
      own.until = tick + own.strikeTicks;
      if (card && card.cls === null) sayBeat(ctx, body, card.name, null, 'strike');
      return;
    }
    case 'strike': {
      const card = cardNow(c)!;
      endHazards(c);
      card.after?.(c);
      // "Use open only on the loop's final slot, the named signature, or a card's explicit rider condition.
      // A signature in the final slot earns one window, not two" (l.40); a fallback that took a slot for want
      // of a path or of range opens only when that slot is the loop's last (l.30).
      // A phase's one-time entry card (slot -1) "follows its own recovery" (l.40): never open.
      const open = card.openS !== null && own.slot >= 0 && (lastSlot(c) || (!own.fallback && card.code === c.lord.section.signature));
      own.step = 'recovery';
      own.from = tick;
      own.until = tick + ctx.ticks(open ? card.openS! : card.recoveryS);
      // "'recovery' when the recovery starts" (contract 3, V1): once a card, after its strike; the harmless
      // recovery of a card that never told (l.30) says none.
      sayBeat(ctx, body, card.name, card.cls, 'recovery');
      if (open) setOpen(state, ctx, fight, true, own.until);
      return;
    }
    case 'recovery': {
      const card = cardNow(c);
      if (fight.open) setOpen(state, ctx, fight, false, tick);
      card?.done?.(c);
      // "Add the land's listed base rest or the post-call rest after recovery" (l.40); "If a group is alive
      // after a call card's recovery, replace that slot's neutral rest with the listed total post-call rest.
      // Only then can helpers start an attack" (l.41).
      const called = card !== null && card.call && c.lord.helpers !== null && own.helpers.length > 0;
      own.window = called;
      own.step = 'rest';
      own.from = tick;
      own.until = tick + ctx.ticks(called ? c.lord.helpers!.postCallRestS : kit.restS);
      return;
    }
    case 'rest': {
      closeWindow(c);
      own.card = '';
      forget(own);
      own.slot += 1;
      if (own.slot >= slotsOf(c).length) {
        own.slot = 0;
        own.loop += 1;
      }
      beginSlot(c);
      return;
    }
    case 'break':
      // "the next phase begins with a full tell" (l.38): its loop from its first slot.
      body.targetable = true;
      moment(ctx, body, 'breakEnds');
      own.loop = 0;
      {
        // "any phase-entry card is used once and does not stand in for the loop's last card" (l.40): it is
        // played once before the loop's first slot, at the place before it (slot -1), with a full tell, its
        // own plain recovery and the rest; the rest's end begins slot 0. A Rise again does not replay it
        // (l.43): lordRest goes to the same place with no card.
        const entry = c.lord.section.entry[own.phase - 1];
        if (entry) {
          own.slot = -1;
          startTell(c, c.lord.cards[entry]!, false);
          return;
        }
      }
      own.slot = 0;
      beginSlot(c);
      return;
    case 'dying':
      finish(c);
      return;
    default:
      return;
  }
}

/** The slack of a sum of strides against a whole step: of the arithmetic, no measure of the game. */
const MARCH_SLACK = 1e-9;

/**
 * The march (ENEMIES-lords.md l.838 to l.840, "March and stop"; SOUND.md D009, D026, D043, D061: "one sound on each
 * weight transfer"): the moment `step` of bossBeat at each weight transfer of a lord who marches. "each weight
 * transfer lasts the drawn step length divided by the lord's speed, so a planted foot never slides": the next
 * transfer begins when he has marched the step's length (`lord_march_step_L`) since the last began, whatever
 * his speed. Called on each tick he marches, with the length he went.
 * PICK (l.840 "K1 first weight transfer; K2 opposite transfer"; l.56 "K1 left heel takes weight"; the plan
 * names no instant of the first sound): a march says its first `step` on the first tick he moves (K1, the
 * heel takes the weight), so a march shorter than a step is heard once; a march is the ticks he moves without
 * a tick's stop between them. "Play K3 once on stopping": the stop says nothing (D009 names the transfers).
 * PICK (l.840 "Floating bodies shift weight through their vortex, cloth or wings instead of borrowing boot
 * contact"; D061 is the Pharaoh's vortex, a loop the data begins at `step`): a floating lord says `step` on
 * the same rule; the plan gives him no other.
 */
function march(c: CardCtx, moved: number): void {
  if (!(moved > 0)) return;
  const { ctx, body, own, kit } = c;
  const tick = c.state.clock.tick;
  if (own.marchTick !== tick - 1) {
    own.marched = 0;
    moment(ctx, body, 'step');
  } else if (own.marched >= kit.marchStepL - MARCH_SLACK) {
    // He had gone the step's whole length when this tick began: the next transfer begins with this tick, the
    // step's length over his speed after the last (30 ticks at Walk, not 29).
    own.marched = Math.max(0, own.marched - kit.marchStepL);
    moment(ctx, body, 'step');
  }
  own.marchTick = tick;
  own.marched += moved;
}

/** Walk at the rider (Walk, l.34), held inside the ring; he stops when his body meets the rider's. */
function walk(c: CardCtx): void {
  const { state, ctx, fight, body, kit } = c;
  const rider = state.rider.pos;
  const away = dist(rider, body.pos);
  const room = away - (body.radius + kit.riderBodyR);
  if (room <= 0) return;
  const stride = Math.min(room, (kit.walkLs * body.slowMult) / ctx.data.stepHz);
  body.pos.x += ((rider.x - body.pos.x) / away) * stride;
  body.pos.y += ((rider.y - body.pos.y) / away) * stride;
  holdInRing(fight, body);
}

/** Keep a body inside the ring's wall. */
export function holdInRing(fight: BossFight, body: Enemy): void {
  const ring = fight.ring!;
  const out = dist(body.pos, ring);
  const most = ring.r - body.radius;
  if (out > most && out > 0) {
    body.pos.x = ring.x + ((body.pos.x - ring.x) / out) * most;
    body.pos.y = ring.y + ((body.pos.y - ring.y) / out) * most;
  }
}

/**
 * The Freeze on a lord (l.40, LR67 and LR80): it "can hold locomotion, rest or recovery"; "Once a tell or
 * strike is committed" it "cannot pause, retarget or move the announced attack off its clock". The weapons
 * write the hold as stunUntil (and its length, the half time of a lord, is theirs); the frame reads it as the
 * two built bosses do. Gives true when this tick is held.
 */
function frozen(c: CardCtx): boolean {
  const { state, fight, own, body } = c;
  const tick = state.clock.tick;
  if (own.step === 'tell' || own.step === 'strike' || own.step === 'break' || own.step === 'dying') {
    own.unheld = Math.max(own.unheld, body.stunUntil);
    return false;
  }
  if (tick >= body.stunUntil || body.stunUntil <= own.unheld) return false;
  own.until += 1;
  own.from += 1;
  if (fight.open) fight.openUntil += 1;
  holdProps(c);
  return true;
}

/**
 * A held tick holds his standing solids with him. A prop laid with the field stands to a tick fixed at its
 * raise (standProp: the barrier's `until`), and the field takes a barrier off by itself at that tick, told
 * 'spent'; a recovery that a Freeze lengthens would then stand without the rows it stands behind ("the pikes
 * sink before the next tell", ENEMIES-lords.md l.89: they stand to the recovery's end; l.40: a Freeze "can
 * hold locomotion, rest or recovery"). So on every held tick the end of each such prop, and of its barrier
 * with the field, moves by the one tick his own clock moves (frozen, above), and the rows end as they end
 * unheld: taken off by him (SOLID_PROP_END, sinkProps) on the tick his recovery ends.
 *
 * PICK (ENEMIES-lords.md l.40, l.89; the contract's Barrier, types.ts: "`until`: the field takes it off in
 * step 15 of the first tick at or past this one", and the field has a door to raise and one to lower, none
 * to lengthen): the frame writes the `until` of the barrier it laid itself (owner 'boss', this body, the id
 * the raise gave), found in the state's list; it writes no other word of it and no barrier of another maker.
 * To undo: a door of the field that lengthens a barrier, called here in the place of the write.
 */
function holdProps(c: CardCtx): void {
  const { state, own, body } = c;
  for (const prop of own.props) {
    if (prop.barrier === undefined) continue;
    prop.until += 1;
    const standing = state.field.barriers?.find((b) => b.id === prop.barrier && b.owner === 'boss' && b.ownerId === body.id);
    if (standing !== undefined) standing.until += 1;
  }
}

// ---------------------------------------------------------------------------------------------------
// The helpers

/**
 * Contract 3 (V2: enemyBeat 'helperRemoved'; SOUND.md D006, l.1290: "A helper reaches 9.0 s after it emerged,
 * or a gate or revive resets the fight: it disappears, which is not a kill"): a called helper is taken off,
 * said once a helper, by the helper's own id and body, on the tick it goes.
 */
function saysRemoved(ctx: Ctx, helper: Enemy): void {
  ctx.emit({ type: 'enemyBeat', id: helper.id, body: helper.body, beat: 'helperRemoved' });
}

/**
 * The helpers go. `said`: each says its removal (saysRemoved).
 * PICK (SOUND.md D006, l.1290, names the helper's life and "a gate or revive"; D007, l.1291: at the final
 * blow "all hazards and helpers are cleared", in the row of the blow's own sound): at a gate each helper says
 * it, at the final blow none does. A Rise again takes no helper off (l.43: "keep phase, health and
 * helpers"). To undo: `true` where `lock` cancels.
 */
function removeHelpers(c: CardCtx, said: boolean): void {
  const { state, ctx, own } = c;
  for (const h of own.helpers) {
    const e = enemyById(state, h.id);
    if (!e || e.gone) continue;
    if (said) saysRemoved(ctx, e);
    // "disappearance on a reset is not a kill" (l.41).
    ctx.modules.enemies.remove(state, ctx, e.id, 'faded');
    departs(state, e, false, null);
  }
  own.helpers = [];
  own.window = false;
  own.reserved = -1;
}

/** The helpers' window shuts: "no reservation crosses the next lord tell" (l.41). */
function closeWindow(c: CardCtx): void {
  const { state, own } = c;
  if (!own.window && own.reserved < 0) return;
  own.window = false;
  own.reserved = -1;
  if (own.helpers.length === 0) return;
  // Asked once a shut, after the enemies' move of the tick (the loop's step 6: enemies.move, then boss.move).
  const told = c.ctx.modules.enemies.toldBlows?.(state, c.ctx) ?? [];
  for (const h of own.helpers) {
    const e = enemyById(state, h.id);
    if (!e || e.gone) continue;
    holdHelper(c, e);
    // A helper's own tell or strike that still stands ends with the window.
    cutHelper(c, e, told);
  }
}

/** Each tick: a helper that died or whose life ran out leaves the list; in the window one is let go. */
function tendHelpers(c: CardCtx): void {
  const { state, ctx, own, kit } = c;
  // A helper's child is a helper of this fight (l.41, "include any helper subspawn"; ENEMIES-behaviours.md
  // l.699): the lord takes it into his list on his first step after its birth, so that it is held, removed
  // and counted as the helpers he called.
  // PICK (l.41 names the rules of "helpers" and none apart for a child: "Remove at lord_helper_lifetime_s =
  // 9.0 s after emergence", "Outside that window helpers never attack, deal contact damage"): the child's
  // life runs from its own emergence (Enemy.spawnTick), it deals no contact damage and it is held as a
  // called helper is; it stands behind the called helpers in the order of the reservation. As the data
  // stands no helper of a lord bears a child. To undo: this loop.
  for (const e of state.enemies) {
    if (e.form !== 'helper' || e.gone || own.helpers.some((h) => h.id === e.id)) continue;
    own.helpers.push({ id: e.id, born: e.spawnTick });
    e.contact = false;
    holdHelper(c, e);
  }
  if (own.helpers.length === 0) return;
  const tick = state.clock.tick;
  const life = ctx.ticks(kit.helperLifeS);
  const still: { id: number; born: number }[] = [];
  for (const h of own.helpers) {
    const e = enemyById(state, h.id);
    if (!e || e.gone) continue;
    // "Remove at lord_helper_lifetime_s = 9.0 s after emergence" (l.41).
    if (tick >= h.born + life) {
      saysRemoved(ctx, e);
      ctx.modules.enemies.remove(state, ctx, e.id, 'faded');
      departs(state, e, false, null);
      continue;
    }
    still.push(h);
  }
  own.helpers = still;
  if (own.reserved >= 0 && !still.some((h) => h.id === own.reserved)) own.reserved = -1;
  // "Reserve one helper at a time through its full regular tell, strike and recovery" (l.41): in the window
  // the first-born living helper is let go (its hold ends on this tick; a weapon's stun on it stands); the
  // others stay held back and pace.
  // PICK (l.41 "Eligible helpers check range, cooldown and the rider's safe route before starting"): those
  // checks are the regular card's own, in the enemies' module; the frame gives the reservation to the
  // first-born and does not pass it on while that helper lives.
  if (own.window && own.reserved < 0 && still.length > 0 && tick >= own.landedAt + ctx.ticks(kit.hitGraceS)) {
    const first = enemyById(state, still[0]!.id)!;
    own.reserved = first.id;
    first.holdAttackUntil = tick;
    first.harmlessUntil = tick;
    // Contract 3 (V3): the lords' moment, a helper let go to attack.
    moment(ctx, c.body, 'helperReleased');
  }
}

// ---------------------------------------------------------------------------------------------------
// The gates and the death

/** Every tell, strike, helper and prop of his ends (l.38, l.43). `helpersSay`: see removeHelpers. */
function cancel(c: CardCtx, helpersSay: boolean): void {
  const { state, ctx, fight, own, body } = c;
  endHazards(c);
  // "clear all enemy hazards" (l.43): any hazard his helpers left stands down with them.
  for (const h of state.hazards) if (h.owner === 'boss' || own.helpers.some((x) => x.id === h.ownerId)) h.phase = 'spent';
  removeHelpers(c, helpersSay);
  own.held = [];
  endNeutral(c);
  sinkProps(c, () => true);
  forget(own);
  own.card = '';
  own.fallback = false;
  // A card's hold on the knight's mending goes with its card ("at every end of the fight", the lead's mail
  // of Dec 4, 2026, 12:24 PM MT; holdMend).
  holdMend(c, false);
  if (fight.open) setOpen(state, ctx, fight, false, state.clock.tick);
  body.vel.x = 0;
  body.vel.y = 0;
}

function gate(c: CardCtx): void {
  const { state, ctx, own, body, kit } = c;
  const tick = state.clock.tick;
  cancel(c, true);
  own.phase += 1;
  own.plainTells = true;
  own.step = 'break';
  own.from = tick;
  own.until = tick + ctx.ticks(kit.breakS);
  own.breakFrom = { x: body.pos.x, y: body.pos.y };
  // "During lord_phase_break_s = 2.0 s the lord is unhittable and harmless" (l.38).
  body.targetable = false;
  // "cancel every ... old-phase damage over time on the lord" (l.38; BUILD-57, question 4, in Brandon's
  // place: "Bleed and Burn end on the lord at each gate"). The two stand in the weapons' own status bag, so
  // the weapons end them (the contract's R111, WeaponsModule.endDots; absent = nothing ends). Called here,
  // inside the hit that reached the gate and after he is no target, so that what the weapons lay on a body
  // that is no target (nothing, by their own rule) is not of the old phase either.
  // PICK (l.38 names the gate; l.43's lines of the death and of a Rise again name no damage over time; said
  // to the weapons' builder on Dec 4, 2026, 12:24 PM MT): called at a gate, and not at the death or at a Rise
  // again. A second caller stands beside it: lordResumed, at a take-up (row O158; the lead's pr279 (a) of
  // Dec 13, 2026, 3:39 AM MT: YES, on his ruling ld219 (D5)). To undo: the same line in `die` and in
  // `restLord`.
  ctx.modules.weapons.endDots?.(state, ctx, body.id);
  owe(state, ctx, own, { type: 'lordPhase', tick, fight: c.fight.fight, card: c.fight.card, phase: own.phase });
  moment(ctx, body, 'gateReached');
}

function lock(c: CardCtx, weapon: DataId | null): void {
  const { state, ctx, own, body, kit } = c;
  const tick = state.clock.tick;
  // "On reaching zero in the final phase, lock victory immediately, clear all enemy hazards and helpers, stop
  // damage globally" (l.43).
  cancel(c, false);
  body.hp = 0;
  body.targetable = false;
  own.step = 'dying';
  own.from = tick;
  own.until = tick + ctx.ticks(kit.deathS);
  own.killer = weapon;
  state.stats.bossKillTicks.push(tick);
  // Row O3526 (the lead's ct141 of Dec 12, 2026, 11:38 PM MT: "The lords frame may call the cards atClear in
  // lock, on the tick a lords victory locks, as a second caller beside beginClear"; game-plan/ENEMIES-lords.md
  // l.43: "On final victory,
  // cancel any offered hand"; game-plan/GAME-PLAN-exact-rules.md F4: "discard any pending entitlements"): the
  // hands owed are dropped here, inside the killing hit, by the cards' own word (the contract's
  // CardsModule.atClear: "The cards empty xp.handQueue in it and do nothing else"; absent = nothing is
  // dropped), and no level earned is taken back. The field's beginClear calls the same word at Clear, the tick
  // his death ends, and finds the queue as this call left it. No other caller is opened by that word (its
  // term 5): not a gate, not a middle boss's kill. To undo: take the one line out; the hands owed then wait
  // through his death behind row O3515's door and are dropped at Clear.
  ctx.modules.cards.atClear?.(state, ctx);
  owe(state, ctx, own, { type: 'lordKilled', tick, fight: c.fight.fight, card: c.fight.card, land: own.land, mount: c.lord.section.mount, opensLand: c.lord.section.opensLand });
  moment(ctx, body, 'victoryLocked');
}

/** The death's end (l.43): the ring breaks into gems, the fight pays once, the level is cleared. */
function finish(c: CardCtx): void {
  const { state, ctx, fight, own, body, kit } = c;
  const n = ctx.data.number;
  fight.stage = 'dead';
  state.fightsDone.push(fight.fight);
  if (fight.last) state.clock.held = 'cleared';
  // "The fight pays its experience once when the ring breaks into gems" (l.43; BALANCE.md l.367, l.948).
  ctx.modules.cards.gainXp(state, ctx, kit.payoutLevels * ctx.modules.cards.xpForNextLevel(state, ctx), 'boss');
  // "Gold a boss or lord drops at death" (BALANCE.md l.1006). No chest (l.43).
  ctx.modules.field.place(state, ctx, { kind: 'coin', pos: { ...body.pos }, gold: n('boss_gold_pile'), line: 'boss_gold_pile' });
  // As the last boss of a level (src/sim/boss/index.ts, die): the body is taken off and its kill counted
  // here, not by enemies.kill, whose words allow a chest.
  body.gone = true;
  state.stats.kills += 1;
  const minute = state.clock.minute;
  while (state.stats.killsByMinute.length <= minute) state.stats.killsByMinute.push(0);
  state.stats.killsByMinute[minute]! += 1;
  departs(state, body, true, own.killer);
  ctx.emit({ type: 'enemyKilled', id: body.id, body: body.body, form: body.form, weapon: own.killer, credit: true, pos: { ...body.pos } });
  // "the ring breaks into gems" (l.43): the lords' moment, and contract 3's end of a ring (V9), which the fight's
  // frame sends once at every end of a ring (events.ts: "The fight's frame sends it").
  moment(ctx, body, 'ringBreaks');
  ctx.emit({ type: 'ringFell', fight: fight.fight });
  ctx.emit({ type: 'bossKilled', fight: fight.fight, card: fight.card, last: fight.last });
  ctx.checkpoint('bossDeath');
}

// ---------------------------------------------------------------------------------------------------
// The take-up from the store (O158)

/**
 * The contract's door `resumed` for a lord's fight (src/sim/contract/modules.ts, Resumable: "a ride taken up
 * from the store lays its field anew"; the loop's `resumeRide` calls it once for a take-up from the store, in
 * the order of MODULE_NAMES, so the rider, the field, the weapons, the enemies and the director have laid
 * theirs anew before it). The plan (GAME-PLAN-exact-rules.md l.125, H4): "On resuming live play, replay its
 * full warning and start the same boss at full health and the opening phase, not its recorded tell or old
 * helper positions. Do not run field clearing or pay warning loot a second time. ... A cleared boss does not
 * restart." The row O158 (work/INTEGRATION.md), clause 3: "the fight is made anew at its full warning with the
 * boss at full health and the opening phase"; clause 5, the lords: "their helpers, marks and calling cards go
 * with the fight; none of an old helper's places is kept."
 *
 * MY READING of the row's clause 3 (the lords' builder's, Dec 12, 2026; the contract builder, 7:00 PM MT: "MY
 * READING of the row, not a ruling"): a lord's fight is played by this frame alone (index.ts), so the frame
 * makes a lord's fight anew, as the built bosses' frame makes theirs.
 *
 * WHAT IT DOES. The same body, with its id, stands at the entry gate of a ring drawn anew, unlocked, on the
 * knight where he stands; it is at full health, no target, in phase I, no card, no slot spent; the warning
 * runs whole from this tick; the level clock is held as in a warning. Every mark of his, danger and neutral,
 * every hazard of the fight, every helper, every prop and the card's memory go, and the fight's lasting
 * memory (`keep`) with them. The warning is said again (`bossWarning`) and his entrance ('lordEnters'). It
 * asks no checkpoint, moves no tick and draws from no stream: the same save taken up twice gives the same
 * state.
 *
 * PICKS, each to undo by its own line:
 * - (H4, "A cleared boss does not restart") A lord whose victory is locked (the step 'dying') or whose ring
 *   has broken (the stage 'dead') is left as saved: his death plays on to its own tick.
 * - (H4, "Do not run field clearing ... a second time") The clearing stands as saved: a fight whose field was
 *   cleared clears none again (`cleared` and both `clearAt` stay); a fight saved in its warning before the
 *   clearing clears once, at the clearing's own place in the warning replayed.
 * - (clause 5, "none of an old helper's places is kept") Each living helper is taken off by the enemies'
 *   module as a silent removal: no beat of a helper removed and no departure, since no rule of a fight ended
 *   it. The props sink without their moment and the marks end without their beat for the same reason: these
 *   are no ends of a card, the fight they stood in is no more.
 * - (D5, the lead's ruling ld219 of Dec 12, 2026, 11:25 PM MT, the keeper's row O3533: "a lord started anew
 *   at a take-up carries NO status of the old fight") He carries what his body is born with in lordWarning:
 *   an empty bag, no slow, no hold, nothing shown (LORD_TAKE_UP_DROPS_STATUS, below). With the switch off, as
 *   before the ruling: Bleed and Burn end on him as at a gate (l.38, "old-phase damage over time on the
 *   lord"; the weapons' endDots; absent = nothing ends), a Freeze written before the take-up is not held in
 *   the fight made anew (`unheld` is the weapons' `stunUntil` as saved), and the rest of the bag is kept.
 * - (D4, the lead's ld219) `open` is written false with no event said: see the line.
 * - What is owed to CONTRACT 3 (`owed`, seam.ts) stays as saved: it was earned.
 * - No elite is withdrawn again (lordWarning's one call stands behind the save), and the lock of the ring
 *   writes its tick in the stats' bossStartTicks once more, as each lock does.
 */
/**
 * The switch of D5 (the keeper's row O3533; see lordResumed): a lord made anew at a take-up carries no status
 * of the old fight. False: the take-up as it stood before the ruling.
 */
export const LORD_TAKE_UP_DROPS_STATUS: boolean = true;

export function lordResumed(state: State, ctx: Ctx): void {
  const fight = state.boss;
  if (!isLordFight(fight) || fight.stage === 'dead') return;
  const body = enemyById(state, fight.enemyId);
  if (!body || body.gone) return;
  const c = ctxOf(state, ctx, fight, body);
  const { own: was, kit } = c;
  if (was.step === 'dying') return;
  const tick = state.clock.tick;

  // "their helpers, marks and calling cards go with the fight" (the row, clause 5). Every hazard the boss
  // owns is his: the marks of his card, danger and neutral, and the marks held over. A helper's own hazard is
  // an enemy's, and the enemies' door has run before this one (the row, clause 2: "its strike in progress ...
  // dropped"; clause 1, the bed's guard: "no hazard of an enemy ... stands").
  for (const h of state.hazards) if (h.owner === 'boss') h.phase = 'spent';
  for (const e of [...state.enemies]) if (e.form === 'helper' && !e.gone) ctx.modules.enemies.remove(state, ctx, e.id, 'silent');
  for (const prop of was.props) if (prop.barrier !== undefined) ctx.modules.field.lower?.(state, ctx, prop.barrier, SOLID_PROP_END);
  holdMend(c, false);
  ctx.modules.weapons.endDots?.(state, ctx, body.id);
  // D5 (the lead's ruling ld219 of Dec 12, 2026, 11:25 PM MT, on H4, GAME-PLAN-exact-rules.md l.125: "a lord
  // started anew at a take-up carries NO status of the old fight ... A slow, a chill, a burn or a freeze of
  // the fight that is made anew is not kept, and a burn would bite a lord the rule sets at full health").
  // BEFORE THE RULING the take-up ended his Bleed and his Burn alone (endDots, above) and kept the rest: a
  // Chill, a Rot, a Shock and a slow ran on through the warning replayed, the hold of a Freeze stood on the
  // body, and he showed every one of them, a Bleed and a Burn ended too (MEASURED Dec 12, 2026,
  // tests/sim/boss/lords/resumed-status.test.ts: 112 red of 136).
  // PICK (the plan names no status at a take-up; the ruling names the end and not the hand): the frame lays
  // the four fields as it lays them at his birth in lordWarning (status {}, slowMult 1, stunUntil 0, nothing
  // shown), on the body it owns. The bag is the weapons' own by the contract (types.ts, Enemy.status), and
  // their one door on it, endDots, ends a Bleed and a Burn and nothing else; this door runs outside every
  // step, so no loop of theirs stands over the bag. A word of the weapons that empties a body's bag would be
  // the other road, the contract builder's and the weapons builder's to lay: then it is called here.
  // What the knight carries is not touched. To undo: LORD_TAKE_UP_DROPS_STATUS false.
  if (LORD_TAKE_UP_DROPS_STATUS) {
    body.status = {};
    body.slowMult = 1;
    body.stunUntil = 0;
    delete body.shown;
  }

  // "replay its full warning" (H4): as lordWarning lays it, on the body that stands.
  state.clock.held = 'warning';
  const ring = { x: state.rider.pos.x, y: state.rider.pos.y, r: kit.ringR, locked: false, gate: gateAngle() };
  const pos = along(ring, gateAngle(), kit.ringR - kit.bodyR);
  body.pos.x = pos.x;
  body.pos.y = pos.y;
  body.prev.x = pos.x;
  body.prev.y = pos.y;
  body.vel.x = 0;
  body.vel.y = 0;
  // "start the same boss at full health" (H4), harmless and no target before the ring locks.
  body.hp = body.maxHp;
  body.targetable = false;
  const own: LordOwn = {
    kind: 'lord',
    land: was.land,
    clearAt: was.cleared ? was.clearAt : tick + ctx.ticks(kit.clearAtS),
    cleared: was.cleared,
    enteredAt: tick,
    phase: 1,
    step: 'warning',
    from: tick,
    until: tick + ctx.ticks(kit.warningS),
    slot: 0,
    loop: 0,
    card: '',
    fallback: false,
    strikeTicks: 0,
    plainTells: false,
    aim: atan2(ring.y - pos.y, ring.x - pos.x),
    face: atan2(ring.y - pos.y, ring.x - pos.x),
    hazards: [],
    held: [],
    landedAt: -1,
    propsCleared: -1,
    propsClearedOnWay: 0,
    marchTick: -1,
    marched: 0,
    shielded: false,
    helpers: [],
    window: false,
    reserved: -1,
    breakFrom: { x: pos.x, y: pos.y },
    mem: {},
    unheld: body.stunUntil,
    killer: null,
    marks: [],
    props: [],
    owed: was.owed,
    way: null,
  };
  fight.own = own;
  fight.stage = 'warning';
  fight.warningUntil = own.until;
  fight.clearAt = own.clearAt;
  fight.ring = ring;
  // PICK (D4 of floor reader 7's second reading; the lead's ld219 of Dec 12, 2026, 11:25 PM MT: "YES as
  // built, no false is owed"): a fight saved while he stood open is made anew shut, and no `bossOpen` false
  // is said for it. H4 (GAME-PLAN-exact-rules.md l.125) starts the same boss anew, "not its recorded tell":
  // the stretch of open belonged to the fight that is no more, and the plan names no event of a take-up.
  // Inside a live fight the event is said at each change (setOpen); this line goes past it on purpose.
  fight.open = false;
  fight.openUntil = 0;
  showsFight(state, ctx);
  ctx.emit({ type: 'bossWarning', fight: fight.fight, card: fight.card, role: LORD_ROLE });
  moment(ctx, body, 'lordEnters');
}

// ---------------------------------------------------------------------------------------------------
// The module's three steps for a lord

/** Step 6 for a lord's fight; at its end the fight says its phase, its role and its pose (contract 3, seam.ts `shows`). */
export function lordMove(state: State, ctx: Ctx): void {
  const was = stoodMarks(state, ctx);
  moveLord(state, ctx);
  saysMarks(state, ctx, was, false);
  showsFight(state, ctx);
}

/**
 * What the fight says of itself outside its bag, written wherever the frame has moved it: at the warning and
 * at the end of each of the module's three steps for a lord. After the frame's own words (seam.ts shows) the
 * lord writes his (Lord.shown).
 */
function showsFight(state: State, ctx: Ctx): void {
  const fight = state.boss;
  if (!isLordFight(fight)) return;
  shows(ctx.data, fight);
  const body = enemyById(state, fight.enemyId);
  if (body && !body.gone) showsAct(lordOwn(fight), body);
  const lord = lordOf(ctx, lordOwn(fight).land);
  if (!lord.shown) return;
  if (body) lord.shown(ctxOf(state, ctx, fight, body));
}

/** The state a step says in Enemy.act (contract 3, E15: 'move' is "no attack"). */
const ACT_STATE: Record<LordStep, EnemyAct['state']> = {
  warning: 'move',
  approach: 'move',
  tell: 'tell',
  strike: 'strike',
  recovery: 'recover',
  rest: 'move',
  wait: 'move',
  break: 'move',
  dying: 'move',
};

/**
 * Contract 3 (E15; kit/REQUESTS.md R7; the bodies builder's ask, the lead's mails of Dec 5, 2026, 9:15 and
 * 10:05 AM MT: "body.act = {state, since, until, card, dir} as the boss modules showFight has it"): what the
 * lord's card does now, on his body, for the scene's item. `since` is the first tick of the step now running
 * and `until` the tick it ends, the bag's own, which a Freeze that holds the step has already moved on
 * (frozen); `dir` is the aim locked at his last tell.
 * PICK (the contract's E15 has four states and a lord nine steps; src/sim/boss/index.ts, showFight, "'move' in
 * every other", with that phase's own `since` and `until`): a card's tell, strike and recovery say 'tell',
 * 'strike' and 'recover' with the card's code, the word his hazards carry (lay, Hazard.own.card); every other
 * step says 'move' with no card, and its two ticks are that step's, so that an entrance, a rest, a break and
 * the death can be drawn by their share played. To undo: this function and its one call.
 */
function showsAct(own: LordOwn, body: Enemy): void {
  const state = ACT_STATE[own.step];
  const dir = unitOf(own.aim);
  // The sum with nought makes a plain zero of either zero (a minus zero is hashed as zero).
  body.act = { state, since: own.from, until: own.until, card: state === 'move' ? '' : own.card, dir: { x: dir.x + 0, y: dir.y + 0 } };
}

/** The lord's marks as they stand now, for the beats (beats.ts): none where no lord fights. */
function stoodMarks(state: State, ctx: Ctx): StoodMark[] {
  const fight = state.boss;
  if (!isLordFight(fight)) return [];
  const own = lordOwn(fight);
  const cards = lordOf(ctx, own.land).cards;
  return marksOf(state, own.hazards, own.card, own.cast, own.held, (code) => cards[code]?.name ?? code);
}

/** After a step of the module for a lord: the beats of his marks and their ends, by what changed in the step. */
function saysMarks(state: State, ctx: Ctx, was: StoodMark[], cancelled: boolean): void {
  const fight = state.boss;
  if (!isLordFight(fight)) return;
  const body = enemyById(state, fight.enemyId);
  if (!body) return;
  sayMarks(state, ctx, body, was, stoodMarks(state, ctx), cancelled);
}

function moveLord(state: State, ctx: Ctx): void {
  const fight = state.boss;
  if (!isLordFight(fight) || fight.stage === 'dead') return;
  const body = enemyById(state, fight.enemyId);
  if (!body || body.gone) return;
  const c = ctxOf(state, ctx, fight, body);
  const { own, kit } = c;
  const tick = state.clock.tick;
  body.prev.x = body.pos.x;
  body.prev.y = body.pos.y;

  if (fight.stage === 'warning') {
    // The ring is drawn faint, centred on the moving rider (l.27); he marches in from the gate to his stand.
    const ring = fight.ring!;
    ring.x = state.rider.pos.x;
    ring.y = state.rider.pos.y;
    if (!own.cleared && tick >= own.clearAt) {
      own.cleared = true;
      clearField(state, ctx, body.id);
    }
    const share = Math.min(1, (tick - own.enteredAt) / Math.max(1, fight.warningUntil - own.enteredAt));
    // PICK (l.26 "appears harmless at the entry gate", l.27 "a visible, harmless gate-side offset up to 4 L
    // from locked center"; Vane's march keys l.56, "K3 is a harmless stop"): through the entrance he marches
    // at an even pace from the gate down the gate line, and stands that offset from the ring's middle when
    // the ring locks.
    const away = kit.ringR - kit.bodyR + (kit.standL - (kit.ringR - kit.bodyR)) * share;
    const at = along(ring, gateAngle(), away);
    // The march in (l.840): the length he goes down the gate line of the ring, which itself rides with the
    // rider; the rider's own riding is no step of his.
    const before = Math.min(1, Math.max(0, tick - 1 - own.enteredAt) / Math.max(1, fight.warningUntil - own.enteredAt));
    body.pos.x = at.x;
    body.pos.y = at.y;
    march(c, Math.abs(kit.ringR - kit.bodyR - kit.standL) * (share - before));
    // Addendum 009, rule 6: "If a prop outside the wall can stand in the lord's way at his gate or on his walk
    // in, it goes as the props of rule 2 go, when his walk needs it."
    // CAN ONE: yes. His walk in is a placing along the gate line of the faint ring, which nothing stops, and
    // the faint ring rides with the rider until it locks: a prop his body comes to early in the walk may stand
    // whole outside the outer edge of the ring that locks three seconds on, and rule 2 leaves it standing.
    // PICK (the rule gives "when his walk needs it" and no measure of the need): a solid prop of which any
    // part lies under his body on the walk in goes at that tick, wherever the ring locks afterwards. Not on
    // the tick of the lock: there he stands inside the ring and the lock's own clearing counts it (rule 8).
    if (LORD_RING_CLEARS_PROPS && tick < fight.warningUntil) own.propsClearedOnWay += clearSolids(state, ctx, body.pos.x, body.pos.y, body.radius).length;
    if (tick >= fight.warningUntil) {
      // "close the Arena ring and open with the first move's full warning. There is no entry hit" (l.26).
      ring.locked = true;
      // Addendum 009, rule 2: "At the tick of the lock, every solid prop of which any part lies inside the
      // outer edge of the locked ring stops blocking every body". Before the first card's tell is asked its
      // way out, so that "the way-out check, the placing of a card's shapes and every body's path count such a
      // prop as not there" from this tick.
      if (LORD_RING_CLEARS_PROPS) own.propsCleared = clearSolids(state, ctx, ring.x, ring.y, kit.ringR + kit.bandL).length;
      ctx.emit({ type: 'ringLocked', fight: fight.fight, role: LORD_ROLE });
      fight.stage = 'fight';
      state.clock.held = 'fight';
      state.stats.bossStartTicks.push(tick);
      body.targetable = true;
      body.prev.x = body.pos.x;
      body.prev.y = body.pos.y;
      own.slot = 0;
      own.loop = 0;
      beginSlot(c);
    }
    body.vel.x = (body.pos.x - body.prev.x) * ctx.data.stepHz;
    body.vel.y = (body.pos.y - body.prev.y) * ctx.data.stepHz;
    return;
  }

  noteLanded(c);
  tendHelpers(c);
  // The hold is read before the lord tends (row O3672): a held tick moves the end of his step on by one
  // (frozen), and what a lord pins to that end must be pinned to the end as it stands after the hold (the
  // Queen's copies, queen.ts, tend: "a copy stands to its card's recovery's end"; the contract's
  // BossFigure: "`since` and `until` its first tick and the tick it ends"). Tended first, her copies said a
  // tick one short on every held tick of her recovery. On a tick that is not held the order changes
  // nothing: frozen then writes `unheld` alone, which no tend reads.
  const held = frozen(c);
  c.lord.tend?.(c);
  if (held) {
    body.vel.x = 0;
    body.vel.y = 0;
    return;
  }
  if (tick >= own.until) nextStep(c);
  if (body.gone) return;

  switch (own.step) {
    case 'approach': {
      const card = cardNow(c)!;
      if (card.ready(c)) startTell(c, card, false);
      else {
        walk(c);
        march(c, dist(body.pos, body.prev));
      }
      break;
    }
    case 'tell':
      cardNow(c)?.tend?.(c);
      break;
    case 'strike': {
      const card = cardNow(c)!;
      card.strike(c, tick - own.from, own.strikeTicks);
      card.tend?.(c);
      break;
    }
    case 'break': {
      // PICK (Vane's Fight order, l.54 "Reset in the gate-side half"; l.38 gives the break no motion): through
      // the break he goes at an even pace from where the gate caught him to his stand toward the gate.
      // A lord whose Fight order names no reset stands through the break where the gate caught him (the
      // Baron "sinks him to his hips; he rises", l.211).
      if (!c.lord.section.resets) break;
      const share = Math.min(1, (tick - own.from + 1) / Math.max(1, own.until - own.from));
      const stand = standOf(fight, kit);
      body.pos.x = own.breakFrom.x + (stand.x - own.breakFrom.x) * share;
      body.pos.y = own.breakFrom.y + (stand.y - own.breakFrom.y) * share;
      march(c, dist(body.pos, body.prev));
      break;
    }
    default:
      break;
  }
  body.vel.x = (body.pos.x - body.prev.x) * ctx.data.stepHz;
  body.vel.y = (body.pos.y - body.prev.y) * ctx.data.stepHz;
}

/**
 * The event of a hit that lowered the lord's health: what he lost, an opening's bonus in it. The request's two
 * marks go with it (src/sim/contract/modules.ts, EnemyHit: "whoever lands the hit (enemies.damage,
 * boss.damage) copies it to the event enemyHit"): `smite` where Smite acted on the hit (contract 2) and
 * `shockSpent` where it spent a Shock that stood on the body (contract 3A2). Each key is absent when it is
 * not true, as the contract has it ("Absent when no Shock was spent: never false"). And `source` (contract 3,
 * H13; EnemyHit.weapon: a hit no weapon of the rider dealt "says `source: 'enemy'` ... the event enemyHit then
 * carries `source: 'enemy'` too"): copied where the request says it, absent otherwise. And `from` (R113; the
 * contract's README, "The place a foe's blow came from": "on a hit that says `source: 'enemy'` alone ... a
 * place of the event's own, never the request's object. Absent when the hit has no place of its own, and on
 * every hit whose source is not an enemy, whatever its request holds"): a foe's blow that names its place has
 * it copied into a place of the event's own; the knight's hit says none, so no event of his moves.
 * And `kind` (T51; events.ts, enemyHit; game-plan/SOUND.md l.166 "no sound for a tick of damage"): the
 * request's own word on the event only where it says 'status', absent on every blow, by the contract's one
 * reading (hits.ts, hitKindTold).
 */
function emitHit(ctx: Ctx, enemy: Enemy, hit: EnemyHit, dealt: number): void {
  if (dealt <= 0) return;
  ctx.emit({
    type: 'enemyHit', id: enemy.id, weapon: hit.weapon, amount: dealt, crit: hit.crit, pos: { x: enemy.pos.x, y: enemy.pos.y },
    ...(hit.smite === true ? { smite: true } : {}),
    ...(hit.shockSpent === true ? { shockSpent: true as const } : {}),
    ...(hit.source === 'enemy' ? { source: 'enemy' as const } : {}),
    ...(hit.source === 'enemy' && hit.from !== undefined ? { from: { x: hit.from.x, y: hit.from.y } } : {}),
    ...hitKindTold(hit),
  });
}

/**
 * The word the field's keg hits by (src/sim/field/index.ts, the Powder Keg: `weapon: PICKUP.keg`), held to the
 * contract's kinds of pickups by its type (types.ts, PICKUP_KINDS).
 */
const KEG: PickupKind = 'keg';

/** A weapon's hit on the lord's body. */
export function lordDamage(state: State, ctx: Ctx, enemy: Enemy, hit: EnemyHit): EnemyHitResult {
  const was = stoodMarks(state, ctx);
  const result = damageLord(state, ctx, enemy, hit);
  // A gate or the death came by this hit: the fight says so on this tick, and his marks say their end.
  saysMarks(state, ctx, was, false);
  showsFight(state, ctx);
  return result;
}

function damageLord(state: State, ctx: Ctx, enemy: Enemy, hit: EnemyHit): EnemyHitResult {
  const fight = state.boss;
  if (!isLordFight(fight) || enemy.id !== fight.enemyId) return { dealt: 0, killed: false };
  if (enemy.gone || enemy.hp <= 0 || hit.amount <= 0 || fight.stage !== 'fight') return { dealt: 0, killed: false };
  const c = ctxOf(state, ctx, fight, enemy);
  const { own, kit } = c;
  // Unhittable in the entrance, in a break and once victory is locked (l.26, l.38, l.43), and behind a card's
  // own shield (`LordOwn.shielded`: "as in a phase break, unhittable", the manager's ruling named there).
  if (own.step === 'warning' || own.step === 'break' || own.step === 'dying' || own.shielded) return { dealt: 0, killed: false };
  // "Open ... takes open_bonus_lord ... Apply the bonus to every weapon's damage resolving inside the window"
  // (l.40). The Powder Keg is a pickup and no weapon: "No crit, opening, Shock or Smite" (BALANCE-build.md
  // l.124; the lead's ruling ld178a of Dec 10, 2026: "the Kegs hit (weapon keg) takes no openings bonus on
  // any class").
  const bonus = fight.open && hit.weapon !== KEG ? kit.openBonus : 0;
  // "No refill or bypass. Stop damage at the gate and discard excess" (l.38).
  const floor = gateHealth(enemy.maxHp, own.phase, kit.phases);
  const dealt = Math.min(enemy.hp - floor, hit.amount * (1 + bonus));
  enemy.hp -= dealt;
  emitHit(ctx, enemy, hit, dealt);
  if (enemy.hp > floor) return { dealt, killed: false };
  enemy.hp = floor;
  if (own.phase < kit.phases) {
    gate(c);
    return { dealt, killed: false };
  }
  lock(c, hit.weapon);
  return { dealt, killed: true };
}

/**
 * For the rider, at a Rise again (l.43; exact-rules J10): "keep phase, health and helpers. Clear every attack
 * in flight and its mark ... and pose the lord harmlessly at rest for 2.0 s ... Resume the current loop from
 * its first slot and a full warning, without replaying one-time phase entry cards". No first-pass hold after
 * it (l.33).
 */
export function lordRest(state: State, ctx: Ctx, seconds: number): void {
  const was = stoodMarks(state, ctx);
  restLord(state, ctx, seconds);
  // "Clear every attack in flight and its mark" (l.43): each mark says its end, none as a hit (beats.ts, the pick).
  saysMarks(state, ctx, was, true);
  showsFight(state, ctx);
}

function restLord(state: State, ctx: Ctx, seconds: number): void {
  const fight = state.boss;
  if (!isLordFight(fight) || fight.stage !== 'fight') return;
  const body = enemyById(state, fight.enemyId);
  if (!body || body.gone) return;
  const c = ctxOf(state, ctx, fight, body);
  const { own } = c;
  if (own.step === 'break' || own.step === 'dying') return;
  const tick = state.clock.tick;
  endHazards(c);
  for (const h of state.hazards) if (h.owner === 'boss') h.phase = 'spent';
  closeWindow(c);
  own.held = [];
  endNeutral(c);
  sinkProps(c, () => true);
  forget(own);
  // "Clear every attack in flight and its mark" (l.43): a card's shield goes with its card, and he is hittable in the rest.
  if (own.shielded) shield(c, false);
  // And a card's hold on the knight's mending (holdMend): "taken away ... at a Rise again" (the lead's mail
  // of Dec 4, 2026, 12:24 PM MT), by this call and not a tick later.
  holdMend(c, false);
  if (fight.open) setOpen(state, ctx, fight, false, tick);
  own.step = 'rest';
  own.from = tick;
  own.until = tick + ctx.ticks(seconds);
  // The place before the loop's first: the rest's end begins the slot after it.
  own.slot = -1;
  own.card = '';
  own.fallback = false;
  own.plainTells = true;
  body.vel.x = 0;
  body.vel.y = 0;
}
