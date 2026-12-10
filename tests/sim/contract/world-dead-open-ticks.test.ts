// WHAT A FIGHT'S BODY DID AS IT DIED stands on its dead item (the lead's ct46 of Dec 10, 2026, 2:02 AM MT: "a
// giant killed while the keys left out of his recovery show (the closing steps of his opening) is frozen in the
// openings key, one switch of a key at the blow, because the scenes dead item says no state and no end ... RULE
// IT INSIDE YOUR PIECE with the scene builder and the bodies builder ... a failing test first"; his ct47 of
// 2:38 AM MT: "a boss killed inside a tell or strike whose pose is laid AWAY from its aim ... turns to the side
// of the scene at the blow, since the dead item says no card and the painter cannot know the pose ... YOU RULE
// IN YOUR PIECE ... the least word that lets a painter keep the side he drew at the blow; one head over
// 30474365").
// RULED (my pick; the scene builder's YES of 2:05 AM MT to the two ticks, the giants' painter's own pick of
// the card and the word, his line of 2:44 AM MT for the aim): `state` on a dead item stays the one word 'aloft'
// or none, since a painter reads it so (src/world/bodies/battlement.ts). ONE NEW KEY, `diedIn`: on the dead
// item of a body of a fight (the scene builder's YES of 2:47 AM MT to that scope, in which his living item
// says the fight's pose), the word of `state` its living item said at the last tick the scene saw it
// alive; with it `stateSince`, `until` and `card` as that item said them, and `angle` the aim it had. With
// `deadAt` a painter reckons the picture it showed at the blow, as it does of a living body. `spin` is not
// kept: another painter reads it wherever it is said, and a dead body would glint. The first head of this file
// (30474365) said the two ticks by the bit `open` alone; this one takes it in: an item that says the bit says
// `diedIn` 'opening'.
// Held here: the clause, piece by piece in its order, behind the sentence of the bit `open`, ending the
// comment; that the sentence of every body and the sentence of 'aloft' name what the key brings; that the
// sentence of `angle` names the key (from the lead's ct48 of 2:57 AM MT every dead body keeps its `angle`:
// tests/sim/contract/world-dead-angle.test.ts) and the sentence of `spin` still says none; that the key stands once,
// behind `card` and under the same comment; that the words beside it are keys of an item (by tsc); the plan's
// line of the freeze they are read for. What the scene lays
// (src/scenes/level/bodies.ts, DeadBody; model.ts, layDead) is its builder's, under his own test over this
// sha: nothing of it is asked here. No rule reads the sentence and no stored ride moves by it.
// No number of the game is typed.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { WorldFlags, WorldItem } from '../../../src/contracts/world';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
const FILE = 'src/contracts/world.ts';
const PLAN = 'game-plan/ENEMIES-bosses.md';
/** The line the sentence of a body's state stands over. */
const FIELD = '  readonly state?: string | undefined;';
/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;

/** The bit of a death in an opening: a bit of the contract's own list (held by tsc). */
const BIT: keyof WorldFlags = 'open';
/** The new key, a key of an item and a text where it is said (held by tsc); its line stands once, behind the line of `card`. */
const KEY = 'diedIn' satisfies keyof WorldItem;
const AS_TEXT = (item: WorldItem): readonly (string | undefined)[] => [item[KEY], item.card];
const KEY_LINE = `  readonly ${KEY}?: string | undefined;`;
const CARD_LINE = '  readonly card?: string | undefined;';
/** The three ticks a painter reads of a death: keys of an item, each a tick where it is said (held by tsc). */
const TICKS = ['stateSince', 'until', 'deadAt'] as const satisfies readonly (keyof WorldItem)[];
const AS_TICKS = (item: WorldItem): readonly (number | undefined)[] => TICKS.map((key) => item[key]);
/** The word of the card beside them: a key of an item, a text where it is said (held by tsc). */
const CARD: keyof WorldItem = 'card';
/** The body's aim, kept: a key of every item (held by tsc), and the line its sentence stands over. */
const AIM: keyof WorldItem = 'angle';
const AIM_LINE = `  readonly ${AIM}: number;`;
/** The crank's count, not kept: a key of an item (held by tsc), and the line its sentence stands over. */
const COUNT: keyof WorldItem = 'spin';
const COUNT_LINE = `  readonly ${COUNT}?: number | undefined;`;
/** The plan's words of the freeze at a boss's death: the picture held is the one of the blow. */
const FREEZE = 'a tiny freeze';

const read = (file: string): string => fs.readFileSync(path.join(ROOT, file), 'utf8');
const lines = read(FILE).split('\n');

/** The comment over the field `state`, as one run of words: its stars, its ticks and its line ends taken out. */
function paragraph(): string {
  const at = lines.indexOf(FIELD);
  expect(at, `the line of the field in ${FILE}`).toBeGreaterThan(NONE);
  let from = at;
  while (from > NONE && lines[from] !== '  /**') from -= ONCE;
  return lines.slice(from, at).join('\n').replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

/** The comment over another field's line, as one run of words. */
function over(field: string): string {
  const at = lines.indexOf(field);
  expect(at, `${field} in ${FILE}`).toBeGreaterThan(NONE);
  expect(lines.filter((l) => l === field).length, field).toBe(ONCE);
  let from = at;
  while (from > NONE && lines[from] !== '  /**') from -= ONCE;
  return lines.slice(from, at).join('\n').replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

/** The paragraph of a dead body: from its opening words to the comment's end. */
function ofDeadBody(): string {
  const said = paragraph();
  const at = said.indexOf('On a dead body (an item with deadAt');
  expect(at, 'the paragraph of a dead body over `state`').toBeGreaterThan(NONE);
  return said.slice(at);
}

/** The number of the one line of a file that holds some words, counted from one. */
function lineOf(file: string, words: string): number {
  const found = read(file).split('\n').map((row, i) => (row.includes(words) ? i + ONCE : NONE)).filter((n) => n > NONE);
  expect(found.length, `${words} in ${file}`).toBe(ONCE);
  return found[NONE]!;
}

describe('WorldItem.state, a dead body: the dead item of a fight\'s body says what it did as it died', () => {
  it('the clause stands behind the sentence of the bit and says the key, what comes with it, what a painter reckons by them, where they are absent and that `state` stays, in that order', () => {
    const said = ofDeadBody();
    const freeze = lineOf(PLAN, FREEZE);
    const [since, until, dead] = TICKS;
    const bounds = [
      `A dead body's item says the bit ${BIT} of flags where, at the last tick the scene saw it alive, its fight was open on it`,
      'it says no word of state for it',
      'WHAT A FIGHT\'S BODY DID AS IT DIED (the lead\'s ct46 and ct47 of Dec 10, 2026, 2:02 and 2:38 AM MT)',
      `the dead item of a body of a fight (its enemyId or one of its enemyIds) says ${KEY}, the word of state its living item said at the last tick the scene saw it alive`,
      `and with it ${since}, ${until} and ${CARD} as that item said them: the first tick of the state it stood in, the tick that state was to end, the code of the card it played`,
      `and its ${AIM}, as every dead body's (see ${AIM}), is that item's: the aim it had at the blow`,
      `With ${dead} a painter reckons the picture the body showed at the blow, ${until} less ${dead} as ${until} less the picture's tick of a living body`,
      `(${PLAN} l.${freeze}, "${FREEZE}", which holds the picture of the blow)`,
      `${KEY} is absent where the living item said no state, and on every other dead body; the three are absent without it, and each where the living item said none`,
      'state itself stays the one word \'aloft\' or none: no living word stands in it on a dead body',
      `${COUNT} stays absent: a count that runs is not kept`,
      `An item that says the bit ${BIT} says ${KEY} 'opening'`,
      'Written by the scene from the sha of that order on; before it no dead item says any of them. To undo: the key and the clause.',
    ];
    let from = NONE;
    for (const bound of bounds) {
      const at = said.indexOf(bound, from);
      expect(at, bound).toBeGreaterThanOrEqual(from);
      from = at + bound.length;
    }
    expect(said.slice(from).trim(), 'the clause ends the comment').toBe('');
  });

  it('the sentence of every body and the sentence of the word aloft name what the key brings, so that no line of the comment says a dead body has none', () => {
    const said = paragraph();
    const whole = `Each is absent where the rules do not write it, on a dead body but for the one word 'aloft' and what ${KEY} brings (below) and on one going off`;
    expect(said, whole).toContain(whole);
    expect(said.split('on a dead body but for').length - ONCE).toBe(ONCE);
    const aloft = `with no stateSince, until or ${CARD} of its own (those ${KEY} brings aside); a body that died on the ground says no state, as before`;
    expect(ofDeadBody(), aloft).toContain(aloft);
  });

  it('the sentence of a body\'s aim names the key where it speaks of a dead body (world-dead-angle.test.ts holds it whole), and the sentence of the crank\'s count still says none', () => {
    const aim = `and one that says ${KEY} (see state) keeps the aim it had at the blow`;
    expect(over(AIM_LINE), aim).toContain(aim);
    const count = 'Absent where the crank does not spin, on a body of every other fight, on a dead body and on every other kind.';
    expect(over(COUNT_LINE), count).toContain(count);
  });

  it('the key stands once, a text, behind the line of `card` and under the comment of `state`', () => {
    expect(lines.filter((l) => l === KEY_LINE).length).toBe(ONCE);
    expect(lines.filter((l) => l === CARD_LINE).length).toBe(ONCE);
    expect(lines.indexOf(KEY_LINE) - lines.indexOf(CARD_LINE)).toBe(ONCE);
    for (const between of lines.slice(lines.indexOf(FIELD), lines.indexOf(KEY_LINE))) expect(between.startsWith('  readonly '), between).toBe(true);
  });

  it('the key and the words beside it are keys of an item, two texts, three ticks, the aim and the count, and the bit is one of the contract\'s own list (held by tsc)', () => {
    const flagsOf = (value: WorldFlags[typeof BIT]): WorldItem['flags'] => value;
    expect(typeof flagsOf).toBe('function');
    expect(typeof AS_TICKS).toBe('function');
    expect(typeof AS_TEXT).toBe('function');
    expect(new Set([...TICKS, CARD, AIM, COUNT]).size).toBe(TICKS.length + [CARD, AIM, COUNT].length);
  });
});
