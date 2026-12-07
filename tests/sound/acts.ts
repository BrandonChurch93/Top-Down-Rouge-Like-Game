// The acted rides: one ride for one moment of a middle boss that only an act of the knight's brings, and that
// the four rides of tests/sound/bosses.ts never make (they strike no blow, or two: a first blow at the first
// opening and the kill, which the role is never told of, src/sim/boss/index.ts, `damage`: "A role reads a hit
// that lowered its body's health and left it alive"). HIS RULING (the lead's mail of Dec 3, 2026, 6:27 PM MT):
// "you make the rides that reach an act, in tests/sound (one acted ride a moment, through tests/sim/boss/helpers
// and the owners' exported own-state, added to that boss's rides in owed.test.ts) ... an acted ride reads an
// owner's own-state through what the owner exports ... (no reaching into a bag by a string of your own)".
//
// Each ride is in the real boss module, entered by its warning as the other rides are, and makes its act as a
// knight could: he is put where the act asks him, and strikes a blow of BLOW of the body's health where the act
// is a blow; where the act is a ride in a short time (up the Roc's cone, to the head of the Horse-Thief's shadow,
// round the Hierarch's square between two chimes, out to the Chariot's outer rail) he rides it at his own pace,
// knight_ride_speed_L_s. Each holds itself to the act: it throws where the owner's own state does not show the
// act made, so a ride that no longer reaches its act fails here and not as a silent line.
//
// The owners' own state is read through what they export, and through nothing else: the boss module's bag by
// bossOwn; the roles' bags by runnerOwn, skylordOwn, warlordOwn, marksmanOwn and the kits by skylordKit and
// marksmanKit; the roles' shared reckoning of a line to the first wall, toFirstWall (role.ts); the signatures'
// by cutoffOwn, clapperOwn and bankPlaces, downdraftOwn, forkOwn, breathOwn, crewOwn, cutLooseOwn, shadowOwn
// and shadowOf, squareOwn, railsOwn, graftOwn, sprayOwn with sprayLines and threatens, quarrelOwn with
// blindMid, looseDrumOwn (and its type Drum), followOwn with archesOf, acidOwn with ACID_CENTRE_IN, mirrorOwn,
// hotSlabOwn, standardOwn, and their names BUCK_THE_DOWNDRAFT, FROST_BREATH, PLATFORM_CREW.
//
// Three kinds of ride beside the blow and the short ride: the Titan's drum is pushed by the knight's steering
// (state.rider.steer, the one thing of his the drum reads beside his place), so those rides set it as they
// ride; the Courtier's arch is the rider's own door, so that ride is in the fixture with the real rider
// (`real`), put where he rides as in the others and stepped by the fixture's tickWithWall (the rider's own
// step, with its door, then the boss's); and the Hydra's backwash is a reckoning of the knight's (backwashPlan)
// from the kit's numbers by their names, held by the owner's state after it.
//
// An act is named by the cue of the plan's sound list it is for; its boss is the body the pairing keys that cue
// to. No number of the game is typed here: BLOW, AFTER_S, HALF, ROUND, FINE, TURN and CROSSINGS are the script's own.
//
// `idle` rides the same ride with the act left out (no blow, no charge, nobody felled, no ride round), for the
// red control of tests/sound/acts.test.ts: what an acted ride says, the idle one does not.
import { graftOwn } from '../../src/sim/boss/breaker-la2';
import { sprayLines, sprayOwn, threatens } from '../../src/sim/boss/breaker-la4';
import { blindMid, quarrelOwn } from '../../src/sim/boss/breaker-la5';
import { looseDrumOwn } from '../../src/sim/boss/breaker-la8';
import type { Drum } from '../../src/sim/boss/breaker-la8';
import { boss, bossOwn } from '../../src/sim/boss/index';
import { marksmanKit, marksmanOwn } from '../../src/sim/boss/marksman';
import { ACID_CENTRE_IN, acidOwn } from '../../src/sim/boss/marksman-la3';
import { mirrorOwn } from '../../src/sim/boss/marksman-la4';
import { archesOf, followOwn } from '../../src/sim/boss/marksman-la7';
import { toFirstWall } from '../../src/sim/boss/role';
import { runnerOwn } from '../../src/sim/boss/runner';
import { cutoffOwn } from '../../src/sim/boss/runner-la2';
import { cutLooseOwn } from '../../src/sim/boss/runner-la5';
import { shadowOf, shadowOwn } from '../../src/sim/boss/runner-la7';
import { railsOwn } from '../../src/sim/boss/runner-la8';
import { skylordKit, skylordOwn } from '../../src/sim/boss/skylord';
import type { Block } from '../../src/sim/boss/skylord';
import { BUCK_THE_DOWNDRAFT, downdraftOwn } from '../../src/sim/boss/skylord-la4';
import { FROST_BREATH, breathOwn } from '../../src/sim/boss/skylord-la5';
import { hotSlabOwn } from '../../src/sim/boss/skylord-la6';
import { warlordOwn } from '../../src/sim/boss/warlord';
import { standardOwn } from '../../src/sim/boss/warlord-la1';
import { bankPlaces, clapperOwn } from '../../src/sim/boss/warlord-la3';
import { forkOwn } from '../../src/sim/boss/warlord-la4';
import { PLATFORM_CREW, crewOwn } from '../../src/sim/boss/warlord-la5';
import { squareOwn } from '../../src/sim/boss/warlord-la8';
import { KEY_JOIN, pairing } from '../../src/sound/index';
import type { BossFight, Enemy, SimEvent, Vec } from '../../src/sim/index';
import { TEST_WEAPON, at, bossFixture, hit, rideTo, tick, tickWithWall, warn } from '../sim/boss/helpers';
import { start } from '../sim/integration/bed';
import type { BossFixture } from '../sim/boss/helpers';
import type { BossRide, BossRow } from './bosses';
import { rideBegun } from './read';

/** A blow of an act takes this share of the body's whole health: the script's own. */
const BLOW = 0.01;
/** A ride goes on this long after its act, in seconds, so that what the act brings is said: the script's own. */
const AFTER_S = 5;
/** Half: a place half way into a reach, well inside it. */
const HALF = 0.5;
/** The places round a body that a knight who looks for one to stand on is offered: the script's own. */
const ROUND = 72;
/** A finer round of places, for a stand that is to be found closely: the script's own. */
const FINE = ROUND * 10;
/** A whole turn, in radians. */
const TURN = 2 * Math.PI;
/** The two crossings of the Sentinel's seam, as its state counts them. */
const CROSSINGS = ['the first', 'the return'] as const;

interface Riding {
  f: BossFixture;
  row: BossRow;
  fight: () => BossFight;
  body: () => Enemy;
  /** One tick of the ride, counted as the ride's. */
  step: () => void;
  /** Ticks until a thing holds, the knight put by `each` before every tick; throws if it never holds. */
  until: (holds: () => boolean, what: string, each?: () => void) => void;
  /** The act itself: left out by an idle ride, which goes on as it rode (`instead`) where standing still would make the act. */
  act: (make: () => void, instead?: () => void) => void;
  /** Holds the ride to its act by the owner's own state; an idle ride is held to the opposite. */
  made: (made: boolean, what: string) => void;
  fail: (what: string) => never;
}

interface Act {
  /** The cue of the plan's sound list the act is for. */
  cue: string;
  /** The other cues the plan has the same moment ask for. */
  also?: readonly string[];
  /**
   * True: the ride is in the fixture with the real rider (bossFixture({ rider: true }), stepped by
   * tickWithWall), for an act that the rider's own module makes (the Courtier's arch: the rider's door).
   */
  real?: boolean;
  what: string;
  ride: (r: Riding) => void;
}

const bossOf = (f: BossFixture): Enemy | undefined => (f.state.boss ? f.state.enemies.find((e) => e.id === f.state.boss!.enemyId) : undefined);
const fighting = (f: BossFixture): boolean => f.state.boss?.stage === 'fight' && bossOf(f) !== undefined;
const away = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

/** Behind a Runner, at its body's edge: where a knight who chases it rides. */
const chase = (r: Riding) => () => rideTo(r.f, at(r.body().pos, runnerOwn(r.fight()).head + Math.PI, r.body().radius));

/** One tick's way of the knight at his own pace, knight_ride_speed_L_s. */
const stride = (r: Riding): number => r.f.data.number('knight_ride_speed_L_s') / r.f.ctx.ticks(1);

/** The knight rides one tick toward a place at his own pace, and stands on it once he is there. */
function rideToward(r: Riding, to: Vec): void {
  const from = r.f.state.rider.pos;
  const far = away(from, to);
  const pace = stride(r);
  rideTo(r.f, far <= pace ? { x: to.x, y: to.y } : { x: from.x + ((to.x - from.x) / far) * pace, y: from.y + ((to.y - from.y) / far) * pace });
}

/** The knight stands where he is for a tick: his stride of this tick is nought. */
const stand = (r: Riding): void => rideTo(r.f, r.f.state.rider.pos);

/**
 * The way out of the open side of the Hierarch's square, as a step of length one. The posts say it: three
 * sides hold posts, each with its outward step (`out`), and the open side lies across from the one side
 * whose outward step no other post turns back.
 */
function doorOf(r: Riding): Vec {
  const posts = squareOwn(r.fight()).posts;
  const front = posts.find((p) => !posts.some((q) => q.out.x === -p.out.x && q.out.y === -p.out.y));
  if (!front) return r.fail('the square has no side across from its open one');
  return { x: -front.out.x, y: -front.out.y };
}

/** Where the knight is by the Hierarch's square: how far out of its open side (`out`) and how far off that side's middle line (`off`). */
function byDoor(r: Riding): { place: Vec; door: Vec; out: number; off: number; half: number; ringed: number } {
  const place = squareOwn(r.fight()).place ?? r.fail('the fight has no place for the standard');
  const ring = r.fight().ring ?? r.fail('the fight has no ring');
  const door = doorOf(r);
  const half = r.f.data.number('hierarch.square_L') * HALF;
  const dx = r.f.state.rider.pos.x - place.x;
  const dy = r.f.state.rider.pos.y - place.y;
  // He rides round it half way between its corners and the ring's wall: out of the square, inside the ring.
  const corner = Math.hypot(half, half);
  if (ring.r <= corner) r.fail('the ring has no floor outside the square');
  return { place, door, out: dx * door.x + dy * door.y, off: Math.abs(dx * door.y - dy * door.x), half, ringed: corner + (ring.r - corner) * HALF };
}

/** True while he is straight out of the open side: outside the square, on that side's middle line (to a stride). */
const beforeDoor = (r: Riding): boolean => {
  const by = byDoor(r);
  return by.out >= by.half && by.off <= stride(r);
};

/**
 * The knight rides one tick toward the place straight out of the Hierarch's open side, at his own pace: from
 * nearer the standard than his round lies, straight to it (from inside the square that is out by the open
 * side); else round the square, as far from the standard as he is.
 */
function roundToDoor(r: Riding): void {
  const by = byDoor(r);
  const from = r.f.state.rider.pos;
  const far = away(from, by.place);
  const to = Math.atan2(by.door.y, by.door.x);
  if (far < by.ringed - stride(r)) return rideToward(r, at(by.place, to, by.ringed));
  const now = Math.atan2(from.y - by.place.y, from.x - by.place.x);
  const turn = Math.atan2(Math.sin(to - now), Math.cos(to - now));
  const most = stride(r) / far;
  rideTo(r.f, at(by.place, Math.abs(turn) <= most ? to : now + Math.sign(turn) * most, far));
}

/** The knight rides one tick toward a place at his own pace, steering the way he rides (the drum reads his steering). */
function steerToward(r: Riding, to: Vec): void {
  const from = r.f.state.rider.pos;
  const far = away(from, to);
  r.f.state.rider.steer = far > 0 ? { x: (to.x - from.x) / far, y: (to.y - from.y) / far } : { x: 0, y: 0 };
  rideToward(r, to);
}

/** The knight stands and steers nowhere. */
function rest(r: Riding): void {
  r.f.state.rider.steer = { x: 0, y: 0 };
  stand(r);
}

/** The Titan's drum that lies on the floor unpushed, the oldest. */
const lying = (r: Riding): Drum | undefined => looseDrumOwn(r.fight()).drums.find((d) => d.way === 0);

/** How far along a drum's roll axis (`roll`) and along its long axis (`long`) a place lies from its middle. */
function byDrum(drum: Drum, p: Vec): { roll: number; long: number } {
  return drum.rollsX ? { roll: p.x - drum.x, long: p.y - drum.y } : { roll: p.y - drum.y, long: p.x - drum.x };
}

/** The place that lies so far along a drum's roll axis and its long axis from its middle. */
function drumPlace(drum: Drum, roll: number, long: number): Vec {
  return drum.rollsX ? { x: drum.x + roll, y: drum.y + long } : { x: drum.x + long, y: drum.y + roll };
}

/**
 * One tick of a knight who goes to push a lying drum the way `way` of its roll axis (1 or -1), at his own
 * pace: round its end to the side it is pushed from, a body's width clear of it all the way, then onto its
 * roll line and into its side. He rides along the drum or away from it until he is on its roll line, so he
 * pushes it there and nowhere else. `push` false: he waits on the roll line, a body's width off its side.
 */
function toDrum(r: Riding, drum: Drum, way: number, push = true): void {
  const n = r.f.data.number;
  const body = n('rider_body_radius_L');
  const side = n('titan.drum_across_L') * HALF + body + body;
  const end = n('titan.drum_long_L') * HALF + body + body;
  const by = byDrum(drum, r.f.state.rider.pos);
  const pace = stride(r);
  // The side it is pushed from lies against the way it rolls.
  const off = -way * by.roll;
  // On its roll line, on that side: into its side, or he waits where he is.
  if (off > 0 && by.long === 0) return push ? steerToward(r, { x: drum.x, y: drum.y }) : rest(r);
  // On that side and clear of the drum: onto its roll line.
  if (off >= side - pace) return steerToward(r, drumPlace(drum, -way * Math.max(off, side), 0));
  const past = by.long < 0 ? -end : end;
  // Out past the nearer end, straight along the drum; then across, past the end, to the side it is pushed from.
  if (Math.abs(by.long) < end) return steerToward(r, drumPlace(drum, by.roll, past));
  steerToward(r, drumPlace(drum, -way * side, by.long));
}

/** The way along a drum's roll axis that leads to a place: 1 or -1 (1 for a place on its long axis). */
const wayTo = (drum: Drum, p: Vec): number => (byDrum(drum, p).roll < 0 ? -1 : 1);

/** How far a place lies from the stretch between two places. */
function fromStretch(p: Vec, a: Vec, b: Vec): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const long = dx * dx + dy * dy;
  const t = long > 0 ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / long)) : 0;
  return away(p, { x: a.x + dx * t, y: a.y + dy * t });
}

/** The knight's width and a body's: no nearer its middle does he ride round it. */
const clearOf = (r: Riding): number => r.body().radius + r.f.data.number('rider_body_radius_L');

/** The farthest from the ring's middle the knight rides: his own width inside its wall. */
const riderMost = (r: Riding): number => (r.fight().ring ?? r.fail('the fight has no ring')).r - r.f.data.number('rider_body_radius_L');

/**
 * The knight rides one tick toward a place at his own pace, round the boss's body where it stands in his
 * way: straight where the way is free, else to the body's side (the nearer way round) and along it.
 */
function rideRound(r: Riding, to: Vec): void {
  const hub = r.body().pos;
  const clear = clearOf(r);
  const from = r.f.state.rider.pos;
  const far = away(from, hub);
  if (far === 0 || fromStretch(hub, from, to) >= Math.min(clear, far)) return rideToward(r, to);
  const now = Math.atan2(from.y - hub.y, from.x - hub.x);
  const goal = Math.atan2(to.y - hub.y, to.x - hub.x);
  const way = Math.sin(goal - now) < 0 ? -1 : 1;
  // Off its side: to where his way touches the round of that width about it. On its side: along it.
  if (far > clear + stride(r)) return rideToward(r, at(hub, now + way * Math.acos(clear / far), clear));
  rideTo(r.f, at(hub, now + (way * stride(r)) / clear, clear));
}

/**
 * The place behind the Hydra, on the wall's side of her: on her line from the ring's middle, half the Fall
 * Back's When from her (or against the wall, where that is nearer), where her body leaves the knight room
 * between it and the wall; else beside her against the wall, on the side he is on. From there she backs off
 * from him into the ring, by her Fall Back and in her rests; and he is within card M1's When of her at every
 * fan, so each is swapped for her plain attack and leaves no pool to stand in the next fan's way ("Exactly
 * one pool may preview or live", LA3-blighted-mire.md l.59).
 */
function behindHer(r: Riding): Vec {
  const ring = r.fight().ring ?? r.fail('the fight has no ring');
  const her = r.body().pos;
  const most = riderMost(r);
  const clear = clearOf(r);
  const out = away(her, ring);
  const bear = Math.atan2(her.y - ring.y, her.x - ring.x);
  if (out === 0 || out + clear <= most) return at(ring, bear, Math.min(most, out + marksmanKit(r.f.data, r.row.land).fallback.withinL * HALF));
  const rider = r.f.state.rider.pos;
  const side = (her.x - ring.x) * (rider.y - ring.y) - (her.y - ring.y) * (rider.x - ring.x) < 0 ? -1 : 1;
  return at(ring, bear + side * Math.acos((out * out + most * most - clear * clear) / (2 * out * most)), most);
}

interface Backwash {
  /** Where the knight stands for the Fan Volley to lock on him. */
  stand: Vec;
  /** Where he is when she Falls Back: on the far side of her from where she is to land. */
  behind: Vec;
}

/**
 * The knight's reckoning of an Acid Backwash, from where the Hydra stands: where to stand for her Fan Volley,
 * and where to be when she Falls Back, so that her wake runs through the pool her fan's first line leaves.
 * A Fall Back toward the wall lands her card M3's inside_L inside it, the leap's length from where she
 * stands (marksman.ts, startFallback): two places, by where she stands alone. For each, he would be straight
 * across her from it, half the Fall Back's When from her; and he looks round her (FINE places, the Fan's When
 * and a body's width from her) for the stand from which the fan's first line (the role's first: half the
 * fan's angle to one side of him, from her mouth to the first wall, role.ts toFirstWall) leaves its ring
 * (ACID_CENTRE_IN radii in from the line's end) nearest that wake. Null where no stand leaves it well inside
 * the pool's width of the wake: half way between the nearest a ring by the wall can lie to a landing inside_L
 * inside it and the pool's radius.
 */
function backwashPlan(r: Riding): Backwash | null {
  const n = r.f.data.number;
  const kit = marksmanKit(r.f.data, r.row.land);
  const ring = r.fight().ring ?? r.fail('the fight has no ring');
  const body = r.body();
  const her = body.pos;
  const radius = n('hydra.acid.radius_L');
  const leap = n('hydra.fallback.retreat_L');
  const most = ring.r - kit.fallback.insideL;
  const out = away(her, ring);
  if (out === 0) return null;
  const along = (most * most - leap * leap - out * out) / (2 * out);
  if (Math.abs(along) > leap) return null;
  const across = Math.sqrt(leap * leap - along * along);
  const nx = (her.x - ring.x) / out;
  const ny = (her.y - ring.y) / out;
  const least = kit.fallback.insideL - ACID_CENTRE_IN * radius;
  let best: (Backwash & { far: number }) | null = null;
  for (const side of [1, -1]) {
    const lands = { x: her.x + nx * along - ny * across * side, y: her.y + ny * along + nx * across * side };
    const behind = at(her, Math.atan2(her.y - lands.y, her.x - lands.x), kit.fallback.withinL * HALF);
    if (away(behind, ring) > riderMost(r)) continue;
    for (let k = 0; k < FINE; k++) {
      const aim = (TURN * k) / FINE;
      const stand = at(her, aim, kit.fan.whenL + clearOf(r));
      if (away(stand, ring) > riderMost(r)) continue;
      const mouth = at(her, aim, body.hurtRadius);
      const way = aim - kit.fan.fan * HALF;
      const long = toFirstWall(r.f.state.field.bounds ?? null, ring, mouth, way);
      if (long < (ACID_CENTRE_IN + 1) * radius) continue;
      const far = fromStretch(at(mouth, way, long - ACID_CENTRE_IN * radius), her, lands);
      if (!best || far < best.far) best = { stand, behind, far };
    }
  }
  return best && best.far <= least + (radius - least) * HALF ? best : null;
}

/**
 * The Warchief's planted standard is struck down: the knight at its foot, blows on its body (the role's part,
 * warlordOwn().standard) until the signature's own state says it fell in this loop. The role reads what the
 * standard lost when it next looks, so each blow is followed by a tick.
 */
function strikeStandard(r: Riding): void {
  const standing = (): Enemy | undefined => {
    const role = warlordOwn(r.fight());
    if (role.toppled || standardOwn(r.fight()).fell === role.loop) return undefined;
    return r.f.state.enemies.find((e) => e.id === role.standard && !e.gone && e.targetable);
  };
  r.until(() => standing() !== undefined, 'the standard stands, a target');
  const loop = warlordOwn(r.fight()).loop;
  r.act(() => {
    for (let n = 0; n <= 1 / BLOW && standardOwn(r.fight()).fell !== loop; n++) {
      const part = standing() ?? r.fail('the standard is no target any more, and has not fallen');
      rideTo(r.f, at(part.pos, Math.atan2(part.pos.y - r.body().pos.y, part.pos.x - r.body().pos.x), part.radius));
      boss.damage(r.f.state, r.f.ctx, part, { enemyId: part.id, amount: part.maxHp * BLOW, weapon: TEST_WEAPON, crit: false });
      r.step();
    }
  });
  r.made(standardOwn(r.fight()).fell === loop, 'the standard fell in this loop');
}

export const ACTS: readonly Act[] = [
  {
    cue: 'B644',
    what: 'the Hart: the knight on its side of the wall as the caltrops spill, then a blow from its inside flank while the wall is live',
    ride(r) {
      // Its inside flank: across the way it heads, toward the ring's middle, half its hinge's reach away. A
      // knight who rides there is on the Hart's side of the wall's line as the caltrops spill, so the spill links.
      const flank = () => {
        const ring = r.fight().ring!;
        const body = r.body();
        const head = runnerOwn(r.fight()).head;
        const reach = r.f.data.number('hart.cutoff.range_L') * HALF;
        const left = at(body.pos, head + Math.PI * HALF, reach);
        const right = at(body.pos, head - Math.PI * HALF, reach);
        rideTo(r.f, away(left, ring) <= away(right, ring) ? left : right);
      };
      r.until(() => cutoffOwn(r.fight()).until > r.f.state.clock.tick && r.f.state.clock.tick >= cutoffOwn(r.fight()).from, 'a wall of the Hart is live', flank);
      flank();
      r.act(() => hit(r.f, r.body().maxHp * BLOW));
      r.made(cutoffOwn(r.fight()).hinge, 'the hinge is hit');
    },
  },
  {
    cue: 'B146',
    what: 'the Bell-Captain: the knight inside the empty bank\'s circle, a blow on the clapper in its window',
    ride(r) {
      const part = (): Enemy | undefined => r.f.state.enemies.find((e) => e.id === warlordOwn(r.fight()).clapper && !e.gone && e.targetable);
      r.until(() => clapperOwn(r.fight()).window > r.f.state.clock.tick && part() !== undefined, 'the clapper\'s window is open');
      const banks = bankPlaces(r.f.ctx, r.fight());
      rideTo(r.f, banks[banks.length - 1]!);
      const clapper = part()!;
      r.act(() => boss.damage(r.f.state, r.f.ctx, clapper, { enemyId: clapper.id, amount: clapper.hp * BLOW, weapon: TEST_WEAPON, crit: false }));
      // The role reads the clapper's lost health when it next looks.
      r.step();
      r.made(clapperOwn(r.fight()).rung, 'the clapper is rung');
    },
  },
  {
    cue: 'B184',
    what: 'the Roc: the knight outside the cry\'s ring in the downdraft, then up the cone to its chest',
    ride(r) {
      const beating = () => skylordOwn(r.fight()).phase === 'beat' && skylordOwn(r.fight()).attack === BUCK_THE_DOWNDRAFT;
      // He waits where the fixture puts him, as the rider who stands does: beyond the ring of the cry, so that
      // the cone is aimed his way and he is seen outside the ring (held below).
      r.until(() => beating() && downdraftOwn(r.fight()).shown, 'a downdraft with a cone');
      const cry = skylordKit(r.f.data, r.row.land).call.radiusL;
      if (away(r.f.state.rider.pos, r.body().pos) <= cry) r.fail('the knight waits inside the ring of the cry');
      r.step();
      if (!beating() || !downdraftOwn(r.fight()).outside) r.fail('the knight was not seen outside the ring in the downdraft');
      // Up the cone to its chest, at his own pace.
      let ridden = 0;
      r.act(() => {
        for (; beating() && !downdraftOwn(r.fight()).bucked; ridden++) {
          rideToward(r, downdraftOwn(r.fight()));
          r.step();
        }
      });
      r.made(downdraftOwn(r.fight()).bucked, `the downdraft is bucked (he rode ${ridden} ticks up the cone)`);
    },
  },
  {
    cue: 'B190',
    what: 'the Khan: an Outrider of his fork felled',
    ride(r) {
      const living = (): Enemy | undefined => r.f.state.enemies.find((e) => forkOwn(r.fight()).riders.includes(e.id) && !e.gone && e.hp > 0);
      r.until(() => living() !== undefined, 'an Outrider of the fork stands');
      const rider = living()!;
      r.act(() => r.f.ctx.modules.enemies.kill(r.f.state, r.f.ctx, rider.id, TEST_WEAPON));
      r.step();
      // The fork's own state names the Outrider; that it fell is the body's to say.
      r.made(rider.gone || rider.hp <= 0, 'an Outrider of the fork falls');
    },
  },
  {
    cue: 'B232',
    what: 'the Matriarch: a blow from straight behind her in her inhale',
    ride(r) {
      r.until(() => skylordOwn(r.fight()).phase === 'beat' && skylordOwn(r.fight()).attack === FROST_BREATH, 'her breath is told');
      const body = r.body();
      rideTo(r.f, at(body.pos, breathOwn(r.fight()).dir + Math.PI, body.radius));
      r.act(() => hit(r.f, body.maxHp * BLOW));
      r.made(breathOwn(r.fight()).cut, 'her breath is cut');
    },
  },
  {
    cue: 'B237',
    what: 'the Mammoth: a blow on its rump while the crew recovers',
    ride(r) {
      r.until(() => warlordOwn(r.fight()).phase === 'beat' && warlordOwn(r.fight()).attack === PLATFORM_CREW && warlordOwn(r.fight()).inter?.part === 'recovery', 'the crew recovers');
      const body = r.body();
      const bag = warlordOwn(r.fight());
      rideTo(r.f, at(body.pos, bag.aim + Math.PI, body.radius));
      r.act(() => hit(r.f, body.maxHp * BLOW));
      r.made(crewOwn(r.fight()).rattled === bag.loop, 'the platform is rattled');
    },
  },
  {
    cue: 'B239',
    what: 'the Sled-Robber: blows that leave it at the share of Cut Loose, then the release ring left to run out',
    ride(r) {
      const share = r.f.data.number('sled.cut_loose_share');
      r.until(() => runnerOwn(r.fight()).phase !== 'start', 'the sled flees', chase(r));
      r.act(() => {
        for (let n = 0; n <= 1 / BLOW && r.body().hp > r.body().maxHp * share; n++) hit(r.f, r.body().maxHp * BLOW);
        if (r.body().hp > r.body().maxHp * share) r.fail('the blows did not bring it to the share');
        r.until(() => cutLooseOwn(r.fight()).stalled, 'the traces part', chase(r));
      });
      r.made(cutLooseOwn(r.fight()).stalled, 'the traces part and it stalls');
    },
  },
  {
    cue: 'B334',
    what: 'the Horse-Thief: the knight at its rump turns back to the head of its stretched shadow as it comes to him',
    ride(r) {
      r.until(() => shadowOwn(r.fight()).stretch !== null, 'its shadow is stretched', chase(r));
      // The shadow's head runs behind the horse, toward him: he rides to meet it, at his own pace. (A knight
      // who only stops there is passed over by it as well, so the idle ride keeps to the rump as it rode.)
      r.act(() => r.until(() => shadowOwn(r.fight()).pinned || shadowOwn(r.fight()).stretch === null, 'the shadow is pinned, or has shrunk back', () => {
        const shadow = shadowOf(r.f.ctx, r.fight(), r.body());
        if (shadow) rideToward(r, shadow.head);
      }), () => r.until(() => shadowOwn(r.fight()).stretch === null, 'the shadow has shrunk back', chase(r)));
      r.made(shadowOwn(r.fight()).pinned, 'the shadow is pinned');
    },
  },
  {
    cue: 'B395',
    what: 'the Hierarch: the knight rides to the square\'s open side (out by it from inside, else round), and is out there at the chime',
    ride(r) {
      r.until(() => squareOwn(r.fight()).formed, 'the square stands');
      const before = squareOwn(r.fight()).turns;
      r.act(() => r.until(() => squareOwn(r.fight()).turns > before, 'the square turns', () => {
        if (squareOwn(r.fight()).formed) roundToDoor(r);
        else stand(r);
      }));
      r.made(squareOwn(r.fight()).turns > before, 'the square turns at a chime');
    },
  },
  {
    cue: 'B397',
    what: 'the Hierarch: the knight rides to the square\'s open side (out by it from inside, else round), and in through it to the Hierarch',
    ride(r) {
      r.until(() => squareOwn(r.fight()).formed, 'the square stands');
      const loop = () => warlordOwn(r.fight()).loop;
      r.act(() => r.until(() => squareOwn(r.fight()).broke === loop(), 'the square breaks', () => {
        const own = squareOwn(r.fight());
        if (!own.formed) stand(r);
        // In by the open side: on to the Hierarch. Straight out of it: in, toward the standard's place.
        else if (own.through) rideToward(r, r.body().pos);
        else if (beforeDoor(r)) rideToward(r, own.place!);
        else roundToDoor(r);
      }));
      r.made(squareOwn(r.fight()).broke === loop(), 'the square is broken');
    },
  },
  {
    cue: 'B406',
    what: 'the Chariot: the knight outside the outer rail on a spoke\'s line, so that the way inward is the way from him',
    ride(r) {
      // The rails' own state names the rail it rides; that it tips there is the role's to ask and to say.
      const inward = () => railsOwn(r.fight()).leg?.rail === 'inner';
      r.until(() => railsOwn(r.fight()).on, 'the chariot is on its rails');
      r.act(() => {
        // The spokes lie on the floor's own axes through the ring's middle (LA8-dawnreach-terrace.md l.198):
        // he takes the one nearest him, half way between the outer rail and the ring's wall.
        const ring = r.fight().ring ?? r.fail('the fight has no ring');
        const rail = r.f.data.number('chariot.rail_outer_L');
        if (ring.r <= rail) r.fail('the ring has no floor outside the outer rail');
        const out = rail + (ring.r - rail) * HALF;
        const from = r.f.state.rider.pos;
        const dx = from.x - ring.x;
        const dy = from.y - ring.y;
        const post = Math.abs(dx) >= Math.abs(dy) ? { x: ring.x + (dx < 0 ? -out : out), y: ring.y } : { x: ring.x, y: ring.y + (dy < 0 ? -out : out) };
        r.until(() => inward(), 'the chariot turns onto the inner rail', () => rideToward(r, post));
      });
      r.made(inward(), 'the chariot rides the inner rail');
    },
  },
  {
    cue: 'B633',
    what: 'the Sentinel: the knight rides across the middle of the seam its roots offer and back before the fill closes, and the hold that follows runs out',
    ride(r) {
      r.until(() => graftOwn(r.fight()).shown, 'a seam is offered');
      const seam = graftOwn(r.fight()).seam;
      const mid = { x: (seam.x0 + seam.x1) * HALF, y: (seam.y0 + seam.y1) * HALF };
      const long = Math.hypot(seam.x1 - seam.x0, seam.y1 - seam.y0);
      if (!(long > 0)) r.fail('the seam has no length');
      // Across the seam, as a step of length one, toward the side he is on.
      const from = r.f.state.rider.pos;
      const nx = -(seam.y1 - seam.y0) / long;
      const ny = (seam.x1 - seam.x0) / long;
      const side = (from.x - mid.x) * nx + (from.y - mid.y) * ny < 0 ? -1 : 1;
      // A body's width over the seam's middle, and a body's width back.
      const over = r.f.data.number('rider_body_radius_L') * side;
      const beyond = { x: mid.x - nx * over, y: mid.y - ny * over };
      const back = { x: mid.x + nx * over, y: mid.y + ny * over };
      r.act(() => {
        r.until(() => !graftOwn(r.fight()).shown || graftOwn(r.fight()).crossings >= CROSSINGS.length, 'the seam is crossed and crossed back, or its fill has closed', () => rideToward(r, graftOwn(r.fight()).crossings < 1 ? beyond : back));
        if (graftOwn(r.fight()).crossings < CROSSINGS.length) r.fail('the fill closed before he was back over the seam');
        // The hold stands in the next rest's place and its end is the moment: the Sentinel opens, and closes.
        r.until(() => !graftOwn(r.fight()).shown && r.fight().open, 'the Sentinel is held open');
        r.until(() => !r.fight().open, 'the hold runs out');
      });
      r.made(graftOwn(r.fight()).crossings === CROSSINGS.length, 'the seam is crossed and crossed back');
    },
  },
  {
    cue: 'B650',
    what: 'the Scorpion: from the lock of its Stinger Drop the knight rides to the nearest place by its flank that threatens it, and is there as the Venom Spray fills',
    ride(r) {
      const n = r.f.data.number;
      r.until(() => sprayOwn(r.fight()).pinned && bossOwn(r.fight()).phase === 'tell', 'its Stinger Drop is told');
      let wrenched = false;
      const seen = () => {
        wrenched ||= sprayOwn(r.fight()).wrench;
        return wrenched || !sprayOwn(r.fight()).pinned;
      };
      r.act(() => r.until(seen, 'the Scorpion is wrenched, or its stinger is free', () => {
        const own = sprayOwn(r.fight());
        const tip = { x: own.x, y: own.y };
        const body = r.body();
        // The lines as they will lie (the stinger's tip and the body are where they will be), and round the
        // Scorpion, half the flank's reach off its edge, the nearest place that threatens it.
        const lines = sprayLines(r.f.ctx, tip, body.pos);
        const reach = body.radius + n('scorpion.spray_flank_within_L') * HALF;
        const from = r.f.state.rider.pos;
        let best: Vec | undefined;
        for (let k = 0; k < ROUND; k++) {
          const place = at(body.pos, (k / ROUND) * TURN, reach);
          if (threatens(r.f.ctx, tip, body, lines, place) && (!best || away(place, from) < away(best, from))) best = place;
        }
        if (best) rideToward(r, best);
      }), () => r.until(seen, 'its stinger is free'));
      r.made(wrenched, 'the Scorpion is wrenched');
    },
  },
  {
    cue: 'B566',
    what: 'the Ettin: the knight rides to the middle of the blind side off its left flank and keeps to it until the heads quarrel',
    ride(r) {
      const n = r.f.data.number;
      const band = (n('ettin.blind_from_L') + n('ettin.blind_to_L')) * HALF;
      r.until(() => bossOwn(r.fight()).phase === 'tell', 'the Ettin tells an attack');
      r.act(() => r.until(() => quarrelOwn(r.fight()).quarrelled, 'the heads quarrel', () => rideToward(r, at(r.body().pos, blindMid(bossOwn(r.fight()).face), band))));
      r.made(quarrelOwn(r.fight()).quarrelled, 'the heads quarrel');
    },
  },
  {
    cue: 'B358',
    what: 'the Titan: the knight rides into the side of the drum that lies, on its roll line',
    ride(r) {
      const rolls = () => looseDrumOwn(r.fight()).drums.some((d) => d.way !== 0);
      r.until(() => lying(r) !== undefined, 'a drum lies');
      r.act(() => r.until(rolls, 'a drum rolls', () => {
        const drum = lying(r);
        // From the side he is on.
        if (drum) toDrum(r, drum, -wayTo(drum, r.f.state.rider.pos));
        else rest(r);
      }));
      r.made(rolls(), 'a drum rolls');
    },
  },
  {
    cue: 'B359',
    what: 'the Titan: the knight rides round so that the drum lies between him and the Titan on its roll line, and pushes it into the Titan',
    ride(r) {
      const own = () => looseDrumOwn(r.fight());
      r.until(() => lying(r) !== undefined, 'a drum lies');
      const before = own().brokeAt;
      const broke = () => own().brokeAt > before && own().brokeOn === 'titan';
      r.act(() => r.until(broke, 'a drum breaks on the Titan', () => {
        const drum = lying(r);
        if (!drum) return rest(r);
        // He waits on the roll line, the drum between them, until the Titan stands on that line.
        const titan = r.body();
        toDrum(r, drum, wayTo(drum, titan.pos), Math.abs(byDrum(drum, titan.pos).long) <= titan.radius);
      }));
      r.made(broke(), 'a drum breaks on the Titan');
    },
  },
  {
    cue: 'B666',
    what: 'the Titan: the knight pushes the drum away from the Titan, and it rolls to the ring of light',
    ride(r) {
      const own = () => looseDrumOwn(r.fight());
      r.until(() => lying(r) !== undefined, 'a drum lies');
      const before = own().brokeAt;
      const broke = () => own().brokeAt > before && own().brokeOn !== 'titan';
      r.act(() => r.until(broke, 'a drum breaks on another thing than the Titan', () => {
        const drum = lying(r);
        if (drum) toDrum(r, drum, -wayTo(drum, r.body().pos));
        else rest(r);
      }));
      r.made(broke(), 'a drum breaks on another thing than the Titan');
    },
  },
  {
    cue: 'B295',
    also: ['B296'],
    real: true,
    what: 'the Courtier: the knight closes on her, she Falls Back through the arches, and he rides into the near arch\'s mouth while it stands',
    ride(r) {
      const within = marksmanKit(r.f.data, r.row.land).fallback.withinL * HALF;
      r.until(() => followOwn(r.fight()).arch === 'stands', 'the near arch stands open', () => {
        if (followOwn(r.fight()).arch === '' && away(r.f.state.rider.pos, r.body().pos) > within) rideToward(r, r.body().pos);
        else stand(r);
      });
      const before = followOwn(r.fight()).followed;
      r.act(() => r.until(() => followOwn(r.fight()).followed > before || followOwn(r.fight()).arch === '', 'he comes out behind her, or the arches are gone', () => {
        const arches = archesOf(r.f.state, r.f.ctx, r.fight(), r.body());
        if (arches && followOwn(r.fight()).arch === 'stands') rideToward(r, arches.near);
      }));
      r.made(followOwn(r.fight()).followed > before, 'he follows her through');
    },
  },
  {
    cue: 'B130',
    what: 'the Hydra: the knight keeps behind her, on the wall\'s side of her, until she stands off the wall in an opening, takes her Fan Volley where its first line leaves the pool on her way back, and rides round her so that her Fall Back\'s wake runs through it',
    ride(r) {
      const own = () => marksmanOwn(r.fight());
      let plan: Backwash | null = null;
      // He has the opening that is left to ride to his stand, round her at the worst.
      const inTime = (to: Vec) => away(r.f.state.rider.pos, to) + TURN * HALF * clearOf(r) <= stride(r) * (own().until - r.f.state.clock.tick);
      r.until(() => {
        if (own().phase !== 'opening') return false;
        const found = backwashPlan(r);
        if (found && inTime(found.stand)) plan = found;
        return plan !== null;
      }, 'she stands in her opening where a wake of hers can cross a pool of her fan', () => rideRound(r, behindHer(r)));
      const { stand: place, behind }: Backwash = plan ?? r.fail('no reckoning');
      r.until(() => own().phase !== 'opening', 'her loop begins again', () => rideRound(r, place));
      if (own().attack !== 'fan' || !acidOwn(r.fight()).reserved) r.fail('her Fan Volley does not lock on him with its ring shown');
      const over = () => own().attack !== 'fan';
      r.act(() => r.until(over, 'the fan is over', () => rideRound(r, behind)), () => r.until(over, 'the fan is over', () => stand(r)));
      r.made(acidOwn(r.fight()).earned, 'her Fall Back\'s wake runs through the live pool');
    },
  },
  {
    cue: 'B172',
    what: 'the Sun-Archer: as his third shot is sighted on a mirror the knight rides to his shaded side, inside the flank\'s range, before the tell ends',
    ride(r) {
      // The knight keeps by him, half the flank's range from his middle on the side he comes from, at his own
      // pace: a knight who is to cross to the shaded side within one tell is near him when it starts.
      const range = r.f.data.number('sunarcher.flank_range_L');
      const by = () => {
        const body = r.body();
        const from = r.f.state.rider.pos;
        rideToward(r, at(body.pos, Math.atan2(from.y - body.pos.y, from.x - body.pos.x), range * HALF));
      };
      r.until(() => mirrorOwn(r.fight()).sight !== null, 'a shot is sighted on a mirror', by);
      const before = mirrorOwn(r.fight()).broken;
      // His shaded side is the ground behind him as he looks at the mirror's gold face: the knight rides, at
      // his own pace, to the place straight behind him from that face, half the flank's range from his middle.
      let ridden = 0;
      r.act(() => {
        for (; mirrorOwn(r.fight()).sight !== null && mirrorOwn(r.fight()).broken === before; ridden++) {
          const sight = mirrorOwn(r.fight()).sight!;
          const body = r.body();
          rideToward(r, at(body.pos, Math.atan2(body.pos.y - sight.fy, body.pos.x - sight.fx), range * HALF));
          r.step();
        }
      }, () => r.until(() => mirrorOwn(r.fight()).sight === null, 'the sighting\'s tell is over', by));
      r.made(mirrorOwn(r.fight()).broken > before, `the sighting is broken (he rode ${ridden} ticks to the shaded side)`);
    },
  },
  {
    cue: 'B261',
    also: ['B590'],
    what: 'the Wyrm: the knight at a cracked slab that lies while the Wyrm hovers in the reach of its smoke, and blows on the slab until it breaks',
    ride(r) {
      // A slab that lies with a body a weapon reaches, and the Wyrm in the air over the ring, no dive under
      // way, its middle within the smoke's reach of the slab's.
      const reach = r.f.data.number('ember_wyrm.slab_vent_range_L');
      const under = (): Block | undefined => {
        const role = skylordOwn(r.fight());
        if (role.air !== 'air' || role.phase === 'strike') return undefined;
        const lies = hotSlabOwn(r.fight()).slabs.map((slab) => role.blocks.find((block) => block.id === slab.block));
        return lies.find((block) => block !== undefined && block.part !== undefined && away(r.body().pos, block) <= reach);
      };
      r.until(() => under() !== undefined, 'a cracked slab lies under the hovering Wyrm');
      const block = under()!;
      const part = r.f.state.enemies.find((e) => e.id === block.part && !e.gone && e.targetable) ?? r.fail('the slab has no body a weapon reaches');
      // He is at the slab's edge, on its side away from the Wyrm.
      rideTo(r.f, at(block, Math.atan2(block.y - r.body().pos.y, block.x - r.body().pos.x), block.r + part.radius));
      const lies = () => hotSlabOwn(r.fight()).slabs.some((slab) => slab.block === block.id);
      r.act(() => {
        for (let n = 0; n <= 1 / BLOW && lies(); n++) boss.damage(r.f.state, r.f.ctx, part, { enemyId: part.id, amount: part.maxHp * BLOW, weapon: TEST_WEAPON, crit: false });
      });
      r.made(!lies(), 'the slab is broken');
      // The smoke reached it: it drops where it hovered.
      r.made(skylordOwn(r.fight()).air === 'ground', 'the Wyrm is dropped to the floor');
    },
  },
  {
    cue: 'B051',
    what: 'the Warchief: the knight at the foot of its planted standard, blows on the standard until it topples',
    ride(r) {
      strikeStandard(r);
    },
  },
  {
    cue: 'B052',
    what: 'the Warchief: its standard struck down as above, and the Warchief left to run to it and heave it upright',
    ride(r) {
      strikeStandard(r);
      r.act(() => r.until(() => warlordOwn(r.fight()).phase === 'raise', 'the Warchief heaves its standard upright'));
      r.made(warlordOwn(r.fight()).phase === 'raise', 'the Warchief heaves its standard upright');
    },
  },
];

/** The body the pairing keys a cue's moment to. */
function bodyOfCue(cue: string): string {
  const bodies = new Set((pairing[cue] ?? []).filter((pair) => pair.trigger === 'bossBeat').map((pair) => pair.key.split(KEY_JOIN)[0]!));
  if (bodies.size !== 1) throw new Error(`the pairing keys ${cue} to ${bodies.size} bodies by bossBeat`);
  return [...bodies][0]!;
}

/** The acted rides of one fight of a boss: one for each act whose cue the pairing keys to its body. */
export function actedRides(row: BossRow, body: string, idle = false): BossRide[] {
  const out: BossRide[] = [];
  for (const act of ACTS) {
    if (bodyOfCue(act.cue) !== body) continue;
    rideBegun();
    const f = act.real ? bossFixture({ level: row.level, rider: true }) : bossFixture({ level: row.level });
    warn(f, row.fight);
    const ride: BossRide = { ...row, rider: 'acting', end: 'long', act: act.cue, also: act.also ?? [], body: '', start: { ...start, level: row.level }, events: f.ctx.events as SimEvent[], fought: 0, killed: false };
    const name = `the acted ride of ${act.cue} (${row.level}, ${row.card}${row.strong ? ', the stronger form' : ''}: ${act.what})`;
    const fail = (what: string): never => {
      throw new Error(`${name}: ${what}`);
    };
    const step = () => {
      if (act.real) tickWithWall(f);
      else tick(f);
      if (f.state.boss?.stage === 'fight') ride.fought++;
      const mine = bossOf(f);
      if (mine) ride.body = mine.body;
    };
    const limit = f.ctx.ticks(f.data.number('level_length_s'));
    const riding: Riding = {
      f,
      row,
      fight: () => f.state.boss ?? fail('the fight is over'),
      body: () => bossOf(f) ?? fail('the boss does not stand'),
      step,
      until(holds, what, each) {
        for (let n = 0; n < limit; n++) {
          if (fighting(f)) {
            if (holds()) return;
            each?.();
          }
          step();
          if (n > 0 && !f.state.boss) fail(`the fight ended before: ${what}`);
        }
        fail(`never reached: ${what}`);
      },
      act(make, instead) {
        if (!idle) make();
        else instead?.();
      },
      made(made, what) {
        if (made === idle) fail(idle ? `with the act left out, still: ${what}` : `not so: ${what}`);
      },
      fail,
    };
    act.ride(riding);
    for (let n = 0; n < f.ctx.ticks(AFTER_S) && f.state.boss; n++) step();
    out.push(ride);
  }
  return out;
}
