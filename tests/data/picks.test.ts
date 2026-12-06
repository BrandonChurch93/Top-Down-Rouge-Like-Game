// The values no line of the plan gives (views.picks; the lead's order of Dec 3, 2026, 6:14 AM MT): a word laid
// by an order with its source beside it, marked PICK, and the plan's words it completes on their lines. Every
// expected value is read from the made data, its provenance and the plan's lines; none is typed.
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { pickNumber, pickWord, settingNumber, settings, views } from '../../src/data/index';
import type { PickValue, SettingName } from '../../src/data/index';
import viewsProvenance from '../../src/data/provenance/views.json';
import settingsProvenance from '../../src/data/provenance/settings.json';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit, and none stands on vitest's
// 5,000 ms. These read the made data and the plan's files from the disk.
const READS_MADE_DATA_MS = 60_000;

describe('picks', () => {
  const prov = (viewsProvenance as unknown as { picks: { file: string; values: Record<string, { file: string; line: number; plan: { file: string; line: number; words: string }[]; laid?: { how: string }; read?: { how: string; setting: string; file: string; line: number; overridden: boolean } }> } }).picks;
  const record = settingsProvenance as unknown as Record<string, { file: string; line: number; overridden?: { plan_value: string; new_value: string } }>;
  const values = views.picks.values as Record<string, PickValue | undefined>;
  it('gives each pick its word, its source marked PICK and the plan\'s lines it completes; a pick is no setting', () => {
    expect(views.picks.order.length).toBeGreaterThan(0);
    for (const name of views.picks.order) {
      const e = views.picks.values[name]!, p = prov.values[name]!;
      expect(pickWord(name)).toBe(e.value);
      expect(e.source.startsWith('PICK: ')).toBe(true);
      expect(name in settings).toBe(false);
      const row = fs.readFileSync(p.file, 'utf8').split('\n')[p.line - 1]!.split('\t');
      expect(row[0]).toBe(name);
      if (!p.read) expect(row[1]).toBe(e.value);
      for (const s of p.plan) expect(fs.readFileSync(s.file, 'utf8').split('\n')[s.line - 1]!.includes(s.words)).toBe(true);
    }
    expect(() => pickWord(views.picks.order.join('+') + '+')).toThrow();
  }, READS_MADE_DATA_MS);

  // The lead's order of Dec 3, 2026, 11:39 PM MT: a number the plan lends (the enemy's hold of a turn is the
  // plan's own value of the rider's flip time, before the row of the overrides that puts the rider's to nothing).
  it('gives a number the plan lends by pickNumber: the plan\'s own value of the setting its row names, from the plan\'s line, whatever a row of the overrides makes of the setting', () => {
    const lent = views.picks.order.filter((n) => prov.values[n]!.read);
    expect(lent.length).toBeGreaterThan(0);
    for (const name of lent) {
      const e = values[name]!, p = prov.values[name]!, of = e.planValueOf!, r = record[of]!;
      expect(pickNumber(name)).toBe(e.number);
      expect(e.number).toBe(Number(e.value));
      expect([p.read!.file, p.read!.line]).toEqual([r.file, r.line]);
      // the figures stand on the plan's line of the setting, between the cells of its row
      const planLine = fs.readFileSync(r.file, 'utf8').split('\n')[r.line - 1]!;
      expect(planLine.includes('`' + of + '`')).toBe(true);
      expect(planLine.split('|').map((c) => c.trim())).toContain(e.value);
      // no figure in the row's value cell: it names the setting
      const row = fs.readFileSync(p.file, 'utf8').split('\n')[p.line - 1]!.split('\t');
      expect(row[1]).toBe('=plan value of ' + of);
      // where a row of the overrides changed the setting the pick keeps the plan's number; where none did, the two are one
      expect(p.read!.overridden).toBe(Boolean(r.overridden));
      if (r.overridden) { expect(e.value).toBe(r.overridden.plan_value); expect(settingNumber(of as SettingName)).toBe(Number(r.overridden.new_value)); }
      else expect(pickNumber(name)).toBe(settingNumber(of as SettingName));
      expect(name in settings).toBe(false);
    }
    // a word is no number, and a name the picks do not hold is none
    const word = views.picks.order.find((n) => !prov.values[n]!.read && !prov.values[n]!.laid)!;
    expect(() => pickNumber(word)).toThrow(/is a word and no number/);
    expect(() => pickNumber(views.picks.order.join('+') + '+')).toThrow(/hold no value named/);
    expect(pickWord(word)).toBe(values[word]!.value);
  }, READS_MADE_DATA_MS);

  // The lead's word of Dec 6, 2026, 1:07 PM MT: "a named measure for the tile of the reward card of the chest ...
  // a pick for the look". A number laid by an order: the figures of its own row, with its source marked PICK and
  // the plan's words it completes; the plan lends none and it is no setting.
  it('gives a number laid by an order by pickNumber: the figures of its own row, one plain number above 0, with the plan\'s line it completes', () => {
    const laid = views.picks.order.filter((n) => prov.values[n]!.laid);
    expect(laid.length).toBeGreaterThan(0);
    for (const name of laid) {
      const e = values[name]!, p = prov.values[name]!;
      const row = fs.readFileSync(p.file, 'utf8').split('\n')[p.line - 1]!.split('\t');
      expect(row[0]).toBe(name);
      expect(row[1]).toBe(e.value);
      expect(e.value).toMatch(/^\d+(?:\.\d+)?$/);
      expect(pickNumber(name)).toBe(Number(row[1]));
      expect(pickNumber(name)).toBeGreaterThan(0);
      expect(e.planValueOf).toBeUndefined();
      expect(p.read).toBeUndefined();
      expect(p.laid!.how).toBeTruthy();
      expect(e.source.startsWith('PICK: ')).toBe(true);
      expect(name in settings).toBe(false);
      expect(p.plan.length).toBeGreaterThan(0);
      for (const s of p.plan) expect(fs.readFileSync(s.file, 'utf8').split('\n')[s.line - 1]!.includes(s.words)).toBe(true);
      console.log(`pick, a number laid by an order: ${name} = ${pickNumber(name)} (${p.file} line ${p.line}; it completes ${p.plan.map((s) => `${s.file} line ${s.line}`).join(', ')})`);
    }
  }, READS_MADE_DATA_MS);

  // The giants' painter's ask of Dec 6, 2026, 3:59 PM MT, by the lead's ruling of 3:56 PM MT ("THE ONE DATUM, the
  // reach of the lying pole: you measure it on your cut picture at the game size ... and ask the data builder for
  // the one row with that figure; the rules read the row; no number is typed in the rules or in your painter"):
  // a measure of a picture in the unit of the plan is a pick named as the plan names a setting in that unit (the
  // unit's capital letter at the name's end), read by pickNumber; the thing it is a measure of is a thing of the
  // plan (the name's first part, before its full stop, opens a setting's name too) and it is no setting.
  it('gives a measure named in a unit by pickNumber: a pick whose name ends as the plan\'s settings in that unit end is a number above 0 of a thing the plan names', () => {
    const ends = [...new Set(Object.entries(settings as unknown as Record<string, { unitInValue?: string }>).map(([k, v]) => [/_([A-Z]+)$/.exec(k)?.[1], v.unitInValue] as const).filter(([e, u]) => e !== undefined && e === u).map(([e]) => e!))];
    expect(ends.length).toBeGreaterThan(0);
    const inUnit = views.picks.order.filter((n) => ends.some((e) => n.endsWith(`_${e}`)));
    expect(inUnit.length, 'a pick named in a unit').toBeGreaterThan(0);
    for (const name of inUnit) {
      const e = values[name]!, p = prov.values[name]!;
      expect(pickNumber(name)).toBeGreaterThan(0);
      expect(e.value).toMatch(/^\d+(?:\.\d+)?$/);
      expect(p.laid!.how).toBeTruthy();
      expect(name in settings).toBe(false);
      const thing = name.includes('.') ? name.slice(0, name.indexOf('.') + 1) : null;
      expect(thing, `${name}: the thing before the full stop`).not.toBeNull();
      expect(Object.keys(settings).some((k) => k.startsWith(thing!)), `${name}: a setting of the plan or an addendum opens "${thing}"`).toBe(true);
      expect(e.source.startsWith('PICK: ')).toBe(true);
      for (const s of p.plan) expect(fs.readFileSync(s.file, 'utf8').split('\n')[s.line - 1]!.includes(s.words)).toBe(true);
      console.log(`pick, a measure named in a unit: ${name} = ${pickNumber(name)} (${p.file} line ${p.line}; it completes ${p.plan.map((s) => `${s.file} line ${s.line}`).join(', ')})`);
    }
  }, READS_MADE_DATA_MS);

  // A colour the plan names in words and gives no figures (the marks' painter's ask of Dec 4, 2026, 10:36 PM MT,
  // by the lead's yes of 10:32 PM: "a colour word of the aura own in the data, warm bone, read by name"): a pick
  // whose name ends as the plan's colour settings end holds a colour as the plan writes one, and is no setting.
  it('holds a colour as the plan writes its colours where a pick\'s name ends as a colour setting\'s does', () => {
    const colourSettings = (Object.keys(settings) as SettingName[]).filter((n) => settings[n].kind === 'colour');
    const ending = (n: string) => n.slice(n.lastIndexOf('_'));
    const endings = new Set(colourSettings.map(ending));
    const written = (v: string) => v.replace(/[0-9A-F]/g, 'F');
    const shapes = new Set(colourSettings.map((n) => written(String(settings[n].raw))));
    const colours = views.picks.order.filter((n) => endings.has(ending(n)) && !prov.values[n]!.read);
    expect(colours.length).toBeGreaterThan(0);
    for (const name of colours) {
      expect(shapes.has(written(pickWord(name))), name + ' ' + pickWord(name)).toBe(true);
      expect(name in settings).toBe(false);
      expect(() => pickNumber(name)).toThrow(/is a word and no number/);
    }
  }, READS_MADE_DATA_MS);
});
