// THE DAWN ARCHON AND THE GLOAMING QUEEN READ NO NUMBER OFF A CARD'S WORDS BY A TYPED PATTERN (the keeper's
// rows O2543 and O2544, by the data's builder's line: "lords_builder: src/sim/lords/archon.ts l.133, l.135,
// l.171, l.226, l.311", "src/sim/lords/queen.ts l.380 to l.383"; the files are src/sim/boss/lords/archon.ts
// and queen.ts). The data names each of the eight numbers on its card (views.lordNumbers, lordNumber(card,
// key), each key held on the plan's own line by tests/data/lord-numbers.test.ts): the rules read the named
// number and take no word of the card's prose for a count, a phase or a place in a row.
// THE HAND THAT READS: since the merge of main caf5e0f3 (Dec 10, 2026) the two files ask through the door of
// the lords of lands 5 to 8 (by-name.ts, `byName`; the sample mapper's row O375), which reads the same view
// as numbers.ts `keyed` did here before. The control below still asks `keyed`: one view, two hands.
//
// The CODE of a card that follows ("If followed by G1") is a word and no number; the data names it too
// since that main (views.lordWords, by-name.ts `wordByName`), held by late-lords-by-name.test.ts.
//
// No number of the game is typed here: a count's word, a phase's numeral and a place's word are read off the
// plan's own line by the test's own patterns, the very ones the two files read by before this row.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { LordNumberName } from '../../../../src/data/index';
import { countWord, keyed } from '../../../../src/sim/boss/lords/numbers';
import { ROOT, takeWords } from './plan-lords';

const DIR = 'src/sim/boss/lords';
/** The phases as the plan writes them: numerals, no numbers of the game. */
const ROMAN = ['', 'I', 'II', 'III'];
/** Places in a row as the plan writes them: words of English, no numbers of the game. */
const ORDINALS = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth'];
const count = (word: string): number => countWord(word);
const phase = (numeral: string): number => ROMAN.indexOf(numeral);
const place = (word: string): number => ORDINALS.indexOf(word.toLowerCase()) + 1;

interface Read {
  file: string;
  row: string;
  card: string;
  key: LordNumberName;
  /** The field of the plan's card, the pattern that takes the word, which of its groups, and what the word counts. */
  field: string;
  pattern: string;
  group: number;
  of: (word: string) => number;
}

const R2 = 'R2. Divide the Terrace, The Dawn Archon';
const R3 = 'R3. Procession of Blades, The Dawn Archon';
const R4 = 'R4. Marble Sentence, The Dawn Archon';
const R5 = 'R5. The Three Edicts, The Dawn Archon';
const G7 = 'G7. Silver Footfall, The Gloaming Queen';
const READS: Read[] = [
  { file: 'archon.ts', row: 'O2543', card: R2, key: 'turnedInPhase', field: 'When', pattern: 'In Phase (\\w+) rotate', group: 0, of: phase },
  { file: 'archon.ts', row: 'O2543', card: R2, key: 'rays', field: 'Tell', pattern: '^(\\w+) radial', group: 0, of: count },
  { file: 'archon.ts', row: 'O2543', card: R3, key: 'diagonalInPhase', field: 'What changes', pattern: 'In (\\w+) use the diagonal', group: 0, of: phase },
  { file: 'archon.ts', row: 'O2543', card: R4, key: 'slabs', field: 'Tell', pattern: '^(\\w+) square', group: 0, of: count },
  { file: 'archon.ts', row: 'O2543', card: R5, key: 'sides', field: 'Tell', pattern: '^(\\w+) ', group: 0, of: count },
  { file: 'queen.ts', row: 'O2544', card: G7, key: 'windupKeys', field: 'Keys', pattern: '^(\\w+) wind-up keys', group: 0, of: count },
  { file: 'queen.ts', row: 'O2544', card: G7, key: 'stepFromKey', field: 'Wind-up', pattern: 'between the (\\w+) and (\\w+) keys', group: 0, of: place },
  { file: 'queen.ts', row: 'O2544', card: G7, key: 'stepToKey', field: 'Wind-up', pattern: 'between the (\\w+) and (\\w+) keys', group: 1, of: place },
];
const FILES = [...new Set(READS.map((r) => r.file))];
const textOf = (file: string): string => readFileSync(join(ROOT, DIR, file), 'utf8');

/** A pattern run over a card's words. */
const PATTERN_ON_WORDS = /\.exec\(words\(/;
/** The one such line that takes no number: a follow-up's code. */
const FOLLOW_UP = /followed by \(\\w\+\)/;

describe('the two files of the rows O2543 and O2544 take no number from a card\'s words by a pattern', () => {
  for (const file of FILES) {
    it(`${DIR}/${file}: every pattern run over a card's words takes a follow-up's code and nothing else`, () => {
      const at = textOf(file).split('\n').flatMap((l, i) => (PATTERN_ON_WORDS.test(l) && !FOLLOW_UP.test(l) ? [i + 1] : []));
      expect(at, `${file}: a pattern on a card's words at l.${at.join(', l.')}`).toEqual([]);
    });
  }
});

describe('each of the eight numbers is read by its name', () => {
  for (const r of READS) {
    it(`${r.row}, ${DIR}/${r.file}: \`${r.key}\` is read by \`byName(heading, '${r.key}')\``, () => {
      expect(textOf(r.file).includes(`byName(heading, '${r.key}')`)).toBe(true);
    });
  }
});

describe('the number the data names is the word of the plan\'s own line, the one the pattern took', () => {
  // A CONTROL, green before the cure and after it: the read by name gives what the read by the pattern gave.
  for (const r of READS) {
    it(`${r.card}, ${r.field}: \`${r.key}\``, () => {
      const word = takeWords(r.card, r.field, r.pattern)[r.group]!;
      const want = r.of(word);
      expect(want, `"${word}" is a word the test knows`).toBeGreaterThan(0);
      expect(keyed(r.card, r.key)).toBe(want);
    });
  }
});
