// The Lattice of the Smoke-Chain Bearer, the Bombardier of the Dawnreach Terrace (land 8): the land table's
// row of the Powder Ring (game-plan/boss-cards/LA8-dawnreach-terrace.md l.108): "Four Landing rings in the
// kit's plus shape, turned to the compass points", its override "`bombardier.powder_ring.orientation` =
// compass (north, east, south, west, not his facing)".
//
// FOUND BY A RIDE (Land 8's difference D5, the keeper's row O2390; tests/lands/la8/card-overrides-ride.test.ts):
// on the land's Level 8 the four rings lay by his facing, 6, 23 and 17 degrees off the compass; no code read
// the word of his card.
//
// Every expected number is read from the data or from the role with no signature in the same fight (the
// kit's own plus); the knight's place is a stage of the test.
import { describe, expect, it, vi } from 'vitest';
import { cardOverride, kitCard, kitCardNumber } from '../../../src/data/index';
import type { Vec } from '../../../src/sim/contract/index';
import { bombardier, bombardierOwn } from '../../../src/sim/boss/bombardier';
import type { BombardierAttack, BombardierKit } from '../../../src/sim/boss/bombardier';
import { latticeRings, snagTheChain } from '../../../src/sim/boss/bombardier-la8';
import { rideTo, roleFixture, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1: no test
// stands on vitest's own 5,000; at least 60,000 for a test that reads a pack or a carried file). These tests
// ride a fixture on the built data. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

type F = RoleFixture<BombardierKit>;
type Ring = { x: number; y: number; r: number };

const LAND = 8;
const CARD = 'Bo3';
const NAME = 'bombardier.powder_ring.orientation';
/** A land whose Bombardier's card sets no orientation: the first of the lands. */
const OTHER = [LAND].length;

/** North, east, south, west as the player sees them, the screen's y growing downward (l.108, in its order). */
const COMPASS: readonly Vec[] = [{ x: 0, y: -1 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }];
/** How far off his way to the ring's middle the knight stands, as a turn: between two compass points. A stage. */
const TURN = Math.PI / 7;

const bearer = (strong = false): F => roleFixture((frame) => bombardier(frame, [snagTheChain()]), 'Bombardier', strong, LAND);
const plain = (strong = false, land = LAND): F => roleFixture((frame) => bombardier(frame), 'Bombardier', strong, land);
const own = (f: F) => bombardierOwn(f.fight);
const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);

/** The knight stands off the Bearer's way to the ring's middle by the turn, as far from him as the middle is. */
function aside(f: F): void {
  const c = f.fight.ring!;
  const b = f.body.pos;
  const way = Math.atan2(c.y - b.y, c.x - b.x) + TURN;
  const away = far(b, c);
  rideTo(f, { x: b.x + Math.cos(way) * away, y: b.y + Math.sin(way) * away });
}

/** The rings of an attack that have locked and whose strike is not over, in their order, as their hazards stand. */
function ringsOf(f: F, attack: BombardierAttack): Ring[] {
  return own(f).blasts.filter((b) => b.attack === attack).map((b) => {
    const hazard = f.state.hazards.find((h) => h.id === b.id)!;
    expect(hazard.attack).toBe(kitCard(CARD).name);
    if (hazard.shape.kind !== 'circle') throw new Error(`a ring of the ${attack} is a ${hazard.shape.kind}`);
    return { x: hazard.shape.x, y: hazard.shape.y, r: hazard.shape.r };
  });
}

/** Ride to the first tick of the tell of its first Powder Ring; gives where he stood and its rings. */
function toRing(f: F): { at: Vec; rings: Ring[]; aim: number } {
  until(f, () => {
    if (own(f).attack === 'ring' && own(f).phase === 'tell') return true;
    aside(f);
    return false;
  }, 'the tell of a Powder Ring');
  return { at: { ...f.body.pos }, rings: ringsOf(f, 'ring'), aim: own(f).aim };
}

/** How far a bearing lies from the nearest compass point, as a turn. */
function offCompass(bearing: number): number {
  const quarter = Math.PI / 2;
  return Math.abs(bearing - Math.round(bearing / quarter) * quarter);
}

describe('The Lattice (LA8 l.108): the Powder Ring\'s plus turned to the compass points', () => {
  it('the data: the Bearer\'s card sets the word compass for the orientation of his Powder Ring, of both forms', () => {
    for (const strong of [false, true]) {
      const f = bearer(strong);
      expect(cardOverride(f.body.body, CARD, NAME)?.value).toMatchObject({ kind: 'word', value: 'compass' });
    }
  });

  it('the kit\'s own plus, the role with no signature in the same fight: laid by his facing, off the compass (the stage holds)', () => {
    const f = plain();
    const { at, rings, aim } = toRing(f);
    expect(rings.length).toBeGreaterThan(0);
    expect(offCompass(aim)).toBeGreaterThan(TURN / 2);
    for (const ring of rings) expect(offCompass(Math.atan2(ring.y - at.y, ring.x - at.x))).toBeGreaterThan(TURN / 2);
  });

  for (const strong of [false, true]) {
    it(`${strong ? 'the stronger form' : 'the Bearer'}: as many rings as the kit\'s plus, each as far from him and as wide, on north, east, south and west of him in that order, not his facing`, () => {
      const kit = toRing(plain(strong));
      const f = bearer(strong);
      const { at, rings, aim } = toRing(f);
      // His facing is off the compass, as the kit's was: the rings do not follow it.
      expect(offCompass(aim)).toBeGreaterThan(TURN / 2);
      expect(rings).toHaveLength(kit.rings.length);
      expect(rings.length).toBe(COMPASS.length);
      rings.forEach((ring, k) => {
        const away = far(kit.rings[k]!, kit.at);
        expect(ring.x).toBeCloseTo(at.x + COMPASS[k]!.x * away, 9);
        expect(ring.y).toBeCloseTo(at.y + COMPASS[k]!.y * away, 9);
        expect(ring.r).toBe(kitCardNumber(CARD, 'Tell', 'radius_L'));
        expect(ring.r).toBe(kit.rings[k]!.r);
      });
    });
  }

  it('the rings burst where they were told: from the tell to the strike no ring moves, and he stands in their middle', () => {
    const f = bearer();
    const { at, rings } = toRing(f);
    until(f, () => own(f).phase !== 'tell', 'the tell is over');
    expect(own(f)).toMatchObject({ attack: 'ring', phase: 'strike' });
    expect(ringsOf(f, 'ring')).toEqual(rings);
    expect(f.body.pos).toEqual(at);
    for (const ring of rings) expect(far(ring, at) - ring.r).toBeGreaterThan(f.body.hurtRadius);
  });

  it('the seam answers for the Powder Ring of a body whose card sets the word, and for nothing else', () => {
    const f = bearer();
    const rings = toRing(plain()).rings;
    const ask = (g: F, attack: BombardierAttack, list: Ring[]) => latticeRings(g.state, g.ctx, g.fight, g.body, attack, 0, list);
    expect(ask(f, 'ring', rings)?.rings).toHaveLength(rings.length);
    for (const attack of ['lob', 'roll', 'barrel'] as const) expect(ask(f, attack, rings)).toBeNull();
    // More rings than there are compass points: the kit's stand.
    expect(ask(f, 'ring', [...rings, ...rings])).toBeNull();
    // Another land's Bombardier, whose card sets no orientation.
    const other = plain(false, OTHER);
    expect(cardOverride(other.body.body, CARD, NAME)).toBeNull();
    expect(ask(other, 'ring', rings)).toBeNull();
  });
});
