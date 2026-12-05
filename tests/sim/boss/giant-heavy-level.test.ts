// THE GIANT HEAVY AGAINST THE RIDER WHO ONLY RIDES AWAY, IN THE RING AS A LEVEL LAYS IT: a READING (the lead's
// order of Dec 4, 2026, 10:00 PM MT, on row O435 and the measure of rule 6 of kit/addenda/011-a-mend-to-010.md: "the same
// rider who only rides away, but INSIDE THE GIANT'S RING as a level ... lays it (the place the fight is really
// fought): loops, Shoves, Slams, places passed, over the fight's own length or 300 s, whichever the level
// gives").
//
// The reading of giant-heavy.test.ts ("READING G4 kiter 300 s") plays the boss's fixture: stubs for the other
// modules, a bare ground, a rider the test moves. This one plays THE REAL LOOP with every real module on each
// level of the data that holds a giant made of the Heavy, seed 1, from one tick before the fight's mark: the
// level's own field, the ring where the frame's law lays it, the knight ridden by the rider module at his own
// speed and held by the ring's wall, his first-ride weapons firing at the giant. The steer is the same law,
// copied mark for mark from giant-heavy.test.ts (`kites`): out to the ring's wall on the side away from the
// giant, then round it. The count is the same, read off the frame's own state (bossOwn) tick by tick.
//
// WHAT IT IS NOT: the knight is the first ride's with no level taken (the clock is set to the mark), kept
// alive by the test; a played knight of that minute is stronger and the fight shorter. No count is typed
// here: the lines are printed (READING G4 kiter IN THE RING ...), and what is held is only that each fight
// was reached, played a loop, and that no loop's last place was counted twice.
import { describe, expect, it } from 'vitest';
import { STEER_GRID, buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { InputBody, LevelId, State, Vec } from '../../../src/sim/index';
import { kitCardNumber, levels } from '../../../src/data/index';
import { bossOwn } from '../../../src/sim/boss/index';
import { AwayRider } from '../integration/bed';

const data = buildData();

/** The span addendum 005 names for its measure (kit/addenda/005-a-giants-loop.md, rule 7; 011-a-mend-to-010.md, rule 6): a length of a test, no number of the game. */
const ADDENDUM_SPAN_S = 300;
/** The place of the added attack in a giant's loop, counted from nothing (ENEMIES-bosses.md l.614: the third attack). */
const SLAM_PLACE = 2;
/**
 * The time limit, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a named number of the test's
 * own, at least 240,000 ms for a test that plays the real loop).
 */
const REAL_LOOP_MS = 600_000;

const g4 = (field: string, name: string): number => kitCardNumber('G4', field, name);

/** Every level that holds a giant made of the Heavy: its id, the fight's place in the level, the body's name. */
const HEAVY_LEVELS: { id: LevelId; fight: number; name: string }[] = [];
for (const land of levels) {
  for (const lv of land.levels) {
    const fight = lv.fights.findIndex((x) => x.giantOf?.[0] === 'Heavy');
    if (fight >= 0) HEAVY_LEVELS.push({ id: `LA${land.number}.${lv.level}` as LevelId, fight, name: lv.fights[fight]!.cardName ?? '' });
  }
}

function unit(x: number, y: number): Vec {
  const l = Math.hypot(x, y);
  return l > 0 ? { x: x / l, y: y / l } : { x: 0, y: 0 };
}

/** He only rides away, at full speed: out to the ring wall on the side away from the giant, then round it (giant-heavy.test.ts, `kites`). */
function kites(state: State, giant: Vec): Vec {
  const n = data.number;
  const ring = state.boss!.ring!;
  const r = state.rider.pos;
  const out = unit(r.x - ring.x, r.y - ring.y);
  if (out.x === 0 && out.y === 0) return unit(r.x - giant.x, r.y - giant.y);
  const stride = n('knight_ride_speed_L_s') / data.stepHz;
  if (Math.hypot(r.x - ring.x, r.y - ring.y) < ring.r - n('rider_body_radius_L') - stride) return out;
  return unit(out.x - out.y, out.y + out.x);
}

const median = (list: number[]): number => {
  const s = [...list].sort((a, b) => a - b);
  return s.length === 0 ? 0 : s[Math.floor(s.length / 2)]!;
};

/** One fight on the real loop: through the warning, then the fight until the giant is gone or the span is over. */
function ride(level: { id: LevelId; fight: number }) {
  const row = data.level(level.id);
  const sim = createSim({ ...firstRideStart(data), level: level.id, firstRun: false }, 1, 'computer', buildModules());
  const state = sim.state;
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < level.fight);
  state.clock.wave = sim.ctx.ticks(row.fights[level.fight]!.atS) - 1;
  const before = new AwayRider(1, 'far');
  const got = {
    reached: false, end: 'the span' as 'the span' | 'the giant killed' | 'the fight over', foughtS: 0, ringL: 0,
    loops: 0, openings: 0, shoves: 0, slams: 0, swapped: 0, passed: 0, rests: 0, hits: 0, hitsOfTheGiant: 0, twice: 0,
    // The far slot (the approach in the added attack's place): its ticks, those on which the Slam's When held
    // before the tick and the slot stood open after it, and the giant's distance from the knight in it.
    slotTicks: 0, idle: 0, slotNearestL: 0, slotMedianL: 0, awayMedianL: 0, awayNearestL: 0,
    // The giant's health when the reading ended, as a share of its whole (what the first ride's weapons took).
    giantHpLeft: 1,
  };
  const ends = new Map<number, string>();
  const end = (loop: number, by: string): void => {
    if (ends.has(loop)) got.twice += 1;
    ends.set(loop, by);
  };
  const span = sim.ctx.ticks(ADDENDUM_SPAN_S);
  const cap = 4 * sim.ctx.ticks(data.number('boss_warning_s')) + span;
  const inSlot: number[] = [];
  const all: number[] = [];
  let was = '';
  let fought = 0;
  let enemyId = -1;
  for (let i = 0; i < cap && fought < span; i += 1) {
    state.rider.hp = state.rider.maxHp;
    const fight = state.boss;
    const body = fight !== null && fight.stage === 'fight' ? state.enemies.find((e) => e.id === fight.enemyId && !e.gone) : undefined;
    if (got.reached && body === undefined) {
      got.end = 'the fight over';
      break;
    }
    let inputs: InputBody[] = before.inputs(state);
    let slot = false;
    let holds = false;
    if (fight !== null && body !== undefined && fight.ring !== null && state.run.overlay === null) {
      if (!got.reached) {
        got.reached = true;
        got.ringL = fight.ring.r;
        enemyId = body.id;
      }
      got.giantHpLeft = body.hp / body.maxHp;
      const way = kites(state, body.pos);
      inputs = [{ type: 'steer', x: Math.round(way.x * STEER_GRID) + 0, y: Math.round(way.y * STEER_GRID) + 0 }];
      const o = bossOwn(fight);
      const away = Math.hypot(state.rider.pos.x - body.pos.x, state.rider.pos.y - body.pos.y);
      slot = o.phase === 'approach' && o.step === SLAM_PLACE;
      holds = away <= g4('When', 'within_L');
      all.push(away);
      if (slot) inSlot.push(away);
    }
    const stepped = sim.step(inputs);
    if (!got.reached) continue;
    fought += 1;
    for (const e of stepped.events) {
      if (e.type === 'riderHit') {
        got.hits += 1;
        if (e.from === enemyId) got.hitsOfTheGiant += 1;
      }
      if (e.type === 'bossKilled') got.end = 'the giant killed';
    }
    if (state.boss === null) continue;
    const o = bossOwn(state.boss);
    if (slot) got.slotTicks += 1;
    if (slot && holds && o.phase === 'approach') got.idle += 1;
    const now = `${o.phase}/${o.attack}/${o.step}/${o.loop}`;
    if (now !== was) {
      if (o.phase === 'tell' && o.attack === 'bulwark') end(o.loop, 'added');
      if (o.phase === 'tell' && o.attack === 'shove' && o.step === SLAM_PLACE) end(o.loop, 'inherited');
      if (o.phase === 'rest' && o.attack === '' && o.step === SLAM_PLACE) end(o.loop, 'rest');
      // A Shove in the loop's last place is the plain attack played for a Slam that left no way out (LR29).
      if (o.phase === 'tell' && o.attack === 'shove' && o.step === SLAM_PLACE) got.swapped += 1;
      else if (o.phase === 'tell' && o.attack === 'shove') got.shoves += 1;
      if (o.phase === 'tell' && o.attack === 'bulwark') got.slams += 1;
      if (o.phase === 'opening' && was.startsWith('approach/')) end(o.loop, 'passed');
      if (o.phase === 'opening' && was.startsWith('approach/')) got.passed += 1;
      if (o.phase === 'opening' && was.startsWith('rest/')) got.rests += 1;
      if (o.phase === 'opening') got.openings += 1;
    }
    was = now;
    got.loops = o.loop;
  }
  got.foughtS = fought / data.stepHz;
  got.slotNearestL = inSlot.length === 0 ? 0 : Math.min(...inSlot);
  got.slotMedianL = median(inSlot);
  got.awayNearestL = all.length === 0 ? 0 : Math.min(...all);
  got.awayMedianL = median(all);
  return got;
}

describe('READING, addendum 011 rule 6: the Giant Heavy against the rider who only rides away, on the real loop in the ring as each level lays it', () => {
  it(`each level of the data with a giant made of the Heavy: its fight's own length or ${ADDENDUM_SPAN_S} s, the loops, Shoves, Slams and places passed`, () => {
    expect(HEAVY_LEVELS.length, 'the data holds a giant made of the Heavy').toBeGreaterThan(0);
    for (const level of HEAVY_LEVELS) {
      const got = ride(level);
      const f3 = (n: number): string => n.toFixed(3);
      console.log(
        `READING G4 kiter IN THE RING, ${level.id} ${level.name} (the real loop, seed 1, the first ride's knight): ${got.foughtS.toFixed(1)} s fought, ended by ${got.end}`
        + `; the ring ${f3(got.ringL)} L, the Slam's When within ${g4('When', 'within_L')} L`
        + `; ${got.loops} loops, ${got.openings} openings, ${got.shoves} Shoves, ${got.slams} Slams, ${got.swapped} Shoves in the Slam's place, ${got.rests} rests there, ${got.passed} places passed`
        + `; ${got.hits} hits on the knight, ${got.hitsOfTheGiant} of them the giant's`
        + `; the giant's health left ${f3(got.giantHpLeft)} of its whole`
        + `; the far slot stood open ${got.slotTicks} ticks, ${got.idle} of them with the When held and nothing started; in it the giant was ${f3(got.slotNearestL)} L from him at the nearest, ${f3(got.slotMedianL)} L at the median`
        + `; over the fight ${f3(got.awayNearestL)} L at the nearest, ${f3(got.awayMedianL)} L at the median`,
      );
      expect(got.reached, `${level.id}: the fight is reached`).toBe(true);
      expect(got.loops + got.openings + got.shoves + got.slams + got.passed, `${level.id}: the giant plays its loop`).toBeGreaterThan(0);
      expect(got.twice, `${level.id}: a loop's last place counted twice`).toBe(0);
    }
  }, REAL_LOOP_MS);
});
