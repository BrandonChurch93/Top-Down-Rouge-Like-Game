// THE COUNT OF THE BALLS OF src/sim/weapons/comet_flail.ts l.23 IS READ FROM THE DATA BY NAME (the keeper's lot
// PF (2), his mail of Dec 11, 2026, 11:39 PM MT: "every number in the 33 files of src/sim/weapons that is a
// number of the game ... and is typed there where the rule is that it is read by name from src/data"; "the
// failing test first (the number moved in the data's row in memory leaves the weapon unmoved), then the cure
// reading it by name").
// The plan: game-plan/BALANCE-weapons.md l.1136, "Keeps from the Flail: one ball on a 2.1 L chain, one circle a
// second, Rot". The chain and the circle stand in the fusion's own row; the count of balls and the Rot time do
// not. PICK (comet_flail.ts l.20, l.21): each is the Flail's at its last rank, `w_flail_balls` and
// `w_flail_rot_s`. Before the cure l.23 handed the swing a typed count.
//
// The clause: with the last rank of `w_flail_balls` moved in memory, the comet shows that many balls. The row is
// moved inside the one test, put back in its `finally`, and read back after it.
// The beds stand on the view of 1 BY NAME (helper.ts, BED_VIEW: weaponFixture lays it). No loop but the helper's
// count of ticks. No number of the game is typed: the count is the data's, and the moved one is the data's and
// one more.
import { describe, expect, it, vi } from 'vitest';
import { settings } from '../../../src/data/index';
import { fusionRow, run, weaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37). The
// tests run the weapons' own step on a bed, not the real loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const ID = 'comet_flail';
const BALLS = 'w_flail_balls';
/** The test's own: one tick of the weapons' step; and a step of one (one ball more, the last place of a list). Counts, no number of the game. */
const A_TICK = 1;
const ONE_MORE = 1;

/** The Flail's balls, a rank a place, as the data holds them (the list itself, not a copy). */
const flailBalls = (): number[] => settings[BALLS].value as number[];

/** The balls the comet shows on its first tick: its circles, with no body on the field and no blast yet. */
function shown(): number {
  const r = fusionRow(ID);
  const fx = weaponFixture(ID, r.rank, r.form);
  run(fx, A_TICK);
  return fx.state.shapes.filter((s) => s.weapon === ID && s.shape.kind === 'circle').length;
}

describe('comet_flail.ts l.23: the comet\'s balls are the Flail\'s at its last rank, read by name', () => {
  it('the premise: the data holds the Flail\'s balls, a whole count a rank, the last of them one or more', () => {
    const list = flailBalls();
    expect(Array.isArray(list)).toBe(true);
    expect(list.length).toBeGreaterThan(0);
    for (const n of list) expect(Number.isInteger(n) && n > 0, String(n)).toBe(true);
  });

  it('as the data stands, the comet shows as many balls as the Flail has at its last rank', () => {
    expect(shown()).toBe(flailBalls().at(-1));
  });

  it('with the Flail\'s last rank moved in memory to one ball more, the comet shows one ball more', () => {
    const list = flailBalls();
    const last = list.length - ONE_MORE;
    const was = list[last]!;
    try {
      list[last] = was + ONE_MORE;
      expect(shown()).toBe(was + ONE_MORE);
    } finally {
      list[last] = was;
    }
    // Put back: the data reads as it did, and the comet with it.
    expect(flailBalls().at(-1)).toBe(was);
    expect(shown()).toBe(was);
  });
});
