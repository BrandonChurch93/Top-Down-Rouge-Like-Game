// The rider's policy (work/PHASE-1-MAP.md, 5.1; ruling O10): a rider reads the state and gives the input
// events a player's device would. It steers by a plain rule, answers a hand by the model's fixed score and a
// chest by taking a ready recipe and Collect, and never opens Pause.
//
// The plain rule of steering: of a ring of headings and standing still, take the one whose place a short
// look ahead is least threatened: outside every mark and shot the rider has seen, farthest from the bodies
// that would touch, inside a locked ring; among safe headings, the one nearest the goal (a chest, then a gem,
// a coin or a pickup in sight, then a path round the boss).
//
// Skill by ruling O10. PICK (ruling O10 gives the shares by kind and not when a draw is made): for each attack that would land, one draw on the rider's own stream (never a stream of
// the rules) against the model's share (dodge_contact, dodge_tell, dodge_boss, dodge_lord) decides whether the
// rider reacts in time. An attack he did not react to is not in his steering while it lasts.
import { Stream } from '../src/core/rng';
import { STEER_GRID, solidCircle, solidGap, solidsOf } from '../src/sim/contract/index';
import { thingOf } from '../src/sim/contract/index';
import type { AnyShape, BoxShape, ChestOverlay, Enemy, HandCard, HandOverlay, Hazard, HazardShape, InputBody, SimData, Solid, State, Vec, WeaponShape } from '../src/sim/contract/index';
import type { SettingName } from '../src/data/index';
import type { CardScore } from './plan';
import { atan2, cos, hypot, sin } from '../src/core/math';
import { bossOwn } from '../src/sim/boss/index';
import { PICKUP } from '../src/sim/field/index';
import { giantOf, kitOf } from '../src/sim/boss/kit';
import { SLIDE_FREE, slideTo, solidsWithin, wayRound } from './solids';
import type { Stop } from './solids';

/** The name of the rider's own stream. It is no stream of the rules (RULE_STREAMS) and no draw of the plan. */
export const SKILL_STREAM = 'bots.skill';

/**
 * What the rider does, for the head of the table: the table says which rider its rows are of.
 */
export const RIDER_NOTE = 'The rider of these rows (bots/policy.ts, the mends of Dec 2, 2026 after the first table): he rides for the nearest loose thing no body stands over; with nothing loose in sight he rides back to the nearest thing he left (the ground holds no more than `gem_merge_over` gems, and past it a kill\'s XP joins a gem already lying, however far); after a hit that landed he rides out through the bodies while the grace of that hit runs (BALANCE-feel.md l.251; the manager\'s word of 8:05 PM MT); every loose thing in sight pulls him, so a pile outweighs one gem; with nothing free to gather he fights an elite in sight, standing inside his first weapon\'s reach of it, and else rides round the crowd that stands over the gems. By the mends of Dec 3, 2026: a mark that carries an effect and never hurts is no attack to him; a food, a horn, a keg or a phial is his goal until he touches it, and a thing that lies nearer than his look ahead he rides onto; inside a locked ring a thing his look ahead cannot come to is no goal, and he rides round the boss. He reckons his way through the body of a fight\'s boss, which the rules hold him at the rim of (the switch bossBody, which reckons that body as a solid of the field, is built and OFF in every ride of bots/ by the lead\'s ruling of Dec 7, 2026: with it on he cleared LA1.5 less often). By the mend of Dec 12, 2026 (row O3326): a food is his goal only while he misses health; a food that the rules leave lying for a knight who misses none he rides past, and it is his goal again when he is hurt. The rider of the first table (bots/out at c314eb5) did none of these but the first.';

/** The health class word of an elite, as the contract's Enemy.hpClass holds it. */
export const ELITE_CLASS = 'Elite';

/** The kinds of attack the shares are printed by (ruling O10). */
export const ATTACK_KINDS = ['contact', 'tell', 'boss'] as const;
export type AttackKind = (typeof ATTACK_KINDS)[number];

/**
 * The rider's own numbers. PICK (ruling O10 names "a plain rule" and no number): none is a number of the
 * game; each is a property of the automated rider, kept here in one place and named in the report. Lengths and
 * times that the plan does hold are read from the data in `mindOf` instead.
 */
export const OWN = {
  /** How many headings the rider chooses among (a device's stick has more; a keyboard has eight). */
  headings: 16,
  /** The look ahead as a multiple of safety_after_hit_s: he judges the place he would be in after it. */
  lookAheadOfSafety: 1,
  /** How strongly a goal pulls, against one body one length away. */
  goalPull: 10,
  /** The cost of a place inside a seen mark, against which no goal and no crowd weighs. */
  markCost: 1000,
  /** How many places along the way to the look-ahead place a mark is judged at. */
  pathSamples: 4,
  /** The least gap counted between two bodies, in L, so that a touching body weighs much and not endlessly. */
  leastGap: 0.05,
  /** A small liking for the heading he already holds, so that he does not shake between two equal ones. */
  keepHeading: 0.02,
  /** How much he likes one body inside his first weapon's reach before him, on the direction he faces (facedOn), against one body one length away. */
  fightPull: 2,
  /** How much he likes one gem, coin or pickup that the place would draw in, on the same scale. */
  gatherPull: 6,
  /** How much each loose thing farther off pulls him, at no distance, falling evenly to nothing at the pile's reach: a pile outweighs one gem. */
  pilePull: 0.3,
  /** The pile's reach, as a multiple of his pickup radius. */
  pileReach: 8,
  /** How much more than another body an elite inside his weapon's reach is liked: its fall drops the chest. */
  eliteWeight: 5,
  /** Where he stands to fight an elite: this share of his weapon's reach off its body. */
  eliteStand: 0.6,
  /** 1: with nothing loose in sight he rides back to the nearest thing he left; 0: he does not. */
  rideBack: 1,
  /** The least distance he rounds a crowd at, in look aheads; 0: he does not round it. */
  roundTheCrowd: 2,
  /** How much a body's nearness weighs (one over the gap squared, times this). */
  bodyWeight: 1,
  /** Whether he uses the grace after a hit (1) or rides as if he had none (0): the switch of the trial that measured what the use gains. */
  graceUse: 1,
  /** 1: he reckons with the solids of the field (he slides along them, and rides round one that lies before his goal); 0: he does not see them. */
  roundSolids: 1,
  /**
   * The share of a mark's cost a place keeps where the mark he has read will not be live yet when he is there
   * (the switch Mind.laneClock; row RIDERS-P3-2); and, turned over, how many times its cost a place costs where
   * the mark will hurt when he is there (the switch Mind.laneDread). It weighs nothing while both are off.
   */
  earlyShare: 0.25,
  /** How far off a solid's edge the place lies that he rides round it over, beyond his own body, as a multiple of his body's radius. */
  solidClear: 0.5,
  /**
   * The share of a mark's cost a place costs that lies at the end of the When he keeps, outside it (the switch
   * Mind.keepsWhen); the farther outside, the nearer a mark's whole cost, which it never comes to (whenCost):
   * so a way that lies in a mark from end to end costs more than any place outside the When, and a place
   * outside the When more than every pull. It weighs nothing while the switch is off.
   */
  keepShare: 0.5,
  /** How many times a second he chooses a heading anew; between them he holds the one he chose. */
  thinksPerS: 20,
} as const;

/** The lengths and times the rider reads from the data once. */
export interface Senses {
  hz: number;
  /** The rider's body and hurt radii in L. */
  bodyR: number;
  hurtR: number;
  /** The touch at which a food, a horn, a keg or a phial is taken: pickup_collect_radius_L. */
  touchR: number;
  /** The look ahead in seconds. */
  lookS: number;
  /** How long an unseen touch stays unseen: contact_damage_interval_s, in ticks. */
  contactTicks: number;
  shares: Record<AttackKind | 'lord', number>;
  rankCap: number;
  /** The sideways share of steering past which the knight turns to face that side (facing_flip_deadzone). */
  flip: number;
}

export function sensesOf(data: SimData): Senses {
  return {
    hz: data.stepHz,
    bodyR: data.number('rider_body_radius_L'),
    hurtR: data.number('rider_hurt_radius_L'),
    touchR: data.number('pickup_collect_radius_L'),
    lookS: data.number('safety_after_hit_s') * OWN.lookAheadOfSafety,
    contactTicks: Math.ceil(data.number('contact_damage_interval_s') * data.stepHz),
    shares: { contact: data.number('dodge_contact'), tell: data.number('dodge_tell'), boss: data.number('dodge_boss'), lord: data.number('dodge_lord') },
    rankCap: data.number('rank_cap'),
    flip: data.number('facing_flip_deadzone'),
  };
}

/** The count of attacks of a kind the rider met, and of those he reacted to in time. */
export interface AttackTally {
  met: number;
  reacted: number;
}

/** The rider's own memory. It is outside the rules and outside the state: only his inputs reach the run. */
export interface Mind {
  senses: Senses;
  score: CardScore;
  /** The recipe relic of each weapon, by data ids. */
  recipes: Record<string, string>;
  stream: Stream;
  /** PICK (ruling O10, modelWay a named switch, does not say what the rider's own draws do under it): false in the rows of the model's way: the rules waive the hit by their own draw, so the rider draws nothing and reacts to all he sees. */
  ownDraws: boolean;
  /** Whether the level's last fight is a lord (dodge_lord). */
  lord: boolean;
  /** Each mark or shot met: whether he reacted. By the id of the drawn thing (thingOf): the hazard's own id, or the id of the first piece of a thing laid as several hazards. */
  marks: Map<number, boolean>;
  /** Each mark he was shown: the shape it held when he last saw it in its tell. By the hazard's id. */
  shown: Map<number, HazardShape>;
  /** Each body that would touch: whether he reacted, and the tick after which an unseen touch is judged again. */
  bodies: Map<number, { reacted: boolean; until: number }>;
  tally: Record<AttackKind, AttackTally>;
  /** The steering last given, on the grid. */
  steer: Vec;
  /** The way he rides round a boss: 1 a quarter turn on, -1 a quarter turn back (goalOf turns it at a locked ring's wall). */
  round: 1 | -1;
  /** The reach in L of a weapon by rank (the plan's w_<weapon>_radius_L); an empty list for a weapon with no such row. */
  strikeOf: (weapon: string) => readonly number[];
  /** The weapon he takes whenever a hand offers it (MindOptions.holds); null: he takes cards by the model's score alone. */
  holds: string | null;
  /** Whether a mark he has read is charged by when it is live (MindOptions.laneClock); false: by where it lies alone, the rider of every stored ride. */
  laneClock: boolean;
  /** Whether a place he would be at while a read mark hurts is charged more than where it lies alone asks (MindOptions.laneDread); false: the rider of every stored ride. */
  laneDread: boolean;
  /** Whether the bodies he fights are counted inside a side cut that stands, for every heading alike (MindOptions.keptArc); false: ahead of each heading on every step, the rider of every stored ride. */
  keptArc: boolean;
  /** Whether he aims for the step a cut's wind-up begins and counts the kept arc on the other steps an arc stands (MindOptions.aimArc); false: as keptArc says. */
  aimArc: boolean;
  /** Whether the body of the fight's boss stops him in his own sums of where a heading takes him (MindOptions.bossBody); false: he reckons through it, the rider of every stored ride. */
  bossBody: boolean;
  /** Whether a place no mark reaches by the rules is charged for the nearest mark alone (MindOptions.rulesReach); false: for every mark within his own width, the rider of every stored ride. */
  rulesReach: boolean;
  /** Whether he keeps the distance at which a giant's added attack begins (MindOptions.keepsWhen); false: he fights a giant from where his weapon reaches it, the rider of every stored ride. */
  keepsWhen: boolean;
  /** Whether a body that is on him is charged by the gap a heading leaves him (MindOptions.breaksAway); false: every heading alike, the rider of every stored ride. */
  breaksAway: boolean;
  /** Whether a heading that a stop slows is left out where a free heading leads the same way farther (MindOptions.ridesAlong); false: every heading is judged, the rider of every stored ride. */
  ridesAlong: boolean;
  /** Whether he comes to the stand beside an elite as to a thing he takes (MindOptions.takesStand); false: a stand nearer than half a look ahead holds him where he is, the rider of every stored ride. */
  takesStand: boolean;
  /** Whether he rides at a boss that can leave before every other goal (MindOptions.chases); false: his goals are as they were, the rider of every stored ride. */
  chases: boolean;
  /** The When he keeps on this step in the fight that stands (whenKept, by the data he was made with, where keepsNow says so); null where the fight has none and through a move of the giant. Asked only while keepsWhen is on. */
  whenOf: (state: State) => KeptWhen | null;
}

/**
 * The When of a giant's added attack that has a near end, from the giant's middle to the rider's (the manager's
 * addendum 010, rule 6: "A When's range is measured from the giant's middle to the rider's middle"), in L:
 * `toL` null where it has no far end.
 */
export interface KeptWhen {
  fromL: number;
  toL: number | null;
}

export interface MindOptions {
  data: SimData;
  seed: number;
  score: CardScore;
  recipes: Record<string, string>;
  /** True when RunStart.modelWay is on. */
  modelWay: boolean;
  lord: boolean;
  /**
   * A named switch, off when absent (the lead's ruling of Dec 4, 2026, 8:56 AM MT, point 10): the data id of
   * a weapon he takes whenever a hand offers it, new or a rank of it, and after it the relic of its recipe
   * (bestCard). It is his mind's alone: nothing of the rules moves. The second table of the riders
   * (bots/held.ts) rides with it, one ride for each weapon that lays a status.
   */
  holds?: string | null;
  /**
   * A named switch, off when absent (the lead's ruling of Dec 6, 2026, 5:29 PM MT, on the row RIDERS-P3-2:
   * "YES TO BUILD, red first, BEHIND A SWITCH of the rider that is OFF (off = the rider of today, so no stored,
   * judged or table ride moves) ... The switch goes ON only by my word"): a mark he has read is charged by
   * WHEN it is live as well as by where it lies (placeCost). Off, a lane about to fly costs what a lane just
   * shown costs, and he rides back over a lane he has read and left as it flies (work/reports/riders_builder.md,
   * RIDERS-AT). It is his mind's alone: nothing of the rules moves. No command of bots/ turns it on.
   */
  laneClock?: boolean;
  /**
   * A named switch, off when absent: the OTHER reading of the clock (the lead's word of Dec 6, 2026, 9:47 PM MT:
   * "the other reading (a mark about to hurt charged more, none less) is your next row ... red first"). On, a
   * place he would be at while a read mark hurts is charged more than today (placeCost) and no place is
   * charged less. It stands beside laneClock, which charges the other places less; each may be on alone. It is
   * his mind's alone: nothing of the rules moves. No command of bots/ turns it on.
   */
  laneDread?: boolean;
  /**
   * A named switch, off when absent (the lead's ruling of Dec 7, 2026, 4:11 AM MT: "(1) THE KEPT ARC: while a
   * side cut of his first weapon stands in state.shapes (tell or live) he counts the bodies inside that kept arc
   * for every heading alike, and counts bodies ahead of a heading only on the steps no cut stands ... each
   * behind a switch of its own, OFF as the default, so that no stored ride and no table moves until my word").
   * Off, he counts the bodies ahead of each heading on every step, and turns at a pack through a cut whose
   * facing the weapon has read and keeps: the turn takes him to the pack's bodies and turns no cut
   * (work/reports/riders_builder.md, RIDERS-BA). It is his mind's alone: nothing of the rules moves. No command
   * of bots/ turns it on.
   */
  keptArc?: boolean;
  /**
   * A named switch, off when absent (the lead's ruling of Dec 7, 2026, 5:20 AM MT, the new wording of (1), "a
   * switch of its own or in place of the first, your pick": "the rule reads the facing on the step a cuts
   * wind-up begins, so he AIMS FOR THAT STEP. On the steps from K before the next wind-up of his first weapon
   * can begin, to that step, he counts the bodies ahead of the heading he chooses, whether an arc stands or
   * not. On every other step on which an arc stands he counts the bodies inside the kept arc for every heading
   * alike. With no arc standing, as today. K is your pick by how long he needs to turn a quarter"). A switch of
   * its own: on, it is the whole of that wording, whatever keptArc says; off, keptArc alone says what he
   * counts. It is his mind's alone: nothing of the rules moves. No command of bots/ turns it on (`aimsNow`
   * holds the two picks of it).
   */
  aimArc?: boolean;
  /**
   * A named switch, off when absent (the same ruling: "(2) THE BOSS BODY: where a heading takes him is where a
   * boss body leaves him, as bots/solids.ts does for the field solids"). Off, the place a heading takes him to
   * is reckoned through the boss's body, which the rules hold him at the rim of: a way out of a mark that leads
   * through the body is no way, and he was held inside the mark (work/reports/riders_builder.md, RIDERS-AZ:
   * the Powder Ring of LA1.5). It is his mind's alone: nothing of the rules moves. No command of bots/ turns
   * it on.
   */
  bossBody?: boolean;
  /**
   * A named switch, off when absent (row O1941 of work/OWED.md, the riders' builder's own row RIDERS-BD-ii: "at
   * the rim of a boss that lays marks about itself the test rider's cheapest place is inside one mark"). Off,
   * every mark within his own width of a place charges it, so a pocket the rules reach from no mark that lies
   * within his width of two marks costs more than a place inside one, and he rides into the one. On, a place
   * is charged in full by every mark that reaches it by the rules (the hurt radius alone) and, of the marks
   * that do not, by the one that charges it most (placeCost). It is his mind's alone: nothing of the rules
   * moves. No command of bots/ turns it on.
   */
  rulesReach?: boolean;
  /**
   * A named switch, off when absent (row O2553 of work/OWED.md, the giants' painter's finding; the lead's ruling
   * of Dec 9, 2026, 11:53 PM MT, as the row holds it: "the standing rider stays as he is, and a second ride of
   * the giants' levels keeps the When, the added attack in a row of its own"). Off, he fights a giant from where
   * his first weapon reaches it and gathers at its feet: the rules begin a giant's added attack only where its
   * When holds on the first tick of the loop's last place (src/sim/boss/index.ts, beginStep), he stands nearer
   * than the near end of the Pounce Chain's and the Wall Breaker's on that tick, and neither is ever told in a
   * ride of his. On, in the fight of a giant whose added attack's When has a near end (whenKept), between two
   * moves of the giant (keepsNow) a place outside that When is charged (steerOf), a thing that lies where no
   * place inside it takes it is no goal, and he rounds the giant at a distance inside the When, straight away
   * from it while he is nearer (goalOf, keptStand); through a move of the giant and its opening he rides as
   * with the switch off. It is his mind's alone: nothing of the rules moves. No command of bots/ turns it on.
   */
  keepsWhen?: boolean;
  /**
   * A named switch, off when absent (row O3749 of work/OWED.md, the riders' own record RIDERS-CX, the fault F1;
   * the lead's rb52 of Dec 13, 2026, 1:15 PM MT: "YES, THE CURE IS BUILT, the way rows O1941 and O2553 went: as
   * a NAMED SWITCH of the riders mind, OFF in every ride a file of bots/ makes ... THE SWITCH GOES ON ONLY BY MY
   * GO, together with the ONE renewal of the stored rides and the table"). Off, a body that is on him charges
   * every heading alike: the nearest the two come is read from his next thought on with the body holding its
   * course (bodyGap), a body on him is still on him then whichever way he rides, and every such pass costs the
   * same (OWN.leastGap). So nothing of that body tells one heading from another: under a body alone he stands,
   * with a goal he rides at it and stops, and in a ride he turns at every other thought, in the touch of a body
   * that walks slower than he rides till he dies (LA2.5, seeds 1, 2 and 5 of the stored record of Dec 12,
   * 2026: 34 touches of an Alpha Dire Wolf; work/reports/riders_builder.md, RIDERS-CX). On, a body on him is
   * charged by the gap a heading leaves him at the end of the look ahead, the body reckoned as walking at him
   * all the way at the pace it has now (onHimCost): the deeper it is still on him there, the more; so he rides
   * straight off its middle and holds that way while it is on him. A body that is not on him is charged as
   * with the switch off. It is his mind's alone: nothing of the rules moves. No command of bots/ turns it on.
   */
  breaksAway?: boolean;
  /**
   * A named switch, off when absent (row O3749 of work/OWED.md, the riders' own record RIDERS-CX, the fault F3:
   * "he steers into the field's edge and slides at a share of his speed"; the lead's rb52 of Dec 13, 2026,
   * 1:15 PM MT, and rb54 of 1:39 PM MT: "ONE NAMED SWITCH FOR EACH OF F1, F2 AND F3 ... each OFF in every ride
   * a file of bots/ makes"). Off, every heading of the grid is judged by the place it takes him to, slid along
   * what stops him (landsAt): a heading into a wall is a slower ride along it, and where his goal lies behind
   * him and bodies follow him the slower ride costs him less of his goal than the free heading along the wall
   * and no more in bodies while they are not yet near (a body is charged by the nearest pass, bodyGap, which
   * for a body behind him is the start): he slides on the wall's face at a share of his speed, and a body that
   * walks slower than he rides gains on him (LA2.5, seed 5 of the stored record of Dec 12, 2026: 225 ticks on
   * the wall's face at 2.98 a second and less, an Alpha Dire Wolf that walks 3.2 behind him, till it and a
   * body beside him closed him in; work/reports/riders_builder.md, RIDERS-CZ). On, a heading that a stop slows
   * is not judged where a free heading leads the same way farther (slowedBy); the stand and every free heading
   * are judged as with the switch off. It is his mind's alone: nothing of the rules moves. No command of bots/
   * turns it on.
   */
  ridesAlong?: boolean;
  /**
   * A named switch, off when absent (row O3749 of work/OWED.md, the riders' own record RIDERS-CX, the fault F2:
   * "he takes the stand 1.69 beside a named elite for his goal and stands there"; the lead's rb52 and rb54 of
   * Dec 13, 2026, as above). Off, the stand beside an elite (goalOf) is judged by the place a whole look ahead
   * on, as every goal that is no thing lying: from half a look ahead off it no heading's place lies nearer it
   * than he stands, and he stands where he is, anywhere in a stretch a look ahead across about the stand: as
   * near the elite as its body's charge lets him, or where his weapon does not reach it. On, the stand is
   * judged as a thing he takes is, by the place that far along the heading, and from the elite's side he
   * comes to within one thought's ride of it (steerOf, the PICK there). From beyond the stand a heading at
   * the elite is charged as before for the elite's body at the place a whole look ahead on (placeCost), and
   * he comes only as near as that charge lets him: that is not cured here. The stand itself is not moved. It
   * is his mind's alone: nothing of the rules moves. No command of bots/ turns it on.
   */
  takesStand?: boolean;
  /**
   * A named switch, off when absent (row O2179 of work/OWED.md; the lead's kp146 of Dec 13, 2026, 3:29 PM MT:
   * "a NAMED SWITCH of the riders mind, OFF in every ride a file of bots/ makes ... on only by my GO"; his
   * first order of Dec 4, 2026, 9:30 PM MT: "the rider who chases, for the evolved Snares on the levels not
   * ridden (row O1060)"). Off, in a fight whose boss can leave his goals are what they are everywhere: a chest
   * or a thing lying that he can come to comes before the boss, and while it lies he holds it (the weapons'
   * helper's measure of seven fights of a Runner, work/reports/weapons_helper.md, O1048: "the KNIGHT DID NOT
   * CHASE: for the whole fight the rider's mind (bots/policy.ts) held one goal, a chest it never opened (5
   * fights) or a pickup it never took (2)"). On, in a locked ring whose fight holds an escape clock
   * (BossState.escapeLeft: the Runner, game-plan/ENEMIES-bosses.md l.540 to l.543) the boss's body is his
   * first goal (goalOf, the PICK there). It is his mind's alone: nothing of the rules moves. No command of
   * bots/ turns it on.
   */
  chases?: boolean;
}

/**
 * The switches every rider a file of bots/ makes rides with (the lead's ruling of Dec 7, 2026, 5:20 AM MT: "(2)
 * bossBody: GOES ON for every rider the tables are made by ... turns it on where the riders are made ... Why: he
 * rode into a body the fight names as solid, a fault of the rider and not of the level; no number of the game
 * moves"). Each maker spreads it into its own makeMind: a table, a record of the campaign and a stored ride are
 * of one rider. A mind made with no word of a switch has it off (makeMind): the scenes of the policy's tests say
 * which they ride with. keptArc is not here: it stays off as worded (the same ruling).
 * EMPTY since the lead's ruling of Dec 7, 2026, 6:39 AM MT ("A switch is on for the riders the tables are made
 * by only where the same twenty, on the rules that land, do not fall under the row with it off ... RIDES_WITH
 * empty, the switch kept and off"): on the rules of the join the twenty first rides of LA1.5 cleared 13 times
 * with bossBody off and 5 with it on (work/reports/riders_builder.md, RIDERS-BD). bossBody stays a switch of
 * the mind, off; every maker still spreads this object, whatever it holds. To put it on again: `{ bossBody:
 * true }`, in a round that stores the rides anew.
 */
export const RIDES_WITH = {} as const satisfies Partial<MindOptions>;

export function makeMind(options: MindOptions): Mind {
  return {
    senses: sensesOf(options.data),
    score: options.score,
    recipes: options.recipes,
    stream: new Stream(options.seed, SKILL_STREAM),
    ownDraws: !options.modelWay,
    lord: options.lord,
    marks: new Map(),
    shown: new Map(),
    bodies: new Map(),
    tally: { contact: { met: 0, reacted: 0 }, tell: { met: 0, reacted: 0 }, boss: { met: 0, reacted: 0 } },
    steer: { x: 0, y: 0 },
    round: 1,
    strikeOf: strikes(options.data),
    holds: options.holds ?? null,
    laneClock: options.laneClock ?? false,
    laneDread: options.laneDread ?? false,
    keptArc: options.keptArc ?? false,
    aimArc: options.aimArc ?? false,
    bossBody: options.bossBody ?? false,
    rulesReach: options.rulesReach ?? false,
    keepsWhen: options.keepsWhen ?? false,
    breaksAway: options.breaksAway ?? false,
    ridesAlong: options.ridesAlong ?? false,
    takesStand: options.takesStand ?? false,
    chases: options.chases ?? false,
    whenOf: (state) => (keepsNow(state) ? whenKept(state, options.data) : null),
  };
}

/** The body of the fight that stands, once it stands and till it is gone; undefined in the warning and with no fight. */
function fightBody(state: State): Enemy | undefined {
  const fight = state.boss;
  return fight && fight.enemyId >= 0 ? state.enemies.find((e) => e.id === fight.enemyId && !e.gone) : undefined;
}

/**
 * The When a rider keeps who would meet a giant's added attack (the switch Mind.keepsWhen), in the fight that
 * stands: which giant the fight's row of the level names (src/sim/boss/kit.ts, giantOf, as the boss module
 * reads it at the warning) and the When of that giant's added attack from the rules' kit of the land (kitOf):
 * the Pounce Chain's of the Giant Pack Flanker (card G2, game-plan/ENEMIES-bosses.md l.637, "the rider is 2 to
 * 6 L away") and the Wall Breaker's of the Giant Charger (card G3, l.647, "the rider is 3 L or more away"),
 * each read by name and none typed. Null with no fight, before its body stands, in a fight that is no giant's,
 * and for a giant whose added attack has no near end: the Warcry Rally is played at any range (card G1, l.627)
 * and the Bulwark Slam's When is "within 4 L" (card G4, l.658), where he stands as he is.
 */
export function whenKept(state: State, data: SimData): KeptWhen | null {
  const fight = state.boss;
  if (!fight || fight.enemyId < 0) return null;
  const row = data.level(state.meta.start.level).fights[fight.fight]?.row;
  const giant = row ? giantOf(row) : null;
  if (giant === null) return null;
  const kit = kitOf(data, state.meta.level.land).giant;
  if (giant === 'Pack Flanker') return { fromL: kit.pounce.fromL, toL: kit.pounce.toL };
  if (giant === 'Charger') return { fromL: kit.wallbreaker.fromL, toL: null };
  return null;
}

/**
 * Whether a rider who keeps a giant's When (the switch Mind.keepsWhen) keeps it on this step: between two moves
 * of the giant, which is its recovery and its rest while it does not stand open, and in the slot of its added
 * attack while it walks up to him (the far side of the When, the manager's addendum 011: it tries on every
 * tick). The phase and the move are read from the fight's bag as the boss module writes them
 * (src/sim/boss/index.ts, BossPhase; the move by its name there). The rules try the added attack on the first
 * tick of the loop's last place, which is the tick the rest before it ends (beginStep), so a rider inside the
 * When through every rest is inside it on that tick.
 * PICK (row O2553 of work/OWED.md says "keeps the When" and no line of the plan says through which part of a
 * fight): between two moves alone. Through a tell, a strike, a crouch, the walk up to an inherited move, the
 * entry and the opening he rides as the rider of every stored ride, from where his weapon reaches the giant.
 * Kept on every step of the fight he was inside the When at 155 of 155 last places of the loop in the rides
 * of LA6.1 and LA6.4 (five seeds, three riders), a fight of the rider none ran 554.5 s, and one ride of the
 * thirty reached no end (LA6.4, expected, seed 2: 288,000 steps, the wave clock held at 210 s, the first
 * giant's fight; MEASURED Dec 10, 2026, work/reports/riders_builder.md, RIDERS-BP). To undo: give true
 * wherever whenKept gives a When.
 */
export function keepsNow(state: State): boolean {
  const fight = state.boss;
  if (!fight || fight.enemyId < 0) return false;
  const own = bossOwn(fight);
  if (own.phase === 'recovery' || own.phase === 'rest') return !fight.open;
  return own.phase === 'approach' && (own.attack === 'pounce' || own.attack === 'wallbreaker');
}

/** How far outside a When a distance from the giant's middle lies, in L; 0 inside it and at its ends. */
export function outsideWhen(when: KeptWhen, away: number): number {
  if (away < when.fromL) return when.fromL - away;
  return when.toL !== null && away > when.toL ? away - when.toL : 0;
}

/**
 * What a place costs that lies this far outside the When he keeps, in L (outsideWhen): nothing inside it;
 * OWN.keepShare of a mark's cost at its end, and of the rest of a mark's cost the share out / (1 + out), which
 * grows with every L and stays under the whole.
 */
export function whenCost(out: number): number {
  return out > 0 ? OWN.markCost * (OWN.keepShare + ((1 - OWN.keepShare) * out) / (1 + out)) : 0;
}

/**
 * The distance from a giant's middle he rounds it at while he keeps its When and nothing else is his goal
 * (goalOf, round the boss: nearer than this he rides straight away from it, from this distance on round it).
 * PICK (game-plan/ENEMIES-bosses.md l.637 and l.647 give each When its ends and the plan gives the rider no
 * place inside one): the middle of a When with two ends; one look ahead of his riding past the near end of a
 * When with no far end, the way he keeps off a boss's body today. To undo: another place between the ends.
 */
export function keptStand(when: KeptWhen, ahead: number): number {
  return when.toL !== null ? (when.fromL + when.toL) / 2 : when.fromL + ahead;
}

/** The reach of each weapon by rank, read once from the data: the setting w_<weapon>_radius_L where the plan has one. */
function strikes(data: SimData): (weapon: string) => readonly number[] {
  const known = new Map<string, readonly number[]>();
  return (weapon) => {
    let list = known.get(weapon);
    if (!list) {
      try {
        list = data.numbers(`w_${weapon}_radius_L` as SettingName);
      } catch {
        list = [];
      }
      known.set(weapon, list);
    }
    return list;
  };
}

// ---------------------------------------------------------------------------------------------------
// The answers to a hand, a chest and the revive prompt

/** The model's score of one card of a hand (balance_model.py, Build.score), for the build as it stands. */
export function scoreCard(card: HandCard, state: State, mind: Mind): number {
  const s = mind.score;
  const relics = new Set(state.build.relics.map((r) => r.item));
  if (card.item === null) return 0;
  if (card.kind === 'weapon') {
    if (card.isNew) return state.build.weapons.length < s.newWeaponUntil ? s.newWeaponEarly : s.newWeaponLate;
    // The rank the weapon holds now is one under the rank the card gives.
    const held = card.rank - 1;
    const recipe = mind.recipes[card.item];
    return s.weaponRankBase + held + (recipe !== undefined && relics.has(recipe) ? s.weaponRankRecipeBonus : 0);
  }
  if (card.kind === 'relic') {
    if (!card.isNew) return s.relicRank;
    const wanted = new Set(state.build.weapons.map((w) => mind.recipes[w.item]));
    return wanted.has(card.item) ? s.newRelicRecipe : s.newRelicOther;
  }
  return 0;
}

/**
 * The place of the best card: the first of the highest score, as the model's `max` takes it.
 * PICK (game-plan/model/balance_model.py l.257, Build.score, knows no rider who wants one weapon): with `holds` on,
 * the first card of that weapon comes before every score, and after it the first card of the relic of its
 * recipe, so that the weapon reaches its last rank and its evolved form as soon as the hands allow. To undo:
 * the switch off, which is how every table but the second rides.
 */
export function bestCard(hand: HandOverlay, state: State, mind: Mind): number {
  if (mind.holds !== null) {
    const wanted = [mind.holds, mind.recipes[mind.holds]];
    for (const item of wanted) {
      const at = item === undefined ? -1 : hand.cards.findIndex((card) => card.item === item);
      if (at >= 0) return at;
    }
  }
  let best = 0;
  let bestScore = -Infinity;
  hand.cards.forEach((card, i) => {
    const sc = scoreCard(card, state, mind);
    if (sc > bestScore) {
      best = i;
      bestScore = sc;
    }
  });
  return best;
}

function answerChest(chest: ChestOverlay): InputBody {
  if (chest.stage === 'choice') return { type: 'prompt', prompt: 'chestChoice', choice: chest.choices[0] ?? null };
  return { type: 'prompt', prompt: 'chestCollect' };
}

// ---------------------------------------------------------------------------------------------------
// Shapes

const dist = (ax: number, ay: number, bx: number, by: number) => hypot(ax - bx, ay - by);

/** The distance from a point to a segment. */
function toSegment(px: number, py: number, x0: number, y0: number, x1: number, y1: number): number {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len2 = dx * dx + dy * dy;
  const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / len2));
  return dist(px, py, x0 + t * dx, y0 + t * dy);
}

/** The angle between two directions, 0 to pi. */
function angleBetween(a: number, b: number): number {
  const d = Math.abs(a - b) % (2 * Math.PI);
  return d > Math.PI ? 2 * Math.PI - d : d;
}

/**
 * How far a point is from a box, in L: under zero inside it. The box is the contract's of CONTRACT 3 (types.ts,
 * BoxShape: x, y the middle; hx, hy the half length as a vector; w the half width).
 * PICK (types.ts, BoxShape, names no box of no length): a half length of zero gives the box no direction, so
 * it is read as its middle alone. To undo: one line.
 */
export function boxDistance(box: Pick<BoxShape, 'x' | 'y' | 'hx' | 'hy' | 'w'>, px: number, py: number): number {
  const half = hypot(box.hx, box.hy);
  const dx = px - box.x;
  const dy = py - box.y;
  if (half === 0) return hypot(dx, dy);
  const along = Math.abs(dx * box.hx + dy * box.hy) / half - half;
  const across = Math.abs(dx * box.hy - dy * box.hx) / half - box.w;
  return hypot(Math.max(along, 0), Math.max(across, 0)) + Math.min(Math.max(along, across), 0);
}

/**
 * How far a point is from a shape, the box among them (CONTRACT 3, AnyShape), in L: under zero inside it.
 * A shape with a hole (CONTRACT 3C, HazardShape) is measured by the contract's rule of it
 * (src/sim/contract/shapes.ts, touchesHoled: a round body touches it when it touches the whole shape and does
 * not lie wholly inside the hole). A body of radius r is clear of the whole shape where the whole's distance
 * is r or more, and wholly inside the hole where it is r or more deep in it; so the distance is the larger of
 * the whole shape's and the depth in the hole, and a place in the strip is as far from harm as the strip's
 * edge. Row O1847: until the Quake laid the first hole (src/sim/boss/index.ts, quakeMark) the hole was
 * filled here, which erred toward danger only.
 * PICK (game-plan/boss-cards/LA7-gloaming-glade.md l.53 says what floor is clear and gives the rider no rule
 * of reading it): he asks of the hole's edge the same width he asks of every mark's edge. To undo: fill the
 * hole again (`wholeOf` of the contract) in this function and in threatShape.
 */
export function shapeDistance(holed: HazardShape, px: number, py: number): number {
  if (holed.kind === 'holed') return Math.max(shapeDistance(holed.of, px, py), -boxDistance(holed.hole, px, py));
  const shape = holed;
  if (shape.kind === 'box') return boxDistance(shape, px, py);
  if (shape.kind === 'circle') return dist(px, py, shape.x, shape.y) - shape.r;
  if (shape.kind === 'capsule') return toSegment(px, py, shape.x0, shape.y0, shape.x1, shape.y1) - shape.r;
  const d = dist(px, py, shape.x, shape.y);
  const radial = Math.max(shape.rInner - d, d - shape.rOuter);
  if (shape.kind === 'ring') return radial;
  const off = angleBetween(atan2(py - shape.y, px - shape.x), shape.dir) - shape.halfAngle;
  if (off <= 0) return radial;
  const side = off >= Math.PI / 2 ? d : d * sin(off);
  return radial <= 0 ? side : hypot(radial, side);
}

/**
 * The shape a hazard threatens over the look ahead. A shot (a live capsule spent by its first hit) flies on:
 * PICK (types.ts, Shape: "a shot is a capsule from where it was to where it is"): its path is that capsule
 * drawn on along its own line for the look ahead. Every other hazard threatens where it lies.
 * A lane laid as a box (the lead's mail of Dec 3, 2026, 5:27 PM MT, the readers that know a lane by
 * `kind === 'capsule'`): a box is no shot by those words of the contract, so it is given back as it lies, told or
 * live, and shapeDistance measures it (tests/bots/policy.test.ts, "takes a lane laid as a box").
 * A shape with a hole threatens as it lies, hole and all (shapeDistance): he may stand in the strip.
 */
export function threatShape(h: Hazard, senses: Senses): HazardShape {
  const s = h.shape;
  if (s.kind !== 'capsule' || !h.once || h.phase !== 'live') return s;
  const reach = senses.hz * senses.lookS;
  return { kind: 'capsule', x0: s.x0, y0: s.y0, x1: s.x1 + (s.x1 - s.x0) * reach, y1: s.y1 + (s.y1 - s.y0) * reach, r: s.r };
}

/** Whether two shapes are one: the same kind and the same numbers, a shape with a hole by its whole shape and its hole. */
function sameShape(a: HazardShape, b: HazardShape): boolean {
  if (a.kind === 'holed' || b.kind === 'holed') return a.kind === 'holed' && b.kind === 'holed' && sameShape(a.of, b.of) && sameShape(a.hole, b.hole);
  const left = a as unknown as Record<string, unknown>;
  const right = b as unknown as Record<string, unknown>;
  const keys = Object.keys(left);
  return keys.length === Object.keys(right).length && keys.every((key) => left[key] === right[key]);
}

/**
 * The lane a strike was told by, for as long as the strike is live and lies elsewhere than it was told (the
 * lead's ruling of Dec 4, 2026, 5:24 AM MT: "the rider keeps out of a lane he was shown until its hazard is
 * spent (the mark's shape as it stood in its tell, held in the rider's own memory)"). A strike that flies its
 * lane holds in the state only the bit it sweeps this step (a body that swoops down a line); the ground ahead
 * of it is as deadly as it was told, and the state no longer says so. A strike that lies where it was told has
 * no lane apart from itself: undefined. Nothing of the rules is read but the hazard's own shape and phase.
 */
function laneOf(h: Hazard, mind: Mind): HazardShape | undefined {
  const lies = h.shape;
  if (h.phase === 'tell') {
    mind.shown.set(h.id, lies);
    return undefined;
  }
  const told = mind.shown.get(h.id);
  return told !== undefined && !sameShape(told, lies) ? told : undefined;
}

// ---------------------------------------------------------------------------------------------------
// Seeing the attacks (ruling O10)

function draw(mind: Mind, kind: AttackKind | 'lord'): boolean {
  const tallyKind: AttackKind = kind === 'lord' ? 'boss' : kind;
  mind.tally[tallyKind].met++;
  const reacted = mind.ownDraws ? mind.stream.next() < mind.senses.shares[kind] : true;
  if (reacted) mind.tally[tallyKind].reacted++;
  return reacted;
}

/**
 * The seconds of free riding left to him: after a hit that landed, for as long as that hit's safety runs, no
 * body slows or turns him (BALANCE-feel.md l.251). PICK (the contract names no field for it): the rider module keeps the tick it ends at in its own bag
 * as `graceUntil` and names it for the riders (agent B's mail of Dec 2, 2026, 8:22 PM MT: "the same fact
 * without my function: state.clock.tick < state.rider.own.graceUntil"). On rules that keep no such tick he
 * has no grace and rides as before.
 */
export function graceLeftS(state: State, senses: Senses): number {
  const until = state.rider.own['graceUntil'];
  return typeof until === 'number' && until > state.clock.tick ? (until - state.clock.tick) / senses.hz : 0;
}

/** The gap between the rider and a body, in L: under zero when they overlap. */
function gapTo(e: Enemy, px: number, py: number, senses: Senses): number {
  return dist(px, py, e.pos.x, e.pos.y) - e.radius - senses.bodyR;
}

/** How fast a body moves, in L a second, read from its last two places. */
interface Seen {
  /** The marks and shots he steers by, as the shapes they threaten. */
  shapes: HazardShape[];
  /** For each of `shapes`, in its order: the ticks its hazard hurts between, as the rules tell them (Hazard.liveAt, Hazard.endAt; a live one from this tick). */
  clocks: { from: number; to: number }[];
  /** The bodies he steers by: where each is, and how far it moves in a second. */
  bodies: { x: number; y: number; vx: number; vy: number; r: number }[];
  /** Every body in sight that can be struck, where it will be after the look ahead: what he rides to fight. */
  foes: { x: number; y: number; r: number; elite: boolean }[];
}

/** Meet this tick's attacks: draw once for each new one, and gather what the rider steers by. */
export function see(state: State, mind: Mind): Seen {
  const senses = mind.senses;
  const rider = state.rider.pos;
  const mine = { x: (rider.x - state.rider.prev.x) * senses.hz, y: (rider.y - state.rider.prev.y) * senses.hz };
  const tick = state.clock.tick;
  const shapes: HazardShape[] = [];
  const margin = senses.hurtR + senses.bodyR;
  const live = new Set<number>();
  const things = new Set<number>();
  const clocks: Seen['clocks'] = [];
  const met: { thing: number; shape: HazardShape; lane: HazardShape | undefined; clock: Seen['clocks'][number] }[] = [];
  for (const h of state.hazards) {
    if (h.phase === 'spent') continue;
    // A hazard that carries an effect never hurts (src/sim/contract/types.ts, Hazard.effect: "step 10 skips
    // it, and it is no danger mark"): a mark on the ground, a patch that slows, and with contract 3B a wall
    // that stands (game-plan/ENEMIES-behaviours.md l.562, l.564: nothing in its tell, terrain while it stands).
    // It is no attack met and nothing he flees. PICK (game-plan/ENEMIES-behaviours.md l.542 gives the patch
    // that slows no word for the riders): he rides through it as through open ground. To undo: a cost of its
    // own in steerOf. PICK (game-plan/ENEMIES-behaviours.md l.564 says the wall is solid and not how a rider
    // reads it): he reads a wall as he reads every solid, from solidsOf(state) (bots/solids.ts), and from
    // nothing else; a wall the rules keep out of that list he meets as the rules stop him. To undo: add the
    // hazard's shape to the solids he steers round, here.
    if (h.effect !== undefined) continue;
    live.add(h.id);
    // One drawn thing is one attack met (ruling O10: one draw for each attack met). A thing the rules lay as
    // several hazards (src/sim/contract/types.ts, Hazard.pieceOf: a bolt bent into pieces) gets ONE draw, kept
    // under the thing (thingOf: the id of its first piece, which may be over and out of the list while the
    // rest stand), when he first comes within his own width of any piece of it; then every piece of it is
    // steered by, or none is. A hazard that says no thing is a thing of one piece: its draw is kept under its
    // own id, as it was. PICK (game-plan/boss-cards/LA7-gloaming-glade.md l.76, "Three curved Bolt lines",
    // counts the bolts and does not say how a rider meets one laid in pieces): the pieces of a thing he did
    // not come near stay unread until he nears one; a drawn thing is never half read. To undo: keep the draw
    // under `h.id` here and steer by `h` alone below.
    const thing = thingOf(h);
    things.add(thing);
    const shape = threatShape(h, senses);
    const lane = laneOf(h, mind);
    met.push({ thing, shape, lane, clock: { from: h.phase === 'tell' ? h.liveAt : tick, to: h.endAt } });
    if (mind.marks.get(thing) === undefined) {
      // PICK (ruling O10, "an attack that would land", gives no test): the attack would land when the rider
      // stands in it, or within his own width of it.
      // PICK (the lead's ruling of Dec 4, 2026, 5:24 AM MT, on the lane he was shown, does not say when a
      // strike he first comes near while it flies is met): its lane counts as the strike does, so he draws for
      // it when he comes within his own width of the lane. To undo: measure `shape` alone here.
      const near = lane === undefined ? shapeDistance(shape, rider.x, rider.y) : Math.min(shapeDistance(shape, rider.x, rider.y), shapeDistance(lane, rider.x, rider.y));
      if (near >= margin) continue;
      mind.marks.set(thing, draw(mind, h.owner === 'boss' ? (mind.lord && state.boss?.last ? 'lord' : 'boss') : 'tell'));
    }
  }
  // What he steers by, in the list's order: every piece of a thing he reacted to, whichever piece he drew at.
  for (const piece of met) {
    if (!mind.marks.get(piece.thing)) continue;
    shapes.push(piece.shape);
    clocks.push(piece.clock);
    if (piece.lane !== undefined) {
      shapes.push(piece.lane);
      clocks.push(piece.clock);
    }
  }
  for (const id of mind.marks.keys()) if (!things.has(id)) mind.marks.delete(id);
  for (const id of mind.shown.keys()) if (!live.has(id)) mind.shown.delete(id);

  const bodies: Seen['bodies'] = [];
  const foes: Seen['foes'] = [];
  const sight = Math.min(state.view.w, state.view.h) / 2;
  const alive = new Set<number>();
  for (const e of state.enemies) {
    if (e.gone) continue;
    const gap = gapTo(e, rider.x, rider.y, senses);
    if (gap > sight) continue;
    const ahead = { x: e.pos.x + (e.pos.x - e.prev.x) * senses.hz * senses.lookS, y: e.pos.y + (e.pos.y - e.prev.y) * senses.hz * senses.lookS, r: e.radius, elite: e.hpClass === ELITE_CLASS };
    foes.push(ahead);
    if (!e.contact) continue;
    alive.add(e.id);
    const vx = (e.pos.x - e.prev.x) * senses.hz;
    const vy = (e.pos.y - e.prev.y) * senses.hz;
    // It would touch within the look ahead, each holding the course it rides now: the nearest the two come.
    const rx = e.pos.x - rider.x;
    const ry = e.pos.y - rider.y;
    const wx = vx - mine.x;
    const wy = vy - mine.y;
    const w2 = wx * wx + wy * wy;
    const at = w2 > 0 ? Math.min(senses.lookS, Math.max(0, -(rx * wx + ry * wy) / w2)) : 0;
    const touching = hypot(rx + wx * at, ry + wy * at) < e.radius + senses.hurtR;
    let memory = mind.bodies.get(e.id);
    if (memory && !touching) {
      mind.bodies.delete(e.id);
      memory = undefined;
    }
    if (touching && (!memory || (!memory.reacted && tick >= memory.until))) {
      memory = { reacted: draw(mind, 'contact'), until: tick + senses.contactTicks };
      mind.bodies.set(e.id, memory);
    }
    if (memory && !memory.reacted) continue;
    bodies.push({ x: e.pos.x, y: e.pos.y, vx, vy, r: e.radius });
  }
  for (const id of mind.bodies.keys()) if (!alive.has(id)) mind.bodies.delete(id);
  return { shapes, clocks, bodies, foes };
}

// ---------------------------------------------------------------------------------------------------
// Steering

/**
 * Whether his look ahead can come to a thing lying at `v` that is taken at `at` L: always with no ring locked;
 * inside a locked ring, when the thing lies no nearer the line the wall holds him at than one look ahead less
 * that reach. He judges a heading by the place one look ahead on, and a place past the wall is charged
 * (placeCost): a thing nearer the wall than that, or past it, is taken from no place a heading is judged by.
 */
export function inReach(state: State, senses: Senses, v: Vec, at: number): boolean {
  const ring = state.boss?.ring;
  if (!ring || !ring.locked) return true;
  const ahead = state.build.derived.mountSpeed * senses.lookS;
  return dist(v.x, v.y, ring.x, ring.y) < ring.r - senses.bodyR - Math.max(0, ahead - at);
}

/**
 * The pickups that are things to take for him now: all that lie, but a food while he misses no health.
 *
 * RULED (row O3326; the lead's rb33 of Dec 12, 2026, 2:42 AM MT): "a food that the rules leave lying is no
 * goal to a knight who misses no health; he rides on to his next goal, and the food is a goal again when he
 * misses health." The rule of the field is row O1949 (src/sim/field/index.ts, usePickup; the plan's line is
 * game-plan/GAME-PLAN-systems.md l.132, "Pickups stay on the ground until taken; they never time out, so a
 * heal can be saved for later"): a Roast Haunch in the touch of a knight whom the heal gives nothing is not
 * taken. With it as his goal till he touched it he rode to it and stood by it, in the touch no goal and a
 * step out of the touch his goal again, for whole fights (MEASURED by the lords' builder on the cut 13e37adf:
 * LA5.3 and LA5.7, rides 0 and 1, at 160 of 160, 0.28 to 0.48 L off it, the sled not chased).
 * PICK (the lead left the reading to the rider: "his health against its top, or the rules own heal"): his
 * health against its top, state.rider.hp under state.rider.maxHp. It is where the rules' own heal gives back
 * more than nothing to a living knight (src/sim/rider/index.ts, heal: the lesser of the amount and what he
 * misses), read from the state alone and with no call into the rules. Both the goal (goalOf) and the pull of
 * what lies near a heading (steerOf) read this one list, so a haunch left lying draws him nowhere.
 * To undo: give back `state.field.pickups`.
 */
export function pickupsToTake(state: State): State['field']['pickups'] {
  if (state.rider.hp < state.rider.maxHp) return state.field.pickups;
  return state.field.pickups.filter((t) => t.kind !== PICKUP.food);
}

/** Where the rider wants to go when nothing threatens: a chest, then what lies in sight, then round the boss, then the nearest body. Null: nowhere. */
export function goalOf(state: State, mind: Mind, strike = 0, told?: { stand: boolean }): Vec | null {
  const p = state.rider.pos;
  const nearest = <T extends { pos: Vec }>(things: readonly T[]): T | null => {
    let best: T | null = null;
    let bestD = Infinity;
    for (const t of things) {
      const d = dist(p.x, p.y, t.pos.x, t.pos.y);
      if (d < bestD) {
        best = t;
        bestD = d;
      }
    }
    return best;
  };
  const ring = state.boss?.ring;
  const reachable = (v: Vec) => !ring || !ring.locked || dist(v.x, v.y, ring.x, ring.y) < ring.r - mind.senses.bodyR;
  // THE RIDER WHO CHASES (the switch Mind.chases, off in every stored, judged and table ride; row O2179 of
  // work/OWED.md): in a locked ring whose fight holds an escape clock the boss's body is his first goal.
  // PICK (the plan gives the test rider no order of goals; game-plan/ENEMIES-bosses.md l.541, the Runner
  // "runs at Run, always away from the rider ... The knight at full speed is faster than its Run, so a
  // straight chase gains on it", and l.542, `runner.escape_s`): he rides at a boss that can
  // leave before every other goal, a chest and what lies loose among them: for the point on his own side of
  // its body that his weapon's reach covers by the share he stands off an elite at (OWN.eliteStand), or a
  // body of his own off its body's edge where he holds no reach. A point past the locked ring's wall is taken
  // on the body's side toward the ring's middle, as the way round a boss is below. It is no stand told to
  // steerOf (the switch Mind.takesStand does not judge it) and the When kept (Mind.keepsWhen) is not asked:
  // a boss that leaves is no giant. To undo: the switch off, or this block out; `chases` is then a word with
  // no effect.
  if (mind.chases && state.boss && state.boss.escapeLeft !== undefined && ring && ring.locked) {
    const body = fightBody(state);
    if (body) {
      const stand = body.radius + (strike > 0 ? strike * OWN.eliteStand : mind.senses.bodyR);
      const d = dist(p.x, p.y, body.pos.x, body.pos.y);
      const to = d > 0 ? { x: body.pos.x + ((p.x - body.pos.x) / d) * stand, y: body.pos.y + ((p.y - body.pos.y) / d) * stand } : { x: body.pos.x, y: body.pos.y };
      if (reachable(to)) return to;
      const m = dist(body.pos.x, body.pos.y, ring.x, ring.y);
      const inside = m > 0 ? { x: body.pos.x + ((ring.x - body.pos.x) / m) * stand, y: body.pos.y + ((ring.y - body.pos.y) / m) * stand } : to;
      return reachable(inside) ? inside : to;
    }
  }
  // THE WHEN KEPT (the switch Mind.keepsWhen, off in every stored, judged and table ride; row O2553 of
  // work/OWED.md): in the fight of a giant whose added attack's When has a near end (whenKept) a thing is his
  // goal only where a place inside that When takes it, and he rounds the giant at a distance inside the When
  // (keptStand); between two moves of the giant alone (keepsNow).
  // PICK (the plan gives the rider no order of goals; the When's ends are game-plan/ENEMIES-bosses.md l.637
  // and l.647): a thing that only a place outside the When takes is no goal while the giant stands, as a thing
  // past a locked ring's wall is none (inReach): with it as his goal he would stand at the When's edge before
  // it, where the giant's next step puts him outside. It waits till the giant has moved or fallen. To undo:
  // `inWhen` always true.
  const when = mind.keepsWhen ? mind.whenOf(state) : null;
  const giant = when ? fightBody(state) : undefined;
  const inWhen = (v: Vec, at: number): boolean => {
    if (!when || !giant) return true;
    const away = dist(v.x, v.y, giant.pos.x, giant.pos.y);
    return away + at > when.fromL && (when.toL === null || away - at < when.toL);
  };
  // PICK (no order of goals in the plan; the ring's wall is game-plan/ENEMIES-bosses.md l.78): a chest is opened at the touch as a food is taken (src/sim/field/, one touch for both), and inside a
  // locked ring it is his goal only where his look ahead can come to it, as a loose thing is below (inReach):
  // a chest nearer the wall than a look ahead less the touch held him beside it for a whole fight (the weapons'
  // helper's measure, work/reports/weapons_helper.md: LA6.7 seed 0, a chest 8.41 L from the middle of a 9 L
  // ring, he stood 0.98 L from it on 1,747 ticks while the Runner rode off). It waits till the ring opens.
  // To undo: `inReach(...)` back to `reachable(c.pos)`.
  const chest = nearest(state.field.chests.filter((c) => !c.opened && !c.touched && inReach(state, mind.senses, c.pos, mind.senses.touchR) && inWhen(c.pos, mind.senses.touchR)));
  if (chest) return chest.pos;
  const sight = Math.max(state.view.w, state.view.h) / 2;
  // PICK (the plan gives the rider no order of goals): an elite in sight is fought when nothing free is there to gather: its fall drops the chest (the first comes at 1:30).
  // He stands off its body by a share of his weapon's reach, on the side he is on.
  const elite = OWN.eliteWeight > 0 && strike > 0
    ? nearest(state.enemies.filter((e) => !e.gone && e.hpClass === ELITE_CLASS && dist(p.x, p.y, e.pos.x, e.pos.y) < sight && reachable(e.pos) && inWhen(e.pos, 0)))
    : null;
  const fightElite = (): Vec | null => {
    if (!elite) return null;
    const d = dist(p.x, p.y, elite.pos.x, elite.pos.y);
    const stand = elite.radius + strike * OWN.eliteStand;
    const ux = d > 0 ? (p.x - elite.pos.x) / d : 1;
    const uy = d > 0 ? (p.y - elite.pos.y) / d : 0;
    // Told to the one who asks (steerOf, the switch Mind.takesStand): the goal given is this stand. Every
    // caller below gives the stand back as the goal where it is one.
    if (told) told.stand = true;
    return { x: elite.pos.x + ux * stand, y: elite.pos.y + uy * stand };
  };
  const reach = state.build.derived.pickupRadius;
  // A gem and gold fly to him from his pickup radius; a food, a horn, a keg and a phial are taken only at the
  // touch (game-plan/BALANCE-build.md l.118, "Non-gold, non-gem items use the 0.40 L `pickup_collect_radius_L`
  // ... rather than Lodestone pickup radius"): each is his goal until he is that near it, but a food that the
  // rules leave lying for a knight who misses no health (pickupsToTake, row O3326).
  const touch = mind.senses.touchR;
  // PICK (no order of goals in the plan; the ring's wall is game-plan/ENEMIES-bosses.md l.78): inside a locked ring a thing is his goal only where he can come to it. He judges a heading by
  // the place one look ahead on (steerOf), and a place past the ring's wall is charged (placeCost): a thing
  // nearer the wall than that look ahead less the reach it is taken at has no heading that wins, and with it
  // as his goal he stood beside it for the whole fight (LA4.9, seed 8: a horn 0.21 L inside the wall held him
  // 9 L off a Warlord that hangs back, to the guard of bots/play.ts). Such a thing waits till the ring opens;
  // with nothing else loose he rides round the boss. To undo: `takeable` back to `reachable(v)`.
  const takeable = (v: Vec, at: number) => inReach(state, mind.senses, v, at) && inWhen(v, at);
  const lying = [
    ...pickupsToTake(state).map((t) => ({ pos: t.pos, d: dist(p.x, p.y, t.pos.x, t.pos.y), at: touch })),
    ...[...state.field.gems, ...state.field.coins].map((t) => ({ pos: t.pos, d: dist(p.x, p.y, t.pos.x, t.pos.y), at: reach })),
  ]
    .filter((t) => t.d > t.at && takeable(t.pos, t.at))
    .sort((a, b) => a.d - b.d);
  const loose = lying.filter((t) => t.d < sight);
  // PICK (no order of goals in the plan): nothing in sight, and things lie where he left them: he rides back to the nearest. (The ground holds no
  // more than gem_merge_over gems; past it a kill's XP joins a gem already lying, however far: a rider who
  // rides on from what he left is given nothing near him any more.)
  if (loose.length === 0 && lying.length > 0 && OWN.rideBack > 0) return lying[0]!.pos;
  if (loose.length > 0) {
    // He rides for the nearest thing that no body stands over (within one look ahead of it); a thing under a
    // crowd waits till the crowd has moved or fallen. When every thing in sight lies under bodies, the nearest.
    const clear = state.build.derived.mountSpeed * mind.senses.lookS;
    const near = state.enemies.filter((e) => !e.gone && e.contact && dist(p.x, p.y, e.pos.x, e.pos.y) < sight + clear);
    const free = loose.find((t) => near.every((e) => dist(t.pos.x, t.pos.y, e.pos.x, e.pos.y) - e.radius > clear));
    if (free) return free.pos;
    const fight = fightElite();
    if (fight) return fight;
    if (OWN.roundTheCrowd <= 0 || near.length === 0) return loose[0]!.pos;
    // PICK (no order of goals in the plan): every thing in sight lies under the crowd: he rides round the crowd, always the same way, a part of a
    // turn on at the distance he is at, so that the crowd follows him off what it stands over.
    let cx = 0;
    let cy = 0;
    for (const e of near) {
      cx += e.pos.x;
      cy += e.pos.y;
    }
    cx /= near.length;
    cy /= near.length;
    const d = Math.max(dist(p.x, p.y, cx, cy), clear * OWN.roundTheCrowd);
    const on = atan2(p.y - cy, p.x - cx) + Math.PI / 4;
    const to = { x: cx + cos(on) * d, y: cy + sin(on) * d };
    return reachable(to) ? to : loose[0]!.pos;
  }
  const fight = fightElite();
  if (fight) return fight;
  const boss = state.boss && state.boss.enemyId >= 0 ? state.enemies.find((e) => e.id === state.boss!.enemyId && !e.gone) : undefined;
  if (boss) {
    // Round the boss: a point a quarter turn on, on the circle one look ahead outside its body.
    const away = atan2(p.y - boss.pos.y, p.x - boss.pos.x);
    // With a When kept (the switch Mind.keepsWhen): the circle at the distance kept (keptStand).
    const ahead = state.build.derived.mountSpeed * mind.senses.lookS;
    const stand = when ? keptStand(when, ahead) : boss.radius + mind.senses.bodyR + ahead;
    if (when) {
      // PICK (the plan gives the rider no way round a boss): nearer the giant than the distance kept he rides
      // straight away from it, for the point one look ahead on or the point at the distance kept, whichever
      // lies farther; from the distance kept on, and where the ring's wall cuts that point off, he rounds the
      // giant as below. The point a quarter turn on alone drew him along the giant's side: round a giant that
      // stands he rode nearer than the point's distance by the quarter turn's share, and a giant that walked
      // at him kept beside him the whole way round. To undo: this block out.
      const d = dist(p.x, p.y, boss.pos.x, boss.pos.y);
      const far = Math.max(stand, d + ahead);
      const out = { x: boss.pos.x + cos(away) * far, y: boss.pos.y + sin(away) * far };
      if (d < stand && reachable(out)) return out;
    }
    const at = (way: 1 | -1): Vec => {
      const on = away + (way * Math.PI) / 4;
      return { x: boss.pos.x + cos(on) * stand, y: boss.pos.y + sin(on) * stand };
    };
    const to = at(mind.round);
    if (reachable(to)) return to;
    // PICK (the plan gives the rider no way round a boss; the ring's wall is game-plan/ENEMIES-bosses.md l.78): the point a quarter turn on lies past the locked ring's wall (a boss that stands at the wall, a Runner
    // that rides along it): he turns and rides round the other way, and keeps that way till its point lies past
    // the wall in turn; where both do, he rides for the boss's side toward the ring's middle. With the point past
    // the wall as his goal every heading at it was charged (placeCost) and he stood where he was, a body's width
    // from the boss, till its next strike (LA7.7, seed 2, the third fight, on an older main: 376 ticks on one
    // place, 0.96 to 1.27 L from the Briar Boggart, four of the five strikes that landed taken in such a stand
    // or just after it; the Runners' fights of the seventh levels: a place past the wall held 42 to 195 ticks;
    // work/reports/riders_builder.md).
    // To undo: `return to` alone, and `round` never turned.
    const back = at(mind.round === 1 ? -1 : 1);
    if (reachable(back)) {
      mind.round = mind.round === 1 ? -1 : 1;
      return back;
    }
    const d = dist(boss.pos.x, boss.pos.y, ring!.x, ring!.y);
    const inside = d > 0 ? { x: boss.pos.x + ((ring!.x - boss.pos.x) / d) * stand, y: boss.pos.y + ((ring!.y - boss.pos.y) / d) * stand } : to;
    return reachable(inside) ? inside : to;
  }
  // PICK (no order of goals in the plan; the goal of last resort): nothing to gather: he rides to the fight, at the nearest body in sight.
  const near = Math.min(state.view.w, state.view.h) / 2;
  const foe = nearest(state.enemies.filter((e) => !e.gone && dist(p.x, p.y, e.pos.x, e.pos.y) < near && reachable(e.pos)));
  return foe ? foe.pos : null;
}

/**
 * The least gap in L between him and a body over the look ahead, he riding straight from a place to another
 * and the body holding the course it rides now: the nearest the two come, wherever on the way it falls (under
 * zero where they overlap). It is the reckoning see() makes for a touch, on the way to a place.
 *
 * The stretch read runs from his next thought (1 / OWN.thinksPerS: till then he holds the heading he chose, and
 * a body that is near him now is near him on every heading) to the end of the look ahead. While his grace runs
 * no body holds him and none can hurt him: the stretch then begins where the grace is over, and the place at
 * the end of the look ahead counts whatever the grace is.
 *
 * PICK (the plan gives the rider no rule for a body on his way; game-plan/BALANCE.md l.45 is the share it is
 * measured by): the nearest pass itself. Till this rule a body was read at OWN.pathSamples places of the way
 * alone, the first of them 7.5 ticks on, and a body whose course crossed his own before it was charged as one
 * that passes him by: the bare rider of LA1.1, seed 3, turned into a hound that way at tick 12,117 of the ride
 * stored then and died of its touch (work/reports/riders_builder.md, RIDERS-AG). Every read place lies in
 * the stretch, so no body is charged less than it was. To undo: the least of the gaps at the moments
 * `(i / OWN.pathSamples) * senses.lookS`, i from 1, those before `graceS` left out but the last.
 */
export function bodyGap(from: Vec, to: Vec, b: Seen['bodies'][number], senses: Senses, graceS: number): number {
  const look = senses.lookS;
  const first = Math.min(look, Math.max(1 / OWN.thinksPerS, graceS));
  // The body's place against his own, and how it moves against him, in L and L a second.
  const rx = b.x - from.x;
  const ry = b.y - from.y;
  const wx = b.vx - (to.x - from.x) / look;
  const wy = b.vy - (to.y - from.y) / look;
  const w2 = wx * wx + wy * wy;
  const at = w2 > 0 ? Math.min(look, Math.max(first, -(rx * wx + ry * wy) / w2)) : first;
  return hypot(rx + wx * at, ry + wy * at) - b.r - senses.bodyR;
}

/**
 * Whether a body is on him where he stands: the gap between the two bodies is under the least gap he counts
 * (OWN.leastGap), the gap at which bodyGap's charge stops telling a nearer pass from a farther one.
 */
export function onHim(p: Vec, b: Seen['bodies'][number], senses: Senses): boolean {
  return hypot(b.x - p.x, b.y - p.y) - b.r - senses.bodyR < OWN.leastGap;
}

/**
 * What a body that is on him charges the place a heading takes him to in one look ahead (the switch
 * Mind.breaksAway): by the gap left between the two bodies there, the body reckoned as walking at him all the
 * way at the pace it has now. A gap of OWN.leastGap or more costs what a body that near costs with the switch
 * off (one over the gap squared, times OWN.bodyWeight); under it, that charge at the least gap and as much
 * again for every L the gap falls short of it: the charge of a mark by its depth (placeCost, `whole`), on the
 * bodies' own scale. So of two headings the one that leaves him less deep under the body costs less, at any
 * depth.
 * PICK (the plan gives the rider no rule for a body that is on him; game-plan/BALANCE.md l.45 is the share
 * a touch is measured by): the body is read as walking at him, not as holding its course as bodyGap reads a
 * body that is not on him. A body that is on him follows him: charged by a gap with its course held, the
 * heading back through its middle would part the two fastest (his speed and its own add up), the body would
 * turn after him, and the heading back again would part them fastest in its turn. Read as walking at him,
 * every heading is left the same pace behind and the way straight off its middle leaves him farthest: he
 * holds it. To undo: the switch off.
 */
export function onHimCost(to: Vec, b: Seen['bodies'][number], senses: Senses): number {
  const left = hypot(b.x - to.x, b.y - to.y) - hypot(b.vx, b.vy) * senses.lookS - b.r - senses.bodyR;
  const least = Math.max(OWN.leastGap, left);
  return (OWN.bodyWeight / (least * least)) * (1 + (least - left));
}

/**
 * The cost of riding from where he is to a place after the look ahead: the marks on the way there (so that of
 * two ways out of a mark the shorter one costs less), the bodies and the locked ring at the place itself.
 */
function placeCost(x: number, y: number, seen: Seen, state: State, senses: Senses, laneClock: boolean, laneDread: boolean, rulesReach: boolean, breaksAway: boolean): number {
  let cost = 0;
  // THE RULES' REACH (the switch Mind.rulesReach, off in every stored, judged and table ride; row O1941 of
  // work/OWED.md). The rules hurt him by his hurt radius alone (game-plan/BALANCE-feel.md l.188: "used for
  // all enemy damage hits, projectiles, danger marks"); he keeps his body's radius more about a mark (margin).
  // Off, every mark within that width charges a place, and the charges add up: a pocket no mark reaches by
  // the rules, within his width of two marks, costs more than a place inside one of them, and he chooses the
  // place the rules hit him at. On, a moment of the way is charged in full by every mark that reaches it by
  // the rules and, of the marks that do not, by the one that charges it most (`near`, one sum for each
  // moment of the way): however many marks he passes between, a moment no mark reaches by the rules costs
  // less than a moment one does.
  // PICK (game-plan/BALANCE-feel.md l.188 says what the rules hurt him by, and the plan gives the rider no
  // rule of steering): the nearest mark alone, and not a share of each, since no share holds for every count
  // of marks; a place no mark reaches still costs what his width charges it for one mark, so he keeps his
  // width where he can. With laneClock or laneDread on beside it the charges are theirs, and the order of the
  // two moments holds only between marks they charge alike. To undo: the switch off.
  const near: number[] = [];
  const margin = senses.hurtR + senses.bodyR;
  const p = state.rider.pos;
  // The ticks of the whole way, and of the stretch between two places a mark is judged at: he may be inside a
  // mark for that long before and after the moment he is judged in it.
  const way = senses.lookS * senses.hz;
  const between = way / OWN.pathSamples;
  for (let s = 0; s < seen.shapes.length; s++) {
    const shape = seen.shapes[s]!;
    const clock = seen.clocks[s]!;
    for (let i = 1; i <= OWN.pathSamples; i++) {
      const t = i / OWN.pathSamples;
      const d = shapeDistance(shape, p.x + (x - p.x) * t, p.y + (y - p.y) * t);
      if (d >= margin) continue;
      const whole = (OWN.markCost * (1 + (margin - d))) / OWN.pathSamples;
      // THE CLOCK (the switch Mind.laneClock, off in every stored, judged and table ride; the lead's ruling of
      // Dec 6, 2026, 5:29 PM MT, row RIDERS-P3-2). The rules tell when a mark hurts (Hazard.liveAt, endAt): a
      // place he would be at while it hurts, or within one stretch of the way of it, costs what it costs with
      // the switch off; a place he would be at and out of before it hurts, or after it is over, keeps a share
      // of that (OWN.earlyShare). So of two read lanes he must cross one of, he crosses the one that flies
      // later, and he does not ride back over a lane as it flies. PICK (the plan gives the rider no rule of
      // steering; game-plan/ENEMIES-bosses.md l.330, "keep riding in one direction; each line lands where he
      // was, not where he is", is the card's answer to the burst): no place costs more than it did, so the
      // switch makes him no shyer of any mark, only less shy of one that cannot hurt him yet. To undo: the
      // switch off.
      // THE OTHER READING (the switch Mind.laneDread, off in every stored, judged and table ride; the lead's
      // word of Dec 6, 2026, 9:47 PM MT): the place he would be at while the mark hurts costs more than it does
      // with the switch off, and every other place what it does. PICK (the same line of the plan, which gives
      // the rider no rule of steering): how much more is the first reading's share turned over (one over
      // OWN.earlyShare), so that either switch sets a place in a mark that hurts and a place in one that does
      // not yet hurt as far apart as the other does. To undo: the switch off.
      const at = state.clock.tick + t * way;
      const safe = at < clock.from - between || at > clock.to + between;
      const charge = safe ? (laneClock ? whole * OWN.earlyShare : whole) : laneDread ? whole / OWN.earlyShare : whole;
      if (rulesReach && d >= senses.hurtR) near[i] = Math.max(near[i] ?? 0, charge);
      else cost += charge;
    }
  }
  for (const charge of near) cost += charge ?? 0;
  // A body is judged along the way too, where it will be at each moment if it holds its course: the nearest the
  // two come counts (bodyGap). While his grace runs no body holds him and none can hurt him: he rides through
  // the pack, and a body counts only from the moment the grace is over (the place at the end always counts).
  const grace = OWN.graceUse > 0 ? graceLeftS(state, senses) : 0;
  for (const b of seen.bodies) {
    // A BODY ON HIM (the switch Mind.breaksAway, off in every stored, judged and table ride; row O3749 of
    // work/OWED.md, the fault F1): charged by the gap the heading leaves him (onHimCost), not by the nearest
    // pass, which is the same for every heading while the body is on him.
    if (breaksAway && onHim(p, b, senses)) {
      cost += onHimCost({ x, y }, b, senses);
      continue;
    }
    const least = Math.max(OWN.leastGap, bodyGap(p, { x, y }, b, senses, grace));
    cost += OWN.bodyWeight / (least * least);
  }
  const ring = state.boss?.ring;
  if (ring && ring.locked) {
    const over = dist(x, y, ring.x, ring.y) - (ring.r - senses.bodyR);
    if (over > 0) cost += OWN.markCost * (1 + over);
  }
  return cost;
}

/**
 * The direction his forward weapons take on a heading of the grid, of length 1 (game-plan/GAME-PLAN-systems.md
 * l.92: "Facing is the last direction ridden; he keeps it while standing still. Forward weapons use it."):
 *  - a side the player tells (the contract's Rider.faceTold, R101; SYS l.93) stands over the ride, as in the rules;
 *  - else the heading itself, on any angle: the rider's step turns to it at once (rider_turn_instant), but
 *    under a carry (the contract's Rider.carry: the carried step reads no steering);
 *  - else (no heading: he stands, or a carry moves him) the direction the state tells, the last one he rode in
 *    (the contract's Rider.dir, written by the rider's step alone; (1, 0) at a run's start, the side the knight
 *    starts on). What is handed back is a copy: a judge that writes it moves nothing of the state.
 * Till the rider's step wrote that word he kept his own memory of the state's steering, which a stick held
 * through a carry turned and the weapons' direction did not.
 */
export function facedOn(state: State, sx: number, sy: number): Vec {
  const told = state.rider.faceTold;
  if (told !== undefined) return { x: told, y: 0 };
  const len = hypot(sx, sy);
  if (len > 0 && state.rider.carry === undefined) return { x: sx / len, y: sy / len };
  return { x: state.rider.dir.x, y: state.rider.dir.y };
}

/**
 * The side cuts of his first weapon that stand on this tick, as their shapes in the state's order: the arcs
 * (sectors) the weapon of his first slot shows as a tell or live. Not a show of one step, not a shot in flight,
 * not a round shape, no other slot's.
 */
export function keptArcs(state: State): AnyShape[] {
  return keptCuts(state).map((w) => w.shape);
}

/** The shapes of keptArcs as the weapons wrote them: each with its phase and the last tick it stands. */
function keptCuts(state: State): WeaponShape[] {
  const first = state.build.weapons[0];
  if (!first) return [];
  const cuts: WeaponShape[] = [];
  for (const w of state.shapes) {
    if (w.slot !== 0 || w.weapon !== first.item || w.show || w.flight) continue;
    if (w.phase !== 'tell' && w.phase !== 'live') continue;
    if (w.shape.kind === 'sector') cuts.push(w);
  }
  return cuts;
}

/**
 * Whether, with arcs of his first weapon standing (`cuts`, of keptCuts, not empty), the heading he chooses now
 * can be the one he holds on the step the next wind-up begins: the steps on which he aims (MindOptions.aimArc).
 * PICK (the lead's ruling of Dec 7, 2026, 5:20 AM MT, "K is your pick by how long he needs to turn a quarter";
 * game-plan/BALANCE-feel.md l.263, `rider_turn_instant`, turns him at once): K is the steps from one thought
 * of his to the next (thoughtSteps). A turn costs him no step, so all he needs is to choose: of any K steps
 * running he thinks on exactly one, and the heading of that thought is the one he holds on the step after the
 * K. A larger K would have him aim on a thought whose heading he leaves before the facing is read. To undo:
 * another count of steps for `k`.
 * PICK (the same ruling, "the next wind-up of his first weapon can begin"; the state shows no shape before its
 * wind-up and says of none which cut follows; game-plan/BALANCE-weapons.md l.124 gives the cuts their times):
 * read from the arcs that stand and from nothing the weapon keeps to itself. No tell standing and the last of
 * the live arcs on one of its last K steps (its last tick less than K ticks on): the step after it is the
 * first on which a wind-up can begin, and the heading he chooses now is the one he holds on it. A tell that
 * stands is a wind-up begun, its facing read: the next can begin only after its cut, so he aims at nothing
 * while it stands. After the last cut of an attack the next wind-up may begin later than this reads; from
 * that step on no arc stands and he counts the bodies ahead as today. To undo: `false`.
 */
function aimsNow(state: State, mind: Mind, cuts: readonly WeaponShape[]): boolean {
  const k = thoughtSteps(mind);
  let last = state.clock.tick;
  for (const w of cuts) {
    if (w.phase === 'tell') return false;
    if (w.until > last) last = w.until;
  }
  return last - state.clock.tick < k;
}

/**
 * What stops his body within one look ahead of him: the solids of the field (bots/solids.ts) that are near,
 * and, with the switch Mind.bossBody on, the body of the fight's boss after them.
 * PICK (game-plan/BALANCE-feel.md l.250 makes a giant's, a boss's and a lord's body solid to the mount, and
 * game-plan/ENEMIES-bosses.md l.128 gives the soft shove; neither gives a rider a way to reckon with one): the
 * body he takes is the ONE the fight names (state.boss.enemyId), not gone, as a round solid of its own radius:
 * of a step that would end inside it the part at its middle is lost and the part along its flank is kept, as
 * the rules take his step at its rim (src/sim/rider/index.ts, throughBodies). The rules' fuller word (which
 * bodies stand solid: a giant, a lord, no part, not the Herald of LA7 on its wide stilts; none while the
 * safety after a hit runs) is the rider module's own (src/sim/rider/stand.ts) and no word of the contract: he
 * reckons a body he could ride under on those steps as one that stops him, which costs him a way and walks him
 * into nothing. It bends where a heading takes him alone: the way to his goal (wayRound) is as it was.
 * To undo: drop the lines under `mind.bossBody` (the switch is off in every stored, judged and table ride).
 */
function stops(state: State, mind: Mind, solids: readonly Solid[], reach: number): Stop[] {
  const p = state.rider.pos;
  const near = reach + mind.senses.bodyR;
  const about: Stop[] = solids.length > 0 ? solidsWithin(solids, p.x, p.y, near) : [];
  if (mind.bossBody) {
    const fight = state.boss;
    const boss = fight && fight.enemyId >= 0 ? state.enemies.find((e) => e.id === fight.enemyId && !e.gone) : undefined;
    if (boss) {
      const shape = solidCircle(boss.pos.x, boss.pos.y, boss.radius);
      if (solidGap(shape, p.x, p.y) < near) about.push({ shape });
    }
  }
  return about;
}

/** Where a heading takes him among what stops him: one look ahead on, slid along each solid in his way (bots/solids.ts, slideTo). */
function landsAt(about: readonly Stop[], p: Vec, bodyR: number, reach: number, sx: number, sy: number): Vec {
  const x = p.x + (sx / STEER_GRID) * reach;
  const y = p.y + (sy / STEER_GRID) * reach;
  return about.length > 0 ? slideTo(about, p.x, p.y, bodyR, x - p.x, y - p.y) : { x, y };
}

/**
 * Which headings a stop slows where a free heading leads the same way farther (the switch Mind.ridesAlong, off
 * in every stored, judged and table ride; row O3749 of work/OWED.md, the fault F3): one answer for each heading
 * of `grid`, in its order. A heading is FREE where it takes him to its own straight place (within the rounding
 * of a push-out, SLIDE_FREE of bots/solids.ts) and SLOWED where what stops him leaves him short of it. A slowed
 * heading is answered true where some free heading takes him farther along the slowed heading's own slid way
 * than that way is long: the free heading rides the same way and is not held up.
 * PICK (game-plan/BALANCE-feel.md l.330 gives the knight's slide along a pillar or wall, "preserves the full
 * tangential velocity component", and the plan gives the rider no rule of steering): a slowed heading is left
 * out and not charged, since no charge holds against every pull (a goal behind him pulls by the L); a heading
 * whose slid way is no longer than that rounding is a stand and is judged as before; where no free heading
 * leads the same way (a pocket, a gap he is held in) every heading is judged as before. The slower ride is no
 * place of its own that he loses: the stand is always judged. To undo: the switch off.
 */
export function slowedBy(about: readonly Stop[], p: Vec, bodyR: number, reach: number, grid: readonly Vec[]): boolean[] {
  const ways = grid.map((h) => {
    const to = landsAt(about, p, bodyR, reach, h.x, h.y);
    const x = to.x - p.x;
    const y = to.y - p.y;
    return { x, y, len: hypot(x, y), free: hypot(x - (h.x / STEER_GRID) * reach, y - (h.y / STEER_GRID) * reach) <= SLIDE_FREE };
  });
  return ways.map((w) => !w.free && w.len > SLIDE_FREE && ways.some((f) => f.free && (f.x * w.x + f.y * w.y) / w.len > w.len));
}

/** The place he judges a heading by (steerOf): where the steering (sx, sy) of the grid takes him in one look ahead, by his own sums. */
export function ridesTo(state: State, mind: Mind, sx: number, sy: number): Vec {
  const reach = state.build.derived.mountSpeed * mind.senses.lookS;
  const solids = OWN.roundSolids > 0 ? solidsOf(state) : [];
  return landsAt(stops(state, mind, solids, reach), state.rider.pos, mind.senses.bodyR, reach, sx, sy);
}

/** The steering of this tick, on the grid of STEER_GRID. */
export function steerOf(state: State, mind: Mind): Vec {
  const senses = mind.senses;
  const seen = see(state, mind);
  const p = state.rider.pos;
  const reach = state.build.derived.mountSpeed * senses.lookS;
  // PICK (the plan gives the rider no fight rule; game-plan/GAME-PLAN-systems.md l.92, "Forward weapons use it", the facing): the reach of the weapon he started with, at its rank (w_<weapon>_radius_L): he fights where bodies are inside it before him, on the direction he faces
  // (facedOn): a body counts for a heading when it lies ahead of the place the heading takes him to, along the
  // heading. Till the forward weapons turned to the last direction ridden he counted the bodies on the SIDE he
  // faced, left or right, by the deadzone of the knight's picture (facing_flip_deadzone): a pack straight above
  // or below him was fought on no heading, and a pack behind a slanted heading was counted as fought.
  // To undo: `ahead` back to `(f.x - x) * side` with the side of the picture.
  const first = state.build.weapons[0];
  const strike = first ? (mind.strikeOf(first.item)[first.rank - 1] ?? 0) * state.build.derived.areaMult : 0;
  // PICK (game-plan/BALANCE-feel.md l.316 to l.332 says what a solid stops and gives a rider no way round one).
  // The solids of the field (bots/solids.ts): a goal behind one is ridden for by a place beside it, and a
  // heading into one takes him where the slide along it leaves him. With no solid in the state's list both
  // are what they were: the goal itself and the straight place.
  const solids = OWN.roundSolids > 0 ? solidsOf(state) : [];
  const about = stops(state, mind, solids, reach);
  const told = { stand: false };
  const wanted = goalOf(state, mind, strike, told);
  let goal = wanted;
  if (wanted && solids.length > 0) {
    const beside = wayRound(solids, p, wanted, senses.bodyR, senses.bodyR * OWN.solidClear);
    if (beside !== wanted) {
      // A place beside a solid is ridden over and not stood on: nearer than one look ahead, he aims one look
      // ahead off on the same line (a goal nearer than half a look ahead holds him where he is).
      const d = dist(p.x, p.y, beside.x, beside.y);
      goal = d >= reach || d === 0 ? beside : { x: p.x + ((beside.x - p.x) / d) * reach, y: p.y + ((beside.y - p.y) / d) * reach };
    }
  }
  const goalD = goal ? dist(p.x, p.y, goal.x, goal.y) : 0;
  // Whether the goal is a thing that lies to be taken (goalOf gives such a thing's own place).
  const taken = goal !== null && goal === wanted && [state.field.chests, state.field.pickups, state.field.gems, state.field.coins].some((list) => (list as { pos: Vec }[]).some((t) => t.pos === goal));
  // What lies loose near enough to matter to a place he can reach in the look ahead.
  const draw = state.build.derived.pickupRadius;
  // Each with the reach the rules take it at: a gem and gold at his pickup radius, a pickup at the touch
  // (game-plan/BALANCE-build.md l.118).
  // PICK (no order of goals in the plan; the ring's wall is game-plan/ENEMIES-bosses.md l.78): inside a locked ring a thing pulls a heading only where his look ahead can come to it
  // (inReach, the reading of goalOf): a thing past the wall, or nearer it than a look ahead less its reach,
  // pulls none till the ring falls. Such things pulled the heading whose place would draw them in, a step
  // on that place lay past the wall and was charged, and he rode a thought at them and a thought back for a
  // whole fight, out of his weapons' aim of a boss that hangs back (LA1.6, upright phone, seed 0: a pile of
  // gems 0.03 L and more outside the wall, a Warchief at its banner 8.84 L off, to the guard of bots/play.ts).
  // To undo: `pulls` always true.
  const pulls = (v: Vec, at: number) => inReach(state, senses, v, at);
  const loose: { x: number; y: number; at: number }[] = [];
  for (const list of [state.field.gems, state.field.coins] as { pos: Vec }[][]) {
    for (const t of list) if (dist(p.x, p.y, t.pos.x, t.pos.y) < reach + draw && pulls(t.pos, draw)) loose.push({ x: t.pos.x, y: t.pos.y, at: draw });
  }
  // A food that the rules leave lying pulls no heading (pickupsToTake, row O3326).
  const pickups = pickupsToTake(state);
  for (const t of pickups) if (dist(p.x, p.y, t.pos.x, t.pos.y) < reach + senses.touchR && pulls(t.pos, senses.touchR)) loose.push({ x: t.pos.x, y: t.pos.y, at: senses.touchR });
  // What lies farther off, as far as a pile pulls.
  const pile = draw * OWN.pileReach;
  const far: Vec[] = [];
  if (OWN.pilePull > 0) {
    for (const list of [state.field.gems, state.field.coins] as { pos: Vec }[][]) {
      for (const t of list) if (dist(p.x, p.y, t.pos.x, t.pos.y) < reach + pile && pulls(t.pos, draw)) far.push(t.pos);
    }
    for (const t of pickups) if (dist(p.x, p.y, t.pos.x, t.pos.y) < reach + pile && pulls(t.pos, senses.touchR)) far.push(t.pos);
  }
  // THE KEPT ARC (the switch Mind.keptArc, off in every stored, judged and table ride; the lead's ruling of
  // Dec 7, 2026, 4:11 AM MT): while a side cut of his first weapon stands, the bodies he fights are the ones
  // inside it, whichever way he rides, and they are counted once for every heading alike; the bodies ahead of
  // a heading are counted only on the steps no cut stands.
  // PICK (game-plan/GAME-PLAN-systems.md l.92, "Forward weapons use it", says whose facing a forward weapon
  // takes and not when a cut reads it; the state says of no shape whether its facing is kept): every arc his
  // first weapon shows as a tell or live is taken for a cut whose facing is read and kept (keptArcs). On rules
  // whose cut turns with him on every step this counts a pack he could still turn at as out of his cut. A
  // body is inside an arc where the arc reaches its rim, at the place he looks ahead to (Seen.foes).
  // To undo: `kept` always empty.
  // THE AIMED ARC (the switch Mind.aimArc, off in every stored, judged and table ride; the lead's ruling of
  // Dec 7, 2026, 5:20 AM MT, the new wording of the kept arc): the facing is read on the step a cut's wind-up
  // begins, so on the steps his choice can be the one held on that step (aimsNow) he counts the bodies ahead
  // of the heading, whether an arc stands or not; on every other step an arc stands, the kept arc as above.
  // To undo: drop `aims`.
  const cuts = (mind.keptArc || mind.aimArc) && strike > 0 ? keptCuts(state) : [];
  const aims = mind.aimArc && cuts.length > 0 && aimsNow(state, mind, cuts);
  const kept = aims ? [] : cuts.map((w) => w.shape);
  let inKept = 0;
  for (const f of kept.length > 0 ? seen.foes : []) {
    if (kept.some((arc) => shapeDistance(arc, f.x, f.y) < f.r)) inKept += OWN.fightPull * (f.elite ? OWN.eliteWeight : 1);
  }
  // THE WHEN KEPT (the switch Mind.keepsWhen, off in every stored, judged and table ride; row O2553 of
  // work/OWED.md): in the fight of a giant whose added attack's When has a near end, a place outside that When
  // is charged, and more for each L it lies outside (whenCost: from OWN.keepShare of a mark's cost toward
  // the whole of it, never the whole: he leaves the When to leave a mark, and for nothing else).
  // PICK (the manager's addendum 010, rule 6, measures a When from the giant's middle to the rider's on the
  // tick it is tried, and the plan gives the rider no rule of steering): the way a heading takes him in one
  // look ahead is judged at the places a mark is judged at (OWN.pathSamples) and charged for the one that
  // lies farthest outside, each measured from the giant as if the giant walked at it till he is there at the
  // step it has now (`walked`, for the whole look ahead): a giant walks at the rider between its moves
  // (src/sim/boss/index.ts, the walk up), so measured from where it stands now, or at the far end of the way
  // alone, a heading along its side reads inside the When and is outside it by the time he is there; he
  // rode round a giant that followed him and was never rid of it. A giant that stands is measured from where
  // it stands. To undo: `walked` = 0 and the last place alone.
  const when = mind.keepsWhen ? mind.whenOf(state) : null;
  const giant = when ? fightBody(state) : undefined;
  const walked = giant ? dist(giant.pos.x, giant.pos.y, giant.prev.x, giant.prev.y) * senses.hz * senses.lookS : 0;
  let best: Vec = { x: 0, y: 0 };
  let bestCost = Infinity;
  const judge = (sx: number, sy: number) => {
    const { x, y } = landsAt(about, p, senses.bodyR, reach, sx, sy);
    let cost = placeCost(x, y, seen, state, senses, mind.laneClock, mind.laneDread, mind.rulesReach, mind.breaksAway);
    if (when && giant) {
      let out = 0;
      for (let i = 1; i <= OWN.pathSamples; i++) {
        const t = i / OWN.pathSamples;
        out = Math.max(out, outsideWhen(when, Math.max(0, dist(p.x + (x - p.x) * t, p.y + (y - p.y) * t, giant.pos.x, giant.pos.y) - walked * t)));
      }
      cost += whenCost(out);
    }
    for (const t of loose) if (dist(x, y, t.x, t.y) < t.at) cost -= OWN.gatherPull;
    for (const t of far) {
      const d = dist(x, y, t.x, t.y);
      if (d < pile) cost -= OWN.pilePull * (1 - d / pile);
    }
    if (kept.length > 0) cost -= inKept;
    else if (strike > 0) {
      const faced = facedOn(state, sx, sy);
      for (const f of seen.foes) {
        const ahead = (f.x - x) * faced.x + (f.y - y) * faced.y;
        if (ahead > 0 && dist(x, y, f.x, f.y) < strike + f.r) cost -= OWN.fightPull * (f.elite ? OWN.eliteWeight : 1);
      }
    }
    if (goal) {
      // PICK (the plan gives the rider no rule of steering): a thing to take that lies nearer than the look ahead is judged by the place that far along the heading, not by
      // the place a whole look ahead on: judged by the far place, every heading at a goal nearer than half a
      // look ahead ended farther from it than he stood, and he stood beside a food or a horn for ever (it is
      // taken at the touch alone, game-plan/BALANCE-build.md l.118). A goal a look ahead off or farther, and a
      // goal that is no thing lying (the place beside an elite, round the boss, a body) are judged as before.
      // To undo: `near` = 1.
      // THE STAND TAKEN (the switch Mind.takesStand, off in every stored, judged and table ride; row O3749 of
      // work/OWED.md, the fault F2): the stand beside an elite (goalOf, fightElite) is judged as a thing to
      // take is, by the place that far along the heading, from one thought's ride off it on; nearer than
      // that he is at it and it is judged as before, so he stands.
      // PICK (the plan gives the rider no rule of steering and no stand beside an elite; the stand is the
      // PICK in goalOf): off, a stand nearer than half a look ahead holds him where he is, as a food did
      // (above): every heading's place lies farther from it than he stands. So the stand he chose is a
      // stretch of a look ahead across, from deep under the elite's walk to where his weapon does not
      // reach it, and he stands anywhere in it (LA2.5, seeds 1 and 2 of the stored record of Dec 12, 2026:
      // the stand his goal in 38 and 66 of the 80 thoughts before the alpha's first touch, he 1.08 from
      // its middle where the stand is 1.69, no steer at all in 34 of the 80; work/reports/riders_builder.md,
      // RIDERS-CX and RIDERS-CZ). Where the stand lies behind a solid his goal is the place beside the
      // solid (above) and this does not hold. To undo: the switch off.
      const stood = mind.takesStand && told.stand && goal === wanted && goalD >= state.build.derived.mountSpeed / OWN.thinksPerS;
      const near = (taken || stood) && goalD < reach ? goalD / reach : 1;
      // PICK (the plan gives the rider no rule of steering): the way a heading makes toward such a near thing is counted as the same share of a whole look ahead
      // (divided by `near`): the thing pulls as hard at any distance inside the look ahead as it does one
      // look ahead off. Counted in L as it was, its pull shrank as he neared it, and gems that the place one
      // look ahead the other way would draw in (gatherPull, a fixed sum a gem) outweighed it from some
      // distance on: he rode a thought at the thing and a thought back for the rest of the ride (LA6.5,
      // seed 3, on trial/tg a736b981: a phial 0.76 to 0.99 L off, three gems behind him, a boss that stood
      // far off; work/reports/riders_builder.md). To undo: drop `/ near`.
      if (near > 0) cost -= (OWN.goalPull * (goalD - dist(p.x + (x - p.x) * near, p.y + (y - p.y) * near, goal.x, goal.y))) / near;
    }
    if (sx === mind.steer.x && sy === mind.steer.y) cost -= OWN.keepHeading;
    if (cost < bestCost) {
      bestCost = cost;
      best = { x: sx, y: sy };
    }
  };
  const grid: Vec[] = [];
  for (let i = 0; i < OWN.headings; i++) {
    const a = (2 * Math.PI * i) / OWN.headings;
    // "+ 0": a rounded -0 is given as 0, as the replay file writes it.
    grid.push({ x: Math.round(cos(a) * STEER_GRID) + 0, y: Math.round(sin(a) * STEER_GRID) + 0 });
  }
  // THE WAY ALONG A STOP (the switch Mind.ridesAlong, off in every stored, judged and table ride; row O3749 of
  // work/OWED.md, the fault F3): a heading that a stop slows is not judged where a free heading leads the same
  // way farther (slowedBy). Off, and with nothing that stops him near, every heading is judged, in this order.
  const slowed = mind.ridesAlong && about.length > 0 ? slowedBy(about, p, senses.bodyR, reach, grid) : null;
  judge(0, 0);
  for (let i = 0; i < grid.length; i++) if (!slowed || !slowed[i]) judge(grid[i]!.x, grid[i]!.y);
  return best;
}

// ---------------------------------------------------------------------------------------------------
// One call of step(): what the rider's device sends

/** The steps from one thought of his to the next: he chooses a heading OWN.thinksPerS times a second and holds it between. */
export function thoughtSteps(mind: Mind): number {
  return Math.max(1, Math.round(mind.senses.hz / OWN.thinksPerS));
}

/** The inputs the rider gives before one call of step(). He never opens Pause; a Pause he finds, he leaves. */
export function decide(state: State, mind: Mind): InputBody[] {
  const run = state.run;
  if (run.phase !== 'live') return [];
  if (run.pause) return [{ type: 'resume' }];
  if (run.frozen) return [];
  const overlay = run.overlay;
  if (overlay) {
    if (run.gateTick < overlay.inputFrom) return [];
    if (overlay.kind === 'hand') {
      if (overlay.banishAsk !== null) return [{ type: 'cancel' }];
      return [{ type: 'pick', position: bestCard(overlay, state, mind) }];
    }
    if (overlay.kind === 'chest') return [answerChest(overlay)];
    return [{ type: 'prompt', prompt: 'revive', rise: true }];
  }
  // He chooses a heading some times a second and holds it between.
  if (state.clock.tick % thoughtSteps(mind) !== 0) return [];
  const steer = steerOf(state, mind);
  if (steer.x === mind.steer.x && steer.y === mind.steer.y) return [];
  mind.steer = steer;
  return [{ type: 'steer', x: steer.x, y: steer.y }];
}
