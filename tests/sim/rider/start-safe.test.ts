// ADDENDUM 042 (kit/addenda/042-no-hurt-before-the-first-steer.md, its eight rules; before it was written,
// the lead's order of Dec 6, 2026, 8:36 AM MT, in his words): "AT A LEVEL'S START THE KNIGHT
// TAKES NO HURT UNTIL HE FIRST STEERS, OR UNTIL teach_ride_caption_s (5.0 s, the datum that stands; no number
// is added or moved) IS OUT, WHICHEVER IS FIRST." The edges as he ruled them:
//  (1) "'steers' is the first step of the game's clock on which the ride's input carries a move that is not
//      zero, by any way of playing";
//  (2) "it holds in every level, once, from the level's first step; a rise after a fall or a return from a
//      pause starts no new one";
//  (3) "'no hurt' is no loss of health and no status laid on him; a foe's touch still pushes as today and its
//      strike still plays and spends its cooldown";
//  (4) "nothing is shown for it (no aura, no word)";
//  (5) "it must be undone by one line (one flag read in one place)".
// The addendum's rules say the same and more: rule 2, "not after a hand or a chest (which keep their own
// `overlay_safety_s`). A level begun anew ... is a new level and has its window"; rule 3, "It does not start
// `safety_after_hit_s`: when the window ends, the next hit lands as any first hit"; rule 4, "the bodies do
// not let him through (the passing through bodies belongs to the grace after a hit ... and is not given
// here)"; rule 6, "One clause for the ten levels of a land and for a lord's level, on the four windows, for
// every way of steering"; rule 8, "named once in the rider's code and turned off by one line, with its test
// turned to match".
//
// The real rider and the real field in the loop of the rules, every other module a stub; and the rider's own
// calls on a fixture where a clause is of one call. No number of the game is typed: the time is the setting
// teach_ride_caption_s (game-plan/SCREENS-run.md l.69), read as the ride's lesson reads it (while the world's
// tick is under its count of ticks), and every other length is a setting or reckoned from settings.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { CAP_ROW_NAMES, STEER_GRID, VIEW_UNITS_PER_L, createSim, firstRideStart, gateClosed, levelId, makeFixture, stubModules, ticksOf, viewOf } from '../../../src/sim/index';
import type { Enemy, Fixture, Hazard, InputBody, LevelRef, Modules, RiderHit, RunStart, Sim, SimEvent, State } from '../../../src/sim/index';
import { field } from '../../../src/sim/field/index';
import { START_SAFE, phasing, rider } from '../../../src/sim/rider/index';
import { ROOT, body, hazard } from './helpers';
import { RIDE_LIMIT_MS } from './ride-limit';

// A ride's time limit is the test's own and never the code's (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: RIDE_LIMIT_MS });

const SEED = 1;
/** The count of world ticks the start's safety stands at most: the hit of the tick of this number may land. */
const WINDOW = ticksOf(settingNumber('teach_ride_caption_s'));
const AFTER_HIT = ticksOf(settingNumber('safety_after_hit_s'));
const AFTER_RISE = ticksOf(settingNumber('revive_safety_s'));
const AFTER_HAND = ticksOf(settingNumber('overlay_safety_s'));
const BODY = settingNumber('rider_body_radius_L');
/** A pool wide enough that a knight who rides for the whole of the time is still in it. */
const WIDE = settingNumber('knight_ride_speed_L_s') * settingNumber('teach_ride_caption_s') + BODY;
/** The level's first step of the world's clock, and counts of the test (no number of the game). */
const FIRST = 1;
const NONE = 0;
const ONCE = 1;
const TWICE = ONCE + ONCE;
/** A step of the world within the time, well off both its ends. */
const MID = Math.floor(WINDOW / TWICE);

const modules = (over: Partial<Modules> = {}): Modules => ({ ...stubModules(), rider, field, ...over });
/** A knight the hits cannot fell (Contract 3, R11), so that a ride of many hits rides on. */
const start = (over: Partial<RunStart> = {}): RunStart => ({ ...firstRideStart(), keptAlive: true, ...over });
const ride = (over: Partial<RunStart> = {}): Sim => createSim(start(over), SEED, 'computer', modules());
/** The helpers of the rider's tests take a fixture and read its state alone. */
const bedOf = (state: State): Fixture => ({ state }) as unknown as Fixture;
/** A pool over him and far round him that hurts at every step its hit may land: the foe's strike. */
const pool = (state: State): Hazard =>
  hazard(bedOf(state), { kind: 'circle', x: state.rider.pos.x, y: state.rider.pos.y, r: WIDE }, 'Hit', { once: false });
/** A body of the wave on his very place, whose touch hurts. */
const toucher = (state: State, over: Partial<Enemy> = {}): Enemy => body(bedOf(state), state.rider.pos.x, state.rider.pos.y, over);
const RIGHT: InputBody = { type: 'steer', x: STEER_GRID, y: NONE };
const LET_GO: InputBody = { type: 'steer', x: NONE, y: NONE };
const hitsOf = (events: readonly SimEvent[]): number => events.filter((e) => e.type === 'riderHit').length;

/** One step of the world with the inputs; what it says of him. */
function beat(sim: Sim, inputs: InputBody[] = []): { tick: number; hits: number; hp: number } {
  const report = sim.step(inputs);
  expect(report.worldTick).toBe(true);
  return { tick: sim.state.clock.tick, hits: hitsOf(report.events), hp: sim.state.rider.hp };
}
/** He stands unsteered and unhurt from here to the last step under the time. */
function unhurtToTheEnd(sim: Sim, inputs: (tick: number) => InputBody[] = () => []): void {
  const r = sim.state.rider;
  while (sim.state.clock.tick < WINDOW - ONCE) {
    const now = beat(sim, inputs(sim.state.clock.tick + ONCE));
    expect(now.hits, `a hit at tick ${now.tick}`).toBe(NONE);
    expect(r.hp, `health at tick ${now.tick}`).toBe(r.maxHp);
    expect(sim.state.stats.hitsTaken).toBe(NONE);
  }
  expect(sim.state.clock.tick).toBe(WINDOW - ONCE);
}
/** The step on which the time is out: the hit lands. */
function hurtNow(sim: Sim): void {
  const r = sim.state.rider;
  const now = beat(sim);
  expect(now.hits).toBe(ONCE);
  expect(r.hp).toBeLessThan(r.maxHp);
  expect(sim.state.stats.hitsTaken).toBe(ONCE);
}

describe('addendum 042: at a level\'s start the knight takes no hurt until he first steers or teach_ride_caption_s is out', () => {
  it('the switch is on (edge 5), and the time is longer than the safeties the test rides beside it', () => {
    expect(START_SAFE).toBe(true);
    expect(WINDOW).toBeGreaterThan(MID + AFTER_HIT + TWICE);
    expect(WINDOW).toBeGreaterThan(AFTER_RISE + AFTER_HIT + TWICE + TWICE);
    expect(MID).toBeGreaterThan(TWICE);
  });

  it('a knight who has not steered stands in a strike from the first step: no health lost, no hit sent or counted, on every step under the time; on the step the time is out the hit lands', () => {
    const sim = ride();
    pool(sim.state);
    expect(sim.state.clock.tick).toBe(NONE);
    unhurtToTheEnd(sim);
    hurtNow(sim);
  });

  it('the same of a body\'s touch: none lands under the time, and the first lands on the step the time is out (no clock of the touch was started under it)', () => {
    const sim = ride();
    toucher(sim.state);
    unhurtToTheEnd(sim);
    expect(sim.state.rider.contactUntil).toBe(NONE);
    expect(sim.state.rider.safetyUntil).toBe(NONE);
    hurtNow(sim);
  });

  it('the first steer ends it on that very step (edge 1): the strike he stands in lands on the step he first steers', () => {
    const sim = ride();
    pool(sim.state);
    const r = sim.state.rider;
    while (sim.state.clock.tick < MID - ONCE) expect(beat(sim).hits).toBe(NONE);
    expect(r.hp).toBe(r.maxHp);
    const now = beat(sim, [RIGHT]);
    expect(now.tick).toBe(MID);
    expect(now.hits).toBe(ONCE);
    expect(r.hp).toBeLessThan(r.maxHp);
  });

  it('once ended it does not come back when he lets go (edge 2, "once"): the next strike lands as soon as the hit\'s own safety is out, under the time', () => {
    const sim = ride();
    pool(sim.state);
    while (sim.state.clock.tick < MID - ONCE) beat(sim);
    expect(beat(sim, [RIGHT]).hits).toBe(ONCE);
    expect(beat(sim, [LET_GO]).hits).toBe(NONE);
    let second = NONE;
    while (second === NONE && sim.state.clock.tick < WINDOW - ONCE) if (beat(sim).hits > NONE) second = sim.state.clock.tick;
    expect(second).toBe(MID + AFTER_HIT);
    expect(second).toBeLessThan(WINDOW);
  });

  it('a knight who steers on the level\'s first step is never safe: the strike lands on that step', () => {
    const sim = ride();
    pool(sim.state);
    const now = beat(sim, [RIGHT]);
    expect(now.tick).toBe(FIRST);
    expect(now.hits).toBe(ONCE);
    expect(sim.state.stats.hitsTaken).toBe(ONCE);
  });

  it('the least move of the grid is a move (edge 1, "a move that is not zero"), on either axis and either way', () => {
    for (const least of [{ x: ONCE, y: NONE }, { x: -ONCE, y: NONE }, { x: NONE, y: ONCE }, { x: NONE, y: -ONCE }]) {
      const sim = ride();
      pool(sim.state);
      while (sim.state.clock.tick < MID - ONCE) expect(beat(sim).hits).toBe(NONE);
      expect(beat(sim, [{ type: 'steer', ...least }]).hits, `the steer ${least.x}, ${least.y}`).toBe(ONCE);
    }
  });

  it('an input that carries no move does not end it: a steer of nought, a told facing, the view', () => {
    const idle: InputBody[][] = [
      [LET_GO],
      [{ type: 'face', side: 1, x: STEER_GRID, y: NONE }],
      [{ type: 'face', side: -1 }],
      [{ type: 'face' }],
    ];
    const sim = ride();
    pool(sim.state);
    const seen = sim.state.meta.start.view;
    const view: InputBody = { type: 'view', w: Math.round(seen.w * VIEW_UNITS_PER_L), h: Math.round(seen.h * VIEW_UNITS_PER_L) };
    const all = [...idle, [view]];
    unhurtToTheEnd(sim, (tick) => all[tick % all.length]!);
    hurtNow(sim);
  });

  it('a pause\'s steps are not of the time, and the return from it starts no new one (edge 2): the hit lands on the same step of the world as with no pause', () => {
    const sim = ride();
    pool(sim.state);
    while (sim.state.clock.tick < MID) expect(beat(sim).hits).toBe(NONE);
    sim.step([{ type: 'pause' }]);
    expect(gateClosed(sim.state)).toBe(true);
    // Longer under the pause than the whole of the time: no step of the world runs, and none is counted.
    for (let i = 0; i < WINDOW + WINDOW; i++) expect(sim.step().worldTick).toBe(false);
    expect(sim.state.clock.tick).toBe(MID);
    expect(hitsOf(sim.step([{ type: 'resume' }]).events)).toBe(NONE);
    expect(gateClosed(sim.state)).toBe(false);
    unhurtToTheEnd(sim);
    hurtNow(sim);
  });

  it('a knight who has steered is given none by a pause (edge 2): the strike lands on the first step after the return on which the hit\'s own safety is out', () => {
    const sim = ride();
    pool(sim.state);
    expect(beat(sim, [RIGHT]).hits).toBe(ONCE);
    expect(beat(sim, [LET_GO]).hits).toBe(NONE);
    sim.step([{ type: 'pause' }]);
    for (let i = 0; i < WINDOW; i++) expect(sim.step().worldTick).toBe(false);
    sim.step([{ type: 'resume' }]);
    let second = NONE;
    while (second === NONE && sim.state.clock.tick < WINDOW - ONCE) if (beat(sim).hits > NONE) second = sim.state.clock.tick;
    expect(second).toBe(FIRST + AFTER_HIT);
  });

  it('a rise after a fall starts no new one (edge 2): the strike lands when the rise\'s own safety is out, under the time', () => {
    const sim = ride({ purchases: { extraReroll: false, chestRedraw: false, revive: true } });
    const state = sim.state;
    pool(state);
    expect(beat(sim, [RIGHT]).hits).toBe(ONCE);
    expect(beat(sim, [LET_GO]).hits).toBe(NONE);
    state.rider.hp = NONE; // the test's hand: the hit that took the last of his health
    expect(sim.step().events.some((e) => e.type === 'revivePrompt')).toBe(true);
    const overlay = state.run.overlay!;
    expect(overlay.kind).toBe('revive');
    while (state.run.gateTick < (overlay as { inputFrom: number }).inputFrom) expect(sim.step().worldTick).toBe(false);
    const rose = sim.step([{ type: 'prompt', prompt: 'revive', rise: true }]);
    expect(rose.events.some((e) => e.type === 'revived')).toBe(true);
    const from = state.clock.tick;
    const taken = state.stats.hitsTaken;
    let next = NONE;
    while (next === NONE && state.clock.tick < WINDOW - ONCE) {
      sim.step();
      if (state.stats.hitsTaken > taken) next = state.clock.tick;
    }
    // Under the time, and at the end of the rise's safety: no step of a new one was laid over it.
    expect(next).toBeGreaterThan(from);
    expect(next).toBeLessThanOrEqual(from + AFTER_RISE + ONCE);
    expect(next).toBeLessThan(WINDOW);
  });

  it('nothing is shown for it (edge 4): the standing knight\'s steps under the time send no event of his but those of a knight nothing touches', () => {
    const quiet = ride();
    const struck = ride();
    pool(struck.state);
    while (quiet.state.clock.tick < WINDOW - ONCE) {
      const a = quiet.step().events;
      const b = struck.step().events;
      expect(b).toEqual(a);
    }
    expect(struck.state.rider.reviveSafetyUntil).toBe(quiet.state.rider.reviveSafetyUntil);
    expect(struck.state.rider.safetyUntil).toBe(quiet.state.rider.safetyUntil);
  });
});

/** Every level the data holds, land by land, and whether a lord fights on it (as tests/sim/rider/wave-land.test.ts reads them). */
function levels(): { ref: LevelRef; lord: boolean }[] {
  const data = makeFixture({ init: false }).ctx.data;
  const held = (ref: LevelRef): boolean => {
    try {
      data.level(levelId(ref));
      return true;
    } catch {
      return false;
    }
  };
  const all: { ref: LevelRef; lord: boolean }[] = [];
  for (let land = FIRST; held({ land, level: FIRST }); land++) {
    for (let level = FIRST; held({ land, level }); level++) {
      all.push({ ref: { land, level }, lord: data.level(levelId({ land, level })).fights.some((x) => x.row.lord === true) });
    }
  }
  return all;
}

describe('addendum 042, rule 6: every level and every window', () => {
  const all = levels();
  // The widest and the narrowest window the plan lets be (view_max_aspect, view_min_aspect) and the square
  // of the contract's first Ride: the rule reads no window, and the three stand for the four.
  const views = [
    { name: 'the widest window', view: viewOf(settingNumber('view_max_aspect')) },
    { name: 'the narrowest window', view: viewOf(settingNumber('view_min_aspect')) },
    { name: 'the first Ride\'s own', view: firstRideStart().view },
  ];

  it('the data holds lands, each with one level a lord fights on, its last', () => {
    const lands = [...new Set(all.map((l) => l.ref.land))];
    expect(lands.length).toBeGreaterThan(NONE);
    for (const land of lands) {
      const mine = all.filter((l) => l.ref.land === land);
      expect(mine.filter((l) => l.lord).map((l) => l.ref.level)).toEqual([mine.length]);
    }
  });

  for (const capRow of CAP_ROW_NAMES) {
    for (const { name, view } of views) {
      it(`on every level of every land, the lord's too, on the cap row ${capRow} and ${name}: unhurt on every step under the time, hurt on the step it is out; and ended by the first steer`, () => {
        for (const { ref } of all) {
          const level = levelId(ref);
          const still = createSim(start({ level, view }), SEED, capRow, modules());
          pool(still.state);
          unhurtToTheEnd(still);
          hurtNow(still);
          const steered = createSim(start({ level, view }), SEED, capRow, modules());
          pool(steered.state);
          while (steered.state.clock.tick < MID - ONCE) expect(beat(steered).hits, level).toBe(NONE);
          expect(beat(steered, [RIGHT]).hits, level).toBe(ONCE);
        }
      });
    }
  }

  it('a level begun anew has its window (rule 2): the same start made a second time is safe again, though the first ride of it ended the window', () => {
    const first = ride();
    pool(first.state);
    expect(beat(first, [RIGHT]).hits).toBe(ONCE);
    const anew = ride();
    pool(anew.state);
    unhurtToTheEnd(anew);
    hurtNow(anew);
  });
});

// ---------------------------------------------------------------------------------------------------------
// The rider's own calls, on a fixture. Its first step 5 at the level's first tick starts the safety, as the
// loop's does; a fixture that begins its steps later has none (see the last clause).

function fixture(over: Partial<Modules> = {}): Fixture {
  return makeFixture({ modules: { rider, ...over } });
}
/** One step of the world as the loop orders the rider's: the clock, his step 5, his step 10. */
function step(f: Fixture): void {
  f.state.clock.tick += ONCE;
  rider.move(f.state, f.ctx);
  rider.takeHits(f.state, f.ctx);
}
const strikeOf = (f: Fixture, contact: boolean): RiderHit =>
  ({ class: 'Hit', raw: f.state.rider.hp / TWICE, attack: 'test-attack', from: -ONCE, contact });
const NOT_LANDED = { landed: false, taken: NONE, waived: false };

describe('addendum 042, edge 3: no loss of health and no status; the strike still plays, the touch still pushes', () => {
  it('the door `hurt` says not landed and spends nothing: no health, no safety and no clock of the touch started, no event, the shield of the weapons not asked', () => {
    const asked: string[] = [];
    const weapons: Modules['weapons'] = { ...stubModules().weapons, block(_state, _ctx, hit) { asked.push(hit.attack); return false; } };
    const f = fixture({ weapons });
    step(f);
    f.ctx.takeEvents();
    const r = f.state.rider;
    expect(rider.hurt(f.state, f.ctx, strikeOf(f, false))).toEqual(NOT_LANDED);
    expect(rider.hurt(f.state, f.ctx, strikeOf(f, true))).toEqual(NOT_LANDED);
    expect(r.hp).toBe(r.maxHp);
    expect(r.safetyUntil).toBe(NONE);
    expect(r.contactUntil).toBe(NONE);
    expect(f.state.stats.hitsTaken).toBe(NONE);
    expect(f.state.stats.lostByMinute.every((lost) => lost === NONE)).toBe(true);
    expect(f.ctx.takeEvents().filter((e) => e.type === 'riderHit')).toEqual([]);
    expect(asked).toEqual([]);
  });

  it('a shot that passes through him is not spent by him and a pool stays: the strike plays on as under a safety of today', () => {
    const f = fixture();
    const at = f.state.rider.pos;
    const shot = hazard(f, { kind: 'circle', x: at.x, y: at.y, r: BODY }, 'Hit', { once: true });
    const lake = hazard(f, { kind: 'circle', x: at.x, y: at.y, r: BODY }, 'Hit', { once: false });
    step(f);
    expect(shot.phase).toBe('live');
    expect(lake.phase).toBe('live');
    expect(f.state.rider.hp).toBe(f.state.rider.maxHp);
  });

  it('the hits turned away are counted as met and turned away, as those a safety of today turns away, and none as landed or waived', () => {
    const f = fixture();
    toucher(f.state);
    step(f);
    step(f);
    const kinds = (f.state.rider.own as unknown as { kinds: Record<string, { met: number; turned: number; waived: number; landed: number }> }).kinds;
    expect(kinds['contact']).toEqual({ met: TWICE, turned: TWICE, waived: NONE, landed: NONE });
  });

  it('a foe\'s touch still pushes as today: a giant over him moves him step for step as it moves a knight with no safety, whose health its touch does take', () => {
    const giant: Partial<Enemy> = { form: 'giant', hpClass: 'Boss', owner: 'enemies', radius: WIDE };
    const deep = BODY;
    const over = (f: Fixture, contact: boolean): Enemy => body(f, f.state.rider.pos.x + WIDE + BODY - deep, f.state.rider.pos.y, { ...giant, contact });
    // The safe knight under a body that hurts; beside him a knight with no safety (his steps begin after
    // the level's first) under the same body with no hurt in it, and a third under the body that hurts.
    const safe = fixture();
    const plain = fixture();
    const hurt = fixture();
    plain.state.clock.tick = FIRST;
    hurt.state.clock.tick = FIRST;
    over(safe, true);
    over(plain, false);
    over(hurt, true);
    let moved = false;
    for (let i = 0; i < MID; i++) {
      const from = { ...safe.state.rider.pos };
      step(safe);
      step(plain);
      expect(safe.state.rider.pos).toEqual(plain.state.rider.pos);
      expect(safe.state.rider.vel).toEqual(plain.state.rider.vel);
      if (safe.state.rider.pos.x !== from.x || safe.state.rider.pos.y !== from.y) moved = true;
    }
    expect(moved).toBe(true);
    expect(safe.state.rider.hp).toBe(safe.state.rider.maxHp);
    step(hurt);
    expect(hurt.state.rider.hp).toBeLessThan(hurt.state.rider.maxHp);
  });

  it('the steer of the rider\'s own door ends it as the loop\'s does, and a step with no steer after it does not bring it back', () => {
    const f = fixture();
    step(f);
    expect(rider.hurt(f.state, f.ctx, strikeOf(f, false))).toEqual(NOT_LANDED);
    rider.steer(f.state, f.ctx, { type: 'steer', x: NONE, y: -ONCE, tick: f.state.run.gateTick });
    step(f);
    rider.steer(f.state, f.ctx, { type: 'steer', x: NONE, y: NONE, tick: f.state.run.gateTick });
    step(f);
    // Past the safety of nothing: no hit has landed yet, and this one does.
    expect(rider.hurt(f.state, f.ctx, strikeOf(f, false)).landed).toBe(true);
  });

  it('a hand or a chest that closes starts no new one (rule 2): it gives its own overlay_safety_s and no more, to a knight who has steered', () => {
    const f = fixture();
    rider.steer(f.state, f.ctx, { type: 'steer', x: ONCE, y: NONE, tick: f.state.run.gateTick });
    step(f);
    rider.steer(f.state, f.ctx, { type: 'steer', x: NONE, y: NONE, tick: f.state.run.gateTick });
    step(f);
    rider.rewardsClosed(f.state, f.ctx);
    const closed = f.state.clock.tick;
    expect(f.state.rider.safetyUntil).toBe(closed + AFTER_HAND);
    expect(closed + AFTER_HAND).toBeLessThan(WINDOW);
    while (f.state.clock.tick < closed + AFTER_HAND - ONCE) {
      step(f);
      expect(rider.hurt(f.state, f.ctx, strikeOf(f, false))).toEqual(NOT_LANDED);
    }
    step(f);
    expect(rider.hurt(f.state, f.ctx, strikeOf(f, false)).landed).toBe(true);
  });

  it('a hand or a chest that closes under the window does not end it and does not lengthen it (rule 2): unhurt to the last step under the time, hurt on the step it is out', () => {
    const f = fixture();
    step(f);
    rider.rewardsClosed(f.state, f.ctx);
    while (f.state.clock.tick < WINDOW - ONCE) {
      step(f);
      expect(rider.hurt(f.state, f.ctx, strikeOf(f, false))).toEqual(NOT_LANDED);
    }
    step(f);
    expect(rider.hurt(f.state, f.ctx, strikeOf(f, false)).landed).toBe(true);
  });

  it('the bodies do not let him through (rule 4): the grace of his motion that a landed hit starts is not started, and he is not phasing', () => {
    const f = fixture();
    toucher(f.state);
    step(f);
    expect(phasing(f.state)).toBe(false);
    expect(rider.hurt(f.state, f.ctx, strikeOf(f, true))).toEqual(NOT_LANDED);
    expect(phasing(f.state)).toBe(false);
    // Beside him the knight with no safety: the same touch lands and he phases, as today.
    const g = fixture();
    g.state.clock.tick = FIRST;
    toucher(g.state);
    step(g);
    expect(phasing(g.state)).toBe(true);
  });

  it('it starts at the level\'s first step and nowhere else (edge 2): a knight whose steps begin after it, and one no step of his has been taken for, is hurt as before', () => {
    const late = fixture();
    late.state.clock.tick = FIRST;
    step(late);
    expect(rider.hurt(late.state, late.ctx, strikeOf(late, false)).landed).toBe(true);
    const none = fixture();
    none.state.clock.tick = FIRST;
    expect(rider.hurt(none.state, none.ctx, strikeOf(none, false)).landed).toBe(true);
  });
});

describe('addendum 042, edge 5: undone by one line', () => {
  it('the switch START_SAFE is written once and read in one place of the rider', () => {
    const code = readFileSync(join(ROOT, 'src', 'sim', 'rider', 'index.ts'), 'utf8').split('\n')
      .map((line) => line.trim())
      .filter((line) => !line.startsWith('*') && !line.startsWith('/*') && !line.startsWith('//'))
      .map((line) => line.split(' // ')[0]!);
    const named = code.filter((line) => /\bSTART_SAFE\b/.test(line));
    expect(named.filter((line) => line.startsWith('export const START_SAFE = '))).toHaveLength(ONCE);
    expect(named).toHaveLength(TWICE);
  });
});
