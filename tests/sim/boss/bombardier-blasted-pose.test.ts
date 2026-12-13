// THE WORD OF THE BOMBARDIER'S OWN BLAST REACHES THE FIGHT ON THE REAL LOOP (the keeper's row O1558).
//
// The plan, game-plan/ENEMIES-bosses.md l.362: "Its blasts hurt its own side ...: a blast of its own that
// catches it takes a share of its health and it is stunned for 1.5 s, open." The giants' painter painted that
// stun in four keys of its own and found no state of the game that shows them (his line in
// src/world/bodies/big/badger.ts: "A `beat` of his is the singed paw of Hold Still OR the stun of a blast of
// his own ... The self-blast's four keys ... play under a word of their own (`blasted` ...), which no item
// says today"). The door stood (BossFight.pose, written by the frame from the role's LoopOwn.pose; the
// contract builder's line of Dec 11, 2026, 7:30 AM MT: "the word is yours to write"); the Bombardier wrote
// no pose, so through that stun the fight said `beat` and a player saw the singed paw of Hold Still.
//
// The role alone is held in tests/sim/boss/bombardier.test.ts (the describe of this row). Here the same is
// asked of the real loop with every real module, on the first fight of a plain Bombardier of the first
// land that has one: on every tick of the fight the fight's pose is `blasted` exactly while the stand of
// its own blast stands, and the role's phase on every other tick, the beat of its land's signature among
// them. The count before the cure (STATED, a probe of Dec 11, 2026, never committed, over the stored rides
// of this tree): four of the eight stored rides of a level with a Bombardier held 8 such stands, 720 steps,
// and the fight's pose read `beat` on every one of them.
//
// The rider is the measure's hand, no player's: he rides the warning as the bed's kiter does, and in the
// fight he rides at the Bombardier and round it, against its body, so that a keg thrown at him bursts on
// it. When the stuns asked were seen he stands still against it instead, which in this land earns its
// signature (Hold Still, game-plan/boss-cards/LA1-borderland-keep.md l.94: it loses him and shakes its
// singed paw, open): a stand that is no stun of its own blast, through which the fight says the phase as
// before. His health and the Bombardier's are filled on every tick, so that the fight is ridden until the
// stands asked were seen. No number of the game is typed: every one is read by its name from the data; the count of
// stands asked is the test's own.
//
// SINCE THE ROW O3560 (kit/REQUESTS.md R163): where the standing rider is lost at a LATER throw of a Keg Lob,
// the Badger hunts for him until the keg drops, and through that hunt the bag's pose is `lost` (the land's
// word, bombardier-la1.ts) and the fight's pose with it; the phase is the pose on every tick outside the
// stun of its own blast AND outside the hunt. The body's act ends, on every tick, on the bag's own end of
// its pose where it says one (role.ts, LoopOwn.poseUntil) and on the phase's end else: the frame's line of
// showFight, asked here of the real loop. Whether the ride meets a hunt is the ride's, and is printed; the
// hunt itself is held tick by tick in tests/sim/boss/bombardier-la1-lost-pose.test.ts.
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMITS of this file, in milliseconds, named numbers of its own (the lead's rule 1 of Dec 4, 2026,
// 1:22 AM MT: at least 240,000 for a test that rides the real loop; none stands on vitest's own 5,000).
const FILE_MS = 60_000;
const REAL_RIDE_MS = 300_000;
vi.setConfig({ testTimeout: FILE_MS });
import { STEER_GRID, buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { State } from '../../../src/sim/index';
import { bossOwn } from '../../../src/sim/boss/index';
import { BOMBARDIER_KEY, bombardierOwn } from '../../../src/sim/boss/bombardier';
import { holdStillKept } from '../../../src/sim/boss/bombardier-la1';
import { fightOf } from './role-helpers';
import { EveryTickRider } from '../integration/bed';
import type { BedRider } from '../integration/bed';

const data = buildData();
/** The word of the stand of its own blast (bombardier.ts, selfBlast): a word, no number of the game. */
const BLASTED = 'blasted';
/** The word of the hunt of Hold Still (bombardier-la1.ts, LOST): a word, no number of the game. */
const LOST = 'lost';
/** The measure's own choices, no numbers of the game: the stands asked of the ride, and its seed. */
const ASKED = 3;
const SEED = 20261211;
const RIDER_R = data.number('rider_body_radius_L');
const RIDE_LS = data.number('knight_ride_speed_L_s');

/**
 * The rider: the bed's kiter outside the fight. In it he rides at the Bombardier and then round it, against
 * its body; told to stand (`still`), he stands still where he is once he is against it.
 */
class AtIt implements BedRider {
  private readonly kiter: EveryTickRider;
  still = false;

  constructor(seed: number) {
    this.kiter = new EveryTickRider(seed);
  }

  inputs(state: State): ReturnType<BedRider['inputs']> {
    const fight = state.boss;
    const body = fight !== null && fight.stage === 'fight' ? state.enemies.find((e) => e.id === fight.enemyId && !e.gone) : undefined;
    if (state.run.overlay !== null || fight === null || fight.ring === null || body === undefined) return this.kiter.inputs(state);
    const me = state.rider.pos;
    const dx = body.pos.x - me.x;
    const dy = body.pos.y - me.y;
    const d = Math.sqrt(dx * dx + dy * dy);
    const near = !(d - body.radius - RIDER_R > RIDE_LS / data.stepHz);
    if (!(d > 0) || (near && this.still)) return [{ type: 'steer', x: 0, y: 0 }];
    // Farther than a stride of his from where the two bodies touch he rides at it; nearer, round it.
    const way = near ? { x: -dy / d, y: dx / d } : { x: dx / d, y: dy / d };
    return [{ type: 'steer', x: Math.round(way.x * STEER_GRID) + 0, y: Math.round(way.y * STEER_GRID) + 0 }];
  }
}

describe('the word of the Bombardier\'s own blast on the real loop (O1558; ENEMIES-bosses.md l.362)', () => {
  it(`a ride of the real loop, the first plain Bombardier of the data, a rider who rides round it against its body until ${ASKED} stuns of its own blast were seen and then stands still there until its land's signature stood once: the fight's pose is the stun's own word on every tick of such a stun, the land's word of its hunt on every tick of a hunt (O3560), and the role's phase on every other, the stand of its land's signature among them; the body's act ends with the pose where the bag says its end`, () => {
    const level = fightOf('Bombardier', false);
    const row = data.level(level.level);
    const sim = createSim({ ...firstRideStart(data), level: level.level, firstRun: false }, SEED, 'computer', buildModules());
    const state = sim.state;
    state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < level.fight);
    state.clock.wave = sim.ctx.ticks(row.fights[level.fight]!.atS) - 1;
    const rider = new AtIt(SEED);
    // As long as the level is, and the warning before: a limit of the test, no number of the game.
    const cap = 2 * sim.ctx.ticks(data.number('boss_warning_s')) + sim.ctx.ticks(row.lengthS);
    const seen = { ticks: 0, stands: 0, said: 0, beats: 0, shares: 0, hunts: 0, ends: 0 };
    const wrong: string[] = [];
    let was = false;
    let began = false;
    let beat = false;
    for (let i = 0; i < cap && state.run.end === null && (seen.stands < ASKED || was || seen.beats === 0 || beat); i += 1) {
      state.rider.hp = state.rider.maxHp;
      const before = state.boss;
      const bodyBefore = before !== null && before.stage === 'fight' ? state.enemies.find((e) => e.id === before.enemyId && !e.gone) : undefined;
      if (bodyBefore !== undefined) bodyBefore.hp = bodyBefore.maxHp;
      sim.step(rider.inputs(state));
      const fight = state.boss;
      if (fight === null) {
        if (began) break;
        continue;
      }
      began = true;
      // The frame's own phases before the role's (its walk in) say the frame's words: not asked of here.
      if (fight.stage !== 'fight' || fight.own[BOMBARDIER_KEY] === undefined || bossOwn(fight).phase !== 'role') continue;
      const own = bombardierOwn(fight);
      const now = own.phase === 'beat' && own.inter !== null && own.inter.next === BLASTED;
      seen.ticks += 1;
      seen.shares = Math.max(seen.shares, own.blasted);
      if (now) seen.said += 1;
      if (now && !was) seen.stands += 1;
      beat = own.phase === 'beat' && !now;
      if (beat) seen.beats += 1;
      was = now;
      rider.still = seen.stands >= ASKED && !was;
      // The hunt of Hold Still: he has lost the rider and the Keg Lob's tell or strike still runs.
      const hunt = !now && (own.phase === 'tell' || own.phase === 'strike') && (holdStillKept(fight)?.lost ?? -1) >= 0;
      if (hunt) seen.hunts += 1;
      const want = now ? BLASTED : hunt ? LOST : own.phase;
      if (fight.pose !== want && wrong.length < 4) wrong.push(`tick ${state.clock.tick}: the fight's pose is "${String(fight.pose)}" and the role's phase "${own.phase}"${now ? ', in the stand of its own blast' : ''}: "${want}" is owed`);
      if ((own.pose ?? null) !== (now ? BLASTED : hunt ? LOST : null) && wrong.length < 4) wrong.push(`tick ${state.clock.tick}: the bag's pose is ${JSON.stringify(own.pose ?? null)} ${now ? 'in the stand of its own blast' : hunt ? 'in the hunt' : 'outside both'}`);
      // The body's act ends on the pose's end where the bag says one, else on the phase's (showFight).
      const end = own.pose !== undefined && own.poseUntil !== undefined ? own.poseUntil : own.until;
      if (own.pose !== undefined && own.poseUntil !== undefined && own.poseUntil !== own.until) seen.ends += 1;
      const act = state.enemies.find((e) => e.id === fight.enemyId && !e.gone)?.act;
      if (act !== undefined && act.until !== end && wrong.length < 4) wrong.push(`tick ${state.clock.tick}: the body's act ends at ${act.until}; the bag's pose "${String(own.pose)}" ends at ${String(own.poseUntil)} and its phase "${own.phase}" at ${own.until}: ${end} is owed`);
    }
    console.log(`THE WORD OF ITS OWN BLAST, the real loop (${level.level}, fight ${level.fight}, seed ${SEED}): ${seen.ticks} ticks of the fight, ${seen.shares} blasts of its own caught it, ${seen.stands} stuns of them, ${seen.said} ticks; ${seen.beats} ticks of another beat; ${seen.hunts} ticks of a hunt of Hold Still, ${seen.ends} of them with an end of its own; wrong ${wrong.length}`);
    expect(wrong).toEqual([]);
    // The ride met what it asks of.
    expect(seen.stands).toBe(ASKED);
    expect(seen.said).toBeGreaterThan(0);
    // And a stand that is no stun of its own blast, which says the phase.
    expect(seen.beats).toBeGreaterThan(0);
    // And a hunt of Hold Still whose end is another tick than its phase's (the row O3560; asked by floor
    // reader 9 on Dec 13, 2026, 2:44 AM MT: the ticks of a hunt were printed and nothing was asked of their
    // count): met, or the lines of the act's end above ask nothing of a pose with an end of its own.
    expect(seen.hunts).toBeGreaterThan(0);
    expect(seen.ends).toBeGreaterThan(0);
  }, REAL_RIDE_MS);
});
