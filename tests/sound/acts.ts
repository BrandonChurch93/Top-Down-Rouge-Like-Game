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
// The owners' own state is read through what they export, and through nothing else: the roles' bags by
// runnerOwn, skylordOwn, warlordOwn and the kit by skylordKit; the signatures' by cutoffOwn, clapperOwn and
// bankPlaces, downdraftOwn, forkOwn, breathOwn, crewOwn, cutLooseOwn, shadowOwn and shadowOf, squareOwn,
// railsOwn, and their names BUCK_THE_DOWNDRAFT, FROST_BREATH, PLATFORM_CREW.
//
// An act is named by the cue of the plan's sound list it is for; its boss is the body the pairing keys that cue
// to. No number of the game is typed here: BLOW, AFTER_S and HALF are the script's own.
//
// `idle` rides the same ride with the act left out (no blow, no charge, nobody felled, no ride round), for the
// red control of tests/sound/acts.test.ts: what an acted ride says, the idle one does not.
import { boss } from '../../src/sim/boss/index';
import { runnerOwn } from '../../src/sim/boss/runner';
import { cutoffOwn } from '../../src/sim/boss/runner-la2';
import { cutLooseOwn } from '../../src/sim/boss/runner-la5';
import { shadowOf, shadowOwn } from '../../src/sim/boss/runner-la7';
import { railsOwn } from '../../src/sim/boss/runner-la8';
import { skylordKit, skylordOwn } from '../../src/sim/boss/skylord';
import { BUCK_THE_DOWNDRAFT, downdraftOwn } from '../../src/sim/boss/skylord-la4';
import { FROST_BREATH, breathOwn } from '../../src/sim/boss/skylord-la5';
import { warlordOwn } from '../../src/sim/boss/warlord';
import { bankPlaces, clapperOwn } from '../../src/sim/boss/warlord-la3';
import { forkOwn } from '../../src/sim/boss/warlord-la4';
import { PLATFORM_CREW, crewOwn } from '../../src/sim/boss/warlord-la5';
import { squareOwn } from '../../src/sim/boss/warlord-la8';
import { KEY_JOIN, pairing } from '../../src/sound/index';
import type { BossFight, Enemy, SimEvent, Vec } from '../../src/sim/index';
import { TEST_WEAPON, at, bossFixture, hit, rideTo, tick, warn } from '../sim/boss/helpers';
import { start } from '../sim/integration/bed';
import type { BossFixture } from '../sim/boss/helpers';
import type { BossRide, BossRow } from './bosses';

/** A blow of an act takes this share of the body's whole health: the script's own. */
const BLOW = 0.01;
/** A ride goes on this long after its act, in seconds, so that what the act brings is said: the script's own. */
const AFTER_S = 5;
/** Half: a place half way into a reach, well inside it. */
const HALF = 0.5;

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
    const f = bossFixture({ level: row.level });
    warn(f, row.fight);
    const ride: BossRide = { ...row, rider: 'acting', end: 'long', act: act.cue, body: '', start: { ...start, level: row.level }, events: f.ctx.events as SimEvent[], fought: 0, killed: false };
    const name = `the acted ride of ${act.cue} (${row.level}, ${row.card}${row.strong ? ', the stronger form' : ''}: ${act.what})`;
    const fail = (what: string): never => {
      throw new Error(`${name}: ${what}`);
    };
    const step = () => {
      tick(f);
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
