// The account's schema against the plan: the settings that travel are those of the plan's own check, the
// save's settings are the plan's lines, and every id a save may name is the data's.
import { describe, expect, it, vi } from 'vitest';
import {
  SAVE_SETTING_NAMES, accountFault, checkOf, fromBase64url, initialSettings, isCheck, knownIds, newAccount, readSaveRules, settingRules, settingsFault, toBase64url, utf8,
} from '../../../src/app/save/index';
import { settings } from '../../../src/data/index';
import type { Setting } from '../../../src/data/index';
import { addendumReplyS, planFile, planNumbers, planRules, planSource } from './kit';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of Dec 4,
// 2026, 1:22 AM MT, and his word of 3:17 AM MT: no test file stands on vitest's own 5,000). Its ground: these
// tests read the save's own parts, well under a second the file on a quiet machine, and a whole run on two cores under load
// has made quick files many times slower; no limit nobody named may redden it. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

const rules = planRules();

describe('the save\'s settings are the plan\'s', () => {
  it('each name the save reads is in src/data with the plan\'s value, or the game\'s own reader throws and names it (until DATA1 lands)', () => {
    const plan = planNumbers();
    const held = settings as Record<string, Setting | undefined>;
    const names: [string, number][] = [[SAVE_SETTING_NAMES.accountVersion, plan.accountVersion], [SAVE_SETTING_NAMES.runVersion, plan.runVersion], [SAVE_SETTING_NAMES.walletMax, plan.walletMax]];
    const lacking = names.filter(([name]) => held[name] === undefined).map(([name]) => name);
    for (const [name, value] of names) if (held[name] !== undefined) expect(held[name]!.value, name).toBe(value);
    if (lacking.length === 0) {
      expect(readSaveRules()).toMatchObject(plan);
    } else {
      expect(() => readSaveRules()).toThrow(lacking[0]!);
    }
    // The line of the test's run says which it was.
    console.log(lacking.length === 0 ? 'save settings: src/data holds every name' : `save settings: src/data lacks ${lacking.join(', ')} (read from the plan's lines in these tests)`);
  });

  it('take_over_reply_s (kit/addenda/012-sizes-and-lengths.md, rule 5) is read by name: the addendum\'s time where src/data holds it, no time where it does not, and a fault where it is no time', () => {
    const name = SAVE_SETTING_NAMES.takeOverReply;
    const held = settings as Record<string, Setting | undefined>;
    // With the name laid in from the addendum's line where the data lacks it, the reader gives the addendum's time.
    expect(rules.takeOverReplyS).toBe(addendumReplyS());
    expect(addendumReplyS()).toBeGreaterThan(0);
    // The game's own call, on the data as it is.
    expect(readSaveRules().takeOverReplyS).toBe(held[name] === undefined ? null : addendumReplyS());
    expect(readSaveRules({ ...planSource(), [name]: undefined }).takeOverReplyS).toBeNull();
    for (const value of ['soon', -addendumReplyS(), Infinity, null]) {
      expect(() => readSaveRules({ ...planSource(), [name]: { kind: 'number', raw: String(value), value, parsed: false } as Setting }), String(value)).toThrow(name);
    }
    console.log(held[name] === undefined ? `save settings: src/data lacks ${name} (read from the addendum's line in these tests; the game waits as before it)` : `save settings: src/data holds ${name}`);
  });

  it('the wrapper of the code is read from export_code_format', () => {
    expect(rules.codePrefix + rules.codeMark + '<payload>' + rules.codeMark + '<check>').toBe(String(settings['export_code_format'].raw).replace(/`/g, ''));
  });
});

describe('the settings that travel and those that stay (game-plan/GAME-PLAN-settings.md l.22 to l.59)', () => {
  it('the travelling settings are exactly KNOWN_ACCOUNT_SETTINGS of game-plan/model/check_settings.py', () => {
    const source = planFile('game-plan/model/check_settings.py');
    const block = /KNOWN_ACCOUNT_SETTINGS = \{([^}]*)\}/.exec(source);
    expect(block).not.toBeNull();
    const known = [...block![1]!.matchAll(/"(\w+)"/g)].map((m) => m[1]!).sort();
    expect(known.length).toBeGreaterThan(0);
    expect(settingRules().filter((r) => r.portable).map((r) => r.name).sort()).toEqual(known);
  });

  it('every row of the table is read, each default is one its row allows, and each is in one place only', () => {
    const all = settingRules();
    const stated = /Master settings table \((\d+) settings/.exec(planFile('game-plan/GAME-PLAN-settings.md'));
    expect(all).toHaveLength(Number(stated![1]) + (Object.values(Object.values(JSON.parse(planFile('src/data/provenance/plan-tables.json')) as Record<string, { file: string; tables: Record<string, { headerLine: number; laid?: unknown[] }> }>).find((source) => source.file === 'game-plan/GAME-PLAN-settings.md')!.tables).filter((table) => table.headerLine > stated!.input.slice(0, stated!.index).split('\n').length).sort((a, b) => a.headerLine - b.headerLine)[0]!.laid ?? []).length);
    for (const rule of all) expect(rule.allows(rule.initial), rule.name).toBe(true);
    const travel = Object.keys(initialSettings(true));
    const stay = Object.keys(initialSettings(false));
    expect(travel.filter((name) => stay.includes(name))).toEqual([]);
    expect(travel.length + stay.length).toBe(all.length);
  });

  it('a value off its row\'s choices, off its range or off its step is refused', () => {
    const of = (name: string) => settingRules().find((r) => r.name === name)!;
    for (const rule of settingRules()) {
      expect(rule.allows(undefined), rule.name).toBe(false);
      expect(rule.allows(null), rule.name).toBe(false);
      expect(rule.allows('no such choice'), rule.name).toBe(false);
    }
    const volume = of('audio_master_pct');
    expect(volume.allows((volume.initial as number) - 1)).toBe(false);
    expect(volume.allows((volume.initial as number) + 1)).toBe(false);
    expect(volume.allows(0)).toBe(true);
    const stick = of('touch_stick_deadzone');
    expect(stick.allows(stick.initial)).toBe(true);
    expect(stick.allows((stick.initial as number) / 3)).toBe(false);
    expect(of('frame_cap').allows('unlimited')).toBe(true);
    expect(of('key_bindings').allows({ pause: ['Escape', 'KeyP'] })).toBe(true);
    expect(of('key_bindings').allows({ pause: 1 })).toBe(false);
    expect(settingsFault({ reduce_motion: 'on' }, true)).not.toBeNull();
    expect(settingsFault({ reduce_motion: 'on' }, false)).toBeNull();
  });
});

describe('the ids a save may name are the data\'s', () => {
  it('lands, levels, mounts, weapons, cosmetics, Bestiary entries and deeds are all found', () => {
    const ids = knownIds();
    for (const set of [ids.levels, ids.mounts, ids.weapons, ids.starters, ids.bestiary, ids.deeds]) expect(set.size).toBeGreaterThan(0);
    expect(ids.lands.size).toBeGreaterThan(0);
    expect(ids.cosmetics.size).toBeGreaterThan(0);
    expect([...ids.lands.values()].reduce((n, l) => n + l.length, 0)).toBe(ids.levels.size);
    // No attack of the Bestiary's attack list is an entry that can be slain.
    expect([...ids.bestiary].some((id) => id.startsWith('attack_'))).toBe(false);
  });

  it('a new account is one the check passes, and holds every travelling setting', () => {
    const account = newAccount(rules);
    expect(accountFault(account, rules)).toBeNull();
    expect(Object.keys(account.settings).sort()).toEqual(settingRules().filter((r) => r.portable).map((r) => r.name).sort());
  });
});

describe('the code\'s letters', () => {
  it('every length of bytes goes out as base64url and comes back the same bytes; no letter is padding', () => {
    for (let n = 0; n < 40; n++) {
      const bytes = new Uint8Array(n).map((_, i) => (i * 37 + n * 11) % 256);
      const text = toBase64url(bytes);
      expect(/^[A-Za-z0-9_-]*$/.test(text)).toBe(true);
      if (n === 0) {
        expect(text).toBe('');
        continue;
      }
      expect(fromBase64url(text)).toEqual({ bytes });
    }
  });

  it('the check is as long as it is written and lowercase', () => {
    expect(isCheck(checkOf(utf8('')))).toBe(true);
    expect(isCheck(checkOf(utf8('x')).toUpperCase())).toBe(checkOf(utf8('x')).toUpperCase() === checkOf(utf8('x')));
    expect(isCheck(checkOf(utf8('x')).slice(1))).toBe(false);
  });
});
