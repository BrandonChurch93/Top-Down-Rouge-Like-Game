// THE FILE OF THE SMOKE-CHAIN BEARER'S HELPERS IS ASKED OF THE DATA BY ITS NAMES (the keeper's row O2615; the
// cards' builder's yes and loan of Dec 10, 2026, 7:24 AM MT: "fileOfCard()'s two reads (most, gapL), the
// comment over it, the import line, and COUNT_WORDS if your read shows nothing else uses it; the body's name
// stays as it is").
//
// src/sim/boss/bombardier-la8.ts, fileOfCard, read how many a file holds by a pattern on the rule's card and
// a list of count words, and how far apart by its place among the lengths of the card's When. The data holds
// both by name (pipeline/landrule-numbers.where.tsv: the keys `fileMost` and `fileGap_L` of the card;
// views.landRuleAttacks, `landRuleAttackNumber`).
//
// HELD, with the data's reader of the land rules' names answered by this file in the data's place for those
// two keys (every other name and every other reader of the data is the real one):
//  - what the data's names give for the card is what fileOfCard gives: the two numbers come out the same;
//  - another count and another spacing answered for the names are what fileOfCard gives: the code asks them;
//  - the file's code (its comments apart) holds neither the words of the count nor a list of count words.
// No number of the game is typed: what is answered is made of the data's own values.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { landRuleAttackNumber, views } from '../../../src/data/index';
import type { LandRuleAttackCard, LandRuleAttackMeasure } from '../../../src/data/index';
import { fileOfCard } from '../../../src/sim/boss/bombardier-la8';
import { data } from '../integration/bed';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule of Dec 4, 2026,
// 1:22 AM MT). These read the made data from the disk. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

/** The data's names of the file's count and of its spacing (pipeline/landrule-numbers.where.tsv): names. */
const MOST = 'fileMost' as LandRuleAttackMeasure;
const GAP = 'fileGap_L' as LandRuleAttackMeasure;
/** The signature's file. */
const FILE = 'src/sim/boss/bombardier-la8.ts';

/** What this file answers in the data's place, by key; empty: the data's own. */
const answered = vi.hoisted(() => new Map<string, number>());
vi.mock('../../../src/data/index', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/data/index')>();
  return { ...real, landRuleAttackNumber: (card: LandRuleAttackCard, name: LandRuleAttackMeasure): number => answered.get(name) ?? real.landRuleAttackNumber(card, name) };
});

/** The cards of the land rules that name both: one, the rule's card of the files. */
const cards = views.landRuleAttacks.order.filter((c) => views.landRuleAttacks.cards[c].numbers[MOST] !== undefined && views.landRuleAttacks.cards[c].numbers[GAP] !== undefined);

describe('the file of the Bearer\'s helpers by the data\'s names (bombardier-la8.ts, fileOfCard; O2615)', () => {
  it('the data names the count and the spacing of one card, and the signature gives the same two numbers', () => {
    answered.clear();
    expect(cards.length).toBe(1);
    const card = fileOfCard(data);
    expect(card.most).toBe(landRuleAttackNumber(cards[0]!, MOST));
    expect(card.gapL).toBe(landRuleAttackNumber(cards[0]!, GAP));
    expect(card.most).toBeGreaterThan(0);
    expect(card.gapL).toBeGreaterThan(0);
    expect(card.body.length).toBeGreaterThan(0);
  });

  it('another count and another spacing answered for the names are the count and the spacing the signature gives', () => {
    answered.clear();
    const most = landRuleAttackNumber(cards[0]!, MOST) + 1, gapL = landRuleAttackNumber(cards[0]!, GAP) * 2;
    answered.set(MOST, most);
    answered.set(GAP, gapL);
    const card = fileOfCard(data);
    answered.clear();
    expect(card.most).toBe(most);
    expect(card.gapL).toBe(gapL);
  });

  it('the file\'s code holds neither the words of the count nor a list of count words, and asks both names', () => {
    const text = readFileSync(new URL(`../../../${FILE}`, import.meta.url), 'utf8');
    // The code without its comments: a block comment, and a line that is a comment whole.
    const code = text.replace(/\/\*[\s\S]*?\*\//g, '').split('\n').filter((l) => !/^\s*\/\//.test(l)).join('\n');
    expect(code).toContain(`'${MOST}'`);
    expect(code).toContain(`'${GAP}'`);
    expect(code).not.toMatch(/bodies per file/);
    expect(code).not.toMatch(/\bCOUNT_WORDS\b/);
    expect(code).not.toMatch(/\.measures\b/);
  });
});
