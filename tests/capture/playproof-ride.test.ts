// The play proof's ride itself (tools/playproof.mjs, playRoute), on the fake Game of ./fake/game.ts with no
// browser: the page is a stand-in that runs what the proof asks of it against window.showcase, laid here over
// the fake by the frame interface; the device is a stand-in that presses a control by its id. What rides is the
// proof's own loop: the tape's ride and the state-reading rider's, through a chest, through the reveal of a
// change a chest made (kit/addenda/012-sizes-and-lengths.md, rule 9) and on a page that shows no reveal.
// Every expected number is read from the run itself.
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import './not-judged.setup';
import { gameCalls } from '../../src/capture/game-interface';
import { buildData, createSim, firstRideStart } from '../../src/sim/index';
import type { InputBody, ReplayFile, State } from '../../src/sim/index';
import type { Modules } from '../../src/sim/contract/index';
import { LIVE_SCREENS } from '../../src/ui/flow';
import { SEAM, playRoute } from '../../tools/playproof.mjs';
import { createFakeGame } from './fake/game';
import type { FakeGame, FakeWindow } from './fake/game';
import { buildChestModules } from './fake/modules';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game: its tests ride the real loop (the lead's rule of Dec 4, 2026, 1:22 AM MT: at least 240,000 for such a test, none on the
 * runner's own limit).
 */
const RIDE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: RIDE_LIMIT_MS, hookTimeout: RIDE_LIMIT_MS });

const ROOT = join(import.meta.dirname, '..', '..');
const data = buildData();
/** The seed of the rides here: any whole number, no number of the game. */
const SEED = 7;

function windows(): Record<string, FakeWindow> {
  const sizes = JSON.parse(readFileSync(join(ROOT, 'config', 'showcase.json'), 'utf8')).windows as Record<string, { width?: number; height?: number }>;
  const shapes = JSON.parse(readFileSync(join(ROOT, 'src', 'scenes', 'test', 'plan-values.json'), 'utf8')).windows as Record<string, { touch: boolean; deviceScale: number }>;
  const out: Record<string, FakeWindow> = {};
  for (const [name, size] of Object.entries(sizes)) {
    if (typeof size.width !== 'number' || typeof size.height !== 'number' || !shapes[name]) continue;
    out[name] = { width: size.width, height: size.height, touch: shapes[name].touch, deviceScale: shapes[name].deviceScale };
  }
  return out;
}

/** What a rider answers an open reward with, once its guard is over: the first card, the Collect. */
function answer(state: State): InputBody[] {
  const open = state.run.overlay;
  if (open === null || state.run.gateTick < open.inputFrom) return [];
  if (open.kind === 'hand') return [{ type: 'pick', position: 0 }];
  if (open.kind === 'chest') return [{ type: 'prompt', prompt: 'chestCollect' }];
  return [];
}

/** The fake's rules with the chest of each minute, ridden under Node to the end: what the rides are measured by. */
function headless(): ReplayFile {
  const run = createSim(firstRideStart(), SEED, 'computer', buildChestModules(), { data });
  while (run.state.run.end === null) run.step(answer(run.state));
  return run.replay();
}

/**
 * The fake's rules with the chest of each minute, where each chest PAYS: at its Collect the run's gold grows by one
 * draw of the run's own seed (a whole number of the rules' stream of the gold carrier; no number of the game). The
 * fake's own rules end every ride of the level alike, whatever seed rode and whatever the page asked; on these the
 * end of a ride (the banked gold of its RunEnd) says which seed it rode on. Row O4427.
 */
function payingModules(): Modules {
  const own = buildChestModules();
  return {
    ...own,
    chests: {
      ...own.chests,
      overlayInput(state, ctx, input) {
        const open = state.run.overlay;
        own.chests.overlayInput(state, ctx, input);
        if (open !== null && open.kind === 'chest' && state.run.overlay === null) state.gold.collected += ctx.stream('gold.carrier').uint32();
      },
    },
  };
}

/** The end of a ride of the paying rules under Node, on a seed. */
function paidEnd(seed: number): ReplayFile['end'] {
  const run = createSim(firstRideStart(), seed, 'computer', payingModules(), { data });
  while (run.state.run.end === null) run.step(answer(run.state));
  return run.replay().end;
}

const collects = (file: ReplayFile): number => file.inputs.filter((i) => i.type === 'prompt' && i.prompt === 'chestCollect').length;
const picks = (file: ReplayFile): number => file.inputs.filter((i) => i.type === 'pick').length;

let whole: ReplayFile;
let dir: string;
beforeAll(() => {
  whole = headless();
  dir = mkdtempSync(join(tmpdir(), 'playproof-ride-'));
});
afterAll(() => rmSync(dir, { recursive: true, force: true }));
afterEach(() => vi.unstubAllGlobals());

interface Pressed { id: string; screen: string }

/** The page and the device of a ride on the fake: what the proof calls, with the fake under it. */
function stand({ asksLand = false, pays = false, ...options }: { chests?: boolean; reveal?: boolean; lesson?: boolean; asksLand?: boolean; pays?: boolean }) {
  // `pays`: the runs of this page ride the paying rules (payingModules), whose end tells the seed.
  const game: FakeGame = createFakeGame({ windows: windows(), window: 'wide', ...options, ...(pays ? { rules: payingModules } : {}) });
  const calls = gameCalls(game);
  // A page that asks the door for the level's land at the press that starts it (src/app/core.ts, R119, the
  // lead's ruling of Dec 4, 2026, 2:58 PM MT): the ride begins when the door has answered, the screen before
  // stays until then and takes no press, and a picture waits for the answer (src/app/game.ts, draw).
  let asked: (() => void) | null = null;
  const showcase = !asksLand ? calls : {
    ...calls,
    async renderGame(given?: Parameters<typeof calls.renderGame>[0]) {
      if (asked !== null) { const go = asked; asked = null; go(); }
      return calls.renderGame(given);
    },
  };
  const rider = {
    start() { /* The rider of this test keeps nothing. */ },
    // As the proof's own rider in the page does: steps until he has something to send, or the screen changes.
    ride(max: number) {
      const before = showcase.screen().id;
      let taken = 0;
      let inputs: InputBody[] = [];
      while (taken < max) {
        const state = showcase.gameState();
        if (state === null) break;
        inputs = answer(state);
        if (inputs.length) break;
        showcase.advanceUntil(1);
        taken += 1;
        if (showcase.screen().id !== before) break;
      }
      return { taken, inputs, screen: showcase.screen(), clock: showcase.clock() };
    },
  };
  vi.stubGlobal('window', { showcase, __proofRider: rider });
  const page = {
    evaluate: async (fn: (given: unknown) => unknown, given: unknown) => fn(given),
    addScriptTag: async () => undefined,
    // The fake under Node has no canvas: the proof's still falls back to the page's own picture.
    screenshot: async () => new Uint8Array(),
  };
  const pressed: Pressed[] = [];
  const device = {
    sent: { events: 0 },
    saw() { /* No focus to follow: the device presses by the control's id. */ },
    async press(control: { id: string }) {
      const screen = showcase.screen();
      pressed.push({ id: control.id, screen: screen.id });
      device.sent.events += 1;
      // While the door is asked the page takes no press: a second press of the proof's is said here.
      if (asked !== null) throw new Error(`pressed ${control.id} while the land was asked for: the page takes no press then`);
      if (asksLand && showcase.clock() === null && control.id === SEAM.lead(screen) && screen.id === SEAM.routes.first.screen) { asked = () => game.press(control.id); return; }
      game.press(control.id);
    },
    /** The screens the proof steered on (the rides here hold no steering off the rest: the page takes none). */
    steeredOn: [] as string[],
    async steer() { device.steeredOn.push(showcase.screen().id); },
    async rest() { /* Nothing held. */ },
    async resume() { /* No Pause in these rides. */ },
    async pause() { /* No Pause in these rides. */ },
  };
  return { game, page, device, pressed };
}

/** A tape with nothing on it but the run's seed, level and length: the proof presses each reward as it shows. */
const tape = () => ({ seed: SEED, level: whole.start.level, steps: whole.steps, timed: [], picks: [], collects: collects(whole), notTurned: {} });
/** The state-reading rider's side of a ride, as the proof's main gives it. */
// (The proof's function names no type for it: a tool of Node.)
const live = () => ({ script: '', facts: {}, guard: BOUND * whole.steps }) as never;
/** The test's own bound on a ride, in rides under Node (the tape's ride is bounded so by the proof): no number of the game. */
const BOUND = 2;

const REVEALS: string[] = SEAM.screens.reveals;
/** The screen of a first ride's lesson, as the fake shows it (./fake/game.ts, `lesson`): a screen of live play by the app's own list. */
const LESSON = 'teach_captions';
const OWN: string[] = [SEAM.controls.chestSkip, SEAM.controls.revealContinue];

describe('the fake\'s ride under Node, with the chest of each minute', () => {
  it('opens more chests than there are reveal screens, collects each, and ends', () => {
    expect(whole.end).not.toBeNull();
    expect(collects(whole)).toBeGreaterThan(REVEALS.length);
    expect(picks(whole)).toBeGreaterThan(0);
  });
});

describe('the tape\'s ride through the reveal of a chest\'s change', () => {
  it('passes each reveal by the Skip and then the Continue, collects every chest and reaches results', async () => {
    const { page, device, pressed } = stand({ reveal: true });
    const played = await playRoute({ page }, device, tape(), 'first', dir);
    expect(SEAM.screens.results).toContain(played.screens.at(-1));
    for (const id of REVEALS) expect(played.screens, id).toContain(id);
    expect(played.screens).toContain(SEAM.screens.chest);
    expect(played.end).toEqual(whole.end);
    expect(played.collected).toBe(collects(whole));
    expect(collects(played.replay)).toBe(collects(whole));
    expect(played.picked).toBe(picks(whole));
    // On a reveal's screen the proof pressed its own two controls and no other, each once a chest, the Skip first.
    const onReveal = pressed.filter((p) => REVEALS.includes(p.screen));
    expect(onReveal.map((p) => p.id)).toEqual(Array.from({ length: collects(whole) }, () => OWN).flat());
    expect(pressed.filter((p) => OWN.includes(p.id) && !REVEALS.includes(p.screen))).toEqual([]);
    // Neither press is an input of the rules: the page's replay holds what the ride under Node holds.
    expect(played.replay.inputs.map((i: { type: string }) => i.type).sort()).toEqual(whole.inputs.map((i) => i.type).sort());
  });

  it('rides a page with chests and no reveal as before: no press of the proof\'s own', async () => {
    const { page, device, pressed } = stand({ chests: true });
    const played = await playRoute({ page }, device, tape(), 'first', dir);
    for (const id of REVEALS) expect(played.screens, id).not.toContain(id);
    expect(played.screens).toContain(SEAM.screens.chest);
    expect(played.end).toEqual(whole.end);
    expect(played.collected).toBe(collects(whole));
    expect(pressed.filter((p) => OWN.includes(p.id))).toEqual([]);
    // With no reveal between, the ride is the ride under Node, step for step.
    expect(played.steps).toBe(whole.steps);
    expect(played.replay.inputs).toEqual(whole.inputs);
  });
});

describe('a ride on a screen of live play that is not the HUD alone', () => {
  it('knows every screen of live play the app names, and no other', () => {
    expect([...SEAM.screens.run].sort()).toEqual([...LIVE_SCREENS].sort());
    expect(LIVE_SCREENS).toContain(LESSON);
  });

  it('rides the tape through a run that stands on the lesson of a first ride, steering there as on the HUD', async () => {
    const { page, device } = stand({ chests: true, lesson: true });
    const played = await playRoute({ page }, device, tape(), 'first', dir);
    expect(played.screens).toContain(LESSON);
    expect(played.screens).not.toContain(SEAM.screens.run[0]);
    expect(device.steeredOn).toContain(LESSON);
    expect(played.end).toEqual(whole.end);
    expect(played.steps).toBe(whole.steps);
    expect(played.replay.inputs).toEqual(whole.inputs);
  });

  it('rides the state-reading rider through the same run', async () => {
    const { page, device } = stand({ chests: true, lesson: true });
    const played = await playRoute({ page }, device, tape(), 'first', dir, live());
    expect(played.screens).toContain(LESSON);
    expect(played.end).toEqual(whole.end);
    expect(played.collected).toBe(collects(whole));
  });
});

describe('a page that asks for the level\'s land at the press that starts it', () => {
  it('is waited for by one picture after the press: the ride begins once, and is the ride under Node', async () => {
    const { page, device, pressed } = stand({ chests: true, asksLand: true });
    const played = await playRoute({ page }, device, tape(), 'first', dir);
    // The Ride pressed once, on the screen the route opens at; nothing pressed while the door was asked.
    expect(pressed.filter((p) => p.screen === SEAM.routes.first.screen).map((p) => p.id)).toEqual([SEAM.lead({ id: SEAM.routes.first.screen, moment: SEAM.routes.first.moment })]);
    expect(played.end).toEqual(whole.end);
    expect(played.steps).toBe(whole.steps);
    expect(played.replay.inputs).toEqual(whole.inputs);
  });

  it('can tell a ride by its end where the chests pay: on such rules the ride of the next seed ends otherwise', () => {
    expect(paidEnd(SEED + 1)).not.toEqual(paidEnd(SEED));
  });

  it('rides the state-reading rider on such a page as on one that asks nothing', async () => {
    // Both pages ride the paying rules: on the fake's own the end of a ride is the level's, whatever seed rode,
    // and so are its steps and its inputs. Here a ride that began on another seed than the proof gave the page
    // ends otherwise, and the end can tell it (row O4427).
    const one = stand({ chests: true, asksLand: true, pays: true });
    const played = await playRoute({ page: one.page }, one.device, tape(), 'first', dir, live());
    const plain = stand({ chests: true, pays: true });
    const before = await playRoute({ page: plain.page }, plain.device, tape(), 'first', dir, live());
    expect(played.end).toEqual(before.end);
    expect(played.steps).toBe(before.steps);
    expect(played.replay.inputs).toEqual(before.replay.inputs);
    // The pages rode the paying rules, on the seed the proof gave: the plain page ends as their ride under Node.
    expect(before.end).toEqual(paidEnd(SEED));
  });
});

describe('the state-reading rider\'s ride through the reveal of a chest\'s change', () => {
  it('presses the proof\'s own Skip and Continue where his Collect has no control, and counts neither as his answer nor as a chest', async () => {
    const { page, device, pressed } = stand({ reveal: true });
    const played = await playRoute({ page }, device, tape(), 'first', dir, live());
    expect(SEAM.screens.results).toContain(played.screens.at(-1));
    for (const id of REVEALS) expect(played.screens, id).toContain(id);
    expect(played.end).toEqual(whole.end);
    expect(played.collected).toBe(collects(whole));
    expect(collects(played.replay)).toBe(collects(whole));
    expect(played.picked).toBe(picks(whole));
    const onReveal = pressed.filter((p) => REVEALS.includes(p.screen));
    expect(onReveal.map((p) => p.id)).toEqual(Array.from({ length: collects(whole) }, () => OWN).flat());
    // Every answer he gave the page took as given, and the page took nothing he never gave.
    expect(played.answers!.given).toBe(collects(whole) + picks(whole));
    expect(played.answers!.asGiven).toBe(played.answers!.given);
    expect(played.answers!.never).toBe(0);
    expect(played.answers!.notTaken).toEqual([]);
  });

  it('rides a page with chests and no reveal as before', async () => {
    const { page, device, pressed } = stand({ chests: true });
    const played = await playRoute({ page }, device, tape(), 'first', dir, live());
    for (const id of REVEALS) expect(played.screens, id).not.toContain(id);
    expect(played.end).toEqual(whole.end);
    expect(played.collected).toBe(collects(whole));
    expect(pressed.filter((p) => OWN.includes(p.id))).toEqual([]);
    expect(played.answers!.asGiven).toBe(played.answers!.given);
    expect(played.answers!.never).toBe(0);
    expect(played.replay.inputs).toEqual(whole.inputs);
  });
});
