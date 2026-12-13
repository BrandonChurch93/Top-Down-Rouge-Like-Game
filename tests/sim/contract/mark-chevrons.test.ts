// One word more of a hazard's printed footprint, `chevrons` (the lead's row of Dec 5, 2026, 5:15 PM MT and
// his yes of 8:05 PM MT; agreed by the scene's builder and the marks' painter at 5:06 PM MT, the painter's
// line of 7:58 PM MT): the lane whose tell is the plan's way A, travelling chevrons
// (game-plan/ENEMIES-behaviours.md, the table of the two ways). Its MAKER writes it in Hazard.mark.kind, so
// it is a word of the rules' list first; the contract writes it on no hazard. No number is typed: each is
// read from the data, the state or the plan's own lines.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import {
  DANGER_MARK_KINDS, HAZARD_EFFECTS, HAZARD_MARK_KINDS, NEUTRAL_MARK_KINDS, addHazard, hashState, isDangerMarkKind, isNeutralMarkKind,
  makeFixture, neutralMarkStrays,
} from '../../../src/sim/contract/index';
import type { Hazard, HazardEffect, HazardMarkKind, State } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
/** His body's radius: the half width and the reach of a lane that is only a mark here. */
const BODY = settingNumber('rider_body_radius_L');
/** The word as a maker writes it, and the word such a lane said before it. */
const WORD = 'chevrons';
const LANE = 'lane';
const DANGER: readonly string[] = DANGER_MARK_KINDS;
const NEUTRAL: readonly string[] = NEUTRAL_MARK_KINDS;
const WORDS: readonly string[] = HAZARD_MARK_KINDS;

/** A lane in its tell from the rider's place, a body long and a body wide, with a mark of the word given. Its attack is one name under every word: the word is the mark's alone. */
function lay(state: State, word: string, effect?: HazardEffect): Hazard {
  const f = makeFixture();
  const at = state.rider.pos;
  const tick = state.clock.tick;
  const shape = { kind: 'box', x: at.x + BODY, y: at.y, hx: BODY, hy: 0, w: BODY } as const;
  const h = addHazard(state, {
    ownerId: -1, owner: 'enemies', attack: 'laid', class: 'Hit', phase: 'tell', shape, liveAt: tick + f.ctx.ticks(BODY), endAt: tick + f.ctx.ticks(BODY),
    once: true, own: {},
  });
  h.mark = { kind: word as HazardMarkKind, shape, from: tick };
  if (effect !== undefined) h.effect = effect;
  return h;
}

/** The sentence beside the list in src/sim/contract/types.ts, as one run of words. */
function sentence(): string {
  const text = fs.readFileSync(path.join(ROOT, 'src/sim/contract/types.ts'), 'utf8');
  const at = text.indexOf('export const DANGER_MARK_KINDS = ');
  expect(at, 'the line of DANGER_MARK_KINDS in src/sim/contract/types.ts').toBeGreaterThan(-1);
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/\s+/g, ' ').trim();
}

/** The numbers of the plan's lines of a file that hold every one of these words. */
function planLines(file: string, ...words: string[]): number[] {
  return fs.readFileSync(path.join(ROOT, file), 'utf8').split('\n')
    .map((text, i) => ({ text, line: i + 1 })).filter((row) => words.every((word) => row.text.includes(word))).map((row) => row.line);
}

describe('`chevrons`: the word of a lane whose tell is travelling chevrons, written by its maker', () => {
  it('is a word of the rules\' list, once, among the danger families and not among the neutral ones', () => {
    expect(WORDS.filter((w) => w === WORD).length).toBe(1);
    expect([DANGER.includes(WORD), NEUTRAL.includes(WORD)]).toEqual([true, false]);
    expect([isDangerMarkKind(WORD as HazardMarkKind), isNeutralMarkKind(WORD as HazardMarkKind)]).toEqual([true, false]);
  });

  it('stands at the end of the danger list: every word that stood before it stands where it stood', () => {
    expect(DANGER[DANGER.length - 1]).toBe(WORD);
    expect(DANGER.indexOf(LANE)).toBeGreaterThan(-1);
    expect(DANGER.indexOf(LANE)).toBeLessThan(DANGER.indexOf(WORD));
  });

  it('a lane that carries it breaks no rule of the neutral marks, with an effect or with none', () => {
    for (const effect of [undefined, ...HAZARD_EFFECTS]) {
      const { state } = makeFixture();
      expect([effect, neutralMarkStrays(lay(state, WORD, effect))]).toEqual([effect, false]);
    }
  });

  it('the word is state: the hash of a lane that says it is not the hash of the same lane that says `lane`', () => {
    const hashes = [LANE, WORD].map((word) => {
      const { state } = makeFixture();
      lay(state, word);
      return hashState(state);
    });
    expect(new Set(hashes).size).toBe(hashes.length);
  });

  it('the sentence beside the list names the plan\'s way A by its line, who writes the word, which lanes do not carry it and what a reader of `lane` must take with it', () => {
    const said = sentence();
    const wayA = planLines('game-plan/ENEMIES-behaviours.md', '**A**: travelling chevrons');
    expect(wayA.length, 'the rows of the plan\'s table that give way A').toBe(1);
    expect(said).toContain(`game-plan/ENEMIES-behaviours.md l.${wayA[0]}`);
    const two = planLines('game-plan/ENEMIES-behaviours.md', 'two chevrons slide down the line');
    expect(two.length, 'the plan\'s line of the Charge lane\'s two chevrons').toBe(1);
    expect(said).toContain(`l.${two[0]}`);
    for (const bound of [
      '\'chevrons\': a lane whose tell is the plan\'s way A, travelling chevrons',
      'It says the way of the tell and neither a count nor a fill: those are the painter\'s',
      'Its maker writes it in place of \'lane\', on the lanes the plan gives way A alone',
      'A lane of way B (the Heavy Ram, a boss\'s Stampede lane) keeps \'lane\', and the Crow Sweep keeps \'stampede\'',
      'A reader that asks a mark whether it is a lane takes \'chevrons\' with \'lane\' (src/scenes/level/footprint.ts, CUT_BEHIND)',
      'WRITER of \'chevrons\':',
    ]) expect(said, bound).toContain(bound);
  });
});
