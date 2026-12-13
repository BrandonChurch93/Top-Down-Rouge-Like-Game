// WHEN A NAMED ELITE KEEPS HIS BAND IS THE DATA'S WORD, NOT A NAME TYPED IN THE HAND (game-plan/ENEMIES-elites.md
// l.67: "Retreats along `RitualBand` 2.60 to 4.40 L when both moves are on cooldown"; l.133, l.265, l.331, l.465
// "Holds" a band and name no when). The hand held the one elite of l.67 by his name in a list of its own
// (src/sim/enemies/elites/play.ts, `ON_COOLDOWN`); the data's builder made the word a key of the view of the
// named elites' bodies (`eliteBodyWord(elite, 'bandWhen')` of src/data/index, his head 258ee611; held on the
// plan's line by tests/data/elite-bodies.test.ts). Held here from the hand's side: the hand asks the view, and
// it is the word that decides. The view's word is turned for this file alone (a mock of the one function, every
// other read the data's own): the elites whose band the plan gives no when are handed the word, and the one the
// plan gives it to has none. Not a test of the closer view: the bed is at the window itself, a view of 1 by name
// (./bed.ts `makeEliteBed`, WINDOW_ITSELF). No number and no name of the game is typed here.
import { describe, expect, it, vi } from 'vitest';

const turned = vi.hoisted(() => ({ key: 'bandWhen', words: new Map<string, string | null>() }));

vi.mock('../../../../src/data/index', async (original) => {
  const real = await original<typeof import('../../../../src/data/index')>();
  return {
    ...real,
    eliteBodyWord: vi.fn((elite: string, name: string): string | null => (name === turned.key && turned.words.has(elite) ? turned.words.get(elite)! : real.eliteBodyWord(elite, name))),
  };
});

import { eliteBodyWord, views } from '../../../../src/data/index';
import { eliteBand, eliteBandOnCooldown } from '../../../../src/sim/enemies/elites/index';
import { half, makeEliteBed } from './bed';
import type { EliteBed } from './bed';

/** A test of a bed of one body and a few steps: no real loop is ridden (the lead's rule of the named limits). */
const BED_MS = 60_000;
const asked = vi.mocked(eliteBodyWord);

/** The named elites whose body holds a band, in the view's order, each with the plan's own word of when (null: a band he "Holds"). */
const BANDED = views.eliteBodies.order.filter((name) => eliteBand(name) !== null);
const words = views.eliteBodies.elites as Record<string, { words: Record<string, string | undefined> } | undefined>;
const planned = new Map<string, string | null>(BANDED.map((name) => [name, words[name]?.words[turned.key] ?? null]));
/** The elites the plan gives the word to, and those whose band it gives no when. */
const TIMED = BANDED.filter((name) => planned.get(name) !== null);
const HELD = BANDED.filter((name) => planned.get(name) === null);
/** The word itself, as the plan's line has it. */
const WORD = planned.get(TIMED[0]!)!;
// Turned before the hand reads any body: the word goes to every elite the plan gives none, and leaves the others.
for (const name of HELD) turned.words.set(name, WORD);
for (const name of TIMED) turned.words.set(name, null);

/** A bed whose elite stands at the origin with every cooldown over and no card let begin (the land's WarningBudget is full), the rider in the middle of his band. */
const ready = (name: string): EliteBed => {
  const b = eliteBand(name)!;
  const bed = makeEliteBed(name);
  bed.rider(-half(b.from + b.to), 0);
  bed.may = false;
  return bed;
};

describe('when a named elite keeps his band is the word of the data\'s view (ENEMIES-elites.md l.67)', () => {
  it('the view gives the word to one banded elite at least and none to another, so there is a word to turn', () => {
    expect(BANDED.length).toBeGreaterThan(0);
    expect(TIMED.length).toBeGreaterThan(0);
    expect(HELD.length).toBeGreaterThan(0);
    expect(views.eliteBodies.wordNames as string[]).toContain(turned.key);
    expect(typeof WORD).toBe('string');
  }, BED_MS);

  it('the hand asks the view the word by its key, for every banded elite it keeps between his cards', () => {
    for (const name of BANDED) {
      asked.mockClear();
      const bed = ready(name);
      bed.step();
      expect(bed.bag().card, `${name} lays no card`).toBe(-1);
      expect(asked.mock.calls, name).toContainEqual([name, turned.key]);
    }
  }, BED_MS);

  it('the word decides: handed the word, an elite whose band the plan gives no when is the module\'s in his band with a move ready that cannot start', () => {
    for (const name of HELD) {
      const bed = ready(name);
      bed.step();
      expect(bed.bag().card, `${name} lays no card`).toBe(-1);
      expect(bed.says, `${name}: the band is his cooldown's alone by the word`).toBe('free');
      expect(bed.e.pos, `${name} is not moved by the hand`).toEqual({ x: 0, y: 0 });
    }
  }, BED_MS);

  it('the word decides: with no word, the elite the plan gives it to stands in his band as the others do, a move ready or not', () => {
    for (const name of TIMED) {
      const bed = ready(name);
      bed.step();
      expect(bed.bag().card, `${name} lays no card`).toBe(-1);
      expect(bed.says, `${name}: the band is his at all times with no word`).toBe('busy');
      expect(bed.e.pos, `${name} stands`).toEqual({ x: 0, y: 0 });
    }
  }, BED_MS);

  // Written with the cure, not red before it: the read it holds was made by the cure.
  it('a when of the view that the hand does not know is no band kept at all times: the read throws and names the word and the elite', () => {
    const name = HELD[0]!;
    const was = turned.words.get(name)!;
    const unknown = `${WORD}, and not that`;
    turned.words.set(name, unknown);
    try {
      expect(() => eliteBandOnCooldown(name)).toThrow(unknown);
      expect(() => eliteBandOnCooldown(name)).toThrow(name);
    } finally {
      turned.words.set(name, was);
    }
    expect(eliteBandOnCooldown(name)).toBe(true);
    for (const other of TIMED) expect(eliteBandOnCooldown(other), other).toBe(false);
  }, BED_MS);
});
