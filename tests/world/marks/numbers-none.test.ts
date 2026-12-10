// THE MARKS' NUMBERS WHERE THE DATA NAMES NONE (numbers.ts): what each reader says of a kit, a table or a
// setting that lacks the thing, or names it wrongly. MARKS 219, found by the mutation sweep of numbers.ts (the
// keeper's rows O2686 and O2699): the game's own data names every one of these things well, so no test that
// reads the game's data reaches the lines that say "null where it names none (never a throw)", and a copy of
// the file with any of them turned passes every test of the list.
//
// THE LAW (the file's own words over each reader):
//   - gustCard: "null where it names none (never a throw)": a gust is read where it starts at no less than
//     none, goes farther than it starts, and its front is deeper than none;
//   - fuseCard: "Null where the data names none: the mark is then painted with no fuse, and nothing is
//     thrown": a fuse is read where its count is a whole number over none and it burns at least a tick;
//   - diveDescentTicks: "0 where the data names none (never a throw)": the card's seconds in the rules' ticks
//     where they are a number over none, else 0 and no other nothing;
//   - trackGhost with no land told: "the strength the most lands share (of two that share alike the fainter)",
//     whatever order the lands stand in;
//   - chevronStep: "the last of the data's steps the tell has reached", whatever order the data names them in;
//   - dangerPalette: a table without a column it reads, and a cell with no colour in it, are thrown by name;
//   - paintNumbers: "The setting's own word with no row is a fault of the data and is thrown", handed or not,
//     and so is a handed word where the setting's own has none to stand in for it;
//   - the neutral cue: "each a word `#RRGGBB`": a setting that is no such word is thrown as the file is read.
//
// HOW: numbers.ts is read anew over the game's data with ONE reader changed for the one thing asked (the
// data's own index, every other name as it stands). NO PAINTER IS CHANGED and no file of the data: a held law.
// The numbers handed are the test's own.
// MEASURED (Dec 10, 2026; out/work/marks/a20/results/numbers.ts.kill.jsonl): the counts stand in the head of
// numbers-room.test.ts, the two files asked together: of the 117 copies of numbers.ts that passed every fast
// test of the list or stood on a line none reaches, 97 fail a test of the two, and for 33 of them the first
// test named red is one of this file. The three lines no fast test reached (l.903, l.920, l.1681) are held
// here. Green at its first run on the true file.
import { afterEach, describe, expect, it, vi } from 'vitest';
import * as data from '../../../src/data/index';
import { DIVE, FUSE, GUST } from '../../../src/world/marks/numbers';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

type Numbers = typeof import('../../../src/world/marks/numbers');
const DATA = '../../../src/data/index';
const HZ = data.settingNumber('sim_step_hz');
const OWN = data.settingWord('danger_mark_palette');
const none = (): never => { throw new Error('the data names none (the test\'s own)'); };

/** numbers.ts read anew over the data with these names of its index changed. */
async function over(changed: Record<string, unknown>): Promise<Numbers> {
  vi.resetModules();
  vi.doMock(DATA, () => ({ ...data, ...changed }));
  return import('../../../src/world/marks/numbers');
}

/** The kit's reader of a card's number with some of one card's numbers said by the test: a number, or `none` (thrown). */
function kitOf(card: string, said: Record<string, number | 'none'>) {
  return (code: data.KitCardCode, field: string, name: string): number => {
    const own = code === card ? said[`${field}.${name}`] : undefined;
    if (own === 'none') return none();
    return own ?? data.kitCardNumber(code, field, name);
  };
}

afterEach(() => { vi.doUnmock(DATA); vi.resetModules(); vi.restoreAllMocks(); });

describe('MARKS 219: the gust and the fuse where the kit names none (numbers.ts, gustCard, fuseCard)', () => {
  const gust = async (said: Record<string, number | 'none'>) => (await over({ kitCardNumber: kitOf(GUST.card, said) })).gustCard();
  const fuse = async (count: number | 'none', seconds: number | 'none') => (await over({
    kitNumber: (code: string, field: string, name: string): number => (code === FUSE.card && field === 'Tell' && name === 'count' ? (count === 'none' ? none() : count) : data.kitNumber(code, field, name)),
    kitCardNumber: kitOf(FUSE.card, { 'Tell.time_s': seconds }),
  })).fuseCard();

  it('read anew over the data as it stands, the two say what they say in the game', async () => {
    const fresh = await over({});
    expect(fresh.gustCard()).toEqual({ fromL: data.kitCardNumber(GUST.card, 'Tell', 'from_L'), toL: data.kitCardNumber(GUST.card, 'Tell', 'to_L'), deepL: data.kitCardNumber(GUST.card, 'Strike', 'deep_L') });
    expect(fresh.fuseCard()).toEqual({ count: data.kitNumber(FUSE.card, 'Tell', 'count'), ticks: Math.round(data.kitCardNumber(FUSE.card, 'Tell', 'time_s') * HZ) });
  });

  it('a gust by the test\'s own three numbers is those three, held; one that starts at none is read', async () => {
    const n = await over({ kitCardNumber: kitOf(GUST.card, { 'Tell.from_L': 0.5, 'Tell.to_L': 4, 'Strike.deep_L': 0.25 }) });
    const read = n.gustCard();
    expect(read).toEqual({ fromL: 0.5, toL: 4, deepL: 0.25 });
    expect(n.gustCard()).toBe(read);
    expect(await gust({ 'Tell.from_L': 0, 'Tell.to_L': 0.01, 'Strike.deep_L': 0.01 })).toEqual({ fromL: 0, toL: 0.01, deepL: 0.01 });
  });

  it('a kit that names no gust, or lacks one of its three numbers: null, nothing thrown, and null again', async () => {
    for (const lacks of ['Tell.from_L', 'Tell.to_L', 'Strike.deep_L']) {
      const n = await over({ kitCardNumber: kitOf(GUST.card, { [lacks]: 'none' }) });
      expect(n.gustCard(), `without ${lacks}`).toBeNull();
      expect(n.gustCard(), `without ${lacks}, asked again`).toBeNull();
    }
  });

  it('a gust that starts before none, goes no farther than it starts, or has no depth: null, each alone', async () => {
    const good = { 'Tell.from_L': 0.5, 'Tell.to_L': 4, 'Strike.deep_L': 0.25 };
    expect(await gust({ ...good, 'Tell.from_L': -0.5 }), 'starts before none').toBeNull();
    expect(await gust({ ...good, 'Tell.to_L': 0.5 }), 'ends where it starts').toBeNull();
    expect(await gust({ ...good, 'Tell.to_L': 0.25 }), 'ends before it starts').toBeNull();
    expect(await gust({ ...good, 'Strike.deep_L': 0 }), 'no depth').toBeNull();
    expect(await gust({ ...good, 'Strike.deep_L': -0.25 }), 'a depth under none').toBeNull();
    expect(await gust({ ...good, 'Tell.to_L': Number.NaN }), 'an end that is no number').toBeNull();
    expect(await gust({ 'Tell.from_L': -0.5, 'Tell.to_L': -0.75, 'Strike.deep_L': 0.25 }), 'the depth alone good').toBeNull();
    expect(await gust({ 'Tell.from_L': -0.5, 'Tell.to_L': 4, 'Strike.deep_L': 0 }), 'the reach alone good').toBeNull();
  });

  it('a fuse by the test\'s own numbers: its count, and its seconds in the rules\' ticks by the role\'s rounding, held', async () => {
    const n = await over({ kitNumber: (code: string, field: string, name: string): number => (code === FUSE.card && name === 'count' ? 3 : data.kitNumber(code, field, name)), kitCardNumber: kitOf(FUSE.card, { 'Tell.time_s': 0.26 }) });
    const read = n.fuseCard();
    expect(read).toEqual({ count: 3, ticks: Math.round(0.26 * HZ) });
    expect(n.fuseCard()).toBe(read);
    expect(await fuse(1, 1 / HZ)).toEqual({ count: 1, ticks: 1 });
  });

  it('a kit that names no fuse, a count that is no whole number over none, or a fuse that burns no tick: null, nothing thrown', async () => {
    expect(await fuse('none', 0.5), 'no count').toBeNull();
    expect(await fuse(3, 'none'), 'no time').toBeNull();
    expect(await fuse(2.5, 0.5), 'a count and a half').toBeNull();
    expect(await fuse(0, 0.5), 'a count of none').toBeNull();
    expect(await fuse(-2, 0.5), 'a count under none').toBeNull();
    expect(await fuse(3, 0), 'no time at all').toBeNull();
    expect(await fuse(3, 0.4 / HZ), 'less than half a tick').toBeNull();
    expect(await fuse(3, -0.5), 'a time under none').toBeNull();
    expect(await fuse(2.5, 0), 'neither').toBeNull();
    const n = await over({ kitNumber: none, kitCardNumber: kitOf(FUSE.card, { 'Tell.time_s': 0.5 }) });
    expect(n.fuseCard()).toBeNull();
    expect(n.fuseCard(), 'asked again').toBeNull();
  });
});

describe('MARKS 219: the Dive\'s descent where the data names none (numbers.ts, diveDescentTicks)', () => {
  const cards = data.views.behaviourAttacks.cards as Record<string, { numbers?: Record<string, unknown> } | undefined>;
  const descent = async (card: unknown): Promise<number> => (await over({ views: { ...data.views, behaviourAttacks: { ...data.views.behaviourAttacks, cards: { ...cards, [DIVE.card]: card } } } })).diveDescentTicks();
  const of = (s: unknown): unknown => ({ ...cards[DIVE.card], numbers: { ...cards[DIVE.card]?.numbers, [DIVE.descent]: s } });

  it('the card\'s seconds in the rules\' ticks, by the role\'s rounding', async () => {
    expect(await descent(of(0.5))).toBe(Math.round(0.5 * HZ));
    expect(await descent(of(0.26))).toBe(Math.round(0.26 * HZ));
    expect(await descent(of(1 / HZ))).toBe(1);
  });

  it('no card, no numbers, no descent, a descent that is no number or not over none: 0, and no other nothing', async () => {
    const asked: [string, unknown][] = [
      ['no card', undefined], ['a card with no numbers', {}], ['numbers with no descent', { numbers: {} }],
      ['a word', of('0.5')], ['null', of(null)], ['true', of(true)], ['no number', of(Number.NaN)],
      ['none', of(0)], ['under none', of(-0.5)], ['a hair under none', of(-0.1 / HZ)], ['less than half a tick', of(0.4 / HZ)],
    ];
    for (const [what, card] of asked) expect(Object.is(await descent(card), 0), what).toBe(true);
  });

  it('views that throw where the cards are asked: 0, nothing thrown, and 0 again', async () => {
    const views = Object.create(data.views) as typeof data.views;
    Object.defineProperty(views, 'behaviourAttacks', { get: none });
    const n = await over({ views });
    expect(Object.is(n.diveDescentTicks(), 0)).toBe(true);
    expect(Object.is(n.diveDescentTicks(), 0), 'asked again').toBe(true);
  });
});

describe('MARKS 219: the faint stretch with no land told, and the chevrons\' steps, whatever order the data stands in (numbers.ts)', () => {
  const lands = (strengths: readonly number[]) => {
    const rosters = strengths.map((_, i) => ({ number: i + 1, name: `land ${i + 1}`, code: `T${i + 1}`, bodies: [] }));
    const settingOfLand = (name: string, land: string): number => (name === 'bolt_track_ghost_strength' && /^T\d+$/.test(land) ? strengths[Number(land.slice(1)) - 1]! : none());
    return over({ rosters, settingOfLand });
  };

  it('trackGhost: every land its own; with none told the strength the most lands share', async () => {
    for (const strengths of [[0.5, 0.5, 0.3], [0.3, 0.5, 0.5], [0.5, 0.3, 0.5], [0.3, 0.3, 0.5], [0.5, 0.3, 0.3], [0.2, 0.5, 0.3, 0.5, 0.1]]) {
      const n = await lands(strengths);
      strengths.forEach((s, i) => expect(n.trackGhost(`T${i + 1}`), `${strengths.join(' ')}: land ${i + 1}`).toBe(s));
      const most = strengths.find((s) => strengths.filter((o) => o === s).length > 1);
      expect(n.trackGhost(), strengths.join(' ')).toBe(most);
      expect(n.trackGhost('LA1'), `${strengths.join(' ')}: a land the data does not name`).toBe(most);
    }
  });

  it('trackGhost: of two strengths that share alike the fainter, whichever stands first', async () => {
    for (const strengths of [[0.5, 0.3, 0.5, 0.3], [0.3, 0.5, 0.3, 0.5], [0.5, 0.5, 0.3, 0.3], [0.3, 0.3, 0.5, 0.5], [0.5, 0.3], [0.3, 0.5], [0.4, 0.5, 0.3], [0.3, 0.4, 0.5], [0.9, 0.5, 0.3, 0.5, 0.3]]) {
      const n = await lands(strengths);
      const count = (s: number): number => strengths.filter((o) => o === s).length;
      const most = Math.max(...strengths.map(count));
      expect(n.trackGhost(), strengths.join(' ')).toBe(Math.min(...strengths.filter((s) => count(s) === most)));
    }
    expect((await lands([0.4])).trackGhost()).toBe(0.4);
  });

  it('chevronStep and chevronStepAfter: the three steps in rising order, whatever order the data names them in', async () => {
    const names = ['reduce_motion_mark_step1_pct', 'reduce_motion_mark_step2_pct', 'reduce_motion_mark_step3_pct'];
    for (const said of [[10, 40, 80], [80, 40, 10], [40, 80, 10], [80, 10, 40], [10, 80, 40], [40, 10, 80]]) {
      const n = await over({ proseNumber: (name: data.ProseValueName): number => (names.includes(name) ? said[names.indexOf(name)]! : data.proseNumber(name)) });
      const what = said.join(' ');
      expect(n.chevronStep(0), what).toBe(0.1);
      expect(n.chevronStep(0.2), what).toBe(0.1);
      expect(n.chevronStep(0.4), what).toBe(0.4);
      expect(n.chevronStep(0.79), what).toBe(0.4);
      expect(n.chevronStep(0.8), what).toBe(0.8);
      expect(n.chevronStep(1), what).toBe(0.8);
      expect(n.chevronStepAfter(0), what).toBe(0.1);
      expect(n.chevronStepAfter(0.1), what).toBe(0.4);
      expect(n.chevronStepAfter(0.4), what).toBe(0.8);
      expect(n.chevronStepAfter(0.8), what).toBe(1);
    }
    // The step after, asked before any step was: the steps are read by it too.
    const first = await over({});
    expect(first.chevronStepAfter(0.2)).toBe(first.chevronStepAfter(0.2));
    expect(first.chevronStepAfter(-1)).toBe(first.chevronStep(-1));
  });
});

describe('MARKS 219: a fault of the data is thrown by name (numbers.ts, dangerPalette, paintNumbers, the neutral cue)', () => {
  const real = data.planTable('GAME-PLAN-settings');
  const palettes = real.tables.find((t) => (t.header[0] ?? '').includes('danger_mark_palette'))!;
  const tableOf = (tables: unknown[]) => (name: data.PlanTableName) => (name === 'GAME-PLAN-settings' ? { ...real, tables } : data.planTable(name));
  const others = real.tables.filter((t) => t !== palettes);

  it('the table of danger palettes is found among the plan\'s, and read anew it says what it says', async () => {
    expect(palettes).toBeDefined();
    expect(others.length).toBe(real.tables.length - 1);
    const whole = await import('../../../src/world/marks/numbers');
    const n = await over({ planTable: tableOf([...others, palettes]) });
    expect(n.dangerPalette(OWN)).toEqual(whole.dangerPalette(OWN));
    expect(n.paintNumbers()).toEqual(whole.paintNumbers());
  });

  it('a table that lacks one of the four columns: thrown, the column named', async () => {
    for (const word of ['Dark outer rim', 'Core stroke', 'Translucent fill', 'Bright interior motion']) {
      const at = palettes.header.findIndex((h) => h.startsWith(word));
      expect(at, word).toBeGreaterThan(0);
      const without = { ...palettes, header: palettes.header.filter((_, i) => i !== at), rows: palettes.rows.map((r) => r.filter((_, i) => i !== at)) };
      const n = await over({ planTable: tableOf([...others, without]) });
      expect(() => n.dangerPalette(OWN), word).toThrow(`no column "${word}"`);
    }
  });

  it('a cell with no colour in it: thrown, the cell and the palette named', async () => {
    const at = palettes.header.findIndex((h) => h.startsWith('Core stroke'));
    const rows = palettes.rows.map((r) => ((r[0] ?? '').includes('`' + OWN + '`') ? r.map((cell, i) => (i === at ? 'a colour to come' : cell)) : r));
    const n = await over({ planTable: tableOf([...others, { ...palettes, rows }]) });
    expect(() => n.dangerPalette(OWN)).toThrow(`no colour in "a colour to come" (${OWN})`);
  });

  it('no table of danger palettes: the setting\'s own word is thrown, handed or not, and a handed word with it; nothing is said and nothing painted', async () => {
    const said = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const n = await over({ planTable: tableOf(others) });
    const fault = 'GAME-PLAN-settings has no table of danger palettes';
    expect(() => n.dangerPalette(OWN)).toThrow(fault);
    expect(() => n.paintNumbers()).toThrow(fault);
    expect(() => n.paintNumbers(true)).toThrow(fault);
    expect(() => n.paintNumbers(false, OWN)).toThrow(fault);
    expect(() => n.paintNumbers(undefined, OWN)).toThrow(fault);
    expect(said.mock.calls.length, 'the setting\'s own word is never said to be stood in for').toBe(0);
    expect(() => n.paintNumbers(false, 'a palette no table holds')).toThrow(fault);
    expect(said.mock.calls.length, 'a handed word is said once before its stand-in is found to be none').toBe(1);
  });

  it('a neutral colour that is no word `#RRGGBB`: thrown as the file is read, the word named', async () => {
    for (const name of ['neutral_cue_outer_rgb', 'neutral_cue_inner_rgb']) {
      for (const word of ['30343C', '#30343', '#30343CC', '#30343G', 'graphite', '']) {
        const settingWord = (asked: data.SettingName): string => (asked === name ? word : data.settingWord(asked));
        await expect(over({ settingWord }), `${name} = "${word}"`).rejects.toThrow(`The marks read no colour in "${word}"`);
      }
    }
  });
});
