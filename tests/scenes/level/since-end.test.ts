// After a run's end the world stands, and the picture's `now` with it; the gate counts on. A painter is
// handed the gate's ticks since the end apart, on the sink: `sinceEnd` (kit/REQUESTS.md R79; the lead's ruling
// of Dec 3, 2026, 12:58 PM MT: "sink.now stands with the world; the fall is timed apart by ONE new optional
// field on the sink, sinceEnd ... the gate's ticks since the run's end, absent while the run lives").
// Proved on a ride of the real rules to its death, and by hand on a state that holds an end and no
// checkpoint of it. Every expected value is read from the rules' state; the counts of steps and the shares
// between two steps are the test's own, no numbers of the game.
// THE PAGE'S OWN END (the lead's order of Dec 6, 2026, 7:39 AM MT, on the fault found that morning: on the
// real page the knight stood as a white standing shape through the death moment and under Defeat). The app
// takes NO step of the rules after the one that ends the run (src/app/core.ts; tests/app/death-moment.test.ts
// holds the gate's tick unchanged through the moment), so there the gate does not count on, `sinceEnd` never
// passed one tick and the painter held the fall's first picture. The cure: the app tells the scene the steps
// of its loop since the end by one door of the scene's view (setSinceEnd), and `sinceEnd` is that count
// where told, else the gate's as before; no rule, hash or replay changes. Held on a ride of the real rules
// to its death that is stepped no more, with the fall read by the painter's own rule (src/world/rider,
// fallAt) over the moment's length from the data; and by hand.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldPainter } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import { gateClosed, ticksOf } from '../../../src/sim/contract/index';
import type { InputBody, State } from '../../../src/sim/contract/index';
import { buildModules, createSim, firstRideStart, viewOf } from '../../../src/sim/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { END_CHECKPOINT, RIDER_STATE, endGateTick } from '../../../src/scenes/level/kinds';
import { STANDS_AT } from '../../../src/scenes/level/model';
import { ANY, register, unregister } from '../../../src/world/index';
import { fallAt } from '../../../src/world/rider/index';
import { PHASE_1_WINDOWS, aspectOf, windowPx } from './run';

type ViewModule = typeof import('../../../src/scenes/level/view');
let viewModule: ViewModule;
beforeAll(async () => {
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  viewModule = await import('../../../src/scenes/level/view');
});

/** What the knight's painter is handed at a picture. */
interface Seen { now: number | undefined; sinceEnd: number | undefined; state: string | undefined; has: boolean; item: WorldItem }
const seen: Seen[] = [];
const painter: WorldPainter = (it, s) => { seen.push({ now: s.now, sinceEnd: s.sinceEnd, state: it.state, has: 'sinceEnd' in s, item: { ...it } }); };
/** The door the app tells its own count by (the lead's order of Dec 6, 2026, 7:39 AM MT): the view's own member, so a view without it does not build. */
const tell = (scene: { setSinceEnd(steps: number | null): void }, steps: number | null): void => { scene.setSinceEnd(steps); };
afterEach(() => { unregister('rider', ANY, ANY); seen.length = 0; });

/** Steps looked at after the end, and shares between two steps a picture is asked at: the test's own. */
const AFTER = 6;
const SHARES = [0, 0.25, 1] as const;

/** The answer to whatever stands open: Rise again at the prompt, the first choice of every other; else he stands. */
function answer(state: State): InputBody[] {
  const overlay = state.run.overlay;
  if (overlay === null) return [];
  if (state.run.gateTick < overlay.inputFrom) return [];
  if (overlay.kind === 'revive') return [{ type: 'prompt', prompt: 'revive', rise: true }];
  if (overlay.kind === 'chest') {
    if (overlay.stage === 'reveal') return [{ type: 'skip' }];
    if (overlay.stage === 'choice') return [{ type: 'prompt', prompt: 'chestChoice', choice: overlay.choices[0] ?? null }];
    return [{ type: 'prompt', prompt: 'chestCollect' }];
  }
  if (overlay.banishAsk !== null) return [{ type: 'cancel' }];
  if (overlay.cards.length === 0) return [{ type: 'skip' }];
  return [{ type: 'pick', position: 0 }];
}

function last(): Seen {
  return seen[seen.length - 1]!;
}

/** A whole ride of the rules in one test: the machine's time for it, on a busy machine too (no number of the game). */
const LONG_TEST_MS = 240_000;
/** The limit of a test of this file that rides no loop, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT). */
const TEST_MS = 60_000;

describe('the gate\'s ticks since a run\'s end, on the sink (R79)', () => {
  it('on a ride of the real rules to its death: absent while the run lives; from the step of the end the gate\'s count from the rules\' checkpoint, one a step, while `now` stands', () => {
    register('rider', ANY, ANY, painter);
    const name = PHASE_1_WINDOWS[0];
    const px = windowPx(name);
    const sim = createSim({ ...firstRideStart(), view: viewOf(aspectOf(name)) }, 1, 'computer', buildModules());
    const state: State = sim.state;
    const scene = new viewModule.LevelView();
    scene.resize(px.width, px.height);
    // The most steps the test's ride takes: twice a level's length (a step under a prompt is no tick).
    const MOST = ticksOf(settingNumber('level_length_s')) * 2;
    let steps = 0;
    while (state.run.end === null && steps < MOST) {
      const report = sim.step(answer(state));
      steps++;
      scene.tick(state, report.events);
      // A picture now and then while he lives, and at the last step: none says a count.
      if (state.run.end === null && steps % ticksOf(1) === 0) {
        scene.draw(state, SHARES[1]);
        // Under a hand the world stands and `now` with it; while it runs `now` is the loop's share on.
        expect([last().sinceEnd, last().has, last().now]).toEqual([undefined, false, state.clock.tick + (gateClosed(state) ? STANDS_AT : SHARES[1])]);
        expect(endGateTick(state)).toBeUndefined();
      }
    }
    const end = state.run.end!;
    expect(end).not.toBeNull();
    expect(end.route).toBe('death');
    // The rules' own gate tick of the end: the one checkpoint written for it.
    const points = state.log.checkpoints.filter((c) => c.why === END_CHECKPOINT);
    expect(points.length).toBe(1);
    expect(endGateTick(state)).toBe(points[0]!.gateTick);
    // The step that ended the run: no gate tick has passed.
    expect(state.run.gateTick).toBe(points[0]!.gateTick);
    const worldTick = state.clock.tick;
    for (let k = 0; k <= AFTER; k++) {
      if (k > 0) {
        const report = sim.step([]);
        expect(report.worldTick).toBe(false);
        scene.tick(state, report.events);
      }
      expect(state.clock.tick).toBe(worldTick);
      for (const share of SHARES) {
        scene.draw(state, share);
        const got = last();
        // The count is the gate's, from the checkpoint, with the share; k steps after the end it is k.
        expect(got.sinceEnd).toBe(state.run.gateTick - points[0]!.gateTick + share);
        expect(got.sinceEnd).toBe(k + share);
        // `now` stands with the world: the same at every step after the end, and at every share (a world
        // that stands is drawn at the end of its last tick: the lead's ruling of Dec 4, 2026, 12:44 AM MT).
        expect(gateClosed(state)).toBe(true);
        expect(got.now).toBe(worldTick + STANDS_AT);
        expect(got.state).toBe(RIDER_STATE.down);
      }
    }
    // A view that saw no tick of the ride says the same count from the state alone.
    const fresh = new viewModule.LevelView();
    fresh.resize(px.width, px.height);
    fresh.draw(state, SHARES[0]);
    expect(last().sinceEnd).toBe(AFTER);
    fresh.destroy();
    scene.destroy();
  }, LONG_TEST_MS);

  it('by hand: absent with no end (RED CONTROL); an end with no checkpoint of it is counted from the gate\'s tick this view first drew it at; a reset and a run that lives again forget it', () => {
    register('rider', ANY, ANY, painter);
    const name = PHASE_1_WINDOWS[0];
    const px = windowPx(name);
    const { state, events } = demoScene(aspectOf(name));
    const scene = new viewModule.LevelView();
    scene.resize(px.width, px.height);
    scene.tick(state, events);
    scene.draw(state, SHARES[1]);
    expect(state.run.end).toBeNull();
    expect([last().sinceEnd, last().has]).toEqual([undefined, false]);
    // The gate moved while the run lived: nothing of it is counted.
    state.run.gateTick += AFTER;
    scene.draw(state, SHARES[0]);
    expect(last().sinceEnd).toBeUndefined();
    // An end, no checkpoint of it in the log: from this picture on.
    expect(state.log.checkpoints.some((c) => c.why === END_CHECKPOINT)).toBe(false);
    state.run.end = { route: 'clear', tick: state.clock.tick, bankedGold: 0, runLevel: state.xp.level, kills: state.stats.kills };
    const first = state.run.gateTick;
    for (let k = 0; k <= AFTER; k++) {
      state.run.gateTick = first + k;
      for (const share of SHARES) {
        scene.draw(state, share);
        expect(last().sinceEnd).toBe(k + share);
        expect(last().now).toBe(state.clock.tick + share);
        // An end that is no death: the count stands on the sink, the knight says no fall.
        expect(last().state).toBeUndefined();
      }
    }
    // A checkpoint of the end in the log is the rules' word: it is taken before the view's own first sight.
    state.log.checkpoints.push({ gateTick: first - AFTER, tick: state.clock.tick, why: END_CHECKPOINT, hash: '' });
    scene.draw(state, SHARES[0]);
    expect(last().sinceEnd).toBe(state.run.gateTick - (first - AFTER));
    state.log.checkpoints.pop();
    // A reset forgets the first sight: counted again from the next picture.
    scene.reset();
    scene.tick(state, []);
    scene.draw(state, SHARES[0]);
    expect(last().sinceEnd).toBe(SHARES[0]);
    // A run that lives again: absent, and the next end is counted from its own first picture.
    state.run.end = null;
    scene.draw(state, SHARES[0]);
    expect([last().sinceEnd, last().has]).toEqual([undefined, false]);
    scene.destroy();
  }, TEST_MS);

  it('as the page ends a ride (no step of the rules after the end): untold, the gate that stands holds the fall at its first picture (RED CONTROL); told the app\'s count, the fall plays through the moment and lies at its end, and the state is not touched', () => {
    register('rider', ANY, ANY, painter);
    const name = PHASE_1_WINDOWS[0];
    const px = windowPx(name);
    const sim = createSim({ ...firstRideStart(), view: viewOf(aspectOf(name)) }, 1, 'computer', buildModules());
    const state: State = sim.state;
    const scene = new viewModule.LevelView();
    scene.resize(px.width, px.height);
    // Bound: twice a level's length (a step under a prompt is no tick).
    const MOST = ticksOf(settingNumber('level_length_s')) * 2;
    for (let steps = 0; state.run.end === null && steps < MOST; steps++) scene.tick(state, sim.step(answer(state)).events);
    expect(state.run.end?.route).toBe('death');
    const gate = state.run.gateTick;
    const worldTick = state.clock.tick;
    const points = state.log.checkpoints.length;
    /** The death moment's length in the rules' ticks, the painter's own divisor (src/world/rider, the fall). */
    const moment = ticksOf(settingNumber('death_moment_s'));
    expect(moment).toBeGreaterThan(AFTER);
    const fallNow = (): string => JSON.stringify(fallAt(last().item, last().sinceEnd, moment));
    // RED CONTROL, the fault as the page showed it: nobody tells a count and the rules take no step, so the
    // gate stands, every picture says the share alone and the fall is the same picture at each.
    const untold = new Set<string>();
    for (let k = 0; k <= moment; k++) {
      scene.draw(state, SHARES[0]);
      expect(last().sinceEnd).toBe(SHARES[0]);
      expect(last().state).toBe(RIDER_STATE.down);
      untold.add(fallNow());
    }
    // One picture alone.
    expect([...untold]).toEqual([[...untold][0]]);
    // THE RULE: the app tells the steps of its loop since the end, one a call; the count on the sink is that
    // count with the loop's share, and the painter's fall moves with it.
    const told = new Set<string>();
    let first = '';
    for (let k = 0; k <= moment; k++) {
      tell(scene, k);
      for (const share of SHARES) {
        scene.draw(state, share);
        expect(last().sinceEnd, `${k} steps after the end, share ${share}`).toBe(k + share);
        // `now` stands with the world, as before.
        expect(last().now).toBe(worldTick + STANDS_AT);
        expect(last().state).toBe(RIDER_STATE.down);
        told.add(fallNow());
        if (first === '') first = fallNow();
      }
    }
    // The fall played: more pictures than one, the first the one the fault held, the last the fall's own last
    // picture (the painter's word where the moment is spent: fallAt with no count).
    expect(untold.has(first)).toBe(true);
    expect(told.size).toBeGreaterThan(untold.size);
    expect(fallNow()).toBe(JSON.stringify(fallAt(last().item, undefined, moment)));
    expect(fallNow()).not.toBe(first);
    // Under Defeat the count goes on and he lies as he lay.
    const lying = fallNow();
    tell(scene, moment + AFTER);
    scene.draw(state, SHARES[1]);
    expect(last().sinceEnd).toBe(moment + AFTER + SHARES[1]);
    expect(fallNow()).toBe(lying);
    // Nothing of the rules was touched: the gate, the world's tick and the log stand as the lethal step left them.
    expect([state.run.gateTick, state.clock.tick, state.log.checkpoints.length]).toEqual([gate, worldTick, points]);
    // The word taken back: the gate's count again, as before the door.
    tell(scene, null);
    scene.draw(state, SHARES[1]);
    expect(last().sinceEnd).toBe(state.run.gateTick - endGateTick(state)! + SHARES[1]);
    scene.destroy();
  }, LONG_TEST_MS);

  it('by hand: a told count stands over the gate\'s for every end, says nothing while the run lives, outlives a reset, and a count that is no count throws', () => {
    register('rider', ANY, ANY, painter);
    const name = PHASE_1_WINDOWS[0];
    const px = windowPx(name);
    const { state, events } = demoScene(aspectOf(name));
    const scene = new viewModule.LevelView();
    scene.resize(px.width, px.height);
    scene.tick(state, events);
    // While the run lives a told count says nothing (RED CONTROL of the bed: absent).
    tell(scene, AFTER);
    scene.draw(state, SHARES[1]);
    expect(state.run.end).toBeNull();
    expect([last().sinceEnd, last().has]).toEqual([undefined, false]);
    // An end: the told count, whatever the gate does meanwhile.
    state.run.end = { route: 'death', tick: state.clock.tick, bankedGold: 0, runLevel: state.xp.level, kills: state.stats.kills };
    for (let k = 0; k <= AFTER; k++) {
      tell(scene, k);
      state.run.gateTick += AFTER;
      for (const share of SHARES) {
        scene.draw(state, share);
        expect(last().sinceEnd, `${k}, share ${share}`).toBe(k + share);
      }
    }
    // A reset keeps the app's word (the app tells it before every picture; the scene forgets only its own first sight).
    scene.reset();
    scene.tick(state, []);
    scene.draw(state, SHARES[0]);
    expect(last().sinceEnd).toBe(AFTER + SHARES[0]);
    // A run that lives again: absent, though a count is still told.
    state.run.end = null;
    scene.draw(state, SHARES[0]);
    expect([last().sinceEnd, last().has]).toEqual([undefined, false]);
    // A count that is no count is a fault of the caller, said loudly.
    for (const bad of [-AFTER, Number.NaN, Number.POSITIVE_INFINITY]) expect(() => scene.setSinceEnd(bad), String(bad)).toThrow();
    // A count that threw changed nothing: the word before it stands.
    state.run.end = { route: 'clear', tick: state.clock.tick, bankedGold: 0, runLevel: state.xp.level, kills: state.stats.kills };
    scene.draw(state, SHARES[0]);
    expect(last().sinceEnd).toBe(AFTER + SHARES[0]);
    scene.destroy();
  }, TEST_MS);
});
