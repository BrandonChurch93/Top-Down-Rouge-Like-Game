// CASTELLAN VANE, THE KEYS HIS CARDS NAME AND HIS PART DOES NOT HOLD (assets-src/body-la1-castellan-vane; the keeper's
// row O1565 (2): `Castellan Vane is 39 keys short of the card's own counts ... cure: the takes, mine`; my next row by
// RULE 24, Dec 12, 2026). THAT FIGURE WAS MY OWN COUNT OF DEC 5, STATED, AND NO TEST HELD IT. This file counts: the
// plan's cards (game-plan/ENEMIES-lords.md, each card's line `Keys`) name how many wind-up keys, strike keys and
// recovery keys an attack has; his part (part.json, the sets of his look) holds what is painted. The record
// keys-owed.json says set by set what the card names, what the part holds and what is short, and is made by this
// file: VANE_KEYS_OWED=write npx vitest run tests/world/rider/vane-keys-owed.test.ts
// NO TAKE AND NO PICTURE IS MADE HERE: under the guard nothing new is painted before Brandon has approved the look
// sample. The last test is WANTED, NOT SO TODAY: it is marked to fail and has its row in tests/tools/skips.list.ts.
// No number of the game is typed: the counts are the plan's words and the part's sets.
// HOW A CARD IS READ, PICKS (the plan says them in words, and of a card used in more than one phase it does not say
// whether its keys are painted once): a set is of the card its name holds (`p<phase>-v<card>-<kind>`); every phase
// that paints a card owes that card's whole count (the helm, the cloak and the halberd differ from phase to phase,
// RECIPE.md); `<count> wind-up keys` is the tell's; `<count> strike keys` the strike's, and a card that names no
// count of strike keys owes none here; `<count> recovery keys` is the plain recovery's; `<count> keys for each
// distinct recovery pose set` is owed by the plain and by the open recovery, each where the part has the set.
// THE SHEETS A SET'S KEYS WERE CUT FROM (the keeper's row O1565 (5): `flicker between a tell's keys of two takes
// (plume, cloak folds differ); cure: a retake of each tell as one sheet`; my record held as UNKNOWN which tells those
// are): keys.json names, sheet by sheet as the picture tool returned it, the key each figure is. This file reads from
// it the sheets of every set of an attack and writes them in the same record. WHAT IT DOES NOT MEASURE: whether two
// sheets' keys flicker to the eye; that is a look, judged at the size of the game, and no count holds it.
// THE TAKES THE TWO ROWS OWE, AT THE LEAST (no take is made here; the count is what a ruling on them needs): a set is
// owed a take where it is short of its card's count or is a tell of more than one sheet; a take is one sheet, and a
// sheet for a whole set wants the set's keys and the passed-in figure beside them (keys.json: the `yardstick`). PICK:
// one take a set is the least; every take thrown away is one more. The record also says how many figures each kept
// sheet of his holds, and names the sets whose one sheet would want more figures than any kept sheet holds.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own. Two small files
// are read from the disk; no loop of the game is ridden.
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const AT = 'assets-src/body-la1-castellan-vane';
const PLAN = 'game-plan/ENEMIES-lords.md';
const RECORD = `${AT}/keys-owed.json`;
const ROWS = ['O1565 (2)', 'O1565 (5)'];
/** Figures of a sheet that are no key (keys.json, its note): the passed-in figure and a pose not kept. */
const NO_KEY = ['yardstick', 'unused'];
const LORD = 'Castellan Vane';
const read = (rel: string): string => readFileSync(join(ROOT, rel), 'utf8');

/** The plan writes a card's counts in words: a word of English and its count, not a number of the game. */
const WORDS: Record<string, number> = { One: 1, Two: 2, Three: 3, Four: 4, Five: 5, Six: 6, Seven: 7, Eight: 8, Nine: 9 };
/** The kinds of set an attack has, as the giants' painter's names end (RECIPE.md): the tell, the strike, the plain and the open recovery. */
const KINDS = ['tell', 'strike', 'rec', 'recopen'] as const;
type Kind = (typeof KINDS)[number];
/** What a card's line `Keys` says of a kind: the words before the count's noun. */
const SAYS: Record<Kind, RegExp[]> = {
  tell: [/(\w+) wind-up keys/],
  strike: [/(\w+) strike keys/],
  rec: [/(\w+) keys for each distinct recovery pose set/, /(\w+) recovery keys/],
  recopen: [/(\w+) keys for each distinct recovery pose set/],
};

/** The lines `Keys` of the lord's cards, by the card's code in small letters (`v1`): a card is a heading `### V1. <name>, <the lord>`. */
function cardsOf(plan: string): Map<string, string> {
  const out = new Map<string, string>();
  let card: string | null = null;
  for (const line of plan.split('\n')) {
    if (line.startsWith('#')) card = new RegExp(`^### (\\w+)\\. .*, ${LORD}$`).exec(line)?.[1]?.toLowerCase() ?? null;
    else if (card !== null && line.startsWith('- **Keys**:')) out.set(card, line);
  }
  return out;
}
/** The count a card's line names for a kind; null where it names none. Throws on a count's word this file does not know. */
function named(line: string, kind: Kind): number | null {
  for (const says of SAYS[kind]) {
    const word = says.exec(line)?.[1];
    if (word === undefined) continue;
    const count = WORDS[word];
    if (count === undefined) throw new Error(`the count's word ${word} is not read`);
    return count;
  }
  return null;
}

interface Owes { set: string; card: string; kind: Kind; cardNames: number | null; holds: number; short: number; sheets: string[]; take: boolean; wantsFigures: number }
interface Takes { said: string; atLeast: number; sets: string[]; sheetsByFigures: Record<string, number>; mostFigures: number; wantMoreThanAnySheetHolds: string[] }
interface Record_ { rows: string[]; plan: string; part: string; keys: string; said: string; sets: Owes[]; short: Record<string, number>; shortInAll: number; ofMoreThanOneSheet: Record<string, string[]>; takes: Takes }
type Sheets = Record<string, { figures: string[] }>;
/** The sheets a key stands on, by keys.json: one for a key that was cut from a take. */
function sheetsOfKey(key: string, sheets: Sheets): string[] {
  return Object.entries(sheets).filter(([, s]) => s.figures.includes(key)).map(([name]) => name);
}
/** Every set of an attack in his look, with what its card names and what it holds, in the part's order. */
function owedOf(sets: Record<string, string[]>, cards: Map<string, string>, sheets: Sheets): Owes[] {
  const out: Owes[] = [];
  for (const [set, keys] of Object.entries(sets)) {
    const m = new RegExp(`^p\\d+-(v\\d+)-(${KINDS.join('|')})$`).exec(set);
    if (m === null) continue;
    const card = m[1]!, kind = m[2] as Kind;
    const line = cards.get(card);
    if (line === undefined) throw new Error(`the plan holds no card ${card} of ${LORD} with a line of keys`);
    const cardNames = named(line, kind);
    const from = [...new Set(keys.flatMap((key) => sheetsOfKey(key, sheets)))].sort();
    out.push({ set, card, kind, cardNames, holds: keys.length, short: cardNames === null ? 0 : cardNames - keys.length, sheets: from, take: (cardNames !== null && cardNames > keys.length) || (kind === 'tell' && from.length > 1), wantsFigures: Math.max(cardNames ?? 0, keys.length) + 1 });
  }
  return out;
}
/** The takes the sets owe at the least, and what the kept sheets say of a sheet's room. */
function takesOf(owed: Owes[], sheets: Sheets): Takes {
  const byFigures: Record<string, number> = {};
  for (const s of Object.values(sheets)) byFigures[String(s.figures.length)] = (byFigures[String(s.figures.length)] ?? 0) + 1;
  const most = Math.max(...Object.values(sheets).map((s) => s.figures.length));
  const sets = owed.filter((o) => o.take);
  return {
    said: 'NOT MADE, COUNTED: a set is owed a take where it is short of its card\'s count or is a tell of more than one sheet; `atLeast` is one take a set; `sheetsByFigures`: how many kept sheets hold how many figures (the passed-in figure counted); `wantMoreThanAnySheetHolds`: the sets whose one sheet would want more figures than any kept sheet holds',
    atLeast: sets.length, sets: sets.map((o) => o.set), sheetsByFigures: byFigures, mostFigures: most,
    wantMoreThanAnySheetHolds: sets.filter((o) => o.wantsFigures > most).map((o) => o.set),
  };
}
/** The record as this file reads the plan and the part today. */
function recordOf(sets: Record<string, string[]>, cards: Map<string, string>, sheets: Sheets): Record_ {
  const owed = owedOf(sets, cards, sheets);
  const short: Record<string, number> = {};
  const more: Record<string, string[]> = {};
  for (const kind of KINDS) short[kind] = owed.filter((o) => o.kind === kind).reduce((n, o) => n + Math.max(o.short, 0), 0);
  for (const kind of KINDS) more[kind] = owed.filter((o) => o.kind === kind && o.sheets.length > 1).map((o) => o.set);
  return {
    rows: ROWS, plan: PLAN, part: `${AT}/part.json`, keys: `${AT}/keys.json`,
    said: 'made by tests/world/rider/vane-keys-owed.test.ts from the plan\'s lines `Keys`, the part\'s sets and the sheets of keys.json; `cardNames` null: the card names no count of that kind; `short`: keys the card names more than the part holds; `sheets`: the sheets the picture tool returned that the set\'s keys were cut from; `ofMoreThanOneSheet`: the sets whose keys are of more than one sheet, by kind',
    sets: owed, short, shortInAll: Object.values(short).reduce((n, x) => n + x, 0), ofMoreThanOneSheet: more,
    takes: takesOf(owed, sheets),
  };
}

const part = JSON.parse(read(`${AT}/part.json`)) as { looks: { sets: Record<string, string[]> }[] };
const sets = part.looks[0]!.sets;
const cards = cardsOf(read(PLAN));
const sheets = (JSON.parse(read(`${AT}/keys.json`)) as { sheets: Sheets }).sheets;

describe('Castellan Vane, the keys his cards name and his part does not hold: counted from the plan and the part', () => {
  it('finds a line of keys for every card a set of an attack is named after, and every count it reads is a word it knows', () => {
    const owed = owedOf(sets, cards, sheets);
    expect(owed.length).toBeGreaterThan(0);
    for (const o of owed) expect(cards.has(o.card), o.set).toBe(true);
    for (const kind of ['tell', 'rec'] as const) for (const o of owed.filter((x) => x.kind === kind)) expect(o.cardNames, o.set).not.toBeNull();
  });

  it('holds in no set more keys than its card names: the tells were brought to the plan\'s count and no further (the lead, Dec 5, 2026, 8:18 AM MT)', () => {
    expect(owedOf(sets, cards, sheets).filter((o) => o.cardNames !== null && o.short < 0).map((o) => o.set)).toEqual([]);
  });

  it('is not blind: a key taken out of a set is one key more short, and a set of a card the plan does not hold is refused', () => {
    const fewer = structuredClone(sets);
    const first = owedOf(sets, cards, sheets).find((o) => o.cardNames !== null && o.holds > 0)!;
    fewer[first.set]!.pop();
    expect(recordOf(fewer, cards, sheets).shortInAll).toBe(recordOf(sets, cards, sheets).shortInAll + 1);
    expect(() => owedOf({ 'p1-v0-tell': [] }, cards, sheets)).toThrow();
  });

  it('finds every key of an attack on one sheet of keys.json and no more, and no figure that is no key among them', () => {
    const keys = owedOf(sets, cards, sheets).flatMap((o) => sets[o.set]!);
    expect(keys.filter((key) => sheetsOfKey(key, sheets).length !== 1)).toEqual([]);
    expect(keys.filter((key) => NO_KEY.includes(key))).toEqual([]);
  });

  it('is not blind to the sheets: a key that stood on another sheet makes its set a set of one sheet more', () => {
    const one = owedOf(sets, cards, sheets).find((o) => o.sheets.length === 1 && o.holds > 1)!;
    const key = sets[one.set]![0]!;
    const moved: Sheets = { ...structuredClone(sheets), 'a-sheet-of-this-test.png': { figures: [key] } };
    moved[one.sheets[0]!]!.figures = moved[one.sheets[0]!]!.figures.filter((f) => f !== key);
    const after = owedOf(sets, cards, moved).find((o) => o.set === one.set)!;
    expect(after.sheets).toEqual(['a-sheet-of-this-test.png', one.sheets[0]].sort());
  });

  it('owes a take for a set that is short of its card\'s count, and none for the same set filled to that count', () => {
    const owed = owedOf(sets, cards, sheets);
    for (const o of owed) expect(o.take, o.set).toBe(o.short > 0 || (o.kind === 'tell' && o.sheets.length > 1));
    const short = owed.find((o) => o.kind === 'rec' && o.short > 0)!;
    const filled = structuredClone(sets);
    for (let n = 0; n < short.short; n++) filled[short.set]!.push(`a-key-of-this-test-${n}`);
    expect(recordOf(sets, cards, sheets).takes.sets).toContain(short.set);
    expect(recordOf(filled, cards, sheets).takes.sets).not.toContain(short.set);
  });

  it('names a set whose one sheet would want more figures than any kept sheet holds: a sheet with one figure fewer names more of them', () => {
    const now = recordOf(sets, cards, sheets).takes;
    expect(now.mostFigures).toBe(Math.max(...Object.values(sheets).map((s) => s.figures.length)));
    const small: Sheets = Object.fromEntries(Object.entries(sheets).map(([name, s]) => [name, { figures: s.figures.slice(0, now.mostFigures - 1) }]));
    const then = takesOf(owedOf(sets, cards, sheets), small);
    expect(then.mostFigures).toBe(now.mostFigures - 1);
    expect(then.wantMoreThanAnySheetHolds.length).toBeGreaterThan(now.wantMoreThanAnySheetHolds.length);
  });

  it('the record keys-owed.json says, set by set, what the card names, what the part holds, what is short, the sheets its keys were cut from and the takes owed at the least, as this file reads them today', () => {
    const now = recordOf(sets, cards, sheets);
    if (process.env.VANE_KEYS_OWED === 'write') writeFileSync(join(ROOT, RECORD), `${JSON.stringify(now, null, 1)}\n`);
    expect(existsSync(join(ROOT, RECORD)), RECORD).toBe(true);
    expect(JSON.parse(read(RECORD))).toEqual(now);
  });
});

describe('Castellan Vane, the keys his cards name: WANTED, NOT SO TODAY', () => {
  it.fails('WANTED, NOT SO TODAY (O1565 (2); waits on the look sample): every set of an attack holds as many keys as its card names', () => {
    expect(owedOf(sets, cards, sheets).filter((o) => o.short > 0).map((o) => `${o.set}: ${o.short} short`)).toEqual([]);
  });

  it.fails('WANTED, NOT SO TODAY (O1565 (5); waits on the look sample): the keys of every tell were cut from one sheet', () => {
    expect(owedOf(sets, cards, sheets).filter((o) => o.kind === 'tell' && o.sheets.length > 1).map((o) => `${o.set}: ${o.sheets.join(', ')}`)).toEqual([]);
  });
});
