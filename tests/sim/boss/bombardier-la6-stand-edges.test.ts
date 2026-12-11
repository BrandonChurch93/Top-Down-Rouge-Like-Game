// Crossfire, the signature of the Twin Forge-Wardens (game-plan/boss-cards/LA6-ashen-citadel.md l.63 to
// l.81): what the Hammer Warden does while the Cannon Warden stands, and after a Molten Crucible has burst,
// the places tests/sim/boss/bombardier-la6.test.ts and bombardier-la6-askew-edges.test.ts did not stand on.
//
// FOUND BY THE SWEEP (the lead's sb33 of Dec 10, 2026, 6:35 PM MT) and held by the lead's sb36 of 10:13 PM MT
// ("hold the 9 real places in a next head, tests alone, a failing change first for each"). One line of
// src/sim/boss/bombardier-la6.ts was changed at a time; these three stood against every test before:
// - l.74 "while the Hammer Warden keeps marching": a stand of the Cannon Warden's that is no wait for the
//   Slag-Vent Slam (his open stagger of a Crossfire, l.81) is no stand of the Hammer Warden's. Before, he
//   was watched walking in the rests and through the Lob alone;
// - row O1851 (the head of the signature's file: "the Cannon Warden stands where he is, not open, and is
//   asked again on the next tick, while `twin` walks the Hammer Warden toward the ring's middle"): he is
//   walked in only while he stands too far out for the plus. A Slam that waits for his stagger (l.75) and
//   not for his walk is told where he stood: he takes no stride on the tick the stagger ends. Before, every
//   wait of a Slam ridden was a wait for a walk;
// - l.77 "runs out of the ring": he leaves the Molten Crucible's ring while it is told, and runs from no
//   ring that has burst. Before, he always stood clear of it by the tick it burst.
//
// The role is ridden as the first file rides it (the stub of the rider moves nobody: the knight is put at his
// place). Every number of the game is read from the data by its name.
import { describe, expect, it, vi } from 'vitest';
import { kitCard, kitCardNumber, kitNumber } from '../../../src/data/index';
import type { Enemy, Vec } from '../../../src/sim/contract/index';
import { bombardier, bombardierOwn } from '../../../src/sim/boss/bombardier';
import type { BombardierKit } from '../../../src/sim/boss/bombardier';
import { HAMMER, crossfire, crossfireOwn } from '../../../src/sim/boss/bombardier-la6';
import { PART_FORM, partName } from '../../../src/sim/boss/role';
import { NEAR, at, rideTo, roleFixture, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { turns } from './signs-b-helpers';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of Dec 4,
// 2026, 1:22 AM MT: no test stands on vitest's own 5,000). These tests ride a fixture. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

type F = RoleFixture<BombardierKit>;

const LAND = crossfire().land;
/** The Crossfire's stagger, by its name. */
const CROSS = 'warden.crossfire_open_s';
/** The kit's names of the Ingot Bowl and the Slag-Vent Slam (the land table's rows l.75, l.76 name their kit cards). */
const ROLL = kitCard('Bo2').name;
const RING = kitCard('Bo3').name;
/** toBeCloseTo's count of digits after the point: two lengths that are one but for the rounding. */
const CLOSE = 7;
/** Shares of the test's own: of the ring's radius the knight rides out, and of a half turn he rides askew. */
const APART = 2 / 3;
const ASKEW = 1 / 5;
/** How many times the data's seconds the Crossfire's stagger lasts where a test needs it long: the test's own. */
const LONG = [CROSS, ROLL, RING, LAND].length;

const wardens = (strong = false): F => roleFixture((frame) => bombardier(frame, [crossfire()]), 'Bombardier', strong, LAND);
const own = (f: F) => bombardierOwn(f.fight);
const sign = (f: F) => crossfireOwn(f.fight);
const n = (f: F, name: Parameters<F['data']['number']>[0]) => f.data.number(name);
const now = (f: F) => f.state.clock.tick;
const middle = (f: F): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y });
const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
const way = (from: Vec, to: Vec) => Math.atan2(to.y - from.y, to.x - from.x);
/** A stride of a body at Walk. */
const stride = (f: F) => (n(f, 'speed_walk') * n(f, 'knight_ride_speed_L_s')) / f.data.stepHz;
/** The Hammer Warden: the one part of the fight, by the signature's word. */
const hammer = (f: F): Enemy => {
  const found = f.state.enemies.filter((e) => e.form === PART_FORM && !e.gone && partName(e) === HAMMER);
  expect(found).toHaveLength(1);
  return found[0]!;
};
const hammerOpen = (f: F) => hammer(f).ai['open'] === true;
/** How near the Hammer Warden comes to the knight: their two bodies touching. */
const touch = (f: F) => hammer(f).radius + n(f, 'rider_body_radius_L');
const rings = (f: F, attack: string) => own(f).blasts.filter((b) => b.attack === attack);
const phaseOf = (f: F, attack: string, phase: string) => () => own(f).attack === attack && own(f).phase === phase;
/** How far from the ring's middle the ruling lets him stand when the Slam is told (O1851): the ring's radius less the card's length. */
const reach = (f: F): number => f.fight.ring!.r - kitNumber('Bo3', 'Tell', 'away_L');
/** The Cannon Warden stands waiting at the Slam's joint: a stand of no opening, the Slam next. */
const waits = (f: F) => own(f).phase === 'beat' && own(f).inter?.part === 'stand' && own(f).inter?.next === 'ring';

describe('Crossfire, the Hammer Warden through the Cannon Warden\'s stands (LA6 l.74, l.75, l.81; row O1851)', () => {
  it('(l.74) "keeps marching": through the Cannon Warden\'s open stagger of a Crossfire he walks a stride a tick straight at a knight who rode away, as in a rest', () => {
    const f = wardens();
    f.answer = () => true;
    // The knight stands still: the Slam's ring behind the Hammer Warden bursts on the Cannon Warden (the first file's own stage).
    until(f, phaseOf(f, 'ring', 'tell'), 'the Slag-Vent Slam\'s tell');
    const before = sign(f).crossfires;
    until(f, () => rings(f, 'ring').some((b) => b.lit), 'the four burst');
    expect(sign(f).crossfires).toBe(before + [RING].length);
    expect(sign(f).struck).toBe(f.body.id);
    // The stage holds: the Cannon Warden stands open, in a stand that is no wait for a Slam.
    expect(f.fight.open).toBe(true);
    expect(own(f).phase).toBe('beat');
    expect(own(f).inter?.part).toBe('stand');
    expect(waits(f)).toBe(false);
    expect(hammerOpen(f)).toBe(false);
    rideTo(f, at(middle(f), Math.PI * (1 + ASKEW), f.fight.ring!.r * APART));
    let strides = 0;
    const going = turns(f);
    while (going() && own(f).phase === 'beat' && f.fight.open) {
      const h = hammer(f);
      const was = far(h.pos, f.state.rider.pos);
      expect(was).toBeGreaterThan(touch(f) + stride(f));
      const aim = way(h.pos, f.state.rider.pos);
      const from = { ...h.pos };
      tick(f);
      expect(far(h.pos, at(from, aim, stride(f))), `tick ${now(f)}`).toBeLessThanOrEqual(NEAR);
      expect(was - far(h.pos, f.state.rider.pos), `tick ${now(f)}`).toBeCloseTo(stride(f), CLOSE);
      strides += 1;
    }
    // As many strides as the stagger has ticks, but for the tick it was laid on.
    expect(strides).toBeGreaterThanOrEqual(f.ctx.ticks(n(f, CROSS)) - [RING].length);
  });

  it('(l.75, O1851) a Slam that waits for his stagger and not for his walk is told where he stood: he stands no farther out than the ruling\'s length through the wait and takes no stride on the tick his stagger ends', () => {
    const f = wardens();
    // The Crossfire's seconds are longer by a share of the test's own, so that his stagger of the Lob's
    // outlasts the rest after it.
    const real = f.data.number.bind(f.data);
    (f.data as { number: unknown }).number = (name: string): number => real(name as Parameters<typeof real>[0]) * (name === CROSS ? LONG : [CROSS].length);
    expect(f.ctx.data).toBe(f.data);
    // The way-out check is answered no for the Ingot Bowl's lane alone: the Keg Lob takes its place
    // (ENEMIES-bosses.md l.144, "the plain attack ... in the place of"), thrown on the knight, who stands in
    // the ring's middle with the Hammer Warden's body on his: its ring bursts on the Hammer Warden.
    // The lane is told as the contract's box (the keeper's row O783, the boss roles builder's 9e1e3621): the word was `capsule` before it.
    f.answer = (marks) => !marks.some((m) => m.kind === 'box');
    until(f, () => waits(f), 'the wait at the Slam\'s joint');
    expect(rings(f, 'roll')).toEqual([]);
    expect(sign(f).struck).toBe(hammer(f).id);
    // The stage holds: he stands open, and no farther out than the ruling's length: the wait is his stagger's.
    const h = hammer(f);
    expect(hammerOpen(f)).toBe(true);
    expect(far(h.pos, middle(f))).toBeLessThan(reach(f) - stride(f));
    expect(far(h.pos, middle(f))).toBeGreaterThan(stride(f));
    expect(Object.keys(sign(f))).not.toContain('inward');
    const where = { ...h.pos };
    const ends = own(f).twin!.openUntil;
    expect(ends).toBeGreaterThan(now(f));
    let waited = 0;
    until(f, () => {
      if (!waits(f)) return true;
      expect(h.pos).toEqual(where);
      expect(f.fight.open).toBe(false);
      waited += 1;
      return false;
    }, 'the wait\'s end');
    expect(waited).toBeGreaterThan(0);
    // Told on the tick his stagger ends, round the place he stood through it.
    expect(now(f)).toBe(ends);
    expect(own(f).attack).toBe('ring');
    expect(own(f).phase).toBe('tell');
    expect(h.pos).toEqual(where);
    const four = rings(f, 'ring');
    expect(four).toHaveLength(kitNumber('Bo3', 'Tell', 'count'));
    for (const ring of four) expect(far(ring, where)).toBeCloseTo(kitNumber('Bo3', 'Tell', 'away_L'), CLOSE);
  });
});

describe('Crossfire, the stronger form: the Molten Crucible once it has burst (LA6 l.77)', () => {
  it('he runs from no ring that has burst: a Hammer Warden a Freeze held out of its reach and short of his clear place stands where the Freeze left him through its strike, not caught and not open', () => {
    const f = wardens(true);
    f.answer = () => true;
    until(f, phaseOf(f, 'barrel', 'tell'), 'the Molten Crucible\'s tell');
    const h = hammer(f);
    const barrel = rings(f, 'barrel')[0]!;
    const inReach = barrel.r + h.hurtRadius;
    const clear = inReach + h.radius;
    // The knight stood still: he is inside its ring when it is set.
    expect(far(h.pos, barrel)).toBeLessThan(inReach);
    // A Freeze of the test's own, to the tick it bursts, from the first tick he has run out of its reach.
    let frozen = 0;
    until(f, () => {
      if (barrel.lit) return true;
      const out = far(h.pos, barrel);
      if (frozen === 0 && out > inReach + NEAR) {
        expect(out).toBeLessThan(clear - NEAR);
        h.stunUntil = barrel.liveAt;
        frozen = now(f);
      }
      return false;
    }, 'the Molten Crucible\'s burst');
    expect(frozen).toBeGreaterThan(0);
    // The stage holds: it burst with him between its reach and his clear place, and did not catch him.
    const where = { ...h.pos };
    expect(far(where, barrel)).toBeGreaterThan(inReach);
    expect(far(where, barrel)).toBeLessThan(clear - NEAR);
    expect(hammerOpen(f)).toBe(false);
    expect(now(f)).toBeGreaterThanOrEqual(h.stunUntil);
    expect(own(f).attack).toBe('barrel');
    expect(own(f).way).not.toBeNull();
    let stood = 0;
    const going = turns(f);
    while (going() && own(f).attack === 'barrel') {
      tick(f);
      expect(h.pos, `tick ${now(f)}`).toEqual(where);
      stood += 1;
    }
    expect(stood).toBeGreaterThan(0);
    expect(kitCardNumber('Bo4', 'Tell', 'radius_L')).toBe(barrel.r);
  });
});
