// THE SHIELD SHOVE'S CAP IS READ BY THE DATA'S THREE NAMED MEASURES (the stand-in of src/sim/enemies/plan.ts
// `shoveCap` taken out: named NOT DONE in my records since Dec 10, 2026, "plan.ts `shoveCap` a stand-in until
// the pipeline's c13dbf19 is on main"). game-plan/ENEMIES-behaviours.md l.167, the card's When: "one active,
// with a second allowed from LA6 onward only on a different rider approach angle."
//
// BEFORE: the data named no measure of that sentence, so `shoveCap` read the three at their places in the
// card's own words (a PICK of mine, with a list of order words, ORDER_WORDS, kept for it alone). The data's
// builder has since named them in the hands' view behaviourAttacks: `cap`, `capLater`, `capLaterFromLand`
// (c13dbf19, an ancestor of main 567ee9a4), as the PICK said it would be undone.
//
// One clause, one test:
//  (1) THE BASIS, green before the swap and after: the data names the three for the card, and each is what
//      the card's own sentence says (so nothing of the game moves by the swap);
//  (2) the rule answers the data's named measures: with the three names of the data set to other counts
//      (each to its neighbour's, in memory and for this clause alone), `shoveCap` answers those counts;
//  (3) the code of plan.ts asks the three names and holds neither the sentence's words nor a list of words,
//      and reads.ts keeps no ORDER_WORDS.
// RED WITHOUT THE SWAP: (2) and (3).
// No number of the game is typed: the counts are the data's, the words the card's.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { behaviourAttackNumber, views } from '../../../src/data/index';
import type { BehaviourAttackCard, BehaviourAttackMeasure } from '../../../src/data/index';
import { SHOVE_CARD, shoveCap } from '../../../src/sim/enemies/plan';
import { cardOf } from './driver';

/** A test that reads the data and rides nothing: its own limit, by name (the lead's rule of the limits). */
const READ_LIMIT_MS = 60_000;
const CARD = SHOVE_CARD as BehaviourAttackCard;
const NAMES = { cap: 'cap', later: 'capLater', fromLand: 'capLaterFromLand' } as const satisfies Record<string, BehaviourAttackMeasure>;
/** The count words and the order words of the plan's sentences, each at the place of its count: a reading aid, no number of the game. */
const COUNTS = ['zero', 'one', 'two', 'three'];
const ORDERS = ['zeroth', 'first', 'second', 'third'];
const SENTENCE = /(\w+) active, with a (\w+) allowed from LA(\d+) onward only on a different rider approach angle/;

describe('the Shield Shove\'s cap is the data\'s three named measures (ENEMIES-behaviours.md l.167)', () => {
  it('(1) the basis: the data names cap, capLater and capLaterFromLand for the card, each as the card\'s own sentence says, and the rule answers them', { timeout: READ_LIMIT_MS }, () => {
    const m = SENTENCE.exec(cardOf('Shield Shove').fields['When']!.raw);
    expect(m, 'the card\'s When holds the sentence').not.toBe(null);
    expect(COUNTS[behaviourAttackNumber(CARD, NAMES.cap)]).toBe(m![1]);
    expect(ORDERS[behaviourAttackNumber(CARD, NAMES.later)]).toBe(m![2]);
    expect(String(behaviourAttackNumber(CARD, NAMES.fromLand))).toBe(m![3]);
    expect(shoveCap()).toEqual({
      cap: behaviourAttackNumber(CARD, NAMES.cap),
      later: behaviourAttackNumber(CARD, NAMES.later),
      fromLand: behaviourAttackNumber(CARD, NAMES.fromLand),
    });
  });

  it('(2) the rule answers the data\'s names: with each of the three set to its neighbour\'s count, shoveCap answers those', { timeout: READ_LIMIT_MS }, () => {
    const numbers = views.behaviourAttacks.cards[CARD].numbers;
    const was = { cap: numbers[NAMES.cap], later: numbers[NAMES.later], fromLand: numbers[NAMES.fromLand] };
    expect(new Set([was.cap, was.later, was.fromLand]).size, 'the three differ, so a turn of them shows').toBe(Object.keys(NAMES).length);
    try {
      numbers[NAMES.cap] = was.later;
      numbers[NAMES.later] = was.fromLand;
      numbers[NAMES.fromLand] = was.cap;
      expect(shoveCap()).toEqual({ cap: was.later, later: was.fromLand, fromLand: was.cap });
    } finally {
      numbers[NAMES.cap] = was.cap;
      numbers[NAMES.later] = was.later;
      numbers[NAMES.fromLand] = was.fromLand;
    }
    expect(shoveCap()).toEqual({ cap: was.cap, later: was.later, fromLand: was.fromLand });
  });

  it('(3) the code of plan.ts asks the three names and holds neither the sentence\'s words nor a list of words; reads.ts keeps no ORDER_WORDS', { timeout: READ_LIMIT_MS }, () => {
    const codeOf = (file: string): string => {
      const text = readFileSync(new URL(`../../../src/sim/enemies/${file}`, import.meta.url), 'utf8');
      // The code without its comments: a block comment, and a line that is a comment whole.
      return text.replace(/\/\*[\s\S]*?\*\//g, '').split('\n').filter((l) => !/^\s*\/\//.test(l)).join('\n');
    };
    const plan = codeOf('plan.ts');
    for (const name of Object.values(NAMES)) expect(plan).toContain(`'${name}'`);
    expect(plan).not.toMatch(/allowed from LA/);
    expect(plan).not.toMatch(/\b(COUNT_WORDS|ORDER_WORDS)\b/);
    expect(codeOf('reads.ts')).not.toMatch(/\bORDER_WORDS\b/);
  });
});
