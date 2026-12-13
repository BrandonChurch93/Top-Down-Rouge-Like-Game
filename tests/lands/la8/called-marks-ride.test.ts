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
// PICK (the ruling names "stands on it or enters by it" and no measure of either): the test holds the
// weakest reading, the step of the birth alone, where each first of a file stands on its mark and the others
// stand behind it outside the wall: there a mark told has a body of the call touching it, its middle no
// farther from the mark than the body's own radius. The steps after, where a first has walked off its mark
// and the others come in by it, are not held here. To undo: the one test of `empty` below.
//
// ONE TEST MORE (the lead's order of Dec 11, 2026, 2:14 PM MT, on the keeper's row O2655, which he closed on
// the reading above: "ONE TEST MORE from you, a row only if it is red: after the last body of a file has
// entered, its mark is told no longer"). A FILE here is what the land's rule made of the born
// (src/sim/enemies/formation.ts, `called`: the bodies that carry one file word, FILE_KEY; a helper it left
// plain is a file of one), and ITS MARK is the mark told at the birth that a body of it stands on.
// PICK (the order names "entered" and no measure of it): the weakest reading, the latest step that can be
// called the entry: a body has entered once its whole circle stands inside the ring wall, and a file once
// every body left of it has; from that step on the test asks that the file's mark is told on no step. A
// file whose bodies are all gone before they entered is held to nothing. To undo: the measure of `inside`
// below.
// The ride goes on from the birth until the fight tells another call (another key, by its ticks, or other
// Acolytes born), the fight ends, or the hand's cap: the next call's marks are its own.
//
// THE FORM: the fight itself is ridden on the real loop by the hand of ./hand.ts, on both bed seeds, from
// before its first call to the end of that call's watch. No number of the game is typed here: the level is
// the land's first that holds a fight of the card, by the data.

import { describe, expect, it, vi } from 'vitest';
import { hypot } from '../../../src/core/math';
import { levels } from '../../../src/data/index';
import { entryMarksOf, levelId, makeFixture } from '../../../src/sim/contract/index';
import type { LevelData } from '../../../src/sim/contract/index';
import { FILE_KEY, FORMATION_CARRIERS, FORMATION_GIANTS } from '../../../src/sim/enemies/formation';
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
  /** The files of the call that stand on a mark told at the birth, watched from there on. */
  files: Entry[];
  /** The steps ridden after the birth. */
  watched: number;
}
/** A file of the call from its birth on. */
interface Entry {
  /** The bodies of the file, by id. */
  ids: number[];
  /** The mark told at the birth that a body of the file stands on, as `x y`. */
  mark: string;
  /** The steps after the birth at which every body left of the file first stood whole inside the ring wall; -1 where none did. */
  inAt: number;
  /** The last step after the birth on which the mark was told. */
  lastTold: number;
  /** The steps on which the mark was told with the file entered. */
  toldIn: number;
}
/** A mark as the tests name it. */
const nameOf = (m: { x: number; y: number }): string => `${m.x} ${m.y}`;
const kept = new Map<string, Birth | null>();
/** One fight ridden, once, to the step its first Acolytes are born and on to the end of that call's watch; null where it calls none. */
function birthOf(c: (typeof cases)[number]): Birth | null {
  const key = `${c.fight} ${c.seed}`;
  if (kept.has(key)) return kept.get(key)!;
  let out: Birth | null = null;
  let before = [].length;
  /** The ticks of the call's key at the birth: another call's key carries others. */
  let call = '';
  rideFight(c.level, c.fight, c.seed, (events, state) => {
    const ids = new Set<number>();
    for (const e of events) if (e.type === 'enemySpawned' && e.form === 'helper' && e.body.endsWith(ACOLYTE)) ids.add(e.id);
    const told = entryMarksOf(state.boss);
    const marks = told?.marks ?? [];
    const ticks = told ? `${told.liveAt} ${told.endAt}` : '';
    if (out === null) {
      if (ids.size === [].length) {
        before = marks.length;
        return false;
      }
      const bodies = state.enemies.filter((e) => ids.has(e.id) && !e.gone);
      const touches = (b: (typeof bodies)[number], m: { x: number; y: number }): boolean => hypot(b.pos.x - m.x, b.pos.y - m.y) <= b.radius;
      // The files as the land's rule left the born: one file word a file, a body with none a file of one.
      const files = new Map<string, Entry>();
      for (const b of bodies) {
        const word = b.ai[FILE_KEY] as { id?: number } | undefined;
        const file = typeof word?.id === 'number' ? `file ${word.id}` : `body ${b.id}`;
        const at = files.get(file) ?? { ids: [], mark: '', inAt: -1, lastTold: -1, toldIn: [].length };
        at.ids.push(b.id);
        const on = marks.find((m) => touches(b, m));
        if (on && at.mark === '') at.mark = nameOf(on);
        files.set(file, at);
      }
      out = {
        born: bodies.length,
        before,
        told: marks.length,
        away: bodies.filter((b) => !marks.some((m) => touches(b, m))).length,
        empty: marks.filter((m) => !bodies.some((b) => touches(b, m))).map(nameOf),
        files: [...files.values()].filter((f) => f.mark !== ''),
        watched: [].length,
      };
      call = ticks;
      return false;
    }
    // The watch ends where the fight is over or tells another call.
    const ring = state.boss?.ring;
    if (!ring || ids.size > [].length || (told !== null && ticks !== call)) return true;
    out.watched += 1;
    const inside = (b: (typeof state.enemies)[number]): boolean => hypot(b.pos.x - ring.x, b.pos.y - ring.y) <= ring.r - b.radius;
    for (const f of out.files) {
      const left = state.enemies.filter((e) => f.ids.includes(e.id) && !e.gone);
      if (f.inAt < [].length && left.length > [].length && left.every(inside)) f.inAt = out.watched;
      if (!marks.some((m) => nameOf(m) === f.mark)) continue;
      f.lastTold = out.watched;
      if (f.inAt >= [].length) f.toldIn += 1;
    }
    return false;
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

  // The frame's (src/sim/boss/index.ts, callHelpers and keepMarks, the boss builder's). Before his cure the
  // key stood as the tell wrote it through the call's strike, whatever the rule made of the helpers born, and
  // this was an expected fail. MET by his J 122 (4176472c59fa67e519b810aa3cff6af57e049a0e, joined as
  // agent/boss-d8 89d8363b706c25bf9684347a18f62e58ce85dce7): the mark was struck on the join of the fifth
  // round, where both seeds passed.
  it.each(cases)('D8 (the lead\'s ruling ld8y of Dec 10, 2026, 7:54 AM MT; game-plan/boss-cards/LA8-dawnreach-terrace.md l.219, game-plan/ENEMIES-bosses.md l.108; met by the boss builder\'s J 122, the frame\'s key of a giant\'s call): $card, seed $seed: on the step of the birth no mark is told that no body of the call stands on', (c) => {
    const birth = birthOf(c);
    expect(birth).not.toBeNull();
    expect(birth!.empty).toEqual([]);
  });

  it.each(cases)('O2655 (the lead\'s order of Dec 11, 2026, 2:14 PM MT): $card, seed $seed: files of the call stand on marks at the birth, some file enters whole through the wall while the ride watches, and from the step its last body has entered a file\'s mark is told on no step', (c) => {
    const birth = birthOf(c);
    expect(birth).not.toBeNull();
    expect(birth!.files.length).toBeGreaterThan([].length);
    const entered = birth!.files.filter((f) => f.inAt >= [].length);
    expect(entered.length).toBeGreaterThan([].length);
    // The watch went on after the last entry it saw: the marks had steps to be told on.
    expect(birth!.watched).toBeGreaterThan(Math.max(...entered.map((f) => f.inAt)));
    expect(birth!.files.filter((f) => f.toldIn > [].length).map((f) => `the mark ${f.mark}: its file of ${f.ids.length} had entered ${f.inAt} steps after the birth, and it was told on ${f.toldIn} steps from there, the last ${f.lastTold} steps after the birth`)).toEqual([]);
  });
});
