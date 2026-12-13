// LAND 3, ONE STRETCH OF OPEN SAYS `bossOpen` TRUE ONCE AND FALSE ONCE, ON THE REAL LOOP: EVERY FIGHT OF THE
// FIVE ROLES OF THE SECOND HAND IN THE BLIGHTED MIRE (the team of Land 3; the lead's ld3p of Dec 10, 2026,
// 1:08 AM MT: "Go on by your own picks: the doubles of bossOpen in the Bombardier and the Runner of land 3").
// THE RULE (the lead's en20 of Dec 9, 2026, 7:35 PM MT; the keeper's row O2473): "one bossOpen true at the
// start of a stretch of open and one false at its end, none between while state.boss.open stays true". The
// sound asks a boss's open cue at each true (src/sound/signals.ts, READ), so a stretch that says true twice
// plays its cue twice.
// WHY IT IS ASKED HERE: the fault was found in two shapes that both stand in this land (the Bombardier's
// stand whose opening ends where the loop's own begins, in its stronger form; the Runner's opening after an
// opening, in both forms), and its cure (src/sim/boss/role.ts, `setOpen` and `stamped`) was held on the roles'
// fixture alone (tests/sim/boss/open-stretch-roles.test.ts), whose record says: "The real loop's rides of
// these fights were not ridden for it by me." These are those rides.
// THE RIDES (the way of tests/sim/boss/warlord-trail-grounds.test.ts, hold 10): createSim with every real
// module, each level of the land that holds a fight of the role, from one tick before the fight's mark, the
// fights before it said done; the knight carries no weapon and his health is made whole before every step
// (the test's hand, so that the fight lasts), until the fight ends or the span is ridden. Two knights ride
// each fight, by real inputs alone: one who never steers, and one who steers at the boss on every tick (the
// Runner's opening after an opening is earned by a knight beside him).
// THE CLAUSES, on the events the loop's own step reports (StepReport.events) for the fight ridden:
//   1. no tick carries two `bossOpen`;
//   2. they alternate, the first true;
//   3. on a tick that carries one, it says what the fight's `open` is as the tick ends.
// And, that the reading is not an empty one: every role said `bossOpen` true on some ride of the land.
// NOT HELD HERE: the giants, the Breaker and the lord of the land. Their stretches are the frame's own (the
// boss builder's tests/sim/boss/open-stretch.test.ts and his cure in src/sim/boss/index.ts).
// No number of the game is typed: the land, its levels, the fights, their marks and the warning's length are
// the data's; the span and the seed are the test's own.
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { STEER_GRID, buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { InputBody, LevelId } from '../../../src/sim/index';
import type { RoleName } from '../../../src/sim/boss/role';
import { LAND_CODE, land } from './ride';

/** The time limit of a test of this file, which rides the real loop: its own named number (rule 1). */
const REAL_LOOP_MS = 480_000;
const NONE = 0;
const ONE = 1;
/** The test's own: the seed of its rides, the seconds of a fight it rides, the warnings it waits for one. */
const SEED = 20261210;
const SPAN_S = 90;
const WARNINGS = 4;

/** The five roles of the second hand, in the order of the kit. */
const ROLES: readonly RoleName[] = ['Skylord', 'Warlord', 'Bombardier', 'Marksman', 'Runner'];
/** The two knights. */
const KNIGHTS = ['who never steers', 'who steers at him'] as const;
type Knight = (typeof KNIGHTS)[number];

interface Ride {
  /** The level and the fight's place in it, and who rode. */
  where: string;
  /** The ticks of the fight ridden. */
  fought: number;
  /** Each `bossOpen` of the fight: its tick and its word. */
  said: { tick: number; open: boolean }[];
  /** What the clauses found amiss. */
  faults: string[];
}

function ride(level: number, place: number, knight: Knight): Ride {
  const id = `${LAND_CODE}.${level}` as LevelId;
  const data = buildData();
  const row = data.level(id);
  const modules = buildModules();
  const sim = createSim({ ...firstRideStart(data), level: id, firstRun: false }, SEED, 'computer', modules);
  const { state, ctx } = sim;
  state.build.weapons = [];
  modules.weapons.rebuild(state, ctx);
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < place);
  state.clock.wave = ctx.ticks(row.fights[place]!.atS) - ONE;
  const span = ctx.ticks(SPAN_S);
  const cap = WARNINGS * ctx.ticks(data.number('boss_warning_s')) + span;
  const out: Ride = { where: `${id}, fight ${place + ONE}, the knight ${knight}`, fought: NONE, said: [], faults: [] };
  for (let i = NONE; i < cap && out.fought < span; i += ONE) {
    state.rider.hp = state.rider.maxHp;
    const before = state.boss;
    const body = before !== null && before.stage === 'fight' ? state.enemies.find((e) => e.id === before.enemyId && !e.gone) : undefined;
    let inputs: InputBody[] = [];
    if (knight === 'who steers at him' && body !== undefined) {
      const dx = body.pos.x - state.rider.pos.x;
      const dy = body.pos.y - state.rider.pos.y;
      const far = hypot(dx, dy);
      // The tilt is told on the grid of the file format (STEER_GRID), whole numbers; `+ 0` leaves no minus nought.
      inputs = [far > NONE ? { type: 'steer', x: Math.round((dx / far) * STEER_GRID) + NONE, y: Math.round((dy / far) * STEER_GRID) + NONE } : { type: 'steer', x: NONE, y: NONE }];
    }
    const report = sim.step(inputs);
    const now = state.clock.tick;
    const fight = state.boss;
    const told = report.events.filter((e) => e.type === 'bossOpen' && e.fight === place);
    if (told.length > ONE) out.faults.push(`tick ${now}: ${told.length} of bossOpen (${told.map((e) => (e.type === 'bossOpen' ? e.open : '')).join(', ')})`);
    for (const e of told) {
      if (e.type !== 'bossOpen') continue;
      const last = out.said[out.said.length - ONE];
      if (last === undefined ? !e.open : last.open === e.open) out.faults.push(`tick ${now}: bossOpen ${e.open} after ${last === undefined ? 'none' : `${last.open} of tick ${last.tick}`}`);
      out.said.push({ tick: now, open: e.open });
      if (fight !== null && fight.fight === place && fight.open !== e.open) out.faults.push(`tick ${now}: bossOpen ${e.open} said and the fight's open is ${fight.open}`);
    }
    if (fight === null || fight.fight !== place || fight.stage !== 'fight') {
      if (out.fought > NONE) break;
      continue;
    }
    out.fought += ONE;
  }
  return out;
}

describe(`${LAND_CODE}, one stretch of open on the real loop: the fights of the five roles (the lead's en20; row O2473)`, () => {
  for (const role of ROLES) {
    it(`${role}: in every fight of the land, ridden by a knight who never steers and by one who steers at him, no tick carries two bossOpen, they alternate from true, and each says what the fight's open is`, () => {
      const rides: Ride[] = [];
      for (const lv of land.levels) {
        lv.fights.forEach((fight, place) => {
          if (fight.role !== role) return;
          for (const knight of KNIGHTS) rides.push(ride(lv.level, place, knight));
        });
      }
      const opened = rides.filter((r) => r.said.some((s) => s.open)).length;
      const said = rides.reduce((n, r) => n + r.said.length, NONE);
      const fought = rides.reduce((n, r) => n + r.fought, NONE);
      const faults = rides.flatMap((r) => r.faults.map((f) => `${r.where}: ${f}`));
      console.log(`  ${LAND_CODE}, ${role}: ${rides.length} rides, ${fought} ticks of fight, ${said} of bossOpen, ${opened} rides that opened, ${faults.length} faults`);
      expect(rides.length).toBeGreaterThan(NONE);
      for (const r of rides) expect(r.fought, r.where).toBeGreaterThan(NONE);
      expect(faults).toEqual([]);
      expect(opened, `${role}: no ride of the land said bossOpen true`).toBeGreaterThan(NONE);
    }, REAL_LOOP_MS);
  }
});
