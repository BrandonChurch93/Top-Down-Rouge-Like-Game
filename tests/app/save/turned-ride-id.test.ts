// LOT PM (the keeper's, Dec 11, 2026), the kin of the fault of row O2710 where a name is READ from a table
// with no check that the table itself holds it: `table[name]` gives what every object carries (`constructor`,
// `toString`, `__proto__` and their like) for a name the table does not hold.
// HERE, THE SAVE'S SETTLEMENT (src/app/save/saves.ts, `settle`): "a receipt is paid once" is asked by
// `account.receipts[runId]`, and the id of the ride under way is the store's own word (the account's record
// names it, `active_run`; the ride's record names it, `run_id`; each is held to be a text and no more). So a
// store turned to name the ride by a name every object carries has its ride answered as a ride ALREADY PAID,
// by a "receipt" the account does not hold (what the language lays on every object), and nothing is paid.
// THE ROAD: a turned store alone (the player's own browser; a record's check is the code's own sum, which
// anyone may write again). No ride the save itself names reaches it (run-id.ts, `runIdOf`).
// WHAT IS HELD HERE: for every such name (read off the language, none typed) the ride is settled as any other
// ride of an id the save did not give: paid once, its receipt the account's own under that id, the same end
// told again paying nothing, and the account read again from the store holding it. The same store turned to
// a name no object carries is shown first to be paid so, that a red here is this fault and no other.
// No number of the game is typed: the ids are the data's own first; the gold is an amount of the test's.
import { describe, expect, it, vi } from 'vitest';
import { checkOf, createSaves, knownIds, utf8 } from '../../../src/app/save/index';
import type { Json, Saves, Settlement } from '../../../src/app/save/index';
import { SEED, lastingStore, newRide, planRules } from './kit';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of Dec 4, 2026:
// at least 240,000 ms for a test that makes a ride of the real rules). No number of the game.
const LONG = 240_000;
vi.setConfig({ testTimeout: LONG });

const rules = planRules();
/** The names every object carries: the language's own, not the game's. */
const CARRIED = Object.getOwnPropertyNames(Object.prototype);
/** An id no object carries and the save never gives. */
const STRANGE = 'a ride of no save';
/** The gold of the test's settlement: an amount of the test's own, under any wallet's bound. */
const GOLD = 5;

function settlement(): Settlement {
  const known = knownIds();
  const [level] = [...known.levels] as [string];
  const [mount] = [...known.mounts] as [string];
  return { level, route: 'an end of the test', gold: GOLD, mountUsedId: mount, end: null };
}

/**
 * The store with a ride under way, turned: every record that names the ride (the account's by `active_run`,
 * the ride's by `run_id`) names it `id` instead, its check written again as the save writes it (record.ts:
 * the check, the count, the body, a mark between; the mark is read off the record itself).
 */
async function turnedStore(id: string): Promise<{ store: ReturnType<typeof lastingStore>; turned: string[] }> {
  const store = lastingStore();
  const saves = createSaves({ door: store.door(), rules });
  await saves.open();
  await saves.beginRun(newRide(SEED).saved());
  const turned: string[] = [];
  for (const [key, text] of [...store.kept.entries()]) {
    const parts = /^([0-9a-f]+)(\D)([0-9]+)\2/.exec(text);
    if (parts === null) continue;
    const [head, , mark, count] = parts as unknown as [string, string, string, string];
    let body: Json;
    try { body = JSON.parse(text.slice(head.length)) as Json; } catch { continue; }
    if (body === null || typeof body !== 'object' || Array.isArray(body)) continue;
    const names = ['active_run', 'run_id'].filter((name) => typeof (body as { [key: string]: Json })[name] === 'string');
    if (names.length === 0) continue;
    for (const name of names) (body as { [key: string]: Json })[name] = id;
    const rest = count + mark + JSON.stringify(body);
    store.kept.set(key, checkOf(utf8(rest)) + mark + rest);
    turned.push(...names);
  }
  return { store, turned };
}

/** The page opened on the turned store, and its ride settled; then the same end told again; then the store read by a third page. */
async function settled(id: string): Promise<{ turned: string[]; offered: unknown; first: Awaited<ReturnType<Saves['settle']>>; second: Awaited<ReturnType<Saves['settle']>>; goldAfter: number; own: boolean; goldAgain: number; ownAgain: boolean }> {
  const { store, turned } = await turnedStore(id);
  const saves = createSaves({ door: store.door(), rules });
  const opened = await saves.open();
  const first = await saves.settle(settlement());
  const second = await saves.settle(settlement());
  const again = createSaves({ door: store.door(), rules });
  await again.open();
  return {
    turned, offered: opened.run, first, second,
    goldAfter: saves.account().gold, own: Object.hasOwn(saves.account().receipts, id),
    goldAgain: again.account().gold, ownAgain: Object.hasOwn(again.account().receipts, id),
  };
}

describe('LOT PM: a ride the store names by a name every object carries is settled as a ride, not answered as paid', () => {
  it('the test\'s own turn: a store turned to an id no object carries offers that ride, pays it once, and keeps its receipt', async () => {
    const got = await settled(STRANGE);
    // Both records were turned: the account's word of the ride under way, and the ride's own id.
    expect([...got.turned].sort()).toEqual(['active_run', 'run_id']);
    expect(got.offered).toMatchObject({ kind: 'ready', runId: STRANGE });
    expect(got.first).toMatchObject({ saved: true, paid: true, receipt: { run_id: STRANGE, gold: GOLD } });
    expect(got.second.paid).toBe(false);
    expect([got.goldAfter, got.own, got.goldAgain, got.ownAgain]).toEqual([GOLD, true, GOLD, true]);
    expect(CARRIED.length).toBeGreaterThan(0);
  });

  for (const name of CARRIED) {
    it(`the ride named ${name}: offered, paid once, its receipt the account's own, and kept`, async () => {
      const got = await settled(name);
      expect([...got.turned].sort()).toEqual(['active_run', 'run_id']);
      expect(got.offered).toMatchObject({ kind: 'ready', runId: name });
      // The answer is a receipt of the save's making, not what the language lays on every object.
      expect(typeof got.first.receipt, 'the receipt answered').toBe('object');
      expect(got.first).toMatchObject({ saved: true, paid: true, receipt: { run_id: name, gold: GOLD } });
      expect(got.second.paid, 'the same end told again').toBe(false);
      expect([got.goldAfter, got.own, got.goldAgain, got.ownAgain]).toEqual([GOLD, true, GOLD, true]);
    });
  }
});
