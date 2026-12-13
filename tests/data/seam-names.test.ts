// THE NUMBERS THE GAME'S CODE READ OFF THE PLAN'S RAW WORDS BY A TYPED PATTERN HAVE A NAME IN THE DATA.
//
// MEASURED on main c0a13e39 (Dec 9, 2026, 10:57 PM to 11:20 PM MT, by git grep): the code of the fights and of
// the enemies read a count, a key pose or a phase out of a card's sentence or out of a row of the plan's sound
// list with a pattern typed in the code. Two of those places gave a typed nought when the words no longer
// read so (src/sim/boss/role.ts, momentCount and entryKeyOf; src/sim/boss/skylord-la7.ts, keyAfter). The lead's
// word of Dec 9, 2026, 11:04 PM MT (pb13): "a name in the data for each number the code reads off a cards raw
// words, the values those of the prose, additive ... the two places that fall back to a typed 0 first".
//
// WHAT IS ASKED:
//   1. the numbers a row of the plan's sound list names in its words (the seconds of the Runner's last ticks,
//      the entry key a cue plays on, the key pose of the Skylord's signature) stand in a view of their own
//      (views.cueNumbers), under the cue's id, each with the row's file and line, and `cueNumber` gives one;
//   2. the counts of the two land rules' cards (the bodies a file, the gap between them, the Lancers side by
//      side, the cap in a lesson) stand in views.landRuleAttacks under their cards;
//   3. the counts, the phases and the key poses of the lords' cards stand in views.lordNumbers;
//   4. the plan's own names of numbers of the behaviours' file (in code marks, the number beside them) are
//      settings, and each says the number the card's view says.
// Every value is held here against the plan's own words, read again by this file with its own lists of the
// words of a count, of an order and of a numeral. No number of the game is typed here.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { behaviourAttackNumber, cueNumber, cueNumberOfBody, enemyCards, landRuleAttackNumber, lordNumber, settingNumber, settings, soundCues, views } from '../../src/data/index';
import type { BehaviourAttackCard, BehaviourAttackMeasure, LandRuleAttackCard, LandRuleAttackMeasure, LordNumberCard, LordNumberName, SettingName } from '../../src/data/index';
import settingsProvenance from '../../src/data/provenance/settings.json';
import viewsProvenance from '../../src/data/provenance/views.json';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test that reads carried files names its own time limit.
const READS_THE_PLAN_MS = 60_000;
vi.setConfig({ testTimeout: READS_THE_PLAN_MS });

/** The words of a count, of an order and of a numeral, from nought or from one: lists of words, no number of the game. */
const COUNT = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const ORDER = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];
const NUMERAL = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
const countOf = (word: string | undefined): number => COUNT.indexOf((word ?? '').toLowerCase());
const orderOf = (word: string | undefined): number => ORDER.indexOf((word ?? '').toLowerCase()) + 1;
const numeralOf = (word: string | undefined): number => NUMERAL.indexOf(word ?? '') + 1;

const root = new URL('../../', import.meta.url);
const linesOf = (file: string): string[] => readFileSync(new URL(file, root), 'utf8').split('\n');
const rowsOf = (file: string): { line: number; cells: string[] }[] =>
  linesOf(file).map((text, i) => ({ line: i + 1, cells: text.split('\t') })).filter((r) => r.line > 1 && r.cells.length > 1);

type Cue = Record<string, string | number | null>;
const cues = soundCues as unknown as Record<string, Cue | undefined>;
type CardNames = Record<string, { file: string; line: number; names: Record<string, { field: string; file: string; line: number; read: string; where: { file: string; line: number } } | undefined> } | undefined>;
const allViews = views as unknown as Record<string, { order: string[]; names: string[]; cues?: Record<string, { cue: string; file: string; name: string; numbers: Record<string, number> }>; cards?: Record<string, { numbers: Record<string, number> }> } | undefined>;
const allProv = viewsProvenance as unknown as Record<string, { file: string; where: string; cues?: CardNames; cards?: CardNames } | undefined>;
const cardOf = (heading: string): Record<string, { raw: string; measures: { unit: string; value: number }[] }> => {
  const found = (enemyCards as unknown as { heading: string; fields: Record<string, { raw: string; measures: { unit: string; value: number }[] }> }[]).filter((c) => c.heading === heading);
  expect(found, heading).toHaveLength(1);
  return found[0]!.fields;
};

const CUES_FILE = 'game-plan/sound/cues.tsv';
const CUES_WHERE = 'pipeline/cue-numbers.where.tsv';
/** The field of a row read by body: the map's lines, each the line of one body (row O3496). */
const CUES_BY_BODY = 'entry_map_by_body';
/** The Skylord's signature of land 7, as its card and the sound list write it. */
const SIGNATURE = 'Lost in the Dust';
/** What the code of the fights read off a row of the sound list: the cue, the key of the data and the plan's own words read again. */
const OF_THE_CUES: { cue: string; key: string; again: (cue: Cue) => number }[] = [
  { cue: 'B007', key: 'lastSeconds', again: (c) => countOf(/last (\w+) seconds/.exec(String(c['name']))?.[1]) },
  { cue: 'B179', key: 'entryKey', again: (c) => orderOf(/^(\w+) entry pose/.exec(String(c['plays_when']))?.[1]) },
  { cue: 'B319', key: 'entryKey', again: (c) => Number(/\(Entry key (\d+),/.exec(String(c['plays_when']))?.[1]) },
  { cue: 'B319', key: 'lostInTheDustKey', again: (c) => Number(String(c['plays_when']).split(`${SIGNATURE} key `)[1]?.match(/^\d+/)?.[0]) },
  { cue: 'B317', key: 'lostInTheDustKey', again: (c) => Number(String(c['plays_when']).split(`${SIGNATURE} window (key `)[1]?.match(/^\d+/)?.[0]) },
];

const FORMATION = 'Geometric Formation, LA8 Swarmer, Skirmisher and Charger';
const GLAMOUR = 'Fae Glamour, LA7 Flanker, Skirmisher and Splitter';
const LAND_RULES_WHERE = 'pipeline/landrule-numbers.where.tsv';
const OF_THE_LAND_RULES: { card: string; key: string; again: (f: ReturnType<typeof cardOf>) => number }[] = [
  { card: FORMATION, key: 'fileMost', again: (f) => countOf(/up to (\w+) bodies per file/.exec(f['When']!.raw)?.[1]) },
  { card: FORMATION, key: 'fileGap_L', again: (f) => Number(/bodies per file, (\d+(?:\.\d+)?) L apart/.exec(f['When']!.raw)?.[1]) },
  { card: FORMATION, key: 'parallelLancers', again: (f) => countOf(/at most (\w+) parallel Lancers/.exec(f['When']!.raw)?.[1]) },
  { card: FORMATION, key: 'boltSide_L', again: (f) => Number(/ray within (\d+(?:\.\d+)?) L sideways of the rider/.exec(f['When']!.raw)?.[1]) },
  { card: FORMATION, key: 'ramSide_L', again: (f) => Number(/within (\d+(?:\.\d+)?) L sideways of its lane centre/.exec(f['When']!.raw)?.[1]) },
  { card: GLAMOUR, key: 'lessonCap', again: (f) => countOf(/cap (\w+) in lessons/.exec(f['When']!.raw)?.[1]) },
];

const DIVIDE = 'R2. Divide the Terrace, The Dawn Archon';
const PROCESSION = 'R3. Procession of Blades, The Dawn Archon';
const SENTENCE = 'R4. Marble Sentence, The Dawn Archon';
const EDICTS = 'R5. The Three Edicts, The Dawn Archon';
const FOOTFALL = 'G7. Silver Footfall, The Gloaming Queen';
const LORDS_WHERE = 'pipeline/lord-numbers.where.tsv';
const OF_THE_LORDS: { card: string; key: string; again: (f: ReturnType<typeof cardOf>) => number }[] = [
  { card: DIVIDE, key: 'rays', again: (f) => countOf(/^(\w+) radial/.exec(f['Tell']!.raw)?.[1]) },
  { card: DIVIDE, key: 'turnedInPhase', again: (f) => numeralOf(/In Phase (\w+) rotate/.exec(f['When']!.raw)?.[1]) },
  { card: PROCESSION, key: 'diagonalInPhase', again: (f) => numeralOf(/In (\w+) use the diagonal/.exec(f['What changes']!.raw)?.[1]) },
  { card: SENTENCE, key: 'slabs', again: (f) => countOf(/^(\w+) square/.exec(f['Tell']!.raw)?.[1]) },
  { card: EDICTS, key: 'sides', again: (f) => countOf(/^(\w+) /.exec(f['Tell']!.raw)?.[1]) },
  { card: FOOTFALL, key: 'windupKeys', again: (f) => countOf(/^(\w+) wind-up keys/.exec(f['Keys']!.raw)?.[1]) },
  { card: FOOTFALL, key: 'stepFromKey', again: (f) => orderOf(/between the (\w+) and (\w+) keys/.exec(f['Wind-up']!.raw)?.[1]) },
  { card: FOOTFALL, key: 'stepToKey', again: (f) => orderOf(/between the (\w+) and (\w+) keys/.exec(f['Wind-up']!.raw)?.[2]) },
];

const BEHAVIOURS = 'game-plan/ENEMIES-behaviours.md';
const SETTINGS_WHERE = 'pipeline/settings.prose.tsv';
/** The plan's own names of the behaviours' file and of the settings' file, and where a card's view says the same number (null: no card holds it). */
const OF_THE_SETTINGS: { name: string; file: string; card: string | null; key: string | null }[] = [
  { name: 'crow_sweep_limit_per_block', file: BEHAVIOURS, card: 'Crow Sweep, Carrion Crow-Swarm event only', key: 'limitPerBlock' },
  { name: 'rally_duration_s', file: BEHAVIOURS, card: 'Rally, War Banner', key: 'linkDuration_s' },
  { name: 'dive_lead_s', file: BEHAVIOURS, card: 'Dive, Flier', key: 'lead_s' },
  { name: 'dive_lead_cap_L', file: BEHAVIOURS, card: 'Dive, Flier', key: 'leadCap_L' },
  { name: 'split_child_offset_L', file: BEHAVIOURS, card: 'Split, Splitter on death', key: 'childOffset_L' },
  { name: 'burrower_dig_cooldown_s', file: BEHAVIOURS, card: 'Erupt, Burrower', key: 'digCooldown_s' },
  { name: 'regular_mark_min_travel_L', file: 'game-plan/GAME-PLAN-settings.md', card: null, key: null },
];

/** One number of a view of cards, held against the plan's words read again, with the record of where it was read. */
function held(view: string, where: string, card: string, key: string, value: number, again: number): void {
  const what = `${card}, ${key}`;
  expect(Number.isFinite(again) && again > 0, `${what}: the plan's words read again give no number`).toBe(true);
  expect(value, what).toBe(again);
  const at = allProv[view]?.cards?.[card]?.names[key];
  expect(at, `${what}: no record of where it was read`).toBeDefined();
  expect(at!.where.file, what).toBe(where);
  const row = rowsOf(where).filter((r) => r.line === at!.where.line);
  expect(row.map((r) => r.cells.slice(0, 2)), what).toEqual([[card, key]]);
  expect(row[0]!.cells[2], what).toBe(at!.read);
  // the line of the plan's file is the line of the card's field, and holds the field's words
  const field = cardOf(card)[at!.field];
  expect(field, what).toBeDefined();
  expect(linesOf(at!.file)[at!.line - 1]!.includes(field!.raw.slice(0, 40)), `${what}: ${at!.file} l.${at!.line}`).toBe(true);
}

describe('the numbers the code read off the plan\'s raw words have a name in the data', () => {
  it('a row of the sound list: the last seconds, the entry key and the signature\'s key pose of a cue (views.cueNumbers)', () => {
    const view = allViews['cueNumbers'], prov = allProv['cueNumbers'];
    expect(view, 'the data holds no view cueNumbers').toBeDefined();
    expect(prov?.where).toBe(CUES_WHERE);
    const rows = rowsOf(CUES_WHERE);
    expect(rows.length).toBeGreaterThanOrEqual(OF_THE_CUES.length);
    expect(view!.order).toEqual([...new Set(rows.map((r) => r.cells[0]!))]);
    expect(view!.names).toEqual([...new Set(rows.map((r) => r.cells[1]!))].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)));
    const plan = linesOf(CUES_FILE);
    for (const r of rows) {
      const [cue, key, read] = r.cells as [string, string, string];
      const what = `${cue}, ${key}`;
      const row = cues[cue];
      expect(row, `${what}: the sound list holds no such cue`).toBeDefined();
      if (read.startsWith(`${CUES_BY_BODY}/`)) {
        // A number BY BODY (row O3496): the plan's map gives the cue's sound another key on another body's line, so
        // the cue holds NO number under the key (a reader by the cue alone is told none) and one for each body.
        const held = view!.cues![cue]! as unknown as { numbers: Record<string, number>; byBody?: Record<string, Record<string, number>> };
        expect(Object.hasOwn(held.numbers, key), `${what}: one number beside the numbers by body`).toBe(false);
        expect(() => cueNumber(cue as never, key as never), what).toThrow();
        const from = prov!.cues![cue]!.names[key]! as unknown as { file: string; read: string; where: { file: string; line: number }; lines: number[]; byBody: Record<string, number> };
        expect(from.where, what).toEqual({ file: CUES_WHERE, line: r.line });
        expect(from.read, what).toBe(read);
        expect(from.file, what).not.toBe(CUES_FILE);
        const map = linesOf(from.file), pattern = new RegExp(read.slice(read.indexOf('/') + 1, -1));
        const bodies = Object.keys(held.byBody ?? {});
        expect(bodies.length, what).toBeGreaterThan(1);
        expect(Object.keys(from.byBody).sort(), what).toEqual([...bodies].sort());
        for (const body of bodies) {
          const n = held.byBody![body]![key]!;
          expect(Number.isInteger(n) && n > 0, `${what}, ${body}: a whole number above nought`).toBe(true);
          expect(cueNumberOfBody(cue as never, key as never, body), `${what}, ${body}`).toBe(n);
          expect(from.lines, `${what}, ${body}`).toContain(from.byBody[body]);
          expect(Number(pattern.exec(map[from.byBody[body]! - 1]!.split('\t')[0]!)?.[1]), `${what}: ${from.file} l.${from.byBody[body]}`).toBe(n);
        }
        expect(new Set(bodies.map((b) => held.byBody![b]![key])).size, `${what}: every body on one number`).toBeGreaterThan(1);
        expect(cueNumberOfBody(cue as never, key as never, 'no such body'), what).toBeUndefined();
        expect(view!.cues![cue]!.name, what).toBe(row!['name']);
        continue;
      }
      const n = view!.cues![cue]!.numbers[key]!;
      expect(Number.isInteger(n) && n > 0, `${what}: a whole number above nought`).toBe(true);
      expect(cueNumber(cue as never, key as never), what).toBe(n);
      expect(view!.cues![cue]!.name, what).toBe(row!['name']);
      const at = prov!.cues![cue]!;
      expect(at.file, what).toBe(CUES_FILE);
      expect(plan[at.line - 1]!.startsWith(`${cue}\t`), `${what}: ${CUES_FILE} l.${at.line} is the cue's row`).toBe(true);
      expect(at.names[key]!.where, what).toEqual({ file: CUES_WHERE, line: r.line });
      expect(at.names[key]!.read, what).toBe(read);
      // the read names a column of the list, and the row's line holds that column's words
      const column = at.names[key]!.field;
      expect(read.startsWith(`${column}/`), what).toBe(true);
      if (column in row!) {
        expect(at.names[key]!.file, what).toBe(CUES_FILE);
        expect(plan[at.line - 1]!.includes(String(row![column])), what).toBe(true);
      } else {
        // or no column of the list: the lines of the map of the sounds that give a sound its entry key (row
        // O3296). The number's record says the map's file and every line its pattern finds; each gives the number.
        const from = at.names[key]! as unknown as { file: string; line: number; lines: number[] };
        expect(from.file, what).not.toBe(CUES_FILE);
        const map = linesOf(from.file), pattern = new RegExp(read.slice(read.indexOf('/') + 1, -1));
        expect(from.lines.length, what).toBeGreaterThan(0);
        expect(from.lines[0], what).toBe(from.line);
        for (const l of from.lines) expect(Number(pattern.exec(map[l - 1]!.split('\t')[0]!)?.[1]), `${what}: ${from.file} l.${l}`).toBe(n);
      }
    }
    for (const c of OF_THE_CUES) {
      const what = `${c.cue}, ${c.key}`;
      const again = c.again(cues[c.cue]!);
      expect(Number.isInteger(again) && again > 0, `${what}: the plan's words read again give no number`).toBe(true);
      expect(view!.cues![c.cue]?.numbers[c.key], what).toBe(again);
    }
    // a name the view does not hold stops with a fault that names the cue and the name
    expect(() => cueNumber(OF_THE_CUES[0]!.cue as never, OF_THE_CUES[1]!.key as never)).toThrow(new RegExp(`${OF_THE_CUES[0]!.cue}.*${OF_THE_CUES[1]!.key}`));
  });

  it('the land rules\' cards: the bodies a file, their gap, the Lancers side by side and the cap in a lesson (views.landRuleAttacks)', () => {
    for (const c of OF_THE_LAND_RULES) {
      held('landRuleAttacks', LAND_RULES_WHERE, c.card, c.key, landRuleAttackNumber(c.card as LandRuleAttackCard, c.key as LandRuleAttackMeasure), c.again(cardOf(c.card)));
    }
    // the gap is the first length of the card's When, where the code read it by its place
    expect(landRuleAttackNumber(FORMATION as LandRuleAttackCard, 'fileGap_L' as LandRuleAttackMeasure)).toBe(cardOf(FORMATION)['When']!.measures.filter((m) => m.unit === 'L')[0]!.value);
    // row O3161: the two sideways bounds, the card's `within_L` twice (unclear by name in enemyCardMeasures), are the
    // second and the fourth length of the When, where src/sim/enemies/formation.ts (formationMeasures) reads them by place
    const lengths = cardOf(FORMATION)['When']!.measures.filter((m) => m.unit === 'L');
    expect(landRuleAttackNumber(FORMATION as LandRuleAttackCard, 'boltSide_L' as LandRuleAttackMeasure)).toBe(lengths[1]!.value);
    expect(landRuleAttackNumber(FORMATION as LandRuleAttackCard, 'ramSide_L' as LandRuleAttackMeasure)).toBe(lengths[3]!.value);
    expect(lengths[1]!.value).not.toBe(lengths[3]!.value);
  });

  it('the lords\' cards: the counts, the phases and the key poses the cards write in words (views.lordNumbers)', () => {
    for (const c of OF_THE_LORDS) {
      held('lordNumbers', LORDS_WHERE, c.card, c.key, lordNumber(c.card as LordNumberCard, c.key as LordNumberName), c.again(cardOf(c.card)));
    }
    const n = (key: string): number => lordNumber(FOOTFALL as LordNumberCard, key as LordNumberName);
    expect(n('stepFromKey')).toBeLessThan(n('stepToKey'));
    expect(n('stepToKey')).toBeLessThanOrEqual(n('windupKeys'));
  });

  it('the plan\'s own names of the behaviours\' numbers are settings, and each says what its card\'s view says', () => {
    const prov = settingsProvenance as unknown as Record<string, { file: string; line: number; source: string; words: string; where: { file: string; line: number } } | undefined>;
    const all = settings as unknown as Record<string, { kind: string; value: unknown } | undefined>;
    for (const s of OF_THE_SETTINGS) {
      expect(all[s.name], `${s.name}: the data holds no such setting`).toBeDefined();
      expect(all[s.name]!.kind, s.name).toBe('number');
      const value = settingNumber(s.name as SettingName);
      expect(value, s.name).toBeGreaterThan(0);
      const at = prov[s.name]!;
      expect(at.file, s.name).toBe(s.file);
      expect(at.source, s.name).toBe('prose');
      const line = linesOf(at.file)[at.line - 1]!;
      expect(line.includes(`\`${s.name}\``), `${s.name}: ${at.file} l.${at.line} holds the name in code marks`).toBe(true);
      expect(line.includes(at.words), s.name).toBe(true);
      expect(at.where.file, s.name).toBe(SETTINGS_WHERE);
      expect(rowsOf(SETTINGS_WHERE).filter((r) => r.line === at.where.line).map((r) => r.cells[0]), s.name).toEqual([s.name]);
      if (s.card !== null) expect(behaviourAttackNumber(s.card as BehaviourAttackCard, s.key as BehaviourAttackMeasure), `${s.name}: ${s.card}, ${s.key}`).toBe(value);
    }
  });
});
