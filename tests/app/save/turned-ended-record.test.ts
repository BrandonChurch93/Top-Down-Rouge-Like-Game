// AN ENDED RIDE KEPT FOR A RESULT LEFT OPEN, ITS STATE TURNED (the keeper's row O3571, Dec 13, 2026; the reading
// named with row O3314: tests/app/stored-ride-turned.test.ts tries the ride a store offers, and no clause of it
// tries the one record that stays with no ride under way, the ended ride of row O2973).
//
// THE PLAN. game-plan/GAME-PLAN-exact-rules.md l.141, I1: "If a result was left open with no active ride,
// reopening returns to the saved result". l.127, H5: "reopen the committed result ... without replaying the
// payout". work/manager/BUILD-55.md, point 2 (d): a ride that throws again from its checkpoint "must not hold
// the player". l.135, H9: "Invalid or future-version local data is not auto-replaced" (by its letter it speaks
// of data the save refuses; the lead's sb104 (2) of Dec 13, 2026 takes its sense for an ended record the page
// cannot show: it stays in the store as it is, unseen. ONE CLAUSE HERE ASKS THAT, at the save's own door, with
// a trial of the test's own that throws; that it stays at a later reading of the same page too is asked by no
// clause here).
//
// WHY IT IS ASKED. A record's check is the code's own sum, which anyone may write again (src/app/save/record.ts),
// and a write cut short or a build's fault may leave a state that is no state of the rules. The save keeps an
// ended ride where its record reads as a ride of this build, the account holds its receipt and its state names
// an end (src/app/save/saves.ts, `endedIn`), and hands that state to the page, which takes it up at its making
// (src/app/core.ts, `openResult`, called at the end of `createCore`). A throw there is a page that is never made.
//
// WHAT IS HELD HERE, whichever way a cure goes: a page given the word (CoreOptions.resultLeftOpen) and launched
// on a store whose ended ride was turned IS MADE; its first screen, a result or any other, is laid, the page
// takes a step and is laid again; a result is left by Back and no result stands after it; the page is not
// halted; NOTHING IS PAID AGAIN (the gold and the receipts are the store's of before); and a page launched once
// more on the store as it then is is made and laid too. No step of that road throws. Which screen a page that
// opens on no result shows is asked by no clause: a cure may open on a view of its own.
// THE CONTROL: the same record written again unturned opens on the result the ride ended in, is left by Back,
// and a page launched once more opens on no result (l.141: a result left is no result left open).
//
// THE TURNS are those of tests/app/stored-ride-turned.test.ts, none of them a word of the game (the names every
// object carries are read off the language; the parts and the texts are read off the stored state itself):
//   - the first weapon of the stored build named by each name every object carries;
//   - every text of the state named so at once, but the data set's (which the save itself asks);
//   - each text of the state alone named so, by each such name in turn;
//   - each part of the state gone, but its `meta` (which the save itself asks).
import '../../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { BACK, createCore } from '../../../src/app/core';
import type { Core } from '../../../src/app/core';
import { checkOf, createSaves, memoryDoor, utf8 } from '../../../src/app/save/index';
import type { Json, Saves } from '../../../src/app/save/index';
import { screens as RESULTS } from '../../../src/ui/binders/results';
import { RIDE } from '../../../src/ui/binders/title';
import { composed, handLimit, quietField, SEED, toDefeat, WINDOW_NAMES, windowOf } from '../helpers';

/** The part of a state the save itself asks, and where the data set's name stands in it (src/app/save/run-save.ts `readRun`). */
const META = 'meta';
const DATA_SET = `.${META}.dataHash`;
const WINDOW = WINDOW_NAMES[0]!;
/** The names every object carries: the language's own, not the game's. */
const CARRIED = Object.getOwnPropertyNames(Object.prototype);
type Table = { [key: string]: Json };
type Page = { saves: Saves; core: Core };
const isTable = (value: Json | undefined): value is Table => value !== null && typeof value === 'object' && !Array.isArray(value);
/** Everything asked of the store so far has been answered: the save answers its asks in their order. */
const settled = (saves: Saves): Promise<unknown> => saves.retry();
const firstLine = (fault: unknown): string => String(fault instanceof Error ? fault.message : fault).split('\n')[[].length]!;
const isResult = (core: Core): boolean => (RESULTS as readonly string[]).includes(core.screen().id);

/** A page launched on a store: the save opened, the app's core over it, given the word to open on a result its save kept. */
async function launch(map: Map<string, string>): Promise<Page> {
  const saves = createSaves({ door: memoryDoor(map) });
  await saves.open();
  return { saves, core: createCore({ window: windowOf(WINDOW), seed: SEED, saves, modules: quietField, resultLeftOpen: true }) };
}

/** What a store holds of the pay, read by a save of its own on a copy: the gold, the receipts by their ids, and whether a result is kept. */
async function held(map: Map<string, string>): Promise<{ gold: number; receipts: string[]; result: boolean; ride: boolean }> {
  const saves = createSaves({ door: memoryDoor(new Map(map)) });
  await saves.open();
  const account = saves.account();
  return { gold: account.gold, receipts: Object.keys(account.receipts).sort(), result: saves.result() !== null, ride: saves.hasRun() };
}

/** How the roads went, by family: how many opened on a result and how many on another screen (said at the file's end, for the ride's record). */
const ROADS: { [family: string]: { result: number; other: number } } = {};
function told(family: string, result: boolean): void {
  const at = (ROADS[family] ??= { result: [].length, other: [].length });
  if (result) at.result += [family].length; else at.other += [family].length;
}

/** A store that holds the ended ride of a result left open: a ride of the profile begun and lost by a real death (helpers, `toDefeat`). Gives the store and the result's screen. */
async function storeWithResult(): Promise<{ map: Map<string, string>; result: string }> {
  const map = new Map<string, string>();
  const { saves, core } = await launch(map);
  expect(core.act(RIDE)).toBe('screen');
  for (let n = [].length; core.state() === null && n < handLimit(); n += [n].length) core.step();
  expect(core.state(), 'a ride is on hand').not.toBeNull();
  core.step();
  toDefeat(core);
  expect(isResult(core), 'the ride ended on a result').toBe(true);
  await settled(saves);
  const kept = await held(map);
  expect(kept.result, 'the store holds the ended ride of a result left open').toBe(true);
  expect(kept.ride, 'and no ride under way').toBe(false);
  expect(kept.receipts.length, 'and the receipt of its pay').toBeGreaterThan([].length);
  return { map, result: core.screen().id };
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
 * The road of a player who opens the game on such a store: the page made, its first screen laid, a step, a
 * result left by Back; then a page once more, on a copy of the store as the first left it (the first page's
 * save still stands on the store itself). Gives whether the first screen was a result, and tells it under
 * the family's name.
 */
async function openedOn(map: Map<string, string>, family: string): Promise<boolean> {
  const before = await held(map);
  const { saves, core } = await launch(map);
  const result = isResult(core);
  told(family, result);
  composed(core);
  core.step();
  composed(core);
  if (result) {
    expect(core.act(BACK), 'Back leaves the result').toBe('screen');
    expect(isResult(core), 'no result stands after it').toBe(false);
    composed(core);
  }
  expect(core.halted(), 'the page is not halted').toBe(false);
  await settled(saves);
  const after = await held(map);
  expect({ gold: after.gold, receipts: after.receipts }, 'nothing is paid again').toEqual({ gold: before.gold, receipts: before.receipts });
  if (result) expect(after.result, 'a result left is no result left open').toBe(false);
  const again = await launch(new Map(map));
  if (result) expect(isResult(again.core), 'a page launched once more opens on no result').toBe(false);
  composed(again.core);
  expect(again.core.halted(), 'the page launched once more is not halted').toBe(false);
  return result;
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

/** One stored result for the whole file: each test turns a copy of it. */
const WHOLE = await storeWithResult();
/** The parts of the stored state, but its meta; and where each of its texts stands. */
const PARTS: string[] = [];
const TEXTS: string[] = [];
turned(WHOLE.map, (state) => {
  PARTS.push(...Object.keys(state).filter((part) => part !== META));
  texts(state, (path, text) => { TEXTS.push(path); return text; });
});

describe('an ended ride kept for a result left open, its state turned, does not hold the player and pays nothing again (exact rules I1, H5, H9; BUILD-55 2 (d))', () => {
  it('the control: the same record written again unturned opens on its result, is left by Back, and is no result left open after', async () => {
    const got = turned(WHOLE.map, () => undefined);
    expect(got.records).toBeGreaterThan([].length);
    const { core } = await launch(new Map(got.map));
    expect(core.screen().id, 'the page opens on the result the ride ended in').toBe(WHOLE.result);
    expect(await openedOn(got.map, 'the control'), 'and the road is the result\'s').toBe(true);
    expect(CARRIED.length).toBeGreaterThan([].length);
    expect(PARTS.length).toBeGreaterThan([].length);
    expect(TEXTS.length).toBeGreaterThan([].length);
  });

  for (const name of CARRIED) {
    it(`the first weapon of the stored build named ${name}: the page is made and nothing is paid again`, async () => {
      const got = turned(WHOLE.map, (state) => {
        const build = state['build'];
        const first = isTable(build) && Array.isArray(build['weapons']) ? build['weapons'][0] : undefined;
        if (!isTable(first) || typeof first['item'] !== 'string') throw new Error('The stored build holds no first weapon by a name.');
        first['item'] = name;
      });
      expect(got.records).toBeGreaterThan([].length);
      await openedOn(got.map, 'the first weapon named');
    });
  }

  for (const name of CARRIED) {
    it(`every text of the stored state named ${name} at once: the page is made and nothing is paid again`, async () => {
      const got = turned(WHOLE.map, (state) => { texts(state, () => name); });
      expect(got.records).toBeGreaterThan([].length);
      await openedOn(got.map, 'every text named at once');
    });
  }

  for (const path of TEXTS) {
    it(`the text at state${path} alone named by each name every object carries: the page is made and nothing is paid again`, async () => {
      const holds: string[] = [];
      for (const name of CARRIED) {
        const got = turned(WHOLE.map, (state) => { texts(state, (at, text) => (at === path ? name : text)); });
        try { await openedOn(got.map, 'one text named'); } catch (fault) { holds.push(`${name}: ${firstLine(fault)}`); }
      }
      expect(holds, 'the names that hold the player or pay again').toEqual([]);
    });
  }

  for (const part of PARTS) {
    it(`the stored state without its ${part}: the page is made and nothing is paid again`, async () => {
      const got = turned(WHOLE.map, (state) => { delete state[part]; });
      expect(got.records).toBeGreaterThan([].length);
      await openedOn(got.map, 'a part gone');
    });
  }

  it('an ended record the page\'s trial throws on is no result and stays in the store as it is, for a save handed the trial after its opening and for one handed it before; a trial that takes it finds the result again (the lead\'s sb104 (2))', async () => {
    const refuse = (): void => { throw new Error('The trial of this test takes no record.'); };
    for (const handedFirst of [false, true]) {
      const map = new Map(WHOLE.map);
      const before = await held(map);
      expect(before.result, 'the store holds a result left open').toBe(true);
      const saves = createSaves({ door: memoryDoor(map) });
      if (handedFirst) saves.resultTriedBy(refuse);
      await saves.open();
      if (!handedFirst) {
        expect(saves.result(), 'a save handed no trial says the result').not.toBeNull();
        saves.resultTriedBy(refuse);
      }
      expect(saves.result(), 'no result where the trial throws').toBeNull();
      expect(saves.hasRun(), 'and no ride is offered in its place').toBe(false);
      await settled(saves);
      expect(await held(map), 'the record stays in the store, with its receipt and the gold').toEqual(before);
      saves.resultTriedBy(() => undefined);
      expect(saves.result(), 'a trial that takes it finds the result again').not.toBeNull();
    }
  });

  it('the roads are said, by family, for the ride\'s record: a family that never opened on a result tried the save and not the page', () => {
    const counts = `texts ${String(TEXTS.length)}, parts ${String(PARTS.length)}, names ${String(CARRIED.length)}`;
    console.log(`turned ended record, the roads by family (opened on a result, on another screen): ${JSON.stringify(ROADS)}; ${counts}`);
    expect(Object.keys(ROADS).length).toBeGreaterThan([].length);
  });
});
