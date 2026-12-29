// The Skylord (game-plan/ENEMIES-bosses.md, section 2.4, l.417 to l.471): a boss that flies. Its kit cards:
// S1 Swoop, S2 Block Drop, S3 Rookery Call and, on the stronger form, S4 Cross Swoop.
//
// The loop (l.425): Block Drop, the flight to the ring wall for a new block (in place of the rest), Swoop,
// perch, Rookery Call, rest, Swoop, perch, opening. The stronger form adds Cross Swoop and its perch after
// the second Swoop's perch.
//
// Every number is read by its name from src/data/ (the settings `skylord.*`, the kit cards S1 to S4, the
// plan's words by the data's view of them, and what a card's field holds without a measure of its own by
// the data's view of the kit cards' numbers, kitNumber).
//
// The land's own kit (ENEMIES-bosses.md l.750, "Kit overrides the card lists"): where the land's Skylord card
// names a roll (`<body>.roll_len_L`, `.roll_s`, `.roll_width_L`: the Great Roc's column drum,
// LA4-scorched-wastes.md l.123, l.128, l.131) the block of S2 rolls on after it landed (`drop.roll`,
// `rollOn`). It is the role's, not a signature's (the lead's word to SIGNS A, Dec 3, 2026, 4:25 AM MT).
//
// WAITS FOR THE CONTRACT (asked of the mapper Dec 3, 2026; CONTRACT 3 carries no height):
// - A boss in the air. Today the body carries `targetable` alone: it is false while the Skylord is out of the
//   view (the Swoop's wind-up, l.433) and true otherwise (l.421 "It can be hit whenever it is on screen").
//   Where it is (on the ground, in the air, out of the view) stands in this role's bag as `air`, for the
//   scene's shadow, until the contract carries a height.
// ON CONTRACT 3:
// - The fallen block as a solid (l.444): a barrier of the field (field.raise of CONTRACT 3), from the tick
//   it lies to the tick it crumbles away, taken off where a signature shatters or takes it. The blocks stand
//   in this role's bag too (`blocks`: where, how wide, until when, the barrier's id).
// - For the block's picture (the scene's; no rule reads them): the first tick a lane ended at a block
//   (`Block.lanedAt`), and every block that went off the floor with the tick and the kind of its end (the
//   bag's `gone`: `shattered`, `spent`, `taken`).
// - The second lane of the Cross Swoop as a preview (l.465, `mark_state` = `preview`). Its hazard stands in
//   the phase `tell` from the first moment; it says the contract's `mark.preview` (H7) until its fill starts,
//   and `mark_state` in its own bag beside it.
// - Every dive's lane (the Swoop's, both of the Cross Swoop) carries the contract's printed footprint
//   (`Hazard.mark`, H7: kind `stampede`, the whole lane, from the tick its tell began), whole through its
//   strike; the hazard's shape is what hurts on the tick (`laneMark`).
// - The hold of its helpers (`Enemy.holdAttackUntil`, E7 (c)): written while the land's signature says its
//   card lets no helper begin an attack (SkylordSeams.quiet; `hush`), on nobody else and at no other time.
import { TAU } from '../../core/math';
import { bossCards, bossHelperCap, kitCard, kitCardDurationS, kitCardNumber, kitNumber, proseNumber } from '../../data/index';
import { addHazard, enemyById, firstHit, wholeOf } from '../contract/index';
import type { BarrierWhat, BossFight, Bounds, BoxShape, Ctx, DamageClass, Enemy, HazardMark, Shape, SimData, State, Tick, Vec } from '../contract/index';
import { beats, beatsOwn } from './beat';
import { sayChain, sayKeyedBeat, sayMoment } from './beats';
import type { BeatSeams, BeatsOwn, Ground } from './beat';
import { rad } from './kit';
import { atan2 } from '../../core/math';
import { angleTo, chord, dist, held, holdInRing, inBounds, laneBox, laneTold, layOwn, leadingBand, ownOf, ownShape, rolledPart, setOpen, spendButLying, spend, stepBody, stepToward, strongerForm, tellSeconds, unitOf, stamped } from './role';
import { addPart, cueTicks, entryKeyBegins, fadePart, fallBegins, isTick, keepEntryMarks, sayFall, seamsOf, tellEntryMarks } from './role';
import type { Frame, LaneLine, LoopOwn, Role, RoleKit, Signature } from './role';
import { committedOf } from './role';

/** The key of fight.own this role keeps its state under. */
export const SKYLORD_KEY = 'skylord';

/** The land's regular the Skylord calls (l.421 "the land's Fliers"), by the roster's word for its behaviour. */
const HELPER_BEHAVIOUR = 'Flier';

// The moments of the Skylord that no attack's beat carries (beats.ts, sayMoment), each named here once by
// its cue of the plan's sound list; each is said for a body the data keys it to, for no other.
/** The Battlement Gargoyle's block falls toward its ring. */
const BLOCK_FALL = 'B543';
/** The rest after a Block Drop: the Battlement Gargoyle tears a new block free; the Hollowmoon Owl strips a new log free. */
const NEW_BLOCK = 'B544';
const NEW_LOG = 'B642';
/** The flight of the stronger form's body, a loop: the Battlement Gargoyle's four wings, the Seraph's eight. */
const FOUR_WINGS = 'B045';
const EIGHT_WINGS = 'B391';
/** The Great Roc's scream on its entry (LA4). */
const ENTRY_SCREAM = 'B179';
/** The Great Roc's drum rolls along its lane after it lands (LA4). */
const DRUM_ROLL = 'B182';
/** The Death's-Head Moth's eye-spots blink (LA7), the stronger form's. */
const EYES = 'B319';
/** The Death's-Head Moth's dry squeak on its entry (LA7), both forms'. */
const SQUEAK = 'B315';

/**
 * The Death's-Head Moth's eye-spots blink (game-plan/sound/cues.tsv, moth_eyes_blink: "Dread form look, not
 * S4: wherever the plain form flashes its eye-spots (Entry key 3, the held pose of the S2 tell, the S3
 * tell, Lost in the Dust key 3)"): the stronger form's alone (nothing is said for the plain form), and said
 * for no body the data does not key the cue to. The moment is named here, at ONE place of the folder: the role calls it on the tells' ticks
 * and on the entry's key, and the land's signature (skylord-la7.ts, Lost in the Dust) calls it on its own
 * key's tick, which stands in that file.
 * PICK (LA7-gloaming-glade.md l.132, the Dust Ball's tell, "held, ball raised, eye-spots flashing", its
 * last pose, names no tick the held pose begins on): the blink begins its own cue's length before the
 * tell ends, so that it ends as the held pose does; on the tell's first tick where the tell is shorter.
 * PICK (l.133, the Rookery Call's tell, "it raises the forewings straight up, hindwings open, eye-spots
 * blazing", names no tick of that pose; the cue's row says "the S3 tell"): the tick that tell begins.
 */
export function skylordBlink(ctx: Ctx, fight: BossFight, body: Enemy): void {
  // The two forms are one body of the data, so the form is asked of the bag (`strong`), not of the pairing.
  if (skylordOwn(fight).strong) sayMoment(ctx, body, EYES);
}

export type SkylordAttack = 'drop' | 'swoop' | 'call' | 'cross';

export type SkylordPhase =
  /** The tick before its first attack: the entry has ended. */
  | 'start'
  | 'tell'
  | 'strike'
  /** After a dive: on the ground at the lane's far end, open (l.427). */
  | 'perch'
  /** The Rookery Call's recovery. */
  | 'recovery'
  /** After a Block Drop: the flight to the ring wall for a new block, in place of the rest (l.425). */
  | 'flight'
  | 'rest'
  /** After the loop's last attack: the flight to the middle of the ring, where it lands (l.427). */
  | 'toMiddle'
  | 'opening'
  /** A beat or a stand of the land's signature (beat.ts). */
  | 'beat';

interface Card {
  /** The attack's name on its card. */
  name: string;
  class: DamageClass;
  tellS: number;
}

export interface SkylordKit extends RoleKit {
  ringR: number;
  /** The land's rest between two attacks and the opening at the loop's end. */
  restS: number;
  openingS: number;
  /** Its flight, in L a second (Run, l.421). */
  flyLs: number;
  /** The perch after a dive: how long, and how far inside the ring wall (card S1, Recovery). */
  perchS: number;
  insideL: number;
  helperCap: number;
  swoop: Card & { wideL: number; paceLs: number; leadingL: number };
  drop: Card & {
    radiusL: number; strikeS: number; flightS: number; blockLifeS: number; blockR: number;
    /**
     * The land's own S2 where its block rolls on after it landed (ENEMIES-bosses.md l.750 "Great Roc S2 drum
     * rolls 3 L after landing"; LA4-scorched-wastes.md l.123, l.128): how far, in how long, how wide the lane
     * is, and the class of the rolling drum. Null in a land whose Skylord's card names no roll.
     */
    roll: { class: DamageClass; lenL: number; s: number; wideL: number } | null;
    /**
     * The land's own S2 whose block is longer than it is across (ENEMIES-bosses.md l.716 "Hollowmoon Owl S2
     * block 2 L long"; LA2-blackwood-weald.md l.108 "`owl.drop.obstacle_length_L` = 2.0; kit life and width
     * stay"): how long. Null in a land whose Skylord's card names no length: the block is round.
     */
    logL: number | null;
  };
  call: Card & { strikeS: number; recoveryS: number; radiusL: number; bandL: number; fliers: number };
  cross: Card & { wideL: number; turn: number };
}

const cache = new WeakMap<SimData, Map<number, SkylordKit>>();

/** One of the land's Skylord card's own settings, by the end of its name (`<skylord>.roll_s`); null when the card names none. */
function ofLandCardOrNull(data: SimData, land: number, ending: string): number | null {
  const card = (bossCards[`LA${land}`] ?? []).find((c) => c.role === 'Skylord');
  const name = card?.settings.find((s) => s.endsWith(ending));
  return name === undefined ? null : data.number(name);
}

/** The roll of the land's block (the kit's `drop.roll`): the three names of the land's card, or none of it. */
function rollOf(data: SimData, land: number): SkylordKit['drop']['roll'] {
  const lenL = ofLandCardOrNull(data, land, '.roll_len_L');
  const s = ofLandCardOrNull(data, land, '.roll_s');
  const wideL = ofLandCardOrNull(data, land, '.roll_width_L');
  if (lenL === null || s === null || wideL === null) return null;
  // The land card's row of S2 (LA4-scorched-wastes.md l.123): "rolling drum travel pose along the attached
  // 3.0 L lane over 0.6 s (Hit)".
  return { class: 'Hit', lenL, s, wideL };
}

/** The Skylord's kit in a land (the rest between attacks is the land's: boss_rest_by_land_s). */
export function skylordKit(data: SimData, land: number): SkylordKit {
  let byLand = cache.get(data);
  if (!byLand) {
    byLand = new Map();
    cache.set(data, byLand);
  }
  const kept = byLand.get(land);
  if (kept) return kept;
  const rest = data.numbers('boss_rest_by_land_s')[land - 1];
  if (rest === undefined) throw new Error(`boss_rest_by_land_s holds no rest for land ${land}`);
  const wideL = kitCardNumber('S1', 'Tell', 'wide_L');
  const kit: SkylordKit = {
    entryS: proseNumber('boss_entry_s'),
    bodyR: data.number('enemy_boss_body_radius_L'),
    hurtR: data.number('enemy_boss_hurt_radius_L'),
    openBonus: data.number('open_bonus_boss'),
    ringR: data.number('boss_arena_radius_L'),
    restS: rest,
    openingS: data.number('boss_opening_s'),
    flyLs: data.number('speed_run') * data.number('knight_ride_speed_L_s'),
    perchS: kitCardNumber('S1', 'Recovery', 'time_s'),
    // "standing 1 L inside the wall at the lane's far end" (l.435).
    insideL: kitNumber('S1', 'Recovery', 'inside_L'),
    helperCap: bossHelperCap('Skylord'),
    swoop: {
      name: kitCard('S1').name,
      // Card S1, Strike (l.434): "The body hurts (the lane's leading 1.8 L). Heavy."
      class: 'Heavy',
      tellS: data.number('skylord.swoop.tell_s'),
      wideL,
      paceLs: data.number('skylord.swoop.pace_L_per_s'),
      // "The body hurts (the lane's leading 1.8 L)" (l.434).
      leadingL: kitNumber('S1', 'Strike', 'leading_L'),
    },
    drop: {
      name: kitCard('S2').name,
      // Card S2, Strike (l.444): "the block lands. Heavy."
      class: 'Heavy',
      tellS: data.number('skylord.drop.tell_s'),
      radiusL: kitCardNumber('S2', 'Tell', 'radius_L'),
      strikeS: kitCardDurationS('S2', 'Strike'),
      flightS: kitCardNumber('S2', 'Recovery', 'time_s'),
      blockLifeS: data.number('skylord.block_life_s'),
      // "a solid obstacle 1 L across" (l.444); half of it.
      blockR: kitNumber('S2', 'Strike', 'across_L') / 2,
      roll: rollOf(data, land),
      logL: ofLandCardOrNull(data, land, '.drop.obstacle_length_L'),
    },
    call: {
      name: kitCard('S3').name,
      // Card S3, Strike (l.455): "inside it the knight takes a Graze and is not moved".
      class: 'Graze',
      tellS: data.number('skylord.call.tell_s'),
      strikeS: kitCardDurationS('S3', 'Strike'),
      recoveryS: kitCardDurationS('S3', 'Recovery'),
      radiusL: kitCardNumber('S3', 'Strike', 'to_L'),
      // The shared rule of l.157: "Travelling bands are 0.6 L thick unless the card says otherwise".
      bandL: proseNumber('travelling_band_thick_L'),
      // "Up to three Fliers enter at the edges" (l.455).
      fliers: kitNumber('S3', 'Strike', 'count'),
    },
    cross: {
      name: kitCard('S4').name,
      // Card S4, Strike (l.467): "Heavy each."
      class: 'Heavy',
      tellS: data.number('skylord.cross.tell_s'),
      wideL: kitCardNumber('S4', 'Tell', 'wide_L'),
      turn: rad(data.number('skylord.cross.angle_deg')),
    },
  };
  byLand.set(land, kit);
  return kit;
}

/** A lane from ring wall to ring wall: its two ends on the wall and its length. */
export type Lane = { x0: number; y0: number; x1: number; y1: number; length: number };

/**
 * A fallen block (l.444): its number in the fight, where it lies, its radius and the tick it crumbles away.
 * A land's block that is longer than it is across (the kit's `drop.logL`) says `hx`, `hy` too: from its middle
 * to the middle of one of its round ends. A round block says neither. `solid` is the field's id of the
 * barrier that makes it a solid (field.raise of CONTRACT 3); absent where the field has no such call.
 * `lanedAt` is the first tick a lane ended at it (`holdBlock`); absent while none has.
 */
export type Block = { id: number; x: number; y: number; r: number; until: Tick; hx?: number; hy?: number; solid?: number; part?: number; lanedAt?: Tick };

/**
 * How a fallen block went off the floor, for its picture: `shattered`, a dive ended against it
 * (SkylordSeams.crashed; LA1-borderland-keep.md l.122 "It crashes into it, the block shatters") or a weapon
 * broke it (SkylordSeams.struck, `breaks`; LA6-ashen-citadel.md l.107 "The cracked slab breaks"); `spent`,
 * its life ran out (l.444 "for 6.0 s"); `taken`, its signature took it off the floor before an attack
 * (SkylordSeams.before, `take`).
 */
export type BlockEnd = 'shattered' | 'spent' | 'taken';

/**
 * A block that is off the floor, as the bag keeps it for the scene (`SkylordOwn.gone`): its number, where it
 * lay and how wide (`hx`, `hy` of a long block), the first tick a lane ended at it (`lanedAt`, absent where
 * none did), the tick it went (`at`) and how (`ended`).
 */
export type GoneBlock = { id: number; x: number; y: number; r: number; hx?: number; hy?: number; lanedAt?: Tick; at: Tick; ended: BlockEnd };

/**
 * The word of a fallen block's body, as a part of the Skylord (role.ts, partName): the target a signature
 * asks for a block a weapon may hit (SkylordSeams.landed, `target`; LA6-ashen-citadel.md l.107).
 */
export const BLOCK_PART = 'block';

/** T49: the contract's word for the barrier a fallen block is (types.ts, BARRIER_WHATS). */
const BLOCK_WHAT: BarrierWhat = 'block';

/**
 * A block stands as a solid of the field to its `until` (l.444 "a solid obstacle ... solid to the knight and
 * to helpers on the ground; Fliers pass over it. The way-out check counts it as solid"): a barrier, which
 * blocks and never hurts and stops no shot. Whoever it lands on passes it until he is once clear of it (the
 * barrier's `passUntilClear`): kit/addenda/008, no body is pinned and a role shoves nobody.
 * It says what it is in the ask (T49, src/sim/contract/types.ts, BARRIER_WHATS: "'block', the Skylord's
 * fallen block (ENEMIES-bosses.md l.444)"): the field copies the word onto the barrier and tells it at the
 * barrier's end. A block laid again (`holdBlock`) says it again.
 */
function raiseBlock(state: State, ctx: Ctx, body: Enemy, block: Block, until: Tick = block.until): void {
  const shape = block.hx === undefined || block.hy === undefined
    ? { kind: 'circle' as const, x: block.x, y: block.y, r: block.r }
    : { kind: 'capsule' as const, x: block.x, y: block.y, hx: block.hx, hy: block.hy, r: block.r };
  const id = ctx.modules.field.raise?.(state, ctx, { shape, until, owner: 'boss', ownerId: body.id, passUntilClear: true, what: BLOCK_WHAT });
  if (id === undefined) delete block.solid;
  else block.solid = id;
}

/**
 * The blocks of the bag that stay; the solid of each that goes is taken off the field, and its target with
 * it. Each that goes is written to the bag's `gone` on this tick, with how it ended, for its picture (the
 * floors' ask of Dec 5, 2026, 5:20 AM MT, by the lead's ruling 4 of 5:15 AM MT on WALLS 10).
 * PICK (ENEMIES-bosses.md l.444 "stays where it fell as a solid obstacle 1 L across for 6.0 s" and
 * LA1-borderland-keep.md l.122 "the block shatters" name no time a block's end is shown): `gone` keeps every
 * block that went for the fight's length, in the order they went, so the scene reads the tick of each end at
 * whatever pace it draws and no time of the art's is typed here. To undo: drop the entries older than the
 * time the art names.
 */
function keepBlocks(state: State, ctx: Ctx, own: { blocks: Block[]; gone?: GoneBlock[] }, stays: (block: Block) => boolean, ended: BlockEnd): void {
  if (own.blocks.every(stays)) return;
  for (const block of own.blocks) {
    if (stays(block)) continue;
    const went: GoneBlock = { id: block.id, x: block.x, y: block.y, r: block.r, at: state.clock.tick, ended };
    if (block.hx !== undefined && block.hy !== undefined) {
      went.hx = block.hx;
      went.hy = block.hy;
    }
    if (block.lanedAt !== undefined) went.lanedAt = block.lanedAt;
    (own.gone ??= []).push(went);
    // T49 (types.ts, BARRIER_ENDS: "'shattered': its owner had it taken off and says it broke"): a block that
    // shattered says so at the lowering.
    // PICK (LA6-ashen-citadel.md l.107 "The cracked slab breaks" names no word of the barrier's end, and the
    // contract's sentence names the dive of LA1-borderland-keep.md l.122 alone): a block a weapon broke is
    // told as shattered too, as the bag's `gone` says it (BlockEnd). To undo: say the word for a crash alone.
    // PICK (ENEMIES-bosses.md l.444 "for 6.0 s" names no word of the end's telling): of a block whose time
    // is over and of one its signature took the role says no word, and the field tells the end as lowered:
    // the role takes the block's solid off in its own step of the tick, before the field's step 15 would
    // tell it spent, and a block a lane ends at lies past its barrier's first `until`. To undo: leave a
    // block whose barrier's `until` has come to the field's step.
    if (block.solid !== undefined) ctx.modules.field.lower?.(state, ctx, block.solid, ended === 'shattered' ? 'shattered' : undefined);
    // Its target goes with it, with no kill and no reward.
    const part = block.part === undefined ? undefined : enemyById(state, block.part);
    if (part) fadePart(state, ctx, part);
  }
  own.blocks = own.blocks.filter(stays);
}

/**
 * A block a lane ends at lies until that dive has ended (SkylordSeams.lane): its solid with it. The field
 * alone writes a barrier, so the block's solid is taken off and laid again to the dive's end; the block's own
 * `until` stands, and a block whose lane is given up crumbles as it would have (`keepBlocks`).
 * The block keeps the first tick a lane ended at it (`lanedAt`), for its picture (LA1-borderland-keep.md
 * l.121 "a Swoop lane drawn through a fallen block ends at the block"): written once, at that lane's lock,
 * and it stands though the lane is given up (a Rise again).
 * O3497 (R181: types.ts, BARRIER_ENDS, "'moved': where NOTHING ENDED: the owner takes the solid off because
 * the thing goes on, raised again by its owner in that tick to stand longer or in another place (a block a
 * lane ends at ...)"): the taking off says moved, so that no end of the block is shown; the bag names none
 * gone. To undo: say no word, and the field tells it lowered as before.
 */
function holdBlock(state: State, ctx: Ctx, body: Enemy, own: { blocks: Block[] }, id: number, until: Tick): void {
  const block = id < 0 ? undefined : own.blocks.find((b) => b.id === id);
  if (!block) return;
  if (block.lanedAt === undefined) block.lanedAt = state.clock.tick;
  if (block.until >= until) return;
  if (block.solid !== undefined) ctx.modules.field.lower?.(state, ctx, block.solid, 'moved');
  raiseBlock(state, ctx, body, block, until);
}

/**
 * The ground a block covers: a circle, or the long block from round end to round end.
 * PICK (LA2-blackwood-weald.md l.108 "`owl.drop.obstacle_length_L` = 2.0; kit life and width stay" names a
 * length and a width and no corners): the long block's ends are round, half its width in radius, and its
 * whole length from end to end is the land's; the contract's shapes hold no box.
 */
export function blockShape(block: Block): Shape {
  if (block.hx === undefined || block.hy === undefined) return { kind: 'circle', x: block.x, y: block.y, r: block.r };
  return { kind: 'capsule', x0: block.x - block.hx + 0, y0: block.y - block.hy + 0, x1: block.x + block.hx + 0, y1: block.y + block.hy + 0, r: block.r };
}

/** How far a place is from a block's middle: from its middle point, or from the middle line of a long block. */
export function blockDist(block: Block, p: Vec): number {
  const hx = block.hx ?? 0;
  const hy = block.hy ?? 0;
  const len2 = hx * hx + hy * hy;
  const dx = p.x - block.x;
  const dy = p.y - block.y;
  const s = len2 > 0 ? Math.min(1, Math.max(-1, (dx * hx + dy * hy) / len2)) : 0;
  return Math.sqrt((dx - hx * s) * (dx - hx * s) + (dy - hy * s) * (dy - hy * s));
}

/**
 * From a long block's middle to the middle of one of its round ends, for a block dropped along a way; null
 * for a round block.
 * PICK (LA2-blackwood-weald.md l.108 "owl levels log, eyes under it; feet pull bark to breast" names no way
 * the log lies): it is carried level across the breast, so it lies across the way the Skylord flies to above
 * the rider, from where it is at the lock to the locked spot.
 */
function layOf(logL: number | null, r: number, aim: number): { hx: number; hy: number } | null {
  const half = logL === null ? 0 : logL / 2 - r;
  if (!(half > 0)) return null;
  const u = unitOf(aim);
  return { hx: -u.y * half + 0, hy: u.x * half + 0 };
}

/**
 * The roll of a land's block (the kit's `drop.roll`), from the lock of its Block Drop: the hazard of its lane,
 * the way from where the block lands to where it halts, and the ticks it rolls between; -1 for both until the
 * block has landed.
 */
export type Roll = { hazard: number; x0: number; y0: number; x1: number; y1: number; from: Tick; until: Tick };

/**
 * The moments of the Skylord a land's signature may take (role.ts, Signature). Each is optional; without it
 * the kit is played plain.
 */
export interface SkylordSeams extends BeatSeams {
  /**
   * Asked on every tick but in the walk in, a strike, an opening and a stand: an answer staggers it. Its
   * marks that are not yet live are cleared, it comes to the ground at `at` (where it is, when left out),
   * stands open `openS`, and takes the loop up after what was broken off.
   */
  staggers?(state: State, ctx: Ctx, fight: BossFight, body: Enemy): { openS: number; at?: Vec } | null;
  /**
   * A Block Drop's block has landed. `lifeS` is its life in place of the kit's (nothing: no block lies);
   * `lines` are marks the role lays as its own ground, a tell and then live, if there is a way out of them.
   * `target` has the role lay a body a weapon reaches on the block's middle, a circle of that radius, a
   * part of the Skylord named BLOCK_PART: a hit on it is asked of `struck` with this block; it goes with
   * the block (when it crumbles, breaks or is taken) and with the Skylord, with no kill and no reward
   * (LA6-ashen-citadel.md l.107 "The cracked slab breaks after 3 hits from the rider's weapons").
   */
  landed?(state: State, ctx: Ctx, fight: BossFight, body: Enemy, block: Block): { lifeS?: number; lines?: Ground; target?: { radiusL: number } } | null;
  /**
   * A weapon's hit on a fallen block (`body` is the Skylord's); a tick of a status the weapon laid is none
   * and is not told (BUILD-57 point 4). `breaks`: the role takes the block off the
   * floor. `openS` not null: the Skylord drops where it hovers and stands open that long, its marks that are
   * not yet live cleared; a dive under way is flown out first.
   * A weapon reaches a block only where `landed` named it a `target`: it is then a part of the Skylord
   * named BLOCK_PART, and the frame asks this seam for a hit on that part.
   */
  struck?(state: State, ctx: Ctx, fight: BossFight, body: Enemy, block: Block, dealt: number): { breaks: boolean; openS: number | null } | null;
  /**
   * Asked at the moment an attack's tell would start, before its marks lock. `{ openS, at }`: it lands at
   * `at`, open, and then that attack starts with its full tell, not asked again. `{ take }`: the block of
   * that number is taken off the floor and the attack starts.
   */
  before?(state: State, ctx: Ctx, fight: BossFight, body: Enemy, attack: SkylordAttack): { openS: number; at: Vec } | { take: number } | null;
  /**
   * The lane of a dive in place of the kit's line through the rider (`dive` 2 is the second of a Cross
   * Swoop). Asked before `lane` cuts it.
   */
  laneOf?(state: State, ctx: Ctx, fight: BossFight, body: Enemy, attack: 'swoop' | 'cross', dive: 1 | 2): Lane | null;
  /**
   * A dive's lane locks (a Swoop's; each lane of a Cross Swoop), before its way-out check. The answer is how
   * far along the lane from its start the dive runs and the number of the fallen block it ends at; null for
   * the kit's lane from wall to wall. The role draws the mark that far and no farther, checks the way out on
   * that mark, and lets the block lie until the dive has ended, whatever its time.
   */
  lane?(state: State, ctx: Ctx, fight: BossFight, lane: Lane, wide: number): { length: number; block: number } | null;
  /**
   * A dive has ended at the block its lane was cut at: where the body lies and for how long it lies open, in
   * the perch's place. The role takes the block off the floor.
   */
  crashed?(state: State, ctx: Ctx, fight: BossFight, body: Enemy, lane: Lane, block: Block): { at: Vec; openS: number };
  /**
   * Asked last on every tick of the role's move, a held tick too: true while the land's card lets no helper
   * of the fight begin an attack (LA3-blighted-mire.md l.96 "They never take part in the Feeding Reach beat
   * and may not attack during it"; l.116 "no Plague Mosquito attack tells or other attacks may overlap
   * it"). The role then writes the contract's hold on every living helper (`Enemy.holdAttackUntil`), to the
   * tick after the helpers' next step, tick for tick: a helper begins no card while the answer stands, and
   * "a card under way goes on" (the contract's words), so a signature answers true early enough for a card
   * told before to be over. The hold ends of itself with the answer: the role takes none off, and leaves a
   * hold that stands longer (a beat's grace, the frame's) as it is. False, or no seam: nobody is held.
   */
  quiet?(state: State, ctx: Ctx, fight: BossFight, body: Enemy): boolean;
}

const NO_LANE: Lane = { x0: 0, y0: 0, x1: 0, y1: 0, length: 0 };

/**
 * One tick ahead: the order of a step, no number of the game (src/sim/loop/sim.ts: in a tick enemies.move
 * runs before boss.move). A hold this role writes on a helper in boss.move of a tick is asked at the
 * helper's next step, the enemies' of the tick after, as `tick < holdAttackUntil`: so a hold that is to
 * stand at that step names the tick after it (AHEAD twice), as the Warlord's does (warlord.ts, AHEAD).
 */
const AHEAD = 1;

export type SkylordOwn = LoopOwn & BeatsOwn & {
  phase: SkylordPhase;
  /** A SkylordAttack, the name of a signature's beat under way, or ''. */
  attack: string;
  /** True from a stand its signature put before an attack to that attack's tell (SkylordSeams.before). */
  asked: boolean;
  /** True in a fight of the stronger form: the loop has the Cross Swoop. */
  strong: boolean;
  /** Where it is: on the ground, in the air over the ring, or out of the view (no weapon reaches it). */
  air: 'ground' | 'air' | 'out';
  /** The id of the hazard of the attack under way; -1 when none. */
  hazard: number;
  /** A Cross Swoop: the id of the second lane's hazard while it is a preview; -1 when none. */
  preview: number;
  /** A Cross Swoop: which of its dives is under way, from 1; 0 in every other attack. */
  dive: number;
  /** The lane of the dive under way, and the second lane of a Cross Swoop. */
  lane: Lane;
  second: Lane;
  /** Where it flies in this phase. */
  goal: { x: number; y: number };
  /** Rookery Call: the entry marks on the ring wall, locked with the tell. */
  marks: { x: number; y: number }[];
  /** The fallen blocks, and how many have fallen in this fight (the next one's number). */
  blocks: Block[];
  fallen: number;
  /**
   * The blocks of this fight that are off the floor, in the order they went, each with the tick and the
   * kind of its end (`keepBlocks`); absent while none has gone. For the scene alone: no rule reads it.
   */
  gone?: GoneBlock[];
  /** The roll of the block of the Block Drop under way, or of the one that rolls now; null: none. */
  roll: Roll | null;
  /** How the long block of the Block Drop under way, or of the last one, lies (`Block.hx`, `hy`); null: round. */
  lay: { hx: number; hy: number } | null;
  /**
   * The number of the fallen block the lane under way ends at, and the second lane of a Cross Swoop; -1 for a
   * lane from wall to wall. Only a land's signature cuts a lane (SkylordSeams.lane).
   */
  stop: number;
  secondStop: number;
  /** True through a perch that is a crash against a block (SkylordSeams.crashed). */
  crashed: boolean;
};

export function skylordOwn(fight: BossFight): SkylordOwn {
  return ownOf<SkylordOwn>(fight, SKYLORD_KEY);
}

/** The attacks of a loop, in order (l.425). */
function orderOf(own: SkylordOwn): SkylordAttack[] {
  return own.strong ? ['drop', 'swoop', 'call', 'swoop', 'cross'] : ['drop', 'swoop', 'call', 'swoop'];
}

/**
 * The lane as it is told and as the way-out check asks it: as wide as the card says, from wall to wall, or
 * to the fallen block it is cut at: the card's rectangle (role.ts, laneTold: the contract's box, the keeper's
 * row O783), which reaches the lane's two ends and no farther; the same rectangle rides in the mark
 * (`laneMark`).
 */
function laneShape(lane: Lane, wide: number): BoxShape {
  return laneTold(lane, wide);
}

/**
 * The printed footprint of a dive's lane (contract 3, H7; the lead's word of Dec 3, 2026, 8:16 AM MT): the
 * whole lane, from its start to its far end, from the tick its tell began. It stands whole through the
 * strike, while the hazard's shape is the leading part that hurts and travels (`act`): ENEMIES-animation.md
 * l.113 "the lane behind it is cleared" is the scene's to draw, and it reads the lane and its way here, what
 * hurts in Hazard.shape, and the herd's back as that shape's middle along the way less its radius.
 */
function laneMark(lane: Lane, wide: number, from: Tick): HazardMark {
  // The card's rectangle, a box for the paint (BUILD-36 1 (e); the lead's word of Dec 3, 2026, 5:27 PM MT).
  return { kind: 'stampede', shape: laneBox(lane, wide), from };
}

/**
 * Where the body's ground point stands on a lane for a front that far along it. It keeps `inside` from each
 * wall: it starts the dive there and stands there at the perch (l.433, l.435).
 * PICK (l.435 "standing 1 L inside the wall at the lane's far end"; l.433 "slides to the start of the lane"
 * names no distance): the body's centre is that far from the wall along the lane, at the start as at the
 * end; on a lane too short for both it stands at the lane's middle.
 */
function onLane(lane: Lane, inside: number, along: number): Vec {
  const least = Math.min(inside, lane.length / 2);
  const most = Math.max(lane.length - inside, lane.length / 2);
  const s = Math.min(most, Math.max(least, along));
  const ux = lane.length > 0 ? (lane.x1 - lane.x0) / lane.length : 1;
  const uy = lane.length > 0 ? (lane.y1 - lane.y0) / lane.length : 0;
  return { x: lane.x0 + ux * s, y: lane.y0 + uy * s };
}

/**
 * How far along a lane its perch stands where the field wrote walls of the map (contract 3, S3:
 * state.field.bounds): `inside` from the nearer wall at the lane's far end, the ring's wall or the map's.
 * A ring may reach beyond a map's wall (ENEMIES-bosses.md l.78; addendum 007, rule 5: it gives way where no
 * spot inside the walls holds the knight), and a lane runs "from ring wall to ring wall" (l.431), so a lane's
 * far end can lie beyond a wall the knight cannot pass.
 * PICK (l.435 "standing 1 L inside the wall at the lane's far end, so it can always be reached" names the
 * ring's wall only): on the ground the Skylord stands inside the map's walls. Its perch is that far inside
 * the wall its lane meets first on the way to its far end, the ring's or the map's; where the lane's part
 * inside the map is too short for it, at that part's middle, as on a short lane (onLane). The lane's mark
 * still runs from ring wall to ring wall, and what hurts runs it whole; the lead's word of Dec 3, 2026,
 * 2:49 PM MT. In the air it flew over a map's wall then; since the manager's BUILD-37 9 (b) it is inside the
 * walls there too (inWalls, startAlong).
 * With no wall of a map, and on a lane no wall of the map cuts, it is the lane's own far end: onLane's
 * place, bit for bit.
 */
function perchAlong(lane: Lane, inside: number, bounds: Bounds | null): number {
  const part = insidePart(lane, bounds);
  // No part of the lane inside the map's walls: the lane's own far end.
  return part === null ? lane.length : Math.max(part.to - inside, (part.from + part.to) / 2);
}

/**
 * How far along a lane a dive begins where the field wrote walls of the map: the perch's line read from the
 * lane's near end. `inside` from the wall the lane leaves first, the ring's or the map's; where the lane's
 * part inside the map is too short for it, at that part's middle.
 * PICK (ENEMIES-bosses.md l.433 "slides to the start of the lane" names the ring's wall only; BALANCE-feel.md
 * l.332 has the Skylord "blocked only by outer map walls on Walled Courtyard and Bridge and by active arena
 * rings"; the manager's BUILD-37 9 (b): "he does not hang beyond a map's wall"): the dive's body begins that
 * far inside the nearer wall along its lane, as it ends (perchAlong). The lane's mark and what hurts still
 * run from ring wall to ring wall.
 * With no wall of a map, and on a lane no wall of the map cuts, it is the lane's own near end: onLane's
 * place, bit for bit.
 */
function startAlong(lane: Lane, inside: number, bounds: Bounds | null): number {
  const part = insidePart(lane, bounds);
  return part === null ? 0 : Math.min(part.from + inside, (part.from + part.to) / 2);
}

/**
 * A place of the Skylord held inside a map's walls where the field wrote them (state.field.bounds), aloft
 * as on the ground.
 * PICK (BALANCE-feel.md l.332 "Flyers (Crows, Bats, Skylord)", "blocked only by outer map walls on Walled
 * Courtyard and Bridge and by active arena rings", names no measure of the block; the manager's BUILD-37
 * 9 (b); the manager's BUILD-55 point 3, "a body is held by its circle, his wings are paint and may lie
 * over a wall", and the lead's word of Dec 4, 2026, 11:07 AM MT): its body's circle, of the radius `r`, is
 * inside the walls on every tick. It was its middle alone until then. Every place it is set on is held so
 * on the tick it is set (act's last lines), so it lands where it flew and nothing steps. Where a lane's own
 * place for it (onLane: the dive's start, the dive, the perch) would lay its circle over a wall, it is at
 * the nearest place inside, off its lane's axis by no more than its radius along each wall; the lane's
 * mark and what hurts run the lane as the card says. It is held by the bounds and reads no wall as a solid
 * (the contract's walls' seam: "by the solid or by the bounds, never by both").
 * Between two facing walls nearer each other than its body is wide it is held at the middle between them.
 */
function inWalls(state: State, at: Vec, r: number): Vec {
  const bounds = state.field.bounds ?? null;
  if (bounds === null) return at;
  const held = inBounds(bounds, r, at);
  const x = bounds.x0 !== null && bounds.x1 !== null && bounds.x1 - bounds.x0 < r + r ? (bounds.x0 + bounds.x1) / 2 : held.x;
  const y = bounds.y0 !== null && bounds.y1 !== null && bounds.y1 - bounds.y0 < r + r ? (bounds.y0 + bounds.y1) / 2 : held.y;
  if (x === at.x && y === at.y) return at;
  return x === held.x && y === held.y ? held : { x, y };
}

/**
 * Where the Skylord is, written in one place: the bag's word (`air`) and with it the body's own word for
 * the scene and for whoever moves a thing by it (CONTRACT 3, E3, `Enemy.pose`, "'air' above its shadow (a
 * Flier, a boss aloft)", "written by the body's owner"; the lead's order of Dec 4, 2026, 2:01 PM MT: "the
 * body's pose is to say 'air' while own.air is 'air' and not else"). On the ground the body says nothing,
 * which E3 reads as the ground, as every ground body of the enemies does.
 * PICK (ENEMIES-bosses.md l.433 "it climbs steeply out of the view; its shadow shrinks to a spot"; E3 names
 * 'out' for "a boss that climbs out", and the order names 'air' alone): out of the view the body says 'out'.
 * Whether a weapon reaches it and whether its touch hurts stay Enemy.targetable and Enemy.contact (E3).
 */
function aloft(own: SkylordOwn, body: Enemy, air: SkylordOwn['air']): void {
  own.air = air;
  if (air === 'ground') delete body.pose;
  else body.pose = air;
}

/** The part of a lane inside a map's walls, from `from` to `to` along it; null with no wall, or no part inside. */
function insidePart(lane: Lane, bounds: Bounds | null): { from: number; to: number } | null {
  if (bounds === null || !(lane.length > 0)) return null;
  const ux = (lane.x1 - lane.x0) / lane.length;
  const uy = (lane.y1 - lane.y0) / lane.length;
  // The part of the lane inside the map's walls, from `from` to `to` along it.
  let from = 0;
  let to = lane.length;
  // `inward` is the way from the wall into the ground.
  const wall = (edge: number | null, at: number, d: number, inward: number): void => {
    if (edge === null) return;
    const deep = (at - edge) * inward;
    const gain = d * inward;
    if (gain === 0) {
      if (deep < 0) to = -1;
      return;
    }
    const meets = -deep / gain;
    if (gain > 0) from = Math.max(from, meets);
    else to = Math.min(to, meets);
  };
  wall(bounds.x0, lane.x0, ux, 1);
  wall(bounds.x1, lane.x0, ux, -1);
  wall(bounds.y0, lane.y0, uy, 1);
  wall(bounds.y1, lane.y0, uy, -1);
  return to > from ? { from, to } : null;
}

/**
 * How far a land's block rolls from where it lands, along `u`: its length, or less where the ring wall or a
 * fallen block stops it first (LA4-scorched-wastes.md l.128 "stopping cleanly at 3.0 L or at the first solid
 * pillar or wall").
 * PICK (l.128 names the stop and no measure of it): the drum halts where its rim, half the kit's block
 * across, touches the wall or the fallen block; a drum that lands touching one does not roll.
 */
function rollLength(ring: { x: number; y: number; r: number }, blocks: readonly Block[], from: Vec, u: Vec, lenL: number, r: number): number {
  /** The first place along the way where the drum's middle is `reach` from `c`, coming from inside (`inside`) or from outside. */
  const meets = (c: Vec, reach: number, inside: boolean): number | null => {
    const dx = from.x - c.x;
    const dy = from.y - c.y;
    const b = dx * u.x + dy * u.y;
    const q = dx * dx + dy * dy - reach * reach;
    if (inside) return q >= 0 ? 0 : -b + Math.sqrt(b * b - q);
    if (q <= 0) return 0;
    const disc = b * b - q;
    if (disc < 0 || b >= 0) return null;
    return -b - Math.sqrt(disc);
  };
  let far = Math.min(lenL, meets(ring, Math.max(0, ring.r - r), true) ?? lenL);
  for (const block of blocks) {
    const hx = block.hx ?? 0;
    const hy = block.hy ?? 0;
    const ends = hx === 0 && hy === 0 ? [block] : [{ x: block.x - hx, y: block.y - hy }, { x: block.x + hx, y: block.y + hy }];
    for (const end of ends) {
      const at = meets(end, block.r + r, false);
      if (at !== null && at < far) far = at;
    }
    if (ends.length < 2) continue;
    // The long block's sides: where the drum's middle comes within its rim of the middle line, between the ends.
    const half = Math.sqrt(hx * hx + hy * hy);
    const ax = hx / half;
    const ay = hy / half;
    const px = (from.x - block.x) * ax + (from.y - block.y) * ay;
    const py = -(from.x - block.x) * ay + (from.y - block.y) * ax;
    const vx = u.x * ax + u.y * ay;
    const vy = -u.x * ay + u.y * ax;
    const reach = block.r + r;
    let at: number | null = null;
    if (Math.abs(py) <= reach) at = Math.abs(px) <= half ? 0 : null;
    else if (vy !== 0 && py * vy < 0) {
      const t = (Math.abs(py) - reach) / Math.abs(vy);
      if (Math.abs(px + vx * t) <= half) at = t;
    }
    if (at !== null && at < far) far = at;
  }
  return Math.max(0, far) + 0;
}

/** Where a rolling drum is on a tick: on its way, in the share of its time that is over. */
function rollPlace(roll: Roll, tick: Tick): Vec {
  const s = Math.min(1, Math.max(0, (tick - roll.from) / Math.max(1, roll.until - roll.from)));
  return { x: roll.x0 + (roll.x1 - roll.x0) * s + 0, y: roll.y0 + (roll.y1 - roll.y0) * s + 0 };
}

/** A drum's lane as a line with its length. */
function rollLine(roll: Roll): LaneLine {
  return { x0: roll.x0, y0: roll.y0, x1: roll.x1, y1: roll.y1, length: dist({ x: roll.x0, y: roll.y0 }, { x: roll.x1, y: roll.y1 }) };
}

/** How far along its lane a rolling drum is on a tick. */
function rollAlong(roll: Roll, tick: Tick): number {
  const s = Math.min(1, Math.max(0, (tick - roll.from) / Math.max(1, roll.until - roll.from)));
  return rollLine(roll).length * s;
}

/** The Skylord, on the frame's hand. */
export function skylord(frame: Frame, signs: readonly Signature<SkylordSeams>[] = []): Role<SkylordKit> {
  function kitFor(state: State, ctx: Ctx): SkylordKit {
    return skylordKit(ctx.data, state.meta.level.land);
  }

  /** The seams of the land's signature; null in a land whose signature was not handed in. */
  function seamsFor(state: State): SkylordSeams | null {
    return seamsOf(signs, 'Skylord', state.meta.level.land);
  }

  /**
   * The land's quiet (SkylordSeams.quiet), last on every tick of the role's move: while the signature says
   * so, every living helper carries the contract's hold to the tick after its next step, so it begins no
   * card there; a card under way goes on (types.ts, Enemy.holdAttackUntil). Written tick for tick, the hold
   * ends of itself the step after the answer does. A hold that stands longer is left as it is, and none is
   * taken off: another's hold (a beat's grace, beat.ts `call`; the frame's own) is not this role's to end.
   * The helpers of a Skylord's fight are every helper that lives (`helpers` above counts them so).
   */
  function hush(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    if (seamsFor(state)?.quiet?.(state, ctx, fight, body) !== true) return;
    const until = state.clock.tick + AHEAD + AHEAD;
    for (const e of state.enemies) {
      if (e.form !== 'helper' || e.gone) continue;
      if (until > (e.holdAttackUntil ?? 0)) e.holdAttackUntil = until;
    }
  }

  /** A lane as it locks: the kit's from wall to wall, or cut where the land's signature ends it. */
  function locked(state: State, ctx: Ctx, fight: BossFight, lane: Lane, wide: number): { lane: Lane; stop: number } {
    const cut = seamsFor(state)?.lane?.(state, ctx, fight, lane, wide) ?? null;
    if (!cut || !(lane.length > 0)) return { lane, stop: -1 };
    const share = Math.min(1, Math.max(0, cut.length / lane.length));
    return {
      lane: {
        x0: lane.x0, y0: lane.y0,
        x1: lane.x0 + (lane.x1 - lane.x0) * share + 0, y1: lane.y0 + (lane.y1 - lane.y0) * share + 0,
        length: lane.length * share,
      },
      stop: cut.block,
    };
  }

  /** The ticks a dive takes: its lane at the card's fixed pace (l.434), one tick at least. */
  function diveTicks(ctx: Ctx, kit: SkylordKit, lane: Lane): number {
    return Math.max(1, ctx.ticks(lane.length / kit.swoop.paceLs));
  }

  /**
   * The land's rest (l.425). Also where the plain attack failed its own check (l.145): the Skylord takes its
   * rest instead; the loop goes on.
   */
  function restNow(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const own = skylordOwn(fight);
    own.attack = '';
    if (bt.joint(state, ctx, fight, body, 'rest')) return;
    own.phase = 'rest';
    own.from = state.clock.tick;
    own.until = state.clock.tick + ctx.ticks(kitFor(state, ctx).restS);
  }

  /**
   * The Rookery Call's recovery (l.456 "it takes off again"), from the tick its strike ends.
   * A joint: a land whose card plays its own takeoff there (LA4-scorched-wastes.md l.124 "wingbeat takeoff",
   * l.128 "the instant the 3 L Shockwave ring finishes") lays its beat on this tick, the Skylord still on the
   * ground; with no beat the kit's recovery runs.
   * PICK (l.457 "hit the Skylord before it lifts" and the land cards' "open ... from that hit" name no joint
   * for a hit's answer that waited through the cry's tell and strike): it is taken at the first joint after
   * the strike, as at every joint, which is now this one: the stand is on the ground, before the recovery,
   * where it was after it.
   */
  function liftNow(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const own = skylordOwn(fight);
    if (bt.joint(state, ctx, fight, body, 'recovery')) return;
    own.attack = 'call';
    own.phase = 'recovery';
    own.from = state.clock.tick;
    own.until = state.clock.tick + ctx.ticks(kitFor(state, ctx).call.recoveryS);
  }

  /** The lane of a dive: the land's own (SkylordSeams.laneOf), or the kit's line through the rider. */
  function laneFor(state: State, ctx: Ctx, fight: BossFight, body: Enemy, attack: 'swoop' | 'cross', dive: 1 | 2, aim: number): Lane {
    return seamsFor(state)?.laneOf?.(state, ctx, fight, body, attack, dive) ?? chord(fight.ring!, state.rider.pos, aim);
  }

  /** The way a lane runs; the fallback for a lane of no length. */
  function aimOf(lane: Lane, fallback: number): number {
    return lane.length > 0 ? atan2(lane.y1 - lane.y0, lane.x1 - lane.x0) : fallback;
  }

  /** The entry marks of so many helpers, evenly round the ring wall from an aim (the pick of the Rookery Call). */
  function entryMarks(fight: BossFight, aim: number, count: number): { x: number; y: number }[] {
    const ring = fight.ring!;
    const marks: { x: number; y: number }[] = [];
    for (let k = 0; k < count; k++) {
      const u = unitOf(aim + ((k + 1 / 2) * TAU) / count);
      marks.push({ x: ring.x + u.x * ring.r, y: ring.y + u.y * ring.r });
    }
    return marks;
  }

  // -------------------------------------------------------------------------------------------------
  // The signature's beats and stands (beat.ts)

  /** What follows an attack that was broken off or left out: the land's rest, or after the loop's last the opening. */
  function afterAttack(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const own = skylordOwn(fight);
    own.attack = '';
    if (own.step + 1 >= orderOf(own).length) return beginStep(state, ctx, fight, body, own.step + 1);
    restNow(state, ctx, fight, body);
  }

  /**
   * The Skylord's words of its loop, as a joint names them: an attack by its name (`drop`, `swoop`, `call`,
   * `cross`), `perch` (it has landed at the lane's end), `flight` (to the ring wall after a Block Drop),
   * `rest`, `opening` (before the flight to the ring's middle), `recovery` (the Rookery Call's, as its strike
   * ends: `liftNow`).
   */
  const bt = beats({
    frame,
    bag: skylordOwn,
    seams: seamsFor,
    go(state, ctx, fight, body, next, instead) {
      const own = skylordOwn(fight);
      switch (next) {
        case 'perch':
          if (!instead) return perchNow(state, ctx, fight, body, kitFor(state, ctx).perchS, true);
          own.crashed = false;
          return beginStep(state, ctx, fight, body, own.step + 1);
        case 'flight':
          if (!instead) return flightNow(state, ctx, fight, body);
          return beginStep(state, ctx, fight, body, own.step + 1);
        case 'rest':
          if (!instead) return restNow(state, ctx, fight, body);
          return beginStep(state, ctx, fight, body, own.step + 1);
        case 'recovery':
          if (!instead) return liftNow(state, ctx, fight, body);
          // What stood in the recovery's place is over: "it takes off again" (l.456), and the land's rest follows.
          aloft(own, body, 'air');
          return restNow(state, ctx, fight, body);
        case 'opening':
          if (!instead) return beginStep(state, ctx, fight, body, orderOf(own).length);
          own.loop += 1;
          bt.fresh(fight);
          aloft(own, body, 'air');
          return beginStep(state, ctx, fight, body, 0);
        default:
          // An attack, by its name.
          if (!instead) return beginStep(state, ctx, fight, body, Math.max(0, own.step));
          return afterAttack(state, ctx, fight, body);
      }
    },
    cut(state, ctx, fight, body) {
      const own = skylordOwn(fight);
      const word = own.phase === 'tell' || own.phase === 'strike' || own.phase === 'recovery' ? own.attack
        : own.phase === 'perch' ? 'perch'
        : own.phase === 'opening' || own.phase === 'toMiddle' ? 'opening'
        : 'rest';
      spend(state, own.hazard);
      spend(state, own.preview);
      own.hazard = -1;
      own.preview = -1;
      // The lane of a block that has not landed goes with the Block Drop; a drum that rolls rolls on.
      if (own.roll && own.roll.from < 0) haltRoll(state, ctx, fight, body);
      own.dive = 0;
      own.stop = -1;
      own.secondStop = -1;
      own.crashed = false;
      if (fight.open) setOpen(state, ctx, fight, false, state.clock.tick);
      // Out of the view in a dive's wind-up (l.433): it is in the view again.
      aloft(own, body, 'air');
      body.targetable = true;
      return word;
    },
    busy(_state, fight) {
      const own = skylordOwn(fight);
      return own.phase === 'start' || own.phase === 'tell' || own.phase === 'strike';
    },
    stride: (state, ctx, _fight, body) => (kitFor(state, ctx).flyLs * body.slowMult) / ctx.data.stepHz,
    arrived(_state, _ctx, fight, body) {
      aloft(skylordOwn(fight), body, 'ground');
      body.targetable = true;
    },
    lifted(_state, _ctx, fight, body) {
      // "Pushes off into a low beat ... Climbs to flight rest" (LA5-frostpeak-pass.md l.102): it takes off.
      aloft(skylordOwn(fight), body, 'air');
    },
    plain(state, ctx, fight, body, next) {
      if (next === 'perch' || next === 'flight' || next === 'rest' || next === 'opening' || next === 'recovery') return false;
      startDrop(state, ctx, fight, body);
      return true;
    },
    entryPoints(_state, _ctx, fight, _body, count) {
      // A beat that tells its helpers' marks (Beat.helpers.marks): as the Rookery Call lays its own, evenly
      // round the ring wall from the way it faces on the beat's first tick (the pick at startCall).
      return entryMarks(fight, skylordOwn(fight).aim, count);
    },
    helpers(state, ctx, fight, _body, behaviour, count, at) {
      const own = skylordOwn(fight);
      let live = 0;
      for (const e of state.enemies) if (e.form === 'helper' && !e.gone) live += 1;
      let room = Math.min(count, kitFor(state, ctx).helperCap - live);
      // The role's own marks: those of its last Rookery Call, or, before the first, as that card lays them.
      const marks = at ?? (own.marks.length > 0 ? own.marks : entryMarks(fight, own.aim, count));
      for (const mark of marks) {
        if (room <= 0) break;
        if (frame.helper(state, ctx, fight, behaviour, mark)) room -= 1;
      }
    },
  });

  // -------------------------------------------------------------------------------------------------
  // The tells

  /** Card S2, Block Drop (l.439 to l.447): the Landing ring at the rider's place; the Skylord's plain attack. */
  function startDrop(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const kit = kitFor(state, ctx);
    const own = skylordOwn(fight);
    const tick = state.clock.tick;
    const rider = state.rider.pos;
    const d = kit.drop;
    const tellS = tellSeconds(ctx.data, own, d.tellS);
    const mark: Shape = { kind: 'circle', x: rider.x, y: rider.y, r: d.radiusL };
    const aim = angleTo(body.pos, rider, own.aim);
    // The land's block rolls on (the kit's `drop.roll`): its lane is told with the ring, "both filling 1.0 s"
    // (LA4-scorched-wastes.md l.123), "never ... without showing its full ... lane during the ... tell" (l.131).
    // PICK (l.123 "3.0 L long in flight direction" names no flight): the way it flies to above the rider,
    // from where it is at the lock to the locked spot; the lane runs from the ring's middle, where the drum
    // lands ("rolls 3 L after landing", ENEMIES-bosses.md l.750), to where the drum halts.
    const liveAt = tick + ctx.ticks(tellS);
    const landsAt = liveAt + Math.max(1, ctx.ticks(d.strikeS));
    let way: LaneLine | null = null;
    if (d.roll) {
      const u = unitOf(aim);
      const lies = own.blocks.filter((b) => b.until > landsAt);
      let far = rollLength(fight.ring!, lies, rider, u, d.roll.lenL, d.blockR);
      // The Roc flies over sand crests; the grounded drum does not. Clip
      // before the way-out check, but ignore crests gone by rim contact.
      for (const ridge of state.field.barriers ?? []) {
        if (ridge.what !== 'ridge' || ridge.until <= landsAt) continue;
        const hit = firstHit([ridge], rider.x, rider.y, rider.x + u.x * far, rider.y + u.y * far, d.blockR);
        if (!hit) continue;
        const reach = far * hit.t;
        if (landsAt + ctx.ticks(d.roll.s * reach / d.roll.lenL) < ridge.until) far = reach;
      }
      if (far > 0) way = { x0: rider.x + 0, y0: rider.y + 0, x1: rider.x + u.x * far + 0, y1: rider.y + u.y * far + 0, length: far };
    }
    // The drum's lane as it is told and checked: the card's rectangle (role.ts, laneTold), inside the card's two ends.
    const lane: BoxShape | null = way && d.roll ? laneTold(way, d.roll.wideL) : null;
    // The way-out check on the plain attack itself (l.145): no place clear of the ring, and of the lane with
    // it, in reach, and it rests.
    if (!frame.wayOut(state, ctx, fight, rider, tellS, lane ? [mark, lane] : [mark])) return restNow(state, ctx, fight, body);
    own.aim = aim;
    own.attack = 'drop';
    own.asked = false;
    bt.count(fight, 'drop');
    own.dive = 0;
    // "it flies to above the rider, hovers" (l.443): above the place the mark locked on.
    own.goal = { x: rider.x, y: rider.y };
    aloft(own, body, 'air');
    body.targetable = true;
    // A drum that still rolls when the next block is locked halts where it is, lying as it was dropped.
    haltRoll(state, ctx, fight, body);
    // The ground the block will cover is told with the ring, in the ring's own bag as `footprint`, for the
    // scene: the land's long block (the kit's `drop.logL`; "Landing ring FX6-6 and footprint preview; solid
    // footprint after blast", LA2-blackwood-weald.md l.108) and the round block too (the scene builder's ask of
    // Dec 5, 2026, 11:39 AM MT: one word for both), the very shape of the block that then lies (`blockShape`).
    // It hurts nobody: what hurts is the ring.
    own.lay = layOf(d.logL, d.blockR, aim);
    const footprint = blockShape({ id: own.fallen, x: rider.x, y: rider.y, r: d.blockR, until: landsAt, ...(own.lay ?? {}) });
    const hazard = addHazard(state, {
      ownerId: body.id, owner: 'boss', attack: d.name, class: d.class, phase: 'tell', shape: mark,
      liveAt, endAt: landsAt, once: false, raw: frame.raw(state, ctx, d.class), own: { footprint },
    });
    own.hazard = hazard.id;
    if (d.roll && lane && way) {
      // PICK (l.123 "along the attached 3.0 L lane over 0.6 s" names the whole lane's time): a drum stopped
      // short rolls at the same pace, for the lesser time; one tick at least.
      const rolls = Math.max(1, ctx.ticks((d.roll.s * way.length) / d.roll.lenL));
      const told = addHazard(state, {
        ownerId: body.id, owner: 'boss', attack: d.name, class: d.roll.class, phase: 'tell', shape: lane,
        liveAt: landsAt, endAt: landsAt + rolls, once: false, raw: frame.raw(state, ctx, d.roll.class), own: {},
        // The card's rectangle for the paint ("the attached 3.0 L lane", LA4-scorched-wastes.md l.123).
        mark: { kind: 'lane', shape: laneBox(way, d.roll.wideL), from: tick },
      });
      own.roll = { hazard: told.id, x0: way.x0, y0: way.y0, x1: way.x1, y1: way.y1, from: -1, until: -1 };
    }
    own.phase = 'tell';
    own.from = tick;
    own.until = liveAt;
  }

  /**
   * The 'lock' of a lane of the Swoop or of the Cross Swoop (the contract, src/sim/contract/events.ts l.12
   * and l.14: "'lock' when a tell locks", "sent only by a card whose cue needs them"): said at the lane's
   * start, through the frame's sender, which sends it for a body the data keys a line to under this card
   * and this beat and for no other (beats.ts, sayKeyedBeat). The data ends a loop by it (game-plan/sound/
   * cues.tsv: "the cut is the moment the loop stops, at the lock of the S1 tell (and of each lane of S4)");
   * no body is named here.
   * PICK (l.152 "every mark locks in world space at the first moment of its tell"; l.465 "Both are outlined
   * from the first moment and locked there", and the second lane "is a preview until its own fill starts";
   * l.468 "second tell from the end of the first dive"; events.ts names no moment for a lane that is locked
   * before its tell): a lane's 'lock' is said on the first tick of that lane's own TELL: the Swoop's and
   * the Cross Swoop's first lane on the tick they are laid, the second lane on the tick its fill starts,
   * where the frame says its 'tell' (events.ts l.11) and the cue's row asks a cut for "each lane". To undo:
   * say the second lane's with the first's, in `startCross`.
   * RULED by the lead, Dec 6, 2026, 12:49 PM MT: it stands, on SOUND.md l.720 (B137) and l.465 ("as S1, twice").
   */
  function laneLocks(ctx: Ctx, body: Enemy, card: { name: string; class: DamageClass }, lane: Lane): void {
    sayKeyedBeat(ctx, body, card.name, card.class, 'lock', { x: lane.x0, y: lane.y0 });
  }

  /**
   * Card S1, Swoop (l.429 to l.437): a lane from ring wall to ring wall through the rider's place, along the
   * line from the Skylord through him; it starts at the wall behind the Skylord. In the wind-up it climbs out
   * of the view and its shadow slides to the start of the lane.
   */
  function startSwoop(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const kit = kitFor(state, ctx);
    const own = skylordOwn(fight);
    const tick = state.clock.tick;
    const rider = state.rider.pos;
    const s = kit.swoop;
    const whole = laneFor(state, ctx, fight, body, 'swoop', 1, angleTo(body.pos, rider, own.aim));
    const aim = aimOf(whole, own.aim);
    const { lane, stop } = locked(state, ctx, fight, whole, s.wideL);
    const tellS = tellSeconds(ctx.data, own, s.tellS);
    const mark = laneShape(lane, s.wideL);
    // The way-out check (LR29; l.144): no place clear of the lane in reach, and the plain attack is played.
    if (!frame.wayOut(state, ctx, fight, rider, tellS, [mark])) return startDrop(state, ctx, fight, body);
    own.aim = aim;
    own.attack = 'swoop';
    own.asked = false;
    bt.count(fight, 'swoop');
    own.dive = 0;
    own.lane = lane;
    own.stop = stop;
    climb(own, body, inWalls(state, onLane(lane, kit.insideL, startAlong(lane, kit.insideL, state.field.bounds ?? null)), body.radius));
    const liveAt = tick + ctx.ticks(tellS);
    const hazard = addHazard(state, {
      ownerId: body.id, owner: 'boss', attack: s.name, class: s.class, phase: 'tell', shape: mark,
      liveAt, endAt: liveAt + diveTicks(ctx, kit, lane), once: false, raw: frame.raw(state, ctx, s.class), own: {},
      mark: laneMark(lane, s.wideL, tick),
    });
    own.hazard = hazard.id;
    laneLocks(ctx, body, s, lane);
    holdBlock(state, ctx, body, own, stop, hazard.endAt);
    own.phase = 'tell';
    own.from = tick;
    own.until = liveAt;
  }

  /**
   * Card S4, Cross Swoop (l.462 to l.470): two lanes in an X through the rider's place, the first along the
   * line from the Skylord through him, the second turned skylord.cross.angle_deg from it. Both lock at the
   * first moment; the second is a preview until its own fill starts, after the first dive ends.
   * PICK (l.465 "the second turned 90 degrees from it" names no way round): the aim plus the angle, so that
   * the second dive starts at the wall on that line's back end, as the first does on its own.
   */
  function startCross(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const kit = kitFor(state, ctx);
    const own = skylordOwn(fight);
    const tick = state.clock.tick;
    const rider = state.rider.pos;
    const c = kit.cross;
    const whole = laneFor(state, ctx, fight, body, 'cross', 1, angleTo(body.pos, rider, own.aim));
    const aim = aimOf(whole, own.aim);
    const { lane: first, stop } = locked(state, ctx, fight, whole, c.wideL);
    const { lane: second, stop: secondStop } = locked(state, ctx, fight, laneFor(state, ctx, fight, body, 'cross', 2, aim + c.turn), c.wideL);
    const tellS = tellSeconds(ctx.data, own, c.tellS);
    const mark = laneShape(first, c.wideL);
    // The way-out check of the first lane (LR29; l.144): none in reach, and the plain attack is played.
    if (!frame.wayOut(state, ctx, fight, rider, tellS, [mark])) return startDrop(state, ctx, fight, body);
    own.aim = aim;
    own.attack = 'cross';
    own.asked = false;
    bt.count(fight, 'cross');
    own.dive = 1;
    own.lane = first;
    own.second = second;
    own.stop = stop;
    own.secondStop = secondStop;
    climb(own, body, inWalls(state, onLane(first, kit.insideL, startAlong(first, kit.insideL, state.field.bounds ?? null)), body.radius));
    const raw = frame.raw(state, ctx, c.class);
    const liveAt = tick + ctx.ticks(tellS);
    const endAt = liveAt + diveTicks(ctx, kit, first);
    const hazard = addHazard(state, {
      ownerId: body.id, owner: 'boss', attack: c.name, class: c.class, phase: 'tell', shape: mark, liveAt, endAt, once: false, raw, own: {},
      mark: laneMark(first, c.wideL, tick),
    });
    // The timeline of l.468: "second tell from the end of the first dive for 1.2 s; second dive at most 1.2 s".
    const secondLiveAt = endAt + ctx.ticks(tellS);
    // The second lane is "an outline that cannot hurt yet" (l.465) until its fill starts at the first dive's
    // end: the contract's printed footprint says so (`mark.preview`, H7), and its tell begins then (`tellAt`).
    const secondShape = laneShape(second, c.wideL);
    const preview = addHazard(state, {
      ownerId: body.id, owner: 'boss', attack: c.name, class: c.class, phase: 'tell', shape: secondShape,
      liveAt: secondLiveAt, endAt: secondLiveAt + diveTicks(ctx, kit, second), once: false, raw, own: { mark_state: 'preview' },
      tellAt: endAt, mark: { ...laneMark(second, c.wideL, tick), preview: true },
    });
    own.hazard = hazard.id;
    own.preview = preview.id;
    // Both lanes are laid and locked here, from the first moment (ENEMIES-bosses.md l.465, the Tell); the beat
    // is the moment of the sound, not of the geometry: the second lane's 'lock' is said when its own fill
    // starts (game-plan/SOUND.md l.720, row B137; ENEMIES-bosses.md l.465 "Sound: as S1, twice"; laneLocks).
    laneLocks(ctx, body, c, first);
    holdBlock(state, ctx, body, own, stop, hazard.endAt);
    holdBlock(state, ctx, body, own, secondStop, preview.endAt);
    own.phase = 'tell';
    own.from = tick;
    own.until = liveAt;
  }

  /**
   * Card S3, Rookery Call (l.450 to l.458): on the ground, a Shockwave ring from the Skylord out to the
   * card's radius; the Fliers' entry marks stand on the ring wall.
   */
  function startCall(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const kit = kitFor(state, ctx);
    const own = skylordOwn(fight);
    const tick = state.clock.tick;
    const rider = state.rider.pos;
    const c = kit.call;
    const tellS = tellSeconds(ctx.data, own, c.tellS);
    // The way-out check (LR29; l.144): no place clear of the shriek in reach, and the plain attack is played.
    if (!frame.wayOut(state, ctx, fight, rider, tellS, [{ kind: 'circle', x: body.pos.x, y: body.pos.y, r: c.radiusL }])) return startDrop(state, ctx, fight, body);
    own.aim = angleTo(body.pos, rider, own.aim);
    own.attack = 'call';
    own.asked = false;
    bt.count(fight, 'call');
    own.dive = 0;
    aloft(own, body, 'ground');
    body.targetable = true;
    own.goal = { x: body.pos.x, y: body.pos.y };
    // PICK (l.453 "Edge markers show where the helpers will enter" names no places; the frame's pick for card
    // G1 on l.628): as many marks as Fliers a call brings, evenly round the ring wall, the first half a step
    // round from the line to the rider.
    own.marks = entryMarks(fight, own.aim, c.fliers);
    const liveAt = tick + ctx.ticks(tellS);
    const hazard = addHazard(state, {
      ownerId: body.id, owner: 'boss', attack: c.name, class: c.class, phase: 'tell', shape: shriek(body, kit, 1, true),
      liveAt, endAt: liveAt + Math.max(1, ctx.ticks(c.strikeS)), once: false, raw: frame.raw(state, ctx, c.class), own: {},
    });
    own.hazard = hazard.id;
    own.phase = 'tell';
    own.from = tick;
    own.until = liveAt;
    // T49: the call's entry marks in the contract's word, from this tick, the tick its tell starts, to the
    // tick the tell ends and the Fliers step in (role.ts, tellEntryMarks; `move` keeps it and takes it off).
    tellEntryMarks(fight, own.marks, tick, liveAt);
  }

  /** The Swoop's wind-up: out of the view, no weapon reaches it; its shadow slides to the lane's start (l.433). */
  function climb(own: SkylordOwn, body: Enemy, start: Vec): void {
    own.goal = { x: start.x, y: start.y };
    aloft(own, body, 'out');
    body.targetable = false;
  }

  /**
   * The shriek's band at a share of its strike; the whole disc as the mark of its tell (card S3).
   * PICK (l.455 "the shriek's band grows to 3 L; inside it the knight takes a Graze" beside l.157 "hurt only
   * where they are at that moment"): the band's outer edge runs from the Skylord to the card's radius over
   * the strike and the band is the shared thickness deep behind it, as the frame's Warcry Rally.
   */
  function shriek(body: Enemy, kit: SkylordKit, share: number, whole: boolean): Shape {
    const outer = kit.call.radiusL * share;
    return { kind: 'ring', x: body.pos.x, y: body.pos.y, rInner: whole ? 0 : Math.max(0, outer - kit.call.bandL), rOuter: outer };
  }

  /** Up to the card's count of Fliers enter at the marks, no more than the cap leaves room for (l.455, l.107). */
  function callFliers(state: State, ctx: Ctx, fight: BossFight): void {
    const kit = kitFor(state, ctx);
    const own = skylordOwn(fight);
    let live = 0;
    for (const e of state.enemies) if (e.form === 'helper' && !e.gone) live += 1;
    let room = Math.min(kit.call.fliers, kit.helperCap - live);
    for (const mark of own.marks) {
      if (room <= 0) break;
      if (frame.helper(state, ctx, fight, HELPER_BEHAVIOUR, mark)) room -= 1;
    }
  }

  // -------------------------------------------------------------------------------------------------
  // The loop

  function beginStep(state: State, ctx: Ctx, fight: BossFight, body: Enemy, step: number): void {
    const own = skylordOwn(fight);
    const order = orderOf(own);
    own.step = step;
    if (step >= order.length) {
      own.attack = '';
      if (bt.joint(state, ctx, fight, body, 'opening')) return;
      // The loop's end: it flies to the middle of the ring and lands there for the opening (l.427).
      // PICK (l.427 "it lands in the middle of the ring ... 2.0 s" names no time for the way there): it flies
      // there at Run, as it flies everywhere (l.421), and the opening's whole time starts when it has landed.
      own.attack = '';
      own.phase = 'toMiddle';
      own.from = state.clock.tick;
      own.until = state.clock.tick;
      // The ring's middle, or the place inside the map's walls nearest it (inWalls).
      own.goal = { ...inWalls(state, { x: fight.ring!.x, y: fight.ring!.y }, body.radius) };
      aloft(own, body, 'air');
      return;
    }
    const attack = order[step]!;
    if (bt.joint(state, ctx, fight, body, attack)) return;
    // The land's signature may put a stand before the attack, once, or take a block off the floor.
    const before = own.asked ? null : seamsFor(state)?.before?.(state, ctx, fight, body, attack) ?? null;
    if (before && 'take' in before) {
      keepBlocks(state, ctx, own, (b) => b.id !== before.take, 'taken');
    } else if (before) {
      own.asked = true;
      bt.cut(state, ctx, fight, body);
      // The stand's place is held inside the map's walls (inWalls): it flies to a place it can come to.
      return bt.stand(state, ctx, fight, body, before.openS, inWalls(state, before.at, body.radius), attack, false);
    }
    switch (attack) {
      case 'drop': return startDrop(state, ctx, fight, body);
      case 'swoop': return startSwoop(state, ctx, fight, body);
      case 'call': return startCall(state, ctx, fight, body);
      case 'cross': return startCross(state, ctx, fight, body);
    }
  }

  /** After a dive: the perch at the lane's far end, open (l.427, l.435). */
  function perch(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const kit = kitFor(state, ctx);
    const own = skylordOwn(fight);
    let at = onLane(own.lane, kit.insideL, perchAlong(own.lane, kit.insideL, state.field.bounds ?? null));
    let openS = kit.perchS;
    // A lane the land's signature cut at a fallen block: the dive ended against the block, and the signature
    // says what takes the perch's place. The block is off the floor.
    const block = own.blocks.find((b) => b.id === own.stop);
    const crash = block ? seamsFor(state)?.crashed?.(state, ctx, fight, body, own.lane, block) ?? null : null;
    if (block && crash) {
      keepBlocks(state, ctx, own, (b) => b.id !== block.id, 'shattered');
      at = crash.at;
      openS = crash.openS;
    }
    own.crashed = crash !== null;
    own.stop = -1;
    body.pos.x = at.x + 0;
    body.pos.y = at.y + 0;
    aloft(own, body, 'ground');
    own.dive = 0;
    // A crash is the signature's own: no beat is asked in its place.
    perchNow(state, ctx, fight, body, openS, crash === null);
  }

  /** It has landed: it stands open (l.427). The joint `perch` is asked first. */
  function perchNow(state: State, ctx: Ctx, fight: BossFight, body: Enemy, openS: number, ask: boolean): void {
    const own = skylordOwn(fight);
    own.attack = '';
    if (ask && bt.joint(state, ctx, fight, body, 'perch')) return;
    own.phase = 'perch';
    own.from = state.clock.tick;
    own.until = state.clock.tick + ctx.ticks(openS);
    setOpen(state, ctx, fight, true, own.until);
  }

  /** A block lies at a place from this tick (l.444): the land's signature is told (SkylordSeams.landed). */
  function lieBlock(state: State, ctx: Ctx, fight: BossFight, body: Enemy, at: Vec): void {
    const kit = kitFor(state, ctx);
    const own = skylordOwn(fight);
    const tick = state.clock.tick;
    const block: Block = { id: own.fallen, x: at.x + 0, y: at.y + 0, r: kit.drop.blockR, until: tick + ctx.ticks(kit.drop.blockLifeS), ...(own.lay ?? {}) };
    own.fallen += 1;
    // The land's signature may give the block another life (none: no block lies) and lay lines from it.
    const landed = seamsFor(state)?.landed?.(state, ctx, fight, body, block) ?? null;
    if (landed?.lifeS !== undefined) block.until = tick + ctx.ticks(landed.lifeS);
    if (block.until > tick) {
      own.blocks.push(block);
      raiseBlock(state, ctx, body, block);
      // A block a weapon may hit: its target is a part of the Skylord on the block's middle, the circle
      // the signature names. Its bar is the Skylord's whole one and never falls: the count of the hits is
      // the signature's (`struck`).
      // RULED (the manager's BUILD-43, 6, by the lead's mail of Dec 4, 2026, 3:36 AM MT: "leave the circle,
      // no new key"; LA6-ashen-citadel.md l.106, l.107 "the slab breaks after 3 hits from the rider's
      // weapons"; BALANCE-feel.md l.373 "1.00 x 1.00 solid slab" is a proposal): the target is the circle
      // of half the slab's side, wholly inside the square. Every hit on it is a hit on the square; the
      // square's four corners beyond the circle are not reached, and nothing waits to reach them.
      if (landed?.target) {
        const part = addPart(state, ctx, body, BLOCK_PART, { x: block.x, y: block.y }, landed.target.radiusL, body.maxHp);
        part.targetable = true;
        block.part = part.id;
      }
    }
    if (landed?.lines) bt.ground(state, ctx, fight, body, landed.lines);
  }

  /**
   * The land's block rolls (the kit's `drop.roll`), a tick of it: what hurts is the drum, as wide as its lane,
   * over the way it rolled in this tick; at the roll's end it halts, "a solid ... obstacle for 6.0 s"
   * (LA4-scorched-wastes.md l.123), the kit's block and its life from there.
   */
  function rollOn(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const own = skylordOwn(fight);
    const roll = own.roll;
    if (!roll || roll.from < 0) return;
    const tick = state.clock.tick;
    const hazard = state.hazards.find((h) => h.id === roll.hazard);
    if (tick >= roll.until || !hazard || hazard.phase === 'spent') return haltRoll(state, ctx, fight, body);
    const wide = kitFor(state, ctx).drop.roll?.wideL ?? 0;
    // What hurts is the drum over the way it rolled in this tick, and nothing of it behind its lane's start
    // or beyond its end (BUILD-36; role.ts, rolledPart: a part of its lane's rectangle).
    hazard.shape = rolledPart(rollLine(roll), wide, rollAlong(roll, tick - 1), rollAlong(roll, tick));
  }

  /**
   * "then a falling whoosh" (l.442): of the block of a Block Drop that has locked, the body's own cue of its
   * fall and the family's of a dropped thing (role.ts, sayFall), each on the tick its fall's cue begins
   * (role.ts, fallBegins): the block is over the ring from the lock ("the block's shadow grows inside it as
   * the fill closes") and "lands" at the strike's end (l.444). A drop whose mark is gone before it lands (a
   * Rise again) says nothing more.
   */
  function blockFalls(state: State, ctx: Ctx, own: SkylordOwn, body: Enemy): void {
    if (own.attack !== 'drop' || (own.phase !== 'tell' && own.phase !== 'strike')) return;
    const hazard = state.hazards.find((h) => h.id === own.hazard);
    if (!hazard) return;
    const tick = state.clock.tick;
    // The lock's tick is the tell's first (own.from); in the strike it is past, and was asked in the tell.
    const from = own.phase === 'tell' ? own.from : null;
    if (fallBegins(ctx, BLOCK_FALL, tick, from, hazard.endAt)) sayMoment(ctx, body, BLOCK_FALL);
    sayFall(ctx, body, tick, from, hazard.endAt);
  }

  /** The drum halts where it is on this tick, the kit's block from here; the lane of a block that has not landed is taken off. */
  function haltRoll(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const own = skylordOwn(fight);
    const roll = own.roll;
    if (!roll) return;
    spend(state, roll.hazard);
    own.roll = null;
    if (roll.from >= 0) lieBlock(state, ctx, fight, body, rollPlace(roll, state.clock.tick));
  }

  /** After a Block Drop: the flight to the ring wall for a new block, counted once, in the rest's place (l.425, l.445). */
  /**
   * The loose chain worn on the body (beats.ts, `sayChain`: the family chain_body, "the body coils, steps or
   * flies"; the Ember Wyrm's collar chains). The moment is named in beats.ts alone; this is where a Skylord
   * calls it.
   * PICK (the family's row names no tick of a body that flies the whole fight; LA6-ashen-citadel.md l.101,
   * the rest after its Slab Drop, "Hovers briefly at the wall rim with collar chains swaying"): the tick a
   * flight of its own begins that the rider sees: a dive (the first tick of the strike of a Swoop or of a
   * Cross Swoop's dive) and the flight to the ring wall after a Block Drop.
   */
  function chain(ctx: Ctx, body: Enemy): void {
    sayChain(ctx, body);
  }

  /** The eye-spots of the tells, on their ticks (`skylordBlink`, its picks). */
  function eyes(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const own = skylordOwn(fight);
    if (own.phase !== 'tell') return;
    const tick = state.clock.tick;
    if (own.attack === 'call' && tick === own.from) skylordBlink(ctx, fight, body);
    if (own.attack === 'drop' && tick === Math.max(own.from, own.until - cueTicks(ctx, EYES))) skylordBlink(ctx, fight, body);
  }

  function flightNow(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const own = skylordOwn(fight);
    const tick = state.clock.tick;
    own.attack = '';
    if (bt.joint(state, ctx, fight, body, 'flight')) return;
    own.phase = 'flight';
    own.from = tick;
    own.until = tick + ctx.ticks(kitFor(state, ctx).drop.flightS);
    // PICK (l.425 "rest (it flies to the ring wall and tears a new block from it, 1.2 s ...)" and the cues'
    // "the rest after S2 Block Drop (1.2 s, every loop)" name no tick of the rest): the tick the rest begins.
    sayMoment(ctx, body, NEW_BLOCK, NEW_LOG);
    chain(ctx, body);
    // The place of the ring's wall, or the place inside the map's walls nearest it (inWalls).
    own.goal = { ...inWalls(state, wallNear(fight, body, own.aim), body.radius) };
  }

  /** The phase ends: what follows it. */
  function next(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const kit = kitFor(state, ctx);
    const own = skylordOwn(fight);
    const tick = state.clock.tick;
    switch (own.phase) {
      case 'start':
        return beginStep(state, ctx, fight, body, 0);
      case 'tell': {
        const hazard = state.hazards.find((h) => h.id === own.hazard);
        if (hazard) hazard.phase = 'live';
        own.phase = 'strike';
        own.from = tick;
        own.until = hazard ? hazard.endAt : tick;
        if (own.attack === 'swoop' || own.attack === 'cross') {
          // The dive: it is in the view again, and can be hit (l.421).
          aloft(own, body, 'air');
          body.targetable = true;
          chain(ctx, body);
        }
        if (own.attack === 'call') callFliers(state, ctx, fight);
        return;
      }
      case 'strike': {
        spend(state, own.hazard);
        own.hazard = -1;
        if (own.attack === 'drop') {
          // The block stays where it fell (l.444). The rest that follows is the flight to the ring wall for a
          // new block, counted once (l.425, l.445).
          const mark = own.goal;
          const roll = own.roll;
          const told = roll ? state.hazards.find((h) => h.id === roll.hazard) : undefined;
          if (roll && told) {
            // The land's block rolls on, on its own clock, while the Skylord flies to the wall: it lies where
            // it halts (`rollOn`).
            roll.from = tick;
            roll.until = told.endAt;
            told.phase = 'live';
            // "the drum rolls along its 3.0 L lane after it lands" (game-plan/sound/cues.tsv, the Great Roc's
            // drum roll; LA4-scorched-wastes.md l.123): the tick the roll begins.
            sayMoment(ctx, body, DRUM_ROLL);
            told.shape = rolledPart(rollLine(roll), kit.drop.roll?.wideL ?? 0, 0, 0);
          } else {
            haltRoll(state, ctx, fight, body);
            lieBlock(state, ctx, fight, body, mark);
          }
          return flightNow(state, ctx, fight, body);
        }
        if (own.attack === 'call') return liftNow(state, ctx, fight, body);
        if (own.attack === 'cross' && own.dive === 1 && own.stop >= 0) {
          // PICK (the land card of the Keep l.126 "A block can stop either dive of the cross" names no fate of
          // the second lane when the first dive ends against a block): the second lane is cancelled, as when
          // its own check fails (l.465), and what takes the perch's place follows the first dive.
          const second = state.hazards.find((h) => h.id === own.preview);
          if (second) second.phase = 'spent';
          own.preview = -1;
          own.secondStop = -1;
        } else if (own.attack === 'cross' && own.dive === 1) {
          // The second lane's own way-out check when its fill starts (l.158, l.465): if it fails the lane is
          // cancelled and the perch follows the first dive.
          const second = state.hazards.find((h) => h.id === own.preview);
          const tellS = tellSeconds(ctx.data, own, kit.cross.tellS);
          own.preview = -1;
          // The lane as it was laid: the card's rectangle, a box (role.ts, laneTold); the way-out check
          // reads it (role.ts, ownShape; BUILD-36, the box readers).
          // WHY wholeOf (the keeper's row O1979, weighed Dec 9, 2026): the hazard is this role's own second
          // lane, read back by its id (own.preview), and no line of the role or of a signature of it lays a
          // lane with a hole: the word narrows the type and fills nothing. Were a lane ever laid with one,
          // the fill is wrong toward the lane's cancelling only (a way out inside the hole is not counted):
          // the frame's check takes whole shapes alone (role.ts, Frame.wayOut), and Frame takes no new door.
          const lane = second ? ownShape(wholeOf(second.shape)) : null;
          if (second && lane && frame.wayOut(state, ctx, fight, state.rider.pos, tellS, [lane])) {
            second.own['mark_state'] = 'tell';
            if (second.mark) delete second.mark.preview;
            // The second lane's tell begins: its 'lock' (`laneLocks`).
            laneLocks(ctx, body, kit.cross, own.second);
            own.hazard = second.id;
            own.dive = 2;
            // It banks out of the view at the end of the first lane; its shadow slides to the second's start.
            // Where the dive left it (the perch's place: no step in one tick).
            const at = onLane(own.lane, kit.insideL, perchAlong(own.lane, kit.insideL, state.field.bounds ?? null));
            body.pos.x = at.x;
            body.pos.y = at.y;
            own.lane = own.second;
            own.stop = own.secondStop;
            own.secondStop = -1;
            climb(own, body, inWalls(state, onLane(own.second, kit.insideL, startAlong(own.second, kit.insideL, state.field.bounds ?? null)), body.radius));
            own.phase = 'tell';
            own.from = tick;
            own.until = second.liveAt;
            return;
          }
          if (second) second.phase = 'spent';
          own.secondStop = -1;
        }
        return perch(state, ctx, fight, body);
      }
      case 'perch':
        own.crashed = false;
        setOpen(state, ctx, fight, false, tick);
        return beginStep(state, ctx, fight, body, own.step + 1);
      case 'recovery':
        // "it takes off again" (l.456); the land's rest follows (l.425).
        aloft(own, body, 'air');
        return restNow(state, ctx, fight, body);
      case 'flight':
      case 'rest':
        return beginStep(state, ctx, fight, body, own.step + 1);
      case 'toMiddle':
        return;
      case 'opening':
        setOpen(state, ctx, fight, false, tick);
        own.loop += 1;
        bt.fresh(fight);
        aloft(own, body, 'air');
        return beginStep(state, ctx, fight, body, 0);
    }
  }

  /**
   * The place of the ring wall the Skylord flies to for a new block (l.425).
   * PICK (l.425 "it flies to the ring wall" names no place of it): the place of the wall nearest it, its body
   * just inside; from the ring's very middle, the place on its last aim.
   */
  function wallNear(fight: BossFight, body: Enemy, aim: number): { x: number; y: number } {
    const ring = fight.ring!;
    const out = dist(body.pos, ring);
    const u = out > 0 ? { x: (body.pos.x - ring.x) / out, y: (body.pos.y - ring.y) / out } : unitOf(aim);
    const r = Math.max(0, ring.r - body.radius);
    return { x: ring.x + u.x * r, y: ring.y + u.y * r };
  }

  /** What the body does in its phase on this tick. */
  function act(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const kit = kitFor(state, ctx);
    const own = skylordOwn(fight);
    const tick = state.clock.tick;
    const ring = fight.ring!;
    // Its flight at Run (l.421); a slow of the weapons slows it (LR67).
    const stride = ((own.pace ?? kit.flyLs) * body.slowMult) / ctx.data.stepHz;
    switch (own.phase) {
      case 'tell':
        if (own.attack === 'drop') {
          stepToward(body, own.goal, stride);
        } else if (own.attack === 'swoop' || own.attack === 'cross') {
          // The shadow reaches the lane's start as the tell ends, whatever the way.
          stepToward(body, own.goal, dist(body.pos, own.goal) / Math.max(1, own.until - tick));
        }
        break;
      case 'strike': {
        const hazard = state.hazards.find((h) => h.id === own.hazard);
        const share = (tick - own.from + 1) / Math.max(1, own.until - own.from);
        if (own.attack === 'swoop' || own.attack === 'cross') {
          // The dive: the front of what hurts runs the lane from wall to wall at the fixed pace; the body is
          // the middle of it, and never nearer a wall than its perch: the ring's wall, or a wall of the map
          // (perchAlong), so that it lands where it is and nothing steps; nor nearer the wall behind it than
          // where it began (startAlong).
          const front = own.lane.length * share;
          const wide = own.attack === 'swoop' ? kit.swoop.wideL : kit.cross.wideL;
          if (hazard) hazard.shape = leadingBand(own.lane, wide, kit.swoop.leadingL, front);
          const bounds = state.field.bounds ?? null;
          const at = onLane(own.lane, kit.insideL, Math.max(startAlong(own.lane, kit.insideL, bounds), Math.min(front - kit.swoop.leadingL / 2, perchAlong(own.lane, kit.insideL, bounds))));
          body.pos.x = at.x;
          body.pos.y = at.y;
        } else if (own.attack === 'call') {
          if (hazard) hazard.shape = shriek(body, kit, share, false);
        }
        break;
      }
      case 'flight':
        stepToward(body, own.goal, stride);
        break;
      case 'rest': {
        // PICK (l.421 "flies at Run over the arena" names no place it keeps to between attacks): it flies at
        // the rider, as the Breaker walks at him (l.249), and stops where its body meets his.
        const rider = state.rider.pos;
        const room = dist(rider, body.pos) - (body.radius + ctx.data.number('rider_body_radius_L'));
        if (room > 0) stepToward(body, rider, Math.min(room, stride));
        break;
      }
      case 'toMiddle':
        if (stepToward(body, own.goal, stride)) {
          aloft(own, body, 'ground');
          own.phase = 'opening';
          own.from = tick;
          own.until = tick + ctx.ticks(kit.openingS);
          setOpen(state, ctx, fight, true, own.until);
        }
        break;
      default:
        break;
    }
    holdInRing(ring, body);
    // Inside the map's walls, aloft as on the ground (inWalls; BUILD-37 9 (b)): where the ring's wall and a
    // wall of the map cross, the map's holds (the contract's walls' seam).
    const at = inWalls(state, body.pos, body.radius);
    if (at !== body.pos) {
      body.pos.x = at.x;
      body.pos.y = at.y;
    }
  }

  return stamped({
    role: 'Skylord',
    key: SKYLORD_KEY,
    kitOf: skylordKit,
    ringR: (data) => data.number('boss_arena_radius_L'),
    bodySize: (data, land) => {
      const kit = skylordKit(data, land);
      return { bodyR: kit.bodyR, hurtR: kit.hurtR };
    },

    begin(state, ctx, fight, body) {
      layOwn<SkylordOwn>(fight, SKYLORD_KEY, {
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
        air: 'air',
        hazard: -1,
        preview: -1,
        dive: 0,
        lane: { ...NO_LANE },
        second: { ...NO_LANE },
        goal: { x: body.pos.x, y: body.pos.y },
        marks: [],
        blocks: [],
        fallen: 0,
        roll: null,
        lay: null,
        stop: -1,
        secondStop: -1,
        crashed: false,
        asked: false,
        ...beatsOwn(),
      });
      // It comes in flying (l.417), and its body says so from the fight's first moment (aloft).
      aloft(skylordOwn(fight), body, 'air');
      // The stronger form's flight is its own loop, "the whole fight ... in place of" the plain form's
      // (game-plan/sound/cues.tsv, gargoyle_second_wings; seraph_eight_wings "while the Dread form flies and
      // rests"): said once, as the fight begins.
      if (skylordOwn(fight).strong) sayMoment(ctx, body, FOUR_WINGS, EIGHT_WINGS);
      seamsFor(state)?.begin?.(state, ctx, fight, body);
    },

    /**
     * A tick of the entry (role.ts, `entry`): the moments the plan names by an entry key. "third entry pose,
     * after the glide down: wings flare and the bird screams" (game-plan/sound/cues.tsv, the Great Roc's
     * entry scream; LA4-scorched-wastes.md l.114); the Moth's eye-spots on its "Entry key 3", the stronger
     * form's alone; the Moth's squeak, "also Entry key 4 (line 123 `a dry squeak`)" (cues.tsv, moth_squeak;
     * the map of the shared entry sound, coverage.tsv: "moth_squeak at entry key 4"), both forms'. Each on the
     * first tick of its key. The land's signature is asked after (beat.ts, BeatSeams.entry).
     */
    entry(state, ctx, fight, body) {
      const own = skylordOwn(fight);
      const tick = state.clock.tick;
      if (entryKeyBegins(ctx, ENTRY_SCREAM, tick, own.from)) sayMoment(ctx, body, ENTRY_SCREAM);
      if (entryKeyBegins(ctx, EYES, tick, own.from)) skylordBlink(ctx, fight, body);
      if (entryKeyBegins(ctx, SQUEAK, tick, own.from)) sayMoment(ctx, body, SQUEAK);
      seamsFor(state)?.entry?.(state, ctx, fight, body);
    },

    move(state, ctx, fight, body) {
      const own = skylordOwn(fight);
      const tick = state.clock.tick;
      stepBody(ctx, body, () => {
        bt.pre(state, ctx, fight, body);
        // A block crumbles away when its time is over (skylord.block_life_s); a block a lane under way ends at
        // lies until that dive has ended (SkylordSeams.lane).
        const lies = (b: Block): boolean => tick < b.until || b.id === own.stop || b.id === own.secondStop;
        keepBlocks(state, ctx, own, lies, 'spent');
        // The land's block that rolls rolls on its own clock, a held tick too.
        rollOn(state, ctx, fight, body);
        // A Freeze holds its flight, its rest, its perch and its opening, and no tell and no dive (LR67).
        if (own.phase !== 'start' && held(state, fight, body, own, committedOf(own))) return;
        // The land's signature may stagger it; a strike under way is never broken.
        if (own.phase !== 'start' && own.phase !== 'strike' && own.phase !== 'opening' && own.phase !== 'beat') {
          const stagger = seamsFor(state)?.staggers?.(state, ctx, fight, body) ?? null;
          if (stagger) bt.stand(state, ctx, fight, body, stagger.openS, stagger.at ? inWalls(state, stagger.at, body.radius) : null, bt.cut(state, ctx, fight, body), true);
        }
        if (own.phase === 'beat') bt.step(state, ctx, fight, body);
        else if (own.phase !== 'toMiddle' && tick >= own.until) next(state, ctx, fight, body);
        blockFalls(state, ctx, own, body);
        eyes(state, ctx, fight, body);
        act(state, ctx, fight, body);
      });
      // T49: last on every tick, a held one too: the key of a Rookery Call stands while the bag says its tell
      // is under way, and is gone on the tick the tell ends or is broken off (role.ts, keepEntryMarks). In a
      // beat or a stand the key is the beats' own: a beat that tells its helpers' marks (beat.ts, keepTold).
      if (own.phase !== 'beat') keepEntryMarks(fight, own.phase === 'tell' && own.attack === 'call', own.until, tick);
      hush(state, ctx, fight, body);
    },

    /**
     * A Rise again (LR34; l.196): its marks are spent, an opening closes, it rests for the seconds given and
     * starts its loop again from the first attack, with plain tells. Its fallen blocks stay.
     */
    rest(state, ctx, fight, body, seconds) {
      const own = skylordOwn(fight);
      const tick = state.clock.tick;
      if (own.phase === 'start') return;
      // What lies stays (l.196 "Lingering pools, clouds and caltrop patches stay"; role.ts, lyingOf): a signature's ground
      // that stays (beat.ts, `lying`); the role's own hazards are attacks in flight and marks, and go.
      spendButLying(state, body, bt.lying(state, fight));
      // A drum that rolls halts where it is, a fallen block as the others ("its fallen blocks stay"); the
      // lane of a block that has not landed is gone with the other marks.
      haltRoll(state, ctx, fight, body);
      own.hazard = -1;
      own.preview = -1;
      own.dive = 0;
      own.stop = -1;
      own.secondStop = -1;
      own.crashed = false;
      own.asked = false;
      bt.clear(state, fight);
      // T49: a call given up in its tell is told no more, at once (BossFight.entryMarks).
      keepEntryMarks(fight, false, tick, tick);
      if (fight.open) setOpen(state, ctx, fight, false, tick);
      own.phase = 'rest';
      own.attack = '';
      own.from = tick;
      own.until = tick + ctx.ticks(seconds);
      // The place before the loop's first: the rest's end begins the place after it.
      own.step = -1;
      own.rose = true;
      aloft(own, body, 'air');
      body.targetable = true;
      body.vel.x = 0;
      body.vel.y = 0;
    },

    /** The body is shut while a beat holds it under (Role.shut, role.ts; beat.ts): no tick of a status pays. */
    shut(_state, _ctx, fight) {
      return bt.shut(fight);
    },

    /**
     * A hit on the Skylord's own body goes to its signature's `hit` (beat.ts). A hit on another body of the
     * fight is a hit on a fallen block: the block whose target that body is, or else the block that body
     * stands in (SkylordSeams.struck). A block has a body a weapon reaches where its signature asked a
     * `target` of `landed`; that body's bar is made whole again on every hit. A tick of a status is no hit
     * (role.ts, isTick): it is told to no signature.
     */
    hit(state, ctx, fight, body, dealt, hit) {
      const own = skylordOwn(fight);
      if (own.phase === 'start') return;
      if (body.id === fight.enemyId) return bt.hit(state, ctx, fight, body, dealt, hit);
      const mine = state.enemies.find((e) => e.id === fight.enemyId);
      const block = own.blocks.find((b) => b.part === body.id) ?? own.blocks.find((b) => blockDist(b, body.pos) <= b.r);
      if (!mine || !block) return;
      if (block.part === body.id) body.hp = body.maxHp;
      // BUILD-57 point 4, "A TICK IS DAMAGE AND NEVER A HIT. Where a card counts hits ... a status tick is
      // none" (F1: the Ember Wyrm's slab "breaks after 3 hits from the rider's weapons", LA6 l.107): a tick
      // of a status on a block is told to no signature; the bar is whole again all the same.
      if (isTick(hit)) return;
      const struck = seamsFor(state)?.struck?.(state, ctx, fight, mine, block, dealt) ?? null;
      if (!struck) return;
      if (struck.breaks) keepBlocks(state, ctx, own, (b) => b.id !== block.id, 'shattered');
      if (struck.openS === null || own.phase === 'beat') return;
      // "dropping it onto the basalt floor in a ... open grounded stagger" (LA6 l.107): it drops where it
      // hovers. A dive under way is flown out first: the stand is played at the loop's next joint.
      if (own.phase === 'strike') {
        own.queued = { openS: struck.openS, coins: 0, skip: 0, slowTo: null };
        return;
      }
      bt.stand(state, ctx, fight, mine, struck.openS, null, bt.cut(state, ctx, fight, mine), true);
      // The slab grounds the Wyrm only for this stand. A cancelled Swoop
      // skips the perch, so the stand itself must lift it before pursuit.
      if (own.inter) own.inter.ground = true;
    },

    /**
     * The Skylord dies: its fallen blocks go with it on this step, solid and all (ENEMIES-bosses.md l.161
     * "When a boss dies, everything it made is cleared at once"; the lead's ruling of Dec 7, 2026, 5:01 PM
     * MT: l.161 governs at a boss's death, and the 6.0 s of l.444 is the block's life while its maker
     * lives), their targets with them, with no kill and no reward. The way-out check counts a block by the
     * field's solids, so it counts none from here.
     * PICK (l.161 names no word of such a block's end): the bag's `gone` says it `spent`, as one whose
     * time is over, and the field tells its barrier lowered. To undo: a word of its own in BlockEnd.
     * Killed out of the view (a tick of a status pays on it there: BUILD-57 point 3 (a), state 6), it is
     * set where it is next seen: in the air over its shadow's place, a target again, so that its death is
     * played and the frame lays what it pays where it is seen (BUILD-57 point 3 (d) "A BOSS'S DEATH IS
     * SEEN WHOLE AND PAYS ONCE"; the frame's die() reads the body's place after this). Its shadow's place
     * is the body's own, held inside the ring's wall and the map's on every tick (act): nothing steps.
     */
    died(state, ctx, fight, body) {
      const mine = skylordOwn(fight);
      // T49: a call the death breaks off is told no more, at once (BossFight.entryMarks).
      keepEntryMarks(fight, false, state.clock.tick, state.clock.tick);
      if (mine.air === 'out') {
        aloft(mine, body, 'air');
        body.targetable = true;
      }
      keepBlocks(state, ctx, mine, () => false, 'spent');
    },
  }, { swoop: 'S1', drop: 'S2', call: 'S3', cross: 'S4' }, { recovery: 'call' });
}
