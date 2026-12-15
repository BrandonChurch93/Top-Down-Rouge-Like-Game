// THE LINES OF src/sim/weapons/shape_hits.ts THAT A ONE-LINE CHANGE LEFT GREEN (the keeper's LOT PV, the sweep).
// Found by 69 one-line changes of shape_hits.ts l.17 to l.96, each ridden against the 12 test files that ask
// `shapeHits` or read the names it reads: 63 went red, 6 stayed green. Three of the six are held here; three
// change no answer and are named in the builder's record (l.70, `Array.isArray`: no key of a list starts with
// a weapon's id; l.73, `undefined` or no letters: neither is a word of a picture; l.77, the `^`: a search for
// letters or none always finds its place at the start).
// WHAT IS HELD is the file's own word of a state the frame does not write (frame.ts, writeShapes keeps one id
// to a name, and a name under its weapon's own id): shape_hits.ts l.82 to l.85, "a shape no name is kept for
// ... is answered by the word of its phase", and l.76, "The first word of a name: its letters before the
// first sign or figure". Each test takes a real dive of storm_falcons.ts in flight, a picture that hits
// nothing, and lays the kept names by hand; the names are put back.
// No number of the game is typed: every one is read from the data or from the state.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { shapeHits } from '../../../src/sim/contract/index';
import type { WeaponShape } from '../../../src/sim/contract/index';
import { checkRows, forward, run, still, weaponFixture } from './helper';
import type { WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: at
// least 60,000 for a test that reads the data's files; none stands on vitest's own 5,000). No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

/** The weapon whose dive is a picture while it flies (shape_hits.ts l.63), named by its file. */
const FALCONS = 'storm_falcons';
const HALF = 0.5;

/** The first word of a name: its letters before the first sign or figure (shape_hits.ts l.76, l.77). */
const wordOf = (name: string): string => /^[A-Za-z]*/.exec(name)![0];

type Names = Record<string, number>;
const names = (fx: WeaponFixture): Names => fx.state.build.own['shapeIds'] as Names;

/** A dive in flight on a real bed (helper.ts lays it at view 1 by name, BED_VIEW), with its name as the frame keeps it. */
function flying(): { fx: WeaponFixture; dive: WeaponShape; name: string } {
  const row = checkRows(FALCONS)[0]!;
  const fx = weaponFixture(FALCONS, row.rank, row.form);
  still(fx, settingNumber('aim_reach_nearest_L') * HALF * forward(fx).x, 0);
  const lead = `${FALCONS}|`;
  let dive: WeaponShape | undefined;
  // A bound: a snare's whole armed life, the span every weapon starts an attack in (shape_hits.test.ts, `span`).
  for (let t = fx.ctx.ticks(settingNumber('w_snares_armed_s')); t > 0 && dive === undefined; t--) {
    run(fx, 1);
    dive = fx.state.shapes.find((s) => s.weapon === FALCONS && s.phase === 'live' && s.flight === true);
  }
  expect(dive, 'a dive in flight stands').toBeDefined();
  const key = Object.keys(names(fx)).find((k) => k.startsWith(lead) && names(fx)[k] === dive!.id);
  expect(key, 'the dive has a name').toBeDefined();
  const name = key!.slice(lead.length);
  // The premise: under its own name the dive in flight is a picture, and hits nothing.
  expect(wordOf(name).length).toBeGreaterThan(0);
  expect(shapeHits(fx.state, fx.ctx, dive!)).toBe(false);
  return { fx, dive: dive!, name };
}

/** The kept names laid by hand for one asking, and put back. */
function under(fx: WeaponFixture, laid: unknown, ask: () => void): void {
  const own = fx.state.build.own as Record<string, unknown>;
  const kept = own['shapeIds'];
  own['shapeIds'] = laid;
  try {
    ask();
  } finally {
    own['shapeIds'] = kept;
  }
}

describe('shape_hits.ts: the lines a one-line change left green (shape_hits.ts l.76, l.82 to l.85)', () => {
  it('shape_hits.ts l.70, the kept names laid as nothing (null): the dive is answered by the word of its phase, and nothing is thrown', () => {
    const { fx, dive } = flying();
    under(fx, null, () => {
      expect(() => shapeHits(fx.state, fx.ctx, dive)).not.toThrow();
      expect(shapeHits(fx.state, fx.ctx, dive)).toBe(true);
      expect(shapeHits(fx.state, fx.ctx, { ...dive, phase: 'tell' })).toBe(false);
    });
    expect(shapeHits(fx.state, fx.ctx, dive)).toBe(false);
  });

  it('shape_hits.ts l.72, the dive\'s id kept under ANOTHER weapon\'s id of the same length and under the dive\'s own name: no name of this weapon is kept for it, so it is answered by the word of its phase', () => {
    const { fx, dive, name } = flying();
    // No weapon's id: the letters of this one in the other order, as long as it.
    const other = [...FALCONS].reverse().join('');
    expect(other).not.toBe(FALCONS);
    expect(other.length).toBe(FALCONS.length);
    under(fx, { [`${other}|${name}`]: dive.id }, () => {
      expect(shapeHits(fx.state, fx.ctx, dive)).toBe(true);
    });
    expect(shapeHits(fx.state, fx.ctx, dive)).toBe(false);
  });

  it('shape_hits.ts l.77, the dive kept under a name whose first word runs on in capital letters: the word is all its letters, capital and small, so it is no picture\'s word and the shape is answered by the word of its phase', () => {
    const { fx, dive, name } = flying();
    const word = wordOf(name);
    const longer = `${word}${word.toUpperCase()}${name.slice(word.length)}`;
    expect(wordOf(longer)).toBe(`${word}${word.toUpperCase()}`);
    expect(wordOf(longer)).not.toBe(word);
    under(fx, { [`${FALCONS}|${longer}`]: dive.id }, () => {
      expect(shapeHits(fx.state, fx.ctx, dive)).toBe(true);
    });
    // Under the same word in small letters alone it is the picture again.
    under(fx, { [`${FALCONS}|${name}`]: dive.id }, () => {
      expect(shapeHits(fx.state, fx.ctx, dive)).toBe(false);
    });
  });
});
