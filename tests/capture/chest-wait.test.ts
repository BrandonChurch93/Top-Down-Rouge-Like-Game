// THE JUDGED RIDER WAITS THROUGH THE SHOW OF THE FIRST CHEST OF A RIDE (the lead's order of Dec 6, 2026,
// 9:35 PM MT: "on that recording the judged rider WAITS THROUGH THE SHOW OF THE FIRST CHEST of each ride (he
// presses Collect 20 steps after the chest opens today, so no judged ride shows the lid, the burst or the
// peak) ...; at later chests he presses as today"). The cards and chests builder's line of 9:38 PM MT: on a
// live ride nobody needs to press: the app itself sends the rules one `skip` on the step its show ends, and
// the summary takes a press after the rules' guard; on a tape played back the app sends none, the tape's own
// skip ends it. A ride under Node has no app, so the recorder plays the app's part for that one chest:
// tools/lib/judged-ride.mjs, waitingRun, over the app's own player of the show (src/app/chest-show/player.ts).
// Proved twice: by doubles, what reaches the rules and when; and by a ride of the first level through the real
// rules to the end of its first chest, played again by the app's own core WITHOUT the skip, which must send it
// itself at the same tick.
// No number of the game is typed: the show's length is the app's schedule's, the counts of places the data's,
// the level the data's first, the seed and the windows config/showcase.json's. The double's guard is a number
// of the double's own. Nothing here reads the view or the field's zoom: a chest's show counts steps alone.
// One ride more is named by its level and its seed (FIRST_CHEST_RIDES, a PICK there): a ride whose first chest
// holds a choice; the config names no ride as such.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { SHOW_PEAK, findMoment } from '../../tools/lib/judged-find.mjs';
import { chestShowOf, firstChestFault, firstChestSeen, firstChestShowAt, raisesOf, recordRide, traceOf, waitingRun, windowStart } from '../../tools/lib/judged-ride.mjs';
import { configWindows } from '../../tools/lib/views-read.mjs';
import * as bots from '../../bots/index';
import { createCore } from '../../src/app/core';
import * as showData from '../../src/app/chest-show/data';
import { chestShow } from '../../src/app/chest-show/index';
import * as showPlayer from '../../src/app/chest-show/player';
import * as dataIndex from '../../src/data/index';
import type { InputBody, InputEvent, ReplayFile, State } from '../../src/sim/contract/index';
import * as simState from '../../src/sim/contract/state';
import * as sim from '../../src/sim/index';
import * as hudTop from '../../src/ui/hud-top';
import * as windowRule from '../../src/ui/window-rule';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game: its last test rides the first level through the real loop to its first chest and has the app's own
 * core play that stretch again (the lead's rule of Dec 4, 2026, 1:22 AM MT: at least 240,000 for a test that
 * rides the real loop).
 */
const RIDE_AND_PLAY_LIMIT_MS = 480_000;
vi.setConfig({ testTimeout: RIDE_AND_PLAY_LIMIT_MS, hookTimeout: RIDE_AND_PLAY_LIMIT_MS });

const ROOT = join(import.meta.dirname, '..', '..');
type Config = { seed: number; windows: Record<string, { width: number; height: number }> };
const cfg = JSON.parse(readFileSync(join(ROOT, 'config/showcase.json'), 'utf8')) as Config;
const windows = configWindows(cfg) as Record<string, { width: number; height: number }>;
const data = sim.buildData();
const level = sim.firstRideStart(data).level;
const io = { read: (file: string) => readFileSync(join(ROOT, file), 'utf8') };

const modules: Record<string, object> = {
  'src/ui/window-rule.ts': windowRule, 'src/ui/hud-top.ts': hudTop, 'src/data/index.ts': dataIndex, 'bots/index.ts': bots,
  'src/app/chest-show/player.ts': showPlayer, 'src/app/chest-show/data.ts': showData, 'src/sim/contract/state.ts': simState,
};
const rules = { sim, data, load: async (file: string) => modules[file]! };

/** The app's schedule's length of the show of a chest that opens, in steps, as the settings stand in a new save. */
const showSteps = (places: number, ready: boolean): number =>
  chestShow({ places, ready, chosen: 'none', quickChests: false, reduceMotion: simState.optionOn({} as State, data, 'reduceMotion'), reduceMotionAt: null, flashing: false, skipAt: null }, showData.showData()).steps;
/** The counts of places a chest may hold, as the show's data names them. */
const counts = showData.showData().counts;

const COLLECT: InputBody = { type: 'prompt', prompt: 'chestCollect' };
const SKIP: InputBody = { type: 'skip' };
/** The presses that end a reveal in the rules (src/sim/chests/index.ts, overlayInput). */
const pressed = (body: { type: string }): boolean => body.type === 'skip' || body.type === 'confirm' || body.type === 'prompt';

/** The double's guard in calls of step(): a number of the double's own, no number of the game. */
const DOUBLE_GUARD = 3;

type Chest = { chestId: number; count: number; stage: 'reveal' | 'summary' | 'choice'; choices?: string[]; guard?: number };
/**
 * A run by a double: it holds what a chest's overlay holds in the rules and does with a press what the rules
 * do (src/sim/chests/index.ts, overlayInput: a press on the reveal past the guard goes to the decision and
 * arms the guard anew; Collect on the summary past the guard closes the chest; a choice past the guard goes to
 * the summary). `opens` names the call of step() in which a chest opens. It keeps every list of inputs it took.
 */
function doubleRun(opens: Record<number, Chest>) {
  const state = { run: { overlay: null as null | Record<string, unknown>, pause: null as null | object, gateTick: 0, end: null }, field: { chests: [] as { id: number; baseGold: number }[] } };
  const taken: InputBody[][] = [];
  const stages: (string | null)[] = [];
  let guard = DOUBLE_GUARD;
  const run = {
    state,
    replay: () => ({ taken }),
    step(inputs: InputBody[]) {
      const call = taken.length;
      taken.push([...inputs]);
      for (const input of inputs) {
        const open = state.run.overlay;
        if (open === null || state.run.pause !== null) break;
        const early = state.run.gateTick < (open['inputFrom'] as number);
        if (open['stage'] === 'reveal') {
          if (!pressed(input) || early) continue;
          open['stage'] = (open['choices'] as string[]).length > 0 ? 'choice' : 'summary';
          open['inputFrom'] = state.run.gateTick + guard;
        } else if (open['stage'] === 'choice') {
          if (input.type !== 'prompt' || input.prompt !== 'chestChoice' || early) continue;
          open['stage'] = 'summary';
          open['inputFrom'] = state.run.gateTick + guard;
        } else if (input.type === 'prompt' && input.prompt === 'chestCollect' && !early) state.run.overlay = null;
      }
      const chest = opens[call];
      if (chest !== undefined) {
        guard = chest.guard ?? DOUBLE_GUARD;
        state.field.chests.push({ id: chest.chestId, baseGold: 0 });
        state.run.overlay = { kind: 'chest', chestId: chest.chestId, stage: chest.stage, count: chest.count, choices: chest.choices ?? [], places: [], redraws: 0, inputFrom: state.run.gateTick + guard };
      }
      state.run.gateTick += 1;
      stages.push(state.run.overlay === null ? null : (state.run.overlay['stage'] as string));
      return { events: [] };
    },
  };
  return { run, state, taken, stages };
}

/** A rider more eager than the riders': he presses Collect before every call while a chest stands, and a choice on a choice. */
const eager = (state: { run: { overlay: null | Record<string, unknown>; pause: null | object } }): InputBody[] => {
  const open = state.run.overlay;
  if (state.run.pause !== null) return [{ type: 'resume' }];
  if (open === null) return [{ type: 'steer', x: 1, y: 0 }];
  if (open['stage'] === 'choice') return [{ type: 'prompt', prompt: 'chestChoice', choice: (open['choices'] as string[])[0] ?? null } as InputBody];
  return [COLLECT];
};

/** Calls of step() by the eager rider through a run until no chest stands and `after` more calls went by; bounded. */
function rideDouble(run: { state: Parameters<typeof eager>[0]; step: (inputs: InputBody[]) => unknown }, calls: number): void {
  for (let n = 0; n < calls; n++) run.step(eager(run.state));
}

describe('the waiting run, by doubles: what reaches the rules under the first chest of a ride', () => {
  it('the counts of places the data names give shows of different lengths, so that the cases below are told apart', () => {
    const lengths = counts.map((places) => showSteps(places, false));
    expect(counts.length).toBeGreaterThan(1);
    expect(new Set(lengths).size).toBe(lengths.length);
    for (const steps of lengths) expect(steps).toBeGreaterThan(DOUBLE_GUARD);
  });

  it('the show\'s length does not read Flashing: the one word of the app the rules do not hold changes no step', () => {
    for (const places of counts) {
      for (const ready of [false, true]) {
        const ask = { places, ready, chosen: 'none' as const, quickChests: false, reduceMotion: false, reduceMotionAt: null, skipAt: null };
        expect(chestShow({ ...ask, flashing: true }, showData.showData()).steps).toBe(chestShow({ ...ask, flashing: false }, showData.showData()).steps);
      }
    }
  });

  it.each(counts)('a first chest of %i places: no press reaches the rules from its opening to the step the app\'s show ends, one skip goes with that step, and Collect is the rider\'s after it', async (places) => {
    const show = await chestShowOf(rules);
    const before = DOUBLE_GUARD + 1;
    const d = doubleRun({ [before]: { chestId: 1, count: places, stage: 'reveal' } });
    const steps = showSteps(places, false);
    rideDouble(waitingRun(d.run, show), before + steps + DOUBLE_GUARD + 2);
    // The calls after the opening and before the show's end: nothing of the rider's reaches the rules.
    for (let call = before + 1; call < before + steps; call++) expect(d.taken[call], `call ${call - before} after the opening`).toEqual([]);
    for (let call = before; call < before + steps; call++) expect(d.stages[call], `after call ${call - before}`).toBe('reveal');
    // The step the app's show ends on: its one skip, and the rules go to their summary.
    expect(d.taken[before + steps]).toEqual([SKIP]);
    expect(d.stages[before + steps]).toBe('summary');
    // From there the rider presses as he does today, and the rules' guard takes his Collect.
    for (let call = before + steps + 1; call <= before + steps + DOUBLE_GUARD; call++) expect(d.taken[call]).toEqual([COLLECT]);
    expect(d.stages[before + steps + DOUBLE_GUARD - 1]).toBe('summary');
    expect(d.stages[before + steps + DOUBLE_GUARD]).toBeNull();
    expect(d.taken.flat().filter((i) => i.type === 'skip').length).toBe(1);
  });

  it('where the rules\' guard is longer than the show, the skip is sent on the first call the guard is over, and on none before', async () => {
    const show = await chestShowOf(rules);
    const places = counts[0]!;
    const steps = showSteps(places, false);
    const guard = steps + DOUBLE_GUARD;
    const d = doubleRun({ 0: { chestId: 1, count: places, stage: 'reveal', guard } });
    rideDouble(waitingRun(d.run, show), guard + 2);
    // The chest opens in call 0 with the gate at 0: its guard is over on the call that finds the gate at `guard`.
    for (let call = 1; call < guard; call++) expect(d.taken[call], `call ${call}`).toEqual([]);
    expect(d.taken[guard]).toEqual([SKIP]);
    expect(d.stages[guard]).toBe('summary');
  });

  it('a first chest with a change ready: the show is the schedule\'s shorter one, and the choice is the rider\'s', async () => {
    const show = await chestShowOf(rules);
    const places = counts[0]!;
    const steps = showSteps(places, true);
    expect(steps).toBeLessThan(showSteps(places, false));
    const d = doubleRun({ 0: { chestId: 1, count: places, stage: 'reveal', choices: ['a made-up change'] } });
    rideDouble(waitingRun(d.run, show), steps + 2 * DOUBLE_GUARD + 2);
    for (let call = 1; call < steps; call++) expect(d.taken[call], `call ${call}`).toEqual([]);
    expect(d.taken[steps]).toEqual([SKIP]);
    expect(d.stages[steps]).toBe('choice');
    expect(d.taken[steps + 1]).toEqual([{ type: 'prompt', prompt: 'chestChoice', choice: 'a made-up change' }]);
  });

  it('while Pause stands over the show its count stands, and what the rider sends under it goes through', async () => {
    const show = await chestShowOf(rules);
    const places = counts[0]!;
    const steps = showSteps(places, false);
    const held = DOUBLE_GUARD + 2;
    const d = doubleRun({ 0: { chestId: 1, count: places, stage: 'reveal' } });
    const run = waitingRun(d.run, show);
    run.step(eager(d.state));
    run.step(eager(d.state));
    d.state.run.pause = { stage: 'menu' };
    for (let n = 0; n < held; n++) run.step(eager(d.state));
    d.state.run.pause = null;
    rideDouble(run, steps + 2);
    for (let call = 2; call < 2 + held; call++) expect(d.taken[call]).toEqual([{ type: 'resume' }]);
    expect(d.taken.findIndex((inputs) => inputs.some((i) => i.type === 'skip'))).toBe(steps + held);
  });

  it('a later chest of the ride is pressed as today: every input goes through as the rider gave it', async () => {
    const show = await chestShowOf(rules);
    const places = counts[0]!;
    const steps = showSteps(places, false);
    const second = steps + 2 * DOUBLE_GUARD + 2;
    const calls = second + 3 * DOUBLE_GUARD;
    const opens = { 0: { chestId: 1, count: places, stage: 'reveal' as const }, [second]: { chestId: 2, count: places, stage: 'reveal' as const } };
    const waited = doubleRun(opens);
    rideDouble(waitingRun(waited.run, show), calls);
    const plain = doubleRun(opens);
    rideDouble(plain.run, calls);
    // The second chest of the waiting ride, call for call, is the second chest of a ride that never waits.
    expect(waited.stages[second - 1]).toBeNull();
    expect(waited.taken.slice(second)).toEqual(plain.taken.slice(second));
    expect(waited.stages.slice(second)).toEqual(plain.stages.slice(second));
    expect(waited.taken.slice(second).flat().some((i) => i.type === 'skip')).toBe(false);
    // And the plain ride is today's: the reveal of its second chest ends by the rider's press as soon as the guard is over.
    expect(plain.stages[second + DOUBLE_GUARD]).toBe('summary');
  });

  it('a first chest that opens with no reveal (Quick Chests) is not waited on, and the chest after it is not the first', async () => {
    const show = await chestShowOf(rules);
    const places = counts[0]!;
    const second = 3 * DOUBLE_GUARD;
    const calls = second + 3 * DOUBLE_GUARD;
    const opens = { 0: { chestId: 1, count: places, stage: 'summary' as const }, [second]: { chestId: 2, count: places, stage: 'reveal' as const } };
    const waited = doubleRun(opens);
    rideDouble(waitingRun(waited.run, show), calls);
    const plain = doubleRun(opens);
    rideDouble(plain.run, calls);
    expect(waited.taken).toEqual(plain.taken);
    expect(waited.stages).toEqual(plain.stages);
  });

  it('all else of the run is the run\'s own: its state and what it gives of the ride', async () => {
    const show = await chestShowOf(rules);
    const d = doubleRun({});
    const run = waitingRun(d.run, show);
    expect(run.state).toBe(d.state);
    run.step([SKIP]);
    expect(run.replay()).toEqual({ taken: [[SKIP]] });
    expect(d.taken).toEqual([[SKIP]]);
  });
});

describe('the check of a ride played again: what its first chest was, and whether its rider waited', () => {
  type Seen = ReturnType<typeof firstChestSeen>;
  /** What stood before a step: the gate's tick, and Pause or none. */
  const at = (gate: number, paused = false) => ({ gate, paused });
  /** A state by a double with a chest's overlay as the rules hold it, on a new save's settings. */
  const withChest = (chest: null | { chestId: number; count: number; stage: string; inputFrom: number; choices?: string[] }) =>
    ({ run: { overlay: chest === null ? null : { kind: 'chest', choices: [], ...chest } } }) as unknown as State;

  it('the show counted for the check is the app\'s schedule\'s length for each count of places, with a change ready and without', async () => {
    const show = await chestShowOf(rules);
    for (const places of counts) {
      for (const ready of [false, true]) {
        const state = withChest({ chestId: 1, count: places, stage: 'reveal', inputFrom: 0, choices: ready ? ['a change'] : [] });
        expect(show.steps(state, state.run.overlay as never), `${places} places, ready ${ready}`).toBe(showSteps(places, ready));
      }
    }
  });

  it('nothing is kept before a chest opens; the first is kept by its step, its places and the wait it is due: the later of the show\'s end and the rules\' guard', async () => {
    const show = await chestShowOf(rules);
    const places = counts[0]!;
    const steps = showSteps(places, false);
    expect(firstChestSeen(null, withChest(null), 1, at(0), show)).toBeNull();
    const gate = 5;
    const opened = firstChestSeen(null, withChest({ chestId: 4, count: places, stage: 'reveal', inputFrom: gate + DOUBLE_GUARD }), 9, at(gate), show);
    expect(opened).toEqual({ id: 4, step: 9, places, reveal: true, due: steps, held: 0, stood: null });
    // A guard longer than the show: the skip waits for it (waitingRun sends it when the guard is over).
    const long = firstChestSeen(null, withChest({ chestId: 4, count: places, stage: 'reveal', inputFrom: gate + steps + DOUBLE_GUARD }), 9, at(gate), show);
    expect(long!.due).toBe(steps + DOUBLE_GUARD);
  });

  it('the reveal\'s length is kept on the step the rules leave it, and no later chest moves it', async () => {
    const show = await chestShowOf(rules);
    const places = counts[0]!;
    const reveal = { chestId: 4, count: places, stage: 'reveal', inputFrom: DOUBLE_GUARD };
    let seen: Seen = firstChestSeen(null, withChest(reveal), 9, at(0), show);
    for (let step = 10; step < 14; step++) seen = firstChestSeen(seen, withChest(reveal), step, at(0), show);
    expect(seen!.stood).toBeNull();
    seen = firstChestSeen(seen, withChest({ ...reveal, stage: 'summary' }), 14, at(0), show);
    expect(seen!.stood).toBe(14 - 9);
    const kept = { ...seen! };
    seen = firstChestSeen(seen, withChest(null), 15, at(0), show);
    seen = firstChestSeen(seen, withChest({ ...reveal, chestId: 6 }), 16, at(0, true), show);
    seen = firstChestSeen(seen, withChest(null), 17, at(0), show);
    expect(seen).toEqual(kept);
  });

  it('the steps of the reveal that go by under Pause are kept apart and are no part of its length, as the app counts none of its show there', async () => {
    const show = await chestShowOf(rules);
    const reveal = { chestId: 4, count: counts[0]!, stage: 'reveal', inputFrom: DOUBLE_GUARD };
    let seen: Seen = firstChestSeen(null, withChest(reveal), 9, at(0), show);
    const paused = [false, true, true, false];
    paused.forEach((under, i) => { seen = firstChestSeen(seen, withChest(reveal), 10 + i, at(0, under), show); });
    expect(seen!.held).toBe(paused.filter(Boolean).length);
    seen = firstChestSeen(seen, withChest({ ...reveal, stage: 'summary' }), 10 + paused.length, at(0), show);
    expect(seen!.stood).toBe(1 + paused.length - paused.filter(Boolean).length);
  });

  it('a first chest that opens with no reveal is the first and is due no wait; a reveal that the ride ends on has no length', async () => {
    const show = await chestShowOf(rules);
    const places = counts[0]!;
    const quick = firstChestSeen(null, withChest({ chestId: 4, count: places, stage: 'summary', inputFrom: DOUBLE_GUARD }), 9, at(0), show);
    expect(quick).toEqual({ id: 4, step: 9, places, reveal: false, due: null, held: 0, stood: null });
    expect(firstChestSeen(quick, withChest({ chestId: 6, count: places, stage: 'reveal', inputFrom: DOUBLE_GUARD }), 12, at(0), show)).toEqual(quick);
    expect(firstChestFault(quick)).toBeNull();
    expect(firstChestFault(firstChestSeen(null, withChest({ chestId: 4, count: places, stage: 'reveal', inputFrom: DOUBLE_GUARD }), 9, at(0), show))).toBeNull();
  });

  /** The app's schedule of the show of a chest that opens, as the settings stand in a new save. */
  const schedule = (places: number, ready: boolean) =>
    chestShow({ places, ready, chosen: 'none', quickChests: false, reduceMotion: simState.optionOn({} as State, data, 'reduceMotion'), reduceMotionAt: null, flashing: false, skipAt: null }, showData.showData());

  it('the moments counted for a still are the app\'s schedule\'s own, by name, first step and length, and the step the end is told on is its length; a plain chest has one peak and a chest with a change ready none', async () => {
    const show = await chestShowOf(rules);
    for (const places of counts) {
      for (const ready of [false, true]) {
        const state = withChest({ chestId: 1, count: places, stage: 'reveal', inputFrom: 0, choices: ready ? ['a change'] : [] });
        const own = schedule(places, ready);
        const counted = show.moments(state, state.run.overlay as never);
        expect(counted.moments, `${places} places, ready ${ready}`).toEqual(own.moments.map((m) => ({ name: m.name, place: m.place, first: m.first, steps: m.steps })));
        expect(counted.of).toBe(own.steps);
        // The word the still is found by is the app's own for the moment (src/app/chest-show/index.ts, MomentName).
        expect(counted.moments.filter((m: { name: string }) => m.name === SHOW_PEAK).length, `${places} places, ready ${ready}`).toBe(ready ? 0 : 1);
      }
    }
  });

  it('the show\'s step a picture stands on: none before the chest and none once the rules leave the reveal; counted from the opening, and standing while Pause stands', async () => {
    const show = await chestShowOf(rules);
    const places = counts[0]!;
    const own = schedule(places, false);
    const reveal = { chestId: 4, count: places, stage: 'reveal', inputFrom: DOUBLE_GUARD };
    const counted = show.moments(withChest(reveal), withChest(reveal).run.overlay as never);
    expect(firstChestShowAt(null, null, withChest(null), 8)).toBeNull();
    let seen: Seen = firstChestSeen(null, withChest(reveal), 9, at(0), show);
    const first = own.moments[0]!;
    expect(firstChestShowAt(seen, counted, withChest(reveal), 9)).toEqual({ moment: first.name, place: first.place, step: 0, of: own.steps });
    // Two steps on, the second of them under Pause: the show stands one step after its opening.
    seen = firstChestSeen(seen, withChest(reveal), 10, at(0), show);
    seen = firstChestSeen(seen, withChest(reveal), 11, at(0, true), show);
    expect(firstChestShowAt(seen, counted, withChest(reveal), 11)!.step).toBe(1);
    // The peak's first step, by the schedule: the picture that many steps after the opening, the one under Pause apart.
    const peak = own.moments.find((m) => m.name === SHOW_PEAK)!;
    for (let step = 12; step <= 9 + 1 + peak.first; step++) seen = firstChestSeen(seen, withChest(reveal), step, at(0), show);
    expect(firstChestShowAt(seen, counted, withChest(reveal), 9 + 1 + peak.first)).toEqual({ moment: SHOW_PEAK, place: null, step: peak.first, of: own.steps });
    expect(firstChestShowAt(seen, counted, withChest(reveal), 9 + peak.first)!.moment).not.toBe(SHOW_PEAK);
    // A later chest and a chest gone: no show of the first.
    expect(firstChestShowAt(seen, counted, withChest({ ...reveal, chestId: 6 }), 9 + 1 + peak.first)).toBeNull();
    expect(firstChestShowAt(seen, counted, withChest({ ...reveal, stage: 'summary' }), 9 + 1 + peak.first)).toBeNull();
    expect(firstChestShowAt(seen, counted, withChest(null), 9 + 1 + peak.first)).toBeNull();
    // Past the show's last step, while the reveal still stands for the rules' guard: no moment.
    expect(firstChestShowAt(seen, counted, withChest(reveal), 9 + 1 + own.steps)).toBeNull();
  });

  it('a ride with no chest lacks nothing; one whose reveal stood as long as it is due lacks nothing; one that stood shorter or longer is told in words with both lengths', () => {
    expect(firstChestFault(null)).toBeNull();
    const due = showSteps(counts[0]!, false);
    const seen = { id: 4, step: 9, places: counts[0]!, reveal: true, due, held: 0, stood: due };
    expect(firstChestFault(seen)).toBeNull();
    for (const stood of [DOUBLE_GUARD, due + 1]) {
      const words = firstChestFault({ ...seen, stood })!;
      expect(words).toContain(`stood on its reveal for ${stood} steps`);
      expect(words).toContain(`leaves it standing ${due}`);
      expect(words).toContain('opens on step 9');
    }
  });
});

describe('what the recorder hands the riders', () => {
  const ended = { replay: { end: { route: 'clear' } } };
  /** The riders' module with playRun doubled: what it is handed as the run. */
  function doubled() {
    const runs: { waitsFirstChest?: boolean; state: unknown }[] = [];
    const double = { ...bots, playRun: (run: { waitsFirstChest?: boolean; state: unknown }) => { runs.push(run); return ended; } };
    return { runs, rules: { sim, data, load: async (file: string) => (file === 'bots/index.ts' ? double : modules[file]!) } };
  }

  it('a ride that is not asked to wait is handed the rules\' own run, as before', async () => {
    const start = await windowStart(rules, cfg, bots.WINDOW_NAME);
    const d = doubled();
    await recordRide(d.rules, io, { level, rider: bots.RIDER_NAMES[0]!, seed: cfg.seed, start });
    expect(d.runs.length).toBe(1);
    expect(d.runs[0]!.waitsFirstChest).toBeUndefined();
  });

  it('a ride asked to wait through its first chest is handed the waiting run over the rules\' own state', async () => {
    const start = await windowStart(rules, cfg, bots.WINDOW_NAME);
    const d = doubled();
    await recordRide(d.rules, io, { level, rider: bots.RIDER_NAMES[0]!, seed: cfg.seed, start, waitsFirstChest: true });
    expect(d.runs.length).toBe(1);
    expect(d.runs[0]!.waitsFirstChest).toBe(true);
    expect((d.runs[0]!.state as State).meta.seed).toBe(cfg.seed);
  });
  it('makes the rider\'s mind with the switches every rider of bots/ rides with (RIDES_WITH), whether the ride waits or not', async () => {
    // The lead's ruling of Dec 7, 2026, 5:54 AM MT: "the makers whose rides are STORED or SHOWN take RIDES_WITH
    // too ... tools/lib/judged-ride.mjs is yours: spread it into its makeMind". The switches are bots/policy.ts's
    // as they stand there, none named here, and the list may stand empty (the lead's word of 7:18 AM MT): so
    // the riders' module is doubled with a switch of this test's own, which no mind of bots/ knows, and the
    // recorder must hand it on as it would any switch of the list.
    expect(typeof (bots as { RIDES_WITH?: unknown }).RIDES_WITH).toBe('object');
    const own = { aSwitchOfThisTest: true };
    const start = await windowStart(rules, cfg, bots.WINDOW_NAME);
    for (const waits of [false, true]) {
      const asked: Record<string, unknown>[] = [];
      const double = {
        ...bots,
        RIDES_WITH: { ...bots.RIDES_WITH, ...own },
        makeMind: (options: Parameters<typeof bots.makeMind>[0]) => { asked.push(options as unknown as Record<string, unknown>); return bots.makeMind(options); },
        playRun: () => ended,
      };
      const doubledRules = { sim, data, load: async (file: string) => (file === 'bots/index.ts' ? double : modules[file]!) };
      await recordRide(doubledRules, io, { level, rider: bots.RIDER_NAMES[0]!, seed: cfg.seed, start, ...(waits ? { waitsFirstChest: true } : {}) });
      expect(asked.length, `waits ${waits}`).toBe(1);
      expect(asked[0], `waits ${waits}`).toMatchObject({ ...bots.RIDES_WITH, ...own });
      // The ride's own words stand over a switch of the same name: the seed asked is the seed the mind is made with.
      expect(asked[0]!.seed, `waits ${waits}`).toBe(cfg.seed);
    }
    // A module of riders that names no list is refused by name: a recorded ride is never made without it unseen.
    const { RIDES_WITH: _none, ...bare } = bots;
    const bareRules = { sim, data, load: async (file: string) => (file === 'bots/index.ts' ? bare : modules[file]!) };
    await expect(recordRide(bareRules, io, { level, rider: bots.RIDER_NAMES[0]!, seed: cfg.seed, start })).rejects.toThrow(/gives no RIDES_WITH/);
  });
});

/**
 * The rides of the case below: a ride by its level, its rider and its seed, and what the case holds of its first chest.
 * THE FIRST is the ride the case always rode: the data's first level, the riders' first rider, the config's seed;
 * nothing is held of whether its first chest holds a choice (on a new save it holds none today).
 * THE SECOND feeds the arms of a first chest that holds a choice, which the first ride leaves shut (the keeper's
 * row O3722 of Dec 13, 2026; B2 of the sheet of row O3690). It is a ride the riders builder named (his mail of
 * Dec 13, 2026, 10:52 AM MT: in his rides of the levels every chest of it held a choice), by the rider his test
 * rider starts and thinks as (bots/levels-ride.ts, TEST_RIDER_AS), not kept alive.
 * PICK (the level and the seed are typed: the rides the config's views name, by a level and a seed, are of the
 * first land alone, none is named by whether its first chest holds a choice, and they were not ridden for it.
 * They are that ride's name, as a stored ride's file holds them, and no number of the game's rules): they
 * stand here, and the case holds that the chest IS ready, so a tree on which it is not says so in words and
 * another ride is named. To undo: take the second row out. MEASURED on f955f44f by a probe of his six rides
 * made as recordRide makes them (Dec 13, 2026, 11:14:59 to 11:16:41 AM MT): all six open a first chest that
 * holds a choice; this is the one whose chest opens first.
 */
const READY_RIDE: { level: typeof level; seed: number } = { level: 'LA4.2', seed: 3 };
type FirstChestRide = { level: typeof level; rider: bots.RiderName; seed: number; ready: true | null };
const FIRST_CHEST_RIDES: [string, FirstChestRide][] = [
  ['a ride of the first level that waits, through the real rules to the end of its first chest, and the app\'s own play of it', { level, rider: bots.RIDER_NAMES[0]!, seed: cfg.seed, ready: null }],
  ['a ride whose first chest holds a choice, the same way: through the real rules to the end of that chest, and the app\'s own play of it', { ...READY_RIDE, rider: bots.TEST_RIDER_AS, ready: true }],
];

describe.each(FIRST_CHEST_RIDES)('%s', (_named, ride) => {
  it('the rider sends nothing from the opening to the step the app\'s show ends, the tape holds one skip there and his Collect at the rules\' guard; the app, playing the tape without the skip, sends it itself at the same tick', async () => {
    const { level, rider, seed } = ride;
    const name = bots.WINDOW_NAME;
    const start = await windowStart(rules, cfg, name);
    const hz = data.stepHz;
    // The riders' loop, stopped where the first chest of the ride is gone: the same calls playRun makes
    // (bots/play.ts: the view told, then the rider's inputs), bounded by the riders' own guard of a level.
    const bound = data.level(level).lengthS * hz * bots.STEP_GUARD;
    const seen = { opened: -1, places: 0, ready: false, left: -1, summaryFrom: -1, gone: -1, calls: 0 };
    const double = {
      ...bots,
      playRun: (run: { state: State; step: (inputs: InputBody[]) => unknown; replay: () => ReplayFile }, mind: bots.Mind, options: { tell?: (state: State) => InputBody | null }) => {
        const state = run.state;
        for (let call = 0; call < bound && seen.gone < 0 && state.run.end === null; call++) {
          const told = options.tell?.(state) ?? null;
          const inputs = bots.decide(state, mind);
          run.step(told === null ? inputs : [...inputs, told]);
          seen.calls = call + 1;
          const open = state.run.overlay;
          const chest = open !== null && open.kind === 'chest' ? open : null;
          if (seen.opened < 0 && chest !== null) {
            seen.opened = call;
            seen.places = chest.count;
            seen.ready = chest.choices.length > 0;
            expect(chest.stage).toBe('reveal');
          } else if (seen.opened >= 0 && seen.left < 0 && chest !== null && chest.stage !== 'reveal') {
            seen.left = call;
            seen.summaryFrom = chest.inputFrom;
          } else if (seen.opened >= 0 && chest === null) seen.gone = call;
        }
        return { replay: { ...run.replay(), end: { route: 'stopped by the test' } } };
      },
    };
    const stopping = { sim, data, load: async (file: string) => (file === 'bots/index.ts' ? double : modules[file]!) };
    // The same ride as the rider rides it today, to the same stop: what the check says of a ride that does not wait.
    const today = (await recordRide(stopping, io, { level, rider, seed, start })) as ReplayFile;
    const show = await chestShowOf(rules);
    const unwaited = traceOf(rules, today, { chestShow: show }).firstChest;
    expect(unwaited!.step).toBe(seen.opened + 1);
    expect(unwaited!.due).toBe(showSteps(seen.places, seen.ready));
    expect(unwaited!.stood).toBeLessThan(unwaited!.due!);
    expect(firstChestFault(unwaited)).toContain(`stood on its reveal for ${unwaited!.stood} steps`);
    // The still of a chest opening on such a ride: no peak stood, so the middle of its reveal as before, and the words say so.
    const stillToday = findMoment('chestOpening', traceOf(rules, today, { chestShow: show }).trace);
    expect(stillToday.words).toContain("the middle of the first chest's reveal");
    expect(stillToday.words).toContain('its show reaches no peak in this ride');
    Object.assign(seen, { opened: -1, places: 0, ready: false, left: -1, summaryFrom: -1, gone: -1, calls: 0 });
    const replay = (await recordRide(stopping, io, { level, rider, seed, start, waitsFirstChest: true })) as ReplayFile;
    // The ride that waits, played again from its tape: the check finds its first chest and nothing lacking.
    const again = traceOf(rules, replay, { chestShow: show });
    const waited = again.firstChest;
    expect(waited).toEqual({ id: waited!.id, step: unwaited!.step, places: unwaited!.places, reveal: true, due: unwaited!.due, held: 0, stood: unwaited!.due });
    expect(firstChestFault(waited)).toBeNull();
    // The play of a kept ride (raisesOf, of `--ride`) reads the first chest in its own pass as the trace does: of
    // the ride that waited and of the one that did not.
    expect(raisesOf(rules, replay, { chestShow: show }).firstChest).toEqual(waited);
    expect(raisesOf(rules, today, { chestShow: show }).firstChest).toEqual(unwaited);
    expect(raisesOf(rules, replay).firstChest).toBeNull();
    expect(seen.opened, 'the ride opens no chest before its end').toBeGreaterThanOrEqual(0);
    expect(seen.gone, 'the first chest of the ride is never collected').toBeGreaterThan(seen.opened);
    // The ride named for a first chest that holds a choice: it holds one, or the arms below it are not ridden.
    if (ride.ready) expect(seen.ready, `the first chest of the ride of ${level} by the rider ${rider} on seed ${seed} holds no choice on this tree: name another ride in FIRST_CHEST_RIDES`).toBe(true);
    // A plain chest (the first on a new save): the show is the whole one and the summary follows it. One that
    // holds a choice: the schedule's shorter show, and the choice follows it.
    const steps = showSteps(seen.places, seen.ready);
    expect(seen.left - seen.opened).toBe(steps);
    // What the tape holds from the opening on, the views apart: one skip on the step the show ends, and the
    // rider's one press on the first call the rules' guard of the summary is over.
    const under = replay.inputs.filter((i) => i.tick > seen.opened && i.type !== 'view' && i.type !== 'steer' && i.type !== 'face');
    if (!seen.ready) {
      expect(under).toEqual([{ tick: seen.opened + steps, ...SKIP }, { tick: seen.summaryFrom, ...COLLECT }]);
      expect(seen.gone).toBe(seen.summaryFrom);
    } else {
      expect(under[0]).toEqual({ tick: seen.opened + steps, ...SKIP });
    }
    expect(replay.inputs.filter((i) => i.type === 'skip').length).toBe(1);
    // The app's own core, live, in the same window: handed the tape without its views and without the skip.
    const core = createCore({ window: windowRule.referenceWindow(name, windows[name]!), seed });
    core.startRun(structuredClone(replay.start), seed, start.capRow as Parameters<typeof core.startRun>[2], '');
    core.queueInputs(replay.inputs.filter((i) => i.type !== 'view' && i.type !== 'skip'));
    // The app's own word of the show's part, step by step: the first step it says the peak, and how many places stand locked there.
    const said = { step: -1, locked: -1 };
    for (let i = 0; i < seen.calls; i++) {
      core.step();
      const part = core.ui().chestShow ?? null;
      if (said.step < 0 && part !== null && part.part === SHOW_PEAK) Object.assign(said, { step: i + 1, locked: part.locked });
    }
    const page = core.replay()!;
    const skips = (inputs: InputEvent[]): InputEvent[] => inputs.filter((i) => i.type === 'skip');
    expect(skips(page.inputs)).toEqual(skips(replay.inputs));
    expect(page.inputs).toEqual(replay.inputs);
    // THE STILL OF A CHEST OPENING (the lead's ruling of Dec 7, 2026, 12:28 AM MT: "THE PEAK"): on the ride
    // that waits the rule gives the first picture of the show's peak, by the schedule's own first step of it,
    // and that is the step the app itself first says the peak on, with every place of the chest locked.
    const still = findMoment('chestOpening', again.trace);
    if (!seen.ready) {
      const peak = chestShow({ places: seen.places, ready: false, chosen: 'none', quickChests: false, reduceMotion: simState.optionOn(replay.start as unknown as State, data, 'reduceMotion'), reduceMotionAt: null, flashing: false, skipAt: null }, showData.showData()).moments.find((m) => m.name === SHOW_PEAK)!;
      expect(still.step).toBe(waited!.step + peak.first);
      expect(still.words).toContain(`step ${peak.first} of the show's ${steps}`);
      expect(said.step).toBe(still.step);
      expect(said.locked).toBe(seen.places);
    } else {
      expect(still.words).toContain('its show reaches no peak in this ride');
      expect(said.step).toBe(-1);
    }
  });
});
