// WHICH ELITE'S BAND IS HIS COOLDOWN'S ALONE: THE HAND'S TYPED NAME HELD TO THE PLAN'S OWN SENTENCE IN THE DATA
// (a side line of the keeper's row O2704, found by the data's builder: "elites/play.ts l.1792 (one)" typed
// name; the keeper: "where a file is another's (the elites' `play.ts`) its line stays in this row until its
// owner asks a row of his own").
// src/sim/enemies/elites/play.ts types one name, `ON_COOLDOWN`, for "Retreats along `RitualBand` 2.60 to
// 4.40 L when both moves are on cooldown" (game-plan/ENEMIES-elites.md l.67); the other banded elites' Class
// words say "Holds ..." (l.133, l.265, l.331, l.465). The data's view of an elite's body
// (views.eliteBodies) gives the band's two numbers and no word of when it is kept, so the hand cannot read
// it by name yet: asked of the data's builder, not waited on. Until then this file holds the typed name to
// the sentence: tests/sim/enemies/elites/bands.test.ts holds the one elite by a name typed in the test.
// SINCE THE SWAP (./band-when-by-data.test.ts): the hand types no name; it asks the data's word `bandWhen`
// (the hand's reads.ts, `eliteBandOnCooldown`). What this file holds stands as it was: the hand acts as the
// plan's Class words say.
//
// WHAT IS HELD, with no elite's name typed here: of every elite the data gives a band, the plan's Class
// words (the data's enemy card, in the plan's own words) either keep the band on cooldown alone or do not,
// and the hand acts so: with every move ready and no card let to start (the land's WarningBudget full) and
// the rider inside the band, the cooldown's elite is the module's to move ('free'), each other holds his
// band ('busy').
// A HOLD, NOT A RED: as built the hand agrees with the plan. That each side fails for its own reason was
// measured with the typed list changed in my checkout for one run, committed nowhere and put back (the
// report, ELITES 73).
// No test of this file is about the view: the hand's own bed lays none. No number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { enemyCards } from '../../../../src/data/index';
import { eliteBand, eliteCards } from '../../../../src/sim/enemies/elites/index';
import { makeBed } from '../driver';
import { atWindowItself, half, makeEliteBed } from './bed';

/**
 * The time limit of every test of this file that names none beside its own title, in the machine's
 * milliseconds: a named number of its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: none stands on
 * vitest's own; the keeper's row O3634). No test of this file rides the real loop. No number of the game.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const probe = atWindowItself(makeBed());
const names = [...new Set(eliteCards((s) => probe.ctx.ticks(s), probe.data.stepHz).map((c) => c.elite))];
/** The elites the data gives a band: none typed. */
const BANDED = names.filter((name) => eliteBand(name) !== null);
/** The plan's file of the elites, and the field of a section that names the band. */
const FILE = 'game-plan/ENEMIES-elites.md';
const FIELD = 'Class words';
/** Counts of the test: none of a thing, one of it. No number of the game. */
const NONE = 0;
const ONE = 1;
/** The plan's words of a band kept on cooldown alone (l.67: "when both moves are on cooldown"). */
const ON_COOLDOWN = 'on cooldown';

/** An elite's Class words as the data holds them, in the plan's own words. */
function classWords(name: string): string {
  const held = enemyCards.filter((c) => c.file === FILE && c.heading.includes(name) && c.fields[FIELD] !== undefined);
  expect(held, `one section of the plan names ${name}'s ${FIELD}`).toHaveLength(ONE);
  return held[0]!.fields[FIELD]!.raw;
}

/**
 * Whether an elite's Class words keep his band on cooldown alone. The whole field is read, not one sentence
 * of it: one of the five names her band by its numbers alone and not by `RitualBand` ("Holds 2.80 to 4.60 L
 * range while staying near her planted standard", l.265).
 */
function onCooldownByThePlan(name: string): boolean {
  return classWords(name).includes(ON_COOLDOWN);
}

/** What the hand says of the body on one tick: every move ready, no card let to start, the rider inside the band. */
function saysInBand(name: string): string | null {
  const b = eliteBand(name)!;
  const bed = makeEliteBed(name);
  bed.rider(-half(b.from + b.to), NONE);
  bed.may = false;
  bed.step();
  expect(bed.bag().card, `${name} begins no card`).toBe(-ONE);
  return bed.says;
}

describe('which elite\'s band is his cooldown\'s alone, by the plan\'s sentence in the data (ENEMIES-elites.md l.67, l.133, l.265, l.331, l.465; a side line of the keeper\'s row O2704)', () => {
  it('the data gives more than one elite a band, and the plan keeps the band on cooldown alone for some and not for all', () => {
    expect(BANDED.length).toBeGreaterThan(ONE);
    const on = BANDED.filter(onCooldownByThePlan);
    expect(on.length).toBeGreaterThan(NONE);
    expect(on.length).toBeLessThan(BANDED.length);
  });

  it.each(BANDED)('%s: with every move ready and none let to start, inside his band, the hand acts as his Class words say', (name) => {
    expect(saysInBand(name), `${name}: "${classWords(name)}"`).toBe(onCooldownByThePlan(name) ? 'free' : 'busy');
  });
});
