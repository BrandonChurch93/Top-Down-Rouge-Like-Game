// The Bombardier (game-plan/ENEMIES-bosses.md section 2.3, l.356 to l.416): the kit's loop of Bo1 Keg Lob,
// Bo2 Fuse Roll, Bo3 Powder Ring and, on the stronger form, Bo4 Great Barrel. "Its blasts hurt its own side"
// (l.362): a helper caught in a blast dies and a blast that catches the Bombardier takes a share of its
// health and stuns it, open. Helpers: up to the cap of the land's Swarmers, called at the start of each loop.
//
// It stands on the seam of role.ts: one object, its state under the one key `bombardier` of fight.own, plain
// data. The frame keeps the warning, the ring, the body, the damage and the death. A land's signature changes
// it only through BombardierSeams (below) and the seams every role has (beat.ts).
//
// No number of the game is typed here: every one is read by its name (the settings bombardier.*, the kit
// cards Bo1 to Bo4). What a card's field holds without a measure of its own is read by the data's view of
// the kit cards' numbers (kitNumber).
//
// THE CLOCKS. A keg's ring is a hazard on its own clock (`blasts` of the bag): it locks, it bursts when its
// tell ends, it is spent when its strike ends, whatever the Bombardier does meanwhile ("A mark and its
// strike never come apart", l.161). The rolling keg of a Fuse Roll is on its own clock too (`roll`).
//
// HOW IT MOVES (l.362 "keeps 3 to 4 L away at Walk; when the rider comes within 2 L it waddles away at
// Run"): by bombardier.keep_from_L, bombardier.keep_to_L and bombardier.flee_within_L (DV17), in its rests.
// The stun of its own blast (l.362 "is stunned for 1.5 s, open"): bombardier.self_blast_stun_s (DV17), or
// the seconds the land's signature gives (the seam `blasted`). Each is read `namedOrNull`: on a data set
// that names none of a length the ride of that length is off, and with no seconds the stun is no time.
// THE RUN OF THE GREAT BARREL (l.410 "then it runs away at Run"; the manager's ruling BUILD-28, 3a, of Dec 3,
// 2026: "It runs straight from the spot where the barrel is set, at Run, by the way that stays open
// longest"): `barrelWay` and `act`, below. Nothing is built for a rider in its way: what its body and his do
// where they meet is the frame's and the rider's (addendum 008).
//
// WAITS:
// - The frame's hand for a blast of its own that would end its health: the death is the frame's and asks a
//   weapon (boss.damage); a blast of its own takes no health it cannot spare (the pick is below).
// - A solid prop on the lane of a Fuse Roll (l.154; LR71, the props stop no mark): the lane ends at the
//   first wall, the ring's or the map's (role.ts, toFirstWall), and at no prop.
// - The kegs on its back, the ground keg and the great barrel (LR106, l.370) are a picture of supply, the
//   art's: the bag holds what the picture needs (the kegs thrown, the roll, the rings that wait).
import { TAU } from '../../core/math';
import { bossHelperCap, kitCard, kitCardDurationS, kitCardNumber, kitNumber, proseNumber } from '../../data/index';
import { addHazard, enemyById, leftOf, rightOf, wholeOf } from '../contract/index';
import type { AnyShape, BossFight, BoxShape, Ctx, DamageClass, Enemy, Hazard, Shape, SimData, SolidShape, State, Tick, Vec } from '../contract/index';
import { beats, beatsOwn, sameShape } from './beat';
import type { BeatMark, BeatSeams, BeatsOwn, Ground, ToldMark } from './beat';
import { sayBeat, sayKeyedBeat, sayMoment } from './beats';
import { addPart, angleTo, dist, fleeStep, footingOf, held, holdOnGround, laneBox, laneTold, layOwn, leadingBand, namedOrNull, noRound, ownOf, fallBegins, rideToward, sayFall, seamsOf, setOpen, spendButLying, stepBody, strongerForm, tellSeconds, toFirstWall, toRingWall, toSolid, unitOf, stamped } from './role';
import type { Footing, Frame, LoopOwn, Ring, Role, RoleKit, Round, Signature } from './role';

/** The key of fight.own this role keeps its state under. */
export const BOMBARDIER_KEY = 'bombardier';
/**
 * The word of the stun of a blast of its own: what the stand is taken up by (Role.go) and, while that stand
 * stands, the pose its bag says beside its phase (role.ts, LoopOwn.pose), for its body's painter.
 */
const BLASTED = 'blasted';

/**
 * How many ways round the spot of a Great Barrel are tried where a prop or a map's wall cuts its way across
 * the ring short (barrelWay): the fineness of a reckoning, the code's own, and no number of the game.
 */
const WAYS = 64;

/** Its attacks, by the word a joint and a seam name them: Bo1, Bo2, Bo3, Bo4. */
export type BombardierAttack = 'lob' | 'roll' | 'ring' | 'barrel';

export type BombardierPhase = 'start' | 'windup' | 'tell' | 'strike' | 'recovery' | 'rest' | 'opening' | 'beat';

/** A ring a keg bursts in, in world space. */
export interface Keg {
  x: number;
  y: number;
  r: number;
}

/** A ring of an attack, as a signature is asked or told of it. */
export interface Blast extends Keg {
  attack: BombardierAttack;
  /** Its number among the rings of its attack, from 0, in the order they locked. */
  nth: number;
}

/** A ring that caught a body of the Bombardier's, as `blasted` is asked of it. */
export interface Caught extends Blast {
  /** The id of the body it caught: the fight's first body (fight.enemyId), or the second (`twin`). */
  caught: number;
}

/** A ring whose strike is over, as a signature is told of it. */
export interface Burst extends Blast {
  /** True when it hit the knight. */
  hit: boolean;
  /** True when it caught the Bombardier itself. */
  self: boolean;
  /** True when it caught the Bombardier's second body (`twin`); left out when it did not. */
  twin?: true;
  /** The ids of the helpers that died in it. */
  fell: number[];
  /**
   * True when the solids `raises` answered for this ring would take the knight's counted way out of the
   * marks that stand in their tell (the frame's check, role.ts, Frame.wayOut: a way out of the marks alone,
   * and none with the solids counted as `raised`): the signature raises none. Left out when a way out stands
   * with the solids, when the marks alone leave none, when no mark stands in its tell, and when `raises`
   * named none.
   */
  shut?: true;
}

/**
 * The seams of the Bombardier, besides those every role has (BeatSeams: begin, tick, beat, beatTick, hit).
 * Every seam is optional; null or no answer is "as the plain kit". The words of its loop, as a joint names
 * them: `lob`, `roll`, `ring`, `barrel`, `rest`, `opening`.
 */
export interface BombardierSeams extends BeatSeams {
  /**
   * Asked each time an attack of the loop would begin, and again after each stand it answered. With a place
   * the Bombardier comes there at Walk and stands for the seconds, open while they are more than none, and
   * the attack is asked for again; with `skip` the attack is left out and what follows it follows.
   * `waitS`: having come there it first stands that long, shut, and the open seconds follow the wait (a
   * stand of a wait alone is never open: LA8-dawnreach-terrace.md, the Arbiter's sidestep).
   * With `plain` the plain attack takes the attack's place (ENEMIES-bosses.md l.144, l.145: the Keg Lob,
   * `plainInstead`): it begins at once from where the Bombardier stands, the attack is not asked for
   * again, and what follows the attack in the loop follows the Keg Lob. For a signature whose own way to
   * an attack has failed (a walk that did not arrive), as the kit's own walk before a Powder Ring ends.
   */
  before?(state: State, ctx: Ctx, fight: BossFight, body: Enemy, attack: BombardierAttack): { at: Vec | null; openS: number; waitS?: number } | { skip: true } | { plain: true } | null;
  /**
   * Asked when rings would lock, before their way-out check: each ring of a Keg Lob (`nth` its number, from
   * 0), the end ring of a Fuse Roll, the four of a Powder Ring, the one of a Great Barrel. The answer's rings
   * stand in the place of the kit's (another place, another size, more or fewer); `also` are marks that
   * lock, tell and strike with them and are checked with them (a class null is a neutral mark, no hazard);
   * `delayS` is how long after the tell's end each ring bursts, a number a ring.
   */
  rings?(state: State, ctx: Ctx, fight: BossFight, body: Enemy, attack: BombardierAttack, nth: number, rings: Keg[]): { rings: Keg[]; also?: BeatMark[]; delayS?: number[] } | null;
  /** Told when rings have locked (they passed the check): as they stand, `nth` the number of the first. */
  locked?(state: State, ctx: Ctx, fight: BossFight, body: Enemy, attack: BombardierAttack, nth: number, rings: Keg[]): void;
  /**
   * Asked at each call of helpers (the loop's own, l.362, and a beat's own at its places), before any is
   * born and only where the cap leaves room: `behaviour` is the helpers' (the kit's, or the beat's), `marks`
   * the places they would enter on (the kit's points of the ring wall, or the beat's own), `room` how many
   * the cap leaves room for. The answer's marks stand in the place of them, in their order: one helper a
   * mark, never more born than the room; null leaves them as they are. The frame still moves a mark the
   * rider stands too near (l.108, boss_helper_clearance_L; role.ts, Frame.helper).
   */
  calls?(state: State, ctx: Ctx, fight: BossFight, body: Enemy, behaviour: string, marks: Vec[], room: number): Vec[] | null;
  /**
   * Told each helper born of a call, on the tick of its birth, after the frame has put it on its mark:
   * `nth` is its number among the helpers born of that call, from 0 (a mark the frame gave no body for
   * takes none). The signature may write in the helper's own bag (what its land's rule reads at birth).
   */
  called?(state: State, ctx: Ctx, fight: BossFight, body: Enemy, helper: Enemy, nth: number): void;
  /**
   * Asked when a blast catches a helper, before it dies: true when the signature takes the helper for its
   * own (it does not die of this blast; what becomes of it is the signature's).
   */
  catches?(state: State, ctx: Ctx, fight: BossFight, body: Enemy, helper: Enemy, blast: Blast): boolean;
  /**
   * Asked when a blast of its own has caught the Bombardier and taken its share: the seconds it is stunned,
   * open, in the place of the kit's. `blast.caught` is the id of the body caught: the fight's first body, or
   * the second (`twin`), of which it is asked apart, with the same ring; `body` is the first on both.
   */
  blasted?(state: State, ctx: Ctx, fight: BossFight, body: Enemy, blast: Caught): { openS: number } | null;
  /**
   * Asked of a ring whose strike is over, just before `burst` is told of it: the solids its burst would
   * raise on the field (the signature raises them itself, in `burst`; the role raises none). With an answer
   * the role asks the frame's way-out check of every mark of the boss's that stands in its tell, as one mark:
   * of the marks alone, and then with these counted as raised; where the first finds a way out and the
   * second none, `burst` is told `shut`
   * (LA5-frostpeak-pass.md l.83 "never raises a cluster where it would leave the knight no counted way out
   * (LR29); that blast then leaves none"). No answer, or none named: nothing is asked of the frame.
   */
  raises?(state: State, ctx: Ctx, fight: BossFight, body: Enemy, blast: Burst): readonly SolidShape[] | null;
  /** Told when a ring's strike is over. The answer is ground laid beside the loop (beat.ts). */
  burst?(state: State, ctx: Ctx, fight: BossFight, body: Enemy, blast: Burst): Ground | null;
  /**
   * Asked once on every tick the Bombardier is moved, a held tick too, after its clocks (what `burst` told on
   * this tick is known). Each ground of the answer is laid beside the loop as `burst`'s is (beat.ts,
   * `ground`: its own check, its own tell, lingering when it stays); one with no way out is not laid. A
   * signature finds what was laid among state.hazards by the ground's name and the body's id.
   */
  lays?(state: State, ctx: Ctx, fight: BossFight, body: Enemy): Ground[] | null;
  /**
   * Asked on every tick of a rest: the band it keeps from the rider, in the place of the kit's
   * (bombardier.keep_from_L, bombardier.keep_to_L): beyond `toL` it walks in to it, nearer than `fromL` it
   * backs off to it, both at Walk; one keep is a band of no width. The length it flees within stays the
   * kit's (LA6-ashen-citadel.md l.79 to l.85, the Cannon Warden's keep).
   */
  keeps?(state: State, ctx: Ctx, fight: BossFight, body: Enemy): { fromL: number; toL: number } | null;
  /**
   * Asked when an attack that is thrown from a place would begin (today the Fuse Roll alone): the place its
   * lane starts, in the place of the front edge of the Bombardier's own body; the lane is aimed from there
   * at the rider. The Bombardier stands and faces the rider as it does (LA6-ashen-citadel.md l.79 to l.85:
   * the roll is the Hammer Warden's). A second body's front edge is the signature's to add.
   */
  from?(state: State, ctx: Ctx, fight: BossFight, body: Enemy, attack: BombardierAttack): Vec | null;
  /**
   * Asked on every tick the Bombardier is moved, a held tick too, after its clocks: the boss's second body
   * (LA6-ashen-citadel.md l.79 to l.85, Crossfire: two wardens, "their shared health bar"). With the first
   * answer the role lays it at `at`, once: a part of the boss's by the name, a circle of the radius, that
   * shares the boss's bar (the frame's word `ai.shared`: index.ts, `damage`) and that a weapon may aim at.
   * From then on it walks toward the `at` of each tick's answer at Walk, round the solid props, and stands on
   * a tick with no answer. It is laid by for good by the frame alone, at the fight's end. The loop stays the
   * first body's: which of the two throws is the signature's to say (`from`, `rings`). A blast that catches
   * it: `blasted`, with its id.
   * `run`: on that tick it goes at Run in the place of Walk (l.77 "both wardens break into a heavy clanking
   * jog outward at Run speed"). `open`: on that tick it stands open (the frame's word `ai.open`) and stands
   * still, as in a blast's stand, with no seconds of its own (l.76, l.77 "2.0 s open for both wardens": the
   * kit's opening is the first body's, and the signature says it of the second tick for tick).
   */
  twin?(state: State, ctx: Ctx, fight: BossFight, body: Enemy): { name: string; at: Vec; radiusL: number; run?: true; open?: true } | null;
  /**
   * Asked on every tick but those of the walk in, an opening and a beat. An answer breaks off what it does:
   * rings not yet burst and a keg not yet rolling are cleared, what strikes finishes (l.160), it stands open
   * for the seconds, and what follows the attack follows the stand. With `blast` it takes the share of a
   * blast of its own first (a blast the signature made that the kit's rule is to count for).
   */
  staggers?(state: State, ctx: Ctx, fight: BossFight, body: Enemy): { openS: number; blast?: boolean } | null;
  /**
   * Asked on every tick it stands open in a stand (the kit's stun, a signature's stand), where `staggers` is
   * not asked. An answer with `blast` takes the share of a blast of its own and it stands open to the later
   * of the stand's own end and the answer's seconds from that tick: a stand is never cut short, and what
   * followed it follows. An answer without `blast` does nothing there (LA4-scorched-wastes.md l.100: the
   * husk's burst "takes `bombardier.self_blast_share` and flips [it] ... for `dungroller.overturn_open_s`",
   * whatever it stood in). A seam of its own, so that a card that answers `staggers` is asked as before.
   */
  staggersInStand?(state: State, ctx: Ctx, fight: BossFight, body: Enemy): { openS: number; blast?: boolean } | null;
  /** Asked when an attack's recovery would begin: it stands open for the seconds in the recovery's place. */
  recovers?(state: State, ctx: Ctx, fight: BossFight, body: Enemy, attack: BombardierAttack): { openS: number } | null;
  /**
   * Asked wherever the role says its pose (`sayPose`: the end of each tick, after a hit, a Rise again and a
   * stun) while the tell or the strike of an attack runs: the land's word for what the body does there, where
   * that is another thing than the attack's own tell or strike (the Powder-Badger hunts for the rider he has
   * lost, kit/REQUESTS.md R163); null for none. The word is the bag's pose (LoopOwn.pose) for as long as the
   * seam answers it and the tell or the strike runs; no rule reads it. It changes nothing of the fight: the
   * seam is asked to read, and writes nothing.
   */
  pose?(state: State, fight: BossFight): string | null;
  /**
   * Told of a Rise again ('rose': the role has spent its marks and begun its rest) and of the fight's end
   * ('died'), each once and apart: what a signature raised or keeps waiting for the whole fight is its own
   * to lower then (LA4-scorched-wastes.md l.70; LA3-blighted-mire.md l.85 "vent once per fight").
   */
  ended?(state: State, ctx: Ctx, fight: BossFight, body: Enemy, why: 'rose' | 'died'): void;
}

interface Card {
  name: string;
  tellS: number;
  recoveryS: number;
}

export interface BombardierKit extends RoleKit {
  ringR: number;
  /** The land's rest between two attacks and the opening at the loop's end. */
  restS: number;
  openingS: number;
  /** Its Walk and its Run, in L a second. */
  walkLs: number;
  runLs: number;
  /** How it keeps from the rider (l.362; `bombardier.keep_from_L`, `.keep_to_L`, `.flee_within_L`, named since DV17); null on a data set that names none. */
  keepFromL: number | null;
  keepToL: number | null;
  fleeL: number | null;
  /** A blast of its own: the share of its health, and the seconds of the stun (`bombardier.self_blast_stun_s`, named since DV17; null on a data set that names none). */
  selfShare: number;
  stunS: number | null;
  helperCap: number;
  /** The behaviour of its helpers (l.105 "Bombardier, the land's Swarmers"). */
  helper: string;
  lob: Card & { class: DamageClass; count: number; radiusL: number; gapS: number; windupS: number; strikeS: number };
  roll: Card & { class: DamageClass; endClass: DamageClass; wideL: number; longL: number; radiusL: number; leadingL: number };
  ring: Card & { class: DamageClass; count: number; radiusL: number; awayL: number; strikeS: number };
  /** `marks` and `markS`: the fuse marks on the barrel's rim and the time each burns down (card Bo4, Tell, l.409). */
  barrel: Card & { class: DamageClass; radiusL: number; windupS: number; strikeS: number; marks: number; markS: number };
}


const cache = new WeakMap<SimData, Map<number, BombardierKit>>();

/** The Bombardier's kit in a land (the rest between attacks is the land's: boss_rest_by_land_s). */
export function bombardierKit(data: SimData, land: number): BombardierKit {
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
  const kit: BombardierKit = {
    entryS: proseNumber('boss_entry_s'),
    bodyR: data.number('enemy_boss_body_radius_L'),
    hurtR: data.number('enemy_boss_hurt_radius_L'),
    openBonus: data.number('open_bonus_boss'),
    ringR: data.number('boss_arena_radius_L'),
    restS: rest,
    openingS: data.number('boss_opening_s'),
    walkLs: data.number('speed_walk') * ride,
    runLs: data.number('speed_run') * ride,
    keepFromL: namedOrNull(data, 'bombardier.keep_from_L'),
    keepToL: namedOrNull(data, 'bombardier.keep_to_L'),
    fleeL: namedOrNull(data, 'bombardier.flee_within_L'),
    selfShare: data.number('bombardier.self_blast_share'),
    stunS: namedOrNull(data, 'bombardier.self_blast_stun_s'),
    helperCap: bossHelperCap('Bombardier'),
    helper: 'Swarmer',
    lob: {
      name: kitCard('Bo1').name,
      // Card Bo1, Strike (l.377): "the whole ring hurts at once, 0.15 s. Heavy."
      class: 'Heavy',
      // "three Landing rings", "throws are 0.4 s apart" (l.375), "Wind-up, 0.6 s before the first throw"
      // (l.376).
      count: kitNumber('Bo1', 'Tell', 'count'),
      radiusL: kitCardNumber('Bo1', 'Tell', 'radius_L'),
      gapS: kitNumber('Bo1', 'Tell', 'gap_s'),
      windupS: kitNumber('Bo1', 'Wind-up', 'before_s'),
      tellS: data.number('bombardier.lob.tell_s'),
      strikeS: kitCardNumber('Bo1', 'Strike', 'time_s'),
      recoveryS: kitCardDurationS('Bo1', 'Recovery'),
    },
    roll: {
      name: kitCard('Bo2').name,
      // Card Bo2, Strike (l.388): "it hurts what it touches (Hit) and bursts at the end of the lane (Heavy in
      // the end ring)".
      class: 'Hit',
      endClass: 'Heavy',
      wideL: kitCardNumber('Bo2', 'Tell', 'wide_L'),
      longL: kitCardNumber('Bo2', 'Tell', 'long_L'),
      radiusL: kitCardNumber('Bo2', 'Tell', 'radius_L'),
      // "a band as wide as the lane and 1 L deep at its front" (l.155).
      leadingL: data.number('boss_leading_edge_L'),
      tellS: data.number('bombardier.roll.tell_s'),
      recoveryS: kitCardDurationS('Bo2', 'Recovery'),
    },
    ring: {
      name: kitCard('Bo3').name,
      // Card Bo3, Strike (l.399): "all four burst together. Heavy."
      class: 'Heavy',
      // "four Landing rings of radius 1.5 L centred 2.5 L from the Bombardier" (l.397).
      count: kitNumber('Bo3', 'Tell', 'count'),
      radiusL: kitCardNumber('Bo3', 'Tell', 'radius_L'),
      awayL: kitNumber('Bo3', 'Tell', 'away_L'),
      tellS: data.number('bombardier.ring.tell_s'),
      strikeS: kitCardDurationS('Bo3', 'Strike'),
      // "Recovery: straight into the opening" (l.400).
      recoveryS: 0,
    },
    barrel: {
      name: kitCard('Bo4').name,
      // Card Bo4, Strike (l.411): "the barrel bursts. Heavy."
      class: 'Heavy',
      radiusL: kitCardNumber('Bo4', 'Tell', 'radius_L'),
      tellS: data.number('bombardier.barrel.tell_s'),
      windupS: kitCardDurationS('Bo4', 'Wind-up'),
      strikeS: kitCardDurationS('Bo4', 'Strike'),
      // "three fuse marks on its rim burn down one after another, 0.8 s each, so the rider can count" (l.409).
      marks: kitNumber('Bo4', 'Tell', 'count'),
      markS: kitCardNumber('Bo4', 'Tell', 'time_s'),
      // "Recovery: none for the barrel" (l.412).
      recoveryS: 0,
    },
  };
  byLand.set(land, kit);
  return kit;
}

/** A keg's ring on its own clock. */
export type Fuse = Blast & {
  /** Its hazard. */
  id: number;
  /** The tick it locked: of a Keg Lob's ring, the tick its keg was thrown. */
  from: Tick;
  liveAt: Tick;
  endAt: Tick;
  /** True once it has burst. */
  lit: boolean;
  self: boolean;
  /** True once it caught the second body (`twin`); left out until then. */
  twin?: true;
  fell: number[];
};

export type BombardierOwn = LoopOwn & BeatsOwn & {
  phase: BombardierPhase;
  strong: boolean;
  /** The rings that have locked and whose strike is not over. */
  blasts: Fuse[];
  /** A signature's marks that locked with rings: their hazards, and the neutral ones for the drawing. */
  also: { id: number; liveAt: Tick; endAt: Tick }[];
  neutral: AnyShape[];
  /**
   * Every mark a signature answered as `also` at a lock, while it stands, with the tick it locked and the
   * tick its tell is over (beat.ts, ToldMark; Ground.told). Left out until a signature answers one: the
   * plain kit's bag is as it was.
   */
  told?: ToldMark[];
  /** A Keg Lob under way: the tick of its first throw, the kegs thrown, whether a failed check cancelled the rest, and the tick the last thrown ring ends. */
  lob: { began: Tick; thrown: number; cancelled: boolean; ends: Tick };
  /**
   * The rolling keg of a Fuse Roll: its hazard (-1 when none rolls or waits), its lane from the front edge of
   * the body to the lane's end, the tick it starts to roll and the tick it comes to the end.
   * For the scene alone, no rule reads them (the lead's ruling of Dec 5, 2026, 8:49 AM MT): `heading`, the
   * way the lane runs, an angle, written once at the lock (a rolling keg never turns; it is the lane's own
   * and not `aim`, the body's facing, where a signature throws from another place); and `fx`, `fy`, the point
   * of the keg's front on this tick: the lane's start while it waits, then the front rim of the band that
   * hurts, written on each live tick (`clocks`), the lane's end on the last. When the keg is spent or cleared
   * (`id` -1) the three stand as they were last written.
   * PICK (ENEMIES-bosses.md l.155 "only its leading part" hurts names the keg's front and no middle of a
   * drawn keg): the point is the keg's FRONT edge; the painter sets his picture's middle back by his own
   * drawn radius.
   */
  roll: { id: number; x0: number; y0: number; x1: number; y1: number; length: number; liveAt: Tick; endAt: Tick; heading: number; fx: number; fy: number };
  /** A Great Barrel: where it is set, and where the rider stood when it was. */
  spot: { x: number; y: number };
  fled: { x: number; y: number };
  /** The way it runs from its Great Barrel, chosen on the first tick of its run; null until then. */
  way: number | null;
  /** How many blasts of its own it has taken in this fight. */
  blasted: number;
  /**
   * The kegs of its back frame (LR106, l.370): `out`, how many are off it; `of`, how many were off it when
   * the rest or the opening it is in began (0 outside one): they come back in it one at a time.
   */
  kegs: { out: number; of: number };
  /**
   * The second body (`twin`): its enemy's id, how many times it was laid (once; more only where something
   * took it off the field round the frame's hand, and it was laid anew), the tick its stand under a blast
   * ends (it stands open before it), and the turn it keeps round a solid prop. Left out until a signature
   * answers `twin`: the plain kit's bag is as it was.
   */
  twin?: { id: number; laid: number; openUntil: Tick; round: Round };
  /** Its ride when it flees: where it heads, the side it keeps along the wall, whether its last stride was along the wall. */
  head: number;
  turn: number;
  wall: boolean;
  /** The turn it keeps round a solid prop in its way (role.ts, roundSolids). */
  round: Round;
  /**
   * The walk in before a Powder Ring (`walksIn`, `ringNow`): the ticks of walking it has left, and whether
   * the ring's joint was asked before the walk began (the walk of `ringNow`). Left out while it walks in
   * for none: the bag of a fight in which it never stood too far out is as it was.
   */
  inward?: { left: number; asked: boolean };
};

export function bombardierOwn(fight: BossFight): BombardierOwn {
  return ownOf<BombardierOwn>(fight, BOMBARDIER_KEY);
}

/**
 * Its loop (l.366; the stronger form's l.406 "slotted after Powder Ring, before the opening").
 * PICK (l.406 against l.400 "Recovery: straight into the opening", which names the opening and not the
 * barrel; l.134 "each followed by a rest, and at the end of the loop an opening"): on the stronger form the
 * Powder Ring is no longer the loop's last attack, so the land's rest follows it and the Great Barrel
 * follows the rest.
 */
function orderOf(own: BombardierOwn): BombardierAttack[] {
  return own.strong ? ['lob', 'roll', 'ring', 'barrel'] : ['lob', 'roll', 'ring'];
}

/**
 * The frame's two words of a part that shares its boss's bar, in the part's `ai` bag (index.ts, SHARED_WORD
 * and OPEN_WORD; the boss agent's mail on Crossfire's door): `shared`, true from the tick it is laid, and
 * `open`, true while that body alone stands open. Words, no number of the game.
 */
const SHARED_WORD = 'shared';
const OPEN_WORD = 'open';

// The moments of the Bombardier that no attack's beat carries (beats.ts, sayMoment), each named here once.
/** A keg comes back onto its frame (the data keys it to every body). */
const RESUPPLY = 'B010';
/** The Smoke-Chain Bearer's cast coal falls toward its mark (LA8). */
const CAST = 'B669';
/** A jar is armed (LA3, the Marsh-Gas Ferryman's jar tick). */
const JAR = 'B132';
/** The stronger form's added attack begins (LA3, the Ferryman's cage rattle). */
const CAGE = 'B136';

const circle = (k: Keg): Shape => ({ kind: 'circle', x: k.x, y: k.y, r: k.r });
const blastOf = (f: Fuse): Blast => ({ attack: f.attack, nth: f.nth, x: f.x, y: f.y, r: f.r });

/** The Bombardier, on the frame's hand. */
export function bombardier(frame: Frame, signs: readonly Signature<BombardierSeams>[] = []): Role<BombardierKit> {
  function kitFor(state: State, ctx: Ctx): BombardierKit {
    return bombardierKit(ctx.data, state.meta.level.land);
  }

  /** The seams of the land's signature; null in a land whose signature was not handed in. */
  function seamsFor(state: State): BombardierSeams | null {
    return seamsOf(signs, 'Bombardier', state.meta.level.land);
  }

  function phase(state: State, ctx: Ctx, own: BombardierOwn, name: BombardierPhase, seconds: number): void {
    own.phase = name;
    own.from = state.clock.tick;
    own.until = state.clock.tick + ctx.ticks(seconds);
    // A phase that begins is no walk in (`ringNow` writes its walk after the phase it begins).
    if (own.inward !== undefined) delete own.inward;
    // The kegs off the frame come back in a rest or an opening (LR106, l.370; `kegsBack`).
    own.kegs.of = name === 'rest' || name === 'opening' ? own.kegs.out : 0;
  }

  /**
   * "the whistle of each falling keg" (l.375): of each keg of a Keg Lob in the air ("each keg lands at the
   * end of its fill and bursts", l.377), the family's cue of a thrown thing that falls toward its mark
   * (role.ts, sayFall) and the Smoke-Chain Bearer's own of its cast coal, each on the tick its fall's cue
   * begins (role.ts, fallBegins). A keg whose ring is gone before it lands (a Rise again) says nothing more.
   */
  function kegsFall(state: State, ctx: Ctx, own: BombardierOwn, body: Enemy): void {
    const tick = state.clock.tick;
    for (const b of own.blasts) {
      if (b.attack !== 'lob' || b.lit || tick >= b.liveAt) continue;
      sayFall(ctx, body, tick, b.from, b.liveAt);
      if (fallBegins(ctx, CAST, tick, b.from, b.liveAt)) sayMoment(ctx, body, CAST);
    }
  }

  /**
   * A jar is armed (game-plan/sound/cues.tsv, the Marsh-Gas Ferryman's jar tick: "one tick for each jar that
   * is armed: each of the three jars of Bo1, the four jars set down in Bo3, and the three counted ticks of
   * Bo4 (0.8 s apart)"). Named here once; a body the data keys no such cue to says nothing.
   */
  function jar(ctx: Ctx, body: Enemy): void {
    sayMoment(ctx, body, JAR);
  }

  /**
   * The jars of a Powder Ring and the counted ticks of a Great Barrel, each on its tick of the tell.
   * PICK (card Bo3, l.397 "four fuses lit, one after another" and l.398 "Wind-up, 0.8 s inside the tell: it
   * drops the ground keg and the three kegs" name no tick of a jar, and the data names the wind-up's time in
   * no number): the card's count of jars, the first on the tick the tell begins and each as long after the
   * one before it as the tell's length shared among them.
   * PICK (card Bo4, l.409 "three fuse marks on its rim burn down one after another, 0.8 s each, so the rider
   * can count" names no tick of a mark in a tell a first loop plays longer, l.146): each mark's tick is the
   * one it begins to burn on, counted back from the burst, so that the last burns down as the barrel bursts;
   * in a longer tell the first begins that much later.
   */
  function jarsOfTell(state: State, ctx: Ctx, own: BombardierOwn, body: Enemy): void {
    if (own.phase !== 'tell') return;
    const kit = kitFor(state, ctx);
    const tick = state.clock.tick;
    if (own.attack === 'ring') {
      const n = kit.ring.count;
      for (let k = 0; k < n; k++) if (tick === own.from + Math.floor((k * (own.until - own.from)) / n)) jar(ctx, body);
    }
    if (own.attack === 'barrel') {
      const each = ctx.ticks(kit.barrel.markS);
      for (let k = 0; k < kit.barrel.marks; k++) if (tick === own.until - (kit.barrel.marks - k) * each) jar(ctx, body);
    }
  }

  /**
   * The re-supply (LR106, l.370): "What left comes back before the next attack's tell starts, never during a
   * tell: in the rest or the opening that follows, each missing keg rises into its slot ... one at a time,
   * each with the keg clink" (game-plan/sound/cues.tsv, "Bombardier re-supply"). A keg off the frame is one
   * a Keg Lob threw (l.370 "Keg Lob shows 3, 2, 1, 0 on the frame") or the frame's whole after a Powder Ring
   * ("drops the ground keg and the three from the frame"); a Fuse Roll "leaves the frame full", and the
   * stronger form carries no small kegs in view: none comes back and nothing is said.
   * PICK (the cue's row, "the kegs come back onto the frame in the recovery", against l.370 "in the rest or
   * the opening that follows"): l.370, the ruling that names the frame; the Keg Lob's own recovery "pats the
   * empty slot on its frame" (l.378).
   * PICK (l.370 "one at a time" names no time between two kegs): they are spread evenly over the rest or
   * the opening, each as far from the next as the first is from the phase's start and the last from its end,
   * one a tick at most; on a tick a Freeze holds none rises. Kegs still off the frame when an attack begins
   * are back unheard ("never during a tell").
   */
  function kegsBack(state: State, ctx: Ctx, own: BombardierOwn, body: Enemy): void {
    const n = own.kegs.of;
    if (n <= 0 || own.kegs.out <= 0 || (own.phase !== 'rest' && own.phase !== 'opening')) return;
    // The next to rise, counted from one.
    const k = n - own.kegs.out + 1;
    if (state.clock.tick - own.from < Math.floor((k * (own.until - own.from)) / (n + 1))) return;
    sayMoment(ctx, body, RESUPPLY);
    own.kegs.out -= 1;
  }

  /** A tell begins. */
  function tell(state: State, ctx: Ctx, fight: BossFight, own: BombardierOwn, attack: BombardierAttack, tellS: number): Tick {
    own.attack = attack;
    bt.count(fight, attack);
    phase(state, ctx, own, 'tell', tellS);
    return own.until;
  }

  function liveHelpers(state: State): number {
    let live = 0;
    for (const e of state.enemies) if (e.form === 'helper' && !e.gone) live += 1;
    return live;
  }

  /**
   * Where its helpers come in.
   * PICK (l.362 "called at the start of each loop in through the ring wall" names no place on the wall;
   * l.107 "through the ring wall or on an entry mark"): as many places as its cap, evenly round the ring
   * wall, set so that none is on the bearing from the rider to the Bombardier (none comes in through its
   * own back, where it stands by the wall): the first half a share round from that bearing. The frame moves
   * a place the rider stands too near (l.107, boss_helper_clearance_L).
   */
  function entryMarks(state: State, fight: BossFight, body: Enemy, kit: BombardierKit): Vec[] {
    const ring = fight.ring!;
    const back = angleTo(state.rider.pos, body.pos, bombardierOwn(fight).aim);
    const marks: Vec[] = [];
    for (let k = 0; k < kit.helperCap; k++) {
      const u = unitOf(back + (TAU * (k + 1 / 2)) / kit.helperCap);
      marks.push({ x: ring.x + u.x * ring.r + 0, y: ring.y + u.y * ring.r + 0 });
    }
    return marks;
  }

  /** "Helpers: up to 3 of the land's Swarmers ..., called at the start of each loop" (l.362): as many as the cap leaves room for. */
  function callHelpers(state: State, ctx: Ctx, fight: BossFight, body: Enemy, behaviour: string, count: number, at: Vec[] | null = null): void {
    const kit = kitFor(state, ctx);
    const seams = seamsFor(state);
    let room = Math.min(count, kit.helperCap - liveHelpers(state));
    const kitMarks = at ?? entryMarks(state, fight, body, kit);
    // The signature's seam (BombardierSeams.calls): asked only where a helper can be born, so that a call
    // the cap leaves no room for is nothing to it; with no seam, or its null, the marks are the kit's.
    const marks = room > 0 ? (seams?.calls?.(state, ctx, fight, body, behaviour, kitMarks, room) ?? kitMarks) : kitMarks;
    let nth = 0;
    for (const mark of marks) {
      if (room <= 0) break;
      const born = frame.helper(state, ctx, fight, behaviour, mark);
      if (!born) continue;
      room -= 1;
      seams?.called?.(state, ctx, fight, body, born, nth);
      nth += 1;
    }
  }

  /**
   * Rings lock: the signature may change them, the way-out check runs on all that locks together (LR29;
   * l.144), and each ring is a hazard on its own clock. `with_` are the kit's marks that lock with the rings
   * and are no ring (the lane of a Fuse Roll); `lag` is how many ticks after the tell's end the rings burst
   * (the roll of the keg). Gives false when the check finds no way out: nothing was laid.
   * PICK (l.158 "each later mark gets its own way-out check when it shows" names no part of the marks that
   * showed before it): a later ring is checked together with the rings that have locked and not yet burst,
   * since a place under one of them is no way out.
   */
  function lock(
    state: State, ctx: Ctx, fight: BossFight, body: Enemy,
    card: { name: string; class: DamageClass; strikeS: number },
    attack: BombardierAttack, nth: number, kitRings: Keg[], tellS: number, lag: number, with_: AnyShape[],
  ): boolean {
    const own = bombardierOwn(fight);
    const seams = seamsFor(state);
    const changed = seams?.rings?.(state, ctx, fight, body, attack, nth, kitRings) ?? null;
    const rings = changed?.rings ?? kitRings;
    const also = changed?.also ?? [];
    const marks: AnyShape[] = [...with_, ...rings.map(circle)];
    // What hurts is checked, and a neutral mark that tells ground to come there (`lands`).
    for (const m of also) if (m.class !== null || m.lands === true) marks.push(m.shape);
    if (marks.length === 0) return false;
    for (const b of own.blasts) if (!b.lit) marks.push(circle(b));
    if (!frame.wayOut(state, ctx, fight, state.rider.pos, tellS, marks)) return false;
    const liveAt = state.clock.tick + ctx.ticks(tellS) + lag;
    // "Rings and cones hurt on the impact moment only, unless the card gives a live time" (l.157).
    const strike = Math.max(1, ctx.ticks(card.strikeS));
    const raw = frame.raw(state, ctx, card.class);
    /**
     * The printed word of a Great Barrel's Landing ring (card Bo4, l.409 "three fuse marks on its rim burn
     * down one after another ... so the rider can count"; the contract's 'fuse', types.ts DANGER_MARK_KINDS,
     * "a word the MAKER of a hazard writes"): the ring's own circle, shown from the tick of the tell, with
     * the tick its tell began (H6), from which the scene counts the share of the tell that is spent. The
     * three fuses on the rim are the painter's; nothing of the rules reads the word.
     * PICK (l.409 names the card's one ring; the contract says "the Great Barrel's Landing ring"; neither
     * names the rings a land's signature lays in its place, BombardierSeams.rings): every ring this lock
     * lays for the attack `barrel` carries the word, the card's own and a signature's alike.
     */
    const fuse = (r: Keg): Pick<Hazard, 'mark' | 'tellAt'> | Record<string, never> =>
      attack === 'barrel' ? { mark: { kind: 'fuse', shape: circle(r), from: state.clock.tick }, tellAt: state.clock.tick } : {};
    rings.forEach((r, k) => {
      const from = liveAt + ctx.ticks(changed?.delayS?.[k] ?? 0);
      // A blast is spent by its first landed hit: it hits the knight once.
      const hazard = addHazard(state, {
        ownerId: body.id, owner: 'boss', attack: card.name, class: card.class, phase: 'tell', shape: circle(r),
        liveAt: from, endAt: from + strike, once: true, raw, own: {}, ...fuse(r),
      });
      own.blasts.push({ id: hazard.id, attack, nth: nth + k, x: r.x + 0, y: r.y + 0, r: r.r, from: state.clock.tick, liveAt: from, endAt: from + strike, lit: false, self: false, fell: [] });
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
    seams?.locked?.(state, ctx, fight, body, attack, nth, rings);
    return true;
  }

  /** The tick the last of an attack's rings ends. */
  function lastEnd(own: BombardierOwn, attack: BombardierAttack): Tick {
    let end = 0;
    for (const b of own.blasts) if (b.attack === attack && b.endAt > end) end = b.endAt;
    return end;
  }

  // -------------------------------------------------------------------------------------------------
  // Its own side

  /**
   * The share of a blast of its own (l.362 "it loses a share of health (`bombardier.self_blast_share`)").
   * PICK (l.362 names no whole the share is of; BALANCE.md l.1031 "Share of its health a Bombardier loses to
   * its own blast"): of its whole health.
   * PICK (no line names a Bombardier that dies of its own blast, and the death is the frame's, which asks
   * the weapon of a hit, boss.damage): a blast of its own never takes its last health: where the share is
   * all it has left or more, it takes none.
   * HELD, whatever the data says of the share (the lead's order of Dec 4, 2026, 2:02 PM MT: a share under
   * nothing added health past the full): a blast of its own never adds health; a share that is no loss
   * (nothing, less than nothing, no number) takes none.
   */
  function share(fight: BossFight, body: Enemy, kit: BombardierKit): void {
    const loss = kit.selfShare * body.maxHp;
    if (loss > 0 && loss < body.hp) body.hp -= loss;
    bombardierOwn(fight).blasted += 1;
  }

  /**
   * A blast of its own has caught it: the share, and the stun, open (l.362).
   * PICK (l.362 names the stun's seconds and not what it takes the place of; l.253 and l.263 give the
   * Breaker's Wall Stun "instead of the recovery, and in place of the next rest"; the land cards write the
   * stun in the recovery's place, LA5 "0.6 s; or 1.5 s open self-blast stun"): the stun takes the place of
   * what is left of the attack under way and of the rest after it; the loop's next attack follows it, or the
   * opening at the loop's end. While it stands open already (an opening, a signature's stand) the blast
   * takes its share and stuns no more.
   */
  function selfBlast(state: State, ctx: Ctx, fight: BossFight, body: Enemy, blast: Blast): void {
    const kit = kitFor(state, ctx);
    const own = bombardierOwn(fight);
    share(fight, body, kit);
    if (own.phase === 'start' || own.phase === 'opening' || own.phase === 'beat') return;
    const openS = seamsFor(state)?.blasted?.(state, ctx, fight, body, { ...blast, caught: body.id })?.openS ?? kit.stunS;
    if (openS === null) return;
    bt.cut(state, ctx, fight, body);
    bt.stand(state, ctx, fight, body, openS, null, BLASTED, true);
    sayPose(state, fight, own);
  }

  /**
   * THE WORD OF THE STUN OF ITS OWN BLAST (the keeper's row O1558; the giants' painter's line in
   * src/world/bodies/big/badger.ts: "A `beat` of his is the singed paw of Hold Still OR the stun of a blast of
   * his own ... The self-blast's four keys are in the part and play under a word of their own (`blasted`, the
   * word the role's stand already carries, bombardier.ts selfBlast), which no item says today"; the contract
   * builder's line of Dec 11, 2026, 7:30 AM MT: the door stands, BossFight.pose with LoopOwn.pose, "the word
   * is yours to write"). While the stand of its own blast stands the bag says `blasted` (LoopOwn.pose: the
   * frame hands it to the scene in the place of the phase); the key goes when that stand is over, however it
   * ended (its seconds, a Rise again, a beat laid over it). The phase's word, its ticks and the open flag stay
   * as they were; no rule reads a pose. Called where a stand begins or may have ended: after the stun is
   * laid, at the end of each tick, after a Rise again and after a hit.
   * PICK (l.362 "stunned for 1.5 s, open" names the stun of its OWN blast; the painter's line names that
   * stand alone): the stagger of a land's signature (the seam `staggers`, with a blast's share or without)
   * and every beat say no word, and the phase is the pose there as before: what such a stand shows is its
   * land's. To undo: say the word in `move` where `stagger.blast === true`.
   *
   * THE LAND'S WORD (the keeper's row O3560; kit/REQUESTS.md R163; BombardierSeams.pose): while the tell or
   * the strike of an attack runs, the land's signature may say a word for what the body does there, and the
   * bag says it for as long as the seam answers it. With it the bag says the tick the word's stretch ends
   * (LoopOwn.poseUntil), which the painter's keys are counted back from (`poseEnd`); both go with the word.
   */
  function sayPose(state: State, fight: BossFight, own: BombardierOwn): void {
    if (own.phase === 'beat' && own.inter !== null && own.inter.next === BLASTED) {
      own.pose = BLASTED;
      if (own.poseUntil !== undefined) delete own.poseUntil;
      return;
    }
    const word = own.phase === 'tell' || own.phase === 'strike' ? seamsFor(state)?.pose?.(state, fight) ?? null : null;
    const end = word === null ? null : poseEnd(state, own);
    if (word !== null) own.pose = word;
    else if (own.pose !== undefined) delete own.pose;
    if (end !== null) own.poseUntil = end;
    else if (own.poseUntil !== undefined) delete own.poseUntil;
  }

  /**
   * The tick the stretch of a land's word ends, where the role knows it; null else (the phase's end is the
   * stretch's). Asked while a tell or a strike runs (`sayPose`).
   * PICK (LA1-borderland-keep.md l.94 "It holds the lit keg, sniffing, until the fuse burns its paw: it
   * yelps, drops the keg" names the end of the one word a land says today and no rule for a word's end; the
   * seam `recovers` is asked when the strike ends, and that is where the keg drops): a land's word said in a
   * tell or a strike ends when the attack's strike ends. In a strike that is the phase's own end. In the
   * tell of a Keg Lob whose later kegs were cancelled it is the tick `next` will give the strike: the later
   * of the tell's end and the last drawn ring's (`lob.ends`). In every other tell the role says none: the
   * strike's end is not known before the tell's. Never on the first tick of a tell (role.ts,
   * LoopOwn.poseUntil: the frame's tell beat says the phase's end there). To undo: give null here, and the
   * act's end is the phase's as before.
   */
  function poseEnd(state: State, own: BombardierOwn): Tick | null {
    if (own.phase === 'strike') return own.until;
    if (own.attack !== 'lob' || !own.lob.cancelled || state.clock.tick <= own.from) return null;
    return Math.max(own.until, own.lob.ends);
  }

  // -------------------------------------------------------------------------------------------------
  // The second body (`twin`)

  /** The second body where it stands on the field; null where none was laid or it is gone. */
  function twinOf(state: State, fight: BossFight): Enemy | null {
    const kept = bombardierOwn(fight).twin;
    const part = kept ? enemyById(state, kept.id) : undefined;
    return part && !part.gone ? part : null;
  }

  /**
   * A blast has caught the second body (LA6-ashen-citadel.md l.81 "If any blast from one warden hits the
   * other warden, it deals `bombardier.self_blast_share` damage to their shared health bar and drops the
   * struck warden into a 1.5 s open stagger"): the share off the one bar, and the struck body alone stands
   * open (the frame's word `ai.open`: the bonus is the struck body's; fight.open stays the first body's).
   * PICK (l.81 "it deals `bombardier.self_blast_share` damage to their shared health bar" names one blast and
   * one bar, and not a blast that reaches both bodies): one blast takes one share, however many of the two
   * it catches (`shared`: the first body's catch took it). To undo: a share a body caught.
   * PICK (l.81 names the struck warden's stagger and not what becomes of the attack under way; l.160 "its
   * marks not yet live are cleared" is said of the boss's stagger, and the loop is the first body's): the
   * second body's stand cuts nothing of the loop; it stands where it is and walks no more until the stand
   * ends. An attack thrown from it while it stands is the signature's to hold back (`before`).
   * As the first body's (selfBlast): while it stands open already the blast takes its share and stuns no
   * more, and with no seconds named (no answer, no stun of the kit's) it takes the share alone.
   */
  function twinBlast(state: State, ctx: Ctx, fight: BossFight, body: Enemy, part: Enemy, blast: Blast, shared: boolean): void {
    const kit = kitFor(state, ctx);
    const kept = bombardierOwn(fight).twin!;
    const tick = state.clock.tick;
    if (!shared) share(fight, body, kit);
    // Open already: by a blast's stand, or by the signature's word as the last tick wrote it.
    if (tick < kept.openUntil || part.ai[OPEN_WORD] === true) return;
    const openS = seamsFor(state)?.blasted?.(state, ctx, fight, body, { ...blast, caught: part.id })?.openS ?? kit.stunS;
    if (openS === null) return;
    kept.openUntil = tick + ctx.ticks(openS);
    part.ai[OPEN_WORD] = tick < kept.openUntil;
  }

  /**
   * One tick of the second body: laid with the first answer of `twin`, then walked to the place of each
   * answer at Walk, or at Run where the answer says so (its own slow on its stride, as the first body's),
   * standing while it stands open: by a blast's stand, or on a tick the answer says `open`.
   * A Freeze on it holds its walk, and its opening is longer by the hold (LR67; ENEMIES-bosses.md l.161: the
   * rule of role.ts `held`, on the second body, which neither tells nor strikes by the role's hand).
   */
  function tendTwin(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const own = bombardierOwn(fight);
    const tick = state.clock.tick;
    const spec = seamsFor(state)?.twin?.(state, ctx, fight, body) ?? null;
    let part = twinOf(state, fight);
    if (!part) {
      if (!spec) return;
      part = addPart(state, ctx, body, spec.name, spec.at, spec.radiusL, body.maxHp);
      part.hp = body.hp;
      part.ai[SHARED_WORD] = true;
      part.targetable = true;
      own.twin = { id: part.id, laid: (own.twin?.laid ?? 0) + 1, openUntil: own.twin?.openUntil ?? tick, round: noRound() };
    }
    const kept = own.twin!;
    const frozen = tick < part.stunUntil;
    if (frozen && tick < kept.openUntil) kept.openUntil += 1;
    const open = tick < kept.openUntil || spec?.open === true;
    part.ai[OPEN_WORD] = open;
    const second = part;
    stepBody(ctx, second, () => {
      if (!spec) return;
      second.radius = spec.radiusL;
      second.hurtRadius = spec.radiusL;
      if (open || frozen) return;
      const ring = fight.ring!;
      const footing = footingOf(state);
      const kit = kitFor(state, ctx);
      const stride = ((own.pace ?? (spec.run === true ? kit.runLs : kit.walkLs)) * second.slowMult) / ctx.data.stepHz;
      rideToward(footing, ring, second, spec.at, Math.min(stride, dist(second.pos, spec.at)), kept.round);
      holdOnGround(footing, ring, second);
    });
  }

  /**
   * A ring bursts: its hazard is live and its own side is judged, once.
   * PICK (l.362 "helpers caught in a blast die, and if a blast catches the Bombardier itself" names no
   * measure of caught and no moment): a body is caught when the ring reaches its hurt circle on the tick the
   * ring bursts (l.157 "hurt on the impact moment").
   * PICK (l.362 "die", against l.110 "fade ... not a kill"): a helper caught dies as a body dies
   * (enemies.kill, with no weapon): what a death with no weapon counts for is the enemies' reading.
   * PICK (l.411 "Any of its other kegs or ground kegs inside the ring go off with it" names no measure of
   * inside): a keg is inside when the middle of its ring is; it bursts on the same tick, and a keg the barrel
   * set off sets off no other (`setOff`).
   */
  function light(state: State, ctx: Ctx, fight: BossFight, body: Enemy, b: Fuse, setOff = false): void {
    const own = bombardierOwn(fight);
    const seams = seamsFor(state);
    const tick = state.clock.tick;
    b.lit = true;
    const hazard = state.hazards.find((h) => h.id === b.id);
    if (hazard && hazard.phase === 'tell') hazard.phase = 'live';
    if (b.attack === 'barrel' && !setOff) {
      for (const o of [...own.blasts]) {
        if (o.lit || dist(o, b) > b.r) continue;
        const span = o.endAt - o.liveAt;
        o.liveAt = tick;
        o.endAt = tick + span;
        const waits = state.hazards.find((h) => h.id === o.id);
        if (waits) {
          waits.liveAt = o.liveAt;
          waits.endAt = o.endAt;
        }
        light(state, ctx, fight, body, o, true);
      }
    }
    for (const e of [...state.enemies]) {
      if (e.form !== 'helper' || e.gone || dist(e.pos, b) > b.r + e.hurtRadius) continue;
      if (seams?.catches?.(state, ctx, fight, body, e, blastOf(b)) === true) continue;
      ctx.modules.enemies.kill(state, ctx, e.id, null);
      b.fell.push(e.id);
    }
    const caught = !body.gone && dist(body.pos, b) <= b.r + body.hurtRadius;
    if (caught) {
      b.self = true;
      selfBlast(state, ctx, fight, body, blastOf(b));
    }
    // The second body is judged as the first is, on the same tick (the PICKs above: its hurt circle).
    const second = twinOf(state, fight);
    if (second && dist(second.pos, b) <= b.r + second.hurtRadius) {
      b.twin = true;
      twinBlast(state, ctx, fight, body, second, blastOf(b), caught);
    }
  }

  /**
   * True while something stands of a Fuse Roll whose keg has travelled: the keg on its lane, from the tick
   * the lane is live, and, its travel over, a ring of the roll that has not burst out (the burst at the
   * lane's end, l.388). A roll in its tell is none: nothing of it travels yet.
   */
  function rollStands(own: BombardierOwn, tick: Tick): boolean {
    return own.roll.id >= 0 ? tick >= own.roll.liveAt : own.blasts.some((b) => b.attack === 'roll');
  }

  /**
   * The Fuse Roll's 'end' (the contract, src/sim/contract/events.ts l.13 and l.14: "'end' when the attack's
   * travelling or standing thing is over", "sent only by a card whose cue needs them"): said where the keg
   * was last, through the frame's sender, which sends it for a body the data keys a line to under this
   * card and this beat and for no other (beats.ts, sayKeyedBeat). The data ends the loop of the keg's
   * travel by it (game-plan/sound/cues.tsv, "travel of Bo2 Fuse Roll"); no body is named here.
   * PICK (events.ts l.13 "'end' when the attack's travelling or standing thing is over" names no one thing
   * of a card that has two, the keg that travels and the burst that stands at the lane's end, l.388): it is
   * said once a roll, on the tick the LAST of them is over: after the burst where the roll bursts, at the
   * travel's end where a stagger cleared the burst (l.161), and at once where the roll is cut while the keg
   * travels (a Rise again, l.196; the body's death). A roll cut in its tell says none: nothing travelled.
   * The burst's ring strikes under the card's own name on the tick the travel ends, and the frame says that
   * 'strike' after this role's move; the data starts the loop at the card's 'strike', so an 'end' said at
   * the travel's end would be followed by a start on the same tick and the loop would sound on. To undo:
   * say it where `roll.id` is unset in `clocks`.
   */
  function rollEnds(ctx: Ctx, kit: BombardierKit, own: BombardierOwn, body: Enemy): void {
    sayKeyedBeat(ctx, body, kit.roll.name, kit.roll.class, 'end', { x: own.roll.fx, y: own.roll.fy });
  }

  /** The clocks of the rings, of the rolling keg and of a signature's marks: live when the tell ends, spent when the strike does. */
  function clocks(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const kit = kitFor(state, ctx);
    const own = bombardierOwn(fight);
    const tick = state.clock.tick;
    const seams = seamsFor(state);
    const roll = own.roll;
    const rolled = rollStands(own, tick);
    if (roll.id >= 0) {
      const hazard = state.hazards.find((h) => h.id === roll.id);
      if (tick >= roll.endAt) {
        if (hazard) hazard.phase = 'spent';
        roll.id = -1;
      } else if (tick >= roll.liveAt && hazard) {
        // "the keg rolls along the lane at Run; it hurts what it touches" (l.388): only its leading part
        // hurts, where it is on this tick (l.155).
        hazard.phase = 'live';
        const front = roll.length * Math.min(1, (tick - roll.liveAt + 1) / Math.max(1, roll.endAt - roll.liveAt));
        if (roll.length > 0) hazard.shape = leadingBand(roll, kit.roll.wideL, Math.min(kit.roll.leadingL, roll.length), front);
        // The keg's front, for the scene: the same sum, the point on the lane.
        if (roll.length > 0) {
          roll.fx = roll.x0 + ((roll.x1 - roll.x0) * front) / roll.length + 0;
          roll.fy = roll.y0 + ((roll.y1 - roll.y0) * front) / roll.length + 0;
        }
      }
    }
    for (const b of [...own.blasts]) {
      // A ring a stun cleared on this tick bursts no more.
      if (b.lit || tick < b.liveAt || !own.blasts.includes(b)) continue;
      light(state, ctx, fight, body, b);
    }
    const over = own.blasts.filter((b) => b.lit && tick >= b.endAt);
    if (over.length > 0) {
      own.blasts = own.blasts.filter((b) => !over.includes(b));
      for (const b of over) {
        const hazard = state.hazards.find((h) => h.id === b.id);
        // A blast that landed is spent by the rider's hand before its strike ends.
        const hit = !hazard || hazard.phase === 'spent';
        if (hazard) hazard.phase = 'spent';
        const told: Burst = { ...blastOf(b), hit, self: b.self, ...(b.twin === true ? { twin: true as const } : {}), fell: [...b.fell] };
        const rise = seams?.raises?.(state, ctx, fight, body, told) ?? null;
        if (rise !== null && rise.length > 0 && !clearWith(state, ctx, fight, rise)) told.shut = true;
        const ground = seams?.burst?.(state, ctx, fight, body, told) ?? null;
        if (ground) bt.ground(state, ctx, fight, body, ground);
      }
    }
    for (const p of own.also) {
      const hazard = state.hazards.find((h) => h.id === p.id);
      if (!hazard) continue;
      if (tick >= p.endAt) hazard.phase = 'spent';
      else if (tick >= p.liveAt && hazard.phase === 'tell') hazard.phase = 'live';
    }
    if (own.also.some((p) => tick >= p.endAt)) own.also = own.also.filter((p) => tick < p.endAt);
    // The last thing of a roll that travelled is over on this tick (`rollEnds`).
    if (rolled && !rollStands(own, tick)) rollEnds(ctx, kit, own, body);
  }

  /**
   * The way-out check of the marks that stand, asked for solids a signature would raise now (`raises`):
   * false when the solids would take the knight's way out of the marks of the boss's that stand in their
   * tell, checked as one mark (as a later ring is checked with the rings that stand: `lock`), in the
   * seconds to the soonest of them: the frame finds a way out of the marks alone, and none with the solids
   * counted as raised. The marks: every hazard of the boss's in its tell
   * (its shape whole, a hole filled: no shelter is counted that the check does not know), and every neutral
   * mark a lock counted that tells ground to come and whose tell runs yet (`told`).
   * PICK (LA5-frostpeak-pass.md l.83 "would leave the knight no counted way out (LR29)" names the check and
   * not its marks at a burst; LR29 is "run at the moment the mark locks"): the marks are those that stand in
   * their tell on this tick, and the time is what is left of the soonest tell: a place off all of them that
   * he reaches before the first is live. To undo: each mark apart, with its own time left.
   * PICK (the same line: "no counted way out" is said of a mark, ENEMIES-bosses.md l.144): where no mark
   * stands in its tell there is nothing to find a way out of, and the answer is true with nothing asked.
   * The next mark to lock counts the solid that then stands (the frame's own list).
   * PICK (the same line: it is the cluster that "would leave the knight no counted way out"): the frame is
   * asked of the marks alone first, and where it counts no way out of them the solids take none that was
   * there: the answer is true, and the check with the solids is not asked. Each mark had its own check when
   * it locked, over its whole tell (LR29); what is left of a tell at a burst is short, and the frame counts
   * no reach in it. MEASURED by SIGNS A on the real frame (Dec 4, 2026, 8:14 AM MT) with the one check of
   * the solids alone: at a Keg Lob ring's burst the soonest later ring is 15 ticks off and the reach is
   * nothing, so 79 clusters were shut in 72 Lobs and no box-in was played, against l.80 of the card ("Every
   * blast ... leaves a solid cluster"). The lead's word of Dec 4, 2026, 8:19 AM MT rules this reading, as a
   * marked one. To undo: ask the check with the solids alone.
   */
  function clearWith(state: State, ctx: Ctx, fight: BossFight, raised: readonly SolidShape[]): boolean {
    const tick = state.clock.tick;
    const marks: AnyShape[] = [];
    let soonest: Tick | null = null;
    const count = (shape: AnyShape, liveAt: Tick): void => {
      marks.push(shape);
      if (soonest === null || liveAt < soonest) soonest = liveAt;
    };
    // WHY wholeOf (the keeper's row O1979, weighed Dec 9, 2026; the words above, "a hole filled"): the
    // frame's check takes whole shapes alone (role.ts, Frame.wayOut) and Frame takes no new door, so a hole
    // cannot be handed to it. Filled, the check finds no way out through the hole and may answer false
    // where a way stood: wrong toward raising no solid only, never toward a solid that boxes the knight in.
    for (const h of state.hazards) if (h.owner === 'boss' && h.phase === 'tell' && tick < h.liveAt) count(wholeOf(h.shape), h.liveAt);
    const hazards = marks.length;
    for (const t of bombardierOwn(fight).told ?? []) {
      if (!t.counted || tick >= t.liveAt) continue;
      // A told mark that hurts is its hazard, counted above.
      if (marks.slice(0, hazards).some((m) => sameShape(m, t.shape))) continue;
      count(t.shape, t.liveAt);
    }
    if (soonest === null) return true;
    const tellS = (soonest - tick) / ctx.data.stepHz;
    if (!frame.wayOut(state, ctx, fight, state.rider.pos, tellS, marks)) return true;
    return frame.wayOut(state, ctx, fight, state.rider.pos, tellS, marks, raised);
  }

  // -------------------------------------------------------------------------------------------------
  // The tells

  /**
   * A keg is thrown (card Bo1, l.375): a Landing ring "where the rider is at the moment of its throw", with
   * its own tell and its own way-out check. Gives false when the check finds no way out: nothing was laid.
   */
  function throwKeg(state: State, ctx: Ctx, fight: BossFight, body: Enemy): boolean {
    const kit = kitFor(state, ctx);
    const own = bombardierOwn(fight);
    const c = kit.lob;
    const rider = state.rider.pos;
    const tellS = tellSeconds(ctx.data, own, c.tellS);
    if (!lock(state, ctx, fight, body, c, 'lob', own.lob.thrown, [{ x: rider.x, y: rider.y, r: c.radiusL }], tellS, 0, [])) return false;
    // It faces its throw.
    own.aim = angleTo(body.pos, rider, own.aim) + 0;
    own.lob.thrown += 1;
    // "each of the three jars of Bo1" (the Ferryman's jar tick): a jar is armed on the tick it is thrown.
    jar(ctx, body);
    // A keg is off the frame (LR106); the stronger form carries none in view.
    if (!own.strong) own.kegs.out += 1;
    own.lob.ends = lastEnd(own, 'lob');
    return true;
  }

  /**
   * Card Bo1, Keg Lob (l.372 to l.381), the Bombardier's plain attack (l.145): the wind-up before the first
   * throw, then the card's count of kegs, thrown one after another.
   * PICK (l.376 "Wind-up, 0.6 s before the first throw" against l.146 "plays every tell 0.2 s longer"): no
   * mark shows before the first throw, so the wind-up is no tell and a first loop does not lengthen it; each
   * ring's own tell is lengthened.
   */
  function startLob(state: State, ctx: Ctx, fight: BossFight): void {
    const kit = kitFor(state, ctx);
    const own = bombardierOwn(fight);
    own.attack = 'lob';
    bt.count(fight, 'lob');
    phase(state, ctx, own, 'windup', kit.lob.windupS);
    own.lob = { began: own.until, thrown: 0, cancelled: false, ends: 0 };
  }

  /** The later kegs of a Keg Lob are thrown on their ticks; one whose ring fails its check cancels itself and those after it (l.158). */
  function lobOn(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const kit = kitFor(state, ctx);
    const own = bombardierOwn(fight);
    const l = own.lob;
    if (own.attack !== 'lob' || (own.phase !== 'tell' && own.phase !== 'strike') || l.cancelled || l.thrown >= kit.lob.count) return;
    if (state.clock.tick < l.began + ctx.ticks(l.thrown * kit.lob.gapS)) return;
    if (throwKeg(state, ctx, fight, body)) {
      if (own.phase === 'strike') own.until = Math.max(own.until, l.ends);
      return;
    }
    l.cancelled = true;
    // "it and the ones after it are cancelled and the recovery starts" (l.158): when the rings that locked
    // have burst.
    if (own.phase === 'strike') own.until = Math.max(state.clock.tick, l.ends);
  }

  /**
   * Card Bo2, Fuse Roll (l.383 to l.392): a Charge lane of the card's width and length aimed at the rider,
   * from the front edge of its body (l.153) and no farther than the ring wall (l.154), "ending in a Landing
   * ring"; the lane and the ring lock together and are one way-out check. The keg rolls the lane at Run,
   * "Its travel time is the clipped length divided by the card's pace" (l.154), and bursts at its end.
   * PICK (l.385 "ending in a Landing ring of radius 2 L" names no middle): the ring's middle is the lane's end.
   * PICK (l.388 "it hurts what it touches (Hit)" against l.362 "Its blasts hurt its own side"): the rolling
   * keg's touch is no blast: it hurts the knight only; the burst at the lane's end is a blast.
   */
  function startRoll(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const kit = kitFor(state, ctx);
    const own = bombardierOwn(fight);
    const c = kit.roll;
    const ring = fight.ring!;
    const rider = state.rider.pos;
    const facing = angleTo(body.pos, rider, own.aim);
    // The lane's start: the front edge of its body (l.153), or the place the signature answers (from).
    const given = seamsFor(state)?.from?.(state, ctx, fight, body, 'roll') ?? null;
    const aim = given ? angleTo(given, rider, facing) : facing;
    const u = unitOf(aim);
    const from = given ? { x: given.x, y: given.y } : { x: body.pos.x + u.x * body.hurtRadius, y: body.pos.y + u.y * body.hurtRadius };
    const length = Math.max(0, Math.min(c.longL, toFirstWall(state.field.bounds ?? null, ring, from, aim)));
    const lane = { x0: from.x + 0, y0: from.y + 0, x1: from.x + u.x * length + 0, y1: from.y + u.y * length + 0, length };
    // The lane as it is told and checked: the card's rectangle (role.ts, laneTold), past neither end of the card.
    const mark: BoxShape = laneTold(lane, c.wideL);
    const tellS = tellSeconds(ctx.data, own, c.tellS);
    const travel = Math.max(1, ctx.ticks(length / kit.runLs));
    const end = { x: lane.x1, y: lane.y1, r: c.radiusL };
    if (!lock(state, ctx, fight, body, { name: c.name, class: c.endClass, strikeS: 0 }, 'roll', 0, [end], tellS, travel, [mark])) return plainInstead(state, ctx, fight);
    own.aim = facing + 0;
    const liveAt = tell(state, ctx, fight, own, 'roll', tellS);
    const hazard = addHazard(state, {
      ownerId: body.id, owner: 'boss', attack: c.name, class: c.class, phase: 'tell', shape: mark,
      liveAt, endAt: liveAt + travel, once: false, raw: frame.raw(state, ctx, c.class), own: {},
      // The card's rectangle for the paint ("Charge lane 1.0 L wide and 7 L long", l.386; BUILD-36 1 (e)).
      mark: { kind: 'lane', shape: laneBox(lane, c.wideL), from: state.clock.tick },
    });
    own.roll = { id: hazard.id, ...lane, liveAt, endAt: liveAt + travel, heading: aim + 0, fx: lane.x0, fy: lane.y0 };
  }

  /**
   * Card Bo3, Powder Ring (l.394 to l.402): the card's count of Landing rings, each the card's length from
   * the Bombardier, "straight ahead, behind, left and right of it (a plus shape, one ring on each side)",
   * locked together and checked as one mark; they burst together and "The middle is the Bombardier's own".
   * Its facing is its aim at the rider when the tell starts (l.152); left and right are the contract's.
   */
  function startRing(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const kit = kitFor(state, ctx);
    const own = bombardierOwn(fight);
    const c = kit.ring;
    const aim = angleTo(body.pos, state.rider.pos, own.aim);
    const rings = [aim, aim + TAU / 2, leftOf(aim), rightOf(aim)].slice(0, c.count).map((way) => {
      const u = unitOf(way);
      return { x: body.pos.x + u.x * c.awayL + 0, y: body.pos.y + u.y * c.awayL + 0, r: c.radiusL };
    });
    const tellS = tellSeconds(ctx.data, own, c.tellS);
    if (!lock(state, ctx, fight, body, c, 'ring', 0, rings, tellS, 0, [])) return plainInstead(state, ctx, fight);
    own.aim = aim + 0;
    // "Powder Ring drops the ground keg and the three from the frame" (LR106, l.370): the frame's whole, as
    // many as a Keg Lob throws ("Keg Lob shows 3, 2, 1, 0 on the frame"); the stronger form carries none.
    if (!own.strong) own.kegs.out = kit.lob.count;
    tell(state, ctx, fight, own, 'ring', tellS);
  }

  /**
   * Card Bo4, Great Barrel (the stronger form; l.406 to l.415): "one Landing ring of radius 3.5 L around the
   * spot where the barrel is set", where the Bombardier stands when the tell starts. After the wind-up "it
   * runs away at Run" (the ride is in `act`).
   */
  function startBarrel(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const kit = kitFor(state, ctx);
    const own = bombardierOwn(fight);
    const c = kit.barrel;
    const rider = state.rider.pos;
    const spot = { x: body.pos.x + 0, y: body.pos.y + 0 };
    const tellS = tellSeconds(ctx.data, own, c.tellS);
    if (!lock(state, ctx, fight, body, c, 'barrel', 0, [{ ...spot, r: c.radiusL }], tellS, 0, [])) return plainInstead(state, ctx, fight);
    own.spot = spot;
    own.fled = { x: rider.x + 0, y: rider.y + 0 };
    own.way = null;
    own.aim = angleTo(body.pos, rider, own.aim) + 0;
    own.head = angleTo(rider, body.pos, own.aim + TAU / 2) + 0;
    own.wall = false;
    tell(state, ctx, fight, own, 'barrel', tellS);
    // PICK (game-plan/sound/cues.tsv, the Ferryman's cage rattle, "Dread (stronger) form only: added attack
    // Bo4", names no tick of the attack; LA3-blighted-mire.md l.82, its first tell pose "cage pulls hood
    // back"): the tick the tell begins.
    sayMoment(ctx, body, CAGE);
  }

  /**
   * The plain attack in the place of an attack with no way out (l.144): the Keg Lob (l.145), which takes the
   * rest instead where its own first ring has none.
   */
  function plainInstead(state: State, ctx: Ctx, fight: BossFight): void {
    startLob(state, ctx, fight);
  }

  /** A rest begins (l.134). */
  function restNow(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const own = bombardierOwn(fight);
    own.attack = '';
    if (bt.joint(state, ctx, fight, body, 'rest')) return;
    phase(state, ctx, own, 'rest', kitFor(state, ctx).restS);
  }

  // -------------------------------------------------------------------------------------------------
  // The signature's beats and stands (beat.ts)

  const bt = beats({
    frame,
    bag: bombardierOwn,
    told: (fight) => bombardierOwn(fight).told ?? [],
    seams: seamsFor,
    round: (fight) => bombardierOwn(fight).round,
    go(state, ctx, fight, body, next, instead) {
      const own = bombardierOwn(fight);
      switch (next) {
        case 'rest':
          // What broke into a walk in whose ring was asked for already is over: the walk goes on (`ringNow`).
          if (own.inward?.asked === true) return ringNow(state, ctx, fight, body, own.step + 1);
          if (!instead) return restNow(state, ctx, fight, body);
          return beginStep(state, ctx, fight, body, own.step + 1);
        case 'opening':
          if (!instead) return beginStep(state, ctx, fight, body, orderOf(own).length);
          return newLoop(state, ctx, fight, body);
        case BLASTED:
          // The stun of its own blast took the place of the attack and of the rest after it.
          return beginStep(state, ctx, fight, body, Math.min(own.step + 1, orderOf(own).length));
        default:
          // An attack of the loop, by its name.
          if (!instead) return beginStep(state, ctx, fight, body, Math.max(0, own.step));
          return after(state, ctx, fight, body);
      }
    },
    cut(state, ctx, fight) {
      const own = bombardierOwn(fight);
      const tick = state.clock.tick;
      const word = own.phase === 'opening' ? 'opening' : own.phase === 'rest' || own.attack === '' ? 'rest' : own.attack;
      // "its marks not yet live are cleared; marks already striking finish" (l.160). A ring whose tell is
      // over on this tick is live on it, lit or about to be (`clocks` lights them one by one, and the first
      // may be the one that stuns): it bursts with the others ("burst together", l.394 to l.402).
      const unlit = new Set<number>();
      for (const b of own.blasts) if (!b.lit && tick < b.liveAt) unlit.add(b.id);
      for (const p of own.also) if (tick < p.liveAt) unlit.add(p.id);
      if (own.roll.id >= 0 && tick < own.roll.liveAt) {
        unlit.add(own.roll.id);
        own.roll.id = -1;
      }
      if (unlit.size > 0) {
        for (const h of state.hazards) if (unlit.has(h.id)) h.phase = 'spent';
        own.blasts = own.blasts.filter((b) => !unlit.has(b.id));
        own.also = own.also.filter((p) => !unlit.has(p.id));
      }
      own.neutral = [];
      if (own.told !== undefined) own.told = [];
      own.lob.cancelled = true;
      if (fight.open) setOpen(state, ctx, fight, false, tick);
      return word;
    },
    busy(_state, fight) {
      const own = bombardierOwn(fight);
      return own.phase === 'start' || own.phase === 'windup' || own.phase === 'tell' || own.phase === 'strike';
    },
    // To a stand's place it walks: its own gait where it does not flee (l.362).
    stride: (state, ctx, fight, body) => ((bombardierOwn(fight).pace ?? kitFor(state, ctx).walkLs) * body.slowMult) / ctx.data.stepHz,
    plain(state, ctx, fight, _body, next) {
      if (next === 'rest' || next === 'opening') return false;
      plainInstead(state, ctx, fight);
      return true;
    },
    helpers(state, ctx, fight, body, behaviour, count, at) {
      callHelpers(state, ctx, fight, body, behaviour, count, at);
    },
  });

  // -------------------------------------------------------------------------------------------------
  // The loop

  /** "(helpers called)" (l.366): at the start of each loop. */
  function loopStart(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const kit = kitFor(state, ctx);
    callHelpers(state, ctx, fight, body, kit.helper, kit.helperCap);
    beginStep(state, ctx, fight, body, 0);
  }

  function newLoop(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const own = bombardierOwn(fight);
    own.loop += 1;
    bt.fresh(fight);
    loopStart(state, ctx, fight, body);
  }

  function beginStep(state: State, ctx: Ctx, fight: BossFight, body: Enemy, step: number): void {
    const kit = kitFor(state, ctx);
    const own = bombardierOwn(fight);
    const order = orderOf(own);
    own.step = step;
    if (step >= order.length) {
      // The loop's end: it sits on a keg, open (l.368).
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
      if ('plain' in first) {
        // What was off the frame is back before the tell (LR106, l.370), as before any attack of the loop.
        own.kegs = { out: 0, of: 0 };
        return plainInstead(state, ctx, fight);
      }
      return bt.stand(state, ctx, fight, body, first.openS, first.at, attack, false, first.waitS ?? 0);
    }
    // What was off the frame is back before the tell (LR106, l.370).
    own.kegs = { out: 0, of: 0 };
    switch (attack) {
      case 'lob': return startLob(state, ctx, fight);
      case 'roll': return startRoll(state, ctx, fight, body);
      case 'ring': return ringNow(state, ctx, fight, body, step);
      case 'barrel': return startBarrel(state, ctx, fight, body);
    }
  }

  /**
   * How far outside the place a Powder Ring may be told from it stands, in L: nought or less where it may
   * tell. The place: no farther from the middle of a locked ring than the ring's radius less the card's
   * length to its kegs, so that the middle of every keg of the plus lies inside the wall.
   */
  function tooFarOut(fight: BossFight, body: Enemy, kit: BombardierKit): number {
    const ring = fight.ring!;
    if (!ring.locked) return 0;
    return dist(body.pos, ring) - Math.max(0, ring.r - kit.ring.awayL);
  }

  /** The ticks a walk in may last: those of a walk across the whole ring at its Walk (`walksIn`, the last PICK). */
  function walkInTicks(ctx: Ctx, fight: BossFight, kit: BombardierKit): number {
    return kit.walkLs > 0 ? ctx.ticks((2 * fight.ring!.r) / kit.walkLs) : 0;
  }

  /**
   * The rest before a Powder Ring is over: true while it walks in and the rest goes on.
   * PICK (ENEMIES-bosses.md l.397 "four Landing rings ... centred 2.5 L from the Bombardier straight ahead,
   * behind, left and right of it (a plus shape, one ring on each side)" names no place the plus is laid
   * from by a ring's wall, and l.127 has it "No attack lands from outside the ring"; the lead's ruling of
   * Dec 6, 2026, 4:52 PM MT, the boss builder's pick): "the plus stays whole and its middle is drawn in:
   * with the ring locked, before the tell he walks toward the rings middle until he stands no farther from
   * it than r less the cards away ..., then tells; the loops order stands (l.395)". Both lengths are read:
   * the ring's own radius and the card's `away_L` (`tooFarOut`).
   * PICK (the ruling names no phase of the walk; l.135 "The boss stands or walks at Walk and does not
   * attack" is the rest): the rest before the Powder Ring goes on past its own time for as long as the
   * walk lasts, its place in the loop the one before the ring's, so every reader sees a boss that rests and
   * walks, and a Freeze holds the walk as it holds a rest (LR67). Through the rest's own time it rides as
   * in any rest (the band, the flight); on the walk it keeps no band and flees nobody: it walks at Walk
   * toward the ring's middle, round the props. What the land's signature has to say at the ring's joint
   * (a beat, a stand `before`) is asked after the walk, as it was asked after the rest.
   * PICK (the ruling names no last stride): whole strides; it stops on the first tick it stands no farther
   * out than the ruling's length, so less than a stride nearer than it had to come.
   * PICK (the ruling names no end of a walk that does not arrive; l.144 and l.145, the plain attack in the
   * place of an attack that cannot be made fairly): when it has walked for as many ticks as a walk across
   * the whole ring takes at its Walk and still stands too far out, the Keg Lob takes the Powder Ring's
   * place (`ringNow`, `plainInstead`). No keg is laid outside the wall and the loop does not stop.
   */
  function walksIn(state: State, ctx: Ctx, fight: BossFight, body: Enemy): boolean {
    const kit = kitFor(state, ctx);
    const own = bombardierOwn(fight);
    if (orderOf(own)[own.step + 1] !== 'ring') return false;
    if (tooFarOut(fight, body, kit) <= 0) return false;
    own.inward ??= { left: walkInTicks(ctx, fight, kit), asked: false };
    return own.inward.left > 0;
  }

  /**
   * The Powder Ring's turn has come, its joint asked: it tells from where it stands, or, where it stands
   * too far out for the plus (`walksIn`), it walks in first. That is so where no rest stood before the
   * ring (a stand took the rest's place) and where what was asked at the joint moved it out again (a stand
   * `before` at a place by the wall): the loop's place is set back to the one before the ring's, a rest of
   * no time of its own begins, and when the walk is over the ring is told with no second asking of its
   * joint. A walk that has used its ticks (`walksIn`, the last PICK) ends in the plain attack.
   */
  function ringNow(state: State, ctx: Ctx, fight: BossFight, body: Enemy, step: number): void {
    const kit = kitFor(state, ctx);
    const own = bombardierOwn(fight);
    const walked = own.inward;
    own.step = step;
    if (tooFarOut(fight, body, kit) <= 0) {
      delete own.inward;
      return startRing(state, ctx, fight, body);
    }
    if (walked !== undefined && walked.left <= 0) {
      delete own.inward;
      return plainInstead(state, ctx, fight);
    }
    own.step = step - 1;
    own.attack = '';
    phase(state, ctx, own, 'rest', 0);
    own.inward = { left: walked?.left ?? walkInTicks(ctx, fight, kit), asked: true };
  }

  /** What follows an attack: the land's rest, or after the loop's last attack the opening (l.366). */
  function after(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const own = bombardierOwn(fight);
    own.attack = '';
    if (own.step + 1 >= orderOf(own).length) return beginStep(state, ctx, fight, body, own.step + 1);
    restNow(state, ctx, fight, body);
  }

  /** An attack's recovery begins; the land's signature may have it stand open in its place. */
  function recover(state: State, ctx: Ctx, fight: BossFight, body: Enemy, attack: BombardierAttack, seconds: number): void {
    const own = bombardierOwn(fight);
    own.neutral = [];
    if (own.told !== undefined) own.told = [];
    const stand = seamsFor(state)?.recovers?.(state, ctx, fight, body, attack) ?? null;
    if (stand) return bt.stand(state, ctx, fight, body, stand.openS, null, attack, true);
    // "Recovery: straight into the opening" (l.400), "Recovery: none for the barrel" (l.412).
    if (ctx.ticks(seconds) <= 0) {
      // The Powder Ring HAS a recovery, of no time of its own (l.400; game-plan/sound/cues.tsv, badger_cough:
      // "recovery of Bo3 Powder Ring, first key (the cough, before the soot is shaken off and it sits)"), and
      // this bag shows no 'recovery' phase of it for the frame's look to say (beats.ts, sayAct): the beat is
      // said here, once, on the tick the strike ends, with the card's own class; it lays no hazard. Agreed
      // with the boss builder, Dec 4, 2026, 11:59 PM MT. The Great Barrel has none (l.412) and says none.
      // A recovery phase given to card Bo3 takes this call out (the look says it then).
      if (attack === 'ring') {
        const ring = kitFor(state, ctx).ring;
        sayBeat(ctx, body, ring.name, ring.class, 'recovery', body.pos);
      }
      return after(state, ctx, fight, body);
    }
    phase(state, ctx, own, 'recovery', seconds);
  }

  /** The phase ends: what follows it. */
  function next(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const kit = kitFor(state, ctx);
    const own = bombardierOwn(fight);
    const tick = state.clock.tick;
    switch (own.phase) {
      case 'start':
        return loopStart(state, ctx, fight, body);
      case 'windup':
        // The first throw. "If the plain attack itself would fail the check ..., the boss takes its rest
        // instead" (l.145).
        if (!throwKeg(state, ctx, fight, body)) {
          own.lob.cancelled = true;
          return restNow(state, ctx, fight, body);
        }
        return phase(state, ctx, own, 'tell', tellSeconds(ctx.data, own, kit.lob.tellS));
      case 'tell':
        own.phase = 'strike';
        own.from = tick;
        switch (own.attack) {
          case 'lob': {
            // The strike lasts until the last ring has burst: the kegs to come are thrown on their own ticks.
            const l = own.lob;
            const c = kit.lob;
            const left = l.cancelled ? 0 : c.count - l.thrown;
            const last = left > 0
              ? l.began + ctx.ticks((c.count - 1) * c.gapS) + ctx.ticks(tellSeconds(ctx.data, own, c.tellS)) + Math.max(1, ctx.ticks(c.strikeS))
              : l.ends;
            own.until = Math.max(tick, last);
            return;
          }
          case 'roll':
            // The keg rolls its lane and bursts at the end.
            own.until = Math.max(tick, own.roll.id >= 0 ? own.roll.endAt : 0, lastEnd(own, 'roll'));
            return;
          default:
            own.until = Math.max(tick, lastEnd(own, own.attack as BombardierAttack));
            return;
        }
      case 'strike':
        switch (own.attack) {
          case 'lob': return recover(state, ctx, fight, body, 'lob', kit.lob.recoveryS);
          case 'roll': return recover(state, ctx, fight, body, 'roll', kit.roll.recoveryS);
          case 'ring': return recover(state, ctx, fight, body, 'ring', kit.ring.recoveryS);
          default: return recover(state, ctx, fight, body, 'barrel', kit.barrel.recoveryS);
        }
      case 'recovery':
        return after(state, ctx, fight, body);
      case 'rest':
        // After a Rise again the loop starts again from its first attack (LR34), its helpers called.
        if (own.step < 0) return loopStart(state, ctx, fight, body);
        // Before a Powder Ring it walks in where it stands too far out for the plus: the rest goes on.
        if (walksIn(state, ctx, fight, body)) return;
        // The walk of a ring whose joint was asked before it (`ringNow`): the ring, asked for no second time.
        if (own.inward?.asked === true) return ringNow(state, ctx, fight, body, own.step + 1);
        return beginStep(state, ctx, fight, body, own.step + 1);
      case 'opening':
        setOpen(state, ctx, fight, false, tick);
        return newLoop(state, ctx, fight, body);
      default:
        return;
    }
  }

  /**
   * How far its body goes straight along a way from a place before the ring's wall, a map's wall or a solid
   * prop stops it (GAME-PLAN-systems.md l.449, the props stop a boss's body; role.ts, toSolid).
   */
  function straightRun(footing: Footing, ring: Ring, body: Enemy, from: Vec, way: number): number {
    const u = unitOf(way);
    const inside = { x: ring.x, y: ring.y, r: ring.r - body.radius };
    return Math.max(0, toSolid(footing, from, u.x, u.y, body.radius, body.radius, toRingWall(inside, from, way)));
  }

  /**
   * The way of the Great Barrel's run (the manager's ruling BUILD-28, 3a, on l.410 "then it runs away at
   * Run", l.412 "If it is still inside the ring when it bursts, it takes its own blast" and l.414 "leave the
   * ring, and if possible keep the Bombardier inside it": "It runs straight from the spot where the barrel
   * is set, at Run, by the way that stays open longest").
   * PICK (the ruling names no measure of "open"): a way is open as far as its body goes straight along it
   * from the spot before the ring's wall, a map's wall or a solid prop stops it (straightRun). The rider is
   * no part of the measure: what his body does to its run is the frame's and the rider's, not this role's.
   * PICK (the ruling names no moment the way is chosen): on the first tick of its run, after the wind-up, by
   * the props that stand then; the way is kept to the run's end.
   * PICK (the ruling names no way among ways equally long): on bare ground the longest way from a spot is
   * across the ring's middle, and that one is taken where nothing cuts it short; from the ring's middle
   * itself, where every way is as long, away from where the rider stood when the barrel was set (l.410
   * "runs away"). Where a prop or a map's wall cuts the way across short, the ways round the spot are tried
   * from the way away from the rider outward to both sides, and a way is taken over another only when it is
   * longer.
   */
  function barrelWay(footing: Footing, ring: Ring, body: Enemy, spot: Vec, away: number): number {
    const out = dist(spot, ring);
    const across = out > 0 ? angleTo(spot, ring, away) : away;
    const inside = { x: ring.x, y: ring.y, r: ring.r - body.radius };
    let best = across;
    let most = straightRun(footing, ring, body, spot, across);
    if (most >= toRingWall(inside, spot, across)) return best;
    for (let k = 0; k < WAYS; k++) {
      // 0, one to the left, one to the right, two to the left, ...
      const side = k % 2 === 1 ? 1 : -1;
      const way = away + (side * Math.ceil(k / 2) * TAU) / WAYS;
      const open = straightRun(footing, ring, body, spot, way);
      if (open > most) {
        most = open;
        best = way;
      }
    }
    return best;
  }

  /**
   * What the body does this tick.
   * PICK (l.362 "keeps 3 to 4 L away at Walk; when the rider comes within 2 L it waddles away at Run" names
   * no time of its moving; l.152 locks a mark from where the boss stands, l.135 "The boss stands or walks at
   * Walk and does not attack" names the rest as the time a boss walks, and its cards stand it still: "it
   * crouches and bowls", "it cowers there", "it sits on a keg"): it moves in its rests and in the run of its
   * Great Barrel only.
   * PICK (the same line names no rule of the band): nearer than the band's near end it backs off at Walk, no
   * farther than that end; farther than its far end it walks in, no nearer than that end; inside the band it
   * stands. Within the nearer length it flees at Run by the fleeing stride every role shares (role.ts,
   * fleeStep). All of it is off on a data set that names no length.
   * The run of the Great Barrel (l.410 "then it runs away at Run"; the manager's ruling BUILD-28, 3a): straight
   * from the spot, at Run, by `barrelWay`, as far as the ring's wall, a map's wall or a solid prop lets its
   * body go; there it stands. It rounds nothing and turns for nothing: the way is straight.
   */
  function act(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const kit = kitFor(state, ctx);
    const own = bombardierOwn(fight);
    const tick = state.clock.tick;
    const ring = fight.ring!;
    // The solid props stop its body (GAME-PLAN-systems.md l.449): it rides round them (role.ts, footing).
    const footing = footingOf(state);
    const flee = (from: Vec, stride: number): void => {
      const to = fleeStep(ring, body.radius, from, { x: body.pos.x, y: body.pos.y, head: own.head, turn: own.turn, wall: own.wall, round: own.round }, stride, footing);
      body.pos.x = to.x;
      body.pos.y = to.y;
      own.head = to.head;
      own.turn = to.turn;
      own.wall = to.wall;
      if (to.round) own.round = to.round;
    };
    const run = ((own.pace ?? kit.runLs) * body.slowMult) / ctx.data.stepHz;
    const walk = ((own.pace ?? kit.walkLs) * body.slowMult) / ctx.data.stepHz;
    if (own.phase === 'tell' && own.attack === 'barrel') {
      // "it unshoulders the great barrel ..., sets it down and slaps the lid; then it runs away" (l.410).
      if (tick >= own.from + ctx.ticks(kit.barrel.windupS)) {
        if (own.way === null) own.way = barrelWay(footing, ring, body, own.spot, angleTo(own.fled, own.spot, own.head)) + 0;
        const u = unitOf(own.way);
        const stride = Math.min(run, straightRun(footing, ring, body, body.pos, own.way));
        body.pos.x += u.x * stride;
        body.pos.y += u.y * stride;
        own.head = own.way;
      }
    } else if (own.phase === 'rest') {
      const rider = state.rider.pos;
      const away = dist(body.pos, rider);
      own.aim = angleTo(body.pos, rider, own.aim) + 0;
      // The band: the signature's where it answers one (keeps), the kit's where it does not.
      const band = seamsFor(state)?.keeps?.(state, ctx, fight, body) ?? null;
      const keepFromL = band ? band.fromL : kit.keepFromL;
      const keepToL = band ? band.toL : kit.keepToL;
      if (own.inward !== undefined) {
        // The walk in before a Powder Ring (`walksIn`): toward the ring's middle at Walk, a whole stride.
        if (own.inward.left > 0 && tooFarOut(fight, body, kit) > 0) {
          rideToward(footing, ring, body, { x: ring.x, y: ring.y }, Math.min(walk, dist(body.pos, ring)), own.round);
          own.inward.left -= 1;
        }
      } else if (kit.fleeL !== null && away < kit.fleeL) flee(rider, run);
      else if (keepFromL !== null && away < keepFromL) flee(rider, Math.min(walk, keepFromL - away));
      else if (keepToL !== null && away > keepToL) rideToward(footing, ring, body, rider, Math.min(walk, away - keepToL), own.round);
    }
    holdOnGround(footingOf(state), ring, body);
  }

  return stamped({
    role: 'Bombardier',
    key: BOMBARDIER_KEY,
    kitOf: bombardierKit,
    ringR: (data) => data.number('boss_arena_radius_L'),
    bodySize: (data, land) => {
      const kit = bombardierKit(data, land);
      return { bodyR: kit.bodyR, hurtR: kit.hurtR };
    },

    begin(state, ctx, fight, body) {
      layOwn<BombardierOwn>(fight, BOMBARDIER_KEY, {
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
        blasts: [],
        also: [],
        neutral: [],
        lob: { began: 0, thrown: 0, cancelled: false, ends: 0 },
        roll: { id: -1, x0: 0, y0: 0, x1: 0, y1: 0, length: 0, liveAt: 0, endAt: 0, heading: 0, fx: 0, fy: 0 },
        spot: { x: body.pos.x + 0, y: body.pos.y + 0 },
        fled: { x: body.pos.x + 0, y: body.pos.y + 0 },
        way: null,
        blasted: 0,
        kegs: { out: 0, of: 0 },
        head: 0,
        turn: 1,
        wall: false,
        round: noRound(),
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
      const own = bombardierOwn(fight);
      const tick = state.clock.tick;
      stepBody(ctx, body, () => {
        bt.pre(state, ctx, fight, body);
        clocks(state, ctx, fight, body);
        // Ground the land's signature lays on a tick of its own.
        for (const ground of seamsFor(state)?.lays?.(state, ctx, fight, body) ?? []) bt.ground(state, ctx, fight, body, ground);
        // The second body, where the land's signature has one (`twin`): a held tick of the first is a tick of its own.
        tendTwin(state, ctx, fight, body);
        // A Freeze holds its rest, its recovery and its opening, and no wind-up, no tell and no strike (LR67).
        const part = own.inter?.part;
        const attacking = own.phase === 'windup' || own.phase === 'tell' || own.phase === 'strike' || part === 'tell' || part === 'strike';
        if (own.phase !== 'start' && held(state, fight, body, own, attacking)) return;
        // The land's signature may stagger it.
        if (own.phase !== 'start' && own.phase !== 'opening' && own.phase !== 'beat') {
          const stagger = seamsFor(state)?.staggers?.(state, ctx, fight, body) ?? null;
          if (stagger) {
            if (stagger.blast === true) share(fight, body, kitFor(state, ctx));
            bt.stand(state, ctx, fight, body, stagger.openS, null, bt.cut(state, ctx, fight, body), true);
          }
        }
        // In a stand it stands open in, a blast of the signature's may catch it again.
        if (own.phase === 'beat' && own.inter && own.inter.part === 'stand' && own.inter.shut !== true && fight.open) {
          const again = seamsFor(state)?.staggersInStand?.(state, ctx, fight, body) ?? null;
          if (again && again.blast === true) {
            share(fight, body, kitFor(state, ctx));
            const until = tick + ctx.ticks(again.openS);
            if (until > own.until) {
              own.until = until;
              setOpen(state, ctx, fight, true, until);
            }
          }
        }
        if (own.phase === 'beat') bt.step(state, ctx, fight, body);
        else if (tick >= own.until) next(state, ctx, fight, body);
        lobOn(state, ctx, fight, body);
        kegsFall(state, ctx, own, body);
        kegsBack(state, ctx, own, body);
        jarsOfTell(state, ctx, own, body);
        act(state, ctx, fight, body);
      });
      // The word of its own blast's stun leaves with that stand, on a held tick as on any other (sayPose).
      sayPose(state, fight, own);
    },

    /**
     * A Rise again (LR34; l.196): its marks are spent, an opening closes, it rests for the seconds given and
     * starts its loop again from the first attack, with plain tells.
     */
    rest(state, ctx, fight, body, seconds) {
      const own = bombardierOwn(fight);
      const tick = state.clock.tick;
      if (own.phase === 'start') return;
      // A roll cut while its keg travels or its burst stands is over here (`rollEnds`).
      if (rollStands(own, tick)) rollEnds(ctx, kitFor(state, ctx), own, body);
      // What lies stays (l.196 "Lingering pools, clouds and caltrop patches stay"; role.ts, lyingOf): a signature's ground
      // that stays (beat.ts, `lying`); the role's own hazards are attacks in flight and marks, and go.
      spendButLying(state, body, bt.lying(state, fight));
      own.blasts = [];
      own.also = [];
      own.neutral = [];
      if (own.told !== undefined) own.told = [];
      own.lob.cancelled = true;
      own.roll.id = -1;
      if (fight.open) setOpen(state, ctx, fight, false, tick);
      // The second body's opening closes with the first's; it stays on the field.
      const second = twinOf(state, fight);
      if (own.twin && second) {
        own.twin.openUntil = tick;
        second.ai[OPEN_WORD] = false;
      }
      bt.clear(state, fight);
      own.attack = '';
      phase(state, ctx, own, 'rest', seconds);
      // The place before the loop's first: the rest's end begins the loop again.
      own.step = -1;
      own.rose = true;
      body.vel.x = 0;
      body.vel.y = 0;
      sayPose(state, fight, own);
      seamsFor(state)?.ended?.(state, ctx, fight, body, 'rose');
    },

    /** The Bombardier dies: its land's signature is told (ended). The role keeps nothing that outlives it. */
    died(state, ctx, fight, body) {
      const own = bombardierOwn(fight);
      // A roll whose keg travels or whose burst stands goes with the body: it is over here (`rollEnds`).
      if (rollStands(own, state.clock.tick)) rollEnds(ctx, kitFor(state, ctx), own, body);
      seamsFor(state)?.ended?.(state, ctx, fight, body, 'died');
    },

    /** The body is shut while a beat holds it under (Role.shut, role.ts; beat.ts): no tick of a status pays. */
    shut(_state, _ctx, fight) {
      return bt.shut(fight);
    },

    /** A hit on the Bombardier's own body goes to its signature's `hit` (beat.ts). */
    hit(state, ctx, fight, body, dealt, hit) {
      const own = bombardierOwn(fight);
      if (own.phase === 'start') return;
      if (body.id === fight.enemyId) bt.hit(state, ctx, fight, body, dealt, hit);
      sayPose(state, fight, own);
    },
  }, { lob: 'Bo1', roll: 'Bo2', ring: 'Bo3', barrel: 'Bo4' });
}
