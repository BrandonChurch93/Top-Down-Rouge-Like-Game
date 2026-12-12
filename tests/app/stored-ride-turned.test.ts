// A STORED RIDE WHOSE STATE WAS TURNED (the keeper's ask of Dec 12, 2026, 12:43 AM MT, the class LOT PM left
// UNKNOWN: src/app/save/run-save.ts `readRun` asks a stored ride's version, id, why, data set and tallies, and
// hands its `state` whole to the rules, "state as unknown as State"). A store is the player's own browser's: a
// record's check is the code's own sum, which anyone may write again (src/app/save/record.ts), and a write cut
// short or a build's fault may leave a state that is no state of the rules. Such a state can name anything.
//
// THE PLAN. work/manager/BUILD-55.md, point 2 (d), l.20: "A RIDE THAT THROWS AGAIN FROM ITS CHECKPOINT must not
// hold the player: the next launch still lets him give the ride up by the plan's own way". game-plan/
// GAME-PLAN-exact-rules.md l.135, H9: a ride that cannot be read: "keep the old data intact, disable Resume for
// that run, and offer an explanation and a deliberate discard". l.141, I1: "Do not show Resume if no usable run
// exists".
//
// WHAT IS HELD HERE, whichever way the cure goes: a page launched on a store whose ride's state was turned
// shows its Title and its Main, opens the Resume panel from Main's card, and lets the ride be given up by one
// of the plan's two ways, whichever the panel holds live (ABANDON and its prompt's action, or DISCARD RUN and
// its confirm); then no ride is left, and a page opened once more finds none. No step of that road throws.
// THE CONTROL: the same record written again unturned is given up so, by ABANDON.
//
// THE TURNS, none of them a word of the game (the names every object carries are read off the language; the
// parts and the texts are read off the stored state itself):
//   - the first weapon of the stored build named by each name every object carries;
//   - every text of the state named so at once, but the data set's (which the save itself asks);
//   - each text of the state alone named so, by each such name in turn;
//   - each part of the state gone, but its `meta` (which the save itself asks).
// The road walked is the one tests/app/fault-resume-road.test.ts walks (row O1748).
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { checkOf, createSaves, memoryDoor, utf8 } from '../../src/app/save/index';
import type { Json, Saves } from '../../src/app/save/index';
import { ACTION } from '../../src/ui/binders/abandon_confirm';
import { RESUME_CARD } from '../../src/ui/binders/main_menu';
import { ABANDON, DISCARD, DISCARD_GO } from '../../src/ui/binders/resume_panel';
import { MAIN_MENU, RIDE } from '../../src/ui/binders/title';
import { composed, quietField, SEED, WINDOW_NAMES, windowOf } from './helpers';

const PAUSE = 'pause';
/** The part of a state the save itself asks, and where the data set's name stands in it (src/app/save/run-save.ts `readRun`). */
const META = 'meta';
const DATA_SET = `.${META}.dataHash`;
const WINDOW = WINDOW_NAMES[0]!;
/** The names every object carries: the language's own, not the game's. */
const CARRIED = Object.getOwnPropertyNames(Object.prototype);
type Table = { [key: string]: Json };
const isTable = (value: Json | undefined): value is Table => value !== null && typeof value === 'object' && !Array.isArray(value);
/** Everything asked of the store so far has been answered: the save answers its asks in their order. */
const settled = (saves: Saves): Promise<unknown> => saves.retry();
const firstLine = (fault: unknown): string => String(fault instanceof Error ? fault.message : fault).split('\n')[[].length]!;
const live = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled).map((c) => c.id);

/** A page launched on a store: the save opened, the app's core over it. */
async function launch(map: Map<string, string>): Promise<{ saves: Saves; core: Core }> {
  const saves = createSaves({ door: memoryDoor(map) });
  await saves.open();
  return { saves, core: createCore({ window: windowOf(WINDOW), seed: SEED, saves, modules: quietField }) };
}

/** A store that holds a ride of the profile, its checkpoint written at a Pause (exact-rules H2). */
async function storeWithRide(): Promise<Map<string, string>> {
  const map = new Map<string, string>();
  const { saves, core } = await launch(map);
  expect(core.act(RIDE)).toBe('screen');
  while (core.screen().id !== 'hud') core.step();
  core.step();
  expect(core.act(PAUSE)).toBe('input');
  core.step();
  await settled(saves);
  expect((await createSaves({ door: memoryDoor(new Map(map)) }).open()).run.kind, 'the store holds a ride this build reads').toBe('ready');
  return map;
}

/**
 * A copy of the store with the state of every record of a ride turned, the record's check written again as
 * the save writes it (record.ts: the check, the count of its writes, the body, a mark between; the mark and
 * the count are read off the record itself). Gives the copy and how many records were turned.
 */
function turned(map: Map<string, string>, turn: (state: Table) => void): { map: Map<string, string>; records: number } {
  const copy = new Map(map);
  let records = [].length;
  for (const [key, text] of [...copy.entries()]) {
    const parts = /^([0-9a-f]+)(\D)([0-9]+)\2/.exec(text);
    if (parts === null) continue;
    const [head, , mark, count] = parts as unknown as [string, string, string, string];
    let body: Json;
    try { body = JSON.parse(text.slice(head.length)) as Json; } catch { continue; }
    if (!isTable(body) || typeof body['run_id'] !== 'string' || !isTable(body['state'])) continue;
    turn(body['state']);
    const rest = count + mark + JSON.stringify(body);
    copy.set(key, checkOf(utf8(rest)) + mark + rest);
    records += [key].length;
  }
  return { map: copy, records };
}

/**
 * The road of a player who finds such a ride at a launch and gives it up: the Title, Main, the card, the
 * panel, and whichever of the plan's two ways the panel holds live. Gives the way taken.
 */
async function givenUp(map: Map<string, string>): Promise<'abandon' | 'discard'> {
  const { saves, core } = await launch(map);
  expect(saves.hasRun(), 'the store holds a ride at the launch').toBe(true);
  expect(core.screen().id, 'a launch opens on the Title').toBe('title');
  composed(core);
  expect(core.act(MAIN_MENU)).toBe('screen');
  expect(core.screen().id).toBe('main_menu');
  expect(live(core), 'Main\'s card of the saved ride is live').toContain(RESUME_CARD);
  expect(core.act(RESUME_CARD)).toBe('screen');
  expect(core.screen().id).toBe('resume_panel');
  const offers = live(core);
  const way = offers.includes(ABANDON) ? 'abandon' : 'discard';
  if (way === 'abandon') {
    expect(core.act(ABANDON), 'ABANDON takes the press').not.toBe('none');
    composed(core);
    expect(core.act(ACTION), 'the prompt\'s action is taken').toBe('screen');
  } else {
    expect(offers, 'a panel that holds no ABANDON live holds DISCARD RUN live').toContain(DISCARD);
    expect(core.act(DISCARD)).toBe('screen');
    composed(core);
    expect(core.act(DISCARD_GO)).toBe('screen');
  }
  expect(core.screen().id).toBe('main_menu');
  expect(live(core), 'Main shows no card of a saved ride').not.toContain(RESUME_CARD);
  expect(saves.hasRun(), 'no ride is left').toBe(false);
  expect(core.halted(), 'the page that gave the ride up is not halted').toBe(false);
  await settled(saves);
  expect((await createSaves({ door: memoryDoor(new Map(map)) }).open()).run.kind, 'a page opened once more finds no ride').toBe('none');
  return way;
}

/** Every text a state holds, by where it stands, but the data set's; each is given to `each`, whose answer takes its place. */
function texts(state: Table, each: (path: string, text: string) => string): void {
  const walk = (value: Json, path: string): Json => {
    if (typeof value === 'string') return path === DATA_SET ? value : each(path, value);
    if (Array.isArray(value)) return value.map((entry, at) => walk(entry, `${path}[${String(at)}]`));
    if (isTable(value)) for (const key of Object.keys(value)) value[key] = walk(value[key] as Json, `${path}.${key}`);
    return value;
  };
  walk(state, '');
}

/** One stored ride for the whole file: each test turns a copy of it. */
const WHOLE = await storeWithRide();
/** The parts of the stored state, but its meta; and where each of its texts stands. */
const PARTS: string[] = [];
const TEXTS: string[] = [];
turned(WHOLE, (state) => {
  PARTS.push(...Object.keys(state).filter((part) => part !== META));
  texts(state, (path, text) => { TEXTS.push(path); return text; });
});

describe('a stored ride whose state was turned does not hold the player (BUILD-55 2 (d); exact rules H9, I1)', () => {
  it('the control: the same record written again unturned is given up by ABANDON', async () => {
    const got = turned(WHOLE, () => undefined);
    expect(got.records).toBeGreaterThan([].length);
    expect(await givenUp(got.map)).toBe('abandon');
    expect(CARRIED.length).toBeGreaterThan([].length);
    expect(PARTS.length).toBeGreaterThan([].length);
    expect(TEXTS.length).toBeGreaterThan([].length);
  });

  for (const name of CARRIED) {
    it(`the first weapon of the stored build named ${name}: the ride is given up by one of the plan's two ways`, async () => {
      const got = turned(WHOLE, (state) => {
        const build = state['build'];
        const first = isTable(build) && Array.isArray(build['weapons']) ? build['weapons'][0] : undefined;
        if (!isTable(first) || typeof first['item'] !== 'string') throw new Error('The stored build holds no first weapon by a name.');
        first['item'] = name;
      });
      expect(got.records).toBeGreaterThan([].length);
      await givenUp(got.map);
    });
  }

  for (const name of CARRIED) {
    it(`every text of the stored state named ${name} at once: the ride is given up by one of the plan's two ways`, async () => {
      const got = turned(WHOLE, (state) => { texts(state, () => name); });
      expect(got.records).toBeGreaterThan([].length);
      await givenUp(got.map);
    });
  }

  for (const path of TEXTS) {
    it(`the text at state${path} alone named by each name every object carries: the ride is given up by one of the plan's two ways`, async () => {
      const held: string[] = [];
      for (const name of CARRIED) {
        const got = turned(WHOLE, (state) => { texts(state, (at, text) => (at === path ? name : text)); });
        try { await givenUp(got.map); } catch (fault) { held.push(`${name}: ${firstLine(fault)}`); }
      }
      expect(held, 'the names that hold the player').toEqual([]);
    });
  }

  for (const part of PARTS) {
    it(`the stored state without its ${part}: the ride is given up by one of the plan's two ways`, async () => {
      const got = turned(WHOLE, (state) => { delete state[part]; });
      expect(got.records).toBeGreaterThan([].length);
      await givenUp(got.map);
    });
  }
});
