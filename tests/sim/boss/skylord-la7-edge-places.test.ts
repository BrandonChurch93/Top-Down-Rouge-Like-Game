// Lost in the Dust, the signature of the Deathshead Moth (game-plan/boss-cards/LA7-gloaming-glade.md l.136 to
// l.142): where the Moth lands, the places tests/sim/boss/skylord-la7.test.ts did not stand on.
//
// FOUND BY THE SWEEP (the lead's sb33 of Dec 10, 2026, 6:35 PM MT: "change one line at a time in a scratch
// copy, ride the one file that should catch it, and hold each gap with a test"). One line of
// src/sim/boss/skylord-la7.ts was changed at a time; where its test file stayed green the place was read. In
// every test before, the Moth, the cloud and the ring's middle lay on one line along the floor's x, the ring
// on the map's middle. Held here, each by the card's l.138 ("It drops to land at the cloud's edge nearest
// it") and the file's PICK under it (no nearer the wall than its own body's radius, on that line):
// - a Moth askew of the cloud on both of the floor's axes;
// - a Moth on the cloud's very middle (a stage of the test): no edge is nearer than another, it lands there;
// - a ring off the map's middle, the cloud by its wall and the Moth askew of the line to the ring's middle;
// - a cloud whose middle lies a hair inside the wall's line for the body, the Moth along the wall from it;
// - the knight's middle on the cloud's edge, to the last bit of the number, is inside it (the title of the
//   first file's test of the edge: "on the cloud or its edge");
// - the file's PICK of the blink's tick (the cue B319, "on a whole tick, rounded down"): under the data's
//   own number the keys' shares of the search are whole ticks and no rounding was ever asked; a search one
//   tick longer (a stage of the test) asks it.
//
// The seam is asked as the role asks it (`before`), on a state the role's own Dust Ball made; every place a
// body is put at is a stage of the test. Every number of the game is read from the data by its name.
import { describe, expect, it, vi } from 'vitest';
import { soundCues } from '../../../src/data/index';
import { buildData } from '../../../src/sim/contract/index';
import { skylord, skylordOwn } from '../../../src/sim/boss/skylord';
import type { SkylordKit } from '../../../src/sim/boss/skylord';
import { dustOwn, lostInTheDust } from '../../../src/sim/boss/skylord-la7';
import type { Cloud } from '../../../src/sim/boss/skylord-la7';
import { NEAR, at, rideTo, until, untilPhase } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { landFixture, saidAt } from './signs-b-helpers';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of Dec 4,
// 2026, 1:22 AM MT: no test stands on vitest's own 5,000). These tests ride a fixture. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

type F = RoleFixture<SkylordKit>;
type P = { x: number; y: number };

const LAND = 7;
const S = lostInTheDust().seams;
/** toBeCloseTo's count of digits after the point: two lengths that are one but for the rounding. */
const CLOSE = 7;
/** Shares of a turn and of a length, the test's own. */
const THIRD = 1 / 3;
const HALF = 1 / 2;

const moth = (): F => landFixture((frame) => skylord(frame, [lostInTheDust()]), LAND, 'Skylord', false);
const own = (f: F) => skylordOwn(f.fight);
const dust = (f: F) => dustOwn(f.fight);
const n = (f: F, name: string) => f.data.number(name as Parameters<F['data']['number']>[0]);
const far = (a: P, b: P) => Math.hypot(a.x - b.x, a.y - b.y);

/**
 * The role's own Dust Ball has burst and the Swoop that follows it is due (as the first file's test of the
 * wall stages it): the cloud, the Moth and the ring put where the test says, the knight on the cloud's
 * middle or where `knight` says. Gives the seam's answer.
 */
function lost(f: F, place: (cloud: Cloud) => { cloud: P; moth: P; knight?: P }): { cloud: Cloud; got: { openS: number; at: P } | null } {
  untilPhase(f, 'flight');
  const cloud = dust(f).clouds[dust(f).clouds.length - 1]!;
  const to = place(cloud);
  cloud.x = to.cloud.x;
  cloud.y = to.cloud.y;
  f.body.pos = { ...to.moth };
  f.body.prev = { ...to.moth };
  own(f).step = 1;
  rideTo(f, to.knight ?? { x: cloud.x, y: cloud.y });
  const got = S.before!(f.state, f.ctx, f.fight, f.body, 'swoop');
  return { cloud, got: got && 'at' in got ? { openS: got.openS, at: got.at as P } : null };
}

describe('Lost in the Dust, Happens (LA7 l.138): where the Moth lands, the places the first tests stood off', () => {
  it('a Moth askew of the cloud on both of the floor\'s axes lands on the cloud\'s edge on the line from the cloud\'s middle to it', () => {
    for (const turn of [THIRD, 1 - THIRD, 1 + THIRD, 2 - THIRD].map((share) => share * Math.PI)) {
      const f = moth();
      const ring = f.fight.ring!;
      const { cloud, got } = lost(f, (c) => ({ cloud: { x: ring.x, y: ring.y }, moth: at(ring, turn, c.r + c.r) }));
      if (!got) throw new Error('not lost');
      const edge = at(cloud, turn, cloud.r);
      expect(got.at.x).toBeCloseTo(edge.x, CLOSE);
      expect(got.at.y).toBeCloseTo(edge.y, CLOSE);
      expect(got.openS).toBe(n(f, 'deathshead.lost_open_s'));
    }
  });

  it('a Moth on the cloud\'s very middle (a stage of the test) lands there: no edge is nearer than another', () => {
    const f = moth();
    const ring = f.fight.ring!;
    const middle = at(ring, THIRD * Math.PI, ring.r * THIRD);
    const { cloud, got } = lost(f, () => ({ cloud: middle, moth: middle }));
    if (!got) throw new Error('not lost');
    expect(got.at).toEqual({ x: cloud.x, y: cloud.y });
  });

  it('on a ring off the map\'s middle, the cloud by its wall and the Moth askew of the line to the ring\'s middle: it lands on the line to the Moth, its body\'s radius inside the wall', () => {
    for (const turn of [THIRD, 1 + THIRD].map((share) => share * Math.PI)) {
      const f = moth();
      const ring = f.fight.ring!;
      const { cloud, got } = lost(f, (c) => {
        // A stage of the test: the ring laid off the map's middle on both axes, once the Dust Ball has burst.
        ring.x += ring.r * 3;
        ring.y -= ring.r * 2;
        const cloudAt = at(ring, turn, ring.r - c.r * HALF);
        // The Moth beyond the cloud's edge and the wall, a third of a quarter turn off the line from the ring's middle.
        return { cloud: cloudAt, moth: at(cloudAt, turn + (Math.PI * HALF) * THIRD, c.r + c.r) };
      });
      if (!got) throw new Error('not lost');
      const toward = turn + (Math.PI * HALF) * THIRD;
      // The stage holds: the cloud's edge on that line lies beyond the wall's line for the body.
      expect(far(at(cloud, toward, cloud.r), ring)).toBeGreaterThan(ring.r - f.body.radius);
      expect(far(got.at, ring)).toBeCloseTo(ring.r - f.body.radius, CLOSE);
      const reach = far(got.at, cloud);
      expect(reach).toBeLessThan(cloud.r);
      expect(reach).toBeGreaterThan(0);
      const on = at(cloud, toward, reach);
      expect(got.at.x).toBeCloseTo(on.x, CLOSE);
      expect(got.at.y).toBeCloseTo(on.y, CLOSE);
    }
  });

  it('a cloud whose middle lies a hair inside the wall\'s line for the body, the Moth along the wall from it: it lands no farther out than that line', () => {
    const f = moth();
    const ring = f.fight.ring!;
    const turn = THIRD * Math.PI;
    const line = ring.r - f.body.radius;
    const { cloud, got } = lost(f, (c) => {
      const cloudAt = at(ring, turn, line - NEAR);
      // Square to the line from the ring's middle: along the wall.
      return { cloud: cloudAt, moth: at(cloudAt, turn + Math.PI * HALF, c.r + c.r) };
    });
    if (!got) throw new Error('not lost');
    expect(far(got.at, ring)).toBeLessThan(line + NEAR * NEAR);
    // The stage holds: the cloud's own edge on that line lies beyond it.
    expect(far(at(cloud, turn + Math.PI * HALF, cloud.r), ring)).toBeGreaterThan(line + NEAR);
    expect(far(got.at, cloud)).toBeLessThan(cloud.r * HALF);
  });
});

describe('Lost in the Dust, Happens (LA7 l.138): the knight on the cloud\'s edge', () => {
  it('the knight\'s middle on the cloud\'s edge, to the last bit of the number, is inside it: the Moth is lost', () => {
    for (const hand of [{ x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 0, y: -1 }]) {
      const f = moth();
      const ring = f.fight.ring!;
      // A stage of the test: the cloud on the map's nought, where a length from it is that length to the bit.
      const { cloud, got } = lost(f, (c) => ({ cloud: { x: 0, y: 0 }, moth: at(ring, THIRD * Math.PI, c.r + c.r), knight: { x: hand.x * c.r, y: hand.y * c.r } }));
      expect(far(f.state.rider.pos, cloud)).toBe(cloud.r);
      expect(got).not.toBeNull();
      expect(dust(f).lost).toEqual({ cloud: cloud.id });
    }
  });
});

describe('Lost in the Dust, the stronger form\'s eyes blink at key 3 (game-plan/sound/cues.tsv, B319): the whole tick, rounded down', () => {
  /** The plan's own words of a cue for when it plays (the data's `plays_when`). */
  const when = (cue: string) => String((soundCues as Readonly<Record<string, Record<string, string | number | null>>>)[cue]!['plays_when'] ?? '');
  /** The first number the words give after a mark, as the data wrote it; throws where the words have none. */
  const numberAfter = (words: string, mark: string): number => {
    const found = new RegExp(`${mark}(\\d+)`).exec(words);
    if (!found) throw new Error(`"${words}" names no number after "${mark}"`);
    return Number(found[1]);
  };
  /** The key pose the eyes blink at ("... Lost in the Dust key 3", the cue B319). */
  const blinkKey = () => numberAfter(when('B319'), 'Lost in the Dust key ');
  /** The search's last key pose ("the end of the Lost in the Dust window (key 4)", the cue B317): its count of keys. */
  const keys = () => numberAfter(when('B317'), 'Lost in the Dust window \\(key ');

  it('a search whose keys\' shares are no whole ticks (a stage of the test: the search a tick or a few longer than the data\'s) blinks on the whole tick below the share', () => {
    const real = buildData();
    // A tick's own length in seconds, as the fixture's clock counts it.
    const aTick = 1 / moth().ctx.ticks(1);
    const asked: boolean[] = [];
    for (const more of [0, 1, 2, 3]) {
      const data = { ...real, number: ((name) => real.number(name) + (name === 'deathshead.lost_open_s' ? more * aTick : 0)) as typeof real.number };
      const f: F = landFixture((frame) => skylord(frame, [lostInTheDust()]), LAND, 'Skylord', true, data);
      untilPhase(f, 'flight');
      const cloud = dust(f).clouds[dust(f).clouds.length - 1]!;
      rideTo(f, { x: cloud.x, y: cloud.y });
      until(f, () => own(f).phase !== 'flight', 'the end of the flight to the wall');
      until(f, () => f.fight.open, 'the Moth lands and searches');
      const open = f.state.clock.tick;
      const long = until(f, () => !f.fight.open, 'the search ends');
      expect(long).toBe(f.ctx.ticks(data.number('deathshead.lost_open_s')));
      const share = (long * (blinkKey() - 1)) / keys();
      asked.push(share !== Math.floor(share));
      expect(saidAt(f, 'B319').filter((t) => t >= open && t <= open + long), `${more} ticks longer`).toEqual([open + Math.floor(share)]);
    }
    // The stage holds: one search at the least had a share that is no whole tick.
    expect(asked).toContain(true);
  });
});
