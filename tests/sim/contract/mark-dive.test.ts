// One word more of a hazard's printed footprint, `dive` (the lead's order of Dec 9, 2026, 10:08 AM MT): the
// Landing ring of a Flier's Dive, whose tell is the plan's way A of a Landing ring, rotating ticks
// (game-plan/ENEMIES-behaviours.md, the table of the two ways, and the Dive's own Tell). Its MAKER writes it
// in Hazard.mark.kind, so it is a word of the rules' list first; the contract writes it on no hazard.
// The same order's second part is held here too: the words of H2 at Hazard.group say whose duty a later
// `once` mark of the same cast is.
// No number is typed: each is read from the data, the state or the plan's own lines.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import {
  DANGER_MARK_KINDS, HAZARD_EFFECTS, HAZARD_MARK_KINDS, NEUTRAL_MARK_KINDS, addHazard, frontStrays, hashState, isDangerMarkKind,
  isNeutralMarkKind, makeFixture, markFamilyOf, markFrontOf, neutralMarkStrays, sweepStrays,
} from '../../../src/sim/contract/index';
import type { Hazard, HazardEffect, HazardMarkKind, State } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
/** His body's radius: the size of a ring that is only a mark here. */
const BODY = settingNumber('rider_body_radius_L');
/** The word as a maker writes it, the word of a ring, and the ring's word with a point, behind which it stands. */
const WORD = 'dive';
const RING = 'ring';
const KIN = 'ring.front';
const DANGER: readonly string[] = DANGER_MARK_KINDS;
const NEUTRAL: readonly string[] = NEUTRAL_MARK_KINDS;
const WORDS: readonly string[] = HAZARD_MARK_KINDS;
const TYPES = 'src/sim/contract/types.ts';
const PLAN = 'game-plan/ENEMIES-behaviours.md';

/** A round mark in its tell at the rider's place, a body wide, with a mark of the word given. Its attack is one name under every word: the word is the mark's alone. */
function lay(state: State, word: string, effect?: HazardEffect): Hazard {
  const f = makeFixture();
  const at = state.rider.pos;
  const tick = state.clock.tick;
  const shape = { kind: 'circle', x: at.x, y: at.y, r: BODY } as const;
  const h = addHazard(state, {
    ownerId: -ONCE, owner: 'enemies', attack: 'laid', class: 'Hit', phase: 'tell', shape, liveAt: tick + f.ctx.ticks(BODY), endAt: tick + f.ctx.ticks(BODY),
    once: true, own: {},
  });
  h.mark = { kind: word as HazardMarkKind, shape, from: tick };
  if (effect !== undefined) h.effect = effect;
  return h;
}

/** The comment that stands over a line of src/sim/contract/types.ts, as one run of words. */
function sentenceOver(line: string): string {
  const text = fs.readFileSync(path.join(ROOT, TYPES), 'utf8');
  const at = text.indexOf(line);
  expect(at, `the line "${line}" in ${TYPES}`).toBeGreaterThan(-ONCE);
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/\s+/g, ' ').trim();
}

/** The numbers of the plan's lines of a file that hold every one of these words. */
function planLines(file: string, ...words: string[]): number[] {
  return fs.readFileSync(path.join(ROOT, file), 'utf8').split('\n')
    .map((text, i) => ({ text, line: i + ONCE })).filter((row) => words.every((word) => row.text.includes(word))).map((row) => row.line);
}

describe('`dive`: the word of the Landing ring of a Flier\'s Dive, written by its maker', () => {
  it('is a word of the rules\' list, once, among the danger families and not among the neutral ones', () => {
    expect(WORDS.filter((w) => w === WORD).length).toBe(ONCE);
    expect([DANGER.includes(WORD), NEUTRAL.includes(WORD)]).toEqual([true, false]);
    expect([isDangerMarkKind(WORD as HazardMarkKind), isNeutralMarkKind(WORD as HazardMarkKind)]).toEqual([true, false]);
  });

  it('stands right behind `ring.front`, the ring\'s kin together, and not at the list\'s end, where another word is read', () => {
    expect(DANGER.indexOf(KIN)).toBeGreaterThan(-ONCE);
    expect(DANGER[DANGER.indexOf(KIN) + ONCE]).toBe(WORD);
    expect(DANGER[DANGER.length - ONCE]).not.toBe(WORD);
  });

  it('is a family of its own with no front: no reader takes it for a ring by its word, and no pointed word hangs on it', () => {
    expect(markFamilyOf(WORD)).toBe(WORD);
    expect(markFrontOf(WORD)).toBeNull();
    expect(WORDS.filter((w) => w !== WORD && markFamilyOf(w) === WORD)).toEqual([]);
  });

  it('a ring that carries it breaks no rule of the marks, with an effect or with none', () => {
    for (const effect of [undefined, ...HAZARD_EFFECTS]) {
      const { state } = makeFixture();
      const h = lay(state, WORD, effect);
      expect([effect, neutralMarkStrays(h), frontStrays(h), sweepStrays(h)]).toEqual([effect, false, [], []]);
    }
  });

  it('the word is state: the hash of a ring that says it is not the hash of the same ring that says `ring`', () => {
    const hashes = [RING, WORD].map((word) => {
      const { state } = makeFixture();
      lay(state, word);
      return hashState(state);
    });
    expect(new Set(hashes).size).toBe(hashes.length);
  });

  it('the sentence beside the list names the plan\'s way A of a Landing ring and the Dive\'s Tell by their lines, what the word says and who will write it', () => {
    const said = sentenceOver('export const DANGER_MARK_KINDS = ');
    const wayA = planLines(PLAN, 'Flier Dive: Landing ring', '**A**: rotating ticks');
    expect(wayA.length, 'the rows of the plan\'s table that give a Landing ring way A').toBe(ONCE);
    expect(said).toContain(`${PLAN} l.${wayA[NONE]}`);
    const tell = planLines(PLAN, 'Two bright ticks turn clockwise across a still outer edge');
    expect(tell.length, 'the plan\'s line of the Dive\'s Tell').toBe(ONCE);
    expect(said).toContain(`l.${tell[NONE]}`);
    for (const bound of [
      '\'dive\': the Landing ring of a Flier\'s Dive',
      'It says the way of the tell and nothing of how the ring lands',
      'Its maker writes it on the ring of a Dive, and on each of the two rings of an Echo Dive',
      'A Landing ring of way B keeps the word it has',
      'WRITER of \'dive\':',
    ]) expect(said, bound).toContain(bound);
  });
});

describe('H2, a later `once` mark of the same cast: the words say whose duty it is', () => {
  it('the sentence at Hazard.group says that its maker sets groupUntil past the step that mark goes live, and what comes of none', () => {
    const said = sentenceOver('  group?: number;');
    for (const bound of [
      'A maker who lays a later `once` mark of the same cast',
      'sets `groupUntil` past the step that mark goes live',
      'With none, such a mark still in its tell when the hit lands',
    ]) expect(said, bound).toContain(bound);
  });
});
