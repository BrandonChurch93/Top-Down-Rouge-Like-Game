// TWO SHAPES OF THE SCENE'S OWN, EACH FROM A BEAT OF THE RULES, on the picture's seam (row O2500 of
// work/OWED.md; the lead's ruling of Dec 9, 2026, 9:20 PM MT, as the keeper's row quotes it: "Its word is not
// said in src/contracts/world.ts, as the word of the Charges block is not: RULED no word now, ONE row for
// both, for the contract builders next head"; the lead's ct42 of 11:44 PM MT: "O2500 need not wait for main").
// The seam's paragraph of the kind shape says `state` is a shape's phase (tell, armed, live). Two items of the
// kind shape say another word there and are no shape of the rules' list:
//  - the block of the Unbroken Charge, the scene's since Dec 5, 2026 (src/scenes/level/kinds.ts, CHARGE_BLOCK;
//    src/scenes/level/model.ts, `it.state = CHARGE_BLOCK`): READ under this head;
//  - the shatter of the Frostfire Maelstrom (the lead's row R214 of kit/REQUESTS.md, laid on his head
//    02c69b10, "As built, read by the lead in model.ts l.5111 to l.5128 and kinds.ts l.1324 to l.1327 of the
//    scene's head 61656132"): NOT under this head; the sentence says it by that row, and I read the two files
//    of that head beside it.
// Held here: the sentence, clause by clause in its order; that the two words are beats of the rules and no
// phase of a shape (by tsc); that the rules' files of the two weapons send the beats; the plan's two lines.
// That the scene lists the items so is the scene's builder's to hold (tests/scenes/level/charge-seams.test.ts
// under this head; his tests/scenes/level/maelstrom-shatter.test.ts, not under it). No rule reads either item
// and no stored ride moves by the words. No number of the game is typed.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { fusions } from '../../../src/data/index';
import { WEAPON_BEATS } from '../../../src/sim/contract/index';
import type { WeaponBeat, WeaponShape } from '../../../src/sim/contract/index';
import type { WorldItem } from '../../../src/contracts/world';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
const FILE = 'src/contracts/world.ts';
const PLAN = 'game-plan/BALANCE-weapons.md';
/** The line the paragraph of the kind shape stands over. */
const FIELD = '  readonly shape?: string | undefined;';
/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;

/** The two beats (held by tsc: each a beat of the rules) and the two weapons, each a fusion of the data. */
const BLOCK: WeaponBeat = 'block';
const SHATTER: WeaponBeat = 'shatter';
const CHARGE = 'unbroken_charge';
const MAELSTROM = 'frostfire_maelstrom';
/** The phases of a shape of the rules: every one named, or tsc is red. */
const PHASES: Record<WeaponShape['phase'], true> = { tell: true, armed: true, live: true };
/** The words of an item the sentence names: each a key of an item (held by tsc). */
const KEYS: readonly (keyof WorldItem)[] = ['state', 'id', 'value', 'form', 'stateSince', 't', 'facing', 'x2', 'y2', 'until', 'endAt', 'keptUntil', 'angle', 'size', 'x', 'y'];
/** The plan's own words of each. */
const PLAN_BLOCK = 'While couched, the shield blocks one enemy hit';
const PLAN_SHATTER = 'a foe still Frozen when it is hit shatters';

const read = (file: string): string => fs.readFileSync(path.join(ROOT, file), 'utf8');
const lines = read(FILE).split('\n');

/** The comment over the field `shape`, as one run of words: its stars, its ticks and its line ends taken out. */
function paragraph(): string {
  const at = lines.indexOf(FIELD);
  expect(at, `the line of the field in ${FILE}`).toBeGreaterThan(NONE);
  let from = at;
  while (from > NONE && lines[from] !== '  /**') from -= ONCE;
  return lines.slice(from, at).join('\n').replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

/** The number of the one line of a file that holds some words, counted from one. */
function lineOf(file: string, words: string): number {
  const found = read(file).split('\n').map((row, i) => (row.includes(words) ? i + ONCE : NONE)).filter((n) => n > NONE);
  expect(found.length, `${words} in ${file}`).toBe(ONCE);
  return found[NONE]!;
}

/** A file's text with its comments taken out: what the machine runs. */
const codeOf = (text: string): string => text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');

describe('the seam\'s paragraph of the kind shape: two shapes of the scene\'s own, each from a beat of the rules', () => {
  it('the field stands once, and the paragraph says still that a shape\'s `state` is its phase', () => {
    expect(lines.filter((l) => l === FIELD).length).toBe(ONCE);
    const old = `state its phase (${Object.keys(PHASES).join(', ')})`;
    expect(paragraph(), old).toContain(old);
  });

  it('the sentence says what the two have alike, then the block, then the shatter, each clause in its order', () => {
    const said = paragraph();
    const bounds = [
      'TWO SHAPES OF THE SCENE\'S OWN, EACH FROM A BEAT OF THE RULES (row O2500 of work/OWED.md',
      'The rules send the beat (weaponFired of src/sim/contract/events.ts) and lay no shape for it',
      'the scene lists an item of the kind shape that is none of the rules\' list',
      'told from every shape of that list by state, which is the beat\'s own word and no phase, and by an id under 0',
      'value the beat\'s slot, form its form, stateSince the rules\' tick of the beat',
      't the share of its life gone (0 on the beat\'s tick)',
      'facing 1, x2, y2 the knight\'s shown place',
      'no until, endAt or keptUntil: it is never kept',
      'Its life is the scene\'s own and plays out where the world stands',
      `state '${BLOCK}' on the look ${CHARGE} (${PLAN} l.${lineOf(PLAN, PLAN_BLOCK)}, "${PLAN_BLOCK}"`,
      'the shape sector, at the knight\'s shown place and following him, angle the way his forward weapons go',
      'no size and no arc told (the painter\'s own)',
      'one item, the last block\'s, for the life of the scene\'s spark',
      'while it is listed the rules\' waiting shield of that look (a sector in the phase armed) is not',
      `state '${SHATTER}' on the look ${MAELSTROM} (kit/REQUESTS.md R214; ${PLAN} l.${lineOf(PLAN, PLAN_SHATTER)}, "${PLAN_SHATTER}")`,
      'the shape circle with size 0 (a place; the painter\'s own size)',
      'x, y the beat\'s place, where the foe stood, following no body',
      'one item for each beat, for the life of the scene\'s burst',
      'at the scene\'s cap of marks the oldest gives way',
      'listed only where a painter answers the look',
      'THE LIGHT OF THE WING SWEEP',
    ];
    for (const bound of bounds) expect(said, bound).toContain(bound);
    const places = bounds.map((bound) => said.indexOf(bound));
    expect(places).toEqual([...places].sort((p, q) => p - q));
  });

  it('the two words are beats of the rules and no phase of a shape, so `state` tells the two from every shape of the rules', () => {
    for (const beat of [BLOCK, SHATTER]) {
      expect([beat, WEAPON_BEATS.filter((b) => b === beat).length]).toEqual([beat, ONCE]);
      expect([beat, Object.keys(PHASES).includes(beat)]).toEqual([beat, false]);
    }
    expect(BLOCK).not.toBe(SHATTER);
    expect(KEYS.length).toBeGreaterThan(ONCE);
  });

  it('the two looks are fusions of the data, and the rules\' file of each sends its beat', () => {
    for (const [look, beat] of [[CHARGE, BLOCK], [MAELSTROM, SHATTER]] as const) {
      expect([look, Object.keys(fusions).filter((id) => id === look).length]).toEqual([look, ONCE]);
      const code = codeOf(read(`src/sim/weapons/${look}.ts`));
      const sends = `beat(f, '${beat}', `;
      expect(code, `${look}: ${sends}`).toContain(sends);
    }
  });

  it('the plan\'s two lines hold the words the sentence gives them', () => {
    const plan = read(PLAN).split('\n');
    expect(plan[lineOf(PLAN, PLAN_BLOCK) - ONCE]).toContain(PLAN_BLOCK);
    expect(plan[lineOf(PLAN, PLAN_SHATTER) - ONCE]).toContain(PLAN_SHATTER);
    expect(lineOf(PLAN, PLAN_BLOCK)).toBeLessThan(lineOf(PLAN, PLAN_SHATTER));
  });
});
