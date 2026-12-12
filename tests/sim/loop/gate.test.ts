// The loop itself (work/PHASE-1-MAP.md, section 2): the gate of step 0, the clocks and the schedule of steps
// 2 and 3, the order of the steps over the registry, Clear, and the order of the rewards (exact-rules F1, F2,
// F4, G6).
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { STEPS, stubBoss, stubCards, stubModules, stubRider, ticksOf } from '../../../src/sim/contract/index';
import type { BossModule, InputBody, Modules, RiderModule } from '../../../src/sim/contract/index';
import { OPTION_NAMES, VIEW_UNITS_PER_L, ZOOM_NONE, optionOn } from '../../../src/sim/contract/index';
import { checkReplay, createSim } from '../../../src/sim/loop/index';
import type { Sim } from '../../../src/sim/loop/index';
import { TEST_SEED, TestRider, idle, level, ride, scriptedField, spied, testModules, testScript, testSim, testStart } from './doubles';
import { rideLimit } from '../integration/limits';

rideLimit();

/** Seconds in a minute: a unit of time. */
const S_PER_MIN = 60;

/** The functions of the registry a world tick runs, in the order of STEPS (steps 2 to 15; "loop" is the loop's own). */
const WORLD: string[] = STEPS.filter((s) => s.n >= 2).flatMap((s) => s.calls as readonly string[]).filter((c) => !c.startsWith('loop.'));
/** Those that run in every live tick, whatever is due. */
const ALWAYS = ['director.spawn', 'rider.move', 'enemies.move', 'boss.move', 'weapons.fire', 'field.collect', 'rider.takeHits', 'rider.regen', 'rider.death', 'enemies.cleanUp', 'field.cleanUp'];
/** What the gate may call: the overlays' inputs, steering, what opens after a closed overlay, and the end by a prompt. */
const GATE = ['rider.steer', 'cards.overlayInput', 'chests.overlayInput', 'rider.overlayInput', 'chests.open', 'boss.falling', 'cards.openHand', 'rider.rewardsClosed', 'field.endRun'];

function inOrder(calls: string[], order: string[]): boolean {
  let at = 0;
  for (const call of calls) {
    const found = order.indexOf(call, at);
    if (found < 0) return false;
    at = found + 1;
  }
  return true;
}

describe('the order of a tick', () => {
  it('every live tick of a whole run calls the registry in the order of STEPS, and every function of STEPS is called', () => {
    const log: string[] = [];
    const sim = testSim(spied(testModules(), log));
    log.length = 0; // the inits
    const seen = new Set<string>();
    let live = 0;
    let settling = 0;
    let phase = sim.state.run.phase;
    // The faults are gathered and held up once: the run is tens of thousands of ticks long.
    const faults: string[] = [];
    ride(sim, new TestRider(), () => false, (_inputs, report, state) => {
      const calls = log.splice(0);
      for (const call of calls) seen.add(call);
      const at = `gate tick ${state.run.gateTick}: ${calls.join(' ')}`;
      if (!report.worldTick) {
        if (!calls.every((c) => GATE.includes(c))) faults.push(`a world step under a closed gate, ${at}`);
      } else if (phase === 'settling') {
        // Steering is still stored; of the world only the settlement runs (exact-rules F4).
        const world = calls.filter((c) => c !== 'rider.steer');
        if (world.length !== 1 || world[0] !== 'field.settle') faults.push(`more than the settlement, ${at}`);
        settling += 1;
      } else {
        const firstWorld = calls.findIndex((c) => c === 'field.quarter' || c === 'director.spawn');
        if (firstWorld < 0 || !calls.slice(0, firstWorld).every((c) => GATE.includes(c))) faults.push(`a world step before the gate was done, ${at}`);
        // A call from one module to another inside a step (a chest dropped by the field) is no step of the loop.
        const tick = calls.slice(Math.max(firstWorld, 0)).filter((c) => WORLD.includes(c));
        if (!inOrder(tick, WORLD)) faults.push(`out of the order of STEPS, ${at}`);
        if (!tick.includes('field.beginClear') && !ALWAYS.every((c) => tick.includes(c))) faults.push(`a step left out, ${at}`);
        live += 1;
      }
      phase = state.run.phase;
    });
    expect(faults).toEqual([]);
    for (const call of STEPS.flatMap((s) => s.calls).filter((c) => !c.startsWith('loop.') && c !== 'rider.overlayInput')) expect(seen, call).toContain(call);
    expect(live).toBeGreaterThan(0);
    expect(settling).toBe(ticksOf(settingNumber('victory_settle_s')));
  });

  it('in the tick of Clear the steps 10 to 14 do not run; then only the settlement runs, for victory_settle_s, to Victory', () => {
    const log: string[] = [];
    const sim = testSim(spied(stubModules(), log));
    ride(sim, new TestRider(), (state) => state.clock.held === 'cleared');
    expect(sim.state.run.phase).toBe('live');
    log.length = 0;
    sim.step();
    const skipped = STEPS.filter((s) => s.skippedAfterClear).flatMap((s) => s.calls as readonly string[]);
    expect(STEPS.filter((s) => s.skippedAfterClear).map((s) => s.n)).toEqual([10, 11, 12, 13, 14]);
    for (const call of log) expect(skipped, call).not.toContain(call);
    // Contract 3 (C1): the field's beginClear calls the cards once, right after it sets the phase.
    expect(log).toEqual(['director.spawn', 'rider.move', 'enemies.move', 'boss.move', 'weapons.fire', 'field.beginClear', 'cards.atClear', 'field.collect', 'enemies.cleanUp', 'field.cleanUp']);
    expect(sim.state.run.phase).toBe('settling');
    const cleared = sim.state.clock.tick;
    const wave = sim.state.clock.wave;
    log.length = 0;
    idle(sim, ticksOf(settingNumber('victory_settle_s')));
    expect(new Set(log)).toEqual(new Set(['field.settle']));
    expect(sim.state.run.phase).toBe('victory');
    expect(sim.state.run.end).toEqual({
      route: 'clear', tick: cleared + ticksOf(settingNumber('victory_settle_s')),
      bankedGold: sim.state.gold.banked, runLevel: sim.state.xp.level, kills: sim.state.stats.kills,
    });
    expect(sim.state.clock.wave).toBe(wave);
  });

  it('a rider with a camera step for the settling is called once in each of its ticks, before the settlement, and in no other tick', () => {
    const log: string[] = [];
    const moved: number[] = [];
    const rider: RiderModule = {
      ...stubRider,
      settleCamera(state) {
        moved.push(state.clock.tick);
        state.view.x += 1;
      },
    };
    const sim = testSim(spied({ ...stubModules(), rider }, log));
    ride(sim, new TestRider(), (state) => state.run.phase === 'settling');
    expect(log).not.toContain('rider.settleCamera');
    const cleared = sim.state.clock.tick;
    const viewX = sim.state.view.x;
    const riderAt = { ...sim.state.rider.pos };
    log.length = 0;
    const ticks = ticksOf(settingNumber('victory_settle_s'));
    idle(sim, ticks);
    expect(sim.state.run.phase).toBe('victory');
    expect(log).toEqual(Array.from({ length: ticks }, () => ['rider.settleCamera', 'field.settle']).flat());
    expect(moved).toEqual(Array.from({ length: ticks }, (_, i) => cleared + 1 + i));
    expect(sim.state.view.x).toBe(viewX + ticks);
    expect(sim.state.rider.pos).toEqual(riderAt);
    // After the end no tick runs.
    log.length = 0;
    idle(sim, ticks);
    expect(log).toEqual([]);
    // The run with the camera's step replays to the same hashes.
    expect(checkReplay(sim.replay(), { ...stubModules(), rider }).equal).toBe(true);
  });
});

describe('the gate (step 0)', () => {
  function atHand(): Sim {
    const sim = testSim();
    // The first hand of the script that opens with nothing behind it.
    ride(sim, new TestRider(), (state) => state.run.overlay?.kind === 'hand' && state.xp.handQueue.length === 0 && state.field.touchedChests.length === 0);
    expect(sim.state.run.overlay?.kind).toBe('hand');
    return sim;
  }

  it('while a hand is open no world tick runs, however often step() is called; the gate\'s own clock counts on', () => {
    const sim = atHand();
    const { tick, wave } = sim.state.clock;
    const gate = sim.state.run.gateTick;
    const hash = sim.hash();
    for (let i = 0; i < ticksOf(1); i++) expect(sim.step().worldTick).toBe(false);
    expect(sim.state.clock.tick).toBe(tick);
    expect(sim.state.clock.wave).toBe(wave);
    expect(sim.state.run.gateTick).toBe(gate + ticksOf(1));
    expect(sim.hash()).not.toBe(hash); // the gate's clock is part of the state
    // The pick closes it, and the world goes on in the same call.
    const report = sim.step([{ type: 'pick', position: 0 }]);
    expect(report.worldTick).toBe(true);
    expect(sim.state.clock.tick).toBe(tick + 1);
  });

  it('steering given under a hand is stored, so that it stands when the world goes on', () => {
    const sim = atHand();
    const pos = { ...sim.state.rider.pos };
    sim.step([{ type: 'steer', x: 0, y: 0 }]);
    expect(sim.state.rider.steer).toEqual({ x: 0, y: 0 });
    expect(sim.state.rider.pos).toEqual(pos);
    sim.step([{ type: 'pick', position: 0 }]);
    expect(sim.state.rider.pos).toEqual(pos);
  });

  it('Pause stands over a hand: the pick is not taken until Resume, and Resume alone does not close the hand', () => {
    const sim = atHand();
    sim.step([{ type: 'pause' }]);
    sim.step([{ type: 'pick', position: 0 }]);
    expect(sim.state.run.overlay?.kind).toBe('hand');
    expect(sim.step([{ type: 'resume' }]).worldTick).toBe(false);
    expect(sim.state.run.pause).toBeNull();
    expect(sim.state.run.overlay?.kind).toBe('hand');
    expect(sim.step([{ type: 'pick', position: 0 }]).worldTick).toBe(true);
    expect(sim.state.run.overlay).toBeNull();
  });

  it('the window\'s freeze runs no world tick and takes no choice; the thaw lets the world go on', () => {
    const sim = testSim(stubModules());
    idle(sim, ticksOf(1));
    const tick = sim.state.clock.tick;
    expect(sim.step([{ type: 'freeze' }]).worldTick).toBe(false);
    idle(sim, ticksOf(1));
    expect(sim.state.clock.tick).toBe(tick);
    expect(sim.step([{ type: 'thaw' }]).worldTick).toBe(true);
    expect(sim.state.clock.tick).toBe(tick + 1);
  });

  it('a changed window is written to the view, in L: the base is the window, the rectangle shown its sides times the zoom that stands', () => {
    const sim = testSim(stubModules());
    // The window at 1.00x is the base; the zoom that stands at the first tick is the data's start value.
    const { w, h } = sim.state.view.base;
    const zoom = sim.state.view.zoom;
    expect(zoom).toBe(settingNumber('field_zoom_start'));
    // A window twice as wide and half as high: the same ground, another rectangle.
    const wide = { w: Math.round(w * 2 * VIEW_UNITS_PER_L), h: Math.round((h / 2) * VIEW_UNITS_PER_L) };
    sim.step([{ type: 'view', ...wide }]);
    expect(sim.state.view.base.w).toBe(wide.w / VIEW_UNITS_PER_L);
    expect(sim.state.view.base.h).toBe(wide.h / VIEW_UNITS_PER_L);
    expect(sim.state.view.w).toBe((wide.w / VIEW_UNITS_PER_L) * zoom);
    expect(sim.state.view.h).toBe((wide.h / VIEW_UNITS_PER_L) * zoom);
    expect(sim.state.view.w).toBeCloseTo(w * 2 * zoom, 2);
    expect(sim.state.view.zoom).toBe(zoom);
  });

  // R82 (the lead's ruling of Dec 4, 2026, 3:35 AM MT): the HUD's parts over the field ride the input `view`
  // as hudTop does, in thousandths of L.
  it('the HUD\'s parts over the field: a changed window carries them in thousandths of L, and a window without them takes them away', () => {
    const sim = testSim(stubModules());
    const { w, h } = sim.state.view;
    expect('hudOver' in sim.state.view.base).toBe(false);
    const size = { w: Math.round(w * VIEW_UNITS_PER_L), h: Math.round(h * VIEW_UNITS_PER_L) };
    const u = Math.round(settingNumber('rider_body_radius_L') * VIEW_UNITS_PER_L);
    const over = [{ part: 'relics', x: u, y: u * 4, w: u * 7, h: u }];
    sim.step([{ type: 'view', ...size, hudOver: over }]);
    expect(sim.state.view.base.hudOver).toEqual(over.map((p) => ({ part: p.part, x: p.x / VIEW_UNITS_PER_L, y: p.y / VIEW_UNITS_PER_L, w: p.w / VIEW_UNITS_PER_L, h: p.h / VIEW_UNITS_PER_L })));
    sim.step([{ type: 'view', ...size }]);
    expect('hudOver' in sim.state.view.base).toBe(false);
  });

  it('the camera at a ring: a changed window goes to the base with its top HUD strip, and w and h are the base\'s times the zoom that stands', () => {
    const sim = testSim(stubModules());
    // The window at 1.00x is the base; the zoom that stands at the first tick is the data's start value.
    const { w, h } = sim.state.view.base;
    const start = sim.state.view.zoom;
    expect(start).toBe(settingNumber('field_zoom_start'));
    expect(sim.state.view.base).toEqual({ w, h, hudTop: 0 });
    expect([sim.state.view.w, sim.state.view.h]).toEqual([w * start, h * start]);
    // A window twice as wide and half as high, with a top strip of a share of its height.
    const zoom = settingNumber('boss_camera_max_zoom_out');
    const wide = { w: Math.round(w * 2 * VIEW_UNITS_PER_L), h: Math.round((h / 2) * VIEW_UNITS_PER_L) };
    const strip = Math.round(wide.h * (zoom - ZOOM_NONE));
    expect(strip).toBeGreaterThan(0);
    sim.step([{ type: 'view', ...wide, hudTop: strip }]);
    expect(sim.state.view.base).toEqual({ w: wide.w / VIEW_UNITS_PER_L, h: wide.h / VIEW_UNITS_PER_L, hudTop: strip / VIEW_UNITS_PER_L });
    expect([sim.state.view.w, sim.state.view.h]).toEqual([(wide.w / VIEW_UNITS_PER_L) * start, (wide.h / VIEW_UNITS_PER_L) * start]);
    expect(sim.state.view.zoom).toBe(start);
    // A zoom that stands (the rider's step writes it in a ring fight) is kept, and the sides follow it. An
    // input without a strip sets the strip to 0.
    sim.state.view.zoom = zoom;
    sim.step([{ type: 'view', w: wide.h, h: wide.w }]);
    expect(sim.state.view.zoom).toBe(zoom);
    expect(sim.state.view.base).toEqual({ w: wide.h / VIEW_UNITS_PER_L, h: wide.w / VIEW_UNITS_PER_L, hudTop: 0 });
    expect([sim.state.view.w, sim.state.view.h]).toEqual([(wide.h / VIEW_UNITS_PER_L) * zoom, (wide.w / VIEW_UNITS_PER_L) * zoom]);
  });

  it('the player\'s options: a change is taken at the gate of its call, in Pause too, stands from then on, and the replay holds it', () => {
    const modules = (): Modules => stubModules();
    const sim = testSim(modules());
    const data = sim.ctx.data;
    const first = OPTION_NAMES.map((name) => optionOn(sim.state, data, name));
    const none = sim.hash();
    expect(sim.state.options).toEqual({});
    sim.step();
    // In the field: the option that changed, and no other.
    const [one, two] = OPTION_NAMES;
    const gate = sim.state.run.gateTick;
    expect(sim.step([{ type: 'options', [one]: !first[0] }]).worldTick).toBe(true);
    expect(sim.state.options).toEqual({ [one]: !first[0] });
    expect(OPTION_NAMES.map((name) => optionOn(sim.state, data, name))).toEqual([!first[0], ...first.slice(1)]);
    // In Pause (Settings opens from Pause): taken at once, with no world tick and no checkpoint of its own.
    sim.step([{ type: 'pause' }]);
    const paused = sim.state.run.gateTick;
    const report = sim.step([{ type: 'options', [two]: !first[1] }]);
    expect(report.worldTick).toBe(false);
    expect(report.checkpoints).toEqual([]);
    expect(optionOn(sim.state, data, two)).toBe(!first[1]);
    expect(optionOn(sim.state, data, one)).toBe(!first[0]);
    sim.step([{ type: 'resume' }]);
    sim.step();
    // Logged with the gate's tick, and the replay ends on the same state.
    const file = sim.replay();
    expect(file.inputs.filter((i) => i.type === 'options')).toEqual([
      { type: 'options', [one]: !first[0], tick: gate },
      { type: 'options', [two]: !first[1], tick: paused },
    ]);
    expect(checkReplay(file, modules()).equal).toBe(true);
    // The same calls with no option given: another hash at the end, and the hash of the start as before.
    const plain = testSim(modules());
    expect(plain.hash()).toBe(none);
    plain.step();
    plain.step();
    plain.step([{ type: 'pause' }]);
    plain.step();
    plain.step([{ type: 'resume' }]);
    plain.step();
    expect(plain.state.clock.tick).toBe(sim.state.clock.tick);
    expect(plain.hash()).not.toBe(sim.hash());
  });

  it('the player\'s options: a run started with one holds it in its start, and so in its replay file', () => {
    const base = testSim(stubModules());
    const standing = optionOn(base.state, base.ctx.data, OPTION_NAMES[0]);
    const sim = createSim({ ...testStart(), options: { [OPTION_NAMES[0]]: !standing } }, TEST_SEED, 'computer', stubModules());
    expect(optionOn(sim.state, sim.ctx.data, OPTION_NAMES[0])).toBe(!standing);
    sim.step();
    const file = sim.replay();
    expect(file.start.options).toEqual({ [OPTION_NAMES[0]]: !standing });
    expect(checkReplay(file, stubModules()).equal).toBe(true);
    expect(sim.hash()).not.toBe((() => { base.step(); return base.hash(); })());
  });

  it('every input is stamped with the tick of the gate at which it was taken', () => {
    const sim = atHand();
    const gate = sim.state.run.gateTick;
    sim.step([{ type: 'reroll' }]);
    sim.step();
    sim.step([{ type: 'pick', position: 0 }]);
    const inputs = sim.replay().inputs;
    expect(inputs.slice(-2)).toEqual([{ type: 'reroll', tick: gate }, { type: 'pick', position: 0, tick: gate + 2 }]);
  });
});

describe('Pause and its prompts (exact-rules G6)', () => {
  function paused(): Sim {
    const sim = testSim(stubModules());
    idle(sim, ticksOf(1));
    sim.step([{ type: 'pause' }]);
    return sim;
  }
  const prompt = (which: 'leave' | 'endRun' | 'restart', answer: 'ask' | 'confirm' | 'cancel'): InputBody[] => [{ type: 'prompt', prompt: which, answer }];

  // TURNED Dec 10, 2026, 10:08 PM MT (the lead's order ct87; floor reader 7's fault 21, his red 21508a1c,
  // tests/app/end-run-cancel-returns-to-leave.test.ts): this clause held "Cancel goes back to Pause" for
  // 'endRun' as for 'restart', against the plan. game-plan/GAME-PLAN-exact-rules.md l.169: "| End the run or
  // Restart confirm | Leave or Pause respectively | Cancels without banking or restarting |"; l.103 (G6):
  // "Leave asks `SAVE AND LEAVE`, `END THE RUN` or `CANCEL`".
  const BACK_TO = { endRun: 'leave', restart: 'menu' } as const;

  it.each(['endRun', 'restart'] as const)('"%s" ends the run only after its own confirm; Cancel goes back to Leave or Pause respectively (exact-rules l.169), makes no checkpoint and ends nothing', (which) => {
    const sim = paused();
    sim.step(prompt(which, 'confirm')); // no confirm without the ask
    expect(sim.state.run.end).toBeNull();
    sim.step(prompt(which, 'ask'));
    expect(sim.state.run.pause).toEqual({ stage: which });
    sim.step([{ type: 'resume' }]); // Resume is a row of Pause, not of the prompt
    expect(sim.state.run.pause).toEqual({ stage: which });
    const back = sim.step(prompt(which, 'cancel'));
    expect(sim.state.run.pause).toEqual({ stage: BACK_TO[which] });
    expect(sim.state.run.end).toBeNull();
    // "Cancels without banking or restarting": the cancel writes nothing and the world stands.
    expect(back.checkpoints).toEqual([]);
    expect(back.worldTick).toBe(false);
    sim.step(prompt(which, 'ask'));
    const report = sim.step(prompt(which, 'confirm'));
    expect(sim.state.run.end?.route).toBe(which);
    expect(sim.state.run.phase).toBe('ended');
    expect(report.checkpoints.map((c) => c.why)).toEqual(['end']);
    expect(report.worldTick).toBe(false);
  });

  it('End the run asked from the Leave prompt and cancelled stands on the Leave prompt again (exact-rules l.169), whose own Cancel goes back to Pause; a Cancel of a prompt that is not the open one moves nothing', () => {
    const sim = paused();
    sim.step(prompt('leave', 'ask'));
    sim.step(prompt('endRun', 'ask'));
    expect(sim.state.run.pause).toEqual({ stage: 'endRun' });
    sim.step(prompt('leave', 'cancel')); // the Leave prompt is not the open one
    expect(sim.state.run.pause).toEqual({ stage: 'endRun' });
    sim.step(prompt('endRun', 'cancel'));
    expect(sim.state.run.pause).toEqual({ stage: 'leave' });
    sim.step(prompt('endRun', 'cancel')); // the confirm is closed: its Cancel moves nothing
    expect(sim.state.run.pause).toEqual({ stage: 'leave' });
    sim.step(prompt('leave', 'cancel'));
    expect(sim.state.run.pause).toEqual({ stage: 'menu' });
    expect(sim.state.run.end).toBeNull();
    sim.step([{ type: 'resume' }]);
    expect(sim.state.run.pause).toBeNull();
  });

  it('Save and leave makes the paused checkpoint and ends nothing; End the run can be asked from the Leave prompt', () => {
    const sim = paused();
    const tick = sim.state.clock.tick;
    sim.step(prompt('leave', 'ask'));
    const report = sim.step(prompt('leave', 'confirm'));
    expect(report.checkpoints.map((c) => c.why)).toEqual(['pause']);
    expect(sim.state.run.end).toBeNull();
    expect(sim.state.run.pause).toEqual({ stage: 'menu' });
    expect(sim.state.clock.tick).toBe(tick);
    sim.step(prompt('leave', 'ask'));
    sim.step(prompt('endRun', 'ask'));
    sim.step(prompt('endRun', 'confirm'));
    expect(sim.state.run.end?.route).toBe('endRun');
  });

  it('a prompt of Pause given when the run is not paused does nothing', () => {
    const sim = testSim(stubModules());
    sim.step(prompt('endRun', 'ask'));
    sim.step(prompt('endRun', 'confirm'));
    expect(sim.state.run.end).toBeNull();
    expect(sim.state.run.pause).toBeNull();
  });

  it('a run that is over runs no tick and takes no input', () => {
    const sim = paused();
    sim.step(prompt('endRun', 'ask'));
    sim.step(prompt('endRun', 'confirm'));
    const hash = sim.hash();
    const report = sim.step([{ type: 'steer', x: 1, y: 1 }, { type: 'pause' }]);
    expect(report.worldTick).toBe(false);
    expect(report.checkpoints).toEqual([]);
    expect(sim.state.rider.steer).toEqual({ x: 0, y: 0 });
    expect(sim.state.run.pause).toBeNull();
    expect(sim.hash()).not.toBe(hash); // only the gate's clock moved
    expect(sim.state.run.gateTick).toBeGreaterThan(0);
  });
});

describe('the clocks and the schedule (steps 2 and 3)', () => {
  it('the wave clock meets every mark of the level once: the quarters, the elite slots, the minutes, the fights', () => {
    const sim = testSim(stubModules());
    const elites: number[] = [];
    const quarters: number[] = [];
    const fights: number[] = [];
    let minutes = 0;
    ride(sim, new TestRider(), () => false, (_inputs, report, state) => {
      if (!report.worldTick || state.run.phase !== 'live') return;
      for (const slot of state.due.elites) elites[slot] = state.clock.wave;
      for (const quarter of state.due.quarters) quarters[quarter] = state.clock.wave;
      for (const event of report.events) if (event.type === 'bossWarning') fights[event.fight] = state.clock.wave;
      if (state.due.minuteChanged) {
        minutes += 1;
        expect(state.clock.minute).toBe(minutes);
        expect(state.clock.wave).toBe(minutes * ticksOf(S_PER_MIN));
      }
    });
    expect(elites).toEqual(level.eliteTimesS.map((s) => ticksOf(s)));
    expect(quarters).toEqual(level.quarterMarksS.map((s) => ticksOf(s)));
    expect(fights).toEqual(level.fights.map((f) => ticksOf(f.atS)));
    expect(minutes).toBe(Math.floor(level.lengthS / S_PER_MIN));
    expect(sim.state.gold.quarters).toBe(level.quarterMarksS.length);
    expect(sim.state.fightsDone).toEqual(level.fights.map((_f, i) => i));
    // With the stubs no fight holds the clock: the wave clock ran as long as the level, and the world a tick
    // more to Clear, then the settlement.
    expect(sim.state.clock.wave).toBe(ticksOf(level.lengthS));
    expect(sim.state.run.end?.tick).toBe(ticksOf(level.lengthS) + 1 + ticksOf(settingNumber('victory_settle_s')));
  });

  it('the wave clock stands still during a warning and a fight, and goes on after; the world clock runs through', () => {
    // A boss of the test: the warning holds the clock for one second, the fight for one more, then waves go on.
    const second = ticksOf(1);
    const holding: BossModule = {
      ...stubBoss,
      warning(state, ctx) {
        const fight = state.due.bossWarning!;
        state.due.bossWarning = null;
        state.clock.held = 'warning';
        state.boss = {
          fight, last: false, card: ctx.data.level(state.meta.start.level).fights[fight]!.card, enemyId: -1, stage: 'warning',
          warningUntil: state.clock.tick + second, ring: null, open: false, openUntil: 0, own: { fightUntil: state.clock.tick + 2 * second },
        };
      },
      move(state) {
        const boss = state.boss;
        if (boss === null) return;
        if (boss.stage === 'warning' && state.clock.tick >= boss.warningUntil) {
          boss.stage = 'fight';
          state.clock.held = 'fight';
        } else if (boss.stage === 'fight' && state.clock.tick >= (boss.own['fightUntil'] as number)) {
          state.fightsDone.push(boss.fight);
          state.boss = null;
          state.clock.held = 'none';
        }
      },
    };
    const sim = testSim({ ...stubModules(), boss: holding });
    const at = ticksOf(level.fights[0]!.atS);
    idle(sim, at);
    expect(sim.state.clock.held).toBe('warning');
    expect(sim.state.clock.wave).toBe(at);
    const held: string[] = [];
    // The bound of this loop: no hold of the clock is longer than the level itself.
    const most = ticksOf(level.lengthS);
    while (sim.state.clock.held !== 'none') {
      if (held.length >= most) throw new Error(`The clock is still held after ${most} calls`);
      sim.step();
      held.push(sim.state.clock.held);
      expect(sim.state.clock.wave).toBe(at);
      expect(sim.state.due.elites).toEqual([]);
    }
    expect(held).toContain('fight');
    expect(sim.state.clock.tick).toBe(at + 2 * second);
    sim.step();
    expect(sim.state.clock.wave).toBe(at + 1);
    expect(sim.state.clock.tick).toBe(at + 2 * second + 1);
  });
});

describe('the order of the rewards (exact-rules F1)', () => {
  it('a touched chest opens before a hand earned on the same tick; the hands follow with no live tick between; then live play', () => {
    const log: string[] = [];
    const script = testScript();
    const both = script.chests.find((t) => script.hands.includes(t))!;
    const sim = testSim(spied(testModules(), log));
    ride(sim, new TestRider(), (state) => state.clock.tick === both);
    expect(sim.state.run.overlay?.kind).toBe('chest');
    expect(sim.state.xp.handQueue.length).toBe(script.hands.filter((t) => t === both).length);
    log.length = 0;
    sim.step([{ type: 'prompt', prompt: 'chestCollect' }]);
    expect(sim.state.run.overlay?.kind).toBe('hand');
    sim.step([{ type: 'pick', position: 0 }]);
    expect(sim.state.run.overlay?.kind).toBe('hand');
    expect(sim.state.clock.tick).toBe(both);
    // (Ahead of each chest and each hand the loop asks whether a middle boss falls: BossModule.falling, Dec 11, 2026.)
    expect(log).toEqual(['chests.overlayInput', 'boss.falling', 'cards.openHand', 'cards.overlayInput', 'boss.falling', 'cards.openHand']);
    log.length = 0;
    const report = sim.step([{ type: 'pick', position: 0 }]);
    // The last one closed: the rider is told once, and the world goes on in the same call.
    expect(log.slice(0, 2)).toEqual(['cards.overlayInput', 'rider.rewardsClosed']);
    expect(log.filter((c) => c === 'rider.rewardsClosed').length).toBe(1);
    expect(report.worldTick).toBe(true);
    expect(sim.state.clock.tick).toBe(both + 1);
  });

  it('a boss warning due on the tick of a hand starts after the reward pause, with the wave clock standing at its time', () => {
    const log: string[] = [];
    const script = testScript();
    const at = ticksOf(level.fights[0]!.atS);
    expect(script.hands).toContain(at);
    const sim = testSim(spied(testModules(), log));
    ride(sim, new TestRider(), (state) => state.clock.tick === at);
    expect(sim.state.run.overlay?.kind).toBe('hand');
    expect(sim.state.due.bossWarning).toBe(0);
    expect(log).not.toContain('boss.warning');
    idle(sim, ticksOf(1));
    expect(log).not.toContain('boss.warning');
    const report = sim.step([{ type: 'pick', position: 0 }]);
    expect(report.worldTick).toBe(true);
    expect(log.filter((c) => c === 'boss.warning').length).toBe(1);
    expect(report.events.some((e) => e.type === 'bossWarning')).toBe(true);
    expect(sim.state.clock.tick).toBe(at + 1);
    expect(sim.state.clock.wave).toBe(at + 1 - 1);
    expect(sim.state.due.bossWarning).toBeNull();
  });

  /** A rider of the test who falls on one tick: with a charge the revive prompt opens, else the run ends. */
  function fallingRider(at: number, revive: boolean): RiderModule {
    return {
      ...stubRider,
      death(state, ctx) {
        if (state.clock.tick !== at) return;
        if (revive) {
          state.run.overlay = { kind: 'revive', inputFrom: state.run.gateTick };
          ctx.emit({ type: 'revivePrompt' });
          ctx.checkpoint('revivePrompt');
        } else ctx.modules.field.endRun(state, ctx, 'death');
      },
      overlayInput(state, ctx, input) {
        if (input.type !== 'prompt' || input.prompt !== 'revive') return;
        state.run.overlay = null;
        ctx.checkpoint('reviveChoice');
        if (input.rise) ctx.emit({ type: 'revived' });
        else ctx.modules.field.endRun(state, ctx, 'death');
      },
    };
  }

  function fallOn(revive: boolean): { sim: Sim; log: string[]; at: number } {
    const log: string[] = [];
    const script = testScript();
    const at = script.chests.find((t) => script.hands.includes(t))!;
    const modules: Modules = { ...testModules(), rider: fallingRider(at, revive) };
    const sim = createSim(testStart(), TEST_SEED, 'computer', spied(modules, log));
    ride(sim, new TestRider(), (state) => state.clock.tick === at);
    return { sim, log, at };
  }

  it('a fatal hit wins over the tick\'s chest and hands: none opens, and the run ends by death', () => {
    const { sim, at } = fallOn(false);
    expect(sim.state.run.phase).toBe('defeat');
    expect(sim.state.run.end?.route).toBe('death');
    expect(sim.state.run.end?.tick).toBe(at);
    expect(sim.state.run.overlay).toBeNull();
    expect(sim.state.field.touchedChests.length).toBe(1);
    expect(sim.state.xp.handQueue.length).toBeGreaterThan(0);
    expect(sim.state.log.checkpoints[sim.state.log.checkpoints.length - 1]!.why).toBe('end');
  });

  it('the revive is resolved first, then the touched chest, then the earned hands, then combat', () => {
    const { sim, log, at } = fallOn(true);
    expect(sim.state.run.overlay?.kind).toBe('revive');
    const order: string[] = ['revive'];
    log.length = 0;
    sim.step([{ type: 'prompt', prompt: 'revive', rise: true }]);
    order.push(sim.state.run.overlay?.kind ?? 'none');
    sim.step([{ type: 'prompt', prompt: 'chestCollect' }]);
    order.push(sim.state.run.overlay?.kind ?? 'none');
    sim.step([{ type: 'pick', position: 0 }]);
    order.push(sim.state.run.overlay?.kind ?? 'none');
    expect(sim.state.clock.tick).toBe(at);
    sim.step([{ type: 'pick', position: 0 }]);
    order.push(sim.state.run.overlay?.kind ?? 'none');
    expect(order).toEqual(['revive', 'chest', 'hand', 'hand', 'none']);
    expect(sim.state.clock.tick).toBe(at + 1);
    expect(sim.state.run.phase).toBe('live');
    // (Ahead of the chest, as of each hand, the loop asks whether a middle boss falls: BossModule.falling, Dec 11, 2026.)
    expect(log.slice(0, 3)).toEqual(['rider.overlayInput', 'boss.falling', 'chests.open']);
  });

  it('Fall at the revive prompt ends the run by death and opens nothing', () => {
    const { sim } = fallOn(true);
    sim.step([{ type: 'prompt', prompt: 'revive', rise: false }]);
    expect(sim.state.run.end?.route).toBe('death');
    expect(sim.state.run.overlay).toBeNull();
    expect(sim.state.field.touchedChests.length).toBe(1);
  });

  it('a module that neither opens a queued hand nor takes it off the queue is named, not asked for ever', () => {
    const modules: Modules = { ...stubModules(), field: scriptedField({ hands: [ticksOf(1)], chests: [] }), cards: { ...stubCards, openHand: () => {} } };
    const sim = testSim(modules);
    idle(sim, ticksOf(1) - 1);
    expect(() => sim.step()).toThrow(/cards\.openHand/);
  });
});
