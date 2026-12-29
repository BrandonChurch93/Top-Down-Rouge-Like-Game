// S6, the boss fights of Phase 1 (work/PHASE-1-MAP.md, 3.1 and 3.8): the warning, the field clearing, the
// ring, the two loops (the Giant Boar Raider and the Siege-Breaker Ogre), the openings, the helpers, damage
// to the boss, and what its death pays.
//
// The plan: game-plan/ENEMIES-bosses.md section 1 (l.51 to l.210), 2.1 the Breaker (l.243 to l.290), 3 the
// giants (l.597 to l.633); game-plan/boss-cards/LA1-borderland-keep.md (Wrong Foot, Wall Stun);
// game-plan/BALANCE.md (health l.177, payment l.363 to l.373, pile l.399, opening bonus l.1029).
// Every number is read in kit.ts; this file holds none.
import { atan2, cos, hypot, sin } from '../../core/math';
import { addEnemy, addHazard, clippedAt, enemyById, firstHit, hitGuarded, hitKindTold, hitOrigin, isHoled, moveRound, noteDeparture, placeFree, seenSpent, shapeBox, shapeHoled, solidCircle, solidGap, solidNormal, solidsOf, touchesHoled, wholeOf } from '../contract/index';
import { landMult, proseNumber, regularMovePoseRatePerS } from '../../data/index';
import type { MoveGait, SettingName } from '../../data/index';
import type { AnyShape, Barrier, BossFight, BossModule, Bounds, BoxShape, Ctx, DamageClass, DataId, Departure, Enemy, EnemyHit, EnemyHitResult, Hazard, HazardMark, HazardShape, LaidShape, LandRuleStart, PickupKind, Shape, Solid, SolidHit, SolidShape, State, Tick, ToldBlow, Vec } from '../contract/index';
import { PIECE_OF, beatsBegin, keyedMoment, kitCodeOf, kitNameOf, sayAct, sayChain, sayMarks, sayMoment, sayRuleTells } from './beats';
import type { BeatsOwn, Playing } from './beats';
import { bodyIdOf, bossHealth, giantOf, kindOf, kitOf } from './kit';
import type { AttackTimes, BossKind, Gait, GiantOf, Kit, LungeLane } from './kit';
import type { Interlude } from './beat';
import type { JsonObject } from '../contract/index';
import { laneBox, laneKept, laneTold } from './lane';
import type { Lane } from './lane';
import { entryKeyBegins, footingOf, isPart, namedOrNull } from './role';
import type { Footing, Frame, LoopOwn, Role, RoleName } from './role';
import { breakerSign } from './breaker';
import type { BreakerGaps, BreakerLee, BreakerNow, BreakerSignature } from './breaker';
import { breakerSigns, rolesOn } from './roles';
import { EMPTY_BANK_CLAPPER_KEY } from './warlord-la3';
import { OUTRIDER_FORK_KEY, showForkEntries } from './warlord-la4';
import { PLATFORM_CREW_KEY, PLATFORM_CREW_SIZE } from './warlord-la5';
import { BETWEEN_THE_STILTS_KEY } from './warlord-la7';
import { BREAK_THE_SQUARE_KEY } from './warlord-la8';
import { showGuardEntries } from './warlord';
import { runnerGateBlind, runnerGatePoints, runnerGates, runnerLeaves } from './runner';

/** The attacks of the two loops, by a code name. */
export type AttackName = 'hook' | 'warcry' | 'cutin' | 'pounce' | 'ram' | 'wallbreaker' | 'shove' | 'bulwark' | 'charge' | 'smash' | 'quake' | 'twin';

/** Where the boss stands in its loop. */
export type BossPhase =
  /** Walking in from the ring wall (LR108): no attack yet. */
  | 'entry'
  /** A giant walking up until its inherited move is in range. */
  | 'approach'
  | 'tell'
  | 'strike'
  | 'recovery'
  /** The rest between two attacks. */
  | 'rest'
  /** The opening at the end of the loop (boss_opening_s). */
  | 'opening'
  /** The Ogre's Wall Stun (breaker.wall_stun_s): open. */
  | 'wallStun'
  /** A Pounce Chain (card G2): landed from a lunge, it crouches until the next lane's tell is over. */
  | 'crouch'
  /** A Wall Breaker (card G3): the run is over and the ram is driven into the ground; the end ring hurts. */
  | 'slam'
  /** An opening the rider earned by the land's signature (breaker.ts, BreakerSeams.earned): open, in place of the rest. */
  | 'earned'
  /** The beat of the land's signature after an attack (breaker.ts, BreakerSeams.after): it stands, closed, and nothing of it hurts. */
  | 'sign'
  /** A role of the kit plays its own loop (role.ts): its phases are in its own bag, under its key. */
  | 'role';

/** The boss module's own bag of state.boss (plain data). */
export type BossOwn = {
  kind: BossKind;
  /** Which giant it is, by the regular it is made of (kit.ts, GIANTS); '' for every other kind. */
  giant: GiantOf | '';
  /** The tick of the warning at which the field clears, and whether it has. */
  clearAt: Tick;
  cleared: boolean;
  /**
   * O158: what the fight's role kept of the fight a take-up from the store ended (role.ts, `resumed`), laid
   * here where the fight is made anew, for its `begin` to read. Absent in every fight not taken up, and
   * where the role kept nothing.
   */
  kept?: JsonObject;
  /** The side of the ring the boss enters by: 1 the right, -1 the left. */
  side: number;
  phase: BossPhase;
  /** The tick the phase ends (for a giant walking up: the tick its inherited slot closes). */
  until: Tick;
  /** The tick the strike began. */
  from: Tick;
  /** The place of the attack in the loop, from 0, and the loops played through, from 0. */
  step: number;
  loop: number;
  attack: AttackName | '';
  /** The locked aim of the attack, in radians (atan2(y, x)). */
  aim: number;
  /** The id of the attack's hazard; -1 when none. */
  hazard: number;
  /** A Charge, or a run of a Twin Charge: the length of its lane and whether the lane ends in the ring wall. */
  lane: number;
  toWall: boolean;
  /** The stronger form (ENEMIES-bosses.md l.203): one added attack, slotted into the loop at a fixed place. */
  strong: boolean;
  /** A Twin Charge (card B4): the run it tells or plays, 0 the first and 1 the second. A giant's lunges: the lane of `chain` it tells or lunges along. */
  run: number;
  /**
   * A giant's lunges (the Giant Cut-in, one lane; the Pounce Chain, card G2, up to its count): the lanes told
   * so far, in order. `chainAt` is the tick the first one showed; `chainOff` is true once no further lane
   * shows (a later lane failed its check, or the last lunge landed).
   */
  chain: LungeTold[];
  chainAt: Tick;
  chainOff: boolean;
  /** A Wall Breaker (card G3): the id of the hazard of its end ring, -1 where none is laid. */
  endRing: number;
  /** A Quake Stomp: the middle of its gap, in radians, locked with the tell (the way-out check may turn it). */
  gapMid: number;
  /**
   * A Quake Stomp whose band is left unfilled in a strip (breaker.ts, BreakerSeams.shelter): the strip,
   * locked with the tell, null with none. The band is ONE hazard, `hazard`, the strip its hole (quakeHole).
   */
  lee: BreakerLee | null;
  /** Warcry Rally: the entry marks on the ring wall, locked with the tell. */
  marks: { x: number; y: number }[];
  /** Where the body faces, in radians: the locked aim of its last tell; a Breaker turns it to the rider while it rests (l.249). */
  face: number;
  /** The name of the signature whose beat or opening it stands in (phases 'sign' and 'earned'); '' at every other time. */
  sign: string;
  /**
   * True from a close in the tick's turn of the loop (shuts) to that tick's end, where the `bossOpen` false
   * is said unless the boss opened again on the tick (setOpen, shutSaid). Absent as every tick ends: no
   * stored state carries it.
   */
  shut?: true;
  /** True once the rider rose again in this fight: the loop it starts again tells plain (LR34; l.196). */
  rose: boolean;
  /**
   * The turn it keeps round a solid that stands in its walk (wayRound): 1 or -1, 0 when it keeps none; the
   * solid's id, -1 with none; and whether it has turned to that solid's other side, the first being shut.
   * The -1 is no id's sign read: a barrier of the real field has an id under zero, its first -1
   * (src/sim/field/barriers.ts, nextId). `roundOf` is asked for a solid only while `round` is not 0, and
   * `round` is set off 0 on the one line that follows the writing of the met solid's id into `roundOf`; where
   * the turn is dropped `round` is 0 again. tests/sim/boss/kept-turn.test.ts holds it: a walk past a solid of
   * id -1 is tick for tick the walk past one of an id over zero.
   */
  round: number;
  roundOf: number;
  roundTurned: boolean;
  /**
   * True while it gives ground (giveGround): from a rest laid in an attack's place (restInstead) to the tick
   * the loop's next place begins. The key is in the bag only then: a fight with no such rest carries the bag
   * it carried before.
   */
  gives?: true;
  /**
   * True while it gives ground AWAY FROM THE RIDER and not toward the ring's middle (giveGround, backsOff): a
   * giant whose lunge a solid cuts under its mark's width. The key is in the bag only from the tick such a
   * rest first finds the lane so cut to the tick the loop's next place begins, and on through an inherited
   * slot that begins with the lane still cut, until the way opens or the rider leaves the card's range (backsOn).
   */
  backs?: true;
  /**
   * THE LAST RESORT'S COUNT (giveGround, lastResort): the ticks, since its last lunge was told or its way last
   * stood open, on which it backed off from the rider and could not take its whole stride straight away from
   * him. The key is in the bag only while the count is over 0.
   */
  held?: number;
  /** The latest freeze that fell in a tell or a strike: it holds nothing (LR67). */
  unheld: Tick;
  /**
   * What the fight shows (showFight): the first tick of the phase now running, moved on with `until` by a
   * freeze that holds it, and the words it was last shown by, so that a new phase is told from the old.
   */
  since: Tick;
  shown: string;
  /** The ticks a signature added to the recovery of the attack now playing (BreakerSeams.recovering); 0 with none. */
  longer: number;
  /**
   * The open phase a signature's stun was laid over (stuns): the phase and the tick it ends, moved on with
   * `until` by a freeze that holds it. That phase goes on, or ends as itself, when the stun is over. Null
   * with none.
   */
  under: { phase: BossPhase; until: Tick } | null;
  /** What the fight has said of its marks and of the attack under way (beats.ts, the one sender of the beats). */
  beats: BeatsOwn;
  /**
   * The one spot the scene's ring and the camera's aim stand on (addendum 007, rule 6): through the warning
   * it glides to where the ring would lock, after the lock to the locked centre (glideRing). The rules' ring
   * is fight.ring. ringShown is the spot of this tick, for the scene. ringShownOff is what the camera reads:
   * it runs before this module in a tick, so it is handed the offset of its next tick, from the knight's
   * place of that tick while the ring is not locked and from the locked centre after; its aim of a tick is
   * then ringShown of that tick to the last bit. It is nothing where the shown spot rests.
   */
  ringShown: { x: number; y: number };
  ringShownOff: { x: number; y: number };
  /**
   * What the latest way-out check found, null where it found none: the way out of the body where the knight
   * lay over it and the place that counted (addendum 008, rule 3). Written for the proof of its rule 6 and
   * the counts of its rule 8; no rule reads it.
   */
  way: WayOut | null;
};

/**
 * A lane of a giant's lunge, told: where the body stands at its start (its feet), its locked aim, how far
 * the body travels along it, the id of its hazard and the tick its lunge starts. The lane's mark and the
 * ground it hurts on start at the body's front edge, its hurt radius farther along the aim (lungeLane).
 */
export type LungeTold = { x: number; y: number; aim: number; travel: number; hazard: number; liveAt: Tick };

/** The bag of a fight, as this module shapes it. */
export function bossOwn(fight: BossFight): BossOwn {
  return fight.own as unknown as BossOwn;
}

/** The order of the attacks of a loop: three places; the last is followed by the opening. */
const FIRST_STEP = 0;
const LAST_STEP = 2;

const TURN = Math.PI * 2;

/** An angle brought into (-pi, pi]. */
function wrap(a: number): number {
  let r = a % TURN;
  if (r > Math.PI) r -= TURN;
  if (r <= -Math.PI) r += TURN;
  return r;
}

function dist(a: Vec, b: Vec): number {
  return hypot(a.x - b.x, a.y - b.y);
}

/** The step of length one along an angle. */
function unitOf(angle: number): Vec {
  return { x: cos(angle), y: sin(angle) };
}

function kitFor(state: State, ctx: Ctx): Kit {
  return kitOf(ctx.data, state.meta.level.land);
}

/** The attack's card numbers. */
function attackOf(kit: Kit, attack: AttackName): AttackTimes {
  switch (attack) {
    case 'hook': return kit.giant.hook;
    case 'warcry': return kit.giant.warcry;
    case 'cutin': return kit.giant.cutin;
    case 'pounce': return kit.giant.pounce;
    case 'ram': return kit.giant.ram;
    case 'wallbreaker': return kit.giant.wallbreaker;
    case 'shove': return kit.giant.shove;
    case 'bulwark': return kit.giant.bulwark;
    case 'charge': return kit.breaker.charge;
    case 'smash': return kit.breaker.smash;
    case 'quake': return kit.breaker.quake;
    case 'twin': return kit.breaker.twin;
  }
}

// ---------------------------------------------------------------------------------------------------
// The warning and the field clearing

/**
 * True when a body is on screen: its bounding box is not wholly outside the camera rectangle
 * (BALANCE-feel.md l.404, "Logical off screen", the definition the LR33 clearing uses).
 */
export function onScreen(state: State, e: Enemy): boolean {
  const v = state.view;
  return Math.abs(e.pos.x - v.x) < v.w / 2 + e.radius && Math.abs(e.pos.y - v.y) < v.h / 2 + e.radius;
}

/**
 * The field clearing (ENEMIES-bosses.md l.63 to l.72; ruling O14): every ordinary body leaves without a kill.
 * One on screen leaves its gems and its coin where it stood ('clearedOnScreen'); one off screen leaves nothing
 * ('silent'). The elites are not its to take: they withdrew through the director on the warning's first tick
 * (the module's warning; LR4), and one that is on the field at the clearing is left where it is. Then every
 * shot and every mark of the enemies that can hurt is spent (l.72).
 */
function clearField(state: State, ctx: Ctx): void {
  let left = 0;
  let removed = 0;
  // The list is read in id order and copied first: a removal may change it.
  for (const e of [...state.enemies]) {
    if (e.gone || e.owner !== 'enemies') continue;
    // Only ordinary enemies die (l.72): the elites are the director's to withdraw.
    if (e.form === 'elite' || e.form === 'namedElite') continue;
    const seen = onScreen(state, e);
    ctx.modules.enemies.remove(state, ctx, e.id, seen ? 'clearedOnScreen' : 'silent');
    if (seen) left += 1;
    removed += 1;
  }
  // The enemies' shots and harmful marks go with them (l.72: "Enemy shots and harmful ground marks still on
  // screen vanish, and marks not yet released are dropped"). A body that leaves takes its own marks with it
  // (the enemies' module); what was laid to outlive its maker (a land rule's patch, a loosed glob and its
  // pool, a live blast) and the marks of bodies that died before the clearing are spent here. A hazard that
  // can hurt is one with no `effect` (the contract's H4, H5 and 3B): a rule's rest, a patch that slows and a
  // wall to be hurt nobody and stay. The boss's own are not the field's (owner 'boss').
  // PICK (l.72 says "still on screen" and names no fate for a shot or a harmful mark off the screen at the
  // clearing): those vanish too, since the ring locks boss_warning_s after the warning's start wherever the
  // knight then is, and a patch he rode to in that time would hurt him in a field said to be clear. To
  // undo: keep one whose shape lies wholly outside the view.
  for (const h of state.hazards) if (h.owner === 'enemies' && h.phase !== 'spent' && h.effect === undefined) h.phase = 'spent';
  // PICK (src/sim/contract/events.ts l.36 names the two counts and does not say what they hold): `left` is the
  // count of bodies that left their gems and coins (on screen), `removed` every body taken off the field.
  ctx.emit({ type: 'fieldCleared', left, removed });
}

/** The warning ends: the ring locks where the rider is and the boss stands at its wall (l.60, l.78 to l.79). */
/**
 * Where the boss stands as it enters: just inside the locked ring's wall, on the side its marker showed, at
 * least boss_entry_min_L from the knight (l.79). No body is born in a solid or against one
 * (ENEMIES-behaviours.md l.29 "Skip blocked or unsafe points"; the manager's B2 of Dec 2, 2026, 10:43 PM MT):
 * the field's freePlace is handed the body's own radius and gives the nearest place that keeps that radius and
 * the field's pad from every solid. With no solid there it gives the place itself.
 * PICK (l.79 names the side and no rule for a solid that stands at the wall there): the place is tried at the
 * marker's point of the wall first, then round the wall from it, a body's radius of wall at a step, to the one
 * side and the other by turns; the first whose free place is still inside the wall and far enough from the
 * knight is taken. With none round the whole wall it stands at the marker's point. The same walk round the wall
 * serves a ring that slid at its lock (ringSpot), where the marker's point may be nearer the knight than
 * boss_entry_min_L: a wall point that far from him is always on the marker's side, the knight being
 * boss_arena_slide_keep_inside_L or more inside the wall. At a map wall he can be less than that inside
 * (addendum 007, rule 7: "the entry does not count on the 2 L"): the walk goes round the whole wall, and the
 * wall's far side from him is the radius or more away.
 */
function entryPlace(state: State, ctx: Ctx, ring: { x: number; y: number; r: number }, side: number, bodyR: number): Vec {
  const most = ring.r - bodyR;
  const first = { x: ring.x + side * most, y: ring.y };
  const least = ctx.data.number('boss_entry_min_L');
  // A field that answers no freePlace has no solid to answer for: the place asked is the place.
  const free = ctx.modules.field.freePlace ?? ((_state: State, _ctx: Ctx, p: Vec): Vec => p);
  const rider = state.rider.pos;
  const fits = (p: Vec): boolean => hypot(p.x - ring.x, p.y - ring.y) <= most + EDGE && dist(p, rider) >= least;
  const got = free(state, ctx, first, bodyR);
  if (fits(got)) return got;
  const base = atan2(0, side);
  const step = bodyR / most;
  for (let k = 1; k * step <= TURN / 2; k++) {
    for (const way of [k, -k]) {
      const a = base + way * step;
      const p = free(state, ctx, { x: ring.x + cos(a) * most, y: ring.y + sin(a) * most }, bodyR);
      if (fits(p)) return p;
    }
  }
  return first;
}

/**
 * The switch of the ring's slide off the solid props at its lock (ringSpot). On: the ring slides. Off: it locks
 * round the knight where he is, as it did, and the way-out check alone answers for a prop at its wall.
 * RULED (the manager's addendum 007, kit/addenda/007-a-ring-and-the-solids.md, rule 2, on ENEMIES-bosses.md
 * l.78, which slides the ring off "a wall or solid edge of the map" and names no prop). The switch is the
 * lever of its rule 10: the other choice is Brandon's, and false here is how his word is taken.
 */
export const RING_SLIDES_OFF_PROPS = true;

/**
 * How many props make a pocket at the wall of a ring: a prop the wall crosses, or one that stands inside with
 * its edge nearer the wall than `clear`. A prop wholly outside the wall, or inside and that far from it, makes
 * none: the slot between it and the wall is open at both ends for a knight and a place that counts.
 */
function pocketProps(solids: readonly Solid[], c: Vec, r: number, clear: number): number {
  let count = 0;
  for (const solid of solids) {
    if (solidGap(solid.shape, c.x, c.y) >= r - EDGE) continue;
    let far = 0;
    for (const end of endsOf(solid.shape)) far = Math.max(far, hypot(end.x - c.x, end.y - c.y) + end.r);
    if (far <= r - clear + EDGE) continue;
    count += 1;
  }
  return count;
}

/**
 * Where a ring locks (ENEMIES-bosses.md l.78; l.165 "every ring fits with room for the slide"; LR71: the props
 * stay). Round the knight where no prop makes a pocket at its wall there. Else it slides the shortest way to
 * the nearest spot where its wall crosses no prop and no prop stands inside nearer the wall than `clear`
 * (way_out_clear_L, l.144's width between two solids), the knight kept `keep` inside the wall
 * (boss_arena_slide_keep_inside_L). The knight is never moved.
 * How it is found: the spots a prop forbids are bounded by whole circles and whole lines (the prop grown by the
 * ring's radius, outside which the wall clears it; a circle round each of its round ends, inside which the
 * prop is whole and `clear` from the wall), and the slide's reach is one more circle round the knight. The
 * nearest spot of any piece of ground these bound is the knight's own place, the foot of his place on one of
 * them, or a point where two cross: a list of so many points and no more, each looked at once, so the search
 * ends.
 * RULED (addendum 007, rule 4; l.78 names no case of no legal spot): where no spot in the slide's reach is free
 * of pockets, the ring takes the spot of the list with the fewest such props, the nearest of those, and the
 * way-out check answers for what is left.
 * THE WALLED FIELDS (addendum 007, rule 5, on l.78 "If that spot would put the ring through a wall or solid
 * edge of the map, it slides the shortest way to the nearest legal spot"): with `ground` handed in, the map's
 * walls (state.field.bounds, contract 3, S3) bound the spots the search may take, in the rule's own order.
 *  - Kept always: the knight is not moved and his whole body is inside the ring's wall: the middle lies no
 *    farther from him than the radius less his body's.
 *  - Kept next: the ring lies whole inside the map's walls, measured at the outer edge of its band
 *    (`boss_arena_band_L`): the middle keeps the radius and the band from every wall. It gives way only where
 *    no such spot holds the knight's whole body, and then by the least that holds him: the spot that holds him
 *    nearest the ground where the ring would lie whole. No prop moves that spot.
 *  - Kept after those: the 2 L. Where a spot inside the walls gives it, rules 2 and 4 pick among those spots,
 *    as on the Open Field. Where the map wall leaves none, the ring takes, among the spots inside the walls
 *    that hold his whole body, the nearest where no prop makes a pocket; with none free of pockets, the one
 *    with the fewest such props, the nearest of those.
 * The walls are whole lines, so the list of points grows by the foot of the knight's place on each wall's
 * line for the middle and by the points where such a line crosses another edge, and the search ends as before.
 * PICK (addendum 007, rule 5, names no map narrower than a ring with its band; the plan's two walled maps
 * are wider than every ring, BALANCE-feel.md l.304 and l.306): between two walls nearer each other than the
 * ring with its band is wide, the middle is held to the line midway between them, as the field holds a thing
 * wider than its ground (src/sim/field/maps.ts, "put on the middle line").
 * A RUNNER'S RING (the manager's BUILD-57, point 1 (c), work/manager/BUILD-57.md l.10: "A RUNNER'S RING IS NOT
 * LOCKED WHERE A SOLID MAKES THE RUNNER LEAVE OUTSIDE THE DRAWN GAP OF A GATE. The ring slides as rule 2 of
 * addendum 007 slides it from a pocket (the props stay, the knight is never moved); where no spot in the
 * slide's reach is free, rule 4's way stands"): with `gates` handed in, a spot is free where no prop makes a
 * pocket and neither gate is shut (shutGates), and the ring slides the shortest way to the nearest such spot,
 * within the same reach and the same walls. The list of points grows by the edges of the ground where a gate
 * is shut: each solid grown by the Runner's body and set off from the ring's middle as the gate's own place
 * is, so the search ends as before. With no gates the answer is what it was, bit for bit.
 * PICK (BUILD-57 l.10 names rule 4's way and no order between a pocket and a shut gate): where no spot in
 * reach is free, the spot with the fewest props that make a pocket, of those the one with the fewest shut
 * gates, the nearest of those: rule 4's own count first, so that no ring takes a pocket it did not take
 * before for a gate's sake, and the knight's way out stays the first thing kept. To undo: the one comparison
 * marked below.
 * A RING WITH NO GATE TO LEAVE BY (form B of the keeper's row O2683; the lead's bb45 of Dec 10, 2026:
 * "YES ... A failing test first"; the fault is row O2653's, "the opening of a ring that unbars for a Runner
 * opens straight onto the stone wall of the level"). The roles' own choice takes the gate that is neither
 * shut nor blind where there is one (runner.ts, toGate, runnerGateBlind: no room behind the gate for the
 * Runner's whole body beyond the ring's band). Where NEITHER gate is such a one the role has nothing to
 * choose, so the lock keeps the ring from such a spot: with `gates.bandL` handed in, a spot found as above
 * that has no gate neither shut nor blind (`deadAt`) is not free, and the ring slides the shortest way to
 * the nearest spot that has one, within the same reach and the same walls. The list of points grows by the
 * edges of the ground where a gate is blind: each solid behind a gate grown by the Runner's body, set off
 * from the ring's middle as the gate's point is and as the place its whole body is beyond the band is, the
 * two lines along the gate's way that join them, and the line a map's wall is blind from.
 * RULED (the lead's bb46 of Dec 10, 2026, 3:38 PM MT: "the order of addendum 007 stands (its rule 4: the
 * fewest pockets first, a confirmed pick): a gate to leave by is not bought with a pocket more for the
 * knight"): the fewest props that make a pocket, of those the fewest shut gates, of those a spot with a
 * gate to leave by before one with none, the nearest of those. PICK (the ruling names no order between a
 * shut gate and this): a shut gate more is not taken for it either. So no ring takes a pocket or a shut
 * gate it did not take before, and a lock that has a gate to leave by today stands where it stood, bit for
 * bit: the search above is run as it was, and only where its spot has no such gate is the longer list
 * looked at. Where no spot in reach has one the ring locks as before and the fault stands there (MEASURED
 * on the floors' builder's sweep, seed 20261202: 17 of 14,612 locks of the Bridges, where a wall stands
 * behind one gate; 0 of 88,711 of the Open Fields, 335 before). To undo: hand no `bandL` (ringGates).
 */
export function ringSpot(solids: readonly Solid[], knight: Vec, r: number, clear: number, keep: number, ground: RingGround | null = null, gates: RingGates | null = null): Vec {
  // Where the middle may lie along each way for the ring to be whole inside the walls.
  const room = ground === null ? null : { x: wallRoom(ground.bounds.x0, ground.bounds.x1, r + ground.bandL), y: wallRoom(ground.bounds.y0, ground.bounds.y1, r + ground.bandL) };
  const inWalls = (p: Vec): boolean => room === null || (p.x >= room.x.lo - EDGE && p.x <= room.x.hi + EDGE && p.y >= room.y.lo - EDGE && p.y <= room.y.hi + EDGE);
  // The spot inside the walls nearest the knight: his own place where the ring round him lies whole inside.
  const first = room === null ? { x: knight.x, y: knight.y } : { x: Math.min(room.x.hi, Math.max(room.x.lo, knight.x)), y: Math.min(room.y.hi, Math.max(room.y.lo, knight.y)) };
  let nearest = dist(first, knight);
  let most = Math.max(0, r - keep);
  if (ground !== null && nearest > most + EDGE) {
    // The wall leaves no spot that keeps the 2 L: the spots that hold his whole body are looked at instead.
    most = Math.max(0, r - ground.bodyR);
    // None of those inside the walls either: the least that holds him, on the way to the nearest that is.
    if (nearest > most + EDGE) return { x: knight.x + ((first.x - knight.x) / nearest) * most, y: knight.y + ((first.y - knight.y) / nearest) * most };
  }
  let best = first;
  let fewest = pocketProps(solids, best, r, clear);
  // The props a Runner's body is held by: a map's own edge holds it by the bounds (role.ts, the walls' seam).
  const stood = gates === null ? solids : heldBy(solids);
  const footing = gates === null ? null : { ...gates.footing, solids: stood };
  const shutAt = (c: Vec): number => (gates === null || footing === null ? 0 : shutGates(gates, footing, c, r));
  let shut = shutAt(best);
  // Form B of O2683: the ground a gate is blind on, and whether a spot has no gate to leave by.
  const bandL = gates === null ? undefined : gates.bandL;
  const behind = gates === null || footing === null || bandL === undefined ? null : { ...gates.footing, solids: gates.behind === undefined ? stood : heldBy(gates.behind) };
  const deadAt = (c: Vec): number => (gates === null || footing === null || behind === null || bandL === undefined ? 0 : noGateAt(gates, footing, behind, bandL, c, r) ? 1 : 0);
  if (fewest === 0 && shut === 0 && deadAt(best) === 0) return best;
  const reach: Circle = { x: knight.x, y: knight.y, r: most };
  const edges: Edge[] = [reach];
  if (room !== null) {
    for (const x of [room.x.lo, room.x.hi]) if (Number.isFinite(x)) edges.push({ p: { x, y: knight.y }, e: { x: 0, y: 1 } });
    for (const y of [room.y.lo, room.y.hi]) if (Number.isFinite(y)) edges.push({ p: { x: knight.x, y }, e: { x: 1, y: 0 } });
  }
  for (const solid of solids) {
    edges.push(...grownEdges(solid.shape, r));
    for (const end of endsOf(solid.shape)) {
      const inner = r - clear - end.r;
      if (inner > 0) edges.push({ x: end.x, y: end.y, r: inner });
    }
  }
  if (gates !== null) {
    // Where a gate is shut by a solid: the solid grown by the Runner's body (and, where the drawn gap is
    // wider than the body, by so much less as well: the gate's edge lies between the two), set off from the
    // ring's middle against the way to the gate's own place.
    const out = r - gates.bodyR;
    const slack = gates.halfGapL - gates.bodyR;
    for (const solid of stood) {
      const grown = grownEdges(solid.shape, gates.bodyR);
      if (slack > 0 && gates.bodyR - slack > 0) grown.push(...grownEdges(solid.shape, gates.bodyR - slack));
      for (const way of GATE_WAYS) for (const edge of grown) edges.push(setOff(edge, -way.x * out, -way.y * out));
    }
  }
  const spots: Vec[] = [];
  for (let i = 0; i < edges.length; i++) {
    spots.push(...nearestOnEdge(edges[i]!, knight));
    for (let k = i + 1; k < edges.length; k++) spots.push(...edgesCross(edges[i]!, edges[k]!));
  }
  for (const spot of spots) {
    const d = dist(spot, knight);
    if (d > reach.r + EDGE || !inWalls(spot)) continue;
    const count = pocketProps(solids, spot, r, clear);
    if (count > fewest) continue;
    const closed = shutAt(spot);
    // The order of the PICK above: the pockets, then the shut gates, then the nearest.
    if (count === fewest && (closed > shut || (closed === shut && d >= nearest))) continue;
    best = { x: spot.x, y: spot.y };
    fewest = count;
    shut = closed;
    nearest = d;
  }
  // Form B of O2683: the spot found as it always was has a gate to leave by, and stands.
  if (gates === null || behind === null || bandL === undefined || deadAt(best) === 0) return best;
  // It has none: the list grows by the edges of the ground where a gate is blind, and every point of the
  // longer list is looked at in the order of the PICK: the pockets, the shut gates, a gate to leave by, the
  // nearest.
  const blind: Edge[] = [];
  const whole = gates.bodyR + bandL;
  for (const way of GATE_WAYS) {
    for (const solid of behind.solids) {
      for (const edge of grownEdges(solid.shape, gates.bodyR)) blind.push(setOff(edge, -way.x * r, -way.y * r), setOff(edge, -way.x * (r + whole), -way.y * (r + whole)));
      for (const end of endsOf(solid.shape)) {
        const side = end.r + gates.bodyR;
        for (const turn of [1, -1]) blind.push({ p: { x: end.x - way.y * side * turn, y: end.y + way.x * side * turn }, e: { x: way.x, y: way.y } });
      }
    }
    // A map's wall: the gate is blind from the line where its whole body beyond the band touches the wall.
    const b = behind.bounds;
    if (b !== null) {
      const wall = (at: number | null, inward: number, along: number, x: boolean): void => {
        if (at === null || along * inward >= 0) return;
        const line = at + inward * gates.bodyR - along * (r + whole);
        blind.push(x ? { p: { x: line, y: knight.y }, e: { x: 0, y: 1 } } : { p: { x: knight.x, y: line }, e: { x: 1, y: 0 } });
      };
      wall(b.x0, 1, way.x, true);
      wall(b.x1, -1, way.x, true);
      wall(b.y0, 1, way.y, false);
      wall(b.y1, -1, way.y, false);
    }
  }
  const more: Vec[] = [];
  for (let i = 0; i < blind.length; i++) {
    more.push(...nearestOnEdge(blind[i]!, knight));
    for (const edge of edges) more.push(...edgesCross(blind[i]!, edge));
    for (let k = i + 1; k < blind.length; k++) more.push(...edgesCross(blind[i]!, blind[k]!));
  }
  let dead = 1;
  for (const spot of [...spots, ...more]) {
    const d = dist(spot, knight);
    if (d > reach.r + EDGE || !inWalls(spot)) continue;
    const count = pocketProps(solids, spot, r, clear);
    if (count > fewest) continue;
    const closed = shutAt(spot);
    if (count === fewest && closed > shut) continue;
    const same = count === fewest && closed === shut;
    // No better by the counts, and no nearer than a spot that has a gate: not asked for its gates.
    if (same && dead === 0 && d >= nearest) continue;
    const none = deadAt(spot);
    if (same && (none > dead || (none === dead && d >= nearest))) continue;
    best = { x: spot.x, y: spot.y };
    fewest = count;
    shut = closed;
    dead = none;
    nearest = d;
  }
  return best;
}

/**
 * The ways from a ring's middle to its two gates' own places: the top of the screen is where y is least.
 * The roles' own (runner.ts, runnerGatePoints: ENEMIES-bosses.md l.540 "two gates on opposite sides, at the
 * top and the bottom of the ring (LR277)"); read here from that word at a ring of radius one about no place,
 * so nothing of it is said twice.
 */
const GATE_WAYS: readonly Vec[] = ((): Vec[] => {
  const of = runnerGatePoints({ x: 0, y: 0, r: 1 });
  return [of.top, of.bottom];
})();

/** An edge moved by a way. */
function setOff(edge: Edge, dx: number, dy: number): Edge {
  return 'r' in edge ? { x: edge.x + dx, y: edge.y + dy, r: edge.r } : { p: { x: edge.p.x + dx, y: edge.p.y + dy }, e: edge.e };
}

/**
 * How many of the two gates of a Runner's ring round `c` a solid shuts (BUILD-57, point 1 (c)): a gate is shut
 * where the Runner passes the wall there, by the roles' own word (runner.ts, runnerLeaves, the place its ride
 * for the gate is through on), with a part of its body outside the gate's drawn gap: farther from the place
 * it passes at on bare ground than half the gap less its body.
 */
function shutGates(gates: RingGates, footing: Footing, c: Vec, r: number): number {
  const ring = { x: c.x, y: c.y, r };
  let count = 0;
  const points = runnerGatePoints(ring);
  for (const gate of [points.top, points.bottom]) if (gateShut(gates, footing, ring, gate)) count += 1;
  return count;
}

/** Is one gate of a Runner's ring shut by a solid, as shutGates counts it. */
function gateShut(gates: RingGates, footing: Footing, ring: { x: number; y: number; r: number }, gate: Vec): boolean {
  const bare: Footing = { ...footing, solids: [], bounds: null };
  const open = runnerLeaves(bare, ring, gates.bodyR, gate);
  const leaves = runnerLeaves(footing, ring, gates.bodyR, gate);
  return dist(leaves, open) > gates.halfGapL - gates.bodyR + EDGE;
}

/**
 * True where a Runner's ring round `c` has no gate to leave by (form B of the keeper's row O2683): each of
 * its two gates is shut (gateShut, on `footing`) or blind by the roles' own word (runner.ts, runnerGateBlind,
 * on `behind`: the ground with the solids that stand behind a gate). The role's own order of a gate's worth
 * is its own (runner.ts, toGate); this asks only whether it has one that is neither.
 */
function noGateAt(gates: RingGates, footing: Footing, behind: Footing, bandL: number, c: Vec, r: number): boolean {
  const ring = { x: c.x, y: c.y, r };
  const points = runnerGatePoints(ring);
  for (const gate of [points.top, points.bottom]) {
    if (!gateShut(gates, footing, ring, gate) && !runnerGateBlind(behind, ring, gates.bodyR, bandL, gate)) return false;
  }
  return true;
}

/** The props a Runner's body is held by, of a list: a map's own edge holds it by the bounds (role.ts, the walls' seam). */
function heldBy(solids: readonly Solid[]): Solid[] {
  return solids.filter((s) => s.class !== 'wall' && s.class !== 'gate');
}

/**
 * THE GATES OF A RUNNER'S RING LIE LEFT AND RIGHT WHERE ITS LOCK HAS NO TOP AND NO BOTTOM GATE TO LEAVE BY
 * (the keeper's row O2683; the lead's bb59 of Dec 10, 2026, 10:39 PM MT, A WORKING PICK OF HIS, ONLY THERE:
 * "where no spot the lock may take has a top or a bottom gate to leave by without a pocket more for the
 * knight, the two gates lie left and right. Everywhere else LR277 stands to the letter, and the order of
 * bb46 stands"). One line to undo: `false` here.
 */
export const GATES_TURN_WHERE_NONE = true;

/**
 * Do the two gates of a Runner's ring locked round `spot` lie left and right (the lead's bb59, above): true
 * where neither its top nor its bottom gate is one to leave by (noGateAt: each is shut, or blind by the
 * roles' own word), asked on the same grounds as the lock asks them (ringSpot: `solids` the props the wall
 * can meet, `gates.behind` those behind a gate). `spot` is the lock's own (ringSpot), which has looked at
 * every spot it may take in bb46's order: the fewest pockets, the fewest shut gates, a gate to leave by, the
 * nearest. So where its spot has none, no spot it may take has one without a pocket more; that is the place
 * the ruling names, and nowhere else is a gate turned. With no band handed (form B's undo) no gate is asked
 * whether it is blind, and none is turned.
 * PICK (the ruling names the pocket and no shut gate): the lock does not take a shut gate more for a gate to
 * leave by either (ringSpot's PICK, which stands under "the order of bb46 stands"), so a spot with a top or
 * a bottom gate to leave by and a shut gate more than the lock's is not one the lock may take, and the gates
 * are turned there as well. To undo: ask ringSpot's longer list with the shut gates left out of its order.
 * PICK (the ruling names no case where the sides are no better): the gates are turned where the ruling says,
 * whether or not a side gate is one to leave by; the role's own choice takes the better of the two it has
 * (runner.ts, toGate). MEASURED on the floors' builder's sweep in the report.
 */
export function ringSides(solids: readonly Solid[], spot: Vec, r: number, gates: RingGates | null): boolean {
  if (!GATES_TURN_WHERE_NONE || gates === null || gates.bandL === undefined) return false;
  const stood = heldBy(solids);
  const footing = { ...gates.footing, solids: stood };
  const behind = { ...gates.footing, solids: gates.behind === undefined ? stood : heldBy(gates.behind) };
  return noGateAt(gates, footing, behind, gates.bandL, spot, r);
}

/**
 * The two gates of a Runner's ring as its lock reads them (the manager's BUILD-57, point 1 (c),
 * work/manager/BUILD-57.md l.10): the Runner's body, half the width of a gate's drawn gap, and the footing the
 * roles' own word of the Runner's way through a gate is asked on (runner.ts, runnerLeaves).
 */
export interface RingGates {
  bodyR: number;
  halfGapL: number;
  footing: Footing;
  /**
   * Form B of the keeper's row O2683: the width of the ring's band outside its wall (`boss_arena_band_L`),
   * behind which a gate must hold the Runner's whole body (runner.ts, runnerGateBlind). With none handed the
   * lock asks no gate whether it is blind, and is what it was.
   */
  bandL?: number;
  /**
   * The solids that can stand behind a gate of a ring in the slide's reach: they lie farther from the knight
   * than those the wall can meet. With none handed the lock asks the solids it was handed.
   */
  behind?: readonly Solid[];
}

/**
 * The gates of a Runner's ring for a body of radius `bodyR`, on this tick's ground.
 * PICK (work/manager/BUILD-57.md l.9, point 1 (b): "THE WIDTH is its painter's to state with the sheet, a
 * marked pick under one name. The plan gives a ring's gate none"; no name of the data holds it yet): half the
 * drawn gap is the Runner's own body radius, the narrowest gap that holds its body whole, so that a gate is
 * open only where the Runner passes the wall at the gate's own point. To undo: this one line, once the data
 * names the width.
 */
export function ringGates(state: State, bodyR: number, behind?: readonly Solid[]): RingGates {
  const gates: RingGates = { bodyR, halfGapL: bodyR, footing: footingOf(state), bandL: proseNumber('boss_arena_band_L') };
  if (behind !== undefined) gates.behind = behind;
  return gates;
}

/**
 * The walls of a map as a ring's lock reads them (addendum 007, rule 5): the legal ground's edges, the width
 * of the ring's band outside its wall and the radius of the knight's body.
 */
export interface RingGround { bounds: Bounds; bandL: number; bodyR: number }

/**
 * Where a ring's middle may lie along one way of the map for the ring to keep `margin` (its radius and its
 * band) from both walls: no end where that way has no wall; the line midway where the two walls leave no room
 * (the PICK of ringSpot).
 */
function wallRoom(least: number | null, most: number | null, margin: number): { lo: number; hi: number } {
  const lo = least === null ? -Infinity : least + margin;
  const hi = most === null ? Infinity : most - margin;
  if (lo <= hi) return { lo, hi };
  const mid = (least! + most!) / 2;
  return { lo: mid, hi: mid };
}

/**
 * Where the ring would lock if the warning ended on this tick (addendum 007, rules 2 and 6): the knight's
 * place, slid off the solid props that would make a pocket at its wall (ringSpot) and, on a walled map, held
 * inside the map's walls as addendum 007's rule 5 orders it (state.field.bounds, the field's to write). The
 * Open Field has no wall and no solid edge of the map; its solid props stay where they stand (l.165; LR71). The props asked for are
 * every one a wall in the slide's reach could meet: the field's own list of the place where it gives one,
 * else the state's list near the view. way_out_clear_L and boss_arena_slide_keep_inside_L are read from the
 * data by name (the kit's wayOutClearL; here).
 */
function lockSpot(state: State, ctx: Ctx, r: number, role: Role | null): Vec {
  return lockOf(state, ctx, r, role, false).spot;
}

/**
 * The lock's spot (lockSpot) and, where `turned` asks it (the tick of the lock), whether the ring's two gates
 * lie left and right there (ringSides, the lead's bb59): asked of the very props and gates the spot was found
 * on.
 */
function lockOf(state: State, ctx: Ctx, r: number, role: Role | null, turned: boolean): { spot: Vec; sides: boolean } {
  const knight = state.rider.pos;
  const bounds = state.field.bounds;
  const ground: RingGround | null = bounds === undefined ? null : { bounds, bandL: proseNumber('boss_arena_band_L'), bodyR: ctx.data.number('rider_body_radius_L') };
  if (!RING_SLIDES_OFF_PROPS && ground === null) return { spot: { x: knight.x, y: knight.y }, sides: false };
  const keep = ctx.data.number('boss_arena_slide_keep_inside_L');
  // The props a ring in reach can touch: at a map wall the reach is the radius less his body's (rule 5).
  const inside = ground === null ? keep : Math.min(keep, ground.bodyR);
  // With the slide off the props switched off, the ring still yields at a map wall (l.78 names the wall).
  const props = RING_SLIDES_OFF_PROPS ? ctx.modules.field.solidsNear?.(state, ctx, knight, 2 * r - inside) ?? solidsOf(state) : [];
  // A Runner's ring has two gates, and the lock keeps them open (BUILD-57, point 1 (c)); no other ring has one.
  let gates: RingGates | null = null;
  if (RING_SLIDES_OFF_PROPS && role !== null && role.role === RUNNER) {
    const bodyR = role.bodySize(ctx.data, ctx.data.level(state.meta.start.level).land).bodyR;
    // Form B of O2683: the solids behind a gate of a ring in reach lie up to the band and the Runner's
    // whole body beyond the wall, its side with it: so much farther than a prop the wall can meet.
    const beyond = 2 * r - inside + proseNumber('boss_arena_band_L') + 2 * bodyR;
    gates = ringGates(state, bodyR, ctx.modules.field.solidsNear?.(state, ctx, knight, beyond) ?? solidsOf(state));
  }
  const spot = ringSpot(props, knight, r, kitFor(state, ctx).wayOutClearL, keep, ground, gates);
  return { spot, sides: turned && ringSides(props, spot, r, gates) };
}

/**
 * One tick of the shown ring (addendum 007, rule 6: "the faint ring shows where the fight will be, and
 * nothing steps ... Where the would-be spot jumps as the knight passes a prop, the drawn ring glides to it,
 * and the camera's rule at a ring is aimed at the same spot. How it glides is the Builder's pick").
 * PICK (rule 6 leaves the glide to the build; the lead's pick of Dec 3, 2026, 1:30 AM MT): the wall locks
 * whole and at once at the would-be spot of the lock's tick, and no reader of the rules reads a gliding
 * number. What glides is what is drawn. Through the warning the shown spot rides with the knight and only its
 * offset from him moves, by a fixed length a tick toward the would-be spot's offset: with no prop in reach
 * the shown ring is centred on him at every tick, however fast he rides (l.78). From the lock on the shown
 * spot moves by that length toward the locked centre and rests on it. The length is made of named numbers:
 * knight_ride_speed_L_s x (the ring's radius less boss_arena_slide_keep_inside_L) /
 * boss_arena_slide_keep_inside_L, a tick's share of it, so that a shown ring one whole slide behind is on the
 * wall no later than a knight who stood the keep-inside deep can ride to it. (The contract carries no top
 * speed of the knight for a tick: the setting stands for it.) To undo: write the ring's own place into
 * ringShown and nothing into ringShownOff.
 * One spot, to the last bit: the camera runs before this module in a tick (the rider's step 5), so the spot
 * of a tick is made of the offset the tick before left (the knight's place of this tick plus it, or the
 * locked centre plus it), which is the sum the camera made on this tick; then the offset of the next tick
 * is made. A jump of the would-be spot so shows a tick later, in the picture and in the ring alike.
 */
function glideRing(state: State, ctx: Ctx, fight: BossFight): void {
  const own = bossOwn(fight);
  const ring = fight.ring!;
  const keep = ctx.data.number('boss_arena_slide_keep_inside_L');
  const step = (kitFor(state, ctx).rideLs * (ring.r - keep)) / keep / ctx.data.stepHz;
  const knight = state.rider.pos;
  const from = ring.locked ? ring : knight;
  own.ringShown = { x: from.x + own.ringShownOff.x, y: from.y + own.ringShownOff.y };
  // Where the offset goes: nothing from a locked centre; from the knight, the would-be spot's offset now.
  const to = ring.locked ? { x: 0, y: 0 } : { x: ring.x - knight.x, y: ring.y - knight.y };
  own.ringShownOff = toward(own.ringShownOff, to, step);
}

/** A place moved toward another by a length at most: the other place itself where it is that near. */
function toward(from: Vec, to: Vec, step: number): Vec {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const d = Math.sqrt(dx * dx + dy * dy);
  if (d <= step) return { x: to.x, y: to.y };
  return { x: from.x + (dx / d) * step, y: from.y + (dy / d) * step };
}

function startFight(state: State, ctx: Ctx, fight: BossFight): void {
  const kit = kitFor(state, ctx);
  const own = bossOwn(fight);
  const ring = fight.ring!;
  // The ring locks where it would lock on this tick (lockSpot): move() wrote that spot into the ring before
  // it called here. The shown ring is not moved: where it has not arrived it goes on (glideRing), its
  // offset counted from the locked centre from here on and no longer from the knight.
  ring.locked = true;
  own.ringShownOff = { x: own.ringShownOff.x - (ring.x - state.rider.pos.x), y: own.ringShownOff.y - (ring.y - state.rider.pos.y) };
  ctx.emit({ type: 'ringLocked', fight: fight.fight, ...(fight.role !== undefined ? { role: fight.role } : {}) });

  const levelId = state.meta.start.level;
  const row = ctx.data.level(levelId).fights[fight.fight]!;
  const role = roleOf(row.row);
  const land = ctx.data.level(levelId).land;
  const size = role ? { ...role.bodySize(ctx.data, land), entryS: role.kitOf(ctx.data, land).entryS } : own.kind === 'giant' ? kit.giant : kit.breaker;
  const hp = bossHealth(ctx.data, levelId, fight.fight);
  // It stands just inside the wall, on the side its marker showed. Where the ring is centred on the rider that
  // is the ring's radius less its body from him, farther than boss_entry_min_L; where the ring slid toward the
  // marker's side of him, entryPlace goes round the wall to the first place that far from him.
  const pos = entryPlace(state, ctx, ring, own.side, size.bodyR);
  ring.gate = atan2(pos.y - ring.y, pos.x - ring.x);
  const body = addEnemy(state, {
    // The body's id in the data (the catalogue's), found by the name the level's row shows for it.
    body: bodyIdOf(ctx.data, ctx.data.level(levelId).land, fight.card),
    role: own.kind === 'giant' ? row.row.giantOf![0]! : row.row.role!,
    hpClass: 'Boss',
    form: own.kind === 'giant' ? 'giant' : 'boss',
    owner: 'boss',
    pos,
    prev: { ...pos },
    vel: { x: 0, y: 0 },
    radius: size.bodyR,
    hurtRadius: size.hurtR,
    hp,
    maxHp: hp,
    spawnTick: state.clock.tick,
    onScreenTick: state.clock.tick,
    targetable: true,
    // PICK (ENEMIES-bosses.md l.128): its body hurts only in a strike, and every strike is a hazard: the body
    // itself never does, so `contact` stays false for the whole fight.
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
  fight.enemyId = body.id;
  fight.stage = 'fight';
  state.clock.held = 'fight';
  state.stats.bossStartTicks.push(state.clock.tick);
  own.face = atan2(0, -own.side);
  own.phase = 'entry';
  own.until = state.clock.tick + ctx.ticks(size.entryS);
  // A role lays its own bag on the tick its body stands in the ring (role.ts, `begin`); a Breaker's signature
  // lays its state (breaker.ts, `begin`).
  // The tick the body stands in the ring is the entry's first (`own.until` is counted from it) and the loop
  // is not played on it, so the role's `entry` is asked here for that tick, after its `begin` (runLoop asks
  // it on the others): a moment on the first entry key is not lost.
  if (role) {
    role.begin(state, ctx, fight, body);
    role.entry?.(state, ctx, fight, body);
  } else {
    if (own.kind === 'breaker') signOf(state)?.seams.begin?.(state, ctx, fight, body);
    // The first entry key begins on this tick, which the loop does not play (sayEntryKeys).
    sayEntryKeys(ctx, body, state.clock.tick, state.clock.tick);
  }
}

/**
 * The Giant Gloam Hound's landing (game-plan/sound/cues.tsv, B346 `gloamhound_land`), named at this one
 * place of the folder: the end of a lunge and the hound's entry key both say it through `sayLanding`.
 */
const LANDING = 'B346';

function sayLanding(ctx: Ctx, body: { id: number; body: DataId }): void {
  sayMoment(ctx, body, LANDING);
}

/**
 * The Giant Gloam Hound's bound at its entry (game-plan/sound/cues.tsv, B345 `gloamhound_bound`; the map of
 * the shared entry sound, game-plan/sound/coverage.tsv: "gloamhound_bound at entry key" of the hound's
 * line). The bound of a lunge is the strike's beat of the Pounce Chain, which the data pairs beside this
 * moment and the looking says (beats.ts): it is not said here.
 */
const BOUND = 'B345';

/**
 * The entry sounds of the first land's giants (the keeper's row O3332, the lead's bb95 of Dec 12, 2026:
 * "a fault a player meets in the first ten minutes"; tests/sim/boss/giant-entry-key-sounds-first-land.test.ts):
 * the Giant Boar Raider's `cleaver_on_shield` (game-plan/sound/cues.tsv, B065; boss card "Entry: ... 2, it
 * bangs the cleaver on the shield once"; the map, game-plan/sound/coverage.tsv: "cleaver_on_shield at entry
 * key" of his line) and `giant_boar_snort` (B064: "also Entry key 3"; "3, it snorts, tusks up"), and the
 * Giant Gargoyle Hound's `hound_land` (B071; "2, lands low"; the map: "hound_land at entry key" of his line).
 * Each stays the beat of an attack besides, which the data pairs beside this moment and the looking says
 * (beats.ts): it is not said here.
 */
const CLEAVER = 'B065';
const SNORT = 'B064';
const HOUND_LANDS = 'B071';

/**
 * Two giants of land 7 whose rows name an entry key and nothing else of the frame's (the lead's bb95 (2),
 * RULED BY THE PLAN: "a player hears each on the first step of its own entry key, counted from the step the
 * ring locks ...; not on the ring's lock itself"): the Giant Redcap Cutthroat's `sickle_whet` (B340, "Entry
 * key 2") and the Giant Blackthorn Knight's `slab_shield_thud` (B612, "Entry key 2 (STATED)"). The second
 * place B612's row names is a PROPOSAL of the plan and is not built.
 */
const WHET = 'B340';
const SLAB = 'B612';

/**
 * The entry sounds of the frame's bodies of the other lands (the keeper's row O3351, kin of O3332; the
 * lead's bb97 (c) and bb98 of Dec 12, 2026; tests/sim/boss/frame-entry-key-sounds-every-land.test.ts): a
 * prop or a move that its card's Entry line draws, said on the first tick of the key the data names under
 * the cue's id (views.cueNumbers `entryKey`; the data's builder's a8b88a02, whose map of the keys is
 * game-plan/sound/coverage.tsv). Where the sound is the beat of an attack besides, the data pairs it
 * beside this moment and the looking says it (beats.ts): it is not said here. One name a row, each with
 * the line of its card (game-plan/boss-cards). To undo a row: its name and its line in sayEntryKeys.
 */
/** The Giant Bog Drowned's `wet hook rasp` (LA3, B563), Entry key 1: game-plan/boss-cards/LA3-blighted-mire.md l.189, "entry, hook noses out". */
const HOOK_RASP = 'B563';
/** The Drowned Colossus's `bell lip rasp` (LA3, B122), Entry key 2: game-plan/boss-cards/LA3-blighted-mire.md l.18, "bell lip rises side-on". */
const BELL_LIP = 'B122';
/** The Giant Snow Stalker's entry sound (LA5, B696), Entry key 2: game-plan/boss-cards/LA5-frostpeak-pass.md l.189, "2. Drops into a wide four-paw braking crouch, snow spraying ahead"; its own row: "Nothing plays on the bound of key 1". */
const SNOW_BRAKE = 'B696';
/** The Avalanche Ettin's `twin-voice frost roar` (LA5, B219), Entry key 3: game-plan/boss-cards/LA5-frostpeak-pass.md l.14, "3. ... both heads roaring"; its own row: "Entry pose 3". */
const TWIN_ROAR = 'B219';
/** The Giant Glacial Ram's `Heavy cloven-hoof stomp` (LA5, B246), Entry key 1: game-plan/boss-cards/LA5-frostpeak-pass.md l.203, "1. Stomps out of the snowdrift". */
const HOOF_STOMP = 'B246';
/** The Giant Iron Juggernaut's `Heavy iron-greave stomp` (LA6, B275), Entry key 1: game-plan/boss-cards/LA6-ashen-citadel.md l.202, "1. Stomps into the ring". */
const GREAVE_STOMP = 'B275';
/** The Giant Blackthorn Knight's `glaive_swing` (LA7, B613), Entry key 3: game-plan/boss-cards/LA7-gloaming-glade.md l.235, "3, it raises the glaive upright". A WORKING PICK OF THE LEAD'S (bb97 (d), Dec 12, 2026, 6:11 AM MT), marked, for the first listening stop: the sound list's row reads UNKNOWN and is not touched. */
const GLAIVE_RISES = 'B613';
/** The Gold-Seam Titan's `titan_grind_step` (LA8, B353), Entry key 2: game-plan/boss-cards/LA8-dawnreach-terrace.md l.42, "2, the Titan steps through, the floor inlay flaring under its foot"; the map, game-plan/sound/coverage.tsv l.1675. */
const GRIND_STEP = 'B353';
/** The Giant Brazen Eye-Wheel's `eyewheel_spin_up` (LA8, B414), Entry key 2: game-plan/boss-cards/LA8-dawnreach-terrace.md l.227, "2, it spins in place, sparks flying". */
const SPIN_UP = 'B414';
/** The Giant Brazen Eye-Wheel's `rim_sparks` (LA8, B417), Entry key 2: game-plan/boss-cards/LA8-dawnreach-terrace.md l.227, "2, it spins in place, sparks flying". */
const RIM_SPARKS = 'B417';
/** The Giant Dawn Lancer's `lancer_stamp` (LA8, B420), Entry key 2: game-plan/boss-cards/LA8-dawnreach-terrace.md l.240, "2, it stamps to attention". */
const LANCER_STAMP = 'B420';

/**
 * The sounds of the entry keys of a body the frame plays itself, a giant's and the Breaker's
 * (game-plan/SOUND.md l.150: "A prop that a card's Entry line draws sounds at entry, with its key pose";
 * ENEMIES-bosses.md l.227: "each entry key is held `boss_entry_key_s`", one after another from the tick the
 * ring locks): a cue the data names an entry key for (views.cueNumbers) is said on the first tick of that
 * key (role.ts, `entryKeyBegins`) of an entry begun on `from`, once, for the body the data pairs it with
 * and for no other (beats.ts). Asked on every tick of the entry. A role says its own in its `entry`
 * (role.ts). The bound and the landing: game-plan/sound/coverage.tsv, the map of the shared entry sound,
 * "gloamhound_bound at entry key" and "gloamhound_land at entry key" of the Giant Gloam Hound's line (the
 * keeper's row O3318). The first land's giants: row O3332. The Cutthroat's and the Blackthorn Knight's: the
 * lead's bb95. The other lands': row O3351. To undo: its line here.
 */
function sayEntryKeys(ctx: Ctx, body: { id: number; body: DataId }, tick: Tick, from: Tick): void {
  if (entryKeyBegins(ctx, BOUND, tick, from)) sayMoment(ctx, body, BOUND);
  if (entryKeyBegins(ctx, LANDING, tick, from)) sayLanding(ctx, body);
  if (entryKeyBegins(ctx, CLEAVER, tick, from)) sayMoment(ctx, body, CLEAVER);
  if (entryKeyBegins(ctx, SNORT, tick, from)) sayMoment(ctx, body, SNORT);
  if (entryKeyBegins(ctx, HOUND_LANDS, tick, from)) sayMoment(ctx, body, HOUND_LANDS);
  if (entryKeyBegins(ctx, WHET, tick, from)) sayMoment(ctx, body, WHET);
  if (entryKeyBegins(ctx, SLAB, tick, from)) sayMoment(ctx, body, SLAB);
  if (entryKeyBegins(ctx, HOOK_RASP, tick, from)) sayMoment(ctx, body, HOOK_RASP);
  if (entryKeyBegins(ctx, BELL_LIP, tick, from)) sayMoment(ctx, body, BELL_LIP);
  if (entryKeyBegins(ctx, SNOW_BRAKE, tick, from)) sayMoment(ctx, body, SNOW_BRAKE);
  if (entryKeyBegins(ctx, TWIN_ROAR, tick, from)) sayMoment(ctx, body, TWIN_ROAR);
  if (entryKeyBegins(ctx, HOOF_STOMP, tick, from)) sayMoment(ctx, body, HOOF_STOMP);
  if (entryKeyBegins(ctx, GREAVE_STOMP, tick, from)) sayMoment(ctx, body, GREAVE_STOMP);
  if (entryKeyBegins(ctx, GLAIVE_RISES, tick, from)) sayMoment(ctx, body, GLAIVE_RISES);
  if (entryKeyBegins(ctx, GRIND_STEP, tick, from)) sayMoment(ctx, body, GRIND_STEP);
  if (entryKeyBegins(ctx, SPIN_UP, tick, from)) sayMoment(ctx, body, SPIN_UP);
  if (entryKeyBegins(ctx, RIM_SPARKS, tick, from)) sayMoment(ctx, body, RIM_SPARKS);
  if (entryKeyBegins(ctx, LANCER_STAMP, tick, from)) sayMoment(ctx, body, LANCER_STAMP);
}

// ---------------------------------------------------------------------------------------------------
// The loop

/**
 * The one writer of a giant's and a Breaker's `open`, with its event.
 * ONE STRETCH OF OPEN (the lead's en20 of Dec 9, 2026, 7:35 PM MT: "one bossOpen true at the start of a
 * stretch of open and one false at its end, none between while state.boss.open stays true"): a boss that
 * was shut in this tick's turn of the loop (shuts) and opens again on the same tick was open as the tick
 * before ended and is open as this one ends: the stretch goes on, and neither the false nor the true is sent.
 */
function setOpen(state: State, ctx: Ctx, fight: BossFight, open: boolean, until: Tick): void {
  const own = bossOwn(fight);
  if (open && own.shut) delete own.shut;
  else if (fight.open !== open) ctx.emit({ type: 'bossOpen', fight: fight.fight, open });
  fight.open = open;
  fight.openUntil = open ? until : state.clock.tick;
}

/**
 * A phase in which the boss stood open is over, in the tick's turn of the loop (nextPhase): the fight is
 * shut at once, for everything that reads it on this tick, and the `bossOpen` false waits for the tick's
 * end (shutSaid), where it is sent unless the boss opened again on this tick (setOpen). What may open it
 * again on the tick is asked after the phase ended: the loop's opening (afterAttack), an opening the rider
 * earned on the first tick of the rest that follows (earns: land 5's quarrel after the Overhead Smash's open
 * recovery), an opening a signature owes as a Wall Stun or the loop's opening ends (owes: land 5's quarrel
 * for a hold that came whole in one), an opening a signature's beat of no seconds resolves to (nextPhase,
 * 'sign'), a stun on the tick a tell began (stuns: land 8's drum on the tick the loop's opening ends).
 * A close outside the loop's turn (the boss's death, its leaving, a Rise again) is said at once, by setOpen.
 */
function shuts(state: State, fight: BossFight): void {
  if (fight.open) bossOwn(fight).shut = true;
  fight.open = false;
  fight.openUntil = state.clock.tick;
}

/** The end of the tick's turn of the loop: a close that waited (shuts) and was not taken back is said. */
function shutSaid(ctx: Ctx, fight: BossFight): void {
  const own = bossOwn(fight);
  if (!own.shut) return;
  delete own.shut;
  ctx.emit({ type: 'bossOpen', fight: fight.fight, open: false });
}

function hazardOf(state: State, own: BossOwn): Hazard | undefined {
  return own.hazard < 0 ? undefined : state.hazards.find((h) => h.id === own.hazard);
}

/**
 * The point at the front edge of the body, on the aim (ENEMIES-bosses.md l.153, the Origin line).
 * PICK (the same line names "the front edge of the body" and no radius): the edge is the hurt radius from the centre.
 */
function front(boss: Enemy, aim: number): Vec {
  const u = unitOf(aim);
  return { x: boss.pos.x + u.x * boss.hurtRadius, y: boss.pos.y + u.y * boss.hurtRadius };
}

/** How far a point may go along an aim before it meets the ring wall. */
function toRingWall(ring: { x: number; y: number; r: number }, from: Vec, aim: number): number {
  const ox = from.x - ring.x;
  const oy = from.y - ring.y;
  const b = ox * cos(aim) + oy * sin(aim);
  const c = ox * ox + oy * oy - ring.r * ring.r;
  const disc = b * b - c;
  return disc <= 0 ? 0 : Math.max(0, -b + Math.sqrt(disc));
}

/**
 * The leading edge of a travelling body: a band as wide as the lane and boss_leading_edge_L deep at its front (l.155).
 * PICK (a working pick; the same line gives the depth and the width and no shape): the band is a rectangle, the
 * contract's box, so wide and so deep, its four corners with it; it is the lane's own shape for the piece of
 * the lane the band lies on (lane.ts, laneTold; the keeper's row O779). To undo: a capsule across the lane,
 * its radius half the depth, as it was until Dec 10, 2026.
 * `ran` is how far the front has gone from the lane's start. The band is cut at the lane's start (the lead's
 * ruling of Dec 3, 2026, 5:25 PM MT, by the manager's BUILD-36, point one: "the Charge's and the Twin's
 * leading edge hurts nowhere behind the card's near end (the lane's start); its depth (boss_leading_edge_L),
 * its width and its place at the body's front are otherwise untouched"; l.153, the lane starts at the body's
 * front): until the front is the band's depth past the start, the band is as deep as the front has gone.
 */
function leadingEdge(boss: Enemy, aim: number, kit: Kit, ran: number): HazardShape {
  const f = front(boss, aim);
  const back = Math.min(kit.leadingEdgeL, Math.max(0, ran));
  return laneTold({ x0: f.x - cos(aim) * back, y0: f.y - sin(aim) * back, x1: f.x, y1: f.y, r: boss.hurtRadius });
}

/**
 * The Bulwark Slam's band at a share of its strike, with its gap behind the giant (card G4, ENEMIES-bosses.md
 * l.659 "1 to 4 L, its band 0.6 L thick shown, with a gap 90 degrees wide behind the giant"; l.661 "the band
 * grows from 1 to 4 L"). It grows as the Quake's does (bandShape).
 */
function bulwarkShape(boss: Enemy, own: BossOwn, kit: Kit, share: number): Shape {
  return bandShape(boss, own, kit.giant.bulwark, share);
}

/** A band that grows round a body over its strike, with a gap (cards B3 and G4). */
function bandShape(boss: Enemy, own: BossOwn, q: { innerL: number; outerL: number; bandL: number; gap: number }, share: number): Shape {
  // The gap's middle was locked with the tell (quakeGap, below; the Bulwark Slam's in its tell).
  const gapMid = own.gapMid;
  // PICK (l.282): the band's outer edge runs from inner_L to outer_L over the strike and the band is band_L
  // thick behind it, never nearer than inner_L. As a tell (share null) it is the whole path.
  const outer = q.innerL + (q.outerL - q.innerL) * share;
  return {
    kind: 'sector',
    x: boss.pos.x,
    y: boss.pos.y,
    rInner: Math.max(q.innerL, outer - q.bandL),
    rOuter: outer,
    // Every direction but the gap: the sector points away from the gap's middle.
    dir: wrap(gapMid + Math.PI),
    halfAngle: Math.PI - q.gap / 2,
  };
}

/**
 * The Quake's band at a share of its strike, or as its tell shows it (`whole`: its whole path): the kit's
 * band, a sector of a ring with the kit's gap (card B3; bandShape's numbers).
 * PICK (LA7-gloaming-glade.md l.53 "whenever the strip is shown it is drawn from the first frame of the
 * Quake's tell", l.56; the lead's word of Dec 3, 2026, 9:51 AM MT, and Decision 212 (a), the rounding
 * accepted): `short`, the strike of a Quake whose mark has a hole, ends a rounding (EDGE, of a radian)
 * short of the kit's gap on both sides, one made number for the whole strike. The band's two sides are
 * the same two numbers in the tell and in the strike, and a place of no width reads them alike; but the
 * rider's hurt circle is read against a side as a line from the band's inner edge to its outer
 * (src/sim/rider/geometry.ts, shapeTouchesRider), whose ends are worked from the radii, and the radii of a
 * strike's tick are not the tell's: a last bit apart, a knight the tell shows clear at the gap's very edge
 * is hit (tests/sim/boss/breaker-la7.test.ts, O1062). So the strike's side lies inside the tell's whatever
 * the last bit. The Quake with no strip is as it was, the kit's edge in both. To undo: `short` and its
 * one caller, once the rider's reading of a band's side does not move with the band's radii.
 */
function quakeBand(boss: Enemy, own: BossOwn, kit: Kit, share: number, whole: boolean, short: boolean): Shape & { kind: 'sector' } {
  const q = kit.breaker.quake;
  const outer = q.innerL + (q.outerL - q.innerL) * share;
  const inner = whole ? q.innerL : Math.max(q.innerL, outer - q.bandL);
  const half = Math.PI - q.gap / 2;
  return { kind: 'sector', x: boss.pos.x, y: boss.pos.y, rInner: inner, rOuter: outer, dir: wrap(own.gapMid + Math.PI), halfAngle: short ? half - EDGE : half };
}

/**
 * The strip a Quake's band is left unfilled in, as the hole of its mark (own.lee; breaker.ts,
 * BreakerSeams.shelter; LA7-gloaming-glade.md l.53 "left unfilled behind it, in a strip
 * `boggart.lee_width_L` = 2.1 L wide (never narrower than `boss_safe_gap_L`) on the line from the Boggart
 * through the stone, from the stone's far side to the toadstool ring", l.54 "the band passes on both sides
 * of the stone and the strip behind it stays safe"): the contract's box (3C, HoledShape.hole), straight,
 * the strip's whole width from its near end to the ring's wall.
 * It is made ONCE, as the tell begins, and the hazard carries it to its end (quakeMark): the tell and
 * every tick of the strike hold the same box, to the bit, so no floor the tell shows clear is hurt
 * ("whenever the strip is shown it is drawn from the first frame of the Quake's tell", l.53, l.56). No
 * wedge cuts the band any more: its two sides are the kit's gap's alone, one made pair for the tell and
 * one for the whole strike (quakeBand).
 */
function quakeHole(boss: Enemy, lee: BreakerLee): BoxShape {
  const ux = cos(lee.dir);
  const uy = sin(lee.dir);
  return shapeBox(boss.pos.x + ux * lee.fromL, boss.pos.y + uy * lee.fromL, boss.pos.x + ux * lee.toL, boss.pos.y + uy * lee.toL, lee.halfL);
}

/**
 * The Quake's mark: its band, with the hole the hazard was laid with at its tell, where it has one. One
 * hazard and one shape from the tell to the strike's end (the contract's 3C: a shape with a hole is one
 * mark, and a reader tests the hole or fills it by name).
 */
function quakeMark(band: Shape, hole: BoxShape | null): HazardShape {
  return hole === null ? band : shapeHoled(band, hole);
}

/**
 * The Quake's printed footprint, the contract's Hazard.mark, under the word `ticks` (src/sim/contract/types.ts,
 * DANGER_MARK_KINDS: the plan's way A of a Shockwave ring; ENEMIES-bosses.md l.280, card B3, "Tell: Shockwave
 * ring (FX6-8, way A, LR217) drawn as its full path ... Short ticks run outward along the band"; the lead's
 * bb11 of Dec 9, 2026, 2:55 PM MT; the marks' painter's MARKS 194, "a mark of the kind with the band's own
 * shape, from the tell's first tick"). `band` is the band as the hazard's own shape has it on the tick, whole:
 * a strip left unfilled stays the hole of Hazard.shape alone (HazardMark.shape holds no hole; the scene lists
 * a hole from Hazard.shape beside the footprint). `from` is the tick the tell began.
 * PICK (ENEMIES-bosses.md l.280 words the tell's look and l.282 the strike, "Only the band hurts, and only
 * where it is at that moment"; neither says what the mark is in the strike; the contract's word rules no
 * front and no kept mark, the contract builder's line of Dec 9, 2026, 3:59 PM MT: "its shape is yours on
 * each tick"): through the tell the mark is the whole path, written once and not moved; through the strike
 * it is the band of that tick, so that the scene, which lays an item from a mark's shape where there is one
 * (src/scenes/level/model.ts, `hazard`), shows the strike as before the word. To undo: the one line of
 * `runLoop` that writes the mark again in the strike; the whole path then stands marked to the strike's end.
 */
function quakePrint(band: Shape, from: number): HazardMark {
  return { kind: 'ticks', shape: { ...band }, from };
}

/**
 * The fans of a Quake's band between the gaps of a land's own gap set (breaker.ts, BreakerSeams.gaps;
 * LA8-dawnreach-terrace.md l.52 "four gaps of 40 degrees, one on each compass point from its feet",
 * "replaces the one turning gap"): one fan from each gap's far side round to the next gap's near side, in
 * the order of their bearings, each the kit's band whole (quakeBand's radii) about the Breaker. With one gap
 * it is the kit's form: one fan that points away from the gap.
 * A fault of the answer throws: no gap, a width not above nothing, or two gaps that meet.
 */
function quakeFans(boss: Enemy, kit: Kit, gaps: BreakerGaps): Shape[] {
  const q = kit.breaker.quake;
  if (gaps.mids.length === 0) throw new Error('a Quake\'s gap set holds no gap');
  if (!(gaps.width > 0)) throw new Error('the width of a Quake\'s gaps is not above nothing');
  const mids = gaps.mids.map((mid) => wrap(mid)).sort((a, b) => a - b);
  const fans: Shape[] = [];
  for (let i = 0; i < mids.length; i++) {
    const from = mids[i]! + gaps.width / 2;
    // The next gap round the turn: the first again after the last, a whole turn on.
    const to = (i + 1 < mids.length ? mids[i + 1]! : mids[0]! + 2 * Math.PI) - gaps.width / 2;
    if (!(to > from)) throw new Error('two gaps of a Quake\'s gap set meet');
    fans.push({ kind: 'sector', x: boss.pos.x, y: boss.pos.y, rInner: q.innerL, rOuter: q.outerL, dir: wrap((from + to) / 2), halfAngle: (to - from) / 2 });
  }
  return fans;
}

/**
 * The further hazards of a Quake laid as a cast of fans (quakeFans): those that name its first hazard in
 * their own bag (beats.ts, PIECE_OF), in the order they were laid. None for the kit's Quake, one hazard.
 */
function quakePieces(state: State, first: Hazard): Hazard[] {
  if (first.group === undefined) return [];
  return state.hazards.filter((h) => h.owner === 'boss' && h.own[PIECE_OF] === first.id);
}

function warcryShape(boss: Enemy, kit: Kit, share: number, whole: boolean): Shape {
  const w = kit.giant.warcry;
  const outer = w.radiusL * share;
  return { kind: 'ring', x: boss.pos.x, y: boss.pos.y, rInner: whole ? 0 : Math.max(0, outer - w.bandL), rOuter: outer };
}

// ---------------------------------------------------------------------------------------------------
// The way out (lead ruling LR29; ENEMIES-bosses.md l.144, l.280)

interface Circle {
  x: number;
  y: number;
  r: number;
}

/** A slack of the arithmetic for a point that stands on an edge: no number of the game. */
const EDGE = 1 / (1 << 30);

function within(c: Circle, p: Vec): boolean {
  const dx = p.x - c.x;
  const dy = p.y - c.y;
  return dx * dx + dy * dy <= (c.r + EDGE) * (c.r + EDGE);
}

function beyond(c: Circle, p: Vec): boolean {
  const dx = p.x - c.x;
  const dy = p.y - c.y;
  const r = Math.max(0, c.r - EDGE);
  return dx * dx + dy * dy >= r * r;
}

/** The point of a circle nearest a place (none for a place at its centre). */
function nearestOn(c: Circle, p: Vec): Vec[] {
  const dx = p.x - c.x;
  const dy = p.y - c.y;
  const d = Math.sqrt(dx * dx + dy * dy);
  return d > 0 ? [{ x: c.x + (dx / d) * c.r, y: c.y + (dy / d) * c.r }] : [];
}

/** Where two circles cross. */
function circlesCross(a: Circle, b: Circle): Vec[] {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const d = Math.sqrt(dx * dx + dy * dy);
  if (d <= 0 || d > a.r + b.r || d < Math.abs(a.r - b.r)) return [];
  const along = (d * d + a.r * a.r - b.r * b.r) / (d + d);
  const off = Math.sqrt(Math.max(0, a.r * a.r - along * along));
  const mx = a.x + (dx / d) * along;
  const my = a.y + (dy / d) * along;
  return [
    { x: mx - (dy / d) * off, y: my + (dx / d) * off },
    { x: mx + (dy / d) * off, y: my - (dx / d) * off },
  ];
}

/** Where a line, given by a point of it and its step of length one, crosses a circle. */
function lineCrosses(p: Vec, e: Vec, c: Circle): Vec[] {
  const ox = p.x - c.x;
  const oy = p.y - c.y;
  const b = ox * e.x + oy * e.y;
  const disc = b * b - (ox * ox + oy * oy - c.r * c.r);
  if (disc < 0) return [];
  const root = Math.sqrt(disc);
  return [
    { x: p.x + e.x * (-b - root), y: p.y + e.y * (-b - root) },
    { x: p.x + e.x * (-b + root), y: p.y + e.y * (-b + root) },
  ];
}

/** The point of a line nearest a place. */
function footOn(p: Vec, e: Vec, q: Vec): Vec {
  const t = (q.x - p.x) * e.x + (q.y - p.y) * e.y;
  return { x: p.x + e.x * t, y: p.y + e.y * t };
}

/** Where two lines cross, each given by a point of it and its step of length one (none for two that run side by side). */
function linesCross(p: Vec, e: Vec, q: Vec, g: Vec): Vec[] {
  const turn = e.x * g.y - e.y * g.x;
  if (turn === 0) return [];
  const t = ((q.x - p.x) * g.y - (q.y - p.y) * g.x) / turn;
  return [{ x: p.x + e.x * t, y: p.y + e.y * t }];
}

/**
 * How far the rider may ride in a tell before its strike: the tell less boss_reach_margin_s, at the plain
 * riding speed of the knight with no upgrades (l.144).
 */
function reachOf(kit: Kit, tellS: number): number {
  return Math.max(0, tellS - kit.reachMarginS) * kit.rideLs;
}

/** A piece of the edge of the ground a mark keeps a clear disk's centre off: a whole circle, or a whole line. */
type Edge = Circle | { p: Vec; e: Vec };

/** Where two edges cross. */
function edgesCross(a: Edge, b: Edge): Vec[] {
  if ('r' in a) return 'r' in b ? circlesCross(a, b) : lineCrosses(b.p, b.e, a);
  return 'r' in b ? lineCrosses(a.p, a.e, b) : linesCross(a.p, a.e, b.p, b.e);
}

/** The point of an edge nearest a place. */
function nearestOnEdge(edge: Edge, from: Vec): Vec[] {
  return 'r' in edge ? nearestOn(edge, from) : [footOn(edge.p, edge.e, from)];
}

/** The round ends of a solid: a circle solid is its one; a capsule has one at each end of its spine. */
function endsOf(shape: SolidShape): Circle[] {
  if (shape.kind === 'circle') return [{ x: shape.x, y: shape.y, r: shape.r }];
  return [
    { x: shape.x - shape.hx, y: shape.y - shape.hy, r: shape.r },
    { x: shape.x + shape.hx, y: shape.y + shape.hy, r: shape.r },
  ];
}

/**
 * The edge of a solid grown by a distance, in whole circles and whole lines: the ground nearer the solid than
 * the distance lies inside them. A capsule's is its two round ends and the two sides between them.
 */
function grownEdges(shape: SolidShape, by: number): Edge[] {
  const edges: Edge[] = endsOf(shape).map((c) => ({ x: c.x, y: c.y, r: c.r + by }));
  if (shape.kind !== 'capsule') return edges;
  const half = hypot(shape.hx, shape.hy);
  if (!(half > 0)) return edges;
  const e = { x: shape.hx / half, y: shape.hy / half };
  const r = shape.r + by;
  edges.push({ p: { x: shape.x - e.y * r, y: shape.y + e.x * r }, e }, { p: { x: shape.x + e.y * r, y: shape.y - e.x * r }, e });
  return edges;
}

/**
 * The lines of sight past a solid: the lines from a place that touch a round end of the solid grown by a
 * body's radius. The ground a body of that radius cannot ride to in a straight line, the solid's shadow, is
 * bounded by two of them. A place that touches the grown end, or lies in it, has the one line square to the
 * way to its centre.
 */
function sightLines(shape: SolidShape, from: Vec, radius: number): Edge[] {
  const lines: Edge[] = [];
  for (const c of endsOf(shape)) {
    const dx = c.x - from.x;
    const dy = c.y - from.y;
    const d = hypot(dx, dy);
    if (!(d > 0)) continue;
    // The line turns off the way to the centre by the angle whose sine is the grown radius over the distance.
    const off = Math.min(1, (c.r + radius) / d);
    const on = Math.sqrt(Math.max(0, 1 - off * off));
    const ux = dx / d;
    const uy = dy / d;
    lines.push({ p: from, e: { x: ux * on - uy * off, y: uy * on + ux * off } }, { p: from, e: { x: ux * on + uy * off, y: uy * on - ux * off } });
  }
  return lines;
}

/**
 * The id the boss's own body stands under in the way-out check's list of solids. It is NOT an id no solid
 * has: a barrier of the real field has an id under zero, its first -1 (src/sim/field/barriers.ts, nextId).
 * No reader of that list asks a solid's id; of the three stand-ins here the class is 'small', and a list
 * with one of them in it is never handed to wayRound, the one reader of this file that finds a solid by id.
 */
const BODY_AS_SOLID = -1;
/**
 * The id of a solid that is to be raised, in the list the way-out check reads (role.ts, Frame.wayOut, its last
 * word): no solid of the state has it, and neither its id nor its class is read by the check.
 */
const RAISED_AS_SOLID = -2;
/** The id the knight's body stands under in the list a boss that gives ground is slid by (giveGround): no prop's. */
const KNIGHT_AS_SOLID = -3;
const NONE_RAISED: readonly SolidShape[] = Object.freeze([]);

/**
 * What a card gives the way-out check of its mark, for the distance a clear disk's centre keeps from damage:
 * the edges of the ground that distance forbids (whole circles and whole lines that hold every piece of its
 * edge), the corners where two pieces meet at an angle, and whether a place is that far from the mark or more.
 */
interface Kept {
  edges: Edge[];
  corners: Vec[];
  counts: (p: Vec) => boolean;
}

/**
 * The way-out check, the one measure of every card (lead rulings LR29, LR458, LR471 (1); ENEMIES-bosses.md
 * l.144; game-plan/LEAD-RULINGS.md l.594). Point 1: a place counts when a clear disk way_out_clear_L across
 * fits there, its centre boss_safe_gap_L / 2 or more from every damage shape and way_out_clear_L / 2 or more
 * from every solid (so way_out_solid_L, the sum of the two, between a mark and a solid). Point 2: it is in
 * reach when the rider's ground pivot can get to any point of such a disk in the tell less
 * boss_reach_margin_s: the nearest centre that counts may be half the disk farther than he can ride.
 * The nearest centre is the rider's own place, or the foot of his place on an edge, or a point where two edges
 * meet; each is kept only if it counts and stands on the floor.
 * The solids are the ring wall and the solid props of the state's list (solidsOf; BALANCE-feel.md l.326 "boss
 * way-out checks treat pillars as solid so an attack's only safe gap never hides behind one"; LR71). A place a
 * solid shuts does not count: the disk's centre keeps way_out_clear_L / 2 from every solid's edge. The Open
 * Field has no map wall.
 * PICK (l.144 "by a path clear of the ring wall, map walls, solid blocks and every mark live then"; the lead's
 * word of Dec 2, 2026, 9:53 PM MT): the path is the straight line from his place to the disk's centre, clear
 * of every solid by rider_body_radius_L. Where a solid stands in that line, the path is the ride of a knight
 * steered straight at the place for the ticks of his reach, the solid sliding him along its edge as it does on
 * the field and the ring's wall holding him (ridesTo). A place he gets to by neither does not count, so no
 * attack is told onto a gap a solid hides. The line alone made a knight who leans on a solid by the ring's
 * wall a knight no attack is told at; the ride is there for him. To undo: drop the call of ridesTo.
 * The boss's own body is a block of the way out (the lead's ruling of Dec 3, 2026, 12:13 AM MT, on l.144 "a way
 * out the player can see" and reach): no place counts within way_out_clear_L / 2 of its edge, and no path
 * runs through it. A mark that starts at the boss's front leaves the ground under and behind the boss clear of
 * damage; a knight shut in by a solid, the wall and the boss was told at for that ground, which he cannot
 * reach. The body stands in the list as one more round solid, so a ride is slid round it as round a prop.
 * EVERY MARK LIVE THEN (the same line; READING C, the lead's ruling of Dec 7, 2026, 12:39 PM MT, which turns
 * the pick that stood here, "no mark of the boss is live while a tell is laid"): a shape that hurts in the
 * tell is read by the ticks it hurts, for the places and for the path (blowsOf and wayOutOf, where each pick
 * of the reading stands): the shapes of OTHER bodies by that ruling; a guard's blow to come, from the first
 * frame of its tell, and the earlier marks of the boss himself, by the lead's ruling of 7:14 PM MT (blowsOf).
 * A shape he is CAUGHT in as the tell locks, one that lies over him and that no ride clears before it hurts,
 * does not refuse his ride out of it (the lead's ruling of 8:19 PM MT; wayOutOf, `held`).
 * A check that finds no way for it answers as any other does: the plain attack, and the rest where that
 * fails too (l.145).
 * THE KNIGHT OVER THE BODY (kit/addenda/008-a-boss-over-the-knight.md, rules 3 and 4, which mend rule 1 of
 * addendum 007 for this one case): where his circle lies over the body of the boss or the giant as a tell
 * locks, that body does not shut him in where he can ride out of it. The way out of it is the shove's own way
 * for a knight who does not steer, the soonest, and it is one function of the rider's module (shoveWay; read
 * here, never copied). The check starts from the place where his circle is first clear, with the reach less
 * what that ride takes; from there it is the check as above, no place inside the body and no path across it.
 * Where neither side is free, or the ride out leaves no reach, the check fails (rule 4): the role's plain
 * attack, and the rest where that fails too (l.145).
 * PICK (rule 3, "How the time is reckoned is the Builder's pick, so long as the check never counts him clear
 * sooner than the game's own movement brings him clear at the no-upgrades riding speed"): the length of the
 * way out over the no-upgrades stride of a tick, rounded up to whole ticks; that many strides are taken from
 * the reach. To undo: take the bare length.
 * THE CONTRACT'S OWN (src/sim/contract/modules.ts, RiderModule.shoveWay, optional: "a rider's module that
 * has none is read guarded"): with a rider's module that has none, a knight over the body has no way out of
 * it that the check may count, and the check fails (rule 4). The lords' finding of Dec 3, 2026, 2:41 AM MT:
 * the check run from a place over the body counted him clear in one step in the open.
 */
function wayOut(state: State, ctx: Ctx, fight: BossFight, kit: Kit, rider: Vec, tellS: number, mark: (fromDamage: number) => Kept, raised: readonly SolidShape[] = NONE_RAISED): boolean {
  const way = wayOutOf(state, ctx, fight, kit, rider, tellS, mark, raised);
  bossOwn(fight).way = way;
  return way !== null;
}

/** The way a way-out check found: the way out of the boss's body where he lay over it, and the place that counts. Plain data. */
export type WayOut = {
  /** The place his circle is first clear of the body, and the ticks the ride there was counted at; null where he was not over it. */
  clear: { at: { x: number; y: number }; ticks: number } | null;
  /** The centre of the clear disk that counts and is in reach. */
  place: { x: number; y: number };
};

function wayOutOf(state: State, ctx: Ctx, fight: BossFight, kit: Kit, knight: Vec, tellS: number, mark: (fromDamage: number) => Kept, raised: readonly SolidShape[] = NONE_RAISED): WayOut | null {
  const boss = enemyById(state, fight.enemyId);
  const body = ctx.data.number('rider_body_radius_L');
  let rider = knight;
  let reach = reachOf(kit, tellS);
  let clear: WayOut['clear'] = null;
  let shoved = 0;
  if (boss && !boss.gone && dist(knight, boss.pos) < boss.radius + body - EDGE) {
    // No way out of the body is known without the rider's function: the check fails. Run from his own place
    // it would count him clear of the body in one step of the slide (moveRound sets a circle that lies over a
    // round solid on its edge at once), sooner than the game moves him, which rule 3 forbids.
    const way = ctx.modules.rider.shoveWay?.(state, ctx, boss, knight) ?? null;
    if (way === null) return null;
    const stride = kit.rideLs / ctx.data.stepHz;
    const ticks = Math.ceil(way.far / stride);
    reach -= ticks * stride;
    if (reach <= 0) return null;
    rider = { x: way.at.x, y: way.at.y };
    clear = { at: { x: way.at.x, y: way.at.y }, ticks };
    shoved = ticks;
  }
  const blows = blowsOf(state, ctx, fight, tellS);
  // With no shape read by its ticks (blowsOf) that can hurt in this tell the check is the one it was, to the last place.
  if (blows.length === 0) {
    const place = placeOf(state, ctx, fight, kit, boss, rider, reach, mark, raised, null);
    return place === null ? null : { clear, place };
  }
  // THE SHAPES OF OTHER BODIES, BY TIME (blowsOf). The ticks of his way: the way out of the boss's body where
  // he lay over it, then the ticks he waits where he stands, then his ride, then his stand at its end.
  const now = state.clock.tick;
  const stride = kit.rideLs / ctx.data.stepHz;
  // THE BLOW HE IS CAUGHT IN as the tell locks: one that lies over him and hurts then, the one thing he may
  // wait out where it lies over him (the lead's yes of 12:48 PM MT, Q2), and one that lies over him and is
  // yet to hurt, where no ride clears it before it does.
  // PICK (ENEMIES-bosses.md l.144 "Every tell leaves a way out the player can see", "run once at the moment
  // the tell locks", and l.145 "always has a way out, because it aims at the knight and its safe ground is a
  // sideways step"; addendum 008 rule 3 says the same of the boss's body, which "does not shut him in where
  // he can ride out of it"; the lead's ruling of Dec 7, 2026, 8:19 PM MT, "D, YES, as a working pick", with
  // his conditions (5) to (7)): a blow he is caught in refuses neither his wait in it nor his ride OUT of
  // it, up to the tick his circle is first clear of it; from then it refuses as every other does, and its
  // ground is no place all along. It hurts him whatever is told now: the tell that locks closes no way of
  // his by it. Without this a knight who stands still under an aimed volley is refused its later blows (the
  // Tracking Burst's third line, the last keg of a Keg Lob), and one who stands in the boss's own lingering
  // ground (the Charge's burning crack) is told nothing at all, a rest every time.
  // Whether a ride clears it: the nearest ground clear of it, as the crow flies, against the strides he has
  // before it hurts (Blow.far). No solid, wall or other blow is read there, so he is counted caught only
  // where the open floor would not save him: the strict side. A told mark over him that a ride can clear
  // is read as every other, no looser.
  // HIT SAFETY (condition (7); ENEMIES-behaviours.md l.39 "Do not rely on hit safety to approve a new
  // warning"): the safety the old mark's hit starts is read nowhere here: the place he must reach is clear
  // of the mark handed and of every shape read, that one among them, by their shapes. And no hit slows,
  // pushes or holds him (BALANCE-feel.md l.252, `rider_hit_push_L`: "no hit moves the knight", "The rider
  // keeps 100% steering control on every frame of a hit"), so the reach he has after that hit is the reach
  // reckoned.
  // To undo: keep of `held` only those that hurt on the lock's own tick, and hand `ride` nothing to spare.
  const held = blows.filter((b) => b.touches(knight) && (hurtsAt(b, now) || (b.from > now && b.far !== null && b.far(knight) > (b.from - now) * stride)));
  const struck = (at: Vec, tick: Tick, spared: readonly Blow[]): boolean => blows.some((b) => hurtsAt(b, tick) && !spared.includes(b) && b.touches(at));
  // The way out of the body is the shove's, no choice of his: only a blow he is not caught in refuses it.
  // PICK (addendum 008 rule 3 gives the way's end and its length, not his place on each tick of it): he is
  // read on the straight line from his place to its end, a tick a share. To undo: read the end alone.
  for (let i = 1; i <= shoved; i++) {
    const at = { x: knight.x + ((rider.x - knight.x) * i) / shoved, y: knight.y + ((rider.y - knight.y) * i) / shoved };
    if (struck(at, now + i, held)) return null;
  }
  const set = now + shoved;
  // PICK (ENEMIES-behaviours.md l.39 "checking swept travel against solids and hazard start/end times", "A
  // standstill answer counts if it remains safe"; the lead's yes of Dec 7, 2026, 12:48 PM MT, Q2): he may
  // wait where he stands and set out on the tick before a shape read by its ticks ends, so that his first
  // stride falls on the tick it hurts no more; the ticks waited are taken from his reach. The waits tried
  // are none and one for each such end: no other wait opens a way that these do not. To undo: try none only.
  const waits: number[] = [0];
  for (const b of blows) {
    const wait = b.to - 1 - set;
    if (wait > 0 && !waits.includes(wait)) waits.push(wait);
  }
  waits.sort((a, b) => a - b);
  let stood = 0;
  for (const wait of waits) {
    const left = reach - wait * stride;
    if (left < 0) break;
    // He stands through the wait: a blow he is not caught in at the lock may not come over him there. A wait
    // it refuses refuses every longer one.
    let safe = true;
    for (; stood < wait && safe; stood++) safe = !struck(rider, set + stood + 1, held);
    if (!safe) break;
    const out = set + wait;
    // PICK (ENEMIES-bosses.md l.144 "at least boss_safe_gap_L = 2.1 L wide between two danger marks"; the
    // lead's yes of 12:48 PM MT, Q3): a shape read by its ticks that hurts on a tick after he sets out forbids
    // its ground, grown by boss_safe_gap_L / 2, as the handed mark does, even where it ends while he rides or
    // before the strike; one that has ended by then forbids none. The strict side. To undo the growth: hand
    // `placeOf` the handed mark alone (the path and the stand below still keep him out of the shape itself).
    // To undo the rule to the strike: keep of `later` only those that hurt on the strike's own tick.
    const later = blows.filter((b) => b.to > out + 1);
    const whole = later.length === 0 ? mark : marksAsOne([mark, ...later.map((b) => b.mark)], true);
    // One ride, its ticks in turn: a blow he is caught in is spared up to the tick he is first clear of it.
    const ride = (): ((at: Vec, tick: Tick) => boolean) => {
      const inIt = held.filter((b) => b.touches(rider));
      return (at, tick) => {
        for (let i = inIt.length - 1; i >= 0; i--) if (!inIt[i]!.touches(at)) inIt.splice(i, 1);
        return struck(at, tick, inIt);
      };
    };
    const place = placeOf(state, ctx, fight, kit, boss, rider, left, whole, raised, { out, strike: now + ctx.ticks(tellS), ride, struck: (at, tick) => struck(at, tick, NO_BLOWS) });
    if (place !== null) return { clear, place };
  }
  return null;
}

/**
 * A shape that can hurt in a tell and is not the mark the check is handed (READING C; the lead's rulings of
 * Dec 7, 2026, 12:39 PM MT, "for shapes of OTHER bodies only, by liveAt and endAt", and 7:14 PM MT, a guard's
 * blow to come and the boss's own earlier marks): the ticks it hurts, from `from` up to and not on `to`;
 * whether the knight's hurt circle at a place touches it; and what it gives the check of the places.
 */
interface Blow {
  from: Tick;
  to: Tick;
  touches: (at: Vec) => boolean;
  /**
   * How far the nearest ground his circle is clear of it lies from a place, as the crow flies (nothing where
   * he is clear there). Null where the reading would be too long (a shape with a hole, whose hole may be the
   * nearer way; one a wall clips): such a blow yet to hurt is never one he is caught in (wayOutOf, `held`).
   */
  far: ((at: Vec) => number) | null;
  mark: (fromDamage: number) => Kept;
}
const NO_BLOWS: readonly Blow[] = Object.freeze([]);
const NO_TOLD: readonly ToldBlow[] = Object.freeze([]);

function hurtsAt(blow: Blow, tick: Tick): boolean {
  return blow.from <= tick && tick < blow.to;
}

/**
 * The ticks of a way the check of the places asks about: the tick he sets out, the strike, the touch of each
 * tick of one ride in turn (`ride`: a new one for each ride tried; wayOutOf, `held`), and the touch of a tick
 * of his stand at its end.
 */
interface Timed {
  out: Tick;
  strike: Tick;
  ride: () => (at: Vec, tick: Tick) => boolean;
  struck: (at: Vec, tick: Tick) => boolean;
}

/**
 * How far the nearest place that counts for a mark lies from a place: nothing where the place counts. The
 * nearest is the foot of the place on an edge or a corner, as placeOf finds it. Where none is found the
 * answer is nothing: the strict side of its one use (wayOutOf, `held`). No shape that comes here (blowsOf:
 * shapeMark of a shape with no hole) has none: each has an edge that counts along its whole length, the
 * outer circle of a round mark, a band, a fan or a piece, a side of a lane or a capsule, and every place has
 * a foot on it. So that last word is a guard for a shape yet to be written, and no test can reach it.
 */
function farFrom(kept: Kept, at: Vec): number {
  if (kept.counts(at)) return 0;
  let best = -1;
  const near = (p: Vec): void => {
    if (!kept.counts(p)) return;
    const d = dist(at, p);
    if (best < 0 || d < best) best = d;
  };
  for (const edge of kept.edges) {
    const feet = nearestOnEdge(edge, at);
    // A place at a circle's centre has no nearest point of it: every point of it is as near.
    if (feet.length === 0 && 'r' in edge) near({ x: edge.x + edge.r, y: edge.y });
    for (const p of feet) near(p);
  }
  for (const p of kept.corners) near(p);
  return Math.max(0, best);
}


/**
 * The shapes that hurt on a tick after the lock and up to the strike and are not the mark the check is
 * handed (ENEMIES-bosses.md l.144 "every mark live then"; ENEMIES-behaviours.md l.39 "check existing and new
 * damage shapes plus solid bodies, with hazard start and end times, through the latest scheduled hit").
 * 1. ANOTHER BODY'S (the lead's ruling of 12:39 PM MT): a hazard of the enemies' that is not laid under the
 *    boss's own id (a helper's, an elite's left on the field, one of the field: NO_MAKER).
 * 2. A GUARD'S BLOW TO COME (the lead's ruling of 7:14 PM MT, Q1: "a guard's blow to come counts in the
 *    boss's way-out check from the first frame of that blow's tell, by its locked shape with liveAt and
 *    endAt"; ENEMIES-behaviours.md l.37 "on its first frame a tell locks its origin, facing vector and
 *    endpoint"; ENEMIES-bosses.md l.485 "none may cut off the rider's way out"): a card that lays no mark
 *    lays its hazard on the strike's first tick, so in its tell the field holds no shape of it; the enemies'
 *    module says it (ToldBlow). It is read as a hazard in its tell is.
 * 3. THE BOSS'S OWN EARLIER MARKS (the lead's ruling of 7:14 PM MT, Q2: "every hazard of owner boss of this
 *    fight that is live at the lock is read as another body's (l.144, every mark live then)"): a hazard of
 *    owner 'boss', his own or a part's, and the giant's inherited move, which the enemies' module lays under
 *    his id.
 *    PICK (ENEMIES-bosses.md l.144 "every mark live then"; the ruling says "live at the lock" and "read as
 *    another body's"; another body's shape in its tell is read from its liveAt): a mark of his that is told
 *    and not live yet at the lock is read too, from the tick it goes live, where that falls before the
 *    strike or on it. The strict side. To undo: read of his own only those whose phase is 'live'.
 * PICK (the lead's yes of 12:48 PM MT, Q4; types.ts, Hazard.effect: "a hazard with `effect` never hurts"):
 * a hazard with an effect is not read here, nor one that is spent or seen and hurting no more (seenSpent).
 * A solid that stands is read as before, by solidsOf, and a solid a signature raises by `raised`. KNOWN GAPS,
 * nothing built: a patch that slows (l.144 gives the knight his plain speed and no slower), and a solid of
 * another body that is yet to rise (effect 'solid' in its tell) is no solid to this check before it stands.
 * The ticks are the rider's reader's own (src/sim/rider/way-out.ts, gather): a live hazard hurts from now, one
 * in its tell from `liveAt`, each up to and not on `endAt`.
 * PICK (Q4): a shape that moves (a shot, a dash written anew each tick) is read where it lies at the lock,
 * to its end: the check has no reading of where its maker moves it. To undo: leave out a hazard that says
 * `prev`.
 * PICK (ENEMIES-behaviours.md l.39 "with hazard start and end times, through the latest scheduled hit"; the
 * lead's ruling of Dec 7, 2026, 8:06 PM MT, "the exception is dropped: every hazard of owner boss that is
 * live or told at the lock is read by the shape and the times it holds at that lock, the kinds written anew
 * by their role among them"): the same holds of his own, with no exception: a hazard of his that its maker
 * writes anew while it is live (a bolt in flight, a row on the march) is read where it lies at the lock. For
 * a bolt in its tell that is its whole line, the ground it crosses to its last hit.
 * KNOWN GAP (the same ruling, condition (1)): live, such a hazard is the piece of that tick alone, read to
 * its end; the ground it flies on to in the ticks it has left is not read. The kind met at a lock is the
 * Tracking Burst (marksman.ts l.561, the piece of a bent bolt, and l.587, a whole bolt's): its later lines
 * lock while an earlier bolt flies (ENEMIES-bosses.md l.326, lines "0.5 s apart", each "fired 0.9 s after it
 * appears"; l.328, "each bolt 0.25 s"). THE BOUND, in steps of the world: a bolt has at most the card's
 * strike time left, 15 steps (0.25 s at the data's 60 steps a second); in land 7, where the bolt flies in
 * pieces, 3 steps (measured Dec 7, 2026 on replays/la7-5-all-seed-0.json: 7 locks with a bolt in flight, 2
 * to 3 steps left). BESIDE IT, boss_reach_margin_s: 0.3 s, 18 steps. The margin is the longer in every
 * land: a knight who waits the bolt out still has his ride. Both are held by a clause
 * (tests/sim/boss/wayout-others.test.ts, "the known gap"), so a role that lets a bolt fly longer than its
 * card or than the margin goes red. A row is read where it stands, not where it marches to (met at no lock
 * of the rides measured). The mend is its maker's: the ground swept through the last hit. To undo: leave
 * such a hazard out, as before.
 * PICK (the lead's yes of 12:48 PM MT, Q1; l.144 names no pad, the ClearancePad of l.39 is the regulars'):
 * a touch is the knight's own hurt circle (rider_hurt_radius_L) on the shape; a shape with a hole touches as
 * the contract's one rule says (touchesHoled), a clipped one not where a wall cuts it (clippedAt); for the
 * places the hole is filled and the clip not read (wholeOf: wrong toward danger only).
 */
function blowsOf(state: State, ctx: Ctx, fight: BossFight, tellS: number): Blow[] {
  const now = state.clock.tick;
  const strike = now + ctx.ticks(tellS);
  const hurt = ctx.data.number('rider_hurt_radius_L');
  const out: Blow[] = [];
  /** One shape with its ticks; `clipped`: the hazard whose walls' clip is read, null for a shape that is no hazard yet. */
  const read = (shape: HazardShape, from: Tick, to: Tick, clipped: Hazard | null): void => {
    // It hurts on no tick after the lock and up to the strike.
    if (!(to > now + 1) || from > strike || !(to > from)) return;
    const whole = shapeMark(wholeOf(shape));
    const near = whole(hurt);
    const touchesWhole = (at: Vec): boolean => !near.counts(at);
    const touches = isHoled(shape)
      ? (at: Vec): boolean => touchesHoled(shape, at.x, at.y, hurt, () => touchesWhole(at))
      : touchesWhole;
    const far = isHoled(shape) || clipped !== null ? null : (at: Vec): number => farFrom(near, at);
    out.push({ from, to, touches: clipped === null ? touches : (at) => touches(at) && !clippedAt(state, clipped, at.x, at.y), far, mark: whole });
  };
  for (const h of state.hazards) {
    if (h.phase === 'spent' || seenSpent(h) || h.effect !== undefined) continue;
    read(h.shape, h.phase === 'live' ? now : h.liveAt, h.endAt, h.clip === undefined ? null : h);
  }
  // The blows to come (the contract's EnemiesModule.toldBlows, src/sim/contract/modules.ts: "The boss asks it
  // in its own step, after `enemies.move` of that tick, and leaves out an entry whose `ownerId` is the
  // fight's own body"). The call is the contract's to leave out: an enemies' module that has none says no
  // blow to come. Every entry is read: a body may stand in the list more than once (a shot is one entry a ray).
  for (const told of ctx.modules.enemies.toldBlows?.(state, ctx) ?? NO_TOLD) {
    // The boss's own body tells through its kit or its role, whose marks are handed to the check.
    if (told.ownerId === fight.enemyId) continue;
    read(told.shape, told.liveAt, told.endAt, null);
  }
  return out;
}

/**
 * The place that counts and is in reach, or null (the check of wayOutOf from the place his ride starts at).
 * `timed` is null where no shape is read by its ticks (blowsOf): the check as it was. Else no tick of his way to
 * the place, nor of his stand there to the strike, may be struck (wayOutOf).
 */
function placeOf(state: State, ctx: Ctx, fight: BossFight, kit: Kit, boss: Enemy | undefined, rider: Vec, reach: number, mark: (fromDamage: number) => Kept, raised: readonly SolidShape[], timed: Timed | null): Vec | null {
  const body = ctx.data.number('rider_body_radius_L');
  const ring = fight.ring!;
  const fromSolid = kit.wayOutClearL / 2;
  const floor: Circle = { x: ring.x, y: ring.y, r: ring.r - fromSolid };
  const { edges, corners, counts } = mark(kit.safeGapL / 2);
  const places: Vec[] = [rider, ...nearestOn(floor, rider), ...corners];
  for (const edge of edges) places.push(...nearestOnEdge(edge, rider), ...edgesCross(edge, floor));
  // The props of the state's list and the boss's own body, a round solid of its own radius (its class is not read).
  const standing: readonly Solid[] = boss && !boss.gone
    ? [...solidsOf(state), { id: BODY_AS_SOLID, class: 'small', shape: solidCircle(boss.pos.x, boss.pos.y, boss.radius) }]
    : solidsOf(state);
  // PICK (ENEMIES-bosses.md l.144 "by a path clear of the ring wall, map walls, solid blocks and every mark
  // live then" names the solids that stand and none that is yet to stand): a solid a signature raises with
  // this mark (role.ts, Frame.wayOut, `raised`) is counted from the lock on as one that stands: no place on
  // it, no path across it. It never counts him clear sooner than the game does. To undo: drop the word.
  // With none the list is the one above, untouched.
  const solids: readonly Solid[] = raised.length === 0
    ? standing
    : [...standing, ...raised.map((shape): Solid => ({ id: RAISED_AS_SOLID, class: 'small', shape }))];
  // What the solids add to the edge of the ground that counts: each solid grown by the disk's half, and
  // the lines of sight past it. The nearest place may stand on one, or where one meets any other edge.
  const added: Edge[] = [];
  for (const solid of solids) added.push(...grownEdges(solid.shape, fromSolid), ...sightLines(solid.shape, rider, body));
  for (let i = 0; i < added.length; i++) {
    const edge = added[i]!;
    places.push(...nearestOnEdge(edge, rider), ...edgesCross(edge, floor));
    for (const other of edges) places.push(...edgesCross(edge, other));
    for (let k = i + 1; k < added.length; k++) places.push(...edgesCross(edge, added[k]!));
  }
  const stride = kit.rideLs / ctx.data.stepHz;
  // His way by time: no tick of the ride is struck, nor a tick of his stand at its end up to the strike.
  const ridden = timed === null ? undefined : (): ((x: number, y: number, i: number) => boolean) => {
    const struck = timed.ride();
    return (x, y, i) => !struck({ x, y }, timed.out + i);
  };
  const stands = timed === null ? undefined : (x: number, y: number, i: number): boolean => {
    for (let tick = timed.out + i + 1; tick <= timed.strike; tick++) if (timed.struck({ x, y }, tick)) return false;
    return true;
  };
  for (const p of places) {
    if (!counts(p) || !within(floor, p)) continue;
    if (!placeFree(solids, p.x, p.y, 0, fromSolid - EDGE)) continue;
    const dx = p.x - rider.x;
    const dy = p.y - rider.y;
    // No path is shorter than the straight line.
    if (Math.sqrt(dx * dx + dy * dy) - fromSolid > reach) continue;
    // The straight way there, for his body less the arithmetic's own width: a line of sight itself is clear.
    if (firstHit(solids, rider.x, rider.y, p.x, p.y, body - EDGE) === null) {
      if (ridden === undefined || ridesTo(NO_SOLIDS_IN_WAY, ring, rider, p, body, fromSolid, stride, Math.ceil(reach / stride), ridden(), stands)) return { x: p.x, y: p.y };
      continue;
    }
    if (ridesTo(solids, ring, rider, p, body, fromSolid, stride, Math.floor(reach / stride), ridden?.(), stands)) return { x: p.x, y: p.y };
  }
  return null;
}
/** The straight way with no solid in it, stepped a tick a stride (placeOf). */
const NO_SOLIDS_IN_WAY: readonly Solid[] = Object.freeze([]);

/**
 * True when a knight steered straight at a place gets his pivot within `near` of it in so many ticks, a solid
 * in his way sliding him along its edge as it does on the field (the contract's moveRound, by his body's
 * radius) and the ring's wall holding him.
 */
function ridesTo(solids: readonly Solid[], ring: { x: number; y: number; r: number }, from: Vec, to: Vec, body: number, near: number, stride: number, ticks: number, ridden?: (x: number, y: number, i: number) => boolean, stands?: (x: number, y: number, i: number) => boolean): boolean {
  let x = from.x;
  let y = from.y;
  const most = ring.r - body;
  for (let i = 0; ; i++) {
    const dx = to.x - x;
    const dy = to.y - y;
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d <= near) return stands === undefined || stands(x, y, i);
    if (i >= ticks) return false;
    const step = Math.min(stride, d);
    const next = moveRound(solids, x, y, body, (dx / d) * step, (dy / d) * step);
    const out = hypot(next.x - ring.x, next.y - ring.y);
    if (out > most && out > 0) {
      next.x = ring.x + ((next.x - ring.x) / out) * most;
      next.y = ring.y + ((next.y - ring.y) / out) * most;
    }
    // Held where he is, by a solid's face or in the corner of a solid and the wall: he gets no nearer.
    if (!placeFree(solids, next.x, next.y, body, -EDGE)) return false;
    const mx = next.x - x;
    const my = next.y - y;
    if (mx * mx + my * my <= EDGE * EDGE) return false;
    x = next.x;
    y = next.y;
    // By time (wayOutOf): the tick this stride ends on may not be struck.
    if (ridden !== undefined && !ridden(x, y, i + 1)) return false;
  }
}

/** A round mark: the centre of a clear disk keeps outside the mark grown by the distance. */
function roundMark(mark: Circle): (fromDamage: number) => Kept {
  return (fromDamage) => {
    const out: Circle = { x: mark.x, y: mark.y, r: mark.r + fromDamage };
    return { edges: [out], corners: [], counts: (p) => beyond(out, p) };
  };
}

/**
 * The Quake's gap with its middle at an angle (card B3, l.280): the centre of a clear disk keeps the distance
 * from both edges of the band, so the gap counts from where it is boss_safe_gap_L wide ("from 1.83 L from the
 * Ogre's centre, where it is 2.1 L wide"; LR471 (1) point 1 "in a wedge ... the largest circle that fits").
 * The ground inside the band's start is no way out (l.280): it is nearer the band than the distance.
 */
function gapMark(boss: Enemy, gap: number, mid: number): (fromDamage: number) => Kept {
  return (fromDamage) => {
    const half = gap / 2;
    const o = boss.pos;
    // The two edges of the gap, each moved into the gap by the distance, and where the two meet.
    const e1 = unitOf(mid - half);
    const e2 = unitOf(mid + half);
    const p1 = { x: o.x - e1.y * fromDamage, y: o.y + e1.x * fromDamage };
    const p2 = { x: o.x + e2.y * fromDamage, y: o.y - e2.x * fromDamage };
    const m = unitOf(mid);
    const apex = { x: o.x + (m.x * fromDamage) / unitOf(half).y, y: o.y + (m.y * fromDamage) / unitOf(half).y };
    return {
      edges: [{ p: p1, e: e1 }, { p: p2, e: e2 }],
      corners: [apex],
      counts: (p) => {
        const vx = p.x - o.x;
        const vy = p.y - o.y;
        return e1.x * vy - e1.y * vx >= fromDamage - EDGE && vx * e2.y - vy * e2.x >= fromDamage - EDGE;
      },
    };
  };
}

/**
 * The gaps of a land's own gap set as one mark of the way-out check (breaker.ts, BreakerSeams.gaps; LR29,
 * LA8-dawnreach-terrace.md l.52 "a place in a gap at least `boss_safe_gap_L` wide must be reachable"): a
 * place counts where it counts in any one of the gaps, each read as the kit's one gap is (gapMark). The
 * gaps do not meet, so the nearest place of them all is the nearest of one of them: no corner of two.
 */
function gapsMark(boss: Enemy, gaps: BreakerGaps): (fromDamage: number) => Kept {
  const marks = gaps.mids.map((mid) => gapMark(boss, gaps.width, mid));
  return (fromDamage) => {
    const each = marks.map((mark) => mark(fromDamage));
    return { edges: each.flatMap((kept) => kept.edges), corners: each.flatMap((kept) => kept.corners), counts: (p) => each.some((kept) => kept.counts(p)) };
  };
}

/**
 * The Bulwark Slam's mark with its gap's middle at an angle (card G4, ENEMIES-bosses.md l.659): two grounds
 * count. The gap behind the giant counts as the Quake's does, from where it is boss_safe_gap_L wide ("the gap
 * behind the giant counts from 1.49 L from its centre (LR471 (6) point 2)"); and "beyond 4 L counts", the
 * ground the distance or more outside the band's far edge. "Inside 1 L there is no room against the giant for
 * a rider to stand clear of the band": that ground does not count.
 */
function bulwarkMark(boss: Enemy, kit: Kit, mid: number): (fromDamage: number) => Kept {
  const b = kit.giant.bulwark;
  const gap = gapMark(boss, b.gap, mid);
  return (fromDamage) => {
    const inGap = gap(fromDamage);
    const out: Circle = { x: boss.pos.x, y: boss.pos.y, r: b.outerL + fromDamage };
    // The nearest place of two grounds is the nearest of one of them: no corner of the two is a nearest place.
    return { edges: [...inGap.edges, out], corners: inGap.corners, counts: (p) => inGap.counts(p) || beyond(out, p) };
  };
}

/** A fan from a point (the Hook's cone): the fan grown by the distance has an arc, two sides and three round corners. */
function fanMark(fan: Shape & { kind: 'sector' }): (fromDamage: number) => Kept {
  return (fromDamage) => {
    const o = { x: fan.x, y: fan.y };
    const e1 = unitOf(fan.dir - fan.halfAngle);
    const e2 = unitOf(fan.dir + fan.halfAngle);
    const d = unitOf(fan.dir);
    const side = unitOf(fan.halfAngle);
    return {
      edges: [
        { x: o.x, y: o.y, r: fan.rOuter + fromDamage },
        { x: o.x, y: o.y, r: fromDamage },
        { x: o.x + e1.x * fan.rOuter, y: o.y + e1.y * fan.rOuter, r: fromDamage },
        { x: o.x + e2.x * fan.rOuter, y: o.y + e2.y * fan.rOuter, r: fromDamage },
        { p: { x: o.x + e1.y * fromDamage, y: o.y - e1.x * fromDamage }, e: e1 },
        { p: { x: o.x - e2.y * fromDamage, y: o.y + e2.x * fromDamage }, e: e2 },
      ],
      corners: [],
      counts: (p) => {
        // The place as the fan sees it: along its middle line, and off it to either side.
        const vx = p.x - o.x;
        const vy = p.y - o.y;
        const along = vx * d.x + vy * d.y;
        const off = Math.abs(vy * d.x - vx * d.y);
        let away: number;
        if (side.x * off - side.y * along <= 0) away = Math.max(0, hypot(along, off) - fan.rOuter);
        else {
          const t = Math.min(fan.rOuter, Math.max(0, along * side.x + off * side.y));
          away = hypot(along - side.x * t, off - side.y * t);
        }
        return away >= fromDamage - EDGE;
      },
    };
  };
}

/**
 * A lane as its card draws it (the Charge's, a lunge's): its rectangle grown by the distance as a true
 * offset, two sides, two flat ends and four round corners (lane.ts, laneKept; the manager's ruling BUILD-36).
 */
function laneMark(lane: Lane): (fromDamage: number) => Kept {
  return (fromDamage) => laneKept(lane, fromDamage, EDGE);
}

/**
 * A capsule of the contract's shapes (a role's mark, role.ts, Frame.wayOut): the capsule grown by the
 * distance has two sides and two round ends.
 */
function capsuleMark(lane: Shape & { kind: 'capsule' }): (fromDamage: number) => Kept {
  return (fromDamage) => {
    const r = lane.r + fromDamage;
    const length = hypot(lane.x1 - lane.x0, lane.y1 - lane.y0);
    const e = length > 0 ? { x: (lane.x1 - lane.x0) / length, y: (lane.y1 - lane.y0) / length } : { x: 1, y: 0 };
    return {
      edges: [
        { x: lane.x0, y: lane.y0, r },
        { x: lane.x1, y: lane.y1, r },
        { p: { x: lane.x0 - e.y * r, y: lane.y0 + e.x * r }, e },
        { p: { x: lane.x0 + e.y * r, y: lane.y0 - e.x * r }, e },
      ],
      corners: [],
      counts: (p) => {
        const t = Math.min(length, Math.max(0, (p.x - lane.x0) * e.x + (p.y - lane.y0) * e.y));
        return hypot(p.x - lane.x0 - e.x * t, p.y - lane.y0 - e.y * t) >= r - EDGE;
      },
    };
  };
}

/**
 * A band round a point (a ring of the contract's shapes: the Skylord's shriek, a patch): the centre of a clear
 * disk keeps outside its outer edge grown by the distance or, where the band's hole is wider than that,
 * inside its inner edge drawn in by it.
 */
function bandMark(band: Shape & { kind: 'ring' }): (fromDamage: number) => Kept {
  return (fromDamage) => {
    const out: Circle = { x: band.x, y: band.y, r: band.rOuter + fromDamage };
    const hole = band.rInner - fromDamage;
    const edges: Edge[] = [out];
    const inner: Circle | null = hole > 0 ? { x: band.x, y: band.y, r: hole } : null;
    if (inner) edges.push(inner);
    return { edges, corners: [], counts: (p) => beyond(out, p) || (inner !== null && within(inner, p)) };
  };
}

/**
 * A piece of a band (a sector whose inner edge is not its point): as the fan, with the inner arc drawn in by
 * the distance where the hole is wider than it, and a round corner at each of its four ends.
 */
function pieceMark(piece: Shape & { kind: 'sector' }): (fromDamage: number) => Kept {
  return (fromDamage) => {
    const o = { x: piece.x, y: piece.y };
    const e1 = unitOf(piece.dir - piece.halfAngle);
    const e2 = unitOf(piece.dir + piece.halfAngle);
    const d = unitOf(piece.dir);
    const side = unitOf(piece.halfAngle);
    const edges: Edge[] = [{ x: o.x, y: o.y, r: piece.rOuter + fromDamage }];
    if (piece.rInner - fromDamage > 0) edges.push({ x: o.x, y: o.y, r: piece.rInner - fromDamage });
    for (const e of [e1, e2]) {
      for (const r of [piece.rInner, piece.rOuter]) edges.push({ x: o.x + e.x * r, y: o.y + e.y * r, r: fromDamage });
    }
    edges.push({ p: { x: o.x + e1.y * fromDamage, y: o.y - e1.x * fromDamage }, e: e1 }, { p: { x: o.x - e2.y * fromDamage, y: o.y + e2.x * fromDamage }, e: e2 });
    return {
      edges,
      corners: [],
      counts: (p) => {
        // The place as the piece sees it: along its middle line, and off it to either side.
        const vx = p.x - o.x;
        const vy = p.y - o.y;
        const along = vx * d.x + vy * d.y;
        const off = Math.abs(vy * d.x - vx * d.y);
        let away: number;
        if (side.x * off - side.y * along <= 0) {
          const far = hypot(along, off);
          away = Math.max(0, far - piece.rOuter, piece.rInner - far);
        } else {
          const t = Math.min(piece.rOuter, Math.max(piece.rInner, along * side.x + off * side.y));
          away = hypot(along - side.x * t, off - side.y * t);
        }
        return away >= fromDamage - EDGE;
      },
    };
  };
}

/**
 * The mark of one shape of the contract, as the way-out check reads it. A box (the contract's AnyShape; the
 * lead's word of Dec 3, 2026, 5:27 PM MT: "opened so a box can be laid and checked") is read as the lane it
 * is: its rectangle grown as a true offset (laneMark).
 */
function shapeMark(shape: AnyShape): (fromDamage: number) => Kept {
  switch (shape.kind) {
    case 'box':
      return laneMark({ x0: shape.x - shape.hx, y0: shape.y - shape.hy, x1: shape.x + shape.hx, y1: shape.y + shape.hy, r: shape.w });
    case 'circle':
      return roundMark({ x: shape.x, y: shape.y, r: shape.r });
    case 'capsule':
      return capsuleMark(shape);
    case 'ring':
      return bandMark(shape);
    case 'sector':
      return shape.rInner > 0 ? pieceMark(shape) : fanMark(shape);
  }
}

/**
 * Several shapes that lock together and are checked as one mark (role.ts, Frame.wayOut: the two sides of the
 * Muster Line's aisle, the knives of one flick; LR471 (3) point 2): a place counts when it counts for each.
 * The nearest place that counts may stand where the edges of two of them meet, or where two edges of one
 * meet at an angle (the two sides of a fan wider than a half turn): every crossing of two of the edges is a
 * corner of the whole.
 */
function shapesMark(shapes: readonly AnyShape[], inGap?: (centre: Vec) => boolean): (fromDamage: number) => Kept {
  const all = marksAsOne(shapes.map((shape) => shapeMark(shape)), shapes.length > 1 || shapes.some((shape) => shape.kind === 'sector'));
  if (!inGap) return all;
  // Test every candidate, not just the first clear disk: it may lie
  // outside the fan even when the advertised opening is reachable.
  return distance => {
    const kept = all(distance);
    return { ...kept, counts: p => inGap(p) && kept.counts(p) };
  };
}

/** Marks checked as one (shapesMark): `cross` where the edges of the whole may meet at an angle. */
function marksAsOne(marks: readonly ((fromDamage: number) => Kept)[], cross: boolean): (fromDamage: number) => Kept {
  return (fromDamage) => {
    const each = marks.map((mark) => mark(fromDamage));
    const edges: Edge[] = [];
    const corners: Vec[] = [];
    for (const kept of each) {
      edges.push(...kept.edges);
      corners.push(...kept.corners);
    }
    if (cross) {
      for (let i = 0; i < edges.length; i++) for (let k = i + 1; k < edges.length; k++) corners.push(...edgesCross(edges[i]!, edges[k]!));
    }
    return { edges, corners, counts: (p) => each.every((kept) => kept.counts(p)) };
  };
}

/**
 * Where the Quake's gap goes (card B3, l.280; LR29): its middle sits gap_offset round from the line between
 * the Ogre and the rider, on the left in odd loops (the first, the third) and the right in even ones. If that
 * gap is out of the rider's reach or off the floor it turns toward the rider, a step at a time, until it is in
 * reach. Gives null when even a gap on the rider's own line is not: the attack is then swapped (l.144).
 * PICK (l.280): "left" is read as seen from the Ogre looking at the rider, on a ground whose y grows down the
 * screen: the aim less the offset. The right is the aim plus the offset.
 */
function quakeGap(state: State, ctx: Ctx, fight: BossFight, boss: Enemy, kit: Kit, rider: Vec, tellS: number): number | null {
  const own = bossOwn(fight);
  const q = kit.breaker.quake;
  const side = own.loop % 2 === 0 ? -1 : 1;
  if (!(q.gapTurnStep > 0)) throw new Error('the step by which the Quake gap turns is not above nothing');
  for (let offset = q.gapOffset; ; offset -= q.gapTurnStep) {
    const off = Math.max(0, offset);
    const mid = own.aim + side * off;
    if (wayOut(state, ctx, fight, kit, rider, tellS, gapMark(boss, q.gap, mid))) return wrap(mid);
    if (off <= 0) return null;
  }
}


/**
 * Lingering ground of the boss, which a Rise again leaves lying (ENEMIES-bosses.md l.196; LR34; the lead's
 * ruling of Dec 11, 2026, 2:14 PM MT: "A floor that burns on the clock of lingering ground is lingering
 * ground; the plan keeps it and takes only its hurt, for the safety window; attacks in flight and marks alone
 * are cleared"): a mark that is live, stays, and lands again by a clock of its own (the contract's H3,
 * Hazard.again `{ every }`: ENEMIES-bosses.md l.158, "one Graze at most once a second, on one shared clock").
 * In the frame's kits one maker lays such a floor today: the Cracked Step Plates of Land 6 (breaker-la6.ts).
 * A mark in its tell, a strike that lands once, and one that stays without that clock (a lane that is run)
 * are none.
 * PICK (the ruling's "the clock of lingering ground" names no word of a mark; J 156): the clock is read off
 * the mark, `again` with an `every`. "Live and stays" alone would keep an attack in flight, a Charge's run
 * lane. To undo: a word of the signature's own that names its floor, asked by the frame.
 */
function lingers(h: Hazard): boolean {
  return h.phase === 'live' && !h.once && typeof h.again === 'object';
}

/**
 * The plain attack of a role fails the check itself (l.145 "If the plain attack itself would fail the check
 * (the knight pinned against a wall by a block), the boss takes its rest instead"): the rest of the land takes
 * the attack's place, with no mark laid, and the loop goes on as written (l.144 "There is no mirrored copy and
 * no skipping ahead"). The manager's ruling of Dec 2, 2026, 10:43 PM MT, Part 1 point 3: after the rest that
 * took an attack's place the loop's own rest follows, two rests and then the next place; at the loop's last
 * place the rest and then the opening. A giant's inherited slot never comes here (hookHolds).
 * While the rest stands in an attack's place the bag names no attack (own.attack is ''): by that the rest's
 * end knows it (nextPhase).
 * A giant whose added attack was swapped for its plain attack, which fails the check too, rests in the attack's
 * place and then opens, as a named boss does at its loop's last place: the manager's addendum 010, rule 4
 * ("the land's rest stands in the place, and then the opening"), which sends a giant the same way where the
 * When of its added attack does not hold and its inherited move cannot start either (beginStep).
 */
function restInstead(state: State, ctx: Ctx, fight: BossFight, gives = true): void {
  const own = bossOwn(fight);
  own.attack = '';
  if (gives) own.gives = true;
  restBegins(state, ctx, fight);
}

/**
 * IT GIVES GROUND (the manager's BUILD-55, point 3, Dec 4, 2026, 9:44 AM MT, ruled in Brandon's place: "ON NO
 * FIELD IS THERE A PLACE WHERE A KNIGHT WHO STANDS STILL IS NEVER ATTACKED." "It is the boss's place: a boss
 * whose own body, with a wall or a corner, leaves its attacks no way out does not stand there for a whole
 * loop. How is its builder's (it gives ground at its own gait until a way opens, it turns the Quake's gap as
 * the card already has it), with no step in one frame, no knight moved and no attack that is not on its
 * card."). ENEMIES-bosses.md l.144 stays whole: every tell is checked as before, and the rest of l.145 stands
 * in the place of the attack that failed. What moves is where the boss goes in that rest.
 * MEASURED before it (tests/sim/boss/still-knight.test.ts, the Walled Courtyard of LA1.3): an Ogre born on a
 * wall's line walked down the wall to a knight tucked in the corner and stood against him. Its Charge had no
 * run (it leaned on the wall he leaned on, its aim a hair into it), and its Smash and its Quake had no way out
 * (its body shut the corner: he could not pass between it and the other wall). In its rests it walked at him,
 * so it stood there for every loop and told nothing.
 * PICK (ENEMIES-bosses.md l.145 names the rest and not where the boss goes in it; the manager's "How is its
 * builder's"; the lead's order of 9:56 AM MT, the pick said in my mail of 10:04 AM MT):
 * from a rest laid in an attack's place to the tick the loop's next place begins (that rest and the loop's own
 * rest after it, or that rest alone before the opening), the boss walks toward the ring's middle instead of at
 * the rider: at the pace of its rest (paceOf: Walk, a giant never faster than its gait), a stride a tick, slid
 * by the solids as its walk is, and round the knight's body as round a solid, so it never walks into him. At
 * the middle it stands. The next place is tried as written. Toward the middle and not straight back from him,
 * because a boss that backs along the wall he leans on still leans on it, and its Charge has no run there.
 * A boss that already lies over him (addendum 008) takes no step that brings it nearer him. To undo: drop
 * `gives` in restInstead.
 * NOT GIVEN: a rest for a Charge that a prop at the Ogre's own body leaves no run of (runLane's PICK): there
 * it walks on round the prop, as built. A map's wall has no way round: there it gives ground.
 *
 * backsOff: A GIANT WHOSE LUNGE A SOLID CUTS UNDER ITS MARK'S WIDTH GIVES GROUND AWAY FROM THE RIDER (the
 * lead's ruling of Dec 7, 2026, 12:28 AM MT, the mapper's row O1885: "A lunge whose lane a SOLID cuts to under
 * its marks width is not laid"; BUILD-55 above: "it gives ground at its own gait until a way opens"). FOUND
 * by tests/sim/boss/giant-lunge-short-lane.test.ts: with that ruling alone a knight who stands still beside a
 * prop is never attacked by a giant made of the Pack Flanker or of the Charger, whose every attack is a lunge:
 * each lane at him passes the prop and is cut under the width, the giant walks up to him, is refused in its
 * three places, gives ground toward the ring's middle (which he may stand at, or between it and which he may
 * stand) and walks up again. The Ogre has its Smash and its Quake, which are no lanes; these two have none.
 * PICK (BUILD-55 leaves the how to the builder; no line of the plan says where a refused giant goes): in the
 * rest that stands in an attack's place, on every tick on which a solid cuts the lane of the giant's plain
 * lunge at its plain aim under the mark's width (lungeCutHere, the ruling's own measure), the giant takes its
 * stride straight away from the rider and not toward the ring's middle, slid by the solids and held in the
 * ring as ever; on the first tick the lane is free for the width it stands, until the loop's next place
 * begins and tries the lunge from there. By my reckoning (no test holds it for every shape) a body that
 * touches a solid and the knight at once has its lane free for the width once it has backed the width off: a
 * solid with no hollow lies wholly to the side of the line between them or wholly behind it. Where the rest
 * ends before the way has opened (the
 * Giant Ram's mark is as wide as the land's rest at Walk is long, to a tick; a slowed giant walks less), it
 * backs on in the inherited slot that follows, at its gait, on every tick on which its try fails, the lane
 * is still so cut and the rider is in the range of the card's When (backsOn): it never backs out of the range
 * it may lunge from. Addendum 005, rule 2 ("while it is open the giant walks at the rider and tries on every
 * tick") stands for every other tick of a slot: the try is made on every tick as written. A giant whose lane
 * was never so cut in that rest goes to the middle as before; every other boss does. To undo: drop the block
 * of lungeCutHere and the line after it in giveGround, and `backs` in beginStep and in the loop's walk up.
 *
 * THE LAST RESORT (the lead's ruling of Dec 7, 2026, 1:23 AM MT, which rules backsOff "(A), as built" and
 * adds: "Where a refused giant cannot give ground the width through one whole rest (the ring wall or a second
 * solid at his back), the lunge is laid as the plan lays it, cut at the solid, even under its marks width: a
 * short lane is a smaller fault than a knight who is never attacked." ENEMIES-bosses.md l.636 to l.641, l.154
 * "a mark that would pass the ring wall, a map wall or a solid block is drawn only up to it"). FOUND by
 * tests/sim/boss/giant-last-resort.test.ts: such a giant stood where it stood, and the knight who stands still
 * beside it was never attacked.
 * PICK (the ruling names the wall or a second solid at its back and no measure of "cannot give ground";
 * ENEMIES-bosses.md l.636 to l.641 name none): a tick on which it backs off and does not come to the place
 * its whole stride straight away from him leads to (a solid or the ring's wall stopped it or turned it, or
 * it stands on his very middle) is a tick it could not give ground on (own.held). When it has had as many
 * such ticks as the land's rest is long, since its last lunge was told, its lunge is no longer refused for a
 * solid's cut under the width (lungeFrom, lastResort): the next try lays it, cut at the solid. The count is
 * spent when a lunge is told (startLunges) and when it walks at him with its lane not so cut. A giant that
 * backs off freely is never counted: slowed, it backs on as built, however long. A giant that slides along a
 * wall for a whole rest's ticks without its way opening is counted, as one that stands (MEASURED on the
 * fields of land 1, tests/sim/boss/giant-no-room.measure.test.ts and my report J 79: most of those so counted
 * never open their way by sliding on). To undo: drop `held` in giveGround and lastResort's one reader.
 * NOT CURED BY IT (my report J 79): where the lane the last resort would lay is shorter than one tick of the
 * lunge, nothing is laid, as before (lungeFrom); it backs on as built (backsOn). The measure finds no such
 * pair on the fields of land 1.
 */
function giveGround(state: State, ctx: Ctx, fight: BossFight, boss: Enemy): void {
  const kit = kitFor(state, ctx);
  const own = bossOwn(fight);
  const ring = fight.ring!;
  const from = { x: boss.pos.x, y: boss.pos.y };
  const rider = state.rider.pos;
  const body = ctx.data.number('rider_body_radius_L');
  const was = dist(rider, from);
  const over = was < boss.radius + body - EDGE;
  const props = solidsFor(state, boss);
  const solids: readonly Solid[] = over ? props : [...props, { id: KNIGHT_AS_SOLID, class: 'small', shape: solidCircle(rider.x, rider.y, body) }];
  const pace = (paceOf(kit, own) * boss.slowMult) / ctx.data.stepHz;
  // A GIANT WHOSE LUNGE A SOLID CUTS UNDER ITS WIDTH BACKS OFF FROM HIM (backsOff).
  if (lungeCutHere(state, kit, own, boss)) {
    own.backs = true;
    // On his very middle no way leads away from him.
    if (was <= EDGE) {
      own.held = (own.held ?? 0) + 1;
      return;
    }
    // Where its whole stride straight away from him leads.
    const whole = { x: from.x + ((from.x - rider.x) / was) * pace, y: from.y + ((from.y - rider.y) / was) * pace };
    const to = moveRound(solids, from.x, from.y, boss.radius, whole.x - from.x, whole.y - from.y);
    if (placeFree(solids, to.x, to.y, boss.radius, -EDGE)) {
      boss.pos.x = to.x;
      boss.pos.y = to.y;
      holdInRing(fight, boss);
      // The ring's wall may put it back into a solid, or nearer him while it lies over him: it then stands
      // where it stood at the tick's start (walk).
      if (!placeFree(solids, boss.pos.x, boss.pos.y, boss.radius, -EDGE) || (over && dist(rider, boss.pos) < was)) {
        boss.pos.x = from.x;
        boss.pos.y = from.y;
      }
    }
    // THE LAST RESORT'S COUNT: a tick on which it did not come to that place.
    if (dist(boss.pos, whole) > EDGE) own.held = (own.held ?? 0) + 1;
    return;
  }
  // The way has opened: it stands, and the loop's next place tries the lunge from here.
  if (own.backs) return;
  const far = dist(ring, from);
  if (far <= EDGE) return;
  const stride = Math.min(far, pace);
  const to = moveRound(solids, from.x, from.y, boss.radius, ((ring.x - from.x) / far) * stride, ((ring.y - from.y) / far) * stride);
  // Over him, it takes no step toward him; held in the corner of two solids, it stands where it stood.
  if ((over && dist(rider, to) < was) || !placeFree(solids, to.x, to.y, boss.radius, -EDGE)) return;
  boss.pos.x = to.x;
  boss.pos.y = to.y;
  holdInRing(fight, boss);
}

/**
 * A rest of the loop begins, the land's rest long. Its moment is said for the body whose cue is keyed to it
 * (beats.ts, `sayMoment`; B241, the Giant Frost Draugr's groan, game-plan/sound/cues.tsv: "the rest (pose 2,
 * the slow chest heave), once in a rest").
 * PICK (the cue's words name "a rest" and not the rest after a Rise again, ENEMIES-bosses.md l.196 "returns
 * to its rest pose"): the moment is said for a rest of the loop, and not after a Rise again. To undo: the
 * same call in `rest`.
 */
function restBegins(state: State, ctx: Ctx, fight: BossFight): void {
  const own = bossOwn(fight);
  own.phase = 'rest';
  own.until = state.clock.tick + ctx.ticks(kitFor(state, ctx).restS);
  if (own.beats.who !== null) sayMoment(ctx, own.beats.who, 'B241');
}

/** The aim a tell locks: at the rider; the body's last facing when he stands on its very centre. */
function aimOf(own: BossOwn, boss: Enemy, rider: Vec): number {
  return dist(rider, boss.pos) > 0 ? atan2(rider.y - boss.pos.y, rider.x - boss.pos.x) : own.face;
}

/**
 * The length of an attack's tell. The first loop of a boss's first fight plays every tell longer (l.146); each
 * boss of LA1.1 is met once. After a Rise again the loop starts again with plain tells (LR34; l.196; the
 * contract's revision 1, line 14).
 */
function tellOf(kit: Kit, own: BossOwn, card: AttackTimes): number {
  return card.tellS + (own.loop === 0 && !own.rose ? kit.firstLoopExtraTellS : 0);
}

/**
 * The fan of a Giant Hook or a Giant Shield Shove aimed along an angle, as long as the card's reach. The
 * Hook's is from the body's front (l.153 "a lane, cone or line starts at the front edge of the boss's body").
 * PICK (ENEMIES-behaviours.md l.193, the Giant Shield Shove, "2.25 L long, 70-degree stationary Cone at the
 * body's feet", against ENEMIES-bosses.md l.153, the front edge, of which l.150 says "A card says so when it
 * differs"): the Shove's fan is from the body's feet, its centre, as its card writes it and as the Giant
 * Cut-in's lane is. To undo: one word in fanFrom.
 */
function fanOf(boss: Enemy, move: 'hook' | 'shove', kit: Kit, aim: number): Shape & { kind: 'sector' } {
  const card = move === 'hook' ? kit.giant.hook : kit.giant.shove;
  const f = fanFrom(boss, move, aim);
  return { kind: 'sector', x: f.x, y: f.y, rInner: 0, rOuter: card.reachL, dir: aim, halfAngle: card.halfAngle };
}

/** Where a giant's fan starts: the Hook's at the body's front, the Shove's at its feet (fanOf). */
function fanFrom(boss: Enemy, move: 'hook' | 'shove', aim: number): Vec {
  return move === 'hook' ? front(boss, aim) : { x: boss.pos.x, y: boss.pos.y };
}

/**
 * The When of the Bulwark Slam (card G4, ENEMIES-bosses.md l.658 "the rider is within 4 L").
 * The range is measured from centre to centre (addendum 010, rule 6: "A When's range is measured from the
 * giant's middle to the rider's middle").
 */
function bulwarkHolds(state: State, ctx: Ctx, boss: Enemy): boolean {
  return dist(state.rider.pos, boss.pos) <= kitFor(state, ctx).giant.bulwark.withinL;
}

/** A giant's inherited move (ENEMIES-bosses.md l.610 to l.613, the table's second column). */
function inheritedOf(own: BossOwn): AttackName {
  return own.giant === 'Pack Flanker' ? 'cutin' : own.giant === 'Charger' ? 'ram' : own.giant === 'Heavy' ? 'shove' : 'hook';
}

/** A giant's added attack (the same table's third column). */
function addedOf(own: BossOwn): AttackName {
  return own.giant === 'Pack Flanker' ? 'pounce' : own.giant === 'Charger' ? 'wallbreaker' : own.giant === 'Heavy' ? 'bulwark' : 'warcry';
}

/** The plain attack of a role, which aims at the knight and whose safe ground is a sideways step (l.145). */
function plainOf(own: BossOwn): AttackName {
  return own.kind === 'giant' ? inheritedOf(own) : 'charge';
}

// ---------------------------------------------------------------------------------------------------
// A giant's lunges: the Giant Cut-in and the Pounce Chain

/** The place a length along a lane from its start. */
function along(l: { x: number; y: number; aim: number }, s: number): Vec {
  return { x: l.x + cos(l.aim) * s, y: l.y + sin(l.aim) * s };
}

/** How far a lunge goes in one tick at its card's pace: the lane's length over the ticks of a whole lunge. */
function lungeStride(ctx: Ctx, card: AttackTimes & LungeLane): number {
  return card.longL / Math.max(1, ctx.ticks(card.strikeS ?? 0));
}

/** The ticks a lunge takes over a length of travel, at its card's pace: a whole lane takes the card's time. */
function lungeTicks(ctx: Ctx, card: AttackTimes & LungeLane, travel: number): number {
  return Math.max(1, ctx.ticks(((card.strikeS ?? 0) * travel) / card.longL));
}

/**
 * The lane of a lunge from a place along an aim (ENEMIES-behaviours.md l.155 "2.25 L long by 1.30 L wide,
 * straight ... S3 lands at the endpoint or earlier blocked stop. Stop on solid terrain; no separate endpoint
 * hit"; card G2, ENEMIES-bosses.md l.638): the body travels the lane's length, or as far as the ring wall or
 * a solid lets it. Null where that leaves no run.
 * RULED (the lead, Dec 11, 2026, 4:36 PM MT, the keeper's row O3219, his word of 6:52 PM: "a giants lane
 * starts at the front edge of his body, by ENEMIES-bosses.md l.153 ... with l.601 (a giant runs every boss
 * rule of section 1); the pick ... the centre, falls"): the lane starts at the body's front edge, as a
 * Breaker's does, and is as long as the body travels; the body's own travel is not changed by it (lungeLane).
 * What is given back here is where the BODY starts, its feet, and how far it travels. My PICK of the centre
 * (from ENEMIES-behaviours.md l.127, the regular's "feet-side edge at the locked origin") is ended. The
 * Giant Shield Shove keeps its fan at the body's feet: its own card says so (fanOf), and "a cards own word
 * of place stands before the general line" (the same word of the lead).
 * CARDS OF A LANE THAT SAY A WORD OF PLACE (the same word: "say such a case in your record"; J 163):
 * card G2 "each next one from the end of the last" (showNextLane, RULED there); card G3 "ending in a
 * Landing ring" (layEndRing, RULED there); the Giant Ram's tell "bright sweep from the lead foot to far
 * rim" (ENEMIES-behaviours.md l.228) is the paint's sweep and gives no measure: the lane is the general
 * line's.
 * PICK (l.155 names no measure of the stop): the lunge ends where the body's front meets the ring wall, as a
 * Charge's lane does, and where its body, by its own radius as every ground body's, meets a solid.
 * PICK (l.152 "on a clear flank"; no line says how clear): a lane cut shorter than one tick of the lunge at
 * its pace is no clear flank, so no lunge is told along it.
 * RULED (the lead, Dec 7, 2026, 12:28 AM MT): nor is a lane that a solid cuts under its mark's width; the ring
 * wall's cut stays measured by the tick alone. RULED (the lead, Dec 7, 2026, 1:23 AM MT): but for the last
 * resort of a giant that cannot give ground (giveGround, lastResort).
 * No Wall Stun follows a lunge that the wall cut short: the Wall Stun is the Breaker's (ENEMIES-bosses.md
 * l.263) and the card says "no separate endpoint hit".
 */
function lungeFrom(state: State, ctx: Ctx, fight: BossFight, boss: Enemy, card: AttackTimes & LungeLane, from: Vec, aim: number): { x: number; y: number; aim: number; travel: number } | null {
  const u = unitOf(aim);
  const wall = toRingWall(fight.ring!, { x: from.x + u.x * boss.hurtRadius, y: from.y + u.y * boss.hurtRadius }, aim);
  const met = lungeMeets(state, boss, card, from, aim);
  const travel = Math.min(card.longL, wall, met === null ? card.longL : met.t * card.longL);
  if (travel < lungeStride(ctx, card)) return null;
  // A LANE A SOLID CUTS UNDER ITS MARK'S WIDTH IS NO LUNGE (the lead's ruling of Dec 7, 2026, 12:28 AM MT, the
  // mapper's row O1885, on my count of rides of LA1.2 and LA1.4: of 59 lunges told, 4 lay along a lane that a
  // solid cut under its width, the shortest 0.27 L of a mark 1.3 L wide: a plate across the aim, as the
  // Ogre's short Charge was, runLane): "A lunge whose lane a SOLID cuts to under its marks width is not laid;
  // by the plans own pattern that lane and the ones after it are cancelled and recovery starts after the last
  // lunge; where it is the FIRST lane the card is not begun, as the Ogres charge is not begun under 1 length
  // free of a solid. The ring wall stays as it is." (ENEMIES-bosses.md l.638, l.641.) Each caller takes this
  // null as it takes the one above: an inherited slot stays open and tries on, an added attack falls to its
  // plain one and that to the land's rest, a later lane of a Pounce Chain is cancelled (showNextLane).
  // THE LAST RESORT (giveGround): a giant that could not give ground through one whole rest lays it all the same.
  if (cutUnderWidth(met, card) && !lastResort(ctx, kitFor(state, ctx), bossOwn(fight))) return null;
  return { x: from.x, y: from.y, aim, travel };
}

/** The first solid a lunge's body meets along its lane from a place along an aim, by its own radius (lungeFrom); null where it meets none in the lane's length. */
function lungeMeets(state: State, boss: Enemy, card: LungeLane, from: Vec, aim: number): SolidHit | null {
  const u = unitOf(aim);
  return firstHit(solidsOf(state), from.x, from.y, from.x + u.x * card.longL, from.y + u.y * card.longL, boss.radius - EDGE);
}

/**
 * A giant that backed off in a rest (giveGround, backsOff) and whose rest ended before the way opened backs
 * on in the inherited slot that follows: while a solid still cuts its lane under the width and the rider is
 * in the range of its card's When, so that it never backs out of the range it may lunge from.
 */
function backsOn(state: State, kit: Kit, own: BossOwn, boss: Enemy): boolean {
  const move = plainOf(own);
  return isInherited(move) && inheritedRange(state, kit, boss, move) && lungeCutHere(state, kit, own, boss);
}

/**
 * THE LAST RESORT (giveGround; the lead's ruling of Dec 7, 2026, 1:23 AM MT): the giant could not give ground
 * on as many ticks as the land's rest is long, "through one whole rest".
 */
function lastResort(ctx: Ctx, kit: Kit, own: BossOwn): boolean {
  return own.held !== undefined && own.held >= ctx.ticks(kit.restS);
}

/** A solid cuts a lunge's lane under its mark's width (lungeFrom, the ruling of Dec 7, 2026, 12:28 AM MT). */
function cutUnderWidth(met: SolidHit | null, card: LungeLane): boolean {
  return met !== null && met.t * card.longL < card.wideL;
}

/**
 * A giant whose plain attack is a lunge stands where a solid cuts that lunge's lane, at its plain aim, under
 * its mark's width: where the ruling of Dec 7, 2026, 12:28 AM MT lets it tell no lunge (giveGround).
 */
function lungeCutHere(state: State, kit: Kit, own: BossOwn, boss: Enemy): boolean {
  if (own.kind !== 'giant') return false;
  const move = plainOf(own);
  if (move !== 'cutin' && move !== 'ram') return false;
  const card = move === 'cutin' ? kit.giant.cutin : kit.giant.ram;
  return cutUnderWidth(lungeMeets(state, boss, card, boss.pos, lungeAim(state, kit, own, boss, move)), card);
}

/**
 * A lunge's lane as its card draws it: square-ended, as wide as the card says, from the body's front edge
 * (ENEMIES-bosses.md l.153; the ruling of row O3219, lungeFrom) to where its front stops: as long as the body
 * travels. `front` is the body's front edge from its centre, its hurt radius (the PICK of `front`).
 */
function lungeLane(card: LungeLane, l: { x: number; y: number; aim: number; travel: number }, front: number): Lane {
  const start = along(l, front);
  const end = along(l, front + l.travel);
  return { x0: start.x, y0: start.y, x1: end.x, y1: end.y, r: card.wideL / 2 };
}

/**
 * The shape a lunge's lane is told by, and so the ground its lunge may hurt on: the lane's rectangle, the
 * contract's box, long or short (lane.ts, laneTold; the stand-in capsule of the ruling BUILD-36 is ended, the
 * keeper's rows O779 and O842).
 */
function lungeTold(card: LungeLane, l: { x: number; y: number; aim: number; travel: number }, front: number): HazardShape {
  return laneTold(lungeLane(card, l, front));
}

/**
 * What hurts in a tick of a lunge, the body having gone from `s0` to `s1` along its lane (l.155 "Leading
 * body 1.30 L deep, clipped inside lane, Hit once on overlap during travel").
 * PICK (the same line gives the depth and no shape): a round body, half the depth its radius, kept inside
 * the lane's two ends; a tick hurts on the ground it swept. With the card's numbers the depth is the lane's
 * width, so it fills the lane and never leaves the shape that was told.
 * PICK (row O3219: the lane starts at the body's front edge, lungeLane; "Leading body", and ENEMIES-bosses.md
 * l.155 "a travelling body hurts only with its leading edge ... at its front"): the round body is the
 * giant's LEADING part: its foremost point is the body's front edge, so its middle lies half the depth
 * behind the front. At the lunge's end it reaches the lane's far end, where the front stops.
 * To undo: `s0` and `s1` in the place of `s0 - rho` and `s1 - rho` (the round body on the front edge itself).
 * RULED (the lead, Dec 11, 2026, 8:21 PM MT, his bb88 (2), on the ten rides of the report's J 163): "the
 * round body is not held ahead of the front; it hurts only where the front has come. Your probe becomes
 * your pick of the leading body". Until then the round body was held whole at the lane's near end from the
 * first tick, and a lane shorter than the body is deep hurt whole from its first tick: both reached the
 * body's depth ahead of the front at once.
 * PICK (how the ruling is built; the card: "clipped inside lane", and the ruling of BUILD-36, point one, of
 * the Charge's band: it "hurts nowhere behind ... the lane's start", leadingEdge): until the front has gone
 * the body's depth from the lane's start, the round body is as deep as the front has gone: it lies between
 * the lane's start and the front, and grows to its whole depth. Nothing hurts behind the lane's start,
 * under the giant. The probe let the round body lie whole behind the front, its back under the giant's own
 * body and outside the told lane. To undo: `r` in the place of `rho`, and no lower bound of the two middles.
 * PICK (a lane shorter than the body is deep holds no such body; GAME-PLAN-settings.md l.133; the ruling's
 * point one): the lane's told shape hurts, from its start as far as the front has come, and whole at the
 * lunge's end; nothing beyond the lane's two ends. To undo: `lungeTold(card, l, front)`, the whole lane
 * from the first tick.
 */
function lungeBody(card: LungeLane, l: LungeTold, front: number, s0: number, s1: number): HazardShape {
  const r = card.deepL / 2;
  const come = Math.min(l.travel, Math.max(0, s1));
  if (l.travel < r + r) return lungeTold(card, { ...l, travel: come }, front);
  const rho = Math.min(r, come / 2);
  const a = along(l, front + Math.max(rho, s0 - rho));
  const b = along(l, front + Math.max(rho, come - rho));
  return { kind: 'capsule', x0: a.x, y0: a.y, x1: b.x, y1: b.y, r: rho };
}

/**
 * T50, the word a lunge's lane prints (the contract's DANGER_MARK_KINDS): 'chevrons' for a lane whose tell is
 * the plan's way A, travelling chevrons, FX6-2: the Giant Cut-in (game-plan/ENEMIES-behaviours.md l.48, "Quick
 * Cut-in when an elite, a giant, a boss or a lord uses it ... A: travelling chevrons"; LEAD-RULINGS.md LR270,
 * "The Giant Cut-in is FX6-2 too") and the three lanes of the Pounce Chain (ENEMIES-bosses.md l.638, "three
 * Charge lanes (FX6-2, way A)"). 'lane' for a lane of way B: the Giant Ram (ENEMIES-behaviours.md l.49, "Heavy
 * Ram ... B: sweeping band") and the Wall Breaker's lane (ENEMIES-bosses.md l.649, "both fill together").
 * The word says the way of the tell alone: the shape, the strike and the hurt are a lane's under either.
 */
type LungeWord = 'lane' | 'chevrons';
const WAY_A: LungeWord = 'chevrons';
const WAY_B: LungeWord = 'lane';

/**
 * A lane of a lunge is told: its mark is laid for the tell and its lunge follows. The hazard is spent by its
 * first landed hit ("Hit once on overlap during travel"; card G2 "Hit each"), and carries the lane as the
 * plan draws it, square-ended from the body's front edge to where its front stops, as its printed footprint, under the word of
 * its way (LungeWord).
 */
function layLunge(state: State, ctx: Ctx, fight: BossFight, boss: Enemy, card: AttackTimes & LungeLane, l: { x: number; y: number; aim: number; travel: number }, tellS: number, word: LungeWord): LungeTold {
  const own = bossOwn(fight);
  const tick = state.clock.tick;
  const liveAt = tick + ctx.ticks(tellS);
  const lane = lungeLane(card, l, boss.hurtRadius);
  const hazard = addHazard(state, {
    ownerId: boss.id, owner: 'boss', attack: card.name, card: card.code, class: card.class, phase: 'tell', shape: lungeTold(card, l, boss.hurtRadius),
    liveAt, endAt: liveAt + lungeTicks(ctx, card, l.travel), once: true, raw: rawOf(state, ctx, card.class), own: {},
    tellAt: tick, mark: { kind: word, shape: shapeBox(lane.x0, lane.y0, lane.x1, lane.y1, lane.r), from: tick },
  });
  const told: LungeTold = { ...l, hazard: hazard.id, liveAt };
  own.chain.push(told);
  return told;
}

/** A giant's lunges begin: the first lane is told and the body winds up along it. */
function startLunges(state: State, ctx: Ctx, fight: BossFight, boss: Enemy, card: AttackTimes & LungeLane, l: { x: number; y: number; aim: number; travel: number }, tellS: number, word: LungeWord): void {
  const own = bossOwn(fight);
  own.chain = [];
  own.chainAt = state.clock.tick;
  own.chainOff = false;
  own.run = 0;
  // A lunge is told: the last resort's count is spent (giveGround), and a later lane of this card is refused again.
  delete own.held;
  const told = layLunge(state, ctx, fight, boss, card, l, tellS, word);
  own.hazard = told.hazard;
  own.lane = told.travel;
  own.phase = 'tell';
  own.until = told.liveAt;
  own.longer = 0;
}

/**
 * The aim a Giant Cut-in locks (ENEMIES-behaviours.md l.152 "aim at the capped predicted intercept as
 * Cut-in"; l.125 "Use the rider's velocity over `flanker_lead_time_s` 0.40 s, with lead capped at
 * `flanker_lead_cap_L` 1.25 L"; l.129 "Lock toward the predicted intercept ... when the tell starts"): at the
 * place the rider reaches in the lead time at his speed of this tick, the lead no longer than its cap.
 */
function cutAim(state: State, kit: Kit, own: BossOwn, boss: Enemy): number {
  const c = kit.giant.cutin;
  const v = state.rider.vel;
  let lx = v.x * c.leadS;
  let ly = v.y * c.leadS;
  const lead = hypot(lx, ly);
  if (lead > c.leadCapL) {
    lx *= c.leadCapL / lead;
    ly *= c.leadCapL / lead;
  }
  return aimOf(own, boss, { x: state.rider.pos.x + lx, y: state.rider.pos.y + ly });
}

/**
 * The When of the Giant Hook in an inherited slot (ENEMIES-behaviours.md l.103 "Try if rider is within 2.13 L
 * in front, feet clear and route safe; otherwise continue regular giant approach"): the rider is in its range,
 * and the way-out check holds for the fan that would lock on this tick (l.39, Keep a way out). The manager's
 * ruling of Dec 2, 2026, 10:43 PM MT, Part 1 point 3: a check that fails in an inherited slot is a When that
 * does not hold, so the slot goes on as addendum 005 has it and no rest is laid in its place.
 * PICK (ENEMIES-behaviours.md, the card Giant Hook, When): the range is measured from centre to centre.
 * The Giant Shield Shove's When is the Hook's in its own numbers (ENEMIES-behaviours.md l.190 "rider within
 * 2.50 L in front and a safe route"), measured the same.
 *
 * The When of a giant's inherited lunge in its slot: the Giant Cut-in (ENEMIES-behaviours.md l.152 "Try from
 * 1.05 to 2.40 L on a clear flank with a safe route") and the Giant Ram (l.227 "from 1.65 to 4.50 L with a
 * passable straight path and safe route"): the rider is in its range, the lane that would lock on this tick
 * has a run (lungeFrom), and the way-out check holds for it (l.39, Keep a way out). A check that fails in an
 * inherited slot is a When that does not hold (the manager's ruling of Dec 2, 2026, 10:43 PM MT, Part 1
 * point 3), as for the Giant Hook.
 * The manager's addendum 010 (kit/addenda/010-a-giant-against-its-body.md), rule 1: "At giant size the
 * inherited rush has no near end. The When of the Giant Cut-in and the When of the Giant Ram hold from the
 * row's far end down to the touch and nearer. Nothing else of the two rows changes". Rule 3 lays the two near
 * ends as named overrides of the data, and the kit reads the range by those names (kit.ts, giantCutIn and
 * giantRam: `giant_cut_in_from_L`, `giant_ram_from_L` and their far ends): the near end read here is the
 * data's, which holds none, and the rows' own near ends (the regulars') are read by nothing.
 * The range is measured from centre to centre (addendum 010, rule 6: "A When's range is measured from the
 * giant's middle to the rider's middle").
 * PICK (l.227 "a passable straight path"; no line says how long): as the Cut-in's clear flank, a run of at
 * least one tick of the lunge; the lane is then as long as the wall and the solids leave it.
 *
 * It gives the aim the card may lock on this tick (ruledAim: the land's rule is asked where the aim is
 * taken, R89), or null where its When does not hold.
 */
function inheritedHolds(state: State, ctx: Ctx, fight: BossFight, boss: Enemy, move: Inherited): number | null {
  if (!inheritedRange(state, kitFor(state, ctx), boss, move)) return null;
  return ruledAim(state, ctx, fight, boss, move);
}

// ---------------------------------------------------------------------------------------------------
// R89: a giant asks its land's rule at its inherited attack

/** The four inherited attacks of the giants (ENEMIES-bosses.md l.610 to l.613, the table's second column). */
type Inherited = 'hook' | 'cutin' | 'ram' | 'shove';

function isInherited(move: AttackName): move is Inherited {
  return move === 'hook' || move === 'cutin' || move === 'ram' || move === 'shove';
}

/** The rider stands in the range of an inherited card's When, from where the body stands (inheritedHolds). */
function inheritedRange(state: State, kit: Kit, boss: Enemy, move: Inherited): boolean {
  const away = dist(state.rider.pos, boss.pos);
  if (move === 'cutin' || move === 'ram') {
    const c = move === 'cutin' ? kit.giant.cutin : kit.giant.ram;
    return away >= c.fromL && away <= c.toL;
  }
  return away <= (move === 'hook' ? kit.giant.hook : kit.giant.shove).rangeL;
}

/**
 * What an inherited card would lock along an aim from where the body stands: the shape of its tell, the
 * mark its way out is checked against, and the ticks its strike hurts for; null for a rush with no run
 * that way (lungeFrom).
 */
function inheritedMark(state: State, ctx: Ctx, fight: BossFight, boss: Enemy, move: Inherited, aim: number): { shape: HazardShape; mark: (fromDamage: number) => Kept; strike: number } | null {
  const kit = kitFor(state, ctx);
  if (move === 'cutin' || move === 'ram') {
    const c = move === 'cutin' ? kit.giant.cutin : kit.giant.ram;
    const l = lungeFrom(state, ctx, fight, boss, c, boss.pos, aim);
    return l === null ? null : { shape: lungeTold(c, l, boss.hurtRadius), mark: laneMark(lungeLane(c, l, boss.hurtRadius)), strike: lungeTicks(ctx, c, l.travel) };
  }
  const fan = fanOf(boss, move, kit, aim);
  return { shape: fan, mark: fanMark(fan), strike: Math.max(1, ctx.ticks(attackOf(kit, move).strikeS ?? 0)) };
}

/**
 * The aim an inherited card may lock on this tick, its mark's way out checked for it (the last check made
 * is the one that stands in the bag, as ever); null where the card may not begin.
 * R89 (src/sim/contract/modules.ts, EnemiesModule.landRuleAim: "asked where the body takes it and before
 * its lane, its place and its way out are asked ... The answer is `plain` where no rule has a say, a unit
 * bearing of a rule's own, or null: the card does not begin on this tick"; ENEMIES-bosses.md l.612, LR74;
 * ENEMIES-behaviours.md l.159, l.234, "apply it to this attack as on its regular"): a giant asks the land's
 * rule with the card's heading as the plan writes it and its own bearing, and a bearing the rule turns is
 * checked as the plain one is, for its run and its way out.
 * PICK (ENEMIES-behaviours.md l.609, "a denied formation may fall back to the fully warned plain parent move
 * if independently legal"; the seam names no answer for a turned aim whose mark cannot be laid; agreed with
 * the rules' builder on Dec 5, 2026, 12:06 AM MT, its pick): where the turned aim has no run or leaves no
 * way out, the card is tried with the plain aim, checked in its turn, and does not begin only where that
 * fails too. To undo: `return null` in place of the fall to the plain aim.
 */
function ruledAim(state: State, ctx: Ctx, fight: BossFight, boss: Enemy, move: Inherited): number | null {
  const kit = kitFor(state, ctx);
  const own = bossOwn(fight);
  const card = attackOf(kit, move);
  const holds = (aim: number): boolean => {
    const m = inheritedMark(state, ctx, fight, boss, move, aim);
    return m !== null && wayOut(state, ctx, fight, kit, state.rider.pos, tellOf(kit, own, card), m.mark);
  };
  const plain = lungeAim(state, kit, own, boss, move);
  if (own.kind === 'giant' && ctx.modules.enemies.landRuleAim) {
    const bearing = unitOf(plain);
    const said = ctx.modules.enemies.landRuleAim(state, ctx, boss, card.code, bearing);
    if (said === null) return null;
    if (said.x !== bearing.x || said.y !== bearing.y) {
      const turned = atan2(said.y, said.x);
      if (holds(turned)) return turned;
    }
  }
  return holds(plain) ? plain : null;
}

/**
 * R89 (EnemiesModule.landRuleStart: "asked once the inherited card is ready to make its attempt but for
 * where the feet stand, the place and the way out ... `ready` reads the card's own When at `body.pos` as it
 * stands when called and gives the shapes the card would lay from there, or null where it would not begin;
 * a rule may set `body.pos` for the call and sets it back"; ENEMIES-behaviours.md l.595, "test the fully
 * formed copy's position first, rather than requiring the original feet to be in range"): the land's rule
 * is asked before the giant's own try, on every tick of its inherited slot between its cards. `ready` is
 * the card's range and its run from where the body stands at the call, at its plain aim, and the one shape
 * its tell would lay, live for the ticks its strike hurts; the way out is the rule's to ask of it, and the
 * giant's own check is made again where the card is then tried (ruledAim; l.595, "Retest the real tell at
 * arrival").
 * 'none' with no such call, for a boss that is no giant, and for a move that is not its inherited one.
 * NOT BUILT: the asking in the place of the added attack, where the inherited move is told in its stead
 * (addendum 010, rule 4: "the giant's inherited move is told in that place, with its own full tell"): that
 * place is no slot and holds no walk for a step to stand in; the card's aim is asked there (startTell).
 */
function ruleStart(state: State, ctx: Ctx, fight: BossFight, boss: Enemy, move: AttackName): LandRuleStart {
  const own = bossOwn(fight);
  if (own.kind !== 'giant' || !isInherited(move) || move !== inheritedOf(own) || !ctx.modules.enemies.landRuleStart) return 'none';
  const kit = kitFor(state, ctx);
  const ready = (): readonly LaidShape[] | null => {
    if (!inheritedRange(state, kit, boss, move)) return null;
    const m = inheritedMark(state, ctx, fight, boss, move, lungeAim(state, kit, own, boss, move));
    if (m === null) return null;
    const from = state.clock.tick + ctx.ticks(tellOf(kit, own, attackOf(kit, move)));
    return [{ shape: m.shape, from, to: from + m.strike }];
  };
  return ctx.modules.enemies.landRuleStart(state, ctx, boss, ready);
}

/**
 * R89 (EnemiesModule.landRuleCarry: "true while a step that a rule began at `landRuleStart` carries the
 * body, asked by the boss once a tick for a body between its cards ... the rule moved the body on this
 * tick, the boss runs nothing of its own for it"; ENEMIES-behaviours.md l.596, l.597): asked at the head of
 * every tick a giant is between its cards: the walk up, the rest, the recovery and the opening, and the
 * tick its entry ends (the first slot's first, so that no start is asked with no carry before it); never in
 * a tell or a strike, in the entry before that tick, or on a tick a Freeze holds. While it answers true the giant is turned
 * the way the rule moved it (l.596, "turns its full body toward the copy"), its speed is the step's, and
 * every clock of the body stands for the tick (holdClocks; l.596, "The step adds time; it never replaces
 * any warning key or time"; the lead's ruling of Dec 5, 2026: every clock of a held body stands). "the body
 * gives no touch" (l.597): a boss's body gives none at any time (the body's `contact`, never set).
 * PICK (l.596 gives the step's time to the warning; addendum 005, rule 1, gives the slot its length "for as
 * long as its own move lasts" and names no step; the lead's yes of Dec 5, 2026, 5:06 AM MT): a tick the
 * rule holds the body, the 'step' answer's own among them, is no tick of the slot, so that the card is
 * tried from the landed feet before the slot can close. To undo: the two `holdClocks`.
 * PICK (ENEMIES-bosses.md l.196, a Rise again "returns to its rest pose" and "starts its loop again from the
 * first attack", names no step under way; l.598 ends a copy "At pop, use, source death or exit" and at no
 * Rise again; the seam has no word that ends a step): a step that a Rise again cuts is carried to its end
 * all the same, in the rest, whose clock waits for it; no card follows it there. To undo: ask the carry in
 * the walk up alone.
 */
function carried(state: State, ctx: Ctx, fight: BossFight, boss: Enemy): boolean {
  const own = bossOwn(fight);
  if (own.kind !== 'giant') return false;
  // The tick the entry ends is the first of the first slot, where the start is asked: the carry before it.
  const between = own.phase === 'approach' || own.phase === 'rest' || own.phase === 'recovery' || own.phase === 'opening' || (own.phase === 'entry' && state.clock.tick >= own.until);
  if (!between) return false;
  if (!ctx.modules.enemies.landRuleCarry?.(state, ctx, boss)) return false;
  holdClocks(fight);
  const dx = boss.pos.x - boss.prev.x;
  const dy = boss.pos.y - boss.prev.y;
  if (dx !== 0 || dy !== 0) own.face = atan2(dy, dx);
  boss.vel.x = dx * ctx.data.stepHz;
  boss.vel.y = dy * ctx.data.stepHz;
  return true;
}

/**
 * The Giant Gloam Hound's first key of the step to its copy's place (LA7, B611: game-plan/sound/cues.tsv,
 * "land rule Fae Glamour: the first key of the 0.22 s step to the copy's place"; ENEMIES-behaviours.md l.596,
 * P1). Said in `stepBegan`.
 */
const STEP_KEY = 'B611';

/**
 * The tick a rule began a step ('step', LAND_RULE_STARTS: "the boss does nothing more with the body on this
 * tick"): the body stands (its speed is read at the tick's end from the way it went, which is none), its
 * clocks stand, and it is turned to the copy (ENEMIES-behaviours.md l.596,
 * "plants the real leading foot and turns its full body toward the copy"; the enemies' rule leaves a giant's
 * facing to the boss).
 * PICK (the 'step' answer names no place to turn to): the copy is the mark the enemies laid for this body,
 * a hazard of owner 'enemies' whose ownerId is the body's and that is not spent; the first of them in the
 * list, and no turn where there is none. To undo: drop the turn; the body turns with its first stride.
 * THE STEP'S FIRST KEY IS SAID HERE (`STEP_KEY`; l.596, P1, the key of this tick): once a step, for the
 * body the data pairs the cue with and for no other (beats.ts, sayMoment). The enemies say the copy's step
 * for their own cue on the same tick (`enemyBeat` 'copyStep', src/sim/enemies/glamour.ts); this is the
 * giant's own row beside it. To undo: the name and its line.
 */
function stepBegan(state: State, ctx: Ctx, fight: BossFight, boss: Enemy): void {
  const own = bossOwn(fight);
  holdClocks(fight);
  sayMoment(ctx, boss, STEP_KEY);
  const copy = state.hazards.find((h) => h.owner === 'enemies' && h.ownerId === boss.id && h.phase !== 'spent' && h.shape.kind === 'circle');
  if (copy === undefined || copy.shape.kind !== 'circle') return;
  const dx = copy.shape.x - boss.pos.x;
  const dy = copy.shape.y - boss.pos.y;
  if (dx !== 0 || dy !== 0) own.face = atan2(dy, dx);
}

/**
 * R89 (EnemiesModule.landRuleEnded: "the body's inherited attack ended, said by the boss once for each
 * completed attack where the card's last strike is over (never for a cancelled one)"; LandRuleEnd: "the
 * stopped feet of a rush (the Giant Cut-in, the Giant Ram), the tip of a standing cone (the Giant Hook, the
 * Giant Shield Shove)"): said as a giant's inherited strike ends and its recovery begins.
 * PICK (LandRuleEnd.blocked, "True for a rush that a solid or a root stopped short of its lane's end"; a
 * giant's lane is cut at its lock by the wall and the solids, lungeFrom, and nothing stops its lunge after
 * that): blocked where the lane locked shorter than its card's length. To undo: `blocked: false`.
 */
function ruleEnded(state: State, ctx: Ctx, fight: BossFight, boss: Enemy): void {
  const own = bossOwn(fight);
  const move = own.attack;
  const gridSlam = move === 'wallbreaker' && boss.body === 'enemy_la8_giant_dawn_lancer';
  if (own.kind !== 'giant' || move === '' || !ctx.modules.enemies.landRuleEnded) return;
  if (!gridSlam && (!isInherited(move) || move !== inheritedOf(own))) return;
  const kit = kitFor(state, ctx);
  const dir = unitOf(own.aim);
  let at: Vec = { x: boss.pos.x, y: boss.pos.y };
  let blocked = false;
  if (move === 'cutin' || move === 'ram' || move === 'wallbreaker') {
    const l = own.chain[own.run];
    blocked = l !== undefined && l.travel < kit.giant[move].longL;
  } else {
    const fan = fanOf(boss, move, kit, own.aim);
    at = { x: fan.x + dir.x * fan.rOuter, y: fan.y + dir.y * fan.rOuter };
  }
  // The tell of a mark the rule lays for the body in this telling is the boss's to say (beats.ts, sayRuleTells).
  const stood = new Set<number>();
  for (const h of state.hazards) stood.add(h.id);
  ctx.modules.enemies.landRuleEnded(state, ctx, boss, { at, dir, card: attackOf(kit, move).code, blocked });
  sayRuleTells(state, ctx, boss, stood);
}

/**
 * The aim a giant's lunge locks as its tell starts: the Giant Cut-in's at the capped lead point (cutAim);
 * every other at the rider (the Giant Ram, ENEMIES-behaviours.md l.205 "no turning during the tell" of its
 * regular; cards G2 and G3).
 */
function lungeAim(state: State, kit: Kit, own: BossOwn, boss: Enemy, move: AttackName): number {
  return move === 'cutin' ? cutAim(state, kit, own, boss) : aimOf(own, boss, state.rider.pos);
}

/** True for the attacks of a giant in which its body travels a told lane. */
function isLunge(attack: AttackName | ''): attack is 'cutin' | 'pounce' | 'ram' | 'wallbreaker' {
  return attack === 'cutin' || attack === 'pounce' || attack === 'ram' || attack === 'wallbreaker';
}

/**
 * The When of the Wall Breaker (card G3, ENEMIES-bosses.md l.647 "the rider is 3 L or more away").
 * The range is measured from centre to centre (addendum 010, rule 6: "A When's range is measured from the
 * giant's middle to the rider's middle").
 */
function wallBreakerHolds(state: State, ctx: Ctx, boss: Enemy): boolean {
  return dist(state.rider.pos, boss.pos) >= kitFor(state, ctx).giant.wallbreaker.fromL;
}

/**
 * The end ring of a Wall Breaker's lane (card G3, l.648 "ending in a Landing ring ... of radius 2 L"): round
 * the lane's end, where the body's FRONT stops, `front` (its hurt radius) beyond where its middle stops
 * (RULED, layEndRing).
 */
function endRingOf(kit: Kit, l: { x: number; y: number; aim: number; travel: number }, front: number): Shape & { kind: 'circle' } {
  const end = along(l, front + l.travel);
  return { kind: 'circle', x: end.x, y: end.y, r: kit.giant.wallbreaker.ringR };
}

/**
 * A Wall Breaker's end ring is told with its lane (card G3, l.648 "both fill together over 1.1 s") and hurts
 * when the run is over (l.650 "drives the ram into the ground at the end: the end ring hurts, Heavy, 0.15 s").
 * RULED (the lead, Dec 11, 2026, 7:44 PM MT, his bb86 (c), the keeper's row O3219): "THE WALL BREAKERS END
 * RING: NOT as built. Its middle is THE LANES END (ENEMIES-bosses.md l.649, l.651 and l.386), not the place
 * where the body stops." The lane's end is where the body's front stops (lungeLane), cut by the wall or a
 * solid where the lane is: the ram is driven into the ground at the body's front. My PICK of the place the
 * body's middle stops is ended.
 * PICK (Hazard.liveAt is the tick a hazard first hurts, and the ring hurts a run's time after its fill is
 * whole): `tellAt` is the tell's first tick and `liveAt` the run's last; the tick its fill is whole, the
 * lane's `liveAt`, is in its own bag under `fullAt` for the drawer.
 */
function layEndRing(state: State, ctx: Ctx, fight: BossFight, boss: Enemy, told: LungeTold): void {
  const kit = kitFor(state, ctx);
  const own = bossOwn(fight);
  const w = kit.giant.wallbreaker;
  const tick = state.clock.tick;
  const liveAt = told.liveAt + lungeTicks(ctx, w, told.travel);
  const shape = endRingOf(kit, told, boss.hurtRadius);
  const hazard = addHazard(state, {
    ownerId: boss.id, owner: 'boss', attack: w.name, card: w.code, class: w.class, phase: 'tell', shape,
    liveAt, endAt: liveAt + ctx.ticks(w.ringS), once: true, raw: rawOf(state, ctx, w.class), own: { fullAt: told.liveAt },
    tellAt: tick, mark: { kind: 'ring', shape, from: tick },
  });
  own.endRing = hazard.id;
}

/**
 * The When of the Pounce Chain (card G2, ENEMIES-bosses.md l.637 "the rider is 2 to 6 L away").
 * The range is measured from centre to centre (addendum 010, rule 6: "A When's range is measured from the
 * giant's middle to the rider's middle").
 */
function pounceHolds(state: State, ctx: Ctx, boss: Enemy): boolean {
  const p = kitFor(state, ctx).giant.pounce;
  const away = dist(state.rider.pos, boss.pos);
  return away >= p.fromL && away <= p.toL;
}

/**
 * A giant tries the move of the slot it stands in: where the move's When holds on this tick the move starts,
 * and it gives true. An inherited move comes to its tell checked, on this tick and for this mark; the
 * Pounce Chain's first lane is checked in its tell (LR29).
 */
function tries(state: State, ctx: Ctx, fight: BossFight, boss: Enemy, move: AttackName): boolean {
  if (move !== 'pounce' && move !== 'wallbreaker' && move !== 'bulwark') {
    const aim = inheritedHolds(state, ctx, fight, boss, isInherited(move) ? move : 'hook');
    if (aim !== null) startTell(state, ctx, fight, boss, move, true, aim);
    return aim !== null;
  }
  const holds = move === 'pounce' ? pounceHolds(state, ctx, boss)
    : move === 'wallbreaker' ? wallBreakerHolds(state, ctx, boss)
    : bulwarkHolds(state, ctx, boss);
  if (holds && move === 'wallbreaker' && boss.body === 'enemy_la8_giant_dawn_lancer') {
    const kit = kitFor(state, ctx);
    const bearing = unitOf(lungeAim(state, kit, bossOwn(fight), boss, move));
    const axis = ctx.modules.enemies.landRuleAim?.(state, ctx, boss, kit.giant.wallbreaker.code, bearing);
    if (!axis) return false;
    startTell(state, ctx, fight, boss, move, true, atan2(axis.y, axis.x));
    return true;
  }
  if (holds) startTell(state, ctx, fight, boss, move);
  return holds;
}

/**
 * How long a slot of a giant's loop stays open. An inherited slot (addendum 005, rule 1): "for as long as its
 * own move lasts: the tell, the strike and the recovery ... at their plain values". The slot of an added
 * attack whose When fails on the far side (addendum 011, rule 3): "for as long as the added attack itself
 * lasts, from the start of its tell to the end of its recovery at their plain values, read from the data by
 * name". For the Pounce Chain that is the first lane's tell, every lunge, the crouch between two, and the
 * recovery (card G2, Timeline); for the Wall Breaker the run and the end ring's time are its strike.
 */
function slotTicks(ctx: Ctx, kit: Kit, move: AttackName): number {
  const card = attackOf(kit, move);
  const strike = Math.max(1, ctx.ticks(card.strikeS ?? 0));
  const p = kit.giant.pounce;
  const strikes = move === 'pounce' ? p.lanes * strike + (p.lanes - 1) * ctx.ticks(p.crouchS)
    : move === 'wallbreaker' ? strike + ctx.ticks(kit.giant.wallbreaker.ringS)
    : strike;
  return ctx.ticks(card.tellS) + strikes + ctx.ticks(card.recoveryS);
}

/**
 * The rider is beyond the far end of an added attack's When (addendum 011, rule 3: "farther than the far end
 * of the When (4 L for the Bulwark Slam, 6 L for the Pounce Chain)"), middle to middle (addendum 010, rule
 * 6). The Wall Breaker's When has no far end (card G3, l.648 "the rider is 3 L or more away").
 */
function tooFar(state: State, ctx: Ctx, boss: Enemy, move: AttackName): boolean {
  const g = kitFor(state, ctx).giant;
  const away = dist(state.rider.pos, boss.pos);
  if (move === 'bulwark') return away > g.bulwark.withinL;
  if (move === 'pounce') return away > g.pounce.toL;
  return false;
}

/**
 * A Pounce Chain's next lane shows when its time has come (card G2, l.638 "shown one after another 0.45 s
 * apart; the first aims at the rider, each next one from the end of the last toward the rider at the moment
 * it appears"; l.641 "If a later lane fails the way-out check when it would show, that lane and the ones
 * after it are cancelled and recovery starts after the last lunge").
 * The 0.45 s is not read: it is the card's lunge and its crouch together (l.641 "lunge 1 runs 0.9 to 1.2 s
 * ... lane 2 ... runs to 1.35 s"), so that each lane's tell ends as the crouch before its lunge does, in the
 * first loop's longer tells too.
 * PICK (the card names a later lane that leaves no way out, and none that the wall or a solid leaves no run
 * of): that lane is cancelled the same way.
 * RULED (the lead, Dec 11, 2026, 7:44 PM MT, his bb86 (a), on my pick named to him at 7:23 PM; row O3219;
 * ENEMIES-bosses.md l.153 with l.638 "each next one from the end of the last toward the rider"): "YOUR PICK
 * STANDS. Each later lane starts at the landed bodys front edge toward its new aim, the aim is read from the
 * landed middle, the bodys travel is unchanged." Where the giant does not turn, that start IS the end of the last lane; where it turns, the two
 * lie on the same body edge, a chord apart. The other reading, the lane from the very end point of the last,
 * would lay the lane beside the body's run by up to its hurt radius.
 */
function showNextLane(state: State, ctx: Ctx, fight: BossFight, boss: Enemy): void {
  const kit = kitFor(state, ctx);
  const own = bossOwn(fight);
  const p = kit.giant.pounce;
  const last = own.chain[own.chain.length - 1];
  if (own.chainOff || last === undefined || own.chain.length >= p.lanes) return;
  const apart = Math.max(1, ctx.ticks(p.strikeS ?? 0)) + ctx.ticks(p.crouchS);
  if (state.clock.tick < own.chainAt + own.chain.length * apart) return;
  const rider = state.rider.pos;
  const from = along(last, last.travel);
  const aim = dist(rider, from) > 0 ? atan2(rider.y - from.y, rider.x - from.x) : last.aim;
  const tellS = tellOf(kit, own, p);
  const l = lungeFrom(state, ctx, fight, boss, p, from, aim);
  if (l === null || !wayOut(state, ctx, fight, kit, rider, tellS, laneMark(lungeLane(p, l, boss.hurtRadius)))) {
    own.chainOff = true;
    return;
  }
  layLunge(state, ctx, fight, boss, p, l, tellS, WAY_A);
}

/**
 * The damage of a class on this level before armour (Hazard.raw, the contract's revision 1, line 8): the
 * class's number of land 1, level 1 (BALANCE.md l.83 to l.86, the settings graze, hit, heavy, crushing) times
 * the level's and the land's damage steps, times the land's own factor on a boss's strikes (BALANCE.md l.254
 * "lands 4 to 8 carry one extra factor each ... Lands 1 to 3 are 1 in every row"): `boss_hit_land_mult` on a
 * level with no lord (l.260 "Strikes of middle and last bosses, levels 1 to 9"), `lord_hit_land_mult` on the
 * level a lord fights on (l.263 "Strikes of the lord and of the lord level's two middle bosses (land 1: 1.08,
 * LR58)"). Both rows are read through the data's view of the plan's table (`landMult`), for every land.
 * PICK (game-plan/BALANCE.md l.93 "Later levels and lands multiply them (section 5)"): the two steps
 * level_dmg_step and land_dmg_step, as the rider module reads a hazard that names no damage.
 * PICK (game-plan/BALANCE.md l.260 names "middle and last bosses"; l.232 a giant fights "as an early boss"):
 * a giant's strikes take the land's factor as every other fight of this module does. To undo: hand the
 * fight's kind in and leave the factor out for a giant.
 */
function rawOf(state: State, ctx: Ctx, cls: DamageClass): number {
  const { land, level } = state.meta.level;
  const n = ctx.data.number;
  const lordLevel = ctx.data.level(state.meta.start.level).fights.some((f) => f.row.lord === true);
  const strikes = landMult(lordLevel ? 'lord_hit_land_mult' : 'boss_hit_land_mult', land);
  return n(cls.toLowerCase() as SettingName) * (1 + n('level_dmg_step') * (level - 1)) * (1 + n('land_dmg_step') * (land - 1)) * strikes;
}

/**
 * The record of a body of the boss's that left the field (state.departed; the contract's revision 1, line
 * 12). A body handed to enemies.kill or enemies.remove is noted there: this notes it only when no record of
 * this tick holds it, so that the two together make one.
 */
function departs(state: State, enemy: Enemy, credit: boolean, weapon: DataId | null): Departure {
  const tick = state.clock.tick;
  return state.departed.find((d) => d.enemyId === enemy.id && d.tick === tick) ?? noteDeparture(state, enemy, credit, weapon);
}

/**
 * True when a hit lands on the planted shield of a Bulwark Slam's recovery (card G4, ENEMIES-bosses.md l.662
 * "Open from behind only: hits from the half behind the giant take `open_bonus_giant`; hits from the front
 * land on the planted shield at normal damage"). The front is the half of the ground on the side of the aim
 * the tell locked, where the shield faced the rider; the hit's place is the contract's (hitOrigin).
 * PICK (l.662 names a half and no line between the two; a place on the line across the giant's centre is in
 * neither): that place is in front. The half is measured here, along the locked aim, with the arithmetic's
 * own slack: the contract's inGuardArc at a quarter turn reads its edge by the rounding of a cosine, and a
 * place straight abeam fell behind by it (A's finding of Dec 3, 2026, 7:20 AM MT, measured).
 * PICK (l.662 names hits "from" a half, and no line a strike with no place on the ground, a bolt from the
 * sky): it does not land on the shield and takes the bonus, as the contract's guard lets it pass (hits.ts,
 * hitGuarded). To undo: one line here.
 */
function onShield(state: State, own: BossOwn, boss: Enemy, hit: EnemyHit): boolean {
  if (own.kind !== 'giant' || own.attack !== 'bulwark' || own.phase !== 'recovery') return false;
  const from = hitOrigin(state, hit);
  if (from === null) return false;
  const dx = from.x - boss.pos.x;
  const dy = from.y - boss.pos.y;
  return dx * cos(own.aim) + dy * sin(own.aim) >= -EDGE * hypot(dx, dy);
}

/**
 * True when a hit is cut by the guard of a giant made of the Heavy Shieldbearer (ENEMIES-bosses.md l.612, LR74,
 * "a regular made large"; ENEMIES-behaviours.md l.163: "`GuardArc` 100 degrees full centred on its facing,
 * measured to the attack origin or incoming projectile. A guard in motion or wind-up reduces eligible direct
 * frontal damage to half (`GuardMultiplier`) ... Hits resolving from behind, area hits, and weapons flagged as
 * piercing bypass guard"; game-plan/boss-cards/LA4-scorched-wastes.md l.246, the Golem: "halves direct
 * frontal damage while walking or winding up"). Which hit is eligible and where it comes from is the
 * contract's (hits.ts, hitGuarded), as for the regular.
 * Down: in the Shove's recovery (ENEMIES-behaviours.md l.194 "Guard off"; the cards' "0.70 s unguarded
 * recovery"), in the Bulwark Slam's recovery, where the shield is planted and a front hit lands "at normal
 * damage" (ENEMIES-bosses.md l.662; onShield), and in the opening (LA4 l.250 "guard completely down").
 * The front: from the tell to the strike's end the aim the tell locked (l.163 "stops turning during a tell");
 * at every other time the way to the rider, at whom it walks.
 * PICK (l.163 names motion and wind-up and l.194 the recovery, and neither the strike between them, nor the
 * entry, in which the giant stands in the ring before its first step): the guard stands through both, as
 * the regular's does in the enemies' module, which keeps it up in every state but its recovery. To undo:
 * the two phases in the line below.
 * PICK (l.163 centres the arc "on its facing", and a giant that walks round a solid, or stands held against
 * the rider, has no facing of its own in this module but the last tell's): its front is then the way to the
 * rider, whom it follows. To undo: the one line that reads the rider's place.
 */
function guards(state: State, kit: Kit, own: BossOwn, boss: Enemy, hit: EnemyHit): boolean {
  if (own.kind !== 'giant' || own.giant !== 'Heavy') return false;
  if (own.phase === 'recovery' || own.phase === 'opening') return false;
  let front = own.aim;
  if (own.phase !== 'tell' && own.phase !== 'strike') {
    const rider = state.rider.pos;
    front = dist(rider, boss.pos) > 0 ? atan2(rider.y - boss.pos.y, rider.x - boss.pos.x) : own.face;
  }
  return hitGuarded(state, hit, boss.pos, cos(front), sin(front), kit.giant.guard.half);
}

/** A tell starts: the aim locks, the mark is laid as a hazard that cannot hurt yet (l.152). */
function startTell(state: State, ctx: Ctx, fight: BossFight, boss: Enemy, attack: AttackName, checked = false, aimed?: number): void {
  const kit = kitFor(state, ctx);
  const own = bossOwn(fight);
  const rider = state.rider.pos;
  const card = attackOf(kit, attack);
  let aim = aimed ?? lungeAim(state, kit, own, boss, attack);
  // R89: a giant's inherited card that comes here unchecked (told in the place of its added attack) asks the
  // land's rule where its aim is taken, as it does in its own slot (ruledAim, which checks the mark of the
  // aim it gives); where the card may not begin, the rest stands in its place as for a check that fails.
  let barred = false;
  if (!checked && own.kind === 'giant' && isInherited(attack) && attack === inheritedOf(own) && ctx.modules.enemies.landRuleAim) {
    const ruled = ruledAim(state, ctx, fight, boss, attack);
    if (ruled === null) barred = true;
    else {
      aim = ruled;
      checked = true;
    }
  }
  own.aim = aim;
  own.face = own.aim;
  if (own.kind === 'breaker') signOf(state)?.seams.told?.(state, ctx, fight, boss);
  own.attack = attack;
  if (barred) return restInstead(state, ctx, fight);
  const tellS = tellOf(kit, own, card);
  let strikeS = card.strikeS ?? 0;
  let shape: HazardShape;
  // The card's rectangle of a run, kept on its hazard as its printed footprint (layTell).
  let printed: Lane | null = null;
  switch (attack) {
    case 'cutin':
    case 'ram': {
      const c = attack === 'cutin' ? kit.giant.cutin : kit.giant.ram;
      const l = lungeFrom(state, ctx, fight, boss, c, boss.pos, own.aim);
      // The way-out check on the plain attack itself (l.145): no run, or no place clear of the lane in reach,
      // and the giant rests. A lunge of an inherited slot comes here checked, on this tick and for this lane
      // (inheritedHolds).
      if (l === null || (!checked && !wayOut(state, ctx, fight, kit, rider, tellS, laneMark(lungeLane(c, l, boss.hurtRadius))))) return restInstead(state, ctx, fight);
      return startLunges(state, ctx, fight, boss, c, l, tellS, attack === 'cutin' ? WAY_A : WAY_B);
    }
    case 'pounce': {
      const p = kit.giant.pounce;
      const l = lungeFrom(state, ctx, fight, boss, p, boss.pos, own.aim);
      // The way-out check (LR29): no place clear of the first lane in reach, and the giant plays its plain
      // attack, which is checked in its turn.
      // PICK (LR29 names a mark that leaves no way out, and no line a first lane that the wall or a solid
      // leaves no run of): the same, the plain attack in its place.
      if (l === null || !wayOut(state, ctx, fight, kit, rider, tellS, laneMark(lungeLane(p, l, boss.hurtRadius)))) return startTell(state, ctx, fight, boss, plainOf(own));
      // The Chain's own sounds, once a Chain, where its first lane is told (game-plan/sound/cues.tsv, B344:
      // "tell of G2 Pounce Chain, first lane"; B441, the family's three pants: "tell of G2 Pounce Chain"; B069,
      // the Giant Gargoyle Hound's snarl: "warning (tell) of G2", once a Chain by the lead's word of Dec 12,
      // 2026, bb93): each is said for a body the data keys it to, for no other.
      // PICK: here and not in startLunges, which tells a Cut-in, a Ram and a Wallbreaker too: the rows name
      // the Pounce Chain, and B344's row names the inherited Cut-in as a PROPOSAL only.
      sayMoment(ctx, boss, 'B344', 'B441', 'B069');
      return startLunges(state, ctx, fight, boss, p, l, tellS, WAY_A);
    }
    case 'wallbreaker': {
      const w = kit.giant.wallbreaker;
      const l = lungeFrom(state, ctx, fight, boss, w, boss.pos, own.aim);
      // The way-out check (LR29) of the lane and its end ring as one mark: no place clear of both in reach,
      // and the giant plays its plain attack, which is checked in its turn.
      // PICK (as for card G2's first lane): a lane that the wall or a solid leaves no run of is the same.
      if (l === null || !wayOut(state, ctx, fight, kit, rider, tellS, marksAsOne([laneMark(lungeLane(w, l, boss.hurtRadius)), shapeMark(endRingOf(kit, l, boss.hurtRadius))], true))) return startTell(state, ctx, fight, boss, plainOf(own));
      startLunges(state, ctx, fight, boss, w, l, tellS, WAY_B);
      return layEndRing(state, ctx, fight, boss, own.chain[0]!);
    }
    case 'bulwark': {
      // The shield faces the rider, so the gap is behind the giant (card G4, l.659): its middle is opposite
      // the locked aim. The way-out check (LR29): no place that counts in reach, neither in the gap nor
      // beyond the band, and the giant plays its plain attack, which is checked in its turn.
      const mid = wrap(own.aim + Math.PI);
      if (!wayOut(state, ctx, fight, kit, rider, tellS, bulwarkMark(boss, kit, mid))) return startTell(state, ctx, fight, boss, plainOf(own));
      own.gapMid = mid;
      shape = bulwarkShape(boss, own, kit, 1);
      // As a tell it is the whole path of the band ("1 to 4 L, its band 0.6 L thick shown").
      (shape as Shape & { kind: 'sector' }).rInner = kit.giant.bulwark.innerL;
      break;
    }
    case 'hook':
    case 'shove': {
      const fan = fanOf(boss, attack, kit, own.aim);
      // The way-out check on the plain attack itself (l.145): no place clear of the fan in reach, and the giant
      // rests. A Hook of an inherited slot comes here checked, on this tick and for this fan (inheritedHolds).
      if (!checked && !wayOut(state, ctx, fight, kit, rider, tellS, fanMark(fan))) return restInstead(state, ctx, fight);
      shape = fan;
      break;
    }
    case 'warcry': {
      shape = warcryShape(boss, kit, 1, true);
      // The way-out check (LR29): no place clear of the cry in reach, and the giant plays its plain attack.
      if (!wayOut(state, ctx, fight, kit, rider, tellS, roundMark({ x: boss.pos.x, y: boss.pos.y, r: kit.giant.warcry.radiusL }))) return startTell(state, ctx, fight, boss, plainOf(own));
      // The entry marks: as many as the cap, evenly round the ring wall (card G1), each where a helper can stand.
      own.marks = callMarks(state, ctx, fight, kit, own.aim);
      break;
    }
    case 'charge': {
      const lane = runLane(state, ctx, fight, boss);
      if (lane === null) return restInstead(state, ctx, fight, leansOnWall(state, ctx, fight, boss));
      strikeS = own.lane / kit.breaker.charge.paceLs;
      // The way-out check on the plain attack itself (l.145): no place clear of the lane in reach, and the Ogre rests.
      if (!wayOut(state, ctx, fight, kit, rider, tellS, laneMark(lane))) return restInstead(state, ctx, fight);
      shape = laneTold(lane);
      printed = lane;
      break;
    }
    case 'twin': {
      // The first run of a Twin Charge (card B4, l.292 "Charge lane as B1").
      own.run = 0;
      const lane = runLane(state, ctx, fight, boss);
      if (lane === null) return restInstead(state, ctx, fight, leansOnWall(state, ctx, fight, boss));
      strikeS = own.lane / kit.breaker.charge.paceLs;
      // The way-out check (LR29): no place clear of the first lane in reach, and the Ogre plays its plain
      // attack, which is checked in its turn.
      if (!wayOut(state, ctx, fight, kit, rider, tellS, laneMark(lane))) return startTell(state, ctx, fight, boss, plainOf(own));
      shape = laneTold(lane);
      printed = lane;
      // The first lane's own sound (game-plan/sound/cues.tsv, B281: "also the first lane tell of B4"): a moment,
      // since both lanes of a Twin Charge are one attack's tell and the second lane sounds otherwise (B288).
      sayMoment(ctx, boss, 'B281');
      break;
    }
    case 'smash': {
      const s = kit.breaker.smash;
      const f = front(boss, own.aim);
      shape = { kind: 'circle', x: f.x + cos(own.aim) * s.offsetL, y: f.y + sin(own.aim) * s.offsetL, r: s.radiusL };
      // The way-out check (LR29): no place clear of the ring in reach, and the Ogre plays its plain attack.
      if (!wayOut(state, ctx, fight, kit, rider, tellS, roundMark(shape))) return startTell(state, ctx, fight, boss, plainOf(own));
      break;
    }
    case 'quake': {
      // The land's own gap set, where its signature answers one (breaker.ts, BreakerSeams.gaps): it takes
      // the place of the kit's one turning gap, and the way out is checked on it as answered, a place in
      // any of its gaps (LA8 l.52: "if none is, the kit swaps in B1"). The band is laid as one cast, the
      // fans between the gaps (quakeFans; layTell). The bag's gapMid is not read by such a Quake and is
      // left as it stands.
      // PICK (LA8-dawnreach-terrace.md l.52 names the four gaps and LA7-gloaming-glade.md l.53 the strip,
      // each of its own land; no card holds both): `shelter` is not asked of a Quake whose gaps were
      // answered, and it has no strip. To undo: ask leeOf here and lay each fan with the hole.
      const gaps = own.kind === 'breaker' ? signOf(state)?.seams.gaps?.(state, ctx, fight, boss, nowOf(state, ctx, fight, own)) ?? null : null;
      if (gaps !== null) {
        const fans = quakeFans(boss, kit, gaps);
        if (!wayOut(state, ctx, fight, kit, rider, tellS, gapsMark(boss, gaps))) return startTell(state, ctx, fight, boss, plainOf(own));
        own.lee = null;
        layTell(state, ctx, fight, boss, card, fans[0]!, tellS, strikeS, null, fans[0]!, fans.slice(1));
        return;
      }
      // The way-out check (LR29): the gap turns toward the rider until he can reach it; if he cannot reach
      // even a gap on his own line, the Ogre plays its plain attack with its own full tell.
      const mid = quakeGap(state, ctx, fight, boss, kit, rider, tellS);
      if (mid === null) return startTell(state, ctx, fight, boss, plainOf(own));
      own.gapMid = mid;
      // The land's signature may leave a strip of the band unfilled (breaker.ts, BreakerSeams.shelter): the
      // gap above is set and checked without it, "LR29 is checked on the kit's gap as the kit sets it" (LA7 l.53).
      // The strip is the hole of the Quake's one mark, made here and carried by the hazard (quakeHole).
      own.lee = own.kind === 'breaker' ? leeOf(state, ctx, fight, boss, kit, rider, tellS) : null;
      // The band whole is the Quake's printed footprint too, under the word `ticks` (layTell; quakePrint).
      const band = quakeBand(boss, own, kit, 1, true, false);
      layTell(state, ctx, fight, boss, card, quakeMark(band, own.lee === null ? null : quakeHole(boss, own.lee)), tellS, strikeS, null, band);
      return;
    }
  }
  layTell(state, ctx, fight, boss, card, shape, tellS, strikeS, printed);
}

/**
 * The strip a Quake Stomp's band is left unfilled in, as the land's signature answers (breaker.ts,
 * BreakerSeams.shelter); null with none. The signature is handed the ride of the way-out check (ridesTo):
 * the knight steered straight at a place, in the tell less boss_reach_margin_s at his plain riding speed
 * (reachOf; ENEMIES-bosses.md l.144), the solids and the Breaker's own body sliding him.
 */
function leeOf(state: State, ctx: Ctx, fight: BossFight, boss: Enemy, kit: Kit, rider: Vec, tellS: number): BreakerLee | null {
  const own = bossOwn(fight);
  const shelter = signOf(state)?.seams.shelter;
  const ring = fight.ring;
  if (!shelter || !ring) return null;
  const body = ctx.data.number('rider_body_radius_L');
  const stride = kit.rideLs / ctx.data.stepHz;
  const solids: readonly Solid[] = [...solidsOf(state), { id: BODY_AS_SOLID, class: 'small', shape: solidCircle(boss.pos.x, boss.pos.y, boss.radius) }];
  const reaches = (to: Vec, near: number): boolean =>
    ridesTo(solids, ring, rider, to, body, near, stride, Math.floor(reachOf(kit, tellS) / stride));
  const got = shelter(state, ctx, fight, boss, nowOf(state, ctx, fight, own), reaches);
  return got === null ? null : { dir: got.dir, halfL: got.halfL, fromL: got.fromL, toL: got.toL };
}

/** No further fans: the tell of every card but a Quake with a land's own gap set (layTell, `more`). */
const NO_FANS: readonly Shape[] = Object.freeze([]);

/**
 * A tell begins: its mark is laid for the seconds of the tell, and the strike that follows it is as long as given.
 * A run's lane (`printed`: the Breaker Charge, both runs of the Twin Charge) is kept on the hazard as its
 * printed footprint, the contract's Hazard.mark, with the tick its tell began: the card's rectangle as the
 * contract's box (lane.ts, laneBox; the ruling BUILD-36, point three). Over the strike the hazard's shape
 * becomes the leading body, and the scene still holds the lane to paint ahead of the body and clear behind
 * it (ENEMIES-animation.md l.113 "the lane behind it is cleared"). The frame's own rules do not read the
 * mark; a land's signature reads the lane off it (lane.ts, laneOfMark).
 * A Quake's band (`ticks`: the Quake Stomp alone) is kept the same way under the word `ticks` (quakePrint).
 * The further fans of a Quake with a land's own gap set (`more`: quakeFans, all but the first) are laid with
 * it, before the signature is told of the mark: ONE cast, every hazard of it under the first's id as its
 * Hazard.group (the contract's H2, "The number is its maker's ... a hazard id of the cast serves"), each
 * further one naming the first in its own bag (beats.ts, PIECE_OF: one tell, one strike and one end are
 * said), each with its own fan as its shape and its printed footprint, the same ticks as the first.
 * PICK (src/sim/contract/types.ts, Hazard.pieceOf, "a piece of the one drawn thing", is the picture's word
 * for a bent mark laid in pieces that join end to end; LA8-dawnreach-terrace.md l.52 words a ring "with
 * four gaps", fans that do not join): no fan says Hazard.pieceOf, and each is painted as a mark of its own
 * under the word `ticks`. To undo: write `pieceOf` beside PIECE_OF below.
 */
function layTell(state: State, ctx: Ctx, fight: BossFight, boss: Enemy, card: AttackTimes, shape: HazardShape, tellS: number, strikeS: number, printed: Lane | null = null, ticks: Shape | null = null, more: readonly Shape[] = NO_FANS): void {
  const own = bossOwn(fight);
  const tick = state.clock.tick;
  const liveAt = tick + ctx.ticks(tellS);
  // A strike is at least one tick long.
  const endAt = liveAt + Math.max(1, ctx.ticks(strikeS));
  const hazard = addHazard(state, {
    ownerId: boss.id, owner: 'boss', attack: card.name, card: card.code, class: card.class, phase: 'tell', shape, liveAt, endAt, once: false,
    raw: rawOf(state, ctx, card.class), own: {},
    ...(printed ? { tellAt: tick, mark: { kind: 'lane' as const, shape: laneBox(printed), from: tick } } : {}),
    ...(ticks ? { tellAt: tick, mark: quakePrint(ticks, tick) } : {}),
  });
  if (more.length > 0) {
    hazard.group = hazard.id;
    for (const fan of more) {
      addHazard(state, {
        ownerId: boss.id, owner: 'boss', attack: card.name, card: card.code, class: card.class, phase: 'tell', shape: fan, liveAt, endAt, once: false,
        raw: rawOf(state, ctx, card.class), own: { [PIECE_OF]: hazard.id }, group: hazard.id, tellAt: tick, mark: quakePrint(fan, tick),
      });
    }
  }
  own.hazard = hazard.id;
  own.phase = 'tell';
  own.until = liveAt;
  own.longer = 0;
  // T49: the call's entry marks in the contract's word, from the tick its tell starts, the tick its hazard is laid (keepMarks).
  if (own.attack === 'warcry' && own.marks.length > 0) fight.entryMarks = { marks: own.marks.map((p) => ({ x: p.x, y: p.y })), from: tick, liveAt, endAt };
  if (own.kind === 'breaker') signOf(state)?.seams.locked?.(state, ctx, fight, boss, nowOf(state, ctx, fight, own), hazard);
}

/**
 * The solids that stop this body: every solid but a barrier it still passes. The contract's S1 (types.ts,
 * Barrier): "a body or the knight that overlaps it at the raise passes it until he is once clear of it.
 * `passing` holds who still passes: enemy ids". The field writes the list; the frame, which moves the boss's
 * body itself, only reads it, as the rider's module reads RIDER_PASSING.
 */
function solidsFor(state: State, boss: Enemy): readonly Solid[] {
  const all = solidsOf(state);
  if (!all.some((s) => s.class === 'barrier' && ((s as Barrier).passing?.includes(boss.id) ?? false))) return all;
  return all.filter((s) => !(s.class === 'barrier' && ((s as Barrier).passing?.includes(boss.id) ?? false)));
}

/**
 * The solids a run of the Ogre is asked by (runMeets) and set out of at its end (endOnRim): those that stop
 * its body, less the low things of the land's signature.
 * A low thing of the land's signature clips no mark (breaker.ts, BreakerSeams.low).
 * PICK (LA8-dawnreach-terrace.md l.56 "It is solid to bodies ... It is low: it does not clip marks" names
 * no Titan that runs its lane over its own drum): the run goes the lane's whole length, over the drum,
 * which lies on. To undo: the filter.
 */
function runSolids(state: State, fight: BossFight, boss: Enemy): readonly Solid[] {
  const low = signOf(state)?.seams.low?.(fight) ?? [];
  return low.length === 0 ? solidsFor(state, boss) : solidsFor(state, boss).filter((s) => !(s.class === 'barrier' && low.includes(s.id)));
}

/** The first solid a run along the locked aim meets, by the Ogre's body (runLane); null where it meets none in the Charge's length. */
function runMeets(state: State, ctx: Ctx, fight: BossFight, boss: Enemy): SolidHit | null {
  const own = bossOwn(fight);
  const c = kitFor(state, ctx).breaker.charge;
  const far = { x: boss.pos.x + cos(own.aim) * c.lengthL, y: boss.pos.y + sin(own.aim) * c.lengthL };
  return firstHit(runSolids(state, fight, boss), boss.pos.x, boss.pos.y, far.x, far.y, boss.radius - EDGE);
}

/**
 * A lunge's last tick: the body stands on the rim of the solid that stopped it.
 * The lunge's end is asked by the body's radius less the arithmetic's own width (lungeFrom), so the body
 * that a solid stops lies in the solid by that width at its whole radius, give or take the rounding; and a
 * next lunge from there, asked by the same radius less the same width, began in the solid where the
 * rounding fell so, had no length and was rested for, for ever where a knight against the body's other
 * side kept it from walking (MEASURED: the giant of LA2.1, the knight at (-6, 2); run-stop.test.ts).
 * The slide's own setting-out (the contract's moveRound with no step, as every walk of the body ends) puts
 * it on the rim, over the solids the lunge was asked by; a body clear of them stands where it stood, bit
 * for bit.
 * THE BREAKER'S CHARGE, which a solid stops the same way (runLane), ends on the rim too (the mapper's row
 * O1827, Dec 7, 2026), over the solids its run was asked by (runSolids: a low thing of the land's signature,
 * which the run goes over, sets it out of nothing). MEASURED before it (run-stop.test.ts): the Ogre stood in
 * the prop by the arithmetic's width in 48 of 48 ways, and with the knight against its other side its next
 * Charge, away from the prop, was rested for in 27 of the 48: while he stood there it charged no more.
 * A MOVER OF STORED RIDES: a ride in which a solid stops the Ogre's Charge ends that run a rounding nearer
 * (built once on Dec 4, 2026, it moved two of the nine stored rides then, and was taken out for that).
 */
function endOnRim(solids: readonly Solid[], boss: Enemy): void {
  const at = moveRound(solids, boss.pos.x, boss.pos.y, boss.radius, 0, 0);
  boss.pos.x = at.x;
  boss.pos.y = at.y;
}

/**
 * True where the solid that leaves a Charge no run (runLane's null) is the map's edge: its wall, or a gate in
 * the wall's line (the field cuts the wall at each gate and lays the gate there as one solid, which stops the
 * Ogre as the wall does: BALANCE-feel.md l.307, "passable only by an escaping Plunderer"). The edge has no
 * way round, so the Ogre gives ground in the rest that takes the Charge's place (giveGround). At a prop it
 * walks on round it, as built.
 */
function leansOnWall(state: State, ctx: Ctx, fight: BossFight, boss: Enemy): boolean {
  const met = runMeets(state, ctx, fight, boss)?.solid.class;
  return met === 'wall' || met === 'gate';
}

/**
 * The lane of a run along the locked aim, from the body's front (cards B1 and B4): as long as the Charge's
 * length or to the ring wall if that is nearer. It writes the lane's length and whether it ends in a wall to
 * the bag. Null where a solid leaves no run to tell.
 */
function runLane(state: State, ctx: Ctx, fight: BossFight, boss: Enemy): Lane | null {
  const own = bossOwn(fight);
  const c = kitFor(state, ctx).breaker.charge;
  const f = front(boss, own.aim);
  const wall = toRingWall(fight.ring!, f, own.aim);
  // A solid prop in the lane ends it as the ring wall does (BALANCE-feel.md l.326 "A Breaker boss whose
  // charge hits a pillar is stunned just as on the ring wall"; LR71).
  // PICK (the same line names no measure): the run ends where the Ogre's body, by its own radius as every
  // ground body's, meets the solid; the ring wall's end stays measured from its front, as built. The
  // radius is less the arithmetic's own width, so that a body that leans on a solid may charge away.
  const met = runMeets(state, ctx, fight, boss);
  const end = met === null ? wall : Math.min(wall, met.t * c.lengthL);
  // A solid the land's signature names soft ends the run with no Wall Stun (breaker.ts, BreakerSeams.soft).
  const soft = met !== null && met.solid.class === 'barrier' && met.t * c.lengthL < wall && (signOf(state)?.seams.soft?.(fight) ?? []).includes(met.solid.id);
  own.toWall = end <= c.lengthL && !soft;
  own.lane = Math.min(c.lengthL, end);
  // A LANE SHORTER THAN THE FRONT THAT HURTS IS NO RUN (the lead's ruling of Dec 6, 2026, 9:35 PM MT, on the
  // capture builder's finding: the judged wide ride of LA1.1, the Ogre's second Charge told with a lane
  // 0.35 L long and 1.6 L wide, a bar lying across the aim that reads as a lane running the other way).
  // ENEMIES-bosses.md l.262 "Only its leading edge hurts (the front 1 L of the lane at that moment)"; l.155
  // the same band, `boss_leading_edge_L`, the kit's number read here: a solid that leaves the lane shorter
  // than that front leaves no run to tell. The Ogre takes its rest in the Charge's place, as where the plain
  // attack fails its check (l.145; restInstead), and walks round the solid in it; a second run of a Twin
  // Charge so cut is cancelled with the skid (secondRun). A lane of the front's length or more is told and
  // run as before.
  // Before the ruling the line asked one tick of the run at the Charge's pace (the lead's order of Dec 3,
  // 2026, 1:15 AM MT; ENEMIES-behaviours.md l.25 names a charge that runs into a pillar and no Ogre that
  // already leans on one): told all the same, the Charge ended at once in a Wall Stun that takes the next
  // rest's place, so an Ogre leaning on a solid with the knight behind it never walked again: MEASURED on
  // the bed, 24,104 ticks against one solid. The front is longer than that step, so that stall stays mended.
  // PICK (the ruling names "the line that today returns null": that line asks a solid; ENEMIES-bosses.md
  // l.253 and l.263, "stand between the Ogre and the wall to bait the stun"): a lane that the RING WALL
  // alone cuts under the front is told as before, and ends in the Wall Stun the rider baited. To undo: drop
  // `met !== null`.
  if (met !== null && own.lane < kitFor(state, ctx).leadingEdgeL) return null;
  // The card's rectangle: from the body's front (l.153), the lane's length long, as wide as the body (l.260).
  return { x0: f.x, y0: f.y, x1: f.x + cos(own.aim) * own.lane, y1: f.y + sin(own.aim) * own.lane, r: boss.hurtRadius };
}

/**
 * The second run of a Twin Charge is told (card B4, l.292 "When the first run ends, a second lane appears at
 * once from where the Ogre stopped, aimed at the rider then"; l.296 "The second lane also follows the way-out
 * rule: if it would leave no way out, it is cancelled the same way, with the 0.9 s skid").
 */
function secondRun(state: State, ctx: Ctx, fight: BossFight, boss: Enemy): void {
  const kit = kitFor(state, ctx);
  const own = bossOwn(fight);
  const rider = state.rider.pos;
  const card = kit.breaker.twin;
  own.run = 1;
  own.aim = aimOf(own, boss, rider);
  own.face = own.aim;
  signOf(state)?.seams.told?.(state, ctx, fight, boss);
  const tellS = tellOf(kit, own, card);
  const lane = runLane(state, ctx, fight, boss);
  // PICK (l.296 names a second lane that leaves no way out, and no line a second lane that a solid at the
  // Ogre's own body leaves no run of): that lane is cancelled the same way, with the skid.
  if (lane === null || !wayOut(state, ctx, fight, kit, rider, tellS, laneMark(lane))) {
    own.toWall = false;
    own.phase = 'recovery';
    own.until = state.clock.tick + ctx.ticks(card.recoveryS);
    return;
  }
  // The second lane's own sound (game-plan/sound/cues.tsv, B288: "tell of the second lane of B4 Twin Charge";
  // B019, the Ogre's maul whirl: "the second tell of B4 Twin Charge (1.1 s, between the two runs)"): each is
  // said for the body the data keys it to, for no other.
  sayMoment(ctx, boss, 'B288', 'B019');
  layTell(state, ctx, fight, boss, card, laneTold(lane), tellS, own.lane / kit.breaker.charge.paceLs, lane);
}

/** The attack of a place of the loop begins (ENEMIES-bosses.md l.253 the Breaker; l.614 a giant). */
function beginStep(state: State, ctx: Ctx, fight: BossFight, boss: Enemy, step: number): void {
  const kit = kitFor(state, ctx);
  const own = bossOwn(fight);
  own.step = step;
  // The loop's next place begins: it gives ground no longer (giveGround).
  delete own.gives;
  // It backs off no longer, but into an inherited slot that begins with its lane still cut (backsOn).
  const backed = own.backs === true;
  delete own.backs;
  if (own.kind === 'giant') {
    const move = step === LAST_STEP ? addedOf(own) : inheritedOf(own);
    // The Warcry Rally is played at any range (card G1, l.627).
    if (move === 'warcry') return startTell(state, ctx, fight, boss, 'warcry');
    // The inherited move is tried when its When holds; otherwise the giant goes on walking up
    // (ENEMIES-behaviours.md l.103 "Try if rider is within 2.13 L in front ...; otherwise continue regular
    // giant approach"; l.152, the Giant Cut-in, the same words).
    // R89: where the land's rule may start before the giant's own try (ruleStart), the slot's first try is
    // the loop's own on this same tick, after the rule is asked (runLoop, the walk up), and not this one.
    const ruleFirst = step !== LAST_STEP && ctx.modules.enemies.landRuleStart !== undefined;
    if (!ruleFirst && tries(state, ctx, fight, boss, move)) return;
    // The manager's addendum 010 (kit/addenda/010-a-giant-against-its-body.md), rule 4, which closes rule 6
    // of addendum 005: "On the first tick of that place the added attack starts if its card's When holds. If
    // it does not, the giant's inherited move is told in that place, with its own full tell, and the opening
    // follows as written ... The place is not passed. Where the inherited move cannot start on that tick
    // either, the place goes as main 7fcf9876 already sends a giant whose swapped plain attack fails the
    // check: the land's rest stands in the place, and then the opening." The inherited move starts as it
    // does in its own slot, where its whole When holds on this tick (its range, its run and the way-out check
    // for the mark that would lock).
    // The manager's addendum 011 (kit/addenda/011-a-mend-to-010.md), rules 1 to 4: "Rule 4 of addendum 010 is
    // read by the side on which the When fails." Too near, it stands as written: the inherited move is told in
    // the place, and where it cannot start the land's rest stands there. Too far, "the place is a slot, as
    // rules 1 and 2 of addendum 005 have it for an inherited slot. It stays open for as long as the added
    // attack itself lasts ... While it is open the giant walks at the rider and tries on every tick. On the
    // first tick the When holds, the added attack starts and plays whole ... A slot of rule 3 that closes with
    // nothing started is passed, and the opening follows ... No rest is laid in its place and no inherited
    // move is told there." The slot is the one below, with the added attack's own length.
    if (step === LAST_STEP && !tooFar(state, ctx, boss, move)) {
      if (tries(state, ctx, fight, boss, plainOf(own))) return;
      return restInstead(state, ctx, fight);
    }
    // The manager's addendum 005 (kit/addenda/005-a-giants-loop.md), rules 1 to 3 and 5: an inherited slot is
    // a length of the loop and not a wait. It stays open for as long as its own move lasts, the tell, the
    // strike and the recovery of the inherited card at their plain values; while it is open the giant walks
    // at the rider and tries on every tick; a slot that closes with no move started is passed.
    own.phase = 'approach';
    own.attack = move;
    own.from = state.clock.tick;
    own.until = own.from + slotTicks(ctx, kit, move);
    if (backed && step !== LAST_STEP && lungeCutHere(state, kit, own, boss)) own.backs = true;
    return;
  }
  if (step === LAST_STEP) return startTell(state, ctx, fight, boss, 'quake');
  // The stronger form's added attack, after the Quake Stomp and before the opening (card B4, l.289).
  if (step > LAST_STEP) return startTell(state, ctx, fight, boss, 'twin');
  const away = dist(state.rider.pos, boss.pos);
  // The second place: the Smash if the rider is within its range, otherwise a second Charge (l.253).
  if (step > 0 && away <= kit.breaker.smash.rangeL) return startTell(state, ctx, fight, boss, 'smash');
  // PICK (ENEMIES-bosses.md l.259 "When: the rider is 3 L or more away; first in the loop", l.145 "the plain
  // attack of each role ... Breaker, Charge"): the Charge is the first attack of the loop at any range; the
  // loop has no other attack to play there, so breaker.charge.range_min_L is read by nothing.
  return startTell(state, ctx, fight, boss, 'charge');
}

/**
 * The last place of a loop. The stronger Breaker's has one place more, its added attack (ENEMIES-bosses.md
 * l.203 "One added attack, slotted into the loop at a fixed place (it never replaces a plain attack)"; card
 * B4, l.289 "slotted after Quake Stomp, before the opening").
 * PICK (l.253 writes a rest between every two attacks of the loop and l.289 names none for the slotted
 * card): the land's rest follows the Quake Stomp as it follows the Smash, and the Twin Charge after it; the
 * roles' slotted cards are read the same way (runner.ts, warlord.ts, orderOf).
 */
function lastStep(own: BossOwn): number {
  return own.kind === 'breaker' && own.strong ? LAST_STEP + 1 : LAST_STEP;
}

/**
 * True where what follows the attack under way is the loop's opening (afterAttack): its place is the loop's last.
 * ONE STRETCH OF OPEN (the lead's en20 of Dec 9, 2026, 7:35 PM MT: "one bossOpen true at the start of a
 * stretch of open and one false at its end, none between while state.boss.open stays true"): a phase in which
 * the boss stands open and which hands on to afterAttack (an open recovery, the Wall Stun, a signature's
 * earned opening) does not close the boss as it ends where the loop's opening begins on that same tick. The
 * boss stays open, afterAttack moves `openUntil` to the opening's end, and setOpen sends nothing.
 */
function opensNext(own: BossOwn): boolean {
  return own.step >= lastStep(own);
}

/** What follows an attack: the rest, or after the loop's last attack the opening. */
function afterAttack(state: State, ctx: Ctx, fight: BossFight, boss: Enemy, skipRest: boolean): void {
  const kit = kitFor(state, ctx);
  const own = bossOwn(fight);
  const tick = state.clock.tick;
  if (opensNext(own)) {
    own.phase = 'opening';
    own.until = tick + ctx.ticks(kit.openingS);
    setOpen(state, ctx, fight, true, own.until);
    return;
  }
  if (skipRest) return beginStep(state, ctx, fight, boss, own.step + 1);
  restBegins(state, ctx, fight);
}

/**
 * The entry marks of a Warcry Rally: as many as the cap, evenly round the ring wall (card G1), each where a
 * helper can stand.
 * PICK (ENEMIES-bosses.md l.628 gives "six points of the ring wall" and no angles): the first mark's point is
 * half a step round from the line to the rider, the others at even steps from it.
 * The fault this cures (a seam named by the roles' builder on the keeper's row O2753, Dec 10, 2026, 1:26 PM
 * MT; tests/sim/boss/giant-marks-free.test.ts): no word of the field was asked of a mark, so one was told on
 * a solid of the field, and the helper was born at the field's nearest free place beside the mark that was
 * told (src/sim/enemies/index.ts, spawn; the field's freePlace).
 * PICK (l.628 and l.108 "Helpers enter ... on an entry mark" name no rule for a solid that stands on such a
 * point; ENEMIES-behaviours.md l.29 "Skip blocked or unsafe points"; the walk of entryPlace above for the
 * boss's own entry; the roles' builder's entryMarks of warlord.ts for the same row, his pick taken by his
 * word): a mark whose point is no free place for the body of the regular the giant calls is tried round the
 * wall from its point, that body's radius of wall at a step, to the one side and the other by turns, and
 * stands at the first point that is free. It leaves its own share of the wall at no step, and stays a step
 * short of the share's end, so that two marks never stand nearer than two helpers side by side. With no
 * such point in its share the mark is left out (l.29), and the call brings one helper fewer. A field that
 * answers no freePlace, or a land whose regular has no radius by the data, has no solid to answer for: the
 * marks stand on their points. The rider's clearance is asked at the birth as before (entryOf), not here.
 * To undo: lay every mark on its point again.
 * PICK (which of the two sides is tried first at a step; no word of the plan or of this module named it,
 * found by the roles' builder's sweep of Dec 12, 2026, 3:10 AM MT, who measured every test of the folder
 * green with the other side first; the lead's bb95 (4): "name it in a comment"): the side the angle grows
 * to, then the other (`[m, -m]` below). To undo: `[-m, m]`.
 */
function callMarks(state: State, ctx: Ctx, fight: BossFight, kit: Kit, aim: number): Vec[] {
  const ring = fight.ring!;
  const n = kit.giant.helperCap;
  const share = TURN / n;
  const free = ctx.modules.field.freePlace;
  const bodyR = free ? calledRadius(state, ctx, fight) : 0;
  // A mark's point, in the words it was always laid by (not a bit of a ride moves where no mark is covered).
  const at = (a: number): Vec => ({ x: ring.x + cos(a) * ring.r, y: ring.y + sin(a) * ring.r });
  const stands = (p: Vec): boolean => {
    if (!free || bodyR <= 0) return true;
    const to = free(state, ctx, p, bodyR);
    return to.x === p.x && to.y === p.y;
  };
  const marks: Vec[] = [];
  for (let k = 0; k < n; k++) {
    const point = aim + ((k + 1 / 2) * TURN) / n;
    const mark = at(point);
    if (stands(mark)) {
      marks.push(mark);
      continue;
    }
    const step = bodyR / ring.r;
    let found: Vec | null = null;
    for (let m = 1; found === null && (m + 1) * step <= share / 2; m++) {
      for (const way of [m, -m]) {
        const p = at(point + way * step);
        if (stands(p)) {
          found = p;
          break;
        }
      }
    }
    if (found) marks.push(found);
  }
  return marks;
}

/**
 * The body radius of the regular a giant calls: the land's body of the behaviour it is the giant of (as
 * helperOn finds it), by its health class (the settings enemy_<class>_body_radius_L, as
 * src/sim/enemies/bodies.ts reads a regular's). Nothing where the land has no such body or the data no such
 * radius.
 */
function calledRadius(state: State, ctx: Ctx, fight: BossFight): number {
  const level = ctx.data.level(state.meta.start.level);
  const behaviour = level.fights[fight.fight]?.row.giantOf?.[0];
  if (behaviour === undefined) return 0;
  const land = ctx.data.tables.rosters.find((l) => l.number === level.land);
  const body = land?.bodies.find((b) => b.fields['Behaviour']?.raw === behaviour);
  const size = body?.fields['Stats']?.classes?.['health']?.class;
  return size ? namedOrNull(ctx.data, `enemy_${size.toLowerCase()}_body_radius_L`) ?? 0 : 0;
}

/**
 * Helpers enter at the marks when the Warcry strikes (card G1; l.105 to l.108).
 * The land's rule is told of them (the contract's EnemiesModule.landRuleCalled, src/sim/contract/modules.ts,
 * optional, beside landRuleAim, landRuleStart, landRuleCarry and landRuleEnded of R89;
 * game-plan/boss-cards/LA8-dawnreach-terrace.md l.219, the Giant Marble Acolyte's Warcry Rally: "Called Acolytes: they carry the land rule as their regular does: the
 * six arrive in files of up to three"; l.220 "as do the files of the Acolytes it calls"; ENEMIES-bosses.md
 * l.612, LR74; the Land 8 team's ask, row O2391; the lead's bb15 of Dec 9, 2026, 4:26 PM MT): once a call,
 * on the tick the helpers are born and after the last of them is, with the giant's body and those born of
 * this call. A call that bears none tells nothing. The frame writes no word of a rule itself and puts each
 * helper where the card's mark lets it enter, as before: what a rule makes of them is the rule's (a file's
 * word in a helper's bag: src/sim/enemies/formation.ts, FILE_KEY, "written at the body's birth by the side
 * that sends the file"). An enemies' module that has no such method is told nothing.
 */
function callHelpers(state: State, ctx: Ctx, fight: BossFight): void {
  const kit = kitFor(state, ctx);
  const own = bossOwn(fight);
  const row = ctx.data.level(state.meta.start.level).fights[fight.fight]!.row;
  // The giant calls its own regular kind: the land's body of the behaviour it is the giant of.
  const behaviour = row.giantOf?.[0];
  if (behaviour === undefined) return;
  // PICK (ENEMIES-bosses.md l.107, "Live limits (`boss_helper_cap`)", does not say whether a helper's child
  // is counted; kit/addenda/017-the-bodies-a-cap-counts.md names it UNKNOWN; the keeper's row O966): every
  // living body of form 'helper' is counted, a helper's child with it, as the enemies bear one
  // (ENEMIES-behaviours.md l.699, "including anything those helpers spawn"). To undo: count the bodies this
  // giant's own calls bore, and no child of theirs.
  let room = callRoom(state, kit);
  const born: Enemy[] = [];
  for (const mark of own.marks) {
    if (room <= 0) break;
    const helper = helperOn(state, ctx, fight, behaviour, mark);
    if (helper) {
      born.push(helper);
      room -= 1;
    }
  }
  const giant = enemyById(state, fight.enemyId);
  // At release only the actual wall entries remain. A rider arriving at
  // the last instant may have moved a head off the preceding tell.
  if ((fight.card === 'Giant Marble Acolyte' || fight.card === 'Giant Ash Thrall' ||
      fight.card === 'Giant Boar Raider' || fight.card === 'Giant Redcap Cutthroat') && fight.entryMarks) {
    fight.entryMarks.marks = born.map(e => ({ x: e.pos.x, y: e.pos.y }));
  }
  if (giant && born.length > 0) ctx.modules.enemies.landRuleCalled?.(state, ctx, giant, born);
  marksAtBirth(fight, born);
}

function callRoom(state: State, kit: Kit): number {
  let room = kit.giant.helperCap;
  for (const e of state.enemies) if (e.form === 'helper' && !e.gone) room--;
  return room;
}

/**
 * The call's entry marks from the step its helpers are born (the lead's ruling ld8y of Dec 10, 2026, 7:54 AM
 * MT, on the Land 8 team's row D8: "from the step of the birth on a mark is drawn only where a body stands
 * on it or enters by it; the marks of the followers that left for their places behind their first end at the
 * birth step, so that no empty mark stands and promises an entry"). Asked once, on that step, after the
 * land's rule has made of the born what it makes (callHelpers): the key keeps the marks a body of this call
 * stands on, in their order, with the call's ticks, to the strike's end as before (keepMarks); with none left
 * the key is deleted (the contract's "never an empty list"). `own.marks`, the points the call was told by,
 * is untouched.
 * PICK (the ruling names "stands on it" and no measure): a body stands on a mark where its middle is no
 * farther from the mark than its own radius, the measure of the Land 8 team's ride
 * (tests/lands/la8/called-marks-ride.test.ts). To undo: another measure in `on`.
 * PICK (the ruling names the followers of a file; ENEMIES-bosses.md l.108 "through the ring wall or on an
 * entry mark"): the term is held of every mark no body of the call stands on at the birth, whatever emptied
 * it: a follower gone behind its first; a helper that entered through the wall off its mark because the
 * rider stood within boss_helper_clearance_L of it (entryOf); a mark whose helper the cap left unborn. The
 * followers enter by their first's mark, which a body stands on, so that mark stays. To undo: keep the marks
 * of the last two kinds.
 */
function marksAtBirth(fight: BossFight, born: readonly Enemy[]): void {
  const told = fight.entryMarks;
  if (!told) return;
  const on = (m: Vec): boolean => born.some((e) => !e.gone && dist(e.pos, m) <= e.radius);
  const kept = told.marks.filter(on);
  if (kept.length === told.marks.length) return;
  if (kept.length === 0) {
    delete fight.entryMarks;
    return;
  }
  told.marks = kept;
}

/** The behaviour of a helper that flies: no solid of the field moves its birth (see `borne` in helperOn). A name, no number. */
const FLYING_HELPER = 'Flier';

/**
 * A helper of the land's regular body of a behaviour, put where its entry mark lets it enter (entryOf). Null
 * when the land has no body of that behaviour, or no place of the wall is far enough from the rider. The cap
 * is the caller's: the giant's own (callHelpers), a role's (role.ts, Frame.helper).
 */
function helperOn(state: State, ctx: Ctx, fight: BossFight, behaviour: string, mark: Vec): Enemy | null {
  const entry = helperEntry(state, ctx, fight, behaviour, mark);
  if (!entry) return null;
  const { level, body, pos } = entry;
  // PICK (ENEMIES-bosses.md l.105 "at their own strength tier for that level" names no setting): the growth of
  // the clock, the level and the land (BALANCE.md l.236 to l.240), as the director gives a regular arriving now.
  const n = ctx.data.number;
  const clock = 1 + n('hp_clock_growth') * (state.clock.wave / ctx.ticks(level.lengthS));
  const hpMult = clock * (1 + n('level_hp_step') * (level.level - 1)) * (1 + n('land_hp_step') * (level.land - 1));
  // A SpawnRequest names the body by its id in the data, not by the name the roster shows.
  return ctx.modules.enemies.spawn(state, ctx, { body: bodyIdOf(ctx.data, level.land, body.name), form: 'helper', pos, hpMult, hp: null, slot: -1 });
}

/** Share the arrival calculation with the Khan's sand trails, without spawning a helper. */
function helperEntry(state: State, ctx: Ctx, fight: BossFight, behaviour: string, mark: Vec) {
  const kit = kitFor(state, ctx);
  const level = ctx.data.level(state.meta.start.level);
  const land = ctx.data.tables.rosters.find((l) => l.number === level.land);
  const body = land?.bodies.find((b) => b.fields['Behaviour']?.raw === behaviour);
  if (!body) return null;
  // The boss's own body, as wide as it and the helper side by side: no helper moved off its mark is born in it.
  const boss = enemyById(state, fight.enemyId);
  const size = body.fields['Stats']?.classes?.['health']?.class;
  const helperR = size ? namedOrNull(ctx.data, `enemy_${size.toLowerCase()}_body_radius_L`) ?? 0 : 0;
  // Where the enemies' spawn will bear him when he is asked at a place (src/sim/enemies/index.ts, spawn: a
  // ground body at the field's nearest free place of the place asked, a body that flies where it is asked;
  // src/sim/enemies/bodies.ts, FLYING_ROLES, the enemies' reading, of which a helper is called by `Flier`
  // alone). A field that answers no freePlace, or a body with no radius by the data, has no solid to answer
  // for: the place asked is the place.
  const free = ctx.modules.field.freePlace;
  const borne = (p: Vec): Vec => (free && helperR > 0 && behaviour !== FLYING_HELPER ? free(state, ctx, p, helperR) : p);
  const pos = entryOf(fight, kit, mark, state.rider.pos, boss ? { x: boss.pos.x, y: boss.pos.y, r: boss.radius + helperR } : null, borne);
  return pos && { level, body, pos, borne };
}

/**
 * Where the helper of an entry mark enters when the cry strikes: on its mark, or, when the rider is nearer the
 * mark than boss_helper_clearance_L then, through the ring wall at the nearest point of the wall, either way
 * round from its mark, that is at least that far from him.
 * PICK (the lead's word of Dec 2, 7:58 PM MT, on ENEMIES-bosses.md l.630 "Six regulars enter at the marks" and
 * l.108 "Helpers enter at least 2 L from the rider through the ring wall or on an entry mark"): the two lines
 * hold together only so. The cap stays the cap; only the spot moves. With no such point of the wall the helper
 * is not called; that cannot happen while the ring's radius is more than the clearance, since the point of the
 * wall farthest from a rider inside the ring is at least the ring's radius from him.
 * Of two points as near (the rider on the line from the centre through the mark) the first of circlesCross
 * is taken: a fixed order, no draw.
 * PICK (the bosses' builder's working pick of Dec 10, 2026, found with the keeper's row O2935; l.108 names no
 * rule for a point of the wall the boss itself stands on; ENEMIES-behaviours.md l.29 "Skip blocked or unsafe
 * points"): a point at which the helper's body would overlap the boss's (`off`, a circle about the boss as
 * wide as the two bodies side by side) is not taken; the other of the two is, however far from the mark.
 * The fault: the nearer point was taken though it lay in the Warchief, who stands by the wall, and the guard
 * was born inside his body (2 guards in 16 rides of Land 1 after the marks were cured). With both points in
 * the boss's body the helper is not called. A helper that stays on its mark is not asked: where a mark
 * stands is its maker's. To undo: `off` is not read.
 * THE CLEARANCE IS ASKED OF THE PLACE HE IS BORN AT (the keeper's row O2594; l.108 "Helpers enter at least 2 L
 * from the rider"). The fault: the clearance was asked of the place asked alone; where a solid of the field
 * stands on that place the enemies' spawn bears him at the field's nearest free place, which can lie nearer
 * the rider, and nobody asked the clearance of it (MEASURED, tests/sim/boss/helper-wall-point-on-solid.test.ts:
 * born 1.70 L from the rider). `borne` gives where a helper asked at a place is born. A place the field does
 * not move is read as it always was, to the last bit: no ride with no solid on the place asked moves.
 * PICK (l.108 gives the clearance and names no place for a helper whose birth a solid moves nearer the
 * rider; ENEMIES-behaviours.md l.29 "Skip blocked or unsafe points"): a mark whose birth place is too near
 * is read as a mark too near (the points of the wall the clearance from him, above); a point of the wall
 * whose birth place is too near is not taken; with none left the helper is not called. Where he is born
 * when the field moves him and the clearance holds is not turned: beside the solid, as the enemies' spawn
 * bears him (the lands' tests name that place, tests/lands/la3/level.ts, "A FOURTH PLACE"). To undo: `clear`
 * answers yes.
 */
function entryOf(fight: BossFight, kit: Kit, mark: Vec, rider: Vec, off: Circle | null, borne: (p: Vec) => Vec): Vec | null {
  const clear = (p: Vec): boolean => {
    const to = borne(p);
    return (to.x === p.x && to.y === p.y) || dist(to, rider) >= kit.helperClearanceL;
  };
  if (dist(mark, rider) >= kit.helperClearanceL && clear(mark)) return { x: mark.x, y: mark.y };
  const ring = fight.ring!;
  // The points of the wall that stand just the clearance from him (EDGE: on the far side of the arithmetic).
  const at = circlesCross({ x: ring.x, y: ring.y, r: ring.r }, { x: rider.x, y: rider.y, r: kit.helperClearanceL + EDGE });
  let best: Vec | null = null;
  for (const p of at) {
    if (off !== null && dist(p, off) < off.r) continue;
    if (!clear(p)) continue;
    if (best === null || dist(p, mark) < dist(best, mark)) best = p;
  }
  return best;
}

/**
 * The phases of the frame's own loops that count as attacking: a Freeze holds nothing in them (`frozen`) and
 * the body is committed in them (`committedOf`). One list for both, so that the two cannot part.
 * A signature's beat is a tell of its own (breaker.ts, BreakerSeams.after): its timing does not change.
 * A crouch of a Pounce Chain stands inside its attack, in the next lane's tell: its timing does not change.
 * The slam of a Wall Breaker is the last of its strike.
 */
function attacks(phase: BossPhase): boolean {
  return phase === 'tell' || phase === 'strike' || phase === 'sign' || phase === 'crouch' || phase === 'slam';
}

/** The role's own word of LR67's "committed", as the frame asks it (role.ts, Role.committed: the roles' builder's to lay). */
type RoleSays = { committed?(state: State, ctx: Ctx, fight: BossFight, body: Enemy): boolean | undefined };

/**
 * BossModule.committed, the frame's side (the contract's word, modules.ts; LR67, BALANCE-build.md l.96; the
 * lead's rulings ct77 (3) and bb48 of Dec 10, 2026: "A WINDUP IS COMMITTED"): is this body of a fight under
 * way committed to a hostile tell or strike on this tick? It reads; it writes nothing and says nothing.
 *   - No fight under way, a fight that is not this frame's (a lord's), a body that is not the fight's, gone
 *     or dead: undefined.
 *   - The entry of every fight (the frame's own walk in): true. The lead's ruling bb49 (3) of Dec 10, 2026,
 *     6:35 PM MT (br181): "The entry of a boss is committed (by LR67 at game-plan/BALANCE-build.md l.96)".
 *     It is none of a move, a rest or a recovery; the frame holds nothing in it (`frozen`) and it lays no
 *     hazard, so the hazards alone read it free and the body was shown frozen while it walked in.
 *   - A role's fight: what the role says, and nothing where it says nothing (the hazards are then read by the
 *     contract's reader, as before the word). A part of a role's fight is the role's to answer for too.
 *   - A giant's and the Breaker's: true in the phases that count as attacking (`attacks`: the frame holds
 *     nothing in them); the beat of a land's signature lays no hazard, so the hazards alone could not say it.
 *     PICK (the word names "false while the fight says the body walks, rests or recovers"; l.96 lets a hard
 *     Freeze fall "only in a move, rest or recovery without a committed hostile tell or strike"): in a walk,
 *     a rest, a recovery or an opening the answer is true while a hazard of the body's own still stands in
 *     its tell or live (a strike that outlasts its phase), as the lead's ruling of Dec 2, 2026 read it and as
 *     the weapons read it until this word; false where none stands. So nothing that was read committed
 *     before the word is read free by it. To undo: `false` in the last line.
 */
function committedOf(state: State, ctx: Ctx, enemyId: number): boolean | undefined {
  const fight = state.boss;
  if (!fight || fight.stage !== 'fight') return undefined;
  const kind = fight.own['kind'];
  if (kind !== 'giant' && kind !== 'breaker' && kind !== 'role') return undefined;
  const enemy = enemyById(state, enemyId);
  if (!enemy || enemy.gone || enemy.hp <= 0) return undefined;
  const first = enemy.id === fight.enemyId;
  if (!first && !isPart(fight, enemy)) return undefined;
  const own = bossOwn(fight);
  if (own.phase === 'entry') return first ? true : undefined;
  const role: (Role & RoleSays) | null = roleFor(state, ctx, fight);
  if (role) return role.committed?.(state, ctx, fight, enemy);
  if (!first) return undefined;
  if (attacks(own.phase)) return true;
  return state.hazards.some((h) => h.ownerId === enemy.id && h.owner === enemy.owner && (h.phase === 'tell' || h.phase === 'live'));
}

/**
 * A Freeze on a giant or a boss (lead ruling LR67, game-plan/LEAD-RULINGS.md l.93; BALANCE-build.md l.96): it
 * holds the body "only while it walks, rests or recovers": the body stands and the clock of that rest, recovery
 * or opening stops, so the opening is longer by the hold. "During a tell or a strike ... the attack's timing
 * does not change": a freeze that falls in one holds nothing, then or after it (the slow that stands in for
 * it is the weapons', in slowMult). The weapons write the freeze in Enemy.stunUntil, already at half its time.
 * Gives true when this tick is held.
 * PICK (LR67 names "walks, rests or recovers"): the entry walk of LR108 is not held; its keys keep their time.
 */
function frozen(state: State, fight: BossFight, boss: Enemy): boolean {
  const own = bossOwn(fight);
  const tick = state.clock.tick;
  if (attacks(own.phase)) {
    own.unheld = Math.max(own.unheld, boss.stunUntil);
    return false;
  }
  if (own.phase === 'entry' || tick >= boss.stunUntil || boss.stunUntil <= own.unheld) return false;
  // The clock of the rest, the recovery or the opening stands for this tick.
  holdClocks(fight);
  return true;
}

/** Every clock of a held body stands for a tick: the place's own, the pose's as it is shown, and an opening's. */
function holdClocks(fight: BossFight): void {
  const own = bossOwn(fight);
  own.until += 1;
  own.from += 1;
  own.since += 1;
  if (own.under !== null) own.under.until += 1;
  if (fight.open) fight.openUntil += 1;
}

/**
 * The speed a body of the frame walks at, in L a second. A Breaker walks at Walk. A giant comes at the rider
 * at the speed class of its regular (giantGait of kit.ts; the manager's BUILD-53, item 1, Dec 4, 2026). In a
 * rest "The boss stands or walks at Walk and does not attack" (ENEMIES-bosses.md l.135), and a giant "run[s]
 * every boss rule of section 1" (l.601): there a giant walks at Walk and "never faster than its own gait"
 * (BUILD-53, item 1: "The rest rule stands"): a giant of the Heavy rests at Slow.
 */
function paceOf(kit: Kit, own: BossOwn): number {
  if (own.kind !== 'giant' || own.giant === '') return kit.walkLs;
  const gait = kit.gaitLs[kit.giantGait[own.giant]];
  return own.phase === 'rest' ? Math.min(kit.walkLs, gait) : gait;
}

/**
 * Walk at the rider (at paceOf), held inside the ring; round a solid that stands in the way (wayRound).
 */
function walk(state: State, ctx: Ctx, fight: BossFight, boss: Enemy): void {
  const kit = kitFor(state, ctx);
  const own = bossOwn(fight);
  const rider = state.rider.pos;
  const away = dist(rider, boss.pos);
  // It stops when its body meets the rider's.
  const reach = boss.radius + ctx.data.number('rider_body_radius_L');
  const room = away - reach;
  if (room <= 0) return;
  const stride = Math.min(room, (paceOf(kit, own) * boss.slowMult) / ctx.data.stepHz);
  const from = { x: boss.pos.x, y: boss.pos.y };
  // A solid prop stops its body as it stops every ground body's (BALANCE-feel.md l.326; LR71): the step is
  // slid past the solid it would enter, by the contract's one helper.
  const solids = solidsFor(state, boss);
  let dx = rider.x - from.x, dy = rider.y - from.y;
  let distance = away;
  // Use the rest before G3 to step across to the nearest axis, not diagonally into minimum range.
  if (boss.body === 'enemy_la8_giant_dawn_lancer' && own.phase === 'rest' && own.step === LAST_STEP - 1
    && away >= kit.giant.wallbreaker.fromL) {
    if (Math.abs(dx) >= Math.abs(dy)) dx = 0;
    else dy = 0;
    distance = Math.abs(dx || dy);
    if (distance === 0) return;
  }
  const way = wayRound(solids, kit, own, boss, dx / distance, dy / distance, room);
  const step = Math.min(distance, stride);
  const to = moveRound(solids, from.x, from.y, boss.radius, way.x * step, way.y * step);
  boss.pos.x = to.x;
  boss.pos.y = to.y;
  holdInRing(fight, boss);
  const walled = boss.pos.x !== to.x || boss.pos.y !== to.y;
  // In the corner of a solid and the ring's wall the wall may put it back into the solid: it then stands
  // where it stood at the tick's start, as the knight does there.
  if (!placeFree(solids, boss.pos.x, boss.pos.y, boss.radius, -EDGE)) {
    boss.pos.x = from.x;
    boss.pos.y = from.y;
  }
  // The ring's wall held it on a step round a solid: that side of the solid is shut. It turns to the solid's
  // other side, once for that solid (wayRound's PICK).
  if (walled && own.round !== 0 && !own.roundTurned) {
    own.round = -own.round;
    own.roundTurned = true;
  }
}

/**
 * The way a boss or a giant takes on a tick of its walk (BALANCE-feel.md l.331: "lightweight local avoidance
 * (tangent slide plus two forward feeler rays at 1.2 L ahead, steering toward the clearer side)";
 * ENEMIES-behaviours.md l.25: a ground body "walks straight if clear, and otherwise keeps the nearer free
 * side of a solid object until the goal opens. If both sides are equally clear, keep the side picked on
 * arrival"; BALANCE-feel.md l.326: solids stop "the knight, ground enemies and bosses"). (ux, uy) is the
 * straight way at the rider, `room` how far it walks before its body meets his. The answer is a unit vector:
 * the straight way where nothing is felt, else the way along the edge of the solid felt first, on its nearer
 * free side. The slide itself is moveRound's, where the step is taken.
 * It is this module's own, built as the enemies' module builds a ground body's (the same lines of the plan):
 * a module of the rules reads no other module's folder.
 * PICK (l.331 gives the feelers' length and their count and no more; the lead's order of Dec 3, 2026, 1:15 AM
 * MT, on a boss held by a solid): the feelers leave the body's two sides, at its radius from its centre, and
 * run level with the straight way, no longer than the walk left; and the body itself is felt for over the
 * same length, since a Small prop is narrower than a boss's body and can stand between its two feelers. The
 * nearer free side of the solid is the side of the straight way its middle does not lie on; with its middle
 * on the way itself, the side the boss entered by (own.side, "the side picked on arrival"). The side is kept
 * as the turn round that solid until the goal opens: until the body, swept straight to where it would stop
 * by the rider, no longer meets that solid. Where the ring's wall shuts the kept side the boss turns to the
 * other side, once for that solid (walk). To undo: answer (ux, uy).
 * THE KEPT TURN IS LOCAL (the lead's ruling of Dec 7, 2026, 5:23 AM MT: "the kept turn is dropped where the
 * kept solid lies beyond the feelers length, the number read by name"; l.331 "lightweight local avoidance").
 * FOUND by my trace of J 84 and held by tests/sim/boss/kept-turn.test.ts: the Titan of land 8 kept its turn
 * round the drum that lay by the knight (his stop lies in the drum: that goal cannot open while the drum
 * lies), gave ground to the ring's middle, and in the rests after it walked along the drum's edge from five L
 * away, square to the way at him and into a pillar, where it stood.
 * PICK (the ruling and l.331 name the feelers' length and not from where the solid's distance is taken): the
 * clear ground between the body's rim and the solid's, as every gap of a ground body and a solid is taken
 * (solidGap); farther than `ground_enemy_feeler_ahead_L` the turn is dropped and the way is felt for anew
 * on the same tick. To undo: drop `near`.
 */
function wayRound(solids: readonly Solid[], kit: Kit, own: BossOwn, boss: Enemy, ux: number, uy: number, room: number): Vec {
  if (solids.length === 0) return { x: ux, y: uy };
  const stop = { x: boss.pos.x + ux * room, y: boss.pos.y + uy * room };
  if (own.round !== 0) {
    const kept = solids.find((s) => s.id === own.roundOf);
    // The kept turn is local: a solid beyond the feelers' length is kept no turn round.
    const near = kept !== undefined && solidGap(kept.shape, boss.pos.x, boss.pos.y, boss.radius) <= kit.feelerAheadL;
    if (kept !== undefined && near) {
      const n = solidNormal(kept.shape, boss.pos.x, boss.pos.y);
      // The goal is open when the body, swept straight to where it would stop by the rider, no longer meets
      // the solid: a stop that lies in the solid is not open either.
      const shut = solidGap(kept.shape, stop.x, stop.y, boss.radius) < 0 || firstHit([kept], boss.pos.x, boss.pos.y, stop.x, stop.y, boss.radius - EDGE) !== null;
      if (shut) return { x: (0 - n.y) * own.round, y: n.x * own.round };
    }
    own.round = 0;
    own.roundOf = -1;
    own.roundTurned = false;
  }
  const ahead = Math.min(kit.feelerAheadL, room);
  let near: SolidHit | null = firstHit(solids, boss.pos.x, boss.pos.y, boss.pos.x + ux * ahead, boss.pos.y + uy * ahead, boss.radius - EDGE);
  // The side +1 of the straight way is (-uy, ux); the rays stand from the body's one side to the other.
  for (let i = 0; i < kit.feelerRays; i++) {
    const off = kit.feelerRays > 1 ? boss.radius * ((2 * i) / (kit.feelerRays - 1) - 1) : 0;
    const x0 = boss.pos.x - uy * off;
    const y0 = boss.pos.y + ux * off;
    const hit = firstHit(solids, x0, y0, x0 + ux * ahead, y0 + uy * ahead);
    if (hit !== null && (near === null || hit.t < near.t)) near = hit;
  }
  if (near === null) {
    own.roundOf = -1;
    own.roundTurned = false;
    return { x: ux, y: uy };
  }
  const met = near.solid;
  if (own.roundOf !== met.id) {
    own.roundOf = met.id;
    own.roundTurned = false;
  }
  // Which side of the straight way the solid's middle lies on: over 0 the side +1.
  const mid = (met.shape.y - boss.pos.y) * ux - (met.shape.x - boss.pos.x) * uy;
  const side = mid < 0 ? 1 : mid > 0 ? -1 : own.side;
  // Along the solid's edge: square to the way out of it, toward that side; where that is square to the
  // side too, forward. Kept as the turn round the solid, which the rider's moving does not change.
  const out = solidNormal(met.shape, boss.pos.x, boss.pos.y);
  const lateral = (out.x * ux + out.y * uy) * side;
  own.round = lateral > 0 || (lateral === 0 && out.x * uy - out.y * ux >= 0) ? 1 : -1;
  return { x: (0 - out.y) * own.round, y: out.x * own.round };
}

// The ring wall and the rider (ENEMIES-bosses.md l.84): the rider module holds him, in its step 5, while the
// ring is locked and the fight is not dead (src/sim/rider/, on main since 07158ab). The boss module writes
// neither his place nor the view.

function holdInRing(fight: BossFight, boss: Enemy): void {
  const ring = fight.ring!;
  const out = hypot(boss.pos.x - ring.x, boss.pos.y - ring.y);
  const most = ring.r - boss.radius;
  if (out > most && out > 0) {
    boss.pos.x = ring.x + ((boss.pos.x - ring.x) / out) * most;
    boss.pos.y = ring.y + ((boss.pos.y - ring.y) / out) * most;
  }
}

/** The signatures of the Breaker that are built (roles.ts), a land each. */
const BREAKER_SIGNS: readonly BreakerSignature[] = breakerSigns();

/** The signature of the Breaker of the land ridden; null where none is built for it: the plain kit plays. */
function signOf(state: State): BreakerSignature | null {
  return breakerSign(BREAKER_SIGNS, state.meta.level.land);
}

/**
 * A Breaker that rests, or stands in a recovery that is not open, turns to face the rider (ENEMIES-bosses.md
 * l.249 "always facing him") and its land's signature is asked whether the rider earned an opening on this
 * tick (breaker.ts, BreakerSeams.earned; land 1: Wrong Foot, breaker-la1.ts). An answer opens it for the
 * seconds given, in place of the rest. Gives true when it opened on this tick.
 */
function earns(state: State, ctx: Ctx, fight: BossFight, boss: Enemy): boolean {
  const own = bossOwn(fight);
  const rider = state.rider.pos;
  if (dist(rider, boss.pos) > 0) own.face = atan2(rider.y - boss.pos.y, rider.x - boss.pos.x);
  const sign = signOf(state);
  const got = sign?.seams.earned?.(state, ctx, fight, boss) ?? null;
  if (sign === null || got === null) return false;
  openBy(state, ctx, fight, sign, got.openS);
  return true;
}

/**
 * A stand in which the kit alone held a Breaker open is over on this tick, and no opening of the loop
 * follows on it (nextPhase: a Wall Stun, the loop's opening): its land's signature is asked whether it owes
 * the rider an opening it could not give while the Breaker stood open (breaker.ts, BreakerSeams.owing; land
 * 5: Two-Head Quarrel, breaker-la5.ts; the lead's ruling bb26 of Dec 10, 2026). An answer opens it for the
 * seconds given from this tick, ONE stretch of open with the stand that ended (shuts, setOpen). Gives true
 * when it opened on this tick.
 * PICK (the ruling bb26 names when the hold pays and no facing; J 119): through an opening paid this way the
 * Breaker keeps the facing of the stand that ended; it does not turn to the rider first, as it does at a
 * rest. To undo: turn it in `owes`.
 */
function owes(state: State, ctx: Ctx, fight: BossFight, boss: Enemy): boolean {
  if (bossOwn(fight).kind !== 'breaker') return false;
  const sign = signOf(state);
  const got = sign?.seams.owing?.(state, ctx, fight, boss) ?? null;
  if (sign === null || got === null) return false;
  openBy(state, ctx, fight, sign, got.openS);
  return true;
}

/**
 * The land's signature is asked whether it stuns the Breaker now (breaker.ts, BreakerSeams.stunned; land 8:
 * Loose Drum, breaker-la8.ts). The signature answers once for each stun: who asks takes it.
 */
function stunOf(state: State, ctx: Ctx, fight: BossFight, boss: Enemy): { sign: BreakerSignature; openS: number } | null {
  const sign = signOf(state);
  const got = sign?.seams.stunned?.(state, ctx, fight, boss) ?? null;
  return sign === null || got === null ? null : { sign, openS: got.openS };
}

/**
 * A stunned boss's marks not yet live are cleared, in whatever place of the loop the stun finds it; a mark
 * already striking finishes (ENEMIES-bosses.md l.161, which names no tell; the lead's ruling of Dec 11, 2026,
 * 7:54 AM MT, the keeper's row O3140: "The code that clears them in a tell alone is narrower than the plan,
 * and the plan stands"). Called at both doors of a stun: `stuns`, and the stun that waited out the first run
 * of a Twin Charge (nextPhase, 'strike').
 * PICK (l.161 says "its marks" and names neither a helper's mark nor another boss's; J 146): the boss's own
 * marks alone are spent, by the owner and by its id; a mark of another owner stands. To undo: drop the owner
 * test in the one loop.
 */
function clearTold(state: State, boss: Enemy): void {
  for (const h of state.hazards) if (h.owner === 'boss' && h.ownerId === boss.id && h.phase === 'tell') h.phase = 'spent';
}

/**
 * A stun of the Breaker by its land's signature, asked on every tick that is not a strike's, after the
 * tick's own turn of the loop: so a mark that goes live on this tick is live, and its strike is played out
 * (ENEMIES-bosses.md l.161 "marks already striking finish"; l.164 "A mark and its strike never come apart");
 * the stun that waited is taken on the tick after the strike's last. The manager's ruling of Dec 3, 2026
 * (BUILD-31, item 6 c): "the stagger begins on the hit's tick, or on the tick after a live strike's last. If
 * the Titan is open then, or an opening would begin then, it is open until the later of the two ends; the
 * times are not added. It clears the marks not yet live on that tick (l.57) and no tell that begins later."
 *  - At any place of the loop: its marks not yet live are spent (l.161; the keeper's row O3140).
 *  - In a tell: the attack is not played, and the Breaker stands open in its place; the loop goes on from
 *    the attack's place, its rest used up.
 *  - In a rest or a recovery that is not open: it stands open in place of the rest, as after an opening the
 *    rider earned (`earns`).
 *  - Open (the loop's opening, an open recovery, a Wall Stun, the first tick of each included): the stun is
 *    laid over that opening. It stays open to the later of the two ends, and the opening it was laid over
 *    ends as itself (nextPhase, 'earned'): no place of the loop is used up and no tell that begins later
 *    is cleared.
 *  - Open by a stun already (`earned`): that one runs to the later of the two ends.
 * Gives true when it was stunned.
 * PICK (the ruling names how long it is open and no pose; LA8-dawnreach-terrace.md l.60 "4, it plants its
 * feet with a grinding thud (the stagger ends)"): a stun laid over an opening shows the stun's own pose for
 * the stun's own seconds, and the rest of a longer opening shows that opening's pose again. To undo: keep
 * the phase and move its end, in place of `under`.
 */
function stuns(state: State, ctx: Ctx, fight: BossFight, boss: Enemy): boolean {
  const own = bossOwn(fight);
  if (own.phase === 'entry' || own.phase === 'strike' || own.phase === 'sign') return false;
  const got = stunOf(state, ctx, fight, boss);
  if (got === null) return false;
  clearTold(state, boss);
  if (fight.open) {
    const end = state.clock.tick + ctx.ticks(got.openS);
    if (own.phase === 'earned') {
      own.until = Math.max(own.until, end);
    } else {
      own.under = { phase: own.phase, until: own.until };
      own.phase = 'earned';
      own.until = end;
    }
    own.sign = got.sign.name;
    fight.openUntil = Math.max(fight.openUntil, end);
    return true;
  }
  if (own.phase === 'tell') {
    own.hazard = -1;
    own.lee = null;
  }
  openBy(state, ctx, fight, got.sign, got.openS);
  return true;
}

/** The Breaker stands open for the seconds a signature earned the rider, in place of a rest. */
function openBy(state: State, ctx: Ctx, fight: BossFight, sign: BreakerSignature, openS: number): void {
  const own = bossOwn(fight);
  own.sign = sign.name;
  own.phase = 'earned';
  own.until = state.clock.tick + ctx.ticks(openS);
  setOpen(state, ctx, fight, true, own.until);
}

/** What the frame tells a signature of the moment it asks at (breaker.ts, BreakerNow). */
function nowOf(state: State, ctx: Ctx, fight: BossFight, own: BossOwn): BreakerNow {
  return {
    attack: own.attack,
    place: own.step,
    extraTellS: own.loop === 0 && !own.rose ? kitFor(state, ctx).firstLoopExtraTellS : 0,
    raw: (cls) => rawOf(state, ctx, cls),
    // The check alone: what the kit's own last check found (own.way) is left as it stands.
    wayOut: (rider, tellS, marks) => wayOutOf(state, ctx, fight, kitFor(state, ctx), rider, tellS, shapesMark(marks)) !== null,
  };
}

/**
 * An attack's recovery, tick by tick: the land's signature may make it longer (breaker.ts,
 * BreakerSeams.recovering; land 3: Bellside Sinkhole, breaker-la3.ts). The recovery ends so many seconds
 * after its first tick, and an open one is open till then.
 */
function recovers(state: State, ctx: Ctx, fight: BossFight, boss: Enemy): void {
  const own = bossOwn(fight);
  if (own.attack === '') return;
  const got = signOf(state)?.seams.recovering?.(state, ctx, fight, boss, nowOf(state, ctx, fight, own)) ?? null;
  if (got === null) return;
  const more = ctx.ticks(got.totalS) - ctx.ticks(attackOf(kitFor(state, ctx), own.attack).recoveryS) - own.longer;
  if (more <= 0) return;
  own.until += more;
  own.longer += more;
  if (fight.open) fight.openUntil = own.until;
}

/**
 * The recovery of an attack is over: the land's signature may hold the loop for a beat of its own
 * (breaker.ts, BreakerSeams.after; land 2: Crossed Graft, breaker-la2.ts). Gives true when it does.
 */
function signBeat(state: State, ctx: Ctx, fight: BossFight, boss: Enemy): boolean {
  const own = bossOwn(fight);
  const sign = signOf(state);
  const got = sign?.seams.after?.(state, ctx, fight, boss, nowOf(state, ctx, fight, own)) ?? null;
  if (sign === null || got === null) return false;
  own.sign = sign.name;
  own.phase = 'sign';
  own.from = state.clock.tick;
  own.until = own.from + ctx.ticks(got.forS);
  return true;
}

/** The phase that is over hands on to the next. */
function nextPhase(state: State, ctx: Ctx, fight: BossFight, boss: Enemy): void {
  const kit = kitFor(state, ctx);
  const own = bossOwn(fight);
  const tick = state.clock.tick;
  switch (own.phase) {
    case 'entry':
      return beginStep(state, ctx, fight, boss, FIRST_STEP);
    case 'crouch':
    case 'tell': {
      // A crouch of a Pounce Chain ends as the next lane's tell does: its lunge begins.
      const hazard = hazardOf(state, own);
      if (hazard) hazard.phase = 'live';
      // A Quake laid as a cast of fans: every fan goes live with the first (quakePieces).
      if (hazard && own.attack === 'quake') for (const piece of quakePieces(state, hazard)) piece.phase = 'live';
      own.phase = 'strike';
      own.from = tick;
      own.until = hazard ? hazard.endAt : tick;
      if (own.attack === 'warcry') callHelpers(state, ctx, fight);
      // "the Quake Stomp band travels" (game-plan/sound/cues.tsv, B440, the family ground_rumble): the tick
      // the band goes live and starts outward. Said for the bodies whose cue is keyed to it (beats.ts).
      if (own.attack === 'quake') sayMoment(ctx, boss, 'B440');
      // Three giants' own strikes that the data keys as moments (game-plan/sound/cues.tsv): B120, the Treant's
      // root backhand, "landing or hit of Shield Shove"; B203, the Skitterer's mandible snap, "landing or hit
      // of Hook"; B158, the Leech's jaw pop, "each lunge leaves: the three impacts of G2 and the strike of the
      // Cut-in (0.30 s each)". Each is said for the body whose cue is keyed to it (beats.ts).
      // PICK (the cues' words "landing or hit" name two ticks, and a hit is not there in every strike): the
      // moment is said on the tick the strike goes live, as the cues worded "landing or hit of G2" are keyed
      // by the data to an attack's strike beat (src/data/sound-triggers.json), and once a strike. To undo:
      // say it where a strike's hit is counted instead.
      if (own.attack === 'shove') sayMoment(ctx, boss, 'B120');
      if (own.attack === 'hook') sayMoment(ctx, boss, 'B203');
      if (own.attack === 'pounce' || own.attack === 'cutin') sayMoment(ctx, boss, 'B158');
      // The loose chain worn on a body (game-plan/sound/cues.tsv, B429, the family chain_body: "the body coils,
      // steps or flies"; SOUND.md l.1947: the Ogre's chain rattle, the Gargoyle Hound's chain clatter, the Iron
      // Juggernaut's waist chain, and the Ember Wyrm's collar chains, which is a Skylord's and not this
      // frame's). Said through the one call of beats.ts that names the moment (sayChain), for the body whose
      // cue is keyed to it.
      // PICK (the cue's words name three things a body does and no tick; of the three the kit's rules hold a
      // tick of this frame for one, "flies": the run of a strike, "a charging run with the club levelled and
      // chains flying back", boss-cards/LA1-borderland-keep.md l.31; a step and a coil are poses of the
      // picture, l.22 "the chains (sway with each step)"): the chain is said on the tick a run of the body
      // begins, once a run: a Charge, each run of a Twin Charge, a Cut-in, each lunge of a Pounce Chain, a
      // Ram, a Wall Breaker. To undo: take this line out, or say it at a tell's first tick too.
      if (isLunge(own.attack) || own.attack === 'charge' || own.attack === 'twin') sayChain(ctx, boss);
      if (own.kind === 'breaker' && hazard) signOf(state)?.seams.live?.(state, ctx, fight, boss, nowOf(state, ctx, fight, own), hazard);
      return;
    }
    case 'strike': {
      const hazard = hazardOf(state, own);
      // "landing or hit of G2" (game-plan/sound/cues.tsv, B346, the Giant Gloam Hound's `gloamhound_land`: "A
      // hound lands on turf"): the tick a lunge of the Pounce Chain ends and the body lands (card G2, l.641
      // "Between lunges it lands and crouches"), once a lunge; the lead's ruling of Dec 11, 2026, 11:36 PM MT:
      // "the landing sound belongs at the end of the lunge, where the body lands; the bound at the release".
      // Said for the body the data keys it to (beats.ts). To undo: this one line.
      if (own.attack === 'pounce') sayLanding(ctx, boss);
      // A Quake laid as a cast of fans ends whole (quakePieces).
      if (hazard && own.attack === 'quake') for (const piece of quakePieces(state, hazard)) piece.phase = 'spent';
      if (hazard) hazard.phase = 'spent';
      own.hazard = -1;
      own.lee = null;
      if ((own.attack === 'charge' || own.attack === 'twin') && own.toWall) {
        // A Charge that ends in the ring wall: Wall Stun instead of the recovery, and in place of the next rest (l.253, l.263).
        // A run of a Twin Charge that ends in it (l.296): after the first, "the second run is cancelled before
        // its lane shows; Twin Charge ends and the loop goes on to the opening"; after the second, "Wall Stun
        // replaces the skid".
        own.phase = 'wallStun';
        own.until = tick + ctx.ticks(kit.breaker.wallStunS);
        setOpen(state, ctx, fight, true, own.until);
        // "a Breaker Charge reaches the ring wall" (game-plan/sound/cues.tsv: B507 the Ogre's wall crack, B083
        // the Sentinel's hedge creak, B553 the Colossus's bell on the pilings, B454 the family wall_crack):
        // the Wall Stun's first tick. Each is said for the body whose cue is keyed to it (beats.ts).
        sayMoment(ctx, boss, 'B507', 'B083', 'B553', 'B454');
        if (own.kind === 'breaker') signOf(state)?.seams.struck?.(state, ctx, fight, boss, nowOf(state, ctx, fight, own), 'wallStun');
        return;
      }
      // The first run of a Twin Charge stopped short of the wall: the second lane appears at once (l.292).
      if (own.attack === 'twin' && own.run === 0) {
        // PICK (the manager's ruling of Dec 3, 2026, BUILD-31 item 6 c, "the stagger begins ... on the tick
        // after a live strike's last ... It clears the marks not yet live on that tick" names no second run,
        // whose lane would be told on that tick; ENEMIES-bosses.md l.296 has a Wall Stun after the first run
        // cancel the second "before its lane shows"): a stun that waited out the first run begins here, the
        // second run is not told, and the loop goes on as after the Twin Charge. To undo: these two lines.
        const got = own.kind === 'breaker' ? stunOf(state, ctx, fight, boss) : null;
        if (got !== null) {
          // The same stun by its second door: its marks not yet live are cleared here too (clearTold; O3140).
          clearTold(state, boss);
          return openBy(state, ctx, fight, got.sign, got.openS);
        }
        return secondRun(state, ctx, fight, boss);
      }
      // A lunge of a Pounce Chain landed and a further lane is told: it crouches till that lane's tell is
      // over (card G2, l.641 "Between lunges it lands and crouches for 0.15 s"), turned along it.
      const next = own.attack === 'pounce' ? own.chain[own.run + 1] : undefined;
      if (next !== undefined) {
        own.run += 1;
        own.hazard = next.hazard;
        own.aim = next.aim;
        own.face = next.aim;
        own.lane = next.travel;
        own.phase = 'crouch';
        own.until = next.liveAt;
        return;
      }
      // The last lunge landed: no lane shows after it ("recovery starts after the last lunge").
      own.chainOff = true;
      // A Wall Breaker's run is over: the ram is driven into the ground and the end ring hurts (card G3, l.650).
      // PICK (the card has no Timeline; "drives the ram into the ground at the end: the end ring hurts, Heavy,
      // 0.15 s. Recovery, 1.2 s"): the ring's time follows the run and the recovery follows the ring's time.
      const ring = own.attack === 'wallbreaker' ? state.hazards.find((h) => h.id === own.endRing && h.phase === 'tell') : undefined;
      if (ring) {
        ring.phase = 'live';
        own.hazard = ring.id;
        own.endRing = -1;
        own.phase = 'slam';
        own.from = tick;
        own.until = ring.endAt;
        return;
      }
      own.endRing = -1;
      const card = attackOf(kit, own.attack as AttackName);
      // R89: a giant's inherited attack is over; the land's rule is told where and how (ruleEnded).
      ruleEnded(state, ctx, fight, boss);
      own.phase = 'recovery';
      own.until = tick + ctx.ticks(card.recoveryS);
      if (card.openRecovery) setOpen(state, ctx, fight, true, own.until);
      if (own.kind === 'breaker') signOf(state)?.seams.struck?.(state, ctx, fight, boss, nowOf(state, ctx, fight, own), 'recovery');
      return;
    }
    case 'slam': {
      const hazard = hazardOf(state, own);
      if (hazard) hazard.phase = 'spent';
      ruleEnded(state, ctx, fight, boss);
      own.hazard = -1;
      const card = attackOf(kit, own.attack as AttackName);
      own.phase = 'recovery';
      own.until = tick + ctx.ticks(card.recoveryS);
      if (card.openRecovery) setOpen(state, ctx, fight, true, own.until);
      return;
    }
    case 'recovery':
      // An open recovery is over. At the loop's last place it runs into the loop's opening (opensNext).
      if (fight.open && !opensNext(own)) shuts(state, fight);
      if (own.kind === 'breaker' && signBeat(state, ctx, fight, boss)) {
        // The signature holds the loop for a beat of its own: no opening begins on this tick.
        if (fight.open) shuts(state, fight);
        // A beat of no seconds is over on this tick (breaker.ts, BreakerSeams.after): what it resolves to begins now.
        if (own.until <= tick) return nextPhase(state, ctx, fight, boss);
        return;
      }
      return afterAttack(state, ctx, fight, boss, false);
    case 'sign': {
      const sign = signOf(state);
      const got = sign?.seams.resolved?.(state, ctx, fight, boss) ?? null;
      own.sign = '';
      // An opening earned in the beat stands in place of the next plain rest, as one earned in a rest does.
      if (sign !== null && got !== null) return openBy(state, ctx, fight, sign, got.openS);
      return afterAttack(state, ctx, fight, boss, false);
    }
    case 'wallStun':
      // At the loop's last place (a stronger Breaker's Twin Charge) the stun runs into the loop's opening (opensNext).
      if (!opensNext(own)) {
        shuts(state, fight);
        // An opening the signature owes begins as the stun ends (owes); the next place's tell follows it, as
        // it would have followed the stun (nextPhase, 'earned').
        if (owes(state, ctx, fight, boss)) return;
      }
      return afterAttack(state, ctx, fight, boss, true);
    case 'earned': {
      own.sign = '';
      const under = own.under;
      own.under = null;
      if (under !== null) {
        // A stun that was laid over an opening is over (stuns): that opening goes on to its own end, or,
        // that end passed, ends on this tick as itself, so that what followed it follows.
        // PICK (the manager's ruling of Dec 3, 2026, BUILD-31 item 6 c, names how long the Titan is open
        // and nothing of the loop; breaker.ts, `earned`, uses the rest up for an opening earned in a rest
        // or a closed recovery): a stun laid over an open recovery (card B2, the Overhead Smash) leaves the
        // rest after it in the loop, as one laid over the loop's opening leaves the next loop's first tell.
        // To undo: end a recovery here by afterAttack with the rest skipped.
        own.phase = under.phase;
        own.until = under.until;
        if (own.until > tick) return;
        return nextPhase(state, ctx, fight, boss);
      }
      // At the loop's last place the earned opening runs into the loop's own (opensNext).
      if (!opensNext(own)) shuts(state, fight);
      signOf(state)?.seams.closed?.(state, ctx, fight, boss);
      // "The rest is used up, so the next attack's tell starts as the opening ends."
      // PICK (the same card): a trip in the recovery of the loop's last attack is followed by the loop's own
      // opening, as the loop has no rest there to use up.
      // PICK (the same card, "The rest is used up, so the next attack's tell starts as the opening ends"; the
      // manager's ruling on l.145 gives a rest in an attack's place a second rest after it): a trip in the
      // rest that took an attack's place uses the loop's own rest up, as a trip in a recovery does.
      return afterAttack(state, ctx, fight, boss, true);
    }
    case 'rest':
      if (own.attack === '' && own.step >= FIRST_STEP) {
        // The rest that took an attack's place is over (l.145; restInstead): the loop goes on as after that
        // attack, to its own rest or, from its last place, to its opening. The bag names the place's attack
        // again, as it does in the rest after a slot that was passed.
        own.attack = plainOf(own);
        return afterAttack(state, ctx, fight, boss, false);
      }
      return beginStep(state, ctx, fight, boss, own.step + 1);
    case 'opening':
      shuts(state, fight);
      own.loop += 1;
      if (own.kind === 'breaker') signOf(state)?.seams.looped?.(state, ctx, fight, boss);
      // An opening the signature owes begins as the loop's own ends (owes), in the new loop. The place
      // before the loop's first, as after a Rise again: that opening's end begins the place after it.
      if (owes(state, ctx, fight, boss)) {
        own.step = FIRST_STEP - 1;
        return;
      }
      return beginStep(state, ctx, fight, boss, FIRST_STEP);
    case 'approach':
      // The slot closed with no move started: it is passed, and the loop goes on as after a move (addendum
      // 005, rule 3): the land's rest, then the next place.
      return afterAttack(state, ctx, fight, boss, false);
  }
}

/** One tick of the boss's loop. */
function runLoop(state: State, ctx: Ctx, fight: BossFight, boss: Enemy): void {
  const kit = kitFor(state, ctx);
  const own = bossOwn(fight);
  const tick = state.clock.tick;
  // A role of the kit plays its own loop from the tick the entry ends (role.ts): its move keeps the body's
  // step, its own freeze (held) and its own phases, in its own bag. Until then the body stands where it
  // entered, as a giant's and the Breaker's.
  const role = roleFor(state, ctx, fight);
  if (role) {
    if (own.phase === 'entry' && tick < own.until) {
      boss.prev.x = boss.pos.x;
      boss.prev.y = boss.pos.y;
      boss.vel.x = 0;
      boss.vel.y = 0;
      // A tick of the entry is the role's to speak in (role.ts, `entry`, optional: "a tick of the entry,
      // before the role's loop is played"; ENEMIES-bosses.md l.227, "each entry key is held
      // `boss_entry_key_s`"): asked on every tick of the entry; on its first, the tick the body is laid, it is
      // asked where `begin` is (the loop is not played on that tick).
      role.entry?.(state, ctx, fight, boss);
      return;
    }
    own.phase = 'role';
    role.move(state, ctx, fight, boss);
    const reserved = fight.own[PLATFORM_CREW_KEY] ? PLATFORM_CREW_SIZE : 0;
    const entries = reserved || fight.own[EMPTY_BANK_CLAPPER_KEY] ||
      fight.own[BETWEEN_THE_STILTS_KEY] || fight.own[BREAK_THE_SQUARE_KEY] ? showGuardEntries :
      fight.entryMarks && fight.own[OUTRIDER_FORK_KEY] ? showForkEntries : null;
    if (entries) {
      entries(state, ctx, fight, (kind, mark) => {
        const entry = helperEntry(state, ctx, fight, kind, mark);
        return entry && entry.borne(entry.pos);
      }, reserved);
    }
    if (gotAway(fight, role)) leave(state, ctx, fight, boss);
    return;
  }
  boss.prev.x = boss.pos.x;
  boss.prev.y = boss.pos.y;
  // A tick of the entry after its first (enter says the first): the sounds of the entry keys, counted from
  // the tick the ring locked. No Freeze holds an entry (frozen), so every tick of it is asked.
  if (own.phase === 'entry' && tick < own.until) sayEntryKeys(ctx, boss, tick, own.until - ctx.ticks((own.kind === 'giant' ? kit.giant : kit.breaker).entryS));
  const breaker = own.kind === 'breaker' ? signOf(state)?.seams : undefined;
  if (own.phase !== 'entry') breaker?.tick?.(state, ctx, fight, boss);

  // A Freeze holds a walk, a rest or a recovery (LR67): nothing of the boss moves on this tick.
  if (frozen(state, fight, boss)) {
    // A stun begins on a held tick too (stuns: "on the hit's tick"); the Freeze holds it from the next, as
    // it holds every opening.
    if (own.kind === 'breaker') stuns(state, ctx, fight, boss);
    if (own.phase !== 'entry') breaker?.afterMove?.(state, ctx, fight, boss);
    boss.vel.x = 0;
    boss.vel.y = 0;
    return;
  }

  // R89: a step of the land's rule carries the body (carried): nothing of the giant's own on this tick.
  if (carried(state, ctx, fight, boss)) return;

  // The tick the last strike began, as it stood before a place of the loop may begin on this tick.
  const struck = own.from;
  if (tick >= own.until) nextPhase(state, ctx, fight, boss);

  // A Pounce Chain tells its later lanes while the first is told and while it lunges and crouches.
  if (own.attack === 'pounce' && (own.phase === 'tell' || own.phase === 'strike' || own.phase === 'crouch')) showNextLane(state, ctx, fight, boss);

  if (own.kind === 'breaker') stuns(state, ctx, fight, boss);

  switch (own.phase) {
    case 'approach': {
      const move = own.attack === '' ? inheritedOf(own) : own.attack;
      // R89: the land's rule may start before the giant's own try (ruleStart). 'step': the rule holds the
      // body from this tick, which is none of the slot's (carried); 'wait': no card begins on this tick and
      // the giant walks on as ever.
      const word = ruleStart(state, ctx, fight, boss, move);
      if (word === 'step') {
        stepBegan(state, ctx, fight, boss);
        break;
      }
      if (word === 'wait' || !tries(state, ctx, fight, boss, move)) {
        // It backs on from the rest it backed off in, while the lane is still cut and he is in the card's
        // range (backsOn); otherwise it walks at him as ever.
        if (own.backs && backsOn(state, kit, own, boss)) giveGround(state, ctx, fight, boss);
        else {
          delete own.backs;
          // The last resort's count is spent where its lane is not so cut (giveGround).
          if (own.held !== undefined && !lungeCutHere(state, kit, own, boss)) delete own.held;
          walk(state, ctx, fight, boss);
        }
      } else {
        delete own.backs;
        // A card that begins on the tick its slot began (beginStep, where the rule is asked first) begins as
        // one that the slot's first try began: the slot's own start is not kept in the strike's place.
        if (own.from === tick) own.from = struck;
      }
      break;
    }
    case 'rest':
      if (own.kind === 'breaker' && earns(state, ctx, fight, boss)) break;
      if (own.gives) giveGround(state, ctx, fight, boss);
      else walk(state, ctx, fight, boss);
      break;
    case 'recovery':
      if (own.kind === 'breaker') recovers(state, ctx, fight, boss);
      if (own.kind === 'breaker' && !fight.open) earns(state, ctx, fight, boss);
      break;
    case 'sign':
      signOf(state)?.seams.beat?.(state, ctx, fight, boss);
      break;
    case 'strike': {
      const hazard = hazardOf(state, own);
      const share = (tick - own.from + 1) / Math.max(1, own.until - own.from);
      if (own.attack === 'charge' || own.attack === 'twin') {
        // The run: the body travels its lane at the fixed pace; only the leading edge hurts.
        const stride = own.lane / Math.max(1, own.until - own.from);
        boss.pos.x += cos(own.aim) * stride;
        boss.pos.y += sin(own.aim) * stride;
        // How far the front has gone from the lane's start, this tick's stride with it.
        if (hazard) hazard.shape = leadingEdge(boss, own.aim, kit, stride * (tick - own.from + 1));
        // The run's last tick: on the rim of the solid that stopped it (endOnRim).
        if (tick + 1 >= own.until) endOnRim(runSolids(state, fight, boss), boss);
      } else if (isLunge(own.attack)) {
        // A lunge: the body travels its lane in the strike's ticks and stands at its end; what hurts is the
        // leading body on the ground it swept in this tick.
        const l = own.chain[own.run];
        if (l) {
          const ticks = Math.max(1, own.until - own.from);
          const s0 = (l.travel * (tick - own.from)) / ticks;
          const s1 = (l.travel * (tick - own.from + 1)) / ticks;
          const at = along(l, s1);
          boss.pos.x = at.x;
          boss.pos.y = at.y;
          if (hazard && hazard.phase === 'live') hazard.shape = lungeBody(attackOf(kit, own.attack) as AttackTimes & LungeLane, l, boss.hurtRadius, s0, s1);
          if (tick + 1 >= own.until) endOnRim(solidsOf(state), boss);
        }
      } else if (own.attack === 'quake') {
        // The band of this tick with the hole its tell was laid with: the hazard's own, to the bit (quakeHole).
        // Its printed footprint goes with it: the band of this tick, whole (quakePrint).
        const pieces = hazard ? quakePieces(state, hazard) : [];
        if (hazard && pieces.length > 0) {
          // A cast of fans (a land's own gap set): the kit's band of this tick on every fan, each its own
          // fan as its tell laid it, to the bit; each fan's printed footprint goes with it.
          const reach = quakeBand(boss, own, kit, share, false, false);
          for (const piece of [hazard, ...pieces]) {
            const fan = wholeOf(piece.shape);
            if (fan.kind !== 'sector') continue;
            const band: Shape = { ...fan, rInner: reach.rInner, rOuter: reach.rOuter };
            piece.shape = band;
            if (piece.mark !== undefined) piece.mark = quakePrint(band, piece.mark.from);
          }
        } else if (hazard) {
          const hole = isHoled(hazard.shape) ? hazard.shape.hole : null;
          const band = quakeBand(boss, own, kit, share, false, hole !== null);
          hazard.shape = quakeMark(band, hole);
          if (hazard.mark !== undefined) hazard.mark = quakePrint(band, hazard.mark.from);
        }
      } else if (own.attack === 'bulwark') {
        if (hazard) hazard.shape = bulwarkShape(boss, own, kit, share);
      } else if (own.attack === 'warcry') {
        if (hazard) hazard.shape = warcryShape(boss, kit, share, false);
      }
      break;
    }
    default:
      break;
  }
  if (own.phase !== 'entry') breaker?.afterMove?.(state, ctx, fight, boss);
  boss.vel.x = (boss.pos.x - boss.prev.x) * ctx.data.stepHz;
  boss.vel.y = (boss.pos.y - boss.prev.y) * ctx.data.stepHz;
}

// ---------------------------------------------------------------------------------------------------
// The hit

/**
 * The event of a hit that lowered the health of a body of the boss's. The one who changes the body's health
 * sends it (the lead's ruling of 6:44 PM): the enemies module sends none for these bodies. The amount is
 * what the body lost, an opening's bonus in it.
 */
/**
 * The word a part carries in its `ai` bag when it shares its boss's bar (the lead's ruling of Dec 3, 2026,
 * 9:06 PM MT, on Crossfire: LA6-ashen-citadel.md l.81 "their shared health bar"): `true`, set by the role
 * that lays the part. Such a part is the boss's second body: a weapon's hit on it lowers the boss's health.
 */
const SHARED_WORD = 'shared';
/** The word of such a part that stands open, alone of the two bodies: `true` while it does (the role's to write). */
const OPEN_WORD = 'open';
/**
 * The weapon of the Powder Keg's hit, as the field sends it (field/index.ts, usePickup: the pickup's own kind
 * of the contract). Such a hit takes no opening's bonus (BALANCE-build.md l.124, the Powder Keg: "Send one
 * pickup hit of `min(current_max_HP x share, HP cap)` ... No crit, opening, Shock or Smite"; the lead's
 * ruling bb47 of Dec 10, 2026, 4:40 PM MT, on the contract builder's finding on the real loop: an open boss
 * took the bonus over the listed cap). So the Keg's hit on an open body is the plain capped hit the field
 * sent, and whatever is on the body it stays at or under the cap from this module's side.
 */
const KEG: PickupKind = 'keg';

/** The opening's bonus a hit takes on an open body: none for the Powder Keg's (KEG). */
function openingOf(hit: EnemyHit, openBonus: number): number {
  return hit.weapon === KEG ? 0 : openBonus;
}

function sharesBar(part: Enemy): boolean {
  return part.ai[SHARED_WORD] === true;
}

/**
 * The one bar on both bodies: every part that shares the bar carries the boss's own health.
 * PICK (LA6-ashen-citadel.md l.81 "their shared health bar" names one bar and not what the second body's own
 * `hp` holds; taken by the lead, Dec 3, 2026, 9:06 PM MT): the part's `hp` and `maxHp` are kept equal to the
 * boss's, so that a reader of either body reads the one bar. To undo: leave the part's bar full.
 */
function shareBar(state: State, fight: BossFight, body: Enemy): void {
  let ids: number[] | null = null;
  for (const part of partsOf(state, fight)) {
    if (!sharesBar(part)) continue;
    part.hp = body.hp;
    part.maxHp = body.maxHp;
    (ids ??= [body.id]).push(part.id);
  }
  // The contract's B10 (BossFight.enemyIds: "every body that shares the fight's one bar, in id order,
  // `enemyId` among them ... Absent = the one body of `enemyId`"): written here, where the bar is shared, and
  // taken off on the tick no part shares it. A lord's fight is the lords' own (lords/frame.ts): not touched.
  if (ids === null) {
    if (fight.enemyIds !== undefined && bossOwn(fight).beats !== undefined) delete fight.enemyIds;
    return;
  }
  ids.sort((p, q) => p - q);
  const told = fight.enemyIds;
  if (told === undefined || told.length !== ids.length || told.some((id, i) => id !== ids[i])) fight.enemyIds = ids;
}

/**
 * The contract's BossFight.openIds (types.ts: "The bodies of the fight that stand open in their own stagger,
 * each by its Enemy id, in id order ... Written by the boss module while such a body stands open and taken
 * away when none does: absent = none, never an empty list. `open` stays the loop's opening and the body of
 * `enemyId`; this list is the bodies open BESIDE it, and a body may stand in it while `open` is false. The
 * scene flags each body in it as it flags `enemyId` while `open` is true"; the plan:
 * game-plan/boss-cards/LA6-ashen-citadel.md l.81 "drops the struck warden into a 1.5 s open stagger", l.82
 * "earn a 1.5 s open punish window on the stunned warden"): every second body of the one bar that carries
 * the role's word OPEN_WORD, written at the tick's end from what the tick left. The first body is never in
 * it: its opening is `open`.
 * PICK (types.ts, BossFight.openIds, "in their own stagger" and "the bodies open BESIDE it"; the plan's l.81
 * names the struck warden's stagger and not a second body that stands open through the loop's opening with
 * the first, as the Hammer Warden does by the signature's word): the list is every second body a hit on which
 * takes the opening's bonus (`damage`, the part's own word), whichever opened it, so that the scene flags
 * exactly the bodies that pay it. To undo: leave out a body whose word the loop's opening wrote (the role
 * would have to say which, by a second word).
 * A lord's fight is the lords' own (lords/frame.ts), as with `enemyIds`: its key is not taken off here.
 */
function tellOpen(state: State, fight: BossFight): void {
  let ids: number[] | null = null;
  for (const part of partsOf(state, fight)) {
    if (part.id === fight.enemyId || !sharesBar(part) || part.ai[OPEN_WORD] !== true) continue;
    (ids ??= []).push(part.id);
  }
  if (ids === null) {
    if (fight.openIds !== undefined && bossOwn(fight).beats !== undefined) delete fight.openIds;
    return;
  }
  ids.sort((p, q) => p - q);
  const told = fight.openIds;
  if (told === undefined || told.length !== ids.length || told.some((id, i) => id !== ids[i])) fight.openIds = ids;
}

function emitHit(ctx: Ctx, enemy: Enemy, hit: EnemyHit, dealt: number, guarded = false): void {
  if (dealt <= 0) return;
  ctx.emit({
    type: 'enemyHit', id: enemy.id, weapon: hit.weapon, amount: dealt, crit: hit.crit, pos: { x: enemy.pos.x, y: enemy.pos.y },
    // Contract 2: a hit a guard cut says so (the amount is what landed after it); the key is absent on every other.
    ...(guarded ? { guarded: true } : {}),
    // Contract 2: a hit Smite acted on says so, as the weapons marked it; the key is absent on every other.
    ...(hit.smite === true ? { smite: true } : {}),
    // Contract 3A2 (EnemyHit.shockSpent): a hit that spent a Shock that stood on the body says so, copied
    // from the request as `smite` is; the key is absent on every other.
    ...(hit.shockSpent === true ? { shockSpent: true as const } : {}),
    // Contract 3 (H13; modules.ts EnemyHit.weapon: "the event enemyHit then carries `source: 'enemy'` too"): a
    // hit no weapon of the rider dealt says so, copied from the request whatever `weapon` holds; the key is
    // absent on every other.
    ...(hit.source === 'enemy' ? { source: 'enemy' as const } : {}),
    // R113 (events.ts, `enemyHit`: "`from` is the place a FOE'S blow came from, on a hit that says `source:
    // 'enemy'` alone ... copied by whoever lands the hit into a place of the event's own (never the request's
    // object)"): absent on a hit with no place of its own and on every hit whose source is not an enemy.
    ...(hit.source === 'enemy' && hit.from !== undefined ? { from: { x: hit.from.x, y: hit.from.y } } : {}),
    // T51 (events.ts, `enemyHit`; game-plan/SOUND.md l.166): a tick of a status says so, by the contract's one
    // reading of the request's kind; the key is absent on every blow and on a request that says no kind.
    ...hitKindTold(hit),
  });
}

// ---------------------------------------------------------------------------------------------------
// The death

/** The role of the Runner, as the level's row names it: a word of the data, no number. */
const RUNNER: RoleName = 'Runner';

/**
 * What the boss made leaves the field with it: its parts fade with no kill and no reward (the role fades its
 * own in `died`; one it left standing is faded here), every mark and strike of the boss is spent on this
 * tick (ENEMIES-bosses.md l.161, "When a boss dies, everything it made is cleared at once"), and its helpers
 * fade: no kill, no on-kill effect (l.111, l.543).
 */
function clearMade(state: State, ctx: Ctx, fight: BossFight, parts: readonly Enemy[]): void {
  for (const part of parts) {
    if (!part.gone) {
      part.targetable = false;
      ctx.modules.enemies.remove(state, ctx, part.id, 'faded');
    }
    departs(state, part, false, null);
  }
  for (const h of state.hazards) if (h.owner === 'boss') h.phase = 'spent';
  bossOwn(fight).hazard = -1;
  // T49: no call is told by a fight that is over, a giant's or a role's (keepMarks).
  delete fight.entryMarks;
  if (bossOwn(fight).kind === 'breaker') signOf(state)?.seams.over?.(state, ctx, fight);
  for (const e of [...state.enemies]) {
    if (e.form !== 'helper' || e.gone) continue;
    ctx.modules.enemies.remove(state, ctx, e.id, 'faded');
    departs(state, e, false, null);
  }
}

/**
 * True when a role says its body got away: the word `escaped` of its bag, which the Runner sets on the tick
 * it stands in its gate (runner.ts, "The Runner that got away"; the seam as its role words it).
 */
function gotAway(fight: BossFight, role: Role): boolean {
  const bag = fight.own[role.key];
  return typeof bag === 'object' && bag !== null && !Array.isArray(bag) && bag['escaped'] === true;
}

/**
 * The boss got away (the Runner through its gate; ENEMIES-bosses.md l.543; BALANCE.md l.407; LR32): "it rides
 * through the gate and is gone. Its helpers fade with no reward. The ring breaks into experience gems worth
 * half a middle boss's payment (runner.escape_payout_levels) ... The escape itself pays no chest and no gold
 * pile ... Coins it spilled ... still on the ground when it leaves stay there ... The waves and clock resume,
 * and the level goes on." No kill is counted and none is told; the body leaves with no credit.
 * How many gems and where they lie is the manager's addendum 012, rule 10 (kit/addenda/012-sizes-and-lengths.md;
 * `ringGems` below); the worth is so many of the rider's level-ups as they stand on this tick, shared evenly.
 * PICK (the same line names what becomes of the coins and not of the marks it laid): every mark of the boss
 * is spent on the tick it leaves, as at a death.
 * PICK (src/sim/contract/types.ts, Stats "the tick each boss's fight began and the tick it died, in fight
 * order", and "-1 until it happens" of its other ticks): a fight whose boss got away writes -1 where its
 * death would stand, so the two lists stay in step.
 * The fight ends with the events `bossEscaped` (the contract's B5: `pos` is where the body left the ring) and
 * `ringFell` (V9), the checkpoint `runnerExit` and state.boss gone.
 */
function leave(state: State, ctx: Ctx, fight: BossFight, boss: Enemy): void {
  const tick = state.clock.tick;
  if (fight.open) setOpen(state, ctx, fight, false, tick);
  fight.stage = 'dead';
  state.stats.bossKillTicks.push(GOT_AWAY);
  state.fightsDone.push(fight.fight);
  clearMade(state, ctx, fight, partsOf(state, fight));
  const ring = fight.ring;
  const worth = ctx.data.number('runner.escape_payout_levels') * ctx.modules.cards.xpForNextLevel(state, ctx);
  const places = ringGems(state, ctx, ring ? { x: ring.x, y: ring.y } : { x: boss.pos.x, y: boss.pos.y }, ctx.data.number('boss_arena_radius_runner_L'));
  for (const pos of places) ctx.modules.field.place(state, ctx, { kind: 'gem', pos, xp: worth / places.length });
  boss.targetable = false;
  ctx.modules.enemies.remove(state, ctx, boss.id, 'faded');
  departs(state, boss, false, null);
  ctx.modules.director.resume(state, ctx);
  state.clock.held = 'none';
  state.boss = null;
  if (TELLS_NEW_EVENTS) ctx.emit({ type: 'bossEscaped', fight: fight.fight, card: fight.card, pos: { x: boss.pos.x, y: boss.pos.y } });
  if (TELLS_NEW_EVENTS) ctx.emit({ type: 'ringFell', fight: fight.fight });
  ctx.checkpoint('runnerExit');
}

/**
 * Where the gems lie that a Runner's ring breaks into (kit/addenda/012-sizes-and-lengths.md, rule 10): "The
 * ring breaks into `runner.escape_gem_count` gems. They lie on the circle where the ring's wall stood, radius
 * `boss_arena_radius_runner_L` about the ring's middle, evenly spaced, the first at the top. Each carries the
 * same share of the worth ... A place where no gem may lie is moved straight toward the ring's middle to the
 * first place where one may." The top is up the screen, where y is least (the contract's ground: y grows
 * down); the gems are laid from it the way the player sees as clockwise, and the places are the same the
 * other way round.
 * `r` is the circle's radius: the rule's own setting for a Runner that got away (`leave`), the fight's own
 * ring for the shower of a middle boss that died (`die`, row O2979).
 */
function ringGems(state: State, ctx: Ctx, middle: Vec, r: number): Vec[] {
  const count = ctx.data.number('runner.escape_gem_count');
  const places: Vec[] = [];
  for (let k = 0; k < count; k++) {
    // Measured from the top, so the first lies straight above the middle to the bit.
    const turned = (k / count) * TURN;
    places.push(gemPlace(state, ctx, middle, { x: middle.x + sin(turned) * r, y: middle.y - cos(turned) * r }));
  }
  return places;
}

/** No measure of the game: how many steps a gem's place may walk toward the ring's middle (gemPlace). */
const GEM_STEPS = 1 << 12;

/**
 * A gem's place on the ring's circle, or the first place straight toward the ring's middle where a gem may
 * lie (addendum 012, rule 10). Where one may lie is the field's to say, for a thing of no radius, which is
 * what the field asks of every thing it lays (the contract's FieldModule). A field with neither call below
 * (a stub's) lets a gem lie anywhere.
 *
 * THE SOLIDS are the field's own call (the lead's ruling of Dec 4, 2026, 5:33 AM MT, on O1061): the
 * contract's `freePlaceAlong` (Contract 3B), "the first place from `pos` along the way (wx, wy), never back,
 * where a circle of `radius` lies clear of every solid", asked with the unit way from the place to the
 * ring's middle.
 * PICK (kit/addenda/012-sizes-and-lengths.md, rule 10, names no place for a gem whose whole way to the
 * middle holds no place where one may lie): the ring's middle, or where the field would put a thing laid
 * there. The rule moves a gem toward the middle, never through it, so a place the call gives past the
 * middle is not taken. To undo: the two lines that name the middle below.
 *
 * THE WALLS are the caller's ("It reads ... NO wall, a map's or a ring's: its caller holds the place to
 * those"), and a field may have no such call: the place the field's `freePlace` would still move walks on
 * toward the middle by as far as the field would move it, as before the call was on the contract. In from
 * one wall that is how far the nearest free place lies, so the walk steps over none. Where the field would
 * move the place by no more than a rounding the field's place is taken; a walk that comes to the middle, or
 * that has not ended in GEM_STEPS steps, takes the field's place too.
 */
function gemPlace(state: State, ctx: Ctx, middle: Vec, at: Vec): Vec {
  const along = ctx.modules.field.freePlaceAlong;
  const free = ctx.modules.field.freePlace;
  let p = at;
  if (along !== undefined) {
    const whole = hypot(middle.x - at.x, middle.y - at.y);
    if (whole > 0) {
      const said = along(state, ctx, at, 0, (middle.x - at.x) / whole, (middle.y - at.y) / whole);
      p = hypot(said.x - at.x, said.y - at.y) > whole ? { x: middle.x, y: middle.y } : said;
    }
  }
  if (free === undefined) return p;
  for (let step = 0; ; step++) {
    const q = free(state, ctx, p, 0);
    const off = hypot(q.x - p.x, q.y - p.y);
    if (off === 0) return p;
    if (off <= EDGE || step >= GEM_STEPS) return q;
    const left = hypot(middle.x - p.x, middle.y - p.y);
    if (left <= off) return free(state, ctx, middle, 0);
    p = { x: p.x + ((middle.x - p.x) / left) * off, y: p.y + ((middle.y - p.y) / left) * off };
  }
}

/**
 * The switch of row O2979: a middle boss's payment is laid as gems that fly (true), or credited at once on
 * the tick of the kill as it was before the row (false). A MOVER: every stored ride that kills a middle boss
 * plays otherwise with it on.
 */
export const SHOWER_FLIES: boolean = true;

/** What stands in the list of the bosses' deaths for a fight whose boss got away: no tick (as the stats' other ticks that did not happen). */
const GOT_AWAY: Tick = -1;

/**
 * PICK: the switch of the lead's ruling of Dec 11, 2026, 1:06 AM MT (bb64, his working pick by rule 24): "THE FALL
 * OF A MIDDLE BOSS IS SEEN WHOLE. No hand opens during the 67 steps of his death; a level earned in them, by
 * the shower or by any other gem, opens its hand on the step the fall ends." And his bb66 of 1:24 AM MT, the
 * same working pick: "a chest touched inside the fall of a middle boss does not open inside it. It is queued
 * and opens on the step the fall ends, before any queued hand." The count is the data's two times together
 * (68 ticks today, taken up by him in bb66). The keeper's row O3029. A MOVER with the row O2979.
 * To undo: false here, and `falling` never holds: chests and hands open as they did before the row.
 */
export const FALL_HOLDS_HANDS: boolean = true;

/**
 * True while a middle boss's death plays: from the tick of its kill and for the ticks of the hitstop and of
 * the fall together (ENEMIES-bosses.md l.223: "A boss's death plays 0.12 s of hitstop (a tiny freeze) and a
 * shockwave of dust, then the body falls and fades in 1.0 s"; the settings `boss_death_hitstop_s`,
 * `boss_death_fall_s`), and no longer: false on the tick the fall ends. The loop asks it ahead of a chest
 * and of a hand (src/sim/loop/sim.ts, openRewards; the contract's BossModule.falling). It reads the state
 * and the data and writes nothing. The fight's own record is gone with the kill (state.boss is null), so
 * the tick is read where `die` wrote it: the last of state.stats.bossKillTicks.
 * NOT TOUCHED (the same ruling): a Runner that got away (its place in the list holds no tick), and the last
 * boss of a level, whose kill clears the level: the clock is held 'cleared' from that tick and the run no
 * longer live, and no hand opens from Clear on (exact-rules F4).
 * A LORD, AS BUILT (the lead's bb118 (2) of Dec 12, 2026, 11:27 PM MT: it stays as built and this comment
 * says what the code does): the lords' frame writes the tick of a lord's lock into the same list
 * (src/sim/boss/lords/frame.ts, where it says 'victoryLocked') and holds the clock 'cleared' only at his
 * death's end (`finish`). So from a lord's lock this says true as well, for the same count of ticks or
 * until his death ends, whichever comes first: it does not tell a lord from a middle boss.
 */
export function falling(state: State, ctx: Ctx): boolean {
  if (!FALL_HOLDS_HANDS) return false;
  if (state.run.phase !== 'live' || state.clock.held === 'cleared') return false;
  const kills = state.stats.bossKillTicks;
  const killedAt = kills.length > 0 ? kills[kills.length - 1]! : GOT_AWAY;
  if (killedAt === GOT_AWAY) return false;
  const n = ctx.data.number;
  return state.clock.tick < killedAt + ctx.ticks(n('boss_death_hitstop_s') + n('boss_death_fall_s'));
}

function die(state: State, ctx: Ctx, fight: BossFight, boss: Enemy, hit: EnemyHit, dealt = 0): void {
  const tick = state.clock.tick;
  const n = ctx.data.number;
  if (fight.open) setOpen(state, ctx, fight, false, tick);
  fight.stage = 'dead';
  state.stats.bossKillTicks.push(tick);
  state.fightsDone.push(fight.fight);
  // The last kill wins before any enemy damage still pending (exact-rules F1, J7): the clock is marked first
  // and every mark and strike of the boss is spent on this tick.
  if (fight.last) state.clock.held = 'cleared';
  // A role is told on the tick its body dies, before what the boss made is cleared (role.ts, `died`). A part
  // of the boss goes with it, with no kill and no reward: the role fades its own, and one it left standing
  // is faded here.
  const role = roleFor(state, ctx, fight);
  const parts = partsOf(state, fight);
  role?.died?.(state, ctx, fight, boss);
  // The killing hit on the boss's own body is said here, after the role's `died` and before anything of the
  // death: its place is the body's, and the frame reads the body's place only after `died` (BUILD-57, 3 (d),
  // "its death is not played where nobody sees it"; the lead's word of Dec 4, 2026, 12:20 PM MT). `dealt`
  // is nothing where the hit was said already (a part that shares the bar is struck where it stands).
  emitHit(ctx, boss, hit, dealt);
  clearMade(state, ctx, fight, parts);

  // The fight pays once (BALANCE.md l.363 to l.373): so many of the rider's level-ups, as they stand now
  // ("the payment is fixed when the boss dies", l.373).
  const levels = fight.last ? n('last_boss_payout_levels') : n('boss_payout_levels');
  const worth = levels * ctx.modules.cards.xpForNextLevel(state, ctx);
  if (fight.last || !SHOWER_FLIES) {
    // PICK (row O2979; BALANCE.md l.370, the last boss: "The level ends; the payment shows as the shower and
    // the final rider level on the results screen"; exact-rules F4: no hand is queued from Clear on): the last
    // boss is credited at once, as before. The level is cleared on this tick and the run settles; a gem laid
    // here would be one more thing for the clear to gather, with the same sum at the results.
    // To undo: `fight.last` out of the test above, and the last boss's shower is laid as a middle boss's.
    ctx.modules.cards.gainXp(state, ctx, worth, 'boss');
  } else {
    // A MIDDLE BOSS (row O2979, the lead's ruling of Dec 10, 2026, 11:56 PM MT): "paid as one shower of gems
    // that all fly to him" (BALANCE.md l.369); "When the boss dies the wall breaks apart into experience gems
    // that scatter inward and are pulled to the knight" (ENEMIES-bosses.md l.86); "Apply XP when collected"
    // (exact-rules B1). Nothing is credited on this tick: the worth, fixed here, lies on the ground as raw XP
    // with the contract's word `flies`, and the field credits each gem on arrival as any gem (the cards
    // multiply it there, once: BALANCE.md l.373, "The Experience gain upgrade ... apply to it").
    // PICK (the plan names the wall and gives no count and no places): the gems lie as the manager's addendum
    // 012, rule 10, lays those of a Runner's ring: `runner.escape_gem_count` gems on the circle where this
    // fight's ring wall stood, evenly spaced, the first at the top, each the same share; a place where no gem
    // may lie is moved toward the ring's middle (gemPlace). To undo: one gem of the whole worth at the body's
    // place, `places = [{ ...boss.pos }]`.
    const ring = fight.ring;
    const places = ring ? ringGems(state, ctx, { x: ring.x, y: ring.y }, ring.r) : [{ x: boss.pos.x, y: boss.pos.y }];
    for (const pos of places) ctx.modules.field.place(state, ctx, { kind: 'gem', pos, xp: worth / places.length, flies: true });
  }
  // The pile (BALANCE.md l.399): raw gold on the ground where it fell; the field credits it when it is taken.
  ctx.modules.field.place(state, ctx, { kind: 'coin', pos: { ...boss.pos }, gold: n('boss_gold_pile'), line: 'boss_gold_pile' });

  if (fight.last) {
    // The boss that ends a level drops no chest (ENEMIES-bosses.md l.185).
    // PICK (src/sim/contract/modules.ts, EnemiesModule.kill "its drop, its chest"): the last boss is not handed
    // to enemies.kill, whose words allow it to drop a chest; this module takes the body off and counts the kill
    // itself, in the run's count and in the count of its minute.
    boss.gone = true;
    boss.targetable = false;
    state.stats.kills += 1;
    const minute = state.clock.minute;
    while (state.stats.killsByMinute.length <= minute) state.stats.killsByMinute.push(0);
    state.stats.killsByMinute[minute]! += 1;
    const left = departs(state, boss, true, hit.weapon);
    ctx.emit({
      type: 'enemyKilled', id: boss.id, body: boss.body, form: boss.form, weapon: hit.weapon, credit: true,
      // Contract 2: the Fire death is the record's (BALANCE-build.md l.92); the key is absent when it did not burn.
      ...(left.burning === true ? { burning: true } : {}),
      pos: { ...boss.pos },
    });
    ctx.emit({ type: 'bossKilled', fight: fight.fight, card: fight.card, last: true });
    if (TELLS_NEW_EVENTS) ctx.emit({ type: 'ringFell', fight: fight.fight });
    fight.pose = '';
    ctx.checkpoint('bossDeath');
    return;
  }
  // A middle boss: its chest drops where it fell, the waves go on, the elites return, the clock is released.
  // PICK (work/PHASE-1-MAP.md l.172 gives this module "the middle boss's chest"; src/sim/contract/modules.ts,
  // ChestsModule.drop "for the enemies and the boss", against EnemiesModule.kill "its drop, its chest"): this
  // module drops the chest itself through chests.drop, and enemies.kill counts the kill and tells it. Should
  // enemies.kill come to drop a chest for a body of the boss's, this one line goes.
  // A caught Runner's is its war chest (ENEMIES-bosses.md l.544; BALANCE.md l.406 "the middle boss's chest as
  // usual, plus ... war_chest_gold"; the contract's ChestSource `war`): what it holds is the chests'. Its
  // pile above is every boss's at its death (BALANCE.md l.399; l.407 keeps "no chest and no gold pile" for
  // the one that got away).
  ctx.modules.chests.drop(state, ctx, { x: boss.pos.x, y: boss.pos.y }, role?.role === RUNNER ? 'war' : 'boss');
  ctx.modules.enemies.kill(state, ctx, boss.id, hit.weapon);
  departs(state, boss, true, hit.weapon);
  ctx.modules.director.resume(state, ctx);
  state.clock.held = 'none';
  state.boss = null;
  ctx.emit({ type: 'bossKilled', fight: fight.fight, card: fight.card, last: false });
  if (TELLS_NEW_EVENTS) ctx.emit({ type: 'ringFell', fight: fight.fight });
  ctx.checkpoint('bossDeath');
}

// ---------------------------------------------------------------------------------------------------
// The roles of the kit (role.ts)

/**
 * The frame's hand, as a role holds it (role.ts, Frame): the one way-out check of this file on the shapes of
 * a role's mark, the damage of a class on this level, a helper on its entry mark. A role's check is the
 * giant's and the Breaker's own: the same solids (the wall, the props of solidsOf, the boss's body), the same
 * way out of the body for a knight who lies over it, and what it found stands in the bag (BossOwn.way).
 */
export const FRAME: Frame = {
  // The last word (`raised`, the solids a signature raises with the mark: counted as standing) is taken here
  // before role.ts names it in `Frame` (J2's line; the ruling of Dec 3, 2026, 10:28 PM MT).
  wayOut: (state, ctx, fight, rider, tellS, marks, raised, inGap) => wayOut(state, ctx, fight, kitFor(state, ctx), rider, tellS, shapesMark(marks, inGap), raised),
  raw: (state, ctx, cls) => rawOf(state, ctx, cls),
  helper: (state, ctx, fight, behaviour, mark) => helperOn(state, ctx, fight, behaviour, mark),
};

const ROLES: Partial<Record<RoleName, Role>> = rolesOn(FRAME);

/** The role of the kit a row of the level's fights names, where it is built; null for a giant, the Breaker and a role not built yet. */
function roleOf(row: { giantOf?: string[]; role?: string }): Role | null {
  if (row.giantOf !== undefined || row.role === undefined) return null;
  return (ROLES as Record<string, Role | undefined>)[row.role] ?? null;
}

/** The role of a fight under way; null for a giant's and the Breaker's. */
function roleFor(state: State, ctx: Ctx, fight: BossFight): Role | null {
  if (bossOwn(fight).kind !== 'role') return null;
  return roleOf(ctx.data.level(state.meta.start.level).fights[fight.fight]!.row);
}

/**
 * Whether a tick of a status pays on a body of the boss's that is NO TARGET (the manager's BUILD-57, point 3,
 * work/manager/BUILD-57.md: "A TICK OF A BLEED OR A BURN PAYS ON A BODY WHEREVER THE PLAN DOES NOT CALL THAT
 * BODY INVULNERABLE, UNHITTABLE OR GONE. A body the player cannot aim at is not by that a body that cannot be
 * hurt"; the lead's row R117 of Dec 4, 2026, 2:33 PM MT, point 2). The enemies hand such a tick on whatever
 * `targetable` says; a body that is a target is never asked of here.
 *  - It pays on the own body of a fight under way that its role does not call shut: the Marksman in her
 *    unseen leap, the Skylord out of the view (point 3 (a), states 5 and 6).
 *  - It is turned away where the role calls its body shut: the Gold-Thief's dive (point 3 (b), state 4).
 *  - It is turned away on a body of no fight under way: a boss's body leaving (state 8; `leave` makes it no
 *    target and hands it to the enemies, who take it for gone, and a body gone is turned away before this).
 *  - It is turned away on a part: "outside the time its card makes it a target a part answers nothing"
 *    (point 3 (c)).
 * A fight no role runs (the Breaker's, a giant's) makes its body no target but as it leaves or dies.
 */
function tickPays(state: State, ctx: Ctx, fight: BossFight | null, enemy: Enemy): boolean {
  if (!fight || fight.stage !== 'fight' || enemy.id !== fight.enemyId) return false;
  // The role's own word of its body (role.ts, `shut`): true while the plan calls that body invulnerable
  // (boss-cards/LA4-scorched-wastes.md l.187, the Gold-Thief's dive: "invulnerable while submerged"). Left
  // out, or false: the body can be hurt.
  return roleFor(state, ctx, fight)?.shut?.(state, ctx, fight, enemy) !== true;
}

/** The parts of this fight's boss that stand on the field (role.ts, isPart). */
function partsOf(state: State, fight: BossFight): Enemy[] {
  return state.enemies.filter((e) => !e.gone && isPart(fight, e));
}

// ---------------------------------------------------------------------------------------------------
// What the fight shows (CONTRACT 3: B7, B11, B12, E15; kit/REQUESTS.md, R19)


/**
 * The switch of the frame's two new events, bossEscaped and ringFell (CONTRACT 3, src/sim/contract/events.ts,
 * CONTRACT_3_EVENTS: "none is sent until its owner sends it"). On, since the bed knows the kinds of this cut
 * (tests/sim/integration/bed.ts, KINDS, with CONTRACT 3A2 on main b636686e). Off: neither is sent; everything
 * else of the fight's end is as with it on.
 */
export const TELLS_NEW_EVENTS: boolean = true;

/**
 * The fight's role word (the contract's B7, BossFight.role): 'giant' for a giant, 'boss' for a boss of the
 * six roles; a lord's frame writes 'lord'.
 * PICK (src/sim/contract/types.ts, BossFight.role "an open word its owner gives ('giant', 'breaker', a lord
 * fills 'lord')", against the lead's order of Dec 3, 2026, 4:03 AM MT, "fight.role written (giant, boss,
 * lord)"): the order's three words. Which of the six roles a boss plays is on its body already (Enemy.role,
 * the row's own word), so nothing is lost. To undo: the row's role word here.
 */
function fightRole(row: { giantOf?: string[] }): string {
  return row.giantOf !== undefined ? 'giant' : 'boss';
}

/** The state of EnemyAct a phase of the loop reads as: a Wall Stun is a recovery; every other phase is no attack. */
function actState(phase: string): 'move' | 'tell' | 'strike' | 'recover' {
  if (phase === 'tell' || phase === 'strike') return phase;
  // A crouch between two lunges of a Pounce Chain is the last of the next lane's tell.
  if (phase === 'crouch') return 'tell';
  // The slam of a Wall Breaker is the last of its strike.
  if (phase === 'slam') return 'strike';
  return phase === 'recovery' || phase === 'wallStun' ? 'recover' : 'move';
}

/**
 * T49, the contract's word of a call's entry marks (src/sim/contract/types.ts, BossFight.entryMarks, read by
 * entryMarksOf; the contracts' builder's words as cut, Dec 5, 2026, 11:28 AM MT: "a giant's marks stand
 * through its strike ... The key is deleted when the marks are over; never an empty list"). A giant's Warcry
 * Rally (ENEMIES-bosses.md l.628) writes the key on the tick its tell starts (layTell): the points its
 * helpers enter at, in their order, and the ticks of the call's hazard. Here, on every tick, the key keeps
 * that hazard's ticks and goes with it: at the strike's end, at a Rise again (boss.rest spends the hazard),
 * and at the fight's end (clearMade). That is what the scene read in this module's bag before the word
 * (src/scenes/level/model.ts, wallMarks: `attack` 'warcry', `marks`, and the call's hazard not spent), so a
 * reader of the word sees the marks no sooner and no later than it did.
 * A role's call is the role's own to write and to take off (role.ts): showFight asks this of no role's
 * fight, and the frame takes a role's key off at the fight's end alone.
 */
function keepMarks(state: State, ctx: Ctx, fight: BossFight, own: BossOwn): void {
  const told = fight.entryMarks;
  const ranks = fight.card === 'Giant Marble Acolyte' ? ctx.modules.enemies.acolyteMarks : undefined;
  const preview = (ranks || fight.card === 'Giant Ash Thrall' || fight.card === 'Giant Boar Raider' ||
    fight.card === 'Giant Redcap Cutthroat') && own.phase === 'tell' && own.attack === 'warcry';
  if (!told && !preview) return;
  let call: Hazard | undefined;
  if (own.attack === 'warcry') for (const h of state.hazards) if (h.owner === 'boss' && h.id === own.hazard && h.phase !== 'spent') call = h;
  if (!call) {
    delete fight.entryMarks;
    return;
  }
  if (preview) {
    // Radial marks are spawn requests. Recheck clearance and the cap until
    // release. Redcaps, Boar Raiders and Thralls enter singly; only the Acolytes form files.
    const entries: Vec[] = [];
    const room = callRoom(state, kitFor(state, ctx));
    for (const mark of own.marks) {
      if (entries.length >= room) break;
      const entry = helperEntry(state, ctx, fight, 'Swarmer', mark);
      if (entry) entries.push(entry.borne(entry.pos));
    }
    if (!entries.length) delete fight.entryMarks;
    else fight.entryMarks = {
      marks: ranks ? ranks(state, ctx, entries, calledRadius(state, ctx, fight)) : entries,
      from: told?.from ?? own.since, liveAt: call.liveAt, endAt: call.endAt,
    };
  } else if (told) {
    told.liveAt = call.liveAt;
    told.endAt = call.endAt;
  }
}

/**
 * Writes what the scene reads of the fight, on every tick after the loop has run and at a Rise again, so
 * that it need not read `own`:
 *  - BossFight.ringShown and ringShownOff (B12), as glideRing left them. They stay in `own` as well while
 *    the camera reads them there (src/sim/rider/index.ts); OWED: that copy goes when the camera reads the fight's.
 *  - BossFight.pose (B11): '' through the warning and from the death on. For a giant and the Breaker the
 *    words are this file's phases: 'entry', 'approach', 'tell', 'strike', 'recovery', 'rest', 'opening',
 *    'wallStun', 'crouch' between two lunges of a Pounce Chain (card G2: "the land frame, held") and 'slam' while the end ring of a Wall Breaker hurts (card G3); through an opening a signature earned its own word ('wrongFoot' in land 1, 'graftSplit' in
 *    land 2, 'earned' where it names none) and through a signature's own beat its word ('graft' in land 2,
 *    'sign' where it names none). For a role of the kit: 'entry', then the phase word of the role's own bag
 *    (role.ts, LoopOwn.phase), which its builder lists.
 *  - Enemy.act on the fight's body (E15): `state` is 'tell', 'strike' and 'recover' in those phases (a Wall
 *    Stun is a recovery) and 'move' in every other; `since` is the first tick of the phase now running and
 *    `until` the tick it ends, both moved on by a freeze that holds it (LR67); `card` is the attack's code as
 *    Hazard.card holds it, '' in a phase of no attack; `dir` is the way the body faces, the locked aim of
 *    its last tell.
 * PICK (the contract's E15 names `since` and `until` for a state of an attack and nothing for 'move'; F's ask
 * of Dec 3, 2026, 4:03 AM MT, "since, until of the pose now running"): in a phase of no attack they are that
 * phase's own, so a rest, an opening and an entry can be drawn by their share played. A giant walking up has
 * no end: its `until` is the tick its inherited slot closes.
 * A role's bag carries its card's code (role.ts, LoopOwn.card): the frame reads it, and '' where its builder
 * writes none. A role's bag may say a pose of its own (LoopOwn.pose): the fight shows it in the phase's place.
 */
function showFight(state: State, ctx: Ctx, fight: BossFight): void {
  const own = bossOwn(fight);
  fight.ringShown = { x: own.ringShown.x, y: own.ringShown.y };
  fight.ringShownOff = { x: own.ringShownOff.x, y: own.ringShownOff.y };
  const body = fight.stage === 'fight' ? enemyById(state, fight.enemyId) : undefined;
  if (!body || body.gone) {
    fight.pose = '';
    return;
  }
  const role = roleFor(state, ctx, fight);
  if (role && own.phase === 'role') {
    const bag = fight.own[role.key] as unknown as LoopOwn;
    // The role's own word for what its body does where it says one (role.ts, LoopOwn.pose: "absent: the phase
    // is the pose"; the giants' painter's ask by the roles' builder, Dec 5, 2026, 11:50 AM MT), else its phase.
    // The act below stays the phase's: its state, its first tick and its end.
    fight.pose = bag.pose ?? bag.phase;
    body.act = { state: actState(bag.phase), since: bag.from, until: bag.until, card: bag.card ?? '', dir: unitOf(bag.aim) };
    return;
  }
  if (!role) keepMarks(state, ctx, fight, own);
  const sign = own.phase === 'earned' || own.phase === 'sign' ? signOf(state)?.seams.poses : undefined;
  const pose = own.phase === 'earned' ? sign?.earned ?? 'earned' : own.phase === 'sign' ? sign?.beat ?? 'sign' : own.phase;
  // A new phase is told by its words: the phase, its attack, and the run of a Twin Charge. A Rise again
  // empties them (boss.rest), so that a rest laid over a rest begins anew.
  const words = `${own.phase} ${own.attack} ${own.run}`;
  if (own.shown !== words) {
    own.shown = words;
    own.since = state.clock.tick;
  }
  const act = actState(own.phase);
  fight.pose = pose;
  body.act = {
    state: act, since: own.since, until: own.until,
    card: act !== 'move' && own.attack !== '' ? attackOf(kitFor(state, ctx), own.attack).code : '',
    dir: unitOf(own.face),
  };
}

// The preferred side stays fixed, but a wall or the rider's clearance can move the
// actual entrance onto another edge. Show where the boss would enter if locked now.
function showEntry(state: State, ctx: Ctx, fight: BossFight, role: Role | null): void {
  const ring = fight.ring!;
  const own = bossOwn(fight);
  const kit = kitFor(state, ctx);
  const size = role ? role.bodySize(ctx.data, ctx.data.level(state.meta.start.level).land)
    : own.kind === 'giant' ? kit.giant : kit.breaker;
  const pos = entryPlace(state, ctx, ring, own.side, size.bodyR);
  ring.gate = atan2(pos.y - ring.y, pos.x - ring.x);
}

/** One tick of the fight: the warning's, then the loop's. */
function play(state: State, ctx: Ctx): void {
  const fight = state.boss;
  if (!fight || fight.stage === 'dead') return;
  const own = bossOwn(fight);
  const tick = state.clock.tick;
  if (fight.stage === 'warning') {
    const ring = fight.ring!;
    const locks = tick >= fight.warningUntil;
    const role = roleFor(state, ctx, fight);
    const { spot, sides } = lockOf(state, ctx, ring.r, role, locks);
    ring.x = spot.x;
    ring.y = spot.y;
    if (!locks) showEntry(state, ctx, fight, role);
    glideRing(state, ctx, fight);
    if (!own.cleared && tick >= own.clearAt) {
      own.cleared = true;
      clearField(state, ctx);
    }
    if (locks) {
      // The lead's bb59 (ringSides): where the lock has no top and no bottom gate to leave by, the wall rises
      // with its two gates at the ring's left and right, both barred; the role reads them from this word and
      // keeps it (runner.ts, runnerGates, runnerGatePoints). Everywhere else the role says them itself (LR277).
      if (sides) ring.gates = runnerGates(null, true);
      startFight(state, ctx, fight);
    }
    return;
  }
  glideRing(state, ctx, fight);
  const body = enemyById(state, fight.enemyId);
  if (!body || body.gone) return;
  runLoop(state, ctx, fight, body);
  shutSaid(ctx, fight);
}

// ---------------------------------------------------------------------------------------------------
// The beats (beats.ts: the one sender of attackBeat, hazardEnded and bossBeat for a middle boss)

/**
 * The kit card a role's beat plays in the place of, while that beat's tell, strike or recovery runs; null
 * where no beat runs, or the beat stands in no card's place.
 * A signature's beat laid `instead` of an attack of the kit (beat.ts, Beat.instead) is that card played with
 * the beat's marks: LA5-frostpeak-pass.md l.106 "When she lands for Glacial Breath and Call (S3) ... a 90 deg,
 * 3.0 L Cone ... with no 360 deg Shockwave ring". The beat's marks carry the beat's name and no card, and the
 * frame writes no card into Enemy.act for it, so the card's own tell and strike are said here: sound.json B686
 * "tell of S3 Rookery Call on every member card", B571 "strike of S3 Glacial Breath and Call, with the breath,
 * only when the breath is not interrupted: the call that brings up to 3 Crag Wyverns".
 * PICK (sound.json B571 "with the breath, only when the breath is not interrupted"; LA5-frostpeak-pass.md
 * l.107 lets a blow cut her in the breath too): the card's strike is said where the breath ran through, on
 * the first tick of the beat's recovery, the tick its helpers are called, never at the breath's first tick.
 * To undo: say 'strike' for the beat's part `strike` below.
 * The card is the one the role says the joint's word belongs to (role.ts, `cardOf`); for a role that says
 * none, it is found by the kit's own name of the attack the joint named (the role's kit holds each attack
 * under the loop's word for it). A joint that names no attack and no part of one (`rest`, `perch`) names no
 * card.
 */
function stoodFor(state: State, ctx: Ctx, fight: BossFight): Playing | null {
  const role = roleFor(state, ctx, fight);
  if (!role) return null;
  const bag = fight.own[role.key] as unknown as (LoopOwn & { inter?: Interlude | null }) | undefined;
  const it = bag?.inter;
  if (!bag || !it || !it.instead || it.part === 'come' || it.part === 'stand') return null;
  // The role's own word for the card of a word of its loop (role.ts, `cardOf`): an attack's word, and a word
  // that names a PART of one card. The Skylord's joint at the Rookery Call's strike end is `recovery`
  // (LA4-scorched-wastes.md l.124, l.128): a takeoff laid there stands in the place of the Call's recovery,
  // and the Call's recovery is said with it (the data's sound trigger "Rookery Call|recovery").
  const told = role.cardOf?.(it.next);
  if (told !== undefined) {
    const name = kitNameOf(told);
    if (told === '' || name === '') return null;
    return { state: it.part === 'recovery' ? 'recover' : 'tell', card: told, attack: name, until: bag.until, standIn: true };
  }
  // A role that says no card of its words: the kit's own name of the attack the joint named.
  const kit = role.kitOf(ctx.data, state.meta.level.land) as unknown as Record<string, { name?: unknown } | null | undefined>;
  const attack = Object.hasOwn(kit, it.next) ? kit[it.next]?.name : undefined;
  if (typeof attack !== 'string') return null;
  const card = kitCodeOf(attack);
  if (card === '') return null;
  return { state: it.part === 'recovery' ? 'recover' : 'tell', card, attack, until: bag.until, standIn: true };
}

/** What the fight's body plays on this tick, read off the act the frame wrote (showFight), with the kit's own name of the card. */
function playingOf(state: State, ctx: Ctx, fight: BossFight, body: Enemy): Playing {
  const act = body.act;
  const own = bossOwn(fight);
  const stood = own.phase === 'role' ? stoodFor(state, ctx, fight) : null;
  if (stood) return stood;
  if (!act || act.state === 'move' || act.card === '') return { state: 'move', card: '', attack: '', until: state.clock.tick };
  // A role's card is a kit card by its code; a giant's and the Breaker's attack is named by the frame's kit
  // (a giant's inherited move is no kit card: its name is the enemy card's own).
  const attack = own.phase === 'role' ? kitNameOf(act.card) : own.attack !== '' ? attackOf(kitFor(state, ctx), own.attack).name : '';
  return { state: act.state, card: attack === '' ? '' : act.card, attack, until: act.until };
}

/**
 * The threads of the Giant Gloam Hound's copy fade (LA7, B347: game-plan/sound/cues.tsv, "land rule Fae
 * Glamour (a giant has no signature): the copy pops, is used or ends, and its threads fade";
 * ENEMIES-behaviours.md l.598, "At pop, use, source death or exit, drop the outline"). Said in `sayCopy`.
 */
const COPY_FADES = 'B347';

/**
 * The end of the copy a land's rule laid for the fight's body, said once (`COPY_FADES`). The copy is the
 * enemies' to lay and to end (src/sim/enemies/glamour.ts); the frame reads it as `stepBegan` does: a hazard
 * of owner 'enemies' whose ownerId is the body's, a round one, not spent. The look keeps the id of the one
 * that stands (BeatsOwn.copy) and says the moment at the first look that finds it spent or gone: on the tick
 * the rule ended it, since the rule ends a copy in the enemies' step before the boss's or inside the boss's
 * own asking, and at the giant's death in the look after the hit (the enemies spend a body's marks as it
 * leaves the list).
 * PICK (the cue's words "pops, is used or ends" against the enemies' own word of a pop, A062, sent "at no
 * other end of a copy"): the moment is said at EVERY end, the pop among them, where both then sound: the
 * giant's row names the pop first of its three. To undo: read `own['out']` of the spent copy and leave out
 * 'pop' (a copy already off the list has no word left, so the look would have to keep it too).
 * PICK (no line names a memory for it): the id is kept only for a body the data pairs the moment with
 * (beats.ts, keyedMoment), so that no other fight's bag changes; it is gone from the bag once the copy has
 * ended. To undo: the first line of the body.
 */
function sayCopy(state: State, ctx: Ctx, mem: BeatsOwn): void {
  const who = mem.who;
  if (who === null || !keyedMoment(who.body, COPY_FADES)) return;
  const stands = state.hazards.find((h) => h.owner === 'enemies' && h.ownerId === who.id && h.phase !== 'spent' && h.shape.kind === 'circle');
  if (mem.copy !== undefined && mem.copy !== stands?.id) sayMoment(ctx, who, COPY_FADES);
  if (stands === undefined) delete mem.copy;
  else mem.copy = stands.id;
}

/**
 * The iron fetlock cuffs of the Giant Glacial Ram clank (LA5, B247: game-plan/sound/cues.tsv, a should,
 * "every step of the trot (a step sound); softer in rest pose 2"; boss-cards/LA5-frostpeak-pass.md l.201, a
 * "mountain trot that makes the iron fetlock cuffs clank ... on every step", l.204, rest pose 2: "iron cuffs
 * clinking softly"). Said in `sayTrot`.
 */
const FETLOCK = 'B247';

/**
 * The keys of a giant's trot in the order they show, a loop, each as long as a pose of the walk of its
 * regular, and the ones on whose first step the hooves strike; the poses of its rest, evenly spread over the
 * rest, and the one on whose first step the cuffs clink. The giants' painter's words of Dec 12, 2026, 7:31 PM
 * MT, by the names of his keys (src/world/bodies/big; the rules read no file of the world): names, no number.
 */
const TROT_KEYS: readonly string[] = ['move-1', 'move-2', 'move-3'];
const TROT_STRIKES: readonly string[] = ['move-1', 'move-3'];
const REST_POSES: readonly string[] = ['rest-1', 'rest-2'];
const REST_CLINK = 'rest-2';

/** The plan's word of a gait a giant goes at, as the cell of the walk's pose rates writes it (the data's regularMovePoseRatePerS). */
const GAIT_WORD: Record<Gait, MoveGait> = { slow: 'Slow', walk: 'Walk', run: 'Run' };

/**
 * The steps of a giant's trot and the clink of its rest, said for the body the data pairs `FETLOCK` with
 * (beats.ts, keyedMoment); every other fight returns at the first lines. `was` is where the body stood and
 * the phase it was in before the frame's step of this tick.
 * A STEP: the body walks where the frame walks a giant, in its 'approach' and in its 'rest' (walk,
 * giveGround); on a tick it moved there, the moment is said where the trot's loop comes to a key the hooves
 * strike on. The tick must begin and end in such a phase: the last step of the walk in is the entry's. A pose is a second's steps over the poses a second of a walk at the giant's gait (kit.ts,
 * giantGait: "the speed class of its regular").
 * THE CLINK: once a rest, on the first tick at or past the share of the rest from which `REST_CLINK` shows,
 * on which the body stood (where it walks, the trot shows and steps). `BeatsOwn.clinked` keeps it once, since
 * a freeze moves the rest's clocks on (holdClocks).
 * PICK (the picture's clock of a loop is not in the state: it stands apart by the body's number, phased of
 * src/world/bodies/big): the loop is counted on the sim's own clock, the same for every body, so a step may
 * sound up to a loop's share off the hoof shown. To undo: give the loop the picture's start.
 * PICK (the cue's "softer"): the event holds no loudness; the fight's pose is 'rest' on the tick of a clink
 * and of a step of the rest, by which the sound may tell them. To undo: nothing of the rules'.
 * PICK (the cue names "every step of the trot" and no gait; J 187): the gait of the pose is the kit's
 * `giantGait`, the speed class of the giant's regular; the picture reads the gait of the regular's row of the
 * roster, and no test holds the two reads against each other. To undo: read the roster's word here.
 * PICK (the card's l.204, rest pose 2, names the clink and no rest the body walks through; J 187): the clink
 * waits for a tick the body stands on; where it walks through the rest the trot shows and it steps. To undo:
 * `if` in the place of `else if`.
 * PICK (no line names the step on which the walk in ends; J 187): a tick that begins in the entry and ends in
 * the approach is no step: the last step of the walk in is the entry's. To undo: ask `walks(own.phase)` alone.
 */
function sayTrot(state: State, ctx: Ctx, fight: BossFight, was: { pos: Vec; phase: BossPhase } | null): void {
  const own = bossOwn(fight);
  const mem = own.beats;
  if (mem === undefined || own.kind !== 'giant' || own.giant === '' || fight.stage !== 'fight' || was === null) return;
  const body = enemyById(state, fight.enemyId);
  if (!body || body.gone || !keyedMoment(body.body, FETLOCK)) return;
  if (own.phase !== 'rest') delete mem.clinked;
  const walks = (phase: BossPhase): boolean => phase === 'approach' || phase === 'rest';
  if (!walks(own.phase) || !walks(was.phase)) return;
  const tick = state.clock.tick;
  let says = false;
  if (body.pos.x !== was.pos.x || body.pos.y !== was.pos.y) {
    const pose = ctx.data.stepHz / regularMovePoseRatePerS(GAIT_WORD[kitFor(state, ctx).giantGait[own.giant]]);
    const key = (t: number): string => TROT_KEYS[Math.floor(t / pose) % TROT_KEYS.length]!;
    says = key(tick) !== key(tick - 1) && TROT_STRIKES.includes(key(tick));
  } else if (own.phase === 'rest' && !mem.clinked && REST_POSES.length * (tick - own.since) >= REST_POSES.indexOf(REST_CLINK) * (own.until - own.since)) {
    mem.clinked = true;
    says = true;
  }
  if (says) sayMoment(ctx, body, FETLOCK);
}

/**
 * One look of the sender, round a step of the module: the marks, and after the frame's own step what the
 * body plays. `hit` is what an end found at this look is said as (beats.ts): true before a step, where
 * another module's step ended the mark; false after it.
 */
function sayFight(state: State, ctx: Ctx, fight: BossFight, hit: boolean, acts: boolean): void {
  const own = bossOwn(fight);
  const mem = own.beats;
  // A bag that is not this frame's (a lord's fight is the lords' own, lords/frame.ts) holds no memory: nothing is said.
  if (mem === undefined) return;
  const body = fight.enemyId >= 0 ? enemyById(state, fight.enemyId) : undefined;
  if (mem.who === null && body) mem.who = { id: body.id, body: body.body };
  // No hazard of the frame is silent by a list: the kit's Quake is one hazard, the strip its hole, and the
  // further fans of a Quake with a land's own gap set name their first in their own bag (PIECE_OF, layTell),
  // by which the look says them as one mark. The bag holds no list of them.
  sayMarks(state, ctx, mem, [], hit);
  sayCopy(state, ctx, mem);
  if (acts && body && fight.stage === 'fight') sayAct(ctx, body, mem, playingOf(state, ctx, fight, body));
}

// ---------------------------------------------------------------------------------------------------
// The module

/** The module's steps before their beats are said (`boss`, below, says them round each). */
/** What a take-up from the store says of the fight it makes anew (takenUp): null where a level's fight is warned of for the first time. */
type Again = { cleared: boolean; kept?: JsonObject };

/**
 * The warning of a level's fight is laid: the bag, state.boss at 'warning', the clock parked, the event.
 * Called by the module's step `warning` for a fight that is due, which then withdraws the elites and asks
 * its checkpoint, and by `takenUp` for a fight a take-up from the store makes anew, which does neither.
 */
function layWarning(state: State, ctx: Ctx, index: number, again: Again | null): void {
  const level = ctx.data.level(state.meta.start.level);
  const row = level.fights[index];
  if (!row) return;
  const role = roleOf(row.row);
  const kind = role ? 'role' : kindOf(row.row);
  if (kind === null) throw new Error(`The fight "${row.card}" of ${level.id} is no fight the boss module holds: it holds the Giant Swarmer, the Giant Pack Flanker, the Giant Charger, the Giant Heavy, the Breaker, the Skylord, the Warlord, the Runner and the Marksman`);
  const kit = kitFor(state, ctx);
  const tick = state.clock.tick;
  // The waves stop and the clock parks at the first frame of the warning (ENEMIES-bosses.md l.57).
  state.clock.held = 'warning';
  // The ring's radius is the role's own where a role plays the fight (role.ts, Role.ringR).
  const ringR = role ? role.ringR(ctx.data) : kit.ringR;
  const spot = lockSpot(state, ctx, ringR, role);
  const own: BossOwn = {
    kind,
    giant: kind === 'giant' ? giantOf(row.row) ?? '' : '',
    // The clearing of the ordinary bodies, the shots and the marks is done at the plan's moment, 1.0 s into
    // the warning (ENEMIES-bosses.md l.60 "At 1.0 s: the field clears", l.63); the elites do not wait for it
    // (below).
    // A fight taken up after its clearing: the moment lies behind it and is marked done (takenUp).
    clearAt: again?.cleared ? tick : tick + ctx.ticks(kit.clearAtS),
    cleared: again?.cleared === true,
    // PICK (ENEMIES-bosses.md l.58, l.79 "on the side its edge marker showed"; the plan does not say which
    // side the marker takes): the side the rider faces when the warning starts.
    side: state.rider.facing,
    phase: 'entry',
    until: 0,
    from: 0,
    step: 0,
    loop: 0,
    attack: '',
    aim: 0,
    hazard: -1,
    lane: 0,
    toWall: false,
    strong: row.row.strongerForm === true,
    run: 0,
    chain: [],
    chainAt: 0,
    chainOff: false,
    endRing: -1,
    gapMid: 0,
    lee: null,
    marks: [],
    face: 0,
    sign: '',
    rose: false,
    round: 0,
    roundOf: -1,
    roundTurned: false,
    unheld: 0,
    since: tick,
    shown: '',
    longer: 0,
    under: null,
    beats: beatsBegin(),
    // It appears where the ring would lock now: there is nothing yet to glide from.
    ringShown: { x: spot.x, y: spot.y },
    ringShownOff: { x: spot.x - state.rider.pos.x, y: spot.y - state.rider.pos.y },
    way: null,
    ...(again?.kept !== undefined ? { kept: again.kept } : {}),
  };
  state.boss = {
    fight: index,
    last: row.last,
    card: row.card,
    enemyId: -1,
    stage: 'warning',
    warningUntil: tick + ctx.ticks(kit.warningS),
    // Through the warning the rules' ring is where it would lock on this tick (l.78; addendum 007, rule 6);
    // what is drawn faint is own.ringShown.
    // The entry side stands on the ring from this tick (row O3030, the lead's bb65 of Dec 11, 2026; the
    // contract's B6, BossRing.gate; SCREENS-run.md l.943, the "always-on entry-edge directional marker
    // showing where the boss will ride in"; ENEMIES-bosses.md l.79): the angle from the ring's middle to the
    // clear entrance, as a sector's `dir` (ENEMIES-bosses.md l.79).
    ring: { x: spot.x, y: spot.y, r: ringR, locked: false },
    open: false,
    openUntil: 0,
    own,
    role: fightRole(row.row),
    // The stronger form, said where the fight is made (the contract, BossFight.stronger: "Absent = the plain
    // form; never false"; ENEMIES-bosses.md l.202, l.96): the level's row says it.
    ...(own.strong ? { stronger: true as const } : {}),
    pose: '',
    ringShown: { x: own.ringShown.x, y: own.ringShown.y },
    ringShownOff: { x: own.ringShownOff.x, y: own.ringShownOff.y },
  };
  showEntry(state, ctx, state.boss, role);
  // The stronger form is said once, here (ENEMIES-bosses.md l.96 "the word Dread in front"; events.ts,
  // bossWarning: "`dread` is true for a warning with the Dread look"); a plain form carries no such key.
  ctx.emit(own.strong
    ? { type: 'bossWarning', fight: index, card: row.card, role: fightRole(row.row), dread: true }
    : { type: 'bossWarning', fight: index, card: row.card, role: fightRole(row.row) });
  // The elites withdraw on the warning's first tick (the manager's ruling of Dec 2, 2026, 11:57 PM MT, on
  // ENEMIES-elites.md l.19 "The instant a boss or lord boss_warning_s 3.00 s warning begins ... every living
  // elite halts ... and withdraws", ENEMIES-behaviours.md l.697 and the contract's word at
  // DirectorModule.withdrawElites, "a warning starts"). The one call of the director's withdrawal is here,
  // before the checkpoint: a run resumed from it holds no elite on the field.
}

/**
 * O158, CLAUSE 3: A RIDE TAKEN UP FROM THE STORE MAKES ITS FIGHT ANEW (game-plan/GAME-PLAN-exact-rules.md
 * l.125, H4: "If a boss or lord fight was in progress ... On resuming live play, replay its full warning and
 * start the same boss at full health and the opening phase, not its recorded tell or old helper positions.
 * Do not run field clearing or pay warning loot a second time. Preserve the saved Runner live-time budget
 * ... A cleared boss does not restart. If the save is at a Revive decision, present it first"; the lead's
 * order ct127 of Dec 12, 2026, 5:46 PM MT: "the fight is made anew at its full warning with the boss at
 * full health and the opening phase, `fieldClearAt` behind it and the warnings loot marked paid; the Runners
 * budget and an escaping Runner as H4 says; a Revive decision first"). The door is the contract's
 * (modules.ts, Resumable.resumed), called by the loop's `resumeRide` alone. A lord's fight never comes
 * here: the lords' module asks it first (lords/index.ts).
 *  - No fight, or one whose boss is dead: nothing ("A cleared boss does not restart").
 *  - A ROLE'S WORD FIRST, in the warning and in the fight, before anything fades (role.ts, `resumed`): what
 *    it gives back is laid in the new bag under `kept` (the Runner's budget and its escape, the roles'
 *    builder's; a role lowers the solids it raised there).
 *  - A FIGHT UNDER WAY: what the boss made leaves the field as at a death, with no kill and no reward
 *    (clearMade: its parts, its helpers, every mark and strike of the boss, a call's entry marks, a
 *    Breaker's signature); its body fades with no kill; the tick the fight began is taken off the stats,
 *    for it begins again (Stats: "the tick each boss's fight began and the tick it died, in fight order":
 *    the two lists stay in step).
 *  - THE WARNING ANEW, whole (layWarning): the same fight of the level, the bag new, the clock parked
 *    'warning', the ring where it would lock now, the event `bossWarning`. The clearing as it was saved: a
 *    fight whose field was cleared is laid with the moment behind it and done, so no field is cleared and
 *    no loot paid a second time.
 *  - PICK (H4 forbids a SECOND clearing; a save inside the warning, before its clearing, has had none): the
 *    clearing of such a save is still owed and runs at its moment of the warning anew. To undo: `cleared:
 *    true` below.
 *  - PICK (the elites withdrew on the warning's first tick, before any save of the fight): the director is
 *    not asked to withdraw them again. No checkpoint is asked (the door's rule).
 *  - A REVIVE DECISION is the loop's to present first (resumeRide guards the open decision anew): the gate
 *    stays shut, no tick of the warning runs until it is answered, and the warning then runs whole.
 * The same save taken up twice gives the same state: nothing is read but the state and the kept streams.
 */
function takenUp(state: State, ctx: Ctx): void {
  const fight = state.boss;
  if (!fight || fight.stage === 'dead') return;
  const cleared = bossOwn(fight).cleared;
  const body = fight.stage === 'fight' ? enemyById(state, fight.enemyId) : undefined;
  const stands = body && !body.gone ? body : null;
  const kept = roleFor(state, ctx, fight)?.resumed?.(state, ctx, fight, stands);
  if (fight.stage === 'fight') {
    clearMade(state, ctx, fight, partsOf(state, fight));
    if (stands) {
      stands.targetable = false;
      ctx.modules.enemies.remove(state, ctx, stands.id, 'faded');
      departs(state, stands, false, null);
    }
    state.stats.bossStartTicks.pop();
  }
  layWarning(state, ctx, fight.fight, kept ? { cleared, kept } : { cleared });
}

const unsaid: BossModule = {
  init(state) {
    state.boss = null;
  },

  warning(state, ctx) {
    const index = state.due.bossWarning;
    if (index === null) return;
    state.due.bossWarning = null;
    layWarning(state, ctx, index, null);
    ctx.modules.director.withdrawElites(state, ctx);
    ctx.checkpoint('bossWarning');
  },

  move(state, ctx) {
    play(state, ctx);
    // The one bar on both bodies, after what the tick took off it by no weapon (a role's own share of a
    // blast is the role's to take: bombardier.ts, selfBlast).
    const first = state.boss && state.boss.stage === 'fight' ? enemyById(state, state.boss.enemyId) : undefined;
    if (state.boss && first && !first.gone) shareBar(state, state.boss, first);
    // The second bodies that stand open beside the first (the contract's BossFight.openIds), from what the tick left.
    if (state.boss) tellOpen(state, state.boss);
    // What the fight shows is written last, from what the tick left (showFight).
    if (state.boss) showFight(state, ctx, state.boss);
  },

  damage(state, ctx, enemy, hit): EnemyHitResult {
    const fight = state.boss;
    if (enemy.gone || enemy.hp <= 0 || hit.amount <= 0) return { dealt: 0, killed: false };
    // R117: a status's tick on a body that is no target pays only where `tickPays` says so. Nothing is
    // dealt, nothing said and the role not told where it is turned away; the status's time runs on (the
    // weapons').
    if (hit.kind === 'status' && !enemy.targetable && !tickPays(state, ctx, fight, enemy)) return { dealt: 0, killed: false };
    if (fight && fight.stage === 'fight' && isPart(fight, enemy) && sharesBar(enemy)) {
      // A part that shares its boss's bar (SHARED_WORD; LA6-ashen-citadel.md l.81 "their shared health bar"):
      // the hit goes down the boss's own path against the boss's bar. The bonus is the struck body's alone
      // (l.81 "drops the struck warden into a 1.5 s open stagger"): the part's own word, not `fight.open`,
      // which is the first body's. The event is said with the struck body's id, the role reads the hit off
      // the struck body, and the death is the boss's, once, through `die`.
      const body = enemyById(state, fight.enemyId);
      if (!body || body.gone || body.hp <= 0) return { dealt: 0, killed: false };
      const role = roleFor(state, ctx, fight);
      const kit = kitFor(state, ctx);
      const own = bossOwn(fight);
      const openBonus = role ? role.kitOf(ctx.data, state.meta.level.land).openBonus : own.kind === 'giant' ? kit.giant.openBonus : kit.breaker.openBonus;
      const dealt = Math.min(body.hp, hit.amount * (1 + (enemy.ai[OPEN_WORD] === true ? openingOf(hit, openBonus) : 0)));
      body.hp -= dealt;
      shareBar(state, fight, body);
      emitHit(ctx, enemy, hit, dealt);
      if (role && body.hp > 0) role.hit?.(state, ctx, fight, enemy, dealt, hit);
      if (body.hp > 0) return { dealt, killed: false };
      body.hp = 0;
      shareBar(state, fight, body);
      die(state, ctx, fight, body, hit);
      return { dealt, killed: true };
    }
    if (fight && fight.stage === 'fight' && isPart(fight, enemy)) {
      // A part of the boss (role.ts, "A boss's part"; the mapper's B15): the hit lowers its health and never
      // removes it, with no opening bonus (the bonus is the open boss's, l.142); its role reads what it lost.
      const dealt = Math.min(enemy.hp, hit.amount);
      enemy.hp -= dealt;
      emitHit(ctx, enemy, hit, dealt);
      roleFor(state, ctx, fight)?.hit?.(state, ctx, fight, enemy, dealt, hit);
      return { dealt, killed: false };
    }
    if (!fight || fight.stage !== 'fight' || enemy.id !== fight.enemyId) {
      // A body of the boss's that is neither the boss of a fight under way nor a part of it: the game has none. It takes the hit plain.
      const dealt = Math.min(enemy.hp, hit.amount);
      enemy.hp -= dealt;
      emitHit(ctx, enemy, hit, dealt);
      if (enemy.hp > 0) return { dealt, killed: false };
      ctx.modules.enemies.kill(state, ctx, enemy.id, hit.weapon);
      return { dealt, killed: true };
    }
    const kit = kitFor(state, ctx);
    const own = bossOwn(fight);
    // An open boss takes the opening bonus (BALANCE.md l.1029; ENEMIES-bosses.md l.142).
    const role = roleFor(state, ctx, fight);
    const openBonus = role ? role.kitOf(ctx.data, state.meta.level.land).openBonus : own.kind === 'giant' ? kit.giant.openBonus : kit.breaker.openBonus;
    // The Powder Keg's hit takes none (KEG): on the giant open from behind (onShield) as on every open body.
    const bonus = fight.open && !onShield(state, own, enemy, hit) ? openingOf(hit, openBonus) : 0;
    // A giant made of the Heavy halves a direct hit on its guard (guards); the event says so, as the regular's.
    const guarded = guards(state, kit, own, enemy, hit);
    const dealt = Math.min(enemy.hp, hit.amount * (1 + bonus) * (guarded ? kit.giant.guard.mult : 1));
    enemy.hp -= dealt;
    // A hit that kills a body a role runs is said by `die`, after the role's `died` has set the body where
    // it is next seen. Every other hit is said here, where the body stands; so is the killing hit on a body
    // no role runs (nothing moves it, and the order of what is said stays as it was).
    // PICK (work/manager/BUILD-57.md l.24, point 3 (d), "its death is not played where nobody sees it. How
    // is its builder's", names no order of what is said on the killing tick): for a role that holds a
    // `died`, `bossOpen` false and what its `died` says come before the killing `enemyHit`; the hit is still
    // said before the death (`enemyKilled`, `bossKilled`). Undone by saying it here again.
    const late = enemy.hp <= 0 && role?.died !== undefined;
    if (!late) emitHit(ctx, enemy, hit, dealt, guarded);
    // "landing or hit of shield block" (game-plan/sound/cues.tsv l.525, B213: "A blow lands on a great stone
    // slab shield"), by the lead's ruling of Dec 4, 2026, 4:50 AM MT: the tick a direct frontal hit is halved
    // by the guard, the tick the card shows stone sparks instead of a flinch (LA4-scorched-wastes.md l.246).
    // Said for the body whose cue is keyed to it (beats.ts), once for each hit the guard cut; how often it
    // may sound is the sound's own table (the same ruling).
    if (guarded && dealt > 0) sayMoment(ctx, enemy, 'B213');
    // A role reads a hit that lowered its body's health and left it alive (role.ts, `hit`).
    // It is handed the hit itself as its sixth word, here and at a part's two calls above (BUILD-57, point 4:
    // "A TICK IS DAMAGE AND NEVER A HIT"; role.ts, `isTick`): the role tells a status's tick from a weapon's own.
    if (role && enemy.hp > 0) role.hit?.(state, ctx, fight, enemy, dealt, hit);
    // The kill effects of a boss (boss_kill_proc_every_share, BALANCE-weapons.md l.112) are counted by the
    // weapons, from the health they take off it (the contract's revision 1, line 13): no count is kept here.
    if (enemy.hp > 0) {
      shareBar(state, fight, enemy);
      return { dealt, killed: false };
    }
    enemy.hp = 0;
    shareBar(state, fight, enemy);
    die(state, ctx, fight, enemy, hit, late ? dealt : 0);
    return { dealt, killed: true };
  },

  /** LR67's "committed", the frame's side (committedOf): a reading alone. */
  committed(state, ctx, enemyId) {
    return committedOf(state, ctx, enemyId);
  },

  /**
   * For the rider, at a Rise again (exact-rules J10; LR34; ENEMIES-bosses.md l.196; the contract's revision 1,
   * line 14): the boss keeps its health; every tell and strike of its own is spent, an opening closes, it
   * rests for the seconds given (revive_boss_rest_s) and then starts its loop again from the first attack,
   * with plain tells. The Wrong Foot log is emptied. Helpers stay. Nothing happens outside a fight, or
   * before the boss has entered the ring.
   * PICK (l.196 "starts its loop again from the first attack" does not say whether the loop is a new one):
   * the loop's number does not move, so the Quake's gap keeps the side of the loop that was cut short and a
   * Wrong Foot already tripped in it stays used.
   * PICK (l.196 "returns to its rest pose"): the rest is the loop's own rest, in which the boss walks up and
   * the Ogre may be wrong-footed, from an empty log.
   * Lingering ground stays (l.196, "Lingering pools, clouds and caltrop patches stay but cannot hurt during
   * the safety window"; LR34; the lead's ruling of Dec 11, 2026, 2:14 PM MT, the keeper's row O3173): see
   * `lingers`. Its hurt in the window is turned away by the rider (rider.hurt, the safety windows).
   */
  rest(state, ctx, seconds) {
    const fight = state.boss;
    if (!fight || fight.stage !== 'fight') return;
    const body = enemyById(state, fight.enemyId);
    if (!body || body.gone) return;
    const own = bossOwn(fight);
    if (own.phase === 'entry') return;
    // A role keeps its own rest (role.ts, `rest`): its marks, its opening and its loop are its own.
    const role = roleFor(state, ctx, fight);
    if (role) {
      own.rose = true;
      role.rest(state, ctx, fight, body, seconds);
      // Crossfire can open Hammer on the lethal hit. Publish his reset
      // before the next live tick, even if a reward keeps play paused.
      if (fight.openIds !== undefined) tellOpen(state, fight);
      showFight(state, ctx, fight);
      return;
    }
    const tick = state.clock.tick;
    for (const h of state.hazards) if (h.owner === 'boss' && !lingers(h)) h.phase = 'spent';
    own.hazard = -1;
    own.lee = null;
    if (fight.open) setOpen(state, ctx, fight, false, tick);
    own.phase = 'rest';
    own.from = tick;
    own.until = tick + ctx.ticks(seconds);
    // The place before the loop's first: the rest's end begins the place after it.
    own.step = FIRST_STEP - 1;
    own.attack = '';
    own.chain = [];
    own.chainOff = true;
    own.endRing = -1;
    own.rose = true;
    own.sign = '';
    own.under = null;
    if (own.kind === 'breaker') signOf(state)?.seams.rose?.(state, ctx, fight, body);
    body.vel.x = 0;
    body.vel.y = 0;
    own.shown = '';
    showFight(state, ctx, fight);
  },
};

/**
 * The boss module: the frame's steps, with the sender's looks round the three that move a fight (beats.ts).
 * Before a step the look finds what another module's step ended since the last (the rider's step 10 spends a
 * mark that landed); after it, what the boss laid, turned live and ended, and what its body plays.
 */
export const boss: BossModule = {
  ...unsaid,

  // O158: a ride taken up from the store makes its fight anew (takenUp). Called by the loop's resumeRide alone.
  resumed: takenUp,

  // The loop asks it ahead of a chest and of a hand (row O3029): it reads the state and writes nothing.
  falling,

  move(state, ctx) {
    const fight = state.boss;
    if (fight) sayFight(state, ctx, fight, true, false);
    const walker = fight && fight.stage === 'fight' ? enemyById(state, fight.enemyId) : undefined;
    const was = fight && walker ? { pos: { x: walker.pos.x, y: walker.pos.y }, phase: bossOwn(fight).phase } : null;
    unsaid.move(state, ctx);
    // A fight the step itself ended (a Runner that got away) says the ends of its marks still.
    if (fight && state.boss !== fight) sayFight(state, ctx, fight, false, false);
    if (state.boss) sayFight(state, ctx, state.boss, false, true);
    // The steps of a trot (sayTrot): what the body did in the frame's step of this tick.
    if (state.boss && state.boss === fight) sayTrot(state, ctx, fight, was);
  },

  damage(state, ctx, enemy, hit): EnemyHitResult {
    const fight = state.boss;
    // A hit on the fight's body or on a part of it may end its marks (its death, a role's own reading of the hit).
    const mine = fight !== null && fight.stage === 'fight' && (enemy.id === fight.enemyId || isPart(fight, enemy));
    if (mine) sayFight(state, ctx, fight, true, false);
    const out = unsaid.damage(state, ctx, enemy, hit);
    if (mine) sayFight(state, ctx, fight, false, false);
    return out;
  },

  rest(state, ctx, seconds) {
    unsaid.rest?.(state, ctx, seconds);
    // A Rise again: the marks the knight's fall spent and the ones the rest spends end as not hit (beats.ts, PICK).
    if (state.boss) sayFight(state, ctx, state.boss, false, false);
  },
};
