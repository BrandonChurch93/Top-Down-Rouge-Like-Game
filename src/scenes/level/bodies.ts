// The moment of a body, kept by the scene for a painter of src/world/ (src/contracts/world.ts, WorldItem:
// speed, since, hitAt, deadAt; kit/REQUESTS.md R1, step 2): the way each body looks, held steady; the tick of
// its last hit; and the bodies that died, for as long as a painted death may take. A painter keeps no memory:
// what it needs of a body's past, the scene hands it on the item. Everything here counts in ticks of the
// rules and is moved once a tick, so the same run gives the same pictures at any picture rate.
import { planTable, proseNumber, settingNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/index';
import { glamourStage } from '../../sim/enemies/glamour';
import type { Departure, Enemy, EnemyAct, EnemyForm, EnemyPose, PartStand, State } from '../../sim/contract/index';
import { bodyLook, STATUS_FROZEN } from './kinds';
import { isLateBirth, splitFadeTicks, splitRiseTicks, type LateFoot, type SplitSource } from '../../world/split-source';
import { RATIO } from './standin-style';
import { forgeActs } from './forge-roles';
import type { BombardierOwn } from '../../sim/boss/bombardier';

const CLASS_COLUMN = 'Enemy class';
const DRAWN_COLUMN = 'Drawn length (L)';
const RADIUS_COLUMN = 'Body radius (L)';
let drawnRows: { radius: number; drawn: number }[] | null = null;

/** The rows of the plan's table of body classes, the shortest drawn first: the body's radius and the drawn length, in L. */
function drawnTable(): { radius: number; drawn: number }[] {
  if (drawnRows) return drawnRows;
  const table = planTable('BALANCE-feel').tables.find((t) => t.header[0] === CLASS_COLUMN && t.header.includes(DRAWN_COLUMN) && t.header.includes(RADIUS_COLUMN));
  if (!table) throw new Error(`The plan's BALANCE-feel has no table of "${CLASS_COLUMN}" with the columns "${DRAWN_COLUMN}" and "${RADIUS_COLUMN}" (game-plan/BALANCE-feel.md l.233)`);
  const rows = table.rows.map((r) => ({ radius: Number(r[table.header.indexOf(RADIUS_COLUMN)]), drawn: Number(r[table.header.indexOf(DRAWN_COLUMN)]) }));
  for (const r of rows) if (!(r.radius > 0) || !(r.drawn > 0)) throw new Error(`A row of the plan's table of "${CLASS_COLUMN}" gives no radius or no drawn length above 0 (game-plan/BALANCE-feel.md l.233)`);
  if (rows.length === 0) throw new Error(`The plan's table of "${CLASS_COLUMN}" has no row (game-plan/BALANCE-feel.md l.233)`);
  drawnRows = rows.sort((a, b) => a.drawn - b.drawn);
  return drawnRows;
}

/**
 * How high a painted body of the radius `r` stands over its feet, in L: the drawn length of its class
 * (game-plan/BALANCE-feel.md l.233 to l.242; the Elite's row is l.239). A painter lays a body with its feet
 * at the item's place and the scene's marks over it must clear it as drawn (kit/REQUESTS.md R12).
 * PICK (the item carries a body's radius and no class of the table, src/contracts/world.ts; l.233 on gives
 * each class its radius): the rows are those of the least body radius that is no smaller than the body's,
 * and of them the tallest, so the mark clears whatever class the radius is of; a body wider than every row
 * takes the tallest row's length grown by its radius over that row's.
 */
export function drawnHeightL(r: number): number {
  const rows = drawnTable();
  let radius = Infinity;
  for (const row of rows) if (row.radius >= r && row.radius < radius) radius = row.radius;
  // The tallest of the rows of that radius: two classes may share one (Light and Medium, Giant and Boss).
  let drawn = 0;
  for (const row of rows) if (row.radius === radius && row.drawn > drawn) drawn = row.drawn;
  if (drawn > 0) return drawn;
  const last = rows[rows.length - 1]!;
  return (last.drawn * r) / last.radius;
}

/**
 * How far over the feet of a painted body the middle of its health mark lies, in L (kit/REQUESTS.md R12:
 * "the health bar over a painted body clears the body as drawn: its lower side above the drawn height").
 * PICK (no line of the plan places a bar over a body: its lines on a health bar are the HUD's, the boss
 * bar's and the one under the mount, game-plan/GAME-PLAN-systems.md l.551 and l.556): the lower side of the
 * mark's dark back lies the height of its fill above the drawn height.
 */
export function paintedHealthBarLift(r: number): number {
  const tall = r * RATIO.hpTall;
  return drawnHeightL(r) + tall + (tall * RATIO.hpBackTall) / 2;
}

/**
 * The same over a painted body that says its own top (src/world/bodies/top.ts, bodyTopL: ONE number a body,
 * its highest drawn top over all its poses, in L over its ground point): the lower side of the mark's dark back
 * one fill-height above that top, in every pose alike, so that the mark neither lies on a raised weapon nor
 * hops (the manager's BUILD-37, point 5, as the lead mailed it on Dec 3, 2026, 10:48 PM MT: "YES to one
 * number a body (its highest drawn top over all its poses), the bar above it, the same for every pose").
 */
export function paintedHealthBarLiftOver(topL: number, r: number): number {
  const tall = r * RATIO.hpTall;
  return topL + tall + (tall * RATIO.hpBackTall) / 2;
}

/**
 * How wide the dark back of a painted body's health mark stands past its fill, over it and under it, in L:
 * half the back's height less half the fill's. The nearest a body is let be drawn to its mark's lower edge
 * before the mark is lifted over it (model.ts, the health marks).
 */
export function paintedHealthBarRim(r: number): number {
  const tall = r * RATIO.hpTall;
  return (tall * RATIO.hpBackTall - tall) / 2;
}

/** From the middle of a painted body's health mark to its top, dark back and all (in L). */
export function paintedHealthBarHalf(r: number): number {
  return (r * RATIO.hpTall * RATIO.hpBackTall) / 2;
}

/** How far over the feet of a painted body the top of its health mark is, dark back and all (in L). */
export function paintedHealthBarTop(r: number): number {
  return paintedHealthBarLift(r) + (r * RATIO.hpTall * RATIO.hpBackTall) / 2;
}

/**
 * How far sideways an ENEMY's direction must lean before it turns to that side, as a share of the direction's
 * length: the plan's `enemy_mirror_deadzone_share` (game-plan/ENEMIES-behaviours.md l.618: "of horizontal
 * travel relative to total travel; inside it retain last clear side"). The lead's order of Dec 4, 2026,
 * 10:49 PM MT, point 2: "THE PLAN'S LINE RULES and my ruling of Dec 3 falls ... for an ENEMY facingDeadShare
 * reads enemy_mirror_deadzone_share (the mount keeps facing_flip_deadzone)". The mount's own dead zone is
 * the rules' to read (src/sim/rider); the scene reads it nowhere. A body that comes straight down the
 * screen at the knight keeps the side it had, where it would flip on every tick its sideways part crossed
 * zero ("Flip once, not on every vertical step").
 */
export function facingDeadShare(): number {
  return settingNumber('enemy_mirror_deadzone_share');
}

/**
 * The seconds from one turn of an ENEMY's body to its next, at the least: the plan's `enemy_mirror_hold_s`
 * (game-plan/ENEMIES-behaviours.md l.618: "with `enemy_mirror_hold_s` 0.12 s to prevent jitter"), by the
 * same order. Until that day the hold read the data's pick `enemy_turn_hold_s` (the lead's ruling of Dec 3,
 * 2026, 11:20 PM MT, which stood on the plan having no line for an enemy's turn; it has this one). The
 * RIDER's flip is another setting (riderFlipS below) and is read by no enemy.
 */
export function enemyTurnHoldS(): number {
  return settingNumber('enemy_mirror_hold_s');
}

/** The act of a body in its wind-up (src/sim/contract/types.ts, EnemyAct.state). */
const WIND_UP: EnemyAct['state'] = 'tell';

/**
 * The states of a body's act in which its side is locked (game-plan/ENEMIES-behaviours.md l.618: "Lock
 * mirror choice during wind-up and strike, then allow it in recovery or movement"): the wind-up and the
 * strike, by the contract's own words (EnemyAct.state). A body with no act moves.
 * PICK (the line says the lock and not the step it falls on; the lead's word of Dec 4, 2026, 11:03 PM MT,
 * point 2: YES): the wind-up's FIRST step, the first tick the scene sees the body in that wind-up, is the
 * last step the ordinary rule runs (the dead zone and the hold), where the aim takes no side (aimSide
 * below, which stands over it on that step); from the next tick to the strike's last the side stands. A turn the hold forbids on that first step is not made later in the wind-up. A strike
 * the scene saw no wind-up of is locked from its first tick. To undo: BodyMoments.tick, the lines that read
 * this list.
 */
export const TURN_LOCKED_STATES: readonly EnemyAct['state'][] = [WIND_UP, 'strike'];

/**
 * The poses of a fight in which its body's side is locked as in a wind-up, where the body's act says no
 * attack (row O3266, the boss builder's ask of Dec 12, 2026; game-plan/ENEMIES-behaviours.md l.618, as
 * above): the Bombardier's Wind-up before its first throw, which its rules name `windup` (BombardierPhase,
 * src/sim/boss/bombardier.ts) and the fight shows as its pose (BossFight.pose) beside an act of the state
 * `move` (src/sim/boss/index.ts, actState: "every other phase is no attack"). Read on the body the pose is
 * said of, the fight's own (BossFight.enemyId), while it carries the act the fight writes with the pose.
 * PICK: the pose's first step, by its act's first tick (EnemyAct.since), is the last the ordinary rule runs,
 * as a wind-up's is; the aim does not stand over it on that step, for the Bombardier takes its aim on the
 * tick of its throw ("It faces its throw"), which is the first step of the tell that follows, and that step
 * stays the tell's own (aimSide). To undo: this list emptied.
 */
export const TURN_LOCKED_POSES: readonly string[] = ['windup'];

/**
 * The side an act's aim leans to (EnemyAct.dir), -1 or 1, or 0 where it leans less than `deadShare` of its
 * length to either side, or has no length. The lead's ruling of Dec 5, 2026, 3:24 AM MT, on the scene's
 * measure of the wind-ups begun against their aim (18 on the nine stored rides): "On a wind-up's first step
 * the side is taken from the aim where it leans past the dead share, the hold not waited for, and locked
 * from there through wind-up and strike; NO lock through the recovery, as the plan's l.618 says"
 * (game-plan/ENEMIES-behaviours.md l.618). An aim that leans to no side leaves that first step to the
 * ordinary rule, as the ruling of Dec 4, 11:03 PM MT gave it.
 * A body whose owner tells its way (Enemy.facing) is turned by its aim on that step as every other is: the
 * ruling names no exception, and MEASURED on the stored ride judged/la1-1-none-seed-20261202-ipad the three
 * wind-ups begun against their aim were all of told bodies whose told way WAS the aim (Gargoyle Hounds, the
 * card "Cut-in, Pack Flanker"), kept from their turn by the hold alone.
 */
export function aimSide(act: EnemyAct, deadShare: number): -1 | 0 | 1 {
  const length = Math.hypot(act.dir.x, act.dir.y);
  if (length <= 0 || Math.abs(act.dir.x) < deadShare * length) return 0;
  return act.dir.x < 0 ? -1 : 1;
}

/**
 * The RIDER's flip in seconds: the data's `facing_flip_s` (game-plan/BALANCE-feel.md l.520), read by a name of
 * its own, apart from an enemy's hold (the lead's ruling of Dec 3, 2026, 11:20 PM MT, point 2). At no time
 * (the manager's BUILD-38: "On the tick his facing changes he is laid mirrored, whole, whatever he rides")
 * the beginning of a turn is the turn itself (src/contracts/world.ts, WorldItem.turnFrom, with T at 0), and
 * the rule of a turn begun inside an unfinished flip runs only above it.
 */
export function riderFlipS(): number {
  return settingNumber('facing_flip_s');
}

const CLIP_TABLE = 'Clip';
const DEATH_ROW = 'Death';
let deathS = -1;

/**
 * The seconds a dead body stays on the scene's list: the longest death of the plan's clip table
 * (game-plan/ENEMIES-behaviours.md l.622, the table `Clip`, the row `Death`: "3 over 0.30 s", "4 over 0.40 s",
 * ...). The scene knows no body's class of clips; a painter does, and draws nothing once its own death is
 * spent (src/contracts/world.ts, WorldItem.deadAt). Throws by name where the table or the row is gone.
 * PICK (game-plan/ENEMIES-behaviours.md l.629 gives a death's length by the class of a body's clips, and the
 * contract gives the scene no word for that class): every dead body is listed for the longest of them.
 */
export function deadBodyListedS(): number {
  if (deathS >= 0) return deathS;
  const table = planTable('ENEMIES-behaviours').tables.find((t) => t.header[0] === CLIP_TABLE);
  if (!table) throw new Error(`The plan's ENEMIES-behaviours has no table whose first column is "${CLIP_TABLE}" (game-plan/ENEMIES-behaviours.md l.622)`);
  const row = table.rows.find((r) => r[0] === DEATH_ROW);
  if (!row) throw new Error(`The plan's table "${CLIP_TABLE}" has no row "${DEATH_ROW}" (game-plan/ENEMIES-behaviours.md l.629)`);
  let longest = -1;
  for (const cell of row.slice(1)) {
    const read = /over ([0-9.]+) s/.exec(cell);
    if (!read) throw new Error(`A death of the plan's table "${CLIP_TABLE}" reads "${cell}": "<keys> over <seconds> s" was expected`);
    longest = Math.max(longest, Number(read[1]));
  }
  if (!(longest > 0)) throw new Error(`The row "${DEATH_ROW}" of the plan's table "${CLIP_TABLE}" gives no death's length`);
  deathS = longest;
  return deathS;
}

/** The forms whose body is a fight's own: a giant, a boss, a lord (a lord's body has the form `boss`). */
export const FIGHT_FORMS: readonly Enemy['form'][] = ['giant', 'boss'];

/**
 * The ticks a dead body of a fight stays on the scene's list (kit/REQUESTS.md R20; the lead's mail of
 * Dec 3, 2026, 3:45 AM MT): a dead giant or boss stays for its hitstop and its fall
 * (game-plan/ENEMIES-bosses.md l.223, "0.12 s of hitstop ... then the body falls and fades in 1.0 s"; l.231,
 * "the four keys take 0.25 s each of the 1.0 s fall"), where the regular's time cut its death short. The
 * data names the times (kit/REQUESTS.md R21: `boss_death_hitstop_s`, `boss_death_fall_s`, and the key's
 * `boss_death_key_s`, which divides the fall and adds nothing to it), and the big bodies' painter counts its
 * death by the same two, each in whole ticks (src/world/bodies/big/plan.ts): so are they summed here.
 * Never shorter than a regular's.
 * PICK (the item's form tells no lord from a boss: a lord's body has the form `boss`, and the contract gives
 * the scene no other word for it at a death): a dead body of the form `boss` is listed for the lord's death,
 * `lord_death_s` (game-plan/ENEMIES-lords.md l.892), where that is the longer. A painter draws nothing once
 * its own death is spent (src/contracts/world.ts, WorldItem.deadAt), so the longer listing of a boss that
 * is no lord shows nothing more. To undo: the two names alone for every form.
 */
export function deadFightBodyListedTicks(form: Enemy['form']): number {
  const own = Math.max(ticksOf(settingNumber('boss_death_hitstop_s')) + ticksOf(settingNumber('boss_death_fall_s')), ticksOf(deadBodyListedS()));
  return form === 'boss' ? Math.max(own, ticksOf(settingNumber('lord_death_s'))) : own;
}

/**
 * THE WHOLE FLINCH OF A BOSS AND OF A LORD, IN TICKS (the lead's order sc42 of Dec 9, 2026, 12:24 PM MT):
 * `boss_flinch_s` (game-plan/ENEMIES-bosses.md l.228).
 * PICK (game-plan/ENEMIES-lords.md l.40 names no time of a lord's flinch, and the item's form tells no lord
 * from a boss): the same length for a lord, as the lords' painter picked (src/world/bodies/lord.ts l.126 to
 * l.127). To undo: another setting's name here, read by the fight's role.
 */
export function flinchTicks(): number {
  return ticksOf(settingNumber('boss_flinch_s'));
}

/**
 * THE TICKS FROM THE DEATH OF A BODY OF A FIGHT TO THE FIRST TICK ITS LAST DEATH PICTURE IS PALER (the lead's
 * sc173 of Dec 10, 2026, 8:47 AM MT: "the chest is shown from the fade of the last death picture"): the
 * hitstop and the fall less one key, and the tick after (at the tick the fade begins the picture is still
 * whole: src/world/bodies/big/big.ts, deathStrength), by the plan's two lines (game-plan/ENEMIES-bosses.md l.223, "0.12 s of hitstop ...
 * then the body falls and fades in 1.0 s"; l.231, "after the 0.12 s hitstop the four keys take 0.25 s each
 * of the 1.0 s fall and fade") and the data's three names, each in whole ticks as the big bodies' painter
 * counts them (src/world/bodies/big/plan.ts).
 * PICK (the scene is told no key count of a body, and the painter's own first tick of the fade is not said
 * to it: src/world/bodies/big/big.ts, deathShares, by a body's own count of death keys): the plan's own
 * four keys for every body of a fight. It is the painter's tick for a body of three or four keys; for one
 * of one or two it is later than his (the chest comes while the body pales), for one of five or six
 * earlier by a part of a key (asked of the giants' painter: a word of the world for a look's own tick).
 * To undo: the painter's word here, by the look.
 */
export function deadFightLastKeyTicks(): number {
  return ticksOf(settingNumber('boss_death_hitstop_s')) + Math.max(0, ticksOf(settingNumber('boss_death_fall_s')) - ticksOf(settingNumber('boss_death_key_s'))) + 1;
}

/** The ticks a dead body of the form `form` stays on the scene's list. */
export function deadBodyListedTicks(form: Enemy['form']): number {
  return FIGHT_FORMS.includes(form) ? deadFightBodyListedTicks(form) : ticksOf(deadBodyListedS());
}

/**
 * The way a body is told to face by its owner (Enemy.facing, E4 of the contract's revision 3: "Absent = not
 * told: a reader takes the way it moves"), or undefined where it is not told. A told way of no length is read
 * as not told.
 */
export function toldWay(e: Enemy): { x: number; y: number } | undefined {
  const way = e.facing;
  return way !== undefined && (way.x !== 0 || way.y !== 0) ? way : undefined;
}

// G1 calls in all directions. G2's crouch already carries the next lane's
// aim, G3 keeps its slam, and G4's safe rear depends on its shield facing.
const directionalGiantCards = new Set([
  'Giant Hook, inherited giant Swarmer move',
  'Giant Cut-in, inherited giant Pack Flanker move',
  'Giant Ram, inherited giant Telegraphed Charger move',
  'Giant Shield Shove, inherited giant Heavy Shieldbearer move',
  'G2', 'G3', 'G4',
]);

/**
 * The side a body looks to with nothing remembered of it: a locked aim first, then the way it is told to face; not told, the way it
 * moves; one that stands, to the rider.
 */
export function facingAtFirst(e: Enemy, riderX: number, x: number = e.pos.x): 1 | -1 {
  const giantLock = e.form === 'giant' && e.act && TURN_LOCKED_STATES.includes(e.act.state)
    && directionalGiantCards.has(e.act.card);
  if (e.act && (giantLock || buriedCrown(e))) {
    const side = aimSide(e.act, facingDeadShare());
    if (side) return side;
  }
  const told = toldWay(e);
  const toward = told !== undefined && told.x !== 0 ? told.x : e.vel.x !== 0 ? e.vel.x : riderX - x;
  return toward < 0 ? -1 : 1;
}

// W6 leaves the fork in the loam until the Warden levers it out.
// Riding around a branch must not swap the buried crown and open shoulder.
function buriedCrown(e: Enemy): boolean {
  return e.body === 'enemy_la2_the_horned_warden' && e.act?.card === 'W6';
}

export function splitterAge(e: Enemy, now: number): number | undefined {
  const brood = e.ai['splitter'];
  if (brood && typeof brood === 'object' && !Array.isArray(brood) &&
      brood['child'] === true && typeof brood['bornAt'] === 'number')
    return Math.max(0, now - brood['bornAt']);
  return undefined;
}

interface Memo {
  fieldRecruit?: boolean | undefined;
  lastMoveSpeed?: number | undefined;
  splitterAge?: number | undefined;
  lateFoot?: LateFoot | undefined;
  /** The tick the body was last seen alive on the state's list. */
  seen: number;
  /** 0: not looked at yet (a body hit on the tick it was made). */
  facing: -1 | 0 | 1;
  turnedAt: number;
  /** The first tick (EnemyAct.since) of the wind-up whose first step was looked at; undefined outside a wind-up and a strike. */
  windSince: number | undefined;
  hitAt: number | undefined;
  /** The tick of the hit that began the flinch in course, or the last one that ran out (hit, below). */
  flinchAt: number | undefined;
  since: number | undefined;
  radius: number;
  body: string;
  form: Enemy['form'];
  /**
   * Whether it carries the word of a body that came in its tougher form (src/sim/contract/types.ts,
   * Enemy.tougher, read bare: `=== true`), as it stood at the tick it was last seen alive. The rules write
   * the word at the spawn alone, so it is the same at every tick the body lived.
   */
  tougher: boolean;
  /** Whether the rules showed it held in ice (Enemy.shown, STATUS_FROZEN of kinds.ts) at the tick it was last seen alive. */
  frozen: boolean;
  /** The first tick of the hold in ice that stands, as the scene saw it; undefined while it is not held. */
  frozenSince: number | undefined;
  /**
   * THE THAW (kit/REQUESTS.md R211): the first tick the scene saw the word of the ice gone from a body it had
   * seen held (Enemy.shown, STATUS_FROZEN), and the place the body was shown at as that tick began, where its
   * ice stood (Enemy.prev at that tick). Undefined where it was never held, while it is held anew, and where
   * the hold ended under ground (POSE_UNDER: no ice was shown, row O1217).
   */
  thawAt: number | undefined;
  thawX: number;
  thawY: number;
  /** The first tick of the hold that stands (the rules' Enemy.stunUntil past the tick: a stun, a Freeze), as the scene saw it; undefined while nothing holds it. */
  heldSince: number | undefined;
  /** The ticks it has stood held since it came on screen (Enemy.onScreenTick, kept in `heldFrom`), as the scene saw them (row O3617; pr293). */
  heldTicks: number;
  /** The Enemy.onScreenTick that count is of; -1 before the first. */
  heldFrom: number;
  /** The tick that count was last raised at; -1 before the first of its `since` (row O4319: a tick of the state is counted once, however often the scene is ticked at it). */
  heldAt: number;
  /** Whether its owner said it aloft (Enemy.pose, 'air') at the tick it was last seen alive. */
  air: boolean;
  /** Whether the last living tick showed the open cut. Kept for death alone. */
  open: boolean;
  /**
   * The last living state of a fight body or LA2–8 field attacker, with the act's `since`, `until` and `card`, each
   * undefined with no act. Its aim is `aim`, below. Kept for its death alone.
   */
  didIn: string | undefined;
  didSince: number | undefined;
  didUntil: number | undefined;
  didCard: string | undefined;
  /**
   * Where its owner said it is at the tick it was last seen alive (Enemy.pose; undefined on the ground, the
   * word 'ground' and no word being one), and the first tick the scene saw it with that word.
   */
  pose: EnemyPose | undefined;
  poseSince: number;
  /** The card of its act at the tick it was last seen alive ('' with no act), and the act's aim as an item says it (0 with none). */
  card: string;
  aim: number;
  /**
   * The way it moved on the ground at the tick it was last seen alive, as its living item says it (model.ts,
   * the living bodies: DrawItem.moveAngle, the angle of Enemy.vel); undefined where it stood. Kept for its
   * death alone.
   */
  went: number | undefined;
  /**
   * On a part alone (PART_FORM): how its maker said it stands at the tick it was last seen alive (Enemy.stand,
   * a copy; undefined with no word), and the body that holds it (Enemy.parent, and the fight's body where it
   * names none; undefined where neither is known).
   */
  stand: PartStand | undefined;
  holder: number | undefined;
}

/** The form of a boss (src/sim/contract/types.ts, EnemyForm): the bodies whose items say where they are (poseWord). */
export const BOSS_FORM: EnemyForm = 'boss';

/** The pose of a body on the ground, where its owner writes the word (EnemyPose: "'ground' as every body is today"). */
export const POSE_GROUND: EnemyPose = 'ground';

/**
 * Where a body is, as an item says it (the lead's row of Dec 5, 2026, 6:57 PM MT: "the body's own word: air,
 * out, or nothing for the ground"): the owner's word, and undefined for 'ground' and for no word.
 */
export function poseWord(pose: EnemyPose | undefined): EnemyPose | undefined {
  return pose === POSE_GROUND ? undefined : pose;
}

/**
 * The form of a boss's part that is a target (src/sim/contract/types.ts, EnemyForm: "a boss's part that is a
 * target and is neither the boss nor a helper ... drawn by its `body`"): the Warlord's standing standard.
 */
export const PART_FORM: EnemyForm = 'part';

/** The pose of a body aloft (src/sim/contract/types.ts, EnemyPose: "a Flier, a boss aloft"; its owner writes it each tick). */
export const POSE_ALOFT: EnemyPose = 'air';

/**
 * The word a dead body's item says as its `state` where it died aloft (DeadBody.air; the lead's row of Dec 5,
 * 2026, 6:00 PM MT, on the bodies' builder's ask: "a dead enemy's item says whether the body died aloft ...
 * the word aloft"), so that a painter lets it fall from its flight; with no word it died on the ground.
 * PICK (src/contracts/world.ts, WorldItem.state: "absent ... on a dead body", and the contract has no word
 * of its own for it): the item's `state`, which a dead body does not use, and no tick with it. A need of
 * one doc line of the world's contract (asked of the contract's builder). To undo: model.ts, layDead.
 */
export const DEAD_ALOFT = 'aloft';

/**
 * The word of a stand open: the fight's pose, and so the `state` of its living body's item, while the body
 * stands open to the knight (src/sim/boss/index.ts, showFight: the phase 'opening'; a role's bag says the same
 * word; src/contracts/world.ts, WorldItem.state lists it). A fight is open under other words too (an open
 * recovery, a wall stun, a signature's earned opening under its own word): those are not this word.
 */
export const STATE_OPENING = 'opening';

/**
 * The word of state the living item of the fight's own body says (model.ts, the living bodies: "the fight's
 * pose for a body of the fight, else its own act"): the fight's pose where it says one, else the state of the
 * body's own act, else none. For a body of the fight alone (`fight.enemyId` or one of `fight.enemyIds`); read
 * here for the memory of its death.
 */
export function saidState(e: Enemy, fight: NonNullable<State['boss']>): string | undefined {
  if (fight.pose !== undefined && fight.pose !== '') return fight.pose;
  return e.act !== undefined ? e.act.state : undefined;
}

/** The pose of a body under the ground (src/sim/contract/types.ts, EnemyPose: "'under' the ground (a Burrower)"). */
export const POSE_UNDER: EnemyPose = 'under';

/** A body that died, as the scene lists it for a painter. */
export interface DeadBody {
  ribbonStateAtBreak?: 'paused' | 'brokenFlank';
  ribbonTautAtBreak?: number | undefined;
  ribbonDiscAtBreak?: { x: number; y: number } | undefined;
  fieldRecruit?: boolean | undefined;
  lastMoveSpeed?: number | undefined;
  lastMoveHeldTicks?: number | undefined;
  splitterAge?: number | undefined;
  lateFoot?: LateFoot | undefined;
  splitSource?: (SplitSource & { height: number }) | undefined;
  id: number;
  /** The tick it died, and the tick it leaves the list. */
  at: number;
  until: number;
  x: number;
  y: number;
  radius: number;
  body: string;
  form: Enemy['form'];
  /**
   * Whether it lived in its tougher form (Enemy.tougher): the state's own body where the list still holds it
   * on the tick of the death, else the word as the scene last saw it alive. A dead body keeps the picture
   * it lived with (model.ts, pictureOf).
   */
  tougher: boolean;
  facing: 1 | -1;
  since: number | undefined;
  hitAt: number | undefined;
  /** The tick of the hit that began its last flinch, as its memo held it at the death (BodyMoments.hit). */
  flinchAt: number | undefined;
  /**
   * Whether it died inside a Freeze (kit/REQUESTS.md R105): the rules showed it `frozen` at the last tick
   * the scene saw it alive. A Freeze laid on the very tick of the death is not seen: the scene looks at a
   * body once a tick, after the tick's events, and a body that died is no longer looked at.
   */
  frozen: boolean;
  /**
   * Whether it died aloft (src/sim/contract/types.ts, EnemyPose 'air', at the last tick the scene saw it
   * alive): a flier is drawn over every solid (game-plan/GAME-PLAN-systems.md l.451, "fliers pass over"),
   * and "A BODY DOES NOT CHANGE ITS SIDE OF A SOLID WHEN IT DIES" (BUILD-57, point 9 (e)).
   */
  air: boolean;
  /**
   * Whether the last living tick showed the opening. Giants, Keep bosses
   * and lords retain the named opening only. LA2–8 field bosses also use
   * that cut in open recoveries and the Forge Hammer's own stagger.
   */
  open: boolean;
  /**
   * WHAT A FIGHT'S BODY DID AS IT DIED (the lead's ct46 and ct47 of Dec 10, 2026, 2:02 and 2:38 AM MT;
   * src/contracts/world.ts at the contract builder's 55453da8, l.416 to l.428): on a body of a fight (the
   * fight's `enemyId` or one of its `enemyIds`) or an attacking LA2–8 field foe, the state at the last tick the
   * scene saw it alive, and with it the state's first tick, the tick it was to end, the code of its card and
   * its aim as that item said them, so that its painter goes on from the picture the body showed at the
   * blow. `diedIn` is undefined where the living item said no state and on every other body; the three are
   * undefined without it, and each where the living item said none. A body that says `open` says `diedIn`
   * the word of the opening (STATE_OPENING).
   * `didAim`, on EVERY dead body (the lead's ct48 of Dec 10, 2026, 2:57 AM MT; src/contracts/world.ts at the
   * contract builder's 50f11079, l.144 to l.148): the `angle` its living item said at the last tick the
   * scene saw it alive, 0 where that item said 0 (no act, or an act whose way has no length) and on a body
   * the scene never saw alive: a body turned to its heading falls the way it flew.
   */
  diedIn: string | undefined;
  didSince: number | undefined;
  didUntil: number | undefined;
  didCard: string | undefined;
  didAim: number;
  /**
   * THE WAY IT MOVED ON ITS LAST STEP ALIVE, on EVERY dead body (the lead's sc192 of Dec 10, 2026, 7:20 PM
   * MT, asked by the giants' painter): the `moveAngle` its living item said at the last tick the scene saw
   * it alive, undefined where that item said none (it stood) and on a body the scene never saw alive, so
   * that a body that leaned by its way holds that lean through the freeze of its death.
   */
  didWay: number | undefined;
  /** On a part that died with its boss alone (partFell): how it stood at the last tick the scene saw it alive (Enemy.stand); undefined with no word. */
  stand: PartStand | undefined;
}

/**
 * A body that perished at its own live blast (src/sim/contract/types.ts, Departure.blast, T48; the mapper's
 * row O1608; the lead's ruling of Dec 5, 2026, 8:29 AM MT), as the scene keeps it for a painter: "the scene
 * keeps an item at `pos` for the strike and the recovery of a body that is no longer in the list".
 */
export interface BlastBody {
  id: number;
  /** The tick it left, the tick its card's strike ends and the tick its recovery ends (Departure.tick, blast). */
  at: number;
  strikeUntil: number;
  recoverUntil: number;
  x: number;
  y: number;
  radius: number;
  body: string;
  form: Enemy['form'];
  /** Whether it lived in its tougher form (Enemy.tougher), as the scene last saw it alive (DeadBody.tougher). */
  tougher: boolean;
  facing: 1 | -1;
  since: number | undefined;
  hitAt: number | undefined;
  /** The card it wound up and its aim, as its living item said them at the last tick it was seen alive. */
  card: string;
  aim: number;
  air: boolean;
}

/** The words of a living body's act that a body kept at its blast says (EnemyAct.state). */
/**
 * How long a body the field's clearing took stays on the scene's list, in ticks of the rules: the plan's
 * "each crumples and fades to grey ash in 0.4 s" (game-plan/ENEMIES-bosses.md l.67), read from the data
 * (`field_clearing_ash_fade_s`, a number read from the plan's prose).
 */
export function ashListedTicks(): number {
  return ticksOf(proseNumber('field_clearing_ash_fade_s'));
}

/**
 * A body the field's clearing took at a boss's warning (src/sim/boss/index.ts, clearField; the lead's row of
 * Dec 6, 2026, 2:14 PM MT), as the scene lists it for the ash's time: itself, where it left, as it stood.
 */
export interface AshBody {
  splitterAge?: number | undefined;
  lateFoot?: LateFoot | undefined;
  id: number;
  /** The tick of the clearing, and the tick it leaves the list. */
  at: number;
  until: number;
  x: number;
  y: number;
  radius: number;
  body: string;
  form: Enemy['form'];
  /** Whether it lived in its tougher form (Enemy.tougher), as the scene last saw it alive (DeadBody.tougher). */
  tougher: boolean;
  facing: 1 | -1;
  since: number | undefined;
  hitAt: number | undefined;
  /** Whether it was aloft at the last tick the scene saw it alive: a flier is drawn over every solid (DeadBody.air). */
  air: boolean;
}

export const BLAST_STRIKE: EnemyAct['state'] = 'strike';
export const BLAST_RECOVER: EnemyAct['state'] = 'recover';

export class BodyMoments {
  private readonly memo = new Map<number, Memo>();
  // A child killed on its birth tick may never reach the living list. Only
  // an actual spawn at the promised place can claim a circle (caps can cancel it).
  private readonly births: { at: number; body: string; x: number; y: number; radius: number; tougher: boolean; id?: number; lateFoot?: LateFoot | undefined }[] = [];
  private readonly deadShare = facingDeadShare();
  private readonly hold = ticksOf(enemyTurnHoldS());
  private readonly flinch = flinchTicks();
  /** The bodies that died and are still listed, the oldest first. */
  readonly dead: DeadBody[] = [];
  /** The bodies that perished at their own live blast and are still listed, the oldest first. */
  readonly blasts: BlastBody[] = [];
  /** The bodies the field's clearing took and that are still listed, the oldest first. */
  readonly ashes: AshBody[] = [];

  reset(): void {
    this.memo.clear();
    this.births.length = 0;
    this.dead.length = 0;
    this.blasts.length = 0;
    this.ashes.length = 0;
  }

  /**
   * The body `id` perished at its own live blast at `tick`, at `x`, `y`: kept until `recoverUntil`. Called
   * before this tick's look (tick, below), while the body's memo still stands. Nothing is kept of a body the
   * scene never saw alive, and a record read a second time (it stays in the state for two ticks) keeps
   * nothing more.
   */
  blasted(id: number, tick: number, x: number, y: number, strikeUntil: number, recoverUntil: number): BlastBody | null {
    const m = this.memo.get(id);
    if (!m || m.body === '' || m.facing === 0) return null;
    for (const b of this.blasts) if (b.id === id) return null;
    const kept: BlastBody = { id, at: tick, strikeUntil, recoverUntil, x, y, radius: m.radius, body: m.body, form: m.form, tougher: m.tougher, facing: m.facing, since: m.since, hitAt: m.hitAt, card: m.card, aim: m.aim, air: m.air };
    this.blasts.push(kept);
    return kept;
  }

  /**
   * The body `id` was taken by the field's clearing at `tick`, at `x`, `y`: kept for the ash's time. Called
   * before this tick's look (tick, below), while the body's memo still stands. Nothing is kept of a body the
   * scene never saw alive, and a record read a second time keeps nothing more.
   */
  cleared(id: number, tick: number, x: number, y: number): AshBody | null {
    const m = this.memo.get(id);
    if (!m || m.body === '' || m.facing === 0) return null;
    for (const a of this.ashes) if (a.id === id) return null;
    const kept: AshBody = { id, at: tick, until: tick + ashListedTicks(), x, y, radius: m.radius, body: m.body, form: m.form, tougher: m.tougher, facing: m.facing, since: m.since, hitAt: m.hitAt, air: m.air };
    kept.splitterAge = m.splitterAge;
    kept.lateFoot = m.lateFoot;
    this.ashes.push(kept);
    return kept;
  }

  /**
   * The data's id of the body `id` (Enemy.body) as the scene saw it alive at its last tick; undefined for a
   * body it holds no more (shot-by.ts: whose missile a shot is).
   */
  bodyOf(id: number): string | undefined {
    const m = this.memo.get(id);
    return m && m.body !== '' ? m.body : undefined;
  }

  /** The radius of the body `id` at the last tick the scene saw it alive; undefined where it never did. */
  radiusOf(id: number): number | undefined {
    const m = this.memo.get(id);
    return m && m.body !== '' ? m.radius : undefined;
  }

  /**
   * A hit of the body that no guard halved, at `tick`. It is the body's last hit; and it begins a flinch
   * where none is in course (the lead's ruling of Dec 9, 2026, 12:24 PM MT: "a hit inside a flinch in course
   * does not begin it anew"): a flinch is in course on the `flinchTicks` ticks from the hit that began it,
   * that hit's own tick the first of them. The clock runs by the hits alone, whatever the body does and
   * whatever its painter shows of it.
   */
  hit(id: number, tick: number): void {
    let m = this.memo.get(id);
    if (!m) {
      m = { seen: tick, facing: 0, turnedAt: tick, windSince: undefined, hitAt: undefined, flinchAt: undefined, since: undefined, radius: 0, body: '', form: 'regular', tougher: false, frozen: false, frozenSince: undefined, thawAt: undefined, thawX: 0, thawY: 0, heldSince: undefined, heldTicks: 0, heldFrom: -1, heldAt: -1, air: false, open: false, didIn: undefined, didSince: undefined, didUntil: undefined, didCard: undefined, pose: undefined, poseSince: tick, card: '', aim: 0, went: undefined, stand: undefined, holder: undefined };
      this.memo.set(id, m);
    }
    m.hitAt = tick;
    if (m.flinchAt === undefined || tick - m.flinchAt >= this.flinch) m.flinchAt = tick;
  }

  spawned(id: number, tick: number, body: string, x: number, y: number): void {
    const birth = this.births.find(b => b.at === tick && b.body === body && b.x === x && b.y === y && b.id === undefined);
    if (birth) birth.id = id;
  }

  lateFootOf(id: number): LateFoot | undefined {
    return this.memo.get(id)?.lateFoot;
  }

  fieldRecruitOf(id: number): boolean | undefined {
    return this.memo.get(id)?.fieldRecruit;
  }

  split(source: SplitSource): void {
    const dead = this.dead.find(d => d.id === source.id && d.at === source.tellAt);
    if (!dead || dead.splitSource || dead.splitterAge !== undefined) return;
    dead.splitSource = { ...source, height: drawnHeightL(dead.radius) };
    dead.until = source.liveAt + splitRiseTicks + splitFadeTicks;
  }

  killed(id: number, tick: number, x: number, y: number, body: Enemy | undefined, riderX: number): DeadBody | null {
    const m = this.memo.get(id);
    const birth = !m?.body ? this.births.find(b => b.id === id && b.at === tick) : undefined;
    const known = m && m.body !== '' ? m : birth && { ...birth, form: 'regular' as const, since: tick, splitterAge: 0 };
    if (!known && !body) return null;
    const facing = m && m.facing !== 0 ? m.facing : body ? facingAtFirst(body, riderX) : 1;
    const form = known ? known.form : body!.form;
    const dead: DeadBody = {
      id, at: tick, until: tick + deadBodyListedTicks(form), x, y,
      radius: known ? known.radius : body!.radius,
      body: known ? known.body : body!.body,
      form,
      // The word is written at the spawn alone: the state's own body says it where the list still holds it.
      tougher: body ? body.tougher === true : known!.tougher,
      splitterAge: (body && splitterAge(body, tick)) ?? known?.splitterAge,
      fieldRecruit: m?.fieldRecruit,
      lastMoveSpeed: m?.lastMoveSpeed,
      lastMoveHeldTicks: m?.lastMoveSpeed !== undefined ? m.heldTicks : undefined,
      lateFoot: known?.lateFoot,
      facing,
      since: known ? known.since : body!.onScreenTick >= 0 ? body!.onScreenTick : undefined,
      hitAt: m ? m.hitAt : undefined,
      flinchAt: m ? m.flinchAt : undefined,
      frozen: m !== undefined && m.frozen,
      air: m !== undefined && m.air,
      open: m !== undefined && m.open,
      diedIn: m ? m.didIn : undefined,
      didSince: m ? m.didSince : undefined,
      didUntil: m ? m.didUntil : undefined,
      didCard: m ? m.didCard : undefined,
      didAim: m ? m.aim : 0,
      didWay: m ? m.went : undefined,
      stand: undefined,
    };
    this.dead.push(dead);
    return dead;
  }

  /**
   * A BOSS'S PART DIES WITH ITS BOSS (T51; the lead's taking of Dec 5, 2026, 10:55 PM MT, "a boss's part says
   * how it stands and dies with its boss", and its order of Dec 6, 12:48 AM MT: "keep the part listed with
   * deadAt by the record of the frame on the step of the kill"). The boss's frame takes a part off with its
   * boss and says no kill of it (src/sim/boss/index.ts, clearMade: the part removed, its record written with
   * no credit); `departed` is the state's records (state.departed). A record of a part of the boss's is kept
   * as a dead body, died on the record's tick at the record's place, where a record of the same tick says
   * the body that held it was killed with the credit (a boss that got away, or one removed, leaves the part
   * to fade as before). Called once a tick BEFORE this tick's look (tick, below), while the part's memo still
   * stands; nothing is kept of a part the scene never saw alive, and a record read a second time (it stays
   * in the state for two ticks) keeps nothing more.
   * PICKS (game-plan/boss-cards/LA1-borderland-keep.md l.138, "the standard tilts and falls with it"; the
   * order names the record, the step and `deadAt`, and no more):
   *  - whose kill: the body the part's memo names as its holder (Enemy.parent; the fight's body where it
   *    names none, as model.ts reads a part's boss), and, where the scene knows no holder, any body of a
   *    fight's form (FIGHT_FORMS) killed with the credit on that tick. To undo: the one condition below.
   *  - how long it is listed: as long as the dead body of the one that held it (deadBodyListedTicks of the
   *    holder's form), so that its painter may play the part's death through the whole of its boss's; "A
   *    painter draws nothing once its own death is spent" (src/contracts/world.ts, WorldItem.deadAt), so
   *    the longer listing shows nothing a painter does not paint. To undo: the part's own form there.
   *  - where in the order of the dead: a part that lay inside its holder's body circle is laid right
   *    BEFORE him, as it was alive (the lead's ruling of Dec 5, 2026, 6:19 PM MT); any other after him, in
   *    the order the records stand. To undo: push it last.
   */
  partsFell(departed: readonly Departure[]): void {
    for (const d of departed) {
      if (d.form !== PART_FORM || d.owner !== 'boss' || d.credit) continue;
      const m = this.memo.get(d.enemyId);
      if (!m || m.body === '' || m.facing === 0) continue;
      let known = false;
      for (const k of this.dead) if (k.id === d.enemyId) known = true;
      if (known) continue;
      let by: Departure | undefined;
      for (const k of departed) {
        if (k === d || k.tick !== d.tick || !k.credit) continue;
        if (m.holder !== undefined ? k.enemyId === m.holder : FIGHT_FORMS.includes(k.form)) by = k;
      }
      if (!by) continue;
      const dead: DeadBody = {
        id: d.enemyId, at: d.tick, until: d.tick + deadBodyListedTicks(by.form), x: d.pos.x, y: d.pos.y,
        radius: m.radius, body: m.body, form: m.form, tougher: m.tougher, facing: m.facing, since: m.since, hitAt: m.hitAt, flinchAt: m.flinchAt,
        frozen: m.frozen, air: m.air, open: m.open, diedIn: m.didIn, didSince: m.didSince, didUntil: m.didUntil, didCard: m.didCard, didAim: m.aim, didWay: m.went, stand: m.stand,
      };
      let at = this.dead.length;
      for (let k = 0; k < this.dead.length; k++) {
        const boss = this.dead[k]!;
        if (boss.id !== by.enemyId || boss.at !== d.tick) continue;
        const dx = dead.x - boss.x;
        const dy = dead.y - boss.y;
        if (dx * dx + dy * dy < boss.radius * boss.radius) at = k;
      }
      this.dead.splice(at, 0, dead);
    }
  }

  /** Once a tick, after the tick's events: every living body looked at, the others forgotten. */
  tick(state: State, fieldCleared = false): void {
    const now = state.clock.tick;
    const rider = state.rider.pos;
    for (const e of state.enemies) {
      if (e.gone) continue;
      let m = this.memo.get(e.id);
      if (!m) {
        m = { seen: now, facing: 0, turnedAt: now, windSince: undefined, hitAt: undefined, flinchAt: undefined, since: undefined, radius: e.radius, body: e.body, form: e.form, tougher: e.tougher === true, frozen: false, frozenSince: undefined, thawAt: undefined, thawX: 0, thawY: 0, heldSince: undefined, heldTicks: 0, heldFrom: -1, heldAt: -1, air: false, open: false, didIn: undefined, didSince: undefined, didUntil: undefined, didCard: undefined, pose: poseWord(e.pose), poseSince: now, card: '', aim: 0, went: undefined, stand: undefined, holder: undefined };
        this.memo.set(e.id, m);
      }
      m.seen = now;
      m.radius = e.radius;
      m.body = e.body;
      m.form = e.form;
      m.tougher = e.tougher === true;
      m.splitterAge = splitterAge(e, now);
      if (m.splitterAge === 0 && !m.lateFoot)
        m.lateFoot = this.births.find(b => b.id === e.id && b.at === now)?.lateFoot;
      m.since = e.onScreenTick >= 0 ? e.onScreenTick : undefined;
      m.frozen = e.shown !== undefined && e.shown.includes(STATUS_FROZEN);
      m.air = e.pose === POSE_ALOFT;
      const fight = state.boss;
      const primary = fight?.enemyId === e.id && fight.open;
      m.open = false;
      if (fight && (primary || fight.openIds?.includes(e.id))) {
        const pose = saidState(e, fight);
        // The field painter uses the flag even in recovery or wall stun.
        // The Forge Hammer opens independently of the Cannon.
        const field = (e.form === 'boss' && e.hpClass !== 'Lord' && /^enemy_la[2-8]_/.test(bodyLook(e.body).id))
          || (e.form === PART_FORM && bodyLook(e.body).id === 'enemy_la6_twin_forge_wardens');
        m.open = field ? e.targetable && !m.air && e.stunUntil <= now && pose !== 'dying' && pose !== 'break'
          : primary && pose === STATE_OPENING;
      }
      // Only a free fighter takes the field motion. Stampede lanes, raised
      // swarms and offspring can share a form or picture but not this clock.
      const independent = e.owner === 'enemies' && e.parent === undefined &&
        state.meta.level.land >= 2 && state.meta.level.land <= 8;
      m.fieldRecruit = independent && (e.form === 'event' || e.form === 'helper') &&
        e.ai['lane'] !== 1 && !e.ai['summon'] && !e.ai['splitter'] && e.ai['small'] !== 1
        ? true : undefined;
      const fieldBody = independent &&
        (e.form === 'regular' || e.form === 'elite' || e.form === 'namedElite' || m.fieldRecruit);
      const fieldAttack = fieldBody && e.act && e.act.state !== 'move' && e.act.card;
      m.didIn = fight && (fight.enemyId === e.id || fight.enemyIds?.includes(e.id)) ? saidState(e, fight)
        : fieldAttack ? e.act?.state : undefined;
      const did = m.didIn !== undefined ? e.act : undefined;
      m.aim = e.act !== undefined && (e.act.dir.x !== 0 || e.act.dir.y !== 0) ? Math.atan2(e.act.dir.y, e.act.dir.x) : 0;
      m.didSince = did ? did.since : undefined;
      m.didUntil = did ? did.until : undefined;
      m.didCard = did ? did.card : undefined;
      // Shared death must not start a tell or release on the idle twin.
      if (fight && fight.own['bombardier.la6'] && !m.open && m.didIn && fight.pose !== 'entry') {
        const loop = fight.own.bombardier as unknown as BombardierOwn;
        if (loop?.twin && (e.id === fight.enemyId || e.id === loop.twin.id) &&
            !forgeActs(loop, e.id === fight.enemyId)) m.didIn = 'rest';
        // Ingot Bowl belongs to the fight clock, not Hammer's individual act.
        if (loop?.twin?.id === e.id && loop.attack === 'roll' && loop.phase === 'strike') {
          m.didSince = loop.from;
          m.didUntil = loop.until;
          m.didCard = loop.card;
          m.aim = loop.roll.heading;
        }
      }
      // Only the last live picture counts: a hold, attack or emergence must erase a previous stride.
      m.lastMoveSpeed = fieldBody && m.didIn === undefined && (!e.act || e.act.state === 'move') &&
        !m.frozen && e.stunUntil <= now && e.pose !== 'under' && e.pose !== 'out' &&
        !e.ai['summon'] && m.splitterAge === undefined && e.ai['small'] !== 1
        ? Math.hypot(e.vel.x, e.vel.y) : undefined;
      // Where it is: a word that changed began on this tick (the ground's too).
      const pose = poseWord(e.pose);
      if (pose !== m.pose) {
        m.pose = pose;
        m.poseSince = now;
      }
      // A part's word of how it stands, copied (the state's object is its maker's to write), and its holder.
      if (e.form === PART_FORM) {
        const stand = e.stand;
        if (stand === undefined) m.stand = undefined;
        else {
          // Each key the maker wrote and no other (`until`, and `fall`, the side a lying part fell to: T55).
          const kept: PartStand = { how: stand.how, since: stand.since };
          if (stand.until !== undefined) kept.until = stand.until;
          if (stand.fall !== undefined) kept.fall = stand.fall;
          m.stand = kept;
        }
        m.holder = e.parent ?? (state.boss ? state.boss.enemyId : undefined);
        if (m.holder === e.id) m.holder = undefined;
      }
      m.card = e.act !== undefined ? e.act.card : '';
      // The way it moves in this step, as its living item says it (model.ts: the same velocity), kept for its death.
      m.went = e.vel.x !== 0 || e.vel.y !== 0 ? Math.atan2(e.vel.y, e.vel.x) : undefined;
      // A hold begins on the first tick the rules show it and ends on the first tick they do not: a hold
      // laid anew after a thaw has its own first tick.
      // THE THAW (kit/REQUESTS.md R211): it begins on the first tick the word of the ice is gone from a body
      // seen held, at the place its ice stood; a hold laid anew ends it.
      // PICK (src/world/bodies/ice.ts l.613, "the body's shown place AT THE THAW'S TICK (the ice falls where
      // it stood)"; a body freed on a tick may walk on that very tick): the place it is shown at as the
      // thaw's tick begins, Enemy.prev, where the last picture of the hold showed its ice. To undo: Enemy.pos.
      // PICK (the row names a dead body and a body held anew; row O1217 lists no ice under ground): a hold
      // that ends under ground has no thaw. To undo: the condition by the pose here.
      if (!m.frozen) {
        if (m.frozenSince !== undefined) {
          m.thawAt = e.pose === POSE_UNDER ? undefined : now;
          m.thawX = e.prev.x;
          m.thawY = e.prev.y;
        }
        m.frozenSince = undefined;
      } else {
        if (m.frozenSince === undefined) m.frozenSince = now;
        m.thawAt = undefined;
      }
      // The same of every hold of the rules, a stun's as a Freeze's (the health mark's eased lift, model.ts).
      if (e.stunUntil <= now) m.heldSince = undefined;
      else if (m.heldSince === undefined) m.heldSince = now;
      // A HELD TICK COUNTED (row O3617; the lead's ruling pr293 of Dec 13, 2026, 5:23 AM MT, (2): "a count of
      // the ticks the body has stood held since its since ... raised by the scene for each held tick"): held
      // as the line above reads it.
      // PICK (pr293 (2) reads "never lowered while the body lives" and leaves the form to the giants' painter
      // and the scene builder to settle otherwise; the rules give a living body a new `since`: an elite
      // brought back, src/sim/enemies/index.ts, a burrower come up, src/sim/enemies/burrower.ts): the count
      // is of the `since` that stands and begins anew at 0 with a new one. To undo: the line of `heldFrom`.
      if (m.heldFrom !== e.onScreenTick) { m.heldFrom = e.onScreenTick; m.heldTicks = 0; m.heldAt = -1; }
      // PICK (pr293 (2) is silent on a body held before it has a `since`, and on the tick of `since` itself):
      // only a tick after the tick of `since` is counted, so that a reader's now less `since` less the
      // count never falls under 0. To undo: the two tests of onScreenTick out of the line below.
      // ONCE A TICK OF THE STATE (row O4319): the count is of the state's ticks, not of the calls of the
      // scene's tick. `heldAt` is the tick last counted; the scene ticked again over a state whose tick has
      // not moved counts nothing, so the bound of the mark above holds however often it is ticked.
      if (e.stunUntil > now && e.onScreenTick >= 0 && now > e.onScreenTick && now > m.heldAt) { m.heldTicks += 1; m.heldAt = now; }
      // Wall Breaker's horns stay planted even if the rider crosses behind
      // the Ram. The opening clears the card but keeps the same locked aim.
      // Read it before first sight too, for a ride resumed at the impact.
      if (e.body === 'enemy_la5_giant_glacial_ram' && e.act && (e.act.card === 'G3' || m.open)
          && (!m.frozen || !m.facing)) {
        const side = aimSide(e.act, this.deadShare);
        if (side || m.facing) {
          if (side && side !== m.facing) { m.facing = side; m.turnedAt = now; }
          continue;
        }
      }
      if (m.facing === 0) {
        m.facing = facingAtFirst(e, rider.x);
        // The first look is no turn: the body may turn on its next tick.
        m.turnedAt = now - this.hold;
        continue;
      }
      // The slipping wand and crown belong to the struck Queen. Her
      // death keys must not turn to track the rider like a resting body.
      if (e.body === 'enemy_la7_the_gloaming_queen' && fight?.enemyId === e.id && fight.pose === 'dying') continue;
      // HELD BY A FREEZE (the keeper's row O3323; the lead's ruling under LR80: "it keeps its side until
      // the thaw"): while the rules show it frozen (Enemy.shown, `frozen` above) no rule of the turn runs
      // for it: not its aim, not the way it is told or thrown, not the rider's side. From the first tick
      // the ice is gone the rules below run as for every body.
      // PICKS (the ruling names the Freeze alone): (1) a plain stun is left as it was, it turns by the
      // rule below; to undo: `|| m.heldSince !== undefined` here. (2) A wind-up whose first step falls
      // inside the ice has its first step, the aim's, on the first tick after it; to undo: write
      // `windSince` before this line.
      // PICK (the ruling names the side "it showed on the step the Freeze took hold"): the step the ice
      // first stands turns nothing either, so the ice's first picture shows the side of the picture before
      // it. To undo: ask `m.frozenSince !== now` beside `m.frozen`.
      // PICK: the turn's hold is not begun anew at the thaw; a body freed may turn on that very step (it
      // may walk on it, see the thaw above). To undo: `m.turnedAt = now` where `thawAt` is set.
      if (m.frozen) continue;
      // The Queen parts her veil in place. Tracking the rider here swaps
      // the raised train and mirror mid-tear, before the next tell locks.
      if (e.body === 'enemy_la7_the_gloaming_queen' && fight?.enemyId === e.id && fight.pose === 'break') continue;
      // The side is locked through a wind-up and its strike (TURN_LOCKED_STATES). On the wind-up's first
      // step the side is the aim's where the aim leans past the dead share, the hold not waited for
      // (aimSide); where it leans to no side that step is the last the rule below runs.
      const act = e.act;
      // Keep planted weapons on the impact side. G4's rear bonus still uses the locked aim
      // when the rider gets behind the Treant, not the rider's new side of the slab.
      // Threading a rear wedge extends B2, but never moves the pinned tip or its spray.
      const planted = buriedCrown(e) || e.body === 'enemy_la8_giant_dawn_lancer' || e.body === 'enemy_la2_giant_barkskin_treant' ||
        // On a vertical Slam the aim has no horizontal side. Keep the
        // strike's slab facing while the rider crosses the open back.
        (e.body === 'enemy_la7_giant_blackthorn_knight' && fight?.own['attack'] === 'bulwark') ||
        // Wall Breaker's gauntlets stay in the crater as the rider passes behind.
        (e.body === 'enemy_la6_giant_iron_juggernaut' && fight?.own['attack'] === 'wallbreaker') ||
        (e.body === 'enemy_la4_giant_dune_scorpion' && act?.card === 'B2');
      if (act && planted && (act.state === 'recover' || m.open)) {
        const side = aimSide(act, this.deadShare);
        if (side !== 0) m.facing = side;
        continue;
      }
      // Giant Gloam Hound P1: stepBegan aims at the copy while the feet are still.
      // Lock that side through the crossing, without consuming the parent tell's turn.
      if (act && e.body === 'enemy_la7_giant_gloam_hound' && glamourStage(e) === 'step') {
        const side = aimSide(act, this.deadShare);
        if (side !== 0 && side !== m.facing) {
          m.facing = side;
          m.turnedAt = now;
        }
        continue;
      }
      // A pose of the fight that locks as a wind-up does (TURN_LOCKED_POSES), on the fight's own body.
      const posed = act !== undefined && fight !== null && fight.enemyId === e.id && fight.pose !== undefined && TURN_LOCKED_POSES.includes(fight.pose);
      if (act !== undefined && (posed || TURN_LOCKED_STATES.includes(act.state))) {
        const windUp = posed || act.state === WIND_UP;
        const first = windUp && m.windSince !== act.since;
        if (windUp) m.windSince = act.since;
        if (!first) continue;
        const aimed = posed ? 0 : aimSide(act, this.deadShare);
        if (aimed !== 0) {
          if (aimed !== m.facing) {
            m.facing = aimed;
            m.turnedAt = now;
          }
          continue;
        }
      } else {
        m.windSince = undefined;
      }
      // The direction its owner tells (Enemy.facing); not told, the direction it moves in; standing, the
      // direction to the rider. The dead zone and the hold stand over all three.
      const told = toldWay(e);
      const moves = e.vel.x !== 0 || e.vel.y !== 0;
      const dx = told ? told.x : moves ? e.vel.x : rider.x - e.pos.x;
      const dy = told ? told.y : moves ? e.vel.y : rider.y - e.pos.y;
      const length = Math.hypot(dx, dy);
      if (length <= 0 || Math.abs(dx) < this.deadShare * length) continue;
      const side = dx < 0 ? -1 : 1;
      if (side !== m.facing && now - m.turnedAt >= this.hold) {
        m.facing = side;
        m.turnedAt = now;
      }
    }
    for (const [id, m] of this.memo) if (m.seen !== now) this.memo.delete(id);
    // Bind the actual spawn IDs above before replacing last tick's reserved points.
    this.births.length = 0;
    if (!fieldCleared) for (const h of state.hazards) {
      if (h.endAt !== now + 1 || h.phase !== 'tell' || h.own['hand'] !== 'splitter.birth' || h.shape.kind !== 'circle') continue;
      const body = h.own['body'];
      const { x, y, r } = h.shape;
      if (typeof body === 'string') this.births.push({ at: h.endAt, body, x, y, radius: r,
        tougher: h.own['tough'] === true, lateFoot: isLateBirth(h) ? { at: h.liveAt, x, y } : undefined });
    }
    let kept = 0;
    for (const d of this.dead) {
      if (now >= d.until) continue;
      const split = d.splitSource;
      if (split && (fieldCleared || (now < split.liveAt && !state.hazards.some(h =>
        h.ownerId === split.id && h.phase === 'tell' && h.liveAt === split.liveAt &&
        h.own['hand'] === 'splitter.birth' && h.shape.kind === 'circle' && h.shape.r > 0)))) continue;
      this.dead[kept++] = d;
    }
    this.dead.length = kept;
    kept = 0;
    for (const b of this.blasts) if (now < b.recoverUntil) this.blasts[kept++] = b;
    this.blasts.length = kept;
    kept = 0;
    for (const a of this.ashes) if (now < a.until) this.ashes[kept++] = a;
    this.ashes.length = kept;
  }

  /** The side the body looks to at the state's tick; 0 where this tick was not shown to the scene. */
  facingOf(id: number, now: number): -1 | 0 | 1 {
    const m = this.memo.get(id);
    return m && m.seen === now ? m.facing : 0;
  }

  /**
   * The first tick of the hold in ice a living body is in, as the scene saw it (kit/REQUESTS.md R104), or
   * undefined: it is not held, or the scene has not looked at it yet.
   */
  frozenSinceOf(id: number): number | undefined {
    return this.memo.get(id)?.frozenSince;
  }

  /**
   * The tick the thaw of a living body began (kit/REQUESTS.md R211: the first tick the scene saw the word of
   * its ice gone), or undefined: it was never held, it is held anew, or its hold ended under ground. It
   * stands until the next hold; how long the thaw is shown is the reader's (model.ts).
   */
  thawAtOf(id: number): number | undefined {
    return this.memo.get(id)?.thawAt;
  }

  /** The place the body's ice stood as its thaw began (thawAtOf); 0 where no thaw stands. */
  thawXOf(id: number): number {
    return this.memo.get(id)?.thawX ?? 0;
  }
  thawYOf(id: number): number {
    return this.memo.get(id)?.thawY ?? 0;
  }

  /**
   * The first tick of the hold a living body is in (the rules' Enemy.stunUntil past the tick), as the scene
   * saw it, or undefined: nothing holds it, or the scene has not looked at it yet.
   */
  heldSinceOf(id: number): number | undefined {
    return this.memo.get(id)?.heldSince;
  }

  /** The ticks a living body has stood held since it came on screen, as the scene saw them; 0 where it saw none (row O3617). */
  heldTicksOf(id: number): number {
    return this.memo.get(id)?.heldTicks ?? 0;
  }

  /**
   * The first tick the scene saw a living body with the word `pose` (poseWord), where that is the word it
   * was last looked at with; undefined where the scene has not looked at it, or saw another word (a state
   * the scene was not ticked with).
   */
  poseSinceOf(id: number, pose: EnemyPose | undefined): number | undefined {
    const m = this.memo.get(id);
    return m && m.pose === pose ? m.poseSince : undefined;
  }

  /** The tick of the body's last hit, where it was hit. */
  hitAtOf(id: number): number | undefined {
    return this.memo.get(id)?.hitAt;
  }

  /** The tick of the hit that began the body's flinch in course, or its last one where none is; undefined where it was never hit. */
  flinchAtOf(id: number): number | undefined {
    return this.memo.get(id)?.flinchAt;
  }
}
