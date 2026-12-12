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
const ROW = 'O1565 (2)';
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

interface Owes { set: string; card: string; kind: Kind; cardNames: number | null; holds: number; short: number }
interface Record_ { row: string; plan: string; part: string; said: string; sets: Owes[]; short: Record<string, number>; shortInAll: number }
/** Every set of an attack in his look, with what its card names and what it holds, in the part's order. */
function owedOf(sets: Record<string, string[]>, cards: Map<string, string>): Owes[] {
  const out: Owes[] = [];
  for (const [set, keys] of Object.entries(sets)) {
    const m = new RegExp(`^p\\d+-(v\\d+)-(${KINDS.join('|')})$`).exec(set);
    if (m === null) continue;
    const card = m[1]!, kind = m[2] as Kind;
    const line = cards.get(card);
    if (line === undefined) throw new Error(`the plan holds no card ${card} of ${LORD} with a line of keys`);
    const cardNames = named(line, kind);
    out.push({ set, card, kind, cardNames, holds: keys.length, short: cardNames === null ? 0 : cardNames - keys.length });
  }
  return out;
}
/** The record as this file reads the plan and the part today. */
function recordOf(sets: Record<string, string[]>, cards: Map<string, string>): Record_ {
  const owed = owedOf(sets, cards);
  const short: Record<string, number> = {};
  for (const kind of KINDS) short[kind] = owed.filter((o) => o.kind === kind).reduce((n, o) => n + Math.max(o.short, 0), 0);
  return {
    row: ROW, plan: PLAN, part: `${AT}/part.json`,
    said: 'made by tests/world/rider/vane-keys-owed.test.ts from the plan\'s lines `Keys` and the part\'s sets; `cardNames` null: the card names no count of that kind; `short`: keys the card names more than the part holds',
    sets: owed, short, shortInAll: Object.values(short).reduce((n, x) => n + x, 0),
  };
}

const part = JSON.parse(read(`${AT}/part.json`)) as { looks: { sets: Record<string, string[]> }[] };
const sets = part.looks[0]!.sets;
const cards = cardsOf(read(PLAN));

describe('Castellan Vane, the keys his cards name and his part does not hold: counted from the plan and the part', () => {
  it('finds a line of keys for every card a set of an attack is named after, and every count it reads is a word it knows', () => {
    const owed = owedOf(sets, cards);
    expect(owed.length).toBeGreaterThan(0);
    for (const o of owed) expect(cards.has(o.card), o.set).toBe(true);
    for (const kind of ['tell', 'rec'] as const) for (const o of owed.filter((x) => x.kind === kind)) expect(o.cardNames, o.set).not.toBeNull();
  });

  it('holds in no set more keys than its card names: the tells were brought to the plan\'s count and no further (the lead, Dec 5, 2026, 8:18 AM MT)', () => {
    expect(owedOf(sets, cards).filter((o) => o.cardNames !== null && o.short < 0).map((o) => o.set)).toEqual([]);
  });

  it('is not blind: a key taken out of a set is one key more short, and a set of a card the plan does not hold is refused', () => {
    const fewer = structuredClone(sets);
    const first = owedOf(sets, cards).find((o) => o.cardNames !== null && o.holds > 0)!;
    fewer[first.set]!.pop();
    expect(recordOf(fewer, cards).shortInAll).toBe(recordOf(sets, cards).shortInAll + 1);
    expect(() => owedOf({ 'p1-v0-tell': [] }, cards)).toThrow();
  });

  it('the record keys-owed.json says, set by set, what the card names, what the part holds and what is short, as this file reads them today', () => {
    const now = recordOf(sets, cards);
    if (process.env.VANE_KEYS_OWED === 'write') writeFileSync(join(ROOT, RECORD), `${JSON.stringify(now, null, 1)}\n`);
    expect(existsSync(join(ROOT, RECORD)), RECORD).toBe(true);
    expect(JSON.parse(read(RECORD))).toEqual(now);
  });
});

describe('Castellan Vane, the keys his cards name: WANTED, NOT SO TODAY', () => {
  it.fails('WANTED, NOT SO TODAY (O1565 (2); waits on the look sample): every set of an attack holds as many keys as its card names', () => {
    expect(owedOf(sets, cards).filter((o) => o.short > 0).map((o) => `${o.set}: ${o.short} short`)).toEqual([]);
  });
});
