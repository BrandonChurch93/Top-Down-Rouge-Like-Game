// THE HEAVY RIDE ITSELF, RIDDEN UNDER NODE ON THE APP'S OWN CORE (the lead's lb293 and lb294 of Dec 14, 2026,
// 6:47 AM and 7:08 AM MT). The played check of picture memory (tests/doorways/picture-memory-check.mjs) hands
// `heavyRide` (tests/doorways/heavy-ride.mjs) to the built page; until this file nothing rode it but that
// check, run by hand, so a turn of the game that left the ride without its chest was red first at a landing
// (the enemies builder's O969, 8d451c07, "the chase ends at touch": a foe no longer walks onto a knight who
// stands, its chest lies beside him, and a ride that stood still opened none in its 14,520 steps).
//
// HELD HERE: the text the page is handed, run as it stands against a `window.game` of this file's making that
// is the app's own core behind the page's own names (src/app/game.ts: screen, openScreen, state, controls,
// pressControl, advance, queueInputs, handLimitSteps; `draw` paints nothing here and the count of pictures is
// an empty one: what the ride weighs is the played check's to measure, on a page). The ride is given the
// check's own numbers, read from the check's text. In each window of config/showcase.json it must open and
// close a chest within the check's limit, stand on every moment of its ruling and end on Defeat; its knight
// is moved by the player's input alone, stands until a chest lies on the field and is laid at rest after it.
// NOTHING OF THE STATE IS WRITTEN BY THE RIDE BUT ITS FALL: the state is handed to the ride with every write
// through it noted (the write goes through), and the page's core is handed with the one call the ride makes of
// it and no other, so the state is reached by no road around the noting. The writes noted must be the fields
// the fall names (`DOORS.fall`), on the rider, after the chest's hand, and no other.
// THE CONTROL: on a field with no foe no chest falls, and the ride says so at its own line, at its limit.
// NOT HELD HERE: what the page draws and what it weighs; the page's own devices under the ride.
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import showcase from '../../config/showcase.json';
import type { Core } from '../../src/app/core';
import { STEER_GRID, type InputBody, type InputEvent } from '../../src/sim/contract/inputs';
import { firstRideStart } from '../../src/sim/index';
import type { Modules } from '../../src/sim/index';
import { composed, makeCore, quietField, SEED, WINDOW_NAMES } from '../app/helpers';
import { ridePatience } from '../ui/fit/patience';
import { DOORS, HEAVY, heavyRide } from './heavy-ride.mjs';
import { liveScreens } from './live-screens.mjs';

const read = (...parts: string[]): string => readFileSync(resolve(__dirname, '..', '..', ...parts), 'utf8');
const CHECK = read('tests', 'doorways', 'picture-memory-check.mjs');
const GAME = read('src', 'app', 'game.ts');
/** A whole number the text names by `const <name> = <n>;`; a throw where it does not. */
function named(text: string, name: string): number {
  const found = new RegExp(`^const ${name} = (\\d+);`, 'm').exec(text);
  if (!found) throw new Error(`${name} is not named as a whole number: the ride cannot be given the check's own.`);
  return Number(found[1]);
}
/** The check's own two: how many times the app's limit of a hand the ride is stepped, and the seconds between its counts. */
const FAR = named(CHECK, 'FAR_HANDS');
const STOP = named(CHECK, 'STOP_SECONDS');
/** The page's limit of a hand (src/app/game.ts, `handLimitSteps`), by the page's own line and its own seconds of a minute. */
const LIMIT_LINE = 'handLimitSteps: () => 2 * Math.ceil((S_PER_MIN + core.options().cardInputDelayS) * core.data.stepHz),';
const S_PER_MIN = named(GAME, 'S_PER_MIN');
const LIVE = liveScreens();
/** The four judged windows: the names of config/showcase.json that hold a window (its note is none). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');

interface Ridden { fault?: string; counts: Array<{ screen: string; step?: number }>; stepped: number; end?: string }
interface Page { core: Core; limit: number; given: Array<{ input: InputEvent; step: number; lay: number }>; written: Array<{ path: string; step: number }>; ride: () => Promise<Ridden> }

/** A page of this file's making over the app's own core, and the heavy ride on it as the played check hands it. */
function page(name: string, modules?: () => Modules): Page {
  const core = makeCore(name, SEED, modules);
  const hz = core.data.stepHz;
  const limit = 2 * Math.ceil((S_PER_MIN + core.options().cardInputDelayS) * hz);
  const given: Page['given'] = [];
  const written: Page['written'] = [];
  let steps = 0;
  // The state as the ride is handed it: the core's own, each plain thing and each list of it behind a noting
  // of the writes made through it (its path from the state, and the step of the ride). A write goes through
  // as it is. NOT HELD: a thing that is neither a plain thing nor a list, or that lies frozen in its holder,
  // is handed as it is, and a write inside it is not noted.
  const plain = (thing: object): boolean => Array.isArray(thing) || Object.getPrototypeOf(thing) === Object.prototype;
  const seen = new WeakMap<object, object>();
  const noted = <T extends object>(thing: T, path: string): T => {
    const had = seen.get(thing);
    if (had !== undefined) return had as T;
    const made = new Proxy(thing, {
      get: (target, key) => {
        const value: unknown = Reflect.get(target, key, target);
        if (value === null || typeof value !== 'object' || typeof key !== 'string' || !plain(value)) return value;
        const own = Reflect.getOwnPropertyDescriptor(target, key);
        if (own !== undefined && own.configurable === false && own.writable === false) return value;
        return noted(value, `${path}.${key}`);
      },
      set: (target, key, value) => { written.push({ path: `${path}.${String(key)}`, step: steps }); return Reflect.set(target, key, value, target); },
      defineProperty: (target, key, to) => { written.push({ path: `${path}.${String(key)}`, step: steps }); return Reflect.defineProperty(target, key, to); },
      deleteProperty: (target, key) => { written.push({ path: `${path}.${String(key)}`, step: steps }); return Reflect.deleteProperty(target, key); },
    });
    seen.set(thing, made);
    return made;
  };
  const game = {
    // Of the page's core the ride is handed the one call it makes: a ride of a level with the knight kept alive.
    core: { rideAt: (level: string, kept: boolean) => core.rideAt(level, kept) },
    screen: () => core.screen(),
    openScreen: (id: string, moment: string) => { core.openScreen(id, moment); },
    draw: async () => undefined,
    state: () => { const state = core.state(); return state === null ? null : noted(state, 'state'); },
    handLimitSteps: () => limit,
    controls: () => composed(core).controls.map((c) => ({ id: c.id, enabled: c.enabled && !c.unseen })),
    pressControl: (id: string) => core.act(id) !== 'none',
    advance: (n: number) => { for (let i = 0; i < n; i++) { core.step(); steps += 1; } },
    queueInputs: (inputs: readonly InputEvent[]) => {
      // What lay unopened and untouched on the field when the input was handed in.
      const lay = (core.state()?.field.chests ?? []).filter((c) => !c.opened && !c.touched).length;
      for (const input of inputs) given.push({ input: { ...input }, step: steps, lay });
      core.queueInputs(inputs);
    },
  };
  const ride = async (): Promise<Ridden> => {
    vi.stubGlobal('window', { game, __pictureMemory: { liveBytes: 0, held: {} } });
    return await heavyRide({ steps: hz, live: LIVE, level: firstRideStart(core.data).level, far: FAR, stop: STOP, from: performance.now(), ...DOORS }) as Ridden;
  };
  return { core, limit, given, written, ride };
}

afterEach(() => { vi.unstubAllGlobals(); });

describe('the heavy ride of the played check of picture memory, on the app\'s own core', () => {
  it('the walk\'s two are the contract\'s: the input of a player\'s steer and its grid; the limit of a hand is made as the page makes it', () => {
    const steer: InputBody = { type: 'steer', x: 0, y: 0 };
    expect(DOORS.walk.type).toBe(steer.type);
    expect(DOORS.walk.grid).toBe(STEER_GRID);
    expect(GAME).toContain(LIMIT_LINE);
    expect(GAME).toContain('queueInputs(inputs) { core.queueInputs(inputs); },');
  });

  // The patience of a ride of the check's whole limit, twice over: the ride to its chest, and the fall after it.
  const patience = ridePatience(2 * FAR * page(WINDOWS[0]!).limit);

  for (const name of WINDOWS) {
    it(`${name}: the ride opens and closes a chest within the check's own steps, stands on every moment of its ruling and ends on Defeat; its knight is moved by the player's input alone, toward a chest that lies, and is laid at rest`, async () => {
      const p = page(name);
      const h = await p.ride();
      expect(h.fault, 'the ride tells no fault').toBeUndefined();
      expect(h.end).toBe(DOORS.defeat);
      const stood = new Set(h.counts.map((c) => c.screen));
      for (const id of HEAVY) expect(stood.has(id), `the ride stood on ${id}`).toBe(true);
      // The chest's hand stood within the limit the check gives the ride for it.
      const chestAt = h.counts.find((c) => c.screen === DOORS.chest)!.step!;
      expect(chestAt).toBeLessThanOrEqual(p.limit * FAR);
      // The walk: the player's input alone, whole numbers on the grid, the first of them with a chest lying
      // on the field, each that moves him with one lying, and the last a rest.
      expect(p.given.length).toBeGreaterThanOrEqual(2);
      for (const { input, lay } of p.given) {
        expect(input.type).toBe(DOORS.walk.type);
        const s = input as InputEvent & { x: number; y: number };
        expect(Number.isInteger(s.x) && Number.isInteger(s.y)).toBe(true);
        expect(Math.abs(s.x)).toBeLessThanOrEqual(STEER_GRID);
        expect(Math.abs(s.y)).toBeLessThanOrEqual(STEER_GRID);
        if (s.x !== 0 || s.y !== 0) expect(lay, 'he is moved only toward a chest that lies').toBeGreaterThan(0);
      }
      const last = p.given.at(-1)!.input as InputEvent & { x: number; y: number };
      expect([last.x, last.y]).toEqual([0, 0]);
      // He is left at rest: the rules hold his steer at nothing when the ride has ended.
      expect(p.core.state()?.rider.steer ?? { x: 0, y: 0 }).toEqual({ x: 0, y: 0 });
      // Nothing of the state was written by the ride but its fall: the rider's fields the fall names, each
      // once, after the chest's hand.
      expect(p.written.map((w) => w.path).sort()).toEqual((DOORS.fall ?? []).map((field) => `state.rider.${field}`).sort());
      for (const w of p.written) expect(w.step, `${w.path} was written after the chest's hand`).toBeGreaterThan(chestAt);
    }, patience);
  }

  it('the control: on a field with no foe no chest falls, and the ride says so at its own line, stepped to the check\'s limit and no further', async () => {
    const p = page(WINDOWS[0]!, quietField);
    const h = await p.ride();
    expect(h.fault).toBe(`No chest was opened and closed in ${h.stepped} steps of the ride (on ${p.core.screen().id}).`);
    expect(h.stepped).toBeGreaterThanOrEqual(p.limit * FAR);
    expect(h.stepped).toBeLessThan(p.limit * FAR + p.core.data.stepHz);
    expect(h.end).toBeUndefined();
    // He stood: with no chest on the field no input was given, and nothing of the state was written.
    expect(p.given).toEqual([]);
    expect(p.written).toEqual([]);
  }, patience);
});
