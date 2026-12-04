// A lord under a root or a full Chill (O1118; the lead's question of Dec 4, 2026, 7:36 AM MT, after the
// Burrower's throw under a root): his body's `slowMult` is 0, so his stride is 0. On the real loop, for the
// lord of each land and through his three phases, the fight goes on: nothing throws, every place stays a
// number, he walks nowhere, and he still tells.
//
// WHY IT HOLDS (src/sim/boss/lords/frame.ts): the one division by a stride (wayOutOf, the ticks the knight
// needs to come clear of the body) divides by the KNIGHT's plain stride, the data's `knight_ride_speed_L_s`
// over the step rate (numbers.ts, `rideLs`), which no status of anyone enters. The lord's own stride (walk,
// paceHelper) is `walkLs * slowMult`; it multiplies a unit vector whose division is by the distance, and both
// return before it where the distance is none.
//
// THE TEST'S HAND: the lord's `slowMult` is written 0 before every tick (the weapons write it in the game);
// the knight's health is made whole before every tick; a phase is ended by a hit through the boss module's own
// door after LOOPS whole loops. Every number of the game is read by its name; the counts here are the test's.
import { describe, expect, it } from 'vitest';
import { buildData, buildModules, createSim, firstRideStart } from '../../../../src/sim/index';
import type { InputBody, LevelId } from '../../../../src/sim/index';
import { STEER_GRID } from '../../../../src/sim/contract/index';
import { hasLord, isLordFight, lordKit, lordOwn } from '../../../../src/sim/boss/lords/index';
import { AwayRider } from '../../integration/bed';

const data = buildData();
const SEED = 20261203;
/** The whole loops of a phase that are ridden, and the ticks after which a phase that has not made them is a fault. */
const LOOPS = 2;
const PHASE_CAP = 20_000;
/** The limit of one test on the machine's clock (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test that rides the real loop). */
const RIDE_MS = 240_000;

const LANDS: number[] = [];
for (let land = 1; hasLord(land); land++) LANDS.push(land);

type Rider = 'still' | 'at the lord';

interface Rooted { threw: string; notFinite: number; walked: number; tells: number[]; phases: number; ticks: number; overBody: number }

function ride(land: number, rider: Rider): Rooted {
  const id = `LA${land}.10` as LevelId;
  const level = data.level(id);
  const lordAt = level.fights.findIndex((x) => x.row.lord === true);
  const phases = lordKit(data, land).phases;
  const sim = createSim({ ...firstRideStart(data), level: id, firstRun: false }, SEED, 'computer', buildModules());
  const state = sim.state;
  state.fightsDone = level.fights.map((_, i) => i).filter((i) => i < lordAt);
  state.clock.wave = sim.ctx.ticks(level.fights[lordAt]!.atS) - 1;
  const hands = new AwayRider(SEED, 'far');
  const riderR = data.number('rider_body_radius_L');
  const out: Rooted = { threw: '', notFinite: 0, walked: 0, tells: [], phases: 0, ticks: 0, overBody: 0 };
  let last = { step: '', from: -1 };
  let phase = 0;
  let inPhase = 0;
  let loopWas = -1;
  let loops = 0;
  const cap = (phases + 1) * PHASE_CAP;
  for (let i = 0; i < cap && state.run.end === null; i += 1) {
    state.rider.hp = state.rider.maxHp;
    const fight = state.boss;
    const body = fight === null ? undefined : state.enemies.find((e) => e.id === fight.enemyId && !e.gone);
    if (body) body.slowMult = 0;
    let inputs: InputBody[] = [];
    if (state.run.overlay !== null) inputs = hands.inputs(state);
    else if (rider === 'at the lord' && body && fight?.stage === 'fight') {
      const dx = body.pos.x - state.rider.pos.x;
      const dy = body.pos.y - state.rider.pos.y;
      const d = Math.sqrt(dx * dx + dy * dy);
      inputs = [{ type: 'steer', x: d > 0 ? Math.round((dx / d) * STEER_GRID) + 0 : 0, y: d > 0 ? Math.round((dy / d) * STEER_GRID) + 0 : 0 }];
    }
    const before = body ? { x: body.pos.x, y: body.pos.y } : null;
    const stepWas = fight !== null && isLordFight(fight) ? lordOwn(fight).step : '';
    try {
      sim.step(inputs);
    } catch (e) {
      out.threw = `tick ${i}: ${(e as Error).message}`;
      break;
    }
    if (fight === null || !isLordFight(fight) || fight.stage !== 'fight' || !body || before === null) continue;
    const own = lordOwn(fight);
    out.ticks += 1;
    if (![body.pos.x, body.pos.y, state.rider.pos.x, state.rider.pos.y, body.hp].every(Number.isFinite)) out.notFinite += 1;
    for (const h of state.hazards) if (!Object.values(h.shape).every((v) => typeof v !== 'number' || Number.isFinite(v))) out.notFinite += 1;
    // His own gait: the steps in which he may walk at the knight (an approach) or stands (a rest, a recovery),
    // on a tick that began and ended in one (a break's last tick sets him on his stand and ends in a rest).
    const gait = (step: string): boolean => step === 'approach' || step === 'rest' || step === 'recovery';
    if (gait(stepWas) && gait(own.step) && (body.pos.x !== before.x || body.pos.y !== before.y)) out.walked += 1;
    const dx = state.rider.pos.x - body.pos.x;
    const dy = state.rider.pos.y - body.pos.y;
    if (Math.sqrt(dx * dx + dy * dy) < body.radius + riderR) out.overBody += 1;
    if (own.step === 'break' || own.step === 'dying') continue;
    if (own.phase !== phase) {
      phase = own.phase;
      out.phases = Math.max(out.phases, phase);
      out.tells[phase - 1] = 0;
      inPhase = 0;
      loopWas = own.loop;
      loops = 0;
    }
    inPhase += 1;
    if (own.loop !== loopWas) {
      loopWas = own.loop;
      loops += 1;
    }
    if ((own.step !== last.step || own.from !== last.from) && own.step === 'tell') out.tells[phase - 1]! += 1;
    last = { step: own.step, from: own.from };
    if (loops >= LOOPS || inPhase > PHASE_CAP) {
      if (inPhase > PHASE_CAP) out.threw = `phase ${phase} made ${loops} loops in ${PHASE_CAP} ticks`;
      if (phase >= phases || out.threw !== '') break;
      // A shield of a card's own turns every hit away (the Winter Sovereign's F3 while the knight is outside the wall drawn in): the phase is over.
      if (own.shielded) break;
      sim.modules.boss.damage(state, sim.ctx, body, { enemyId: body.id, amount: body.maxHp, weapon: null, crit: false });
    }
  }
  return out;
}

describe('a lord whose stride is 0 (a root, a full Chill): the fight goes on (O1118)', () => {
  for (const land of LANDS) {
    for (const rider of ['still', 'at the lord'] as const) {
      it(`land ${land}, a knight ${rider}: nothing throws, every place is a number, he walks nowhere, he tells in each phase`, () => {
        const r = ride(land, rider);
        console.log(`LORD ROOTED, land ${land}, a knight ${rider} (seed ${SEED}): ${r.ticks} ticks of the fight, phases ${r.phases}, tells by phase ${r.tells.join(', ')}; ticks he moved in an approach, a rest or a recovery ${r.walked}; ticks with the knight over his body ${r.overBody}; places that were no number ${r.notFinite}${r.threw === '' ? '' : `; THREW ${r.threw}`}`);
        expect(r.threw).toBe('');
        expect(r.notFinite).toBe(0);
        expect(r.walked).toBe(0);
        expect(r.phases).toBe(lordKit(data, land).phases);
        for (const tells of r.tells) expect(tells).toBeGreaterThan(0);
      }, RIDE_MS);
    }
  }
});
