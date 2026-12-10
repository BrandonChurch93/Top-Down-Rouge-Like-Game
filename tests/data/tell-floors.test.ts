// THE FLOORS OF A TELL ARE VALUES OF THE DATA UNDER THE PLAN'S OWN NAMES, AND EVERY TELL OF THE DATA HOLDS ITS FLOOR.
//
// THE PLAN: game-plan/ENEMIES-behaviours.md, the paragraph on the same tell in every land: "`TellFloor` is at
// least ... s regular and ... s elite; `HeavyTellFloor` is at least ... s for this file's Heavy-class hazards.
// Boss and lord cards own their own floors." The elites' file says the two again ("Every damaging elite tell
// stays at or above `TellFloor` ... s elite and `HeavyTellFloor` ... s for Heavy strikes"), and the rosters
// write the heavy one beside a tell. No name of the data held either, and no file of the game or its tests
// named them: a line of the overrides could set a tell under its floor and nothing would say so.
//
// WHAT IS ASKED:
//   1. `TellFloor` is one value of the prose with two numbers in the order of the plan's words (a regular's,
//      an elite's), `HeavyTellFloor` one with one number, each read from the one line the record names;
//   2. wherever a file of the plan writes one of the two names with a number, the number is the data's (for
//      `TellFloor` the number of the word that follows it, "regular" or "elite");
//   3. every card of the data's views of the attacks that holds a tell (`tell_s`) holds its floor: an elite's
//      card the elite's (a card of the elites' file, or one of the behaviours' file headed "..., elite ..."),
//      every other the regular's, and a card whose strike is of the class Heavy the heavy one as well. Bosses
//      and lords are not asked: their cards own their floors.
// No number of the game is typed here; the two names are the plan's own, in its code marks.
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { proseNumber, proseNumbers, views } from '../../src/data/index';
import type { ProseValueName } from '../../src/data/index';
import viewsProvenance from '../../src/data/provenance/views.json';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test that reads carried files names its own time limit.
const READS_THE_PLAN_MS = 60_000;

const FLOOR = 'TellFloor';
const HEAVY_FLOOR = 'HeavyTellFloor';
const PLAN = 'game-plan/ENEMIES-behaviours.md';
const WHERE = 'pipeline/views.where.tsv';
/** The words the plan writes after a number of `TellFloor`, in the order of its sentence. */
const KINDS = ['regular', 'elite'] as const;
/** The class of a strike the heavy floor is of ("Heavy-class hazards", "Heavy strikes"). */
const HEAVY = HEAVY_FLOOR.slice(0, HEAVY_FLOOR.length - FLOOR.length);
/** The views of the attacks. The first is the elites' own: its cards' one file is the elites' file. */
const ELITES = 'eliteAttacks';
const OTHERS = ['behaviourAttacks', 'enemyAttacks', 'inheritedAttacks', 'landRuleAttacks'] as const;
/** The words of a heading of the behaviours' file that say the card is an elite's form of a behaviour. */
const ELITE_FORM = /, elite /;

interface Card { file: string; heading: string; numbers: Record<string, number>; strikeClass: string | null }
const prose = views.prose as unknown as Record<string, { raw: string; unit: string; value?: number; values?: number[] } | undefined>;
const prov = (viewsProvenance as unknown as { prose: { values: Record<string, { file: string; line: number; words: string; how: string } | undefined> } }).prose.values;
const cardsOf = (view: string): Card[] => Object.values((views as unknown as Record<string, { cards: Record<string, Card> }>)[view]!.cards);
const root = new URL('../../', import.meta.url);
const linesOf = (file: string): string[] => readFileSync(new URL(file, root), 'utf8').split('\n');
const NUM = '(\\d+(?:\\.\\d+)?)';

describe('the floors of a tell', () => {
  it('are two values of the prose under the plan\'s own names, read from one line of the behaviours\' file', () => {
    for (const name of [FLOOR, HEAVY_FLOOR]) {
      const at = prov[name];
      expect(prose[name], `${name}: no value of the prose has this name`).toBeDefined();
      expect(at, `${name}: no record of where it was read`).toBeDefined();
      expect(at!.file, name).toBe(PLAN);
      expect(at!.how, name).toContain(WHERE);
      expect(linesOf(at!.file)[at!.line - 1]!.includes(at!.words), `${name}: ${at!.file} l.${at!.line} holds the kept words`).toBe(true);
      expect(prose[name]!.unit, name).toBe('s');
    }
    expect(prov[FLOOR]!.line).toBe(prov[HEAVY_FLOOR]!.line);
    const line = linesOf(PLAN)[prov[FLOOR]!.line - 1]!;
    // this file's own reading of the line: the name in code marks, then a number before each word of a kind
    const two = new RegExp('`' + FLOOR + '` is at least ' + KINDS.map((k) => `${NUM} s ${k}`).join(' and ')).exec(line);
    expect(two, `${PLAN} l.${prov[FLOOR]!.line}`).not.toBeNull();
    expect(prose[FLOOR]!.values).toEqual(KINDS.map((_, i) => Number(two![i + 1])));
    expect(prose[FLOOR]!.value).toBeUndefined();
    expect(proseNumbers(FLOOR as ProseValueName)).toEqual(prose[FLOOR]!.values);
    const one = new RegExp('`' + HEAVY_FLOOR + '` is at least ' + NUM + ' s ').exec(line);
    expect(one, `${PLAN} l.${prov[HEAVY_FLOOR]!.line}`).not.toBeNull();
    expect(prose[HEAVY_FLOOR]!.value).toBe(Number(one![1]));
    expect(proseNumber(HEAVY_FLOOR as ProseValueName)).toBe(Number(one![1]));
    // a floor is a time, an elite's is no lower than a regular's, the heavy one no lower than an elite's
    const [regular, elite] = prose[FLOOR]!.values!;
    expect(regular!).toBeGreaterThan(0);
    expect(elite!).toBeGreaterThanOrEqual(regular!);
    expect(prose[HEAVY_FLOOR]!.value!).toBeGreaterThanOrEqual(elite!);
  }, READS_THE_PLAN_MS);

  it('are the numbers the plan writes wherever it writes a name with a number', () => {
    const files = readdirSync(new URL('game-plan/', root)).filter((f) => f.endsWith('.md')).map((f) => `game-plan/${f}`);
    expect(files).toContain(PLAN);
    const seen = { [FLOOR]: 0, [HEAVY_FLOOR]: 0 };
    for (const file of files) linesOf(file).forEach((line, i) => {
      const at = `${file} l.${i + 1}`;
      for (const m of line.matchAll(new RegExp('`' + HEAVY_FLOOR + '` (?:is at least )?' + NUM + ' s', 'g'))) { seen[HEAVY_FLOOR]++; expect(Number(m[1]), at).toBe(prose[HEAVY_FLOOR]?.value); }
      for (const m of line.matchAll(new RegExp('`' + FLOOR + '` ' + NUM + ' s (\\w+)', 'g'))) {
        const kind = KINDS.indexOf(m[2] as typeof KINDS[number]);
        expect(kind, `${at}: the word after the number is of a kind`).toBeGreaterThanOrEqual(0);
        seen[FLOOR]++; expect(Number(m[1]), at).toBe(prose[FLOOR]?.values?.[kind]);
      }
    });
    // each is written again outside its own sentence
    expect(seen[FLOOR]).toBeGreaterThan(0);
    expect(seen[HEAVY_FLOOR]).toBeGreaterThan(1);
  }, READS_THE_PLAN_MS);

  it('are held by every tell of the data\'s cards of the attacks', () => {
    const [regular, elite] = prose[FLOOR]?.values ?? [];
    const heavy = prose[HEAVY_FLOOR]?.value;
    expect(regular).toBeDefined(); expect(elite).toBeDefined(); expect(heavy).toBeDefined();
    const elitesFiles = [...new Set(cardsOf(ELITES).map((c) => c.file))];
    expect(elitesFiles).toHaveLength(1);
    expect(elitesFiles[0]).not.toBe(PLAN);
    const asked = { regular: 0, elite: 0, eliteForm: 0, heavy: 0 };
    const hold = (card: Card): void => {
      const tell = card.numbers['tell_s'];
      if (tell === undefined) return;
      expect([PLAN, elitesFiles[0]], card.heading).toContain(card.file);
      const form = card.file === PLAN && ELITE_FORM.test(card.heading), isElite = card.file === elitesFiles[0] || form;
      const floor = isElite ? elite! : regular!;
      asked[isElite ? 'elite' : 'regular']++;
      if (form) asked.eliteForm++;
      expect(tell, `${card.file}, "${card.heading}": a tell of ${tell} s under the floor of ${floor} s`).toBeGreaterThanOrEqual(floor);
      if (card.strikeClass !== HEAVY) return;
      asked.heavy++;
      expect(tell, `${card.file}, "${card.heading}": a ${HEAVY} strike's tell of ${tell} s under the floor of ${heavy} s`).toBeGreaterThanOrEqual(heavy!);
    };
    for (const view of [ELITES, ...OTHERS]) for (const card of cardsOf(view)) hold(card);
    // every kind was asked of a card
    expect(asked.regular).toBeGreaterThan(0);
    expect(asked.elite).toBeGreaterThan(asked.eliteForm);
    expect(asked.eliteForm).toBeGreaterThan(0);
    expect(asked.heavy).toBeGreaterThan(0);
  }, READS_THE_PLAN_MS);
});
