// Two words more of a hazard's printed footprint, `sweep` and `sweep.against`, and the part of a swept fan
// that hurts (T52; the lead's ruling of Dec 6, 2026, 3:15 AM MT on the swept cone and his word of 3:29 AM MT;
// the marks' painter's lines of 3:24 and 3:48 AM MT, written as sent): a cone whose tell a bright edge
// crosses (game-plan/ENEMIES-lords.md, Vane's V1 and V5). The MAKER writes the word in Hazard.mark.kind, so
// it is a word of the rules' list first; the contract writes it on no hazard. The scene's item says the
// part already crossed in the strike in WorldItem.part, copied from the shape that hurts. No number is
// typed: each is read from the data, the state or the plan's own lines; the two turns are the two signs.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import {
  DANGER_MARK_KINDS, HAZARD_EFFECTS, HAZARD_MARK_KINDS, NEUTRAL_MARK_KINDS, addHazard, hashState, isDangerMarkKind, isNeutralMarkKind,
  makeFixture, neutralMarkStrays, sweepTurnOf, sweepWordOf,
} from '../../../src/sim/contract/index';
import type { Hazard, HazardEffect, HazardMarkKind, State } from '../../../src/sim/contract/index';
import { PI } from '../../../src/core/math';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
/** His body's radius: the reach of a fan that is only a mark here. */
const BODY = settingNumber('rider_body_radius_L');
/** The two words as a maker writes them, the word a cone said before them, and the point a painter splits at. */
const WITH = 'sweep';
const AGAINST = 'sweep.against';
const CONE = 'cone';
const POINT = '.';
/**
 * The word that stays the LAST of the list (T50): three tests read it there (tests/sim/contract/
 * mark-chevrons.test.ts, tests/sim/enemies/chevrons.test.ts, tests/sim/enemies/elites/lane-chevrons.test.ts).
 */
const LAST = 'chevrons';
/** The two ways a blade crosses: with the state's growing angle and against it. */
const TURNS = [1, -1] as const;
/** The half angle of this file's fan: half of a quarter turn. */
const HALF = PI / (TURNS.length * TURNS.length);
const DANGER: readonly string[] = DANGER_MARK_KINDS;
const NEUTRAL: readonly string[] = NEUTRAL_MARK_KINDS;
const WORDS: readonly string[] = HAZARD_MARK_KINDS;

/** A fan in its tell from the rider's place, a body long and a quarter turn wide, with a mark of the word given. Its attack is one name under every word: the word is the mark's alone. */
function lay(state: State, word: string, effect?: HazardEffect): Hazard {
  const f = makeFixture();
  const at = state.rider.pos;
  const tick = state.clock.tick;
  const shape = { kind: 'sector', x: at.x, y: at.y, rInner: 0, rOuter: BODY, dir: 0, halfAngle: HALF } as const;
  const h = addHazard(state, {
    ownerId: -1, owner: 'boss', attack: 'laid', class: 'Hit', phase: 'tell', shape, liveAt: tick + f.ctx.ticks(BODY), endAt: tick + f.ctx.ticks(BODY),
    once: true, own: {},
  });
  h.mark = { kind: word as HazardMarkKind, shape, from: tick };
  if (effect !== undefined) h.effect = effect;
  return h;
}

/** The comment over a line of a file, as one run of words: the comment's stars and line ends taken out. */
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

describe('`sweep` and `sweep.against`: the words of a cone whose tell a bright edge crosses, written by its maker', () => {
  it('each is a word of the rules\' list, once, among the danger families and not among the neutral ones', () => {
    for (const word of [WITH, AGAINST]) {
      expect([word, WORDS.filter((w) => w === word).length]).toEqual([word, 1]);
      expect([word, DANGER.includes(word), NEUTRAL.includes(word)]).toEqual([word, true, false]);
      expect([word, isDangerMarkKind(word as HazardMarkKind), isNeutralMarkKind(word as HazardMarkKind)]).toEqual([word, true, false]);
    }
  });

  it('they stand right behind `cone`, whose swept kind they are, the plain word first; every other word keeps its order and the last word stays the last', () => {
    const at = DANGER.indexOf(CONE);
    expect(at).toBeGreaterThan(-1);
    expect(DANGER.slice(at + 1, at + 1 + TURNS.length)).toEqual([WITH, AGAINST]);
    expect(DANGER[DANGER.length - 1]).toBe(LAST);
    // The list without the two keeps its ends; the order between them is held by the tests of the other words.
    const rest = DANGER.filter((w) => w !== WITH && w !== AGAINST);
    expect(rest.length).toBe(DANGER.length - TURNS.length);
    expect(rest[0]).toBe(CONE);
    expect(rest[rest.length - 1]).toBe(LAST);
  });

  it('the second word is the first, a point and one word more: a painter splits it at the point and finds the first', () => {
    const parts = AGAINST.split(POINT);
    expect(parts.length).toBe(TURNS.length);
    expect(parts[0]).toBe(WITH);
    expect(WITH.includes(POINT)).toBe(false);
  });

  it('ONE function gives a maker the word of his blade\'s turn, and one gives a reader the turn of a word: each undoes the other', () => {
    expect(TURNS.map((turn) => sweepWordOf(turn))).toEqual([WITH, AGAINST]);
    for (const turn of TURNS) expect([turn, sweepTurnOf(sweepWordOf(turn))]).toEqual([turn, turn]);
  });

  it('a word that is neither has no turn: every other word of the list, and a word of no list', () => {
    for (const word of WORDS.filter((w) => w !== WITH && w !== AGAINST)) expect([word, sweepTurnOf(word)]).toEqual([word, 0]);
    expect(sweepTurnOf(`${WITH}${POINT}`)).toBe(0);
    expect(sweepTurnOf('')).toBe(0);
  });

  it('a fan that carries either breaks no rule of the neutral marks, with an effect or with none', () => {
    for (const word of [WITH, AGAINST]) for (const effect of [undefined, ...HAZARD_EFFECTS]) {
      const { state } = makeFixture();
      expect([word, effect, neutralMarkStrays(lay(state, word, effect))]).toEqual([word, effect, false]);
    }
  });

  it('the word is state: a fan that says `cone`, one that says `sweep` and one that says `sweep.against` hash three ways', () => {
    const hashes = [CONE, WITH, AGAINST].map((word) => {
      const { state } = makeFixture();
      lay(state, word);
      return hashState(state);
    });
    expect(new Set(hashes).size).toBe(hashes.length);
  });

  it('the sentence beside the list names the plan\'s two tells by their lines, the way of each word, who writes it and what he prints', () => {
    const said = sentenceOver('src/sim/contract/types.ts', 'export const DANGER_MARK_KINDS = ');
    const first = planLines('game-plan/ENEMIES-lords.md', 'A bright edge sweeps through the fill in the blade\'s direction');
    expect(first.length, 'the plan\'s line of V1\'s tell').toBe(1);
    expect(said).toContain(`game-plan/ENEMIES-lords.md l.${first[0]}`);
    const second = planLines('game-plan/ENEMIES-lords.md', 'sweeps in the opposite direction to V1');
    expect(second.length, 'the plan\'s line of V5\'s tell').toBe(1);
    expect(said).toContain(`l.${second[0]}`);
    for (const bound of [
      '\'sweep\' and \'sweep.against\': a cone whose tell a bright edge crosses',
      '\'sweep\': through the TELL the edge crosses the cone from its side at dir less halfAngle to its side at dir plus halfAngle, WITH the state\'s growing angle',
      'clockwise on the screen',
      'evenly with the tell\'s share, and the fill follows behind it',
      '\'sweep.against\': the same from dir plus halfAngle to dir less halfAngle, against the growing angle',
      'The word says the way and nothing of the look: fill, breadth and steps are the painter\'s',
      'Its MAKER writes it, as \'patch\' and \'chevrons\'',
      'mark.shape the WHOLE fan as laid at the lock and mark.from the tell\'s tick',
      'does not move mark.shape in the strike',
      'the part that hurts on a live tick stays Hazard.shape',
      'sweepWordOf',
      'WRITER of \'sweep\' and \'sweep.against\':',
    ]) expect(said, bound).toContain(bound);
  });
});

describe('WorldItem.mark and WorldItem.part: the swept fan in the picture', () => {
  it('the contract says at `mark` that the item of either word is the printed fan, whole, in the tell and in the strike, and sends a reader to `part`', () => {
    const said = sentenceOver('src/contracts/world.ts', '  readonly mark?: string | undefined;');
    for (const bound of [
      'sweep and sweep.against',
      'a word the MAKER of a hazard writes',
      'The item is the printed fan\'s own, whole, in the tell and in the strike',
      't the share of the tell that is spent',
      'see part',
    ]) expect(said, bound).toContain(bound);
  });

  it('the contract says over `part`: on a LIVE item of the two words alone, the middle and the half angle of the part already crossed, copied from the shape that hurts', () => {
    const said = sentenceOver('src/contracts/world.ts', '  readonly part?:');
    for (const bound of [
      'kind hazard, on a LIVE item whose printed mark is sweep or sweep.against',
      'the part of the fan the blade has already crossed in the strike, which is what hurts on this tick',
      'angle its middle and arc its half angle',
      'in radians as atan2 on the state\'s ground',
      'The scene copies them from the hazard\'s shape that hurts as the rules hold it on that tick (Hazard.shape',
      'its dir and its halfAngle',
      'Nothing is reckoned from ticks and nothing is laid between two ticks',
      'Absent on an item of the two words in the tell',
      'Absent on a hazard of every other mark and on every other kind',
    ]) expect(said, bound).toContain(bound);
  });

  it('a sector\'s `dir` and `halfAngle` fit the two keys of `part` as they are (held by tsc), and an item without the key is an item as before', () => {
    const { state } = makeFixture();
    const h = lay(state, WITH);
    const shape = h.shape;
    if (shape.kind !== 'sector') throw new Error('the fan of this file is a sector');
    const part: NonNullable<WorldItem['part']> = { angle: shape.dir, arc: shape.halfAngle };
    const before: WorldItem = {
      kind: 'hazard', id: h.id, x: shape.x, y: shape.y, x2: 0, y2: 0, size: shape.rOuter, size2: shape.rInner, angle: shape.dir, arc: shape.halfAngle,
      facing: 1, look: `${shape.kind}.${h.class}`, form: 'live', t: 1, value: 0, flags: 0, mark: WITH,
    };
    const live: WorldItem = { ...before, part };
    expect(before.part).toBeUndefined();
    expect(live.part).toEqual({ angle: shape.dir, arc: shape.halfAngle });
  });
});
