// The seam of the app: a caller makes the game's core, starts a run on the stubs, queues inputs, advances
// and reads the state's hash; the run records itself as a replay file that plays back to the same hash.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { CUES_OF_TODAY } from '../../src/sound/pairing';
import { soundCues } from '../../src/data/index';
import { STEER_GRID, buildModules, checkReplay, firstRideStart, hashState, stepHz } from '../../src/sim/index';
import { referenceWindow, referenceSize } from '../../src/ui/window-rule';

const ref = referenceSize('computer');
const wide = referenceWindow('wide', { width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt });
const SEED = 7; // a test's seed: any whole number
const make = () => createCore({ window: wide, seed: SEED });

describe('the core of the app on the stubs', () => {
  it('starts on the Title of a first launch and has no run', () => {
    const core = make();
    expect(core.screen()).toEqual({ id: 'title', moment: 'first_ride' });
    expect(core.state()).toBeNull();
    expect(core.stateHash()).toBeNull();
    expect(core.replay()).toBeNull();
    expect(core.step()).toBe(false);
  });

  it('starts a run, takes queued inputs at their ticks, and its hash is the contract\'s', () => {
    const core = make();
    core.startRun(firstRideStart(), SEED, 'computer');
    const second = stepHz();
    core.queueInputs([{ type: 'steer', x: STEER_GRID, y: 0, tick: 0 }, { type: 'steer', x: 0, y: 0, tick: second }]);
    for (let i = 0; i < second * 2; i++) expect(core.step()).toBe(true);
    const state = core.state()!;
    expect(state.run.gateTick).toBe(second * 2);
    expect(core.stateHash()).toBe(hashState(state));
    const file = core.replay()!;
    expect(file.inputs.map((i) => i.tick)).toEqual([0, second]);
    expect(file.seed).toBe(SEED);
    expect(file.steps).toBe(second * 2);
    const check = checkReplay(file, buildModules());
    expect(check.equal).toBe(true);
    expect(core.screen().id).toBe('hud');
  });

  it('a replay plays to the hash of the run it was kept from, whatever the devices do meanwhile (the autopilot)', () => {
    const first = make();
    first.act('menu.title.ride');
    const second = stepHz();
    for (let i = 0; i < second * 2; i++) {
      if (i === second) first.steer(STEER_GRID, 0);
      if (i === second + second / 2) first.act('pause');
      first.step();
    }
    const file = first.replay()!;
    expect(file.inputs.length).toBeGreaterThan(0);
    const again = make();
    again.setPlayback(true);
    again.startRun(file.start, file.seed, file.capRow);
    again.queueInputs(file.inputs);
    for (let i = 0; i < file.steps; i++) {
      // The devices of the page, pressed all the while: none of it reaches the rules.
      again.steer(0, STEER_GRID);
      again.press({ type: 'pause' });
      expect(again.act('pause')).toBe('none');
      again.setControllerLost(true);
      again.step();
    }
    expect(again.stateHash()).toBe(first.stateHash());
    expect(again.replay()!.inputs).toEqual(file.inputs);
    expect(again.screen()).toEqual(first.screen());
  });

  it('a screen opened from outside leaves the run on hand: nothing steps under it, and the Title opened so is the live Title', () => {
    const core = make();
    core.act('menu.title.ride');
    expect(core.step()).toBe(true);
    core.openScreen('pause', 'pause_build');
    expect(core.fixed()).toBe(true);
    expect(core.state()).toBeNull();
    expect(core.step()).toBe(false);
    core.act('menu.title.ride');
    core.openScreen('title', 'first_ride');
    expect(core.fixed()).toBe(false);
    expect(core.state()).toBeNull();
    expect(core.screen()).toEqual({ id: 'title', moment: 'first_ride' });
    expect(core.act('menu.title.ride')).toBe('screen');
    expect(core.step()).toBe(true);
  });

  it('counts only sound events the plan\'s sound list holds', () => {
    const ids = new Set(Object.keys(soundCues));
    for (const id of CUES_OF_TODAY) expect(ids.has(id), id).toBe(true);
    const core = make();
    core.startRun(firstRideStart(), SEED, 'computer');
    const counts = core.soundCounts();
    expect(Object.keys(counts).length).toBeGreaterThan(0);
    for (const id of Object.keys(counts)) expect(ids.has(id), id).toBe(true);
  });

  it('Title\'s Ride on a first launch goes straight into the level, with the model\'s way off', () => {
    const core = make();
    expect(core.act('menu.title.ride')).toBe('screen');
    const state = core.state()!;
    expect(state.meta.start.firstRun).toBe(true);
    expect(state.meta.start.modelWay).toBe(false);
    expect(state.meta.start.level).toBe(firstRideStart().level);
    expect(state.meta.seed).toBe(SEED);
  });

  it('a seed given for the next run is taken once', () => {
    const core = make();
    core.seedNextRun(SEED + 1);
    core.act('menu.title.ride');
    expect(core.state()!.meta.seed).toBe(SEED + 1);
  });
});
