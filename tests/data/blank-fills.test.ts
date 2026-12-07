// What a blank is filled with, against what the plan's table of blanks names as its longest value.
//
// The plan checks the fit of every string with each blank at the ONE value its table names as the longest
// (game-plan/model/check_text.py, fill and fits; game-plan/GAME-PLAN-text.md, the table of blanks and the line of
// the length model). That check is only as good as the named value: a name of the catalogue with a letter more
// than the named longest is a string nobody fitted. Held here, for each blank whose fills are names of the data:
//   (a) the family of fills this test reads is the blank's own: the plan's named longest value is one of them;
//   (b) every string of the plan that fits its Room with the blank at the named longest still fits it, by the
//       same model, with EVERY fill of the family in the blank (the other blanks at their longest).
// A fill that has more letters than the named longest is no fault by itself (the plan names its longest by what
// it drew, and a row of its table may say the value was changed); a string that no longer fits is.
//
// No name of the game is typed: a family is found by the place its fills stand in the data, and the kinds of a
// body that fill a blank are read from the words of the blank's own row in the plan's table.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import textData from '../../src/data/text.json';
import textProvenance from '../../src/data/provenance/text.json';
import catalogueData from '../../src/data/catalogue.json';
import relicsData from '../../src/data/relics.json';
import levelsData from '../../src/data/levels.json';
import viewsData from '../../src/data/views.json';
import { nameInSentence } from '../../src/data/index';
import { firstBuyFills } from './first-buy-fills';

type Room = { widthPt: number; sizePt: number; lines: number };
type At = { file: string; line: number; room?: Room; fills?: string; filledFrom?: string; source?: string };
const prov = textProvenance as unknown as Record<string, At | undefined>;
const text = textData as unknown as { strings: Record<string, string>; placeholders: Record<string, { longest: string }> };
const { strings, placeholders } = text;
type Cell = { raw?: string } | undefined;
const groups = (catalogueData as unknown as { groups: Record<string, { items: Record<string, Record<string, Cell>> }> }).groups;
const relics = (relicsData as unknown as { items: Record<string, { name: string }> }).items;
const lands = (levelsData as unknown as { lands: { name: string; levels: { level: number; fights: { raw: string; strongerForm: boolean; cardName?: string }[] }[] }[] }).lands;
const classWords = (viewsData as unknown as { bestiaryClasses: { entries: Record<string, Record<string, string>> } }).bestiaryClasses.entries;
// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test that reads a carried file names its own time limit.
const READS_CARRIED_FILES_MS = 60_000;

/** The cells of one column of the groups whose name the test passes, in the order of the data. */
const column = (isGroup: (name: string) => boolean, col: string, keep: (row: Record<string, Cell>) => boolean = () => true): string[] =>
  Object.entries(groups).filter(([g]) => isGroup(g)).flatMap(([, g]) => Object.values(g.items).filter(keep).map((r) => r[col]?.raw).filter((v): v is string => v !== undefined && v !== ''));
/** The words of the strings whose key reads so. */
const worded = (key: RegExp): string[] => Object.keys(strings).filter((k) => key.test(k)).map((k) => strings[k]!);
const uniq = (list: string[]): string[] => [...new Set(list)];
const caps = (list: string[]): string[] => list.map((w) => w.toUpperCase());

// The groups of the catalogue, by the names its own headings give them (src/data/catalogue.json, `groups`).
const ARMOURY = (g: string) => g.startsWith('Armoury and build IDs');
const STORE = (g: string) => g.startsWith('Store and Outfitter / ');
const BODIES = (g: string) => /^Bestiary \/ LA\d+: /.test(g);
const NAME = 'Shown name', EVOLVED = 'Evolved name', KIND = 'Kind and role', PARENTS = 'Parent IDs';

/** The kinds of a body a blank's row names before the word "name" ("Boss, giant, Runner or lord name ..."), in small letters. */
function kindsNamed(blank: string): string[] {
  const said = prov[`{${blank}}`]?.filledFrom ?? '';
  const m = /^((?:[A-Za-z]+, )*[A-Za-z]+(?: or [A-Za-z]+)?) name\b/.exec(said);
  if (m === null) throw new Error(`{${blank}}: its row in the plan's table of blanks no longer opens with the kinds of a body and the word "name": "${said}"`);
  return m[1]!.split(/, | or /).map((w) => w.toLowerCase());
}
/** The shown names of the bodies whose kind holds one of the words, as a whole word. */
const bodiesOf = (kinds: string[]): string[] =>
  column(BODIES, NAME, (r) => kinds.some((k) => new RegExp(`\\b${k}\\b`, 'i').test(r[KIND]?.raw ?? '')));

const weapons = (): string[] => uniq([...column(ARMOURY, NAME), ...column(ARMOURY, EVOLVED)]);
// A base weapon a relic evolves: a row of the armoury that names an evolved form.
const baseWeapons = (): string[] => column(ARMOURY, NAME, (r) => (r[EVOLVED]?.raw ?? '') !== '');
// A look: a thing of the store that is no weapon of the armoury.
const looks = (): string[] => { const w = new Set(weapons()); return uniq(column(STORE, NAME).filter((n) => !w.has(n))); };
/**
 * The two parents of each fusion, by their shown names, in the order the table of fusions writes them. The two
 * blanks of a fusion's parents are filled together and only so: one parent beside a weapon that is not its
 * partner is a line the game never shows.
 */
function fusionPairs(): [string, string][] {
  const shown = new Map(Object.entries(groups).filter(([g]) => ARMOURY(g)).flatMap(([, g]) => Object.entries(g.items).map(([id, r]) => [id, r[NAME]?.raw] as const)));
  const pairs = Object.entries(groups).filter(([g]) => ARMOURY(g)).flatMap(([, g]) => Object.values(g.items).map((r) => r[PARENTS]?.raw).filter((v): v is string => v !== undefined && v !== ''))
    .map((cell) => cell.split(',').map((id) => id.trim()));
  return pairs.map((ids) => {
    const names = ids.map((id) => shown.get(id));
    if (names.length !== 2 || names.some((n) => n === undefined)) throw new Error(`the parents "${ids.join(', ')}" of a fusion are not two weapons of the armoury`);
    return names as [string, string];
  });
}
const relicNames = (): string[] => Object.values(relics).map((r) => r.name);
const items = (): string[] => uniq([...weapons(), ...relicNames(), ...looks()]);
const mounts = (): string[] => column((g) => g === 'Stable', NAME);
const landNames = (): string[] => lands.map((l) => l.name);
const baseBosses = (): string[] => uniq(bodiesOf(kindsNamed('base_boss')));
const lords = (): string[] => uniq(bodiesOf(kindsNamed('lord')));
/**
 * The cards a level of the plan fights in its stronger form, by their shown names (src/data/levels.json, a fight
 * with `strongerForm`): the game shows the Dread name for those fights and for no other (src/ui/binders/boss_warning.ts,
 * `row.strongerForm ? words('run.boss.dread_name', ...) : fight.card`).
 */
const strongerCards = (): string[] => uniq(lands.flatMap((l) => l.levels.flatMap((v) => v.fights.filter((f) => f.strongerForm).map((f) => {
  if (f.cardName === undefined || f.cardName === '') throw new Error(`${l.name}, level ${v.level}: the fight "${f.raw}" is of a stronger form and names no card`);
  return f.cardName;
}))));
/** The one string of the Dread form: `{base_boss}` filled to its longest reads as the longest `{boss}`. */
const dreadKey = (): string => {
  const dread = Object.keys(strings).filter((k) => strings[k]!.split('{base_boss}').length === 2 && strings[k]!.replace('{base_boss}', placeholders['base_boss']!.longest) === placeholders['boss']!.longest);
  if (dread.length !== 1) throw new Error(`the string of the Dread form ({base_boss} filled to the longest {boss}) stands ${dread.length} times`);
  return dread[0]!;
};
/** A string with one blank, filled. */
const one = (key: string, blank: string, fill: string): string => {
  const w = strings[key];
  if (w === undefined || w.split(`{${blank}}`).length !== 2) throw new Error(`${key}: the string no longer holds the one blank {${blank}}: "${w}"`);
  return w.replace(`{${blank}}`, fill);
};
/** The keys a cell names in code marks. */
const keysIn = (cell: string): string[] => [...cell.matchAll(/`([a-z][a-z0-9_]*(?:\.[a-z0-9_]+)+)`/g)].map((m) => m[1]!);

/**
 * The families: for each blank, the values the data can fill it with. A blank that is a number or a clock, or
 * that no string of the plan holds, has none here; the second clause below holds that there is no other.
 */
const FAMILY: Record<string, () => string[]> = {
  element: () => worded(/^card\.element\.[a-z]+$/),
  stage: () => worded(/^card\.mutation\.[a-z0-9_]+\.name$/),
  stage_b: () => worded(/^card\.mutation\.[a-z0-9_]+\.name$/),
  // "Land rule name (`menu.codex.rule_la2` to `_la8`)": the keys of the family are the row's own
  rule: () => worded(/^menu\.codex\.rule_la\d+$/),
  land: landNames,
  land_caps: () => caps(landNames()),
  mount: mounts,
  mount_caps: () => caps(mounts()),
  achievement: () => column((g) => g === 'Achievements', NAME),
  attack: () => column((g) => g === 'Bestiary / Attacks', NAME),
  relic: relicNames,
  weapon: weapons,
  base_weapon: baseWeapons,
  base_weapon_a: baseWeapons,
  base_weapon_b: baseWeapons,
  look: looks,
  item: items,
  item_caps: () => caps(items()),
  base_boss: baseBosses,
  // "... with any Dread form": the bare name of every body the row names, and the Dread name of each card a level
  // of the plan fights in its stronger form (the game shows a Dread name for those fights and for no other)
  boss: () => uniq([...baseBosses(), ...strongerCards().map((b) => one(dreadKey(), 'base_boss', b))]),
  // "A Bestiary class word in capitals, for the capitals lines ...": the three words of every entry of the Bestiary
  class_caps: () => uniq(Object.values(classWords).flatMap((e) => Object.values(e))),
  // "A thing the first defeat's gold can buy: an upgrade kind or a starter" (./first-buy-fills): as the data writes
  // each name and in mixed case, which the row asks for
  upgrade: () => uniq([...firstBuyFills(), ...firstBuyFills().map(nameInSentence)]),
  lord: lords,
  // "A mount's state ...": the keys the row names in code marks; one of them holds the lord
  state: () => keysIn(prov['{state}']?.filledFrom ?? '').flatMap((k) => (strings[k] ?? '').includes('{lord}') ? lords().map((l) => one(k, 'lord', l)) : [strings[k] ?? '']),
};

/** check_text.py, expand_plural and fill: every blank at the value given, every plural in its longest whole form. */
function filled(words: string, value: Record<string, string>): string {
  let out = '';
  for (let i = 0; i < words.length;) {
    if (words[i] !== '{') { out += words[i]; i += 1; continue; }
    let depth = 0, j = i;
    for (; j < words.length; j++) { if (words[j] === '{') depth += 1; else if (words[j] === '}') { depth -= 1; if (depth === 0) break; } }
    const inner = words.slice(i + 1, j);
    const plural = /^\s*(\w+)\s*,\s*plural\s*,/.exec(inner);
    if (plural === null) out += value[inner.trim()] ?? `{${inner}}`;
    else {
      const forms: string[] = [];
      let d = 0, start = -1;
      for (let k = plural[0].length; k < inner.length; k++) {
        if (inner[k] === '{') { if (d === 0) start = k + 1; d += 1; } else if (inner[k] === '}') { d -= 1; if (d === 0) forms.push(inner.slice(start, k)); }
      }
      out += forms.map((f) => filled(f.replaceAll('#', value[plural[1]!] ?? ''), value)).reduce((a, b) => (b.length > a.length ? b : a), '');
    }
    i = j + 1;
  }
  return out;
}
type Model = { share: number; kMixed: number; kCapitals: number };
/** check_text.py, fits: the letters a line holds by the model, a wrap that breaks no word, the lines against the Room's. */
function fits(words: string, room: Room, m: Model): boolean {
  const capitals = words.toUpperCase() === words && /\p{L}/u.test(words);
  const perLine = Math.floor((m.share * room.widthPt) / (room.sizePt * (capitals ? m.kCapitals : m.kMixed)));
  const lines: string[] = [];
  for (const word of words.split(/[ \t\n\r\f\v]+/).filter(Boolean)) {
    const last = lines[lines.length - 1];
    if (last !== undefined && last.length + 1 + word.length <= perLine) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines.length <= room.lines && lines.every((l) => l.length <= perLine);
}
const PLAN_TEXT = 'game-plan/GAME-PLAN-text.md';
function model(): Model {
  const hits = readFileSync(new URL(`../../${PLAN_TEXT}`, import.meta.url), 'utf8').split('\n')
    .map((l) => /Characters per line = floor\((\d+(?:\.\d+)?) x width \/ \(font size x k\)\)\. k = (\d+(?:\.\d+)?) for mixed case and (\d+(?:\.\d+)?) for a string in capitals\./.exec(l)).filter((m) => m !== null);
  if (hits.length !== 1) throw new Error(`${PLAN_TEXT}: the line of the length model stands ${hits.length} times`);
  return { share: Number(hits[0]![1]), kMixed: Number(hits[0]![2]), kCapitals: Number(hits[0]![3]) };
}
/** A row's own bound of a blank ("Longest: `{x}` `value`" in its cell of fills): there the plan itself says what fills it. */
const ownBounds = (key: string): string[] => [...(/Longest:\s*((?:`\{\w+\}`\s*`[^`]*`[,\s]*)+)/.exec(prov[key]?.fills ?? '')?.[1] ?? '').matchAll(/`\{(\w+)\}`/g)].map((m) => m[1]!);
/** The blanks a string holds, a plural's selector too. */
const blanksIn = (words: string): string[] => uniq([...words.matchAll(/\{\s*(\w+)\s*[,}]/g)].map((m) => m[1]!));

describe('what fills a blank, against the value the plan names as its longest', () => {
  it('reads each family from the blank\'s own place in the data: the plan\'s named longest value is one of its fills', () => {
    for (const [blank, family] of Object.entries(FAMILY)) {
      expect(placeholders[blank], `{${blank}} is a blank of the plan's table`).toBeDefined();
      const fills = family();
      expect(fills.length, `{${blank}}: the family holds fills`).toBeGreaterThan(1);
      expect(fills, `{${blank}}: the plan's longest value "${placeholders[blank]!.longest}" is a fill of the family read here`).toContain(placeholders[blank]!.longest);
    }
  }, READS_CARRIED_FILES_MS);

  it('fills {boss} with the bare name of every body its row names and with the Dread name of the cards a level fights in its stronger form, and of no other', () => {
    // The family once held a Dread name for every base name (giants and lords too), names the game never shows:
    // a fill that fits no box and is never shown was read by hand each time. The Dread names are the levels' own.
    const bases = baseBosses();
    const fills = FAMILY['boss']!();
    for (const b of bases) expect(fills, `the bare name "${b}"`).toContain(b);
    const stronger = strongerCards();
    expect(stronger.length, 'cards a level fights in its stronger form').toBeGreaterThan(0);
    for (const c of stronger) expect(bases, `"${c}", fought in its stronger form, is a body the row of {base_boss} names`).toContain(c);
    const dreadNames = fills.filter((f) => !bases.includes(f)).sort();
    expect(dreadNames).toEqual(stronger.map((c) => one(dreadKey(), 'base_boss', c)).sort());
    expect(stronger.length, 'fewer cards have a stronger form than the row names bodies').toBeLessThan(bases.length);
  }, READS_CARRIED_FILES_MS);

  it('holds a family for every blank of the plan\'s table that a string holds, but a number, a clock and the two parents of a fusion', () => {
    // A blank with no family here has a longest value with a digit in it, is one of the two parents of a fusion
    // (held as pairs, in the clause after the next), or stands in no string of the plan: such a blank has nothing
    // to fit, and the day a string holds it this clause names it as owed a family.
    const AS_PAIRS = ['weapon_a', 'weapon_b'];
    const without = Object.keys(placeholders).filter((b) => !Object.hasOwn(FAMILY, b) && !/\d/.test(placeholders[b]!.longest) && !AS_PAIRS.includes(b));
    const held = without.filter((b) => Object.values(strings).some((w) => blanksIn(w).includes(b)));
    expect(held, 'blanks a string holds and no family here fills').toEqual([]);
    for (const b of AS_PAIRS) expect(placeholders[b], `{${b}} is a blank of the plan's table`).toBeDefined();
  }, READS_CARRIED_FILES_MS);

  it('finds a small letter outside the blank in every string that holds {upgrade}: a kind\'s name in capitals and the same name in mixed case fit alike', () => {
    const holding = Object.keys(strings).filter((k) => blanksIn(strings[k]!).includes('upgrade'));
    expect(holding.length, 'strings that hold {upgrade}').toBeGreaterThan(0);
    for (const k of holding) expect(/\p{Ll}/u.test(strings[k]!.replaceAll('{upgrade}', '')), `${k}: "${strings[k]}" holds a small letter outside the blank`).toBe(true);
  }, READS_CARRIED_FILES_MS);

  it('finds no string of the plan that fits its Room with a blank at the named longest and no longer fits with another fill of that blank', () => {
    const m = model();
    const longest = Object.fromEntries(Object.entries(placeholders).map(([b, v]) => [b, v.longest]));
    const broken: string[] = [];
    let judged = 0, longer = 0;
    for (const [blank, family] of Object.entries(FAMILY)) {
      const more = uniq(family()).filter((f) => f.length > longest[blank]!.length);
      longer += more.length;
      for (const key of Object.keys(strings)) {
        const words = strings[key]!, room = prov[key]?.room;
        if (room === undefined || !blanksIn(words).includes(blank) || ownBounds(key).includes(blank)) continue;
        if (!fits(filled(words, longest), room, m)) continue; // the plan's own check already notes it
        for (const fill of uniq(family())) {
          judged += 1;
          const shown = filled(words, { ...longest, [blank]: fill });
          if (!fits(shown, room, m)) broken.push(`${key} (${prov[key]!.file} line ${prov[key]!.line}, Room ${room.widthPt}/${room.sizePt}/${room.lines}) with {${blank}} = "${fill}": "${shown}"`);
        }
      }
    }
    expect(judged, 'fills judged in a string').toBeGreaterThan(0);
    expect(broken, `${broken.length} of ${judged} fills in a string no longer fit (${longer} fills have more letters than the named longest)`).toEqual([]);
  }, READS_CARRIED_FILES_MS);

  it('finds no string of the two parents of a fusion that fits its Room at the named longest and no longer fits with a pair of parents the table of fusions holds', () => {
    const m = model();
    const longest = Object.fromEntries(Object.entries(placeholders).map(([b, v]) => [b, v.longest]));
    const pairs = fusionPairs();
    expect(pairs.length, 'fusions with two parents').toBeGreaterThan(1);
    const both = Object.keys(strings).filter((k) => ['weapon_a', 'weapon_b'].every((b) => blanksIn(strings[k]!).includes(b)));
    expect(both.length, 'strings that hold both parents').toBeGreaterThan(0);
    // neither blank stands alone in a string: were one to, it would need a family of its own above
    expect(Object.keys(strings).filter((k) => ['weapon_a', 'weapon_b'].some((b) => blanksIn(strings[k]!).includes(b))).sort()).toEqual([...both].sort());
    const broken: string[] = [];
    for (const key of both) {
      const words = strings[key]!, room = prov[key]?.room;
      if (room === undefined || !fits(filled(words, longest), room, m)) continue;
      for (const [a, b] of pairs) {
        const shown = filled(words, { ...longest, weapon_a: a, weapon_b: b });
        if (!fits(shown, room, m)) broken.push(`${key} (${prov[key]!.file} line ${prov[key]!.line}, Room ${room.widthPt}/${room.sizePt}/${room.lines}): "${shown}"`);
      }
    }
    expect(broken).toEqual([]);
  }, READS_CARRIED_FILES_MS);
});
