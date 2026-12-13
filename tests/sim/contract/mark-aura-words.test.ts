// Four words more of a hazard's printed footprint, each the aura of one card: `aura.howl`, `aura.toll`,
// `aura.sun`, `aura.chime` (the marks' painter's ask of Dec 9, 2026, 10:08 PM MT, the mapper's row O1738:
// "the five neutral auras of the elites are painted alike, one broken warm-bone ring", "each is written
// with the one word `mark.kind` 'aura'", "My painter cannot tell them"). The plan dresses each
// (game-plan/ENEMIES-elites.md, the Tell of Pack Snarl, of Drowned Toll, of Solar Standard and of Harmonic
// Cadence, beside the Captain's Shield-Wall Rally). The MAKER writes the word in Hazard.mark.kind; the
// contract writes it on no hazard. Each is the aura's word, a point and one word more, as `patch.cross` is
// the patch's: a reader that asks whether a mark is an aura asks its family. They hurt nobody, as `aura`.
// No number is typed: each is read from the data, the state or the plan's own lines.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import {
  DANGER_MARK_KINDS, HAZARD_EFFECTS, HAZARD_MARK_KINDS, NEUTRAL_MARK_KINDS, addHazard, hashState, isDangerMarkKind, isNeutralMarkKind,
  makeFixture, markFamilyOf, markFrontOf, neutralMarkStrays,
} from '../../../src/sim/contract/index';
import type { Hazard, HazardEffect, HazardMarkKind, State } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
const PLAN = 'game-plan/ENEMIES-elites.md';
/** His body's radius: the reach of a disc that is only a mark here. */
const BODY = settingNumber('rider_body_radius_L');
/** The family's word, the point a reader splits at, and the neutral word that stands behind the aura's kin. */
const AURA = 'aura';
const POINT = '.';
const NEXT = 'spot';
/** Counts of the tests, no number of the game. */
const NONE = 0;
const ONCE = 1;

/**
 * The four words in the order of the plan's cards, each with the words that find its one Tell line in the
 * plan and what the sentence quotes of that line.
 */
const WORDS = [
  { word: 'aura.howl', find: ['**Tell**', 'howl ring'], quotes: ['Broken warm-ivory howl ring', 'with jagged fang-notches'], who: 'the Alpha Dire Wolf\'s' },
  { word: 'aura.toll', find: ['**Tell**', 'bone-green aura circle'], quotes: ['one broken bone-green aura circle'], who: 'the Coven Mire-Witch\'s' },
  { word: 'aura.sun', find: ['**Tell**', 'sunburst ring'], quotes: ['Broken warm bone-gold sunburst ring'], who: 'the Sun-Priestess\'s' },
  { word: 'aura.chime', find: ['**Tell**', 'octagonal broken bone-gold aura'], quotes: ['Crisp geometric octagonal broken bone-gold aura'], who: 'the Chime Caller\'s' },
] as const;
/** The plain aura's own line of the plan: the Captain's. */
const PLAIN = { find: ['**Tell**', 'Broken warm bone-gold circle'], quote: 'Broken warm bone-gold circle' } as const;

const DANGER: readonly string[] = DANGER_MARK_KINDS;
const NEUTRAL: readonly string[] = NEUTRAL_MARK_KINDS;
const ALL: readonly string[] = HAZARD_MARK_KINDS;

/** A disc in its tell at the rider's place, a body wide, with a mark of the word given. Its attack is one name under every word: the word is the mark's alone. */
function lay(state: State, word: string, effect?: HazardEffect): Hazard {
  const f = makeFixture();
  const at = state.rider.pos;
  const tick = state.clock.tick;
  const shape = { kind: 'circle', x: at.x, y: at.y, r: BODY } as const;
  const h = addHazard(state, {
    ownerId: -ONCE, owner: 'enemies', attack: 'laid', class: 'Graze', phase: 'tell', shape, liveAt: tick + f.ctx.ticks(BODY), endAt: tick + f.ctx.ticks(BODY),
    once: false, own: {},
  });
  h.mark = { kind: word as HazardMarkKind, shape, from: tick };
  if (effect !== undefined) h.effect = effect;
  return h;
}

/** The comment that stands over a line of a file, as one run of words. */
function sentenceOver(file: string, line: string): string {
  const text = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const at = text.indexOf(line);
  expect(at, `the line \`${line}\` in ${file}`).toBeGreaterThan(-ONCE);
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

/** The numbers of the plan's lines of a file that hold every one of these words. */
function planLines(file: string, words: readonly string[]): number[] {
  return fs.readFileSync(path.join(ROOT, file), 'utf8').split('\n')
    .map((text, i) => ({ text, line: i + ONCE })).filter((row) => words.every((word) => row.text.includes(word))).map((row) => row.line);
}

describe('the four words of an aura that is one card\'s own: each written by its maker', () => {
  it('each is a word of the rules\' list, once, among the neutral families and not among the danger ones', () => {
    for (const { word } of WORDS) {
      expect([word, ALL.filter((w) => w === word).length]).toEqual([word, ONCE]);
      expect([word, NEUTRAL.includes(word), DANGER.includes(word)]).toEqual([word, true, false]);
      expect([word, isNeutralMarkKind(word as HazardMarkKind), isDangerMarkKind(word as HazardMarkKind)]).toEqual([word, true, false]);
    }
  });

  it('they stand right behind `aura`, in the order of the plan\'s cards, and the word that stood behind `aura` stands behind them', () => {
    const at = NEUTRAL.indexOf(AURA);
    expect(at).toBeGreaterThan(-ONCE);
    expect(NEUTRAL.slice(at + ONCE, at + ONCE + WORDS.length)).toEqual(WORDS.map((w) => w.word));
    expect(NEUTRAL[at + ONCE + WORDS.length]).toBe(NEXT);
    const lines = WORDS.map((w) => planLines(PLAN, w.find)[NONE]!);
    expect([...lines].sort((a, b) => a - b)).toEqual(lines);
  });

  it('each is the aura\'s word, a point and one word more, and its family is `aura`', () => {
    expect(AURA.includes(POINT)).toBe(false);
    for (const { word } of WORDS) {
      const parts = word.split(POINT);
      expect([word, parts.length]).toEqual([word, [AURA, word].length]);
      expect([word, parts[NONE]]).toEqual([word, AURA]);
      expect([word, markFamilyOf(word)]).toEqual([word, AURA]);
      expect([word, markFrontOf(word)]).toEqual([word, null]);
    }
    expect(markFamilyOf(AURA)).toBe(AURA);
  });

  it('every neutral word with a point is of a neutral family of the list, and no two words of the list are one', () => {
    for (const word of NEUTRAL.filter((w) => w.includes(POINT))) expect([word, NEUTRAL.includes(markFamilyOf(word))]).toEqual([word, true]);
    expect(new Set(NEUTRAL).size).toBe(NEUTRAL.length);
  });

  it('each keeps the rule of the neutral marks as `aura` does: with any effect it strays nowhere, with none it strays', () => {
    for (const word of [AURA, ...WORDS.map((w) => w.word)]) {
      for (const effect of HAZARD_EFFECTS) {
        const { state } = makeFixture();
        expect([word, effect, neutralMarkStrays(lay(state, word, effect))]).toEqual([word, effect, false]);
      }
      const { state } = makeFixture();
      expect([word, neutralMarkStrays(lay(state, word))]).toEqual([word, true]);
    }
  });

  it('the word is state: a disc that says `aura` and one that says each of the four hash five ways', () => {
    const words = [AURA, ...WORDS.map((w) => w.word)];
    const hashes = words.map((word) => {
      const { state } = makeFixture();
      lay(state, word, HAZARD_EFFECTS[NONE]);
      return hashState(state);
    });
    expect(new Set(hashes).size).toBe(words.length);
  });
});

describe('the sentence beside the list of the neutral words', () => {
  const said = (): string => sentenceOver('src/sim/contract/types.ts', 'export const NEUTRAL_MARK_KINDS = ');

  it('names each word with its card\'s one Tell line of the plan and that line\'s own words', () => {
    const text = said();
    const plan = fs.readFileSync(path.join(ROOT, PLAN), 'utf8').split('\n');
    for (const { word, find, quotes, who } of WORDS) {
      const lines = planLines(PLAN, find);
      expect([word, lines.length], `the plan's line of ${word}`).toEqual([word, ONCE]);
      const line = lines[NONE]!;
      for (const quote of quotes) expect(plan[line - ONCE], quote).toContain(quote);
      const first = `'${word}': l.${line}, ${who} "${quotes[NONE]}"`;
      expect(text, first).toContain(first);
      for (const quote of quotes) expect(text, quote).toContain(`"${quote}"`);
    }
  });

  it('names the plain aura as the Captain\'s and the War Banner\'s, with the Captain\'s line of the plan', () => {
    const text = said();
    const lines = planLines(PLAN, PLAIN.find);
    expect(lines.length).toBe(ONCE);
    for (const bound of [
      `otherwise than the Captain's "${PLAIN.quote}" (${PLAN} l.${lines[NONE]})`,
      'the plain \'aura\' stays the Captain\'s and the War Banner\'s',
    ]) expect(text, bound).toContain(bound);
  });

  it('says what a word says, who writes it, how a reader asks for an aura, and that no rule reads which', () => {
    const text = said();
    let from = NONE;
    for (const bound of [
      'Each says which aura it is and nothing of its look',
      'Its MAKER writes it in place of \'aura\', on that card alone',
      'a reader that asks whether a mark is an aura asks markFamilyOf of marks.ts',
      'a painter that knows the family alone paints the aura it painted before',
      'No rule reads which',
      'No maker writes one yet',
    ]) {
      const at = text.indexOf(bound, from);
      expect(at, bound).toBeGreaterThan(-ONCE);
      from = at + bound.length;
    }
  });

  it('still says its own: the four families of the scene, and the rule of a neutral kind', () => {
    const text = said();
    for (const bound of [
      '\'spark\': a neutral broken spark at a point',
      '\'aura\': a broken neutral aura about a body',
      '\'spot\': a neutral broken circle where a body will stand',
      '\'bracket\': a neutral broken bracket that bounds ground',
      'THE RULE: a neutral kind stands only on a hazard that has an effect',
      'neutralMarkStrays of marks.ts is the rule as a function',
    ]) expect(text, bound).toContain(bound);
  });
});
