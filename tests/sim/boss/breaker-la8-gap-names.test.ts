// THE GOLD-SEAM TITAN'S GAPS ARE ASKED OF THE DATA BY THEIR NAMES (the keeper's row O2480; the Breaker's
// builder's yes and loan of Dec 10, 2026, 6:55 AM MT: "the count by COUNT_WORDS and the "degrees each"
// pattern go; `titan.quake_gaps` and `titan.quake_gap_deg` are read by name; the throw where the count is not
// the compass points stays").
//
// THE PLAN: game-plan/boss-cards/LA8-dawnreach-terrace.md, the Titan's row of the kit card B3, the cell
// Overrides. The data holds the count and the width under two names of the prose (tests/data/
// titan-quake-gaps.test.ts holds them to the plan's line). The signature (src/sim/boss/breaker-la8.ts,
// quakeGaps) read the width off the cell's raw words by a pattern of its own and the count off a list of
// count words, by a marked pick ("To undo: read the pipeline's own name of the width from src/data/ here, the
// day it stands in a main").
//
// HELD, with the data's two names answered by this file in the data's place (every other name and every
// other reader of the data is the real one):
//  - a count that is not the compass's count of points stops the first Quake by name;
//  - a width other than the card's is the width the Quake's cast leaves: the code asks the name;
//  - the file's code (its comments apart) holds neither the pattern of the card's raw words nor the table of
//    the boss cards.
// THE ORDER MATTERS: the signature keeps a body's width once read, and a count that stops it keeps none; so
// the count is tried first. No number of the game is typed: what is answered is made of the data's own value.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { levels, proseNumber } from '../../../src/data/index';
import type { ProseValueName } from '../../../src/data/index';
import type { Hazard, LevelId } from '../../../src/sim/contract/index';
import { bossFixture, enter, own, radians, untilPhase } from './helpers';
import type { BossFixture } from './helpers';

/** This file's own limit for a test of the boss's fixture, in milliseconds. No number of the game. */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** The data's names of the Titan's gaps (pipeline/views.where.tsv; tests/data/titan-quake-gaps.test.ts): names. */
const COUNT = 'titan.quake_gaps' as ProseValueName;
const DEGREES = 'titan.quake_gap_deg' as ProseValueName;
/** The Quake's card in the kit (ENEMIES-bosses.md l.277, "Card B3: Quake Stomp"): a name. */
const QUAKE_CARD = 'B3';
/** The land whose card asks the gap set (LA8-dawnreach-terrace.md): its number, read off the plan's file name. */
const LAND = 8;
/** Degrees in a quarter of a turn, from one compass point to the next: the unit's own measure, no number of the game. */
const QUARTER_TURN_DEG = 90;
/** The signature's file. */
const FILE = 'src/sim/boss/breaker-la8.ts';

/** What this file answers in the data's place, by name; empty: the data's own. */
const answered = vi.hoisted(() => new Map<string, number>());
vi.mock('../../../src/data/index', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/data/index')>();
  return { ...real, proseNumber: (name: ProseValueName): number => answered.get(name) ?? real.proseNumber(name) };
});

/** The Titan in its ring: the first Breaker's fight of the land, in the data's order. */
function titan(): BossFixture {
  for (const lv of levels.find((l) => l.number === LAND)!.levels) {
    const fight = lv.fights.findIndex((x) => x.role === 'Breaker');
    if (fight < 0) continue;
    const f = bossFixture({ level: `LA${LAND}.${lv.level}` as LevelId });
    enter(f, fight);
    expect(own(f).kind).toBe('breaker');
    return f;
  }
  throw new Error(`land ${LAND} has no Breaker`);
}

/** The hazards of the Quake that stand: the cast. */
const cast = (f: BossFixture): Hazard[] => f.state.hazards.filter((h) => h.owner === 'boss' && h.card === QUAKE_CARD && h.phase !== 'spent');

describe('the Gold-Seam Titan\'s gaps by the data\'s names (breaker-la8.ts, quakeGaps; O2480)', () => {
  it('a count of the data that is not the compass\'s count of points stops the first Quake by name', () => {
    answered.clear();
    answered.set(COUNT, proseNumber(COUNT) + 1);
    const f = titan();
    expect(() => untilPhase(f, 'tell', 'quake')).toThrow(/compass points/);
    answered.clear();
  });

  it('the width the data names is the width the Quake\'s cast leaves at each gap', () => {
    answered.clear();
    // Another width than the card's, made of the data's own: midway between it and the quarter turn from one
    // compass point to the next, so wider than the card's (a narrower gap may be no way out, and then the kit
    // tells no Quake: LR29) and the gaps still do not meet.
    const degrees = (proseNumber(DEGREES) + QUARTER_TURN_DEG) / 2;
    expect(degrees).toBeGreaterThan(proseNumber(DEGREES));
    answered.set(DEGREES, degrees);
    const f = titan();
    untilPhase(f, 'tell', 'quake');
    const pieces = cast(f);
    expect(pieces.length).toBe(proseNumber(COUNT));
    let angle = 0;
    for (const p of pieces) {
      if (p.shape.kind !== 'sector') throw new Error('a piece of the Quake is a ' + p.shape.kind + ', no fan');
      angle += 2 * p.shape.halfAngle;
    }
    // The fans and the gaps make the whole turn: each gap is as wide as the data's name says.
    expect(angle).toBeCloseTo(2 * Math.PI - pieces.length * radians(degrees), 9);
    answered.clear();
  });

  it('the file\'s code holds neither a pattern of the card\'s raw words nor the table of the boss cards, and asks both names', () => {
    const text = readFileSync(new URL(`../../../${FILE}`, import.meta.url), 'utf8');
    // The code without its comments: a block comment, and a line that is a comment whole.
    const code = text.replace(/\/\*[\s\S]*?\*\//g, '').split('\n').filter((l) => !/^\s*\/\//.test(l)).join('\n');
    expect(code).toContain(`'${COUNT}'`);
    expect(code).toContain(`'${DEGREES}'`);
    expect(code).not.toMatch(/\bbossCards\b/);
    expect(code).not.toMatch(/\.match\(|\.exec\(|new RegExp/);
  });
});
