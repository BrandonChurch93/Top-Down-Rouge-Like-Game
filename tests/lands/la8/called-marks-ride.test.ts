// D8 of Land 8. The entry marks of the Giant Marble Acolyte's Warcry Rally, on the step its Acolytes are
// born: a mark is told on from there only where a body stands on it.
//
// THE PLAN: game-plan/boss-cards/LA8-dawnreach-terrace.md l.219 ("Mark: Shockwave ring from its body and six
// dashed grey entry marks. Called Acolytes: they carry the land rule as their regular does: the six arrive
// in files of up to three, 0.80 L apart"); game-plan/ENEMIES-bosses.md l.108 ("Helpers enter at least 2 L
// from the rider through the ring wall or on an entry mark: a dashed grey circle, not the danger colour,
// because it does not hurt"), l.628 ("entry marks (dashed grey) at six points of the ring wall"), l.630
// ("Strike, 0.5 s: ... Six regulars enter at the marks").
//
// THE RULING (the lead's ld8y of Dec 10, 2026, 7:54 AM MT, on the still of pick (2) of
// src/sim/enemies/formation.ts, `called`): "pick (2) STANDS and the six marks of the tell stand, as the plan
// has both ... Six are called and six come. ONE TERM: from the step of the birth on a mark is drawn only
// where a body stands on it or enters by it; the marks of the followers that left for their places behind
// their first end at the birth step, so that no empty mark stands and promises an entry."
//
// MEASURED Dec 10, 2026, 8:00 AM MT, before any cure, by a scratch ride of this fight in the land's first
// level that holds it, on both bed seeds: on the step the six Acolytes are born the fight still tells six
// marks; a body stands on two of them on the first seed and on three on the second; the others are told
// empty until the call's hazard ends, which is the card's Strike after the birth
// (src/sim/boss/index.ts, keepMarks: "a giant's marks stand through its strike").
//
// CURED (the boss builder's mail of Dec 10, 2026, 9:42 AM MT, STATED by it: his head
// 89d8363b706c25bf9684347a18f62e58ce85dce7, src/sim/boss/index.ts, `marksAtBirth` in callHelpers): on the
// step the helpers are born the fight's key keeps the marks a body of the call stands on, by this test's
// own measure, in their order; with none left the key is deleted. The two rows that stood as expected
// failures are plain from this sha on, by the lead's word ld8z of Dec 10, 2026, 9:50 AM MT: this sha lands
// in the round of his head and never without it (alone it is red).
//
// PICK (the ruling names "stands on it or enters by it" and no measure of either): the test holds the
// weakest reading, the step of the birth alone, where each first of a file stands on its mark and the others
// stand behind it outside the wall: there a mark told has a body of the call touching it, its middle no
// farther from the mark than the body's own radius. The steps after, where a first has walked off its mark
// and the others come in by it, are not held here. To undo: the one test of `empty` below.
//
// THE FORM: the fight itself is ridden on the real loop by the hand of ./hand.ts, on both bed seeds, to the
// step of its first call's birth and no farther. No number of the game is typed here: the level is the
// land's first that holds a fight of the card, by the data.

import { describe, expect, it, vi } from 'vitest';
import { hypot } from '../../../src/core/math';
import { levels } from '../../../src/data/index';
import { entryMarksOf, levelId, makeFixture } from '../../../src/sim/contract/index';
import type { LevelData } from '../../../src/sim/contract/index';
import { FORMATION_CARRIERS, FORMATION_GIANTS } from '../../../src/sim/enemies/formation';
import { BED_SEEDS, HAND_MS, rideFight } from './hand';

vi.setConfig({ testTimeout: HAND_MS });

/** The land of this folder, by its code in the plan's tables. */
const LAND = 'LA8';
/** The giant whose call this is (the card's heading, l.209). */
const CALLER = FORMATION_GIANTS.file;

const { data } = makeFixture();
/** The land's first level with a fight of the giant. */
const level = levels
  .flatMap((land) => land.levels.map((l): LevelData => data.level(levelId({ land: land.number, level: l.level }))))
  .filter((l) => l.landCode === LAND && l.fights.some((f) => f.card === CALLER))
  .reduce((a, b) => (b.level < a.level ? b : a));
/** The carrier of the file, as the data's id words it (src/sim/enemies/formation.ts, FORMATION_CARRIERS.file). */
const ACOLYTE = FORMATION_CARRIERS.file.toLowerCase().split(' ').join('_');

/** Each fight of the giant in the level, on each seed of the bed. */
const cases = level.fights.map((f, i) => ({ card: f.card, fight: i })).filter((f) => f.card === CALLER)
  .flatMap((f) => BED_SEEDS.map((seed) => ({ ...f, level: level.id, seed })));

/** What the step of the first call's birth held. */
interface Birth {
  /** The Acolytes born as helpers on that step. */
  born: number;
  /** The marks the fight told on the step before. */
  before: number;
  /** The marks the fight tells on the step of the birth. */
  told: number;
  /** Of the born, those that touch no mark told: the ones that left theirs for a place behind a first. */
  away: number;
  /** Of the marks told, those no body of the call touches, as `x y`. */
  empty: string[];
}
const kept = new Map<string, Birth | null>();
/** One fight ridden, once, to the step its first Acolytes are born; null where it calls none. */
function birthOf(c: (typeof cases)[number]): Birth | null {
  const key = `${c.fight} ${c.seed}`;
  if (kept.has(key)) return kept.get(key)!;
  let out: Birth | null = null;
  let before = [].length;
  rideFight(c.level, c.fight, c.seed, (events, state) => {
    const ids = new Set<number>();
    for (const e of events) if (e.type === 'enemySpawned' && e.form === 'helper' && e.body.endsWith(ACOLYTE)) ids.add(e.id);
    const marks = entryMarksOf(state.boss)?.marks ?? [];
    if (ids.size === [].length) {
      before = marks.length;
      return false;
    }
    const bodies = state.enemies.filter((e) => ids.has(e.id) && !e.gone);
    const touches = (b: (typeof bodies)[number], m: { x: number; y: number }): boolean => hypot(b.pos.x - m.x, b.pos.y - m.y) <= b.radius;
    out = {
      born: bodies.length,
      before,
      told: marks.length,
      away: bodies.filter((b) => !marks.some((m) => touches(b, m))).length,
      empty: marks.filter((m) => !bodies.some((b) => touches(b, m))).map((m) => `${m.x} ${m.y}`),
    };
    return true;
  });
  kept.set(key, out);
  return out;
}

describe('Land 8: the entry marks of the Giant Marble Acolyte\'s Warcry Rally on the step its Acolytes are born, ridden by the test\'s hand on both bed seeds', () => {
  it.each(cases)('$card, seed $seed: the call is told by its marks, Acolytes are born of it, and some of them stand off every mark (the others of a file, behind its first)', (c) => {
    const birth = birthOf(c);
    expect(birth).not.toBeNull();
    expect(birth!.before).toBeGreaterThan([].length);
    expect(birth!.born).toBeGreaterThan([].length);
    expect(birth!.away).toBeGreaterThan([].length);
  });

  // The frame's (src/sim/boss/index.ts, callHelpers, the boss builder's): at the birth the key keeps the
  // marks a body of the call stands on and no other.
  it.each(cases)('D8 (the lead\'s ruling ld8y of Dec 10, 2026, 7:54 AM MT; game-plan/boss-cards/LA8-dawnreach-terrace.md l.219, game-plan/ENEMIES-bosses.md l.108): $card, seed $seed: on the step of the birth no mark is told that no body of the call stands on', (c) => {
    const birth = birthOf(c);
    expect(birth).not.toBeNull();
    expect(birth!.empty).toEqual([]);
  });
});
