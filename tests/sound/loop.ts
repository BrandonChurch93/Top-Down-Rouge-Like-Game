// The rides of a giant on the real loop: every real module, so the land's own rule runs beside the fight.
//
// The rides of tests/sound/bosses.ts and the acted rides of tests/sound/acts.ts are in the fixture of
// tests/sim/boss/helpers.ts: the boss module is the real one and the other modules are stubs. A moment that the
// land's rule brings for its giant (the enemies' module: the mark it lays for the body, the step it begins to the
// copy's place, the copy's threads that fade) is reached by none of them, whatever the knight does: the rule is
// not there. The boss builder holds each such moment on the real loop, in a test of its own
// (tests/sim/boss/giant-rule-tell-real.test.ts, giant-step-key-real.test.ts, giant-copy-fades-real.test.ts); these
// rides are made the way of those tests, so that the sound hears what the fight says there.
//
// PICK (the lead's ruling of Dec 3, 2026, 6:27 PM MT, as the head of tests/sound/acts.ts keeps it, names the
// acted rides "through tests/sim/boss/helpers"; a land's rule is no act of the knight's and is not in that
// fixture): the moments of a land's rule are reached by rides on the real loop, in this file, added to the
// fight's rides in tests/sound/owed.test.ts.
// PICK (no line of the plan says which fights a land's rule reaches): every fight of the data whose role is
// `giant` is ridden so, by its role and by no name, once by a rider who stands and once by the bed's rider who
// keeps away (tests/sim/integration/bed.ts, AwayRider 'far': the rider with whom a rule begins its steps).
// PICK: a ride keeps the events that carry the fight's body's id, and no other: what another body says on the
// real loop is not this boss's, and the lists of tests/sound/owed.test.ts are a boss's own.
//
// No number of the game is typed here. LOOP_S, LOOP_SEED and the knight's health set full before each tick (he is
// not felled inside the played time, as in the boss builder's tests on the real loop) are the script's own.
import { buildModules, createSim } from '../../src/sim/index';
import type { InputBody, SimEvent, State } from '../../src/sim/index';
import { AwayRider, data, start } from '../sim/integration/bed';
import type { BossRide, BossRow } from './bosses';
import { rideBegun } from './read';

/** The seconds of the fight that are played, and the seed: the script's own. */
const LOOP_S = 90;
const LOOP_SEED = 1;

/** The role of a fight that is no card of the six roles (tests/sound/bosses.ts, middleBosses). */
const GIANT = 'giant';

/** The riders of the real loop: one who stands, one who keeps away. */
export const LOOP_RIDERS = ['standing', 'keeping away'] as const;
export type LoopRider = (typeof LOOP_RIDERS)[number];

const STAND: InputBody[] = [{ type: 'steer', x: 0, y: 0 }];

/** One ride of one fight on the real loop, from one tick before its mark, LOOP_S of the fight. */
function loopRide(row: BossRow, rider: LoopRider): BossRide {
  rideBegun();
  const level = data.level(row.level);
  const begun = { ...start, level: row.level, firstRun: false };
  const sim = createSim(begun, LOOP_SEED, 'computer', buildModules());
  const state: State = sim.state;
  const at = sim.ctx.ticks(level.fights[row.fight]!.atS);
  state.fightsDone = level.fights.map((_, i) => i).filter((i) => i < row.fight);
  state.clock.wave = at - 1;
  const away = new AwayRider(LOOP_SEED, 'far');
  const out: BossRide = { ...row, rider, end: 'long', body: '', start: begun, events: [], fought: 0, killed: false };
  const all: SimEvent[] = [];
  let id: number | null = null;
  const cap = sim.ctx.ticks(LOOP_S);
  for (let i = 0; i < 2 * cap + at && out.fought < cap; i += 1) {
    state.rider.hp = state.rider.maxHp;
    all.push(...sim.step(rider === 'standing' ? STAND : away.inputs(state)).events);
    const fight = state.boss;
    // The level's next fight has begun (this one ended inside the played time): what follows is not this row's.
    if (fight !== null && fight.fight !== row.fight) break;
    const body = fight !== null && fight.stage === 'fight' ? state.enemies.find((e) => e.id === fight.enemyId && !e.gone) : undefined;
    if (!body) continue;
    // One fight has one body: an id that changed inside it would drop the earlier body's events unseen, so it is said.
    if (id !== null && id !== body.id) throw new Error(`${row.card}: the fight's body changed its id inside a ride on the real loop`);
    id = body.id;
    out.body = body.body;
    out.fought += 1;
  }
  for (const event of all) {
    if (event.type === 'bossKilled') out.killed = true;
    if (id !== null && 'id' in event && event.id === id) out.events.push(event);
  }
  return out;
}

/** The rides of one fight on the real loop: none for a card of the six roles, one for each rider for a giant. */
export function loopRides(row: BossRow): BossRide[] {
  return row.role === GIANT ? LOOP_RIDERS.map((rider) => loopRide(row, rider)) : [];
}
