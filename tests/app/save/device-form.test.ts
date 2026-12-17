// The device's settings across the step of rule 6 of
// kit/addenda/065-on-a-computer-the-pointer-aims-the-forward-weapons-from-the-first-ride.md ("A value that a
// player has chosen stands. Where a save of the device holds an `off` that no player chose, the team says in
// one line whether the save tells the two apart, and the lead rules"), as the lead ruled it at 12:13 AM MT,
// Dec 17, 2026 (his point (1)): the save did not tell the two apart, so the table's own default in a save
// written before the step is taken as kept and reads as the start; every other stored value stands; from the
// step on a chosen value stands, whatever it is. His four cases are the four tests below, in his order.
//
// No setting, no choice and no word of the game is typed here. Which setting of the device has its start
// turned, from which default to which start, and what else it may hold are read from src/data's copy of the
// plan's master settings table (game-plan/GAME-PLAN-settings.md l.24 to l.59) beside the made settings. The
// first test says whether the made data turns any: over a tip whose data turns none, it is red and his four
// ask nothing of a turned setting (the second and the fifth still ask of the other switch), which is why
// this file lands in one landing with the data of the addendum. The sixth test holds the two records that
// do not read; it asks the same over any data. The seventh holds the count the lead ruled at 12:38 AM MT,
// Dec 17, 2026 (his point (1)(b)): the starts so turned are ONE; over a tip whose data turns none it is red
// with the first.
import { describe, expect, it, vi } from 'vitest';
import { createSaves, initialSettings, settingRules } from '../../../src/app/save/index';
import type { Saves, SettingValue } from '../../../src/app/save/index';
import { planTable, settings } from '../../../src/data/index';
import type { Setting } from '../../../src/data/index';
import { lastingStore, planRules } from './kit';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of Dec 4,
// 2026, 1:22 AM MT, and his word of 3:17 AM MT: no test file stands on vitest's own 5,000). Its ground: these
// tests open a save on a store in memory and ride nothing. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

const rules = planRules();
/** The key the device's settings lie under, and the two words of their record (src/app/save/saves.ts, KEY and DEVICE_FORM). */
const DEVICE_KEY = 'device';
const RECORD = { form: 'form', settings: 'settings' } as const;
const RECORD_WORDS: string[] = Object.values(RECORD);
/** The headers of the master table this file reads, and its word for a setting that stays on the device. */
const HEAD = { name: 'Setting name', planned: 'Default', choices: 'Range or choices', where: 'Where saved' } as const;
const ON_DEVICE = 'Device local';
/** A cell as the save holds it: a number where the plan writes one, else the word. */
const held = (text: string): number | string => (/^-?\d+(?:\.\d+)?$/.test(text) ? Number(text) : text);

interface Turned {
  name: string;
  /** The table's own default: what a build before the step wrote for a player who chose nothing. */
  planned: number | string;
  /** The start of the made data. */
  start: number | string;
  /** Every choice of the row but the table's default (the start among them). */
  others: (number | string)[];
}

/** The settings of the device whose start the made data turned away from the table's default, read here from the table itself. */
const turned: Turned[] = (() => {
  const table = planTable('GAME-PLAN-settings').tables.find((t) => Object.values(HEAD).every((c) => t.header.includes(c)));
  if (table === undefined) throw new Error('The plan\'s settings file holds no table with the headers this test reads.');
  const out: Turned[] = [];
  for (const row of table.rows) {
    const cell = (c: string): string => (row[table.header.indexOf(c)] ?? '').trim();
    const choices = [...cell(HEAD.choices).matchAll(/`([^`]+)`/g)].map((m) => held(m[1] ?? ''));
    if (cell(HEAD.where) !== ON_DEVICE || choices.length === 0) continue;
    const name = cell(HEAD.name).replace(/`/g, '');
    const start = (settings as Record<string, Setting | undefined>)[name]?.value;
    const planned = held(cell(HEAD.planned));
    if ((typeof start !== 'number' && typeof start !== 'string') || start === planned) continue;
    out.push({ name, planned, start, others: choices.filter((c) => c !== planned) });
  }
  return out;
})();

/**
 * THE COUNT of the lead's ruling of 12:38 AM MT, Dec 17, 2026 (his point (1)(b)). His ruling of rule 6 is for
 * ONE setting, and the step tells a kept value by the data, not by a name: so the settings of choices on the
 * device whose start the made data turns are held to this many, with the line of the addendum laid. A later
 * line of pipeline/OVERRIDES.tsv that turns another such start makes the last test of this file fall first,
 * and its fall is a question to the lead before that line lands: what a bare map reads of it is ruled then and
 * is not taken from his ruling of this one. The number is his ruling's, none of the game.
 */
const RULED_TURNS = 1;

/** A switch the device keeps whose start nothing turned: it shows that the step touches no other value. */
const other = settingRules().find((r) => !r.portable && typeof r.initial === 'boolean' && !turned.some((t) => t.name === r.name))!;

/**
 * The device's settings as a build before the step wrote them, the first time a player set any one: the
 * bare map of every setting of the device at the start of that day, which for a turned one is the table's
 * default; `set` lies over it as what the player chose.
 */
const firstForm = (set: Record<string, SettingValue> = {}): string =>
  JSON.stringify({ ...initialSettings(false), ...Object.fromEntries(turned.map((t) => [t.name, t.planned])), ...set });

/** A page opened on a store. */
async function opened(store: ReturnType<typeof lastingStore>): Promise<Saves> {
  const saves = createSaves({ door: store.door(), rules });
  await saves.open();
  return saves;
}

describe('the device\'s settings across the step of addendum 065, rule 6', () => {
  it('the made data turns the start of a setting of the device, each to one of its own choices, and no setting is named as a word of the record is', () => {
    expect(turned.map((t) => t.name)).not.toEqual([]);
    for (const t of turned) {
      expect(t.others, t.name).toContain(t.start);
      // The game's own rule of the setting says the same two values as the table and the data read here.
      const rule = settingRules().find((r) => r.name === t.name)!;
      expect([rule.portable, rule.initial, rule.planned], t.name).toEqual([false, t.start, t.planned]);
    }
    // The game's rules name a table's default for these and for no other setting, of the device or of the account.
    expect(settingRules().filter((r) => r.planned !== undefined).map((r) => r.name).sort()).toEqual(turned.map((t) => t.name).sort());
    // The settings of the device that the made data marks as turned by a line of pipeline/OVERRIDES.tsv are these
    // and no other, both ways: a start so turned that is none of choices (a switch, a range) would lie kept in
    // the saves of the first form unread, and a default that differs from the made value in its form alone,
    // with no line of the overrides, would be read as kept with no ruling behind it.
    const marked = settingRules().filter((r) => !r.portable && (settings as Record<string, Setting | undefined>)[r.name]?.overridden === true).map((r) => r.name);
    expect(marked.sort()).toEqual(turned.map((t) => t.name).sort());
    // A bare map of the first form is never taken for a record of the form: no setting bears a word of the record.
    expect(settingRules().map((r) => r.name).filter((name) => RECORD_WORDS.includes(name))).toEqual([]);
  });

  it('a save of the first form that holds the table\'s default loads as the start; what else it holds stands, and the load writes nothing', async () => {
    const store = lastingStore();
    const before = firstForm({ [other.name]: other.initial !== true });
    store.kept.set(DEVICE_KEY, before);
    const saves = await opened(store);
    for (const t of turned) expect(saves.setting(t.name), t.name).toBe(t.start);
    expect(saves.setting(other.name)).toBe(other.initial !== true);
    expect(store.kept.get(DEVICE_KEY)).toBe(before);
    // And so at every load until a player sets a setting of the device.
    const again = await opened(store);
    for (const t of turned) expect(again.setting(t.name), t.name).toBe(t.start);
    expect(store.kept.get(DEVICE_KEY)).toBe(before);
  });

  it('a save of the first form that holds another choice than the table\'s default loads as stored', async () => {
    for (const t of turned) {
      for (const choice of t.others) {
        const store = lastingStore();
        store.kept.set(DEVICE_KEY, firstForm({ [t.name]: choice, [other.name]: other.initial !== true }));
        const saves = await opened(store);
        expect(saves.setting(t.name), `${t.name} stored as ${String(choice)}`).toBe(choice);
        expect(saves.setting(other.name)).toBe(other.initial !== true);
      }
    }
  });

  it('the table\'s default that a player sets after the step loads as set at the next load and at the one after, over a save of the first form and over no save', async () => {
    for (const first of [firstForm(), null]) {
      for (const t of turned) {
        const store = lastingStore();
        if (first !== null) store.kept.set(DEVICE_KEY, first);
        const page = await opened(store);
        expect(page.setting(t.name), t.name).toBe(t.start);
        expect((await page.setSetting(t.name, t.planned)).saved).toBe(true);
        expect(page.setting(t.name), t.name).toBe(t.planned);
        const next = await opened(store);
        expect(next.setting(t.name), `${t.name} at the next load`).toBe(t.planned);
        // The record is written again whole when another setting of the device is set: the choice stands in it.
        expect((await next.setSetting(other.name, other.initial !== true)).saved).toBe(true);
        const after = await opened(store);
        expect(after.setting(t.name), `${t.name} at the load after`).toBe(t.planned);
        expect(after.setting(other.name)).toBe(other.initial !== true);
      }
    }
  });

  it('a device with no stored settings of the device takes the start', async () => {
    const store = lastingStore();
    const saves = await opened(store);
    for (const t of turned) expect(saves.setting(t.name), t.name).toBe(t.start);
    expect(saves.setting(other.name)).toBe(other.initial);
    expect(store.kept.has(DEVICE_KEY)).toBe(false);
  });

  it('a record of a form this build does not know, and a record of the form whose map does not read, give the starts; the record as it was written reads', async () => {
    const store = lastingStore();
    const page = await opened(store);
    expect((await page.setSetting(other.name, other.initial !== true)).saved).toBe(true);
    const record = JSON.parse(store.kept.get(DEVICE_KEY) ?? 'null') as Record<string, unknown>;
    expect(Object.keys(record).sort()).toEqual([...RECORD_WORDS].sort());
    const form = record[RECORD.form];
    const map = record[RECORD.settings] as Record<string, SettingValue>;
    expect(typeof form).toBe('number');
    expect(map[other.name]).toBe(other.initial !== true);
    // The next form, which this build does not know: its map is not read.
    store.kept.set(DEVICE_KEY, JSON.stringify({ ...record, [RECORD.form]: Number(form) + 1 }));
    expect((await opened(store)).setting(other.name)).toBe(other.initial);
    // The form of this build over a map that holds a setting of the account beside its own: not read.
    const travels = settingRules().find((r) => r.portable)!;
    store.kept.set(DEVICE_KEY, JSON.stringify({ ...record, [RECORD.settings]: { ...map, [travels.name]: travels.initial } }));
    expect((await opened(store)).setting(other.name)).toBe(other.initial);
    // The record as the page wrote it reads: the two above fell by what was turned in them alone.
    store.kept.set(DEVICE_KEY, JSON.stringify(record));
    expect((await opened(store)).setting(other.name)).toBe(other.initial !== true);
  });

  it('ONE setting of the device has its start turned, the one the lead ruled for; a second is a question to him before its line lands', () => {
    // By the table and the made values, as this file reads them: the data itself.
    expect(turned.map((t) => t.name)).toHaveLength(RULED_TURNS);
    // By the game's own rules, which the read of a record of the first form follows (src/app/save/saves.ts, DEVICE_FORM).
    expect(settingRules().filter((r) => r.planned !== undefined).map((r) => r.name)).toHaveLength(RULED_TURNS);
  });
});
