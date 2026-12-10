// One word more of a hazard's printed footprint, `ticks` (the lead's order ct33 of Dec 9, 2026, 2:55 PM MT:
// "the marks painters word ticks into DANGER_MARK_KINDS ... a failing test first"; "as dive was ruled"): the
// Shockwave ring of a boss or a lord whose tell is the plan's way A, ticks (game-plan/ENEMIES-behaviours.md,
// the table of the two ways; game-plan/ENEMIES-bosses.md, the Quake Stomp's Tell). Its MAKER writes it in
// Hazard.mark.kind, so it is a word of the rules' list first; the contract writes it on no hazard.
// No number is typed: each is read from the data, the state or the plan's own lines.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import {
  DANGER_MARK_KINDS, HAZARD_EFFECTS, HAZARD_MARK_KINDS, NEUTRAL_MARK_KINDS, addHazard, frontStrays, hashState, isDangerMarkKind,
  isNeutralMarkKind, makeFixture, markFamilyOf, markFrontOf, neutralMarkStrays, sweepStrays,
} from '../../../src/sim/contract/index';
import type { AnyShape, Hazard, HazardEffect, HazardMarkKind, State } from '../../../src/sim/contract/index';
import { PI } from '../../../src/core/math';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
/** His body's radius: the measure of a band that is only a mark here. */
const BODY = settingNumber('rider_body_radius_L');
/** The word as a maker writes it, the word it stands behind in the list, and the word of a ring. */
const WORD = 'ticks';
const BEFORE = 'dive';
const RING = 'ring';
/** The name of the stand-in attack, the same under either word, so that two states differ by the mark's word alone. */
const ATTACK = 'a stand-in band';
const DANGER: readonly string[] = DANGER_MARK_KINDS;
const NEUTRAL: readonly string[] = NEUTRAL_MARK_KINDS;
const WORDS: readonly string[] = HAZARD_MARK_KINDS;
const TYPES = 'src/sim/contract/types.ts';
const WAYS = 'game-plan/ENEMIES-behaviours.md';
const CARD = 'game-plan/ENEMIES-bosses.md';

/** The two forms a band of the word takes: a fan with a hole and a way out left open (no measure of the game: the fan is the whole round less a body's breadth of angle), and a whole ring. */
function bands(state: State): AnyShape[] {
  const at = state.rider.pos;
  return [
    { kind: 'sector', x: at.x, y: at.y, rInner: BODY, rOuter: BODY + BODY, dir: NONE, halfAngle: PI - BODY },
    { kind: 'ring', x: at.x, y: at.y, rInner: BODY, rOuter: BODY + BODY },
  ];
}

/** A mark in its tell about the rider's place, with a mark of the word given. */
function lay(state: State, word: string, shape: AnyShape, effect?: HazardEffect): Hazard {
  const f = makeFixture();
  const tick = state.clock.tick;
  const h = addHazard(state, {
    ownerId: -ONCE, owner: 'boss', attack: ATTACK, class: 'Hit', phase: 'tell', shape, liveAt: tick + f.ctx.ticks(BODY), endAt: tick + f.ctx.ticks(BODY),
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

describe('`ticks`: the word of a Shockwave ring whose tell is the plan\'s way A, written by its maker', () => {
  it('is a word of the rules\' list, once, among the danger families and not among the neutral ones', () => {
    expect(WORDS.filter((w) => w === WORD).length).toBe(ONCE);
    expect([DANGER.includes(WORD), NEUTRAL.includes(WORD)]).toEqual([true, false]);
    expect([isDangerMarkKind(WORD as HazardMarkKind), isNeutralMarkKind(WORD as HazardMarkKind)]).toEqual([true, false]);
  });

  it('stands right behind `dive`, the ring\'s kin together, and not at the list\'s end, where another word is read', () => {
    expect(DANGER.indexOf(BEFORE)).toBeGreaterThan(-ONCE);
    expect(DANGER[DANGER.indexOf(BEFORE) + ONCE]).toBe(WORD);
    expect(DANGER[DANGER.length - ONCE]).not.toBe(WORD);
  });

  it('is a family of its own with no front: no reader takes it for a ring by its word, and no pointed word hangs on it', () => {
    expect(markFamilyOf(WORD)).toBe(WORD);
    expect(markFrontOf(WORD)).toBeNull();
    expect(WORDS.filter((w) => w !== WORD && markFamilyOf(w) === WORD)).toEqual([]);
  });

  it('a band that carries it, a fan with its hole and its way out or a whole ring, breaks no rule of the marks, with an effect or with none', () => {
    for (const effect of [undefined, ...HAZARD_EFFECTS]) {
      const { state } = makeFixture();
      for (const shape of bands(state)) {
        const h = lay(state, WORD, shape, effect);
        expect([effect, shape.kind, neutralMarkStrays(h), frontStrays(h), sweepStrays(h)]).toEqual([effect, shape.kind, false, [], []]);
      }
    }
  });

  it('the word is state: the hash of a band that says it is not the hash of the same band that says `ring`', () => {
    const hashes = [RING, WORD].map((word) => {
      const { state } = makeFixture();
      lay(state, word, bands(state).at(-ONCE)!);
      return hashState(state);
    });
    expect(new Set(hashes).size).toBe(hashes.length);
  });

  it('the sentence beside the list names the plan\'s way A of a Shockwave ring and the Quake Stomp\'s Tell by their lines, what the word says and who will write it', () => {
    const said = sentenceOver('export const DANGER_MARK_KINDS = ');
    const ways = planLines(WAYS, 'Boss or lord Shockwave ring', '**A/B**: tick or radial fill');
    expect(ways.length, 'the rows of the plan\'s table that give a Shockwave ring its two ways').toBe(ONCE);
    expect(said).toContain(`${WAYS} l.${ways[NONE]}`);
    const tell = planLines(CARD, 'Shockwave ring (FX6-8, way A', 'Short ticks run outward along the band');
    expect(tell.length, 'the plan\'s line of the Quake Stomp\'s Tell').toBe(ONCE);
    expect(said).toContain(`${CARD} l.${tell[NONE]}`);
    for (const bound of [
      '\'ticks\': the Shockwave ring of a boss or a lord whose tell is the plan\'s way A',
      '"Short ticks run outward along the band"',
      'It says the way of the tell and nothing of how the band strikes',
      'Its maker writes it on the band of a card whose Tell says way A',
      'a Shockwave ring of way B keeps the word it has, or none',
      'WRITER of \'ticks\':',
    ]) expect(said, bound).toContain(bound);
  });
});
