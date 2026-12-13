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
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import './not-judged.setup';
import { gameCalls } from '../../src/capture/game-interface';
import type { Game } from '../../src/contracts/game';
import { buildData, createSim, firstRideStart } from '../../src/sim/index';
import type { ReplayFile } from '../../src/sim/index';
import { screens as HAND_SCREENS } from '../../src/ui/binders/level_up';
import { RIDE, screens as TITLE_SCREENS } from '../../src/ui/binders/title';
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

// THE FIRST PICTURES OF A RIDE (the keeper's row O3077, by the lead's pm253 (1), Dec 11, 2026, 4:22 AM MT:
// "whatever records a ride through the tool's door must not open on the black pictures, and you say whether
// any film or still of yours does ... read which of your recorders begin a ride by that door ... and hold it
// by a test of your own unit"). The fact behind it, the prober's, MEASURED by him Dec 11, 2026, 3:47 to
// 3:55 AM MT on main caf5e0f3, the page by its plain address and its own frames: a ride begun by the tool's
// door `window.game.pressControl` opens on black pictures of the page's own frames, 24 rides of 24; by a
// mouse's press 0 of 12.
// Read Dec 11, 2026, 4:22 to 4:45 AM MT on 0643fca9: no recorder of this unit begins a ride by that door. The
// views, the judged set, `npm run view` and the clip of a ride begin it by `loadRide` (tools/lib/game-page.mjs:
// window.showcase.loadReplay, which answers in the land, the tests above); the clip of a route, the save that
// has ridden and the play proof by the device's own press on the control, as a player's (tools/views.mjs,
// routeOpen and rideOnPage; tools/playproof.mjs, the driver's press); the rates by the page's own address.
// And no still or clip of the unit is a picture of the page's own frames at a ride's start: each is asked of
// the capture's door (gamePng, renderGame), which is the Game's own `draw`, and that waits for the land
// (src/app/game.ts: `entered` among `pending`, awaited by `draw`). So the capture's door is given no second
// wait of its own here; that the first picture by each of these doors is of the land and not black is a real
// browser's to show: `node tests/capture/first-pictures-page-check.mjs`.
// SINCE THEN (read Dec 13, 2026, 7:08 AM MT on e6bc7456): two checks of the unit DO begin a ride by the tool's
// door and keep pictures of the page's own, on the live address, where no capture's door stands:
// tests/capture/live-ride-hands.mjs (row O3484) and tests/capture/live-pairs.mjs (row O3482). The case that
// named "the two known" callers and held that neither kept a picture stood red on both heads and was not
// ridden on them (the fault of the capture's builder, said to the lead Dec 13, 7:09 AM MT; the lead's cap104
// of 7:11 AM MT: "NO CHECK IS DROPPED ... The new case finds those checks by pattern and not by a list of
// names, so a check that comes in later is held to it without a word taught").
// WHAT THE OLD CASE GUARDED, AND WHERE IT IS HELD NOW:
//   1. WHICH CHECKS PRESS THE TOOL'S DOOR: by the same pattern, on every file of tests/capture, and no name.
//   2. NONE OF THEM KEEPS A PICTURE OR WRITES A FILE: held as it was for every check that keeps none. A check
//      that does keep one is held to the row's own line, "whatever records a ride through the tool's door
//      must not open on the black pictures": it gives its own ride (`shootsOn`), is ridden here on a page of
//      words WHOSE LAND ENTERS FIRST, and must shoot no picture of the ride before the ride's first step. The
//      app's loop takes no step while the land comes in (src/app/game.ts, the loop's own condition), and the
//      black pictures are the page's own frames of that time (tests/capture/first-pictures-page-check.mjs,
//      THE SIGHT: each of them `entering`); so a still shot after the tick has left its start is of the land.
//      A check that presses the door and keeps a picture and gives no such ride is red.
//   3. A WAIT ON THE CLOCK IS NOT A WAIT ON THE RIDE (floor reader 5's read of Dec 13, 2026, 8:13 AM MT: the
//      made page counted its waits, one moment each, so a check that waited by time alone as often as the
//      land took moments, and then shot, was green; on a real page a land slower than those waits gives the
//      black picture). Each ride is therefore ridden ON TWO LANDS: on a land of the short count, and on a
//      land that takes EVERY WAIT of that first ride after RIDE, a timed wait or a look of the page's own
//      wait, and the short count more (floor reader 5's second read, 8:33 AM MT: a wait through the page's
//      own wait on a count of looks is no wait on the ride either). No run of waits of any length reaches
//      that; only a ride that looks at the ride's own state does. The page's own waits look on for as long
//      as its land takes, so a wait on the state always arrives; a wait of the page that RUNS OUT is a
//      fault of the ride (the made page does not answer it, so the ride is not held by it). The short land
//      is ridden a second time: a ride that is not the same twice on the same land (one that counts its
//      waits by the machine's clock) has no count to be held to, and is red for that. A ride that asks the
//      page over and over with no wait between is refused by the page.
describe('the recorders of this unit', () => {
  const text = (path: string): string => readFileSync(join(ROOT, path), 'utf8');
  /** A call of the tool's door in a file's code: the name with an opening bracket after it. */
  const TOOLS_DOOR = /\bpressControl\s*\(/;
  /** What keeps a picture or any file: a shot of the page, a file written. */
  const KEEPS = /\bscreenshot\s*\(|\bwriteFile(Sync)?\s*\(/;
  const callers = (paths: readonly string[]): string[] => paths.filter((path) => TOOLS_DOOR.test(text(path)));

  it('begin no ride by the tool\'s door: not one of the unit\'s tools nor the capture\'s own code calls pressControl', () => {
    const lent = ['replay', 'determinism', 'playproof', 'walk', 'views', 'view', 'rates', 'judged', 'live-ride'].map((name) => `tools/${name}.mjs`);
    const libs = readdirSync(join(ROOT, 'tools', 'lib')).filter((name) => /^(replay-run|walk-list|game-page|views-read|judged-.+)\.mjs$/.test(name)).map((name) => `tools/lib/${name}`);
    const own = readdirSync(join(ROOT, 'src', 'capture')).filter((name) => name.endsWith('.ts')).map((name) => `src/capture/${name}`);
    expect(libs.length).toBeGreaterThan(0);
    expect(own.length).toBeGreaterThan(0);
    expect(callers([...lent, ...libs, ...own])).toEqual([]);
  });

  /** The made page's own counts, no number of the game: the moments its land takes to come in after RIDE on the short ride, the tick at which its first hand stands, and how often a wait looks again, past the moments of its land, before it says the thing did not come. */
  const ENTERS_AFTER = 3;
  const HAND_AT = 4;
  const LOOKS = 64;
  /** The page's own names, read from the screens' binders and not typed: the Title, its RIDE, the first hand's screen; and the made page's word for a ride that stands under no screen of those. */
  const TITLE = TITLE_SCREENS[0];
  const HAND = HAND_SCREENS[0];
  const RUN = 'a ride of words';
  /** The name of the tool's door, so that this file's own text holds no call of it. */
  const DOOR = 'pressControl';
  /** What a shot of the made page was taken at: whether RIDE was pressed, whether the land was still coming in, the ride's tick. */
  type Shot = { pressed: boolean; entering: boolean; tick: number };
  /** The shots of a ride before its first step: after RIDE, the land coming in or the tick not past its start. */
  const early = (shots: readonly Shot[]): Shot[] => shots.filter((shot) => shot.pressed && (shot.entering || !(shot.tick > 0)));
  /** The bytes the made page gives for a still: the same each time, so a screen of it is at rest at once. */
  const STILL = Buffer.from('a still of the page of words');

  /** What the made page says to a ride that asks it over and over with no wait between: more often than its waits look. */
  const ASKED_ON = 'the page of words: asked over and over with no wait between';

  /**
   * A page of words that answers as the game's page does (`window.game`: screen, controls, the tool's door,
   * state) AND WHOSE LAND ENTERS FIRST: after RIDE it takes ENTERS_AFTER moments before its ride takes a step,
   * as the app's loop does. A moment passes at every wait of the page. It keeps what each shot was taken at,
   * and counts the waits by time alone (`timed`), the waits of its own that ran out (`ranOut`) and what it is
   * asked between two waits (`asked`). The moments its land takes are given (`entersAfter`).
   */
  function pageOfALand(entersAfter: number = ENTERS_AFTER) {
    const ride = { at: TITLE as string, pressed: false, moments: 0, tick: 0, timed: 0, ranOut: 0, asked: 0 };
    const shots: Shot[] = [];
    const entering = (): boolean => ride.pressed && ride.moments < entersAfter;
    const pass = (): void => {
      ride.asked = 0;
      if (!ride.pressed) return;
      ride.moments += 1;
      if (entering()) return;
      ride.tick += 1;
      if (ride.tick >= HAND_AT) ride.at = HAND;
    };
    const press = (id: string): boolean => {
      if (id === RIDE && ride.at === TITLE) { ride.at = RUN; ride.pressed = true; }
      return true;
    };
    const game = {
      screen: () => ({ id: ride.at }),
      controls: () => (ride.at === TITLE ? [{ id: RIDE, enabled: true }] : []),
      [DOOR]: press,
      state: () => (ride.at === TITLE ? null : { clock: { tick: ride.tick }, rider: { pos: { x: 0, y: 0 } }, run: { overlay: null } }),
    };
    const shoot = async (): Promise<Buffer> => {
      shots.push({ pressed: ride.pressed, entering: entering(), tick: ride.tick });
      return STILL;
    };
    const page = {
      evaluate: async (fn: (given: unknown) => unknown, given?: unknown) => {
        ride.asked += 1;
        if (ride.asked > LOOKS + entersAfter) throw new Error(ASKED_ON);
        return fn(given);
      },
      waitForFunction: async (fn: (given: unknown) => unknown, given?: unknown) => {
        for (let look = 0; look < LOOKS + entersAfter; look++) { if (fn(given)) return; pass(); }
        ride.ranOut += 1;
        throw new Error('the page of words: not so');
      },
      waitForTimeout: async () => { ride.timed += 1; pass(); },
      keyboard: { down: async () => undefined, up: async () => undefined },
      screenshot: shoot,
    };
    (globalThis as { window?: unknown }).window = { game };
    return { page, shots, ride, entersAfter, press: () => press(RIDE), shoot };
  }
  /** The test's own folder under the ignored out/work/, for the still a check keeps; taken out when the file ends. */
  mkdirSync(join(ROOT, 'out', 'work'), { recursive: true });
  const SCRATCH = mkdtempSync(join(ROOT, 'out', 'work', 'ride-land-test-'));
  afterAll(() => { rmSync(SCRATCH, { recursive: true, force: true }); });
  afterEach(() => { delete (globalThis as { window?: unknown }).window; });

  /**
   * PICK (the lead's cap104 (2), a working pick under his pr247; row O3077 names no form for it): a check that
   * presses the tool's door and keeps a picture or a file gives its own ride as the export `shootsOn(page,
   * { say, out })`, the very function that presses and shoots, with no browser opened; it is found by the two
   * patterns and by no name. To undo: take the two exports out of the two checks and hold the old clause again
   * (no caller keeps a picture), which those two checks then fail.
   */
  const SHOOTS_ON = 'shootsOn';
  /** A check's own ride: handed a page, where to say and where to keep. */
  type Rides = (page: ReturnType<typeof pageOfALand>['page'], with_: { say: (line: string) => void; out: string }) => Promise<unknown>;

  /** What a ride on the made page is faulted for: the three clauses a keeper is held to, a wait of the page run out, a ride not the same twice; and on the land of which count. */
  const EARLY = 'a still of the ride before its first step';
  const NO_RIDE = 'RIDE was not pressed, or the land did not come in';
  const NO_STILL = 'no still of the ride';
  const RAN_OUT = 'a wait of the page ran out: the made page does not answer this ride';
  const NOT_THE_SAME = 'not the same ride twice on the same land: its waits or its stills differ';
  type Fault = { fault: string; entersAfter: number };

  /**
   * A check's ride HELD TO THE LAND: ridden on two lands, each time on a made page of its own, and faulted for
   * every clause it breaks on either. The first land takes the short count of moments, and is ridden a second
   * time: the two rides of it must make the same waits and the same stills. The second takes EVERY WAIT OF THE
   * FIRST RIDE AFTER RIDE, TIMED OR A LOOK OF THE PAGE'S OWN WAIT, AND THE SHORT COUNT MORE: a ride that waits by
   * time alone, or on a thing that is not the ride, however often, has not reached the land's end when it
   * shoots there; a ride that looks at the ride's own state has.
   */
  async function heldToTheLand(rides: Rides): Promise<Fault[]> {
    const ridden = async (entersAfter: number) => {
      const made = pageOfALand(entersAfter);
      await rides(made.page, { say: () => undefined, out: SCRATCH });
      return made;
    };
    const short = await ridden(ENTERS_AFTER);
    const again = await ridden(ENTERS_AFTER);
    const long = await ridden(short.ride.moments + ENTERS_AFTER);
    const faults: Fault[] = [];
    if (again.ride.moments !== short.ride.moments || again.ride.timed !== short.ride.timed || again.shots.length !== short.shots.length) faults.push({ fault: NOT_THE_SAME, entersAfter: ENTERS_AFTER });
    for (const made of [short, long]) {
      const { entersAfter } = made;
      if (early(made.shots).length > 0) faults.push({ fault: EARLY, entersAfter });
      if (!(made.ride.pressed && made.ride.moments >= entersAfter)) faults.push({ fault: NO_RIDE, entersAfter });
      if (!made.shots.some((shot) => shot.pressed)) faults.push({ fault: NO_STILL, entersAfter });
      if (made.ride.ranOut > 0) faults.push({ fault: RAN_OUT, entersAfter });
    }
    return faults;
  }

  it('keep no picture of a ride before its first step: the pattern finds the calls that stand; a check that presses the tool\'s door and keeps a picture or a file gives its own ride, is ridden on two lands of a page whose land enters first, and shoots none before the first step', async () => {
    const checks = readdirSync(join(ROOT, 'tests', 'capture')).filter((name) => /\.(mjs|ts)$/.test(name)).map((name) => `tests/capture/${name}`).sort();
    const found = callers(checks);
    expect(found.length).toBeGreaterThan(0);
    // The two patterns find a call where one stands (the calls made of their parts, so that this file holds none).
    const call = (name: string): string => `page.${name}({})`;
    expect(TOOLS_DOOR.test(call(DOOR))).toBe(true);
    expect(['screenshot', 'writeFile', 'writeFileSync'].filter((name) => !KEEPS.test(call(name)))).toEqual([]);
    for (const path of found.filter((caller) => KEEPS.test(text(caller)))) {
      const check = await import(pathToFileURL(join(ROOT, path)).href) as Record<string, unknown>;
      const rides = check[SHOOTS_ON];
      expect(typeof rides, `${path} presses the tool's door and keeps a picture or a file: it gives its own ride, ${SHOOTS_ON}`).toBe('function');
      expect(await heldToTheLand(rides as Rides), `${path}: its ride on the made page: no still before the first step, RIDE pressed and the land come in, a still of the ride, on both lands`).toEqual([]);
    }
  });

  /** The made page's game as a ride of this file reaches it: by the page's window, as a check does. */
  const game = () => (globalThis as unknown as { window: { game: { state: () => { clock: { tick: number } } | null } & Record<string, (id: string) => unknown> } }).window.game;
  /** Whether the ride has taken a step, asked of the page's own state. */
  const stepped = (): boolean => (game().state()?.clock.tick ?? 0) > 0;
  const presses = (page: Parameters<Rides>[0], id: string): Promise<unknown> => page.evaluate(() => game()[DOOR]!(id));
  const waitsOnTheRide = (page: Parameters<Rides>[0]): Promise<unknown> => page.waitForFunction(stepped);
  /** MADE RIDES of this file's own, for the teeth: each presses and shoots as a check would, on the page handed. */
  const shootsAtOnce: Rides = async (page) => { await presses(page, RIDE); await page.screenshot(); await waitsOnTheRide(page); };
  const shootsAfterTimedWaits = (run: number): Rides => async (page) => {
    await presses(page, RIDE);
    for (let wait = 0; wait < run; wait++) await page.waitForTimeout();
    await page.screenshot();
    await waitsOnTheRide(page);
  };
  const pressesAnother: Rides = async (page) => { await presses(page, `${RIDE}, not so`); await page.screenshot(); };
  const shootsTheTitleAlone: Rides = async (page) => { await page.screenshot(); await presses(page, RIDE); await waitsOnTheRide(page); };
  const waitsOnTheRideAndShoots: Rides = async (page) => { await presses(page, RIDE); await waitsOnTheRide(page); await page.screenshot(); };
  const looksItself: Rides = async (page) => {
    await presses(page, RIDE);
    while (!(await page.evaluate(stepped))) await page.waitForTimeout();
    await page.screenshot();
  };
  /** A ride that waits through the page's own wait on a thing that is not the ride: a count of its looks. */
  const waitsOnACountOfLooks = (count: number): Rides => async (page) => {
    let looks = 0;
    await presses(page, RIDE);
    await page.waitForFunction(() => { looks += 1; return looks > count; });
    await page.screenshot();
    await waitsOnTheRide(page);
  };
  /** A ride that lets a wait of the page run out, says nothing of it, and shoots. */
  const letsAWaitRunOut: Rides = async (page) => {
    await presses(page, RIDE);
    await page.waitForFunction(() => false).then(() => undefined, () => undefined);
    await page.screenshot();
  };
  /** A ride that asks the page for the ride's step over and over, with no wait between. */
  const asksWithNoWait: Rides = async (page) => {
    await presses(page, RIDE);
    while (!(await page.evaluate(stepped))) { /* asks again at once */ }
    await page.screenshot();
  };
  /** A ride that is not the same twice: it waits by time alone once more each time it is ridden, then waits on the ride. */
  const waitsOnceMoreEachTime = (): Rides => {
    let ridden = 0;
    return async (page) => {
      ridden += 1;
      await presses(page, RIDE);
      for (let wait = 0; wait < ridden; wait++) await page.waitForTimeout();
      await waitsOnTheRide(page);
      await page.screenshot();
    };
  };

  it('the case has a tooth for each clause, each a made ride of this file: a still shot at once after RIDE is early on both lands; a ride that presses another control began none and kept no still of one; a ride that shoots the Title alone kept no still of the ride; a ride that lets a wait of the page run out is told so', async () => {
    /** The faults on the short land, then the same on the second land, which takes the given moments. */
    const onBoth = (faults: readonly string[], second: number): Fault[] => [ENTERS_AFTER, second].flatMap((entersAfter) => faults.map((fault) => ({ fault, entersAfter })));
    expect(await heldToTheLand(shootsAtOnce)).toEqual(onBoth([EARLY], ENTERS_AFTER + ENTERS_AFTER));
    expect(await heldToTheLand(pressesAnother)).toEqual(onBoth([NO_RIDE, NO_STILL], ENTERS_AFTER));
    expect(await heldToTheLand(shootsTheTitleAlone)).toEqual(onBoth([NO_STILL], ENTERS_AFTER + ENTERS_AFTER));
    expect(await heldToTheLand(letsAWaitRunOut)).toEqual(onBoth([RAN_OUT], LOOKS + ENTERS_AFTER + ENTERS_AFTER));
  });

  it('a wait on the clock is told from a wait on the ride\'s first step: a still after a run of timed waits alone, of any length, is early on the second land, which takes that run and more, and so is a still after a wait of the page on a count of its looks; a ride that looks at the ride\'s own state is held on both; a ride that asks with no wait between is refused', async () => {
    for (const run of [ENTERS_AFTER, HAND_AT, LOOKS]) {
      expect(await heldToTheLand(shootsAfterTimedWaits(run)), `a run of ${run} timed waits, then a still`).toEqual([{ fault: EARLY, entersAfter: run + ENTERS_AFTER }]);
    }
    expect(await heldToTheLand(waitsOnACountOfLooks(ENTERS_AFTER)), 'a wait of the page on a count of its looks, then a still').toEqual([{ fault: EARLY, entersAfter: ENTERS_AFTER + ENTERS_AFTER }]);
    expect(await heldToTheLand(waitsOnTheRideAndShoots)).toEqual([]);
    expect(await heldToTheLand(looksItself)).toEqual([]);
    await expect(heldToTheLand(asksWithNoWait)).rejects.toThrow(ASKED_ON);
  });

  it('a ride that is not the same twice on the same land is told so: one that waits by time alone once more each time it is ridden', async () => {
    expect(await heldToTheLand(waitsOnceMoreEachTime())).toEqual([{ fault: NOT_THE_SAME, entersAfter: ENTERS_AFTER }]);
  });

  it('the made page has a tooth: a shot right after the tool\'s door, the land still coming in, is read as a still before the ride\'s first step', async () => {
    const made = pageOfALand();
    made.press();
    await made.shoot();
    expect(made.shots.length).toBeGreaterThan(0);
    expect(made.shots.every((shot) => shot.entering)).toBe(true);
    expect(early(made.shots).length).toBe(made.shots.length);
  });
});
