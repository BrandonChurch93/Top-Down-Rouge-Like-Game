// THE FOX'S LEAN ON THE RIDE FOR THE UPPER GATE (row O2633 of work/OWED.md: "on LA1.6 the Runner rides up
// through the upper gate with the boar's head turned down"; a MEASURE first, and this test for the one part of
// it a test can hold). The test alone: no file of src and no other file is moved by it.
//
// WHAT TURNS HIM, READ: nothing of the rules. The Runner tells no way (src/sim/boss/runner.ts writes no
// Enemy.facing), the scene hands his body a SIDE alone, 1 or -1, by the way he moves (src/scenes/level/
// bodies.ts, the rule "the direction it moves in", under the dead zone and the hold), and the big bodies'
// painter lays the boar's key mirrored by that side and turned by ONE angle: `rot = pose.tilt * item.facing`
// (src/world/bodies/big/painter.ts), where the Fox's riding pose says `tilt: m.tiltRad * BIG_SHARES.walkLean`
// (src/world/bodies/big/fox.ts, `riding`, its PICK: "the lean of a body that goes where it looks, as a walk
// leans"). The rest of the look is the picture's own: the boar's eight keys are painted facing right in a
// three-quarter view (game-plan/boss-cards/LA1-borderland-keep.md l.13 and l.159), and no test holds a picture.
//
// THE PLAN'S LINE this test binds the lean to (game-plan/ENEMIES-behaviours.md l.618): "Mirror the body for
// left ... A code tilt of up to `enemy_facing_tilt_deg` 8 degrees into travel can sell direction but never
// change the hurt shape."
// THE READING, MARKED, and the owner's or the lead's to rule on: "into travel" is read here as a turn of the
// picture's head TOWARD the way the body goes, so that where he rides up the screen the head is not turned
// down it. The other reading (a lean to the side he faces, whatever he climbs: the code's today) keeps this
// test red for ever; if that reading is ruled, this file is to be dropped, not cured.
//
// WHAT IS HELD: on every level of the Fox's land with a plain Runner, ridden on the real loop with every real
// module from one tick before his fight, the knight kept in one half of the ring so that the other half's gate
// unbars: on every step of his ride for the gate on which the painter lays the boar's key with a lean and he
// moves up or down the screen, the lean does not turn the key's head away from the way he goes. The rides for
// the lower gate are held to the same rule and are counted beside the upper gate's. A key laid with no lean
// is no fault: a cure that lays none on the way up is MET with none judged, and the line says so.
// THE TEST'S HAND, and nothing else: the knight's health and the Runner's are filled before each tick (he
// must live to his escape), and the knight is steered up or down while he stands out of his half. The share
// of the ring's radius that names the half is the test's own; no number of the game is typed.
// NOT HELD: the stronger form (not painted, fox.ts); the first key's hold and the last key (no lean); the
// picture itself; the side the scene hands (the scene's own tests).
import { describe, expect, it } from 'vitest';
import { levels } from '../../../../src/data/index';
import { headOff } from '../../../../src/sim/boss/runner-la1';
import { runnerOwn } from '../../../../src/sim/boss/runner';
import { STEER_GRID, ticksOf } from '../../../../src/sim/contract/index';
import type { InputBody, LevelId, State } from '../../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../../src/sim/index';
import type { WorldItem, WorldSink } from '../../../../src/contracts/world';
import { SceneModel } from '../../../../src/scenes/level/model';
import { FOX_PART, foxBody, saddlesOf } from '../../../../src/world/bodies/big/fox';
import { bigPainter } from '../../../../src/world/bodies/big/painter';
import type { FrameBook } from '../../../../src/world/bodies/regular';
import { BED_SEEDS, EveryTickRider, data, start } from '../../../sim/integration/bed';
import { copy } from '../../../scenes/level/run';

/** This file's own time limit, in milliseconds: it rides the real loop to the Runner's escape, a few times. */
const FOX_LEAN_MS = 240_000;
/** The share of the ring's radius from its middle beyond which the knight is left to ride as he will (the test's own). */
const HALF_SHARE = 1 / 2;
/** How many faults a red line shows of all it found (the test's own). */
const SHOWN = 4;
const DEG = 180 / Math.PI;

/** The levels of the Fox's land that hold a plain Runner, and the place of his fight among each one's fights. */
const FOX_LAND = headOff().land;
const RIDES: { level: LevelId; fight: number }[] = [];
for (const land of levels) {
  if (land.number !== FOX_LAND) continue;
  for (const lv of land.levels) {
    const at = lv.fights.findIndex((x) => x.role === 'Runner' && !x.strongerForm);
    if (at >= 0) RIDES.push({ level: `LA${land.number}.${lv.level}` as LevelId, fight: at });
  }
}

/** A frame of no sheet: the painter asks a frame's size and anchor alone, and the lean is judged by neither. */
const frames: FrameBook = () => ({ wL: 1, hL: 1, ax: 1 / 2, ay: 1 });
/** The boar's keys of the gallop, as the part names them. */
const BOAR = `${FOX_PART}/${saddlesOf(FOX_PART).mount}-`;

interface Step { tick: number; way: number; side: number; rot: number }
interface Ride { name: string; gate: 'upper' | 'lower' | null; steps: number; galloped: number; leaned: Step[] }

/** One ride to the Runner's escape, the knight kept in the half `keep` of the ring (1: the lower, -1: the upper). */
function rideOut(where: { level: LevelId; fight: number }, seed: number, keep: 1 | -1): Ride {
  const row = data.level(where.level);
  const sim = createSim({ ...start, level: where.level, firstRun: false }, seed, 'computer', buildModules());
  const state: State = sim.state;
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < where.fight);
  state.clock.wave = ticksOf(row.fights[where.fight]!.atS) - 1;
  const rider = new EveryTickRider(seed);
  const model = new SceneModel();
  const painter = bigPainter(foxBody(), frames);
  const cap = 2 * ticksOf(row.lengthS);
  const out: Ride = { name: `${where.level}, seed ${seed}, the knight kept ${keep > 0 ? 'low' : 'high'}`, gate: null, steps: 0, galloped: 0, leaned: [] };
  let last = -1;
  let rode = false;
  for (let steps = 0; state.run.end === null && steps < cap; steps += 1) {
    state.rider.hp = state.rider.maxHp;
    const before = state.boss;
    let inputs: InputBody[] = rider.inputs(state);
    if (before !== null) {
      const body = state.enemies.find((e) => e.id === before.enemyId);
      if (body) body.hp = body.maxHp;
      const ring = before.ring;
      const steers = inputs.length === 1 && inputs[0]!.type === 'steer';
      if (ring && steers && (state.rider.pos.y - ring.y) * keep < ring.r * HALF_SHARE) inputs = [{ type: 'steer', x: 0, y: keep * STEER_GRID }];
    }
    const events = sim.step(inputs).events;
    model.tick(state, events);
    if (state.clock.tick === last) continue;
    last = state.clock.tick;
    const fight = state.boss;
    if (fight === null) { if (rode) break; continue; }
    const own = runnerOwn(fight);
    if (own === undefined || own.phase !== 'gate' || !own.gate || !fight.ring) { if (rode) break; continue; }
    rode = true;
    out.gate = own.gate.y < fight.ring.y ? 'upper' : 'lower';
    out.steps += 1;
    const body = state.enemies.find((e) => e.id === fight.enemyId);
    const item = copy(model.list(state, 1)).find((o) => o.kind === 'enemy' && o.id === fight.enemyId);
    if (!body || !item) continue;
    // The real painter on the scene's own item at this tick's last moment; what it lays is kept.
    const laid: { frame: string; sx: number; rot: number }[] = [];
    const sink: WorldSink = { now: state.clock.tick, add: () => undefined, picture: (frame, _x, _y, sx, _sy, rot) => { laid.push({ frame, sx, rot }); } };
    painter(item as unknown as WorldItem, sink);
    const boar = laid.find((one) => one.frame.startsWith(BOAR));
    if (boar === undefined) continue;
    out.galloped += 1;
    if (boar.rot === 0 || body.vel.y === 0) continue;
    out.leaned.push({ tick: state.clock.tick, way: Math.atan2(body.vel.y, body.vel.x) * DEG, side: Math.sign(boar.sx), rot: boar.rot * DEG });
  }
  return out;
}

/**
 * A lean that turns the key's head away from the way the body goes. The key looks to the side `side` (the
 * sign of the width it is laid at: the sink mirrors a negative width about the anchor); a turn above 0 carries
 * what lies to the right of the anchor down the screen (src/contracts/world.ts: "0 to the right, a quarter turn
 * down the screen"), so `rot * side` above 0 is a head turned down the screen, below 0 up it; and the body
 * goes down the screen where the way's angle is above 0, up it where below.
 */
const away = (s: Step): boolean => s.rot * s.side * s.way < 0;

describe('O2633: the Fox\'s lean on his ride for a gate turns the boar\'s head toward the way he rides (game-plan/ENEMIES-behaviours.md l.618, "a code tilt ... into travel can sell direction")', () => {
  const rides: Ride[] = [];
  const all = (): Ride[] => {
    if (rides.length === 0) for (const where of RIDES) for (const seed of BED_SEEDS) for (const keep of [1, -1] as const) rides.push(rideOut(where, seed, keep));
    return rides;
  };

  it('the rides reach both gates: with the knight kept low the upper gate unbars, kept high the lower, and the boar\'s key of the gallop is laid on steps of each', () => {
    const got = all();
    expect(RIDES.length, 'the Fox\'s land holds a plain Runner').toBeGreaterThan(0);
    for (const gate of ['upper', 'lower'] as const) {
      const of = got.filter((r) => r.gate === gate);
      const galloped = of.reduce((n, r) => n + r.galloped, 0);
      console.log(`fox-lean: ${of.length} of ${got.length} rides for the ${gate} gate, ${of.reduce((n, r) => n + r.steps, 0)} steps, ${galloped} with the boar's key of the gallop laid, ${of.reduce((n, r) => n + r.leaned.length, 0)} of them leaning`);
      expect(of.length, `a ride for the ${gate} gate`).toBeGreaterThan(0);
      expect(galloped, `steps of a ride for the ${gate} gate with the boar's key of the gallop laid`).toBeGreaterThan(0);
    }
    expect(got.filter((r) => r.gate === null).map((r) => r.name), 'every ride reached the escape').toEqual([]);
  }, FOX_LEAN_MS);

  for (const gate of ['upper', 'lower'] as const) {
    it(`on the rides for the ${gate} gate: on no step is the boar's head turned away from the way he rides`, () => {
      const of = all().filter((r) => r.gate === gate);
      const faults: string[] = [];
      let judged = 0;
      let wrong = 0;
      for (const r of of) {
        const bad = r.leaned.filter(away);
        judged += r.leaned.length;
        wrong += bad.length;
        const ways = bad.map((s) => s.way);
        if (bad.length > 0) faults.push(`${r.name}: ${bad.length} of ${r.leaned.length} leaning steps (he rides at ${Math.min(...ways).toFixed(1)} to ${Math.max(...ways).toFixed(1)} deg, 0 to the right and below 0 up the screen; the head is turned ${Math.abs(bad[0]!.rot).toFixed(1)} deg ${bad[0]!.rot * bad[0]!.side > 0 ? 'down' : 'up'} it, first at tick ${bad[0]!.tick})`);
      }
      console.log(`fox-lean: the ${gate} gate: ${wrong === 0 ? 'MET' : 'NOT MET'}: ${judged} leaning steps of ${of.length} rides judged, ${wrong} with the head turned away from the way he rides`);
      for (const line of faults) console.log(`fox-lean: FAULT ${line}`);
      expect(wrong, `${wrong} of ${judged} leaning steps: ${faults.slice(0, SHOWN).join(' | ')}`).toBe(0);
    }, FOX_LEAN_MS);
  }
});
