// The sixteen named elites' 32 attack cards (game-plan/ENEMIES-elites.md l.32 to l.558), each written heading
// by heading with the form the plan gives it: none is guessed from the count of its times. A card is a row of
// acts (a tell, a strike), each act a list of marks: what it lays on the ground, when the mark turns live and
// how its shape moves. ./play.ts runs a card; ./reads.ts reads its numbers; no number of the game is typed
// here (the turns below are the words left, right, behind and the four cardinal ways, not numbers of a card).
//
// What today's contract (revision 2) cannot carry is named in each card's `waits` and waits for CONTRACT 3:
// see ELITE_WAITS. Each card is built as far as today's four shapes and a `once` hazard carry it.
import { atan2, cos, hypot, sin } from '../../../core/math';
import { proseNumber, settingNumber } from '../../../data/index';
import type { SettingName } from '../../../data/index';
import { markFamilyOf, shapeBox } from '../../contract/index';
import { boxSweptByRider } from '../../rider/geometry';
import type { AnyShape, BoxShape, DamageClass, DangerMarkKind, Enemy, HazardClip, NeutralMarkKind, Shape, State, Vec } from '../../contract/index';
import { eliteChild, eliteClass, eliteHas, eliteListed, eliteNumber, eliteTrimOf } from './reads';
import type { Trim } from './reads';
import { eliteLaneChevrons } from './way';

/** The form of a card or of a mark, as this folder names it to the data agent (DATA2). */
export type Form =
  | 'rally' | 'summon' | 'cone' | 'lash' | 'rush' | 'strip' | 'disk' | 'donut' | 'shot' | 'band' | 'arc' | 'mark';

/** What a card is locked on at its tell's first tick: where the body stands, its bearing, the rider's place and the rider's own bearing. */
export interface Lock {
  ox: number; oy: number;
  ux: number; uy: number;
  ax: number; ay: number;
  vx: number; vy: number;
  /** For a mark that follows a shot (`Mark.ends`): how far that shot's middle went, when a wall ended it short of its length. */
  far?: number;
  /**
   * For a card whose rings are clamped to clear ground (`Card.clear`): how far ahead of the rider each ring
   * lies on his bearing, in the order of `Clear.rings`, written by ./play.ts on the tick of the lock.
   */
  at?: number[];
}

/** How a live mark's shape moves from tick to tick. Kept in `Hazard.own.m`. */
export type Motion =
  | { k: 'stand' }
  /** The body's own sweep of the tick: a rush. */
  | { k: 'body'; r: number; lead: number; ox: number; oy: number; ux: number; uy: number; len: number }
  /** A head that runs `len` L from (x, y) along (ux, uy) while the mark is live; `back` L of it trails. A shot, a lash. */
  /**
   * `clip`: the lane ends at the first wall on its centre line ("Clips at solid masonry", l.88; l.20: never at
   * a pillar). `open` is then the length that was clear when the mark was laid, written by ./play.ts; absent,
   * the whole `len`.
   */
  /**
   * `walls`: a shot. It ends at the first boundary wall on its line, and at a solid laid for a time that stops
   * shots ("projectiles clip strictly at solid boundary walls (plus LA4 Sand Ridges for floor-level shots),
   * never at field pillars", l.20). `open` as for `clip`.
   */
  /** `disk`: the head is a round thing as wide as the lane (a shot), not a box `back` L deep (./play.ts `headAt`). */
  | { k: 'sweep'; x: number; y: number; ux: number; uy: number; len: number; r: number; back: number; clip?: boolean; walls?: boolean; open?: number; disk?: boolean }
  /** A band `thick` L deep whose outer edge grows from r0 to r1 while the mark is live. */
  | { k: 'grow'; x: number; y: number; r0: number; r1: number; thick: number };

/** A lane as its card words it: from (x, y) along (ux, uy), `len` L long and `wide` L wide. */
export interface Line { x: number; y: number; ux: number; uy: number; len: number; wide: number }

/**
 * `line`: the lane of a rush, a lash or a strip as its card words it, kept so that ./play.ts can lay a strip no
 * farther than its first wall and can print the card's rectangle (`rect`) beside the shape that hurts. A shot
 * has none: its line is the ground its disk sweeps.
 * `shape` is an AnyShape: a lane, a lash and a strip are handed on as the contract's box (`lane` below; row
 * O785), every other mark as a Shape.
 */
export interface Laid { shape: AnyShape; motion: Motion; line?: Line }

/** One mark of an act. Times in ticks. `cls` null: a neutral mark that never hurts. */
export interface Mark {
  form: Form;
  cls: DamageClass | null;
  /** Marks of one cast with the same group above 0 land once between them ("one Hit total"). */
  group: number;
  /** The mark is laid `lay` ticks after the act's tell begins, or after its strike begins. */
  from: 'tell' | 'strike';
  lay: number;
  /** It warns for `tell` ticks, then is live for `live`. */
  tell: number;
  live: number;
  /** It is not laid when a mark of this group of the cast has landed. */
  unless: number;
  /**
   * It follows the shot of this group of the cast: it is laid where that shot ended and when (at its length,
   * or at the wall that ended it short, `Lock.far`), and not at all when the shot landed on the rider.
   */
  ends: number;
  /**
   * It asks its own way out on the tick it is laid, with the marks of its act that say the same, and is not
   * laid without one ("re-checking `EscapeGap` ...; if route check fails, the shockwave finishes cleanly
   * without splinters", l.309); the card's first asking leaves it out, of the way out and of the window
   * (../play `askedOf`, `inFull`). Two say it: the Jarl's splinters and a veteran Countess's Closing Rim Echo
   * (l.479, "a separately warned ... ring ... verifying `EscapeGap`"; the keeper's row O3108).
   */
  asks?: boolean;
  /**
   * The mark is cut at the walls: its hazard bears the contract's key `Hazard.clip` (the lead's ruling of
   * Dec 3, 2026, 5:27 and 5:31 PM MT; l.20 "danger marks ... clip strictly at solid boundary walls ...,
   * never at field pillars"). On a mark with a point to be shadowed from: a disk's or a ring's centre, a
   * wedge's own origin; the contract's one reading names none for a lane. The key and nothing else: no
   * second shape.
   */
  clip?: HazardClip;
  /**
   * The look of a mark that never hurts (`cls` null), a word of the contract's neutral families (R71,
   * ../../contract/types.ts, NEUTRAL_MARK_KINDS: "the maker of a hazard with an effect writes `mark` with one
   * of these words and the shape that is drawn"): ../play `lay` prints it as Hazard.mark beside the effect
   * 'none'. Absent: the mark is laid with no word and is drawn "plain in the neutral family", as before.
   */
  neutral?: NeutralMarkKind;
  /**
   * A rush's lane is told the plan's way A, travelling chevrons: its card's line gives the lane a code of that
   * way (./way.ts, `eliteLaneChevrons`; l.109, l.115, l.440), and ../play `printedOf` prints the contract's
   * word 'chevrons' in place of 'lane'. Absent: way B or no code, the word 'lane'. Nothing else of the mark
   * differs: the shape, the ticks and the hurt are a lane's.
   */
  chevrons?: boolean;
  make(l: Lock): Laid;
}

export interface Act {
  tell: number;
  strike: number;
  /** L the body travels along the lock in the strike; 0: it stands. */
  rush: number;
  marks: Mark[];
  /**
   * An act a veteran trim adds after the card's own (l.24): the check before it, in place of the card's
   * `again`, with the lock of the act before it.
   */
  gate?(look: Look, was: Lock): Lock | null;
  /** The pause before it, in place of the card's `rest`. */
  rest?: number;
  /** The card's recovery when this act is the last it played, in place of the card's own. */
  recovery?: number;
}

/** What a card's "When" reads. */
export interface Look {
  state: State;
  e: Enemy;
  /** The distance to the rider, centre to centre. */
  d: number;
  /**
   * True while the body's card of that place is on its cooldown. One card reads it, the Alpha Dire Wolf's Pack
   * Snarl (l.119); the six others that did wait on the first card's MAKING since the lead's ruling of Dec 9,
   * 2026, 7:35 PM MT (`Card.after`).
   */
  cool(card: number): boolean;
  /** The card whose recovery ended on this tick, or -1. */
  fresh: number;
  /** The regulars a rally of `who` may link inside `r` L of the body, nearest first. */
  regulars(r: number, who: Whom): Enemy[];
  /** The children of this body that live. */
  adds: number;
  /**
   * Of these sites, in their order, those a child of that shown name would be born at now: the place legal
   * for it and inside the room the device's cap leaves (../frame.ts, Host.births: it asks and takes nothing).
   * Under a host that lends no such word, every site.
   */
  bear(child: string, sites: readonly Vec[]): Vec[];
  lock(): Lock;
}

/**
 * Rings locked ahead of the rider on his bearing and "clamped to valid clear ground ensuring `EscapeGap`
 * sideways (2.1 L to another damage shape, 1.63 L to a solid)" (ENEMIES-elites.md l.218; l.224 "always
 * verifying a clean sideways exit of the same width"): how far ahead the card locks each, in the order of its
 * marks, each ring's radius, the two widths and the step a ring is moved back by. ./play.ts `clamped`.
 */
export interface Clear {
  rings: { ahead: number; r: number }[];
  toDamage: number;
  toSolid: number;
  step: number;
}

export interface Summon {
  /**
   * The child's name in the catalogue, in the elite's own land: the name the card's Strike line says in its
   * clamped batch, as the data's view gives it (./reads.ts, eliteChild; views.eliteSummons). None is typed here.
   */
  child: string;
  /**
   * The health class the card's Strike line names of its child (./reads.ts, eliteChild; l.21, l.77): the
   * word the births hand to Host.spawnChild. Null: the line names none, and the roster's class stands.
   */
  childClass: string | null;
  /**
   * The gait the card's Strike line names of its child (./reads.ts, eliteChild; l.21, l.77). The hand
   * hands it to nobody: a child is born with the roster's gait (Host.spawnChild), and the roster's is this
   * word (tests/sim/enemies/elites/children-gait.test.ts). Null: the line names none.
   */
  childGait: string | null;
  spots(l: Lock): Vec[];
  clear: number;
  batch: number;
  cap: number;
  markR: number;
}

/**
 * The bodies a rally links, as its When line names them: the gaits (the roster's class words), whether the
 * body is of the caster's own land, and the bodies the line lists by name.
 */
export interface Whom {
  /** Null: the line names no gait. */
  gaits: readonly string[] | null;
  ownLand: boolean;
  /**
   * The shown names the line lists in its brackets, and no other body is linked; null: the line lists none.
   * A name no body of the catalogue bears is a child's, as its parent's roster lines name it (./play.ts, `named`).
   */
  names: readonly string[] | null;
}

/** "eligible unlinked walking regular" (l.42): a walker of any land. */
const WALKERS: Whom = { gaits: ['Walk'], ownLand: false, names: null };
/**
 * "eligible walking or running Weald regular (...)" (l.119): the Weald is the Alpha's own land, and the
 * brackets are the card's list (the manager's BUILD-31, item 7a: "Pack Snarl links Briar Thrall, Dire Wolf and
 * Briarling and no other"). The names are the data's, asked by the card's heading (./reads.ts, `eliteListed`;
 * views.eliteNames, the key rallyBodies: the keeper's row O2449, its remainder) and typed nowhere here: held by
 * tests/sim/enemies/elites/names-of-the-data.test.ts. One of them is a Bramble Pod's child
 * (ENEMIES-rosters.md l.198, "splits into 3 Briarling children on death"), which the shared rally leaves out
 * (ENEMIES-behaviours.md l.414, "pets or children") and this card names: tests/sim/enemies/elites/rallies.test.ts.
 */
const snarlPack = (heading: string): Whom => ({ gaits: ['Walk', 'Run'], ownLand: true, names: eliteListed(heading) });
/**
 * "at least one unlinked mire regular is inside 3.00 L" (l.206, the toll's gate): the mire is the Witch's own
 * land, and the line names no gait. Whom the toll links is `WALKERS` above: "snapshots up to 5 eligible walking
 * regulars inside 3.00 L" (l.206), "up to 5 walking regulars inside 3.00 L gain" (l.209), no land named.
 */
const OWN_REGULARS: Whom = { gaits: null, ownLand: true, names: null };
/**
 * "eligible unlinked walking desert regular" (l.272); "eligible unlinked walking LA8 statue regular" (l.551):
 * the desert and LA8 are each the caster's own land.
 * RULED (the manager's BUILD-32, 2 (f): "`statue regular`: yes to every regular of land 8, with the Marching
 * Rally's own list kept (l.551; ENEMIES-behaviours.md l.414)"): every regular of LA8 is a statue; the list of
 * l.414 is `NO_RALLY`, the parent and the gait in play.ts `eligibleNear`.
 */
const OWN_WALKERS: Whom = { gaits: ['Walk'], ownLand: true, names: null };

export interface Rally {
  /** Whom it links. */
  who: Whom;
  reach: number;
  targets: number;
  ticks: number;
  speedOnly: boolean;
  /** Ticks after the strike's first tick to the one refresh of the links (l.554); 0 when the card has none. */
  refresh: number;
  /**
   * The most of a push a linked body takes while linked, as a share, where the card names one (l.45,
   * `CaptainBraceKnockback`: "0.50x push cap on linked regulars while linked, taking the smaller of 0.50x and
   * `BALANCE-build.md`'s table"); null: the card names none. The module takes the smaller (../frame.ts, Host.link).
   */
  pushCap: number | null;
}

/**
 * The pools a rush leaves along its wake once it is done (the Troll Bile Pools, l.177). Lengths in L, times
 * in ticks. `cap` pools of the card may be pending or live at once below the level `laterFrom` of a land,
 * `capLater` from it on.
 */
export interface Pool {
  /** The name the Troll's cap counts its pools under, whichever of his cards laid them (l.177: "across all Troll moves"). */
  of: string;
  cls: DamageClass;
  /** The trail spots lie this far apart along the wake, from its start; 0 for the pools of no wake. */
  spot: number;
  r: number;
  tell: number;
  live: number;
  /** The ticks after a pool's end before its footprint may hold another (`LandRule.SiteRest`). */
  rest: number;
  cap: number;
  capLater: number;
  laterFrom: number;
}

/** The ring a veteran leaves where a kill felled him (l.390): warned, then one pulse. */
export interface Death {
  cls: DamageClass;
  r: number;
  tell: number;
  live: number;
  /** "1 impact key pulsing Hit once over 0.14 s clipped at walls" (l.390): the ring bears the walls' clip. */
  clip: HazardClip;
}

/** The pools a veteran's card spills on its flanks as its strike begins (l.192). */
export interface Spill {
  pool: Pool;
  /** No more than this many of one cast. */
  most: number;
  /** The sites, in the order they are attempted, from the body's feet and the bearing to the rider. */
  sites(feet: Vec, ux: number, uy: number): Vec[];
}

/**
 * The slow patch a card leaves on the ground (the Briar Snag of l.111, the Hex-Cross Root Glyph of l.143): a
 * thing that never hurts and slows the rider while his centre is inside it (CONTRACT 3, H5; ENEMIES-
 * behaviours.md l.537 to l.545). Lengths in L, times in ticks.
 */
export interface Patch {
  /** The body's own moment sent on the tick the patch is laid (CONTRACT 3, V2: 'snag', 'glyph'). */
  beat: 'snag' | 'glyph';
  /** The name its cap counts under and its warning sounds under: the land's rule, or the elite's own thing. */
  of: string;
  /** The land's rule it is, whose warning it sounds (SOUND.md, A055); false for a thing of the elite's own. */
  rule: boolean;
  /**
   * The word its footprint prints (Hazard.mark.kind; the contract's types.ts, DANGER_MARK_KINDS): 'patch', a
   * disc, or 'patch.cross' for the one patch the plan lays as a crossed X (l.143, the Hex-Cross Root Glyph:
   * "distinct crossed-X neutral broken thorn-amber root glyph, visually distinct from regular circular LA2
   * `Briar Snags`"; the contract's T52: "Its MAKER writes it in place of 'patch', on the Hex-Cross Root Glyph
   * alone"; the lead's yes of Dec 6, 2026, 7:41 AM MT). The word says the footprint's form and nothing else of
   * the patch: its circle, its times, its cap and what it does are the same under either word.
   */
  word: Extract<DangerMarkKind, 'patch' | 'patch.cross'>;
  /**
   * Where and when it is attempted: 'stop', at the body's feet once the card's last strike is done (l.111,
   * "at the final completed lunge stop"); 'cross', where the two shots of the card's first cast cross, as
   * that strike begins (l.143, "at the exact crossing point where both bolts intersect").
   */
  at: 'stop' | 'cross';
  r: number;
  tell: number;
  live: number;
  /** The ticks after its end before its footprint may hold another (`LandRule.SiteRest`). */
  rest: number;
  cap: number;
  capLater: number;
  laterFrom: number;
  /** The way round it: the least gap to a solid or another patch, and to a damage shape. */
  toSolid: number;
  toDamage: number;
  /** The setting that holds the share of his speed the rider keeps inside it. */
  share: SettingName;
}

/**
 * The Sand Ridge a card attempts once its last strike is done (l.243, l.254; ENEMIES-behaviours.md l.560 to
 * l.566): a solid for a time, across the locked bearing. Lengths in L, times in ticks.
 */
export interface Ridge {
  /** From the anchor to the middle of the ridge's near face, along the lock. */
  ahead: number;
  /** The anchor: the far tip of the card's strip, this far from the lock's origin; null: the body's stopped feet. */
  tip: number | null;
  /** Its length across the bearing and its depth along it. */
  long: number;
  deep: number;
  tell: number;
  solid: number;
  rest: number;
  /** The way out round a tip: the least gap to another solid and to a damage shape. */
  toSolid: number;
  toDamage: number;
}

/**
 * A thing the card plants for its tells, a target the rider may break (contract 3A3, EnemyForm 'part';
 * ENEMIES-elites.md l.540, the Chime Caller's planted Chime-Staff). Lengths in L, times in ticks.
 */
export interface Prop {
  /** From the lock's origin to the thing's foot, along the lock. */
  ahead: number;
  /** Its target circle, the one a weapon's hit is tested against. */
  hurtR: number;
  /** Its body's circle: it touches nothing and blocks nothing (l.540). */
  bodyR: number;
  /** The health of its class on the first level, before what a level adds. */
  hp: number;
  /**
   * The health class word of the plan the thing says of itself (the contract's Enemy.hpClass): its own, never
   * its holder's, so a reader that asks a part what it is (the weapons' Smite, by the lead's ruling of Dec 4,
   * 2026, 4:00 PM MT: "NO Smite on the staff ... the staff is of the Light health class") is answered by it.
   */
  cls: string;
  /** The card's recovery when the thing was broken. */
  recovery: number;
}

export interface Card {
  heading: string;
  /** The attack's name: the heading before the comma, as the module's own cards carry it. */
  name: string;
  elite: string;
  /** The line of the card's heading in game-plan/ENEMIES-elites.md. */
  line: number;
  form: Form;
  /** Every form the card holds, in words, for the list of the 32. */
  forms: string;
  /** What of the card waits for CONTRACT 3 or for a name of the data. */
  waits: string[];
  /** Rings locked ahead of the rider that are clamped to clear ground (l.218); absent: the card has none. */
  clear?: Clear;
  acts: Act[];
  /**
   * "With clear line of sight" (l.85, l.283), "centre sightline" (l.140, l.338, l.483), "unobstructed sightline"
   * (l.404): the card begins only while nothing that would clip its attack stands between the body and the
   * rider (./play.ts, inSight; the manager's BUILD-31, item 7c).
   */
  sight: boolean;
  /**
   * "A tell starts only when the full hurt shape is readable ... Attack attempts ... obscured by UI ... do not
   * enter wind-up" (ENEMIES-behaviours.md l.37; the mapper's row O879 b, bound by the lead's ruling of Dec 3,
   * 2026, 10:09 PM MT: "THE HEAVY CLEAVE IS BOUND (a hurt shape ...)"): a tell of this card, its first and
   * each later act's, begins only while every shape of it that hurts, as it is painted (BALANCE-feel.md
   * l.189, `mark_paint_outset_L`), lies whole in the rectangle shown, clear of the top strip and of the HUD's
   * parts over the field (./play.ts, inFull).
   * EVERY CARD WITH A MARK THAT HURTS is bound (the mapper's row O925; the manager's BUILD-44, 3: "ALL CARDS
   * AND THE CROWD'S: ... all in the end, staged, red first, the count by card"; l.37 speaks of every tell):
   * `build` below says it for a card that names nothing. A card with no mark that hurts has no shape to
   * hold and stays unbound (the nine that say none at their start wait on the lead, row O1100). To undo for
   * one card: `whole: false` on it. The counts by card, before and after: work/reports/elites_builder.md.
   */
  whole: boolean;
  /**
   * The card follows the land's Fae Glamour (ENEMIES-elites.md l.437: he "follows LA7's exact LR55 `Fae
   * Glamour` rule ... before a piercing spear vault"; l.438: "Follows the exact `Fae Glamour` step contract";
   * ENEMIES-behaviours.md l.594 to l.601: "The Huntsman ... use the same formula, cues, timing, caps and
   * cancellation rules"). The rule is the land's and one (../glamour.ts: the copy, its cap, the step, its
   * word): where this card is ready but for the feet, the place and the way out, the hand asks the frame's
   * `Host.ruleStart` and does as it is answered (./play.ts, playOn). The hand holds no line of the rule.
   */
  glamour: boolean;
  /** The pause between two acts and what it counts from: the strike's end, or the strike's first tick. */
  rest: number;
  recovery: number;
  from: 'end' | 'start';
  cooldown: number;
  /**
   * The ticks the card's effect stays from the strike's first tick, when its cooldown counts from that end
   * ("`Cooldown` 7.50 s after zone expires", l.272); 0 for a cooldown that counts from the recovery's end.
   */
  stays: number;
  /** The guard is down in this card's recovery (the Captain l.57, the Scarab-Guard l.255, the Judicator l.522). */
  open: boolean;
  /** The body's rally links end as this card's recovery begins (the Captain's Heavy Cleave, l.57). */
  snaps: boolean;
  when(look: Look): Lock | null;
  /**
   * The place of the body's card that must have been MADE once in this fight before this one may begin by its
   * own When; null: it waits on none. THE LEAD'S RULING of Dec 9, 2026, 7:35 PM MT, of ENEMIES-elites.md l.518
   * ("Rider within 2.60 L after Cardinal Bastion March or while March is on cooldown") and of l.450, "which has
   * the same words": "after the first card means once that card has been made in this fight; from then the
   * second card comes whenever its own When holds and its own Cooldown is over; where both cards hold, the
   * first goes first, as the plan lists them. Why: the plan gives the Cross a Cooldown of its own (4.40 s)
   * longer than the March's (4.20 s), which the built reading can never reach". And his order: "the same read
   * for every card built with that word": seven were built as "the first is on its cooldown"; the six whose
   * When names the rider bear this, l.185, l.251, l.317, l.383, l.450, l.518; the seventh, Pack Snarl (l.119),
   * stays as built (the PICK at its When). As built before, a rider nearer than the first card's least range
   * met no card at all once the first had cooled (found on the Judicator by the team of Land 8, Dec 9, 2026).
   * The hand asks it (./play.ts, `made`); a chain into the card (`chain`) asks nothing of it. To undo for one
   * card: take its `after` out and put the look's `cool` of the first card back into its When.
   */
  after: number | null;
  /**
   * The body's ARRIVAL is a making of this card for a card that comes `after` it. THE LEAD'S RULING of Dec 9,
   * 2026, 7:58 PM MT, for the Judicator of the Gate alone: "the Judicator's arrival is a march by the plan's
   * own words (game-plan/ENEMIES-elites.md l.502: Marches straight onto an unblocked terrace inlay line), so
   * it counts as the March once made for the When of the Cross (l.518). From the end of his arrival the Cross
   * comes whenever its own When holds and its own Cooldown is over; where the March's When holds too, the March
   * goes first. No number is invented; the March's own Cooldown is not begun by the arrival. Why: the plan
   * names the Cross the anchor of the land's four-way lesson (LR53) and gives the knight in a diagonal quadrant
   * the open stance of its Recovery; an elite with no card teaches nothing." Measured before it: a knight who
   * came in between two axes and kept at his feet met no card at all (./second-card-after-first.test.ts in
   * tests/sim/enemies/elites/). The end of the arrival is the host's word (`mayStart`: the grace is over), which
   * the hand asks before any card begins. True on no other card: four of the others built with `after` come
   * in the first card's stead (`instead`, his ruling of 8:59 PM MT).
   */
  arrives: boolean;
  /**
   * This card comes in the stead of the card it comes `after`, where that one was never made in this fight and
   * may not begin where the body stands. THE LEAD'S RULING of Dec 9, 2026, 8:59 PM MT, "for the four second
   * cards whose When names the rider (X-Cleave Finish l.383, Chain-Snare Orbit l.450, Belly Belch l.185,
   * Horn-Toss Fissure l.251 of game-plan/ENEMIES-elites.md): from the end of the arrival, where the first card
   * has never been made in this fight and the first card's own When does not hold, the second card comes when
   * the rest of its own When holds and its Cooldown is over; where the first card's When holds, the first goes
   * first. No number invented." Measured before it: a knight already nearer than the first card's least range
   * when the arrival ended met no card at all of these four elites (./second-card-after-first.test.ts in
   * tests/sim/enemies/elites/). True on those four and no other: the Jarl's Drag (l.317) has "no such knight"
   * (his Cleave names no least range), the Judicator's Cross has his arrival (`arrives`), and Pack Snarl
   * (l.119) is as built, "no cure now".
   * PICK (the ruling's "the first card's own When does not hold"; the first cards' When lines, l.174, l.240,
   * l.372, l.439, name the range, the "clear straight lane" and the "safe route"): the first card's When holds
   * where the hand would let it begin by its place on this tick, all it asks of a card's place before the
   * land's count of warnings (./play.ts, `lockFor`: its range, its lane, its sight, its clear ground, its shape
   * whole in view, ENEMIES-behaviours.md l.37), as "where both cards hold, the first goes first" was built for
   * `after`: the hand tries the cards in the plan's order. So a first card that could not begin for its lane
   * or the view does not hold the second back. To undo: ask the first card's `when` alone in `think`.
   */
  instead: boolean;
  /** The check before a next act; null ends the chain. */
  again(look: Look): Lock | null;
  /** A link into the body's other card when the strike ends and the rider is within `within` L. */
  chain: { to: number; rest: number; within: number } | null;
  summon: Summon | null;
  rally: Rally | null;
  pool: Pool | null;
  spill: Spill | null;
  death: Death | null;
  ridge: Ridge | null;
  patch: Patch | null;
  prop: Prop | null;
  /** The plan's name of the veteran trim this card plays (l.24), on a veteran's card; null on a plain elite's and on a card that bears none. */
  trim: string | null;
}

const PI = Math.PI;
/** Degrees to radians: a unit, not a number of the game. */
export function radians(deg: number): number {
  return (deg * PI) / 180;
}

/** A unit vector turned by an angle. */
function turn(ux: number, uy: number, a: number): Vec {
  const c = cos(a);
  const s = sin(a);
  return { x: ux * c - uy * s, y: ux * s + uy * c };
}

/**
 * The words of the cards' sites as turns of the bearing: ahead, left, right, behind, forward-left.
 * PICK (ENEMIES-elites.md l.74 "to left, right and forward-left of his boots": the plan gives no sign): left
 * is the bearing turned against atan2's sense, so on a ground whose y runs down the screen it is the body's
 * own left. To undo: swap LEFT and RIGHT.
 * PICK (l.74 and l.349 say "forward-left" of a site and name no angle): as far ahead as to the left, halfway
 * between AHEAD and LEFT. To undo: FORWARD_LEFT.
 */
const AHEAD = 0;
const LEFT = -PI / 2;
const RIGHT = PI / 2;
const BEHIND = PI;
const FORWARD_LEFT = -PI / 4;

function unit(x: number, y: number, fx: number, fy: number): Vec {
  const d = hypot(x, y);
  return d > 0 ? { x: x / d, y: y / d } : { x: fx, y: fy };
}

/**
 * The shapes. A lane, a strip and a lash are their card's rectangle, the contract's box, square at its two
 * ends: from the origin to the card's length, the card's width across (the manager's BUILD-36 of Dec 3, 2026,
 * 4:54 PM MT, "a lane hurts, is checked for a way out and is painted as its card's rectangle, square at its
 * two ends"; the cards' words: l.111, l.442 "hurtbox clipped inside lane", l.521 "strictly inside the four
 * bars", l.86, l.440 "anchored at his boots"). The shape reaches nothing behind its origin and nothing past its
 * length, and its four corners are in it. A shot's line is no lane: `flight`, round at its ends.
 * THE STAND-IN HAS ENDED (the lead's order of Dec 4, 2026, 9:30 PM MT, row O785: "the boxes in the stand-ins
 * place, as BUILD-36 rules (the box readers table reads right ...)"). Until then what hurt, what was told and
 * what the way out asked was a capsule as wide as the lane, drawn in at both ends, the four corners short (the
 * lead's order of Dec 3, 2026, 5:27 PM MT, point 1). `lane` is now the box that `rect` prints, and a head's
 * part of it. To undo: `lane` (the capsule is in the history of this file, at 06c51521).
 * `from` and `to` take the part of the lane between two distances, for a head that moves along it: its back
 * edge is at `from` and its front edge at `to`, both kept inside the lane. A head is as deep as the two say:
 * a box may be less deep than it is wide, as a round head could not.
 * A lane of no length (a wall at its origin) is the contract's box of no length: its middle point.
 */
export function lane(x: number, y: number, ux: number, uy: number, len: number, wide: number, from = 0, to = len): BoxShape {
  const inside = (d: number): number => Math.min(Math.max(d, 0), Math.max(0, len));
  const b = inside(to);
  const a = Math.min(inside(from), b);
  return shapeBox(x + ux * a, y + uy * a, x + ux * b, y + uy * b, wide / 2);
}
/**
 * A lane as its card draws it: the rectangle from its origin to its length, its width across, square at its two
 * ends, as the contract's box (BUILD-36). Printed in `Hazard.mark`; the shape that hurts is the same box
 * (`lane`), and a head's part of it while a head moves.
 * A lane of no length (a wall at its origin) is the contract's box of no length: its middle point.
 */
export function rect(l: Line): BoxShape {
  return shapeBox(l.x, l.y, l.x + l.ux * l.len, l.y + l.uy * l.len, l.wide / 2);
}
/** A lane with a head that moves along it (a rush, a lash): the rectangle that is told, and the card's lane. */
function run(x: number, y: number, ux: number, uy: number, len: number, wide: number): Pick<Laid, 'shape' | 'line'> {
  return { shape: lane(x, y, ux, uy, len, wide), line: { x, y, ux, uy, len, wide } };
}
/**
 * The ground a disk of radius `r` sweeps as its middle goes from `from` to `to` along a line from (x, y):
 * round at both ends and half a disk past each (the manager's BUILD-28, 2d).
 */
export function flight(x: number, y: number, ux: number, uy: number, from: number, to: number, r: number): Shape {
  return { kind: 'capsule', x0: x + ux * from, y0: y + uy * from, x1: x + ux * to, y1: y + uy * to, r };
}
/** A mark that stands on a lane: its shape and the lane it was cut from. */
function strip(x: number, y: number, ux: number, uy: number, len: number, wide: number): Laid {
  return { shape: lane(x, y, ux, uy, len, wide), motion: STAND, line: { x, y, ux, uy, len, wide } };
}
function disk(x: number, y: number, r: number): Shape {
  return { kind: 'circle', x, y, r };
}
function cone(x: number, y: number, ux: number, uy: number, r: number, wholeDeg: number): Shape {
  return { kind: 'sector', x, y, rInner: 0, rOuter: r, dir: atan2(uy, ux), halfAngle: radians(wholeDeg) / 2 };
}

const STAND: Motion = { k: 'stand' };
/** The places of Mire Grasp's rings in its lock's list (`Lock.at`, `Clear.rings`): the order of its marks. */
const [RING1, RING2, RING3] = [0, 1, 2] as const;

interface MarkInit {
  form: Form;
  cls: DamageClass | null;
  tell: number;
  live: number;
  group?: number;
  from?: 'tell' | 'strike';
  lay?: number;
  unless?: number;
  ends?: number;
  asks?: boolean;
  clip?: HazardClip;
  neutral?: NeutralMarkKind;
  chevrons?: boolean;
  make(l: Lock): Laid;
}
/**
 * The plain word of the aura's family (the contract's NEUTRAL_MARK_KINDS): the Captain's ring, and the family
 * the four other rallies' words are of ('aura.howl', 'aura.toll', 'aura.sun', 'aura.chime'; the keeper's row
 * O1738). Whether a ring is an aura is asked of the family (the contract's `markFamilyOf`), never of the word.
 */
const AURA: NeutralMarkKind = 'aura';
/** The one word of the walls' clip (the contract's HAZARD_CLIPS). */
const WALLS: HazardClip = 'walls';
/** A mark's time of harm that is its impact alone: the hazard is live for the one step it lands on (../play `lay`). */
const IMPACT = 0;
function mark(m: MarkInit): Mark {
  return { form: m.form, cls: m.cls, group: m.group ?? 0, from: m.from ?? 'tell', lay: m.lay ?? 0, tell: m.tell, live: m.live, unless: m.unless ?? 0, ends: m.ends ?? 0, ...(m.asks ? { asks: true } : {}), ...(m.clip ? { clip: m.clip } : {}), ...(m.neutral ? { neutral: m.neutral } : {}), ...(m.chevrons ? { chevrons: true } : {}), make: m.make };
}

/**
 * A shot: a disk `across` L wide that flies `len` L from a point along a line. Its tell is the whole line.
 * PICK (l.143 "two 0.24 L Hit disks", l.286 "0.34 L disk", l.341 "0.18 L diameter each": one card of the shots says
 * diameter, the others say disk alone): every shot's size is read as its diameter. To undo: change `across / 2`.
 * PICK (the contract holds three hazard forms and no shot that travels, CONTRACT 3): a shot in flight is the
 * capsule from where it was to where it is on this tick, as the module's Skirmisher flies its Bolt.
 * The manager's ruling (BUILD-28, point 2c and 2d, Dec 3, 2026, 7:47 AM MT; l.286 "travelling exactly 3.00 L
 * over 0.62 s along the drawn line"; BALANCE-feel.md l.203 "The disk sits under the middle of the missile"):
 * the disk's MIDDLE flies from the shot's origin to the card's length in the card's time, as the regular's
 * shot does (../skirmisher.ts), and the shot's line is the ground that disk sweeps: as wide as the disk, round
 * at both ends, half a disk past the length and half a disk behind the origin. "A shot's line is not a lane,
 * and 2a does not set it in."
 */
function shotLaid(x: number, y: number, ux: number, uy: number, len: number, across: number): Laid {
  return { shape: flight(x, y, ux, uy, 0, len, across / 2), motion: { k: 'sweep', x, y, ux, uy, len, r: across / 2, back: 0, walls: true, disk: true } };
}

interface CardInit {
  heading: string;
  line: number;
  form: Form;
  forms: string;
  waits?: string[];
  acts: Act[];
  rest?: number;
  from?: 'end' | 'start';
  open?: boolean;
  snaps?: boolean;
  stays?: number;
  sight?: boolean;
  whole?: boolean;
  glamour?: boolean;
  when(look: Look): Lock | null;
  after?: number;
  arrives?: boolean;
  instead?: boolean;
  again?(look: Look): Lock | null;
  chain?: { to: number; rest: number; within: number };
  summon?: Summon;
  rally?: Rally;
  pool?: Pool;
  spill?: Spill;
  death?: Death;
  ridge?: Ridge;
  patch?: Patch;
  prop?: Prop;
  trim?: string;
  clear?: Clear;
}

/** The ticks of a number of seconds: ctx.ticks. */
export type Ticks = (seconds: number) => number;

/**
 * `veteran`: the cards of a veteran (l.24, "Starting on Level 6 of each land, named elites appear in veteran
 * trim"): each elite's one trim on the one card that bears it. The headings and their order are the same.
 */
function build(ticks: Ticks, veteran: boolean): Card[] {
  const cards: Card[] = [];
  const add = (c: CardInit): void => {
    const comma = c.heading.indexOf(',');
    cards.push({
      heading: c.heading, name: c.heading.slice(0, comma).trim(), elite: c.heading.slice(comma + 1).trim(), line: c.line,
      form: c.form, forms: c.forms, waits: c.waits ?? [], acts: c.acts, rest: c.rest ?? 0,
      recovery: ticks(eliteNumber(c.heading, 'recovery_s')), from: c.from ?? 'end',
      cooldown: ticks(eliteNumber(c.heading, 'cooldown_s')), stays: c.stays ?? 0, open: c.open ?? false, snaps: c.snaps ?? false, sight: c.sight ?? false, whole: c.whole ?? c.acts.some((a) => a.marks.some((m) => m.cls !== null)), glamour: c.glamour ?? false,
      when: c.when, after: c.after ?? null, arrives: c.arrives ?? false, instead: c.instead ?? false, again: c.again ?? ((look) => look.lock()), chain: c.chain ?? null, summon: c.summon ?? null, rally: c.rally ?? null, pool: c.pool ?? null, spill: c.spill ?? null, death: c.death ?? null, ridge: c.ridge ?? null, patch: c.patch ?? null, prop: c.prop ?? null, trim: c.trim ?? null,
      ...(c.clear ? { clear: c.clear } : {}),
    });
  };
  /**
   * A slow patch by its card's own names: `k` is the word the card's keys begin with ('snag', 'glyph') and
   * `size` the key of its width. Both cards name the one setting of its slow (l.111, l.143).
   */
  const patchOf = (h: string, k: string, size: string, beat: Patch['beat'], of: string, rule: boolean, at: Patch['at'], word: Patch['word']): Patch => ({
    beat, of, rule, word, at, r: eliteNumber(h, size) / 2, tell: ticks(eliteNumber(h, `${k}Tell_s`)), live: ticks(eliteNumber(h, `${k}Live_s`)),
    rest: ticks(eliteNumber(h, `${k}SiteRest_s`)), cap: eliteNumber(h, `${k}Cap`), capLater: eliteNumber(h, `${k}CapLater`), laterFrom: eliteNumber(h, `${k}CapLaterFromLevel`),
    toSolid: eliteNumber(h, `${k}ToSolid_L`), toDamage: eliteNumber(h, `${k}ToDamage_L`), share: 'BriarSpeedShare',
  });
  /** The trim a card bears, on a veteran's card alone. */
  const trimOf = (h: string): Trim | null => (veteran ? eliteTrimOf(h) : null);
  /** The class a trim's Changes name; throws where a trim that needs one names none. */
  const trimCls = (h: string, t: Trim): DamageClass => {
    if (!t.cls) throw new Error(`The veteran trim of "${h}" names no damage class`);
    return t.cls;
  };
  /** The class of a card's strike; throws when the plan names none where the card needs one. */
  const cls = (heading: string, nth = 0): DamageClass => {
    const c = eliteClass(heading, nth);
    if (!c) throw new Error(`The card "${heading}" names no damage class ${nth}`);
    return c;
  };
  /** The rider inside the card's range (rangeFrom_L to range_L; from the body's centre when it names no near edge). */
  const inRange = (h: string, look: Look): boolean => {
    const from = eliteHas(h, 'rangeFrom_L') ? eliteNumber(h, 'rangeFrom_L') : 0;
    return look.d >= from && look.d <= eliteNumber(h, 'range_L');
  };

  // The forms shared by more than one card.

  /** A cone at the body's feet. */
  const coneCard = (h: string, line: number, other: number, open: boolean, waits: string[], snaps = false, more: Act[] = [], trim?: string): void => {
    const n = (k: string): number => eliteNumber(h, k);
    add({
      heading: h, line, form: 'cone', forms: 'cone', waits, open, snaps, ...(trim === undefined ? {} : { trim }),
      acts: [{
        tell: ticks(n('tell_s')), strike: ticks(n('strike_s')), rush: 0,
        marks: [mark({ form: 'cone', cls: cls(h), tell: ticks(n('tell_s')), live: ticks(n('strike_s')), make: (l) => ({ shape: cone(l.ox, l.oy, l.ux, l.uy, n('reach_L'), n('cone_deg')), motion: STAND }) })],
      }, ...more],
      // `other`: the card this one comes after (l.317, "while Glacial Cleave is on cooldown"; `Card.after`).
      ...(other < 0 ? {} : { after: other }),
      when: (look) => (inRange(h, look) ? look.lock() : null),
    });
  };

  /**
   * A rush: the body travels the lane in the strike; the hurt is the box it leads with (l.111 "leading 0.65 L
   * wide by 0.70 L deep hurtbox clipped inside lane", and so l.177, l.243, l.375, l.442, l.510), swept from
   * where the body was a tick ago. Its lane is told the way its card's Tell gives it: travelling chevrons where
   * the Tell names a code of the plan's way A (l.109, l.440), else as a lane (./way.ts, `eliteLaneChevrons`).
   */
  const rushAct = (h: string, tellKey: string): Act => {
    const n = (k: string): number => eliteNumber(h, k);
    return {
      tell: ticks(n(tellKey)), strike: ticks(n('strike_s')), rush: n('reach_L'),
      marks: [mark({
        form: 'rush', cls: cls(h), tell: ticks(n(tellKey)), live: ticks(n('strike_s')), chevrons: eliteLaneChevrons(h),
        make: (l) => ({ ...run(l.ox, l.oy, l.ux, l.uy, n('reach_L'), n('laneWidth_L')), motion: { k: 'body', r: n('boxWide_L') / 2, lead: n('boxDeep_L'), ox: l.ox, oy: l.oy, ux: l.ux, uy: l.uy, len: n('reach_L') } }),
      })],
    };
  };

  /**
   * A rally: a neutral ring for the tell, the link at the strike's first tick. `look`: the contract's word for
   * the ring's printed footprint (`Mark.neutral`), where the card's ring is one of the plan's neutral looks;
   * null: no word, the ring is drawn plain in the neutral family as before.
   */
  const rallyCard = (h: string, line: number, who: Whom, targets: number, seconds: number, speedOnly: boolean, other: number, forms: string, waits: string[], zone = false, refreshKey = '', pushCap: number | null = null, look: NeutralMarkKind | null = null): void => {
    const n = (k: string): number => eliteNumber(h, k);
    add({
      heading: h, line, form: 'rally', forms, waits, stays: zone ? ticks(seconds) : 0,
      acts: [{
        tell: ticks(n('tell_s')), strike: ticks(n('strike_s')), rush: 0,
        // An aura's locked ring stands through the card's Strike (the lead's ruling of Dec 5, 2026, 6:15 AM MT):
        // its live time is the Strike's; a ring with no word ends with its tell. An aura: a word of the aura's
        // family, the plain one or a card's own (O1738).
        marks: [mark({ form: 'mark', cls: null, tell: ticks(n('tell_s')), live: look !== null && markFamilyOf(look) === AURA ? ticks(n('strike_s')) : 0, ...(look ? { neutral: look } : {}), make: (l) => ({ shape: disk(l.ox, l.oy, n('reach_L')), motion: STAND }) })],
      }],
      rally: { who, reach: n('reach_L'), targets, ticks: ticks(seconds), speedOnly, refresh: refreshKey ? ticks(n(refreshKey)) : 0, pushCap },
      // `other` (l.119, "while Triple Briar Lunge is on cooldown"): AS BUILT, the look's `cool`, and not the
      // `after` of the six cards whose When names the rider (`Card.after`). PICK (l.119; the lead's order of Dec
      // 9, 2026, 7:35 PM MT said "every card built with that word", and this is the one of the seven left out,
      // said to him the same evening): its When names no rider, so the fault the ruling cures (a knight at the
      // feet meets no card) is not this card's alone to cure, and under `after` the Alpha howls every time its
      // own cooldown is over for a knight who keeps beyond the Lunge's reach as well: MEASURED on the rides of
      // tests/lands/la2 (work/reports/elites_builder.md, ELITES 56). To give it the same read: `after: other`
      // here and `cool` out of the When.
      when: (look) => (look.regulars(n('range_L'), who).length > 0 && (other < 0 || look.cool(other)) ? look.lock() : null),
    });
  };

  /** A summon: a neutral circle a child for the tell, the births at the strike's first tick. */
  const summonOf = (h: string, turns: readonly number[]): Summon => {
    const n = (k: string): number => eliteNumber(h, k);
    return {
      ...eliteChild(h), clear: n('clear_L'), batch: n('batch'), cap: n('liveAdds'), markR: n('mark_L'),
      spots: (l) => turns.map((a) => { const u = turn(l.ux, l.uy, a); return { x: l.ox + u.x * n('spot_L'), y: l.oy + u.y * n('spot_L') }; }),
    };
  };
  const summonCard = (h: string, line: number, turns: readonly number[], waits: string[]): void => {
    const n = (k: string): number => eliteNumber(h, k);
    const summon = summonOf(h, turns);
    add({
      heading: h, line, form: 'summon', forms: 'summon', waits,
      acts: [{ tell: ticks(n('tell_s')), strike: ticks(n('strike_s')), rush: 0, marks: [] }],
      summon,
      when: (look) => {
        if (!inRange(h, look)) return null;
        const l = look.lock();
        return births(summon, look, l).length > 0 ? l : null;
      },
    });
  };
  // The child's grace and its no pay (l.21) are built since Dec 6, 2026 (../play, the births: the Summoner's
  // key on each child), and so is its health class (Summon.childClass, the word of the card's Strike line,
  // handed to host.spawnChild). Its gait and, of the hounds, the pursuit and the Cut-in (l.77) are the
  // roster's body's own, and the roster's are the card's words (Summon.childGait; held by
  // tests/sim/enemies/elites/children-gait.test.ts): nothing of a child waits.

  // 1. Ironclad Captain (l.32). Both cards are read by name from the view.
  {
    const h = 'Shield-Wall Rally, Ironclad Captain';
    // The ring of its tell is the plan's neutral aura: "No red danger mark. Broken warm bone-gold circle,
    // radius 3.00 L" (l.43), "broken bone-gold aura ring locks at 3.00 L" (l.44), "Bone-gold aura 3.00 L, 0.90 s,
    // buff" (l.568), and its base's "None; broken neutral aura" (ENEMIES-behaviours.md l.784, l.785). The
    // contract's word for it is 'aura' (R71, NEUTRAL_MARK_KINDS: "ENEMIES-elites.md l.568, the Captain's rally
    // aura"); the lead's order of Dec 5, 2026, 4:20 AM MT.
    rallyCard(h, 40, WALKERS, proseNumber('CaptainRallyTargets'), eliteNumber(h, 'CaptainRallyDuration_s'), false, -1, 'rally',
      ['the link on the bodies it reaches (l.45): host.link, the module keeps it and the push cap it is handed'], false, '', proseNumber('CaptainBraceKnockback'), 'aura');
    // "Level 6 veteran trim adds Backhand Follow-Through: if the rider remains inside 1.90 L at the end of S4 and
    // a safe route holds, Captain skips straight to a fresh 0.80 s tell ..., then sweeps a narrower 1.90 L,
    // 70-degree Cone (Hit once, 0.14 s, 4 Strike keys) before entering an extended 0.90 s unguarded Recovery" (l.60).
    // PICK (l.60 says "a fresh 0.80 s tell" and not where the narrower cone points): a fresh tell locks anew on
    // the rider, as every tell of this hand does. To undo: `gate` returns `was`.
    const hc = 'Heavy Cleave, Ironclad Captain';
    const t = trimOf(hc);
    const backhand: Act[] = t ? [{
      tell: ticks(t.n('trimTell_s')), strike: ticks(t.n('trimStrike_s')), rush: 0, rest: 0, recovery: ticks(t.n('trimRecovery_s')),
      gate: (look) => (look.d <= t.n('trimWithin_L') ? look.lock() : null),
      marks: [mark({ form: 'cone', cls: trimCls(hc, t), tell: ticks(t.n('trimTell_s')), live: ticks(t.n('trimStrike_s')), make: (l) => ({ shape: cone(l.ox, l.oy, l.ux, l.uy, t.n('trimReach_L'), t.n('trimCone_deg')), motion: STAND }) })],
    }] : [];
    // The Heavy Cleave is bound to the window (the lead's ruling of Dec 3, 2026, 10:09 PM MT, row O879 b;
    // ENEMIES-behaviours.md l.37): no fan of it begins with a part outside the rectangle shown or under the
    // top strip. MEASURED before this line, 40 rides of LA1.1 to LA1.10 in the four windows: 15 of 230 tells
    // began so by the fan that hurts, all at the field's top edge (work/reports/elites_builder.md, ELITES 20,
    // with the count by the painted fan).
    // It was bound alone at first, its backhand with it (a pick then: the row bound the Heavy Cleave; l.37
    // speaks of every tell). Row O925 widens it to every card with a mark that hurts (`whole`, above; `add`).
    coneCard(hc, 51, -1, true, [], true, backhand, t?.name);
  }

  // 2. Houndmaster (l.64).
  summonCard('Kennel Call, Houndmaster', 72, [LEFT, RIGHT, FORWARD_LEFT], []);
  {
    const h = 'Chain-Collar Lash, Houndmaster';
    const n = (k: string): number => eliteNumber(h, k);
    // "Level 6 veteran trim adds Cross-Snap: after S4, if the rider is within 3.20 L and safe route holds, he
    // locks a second 3.20 L by 0.55 L lane angled 30 degrees toward the rider's side on a fresh 0.78 s tell (4
    // Wind-up keys, 4 Strike keys, Hit once), followed by a 0.65 s Recovery" (l.92).
    // PICK (l.92 names no strike time and no head for the second lane): the card's own strike time and the
    // card's own head depth. To undo: the two reads of `n` in the trim's act.
    // PICK (l.92 "toward the rider's side"): the lane turns to the side of the sign of the cross (`side`); for a
    // rider on the first lane's own line that sign is a rounding remainder, either side, the same on every machine.
    const t = trimOf(h);
    const snap: Act[] = t ? [{
      tell: ticks(t.n('trimTell_s')), strike: ticks(n('strike_s')), rush: 0, rest: 0, recovery: ticks(t.n('trimRecovery_s')),
      gate: (look, was) => {
        if (look.d > t.n('trimWithin_L')) return null;
        const l = look.lock();
        const side = was.ux * (l.ay - l.oy) - was.uy * (l.ax - l.ox) > 0 ? 1 : -1;
        const u = turn(was.ux, was.uy, side * radians(t.n('trimAngle_deg')));
        return { ...l, ux: u.x, uy: u.y };
      },
      marks: [mark({
        form: 'lash', cls: trimCls(h, t), tell: ticks(t.n('trimTell_s')), live: ticks(n('strike_s')),
        make: (l) => ({ ...run(l.ox, l.oy, l.ux, l.uy, t.n('trimReach_L'), t.n('trimLaneWidth_L')), motion: { k: 'sweep', x: l.ox, y: l.oy, ux: l.ux, uy: l.uy, len: t.n('trimReach_L'), r: t.n('trimLaneWidth_L') / 2, back: n('headDeep_L'), clip: true } }),
      })],
    }] : [];
    add({
      heading: h, line: 83, form: 'lash', forms: 'lash (a lane, the feet planted, the head sweeps)', waits: [], sight: true, ...(t ? { trim: t.name } : {}),
      acts: [{
        tell: ticks(n('tell_s')), strike: ticks(n('strike_s')), rush: 0,
        marks: [mark({
          form: 'lash', cls: cls(h), tell: ticks(n('tell_s')), live: ticks(n('strike_s')),
          make: (l) => ({ ...run(l.ox, l.oy, l.ux, l.uy, n('reach_L'), n('laneWidth_L')), motion: { k: 'sweep', x: l.ox, y: l.oy, ux: l.ux, uy: l.uy, len: n('reach_L'), r: n('laneWidth_L') / 2, back: n('headDeep_L'), clip: true } }),
        })],
      }, ...snap],
      when: (look) => (inRange(h, look) ? look.lock() : null),
    });
  }

  // 3. Alpha Dire Wolf (l.98).
  {
    const h = 'Triple Briar Lunge, Alpha Dire Wolf';
    const n = (k: string): number => eliteNumber(h, k);
    // "Level 6 veteran trim adds Fourth Snapping Lunge (LR54): after lunge 3's 0.30 s pivot settle, if the rider
    // remains within 3.00 L with a clear lane and safe `EscapeGap` 2.1 L ..., Alpha chains a fourth 2.40 L by
    // 0.65 L FX6-2 lunge on a fresh 0.82 s tell (4 Wind-up keys, 4 Strike keys, Heavy once) ... before entering
    // the 0.75 s final Recovery" (l.115).
    // PICK (l.115 names no strike time and no leading box for the fourth lunge): the card's own strike time and
    // the card's own box, as its three lunges. To undo: the reads of `n` in the trim's act.
    const t = trimOf(h);
    const fourth: Act[] = t ? [{
      tell: ticks(t.n('trimTell_s')), strike: ticks(n('strike_s')), rush: t.n('trimReach_L'), rest: ticks(t.n('trimSettle_s')), recovery: ticks(t.n('trimRecovery_s')),
      gate: (look) => (look.d <= t.n('trimWithin_L') ? look.lock() : null),
      marks: [mark({
        // The fourth lunge is told the way its own line gives it (l.115, "FX6-2 lunge": the card's Changes).
        form: 'rush', cls: trimCls(h, t), tell: ticks(t.n('trimTell_s')), live: ticks(n('strike_s')), chevrons: eliteLaneChevrons(h, 'Changes'),
        make: (l) => ({ ...run(l.ox, l.oy, l.ux, l.uy, t.n('trimReach_L'), t.n('trimLaneWidth_L')), motion: { k: 'body', r: n('boxWide_L') / 2, lead: n('boxDeep_L'), ox: l.ox, oy: l.oy, ux: l.ux, uy: l.uy, len: t.n('trimReach_L') } }),
      })],
    }] : [];
    add({
      heading: h, line: 106, form: 'rush', forms: 'rush x3, linked + Briar Snag', rest: ticks(n('pivot_s')), ...(t ? { trim: t.name } : {}),
      waits: ['the snag\'s fade (ENEMIES-behaviours.md l.543): the scene\'s, a hazard holds no phase after live'],
      // "Attempts one exact LA2 Briar Snags warned neutral amber root patch" (l.111): the land's rule, by its name.
      patch: patchOf(h, 'snag', 'snagDiameter_L', 'snag', 'Briar Snags', true, 'stop', 'patch'),
      acts: [rushAct(h, 'tell_s'), rushAct(h, 'tell2_s'), rushAct(h, 'tell3_s'), ...fourth],
      when: (look) => (inRange(h, look) ? look.lock() : null),
      again: (look) => (look.d <= n('again_L') ? look.lock() : null),
    });
    const s = 'Pack Snarl, Alpha Dire Wolf';
    // The ring of its tell is the contract's neutral 'aura.howl', of the aura's family (the keeper's row O1738;
    // the contract's NEUTRAL_MARK_KINDS: "the aura of one card each, where the plan dresses it otherwise than
    // the Captain's ... Its MAKER writes it in place of 'aura', on that card alone"):
    // "No red danger mark. Broken warm-ivory howl
    // ring, radius 3.20 L, pulses outward with jagged fang-notches for 0.80 s" (l.120), "plus howling ring and
    // ally speed-streak overlay" (l.124); the lead's ruling of Dec 5, 2026, 5:56 AM MT, "both 'aura' ... each a
    // broken ring that never hurts". The fang notches are the painter's, by the card.
    rallyCard(s, 117, snarlPack(s), eliteNumber(s, 'targets'), eliteNumber(s, 'duration_s'), true, 0, 'rally, speed only', ['the link on the bodies it reaches (l.122): host.link'], false, '', null, 'aura.howl');
  }

  // 4. Elder Briar Witch (l.130).
  {
    const h = 'Crossed Hex-Wands, Elder Briar Witch';
    const n = (k: string): number => eliteNumber(h, k);
    const wand = (side: number, off: number) => (l: Lock): Laid => {
      const s = turn(l.ux, l.uy, side);
      const x = l.ox + s.x * off;
      const y = l.oy + s.y * off;
      const u = unit(l.ax - x, l.ay - y, l.ux, l.uy);
      return shotLaid(x, y, u.x, u.y, n('travel_L'), n('shot_L'));
    };
    // "Level 6 veteran trim adds Double-X Volley: after R1, if rider stays in 4.80 L and safe route passes, she
    // spreads her wand tips further apart (determinate twin origins 0.95 L left and 0.95 L right of her torso
    // ...) and locks both fresh straight Bolt lines through the rider's ground centre at Wave 2 onset (fresh
    // 0.82 s tell, 4 Wind-up keys, 4 Strike keys, Hit once, no second Hex-Cross Root Glyph), then plays her
    // 0.56 s Recovery" (l.147). The bolts fly as the card's own (its strike, its travel, its disk).
    // PICK (l.147 "after R1": R1 is the first key of her Recovery, l.144, and the plan names no length of a key):
    // the trim is asked as the release pose ends, where the Recovery would begin, with no pause before its tell.
    // To undo: `rest` of the act.
    const t = trimOf(h);
    const doubleX: Act[] = t ? [{
      tell: ticks(t.n('trimTell_s')), strike: ticks(n('strike_s')), rush: 0, rest: 0, recovery: ticks(t.n('trimRecovery_s')),
      gate: (look) => (look.d <= t.n('trimWithin_L') ? look.lock() : null),
      marks: [LEFT, RIGHT].map((side) => mark({ form: 'shot', cls: trimCls(h, t), group: 2, tell: ticks(t.n('trimTell_s')), live: ticks(n('travel_s')), make: wand(side, t.n('trimOriginSide_L')) })),
    }] : [];
    add({
      heading: h, line: 138, form: 'shot', forms: 'shots x2, converging + Hex-Cross Root Glyph', sight: true, ...(t ? { trim: t.name } : {}),
      waits: ['the glyph\'s fade (glyphFade_s, l.143): the scene\'s, a hazard holds no phase after live'],
      // "One separately named elite-only Hex-Cross Root Glyph" (l.143): its own name and its own cap.
      // PICK (l.143 "distinct crossed-X ... root glyph ... 0.90 L across" gives one size and no width of an
      // arm; ENEMIES-behaviours.md l.542 "acts when the rider's ground pivot is inside the painted shape"): the
      // glyph slows inside the circle 0.90 L across that holds its X. To undo: the shape in play.ts `seedPatch`.
      // Its footprint's word is the crossed patch's (l.143 "distinct crossed-X ... visually distinct from regular
      // circular LA2 `Briar Snags`"; the contract's T52 word, `Patch.word` above): the circle it slows in stays.
      patch: patchOf(h, 'glyph', 'glyphAcross_L', 'glyph', 'Hex-Cross Root Glyph', false, 'cross', 'patch.cross'),
      acts: [{
        tell: ticks(n('tell_s')), strike: ticks(n('strike_s')), rush: 0,
        marks: [LEFT, RIGHT].map((side) => mark({ form: 'shot', cls: cls(h), group: 1, tell: ticks(n('tell_s')), live: ticks(n('travel_s')), make: wand(side, n('side_L')) })),
      }, ...doubleX],
      when: (look) => (inRange(h, look) ? look.lock() : null),
    });
    // PICK (l.151 "0.95 L ahead of her bramble skirt (centre, 50 degrees left, 50 degrees right; ..."): the three
    // sites lie spot_L from her centre on the bearing and spot_deg to each side of it.
    const c = 'Briar Ring Call, Elder Briar Witch';
    const side = radians(eliteNumber(c, 'spot_deg'));
    summonCard(c, 149, [AHEAD, -side, side], []);
  }

  // 5. Bile-Belly Troll (l.164).
  {
    const h = 'Acid Stampede, Bile-Belly Troll';
    // The Troll's pools are counted under the name of the card that words them and their cap (l.174, l.177).
    const POOLS = h.slice(0, h.indexOf(',')).trim();
    add({
      heading: h, line: 172, form: 'rush', forms: 'rush + pools of the wake',
      waits: [
        'the pool lands once an overlap when the rider reads Hazard.again (CONTRACT 3, H3); until then again as soon as his safety is over',
        'the pool\'s place of the warnings once its body has gone on (l.174, "under `WarningBudget`")', 'the harmless splash at a spot that is skipped (l.177)',
      ],
      acts: [rushAct(h, 'tell_s')],
      // "Troll Bile Pools ... each legal pool locks a fixed 1.00 L diameter ... 0.74 s tell ... live 2.50 s, Graze
      // once per rider overlap ... obeying `LandRule.SiteRest` 1.50 s" (l.177). The class is the card's second.
      pool: {
        of: POOLS, cls: cls(h, 1), spot: eliteNumber(h, 'poolTrailSpot_L'), r: eliteNumber(h, 'poolDiameter_L') / 2,
        tell: ticks(eliteNumber(h, 'poolTell_s')), live: ticks(eliteNumber(h, 'poolLive_s')), rest: ticks(eliteNumber(h, 'poolSiteRest_s')),
        cap: eliteNumber(h, 'poolCap'), capLater: eliteNumber(h, 'poolCapLater'), laterFrom: eliteNumber(h, 'poolCapLaterFromLevel'),
      },
      when: (look) => (inRange(h, look) ? look.lock() : null),
    });
    const b = 'Belly Belch, Bile-Belly Troll';
    const n = (k: string): number => eliteNumber(b, k);
    // "Level 6 veteran trim adds Flank Bile Spill (LR54): after S1, attempts up to `min(2, TrollBilePoolCap -
    // live_troll_pools, legal_sites)` elite-only Troll Bile Pools (1.00 L diameter ... 0.74 s tell ... live
    // 2.50 s, Graze once) on opposite flanks of the 2.00 L ring edge (90 degrees left and right of rider
    // bearing), obeying `LandRule.SiteRest` 1.50 s, no overlap ... (omitting any pool cleanly if cap or site
    // checks fail ...)" (l.192). The pool's own numbers are the trim's; the cap is the Troll's, which the
    // Stampede's card words (l.174) and the trim names without a number.
    // PICK (l.192 "left and right": no order is named, and one pool alone may be left under the cap): the left
    // flank is attempted first. To undo: the order of `sites`.
    const t = trimOf(b);
    const spill: Spill | null = t ? {
      pool: {
        of: POOLS, cls: trimCls(b, t), spot: 0, r: t.n('poolDiameter_L') / 2,
        tell: ticks(t.n('poolTell_s')), live: ticks(t.n('poolLive_s')), rest: ticks(t.n('poolSiteRest_s')),
        cap: eliteNumber(h, 'poolCap'), capLater: eliteNumber(h, 'poolCapLater'), laterFrom: eliteNumber(h, 'poolCapLaterFromLevel'),
      },
      most: t.n('trimPools'),
      sites: (feet, ux, uy) => [LEFT, RIGHT].map((side) => {
        const u = turn(ux, uy, Math.sign(side) * radians(t.n('trimFlank_deg')));
        return { x: feet.x + u.x * t.n('trimRing_L'), y: feet.y + u.y * t.n('trimRing_L') };
      }),
    } : null;
    add({
      heading: b, line: 183, form: 'disk', forms: t ? 'disk at the feet + pools on the flanks' : 'disk at the feet', ...(t ? { trim: t.name } : {}), ...(spill ? { spill } : {}),
      waits: [],
      acts: [{
        tell: ticks(n('tell_s')), strike: ticks(n('strike_s')), rush: 0,
        // PICK (l.188 "S1 bursts ... on exact impact frame", "No damage after S1 beat"; the plan names no length
        // of a beat): the S1 beat is the strike's first step, so the disk hurts on that step and on none after.
        // To undo: `live: ticks(n('strike_s'))`.
        // "Fixed 2.00 L radius disk clipped at walls" (l.188): the key, shadowed from the Troll's feet.
        marks: [mark({ form: 'disk', cls: cls(b), clip: WALLS, tell: ticks(n('tell_s')), live: IMPACT, make: (l) => ({ shape: disk(l.ox, l.oy, n('reach_L')), motion: STAND }) })],
      }],
      // l.185: within range_L as the Stampede's Recovery ends, or inside near_L once the Stampede has been made
      // ("while Stampede is on cooldown" as the lead ruled the word, `Card.after`: after the first card). With no
      // Stampede ever made and none that may begin, "the rest of its own When" is the nearer ring (`Card.instead`):
      // the wider one counts from a Stampede's Recovery (`fresh`), and there was none.
      // PICK (l.185, "closes inside 1.80 L", says not whether a rider AT that length is inside): he is, `<=`
      // of near_L below, as the card's other ring is read. The Blizzard Caller's "closes inside 2.00 L"
      // (l.331) is read the other way (./play.ts, `keepBand`). A place a rider stands on for no time. To
      // undo: the sign.
      after: 0, instead: true,
      when: (look) => ((look.fresh === 0 && look.d <= n('range_L')) || look.d <= n('near_L') ? look.lock() : null),
    });
  }

  // 6. Coven Mire-Witch (l.196).
  {
    const h = 'Drowned Toll, Coven Mire-Witch';
    const n = (k: string): number => eliteNumber(h, k);
    // PICK (l.206 "around her raft at 1.05 L": the plan names no bearings): left, right and behind her.
    const summon = summonOf(h, [LEFT, RIGHT, BEHIND]);
    add({
      heading: h, line: 204, form: 'summon', forms: 'summon + rally', waits: [],
      acts: [{
        tell: ticks(n('tell_s')), strike: ticks(n('strike_s')), rush: 0,
        // The ring about her raft is the contract's neutral 'aura.toll', of the aura's family (the keeper's row
        // O1738; the contract's NEUTRAL_MARK_KINDS: "Its MAKER writes it in place of 'aura', on that card
        // alone"): "plus one broken bone-green aura circle
        // (3.00 L radius) for 1.20 s" (l.207); the lead's ruling of Dec 5, 2026, 5:55 AM MT, "with the two auras
        // (LA3 Drowned Toll, LA8 Harmonic Cadence)". Her children's circles are the summon's (../play, 'spot').
        // It stands locked through the card's Strike (the lead's ruling of 6:15 AM MT): its live time is the Strike's.
        marks: [mark({ form: 'mark', cls: null, tell: ticks(n('tell_s')), live: ticks(n('strike_s')), neutral: 'aura.toll', make: (l) => ({ shape: disk(l.ox, l.oy, n('reach_L')), motion: STAND }) })],
      }],
      summon,
      rally: { who: WALKERS, reach: n('reach_L'), targets: n('targets'), ticks: ticks(n('duration_s')), speedOnly: false, refresh: 0, pushCap: null },
      when: (look) => {
        if (look.d > n('range_L')) return null;
        const l = look.lock();
        return births(summon, look, l).length > 0 || look.regulars(n('reach_L'), OWN_REGULARS).length > 0 ? l : null;
      },
    });
    const g = 'Mire Grasp, Coven Mire-Witch';
    const m = (k: string): number => eliteNumber(g, k);
    // A ring lies where its lock says (`Lock.at`, the card's distance clamped to clear ground, l.218), and at
    // the card's own distance on a lock that says none.
    const ring = (i: number, ahead: string, tell: string): Mark => mark({
      form: 'disk', cls: cls(g), tell: ticks(m(tell)), live: ticks(m('strike_s')),
      make: (l) => ({ shape: disk(l.ax + l.vx * (l.at?.[i] ?? m(ahead)), l.ay + l.vy * (l.at?.[i] ?? m(ahead)), m('reach_L')), motion: STAND }),
    });
    // "Level 6 veteran trim adds Three-Ring Snare: locks a third staggered 1.35 L Landing ring at W1 onset 2.80 L
    // along the same bearing with a 1.55 s tell ... and a dedicated third 0.14 s Strike impact beat S3b at 1.55 s
    // (extending total Strike phase by 0.30 s, with Recovery starting only after Ring 3 clears)" (l.224).
    // PICK (l.224 names no class for Ring 3 and the data's trim class is null; l.220 "each fixed 1.35 L disk
    // dealing Hit once"): the third ring is of the card's own class. To undo: `t.cls ?? cls(g)`.
    const t = trimOf(g);
    const third: Mark[] = t ? [mark({
      form: 'disk', cls: t.cls ?? cls(g), tell: ticks(t.n('trimTell_s')), live: ticks(t.n('trimStrike_s')),
      make: (l) => ({ shape: disk(l.ax + l.vx * (l.at?.[RING3] ?? t.n('trimAlong_L')), l.ay + l.vy * (l.at?.[RING3] ?? t.n('trimAlong_L')), t.n('trimRing_L')), motion: STAND }),
    })] : [];
    // "Clamped to valid clear ground ensuring `EscapeGap` sideways (2.1 L to another damage shape, 1.63 L to a
    // solid), per LR471 (13) point 11" (l.218): the two widths are the data's by their own names (BALANCE.md,
    // `EscapeGap` and `way_out_solid_L`).
    // PICK (l.218 says "clamped" and names no step): a ring is moved back by the plan's own measure of clear
    // ground, `ClearancePad` (ENEMIES-behaviours.md l.39). To undo: `step`.
    const clear: Clear = {
      rings: [{ ahead: m('ahead_L'), r: m('reach_L') }, { ahead: m('ahead2_L'), r: m('reach_L') }, ...(t ? [{ ahead: t.n('trimAlong_L'), r: t.n('trimRing_L') }] : [])],
      toDamage: settingNumber('EscapeGap'), toSolid: settingNumber('way_out_solid_L'), step: settingNumber('ClearancePad'),
    };
    // The strike runs from the first ring's beat to the end of the last ring's (l.220, l.221).
    const last = t ? ticks(t.n('trimTell_s')) + ticks(t.n('trimStrike_s')) : ticks(m('tell2_s')) + ticks(m('strike_s'));
    add({
      heading: g, line: 215, form: 'disk', forms: t ? 'disk x3, remote, staggered' : 'disk x2, remote, staggered', ...(t ? { trim: t.name } : {}),
      waits: [], clear,
      acts: [{ tell: ticks(m('tell_s')), strike: last - ticks(m('tell_s')), rush: 0, marks: [ring(RING1, 'ahead_L', 'tell_s'), ring(RING2, 'ahead2_L', 'tell2_s'), ...third] }],
      when: (look) => (inRange(g, look) ? look.lock() : null),
    });
  }

  // 7. Obsidian Scarab-Guard (l.230).
  {
    const RIDGE_WAITS = [
      'the cap of one on Levels 1 to 3 (l.243: no key names it)', 'the whole route round the ridge and the doorways (ENEMIES-behaviours.md l.562, l.564)',
    ];
    const ridgeOf = (card: string, tip: number | null): Ridge => ({
      ahead: eliteNumber(card, 'ridgeAhead_L'), tip, long: eliteNumber(card, 'ridgeLong_L'), deep: eliteNumber(card, 'ridgeDeep_L'),
      tell: ticks(eliteNumber(card, 'ridgeTell_s')), solid: ticks(eliteNumber(card, 'ridgeSolid_s')), rest: ticks(eliteNumber(card, 'ridgeSiteRest_s')),
      toSolid: eliteNumber(card, 'ridgeToSolid_L'), toDamage: eliteNumber(card, 'ridgeToDamage_L'),
    });
    const h = 'Obsidian Lance-Charge, Obsidian Scarab-Guard';
    // "Level 6 veteran trim adds Turnback Lance (LR54): after S4 (evaluating before raising a Sand Ridge), if the
    // rider is inside 2.60 L with a clear return lane and safe route, Scarab-Guard defers the Sand Ridge, pivots
    // during a 0.30 s turn, locks a fresh 0.90 s FX6-3 lane (2.40 L by 0.90 L, 4 Wind-up keys, 4 Strike keys,
    // Heavy once), and attempts the single exact LA4 Sand Ridge strictly at that final completed rush's stop ...
    // before its 0.78 s Recovery. If Turnback Lance does not trigger, the single Sand Ridge attempts at the
    // first rush's stop as usual" (l.247). The ridge is the card's: ./play.ts seeds it once no further act follows.
    // PICK (l.247 names no strike time and no leading box for the return lane): the card's own. To undo: the
    // reads of `eliteNumber(h, ...)` in the trim's act.
    const t = trimOf(h);
    const turnback: Act[] = t ? [{
      tell: ticks(t.n('trimTell_s')), strike: ticks(eliteNumber(h, 'strike_s')), rush: t.n('trimReach_L'), rest: ticks(t.n('trimTurn_s')), recovery: ticks(t.n('trimRecovery_s')),
      gate: (look) => (look.d <= t.n('trimWithin_L') ? look.lock() : null),
      marks: [mark({
        // The return lane is told the way its own line gives it (l.247, "FX6-3 lane": the card's Changes).
        form: 'rush', cls: trimCls(h, t), tell: ticks(t.n('trimTell_s')), live: ticks(eliteNumber(h, 'strike_s')), chevrons: eliteLaneChevrons(h, 'Changes'),
        make: (l) => ({ ...run(l.ox, l.oy, l.ux, l.uy, t.n('trimReach_L'), t.n('trimLaneWidth_L')), motion: { k: 'body', r: eliteNumber(h, 'boxWide_L') / 2, lead: eliteNumber(h, 'boxDeep_L'), ox: l.ox, oy: l.oy, ux: l.ux, uy: l.uy, len: t.n('trimReach_L') } }),
      })],
    }] : [];
    add({
      heading: h, line: 238, form: 'rush', forms: 'rush + Sand Ridge', waits: [...RIDGE_WAITS], ...(t ? { trim: t.name } : {}),
      acts: [rushAct(h, 'tell_s'), ...turnback],
      // "near face midpoint placed `enemy_elite_body_radius_L + 0.05 L` = 0.48 L forward of stopped feet" (l.243).
      ridge: ridgeOf(h, null),
      when: (look) => (inRange(h, look) ? look.lock() : null),
    });
    const f = 'Horn-Toss Fissure, Obsidian Scarab-Guard';
    const n = (k: string): number => eliteNumber(f, k);
    add({
      heading: f, line: 249, form: 'strip', forms: 'strip + Sand Ridge', open: true, waits: RIDGE_WAITS,
      // "near face midpoint placed 0.10 L forward of the far 2.60 L tip" (l.254).
      ridge: ridgeOf(f, n('reach_L')),
      acts: [{
        tell: ticks(n('tell_s')), strike: ticks(n('strike_s')), rush: 0,
        marks: [mark({ form: 'strip', cls: cls(f), tell: ticks(n('tell_s')), live: ticks(n('strike_s')), make: (l) => strip(l.ox, l.oy, l.ux, l.uy, n('reach_L'), n('laneWidth_L')) })],
      }],
      // l.251, "while Lance-Charge is on cooldown": once the Lance-Charge has been made (`Card.after`), or in
      // its stead where it was never made and may not begin (`Card.instead`).
      after: 0, instead: true,
      when: (look) => {
        if (!inRange(f, look)) return null;
        const l = look.lock();
        // Horn-Toss needs clear straight floor (l.251). Lance recovery can finish one tick
        // before its bracket packs, so check committed crests before locking the full strip.
        const box = lane(l.ox, l.oy, l.ux, l.uy, n('reach_L'), n('laneWidth_L'));
        const end = look.state.clock.tick + ticks(n('tell_s')) + ticks(n('strike_s'));
        for (const h of look.state.hazards) {
          if (h.effect !== 'solid' || h.phase === 'spent' || h.own['rule'] !== 'Sand Ridges' || h.liveAt >= end) continue;
          const s = h.shape;
          if (s.kind === 'capsule' && boxSweptByRider(box.x, box.y, box.hx, box.hy, box.w,
            { x: s.x0, y: s.y0 }, { x: s.x1, y: s.y1 }, s.r)) return null;
        }
        return l;
      },
    });
  }

  // 8. Sun-Priestess (l.262).
  {
    const s = 'Solar Standard, Sun-Priestess';
    // The ring of its tell is the contract's neutral 'aura.sun', of the aura's family (the keeper's row O1738;
    // the contract's NEUTRAL_MARK_KINDS: "the aura of one card each, where the plan dresses it otherwise than
    // the Captain's ... Its MAKER writes it in place of 'aura', on that card alone"):
    // "No red danger mark. Broken warm bone-gold
    // sunburst ring, radius 3.20 L, unfolds radially around her planted staff point for 0.90 s" (l.273),
    // "anchoring a fixed ground aura zone (radius 3.20 L)" (l.275), "the 3.20 L gold circle" (l.278); the lead's
    // ruling of Dec 5, 2026, 5:56 AM MT, "both 'aura' ... its mark's shape is the zone's own and not her
    // body's": the ring is laid where she stands in her tell, the place the staff is planted at on the strike's
    // first tick (../play, bag.zone), and the mark's shape is a copy that follows nobody.
    rallyCard(s, 270, OWN_WALKERS, eliteNumber(s, 'targets'), eliteNumber(s, 'duration_s'), false, -1, 'rally, a zone that stays',
      [], true, '', null, 'aura.sun');
    const h = 'Sunburst Split-Orb, Sun-Priestess';
    const n = (k: string): number => eliteNumber(h, k);
    // "Level 6 veteran trim upgrades a legal Stage 2 stop into a Four-Way Solar Cross (adds 1.80 L forward and
    // backward rays (0.20 L disks, as the side pair) alongside the two 2.20 L side rays, 0.76 s cross tell, ...
    // Hit once for the cross, leaving all four diagonal corners wide open)" (l.290): a veteran's four rays are
    // one group of the trim's class, warned for the trim's tell.
    // PICK (l.290 names the two new rays' length and disk and no time of flight; l.286 "travelling 2.20 L outward
    // over 0.38 s" is the one time the split names): the four rays fly the split's one time and end together.
    // To undo: `live` of the two rays.
    const t = trimOf(h);
    const split = (side: number, len: number, across: number): Mark => mark({
      // Only a clean stop can start the split. Check all rays together against the rider's route then.
      form: 'shot', cls: t ? trimCls(h, t) : cls(h, 1), group: 2, unless: 1, asks: true, from: 'strike', lay: ticks(n('travel_s')),
      tell: ticks(t ? t.n('trimTell_s') : n('pause_s')), live: ticks(n('split_s')),
      make: (l) => { const u = turn(l.ux, l.uy, side); return shotLaid(l.ox + l.ux * n('travel_L'), l.oy + l.uy * n('travel_L'), u.x, u.y, len, across); },
    });
    const cross: Mark[] = t ? [AHEAD, BEHIND].map((a) => split(a, t.n('trimRay_L'), t.n('trimDisk_L'))) : [];
    add({
      heading: h, line: 281, form: 'shot', forms: t ? 'shot, then a split cross of four' : 'shot, then a split pair', sight: true, ...(t ? { trim: t.name } : {}),
      waits: ['the split\'s re-probe of clear floor (l.286)'],
      acts: [{
        tell: ticks(n('tell_s')), strike: ticks(n('strike_s')), rush: 0,
        marks: [
          mark({ form: 'shot', cls: cls(h), group: 1, tell: ticks(n('tell_s')), live: ticks(n('travel_s')), make: (l) => shotLaid(l.ox, l.oy, l.ux, l.uy, n('travel_L'), n('shot_L')) }),
          split(LEFT, n('split_L'), n('splitShot_L')), split(RIGHT, n('split_L'), n('splitShot_L')), ...cross,
        ],
      }],
      when: (look) => (inRange(h, look) ? look.lock() : null),
    });
  }

  // 9. Frost Giant Jarl (l.296).
  {
    const h = 'Glacial Cleave, Frost Giant Jarl';
    const n = (k: string): number => eliteNumber(h, k);
    const spot = (l: Lock): Vec => ({ x: l.ox + l.ux * n('ahead_L'), y: l.oy + l.uy * n('ahead_L') });
    // PICK (l.309 "from his buried axe blade facing forward and 35 degrees left and right"): the blade lies
    // buried at the axe's strike spot of the Tell (l.307), and the splinters leave that spot along the cleave's bearing.
    // "Level 6 veteran trim widens Jarl Frost-Splinters to five elite-only rays (centre, 35 degrees left/right
    // and 70 degrees left/right, 0.78 s tell, 3 / 1 / 3 effect keys, Graze once for the group ...)" (l.313).
    const t = trimOf(h);
    const splinter = (a: number): Mark => mark({
      form: 'shot', cls: t ? trimCls(h, t) : cls(h, 1), group: 2, asks: true, from: 'strike', lay: ticks(n('strike_s')), tell: ticks(t ? t.n('trimTell_s') : n('splinterTell_s')), live: ticks(n('splinter_s')),
      make: (l) => { const p = spot(l); const u = turn(l.ux, l.uy, a); return shotLaid(p.x, p.y, u.x, u.y, n('splinter_L'), n('splinterShot_L')); },
    });
    const side = radians(n('splinter_deg'));
    const fan = t ? [AHEAD, ...[t.n('trimSpread_deg'), t.n('trimSpreadFar_deg')].flatMap((deg) => [-radians(deg), radians(deg)])] : [AHEAD, -side, side];
    if (t && fan.length !== t.n('trimRays')) throw new Error(`The veteran trim of "${h}" names ${t.n('trimRays')} rays and ${fan.length} bearings`);
    add({
      heading: h, line: 304, form: 'band', forms: `shockwave (a core disk, then a band that grows) + shots x${fan.length}`, ...(t ? { trim: t.name } : {}),
      waits: ['the splinters under LandRule.ShatterShardsCap (l.309)'],
      acts: [{
        tell: ticks(n('tell_s')), strike: ticks(n('strike_s')), rush: 0,
        marks: [
          mark({ form: 'disk', cls: cls(h), group: 1, tell: ticks(n('tell_s')), live: ticks(n('wave_s')), make: (l) => { const p = spot(l); return { shape: disk(p.x, p.y, n('core_L')), motion: STAND }; } }),
          mark({
            form: 'band', cls: cls(h), group: 1, tell: ticks(n('tell_s')) + ticks(n('wave_s')), live: ticks(n('grow_s')),
            make: (l) => { const p = spot(l); return { shape: { kind: 'ring', x: p.x, y: p.y, rInner: n('core_L'), rOuter: n('reach_L') }, motion: { k: 'grow', x: p.x, y: p.y, r0: n('core_L'), r1: n('reach_L'), thick: n('thick_L') } }; },
          }),
          ...fan.map(splinter),
        ],
      }],
      when: (look) => (inRange(h, look) ? look.lock() : null),
    });
    coneCard('Frost-Wake Drag, Frost Giant Jarl', 315, 0, false, []);
  }

  // 10. Blizzard Caller (l.328).
  {
    const h = 'Crystal Hail Fan, Blizzard Caller';
    const n = (k: string): number => eliteNumber(h, k);
    // The rays of the fan: the whole span at equal steps (l.339), so span / step + 1 of them, the middle one on the rider.
    const rays = Math.round(n('span_deg') / n('step_deg')) + 1;
    const degs = Array.from({ length: rays }, (_, i) => i * n('step_deg') - n('span_deg') / 2);
    const shard = (deg: number, c: DamageClass, group: number, tell: number): Mark => mark({
      form: 'shot', cls: c, group, tell, live: ticks(n('travel_s')),
      make: (l) => { const u = turn(l.ux, l.uy, radians(deg)); return shotLaid(l.ox, l.oy, u.x, u.y, n('travel_L'), n('shot_L')); },
    });
    // "Level 6 veteran trim upgrades Crystal Hail Fan to Staggered Twin-Wave using the exact five base bearings
    // locked to Wave 1's aim: Wave 1 locks and fires the 3 alternating rays (-90, 0 and +90 degrees) on a 1.00 s
    // tell (Hit once); 0.20 s after Wave 1 release (S1, cleanly after Wave 1's 0.16 s release clip ends ...),
    // Wave 2 starts its fresh 0.90 s tell (4 Wind-up keys) on the 2 exact complementary gap rays (-45 and +45
    // degrees) ..., releasing 1.10 s post-Wave-1-release (4 Strike keys, Hit once ...)" (l.345). The second wave
    // is a second act of the body, on the first wave's lock; its rays are the card's own bearings the first
    // wave left, and the data's counts and the gap rays' angle are held against them.
    const t = trimOf(h);
    const acts: Act[] = [];
    if (t) {
      const first = Array.from({ length: t.n('trimWave1Rays') }, (_, i) => (i - (t.n('trimWave1Rays') - 1) / 2) * t.n('trimWave1Step_deg'));
      const second = degs.filter((deg) => !first.includes(deg));
      if (first.some((deg) => !degs.includes(deg)) || second.length !== t.n('trimWave2Rays') || second.some((deg) => Math.abs(deg) !== t.n('trimWave2Step_deg'))) {
        throw new Error(`The veteran trim of "${h}" names waves that are not the card's own bearings`);
      }
      acts.push({
        tell: ticks(t.n('trimWave1Tell_s')), strike: ticks(n('strike_s')), rush: 0,
        marks: first.map((deg) => shard(deg, trimCls(h, t), 1, ticks(t.n('trimWave1Tell_s')))),
      }, {
        // The release is the strike's first tick (S1): the pause from the release pose's end is what is left of it.
        tell: ticks(t.n('trimWave2Tell_s')), strike: ticks(n('strike_s')), rush: 0, rest: Math.max(0, ticks(t.n('trimWave2After_s')) - ticks(n('strike_s'))),
        gate: (_look, was) => was,
        marks: second.map((deg) => shard(deg, trimCls(h, t), 2, ticks(t.n('trimWave2Tell_s')))),
      });
    } else {
      acts.push({ tell: ticks(n('tell_s')), strike: ticks(n('strike_s')), rush: 0, marks: degs.map((deg) => shard(deg, cls(h), 1, ticks(n('tell_s')))) });
    }
    add({
      heading: h, line: 336, form: 'shot', forms: t ? `shots x${rays}, a fan in two waves` : `shots x${rays}, a fan`, waits: [], sight: true, ...(t ? { trim: t.name } : {}),
      acts,
      when: (look) => (inRange(h, look) ? look.lock() : null),
    });
    summonCard('Drift Summon, Blizzard Caller', 347, [LEFT, RIGHT, FORWARD_LEFT], []);
  }

  // 11. Dread Champion (l.362).
  {
    const h = 'Twin-Blade Rush, Dread Champion';
    const n = (k: string): number => eliteNumber(h, k);
    add({
      heading: h, line: 370, form: 'rush', forms: 'rush, links into X-Cleave Finish', waits: [],
      acts: [rushAct(h, 'tell_s')],
      chain: { to: 1, rest: ticks(n('pivot_s')), within: n('link_L') },
      when: (look) => (inRange(h, look) ? look.lock() : null),
    });
    const x = 'X-Cleave Finish, Dread Champion';
    const m = (k: string): number => eliteNumber(x, k);
    const blade = (sign: number): Mark => mark({
      form: 'cone', cls: cls(x), group: 1, tell: ticks(m('tell_s')), live: ticks(m('strike_s')),
      // Each cone runs from near_deg to far_deg off the centre line (l.384): its middle is half their sum.
      make: (l) => { const u = turn(l.ux, l.uy, sign * radians((m('near_deg') + m('far_deg')) / 2)); return { shape: cone(l.ox, l.oy, u.x, u.y, m('reach_L'), m('cone_deg')), motion: STAND }; },
    });
    // "Level 6 veteran trim adds Ashen Finality on death (... an explicit elite-only death detonation ...): an
    // actual lethal hit on a visible Level 6 Dread Champion warns a 1.10 L radius double-rimmed crimson Landing
    // ring (0.90 s tell ...; 3 effect Wind-up keys as magma core swells, 1 impact key pulsing Hit once over
    // 0.14 s clipped at walls, and 3 ash-fade keys over 0.40 s with zero fire pool; skipped cleanly on arena
    // clear, withdrawal or blocked exit, leaving ordinary death art harmless)" (l.390). The fade is the art's.
    const t = trimOf(x);
    const death: Death | null = t ? { cls: trimCls(x, t), r: t.n('finalityRadius_L'), tell: ticks(t.n('finalityTell_s')), live: ticks(t.n('finalityStrike_s')), clip: WALLS } : null;
    add({
      heading: x, line: 381, form: 'cone', forms: t ? 'cone x2, one to each side; a ring where he is killed' : 'cone x2, one to each side', ...(t ? { trim: t.name } : {}), ...(death ? { death } : {}),
      waits: t ? ['the ring\'s skip on an arena clear (l.390)'] : [],
      acts: [{ tell: ticks(m('tell_s')), strike: ticks(m('strike_s')), rush: 0, marks: [blade(-1), blade(1)] }],
      // l.383, "fires standalone when rider is inside 2.20 L while Rush is on cooldown": once the Rush has been
      // made (`Card.after`), or in its stead where it was never made and may not begin (`Card.instead`). The
      // chain from the Rush's stop is the Rush's own (`chain`) and asks nothing here.
      after: 0, instead: true,
      when: (look) => (look.d <= m('range_L') ? look.lock() : null),
    });
  }

  // 12. Brimstone Warlock (l.394).
  {
    const h = 'Tri-Orb Barrage, Brimstone Warlock';
    const n = (k: string): number => eliteNumber(h, k);
    const orb = (tellKey: string): Act => ({
      tell: ticks(n(tellKey)), strike: ticks(n('strike_s')), rush: 0,
      marks: [mark({ form: 'shot', cls: cls(h), tell: ticks(n(tellKey)), live: ticks(n('travel_s')), make: (l) => shotLaid(l.ox, l.oy, l.ux, l.uy, n('travel_L'), n('shot_L')) })],
    });
    // "Level 6 veteran trim adds Cinder Burst (... an explicit elite-only Orb-3 detonation ... using Warlock's
    // existing elite `WarningBudget` place): wherever Orb 3 terminates on visible floor (wall or 5.20 L max
    // range ...), it locks a separately warned 1.00 L radius radial-spoke crimson Landing ring (0.80 s tell, 3
    // Wind-up / 1 impact / 3 fade effect keys, Graze once over 0.14 s, zero fire pool)" (l.411). A mark of the
    // third orb's act that follows the orb: laid where the orb's middle ended, on the tick it ended.
    // PICK (l.411 names two ends, "wall or 5.20 L max range", and not the third, the rider): an Orb 3 that
    // landed on the rider bursts nothing. To undo: `ends` of the mark (./play.ts `lay`).
    const t = trimOf(h);
    const third = orb('tell3_s');
    if (t) {
      third.marks = [
        { ...third.marks[0]!, group: 1 },
        mark({
          form: 'disk', cls: trimCls(h, t), from: 'strike', lay: ticks(n('travel_s')), ends: 1, tell: ticks(t.n('trimTell_s')), live: ticks(t.n('trimStrike_s')),
          make: (l) => { const d = l.far ?? n('travel_L'); return { shape: disk(l.ox + l.ux * d, l.oy + l.uy * d, t.n('trimRadius_L')), motion: STAND }; },
        }),
      ];
    }
    add({
      heading: h, line: 402, form: 'shot', forms: t ? 'shots x3, one after another, then a ring where the third ends' : 'shots x3, one after another', sight: true, ...(t ? { trim: t.name } : {}),
      // l.405: the next orb's tell starts gap_s after the launch, and the Recovery counts from Orb 3's launch (l.408).
      rest: ticks(n('gap_s')), from: 'start',
      waits: [],
      acts: [orb('tell_s'), orb('tell2_s'), third],
      when: (look) => (inRange(h, look) ? look.lock() : null),
      again: (look) => (inRange(h, look) ? look.lock() : null),
    });
    // PICK (l.415 "1.10 L around his hovering robes": the plan names no bearings): left, right and behind him.
    summonCard('Cinder Muster, Brimstone Warlock', 413, [LEFT, RIGHT, BEHIND], []);
  }

  // 13. Huntsman of the Glade (l.428).
  {
    const h = 'Glamour Spear-Vault, Huntsman of the Glade';
    add({
      // The copy and the step are the land rule's own (../glamour.ts), asked through the frame's
      // Host.ruleStart where this card is ready (l.437, l.438; ./play.ts, playOn).
      // Until the rule names him a carrier (../glamour.ts, GLAMOUR_CARRIERS, its owner's line) it answers him
      // 'none' and the card is the plain rush.
      heading: h, line: 437, form: 'rush', forms: 'rush + Fae Glamour copy', waits: ['the land rule\'s list of carriers names him (../glamour.ts, its owner\'s; l.437, l.439 to l.441): the hand\'s side is built'], glamour: true,
      acts: [rushAct(h, 'tell_s')],
      when: (look) => (inRange(h, look) ? look.lock() : null),
    });
    const o = 'Chain-Snare Orbit, Huntsman of the Glade';
    const n = (k: string): number => eliteNumber(o, k);
    // "Level 6 veteran trim adds Inward Chain Snap (LR54): after S4, if the rider remains inside the 2.10 L
    // hollow centre and a clean outward exit past 1.60 L passes `EscapeGap` 2.1 L ..., Huntsman reels both iron
    // chains inward on a fresh 0.85 s tell (4 Wind-up keys, 4 Strike keys, 0.16 s Hit once) sealing a solid
    // 1.60 L radius crimson Landing ring around his boots while ground beyond 1.60 L goes completely safe,
    // before entering his 0.70 s Recovery" (l.457). The hollow centre is the card's own `inner_L`.
    const t = trimOf(o);
    const inward: Act[] = t ? [{
      tell: ticks(t.n('trimTell_s')), strike: ticks(t.n('trimStrike_s')), rush: 0, rest: 0, recovery: ticks(t.n('trimRecovery_s')),
      gate: (look) => (look.d <= n('inner_L') ? look.lock() : null),
      marks: [mark({ form: 'disk', cls: trimCls(o, t), tell: ticks(t.n('trimTell_s')), live: ticks(t.n('trimStrike_s')), make: (l) => ({ shape: disk(l.ox, l.oy, t.n('trimRadius_L')), motion: STAND }) })],
    }] : [];
    add({
      heading: o, line: 448, form: 'donut', forms: 'donut (a ring, the inside safe)', waits: [], ...(t ? { trim: t.name } : {}),
      acts: [{
        tell: ticks(n('tell_s')), strike: ticks(n('strike_s')), rush: 0,
        // "Clipped at solid boundary walls only (never at field pillars per LR71)" (l.452): the key, shadowed
        // from his boots. The Inward Chain Snap's line (l.457) says no clip, and bears none.
        marks: [mark({ form: 'donut', cls: cls(o), clip: WALLS, tell: ticks(n('tell_s')), live: ticks(n('strike_s')), make: (l) => ({ shape: { kind: 'ring', x: l.ox, y: l.oy, rInner: n('inner_L'), rOuter: n('reach_L') }, motion: STAND }) })],
      }, ...inward],
      // l.450, "after Glamour Spear-Vault or while Spear-Vault is on cooldown": once the Spear-Vault has been
      // made (`Card.after`, the lead's ruling), or in its stead where it was never made and may not begin
      // (`Card.instead`).
      after: 0, instead: true,
      when: (look) => (look.d <= n('range_L') ? look.lock() : null),
    });
  }

  // 14. Armillary Countess (l.461).
  {
    const h = 'Fairy Ring Snare, Armillary Countess';
    const n = (k: string): number => eliteNumber(h, k);
    // PICK (l.472 "containing the clamped count (1 to 3) of neutral inner spawn spots": the plan names no places): the
    // disk's centre and, to each side of it, the place where a spawn circle touches the disk's rim from inside.
    const summon: Summon = {
      ...eliteChild(h), clear: n('clear_L'), batch: n('batch'), cap: n('liveAdds'), markR: n('mark_L'),
      spots: (l) => [AHEAD, LEFT, RIGHT].map((a, i) => {
        const u = turn(l.ux, l.uy, a);
        const off = i === 0 ? 0 : n('reach_L') - n('mark_L');
        return { x: l.ox + l.ux * n('ahead_L') + u.x * off, y: l.oy + l.uy * n('ahead_L') + u.y * off };
      }),
    };
    // "Level 6 veteran trim adds Closing Rim Echo (elite-only secondary ring on Countess's existing warning
    // place): 0.20 s after S1, locks a separately warned hollow outer crimson ring from 1.40 L to 2.10 L radius
    // with a 0.85 s tell, 3 effect Wind-up keys ..., 1 impact key (0.14 s active Graze pulse clipped at walls,
    // safe inside 1.40 L or outside 2.10 L ...), and 3 fade keys (0.30 s dissolve)" (l.479). Its keys are the
    // effect's and none of hers: a mark of the same cast round the disk's centre, laid while she recovers; the
    // fade is the picture's.
    // PICK (l.479 "0.20 s after S1"; l.475 "S1 stops the silver armillary hoop ... as the 1.40 L marked disk
    // pulses"): S1 is the pulse, the strike's first tick, and the echo is laid that long after it. To undo: `lay`.
    // THE ECHO HOLDS BACK ITSELF ALONE (the keeper's row O3108; the lead's el51 of Dec 11, 2026, 6:45 AM MT:
    // "by the letter of l.479 the Closing Rim Echo is a tell of its own, 0.20 s after S1, and by behaviours l.37
    // a tell whose form is not whole in the window does not begin: the ring holds back ITSELF ALONE, the disk
    // plays on its own room (l.472); held back, she goes to her Recovery (l.476)"). The ring is "separately
    // warned" and ends "verifying `EscapeGap` 2.1 L" (l.479): it asks for itself (`asks`), so the card's first
    // asking, of the window and of the way out, reads the disk alone, and the ring is asked on the tick its own
    // tell would begin: the window by ../play `hiddenLate`, the way out by ../play `tend`. Before this the ring
    // was asked with the disk on the card's first tick, and where the ring alone lacked its room the Countess
    // laid no Snare at all.
    // PICK (l.479 says when the ring is locked and not when its room is read; ENEMIES-behaviours.md l.39 "delay
    // the later attack, or cancel it before showing any mark or wind-up"): the ring is asked once, on the tick
    // it would be laid, and a ring refused there is cancelled and not delayed: no mark of it is shown, the card
    // goes on to its end and her Recovery is the card's own (l.476), as the Jarl's shockwave "finishes cleanly
    // without splinters" (l.309). To undo: `asks` on the echo's mark.
    const t = trimOf(h);
    const echo: Mark[] = t ? [mark({
      // "0.14 s active Graze pulse clipped at walls" (l.479): the key, shadowed from the ring's own middle.
      form: 'donut', cls: trimCls(h, t), clip: WALLS, asks: true, from: 'strike', lay: ticks(t.n('trimAfter_s')), tell: ticks(t.n('trimTell_s')), live: ticks(t.n('trimStrike_s')),
      make: (l) => ({ shape: { kind: 'ring', x: l.ox + l.ux * n('ahead_L'), y: l.oy + l.uy * n('ahead_L'), rInner: t.n('trimInner_L'), rOuter: t.n('trimOuter_L') }, motion: STAND }),
    })] : [];
    add({
      heading: h, line: 470, form: 'disk', forms: t ? 'disk + summon, then a ring round it' : 'disk + summon', waits: [], ...(t ? { trim: t.name } : {}),
      acts: [{
        tell: ticks(n('tell_s')), strike: ticks(n('strike_s')), rush: 0,
        // Only the S1 snap hurts. The remaining strike poses settle the Redcaps and lower the hoop.
        marks: [mark({ form: 'disk', cls: cls(h), tell: ticks(n('tell_s')), live: IMPACT, make: (l) => ({ shape: disk(l.ox + l.ux * n('ahead_L'), l.oy + l.uy * n('ahead_L'), n('reach_L')), motion: STAND }) }), ...echo],
      }],
      summon,
      when: (look) => {
        if (!inRange(h, look)) return null;
        const l = look.lock();
        return births(summon, look, l).length > 0 ? l : null;
      },
    });
    const v = 'Armillary Ring-Volley, Armillary Countess';
    const m = (k: string): number => eliteNumber(v, k);
    const turns = [-m('outer_deg'), -m('inner_deg'), m('inner_deg'), m('outer_deg')].map(radians);
    add({
      heading: v, line: 481, form: 'shot', forms: 'shots x4, two pairs round an open arch', sight: true,
      acts: [{
        tell: ticks(m('tell_s')), strike: ticks(m('strike_s')), rush: 0,
        marks: turns.map((a) => mark({ form: 'shot', cls: cls(v), group: 1, tell: ticks(m('tell_s')), live: ticks(m('travel_s')), make: (l) => { const u = turn(l.ux, l.uy, a); return shotLaid(l.ox, l.oy, u.x, u.y, m('travel_L'), m('shot_L')); } })),
      }],
      when: (look) => (inRange(v, look) ? look.lock() : null),
    });
  }

  // 15. Judicator of the Gate (l.496).
  {
    const h = 'Cardinal Bastion March, Judicator of the Gate';
    const n = (k: string): number => eliteNumber(h, k);
    add({
      heading: h, line: 505, form: 'rush', forms: 'rush on a cardinal axis', waits: [],
      acts: [rushAct(h, 'tell_s')],
      // l.507: in range and within axis_L of one of the four cardinal axes from his boots; the march runs down that axis.
      // l.502, "Marches straight onto an unblocked terrace inlay line": his arrival is this card once made, for
      // the Cross that comes after it (`Card.arrives`, the lead's ruling). Its own cooldown is not begun by it.
      // PICK (l.507 names "one of the four terrace cardinal axes" and none for a rider within the width of
      // two, which he is only on a diagonal of the boots): the axis he is farther down; level on two, the one
      // that comes first in CARDINALS, going round from the ground's +x through +y. To undo: `along > far`
      // below. Held by ./sweep-edges.test.ts ("stands on two of the Judicator's axes at once").
      arrives: true,
      when: (look) => {
        if (!inRange(h, look)) return null;
        const l = look.lock();
        const rx = l.ax - l.ox;
        const ry = l.ay - l.oy;
        let best: Vec | null = null;
        let far = 0;
        for (const a of CARDINALS) {
          const along = rx * a.x + ry * a.y;
          const off = Math.abs(rx * a.y - ry * a.x);
          if (along > far && off <= n('axis_L')) { best = a; far = along; }
        }
        return best ? { ...l, ux: best.x, uy: best.y } : null;
      },
    });
    const c = 'Judgement Halberd-Cross, Judicator of the Gate';
    const m = (k: string): number => eliteNumber(c, k);
    // "Level 6 veteran trim adds 45-Degree Star-Turn (LR53, LR54): after S4, if rider stays inside 2.60 L and
    // safe route holds, Judicator twists the buried halberd 45 degrees clockwise to project a fresh 0.95 s tell
    // (4 Wind-up keys) on the four diagonal arms (NE/SE/SW/NW, 2.40 L by 0.60 L each, Hit once, 4 Strike keys)
    // before his 0.85 s unguarded Recovery" (l.525). The four arms are the four cardinal ways turned by the
    // trim's angle: a turn of the four by it either way lays the same four diagonals.
    // PICK (l.525 names no strike time for the star): the card's own. To undo: `m('strike_s')` in the trim's act.
    // THE STAR-TURN'S FOUR ARMS ARE A HIT OF THEIR OWN: "Heavy once" (l.521, the Cross) and "Hit once" (l.525, the
    // star) are two hits of one cast, so the star's arms go under a group of their own and not the Cross's. Under
    // the Cross's group a Cross that LANDED spent the star on the tick it was laid (the contract's H2, Hazard.group:
    // "a mark laid under the same number after the hit landed is spent from its first tick"; ./play.ts `tend`,
    // "its group lands once"): its tell was said and nothing stood or struck. Found by the team of Land 8 in a
    // ride of LA8.6 (Dec 9, 2026); held by ./judicator-star-after-hit.test.ts in tests/sim/enemies/elites/.
    const t = trimOf(c);
    const star: Act[] = t ? [{
      tell: ticks(t.n('trimTell_s')), strike: ticks(m('strike_s')), rush: 0, rest: 0, recovery: ticks(t.n('trimRecovery_s')),
      gate: (look) => (look.d <= t.n('trimWithin_L') ? look.lock() : null),
      marks: CARDINALS.map((a) => {
        const u = turn(a.x, a.y, radians(t.n('trimTurn_deg')));
        return mark({ form: 'strip', cls: trimCls(c, t), group: 2, tell: ticks(t.n('trimTell_s')), live: ticks(m('strike_s')), make: (l) => strip(l.ox, l.oy, u.x, u.y, t.n('trimReach_L'), t.n('trimLaneWidth_L')) });
      }),
    }] : [];
    add({
      heading: c, line: 516, form: 'strip', forms: 'strip x4, a cardinal cross', open: true, waits: [], ...(t ? { trim: t.name } : {}),
      acts: [{
        tell: ticks(m('tell_s')), strike: ticks(m('strike_s')), rush: 0,
        marks: CARDINALS.map((a) => mark({ form: 'strip', cls: cls(c), group: 1, tell: ticks(m('tell_s')), live: ticks(m('strike_s')), make: (l) => strip(l.ox, l.oy, a.x, a.y, m('reach_L'), m('laneWidth_L')) })),
      }, ...star],
      // l.518, "after Cardinal Bastion March or while March is on cooldown": once the March has been made
      // (`Card.after`, the lead's ruling).
      after: 0,
      when: (look) => (look.d <= m('range_L') ? look.lock() : null),
    });
  }

  // 16. Chime Caller (l.529).
  {
    const h = 'Resonant Chime-Staff, Chime Caller';
    const n = (k: string): number => eliteNumber(h, k);
    // "Level 6 veteran trim adds Harmonic Echo-Ring: if the planted Chime-Staff survives unbroken through S1,
    // instead of recalling at once it remains planted for a second separately warned 0.90 s tell covering the
    // previously open 120-degree entrance wedge (2.60 L radius Cone, 120 degrees, 3 staff Wind-up keys / 1
    // Strike impact key pulsing Hit once over 0.16 s / 3 recall fade keys ...), then recalls to Chime Caller"
    // (l.547). The Caller holds through it (the staff comes back to its hand only after, l.544 "R2 chime-staff
    // settles vertical in right gauntlet"): one more act on the card's own lock, the wedge towards the rider as
    // he was locked. "Shattering the Chime-Staff during the first 1.40 s tell (or during the 0.90 s echo tell)
    // immediately cancels the pending pulse" (l.547): the staff stands to the last act's recovery (./play.ts).
    const t = trimOf(h);
    const echo: Act[] = t ? [{
      tell: ticks(t.n('trimTell_s')), strike: ticks(t.n('trimStrike_s')), rush: 0, rest: 0, recovery: ticks(n('recovery_s')),
      gate: (_look, was) => was,
      // The manager's BUILD-36A, (c) (Dec 3, 2026, 6:07 PM MT): "the veteran's second pulse (l.536 ... 120-degree
      // wedge pulse) is cut from the same staff, by l.20": the key, shadowed from the staff's place.
      marks: [mark({ form: 'cone', cls: trimCls(h, t), clip: WALLS, tell: ticks(t.n('trimTell_s')), live: ticks(t.n('trimStrike_s')), make: (l) => ({ shape: cone(l.ox + l.ux * n('plant_L'), l.oy + l.uy * n('plant_L'), l.ux, l.uy, t.n('trimRadius_L'), t.n('trimCone_deg')), motion: STAND }) })],
    }] : [];
    add({
      heading: h, line: 538, form: 'arc', forms: t ? 'arc from a planted prop, then the wedge it left' : 'arc from a planted prop', ...(t ? { trim: t.name } : {}),
      waits: [],
      // "anchors its tall golden twin-ringed Chime-Staff upright onto the marble floor 1.80 L ahead of its shadow
      // as a stationary, targetable, non-solid breakable support prop (`Light` health class per `BALANCE.md`,
      // zero contact damage, never blocks riding ...)" (l.540); "a silent 1.10 s staff-reform Recovery" (l.542).
      // Its target circle is the Light row's, `enemy_light_hurt_radius_L`, about the staff's foot where it is
      // planted (kit/addenda/012-sizes-and-lengths.md, rule 3: "No setting is made").
      // PICK (l.540 names the class and the addendum its target circle; neither names the circle of its body,
      // which touches nothing and blocks nothing): the Light row's own, `enemy_light_body_radius_L`. To undo: `bodyR`.
      prop: { ahead: n('plant_L'), hurtR: settingNumber('enemy_light_hurt_radius_L'), bodyR: settingNumber('enemy_light_body_radius_L'), hp: settingNumber('hp_light'), cls: 'Light', recovery: ticks(n('brokenRecovery_s')) },
      acts: [{
        tell: ticks(n('tell_s')), strike: ticks(n('strike_s')), rush: 0,
        // The arc is the whole turn less the notch that opens on the rider (l.541): it is centred on the staff and faces away from him.
        // "2.60 L radius, clipped at solid boundary walls only, never at field pillars per LR71" (l.543), "centred on
        // the planted Chime-Staff" (l.541): the key, shadowed from the staff's place, the wedge's own origin (the
        // manager's BUILD-36A, Dec 3, 2026, 6:07 PM MT: "the Bell-Arc takes the key as the disk and the ring do").
        // "The notch stays as the card has it."
        marks: [mark({ form: 'arc', cls: cls(h), clip: WALLS, tell: ticks(n('tell_s')), live: ticks(n('strike_s')), make: (l) => ({ shape: cone(l.ox + l.ux * n('plant_L'), l.oy + l.uy * n('plant_L'), -l.ux, -l.uy, n('reach_L'), n('arc_deg')), motion: STAND }) })],
      }, ...echo],
      when: (look) => (inRange(h, look) ? look.lock() : null),
    });
    const c = 'Harmonic Cadence, Chime Caller';
    // The ring of its tell is the contract's neutral 'aura.chime', of the aura's family (the keeper's row O1738;
    // the contract's NEUTRAL_MARK_KINDS: "the aura of one card each, where the plan dresses it otherwise than
    // the Captain's ... Its MAKER writes it in place of 'aura', on that card alone"):
    // "No red danger mark. Crisp geometric octagonal
    // broken bone-gold aura, radius 3.40 L, unfolds from Chime Caller's shadow under all danger marks for
    // 0.92 s" (l.552); the lead's ruling of Dec 5, 2026, 5:55 AM MT. The octagon is the painter's, by the card.
    rallyCard(c, 549, OWN_WALKERS, eliteNumber(c, 'targets'), eliteNumber(c, 'duration_s'), false, -1, 'rally', ['the link on the bodies it reaches (l.554): host.link'], false, 'refresh_s', null, 'aura.chime');
  }

  return cards;
}

/** The four cardinal ways of the ground (l.507, l.518). */
const CARDINALS: readonly Vec[] = [{ x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 0, y: -1 }];

/**
 * The births of a summon on this lock (l.21: "Every summon cast clamps its spawn batch to `min(requested,
 * LiveAdds - current_live_adds, valid_sites)` (never overshooting `LiveAdds`, skipping the summon cleanly if
 * zero slots or zero valid sites at least 1.50 L from the rider fit, and marking only the exact count of
 * circles that will actually spawn)"). The valid sites are the card's, far enough from the rider, that the
 * module would bear a child at now: the place legal for it and inside the room of the device's cap (the
 * manager's BUILD-53, point 10 a: "The clamp takes the cap's room as one more term; where there is no room
 * the cast is skipped"; kit/addenda/023, rule 1: "No warning is shown for a body that is not born"). Of those,
 * in the card's order, the batch and no more than the cap of this body's live children leaves.
 */
export function births(s: Summon, look: Look, l: Lock): Vec[] {
  const clear = s.spots(l).filter((p) => hypot(p.x - l.ax, p.y - l.ay) >= s.clear);
  return look.bear(s.child, clear).slice(0, Math.max(0, Math.min(s.batch, s.cap - look.adds)));
}

const built = new Map<string, Card[]>();

/** The 32 cards, in the plan's order, with their times in ticks of a step rate; `veteran`: with the trims (l.24). */
export function eliteCards(ticks: Ticks, stepHz: number, veteran = false): Card[] {
  const key = `${stepHz}:${veteran ? 'veteran' : 'plain'}`;
  let cards = built.get(key);
  if (!cards) {
    cards = build(ticks, veteran);
    built.set(key, cards);
  }
  return cards;
}

/** The cards of one elite by his name, in the plan's order; a veteran's hold the same headings at the same places. */
export function cardsOfElite(ticks: Ticks, stepHz: number, elite: string, veteran = false): Card[] {
  return eliteCards(ticks, stepHz, veteran).filter((c) => c.elite === elite);
}
