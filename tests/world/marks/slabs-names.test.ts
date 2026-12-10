// THE DAWN ARCHON'S SLABS ON THE MARKS' DEV PAGE ARE ASKED OF THE DATA BY THEIR NAMES (the keeper's row O2545).
//
// src/world/marks/dev/slabs.ts, slabCard, read the slab's side by its place among the measures of the card's
// When, and the count of slabs by a pattern on the card's Tell and a list of count words (the lords' reader,
// src/sim/boss/lords/numbers.ts). The data holds both by name (pipeline/lord-numbers.where.tsv: the keys
// `side_L` and `slabs` of the card; views.lordNumbers, `lordNumber`).
//
// HELD, with the data's reader of the lords' names answered by this file in the data's place for those two
// keys (every other name and every other reader of the data is the real one):
//  - what the data's names give for the card is what slabCard gives: the code asks the names;
//  - the file's code (its comments apart) holds no pattern of its own.
// No number of the game is typed: what is answered is made of the data's own values.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { lordNumber, views } from '../../../src/data/index';
import type { LordNumberCard, LordNumberName } from '../../../src/data/index';
import { SLAB_CARD, slabCard } from '../../../src/world/marks/dev/slabs';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The data's names of the slab's side and of the count of slabs (pipeline/lord-numbers.where.tsv): names. */
const SIDE = 'side_L' as LordNumberName;
const SLABS = 'slabs' as LordNumberName;
/** The page's file. */
const FILE = 'src/world/marks/dev/slabs.ts';

/** What this file answers in the data's place, by key; empty: the data's own. */
const answered = vi.hoisted(() => new Map<string, number>());
vi.mock('../../../src/data/index', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/data/index')>();
  return { ...real, lordNumber: (card: LordNumberCard, name: LordNumberName): number => answered.get(name) ?? real.lordNumber(card, name) };
});

/** The card of the data's lords' names whose heading holds the page's card's name: one. */
const cards = views.lordNumbers.order.filter((c) => c.includes(SLAB_CARD));

describe('the dev page\'s slabs by the data\'s names (dev/slabs.ts, slabCard; O2545)', () => {
  it('the data names the side and the count of one card, and the page gives them', () => {
    answered.clear();
    expect(cards.length).toBe(1);
    const card = slabCard();
    expect(`${card.code}. ${card.name}`.length).toBeGreaterThan(0);
    expect(cards[0]!.startsWith(`${card.code}. `)).toBe(true);
    expect(card.side).toBe(lordNumber(cards[0]!, SIDE));
    expect(card.slabs).toBe(lordNumber(cards[0]!, SLABS));
  });

  it('another side and another count answered for the names are the side and the count the page gives', () => {
    answered.clear();
    const side = lordNumber(cards[0]!, SIDE) * 2, slabs = lordNumber(cards[0]!, SLABS) + 1;
    answered.set(SIDE, side);
    answered.set(SLABS, slabs);
    const card = slabCard();
    answered.clear();
    expect(card.side).toBe(side);
    expect(card.slabs).toBe(slabs);
  });

  it('the file\'s code holds no pattern of its own', () => {
    const text = readFileSync(new URL(`../../../${FILE}`, import.meta.url), 'utf8');
    // The code without its comments: a block comment, and a line that is a comment whole.
    const code = text.replace(/\/\*[\s\S]*?\*\//g, '').split('\n').filter((l) => !/^\s*\/\//.test(l)).join('\n');
    expect(code).toContain(`'${SIDE}'`);
    expect(code).toContain(`'${SLABS}'`);
    expect(code).not.toMatch(/\.match\(|\.exec\(|new RegExp/);
  });
});
