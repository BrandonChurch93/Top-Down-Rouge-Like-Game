// A SCREEN'S STILL OF A SAVE THAT HAS RIDDEN (the mapper's row O2324; the lead's word of Dec 9, 2026, 1:51 PM MT,
// cap28: "The five stills are of a save that has ridden, made by riding on the page itself: ... level 1 cleared
// by the tape of the judged ride, nothing bought"). A road (tests/capture/view-road.test.ts) may name `ridden`,
// the path of a stored ride. The tool then MAKES THE SAVE ON THE GAME'S OWN PAGE: a page that keeps its save
// (the app's word `save=page`, src/app/mode.ts) is opened in the window the ride was recorded in, in a browser
// of its own; it must stand on the Title of a first launch; the ride is begun by the press a player makes
// there, with the ride's seed; the page's ride must begin as the file's does; the file's inputs are handed to
// the page's own run (window.showcase.queueInputs: each is taken at its own tick); and the ride must end as
// the file ends, at the file's step. What the page then keeps in its storage is the save. The still's page is
// opened in a browser of its own with that storage laid before the page's code runs, stands on the Title of a
// save by itself, as a player's does at a launch, and the road's presses go on from there.
// MEASURED Dec 9, 2026, MT, on the build of main 988badfc by scouts (STATED until the tool draws them): the
// capture's page with no `save=page` keeps nothing (Victory says "+844, already in your purse" and Main after
// it reads gold 0); the iPad's judged ride of LA1.1 begun from the Title of a save dies at tick 31,449 (its
// start says a first ride); begun by Ride on the Title of a first launch it ends as its file, clear at tick
// 47,352 with 844 gold; the storage laid into a fresh browser gives Main the same picture as Main in the
// ride's own page, and 844 gold in every window.
// A RIDE LEFT MIDWAY (the mapper's row O2409; the lead's R59 of Dec 9, 2026, 5:12 PM MT: "a ride left midway by
// Save and leave"): a ridden road may say `left`, a word of ROAD_LEFT. The stored ride is then ridden on the
// page to the half of its file's steps with the file's inputs before that step, and left there as a player
// leaves a ride: Pause, Leave, Save and leave, each a press of the window's device on the control the page
// shows. What the page then keeps is a save with a ride kept in it, and Main meets it with its Resume card.
// MEASURED Dec 12, 2026, MT, on the build of the cut 13e37adf with the eighth's rides, by a scout (STATED until
// the tool draws it): the iPad's judged ride of LA1.1 ridden to step 19,818 of 39,636 stands in the first
// boss's fight with Pause live; after the three presses the page stands on main_menu/saved with no ride on
// hand; a page of the wide window that meets that storage stands on title/returning_main and its Main on
// main_menu/saved.
// The pages here are made up, a few bytes a picture: nothing of the game is typed.
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import './not-judged.setup';
import { at } from '../../tools/lib.mjs';
import { SAVE_WORD, windowsAsked } from '../../tools/lib/game-page.mjs';
import { SEAM } from '../../tools/playproof.mjs';
import { RIDDEN_ROUTE, RIDE_ROUTE, ROAD_LEFT, ROAD_ROUTES, roadLacks, viewLacks } from '../../tools/lib/views-read.mjs';
import { LEFT_AT, rideOnPage, roadWords, writeWindow } from '../../tools/views.mjs';
import { screens as pauseScreens } from '../../src/ui/binders/pause';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game: none of this folder's files stands on the runner's own limit (the lead's rule of Dec 4, 2026,
 * 1:22 AM MT; tests/capture/time-limits.test.ts), and this one writes pictures.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

/** Where the test's rides and pictures are written, under a folder git ignores; taken away after each test. */
const OUT = 'out/work/test-view-ridden';
afterEach(() => { rmSync(at(OUT), { recursive: true, force: true }); vi.unstubAllGlobals(); });

type Screen = { id: string; moment: string };
type Control = { id: string; enabled: boolean; x: number; y: number; width: number; height: number };
type Window = { name: string; width: number; height: number; touch?: boolean };
const said = (s: Screen): string => `${s.id}/${s.moment}`;

/** The two Titles, read from the play proof's routes: where a save's ride begins and where a save is met. */
const NEW = SEAM.routes[RIDE_ROUTE as keyof typeof SEAM.routes];
const KNOWN = SEAM.routes[RIDDEN_ROUTE as keyof typeof SEAM.routes];
/** The control that leads on from each, as the play proof names it. */
const RIDE = SEAM.lead({ id: NEW.screen, moment: NEW.moment }) as string;
const ON = SEAM.lead({ id: KNOWN.screen, moment: KNOWN.moment }) as string;
/** The screen a ride that ended well stands on, by the play proof's list. */
const ENDED = SEAM.screens.results[0] as string;
/** The three presses a player leaves a ride by and the Pause's screen, as the play proof names them. */
const PAUSE = SEAM.controls.pause as string;
const LEAVE = SEAM.controls.leave as string;
const SAVE_AND_LEAVE = SEAM.controls.saveAndLeave as string;
const PAUSED = SEAM.screens.pause as string;
/** The screen Leave opens in the made-up game: the tool reads no name of it, it presses what the page shows. */
const LEAVING = 'a leaving';
/** What rideOnPage is told of a leaving, as the tool tells it (tools/views.mjs, makeSave). */
const leftBy = (way: string) => ({ way, pause: PAUSE, presses: [LEAVE, SAVE_AND_LEAVE] });

/**
 * A stored ride made up for the test, recorded in the window given: a seed, a start, a few inputs, its steps
 * and its end. Every number is the test's own and stands for nothing of the game.
 */
function rideOf(window: Window, steps = 9): Record<string, unknown> {
  return {
    seed: 3, capRow: 'a row', steps,
    start: { level: 'a level', first: true, kit: { hand: 'a blade', beast: 'a horse' }, view: { w: window.width, h: window.height } },
    inputs: [{ type: 'steer', x: 1, y: 0, tick: 2 }, { type: 'pick', position: 0, tick: 5 }],
    end: { route: 'clear', purse: 40 },
  };
}

describe('the words of a ridden road', () => {
  it('names the two routes of the play proof: the one a save\'s ride begins by, the one a save is met on', () => {
    expect(ROAD_ROUTES).toContain(RIDE_ROUTE);
    expect(ROAD_ROUTES).toContain(RIDDEN_ROUTE);
    expect(RIDE_ROUTE).not.toBe(RIDDEN_ROUTE);
    expect(Object.keys(SEAM.routes)).toEqual(expect.arrayContaining([RIDE_ROUTE, RIDDEN_ROUTE]));
  });

  it('is whole with the path of a stored ride on the route a save is met on', () => {
    expect(roadLacks({ route: RIDDEN_ROUTE, ridden: 'a/ride.json', presses: [ON] })).toEqual([]);
    expect(viewLacks({ name: 'still', kind: 'still', view: { window: 'any', seed: null, level: null, second: null, screen: 'hall', road: { route: RIDDEN_ROUTE, ridden: 'a/ride.json', presses: [] } } }, ['any'])).toEqual([]);
  });

  it('lacks a path where `ridden` is no word, and the route of a save where it names the first launch\'s', () => {
    expect(roadLacks({ route: RIDDEN_ROUTE, ridden: true, presses: [] }).join(' ')).toMatch(/ridden as the path of a stored ride/);
    expect(roadLacks({ route: RIDDEN_ROUTE, ridden: '', presses: [] }).join(' ')).toMatch(/ridden as the path of a stored ride/);
    expect(roadLacks({ route: RIDE_ROUTE, ridden: 'a/ride.json', presses: [] }).join(' ')).toMatch(new RegExp(`the route ${RIDDEN_ROUTE}`));
  });

  it('may say how its ride is left, by a word of the list, and only where it names a ride', () => {
    expect(ROAD_LEFT.length).toBeGreaterThan(0);
    for (const way of ROAD_LEFT) {
      expect(roadLacks({ route: RIDDEN_ROUTE, ridden: 'a/ride.json', left: way, presses: [ON] })).toEqual([]);
      expect(roadLacks({ route: RIDDEN_ROUTE, left: way, presses: [ON] }).join(' ')).toMatch(/left.*names no ride/);
      // Every way of the list is a way the tool can find the step of.
      expect(typeof (LEFT_AT as Record<string, unknown>)[way]).toBe('function');
    }
    expect(Object.keys(LEFT_AT).sort()).toEqual([...ROAD_LEFT].sort());
    expect(roadLacks({ route: RIDDEN_ROUTE, ridden: 'a/ride.json', left: 'somewhere', presses: [] }).join(' ')).toMatch(new RegExp(`left as a word of the list.*somewhere.*${ROAD_LEFT.join(', ')}`));
    expect(roadLacks({ route: RIDDEN_ROUTE, ridden: 'a/ride.json', left: true, presses: [] }).join(' ')).toMatch(/left as a word of the list/);
  });

  it('leaves a ride by names the app holds: the two controls are keys of the data\'s text, Leave stands in every layout of Pause and Save and leave in every layout of one other screen of the Pause binder', () => {
    const strings = (JSON.parse(readFileSync(at('src/data/text.json'), 'utf8')) as { strings: Record<string, unknown> }).strings;
    const laid = (screen: string, key: string): boolean => readdirSync(at(`src/ui/layouts/${screen}`)).filter((f) => f.endsWith('.json')).every((f) => readFileSync(at(`src/ui/layouts/${screen}/${f}`), 'utf8').includes(`"${key}"`));
    expect(typeof strings[LEAVE]).toBe('string');
    expect(typeof strings[SAVE_AND_LEAVE]).toBe('string');
    expect(pauseScreens as readonly string[]).toContain(PAUSED);
    expect(laid(PAUSED, LEAVE)).toBe(true);
    expect((pauseScreens as readonly string[]).filter((screen) => screen !== PAUSED && laid(screen, SAVE_AND_LEAVE)).length).toBe(1);
    expect(new Set([PAUSE, LEAVE, SAVE_AND_LEAVE]).size).toBe(3);
  });

  it('lets a screen with no road say that it is kept composed, in words, and never beside a road', () => {
    const view = { window: 'any', seed: null, level: null, second: null, screen: 'hall' };
    expect(viewLacks({ name: 'still', kind: 'still', view: { ...view, composed: 'no save of a ride shows it' } }, ['any'])).toEqual([]);
    expect(viewLacks({ name: 'still', kind: 'still', view: { ...view, composed: true } }, ['any']).join(' ')).toMatch(/composed as words/);
    expect(viewLacks({ name: 'still', kind: 'still', view: { ...view, composed: 'why', road: { route: RIDDEN_ROUTE, presses: [] } } }, ['any']).join(' ')).toMatch(/composed or a road, not both/);
    expect(viewLacks({ name: 'still', kind: 'still', view: { window: 'any', seed: 1, level: 'a level', second: 1, composed: 'why' } }, ['any']).join(' ')).toMatch(/no composed/);
    expect(roadWords(undefined, 'no save of a ride shows it')).toMatch(/COMPOSED.*no save of a ride shows it/);
    expect(roadWords(undefined)).not.toMatch(/COMPOSED/);
  });

  it('asks the page to keep its save by the app\'s own word', async () => {
    const { parseGameAsk } = await import('../../src/app/mode');
    const plain = SEAM.url('any');
    expect(parseGameAsk(plain, 'capture').save).toBeUndefined();
    expect(parseGameAsk(`${plain}${SAVE_WORD}`, 'capture').save).toBe(true);
  });
});

/**
 * The game made up for the ride's own tests, asked as rideOnPage asks a page. `start`: what the page's ride
 * begins with; `ends`: its end; `stopsAt`: the step it ends at; `opensOn`: the screen it stands on first.
 */
/** Where the made-up game stands when a ride was kept and left: no screen of a ride. */
const KEPT_HALL: Screen = { id: 'hall', moment: 'kept' };

/**
 * For a ride that is left: `left`, what rideOnPage is told of the leaving; `pauseFrom`, the first step at which
 * Pause takes a press (none: every step); `dim`, Save and leave shows and takes no press; `holds`, the page
 * keeps the ride on hand after Save and leave (its store refused the write).
 */
function gameOf(file: Record<string, unknown>, options: { start?: unknown; ends?: unknown; stopsAt?: number; opensOn?: Screen; noWay?: boolean; stuck?: boolean; more?: unknown[]; drops?: number; beginsAt?: number; loads?: number; left?: ReturnType<typeof leftBy>; pauseFrom?: number; dim?: boolean; holds?: boolean } = {}) {
  let stands: Screen = options.opensOn ?? { id: NEW.screen, moment: NEW.moment };
  let clock: { step: number } | null = null;
  let pending: string | null = null;
  let loading: number | null = null;
  let seeded: number | null = null;
  let queued: unknown[] = [];
  /** What the page's own run adds to its tape at a player's press: the Pause and the prompt's question. */
  const own: unknown[] = [];
  const pressed: string[] = [];
  const stopsAt = options.stopsAt ?? (file.steps as number);
  const box = (id: string, enabled = true): Control => ({ id, enabled, x: 0, y: 0, width: 1, height: 1 });
  const ask = {
    ...(options.left === undefined ? {} : { left: options.left }),
    replay: file,
    path: 'a/ride.json',
    first: { screen: NEW.screen, moment: NEW.moment },
    results: SEAM.screens.results,
    lead: (screen: Screen): string | null => (options.noWay ? null : SEAM.lead(screen)),
    screen: async (): Promise<Screen> => stands,
    // While the field loads the Title's name still stands and its controls are gone, as on the app's page.
    controls: async (): Promise<Control[]> => {
      if (stands.id === PAUSED) return [box(LEAVE)];
      if (stands.id === LEAVING) return [box(SAVE_AND_LEAVE, options.dim !== true)];
      if (clock !== null) return stands.id === ENDED ? [] : [box(PAUSE, clock.step >= (options.pauseFrom ?? 0))];
      return loading === null && stands.id === NEW.screen ? [box(RIDE)] : [];
    },
    draw: async (): Promise<void> => undefined,
    press: async (control: Control): Promise<void> => { pressed.push(control.id); pending = control.id; },
    seed: async (seed: number): Promise<void> => { seeded = seed; },
    clock: async (): Promise<{ step: number } | null> => clock,
    begun: async (): Promise<unknown> => (clock === null ? null : { seed: seeded, capRow: file.capRow, start: options.start ?? { ...(file.start as object), told: 'more' }, inputs: [...queued.slice(0, queued.length - (options.drops ?? 0)), ...(options.more ?? []), ...own] }),
    // The page's queue takes what it is handed after what it holds, as the app's does (src/app/core.ts, queueInputs).
    queue: async (inputs: unknown[]): Promise<void> => { queued = [...queued, ...inputs]; },
    step: async (steps: number): Promise<{ screen: Screen; clock: { step: number } | null }> => {
      if (pending === RIDE) { loading = options.loads ?? 0; pending = null; }
      // A player's leaving: each press is taken in the step after it, and the rules count that step while they stand paused.
      if (clock !== null && (pending === PAUSE || pending === LEAVE || pending === SAVE_AND_LEAVE)) {
        if (pending === PAUSE) { own.push({ type: 'pause', tick: clock.step }); stands = { id: PAUSED, moment: 'first' }; }
        else if (pending === LEAVE) { own.push({ type: 'prompt', prompt: 'leave', answer: 'ask', tick: clock.step }); stands = { id: LEAVING, moment: 'first' }; }
        clock = pending === SAVE_AND_LEAVE && options.holds !== true ? null : { step: clock.step + 1 };
        if (clock === null) stands = KEPT_HALL;
        pending = null;
        return { screen: stands, clock };
      }
      if (clock !== null && (stands.id === PAUSED || stands.id === LEAVING)) return { screen: stands, clock: (clock = { step: clock.step + 1 }) };
      if (loading !== null && loading > 0) loading -= 1;
      else if (loading === 0) { loading = null; clock = { step: options.beginsAt ?? 0 }; stands = { id: 'field', moment: 'live' }; }
      else if (clock !== null && !options.stuck) {
        // The made-up page stops early, as the app's does where a thing changes on the way.
        clock = { step: Math.min(clock.step + Math.max(1, Math.ceil(steps / 2)), stopsAt) };
        if (clock.step === stopsAt) stands = { id: ENDED, moment: 'first' };
      }
      return { screen: stands, clock };
    },
    run: async (): Promise<unknown> => ({ step: clock?.step ?? null, end: stands.id === ENDED ? (options.ends ?? file.end) : null }),
  };
  return { ask, pressed, seeded: () => seeded, queued: () => queued };
}

describe('a stored ride ridden on the page that keeps the save', () => {
  const window = (windowsAsked(null) as Window[])[0]!;
  const file = rideOf(window);

  it('begins by the press a player makes with the ride\'s seed, hands the file\'s inputs to the page\'s run, and ends as the file ends', async () => {
    const game = gameOf(file);
    const rode = await rideOnPage(game.ask);
    expect(game.pressed).toEqual([RIDE]);
    expect(game.seeded()).toBe(file.seed);
    expect(game.queued()).toEqual(file.inputs);
    expect(rode.first).toBe(`${NEW.screen}/${NEW.moment}`);
    expect(rode.pressed).toEqual([RIDE]);
    expect(rode.steps).toBe(file.steps);
    expect(rode.end).toEqual(file.end);
    expect(rode.stands).toEqual({ id: ENDED, moment: 'first' });
    // What the page's start holds beside the file's is said by name, and is no fault.
    expect(rode.beside).toEqual(['told']);
  });

  it('waits for a ride that stands some calls after its press, with one press, and refuses a press that begins none', async () => {
    const slow = gameOf(file, { loads: 3 });
    await expect(rideOnPage(slow.ask)).resolves.toMatchObject({ pressed: [RIDE], steps: file.steps, end: file.end });
    await expect(rideOnPage(gameOf(file, { loads: Number.MAX_SAFE_INTEGER }).ask)).rejects.toThrow(/began no ride/);
  });

  it('refuses a page that does not stand on the Title of a first launch: it holds a save already', async () => {
    await expect(rideOnPage(gameOf(file, { opensOn: { id: KNOWN.screen, moment: KNOWN.moment } }).ask)).rejects.toThrow(new RegExp(`${KNOWN.screen}/${KNOWN.moment}.*stands.*holds no save`));
  });

  it('refuses a screen that shows no way on to a ride', async () => {
    await expect(rideOnPage(gameOf(file, { noWay: true }).ask)).rejects.toThrow(/no control that leads on to a ride/);
  });

  it('refuses a ride that does not begin as the file\'s, and names what is apart; the order of a start\'s words is nothing', async () => {
    const start = file.start as Record<string, unknown>;
    const game = gameOf(file, { start: { ...start, first: false } });
    await expect(rideOnPage(game.ask)).rejects.toThrow(/does not begin as a\/ride\.json.*start\.first/);
    expect(game.queued()).toEqual([]);
    await expect(rideOnPage(gameOf(file, { start: { ...start, kit: { hand: 'a blade' } } }).ask)).rejects.toThrow(/start\.kit/);
    const turned = { view: start.view, kit: { beast: 'a horse', hand: 'a blade' }, first: true, level: start.level };
    await expect(rideOnPage(gameOf(file, { start: turned }).ask)).resolves.toMatchObject({ beside: [] });
  });

  it('refuses a ride that has no end at the file\'s last step', async () => {
    await expect(rideOnPage(gameOf(file, { stopsAt: (file.steps as number) + 3 }).ask)).rejects.toThrow(/no end at the file's step/);
  });

  it('refuses a ride that ends before the file\'s last step, or apart from the file\'s end, with both said', async () => {
    await expect(rideOnPage(gameOf(file, { stopsAt: (file.steps as number) - 2 }).ask)).rejects.toThrow(/ends apart from a\/ride\.json/);
    await expect(rideOnPage(gameOf(file, { ends: { route: 'death', purse: 2 } }).ask)).rejects.toThrow(/ends apart from a\/ride\.json.*death.*clear/);
  });

  it('refuses a ride that stood past an input\'s tick before the inputs were handed, and one that took an input the file does not hold', async () => {
    const past = (file.inputs as { tick: number }[])[0]!.tick + 1;
    const game = gameOf(file, { beginsAt: past });
    await expect(rideOnPage(game.ask)).rejects.toThrow(new RegExp(`stood at step ${past} before the inputs of a/ride\\.json could be handed`));
    expect(game.queued()).toEqual([]);
    await expect(rideOnPage(gameOf(file, { more: [{ type: 'halt', tick: 6 }] }).ask)).rejects.toThrow(/took other inputs than those of a\/ride\.json/);
    // The file's own input at another tick is another input.
    const moved = { ...(file.inputs as { tick: number }[])[0]!, tick: (file.inputs as { tick: number }[])[1]!.tick };
    await expect(rideOnPage(gameOf(file, { more: [moved] }).ask)).rejects.toThrow(/took other inputs than those of a\/ride\.json/);
  });

  it('passes an input the page\'s own run made at the tick where the file holds the same one, and says it', async () => {
    const twin = (file.inputs as Record<string, unknown>[])[1]!;
    const turned = Object.fromEntries(Object.keys(twin).reverse().map((k) => [k, twin[k]]));
    await expect(rideOnPage(gameOf(file, { more: [turned] }).ask)).resolves.toMatchObject({ twice: [twin], end: file.end });
    await expect(rideOnPage(gameOf(file).ask)).resolves.toMatchObject({ twice: [] });
  });

  it('refuses a page whose ride lacks an input of the file', async () => {
    await expect(rideOnPage(gameOf(file, { drops: 1 }).ask)).rejects.toThrow(/took other inputs than those of a\/ride\.json/);
  });

  it('refuses a page that takes no step', async () => {
    await expect(rideOnPage(gameOf(file, { stuck: true }).ask)).rejects.toThrow(/takes no step/);
  });
});

describe('a stored ride left midway on the page that keeps the save', () => {
  const window = (windowsAsked(null) as Window[])[0]!;
  const file = rideOf(window);
  const steps = file.steps as number;
  const inputs = file.inputs as { tick: number }[];
  const half = LEFT_AT.midway(steps) as number;
  const left = leftBy('midway');

  it('finds the step of a ride left midway at the half of the file\'s steps, a whole step', () => {
    for (const n of [steps, steps + 1, steps * steps]) {
      const at = LEFT_AT.midway(n) as number;
      expect(Number.isInteger(at)).toBe(true);
      expect(at + at === n || at + at + 1 === n).toBe(true);
    }
    // The made-up ride holds an input before its half and one after it: the test's own premise.
    expect(inputs.some((i) => i.tick < half)).toBe(true);
    expect(inputs.some((i) => i.tick >= half)).toBe(true);
  });

  it('rides to the half with the file\'s inputs before it and no other, and leaves as a player leaves: Pause, Leave, Save and leave', async () => {
    const game = gameOf(file, { left });
    const rode = await rideOnPage(game.ask);
    expect(game.pressed).toEqual([RIDE, PAUSE, LEAVE, SAVE_AND_LEAVE]);
    expect(game.seeded()).toBe(file.seed);
    expect(game.queued()).toEqual(inputs.filter((i) => i.tick < half));
    expect(rode.pressed).toEqual([RIDE]);
    expect(rode.steps).toBe(half);
    expect(rode.end).toBeNull();
    expect(rode.stands).toEqual(KEPT_HALL);
    expect(rode.left).toMatchObject({ way: 'midway', of: steps, half, step: half, from: 'field/live', pressed: [PAUSE, LEAVE, SAVE_AND_LEAVE] });
    // What the page's own run took at the player's presses is said, each by its type.
    expect((rode.left!.added as { type: string }[]).map((i) => i.type)).toEqual(['pause', 'prompt']);
    expect(rode.beside).toEqual(['told']);
    expect(rode.twice).toEqual([]);
  });

  it('rides on from the half a step at a time, with each step\'s inputs, to the first step at which Pause takes a press', async () => {
    const later = inputs.find((i) => i.tick >= half)!.tick + 1;
    const game = gameOf(file, { left, pauseFrom: later });
    const rode = await rideOnPage(game.ask);
    expect(rode.left).toMatchObject({ half, step: later });
    expect(rode.steps).toBe(later);
    expect(game.queued()).toEqual(inputs.filter((i) => i.tick < later));
    expect(game.pressed).toEqual([RIDE, PAUSE, LEAVE, SAVE_AND_LEAVE]);
  });

  it('refuses a ride in which Pause takes no press from the half to the file\'s end', async () => {
    await expect(rideOnPage(gameOf(file, { left, pauseFrom: steps + 1 }).ask)).rejects.toThrow(new RegExp(`Pause takes no press from step ${half}`));
  });

  it('refuses a ride that is over before its half', async () => {
    await expect(rideOnPage(gameOf(file, { left, stopsAt: half - 1 }).ask)).rejects.toThrow(/is over .* before the step/);
  });

  it('refuses a Leave whose Save and leave takes no press, and a page that holds the ride after it', async () => {
    const dim = gameOf(file, { left, dim: true });
    await expect(rideOnPage(dim.ask)).rejects.toThrow(new RegExp(`the control ${SAVE_AND_LEAVE.replaceAll('.', '\\.')} of ${LEAVING}/first takes no press`));
    expect(dim.pressed).toEqual([RIDE, PAUSE, LEAVE]);
    await expect(rideOnPage(gameOf(file, { left, holds: true }).ask)).rejects.toThrow(/still holds the ride/);
  });

  it('refuses a page that took another input than the file\'s before the ride was left, or lacks one of them', async () => {
    const other = gameOf(file, { left, more: [{ type: 'halt', tick: 1 }] });
    await expect(rideOnPage(other.ask)).rejects.toThrow(/took other inputs than those of a\/ride\.json/);
    // Nothing was pressed to leave a ride that is not the file's.
    expect(other.pressed).toEqual([RIDE]);
    await expect(rideOnPage(gameOf(file, { left, drops: 1 }).ask)).rejects.toThrow(/took other inputs than those of a\/ride\.json/);
  });

  it('rides a ride with no word of a leaving to its end, as before', async () => {
    await expect(rideOnPage(gameOf(file).ask)).resolves.toMatchObject({ steps, end: file.end });
    expect((await rideOnPage(gameOf(file).ask)).left).toBeUndefined();
  });
});

/** The eight bytes a PNG begins with, and its first chunk's name: the file format's, no number of the game. */
const PNG_HEAD = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const FIRST_CHUNK = 'IHDR';

/** The head of a PNG that says a width and a height, and after it the words it was drawn with: a data URL, as gamePng gives one. */
function pngUrl(width: number, height: number, words: string): string {
  const sizes = Buffer.alloc(FIRST_CHUNK.length * 3);
  sizes.writeUInt32BE(width, FIRST_CHUNK.length);
  sizes.writeUInt32BE(height, FIRST_CHUNK.length * 2);
  const bytes = Buffer.concat([Buffer.from(PNG_HEAD), sizes.subarray(0, FIRST_CHUNK.length), Buffer.from(FIRST_CHUNK, 'latin1'), sizes.subarray(FIRST_CHUNK.length), Buffer.from(words, 'utf8')]);
  return `data:image/png;base64,${bytes.toString('base64')}`;
}

/** The name the made-up game keeps its save under, and the hall a save's Title leads to. */
const KEPT = 'made-up.purse';
/** What the made-up game keeps of a ride that was kept and left: no purse, a ride. */
const LEFT_PURSE = 'a ride kept';
const CELL = 10;

/**
 * Browsers made up for the test, their page the made-up game, which keeps a save only where its address asks
 * (SAVE_WORD) and reads its storage as it opens: with a save in it the page stands on the Title of a save, with
 * none on the Title of a first launch. The ride of `file` ends as the file says when the file's inputs were
 * handed to it, and apart from it when not (`apart`: it always ends apart). A picture carries the screen and the
 * purse. `made` counts the browsers launched, `rides` the rides begun, `kept` the pages that kept their save.
 */
function gamesOf(file: Record<string, unknown>, options: { apart?: boolean } = {}) {
  const count = { made: 0, rides: 0, kept: 0 };
  const browserOf = (window: Window): unknown => {
    count.made += 1;
    const newContext = (): Promise<unknown> => {
      const storage = new Map<string, string>();
      const store = { getItem: (k: string) => storage.get(k) ?? null, setItem: (k: string, v: string) => { storage.set(k, v); }, key: (i: number) => [...storage.keys()][i] ?? null, get length() { return storage.size; } };
      const inits: { run: (given: unknown) => void; given: unknown }[] = [];
      let keeps = false;
      let stands: Screen = { id: 'nothing', moment: 'none' };
      let clock: { step: number; ended: boolean } | null = null;
      let pending: string | null = null;
      let seeded: number | null = null;
      let queued: unknown[] = [];
      let end: unknown = null;
      const purse = (): string => (keeps ? storage.get(KEPT) ?? 'none' : 'none');
      const controlsOf = (): Control[] => {
        const ids = said(stands) === `${NEW.screen}/${NEW.moment}` ? [RIDE] : said(stands) === `${KNOWN.screen}/${KNOWN.moment}` ? [ON] : stands.id === 'hall' ? ['shop'] : stands.id === 'field' ? [PAUSE] : stands.id === PAUSED ? [LEAVE] : stands.id === LEAVING ? [SAVE_AND_LEAVE] : [];
        return ids.map((id, i) => ({ id, enabled: true, x: i * CELL, y: 0, width: CELL, height: CELL }));
      };
      const under = (x: number, y: number): string | null => controlsOf().find((c) => x >= c.x && x < c.x + c.width && y >= c.y && y < c.y + c.height)?.id ?? null;
      const refuse = (): never => { throw new Error('the game made up for the test plays no stored ride back'); };
      const showcase = {
        ready: Promise.resolve(),
        loadReplay: refuse, toTick: refuse, checkReplay: refuse, advance: refuse,
        layout: () => ({ capRow: file.capRow, widthPx: window.width, heightPx: window.height }),
        openScreen: (id: string, moment = 'none') => { stands = { id, moment }; },
        screen: () => stands,
        controls: () => controlsOf(),
        run: () => (clock === null ? null : { step: clock.step, end }),
        clock: () => clock,
        seedNextRun: (seed: number) => { seeded = seed; },
        gameReplay: () => (clock === null ? null : { seed: seeded, capRow: file.capRow, start: { ...(file.start as object), told: 'more' }, inputs: queued }),
        queueInputs: (inputs: unknown[]) => { queued = [...queued, ...inputs]; },
        advanceUntil: (steps: number) => {
          if (pending === RIDE) { count.rides += 1; clock = { step: 0, ended: false }; stands = { id: 'field', moment: 'live' }; }
          else if (pending === ON) stands = { id: 'hall', moment: purse() === 'none' ? 'bare' : purse() === LEFT_PURSE ? KEPT_HALL.moment : 'rich' };
          // A player's leaving: Pause, Leave, and Save and leave, which keeps the ride and stands in the hall.
          else if (pending === PAUSE && clock !== null) stands = { id: PAUSED, moment: 'first' };
          else if (pending === LEAVE && clock !== null) stands = { id: LEAVING, moment: 'first' };
          else if (pending === SAVE_AND_LEAVE && clock !== null) {
            if (keeps) storage.set(KEPT, LEFT_PURSE);
            clock = null;
            stands = KEPT_HALL;
          }
          else if (stands.id === PAUSED || stands.id === LEAVING) { /* the rules stand paused */ }
          else if (pending === 'shop') stands = { id: 'shop', moment: 'first' };
          else if (clock !== null && !clock.ended) {
            clock = { step: Math.min(clock.step + steps, file.steps as number), ended: false };
            if (clock.step === file.steps) {
              const whole = !options.apart && JSON.stringify(queued) === JSON.stringify(file.inputs);
              end = whole ? file.end : { route: 'death', purse: 0 };
              clock.ended = true;
              stands = { id: ENDED, moment: 'first' };
              if (keeps) storage.set(KEPT, String((end as { purse: number }).purse));
            }
          }
          pending = null;
          return { taken: 1, screen: stands, clock };
        },
        gamePng: () => pngUrl(window.width, window.height, `${said(stands)} purse ${purse()}`),
      };
      const document = { querySelector: () => ({ getBoundingClientRect: () => ({ left: 0, top: 0, width: window.width, height: window.height }) }) };
      let touched: string | null = null;
      let pointer = { x: -1, y: -1 };
      let held: string | null = null;
      const onPage = (f: (given?: unknown) => unknown, given?: unknown): unknown => {
        vi.stubGlobal('window', { showcase });
        vi.stubGlobal('document', document);
        vi.stubGlobal('localStorage', store);
        vi.stubGlobal('requestAnimationFrame', (done: () => void) => { done(); });
        return (new Function(`return (${String(f)});`)() as (given?: unknown) => unknown)(given);
      };
      const page = {
        on: () => undefined,
        // The page opens: what was laid for it is run before its own code, then the game reads its storage.
        goto: (address: string) => {
          keeps = address.includes(SAVE_WORD);
          if (keeps) count.kept += 1;
          for (const init of inits) onPage(init.run as (given?: unknown) => unknown, init.given);
          stands = keeps && storage.has(KEPT) ? { id: KNOWN.screen, moment: KNOWN.moment } : { id: NEW.screen, moment: NEW.moment };
          return Promise.resolve();
        },
        mouse: {
          move: (x: number, y: number) => { pointer = { x, y }; return Promise.resolve(); },
          down: () => { held = under(pointer.x, pointer.y); return Promise.resolve(); },
          up: () => { if (held !== null && held === under(pointer.x, pointer.y)) pending = held; held = null; return Promise.resolve(); },
        },
        evaluate: (f: (given?: unknown) => unknown, given?: unknown) => Promise.resolve().then(() => onPage(f, given)),
      };
      const session = {
        send: (method: string, params: { type: string; touchPoints: { x: number; y: number }[] }) => {
          if (method !== 'Input.dispatchTouchEvent') throw new Error(`the session made up for the test takes no ${method}`);
          if (params.type === 'touchStart') touched = under(params.touchPoints[0]!.x, params.touchPoints[0]!.y);
          else if (params.type === 'touchEnd') { if (touched !== null) pending = touched; touched = null; }
          return Promise.resolve();
        },
      };
      return Promise.resolve({
        route: () => Promise.resolve(),
        addInitScript: (run: (given: unknown) => void, given: unknown) => { inits.push({ run, given }); return Promise.resolve(); },
        newPage: () => Promise.resolve(page), newCDPSession: () => Promise.resolve(session), close: () => Promise.resolve(),
      });
    };
    return { newContext, close: () => Promise.resolve() };
  };
  return { count, browserOf };
}

type Done = { name: string; sha256?: string; fault?: string; screen?: Screen; road?: { route: string; first: string; passed: { pressed: string; from: string; to: string }[]; ridden?: { ride: string; window: string; seed: number; level: string; steps: number; end: unknown; beside: string[]; entries: number; left?: { way: string; of: number; half: number; step: number; from: string; pressed: string[] } } } };

describe('a still of a screen on a road of a save that has ridden', () => {
  const all = windowsAsked(null) as Window[];
  /** The window the made-up ride was recorded in, and another: the save is made in the first and met in both. */
  const rode = all[0]!;
  const other = all.find((w) => w.width / w.height !== rode.width / rode.height)!;
  const job = (name: string, view: Record<string, unknown>) => ({ entry: { name, kind: 'still', view }, replay: null });
  /** A made-up ride written under the test's folder, named by its path from the repo's top. */
  const stored = (name: string, file: Record<string, unknown>): string => {
    mkdirSync(at(OUT), { recursive: true });
    writeFileSync(at(`${OUT}/${name}.json`), JSON.stringify(file));
    return `${OUT}/${name}.json`;
  };
  const write = async (games: ReturnType<typeof gamesOf>, window: Window, jobs: unknown[], out: string): Promise<Done[]> => {
    const own = (): Promise<{ browser: unknown }> => Promise.resolve({ browser: games.browserOf(window) });
    return await writeWindow(games.browserOf(window), 'http://the.ridden.test', window, jobs, 1, 1, out, false, null, own) as Done[];
  };

  it('has a window of another shape than the ride\'s to meet the save in', () => {
    expect(other).toBeDefined();
  });

  it('is the picture of the save the ride left, met on the Title of a save by itself, and says the ride', async () => {
    const file = rideOf(rode);
    const path = stored('whole', file);
    const games = gamesOf(file);
    const done = await write(games, rode, [job('still', { screen: 'hall', moment: 'rich', road: { route: RIDDEN_ROUTE, ridden: path, presses: [ON] } })], `${OUT}/whole`);
    expect(done.map((d) => d.fault)).toEqual([undefined]);
    expect(done[0]!.screen).toEqual({ id: 'hall', moment: 'rich' });
    expect(done[0]!.road!.first).toBe(`${KNOWN.screen}/${KNOWN.moment}`);
    expect(done[0]!.road!.ridden).toMatchObject({ ride: path, window: rode.name, seed: file.seed, level: (file.start as { level: string }).level, steps: file.steps, end: file.end, beside: ['told'], twice: [], entries: 1 });
    expect(games.count.rides).toBe(1);
    // The road of the same presses with no ride is another picture: a new player's hall.
    const bare = await write(gamesOf(file), rode, [job('still', { screen: 'hall', moment: 'bare', road: { route: RIDDEN_ROUTE, presses: [ON] } })], `${OUT}/bare`);
    expect(bare[0]!.fault).toBeUndefined();
    expect(bare[0]!.road!.ridden).toBeUndefined();
    expect(done[0]!.sha256).not.toBe(bare[0]!.sha256);
    expect(roadWords(done[0]!.road)).toContain(`a save that has ridden ${path}`);
  });

  it('makes the save once for every still that names the ride, and meets it in a window of another shape too', async () => {
    const file = rideOf(rode);
    const path = stored('once', file);
    const games = gamesOf(file);
    const road = { route: RIDDEN_ROUTE, ridden: path, presses: [ON] };
    const first = await write(games, rode, [job('hall', { screen: 'hall', moment: 'rich', road }), job('shop', { screen: 'shop', moment: 'first', road: { ...road, presses: [ON, 'shop'] } })], `${OUT}/once`);
    const second = await write(games, other, [job('hall', { screen: 'hall', moment: 'rich', road })], `${OUT}/once-other`);
    expect([...first, ...second].map((d) => d.fault)).toEqual([undefined, undefined, undefined]);
    expect(games.count.rides).toBe(1);
    // The ride is made in the window it was recorded in, whichever window the still is of.
    expect(second[0]!.road!.ridden!.window).toBe(rode.name);
  });

  it('is the picture of the save a ride left midway leaves, says how it was left, and is another save than the ride ridden whole', async () => {
    const file = rideOf(rode);
    const path = stored('left', file);
    const games = gamesOf(file);
    const half = LEFT_AT.midway(file.steps as number) as number;
    const leftRoad = { route: RIDDEN_ROUTE, ridden: path, left: 'midway', presses: [ON] };
    const done = await write(games, rode, [job('kept', { screen: 'hall', moment: KEPT_HALL.moment, road: leftRoad })], `${OUT}/left`);
    expect(done.map((d) => d.fault)).toEqual([undefined]);
    expect(done[0]!.screen).toEqual(KEPT_HALL);
    expect(done[0]!.road!.ridden).toMatchObject({ ride: path, window: rode.name, steps: half, end: null, left: { way: 'midway', of: file.steps, half, step: half, from: 'field/live', pressed: [PAUSE, LEAVE, SAVE_AND_LEAVE] } });
    expect(roadWords(done[0]!.road)).toMatch(new RegExp(`a save that has ridden ${path}.*left midway at step ${half} of its ${String(file.steps)}`));
    expect(games.count.rides).toBe(1);
    // The same ride ridden whole is another save, made by a ride of its own; a second still of each makes none.
    const whole = await write(games, rode, [job('rich', { screen: 'hall', moment: 'rich', road: { route: RIDDEN_ROUTE, ridden: path, presses: [ON] } })], `${OUT}/left-whole`);
    expect(whole[0]!.fault).toBeUndefined();
    expect(whole[0]!.road!.ridden!.left).toBeUndefined();
    expect(roadWords(whole[0]!.road)).not.toMatch(/left midway/);
    expect(games.count.rides).toBe(2);
    expect(whole[0]!.sha256).not.toBe(done[0]!.sha256);
    const again = await write(games, other, [job('kept', { screen: 'hall', moment: KEPT_HALL.moment, road: leftRoad }), job('rich', { screen: 'hall', moment: 'rich', road: { route: RIDDEN_ROUTE, ridden: path, presses: [ON] } })], `${OUT}/left-again`);
    expect(again.map((d) => d.fault)).toEqual([undefined, undefined]);
    expect(games.count.rides).toBe(2);
    // A road that ends on the hall of the whole ride's save is refused of the left ride's, by name.
    const wrong = await write(games, rode, [job('wrong', { screen: 'hall', moment: 'rich', road: leftRoad })], `${OUT}/left-wrong`);
    expect(wrong[0]!.fault).toMatch(new RegExp(`hall/${KEPT_HALL.moment}.*stands after the road`));
    expect(wrong[0]!.sha256).toBeUndefined();
  });

  it('is a fault by name, and no picture, where the ride is not there, fits no window, or ends apart from its file', async () => {
    const file = rideOf(rode);
    const road = (ridden: string) => ({ route: RIDDEN_ROUTE, ridden, presses: [ON] });
    const none = await write(gamesOf(file), rode, [job('still', { screen: 'hall', moment: 'rich', road: road(`${OUT}/not-there.json`) })], `${OUT}/none`);
    expect(none[0]!.fault).toMatch(/no replay file/);
    const noShape = stored('no-shape', { ...file, start: { ...(file.start as object), view: { w: 1, h: 1000 } } });
    const fits = await write(gamesOf(file), rode, [job('still', { screen: 'hall', moment: 'rich', road: road(noShape) })], `${OUT}/no-shape`);
    expect(fits[0]!.fault).toMatch(/fits no window|was recorded in no window/);
    const apart = await write(gamesOf(file, { apart: true }), rode, [job('still', { screen: 'hall', moment: 'rich', road: road(stored('apart', file)) })], `${OUT}/apart`);
    expect(apart[0]!.fault).toMatch(/ends apart from/);
    expect([...none, ...fits, ...apart].map((d) => d.sha256)).toEqual([undefined, undefined, undefined]);
  });
});
