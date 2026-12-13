import '../ui/fit/limit-loop';
// THE PAGE'S TRIAL OF A RESULT LEFT OPEN, THE PAGE'S HALF (the keeper's row O3571; the lead's sb103 (1) of Dec
// 13, 2026: "The save takes an ended record as a result left open only where the pages trial of it does not
// throw", and sb104 (2): "an UNFIT ended record STAYS in the store as it is, unseen: it is not opened as a
// result, the save does not let it go, and no throw holds the player").
// The failing test of the row is the scaffold builder's (tests/app/save/turned-ended-record.test.ts): it holds
// that the page is made and pays nothing again. THIS FILE HOLDS WHAT THAT ONE LEAVES TO THE PAGE:
//   - the record a page given the word does not open STAYS: after the page was made, stepped and its save has
//     answered, a save of its own on the store finds the result left open, the gold and the receipts as before
//     (the apps builder's word of Dec 13, 2026, 3:38 AM MT: the page calls neither `leaveResult` nor
//     `discardRun` where the save says none);
//   - the files the trial binds on are those of the results' own screens, and of no other;
//   - a result whose file is not held throws in the trial (the PICK of src/app/result-fit.ts).
// The turns are the scaffold builder's last family, each part of the stored state gone but its `meta`: none is
// a word of the game, the parts are read off the stored state itself.
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { bindResultOf, resultScreensHeld } from '../../src/app/result-fit';
import { checkOf, createSaves, memoryDoor, utf8 } from '../../src/app/save/index';
import type { Json, Saves } from '../../src/app/save/index';
import { screens as RESULTS } from '../../src/ui/binders/results';
import { RIDE } from '../../src/ui/binders/title';
import { freshRunUi } from '../../src/ui/flow';
import { handLimit, quietField, SEED, toDefeat, WINDOW_NAMES, windowOf } from './helpers';

const META = 'meta';
const WINDOW = WINDOW_NAMES[0]!;
type Table = { [key: string]: Json };
const isTable = (value: Json | undefined): value is Table => value !== null && typeof value === 'object' && !Array.isArray(value);
const settled = (saves: Saves): Promise<unknown> => saves.retry();
const isResult = (core: Core): boolean => (RESULTS as readonly string[]).includes(core.screen().id);

/** A page launched on a store, given the word to open on a result its save kept. */
async function launch(map: Map<string, string>): Promise<{ saves: Saves; core: Core }> {
  const saves = createSaves({ door: memoryDoor(map) });
  await saves.open();
  return { saves, core: createCore({ window: windowOf(WINDOW), seed: SEED, saves, modules: quietField, resultLeftOpen: true }) };
}

/** What a store holds, read by a save of its own on a copy and handed no trial: the gold, the receipts, whether an ended ride is kept and whether a ride is offered. */
async function held(map: Map<string, string>): Promise<{ gold: number; receipts: string[]; result: boolean; ride: boolean }> {
  const saves = createSaves({ door: memoryDoor(new Map(map)) });
  await saves.open();
  const account = saves.account();
  return { gold: account.gold, receipts: Object.keys(account.receipts).sort(), result: saves.result() !== null, ride: saves.hasRun() };
}

/** A copy of the store with the state of every record of a ride turned and its check written again, as tests/app/save/turned-ended-record.test.ts turns it. */
function turned(map: Map<string, string>, turn: (state: Table) => void): Map<string, string> {
  const copy = new Map(map);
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
  }
  return copy;
}

/** One stored result for the whole file: a ride of the profile begun and lost by a real death. */
const STORE = new Map<string, string>();
{
  const { saves, core } = await launch(STORE);
  expect(core.act(RIDE)).toBe('screen');
  for (let n = [].length; core.state() === null && n < handLimit(); n += [n].length) core.step();
  core.step();
  toDefeat(core);
  expect(isResult(core), 'the ride ended on a result').toBe(true);
  await settled(saves);
}
const PARTS: string[] = [];
turned(STORE, (state) => { PARTS.push(...Object.keys(state).filter((part) => part !== META)); });

describe('the page\'s trial of a result left open (O3571; sb103 (1), sb104 (2))', () => {
  it('the control: the stored record unturned is a result left open, and the page given the word opens on it', async () => {
    expect((await held(STORE)).result).toBe(true);
    expect(PARTS.length).toBeGreaterThan([].length);
    const { core } = await launch(new Map(STORE));
    expect(isResult(core)).toBe(true);
  });

  it('a record the page does not open stays in the store as it is: the result left open, the gold and the receipts, after the page was made, stepped and answered', async () => {
    const unopened: string[] = [];
    for (const part of PARTS) {
      const map = turned(STORE, (state) => { delete state[part]; });
      const before = await held(map);
      const { saves, core } = await launch(map);
      if (isResult(core)) continue;
      unopened.push(part);
      core.step();
      expect(core.halted(), `without its ${part}: the page is not halted`).toBe(false);
      expect(saves.result(), `without its ${part}: the page's save says no result`).toBeNull();
      await settled(saves);
      expect(await held(map), `without its ${part}: the record stays, with its receipt and the gold`).toEqual(before);
      // A page launched once more on the store as it is opens on no result either, and the record stays.
      const again = await launch(map);
      expect(isResult(again.core), `without its ${part}: a page launched once more opens on no result`).toBe(false);
      await settled(again.saves);
      expect(await held(map), `without its ${part}: and the record stays after it too`).toEqual(before);
    }
    console.log(`result-fit: the parts whose loss the page's trial refused, of ${String(PARTS.length)}: ${unopened.join(', ')}`);
    expect(unopened.length, 'some part gone makes a record the page does not open').toBeGreaterThan([].length);
  });

  it('the files the trial binds on are those of the results\' own screens', () => {
    expect(resultScreensHeld()).toEqual([...RESULTS].sort());
  });

  it('a result whose file is not held throws in the trial, and one whose file is held does not', async () => {
    const saves = createSaves({ door: memoryDoor(new Map(STORE)) });
    await saves.open();
    const kept = saves.result();
    expect(kept).not.toBeNull();
    const { core } = await launch(new Map(STORE));
    const family = core.layout().family;
    expect(() => { bindResultOf(kept!.state, freshRunUi(), family, core.store.textSizePct()); }).not.toThrow();
    // No file is carried at a Text size that is no Text size: the largest whole number a page can count to.
    expect(() => { bindResultOf(kept!.state, freshRunUi(), family, Number.MAX_SAFE_INTEGER); }).toThrow(/no file held/);
  });
});
