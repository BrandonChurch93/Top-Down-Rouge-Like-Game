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
// is a blow; where the act is a ride in a short time (up the Roc's cone) he rides it at his own pace, knight_ride_speed_L_s.
// Each holds itself to the act: it throws where the owner's own state does not show the act made, so a ride
// that no longer reaches its act fails here and not as a silent line.
//
// The owners' own state is read through what they export, and through nothing else: the roles' bags by
// runnerOwn, skylordOwn, warlordOwn and the kit by skylordKit; the signatures' by cutoffOwn, clapperOwn and
// bankPlaces, downdraftOwn, forkOwn, breathOwn, crewOwn, cutLooseOwn, and their names BUCK_THE_DOWNDRAFT,
// FROST_BREATH, PLATFORM_CREW.
//
// An act is named by the cue of the plan's sound list it is for; its boss is the body the pairing keys that cue
// to. No number of the game is typed here: BLOW and AFTER_S are the script's own.
//
// `idle` rides the same ride with the act left out (no blow, no charge, nobody felled), for the red control of
// tests/sound/acts.test.ts: what an acted ride says, the idle one does not.
import { boss } from '../../src/sim/boss/index';
import { runnerOwn } from '../../src/sim/boss/runner';
import { cutoffOwn } from '../../src/sim/boss/runner-la2';
import { cutLooseOwn } from '../../src/sim/boss/runner-la5';
import { skylordKit, skylordOwn } from '../../src/sim/boss/skylord';
import { BUCK_THE_DOWNDRAFT, downdraftOwn } from '../../src/sim/boss/skylord-la4';
import { FROST_BREATH, breathOwn } from '../../src/sim/boss/skylord-la5';
import { warlordOwn } from '../../src/sim/boss/warlord';
import { bankPlaces, clapperOwn } from '../../src/sim/boss/warlord-la3';
import { forkOwn } from '../../src/sim/boss/warlord-la4';
import { PLATFORM_CREW, crewOwn } from '../../src/sim/boss/warlord-la5';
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
  /** The act itself: left out by an idle ride. */
  act: (make: () => void) => void;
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
      const pace = r.f.data.number('knight_ride_speed_L_s') / r.f.ctx.ticks(1);
      let ridden = 0;
      r.act(() => {
        for (; beating() && !downdraftOwn(r.fight()).bucked; ridden++) {
          const own = downdraftOwn(r.fight());
          const from = r.f.state.rider.pos;
          const far = away(from, own);
          rideTo(r.f, far <= pace ? { x: own.x, y: own.y } : { x: from.x + ((own.x - from.x) / far) * pace, y: from.y + ((own.y - from.y) / far) * pace });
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
      act(make) {
        if (!idle) make();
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
