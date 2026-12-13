// O2448: THE STAT TAGS OF A RELIC'S CARD ARE THE DATA'S, BY ITS ONE READER.
//
// THE PLAN: game-plan/GAME-PLAN-text.md, "13. Relic cards": the column "Fills" of each tag's row names the
// setting and says how the blank is filled. The data holds that column since round B2 of T62
// (views.relicTagFills, read by `relicTagStep`; tests/data/relic-tag-fills.test.ts holds it to the plan's lines).
// Before it the cards found a tag's figure by a marked pick of their own, reading the relic's setting column by
// column in src/ui/card-lines.ts. Two readers of one figure can differ; this file holds the cards to the one.
//
// WHAT IS ASKED:
//   1. for every relic at every rank the relics hold, the tag lines of `relicTags` are the data's: a tag whose
//      step is nothing is left off, a tag with no blank shows as it is, every other carries the data's figure
//      under the data's blank, in the order of the plan's rows;
//   2. at a rank the relics do not hold `relicTags` gives no line and does not stop (a chest's row asks it with
//      the rank a reward brings; it gave none there before the move);
//   3. the code of src/ui/card-lines.ts asks the data's reader, reads no setting's raw cell by itself and names
//      no setting a tag is filled from.
// No number and no word of the game is typed here: all are read from the made data.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { relicCardLineKeys, relicTagStep, relics, views } from '../../src/data/index';
import type { RelicId } from '../../src/data/index';
import { relicTags } from '../../src/ui/card-lines';
import type { Line } from '../../src/ui/card-lines';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These read the made data and one
// file of the code from the disk.
const READS_MADE_DATA_MS = 60_000;

/** One rank to the next: a count, not a value of the game. */
const STEP = 1;
const FILE = new URL('../../src/ui/card-lines.ts', import.meta.url);
const fills = views.relicTagFills;
const tags = fills.tags as Record<string, { setting: string; blank: string | null } | undefined>;
const ranks = Array.from({ length: fills.ranks }, (_, i) => i + STEP);

/** The tag lines of a relic at a rank as the data gives them. */
function told(id: RelicId, rank: number): Line[] {
  const lines: Line[] = [];
  for (const key of relicCardLineKeys(id)) {
    const step = relicTagStep(key, rank);
    const blank = tags[key]!.blank;
    if (step === null || blank === null) lines.push({ key, vars: {} });
    else if (step !== 0) lines.push({ key, vars: { [blank]: step } });
  }
  return lines;
}

/**
 * A file's code: its text with the block comments and the line comments taken out. A string is kept as it
 * stands (as tests/sim/contract/shapes-one-reader.test.ts reads a rule's code).
 */
function codeOf(text: string): string {
  let out = '';
  let quote = '';
  let i = 0;
  while (i < text.length) {
    const c = text[i]!;
    const next = text[i + 1] ?? '';
    if (quote !== '') {
      out += c;
      i += 1;
      if (c === '\\') { out += next; i += 1; } else if (c === quote || (c === '\n' && quote !== '`')) quote = '';
    } else if (c === '/' && next === '/') {
      const end = text.indexOf('\n', i);
      i = end < 0 ? text.length : end;
    } else if (c === '/' && next === '*') {
      const end = text.indexOf('*/', i + 2);
      i = end < 0 ? text.length : end + 2;
    } else {
      if (c === "'" || c === '"' || c === '`') quote = c;
      out += c;
      i += 1;
    }
  }
  return out;
}

describe('the stat tags of a relic\'s card are the data\'s (O2448)', () => {
  it('every relic at every rank shows the data\'s figure under the data\'s blank, in the plan\'s order', () => {
    const differs: string[] = [];
    for (const id of relics.order) {
      for (const rank of ranks) {
        const got = JSON.stringify(relicTags(id, rank));
        const want = JSON.stringify(told(id, rank));
        if (got !== want) differs.push(`${id} rank ${rank}: the card ${got}, the data ${want}`);
      }
    }
    expect(differs).toEqual([]);
  }, READS_MADE_DATA_MS);

  it('a rank the relics do not hold gives no line and does not stop', () => {
    for (const id of relics.order) {
      expect(relicTags(id, 0)).toEqual([]);
      expect(relicTags(id, fills.ranks + STEP)).toEqual([]);
    }
  }, READS_MADE_DATA_MS);

  it('the cards\' file asks the data\'s reader and reads no setting of a tag by itself', () => {
    const code = codeOf(readFileSync(FILE, 'utf8'));
    expect(/\brelicTagStep\s*\(/.test(code), 'the reader of the data is asked').toBe(true);
    expect(/\.raw\b/.test(code), 'a raw cell of a setting is read in the cards\' file').toBe(false);
    // A tag's setting that is no relic's own name (the relics are named by the catalogue's order, which the
    // file may ask) is named by the data alone.
    const own = new Set<string>(relics.order);
    const named = [...new Set(Object.values(tags).map((t) => t!.setting))].filter((s) => !own.has(s) && code.includes(s));
    expect(named, 'a setting a tag is filled from, typed in the cards\' file').toEqual([]);
  }, READS_MADE_DATA_MS);
});
