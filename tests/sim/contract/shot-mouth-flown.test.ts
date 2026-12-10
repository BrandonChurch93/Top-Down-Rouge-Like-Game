// The words of a shot in flight (the lead's yes of Dec 5, 2026, 11:11 AM MT, on the scene's reading list of
// 8:30 AM MT and the effects' painter's ask by the mapper's row O1398; the names told to the makers at
// 11:13 AM MT): the place it left its maker (Hazard.mouth, written once at the release) and the length of
// the way behind it (Hazard.flown, in L, written by its maker each tick it moves). Both optional: a shot
// that says neither is read as before. The form alone is held here; each maker's writing is its own. No
// number of the game is typed: the sizes and the time are settings of the plan.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { settingNumber } from '../../../src/data/index';
import { addHazard, hashState, makeFixture, shapeBox, shotStrays } from '../../../src/sim/contract/index';
import type { Fixture, Hazard } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

const BODY = settingNumber('rider_body_radius_L');
const GAP = settingNumber('prop_min_gap_L');
const A_WHILE_S = settingNumber('victory_settle_s');
const ROOT = path.resolve(__dirname, '../../..');
/** Ticks a shot of this file flies, a count of this file. */
const TICKS = 4;

/** The sentence over `flown` in the contract's Hazard, as one run of words: the comment's stars and line ends taken out. */
function sentenceOfFlown(): string {
  const text = fs.readFileSync(path.join(ROOT, 'src/sim/contract/types.ts'), 'utf8');
  const at = text.indexOf('  flown?: number;');
  expect(at, 'the word `flown` in src/sim/contract/types.ts').toBeGreaterThan(-1);
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

/** A shot one step out of its maker's hand: a capsule from the place it was to the place it is. */
function shot(f: Fixture): Hazard {
  const at = f.state.rider.pos;
  return addHazard(f.state, {
    ownerId: -1, owner: 'enemies', attack: 'shot', class: 'Hit', phase: 'live',
    shape: shapeBox(at.x + GAP, at.y, at.x + GAP + BODY, at.y, BODY), liveAt: f.state.clock.tick, endAt: f.state.clock.tick + f.ctx.ticks(A_WHILE_S),
    once: true, own: {}, prev: { x: at.x + GAP, y: at.y },
  });
}

describe('Hazard.mouth and Hazard.flown: where a shot left its maker and how far it has come', () => {
  it('a shot that says neither carries no key and does not stray: it is what it was', () => {
    const f = makeFixture({});
    const h = shot(f);
    expect('mouth' in h).toBe(false);
    expect('flown' in h).toBe(false);
    expect(shotStrays(h)).toBe(false);
  });

  it('the maker writes the mouth once and the way flown each tick; a way of no length is no stray', () => {
    const f = makeFixture({});
    const h = shot(f);
    h.mouth = { ...h.prev! };
    h.flown = 0;
    expect(shotStrays(h)).toBe(false);
    h.flown = BODY;
    expect(shotStrays(h)).toBe(false);
    expect(h.mouth).toEqual(h.prev);
  });

  it('a way flown under nought, or one that is no number, strays', () => {
    const f = makeFixture({});
    const h = shot(f);
    h.flown = -BODY;
    expect(shotStrays(h)).toBe(true);
    h.flown = Number.NaN;
    expect(shotStrays(h)).toBe(true);
    h.flown = BODY / 0;
    expect(shotStrays(h)).toBe(true);
  });

  // The second boss roles' builder's question of Dec 6, 2026, 1:36 AM MT, before it wrote the two words for
  // the Runner's knives and the Marksman's bolts: on a tick, is `flown` the way to the NEAR end of that
  // tick's piece or to the far one? The near one: the words said "nought at the release", and it is the
  // count the scene kept in the word's place (src/scenes/level/shot-flights.ts, `behind`), to which it adds
  // the share of the tick's piece for the head in a picture.
  it('the contract says which end: the way from the mouth to the FIRST end of the tick\'s piece, nought on the release tick, whose piece runs from the mouth', () => {
    const words = sentenceOfFlown();
    expect(words).toMatch(/nought on the tick of the release/);
    expect(words).toMatch(/whose piece runs from the mouth/);
    expect(words).toMatch(/first end of the piece laid on that tick/);
    expect(words).toMatch(/the place of prev/);
    expect(words).toMatch(/less the last step/);
    expect(words).toMatch(/A mark on the ground .* owes neither/);
  });

  it('a shot laid so, tick by tick on a straight line: the mouth and the way flown along the line are the piece\'s first end at every tick', () => {
    const f = makeFixture({});
    const at = f.state.rider.pos;
    // The piece of the line flown in a tick, as a maker lays a missile: a capsule from where it was to where it is.
    const piece = { kind: 'capsule' as const, x0: at.x + GAP, y0: at.y, x1: at.x + GAP + BODY, y1: at.y + BODY, r: BODY };
    const h = addHazard(f.state, {
      ownerId: -1, owner: 'enemies', attack: 'shot', class: 'Hit', phase: 'live', shape: piece,
      liveAt: f.state.clock.tick, endAt: f.state.clock.tick + f.ctx.ticks(A_WHILE_S), once: true, own: {}, prev: { x: piece.x0, y: piece.y0 },
    });
    const step = hypot(piece.x1 - piece.x0, piece.y1 - piece.y0);
    const way = { x: (piece.x1 - piece.x0) / step, y: (piece.y1 - piece.y0) / step };
    // The tick of the release: the piece runs from the mouth, and nothing lies behind it.
    h.mouth = { x: piece.x0, y: piece.y0 };
    h.flown = 0;
    const mouth = { ...h.mouth };
    for (let tick = 0; tick < TICKS; tick++) {
      expect(shotStrays(h)).toBe(false);
      expect(h.mouth).toEqual(mouth);
      expect(h.flown).toBe(step * tick);
      expect(h.mouth.x + way.x * h.flown).toBeCloseTo(h.prev!.x);
      expect(h.mouth.y + way.y * h.flown).toBeCloseTo(h.prev!.y);
      // Its maker lays it again: the piece of the line flown in the next tick, and the step just flown added.
      h.prev = { x: piece.x1, y: piece.y1 };
      piece.x0 = piece.x1;
      piece.y0 = piece.y1;
      piece.x1 += way.x * step;
      piece.y1 += way.y * step;
      h.flown += step;
    }
    // After the last laying the way behind it is the whole line less the last step.
    const line = hypot(piece.x1 - mouth.x, piece.y1 - mouth.y);
    expect(h.flown).toBeCloseTo(line - step);
  });

  it('both are state: the hash moves with each, and a shot without them hashes as before', () => {
    const plain = makeFixture({});
    shot(plain);
    const again = makeFixture({});
    shot(again);
    expect(hashState(again.state)).toBe(hashState(plain.state));
    const said = makeFixture({});
    const h = shot(said);
    h.mouth = { ...h.prev! };
    const first = hashState(said.state);
    expect(first).not.toBe(hashState(plain.state));
    h.flown = BODY;
    const second = hashState(said.state);
    expect(second).not.toBe(first);
    h.mouth = { x: h.mouth.x + BODY, y: h.mouth.y };
    expect(hashState(said.state)).not.toBe(second);
  });
});
