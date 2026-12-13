// One word more of a hazard's printed footprint, `patch.cross`, and the family of a word (T52; the mapper's
// row O1728, found by the elites' builder on Dec 6, 2026, 2:39 AM MT: "carries the one word 'patch' on
// Hazard.mark, as the wolf's Briar Snags does ..., so the two are painted alike"; the lead's yes, as the row
// has it: "the word for the Hex-Cross Root Glyph's own look ... is a row after T51"). The plan sets the two
// apart (game-plan/ENEMIES-elites.md, the Elder Briar Witch's Strike: a "distinct crossed-X ... root glyph,
// visually distinct from regular circular LA2 `Briar Snags`"). The MAKER writes the word in Hazard.mark.kind;
// the contract writes it on no hazard. The word is a patch's word, a point and one word more, as
// `sweep.against` is a sweep's: a reader that asks whether a mark is a patch asks its family.
// No number is typed: each is read from the data, the state or the plan's own lines.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import {
  DANGER_MARK_KINDS, HAZARD_EFFECTS, HAZARD_MARK_KINDS, NEUTRAL_MARK_KINDS, addHazard, hashState, isDangerMarkKind, isNeutralMarkKind,
  makeFixture, markFamilyOf, neutralMarkStrays,
} from '../../../src/sim/contract/index';
import type { Hazard, HazardEffect, HazardMarkKind, State } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
/** His body's radius: the reach of a disc that is only a mark here. */
const BODY = settingNumber('rider_body_radius_L');
/** The word as a maker writes it, the word such a patch said before it, and the point a reader splits at. */
const WORD = 'patch.cross';
const PATCH = 'patch';
const POINT = '.';
/** The word that stays the LAST of the list (T50; three tests read it there). */
const LAST = 'chevrons';
const DANGER: readonly string[] = DANGER_MARK_KINDS;
const NEUTRAL: readonly string[] = NEUTRAL_MARK_KINDS;
const WORDS: readonly string[] = HAZARD_MARK_KINDS;

/** A disc in its tell at the rider's place, a body wide, with a mark of the word given. Its attack is one name under every word: the word is the mark's alone. */
function lay(state: State, word: string, effect?: HazardEffect): Hazard {
  const f = makeFixture();
  const at = state.rider.pos;
  const tick = state.clock.tick;
  const shape = { kind: 'circle', x: at.x, y: at.y, r: BODY } as const;
  const h = addHazard(state, {
    ownerId: -1, owner: 'enemies', attack: 'laid', class: 'Graze', phase: 'tell', shape, liveAt: tick + f.ctx.ticks(BODY), endAt: tick + f.ctx.ticks(BODY),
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
  expect(at, `the line \`${line}\` in ${file}`).toBeGreaterThan(-1);
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

/** The numbers of the plan's lines of a file that hold every one of these words. */
function planLines(file: string, ...words: string[]): number[] {
  return fs.readFileSync(path.join(ROOT, file), 'utf8').split('\n')
    .map((text, i) => ({ text, line: i + 1 })).filter((row) => words.every((word) => row.text.includes(word))).map((row) => row.line);
}

describe('`patch.cross`: the word of a patch laid as a crossed X, written by its maker', () => {
  it('is a word of the rules\' list, once, among the danger families and not among the neutral ones', () => {
    expect(WORDS.filter((w) => w === WORD).length).toBe(1);
    expect([DANGER.includes(WORD), NEUTRAL.includes(WORD)]).toEqual([true, false]);
    expect([isDangerMarkKind(WORD as HazardMarkKind), isNeutralMarkKind(WORD as HazardMarkKind)]).toEqual([true, false]);
  });

  it('stands behind `patch`, and the last word of the list stays the last', () => {
    expect(DANGER.indexOf(PATCH)).toBeGreaterThan(-1);
    expect(DANGER.indexOf(WORD)).toBeGreaterThan(DANGER.indexOf(PATCH));
    expect(DANGER[DANGER.length - 1]).toBe(LAST);
  });

  it('is the patch\'s word, a point and one word more', () => {
    const parts = WORD.split(POINT);
    expect(parts.length).toBe([PATCH, WORD].length);
    expect(parts[0]).toBe(PATCH);
    expect(PATCH.includes(POINT)).toBe(false);
  });

  it('a patch that slows and carries the word breaks no rule of the neutral marks, with an effect or with none', () => {
    for (const effect of [undefined, ...HAZARD_EFFECTS]) {
      const { state } = makeFixture();
      expect([effect, neutralMarkStrays(lay(state, WORD, effect))]).toEqual([effect, false]);
    }
  });

  it('the word is state: a disc that says `patch` and one that says `patch.cross` hash two ways', () => {
    const hashes = [PATCH, WORD].map((word) => {
      const { state } = makeFixture();
      lay(state, word, 'slow');
      return hashState(state);
    });
    expect(new Set(hashes).size).toBe(hashes.length);
  });

  it('the sentence beside the list names the plan\'s line, what the word says, who writes it, on what alone, and how a reader asks for a patch', () => {
    const said = sentenceOver('src/sim/contract/types.ts', 'export const DANGER_MARK_KINDS = ');
    const line = planLines('game-plan/ENEMIES-elites.md', 'Hex-Cross Root Glyph', 'visually distinct from regular circular LA2');
    expect(line.length, 'the plan\'s line of the glyph').toBe(1);
    expect(said).toContain(`game-plan/ENEMIES-elites.md l.${line[0]}`);
    for (const bound of [
      '\'patch.cross\': a patch laid as a crossed X',
      'distinct crossed-X',
      'visually distinct from regular circular LA2 Briar Snags',
      'The word says the footprint\'s form and nothing of its look',
      'Its MAKER writes it in place of \'patch\', on the Hex-Cross Root Glyph alone',
      'the Briar Snags keep \'patch\'',
      'a reader that asks whether a mark is a patch asks markFamilyOf',
      'WRITER of \'patch.cross\':',
    ]) expect(said, bound).toContain(bound);
  });
});

describe('markFamilyOf: the family of a mark\'s word is the word before its point', () => {
  it('a word with no point is its own family: every such word of the list', () => {
    const plain = WORDS.filter((w) => !w.includes(POINT));
    expect(plain.length).toBeGreaterThan(0);
    for (const word of plain) expect([word, markFamilyOf(word)]).toEqual([word, word]);
  });

  it('a word with a point is of the family before the point, and that family is a word of the list', () => {
    const pointed = WORDS.filter((w) => w.includes(POINT));
    expect(pointed).toContain(WORD);
    for (const word of pointed) {
      const family = markFamilyOf(word);
      expect([word, family]).toEqual([word, word.slice(0, word.indexOf(POINT))]);
      expect([word, WORDS.includes(family)]).toEqual([word, true]);
      // A pointed word and its family stand in the same list: a danger word's family is a danger word.
      expect([word, DANGER.includes(family)]).toEqual([word, DANGER.includes(word)]);
    }
  });

  it('the glyph\'s word is of the family `patch`, and `patch` is its own', () => {
    expect(markFamilyOf(WORD)).toBe(PATCH);
    expect(markFamilyOf(PATCH)).toBe(PATCH);
  });

  it('a word of no list has the family before its first point, and the empty word is its own', () => {
    expect(markFamilyOf(`${WORD}${POINT}${PATCH}`)).toBe(PATCH);
    expect(markFamilyOf('')).toBe('');
  });
});
