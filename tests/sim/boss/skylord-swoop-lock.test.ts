// The 'lock' of the Swoop's lane and of each lane of the Cross Swoop (the contract, src/sim/contract/events.ts
// l.10 to l.16: "'lock' when a tell locks", "'lock' and 'end' are sent only by a card whose cue needs them").
// The data keys the end of a loop to it for one Skylord (src/data/sound-ends.json; game-plan/sound/cues.tsv,
// the wing buzz: "the cut is the moment the loop stops, at the lock of the S1 tell (and of each lane of S4)"),
// and before this file's cure nothing of src/sim/boss said the beat (O703 of the mapper's list).
//
// Held here, on the REAL boss module (src/sim/boss/index.ts with its look, beats.ts sayMarks) for every
// Skylord's fight of the data, both forms:
//   - a body the data keys a line to says one 'lock' a lane, on the first tick of that lane's tell (ENEMIES-
//     bosses.md l.152: a mark locks "at the first moment of its tell"): the Swoop's lane, the Cross Swoop's
//     first lane, and its second lane when its fill starts (l.465, l.468 "second tell from the end of the
//     first dive");
//   - a body the data keys no line to says none.
// No body, no card's name and no number of the game is typed: the keyed bodies are read from the data.
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file, in milliseconds: a named number of the file's own (the lead's
// rule 1 of Dec 4, 2026, 1:22 AM MT: no test file stands on vitest's own 5,000). No number of the game.
const FILE_MS = 240_000;
vi.setConfig({ testTimeout: FILE_MS });
import { SOUND_KEY_JOIN, kitCard, levels, soundEnds, soundTriggers } from '../../../src/data/index';
import type { AttackBeat, LevelId } from '../../../src/sim/contract/index';
import { bossFixture, catalogueId, enter, tick } from './helpers';

/** The two cards' own names, as their hazards carry them. */
const SWOOP = kitCard('S1').name;
const CROSS = kitCard('S4').name;
const LOCK: AttackBeat = 'lock';
const TELL: AttackBeat = 'tell';
const TRIGGER = 'attackBeat';
const keyOf = (body: string, attack: string): string => body + SOUND_KEY_JOIN + attack + SOUND_KEY_JOIN + LOCK;
/** True for a body and a card the data keys a line to the 'lock' for, a start or an end. */
const keyed = (body: string, attack: string): boolean =>
  [...Object.values(soundTriggers.cues), ...Object.values(soundEnds.ends)].flat().some((l) => l.trigger === TRIGGER && l.key === keyOf(body, attack));
/** The lanes a ride waits for: the Swoop twice, so that "once a lane" is seen twice; the Cross Swoop's two. */
const SWOOPS = [SWOOP, SWOOP].length;
const CROSS_LANES = [CROSS, CROSS].length;

interface Where { level: LevelId; fight: number; land: number; strong: boolean; body: string }
/** Every land's first fight of a Skylord, in each form the data holds, with its card's body of the catalogue. */
const FIGHTS: Where[] = levels.flatMap((land) => [false, true].flatMap((strong) => {
  for (const lv of land.levels) {
    const at = lv.fights.findIndex((x) => x.role === 'Skylord' && x.strongerForm === strong);
    if (at < 0) continue;
    const level = `LA${land.number}.${lv.level}` as LevelId;
    const card = bossFixture({ level }).data.level(level).fights[at]!.card;
    return [{ level, fight: at, land: land.number, strong, body: catalogueId(land.number, card) }];
  }
  return [];
}));
const titleOf = (w: Where): string => `${w.level}${w.strong ? ', the stronger form' : ''}: ${w.body}`;
const keyedAny = (w: Where): boolean => keyed(w.body, SWOOP) || keyed(w.body, CROSS);

interface Said { tick: number; attack: string; hazard: number; id: number; body: string; cls: string }

/** One ride of the real module: the 'lock' beats said, and the one owed at each tell of a lane of the two cards. */
function ride(w: Where): { locks: Said[]; owed: Said[]; tells: Record<string, number> } {
  const f = bossFixture({ level: w.level });
  const body = enter(f, w.fight);
  const locks: Said[] = [];
  const owed: Said[] = [];
  const tells: Record<string, number> = { [SWOOP]: 0, [CROSS]: 0 };
  const enough = (): boolean => tells[SWOOP]! >= SWOOPS && (!w.strong || tells[CROSS]! >= CROSS_LANES);
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  let at = f.ctx.events.length;
  for (let i = 0; i < limit && !enough(); i++) {
    tick(f);
    const now = f.state.clock.tick;
    for (const e of f.ctx.events.slice(at)) {
      if (e.type !== 'attackBeat' || (e.attack !== SWOOP && e.attack !== CROSS)) continue;
      if (e.beat === LOCK) locks.push({ tick: now, attack: e.attack, hazard: e.hazard, id: e.id, body: e.body, cls: e.class });
      // The look says a lane's 'tell' on the first tick of its tell (for a lane shown as a preview first:
      // when its fill starts, events.ts l.11): the lane locks there, and its 'lock' has no hazard.
      if (e.beat === TELL) {
        tells[e.attack]! += 1;
        if (keyed(e.body, e.attack)) owed.push({ tick: now, attack: e.attack, hazard: -1, id: body.id, body: body.body, cls: e.class });
      }
    }
    at = f.ctx.events.length;
  }
  expect(enough()).toBe(true);
  return { locks, owed, tells };
}

describe('the lock of a Swoop\'s lane, as the data keys it', () => {
  it('the data ends a loop at the lock of the Swoop and of the Cross Swoop for a Skylord of a fight, and for some it keys none', () => {
    for (const attack of [SWOOP, CROSS]) {
      const tail = SOUND_KEY_JOIN + attack + SOUND_KEY_JOIN + LOCK;
      const lines = Object.values(soundEnds.ends).flat().filter((l) => l.trigger === TRIGGER && l.key.endsWith(tail));
      expect(lines.length).toBeGreaterThan(0);
      // Every keyed line is a Skylord's of a fight of the data: each has its ride below.
      for (const l of lines) expect(FIGHTS.map((w) => w.body)).toContain(l.key.slice(0, -tail.length));
    }
    // The Cross Swoop is the stronger form's: a keyed body is ridden in it.
    expect(FIGHTS.filter((w) => w.strong && keyed(w.body, CROSS)).length).toBeGreaterThan(0);
    expect(FIGHTS.filter((w) => !keyedAny(w)).length).toBeGreaterThan(0);
  });

  describe.each(FIGHTS.filter(keyedAny))('a body with a keyed line', (w) => {
    it(`${titleOf(w)}: one 'lock' a lane, on the first tick of the lane's tell`, () => {
      const r = ride(w);
      expect(r.owed.length).toBeGreaterThanOrEqual(w.strong ? SWOOPS + CROSS_LANES : SWOOPS);
      if (w.strong) expect(r.owed.filter((o) => o.attack === CROSS)).toHaveLength(CROSS_LANES);
      expect(r.locks).toEqual(r.owed);
    });
  });

  describe.each(FIGHTS.filter((w) => !keyedAny(w)))('a body with no keyed line', (w) => {
    it(`${titleOf(w)}: says no 'lock'`, () => {
      const r = ride(w);
      expect(r.tells[SWOOP]).toBeGreaterThanOrEqual(SWOOPS);
      if (w.strong) expect(r.tells[CROSS]).toBe(CROSS_LANES);
      expect(r.locks).toEqual([]);
    });
  });
});
