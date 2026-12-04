// M11 of kit/07-QUALITY-BAR.md l.43: "the export code goes out and comes back equal", and every fixture
// of game-plan/model/check_settings.py, section 3, that touches saves, each under the fixture's own name.
// Every vector is read from the plan's kept output (kit.ts); none is typed here.
import { describe, expect, it, vi } from 'vitest';
import {
  canonical, checkOf, crc32c, decodeCode, encodeCode, exportCode, fromBase64url, lockLine, newAccount, readAccount, readCode, readRun, toBase64url, utf8,
} from '../../../src/app/save/index';
import type { Account, Json } from '../../../src/app/save/index';
import { catalogue, dataTable, dataTableIds, levels, strings } from '../../../src/data/index';
import { planRules, planVectors } from './kit';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of Dec 4,
// 2026, 1:22 AM MT, and his word of 3:17 AM MT: no test file stands on vitest's own 5,000). Its ground: these
// tests read the save's own parts, well under a second the file on a quiet machine, and a whole run on two cores under load
// has made quick files many times slower; no limit nobody named may redden it. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

const rules = planRules();
/** The permanent upgrades and the single purchases of the data, and the ranks an upgrade has: as many as its row has prices. */
const UPGRADES = dataTableIds('upgrades');
const SINGLES = dataTableIds('upgradeSingles');
const MOST = Math.max(...Object.values(dataTable('upgrades').rows[UPGRADES[1]!].cells).map((c) => (Array.isArray(c.value) ? c.value.length : 0)));
/** A door of Main that is locked until earned (exact-rules I3): the first name the data's text has a lock line for. */
const DOOR = (() => {
  const around = lockLine('\n').split('\n');
  const key = Object.keys(strings).find((k) => k.startsWith(around[0]!) && k.endsWith(around[1]!) && k.length > around[0]!.length + around[1]!.length)!;
  return key.slice(around[0]!.length, key.length - around[1]!.length);
})();
const v = planVectors();

/** The plan's sample account, as its own code carries it. */
function sampleObject(): { [key: string]: Json } {
  const decoded = decodeCode(v.sample, rules);
  if (!decoded.ok) throw new Error(`The plan's sample code does not read: ${decoded.why}`);
  return decoded.object;
}

/** An account that holds something of every key, built from the data's own ids. */
function fullAccount(): Account {
  const account = newAccount(rules);
  const land = levels[0]!;
  const code = land.code!;
  const numbers = land.levels.map((l) => l.level);
  const mounts = catalogue['Stable']!.order;
  const starters = catalogue['Armoury and build IDs']!.order;
  const armour = catalogue['Store and Outfitter / Armour']!.order;
  const level = `${code}.${numbers[0]}`;
  account.gold = rules.walletMax;
  account.clears = { [code]: numbers.slice(0, 2) };
  account.settings['quick_chests'] = !account.settings['quick_chests'];
  account.unlocks = { levels: [level], weapons: [starters[1]!], mounts: [mounts[1]!], cosmetics: [armour[1]!] };
  account.look = { Armour: armour[1]! };
  account.loadout = { starter: starters[0]!, mount: mounts[0]! };
  account.records = { longest: { [level]: 0.5 }, lord_best: { [code]: 0.25 }, bestiary: { [catalogue[Object.keys(catalogue).find((k) => k.startsWith(`Bestiary / ${code}`))!]!.order[0]!]: 3 }, achievements: { [catalogue['Achievements']!.order[0]!]: 2 } };
  account.ranks = { [UPGRADES[0]!]: 2, [UPGRADES[1]!]: MOST };
  account.purchases = [SINGLES[0]!];
  account.receipts = { 'r0-s7': { run_id: 'r0-s7', level, route: 'cleared', gold: 12, mount_used_id: mounts[0]!, mount_awarded_id: '', end: { route: 'cleared' } } };
  account.pending = [{ run_id: 'r0-s7', mount: mounts[1]!, land: code, ending: false }];
  account.first_ride = ['steer'];
  account.rides = 4;
  account.revealed = [catalogue['Store and Outfitter / Weapons']!.order[0]!];
  account.fresh = [mounts[1]!, armour[1]!];
  account.last_land = code;
  account.doors = [DOOR];
  return account;
}

describe('M11: the export code goes out and comes back equal', () => {
  it('an account that holds something of every key goes out as a code and comes back the same account', () => {
    const account = fullAccount();
    const code = exportCode(account, rules);
    const back = readCode(code, rules);
    expect(back.ok).toBe(true);
    if (!back.ok) return;
    expect(back.account).toEqual(account);
    expect(back.migratedFrom).toBeNull();
    // And out again: the same code, letter for letter.
    expect(exportCode(back.account, rules)).toBe(code);
  });

  it('a new account goes out and comes back equal', () => {
    const account = newAccount(rules);
    const back = readCode(exportCode(account, rules), rules);
    expect(back.ok && back.account).toEqual(account);
  });

  it('the code holds no ride, no version of a ride and no setting of the device', () => {
    const text = canonical(sampleObject());
    const mine = canonical(fullAccount() as unknown as Json);
    for (const word of ['run_schema_version', 'state', 'reduce_motion', 'graphics_quality', 'pause_on_focus_loss']) {
      expect(text.includes(`"${word}"`)).toBe(false);
      expect(mine.includes(`"${word}"`)).toBe(false);
    }
  });

  it('the code\'s prefix and mark are those of the setting export_code_format', () => {
    expect(v.sample.startsWith(rules.codePrefix + rules.codeMark)).toBe(true);
    expect(v.sample.split(rules.codeMark)).toHaveLength(3);
  });
});

describe('M11: the fixtures of game-plan/model/check_settings.py, section 3 (export code and schema versions)', () => {
  it('CRC32C standard vector', () => {
    expect(crc32c(utf8(v.crcText))).toBe(v.crcSum);
  });

  it('Sample code length and round-trip decode: the plan\'s sample account gives the plan\'s own code, letter for letter', () => {
    const object = sampleObject();
    expect(v.sample).toHaveLength(v.sampleLength);
    expect(encodeCode(object, rules)).toBe(v.sample);
    const read = readCode(v.sample, rules);
    expect(read.ok).toBe(true);
    if (!read.ok) return;
    // What the code held is in the account as it was; what it left out is the plan's default.
    expect(read.account.gold).toBe(object['gold']);
    expect(read.account.clears).toEqual(object['clears']);
    expect(read.account.settings).toMatchObject(object['settings'] as object);
    expect(read.account.account_schema_version).toBe(rules.accountVersion);
  });

  it('Canonical transport check: the pair\'s first code passes the wrapper\'s checks', () => {
    const decoded = decodeCode(v.canonical, rules);
    expect(decoded.ok).toBe(true);
    // The two codes of the audit differ in the payload's last letter only.
    const [a, b] = [v.canonical.split(rules.codeMark), v.notCanonical.split(rules.codeMark)];
    expect(a[2]).toBe(b[2]);
    expect(a[1]!.slice(0, -1)).toBe(b[1]!.slice(0, -1));
    expect(a[1]).not.toBe(b[1]);
  });

  it('Audit non-canonical trailing bits: rejected', () => {
    expect(decodeCode(v.notCanonical, rules)).toMatchObject({ ok: false, reason: 'notCanonical' });
    expect(readCode(v.notCanonical, rules)).toMatchObject({ ok: false, reason: 'notCanonical' });
  });

  it('Audit minimal JSON missing schema: rejected', () => {
    expect(readCode(v.canonical, rules)).toMatchObject({ ok: false, reason: 'invalid' });
  });

  it('Edited payload character: rejected', () => {
    // The plan's check edits the letter at the place where the payload's first letters lie; so does this.
    const at = (rules.codePrefix + rules.codeMark).length + Math.floor(v.sampleLength / 2);
    for (const place of [(rules.codePrefix + rules.codeMark).length, at]) {
      const other = v.sample[place] === 'A' ? 'B' : 'A';
      const edited = v.sample.slice(0, place) + other + v.sample.slice(place + 1);
      expect(readCode(edited, rules)).toMatchObject({ ok: false, reason: 'check' });
    }
  });

  it('Edited check value: rejected', () => {
    const last = v.sample.slice(-1) === '0' ? '1' : '0';
    expect(readCode(v.sample.slice(0, -1) + last, rules)).toMatchObject({ ok: false, reason: 'check' });
  });

  it('Uppercase check value: rejected', () => {
    const [prefix, payload, check] = v.sample.split(rules.codeMark);
    expect(check!.toUpperCase()).not.toBe(check);
    expect(readCode([prefix, payload, check!.toUpperCase()].join(rules.codeMark), rules)).toMatchObject({ ok: false, reason: 'format' });
  });

  it('Padded base64url payload: rejected', () => {
    const [prefix, payload, check] = v.sample.split(rules.codeMark);
    expect(readCode([prefix, payload + '=', check].join(rules.codeMark), rules)).toMatchObject({ ok: false, reason: 'format' });
    expect(fromBase64url(payload + '==')).toHaveProperty('fault');
  });

  it('Wrong account_schema_version lower: rejected as invalid', () => {
    const code = encodeCode({ ...sampleObject(), account_schema_version: v.accountVersions.lower }, rules);
    expect(readCode(code, rules)).toMatchObject({ ok: false, reason: 'invalid' });
  });

  it('Wrong account_schema_version higher: rejected as a newer version', () => {
    const code = encodeCode({ ...sampleObject(), account_schema_version: v.accountVersions.higher }, rules);
    expect(readCode(code, rules)).toMatchObject({ ok: false, reason: 'newer' });
  });

  it('Wrong account_schema_version string: rejected as invalid', () => {
    const code = encodeCode({ ...sampleObject(), account_schema_version: v.accountVersions.text }, rules);
    expect(readCode(code, rules)).toMatchObject({ ok: false, reason: 'invalid' });
  });

  const rideOf = (version: Json): string => JSON.stringify({ run_schema_version: version, run_id: 'r0-s1', data: '', why: 'pause', state: { meta: { dataHash: '' } } });

  it('Valid run_schema_version: read past its version (this ride of the test is of no data set, and is refused for that alone)', () => {
    expect(readRun(rideOf(rules.runVersion), rules)).toMatchObject({ kind: 'otherData' });
  });

  it('Wrong run_schema_version lower: refused as corrupt', () => {
    expect(readRun(rideOf(v.runVersions.lower), rules)).toMatchObject({ kind: 'corrupt' });
    expect(readRun(rideOf(String(rules.runVersion)), rules)).toMatchObject({ kind: 'corrupt' });
  });

  it('Wrong run_schema_version higher: refused as a newer version', () => {
    expect(readRun(rideOf(v.runVersions.higher), rules)).toMatchObject({ kind: 'newer' });
  });

  it('Unknown land ID: rejected', () => {
    const code = encodeCode({ ...sampleObject(), clears: { [v.unknownLand]: [levels[0]!.levels[0]!.level] } }, rules);
    expect(readCode(code, rules)).toMatchObject({ ok: false, reason: 'invalid' });
    expect(levels.some((l) => l.code === v.unknownLand)).toBe(false);
  });

  it('Unknown setting key: rejected', () => {
    const sample = sampleObject();
    const code = encodeCode({ ...sample, settings: { ...(sample['settings'] as { [k: string]: Json }), [v.unknownSetting]: 1 } }, rules);
    expect(readCode(code, rules)).toMatchObject({ ok: false, reason: 'invalid' });
  });
});

describe('M11: the order of the checks before an import\'s preview (LR85; game-plan/GAME-PLAN-settings.md l.337)', () => {
  const sample = sampleObject();
  const refused = (object: Json): unknown => readCode(encodeCode(object, rules), rules);

  it('a wrong wrapper, a wrong prefix, an empty payload and a payload of an impossible length are refused first', () => {
    const [prefix, payload, check] = v.sample.split(rules.codeMark);
    for (const code of ['', 'x', [prefix, payload].join(rules.codeMark), ['XX' + prefix, payload, check].join(rules.codeMark), [prefix, '', check].join(rules.codeMark), [prefix, 'A', checkOf(utf8(''))].join(rules.codeMark), [prefix, payload + '*', check].join(rules.codeMark), v.sample.slice(0, -1), v.sample + rules.codeMark + check]) {
      expect(readCode(code, rules), code).toMatchObject({ ok: false, reason: 'format' });
    }
  });

  it('a truncated code changes nothing and is refused', () => {
    for (let cut = 1; cut < v.sample.length; cut += Math.ceil(v.sample.length / 16)) {
      expect(readCode(v.sample.slice(0, cut), rules).ok).toBe(false);
    }
  });

  it('bytes that are no JSON object are refused after the check and before the version', () => {
    for (const text of ['[1]', '"x"', 'nothing']) {
      const bytes = utf8(text);
      const code = [rules.codePrefix, toBase64url(bytes), checkOf(bytes)].join(rules.codeMark);
      expect(readCode(code, rules), text).toMatchObject({ ok: false, reason: 'json' });
    }
    const notUtf8 = new Uint8Array([0xff, 0xfe]);
    expect(readCode([rules.codePrefix, toBase64url(notUtf8), checkOf(notUtf8)].join(rules.codeMark), rules)).toMatchObject({ ok: false, reason: 'json' });
  });

  it('the version is judged before the keys: a newer account with keys unknown here is "newer", not "invalid"', () => {
    expect(refused({ ...sample, account_schema_version: v.accountVersions.higher, a_key_of_tomorrow: 1 })).toMatchObject({ ok: false, reason: 'newer' });
  });

  it('a missing key, an unknown key and a wrong value are refused', () => {
    const foundWeapon = catalogue['Store and Outfitter / Weapons']!.order[0]!;
    const run = 'r0-s1';
    const paid = { ...sample, receipts: { [run]: { run_id: run, level: `${levels[0]!.code!}.${levels[0]!.levels[0]!.level}`, route: 'x', gold: 0, mount_used_id: catalogue['Stable']!.order[0]!, mount_awarded_id: catalogue['Stable']!.order[1]!, end: null } } };
    const waits = { run_id: run, mount: catalogue['Stable']!.order[1]!, land: levels[1]!.code!, ending: true };
    const receipt = paid.receipts[run]!;
    const later = 'r1-s1';
    const two = { ...sample, receipts: { [run]: receipt, [later]: { ...receipt, run_id: later } } };
    const { gold: _gold, ...noGold } = sample;
    const bad: Json[] = [
      noGold, { ...sample, extra: 1 }, { ...sample, gold: -1 }, { ...sample, gold: 0.5 }, { ...sample, gold: rules.walletMax + 1 }, { ...sample, gold: '1' },
      { ...sample, clears: [] }, { ...sample, clears: { [levels[0]!.code!]: [0] } }, { ...sample, clears: { [levels[0]!.code!]: [levels[0]!.levels.length + 1] } },
      { ...sample, settings: { audio_master_pct: -1 } }, { ...sample, settings: { show_mount_health_bar: 'on' } }, { ...sample, settings: { reduce_motion: 'on' } },
      { ...sample, unlocks: { levels: [], weapons: [], mounts: ['mount_of_no_stable'], cosmetics: [] } }, { ...sample, loadout: { starter: 'no_weapon', mount: catalogue['Stable']!.order[0]! } },
      { ...sample, receipts: { a: { run_id: 'b', level: `${levels[0]!.code!}.${levels[0]!.levels[0]!.level}`, route: 'x', gold: 0, mount_used_id: catalogue['Stable']!.order[0]!, mount_awarded_id: '', end: null } } },
      { ...sample, rides: -1 },
      // SAVES 2: the reveal flags, the NEW list, the land last ridden, the pending presentations.
      { ...sample, revealed: ['no_weapon'] }, { ...sample, revealed: [catalogue['Stable']!.order[0]!] }, { ...sample, revealed: [foundWeapon, foundWeapon] },
      { ...sample, fresh: ['no_thing'] }, { ...sample, fresh: 'all' },
      { ...sample, last_land: 'no_land' }, { ...sample, last_land: 1 },
      { ...sample, pending: {} }, { ...sample, pending: [{ kind: 'reveal' }] },
      // A presentation that points to no receipt, one with nothing unseen, a mount and a land the data does not hold, a run named twice.
      { ...sample, pending: [{ ...waits, run_id: 'no_run' }] }, { ...paid, pending: [{ ...waits, mount: '', land: '', ending: false }] },
      { ...paid, pending: [{ ...waits, mount: 'mount_of_no_stable' }] }, { ...paid, pending: [{ ...waits, land: 'no_land' }] }, { ...paid, pending: [{ ...waits, ending: 'yes' }] },
      { ...paid, pending: [waits, waits] }, { ...paid, pending: [{ ...waits, more: 1 }] },
      // SAVES 4: an upgrade and a single purchase the data does not hold, each named in the other's place, a rank past the last, no whole rank, a purchase twice.
      { ...sample, ranks: { no_upgrade: 1 } }, { ...sample, ranks: { [SINGLES[0]!]: 1 } }, { ...sample, ranks: { [UPGRADES[0]!]: MOST + 1 } }, { ...sample, ranks: { [UPGRADES[0]!]: 0.5 } }, { ...sample, ranks: [] },
      { ...sample, purchases: ['no_purchase'] }, { ...sample, purchases: [UPGRADES[0]!] }, { ...sample, purchases: [SINGLES[0]!, SINGLES[0]!] },
      // SAVES 6: a ride's id that points to no receipt; a receipt's run that is no id of a ride.
      { ...sample, pending: [{ ...waits, run_id: 'r9-s9' }] }, { ...sample, receipts: { a_run: { ...receipt, run_id: 'a_run' } }, pending: [{ ...waits, run_id: 'a_run' }] },
      // SAVES 3: the doors earned. A name with no lock line in the data, a door twice, no list, no name.
      { ...sample, doors: ['no_door'] }, { ...sample, doors: [DOOR, DOOR] }, { ...sample, doors: DOOR }, { ...sample, doors: [1] },
    ];
    // The stage of those is itself an account: only the fault named refuses it.
    expect(refused({ ...paid, pending: [waits], revealed: [foundWeapon], fresh: [foundWeapon, catalogue['Stable']!.order[0]!], last_land: levels[0]!.code! })).toMatchObject({ ok: true });
    // Two Victories owed, the older first, is an account; so is the same receipt with nothing owed.
    expect(refused({ ...two, pending: [waits, { ...waits, run_id: later }] })).toMatchObject({ ok: true });
    // SAVES 12 (the manager's ruling, BUILD-32 2 (e): "no settle and no code is refused for its order
    // alone"): the list's own order is the order earned, and the counts in the ids are not asked. Until
    // SAVES 12 these two stood among the refused above: of two Victories owed, the ride begun later named
    // first; and two rides of one count (a code with a low `rides` makes such a pair).
    // What holds the thing after: tests/app/save/saves.test.ts, "a code whose Victories owed do not stand by
    // the counts of their ids ..." (no change of the page moves a Victory owed) and "a code that names
    // fewer rides than it holds receipts of ..." (no new ride is given a count the account holds).
    expect(refused({ ...two, pending: [{ ...waits, run_id: later }, waits] })).toMatchObject({ ok: true, account: { pending: [{ run_id: later }, { run_id: run }] } });
    expect(refused({ ...sample, receipts: { [run]: receipt, 'r0-s2': { ...receipt, run_id: 'r0-s2' } }, pending: [waits, { ...waits, run_id: 'r0-s2' }] })).toMatchObject({ ok: true, account: { pending: [{ run_id: run }, { run_id: 'r0-s2' }] } });
    expect(refused({ ...sample, receipts: { a_run: { ...receipt, run_id: 'a_run' } } })).toMatchObject({ ok: true });
    // Every upgrade at its last rank and at none, and every single purchase, is an account.
    expect(refused({ ...sample, ranks: Object.fromEntries(UPGRADES.map((id, i) => [id, i % 2 === 0 ? MOST : 0])), purchases: [...SINGLES] })).toMatchObject({ ok: true });
    expect(MOST).toBeGreaterThan(0);
    for (const object of bad) expect(refused(object), canonical(object)).toMatchObject({ ok: false, reason: 'invalid' });
  });

  it('reading an account does not change the object it was given', () => {
    const before = canonical(sample);
    readAccount(sample, rules);
    expect(canonical(sample)).toBe(before);
  });
});
