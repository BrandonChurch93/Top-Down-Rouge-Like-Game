// No tell of the data is one tick long (row O814 of work/OWED.md; the lead's ruling of Dec 5, 2026, 3:53 AM MT,
// as the mapper mailed it: "it closes when the data's builder names the test that holds the shortest tell of
// any attack (one line); if none holds it, that test is the data's").
//
// THE FINDING THE ROW NAMES (the rider and field's report, B BOX SWEPT): the way out's first travel does not ask
// the place the rider stands on at the asking, so a shape that begins to hurt on the very next tick and touches
// that place would hit him as he rides off it: "It needs a tell of one tick; no card has one that I know of".
// The data's scratch read of Dec 3 found none (the shortest tell of an attack 0.60 s, 36 ticks). This holds it:
// every time the data writes as a tell, on a card, in the kit, in a setting or in a view, lasts more than one
// tick as the game counts ticks (src/sim/contract/ticks.ts, LR86), so the day the plan writes a tell of one tick
// this goes red and the way out's line is read again.
//
// No name of a card and no number of the game is typed here. A time is a tell by where the data keeps it: the
// one tell number of an attack card, a time in seconds of a card's field of the plan's own name for the warning,
// a setting or a view's number whose name says so and ends in `_s`.
import { describe, expect, it } from 'vitest';
import attackCardsJson from '../../src/data/attack-cards.json';
import enemyCardsJson from '../../src/data/enemy-cards.json';
import kitCardsJson from '../../src/data/kit-cards.json';
import settingsJson from '../../src/data/settings.json';
import viewsJson from '../../src/data/views.json';
import { ticksAtRate } from '../../src/sim/contract/ticks';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. This reads carried files.
const READS_CARRIED_FILES_MS = 60_000;

/** "One tick long": this many ticks or fewer. A count of ticks, the row's own word, not a number of the game. */
const ONE_TICK = 1;
/** The plan's name of the field that holds a card's warning, as the cards of the data carry it. */
const TELL_FIELD = 'Tell';
/** The unit of a time among a field's measures. */
const SECONDS = 's';
/** A name says it is a tell's time: the word, and the ending of a time in seconds. */
const SAYS_TELL = /tell/i;
const ENDS_IN_SECONDS = /_s$/;
/** The view's own mark of a row that is no attack: it needs no time from rest (the plan's cell is no number). */
const NEED_FROM_REST = 'needFromRest_s';

interface Field { measures?: { unit: string; value: number }[]; named?: Record<string, number> }
interface Card { heading?: string; code?: string; fields: Record<string, Field | undefined> }
interface Row { where: string; seconds: number }

const settings = settingsJson as unknown as Record<string, { kind?: string; value?: unknown }>;
const hz = settings['sim_step_hz']!.value as number;

/** The times of a card's warning field: every measure in seconds, and every named time. */
function tellsOfField(where: string, field: Field | undefined): Row[] {
  if (field === undefined) return [];
  const rows: Row[] = [];
  (field.measures ?? []).forEach((m, i) => {
    if (m.unit === SECONDS) rows.push({ where: `${where}, ${TELL_FIELD}, measure ${i + 1}`, seconds: m.value });
  });
  for (const [name, value] of Object.entries(field.named ?? {})) {
    if (ENDS_IN_SECONDS.test(name) && typeof value === 'number') rows.push({ where: `${where}, ${TELL_FIELD}, ${name}`, seconds: value });
  }
  return rows;
}

/** Every number of a tree whose name says it is a tell's time, but in a row the tree itself marks as no attack. */
function tellsOfTree(where: string, tree: unknown): Row[] {
  const rows: Row[] = [];
  const walk = (node: unknown, path: string): void => {
    if (node === null || typeof node !== 'object') return;
    const own = node as Record<string, unknown>;
    const noAttack = NEED_FROM_REST in own && own[NEED_FROM_REST] === null;
    for (const [key, value] of Object.entries(own)) {
      if (typeof value === 'number') {
        if (!noAttack && SAYS_TELL.test(key) && ENDS_IN_SECONDS.test(key)) rows.push({ where: `${path}.${key}`, seconds: value });
      } else walk(value, `${path}.${key}`);
    }
  };
  walk(tree, where);
  return rows;
}

/** The rows that last one tick or fewer at a step rate, each said with its time and its ticks. */
function oneTickLong(rows: readonly Row[], rate: number): string[] {
  return rows.filter((r) => ticksAtRate(r.seconds, rate) <= ONE_TICK).map((r) => `${r.where}: ${r.seconds} s is ${ticksAtRate(r.seconds, rate)} tick(s) at ${rate} Hz`);
}

const shortest = (rows: readonly Row[]): Row => rows.reduce((a, b) => (b.seconds < a.seconds ? b : a));

const attackCards = (attackCardsJson as unknown as { cards: { card: string; set: string; tell_s?: number }[] }).cards;
const enemyCards = (enemyCardsJson as unknown as { cards: Card[] }).cards;
const kitCards = (kitCardsJson as unknown as { cards: Record<string, Card> }).cards;

const sets: Record<string, Row[]> = {
  'the one tell number of an attack card': attackCards.flatMap((c) => (typeof c.tell_s === 'number' ? [{ where: `attack-cards.json, ${c.set}, ${c.card}`, seconds: c.tell_s }] : [])),
  'the times of a card\'s warning field': enemyCards.flatMap((c) => tellsOfField(`enemy-cards.json, ${c.heading}`, c.fields[TELL_FIELD])),
  'the times of a kit card\'s warning field': Object.entries(kitCards).flatMap(([code, c]) => tellsOfField(`kit-cards.json, ${code}`, c.fields[TELL_FIELD])),
  'the settings named as a tell\'s time': Object.entries(settings).flatMap(([name, s]) => (SAYS_TELL.test(name) && ENDS_IN_SECONDS.test(name) && s.kind === 'number' && typeof s.value === 'number' ? [{ where: `settings.json, ${name}`, seconds: s.value }] : [])),
  'the numbers of the views named as a tell\'s time': tellsOfTree('views.json', viewsJson),
};

describe('the shortest tell of the data', () => {
  it('the step rate is the plan\'s, and one tick is what the game counts: a time of a thousandth more than a tick is two', () => {
    expect(Number.isInteger(hz) && hz > 0).toBe(true);
    const tickMs = Math.floor(1000 / hz);
    expect(ticksAtRate(tickMs / 1000, hz)).toBe(ONE_TICK);
    expect(ticksAtRate((tickMs + 1) / 1000, hz)).toBe(ONE_TICK + 1);
  }, READS_CARRIED_FILES_MS);

  for (const [name, rows] of Object.entries(sets)) {
    it(`${name}: there are some, and none lasts one tick or fewer`, () => {
      expect(rows.length).toBeGreaterThan(0);
      expect(oneTickLong(rows, hz)).toEqual([]);
      const least = shortest(rows);
      console.log(`SHORTEST TELL, ${name}: ${rows.length} times; the shortest ${least.seconds} s = ${ticksAtRate(least.seconds, hz)} ticks (${least.where})`);
    }, READS_CARRIED_FILES_MS);
  }

  it('every attack card with a tell number of its own warns for more than one tick, set by set, and every set has such a card', () => {
    const bySet = new Map<string, Row[]>();
    for (const c of attackCards) {
      if (typeof c.tell_s !== 'number') continue;
      bySet.set(c.set, [...(bySet.get(c.set) ?? []), { where: c.card, seconds: c.tell_s }]);
    }
    expect([...bySet.keys()].sort()).toEqual([...new Set(attackCards.map((c) => c.set))].sort());
    for (const [set, rows] of bySet) {
      const least = shortest(rows);
      expect(ticksAtRate(least.seconds, hz), `${set}: ${least.where}`).toBeGreaterThan(ONE_TICK);
      console.log(`SHORTEST TELL of the attack cards, ${set}: ${rows.length} cards; ${least.seconds} s = ${ticksAtRate(least.seconds, hz)} ticks (${least.where})`);
    }
  }, READS_CARRIED_FILES_MS);

  it('a tell of one tick is named where it stands: on a card, in a field, in a setting, in a view; and a row the view marks as no attack is not read', () => {
    const tick = Math.floor(1000 / hz) / 1000;
    // A card's own tell number of one tick, and of no time at all.
    expect(oneTickLong([{ where: 'a card', seconds: tick }], hz)).toEqual([`a card: ${tick} s is 1 tick(s) at ${hz} Hz`]);
    expect(oneTickLong([{ where: 'a card', seconds: 0 }], hz)).toEqual([`a card: 0 s is 0 tick(s) at ${hz} Hz`]);
    expect(oneTickLong([{ where: 'a card', seconds: tick + 0.001 }], hz)).toEqual([]);
    // A field: its measures in seconds and its named times are read, a length is not.
    const first = enemyCards.find((c) => (c.fields[TELL_FIELD]?.measures ?? []).some((m) => m.unit === SECONDS))!;
    const field = first.fields[TELL_FIELD]!;
    const made: Field = { measures: [...field.measures!, { unit: SECONDS, value: tick }, { unit: 'L', value: tick }], named: { made_s: tick, made_L: tick } };
    const found = oneTickLong(tellsOfField('made', made), hz);
    expect(found).toEqual([
      `made, ${TELL_FIELD}, measure ${field.measures!.length + 1}: ${tick} s is 1 tick(s) at ${hz} Hz`,
      `made, ${TELL_FIELD}, made_s: ${tick} s is 1 tick(s) at ${hz} Hz`,
    ]);
    // A view: a number named as a tell's time is read at any depth; one of a row marked as no attack is not.
    expect(oneTickLong(tellsOfTree('made', { a: { b: [{ slowTell_s: tick, tell_L: tick, hold_s: tick }] } }), hz)).toEqual([`made.a.b.0.slowTell_s: ${tick} s is 1 tick(s) at ${hz} Hz`]);
    expect(tellsOfTree('made', { row: { tell_s: 0, [NEED_FROM_REST]: null } })).toEqual([]);
    expect(tellsOfTree('made', { row: { tell_s: 0, [NEED_FROM_REST]: tick } }).length).toBe(1);
  }, READS_CARRIED_FILES_MS);
});
