// WHAT A SUMMONING CARD OF AN ELITE RAISES IS THE DATA'S WORD, AND THE HAND TYPES NONE OF IT (the keeper's row
// O2449: "six child names of the elites' cards are typed in the code, where the data now gives eliteSummon").
// The plan: game-plan/ENEMIES-elites.md, the Strike line of each summoning card ("... as the clamped batch (1 to
// 3 Gargoyle Hounds) bursts out ...", l.77; l.21: "Summoned adds called by an elite follow ... Raise rules
// (Fodder, Walk, ...; Houndmaster's Kennel Call is the sole deliberate exception, spelled out on its card)").
// The data's view of those lines is `views.eliteSummons`, read by `eliteSummon(heading)`: the child's name,
// its health class and its gait (tests/data/elite-summons.test.ts holds the view to the plan's lines).
//
// WHAT IS HELD:
//  1. the hand's summoning cards are the view's cards, one for one;
//  2. each carries the view's child, the view's class and the view's gait (Summon.child, childClass, childGait);
//  3. the file of the cards (src/sim/enemies/elites/cards.ts) quotes no child's name of the view, anywhere (the
//     Alpha Dire Wolf's Pack Snarl, l.119, once typed a list of bodies there: the data gives it now, and
//     ./names-of-the-data.test.ts holds it);
//  4. the file that read the class and the gait from a card's words (./words.ts) is gone, and the cards'
//     file asks no card's words;
//  5. NO FILE OF THE HAND (the keeper's row O3649: until then the cards' file alone was read under a title
//     that said every file): every file of src/sim/enemies/elites/ is read from the disk; none names
//     ./words; the data's cards with their words (`enemyCards`, and the names that begin as it does) are
//     named in ONE file, ./way.ts, whose one read of a card's words is the FX code of a lane (its PICK), and
//     that file names no child, no summon and no gait.
// No rule of play moves: a player sees the same children, of the same class, at the same gait.
// Not about the view of the field. No number and no word of the game is typed here.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { eliteSummon, views } from '../../../../src/data/index';
import { eliteCards } from '../../../../src/sim/enemies/elites/index';
import { makeBed } from '../driver';
import { atWindowItself } from './bed';

/** The time limit of each test here, in the machine's milliseconds: they read the made data and files of the code from the disk (the lead's rule: at least 60,000 for a test that reads a carried file). No number of the game. */
const READS_FILES_MS = 60_000;
const NONE = 0;

const probe = atWindowItself(makeBed());
const summons = eliteCards((s) => probe.ctx.ticks(s), probe.data.stepHz).filter((c) => c.summon !== null && c.summon !== undefined);
const source = (name: string): URL => new URL(`../../../../src/sim/enemies/elites/${name}`, import.meta.url);
const CARDS_FILE = 'cards.ts';
const WORDS_FILE = 'words.ts';
/** The one file of the hand that reads a card's words: the FX code of a lane (src/sim/enemies/elites/way.ts, its PICK). */
const WAY_FILE = 'way.ts';
/** How the data's names that give a card's words, or a measure by its place in them, begin (src/data: enemyCards, enemyCardNumber, enemyCardMeasures). */
const CARD_WORDS = 'enemyCard';
/** The import of the file that is gone, as an import writes it, in its quotes (a comment that says it is gone names it without them: ./reads.ts). */
const WORDS_IMPORT = '\'./words\'';
/** What a file that reads a card's words may not name: what a summoning card raises. Lower case. */
const OF_A_CHILD = ['child', 'summon', 'gait'] as const;

describe('what a summoning card of an elite raises is the data\'s word', () => {
  it('the hand\'s summoning cards are the cards of the data\'s view, one for one', { timeout: READS_FILES_MS }, () => {
    expect(summons.length).toBeGreaterThan(NONE);
    expect(summons.map((c) => c.heading).sort()).toEqual([...views.eliteSummons.order].sort());
  });

  it('each carries the view\'s child, class and gait', { timeout: READS_FILES_MS }, () => {
    for (const card of summons) {
      const row = eliteSummon(card.heading);
      expect(row, `${card.heading}: the view's row`).not.toBeNull();
      expect(card.summon!.child, `${card.heading}: the child`).toBe(row!.child);
      expect(card.summon!.childClass, `${card.heading}: the child's health class`).toBe(row!.childClass);
      expect(card.summon!.childGait, `${card.heading}: the child's gait`).toBe(row!.childGait);
    }
  });

  it('the file of the cards quotes no child\'s name of the view', { timeout: READS_FILES_MS }, () => {
    const text = readFileSync(source(CARDS_FILE), 'utf8');
    const count = (hay: string, needle: string): number => hay.split(needle).length - 1;
    const typed: string[] = [];
    for (const heading of views.eliteSummons.order) {
      const child = eliteSummon(heading)!.child;
      for (const quoted of [`'${child}'`, `"${child}"`, `\`${child}\``]) {
        const more = count(text, quoted);
        if (more > NONE) typed.push(`${quoted} ${more} times (the child of ${heading})`);
      }
    }
    expect(typed, 'the children\'s names typed in the file of the cards').toEqual([]);
  });

  it('no file of the hand reads a child\'s class or gait from a card\'s words', { timeout: READS_FILES_MS }, () => {
    expect(existsSync(source(WORDS_FILE)), `src/sim/enemies/elites/${WORDS_FILE} stands`).toBe(false);
    const text = readFileSync(source(CARDS_FILE), 'utf8');
    for (const word of ['enemyCards', '.raw', './words']) expect(text.includes(word), `the file of the cards holds ${word}`).toBe(false);
    // Every file of the hand, read from the disk (row O3649).
    const files = readdirSync(source('')).filter((name) => name.endsWith('.ts')).sort();
    expect(files).toContain(CARDS_FILE);
    expect(files).toContain(WAY_FILE);
    const texts = new Map(files.map((name) => [name, readFileSync(source(name), 'utf8')]));
    expect(files.filter((name) => texts.get(name)!.includes(WORDS_IMPORT)), `the files of the hand that name ${WORDS_IMPORT}`).toEqual([]);
    expect(files.filter((name) => texts.get(name)!.includes(CARD_WORDS)), `the files of the hand that name the data's cards with their words (${CARD_WORDS}...)`).toEqual([WAY_FILE]);
    const way = texts.get(WAY_FILE)!.toLowerCase();
    expect(OF_A_CHILD.filter((word) => way.includes(word)), `what ${WAY_FILE} names of a child`).toEqual([]);
  });
});
