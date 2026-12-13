// Row O3488 (the keeper, Dec 12 and Dec 13, 2026): every line of the data's view of the sound triggers that the
// lock of a ring fires is keyed by the card of a fight, or by the star.
//
// THE LEAD'S WORD (cm252, Dec 12, 2026, 9:38 PM MT, as the sound owner's test tests/sound/ring-keys.test.ts holds
// it): "every ringLocked line is keyed by a cards name or the star. It stands red on the five lines of the Land 4
// entry family; the cure of the keys is the data builders".
//
// WHY A TEST OF THE VIEW BESIDE THE SOUND'S: the sound's test reads the pairing, which is what the sound's own
// maker makes (tests/sound/gen/pairing-gen.ts), with the view under it. This one reads the view alone
// (src/data/sound-triggers.json), so the data's half is held by itself and stays held when the pairing has caught
// up. The cards are counted as the sound's test counts them (its PICK R1): the card of every fight of the data
// that is no lord's, the word the rules send at the lock of a ring; a lord's lock has a trigger of its own.
//
// THE SECOND CLAUSE holds where the cards come from. The plan's map writes the members of a family's entry sound
// with the sound's own name first and the card in brackets ("<sound> (<card>, LA<n>)", game-plan/sound/coverage.tsv,
// the rows of kind member under the cue). The view keys one line to each such card, in the map's order.
//
// Every expected value is read from the plan's map and the made data; no card and no key is typed here.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SOUND_KEY_ANY, soundTriggers } from '../../src/data/index';
import { levelId } from '../../src/sim/contract/index';
import { data } from '../sim/integration/bed';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These read the made data and one
// file of the plan from the disk.
const READS_MADE_DATA_MS = 60_000;

const MAP = 'game-plan/sound/coverage.tsv';
/** The trigger of the lock of a ring, and the role of a fight whose lock the lords' trigger says. */
const LOCK = 'ringLocked';
const LORD = 'lord';

/** The card of every fight of the data that is no lord's. */
const CARDS: ReadonlySet<string> = new Set(data.tables.levels.flatMap((land) => land.levels.flatMap((row) => {
  const level = levelId({ land: land.number, level: row.level });
  return data.level(level).fights.flatMap((f) => ((f.row as { role?: string }).role === LORD ? [] : [f.card]));
})));

interface Keyed {
  cue: string;
  key: string;
}
/** Every line of the view fired by the lock of a ring, in the view's order. */
const LINES: Keyed[] = Object.entries(soundTriggers.cues)
  .flatMap(([cue, lines]) => lines.filter((line) => line.trigger === LOCK).map((line) => ({ cue, key: String(line.key) })));

/** A member the map writes with its sound first and its card in brackets. */
const SOUND_THEN_CARD = /^\S+ \((.+), LA\d+\)$/;
/** The cards of the members of a cue that the map writes so, in the map's order; none where it writes them otherwise. */
const cardsOfTheMap: ReadonlyMap<string, string[]> = (() => {
  const out = new Map<string, string[]>();
  for (const text of readFileSync(MAP, 'utf8').split('\n')) {
    const [thing, kind, , , , cue] = text.split('\t');
    const card = kind === 'member' && cue !== undefined ? SOUND_THEN_CARD.exec(thing ?? '') : null;
    if (card) out.set(cue!, [...(out.get(cue!) ?? []), card[1]!]);
  }
  return out;
})();

describe('the lines of the view of the sound triggers fired by the lock of a ring', () => {
  it('not idle: the data has cards, the view has such lines, and some are keyed by a card', () => {
    expect(CARDS.size).toBeGreaterThan(0);
    expect(LINES.length).toBeGreaterThan(0);
    expect(LINES.filter((line) => CARDS.has(line.key)).length).toBeGreaterThan(0);
  }, READS_MADE_DATA_MS);

  it('each is keyed by the card of a fight, or by the star: a line keyed otherwise is reached by no lock', () => {
    const unreached = LINES.filter((line) => line.key !== SOUND_KEY_ANY && !CARDS.has(line.key)).map((line) => `${line.cue}: ${LOCK} ${line.key}`);
    expect(unreached).toEqual([]);
  }, READS_MADE_DATA_MS);

  it('a family\'s entry sound holds one line for each card the map writes in its members\' brackets, in the map\'s order', () => {
    const families = [...new Set(LINES.map((line) => line.cue))].filter((cue) => cardsOfTheMap.has(cue));
    expect(families.length, 'not idle: the map writes such members for a cue fired by the lock of a ring').toBeGreaterThan(0);
    for (const cue of families) {
      const cards = cardsOfTheMap.get(cue)!;
      for (const card of cards) expect(CARDS.has(card), `${cue}: "${card}" is the card of a fight`).toBe(true);
      expect(LINES.filter((line) => line.cue === cue).map((line) => line.key), cue).toEqual(cards);
    }
  }, READS_MADE_DATA_MS);
});
