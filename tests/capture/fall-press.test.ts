// A DEATH BY THE PRESS OF FALL AT THE REVIVE PROMPT, IN A REAL RIDE, WITH ITS REPLAY (row O633 of the keeper's
// list, its last UNKNOWN: "a death by the press of Fall at the revive prompt in a real ride with its replay").
// What stood before: tests/app/death-moment.test.ts presses Fall on a knight whose health the test's own hand
// took (the state written), and holds the moment's length; no ride in which the knight FALLS BY THE GAME, is
// asked, answers, and whose recording plays again to the same end.
// THE RIDE: the app's own core (src/app/core.ts), live, in a window of the config, begun by startRun as the
// play proof begins a ride, on the start of the riders' rider with nothing bought (bots/riders.ts) and ONE
// thing more, the single purchase Revive (RunStart.purchases.revive, the rules' own door to revive_charges).
// The knight is steered nowhere: he stands, takes the first card of each hand once its guard is over, and falls.
// The prompt is answered by the app's own press of a control by its id (Core.act, as a pointer, a key and a
// controller's button reach it): once INSIDE the prompt's guard, which must choose nothing, and once when the
// guard is over.
//   - FALL: the run ends by death on that step; no charge is spent; the app holds the field's screen for the
//     death moment with no step of the rules, then Defeat stands. The recording holds ONE answer to the prompt,
//     the press after the guard, and the checkpoints revivePrompt, reviveChoice, end in that order.
//   - RISE AGAIN (the other button, so that the prompt is not held to one answer alone): one charge is spent,
//     the knight stands with the data's share of his health, the run goes on, and with no charge left his next
//     fall asks nothing and ends the run.
//   - THE REPLAY of each: played by the rules alone (tools/lib/replay-run.mjs, checkFile) it meets every
//     checkpoint and the end; played by a second core of the app in playback, its inputs alone, the core's own
//     recording holds the same inputs, checkpoints and end, and Defeat stands.
//   - THE SIGHT: the same ride with a rider's module laid over that takes no answer of the prompt stands on the
//     prompt and does not end. So a build in which the press of Fall reached nothing would be red above.
// The built page's half (the press by the mouse and by a finger in the machine's Chromium, the pictures) is
// tests/capture/fall-press-page-check.mjs, run by hand; here is no browser.
// No number of the game is typed: the level is the first ride's, the seed the config's, the windows the
// config's, the charges, the health of a rise and the guard are read from the data and the state.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import './not-judged.setup';
import { windowStart } from '../../tools/lib/judged-ride.mjs';
import { SEAM } from '../../tools/playproof.mjs';
import { checkFile, differenceWords } from '../../tools/lib/replay-run.mjs';
import { configWindows } from '../../tools/lib/views-read.mjs';
import * as bots from '../../bots/index';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import * as dataIndex from '../../src/data/index';
import * as sim from '../../src/sim/index';
import type { InputEvent, ReplayFile, RunStart, State } from '../../src/sim/contract/index';
import { FALL, MOMENT, RISE, screens as PROMPT_SCREENS } from '../../src/ui/binders/revive_prompt';
import { LIVE_SCREENS } from '../../src/ui/flow';
import * as hudTop from '../../src/ui/hud-top';
import * as windowRule from '../../src/ui/window-rule';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game: each test rides the real loop to a knight's death and plays the recording twice more (the lead's rule
 * of Dec 4, 2026, 1:22 AM MT: at least 240,000 for a test that rides the real loop).
 */
const RIDE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: RIDE_LIMIT_MS, hookTimeout: RIDE_LIMIT_MS });

const ROOT = join(import.meta.dirname, '..', '..');
type Config = { seed: number; windows: Record<string, { width: number; height: number }> };
const cfg = JSON.parse(readFileSync(join(ROOT, 'config/showcase.json'), 'utf8')) as Config;
const windows = configWindows(cfg) as Record<string, { width: number; height: number }>;
const data = sim.buildData();
const level = sim.firstRideStart(data).level;
const modules: Record<string, object> = { 'src/ui/window-rule.ts': windowRule, 'src/ui/hud-top.ts': hudTop, 'src/data/index.ts': dataIndex, 'bots/index.ts': bots };
const rules = { sim, data, load: async (file: string) => modules[file]! };

/** The rider with nothing bought, by the riders' own list: the one whose start is the first ride's on a level. */
const RIDER = bots.RIDER_NAMES.find((name) => name === 'none')!;
/** The most calls of the loop a ride is given: the riders' own guard over the level's length (bots/play.ts). */
const MOST_CALLS = data.level(level).lengthS * data.stepHz * bots.STEP_GUARD;
const PROMPT_SCREEN = PROMPT_SCREENS[0];
/** The screen of an open hand and its first card, by the play proof's own names. */
const HAND_SCREEN = SEAM.screens.hand as string;
const FIRST_CARD = SEAM.controls.card(0) as string;
const DEFEAT = (SEAM.screens.results as string[]).find((id) => /defeat/.test(id))!;

type CapRow = Parameters<Core['startRun']>[2];
interface Begun { start: RunStart; capRow: CapRow }

/** The start of the ride in a window of the config: the rider's with nothing bought, and the Revive bought. */
async function begun(name: string): Promise<Begun> {
  const at = (await windowStart(rules, cfg, name)) as { capRow: string; hudTop: typeof hudTop; viewOfKind: (kind?: hudTop.BarKind) => RunStart['view'] };
  const view = bots.barViewOf(at.hudTop, data, level, at.viewOfKind).start;
  const start = bots.riderStart(RIDER, { level, view, modelWay: false, data });
  return { start: { ...start, purchases: { ...start.purchases, revive: true } }, capRow: at.capRow as CapRow };
}

/** What one prompt of a ride was, and what its two presses did. */
interface Prompt {
  /** The step the prompt stood at first, and the first step an answer is taken (the overlay's own inputFrom). */
  at: number;
  inputFrom: number;
  charges: number;
  moment: string | null;
  /** The press inside the guard: what the app said of it, and whether the prompt still stood with no end after its step. */
  early: { taken: string; stands: boolean } | null;
  /** The press when the guard was over: what the app said of it, the step it was pressed before, and the state after its step. */
  taken: string;
  pressedAt: number;
  after: { overlay: string | null; ended: boolean; route: string | null; charges: number; hp: number; maxHp: number; screen: string };
}
interface Ridden {
  core: Core;
  prompts: Prompt[];
  hands: number;
  /** The step of the rules the run ended at, the calls of the loop the death moment took after it, the screen then. */
  endStep: number | null;
  momentCalls: number;
  momentSteps: number;
  stands: { id: string; moment: string | null };
  replay: ReplayFile;
}

/** The steps still to pass before the open hand or prompt takes an answer. */
const guardLeft = (state: State): number => {
  const overlay = state.run.overlay;
  return overlay !== null && 'inputFrom' in overlay ? Math.max(0, overlay.inputFrom - state.run.gateTick) : 0;
};

/**
 * One ride of the standing knight in a window, live, on the app's core. `rise` answers each prompt: true for
 * Rise Again, false for Fall. A prompt whose press chose nothing ends the reading there (the sight's ride).
 */
function ride({ start, capRow }: Begun, name: string, rise: boolean, laid?: () => ReturnType<typeof sim.buildModules>): Ridden {
  const core = createCore({ window: windowRule.referenceWindow(name, windows[name]!), seed: cfg.seed, ...(laid ? { modules: laid } : {}) });
  core.startRun(structuredClone(start), cfg.seed, capRow, '');
  const state = (): State => core.state()!;
  const got: Ridden = { core, prompts: [], hands: 0, endStep: null, momentCalls: 0, momentSteps: 0, stands: core.screen(), replay: null as unknown as ReplayFile };
  for (let calls = 0; state().run.end === null; calls++) {
    if (calls > MOST_CALLS) throw new Error(`the standing knight met no end in ${MOST_CALLS} calls of the loop (${name}, step ${state().run.gateTick}, screen ${core.screen().id})`);
    const id = core.screen().id;
    if (id === PROMPT_SCREEN) {
      const overlay = state().run.overlay;
      if (overlay === null || overlay.kind !== 'revive') throw new Error(`the screen ${id} stands with no prompt of the rules open`);
      const control = rise ? RISE : FALL;
      const prompt: Prompt = { at: state().run.gateTick, inputFrom: overlay.inputFrom, charges: state().rider.reviveLeft, moment: core.screen().moment ?? null, early: null, taken: '', pressedAt: 0, after: null as unknown as Prompt['after'] };
      if (guardLeft(state()) > 0) {
        const taken = core.act(control);
        core.step();
        prompt.early = { taken, stands: state().run.end === null && state().run.overlay?.kind === 'revive' && core.screen().id === PROMPT_SCREEN };
        while (guardLeft(state()) > 0) core.step();
      }
      prompt.pressedAt = state().run.gateTick;
      prompt.taken = core.act(control);
      core.step();
      const now = state();
      prompt.after = { overlay: now.run.overlay?.kind ?? null, ended: now.run.end !== null, route: now.run.end?.route ?? null, charges: now.rider.reviveLeft, hp: now.rider.hp, maxHp: now.rider.maxHp, screen: core.screen().id };
      got.prompts.push(prompt);
      if (prompt.after.overlay === 'revive') break;
    } else if (id === HAND_SCREEN) {
      while (guardLeft(state()) > 0) core.step();
      core.act(FIRST_CARD);
      core.step();
      got.hands += 1;
    } else if (LIVE_SCREENS.includes(id)) {
      core.step();
    } else {
      throw new Error(`the standing knight met the screen ${id}, which this ride answers nothing to (${name}, step ${state().run.gateTick})`);
    }
  }
  if (state().run.end !== null) {
    got.endStep = state().run.gateTick;
    // The death moment: the app's own calls after the end, until the end's screen stands.
    while (core.screen().id !== DEFEAT && got.momentCalls <= MOST_CALLS) { core.step(); got.momentCalls += 1; }
    got.momentSteps = state().run.gateTick - got.endStep;
  }
  got.stands = core.screen();
  got.replay = core.replay()!;
  return got;
}

/** The answers to the prompt a recording holds, and the reasons of its checkpoints from the first prompt on. */
const answers = (replay: ReplayFile): InputEvent[] => replay.inputs.filter((i) => i.type === 'prompt');
const whysFromPrompt = (replay: ReplayFile): string[] => {
  const whys = replay.checkpoints.map((c) => c.why);
  return whys.slice(whys.indexOf('revivePrompt'));
};

/** The recording played twice more: by the rules alone, and by a second core of the app in playback. */
function playedAgain(name: string, replay: ReplayFile): { rules: { equal: boolean; words: string }; app: ReplayFile; stands: string; calls: number } {
  const check = checkFile(rules, replay) as { equal: boolean };
  const core = createCore({ window: windowRule.referenceWindow(name, windows[name]!), seed: cfg.seed });
  core.setPlayback(true);
  core.startRun(structuredClone(replay.start), replay.seed, replay.capRow, replay.buildCommit);
  core.queueInputs(replay.inputs);
  for (let i = 0; i < replay.steps; i++) core.step();
  const app = core.replay()!;
  let calls = 0;
  while (core.screen().id !== DEFEAT && calls <= MOST_CALLS) { core.step(); calls += 1; }
  return { rules: { equal: check.equal, words: differenceWords(check) as string }, app, stands: core.screen().id, calls };
}

const names = Object.keys(windows);
const charges = data.number('revive_charges');

describe('a death by the press of Fall at the revive prompt, in a real ride', () => {
  it('the data gives the Revive a charge, and the windows are the config\'s', () => {
    expect(charges).toBeGreaterThan(0);
    expect(names.length).toBeGreaterThan(0);
  });

  it.each(names)('%s: the knight falls by the game, the prompt stands, a press inside its guard chooses nothing, and Fall after it ends the run by death with no charge spent', async (name) => {
    const got = ride(await begun(name), name, false);
    expect(got.prompts.length).toBe(1);
    const prompt = got.prompts[0]!;
    expect(prompt.moment).toBe(MOMENT);
    expect(prompt.charges).toBe(charges);
    // The guard is there, and a press inside it chose nothing.
    expect(prompt.inputFrom).toBeGreaterThan(prompt.at);
    expect(prompt.early).not.toBeNull();
    expect(prompt.early!.stands).toBe(true);
    // The press after it: the run ended by death on its step, the prompt shut, no charge spent.
    expect(prompt.pressedAt).toBe(prompt.inputFrom);
    expect(prompt.taken).toBe('input');
    expect(prompt.after).toMatchObject({ overlay: null, ended: true, route: 'death', charges });
    expect(got.endStep).toBe(prompt.pressedAt + 1);
    // The death moment: calls of the loop and no step of the rules; then Defeat stands.
    expect(got.momentCalls).toBeGreaterThan(0);
    expect(got.momentSteps).toBe(0);
    expect(got.stands.id).toBe(DEFEAT);
    // The recording: one answer, the press after the guard; the prompt, the choice and the end in that order.
    expect(got.replay.end?.route).toBe('death');
    expect(got.replay.steps).toBe(got.endStep);
    expect(answers(got.replay)).toEqual([{ tick: prompt.pressedAt, type: 'prompt', prompt: 'revive', rise: false }]);
    expect(whysFromPrompt(got.replay)).toEqual(['revivePrompt', 'reviveChoice', 'end']);
    // Played again: by the rules alone, and by the app in playback.
    const again = playedAgain(name, got.replay);
    expect(again.rules.words).toBe('');
    expect(again.rules.equal).toBe(true);
    expect(again.app.inputs).toEqual(got.replay.inputs);
    expect(again.app.checkpoints).toEqual(got.replay.checkpoints);
    expect(again.app.end).toEqual(got.replay.end);
    expect(again.stands).toBe(DEFEAT);
    expect(again.calls).toBe(got.momentCalls);
  });

  it.each(names)('%s: Rise Again spends a charge and gives the data\'s share of health, the ride goes on, and with none left the next fall asks nothing and ends the run', async (name) => {
    const got = ride(await begun(name), name, true);
    expect(got.prompts.length).toBe(charges);
    got.prompts.forEach((prompt, i) => {
      expect(prompt.charges).toBe(charges - i);
      expect(prompt.early?.stands ?? true).toBe(true);
      expect(prompt.pressedAt).toBe(prompt.inputFrom);
      expect(prompt.taken).toBe('input');
      expect(prompt.after).toMatchObject({ overlay: null, ended: false, route: null, charges: charges - i - 1 });
      expect(prompt.after.hp).toBe(prompt.after.maxHp * data.number('revive_health'));
      expect(LIVE_SCREENS).toContain(prompt.after.screen);
    });
    // The last fall: no prompt, the end by death, Defeat.
    const last = got.prompts[got.prompts.length - 1]!;
    expect(got.endStep).toBeGreaterThan(last.pressedAt + 1);
    expect(got.stands.id).toBe(DEFEAT);
    expect(got.replay.end?.route).toBe('death');
    expect(answers(got.replay)).toEqual(got.prompts.map((p) => ({ tick: p.pressedAt, type: 'prompt', prompt: 'revive', rise: true })));
    expect(whysFromPrompt(got.replay).filter((why) => why === 'revivePrompt' || why === 'reviveChoice').length).toBe(charges * 2);
    const again = playedAgain(name, got.replay);
    expect(again.rules.words).toBe('');
    expect(again.rules.equal).toBe(true);
    expect(again.app.inputs).toEqual(got.replay.inputs);
    expect(again.app.checkpoints).toEqual(got.replay.checkpoints);
    expect(again.app.end).toEqual(got.replay.end);
    expect(again.stands).toBe(DEFEAT);
  });

  it('the sight: with a rider\'s module that takes no answer of the prompt, the same ride stands on the prompt after the press of Fall and does not end', async () => {
    const name = names[0]!;
    const deaf = (): ReturnType<typeof sim.buildModules> => {
      const real = sim.buildModules();
      return { ...real, rider: { ...real.rider, overlayInput: () => undefined } };
    };
    const got = ride(await begun(name), name, false, deaf);
    expect(got.prompts.length).toBe(1);
    expect(got.prompts[0]!.after).toMatchObject({ overlay: 'revive', ended: false, charges });
    expect(got.endStep).toBeNull();
    expect(got.stands.id).toBe(PROMPT_SCREEN);
    expect(got.replay.end).toBeNull();
  });
});
