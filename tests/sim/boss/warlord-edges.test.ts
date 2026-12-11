// EDGES OF THE WARLORD (src/sim/boss/warlord.ts), found by the sweep the lead asked for (br176 of Dec 10,
// 2026, 3:28 PM MT, and his br178 of 4:46 PM MT: "go on with the sweep as a second head of tests alone
// over faaff977, the Warlord and the Runner first").
//
// The sweep: a seeded sample of the small changes of one sign of warlord.ts, one at a time, against the
// tests of tests/sim/boss that read the Warlord (the slow ones named in the record left out). Those that
// stood with every such test green are held here, on the role's fixture:
//   1. WHAT BREAKS THE WARLORD OFF PLANTS A BANNER HELD UP, AND MOVES NO PLANTED ONE (`cut`; ENEMIES-
//      bosses.md l.491, l.503, l.525: planted in the Call to Arms, held up through the Roar and the Muster
//      Line): a stand that breaks a recovery, the Warlord a way off its planted banner, leaves the banner
//      where it stood; a stagger in the tell of an attack that holds the banner up plants it where the
//      Warlord stands (the change: the planted banner moved to the Warlord, the banner held up stayed up);
//   2. A STANDARD LOST AT NO HEALTH STANDS AGAIN WITH ITS BAR FULL (the role's PICK at the catch of a
//      standard another module removed: "a body lost while the standard stood keeps the bar as it stood"):
//      where the bar stood at nothing and the signature did not topple it, the new body is no body of no
//      health (the change: it was made with none);
//   3. A RISE AGAIN ENDS WHAT A STAGGER TOOK AND STANDS A TOPPLED STANDARD UP, AND THE SIGNATURE IS TOLD
//      (`rest`, LR34; WarlordSeams.raised: "raised by the Warlord, or stood up by a Rise again"): the glow
//      a stagger took from the guards is theirs again, and `raised` is told once (the changes: the glow
//      stayed off, the signature was not told);
//   4. A STANDARD TOPPLED IN THE OPENING: AFTER THE RAISING THE LAND'S REST AND THE NEXT LOOP (the role's
//      own word at the raising's end: "where the opening itself was broken off, the land's rest and the
//      next loop"): the loop is the next by number, its first place the loop's first attack, and nothing
//      was played in it (the changes: the old loop went on, or the new one carried the old one's count);
//   5. THE LAND'S PLACED TARGET FOLLOWS ITS SIGNATURE TICK BY TICK (WarlordSeams.clapper; `hangClapper`): its
//      place, both its radii and whether it takes a hit are the signature's of that tick, and with no
//      answer it goes (the change: it kept the reach it was made with);
//   6. A GUARD'S KEEP FOLLOWS A KNIGHT WHO RIDES ALONG THEIR OWN LINE (ENEMIES-bosses.md l.485; `writeGuards`,
//      "read anew on every tick of the tell"): where the place moves along one axis alone the guard carries
//      the new place (the change: it kept the old one unless both of its numbers moved).
// No number of the game is typed here: the test's own seconds are stand-ins.
import { describe, expect, it, vi } from 'vitest';
import { sentTo } from '../../../src/sim/contract/index';
import type { Enemy, Vec } from '../../../src/sim/contract/index';
import type { BeatEnd, Joint } from '../../../src/sim/boss/beat';
import { warlord, warlordOwn } from '../../../src/sim/boss/warlord';
import type { WarlordKit, WarlordSeams } from '../../../src/sim/boss/warlord';
import { strikeTheStandard } from '../../../src/sim/boss/warlord-la1';
import { fightOf, rideTo, roleFixture, tick, until, untilPhase } from './role-helpers';
import type { RoleFixture } from './role-helpers';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule 1 of Dec 4, 2026, 1:22 AM MT). These tests ride the role's fixture, not the real loop, and
 * read no carried file. No number of the game.
 */
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const NONE = 0;
const ONE = 1;
const TWICE = 2;
/** How near two lengths are called the same: the digits `toBeCloseTo` reads, as tests/sim/boss/warlord.test.ts reads a keep's place. */
const CLOSE = 9;
/** The test's own seconds: a stand-in, no number of the game. */
const OPEN_S = 1;
/** What the test's signature answers a hit with: a stand, open for the test's own time. */
const END: BeatEnd = { openS: OPEN_S, coins: NONE, skip: NONE, slowTo: null };

type F = RoleFixture<WarlordKit>;
const own = (f: F) => warlordOwn(f.fight);
/** The Warlord with a signature of this test's own for its land; every way-out check passes. */
function signed(seams: WarlordSeams): F {
  const f = roleFixture((frame) => warlord(frame, [{ land: fightOf('Warlord', false).land, role: 'Warlord', name: 'a test', key: 'test', seams }]), 'Warlord');
  f.answer = () => true;
  return f;
}
/** The Warlord with the Keep's own signature, its seams as the test lays over them. */
function chief(over: WarlordSeams): F {
  const keep = strikeTheStandard();
  const f = roleFixture((frame) => warlord(frame, [{ ...keep, seams: { ...keep.seams, ...over } }]), 'Warlord', false, keep.land);
  f.answer = () => true;
  return f;
}
/** The standard's body. */
const standard = (f: F): Enemy => {
  const part = f.state.enemies.find((e) => e.id === own(f).standard);
  expect(part).toBeDefined();
  return part!;
};
/** A stage of the test: the Warlord stands half the ring's radius off its banner, on the side the ring's middle is. */
function offBanner(f: F): Vec {
  const ring = f.fight.ring!;
  const banner = own(f).banner;
  const side = banner.x > ring.x ? -ONE : ONE;
  const place = { x: banner.x + (side * ring.r) / TWICE, y: banner.y };
  f.body.pos = { ...place };
  f.body.prev = { ...place };
  return place;
}

describe('edges of the Warlord the sweep found unheld (warlord.ts; br176, br178)', () => {
  describe('1. what breaks the Warlord off, and its banner', () => {
    it('a stand that breaks a recovery, the Warlord a way off its planted banner: the banner stays where it stood, planted', () => {
      const seams: WarlordSeams = {};
      const f = signed(seams);
      untilPhase(f, 'recovery');
      expect(own(f).planted).toBe(true);
      const banner = { ...own(f).banner };
      const place = offBanner(f);
      expect(place).not.toEqual(banner);
      seams.hit = () => END;
      f.role.hit!(f.state, f.ctx, f.fight, f.body, ONE);
      expect(own(f).phase).toBe('beat');
      expect(own(f).planted).toBe(true);
      expect(own(f).banner).toEqual(banner);
    });

    it('a stagger in the tell of an attack that holds the banner up: the banner stands planted where the Warlord stands', () => {
      let armed = false;
      const f = signed({ staggers: () => (armed ? { openS: OPEN_S } : null) });
      until(f, () => own(f).phase === 'tell' && !own(f).planted, 'the tell of an attack that holds the banner up');
      const banner = { ...own(f).banner };
      const place = offBanner(f);
      expect(place).not.toEqual(banner);
      armed = true;
      tick(f);
      armed = false;
      expect(own(f).phase).toBe('beat');
      expect(own(f).inter).toMatchObject({ part: 'stand' });
      expect(own(f).planted).toBe(true);
      expect(own(f).banner).toEqual({ x: f.body.pos.x, y: f.body.pos.y });
    });
  });

  it('2. a standard lost with its bar at nothing, not toppled by its signature: the new body stands with its bar full', () => {
    // The Keep's standard, under a signature that topples nothing.
    const f = chief({ struck: () => null });
    untilPhase(f, 'tell', 'call');
    const first = standard(f);
    const full = first.maxHp;
    expect(full).toBeGreaterThan(NONE);
    // A frame that only lowers the body's health: the role reads the bar at nothing, and it stands.
    first.hp = NONE;
    tick(f);
    expect(own(f).standardHp).toBe(NONE);
    expect(own(f).toppled).toBe(false);
    // As enemies.kill leaves it: the body gone and out of the state.
    first.gone = true;
    first.targetable = false;
    f.state.enemies.splice(f.state.enemies.indexOf(first), ONE);
    tick(f);
    const again = standard(f);
    expect(again.id).not.toBe(first.id);
    expect(again.gone).toBe(false);
    expect(again.maxHp).toBe(full);
    expect(again.hp).toBe(full);
    expect(own(f).standardHp).toBe(full);
    for (const e of f.state.enemies) expect(e.hp > NONE, `a body of ${e.hp} health`).toBe(true);
  });

  describe('3. a Rise again (LR34)', () => {
    it('gives the guards the glow a stagger took from them', () => {
      let armed = false;
      let ids: number[] = [];
      const f = signed({ staggers: () => (armed ? { openS: OPEN_S, noGlow: ids } : null) });
      until(f, () => own(f).guards.length > NONE, 'the first guards');
      untilPhase(f, 'rest');
      ids = own(f).guards.map((g) => g.id).slice(NONE, ONE);
      armed = true;
      tick(f);
      armed = false;
      expect(own(f).inter).toMatchObject({ part: 'stand' });
      expect(own(f).noGlow).toEqual(ids);
      f.role.rest(f.state, f.ctx, f.fight, f.body, f.data.number('revive_boss_rest_s'));
      expect(own(f).noGlow).toEqual([]);
    });

    it('stands a toppled standard up, and its signature is told `raised` once, on that tick', () => {
      let told = NONE;
      const f = chief({ raised: () => { told += ONE; } });
      untilPhase(f, 'tell', 'call');
      offBanner(f);
      standard(f).hp = NONE;
      tick(f);
      expect(own(f).toppled).toBe(true);
      expect(own(f).phase).toBe('toBanner');
      expect(told).toBe(NONE);
      f.role.rest(f.state, f.ctx, f.fight, f.body, f.data.number('revive_boss_rest_s'));
      expect(own(f).toppled).toBe(false);
      expect(told).toBe(ONE);
      tick(f);
      expect(told).toBe(ONE);
    });

    it('and the standard the Warlord raises itself: its signature is told `raised` once, on the tick the raising ends', () => {
      let told = NONE;
      const f = chief({ raised: () => { told += ONE; } });
      untilPhase(f, 'tell', 'call');
      standard(f).hp = NONE;
      tick(f);
      expect(own(f).phase).toBe('raise');
      until(f, () => {
        if (own(f).phase !== 'raise') return true;
        expect(told).toBe(NONE);
        return false;
      }, 'the raising\'s end');
      expect(own(f).toppled).toBe(false);
      expect(told).toBe(ONE);
    });
  });

  it('4. a standard toppled in the opening: after the raising the land\'s rest, then the next loop, and nothing was played in it', () => {
    const joints: Joint[] = [];
    const f = chief({
      beat(_state, _ctx, _fight, _body, joint) {
        joints.push({ ...joint });
        return null;
      },
    });
    untilPhase(f, 'opening');
    expect(own(f).loop).toBe(NONE);
    const asked = joints.length;
    expect(joints[asked - ONE]).toMatchObject({ next: 'opening', loop: NONE });
    expect(joints[asked - ONE]!.last).not.toBe('');
    standard(f).hp = NONE;
    tick(f);
    expect(own(f).toppled).toBe(true);
    until(f, () => !own(f).toppled, 'the raising\'s end');
    expect(f.fight.open).toBe(false);
    expect(own(f).phase).toBe('rest');
    expect(own(f).loop).toBe(ONE);
    expect(joints.length).toBe(asked + ONE);
    expect(joints[asked]).toMatchObject({ next: 'rest', last: '', nth: NONE, loop: ONE });
    until(f, () => joints.length > asked + ONE, 'the joint before the next loop\'s first attack');
    expect(joints[NONE]).toMatchObject({ loop: NONE, last: '' });
    expect(joints[asked + ONE]).toMatchObject({ next: joints[NONE]!.next, last: '', nth: NONE, loop: ONE });
  });

  it('5. the land\'s placed target follows its signature tick by tick: its place, its reach, and whether it takes a hit', () => {
    let spec: { at: Vec; radiusL: number; takes: boolean } | null = null;
    const f = signed({ clapper: () => spec });
    untilPhase(f, 'tell');
    const ring = f.fight.ring!;
    const reach = ring.r / TWICE / TWICE;
    spec = { at: { x: ring.x, y: ring.y }, radiusL: reach, takes: false };
    tick(f);
    const part = f.state.enemies.find((e) => e.id === own(f).clapper);
    expect(part).toBeDefined();
    expect([part!.pos.x, part!.pos.y, part!.radius, part!.hurtRadius, part!.targetable]).toEqual([ring.x, ring.y, reach, reach, false]);
    // The signature names another place, another reach, and a target.
    spec = { at: { x: ring.x + reach, y: ring.y - reach }, radiusL: reach / TWICE, takes: true };
    tick(f);
    expect(own(f).clapper).toBe(part!.id);
    expect([part!.prev.x, part!.prev.y]).toEqual([ring.x, ring.y]);
    expect([part!.pos.x, part!.pos.y, part!.radius, part!.hurtRadius, part!.targetable]).toEqual([ring.x + reach, ring.y - reach, reach / TWICE, reach / TWICE, true]);
    // It stands where it stood a tick before it moves on (the place a frame between two ticks is drawn from).
    spec = { at: { x: ring.x - reach, y: ring.y + reach }, radiusL: reach / TWICE, takes: true };
    tick(f);
    expect([part!.prev.x, part!.prev.y]).toEqual([ring.x + reach, ring.y - reach]);
    expect([part!.pos.x, part!.pos.y]).toEqual([ring.x - reach, ring.y + reach]);
    // And none: the body goes, and the bag names none.
    spec = null;
    tick(f);
    expect(own(f).clapper).toBeLessThan(NONE);
    expect(f.state.enemies.some((e) => e.id === part!.id && !e.gone && e.targetable)).toBe(false);
  });

  it('6. a guard on the knight\'s own line across the ring, in a tell: its place follows a knight who rides along that line', () => {
    const f = signed({});
    until(f, () => own(f).guards.length > NONE, 'the first guards');
    untilPhase(f, 'rest');
    const ring = f.fight.ring!;
    const keep = f.data.number('warlord.guard_keep_L');
    const guard = f.state.enemies.find((e) => e.id === own(f).guards[NONE]!.id);
    expect(guard).toBeDefined();
    // The knight at the ring's middle; the guard on his line across, nearer him than the keep.
    rideTo(f, { x: ring.x, y: ring.y });
    guard!.pos = { x: ring.x + keep / TWICE, y: ring.y };
    untilPhase(f, 'tell');
    tick(f);
    expect(own(f).phase).toBe('tell');
    const first = { ...sentTo(guard!)! };
    expect(first.y).toBe(ring.y);
    expect(first.x).toBeCloseTo(ring.x + keep, CLOSE);
    // He rides along that line, away from the guard, by less than the guard stands off him.
    const rode = keep / TWICE / TWICE;
    rideTo(f, { x: ring.x - rode, y: ring.y });
    tick(f);
    expect(own(f).phase).toBe('tell');
    const then = sentTo(guard!)!;
    expect(then.y).toBe(ring.y);
    expect(then.x).toBeCloseTo(ring.x - rode + keep, CLOSE);
    expect(then.x).not.toBe(first.x);
    // And along the line down the ring: the guard below him, the knight rides up.
    const k = { ...f.state.rider.pos };
    guard!.pos = { x: k.x, y: k.y + keep / TWICE };
    tick(f);
    expect(own(f).phase).toBe('tell');
    const below = { ...sentTo(guard!)! };
    expect(below.y).toBeCloseTo(k.y + keep, CLOSE);
    rideTo(f, { x: k.x, y: k.y - rode });
    tick(f);
    expect(own(f).phase).toBe('tell');
    const last = sentTo(guard!)!;
    expect(last.x).toBe(below.x);
    expect(last.y).toBeCloseTo(k.y - rode + keep, CLOSE);
    expect(last.y).not.toBe(below.y);
  });
});
