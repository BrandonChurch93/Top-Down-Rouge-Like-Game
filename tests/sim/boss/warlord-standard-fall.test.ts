// "A toppled standard never falls on the rider" (game-plan/boss-cards/LA1-borderland-keep.md l.151, Never;
// the lead's row of Dec 6, 2026, 2:16 PM MT, on the giants painter's sight in a ride of LA1.6: the toppled
// standard falls toward the rider and lies under him). The painted pole tips and lies to the left or to the
// right alone (src/world/bodies/big/standard.ts), on the side its body faces, and the part keeps the side it
// took when it was planted, which is most often the rider's. The lead's ruling of 3:05 PM MT: the side it
// falls to is A SIGN OF ITS OWN, written by the rules on the topple tick, not the facing of the part turned
// on that tick (the painter's word of 3:00 PM MT: a way turned on the fall would read as a jump). The sign is
// the contract's `fall` on the part's stand (Enemy.stand, PartStand: 1 to the right, -1 to the left; written
// on the tick `how` becomes 'lie', kept as it is while it lies, absent on a part that stands or is held and
// on a lying part whose maker names no side). The rules write it by either door (a signature's `struck`, a
// signature's stagger with `toppled`): the side away from the rider as he stands on that tick, counted from
// the pole's foot; kept while it lies and through the heave, wherever he rides then (the card's word is of
// the fall). The part's way (`facing`) is not turned by it (warlord-standard-facing.test.ts).
//
// The Warchief of land 1 has the standard as a body (warlord-la1.ts). No length of the pole is typed: the
// side alone is held. Every length of a test's stage is the ring's own; no number of the game.
import { describe, expect, it, vi } from 'vitest';
import type { Enemy, Vec } from '../../../src/sim/contract/index';
import { warlord, warlordOwn } from '../../../src/sim/boss/warlord';
import type { WarlordKit, WarlordSeams } from '../../../src/sim/boss/warlord';
import type { Signature } from '../../../src/sim/boss/role';
import { strikeTheStandard } from '../../../src/sim/boss/warlord-la1';
import { rideTo, roleFixture, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of Dec 4,
// 2026, 1:22 AM MT). Its ground: these tests ride a fixture, a second or two the file on a quiet machine,
// and a whole run on two cores has made such files many times slower. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

type F = RoleFixture<WarlordKit>;

/** The Warchief: the Warlord's role with the Keep's signature. */
const chief = (): F => roleFixture((frame) => warlord(frame, [strikeTheStandard()]), 'Warlord', false);
const own = (f: F) => warlordOwn(f.fight);
const part = (f: F): Enemy | undefined => f.state.enemies.find((e) => e.id === own(f).standard && !e.gone);
const standard = (f: F): Enemy => {
  const p = part(f);
  if (!p) throw new Error('the standard has no body');
  return p;
};
/** A place by the pole's foot: so many quarter rings along x and y from it. */
function by(f: F, x: number, y: number): Vec {
  const r = f.fight.ring!.r / 4;
  return { x: own(f).banner.x + x * r, y: own(f).banner.y + y * r };
}
/** The side of a place from the pole's foot, as the painter reads one: 1 right, -1 left, 0 on its line. */
const sideOf = (f: F, p: Vec): number => Math.sign(p.x - own(f).banner.x);

/**
 * The stage: the Warchief plants the standard anew in the ring's middle, so that the floor is free on both
 * sides of the pole. He walks in his rest and stands through a tell where the tell found him (MEASURED in
 * this fixture: he comes in at the wall, and a Roar plants the banner where he stood through it), so the
 * test puts him on the middle in the rest before his first Roar; the knight is kept on one side of him the
 * while. It ends in a rest after that Roar, the standard planted and a target, told the knight's side.
 */
function planted(f: F, x: number, y: number): void {
  const ring = f.fight.ring!;
  const knight = (): void => rideTo(f, { x: f.body.pos.x + (x * ring.r) / 2, y: f.body.pos.y + (y * ring.r) / 2 });
  until(f, () => {
    if (own(f).attack === 'roar') return true;
    if (own(f).phase === 'rest') {
      f.body.pos = { x: ring.x, y: ring.y };
      f.body.prev = { x: ring.x, y: ring.y };
    }
    knight();
    return false;
  }, 'the first Roar');
  until(f, () => {
    if (own(f).attack !== 'roar') return true;
    knight();
    return false;
  }, 'the Roar is over');
  until(f, () => {
    const p = part(f);
    if (own(f).phase === 'rest' && p !== undefined && p.targetable && own(f).planted && !own(f).toppled) return true;
    knight();
    return false;
  }, 'a rest, the standard planted and a target');
  // In the ring's inner half: a quarter ring to either side of the pole is floor.
  expect(Math.abs(own(f).banner.x - ring.x)).toBeLessThan(ring.r / 2);
}

/**
 * The standard is struck down by hits, as the frame deals a part's hit, the knight kept at a place by the
 * pole's foot. Gives the knight's place on the tick it toppled.
 */
function struckDown(f: F, x: number, y: number, before?: () => void): Vec {
  until(f, () => {
    if (own(f).toppled) return true;
    rideTo(f, by(f, x, y));
    before?.();
    const s = standard(f);
    if (s.targetable) {
      const dealt = s.hp;
      s.hp = 0;
      f.role.hit!(f.state, f.ctx, f.fight, s, dealt);
    }
    return false;
  }, 'the standard is toppled');
  return { ...f.state.rider.pos };
}

/** While it lies, the knight riding to the far side of the pole and round it: the part on every tick. */
function whileItLies(f: F, holds: (lies: Enemy, tickOf: number) => void): number {
  let seen = 0;
  const rounds: (readonly [number, number])[] = [[-1, 0], [1, 0], [0, 1], [0, 0], [-1, -1], [1, 1]];
  until(f, () => {
    if (!own(f).toppled) return true;
    holds(standard(f), f.state.clock.tick);
    const [x, y] = rounds[seen % rounds.length]!;
    rideTo(f, by(f, x, y));
    seen += 1;
    return false;
  }, 'the standard stands again');
  return seen;
}

/** It stands again: no side of a fall is named by a part that does not lie (the contract's sentence). */
function standsAgain(f: F, what: string): void {
  until(f, () => own(f).planted && !own(f).toppled && part(f) !== undefined, `${what}: it stands again`);
  expect(standard(f).stand?.how, what).toBe('planted');
  expect('fall' in standard(f).stand!, `${what}: a standing part names no side`).toBe(false);
}

describe('a toppled standard never falls on the rider (LA1 l.151): the side it falls to, `stand.fall`', () => {
  it('struck down, it falls to the side away from the rider on the topple tick and keeps it while it lies', () => {
    // The knight by the pole's foot: to its right, to its left, off its level line on either side, and
    // nearer its line than the pole's foot is wide.
    const places: (readonly [number, number])[] = [[1, 0], [-1, 0], [1, 1], [-1, -1], [1 / 8, 1], [-1 / 8, -1]];
    for (const [x, y] of places) {
      const what = `the knight at ${x}, ${y}`;
      const f = chief();
      // Planted with the knight on that same side of the Warchief: the side it had is the rider's.
      planted(f, Math.sign(x), y);
      const had = { ...standard(f).facing! };
      expect(Math.sign(had.x), `${what}: the side it took when planted`).toBe(Math.sign(x));
      expect('fall' in standard(f).stand!, `${what}: planted, it names no side`).toBe(false);
      const at = struckDown(f, x, y);
      const rider = sideOf(f, at);
      expect(rider, `${what}: off the pole's line`).toBe(Math.sign(x));
      expect(standard(f).stand?.how, what).toBe('lie');
      expect(standard(f).stand?.fall, `${what}: on the tick it topples`).toBe(-rider);
      // Its way is not turned by the fall: the side it had (the lead's ruling of 3:05 PM MT).
      expect(standard(f).facing, `${what}: its way on the tick it topples`).toEqual(had);
      let heaved = 0;
      const seen = whileItLies(f, (lies, now) => {
        expect(lies.stand?.how, `${what}: tick ${now}`).toBe('lie');
        expect(lies.stand?.fall, `${what}: tick ${now}, it lies`).toBe(-rider);
        expect(lies.facing, `${what}: tick ${now}, its way`).toEqual(had);
        if (lies.stand?.until !== undefined) heaved += 1;
      });
      expect(seen).toBeGreaterThan(6);
      // Through the heave too (the stand names the tick it stands again there).
      expect(heaved, `${what}: ticks of the heave`).toBeGreaterThan(0);
      standsAgain(f, what);
    }
  });

  it('the rider on the pole\'s own line: it falls away from the Warchief\'s body', () => {
    for (const chiefSide of [1, -1]) {
      const what = `the Warchief on the side ${chiefSide}`;
      const f = chief();
      planted(f, chiefSide, 0);
      // The Warchief is put to one side of the pole's foot in his rest, the knight on the pole's line.
      const step = f.fight.ring!.r / 4;
      const put = (): void => {
        f.body.pos.x = own(f).banner.x + chiefSide * step;
        f.body.prev.x = f.body.pos.x;
      };
      const at = struckDown(f, 0, 1, put);
      expect(sideOf(f, at), 'the knight on the pole\'s line').toBe(0);
      expect(Math.sign(f.body.pos.x - own(f).banner.x), what).toBe(chiefSide);
      expect(standard(f).stand?.fall, `${what}: on the tick it topples`).toBe(-chiefSide);
      whileItLies(f, (lies, now) => expect(lies.stand?.fall, `${what}: tick ${now}, it lies`).toBe(-chiefSide));
      standsAgain(f, what);
    }
  });

  it('the rider and the Warchief both on the pole\'s line: it lies and names no side', () => {
    for (const x of [1, -1]) {
      const f = chief();
      planted(f, x, 0);
      const put = (): void => {
        f.body.pos.x = own(f).banner.x;
        f.body.prev.x = f.body.pos.x;
      };
      const at = struckDown(f, 0, -1, put);
      expect(sideOf(f, at)).toBe(0);
      expect(f.body.pos.x).toBe(own(f).banner.x);
      expect(standard(f).stand?.how).toBe('lie');
      expect('fall' in standard(f).stand!, 'on the tick it topples').toBe(false);
      const seen = whileItLies(f, (lies, now) => expect('fall' in lies.stand!, `tick ${now}, it lies`).toBe(false));
      expect(seen).toBeGreaterThan(6);
    }
  });

  it('laid down by a signature\'s stagger (`toppled`), the other door: the same side, then and while it lies', () => {
    for (const x of [1, -1]) {
      const what = `the knight on the side ${x}`;
      let ask = false;
      const keep = strikeTheStandard();
      // The Keep's signature with a stagger of the test's own: it lays the standard down when asked, once.
      const sign: Signature<WarlordSeams> = {
        ...keep,
        seams: {
          ...keep.seams,
          staggers(_state, ctx) {
            if (!ask) return null;
            ask = false;
            return { openS: ctx.data.number('warchief.raise_open_s'), toppled: true };
          },
        },
      };
      const f: F = roleFixture((frame) => warlord(frame, [sign]), 'Warlord', false);
      planted(f, x, 0);
      expect(Math.sign(standard(f).facing!.x)).toBe(x);
      until(f, () => {
        if (own(f).toppled) return true;
        rideTo(f, by(f, x, 0));
        ask = true;
        return false;
      }, 'the stagger lays the standard down');
      expect(sideOf(f, f.state.rider.pos), what).toBe(x);
      expect(standard(f).stand?.how).toBe('lie');
      expect(standard(f).stand?.fall, `${what}: on the tick it is laid down`).toBe(-x);
      const seen = whileItLies(f, (lies, now) => expect(lies.stand?.fall, `${what}: tick ${now}, it lies`).toBe(-x));
      expect(seen).toBeGreaterThan(0);
      standsAgain(f, what);
    }
  });
});
