// THE WALLS' CLIP IN A BOSS'S WAY-OUT CHECK (row O3041, sweep 21: one sign turned at the frame's `blowsOf`,
// `touches(at) && !clippedAt(...)` to `||`, stood under every test of this folder; no test here laid a mark
// with the key beside a boss's tell).
// The plan: game-plan/ENEMIES-elites.md l.20 ("danger marks ... clip strictly at solid boundary walls");
// game-plan/ENEMIES-bosses.md l.144 ("by a path clear of the ring wall, map walls, solid blocks and every
// mark live then"). The contract: `Hazard.clip` and its ONE reading (src/sim/contract/clip.ts, clippedAt):
// where the line of no width from the shape's centre to a place meets a map's wall, the mark hurts nobody
// at that place and "is no danger to the way out".
// WHAT IS ASKED, through the frame's own hand (FRAME.wayOut), as a role asks it:
//   - a band of another body across every way out, hurting from the lock through the strike, shuts the way
//     (the scene's own control, as tests/sim/boss/wayout-others.test.ts asks it of its band);
//   - the key alone, with no wall, opens nothing; a wall alone, with no key, opens nothing; a wall that
//     stands in no line from the band's centre to his way opens nothing;
//   - the key and a wall between the band's centre and his way: the band is cut where he rides and the way
//     out stands;
//   - a mark with the key that touches no stride of his shuts nothing, with a wall and with none.
// No number of the game is typed: every size is a share of his reach or of his hurt circle.
import { describe, expect, it, vi } from 'vitest';
import { FRAME } from '../../../src/sim/boss/index';
import { NO_MAKER, addHazard, clippedAt } from '../../../src/sim/contract/index';
import type { BossFight, Hazard, HazardShape, Shape, Solid, Vec } from '../../../src/sim/contract/index';
import { at, bossFixture, enter } from './helpers';
import type { BossFixture } from './helpers';

/** The time limit of a test of this file: it builds a fixture's fight and rides no real loop. */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

const TURN = 2 * Math.PI;
/** The tell of the test, in reach margins: long enough for a ride with ticks to spare. A length of the test. */
const TELLS = 5;

interface Scene {
  f: BossFixture;
  fight: BossFight;
  now: number;
  strike: number;
  knight: Vec;
  /** The middle and the radius of the handed mark, his reach and his hurt circle. */
  middle: Vec;
  r: number;
  reach: number;
  hurt: number;
  asked: () => boolean;
}

/**
 * The scene of tests/sim/boss/wayout-others.test.ts: the giant's fight of the fixture's level, its ring
 * locked; the knight half way out from the ring's middle on the side away from the boss; the handed mark a
 * circle half his reach in radius whose middle lies a quarter of his reach behind him, toward the wall. His
 * way out is the ride away from the mark's middle, toward the ring's.
 */
function scene(): Scene {
  const f = bossFixture();
  const body = enter(f, 0);
  const fight = f.state.boss!;
  const ring = fight.ring!;
  body.pos = { x: ring.x + ring.r / 2, y: ring.y };
  body.prev = { ...body.pos };
  const n = f.data.number;
  const tellS = n('boss_reach_margin_s') * TELLS;
  const reach = (tellS - n('boss_reach_margin_s')) * n('knight_ride_speed_L_s');
  const r = reach / 2;
  const knight = at(ring, TURN / 2, ring.r / 2);
  const middle = at(knight, TURN / 2, r / 2);
  const mark: Shape = { kind: 'circle', x: middle.x, y: middle.y, r };
  const now = f.state.clock.tick;
  return {
    f, fight, now, strike: now + f.ctx.ticks(tellS), knight, middle, r, reach, hurt: n('rider_hurt_radius_L'),
    asked: () => FRAME.wayOut(f.state, f.ctx, fight, knight, tellS, [mark]),
  };
}

/**
 * A band round the handed mark's middle, inside the mark and beyond the knight, who stands clear of it:
 * every way out of the mark crosses it. Its centre, the point a clip is shadowed from (clipCentre), is the
 * mark's middle.
 */
const band = (s: Scene): Shape => ({ kind: 'ring', x: s.middle.x, y: s.middle.y, rInner: s.r / 2 + s.hurt * 2, rOuter: s.r / 2 + s.hurt * 3 });
/** A small mark far beyond his reach, on the side he rides out to: no stride of his touches it. */
const far = (s: Scene): Shape => ({ kind: 'circle', x: s.knight.x + s.reach * 3, y: s.knight.y, r: s.hurt });

/** A shape of another body that hurts from the lock through the strike. */
function blow(s: Scene, shape: HazardShape, more: Partial<Hazard> = {}): Hazard {
  return addHazard(s.f.state, {
    ownerId: NO_MAKER, owner: 'enemies', attack: 'a blow of the test', class: 'Graze', phase: 'live',
    shape, liveAt: s.now, endAt: s.strike + 1, once: false, own: {}, ...more,
  });
}

/** A thin wall of the map across a line from the mark's middle: at `angle` from it and `away`, an eighth of the mark's radius long to either side. */
function wall(s: Scene, angle: number, away: number): Solid {
  const list = (s.f.state.field.solids ??= []);
  const p = at(s.middle, angle, away);
  const along = at({ x: 0, y: 0 }, angle + TURN / 4, s.r / 8);
  const solid: Solid = { id: list.length, class: 'wall', shape: { kind: 'capsule', x: p.x, y: p.y, hx: along.x, hy: along.y, r: s.hurt / 4 } };
  list.push(solid);
  return solid;
}
/** The wall between the band's centre and the knight: its shadow lies over the band where he rides out. */
const between = (s: Scene): Solid => wall(s, 0, s.r / 8);
/** The same wall beyond the band, off to his side: it stands in no line from the band's centre to the band. */
const aside = (s: Scene): Solid => wall(s, TURN / 4, s.r * 2);

describe('the scene of the test', () => {
  it('with no shape of another body the knight is aimed at; the band lies inside the handed mark and he stands clear of it, on the side of its centre', () => {
    const s = scene();
    expect(s.asked()).toBe(true);
    expect(s.hurt).toBeGreaterThan(0);
    expect(s.r / 2 + s.hurt * 3).toBeLessThan(s.r);
    // The wall between stands clear of him, and the walls alone shut no way.
    expect(s.r / 2 - s.r / 8).toBeGreaterThan(s.hurt * 2);
    between(s);
    expect(s.asked()).toBe(true);
    const off = scene();
    aside(off);
    expect(off.asked()).toBe(true);
  });

  it('the wall between cuts the band\'s centre from the place he rides out through, and from no place to his side; the wall aside cuts it from neither', () => {
    const s = scene();
    const h = blow(s, band(s), { clip: 'walls' });
    /** A place in the middle of the band's width: where he rides out through it, and a quarter turn to his side. */
    const inBand = (of: Scene, angle: number): Vec => at(of.middle, angle, of.r / 2 + of.hurt * (2 + 1 / 2));
    const out = inBand(s, 0);
    const side = inBand(s, TURN / 4);
    expect(clippedAt(s.f.state, h, out.x, out.y)).toBe(false);
    between(s);
    expect(clippedAt(s.f.state, h, out.x, out.y)).toBe(true);
    expect(clippedAt(s.f.state, h, side.x, side.y)).toBe(false);
    const off = scene();
    const g = blow(off, band(off), { clip: 'walls' });
    aside(off);
    expect(clippedAt(off.f.state, g, inBand(off, 0).x, inBand(off, 0).y)).toBe(false);
    expect(clippedAt(off.f.state, g, inBand(off, TURN / 4).x, inBand(off, TURN / 4).y)).toBe(false);
  });
});

describe('the path, by time, reads the walls\' clip (ENEMIES-elites.md l.20; ENEMIES-bosses.md l.144; clip.ts, clippedAt)', () => {
  it('a band across every way out that hurts from the lock through the strike, with no key: none, with no wall and with the wall between', () => {
    const bare = scene();
    blow(bare, band(bare));
    expect(bare.asked()).toBe(false);
    const walled = scene();
    blow(walled, band(walled));
    between(walled);
    expect(walled.asked()).toBe(false);
  });

  it('the same band with the key and no wall: none; with the key and a wall that stands in no line to his way: none', () => {
    const bare = scene();
    blow(bare, band(bare), { clip: 'walls' });
    expect(bare.asked()).toBe(false);
    const off = scene();
    blow(off, band(off), { clip: 'walls' });
    aside(off);
    expect(off.asked()).toBe(false);
  });

  it('the same band with the key and the wall between its centre and his way: the band is cut where he rides, and the knight is aimed at', () => {
    const s = scene();
    blow(s, band(s), { clip: 'walls' });
    between(s);
    expect(s.asked()).toBe(true);
  });

  it('a mark with the key that no stride of his touches shuts no way: with no wall, with the wall between and with the wall aside', () => {
    for (const lay of [null, between, aside]) {
      const s = scene();
      blow(s, far(s), { clip: 'walls' });
      if (lay) lay(s);
      expect(s.asked(), lay === null ? 'no wall' : lay === between ? 'the wall between' : 'the wall aside').toBe(true);
    }
  });

  it('the same far mark, yet to hurt at the lock: no way is shut', () => {
    const s = scene();
    blow(s, far(s), { clip: 'walls', phase: 'tell', liveAt: s.now + 1 });
    expect(s.asked()).toBe(true);
  });
});
