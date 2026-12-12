// LOT PM (the keeper's, Dec 11, 2026), the kin of the fault the third screens' helper found in row O2710: a
// name asked of a table by `in` is found where every object carries it (`constructor`, `toString`,
// `__proto__` and their like), whether the table holds it or not.
// HERE, THE ACCOUNT'S OWN READER (src/app/save/account.ts): `accountFault` refuses "the unknown key" by
// `key in checks`, and `shapeFault` refuses it by `key in parts` in every shape under the account (the unlocks,
// the loadout, the records, a receipt, a receipt's evidence, a pending presentation). So an account that holds
// such a name as a key, with anything under it, is read as an account of this build: by the store's own record
// and by an export code a player types (exact-rules H9 and GAME-PLAN-settings.md l.338 and l.339: a key that is
// not known is invalid; the head of account.ts: "every key, value and id"). The key then travels in the account
// for good: it is written back at every save and in every code the account gives.
// WHAT IS HELD HERE: every name the language lays on every object (read off the language, none typed), laid as
// a key of the account and of each shape under it, is refused as the unknown key it is; and the road whole: the
// code of such an account is refused as invalid. The test's own account is first shown to be an account, and a
// key no object carries to be refused, so a red here is this fault and no other.
// No number of the game is typed: the ids are the data's own first.
import { describe, expect, it, vi } from 'vitest';
import { accountFault, encodeCode, knownIds, newAccount, readAccount, readCode, runIdOf } from '../../../src/app/save/index';
import type { Account, Json } from '../../../src/app/save/index';
import { SEED, planRules } from './kit';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of Dec 4, 2026):
// these tests read the save's own parts, well under a second the file on a quiet machine; a whole run under
// load has made quick files many times slower. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

const rules = planRules();
/** The names every object carries: the language's own, not the game's. */
const CARRIED = Object.getOwnPropertyNames(Object.prototype);
/** A ride's end, a word of the test's own (the reader asks a name and no more). */
const END = 'an end of the test';
/** A key no object carries and no account holds. */
const STRANGE = 'a key of no account';

/** An account that holds every shape the reader checks: a loadout, a receipt with its evidence, a pending presentation. */
function whole(): { [key: string]: Json } {
  const known = knownIds();
  const [level] = [...known.levels] as [string];
  const [mount] = [...known.mounts] as [string];
  const [starter] = [...known.starters] as [string];
  const run = runIdOf(0, SEED);
  const account: Account = {
    ...newAccount(rules),
    loadout: { starter, mount },
    rides: 1,
    receipts: { [run]: { run_id: run, level, route: END, gold: 0, mount_used_id: mount, mount_awarded_id: mount, end: null, evidence: { evolved: [], fused: [], rises: 0 } } },
    pending: [{ run_id: run, mount, land: '', ending: false }],
  };
  return JSON.parse(JSON.stringify(account)) as { [key: string]: Json };
}
/** The shapes under the account that hold named keys, each by the road to it. */
const SHAPES: readonly (readonly [string, (account: { [key: string]: Json }) => { [key: string]: Json }])[] = [
  ['the account', (a) => a],
  ['the unlocks', (a) => a['unlocks'] as { [key: string]: Json }],
  ['the loadout', (a) => a['loadout'] as { [key: string]: Json }],
  ['the records', (a) => a['records'] as { [key: string]: Json }],
  ['a receipt', (a) => Object.values(a['receipts'] as { [key: string]: Json })[0] as { [key: string]: Json }],
  ['a receipt\'s evidence', (a) => (Object.values(a['receipts'] as { [key: string]: Json })[0] as { [key: string]: Json })['evidence'] as { [key: string]: Json }],
  ['a pending presentation', (a) => (a['pending'] as Json[])[0] as { [key: string]: Json }],
];
/** The account with one more key laid in a shape, as a text read lays it: the shape's own, whatever its name. */
function withKey(shape: (account: { [key: string]: Json }) => { [key: string]: Json }, key: string): { [key: string]: Json } {
  const account = whole();
  Object.defineProperty(shape(account), key, { value: 0, enumerable: true, writable: true, configurable: true });
  return account;
}

describe('LOT PM: the account\'s reader refuses an unknown key, whatever its name', () => {
  it('the test\'s own account is an account, and the language carries names', () => {
    expect(accountFault(whole(), rules)).toBeNull();
    expect(readAccount(whole(), rules).ok).toBe(true);
    expect(CARRIED.length).toBeGreaterThan(0);
    for (const [, shape] of SHAPES) expect(typeof shape(whole())).toBe('object');
  });

  for (const [what, shape] of SHAPES) {
    it(`${what}: a key no object carries is refused (the reader does refuse an unknown key there)`, () => {
      expect(accountFault(withKey(shape, STRANGE), rules)).toContain(STRANGE);
    });

    it(`${what}: every name the language lays on every object, held as a key, is refused as the unknown key it is`, () => {
      const letThrough = CARRIED.filter((name) => accountFault(withKey(shape, name), rules) === null);
      expect(letThrough, 'the names read as known keys').toEqual([]);
      for (const name of CARRIED) expect(accountFault(withKey(shape, name), rules), name).toContain(name);
    });
  }

  it('the road whole: the code of an account that holds such a key is refused as invalid, in every shape and for every name', () => {
    const read = SHAPES.flatMap(([what, shape]) => CARRIED.map((name) => ({ what, name, got: readCode(encodeCode(withKey(shape, name), rules), rules) })));
    expect(read.filter((r) => r.got.ok).map((r) => `${r.what}: ${r.name}`), 'the codes read as accounts').toEqual([]);
    for (const r of read) expect(r.got.ok ? null : r.got.reason, `${r.what}: ${r.name}`).toBe('invalid');
    // The same code with a key no object carries is refused the same way: the road is the reader's own.
    const strange = readCode(encodeCode(withKey(SHAPES[0]![1], STRANGE), rules), rules);
    expect(strange.ok ? null : strange.reason).toBe('invalid');
  });
});
