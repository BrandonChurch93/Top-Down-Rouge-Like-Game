// THE LOOK OF THE THAW'S ITEM IS `thawed` (kit/REQUESTS.md R211, the bodies' builder's ask of Dec 4, 2026,
// and again of Dec 9, 2026, 8:08 PM MT; the lead's yes of 8:36 PM MT and his lend of ONE word of
// src/contracts/world.ts in his ct39 of 8:59 PM MT; row O1222 of work/OWED.md). The plan:
// kit/addenda/025-the-thaw-and-two-rules-for-a-mark.md l.23, "The ice never leaves a living body in one
// frame: it breaks and falls away." The contract's sentence named the look `thaw`; the painter that answers
// it is named for `thawed` (src/world/bodies/ice.ts, THAWED_ITEM), so a scene that wrote the contract's word
// would be answered by no painter.
// Held here: the one word of the sentence, that the rest of the sentence stands, that the ask's own name
// ("for the thaw") is not moved, and that the word is the one the bodies' painter is named for.
// WHO LISTS THE ITEM is the scene and is held by the scene's own tests. No number of the game is typed.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { THAWED_ITEM } from '../../../src/world/bodies/ice';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
const FILE = 'src/contracts/world.ts';
const PLAN = 'kit/addenda/025-the-thaw-and-two-rules-for-a-mark.md';
/** The field the comment of the states stands over. */
const OVER = '  readonly state?: string | undefined;';
/** The look, and the word the sentence said before. */
const LOOK = 'thawed';
const OLD = 'thaw';
/** Counts of the test, no number of the game. */
const NONE = -1;
const ONCE = 1;

const read = (file: string): string => fs.readFileSync(path.join(ROOT, file), 'utf8');

/** The comment over a line of the file, as one run of words: its stars, its ticks and its line ends taken out. */
function sentenceOver(line: string): string {
  const text = read(FILE);
  const at = text.indexOf(line);
  expect(at, `${line} in ${FILE}`).toBeGreaterThan(NONE);
  return text.slice(text.lastIndexOf('/**', at), at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

/** The sentence of the thaw's item, with a look in it. */
const sentence = (look: string): string => `On the look ${look} (listed from the first tick 'frozen' is gone from shown on a body still listed): stateSince that tick and no until.`;

describe('the look of the thaw\'s item on the picture\'s seam', () => {
  it('the sentence names the look thawed, once, and the look thaw no more', () => {
    const said = sentenceOver(OVER);
    expect(said.split(sentence(LOOK)).length - ONCE).toBe(ONCE);
    expect(said).not.toContain(sentence(OLD));
    expect(said).not.toContain(`On the look ${OLD} (`);
  });

  it('the sentences on either side stand: the hold\'s item before it, no state and no card after it', () => {
    const said = sentenceOver(OVER);
    const bounds = [
      'On a status (kit/REQUESTS.md R104, the scene\'s ask of Dec 4, 2026, 11:10 AM MT for the thaw',
      'on the look frozen ALONE (the ice of a hold) stateSince is the first tick the scene saw \'frozen\' in the body\'s Enemy.shown in this hold',
      'the hold\'s whole length until - stateSince.',
      sentence(LOOK),
      'No state and no card on any status item; stateSince and until are absent on every other look of status.',
    ];
    for (const bound of bounds) expect(said, bound).toContain(bound);
    const places = bounds.map((bound) => said.indexOf(bound));
    expect(places).toEqual([...places].sort((p, q) => p - q));
  });

  it('the word is the one the bodies\' painter of the thaw is named for', () => {
    expect(THAWED_ITEM.kind).toBe('status');
    expect(THAWED_ITEM.look).toBe(LOOK);
  });

  it('the plan\'s line of the thaw stands where the test names it', () => {
    const line = read(PLAN).split('\n').find((l) => l.includes('The ice never leaves a living body in one frame: it breaks and falls away.'));
    expect(line).toBeDefined();
  });
});
