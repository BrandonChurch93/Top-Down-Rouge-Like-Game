// A ride loaded by the capture's door STANDS IN ITS LAND before its load answers (found Dec 10, 2026, MT, by
// the sheets builder, STATED by his probes on the build of 76673ba8 in the machine's Chromium, the wide
// window, replays/la1-5-all-seed-0.json at step 22000: `loadReplay` answered while the app's door to the
// painted world was still entering (`window.game.world().entering`), the steps of `toTick` were taken
// before the shared pack stood, the scene asked for the painter of a damage number 9,522 times and got
// none, and the still differed from the stepped one in 10,534 px; with a wait for the door between the load
// and the steps the two agreed in every pixel). The rules are the same each way; what differs is what the
// scene makes at a step by what the page holds then. The app's played loop takes no step while its land
// comes in (src/app/game.ts, the loop's own condition; src/app/world.ts, `entering`); the driven loop steps
// when it is told to (src/app/game.ts, advance), so the wait is the capture's to keep.
// The parts with no browser in them: on the fake Game of ./fake/game.ts with a door to a world made up for
// the test. The pictures themselves are drawn in the machine's Chromium (node tools/views.mjs <unit>).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import './not-judged.setup';
import { gameCalls } from '../../src/capture/game-interface';
import type { Game } from '../../src/contracts/game';
import { buildData, createSim, firstRideStart } from '../../src/sim/index';
import type { ReplayFile } from '../../src/sim/index';
import { createFakeGame } from './fake/game';
import type { FakeWindow } from './fake/game';
import { buildModules } from './fake/modules';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game: its tests ride the real loop (the lead's rule of Dec 4, 2026, 1:22 AM MT: at least 240,000 for such
 * a test, none on the runner's own limit).
 */
const RIDE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: RIDE_LIMIT_MS, hookTimeout: RIDE_LIMIT_MS });

const ROOT = join(import.meta.dirname, '..', '..');
const data = buildData();

/** The windows by name: the sizes of config/showcase.json, touch and device scale of the plan's reference shapes. */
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

/** A ride of the fake's modules, one second of the rules long, with no input. */
function oneSecond(): ReplayFile {
  const run = createSim(firstRideStart(), SEED, 'computer', buildModules(), { data });
  for (let n = 0; n < data.stepHz; n++) run.step([]);
  return run.replay();
}

/** The seed of this file's ride: the count of the windows the config names, a number of the config and none of the game. */
const SEED = Object.keys(windows()).length;

/**
 * The fake Game with a door to a painted world, as the app's Game has one (src/app/game.ts, `world()`): a run
 * that starts finds its land entering, and the land has entered after `turns` turns of the page. `said` keeps,
 * in their order, every start, every turn waited and every call of the loop with what the door said then.
 */
function withWorld(turns: number): { game: Game; said: string[]; turn(): Promise<void>; entering(): boolean } {
  const fake = createFakeGame({ windows: windows(), window: 'wide' });
  const said: string[] = [];
  let left = 0;
  const game = {
    ...fake,
    startRun(...given: Parameters<Game['startRun']>) { left = turns; said.push('start'); fake.startRun(...given); },
    advance(steps: number) { said.push(left > 0 ? 'steps before the land' : 'steps in the land'); fake.advance(steps); },
    world: () => ({ entering: left > 0 }),
  } as Game;
  return { game, said, turn: () => { said.push('turn'); if (left > 0) left -= 1; return Promise.resolve(); }, entering: () => left > 0 };
}

let ride: ReplayFile;
beforeAll(() => { ride = oneSecond(); });

describe('a ride loaded by the capture\'s door', () => {
  it('answers when its land has entered, after as many turns of the page as the land took and no more', async () => {
    for (const turns of [0, 1, SEED]) {
      const made = withWorld(turns);
      const calls = gameCalls(made.game, { turn: made.turn });
      const info = await calls.loadReplay(ride);
      expect(made.entering(), `${turns} turns`).toBe(false);
      expect(made.said, `${turns} turns`).toEqual(['start', ...Array.from({ length: turns }, () => 'turn')]);
      expect(info.at).toBe(0);
    }
  });

  it('takes every step of the ride in its land: none before the land has entered', async () => {
    const made = withWorld(SEED);
    const calls = gameCalls(made.game, { turn: made.turn });
    await calls.loadReplay(ride);
    expect(calls.toTick(ride.steps).step).toBe(ride.steps);
    expect(made.said.filter((word) => word.startsWith('steps'))).toEqual(['steps in the land']);
    expect(calls.checkReplay().equal).toBe(true);
  });

  it('has the same wait as a call of its own, for a run a tool starts by startRun', async () => {
    const made = withWorld(SEED);
    const calls = gameCalls(made.game, { turn: made.turn });
    calls.startRun(structuredClone(ride.start), ride.seed, ride.capRow);
    expect(made.entering()).toBe(true);
    await calls.landed();
    expect(made.entering()).toBe(false);
    expect(made.said).toEqual(['start', ...Array.from({ length: SEED }, () => 'turn')]);
  });

  it('waits for nothing on a Game with no door to a world: the load answers as before', async () => {
    const fake = createFakeGame({ windows: windows(), window: 'wide' });
    let turned = 0;
    const calls = gameCalls(fake, { turn: () => { turned += 1; return Promise.resolve(); } });
    const info = await calls.loadReplay(ride);
    await calls.landed();
    expect(turned).toBe(0);
    expect(info.steps).toBe(ride.steps);
  });

  it('refuses to go back to the ride\'s start by toTick where the land would come in again, and says the way', async () => {
    const made = withWorld(SEED);
    const calls = gameCalls(made.game, { turn: made.turn });
    await calls.loadReplay(ride);
    calls.toTick(ride.steps);
    expect(() => calls.toTick(0)).toThrow(/loadReplay/);
    expect(made.said.filter((word) => word === 'steps before the land')).toEqual([]);
  });
});
