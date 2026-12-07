// The Warchief heaves the fallen standard up facing the side it fell to (the lead's ruling of Dec 6, 2026,
// 3:56 PM MT, on the giants painter's still of 3:45 PM MT: with the pole fallen away from the rider and the
// Warchief drawn facing the rider, he stood on the pole that lay behind him: "the rules write body.facing
// through the raise in warlord.ts so that he faces the side the standard fell to (the pole before him, never
// under him)"). game-plan/boss-cards/LA1-borderland-keep.md l.149: "While it heaves the pole upright it
// stands with its back to the rider"; l.152, key pose 3: "back to the rider, heaving the pole up".
//
// Before the cure the role wrote no `facing` on the Warchief's own body on any tick (the contract's
// Enemy.facing, E4: "Absent = not told: a reader takes the way it moves"); its back to the rider stood in
// its bag alone (`aim`), which no picture reads.
//
// What is held: through the heave (the phase `raise`) the body's `facing` is the level way to the side the
// standard fell to (the part's `stand.fall`, warlord-standard-fall.test.ts), wherever the knight rides; where
// no side is named, the way from the rider to the Warchief as he came to the pole (his back to the rider);
// on every other tick it is not told: in the rest, on the run to the pole, after the heave, after a Rise
// again in the heave; and the standard that stands again takes its side as before, from where the rider is.
// The Warchief of land 1 has the standard as a body (warlord-la1.ts). No number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import type { Enemy, Vec } from '../../../src/sim/contract/index';
import { warlord, warlordOwn } from '../../../src/sim/boss/warlord';
import type { WarlordKit, WarlordSeams } from '../../../src/sim/boss/warlord';
import type { Signature } from '../../../src/sim/boss/role';
import { unitOf } from '../../../src/sim/boss/role';
import { strikeTheStandard } from '../../../src/sim/boss/warlord-la1';
import { rideTo, roleFixture, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of Dec 4,
// 2026, 1:22 AM MT). Its ground: these tests ride a fixture, a second or two the file on a quiet machine,
// and a whole run on two cores has made such files many times slower. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });
/** How many ticks a Freeze of the test lasts beyond the heave's end: the test's own. */
const FROZEN = 7;

type F = RoleFixture<WarlordKit>;

const chief = (): F => roleFixture((frame) => warlord(frame, [strikeTheStandard()]), 'Warlord', false);
const own = (f: F) => warlordOwn(f.fight);
const now = (f: F): number => f.state.clock.tick;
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
/** The Warchief's body tells no way. */
const untold = (f: F, what: string): void => expect('facing' in f.body, `tick ${now(f)}, ${what}: his way is not told`).toBe(false);

/**
 * The stage (as warlord-standard-fall.test.ts): the Warchief is put on the ring's middle in the rest before
 * his first Roar, so that the standard is planted with floor on both sides; the knight is kept on a side of
 * him the while. It ends in a rest, the standard planted and a target. His way is told on none of its ticks.
 */
function planted(f: F, x: number, y: number): void {
  const ring = f.fight.ring!;
  const knight = (): void => rideTo(f, { x: f.body.pos.x + (x * ring.r) / 2, y: f.body.pos.y + (y * ring.r) / 2 });
  until(f, () => {
    untold(f, 'before the first Roar');
    if (own(f).attack === 'roar') return true;
    if (own(f).phase === 'rest') {
      f.body.pos = { x: ring.x, y: ring.y };
      f.body.prev = { x: ring.x, y: ring.y };
    }
    knight();
    return false;
  }, 'the first Roar');
  until(f, () => {
    untold(f, 'in the Roar');
    if (own(f).attack !== 'roar') return true;
    knight();
    return false;
  }, 'the Roar is over');
  until(f, () => {
    untold(f, 'after the Roar');
    const p = part(f);
    if (own(f).phase === 'rest' && p !== undefined && p.targetable && own(f).planted && !own(f).toppled) return true;
    knight();
    return false;
  }, 'a rest, the standard planted and a target');
}

/** The standard is struck down by hits, as the frame deals a part's hit, the knight kept by the pole's foot. */
function struckDown(f: F, x: number, y: number, before?: () => void): void {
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
}

/** The run to the pole: his way is not told. Ends on the first tick of the heave. Gives the run's ticks. */
function runsToIt(f: F, x: number, y: number): number {
  let ran = 0;
  until(f, () => {
    if (own(f).phase === 'raise') return true;
    expect(own(f).phase).toBe('toBanner');
    untold(f, 'on the run to the pole');
    ran += 1;
    rideTo(f, by(f, x, y));
    return false;
  }, 'the heave begins');
  return ran;
}

/** The heave, the knight riding round the pole: what his way is on each of its ticks. Gives its ticks. */
function heaves(f: F, holds: (way: Vec | undefined) => void): number {
  let seen = 0;
  const rounds: (readonly [number, number])[] = [[-1, 0], [1, 0], [0, 1], [-1, -1], [1, 1], [0, -1]];
  until(f, () => {
    if (own(f).phase !== 'raise') return true;
    holds(f.body.facing);
    const [x, y] = rounds[seen % rounds.length]!;
    rideTo(f, by(f, x, y));
    seen += 1;
    return false;
  }, 'the heave ends');
  return seen;
}

describe('the Warchief heaves the standard up facing the side it fell to (Enemy.facing of his body; LA1 l.149)', () => {
  it('through the heave his way is the level way to the fall\'s side, wherever the knight rides; told on no other tick', () => {
    for (const x of [1, -1]) {
      const what = `the knight on the side ${x}`;
      const f = chief();
      planted(f, x, 0);
      struckDown(f, x, 0);
      const fall = standard(f).stand?.fall;
      expect(fall, `${what}: the side it fell to`).toBe(-x);
      runsToIt(f, x, 0);
      const seen = heaves(f, (way) => {
        expect(way, `${what}: tick ${now(f)} of the heave`).toEqual({ x: fall, y: 0 });
        expect(standard(f).stand?.fall).toBe(fall);
      });
      expect(seen, `${what}: ticks of the heave`).toBeGreaterThan(6);
      // The heave is over: not told on its last tick's step nor after it.
      untold(f, 'the heave over');
      // The standard stands again and takes its side as before, from where the knight is on that tick (above
      // or below the Warchief, a side the fall never names), not from the way the heave told.
      expect(standard(f).stand?.how).toBe('planted');
      rideTo(f, { x: f.body.pos.x, y: f.body.pos.y + (x * f.fight.ring!.r) / 2 });
      until(f, () => {
        untold(f, 'after the heave');
        return own(f).phase === 'tell';
      }, 'the next tell');
    }
  });

  it('the standard that stands again takes the rider\'s side on that tick, not the way the heave told', () => {
    const f = chief();
    planted(f, 1, 0);
    struckDown(f, 1, 0);
    expect(standard(f).stand?.fall).toBe(-1);
    runsToIt(f, 1, 0);
    // Through the heave the knight is kept straight above the Warchief (the state's y), a side no fall names.
    until(f, () => {
      if (own(f).phase !== 'raise') return true;
      expect(f.body.facing).toEqual({ x: -1, y: 0 });
      rideTo(f, { x: f.body.pos.x, y: f.body.pos.y + f.fight.ring!.r / 2 });
      return false;
    }, 'the heave ends');
    expect(standard(f).stand?.how).toBe('planted');
    const way = standard(f).facing!;
    expect(way.y, 'the side it takes: the knight\'s, above him').toBeGreaterThan(0);
    expect(Math.abs(way.x), 'not the heave\'s level way').toBeLessThan(way.y);
  });

  it('no side named (the rider and the Warchief both on the pole\'s line): his back to the rider as he came to the pole', () => {
    const f = chief();
    planted(f, 1, 0);
    const put = (): void => {
      f.body.pos.x = own(f).banner.x;
      f.body.prev.x = f.body.pos.x;
    };
    struckDown(f, 0, -1, put);
    expect(standard(f).stand?.how).toBe('lie');
    expect('fall' in standard(f).stand!).toBe(false);
    runsToIt(f, 0, -1);
    // The first tick of the heave: the knight straight below or above the pole's foot, the Warchief at it.
    const rider = { ...f.state.rider.pos };
    const from = { x: f.body.pos.x - rider.x, y: f.body.pos.y - rider.y };
    const first = f.body.facing;
    expect(first, 'the first tick of the heave').toBeDefined();
    expect(first).toEqual({ ...unitOf(own(f).aim) });
    expect(first!.x * first!.x + first!.y * first!.y).toBeCloseTo(1, 9);
    // Away from the rider: along the way from him to the Warchief.
    expect(first!.x * from.x + first!.y * from.y).toBeGreaterThan(0);
    expect(JSON.parse(JSON.stringify(first))).toStrictEqual(first);
    const seen = heaves(f, (way) => expect(way, `tick ${now(f)} of the heave`).toEqual(first));
    expect(seen).toBeGreaterThan(6);
    untold(f, 'the heave over');
  });

  it('a Freeze in the heave holds his way; a Rise again in the heave leaves it untold on that tick', () => {
    const f = chief();
    planted(f, 1, 0);
    struckDown(f, 1, 0);
    runsToIt(f, 1, 0);
    // Frozen for longer than the heave has left.
    f.body.stunUntil = now(f) + 1 + (own(f).until - now(f)) + FROZEN;
    const first = own(f).until;
    let late = 0;
    until(f, () => {
      if (own(f).phase !== 'raise') return true;
      expect(f.body.facing, `tick ${now(f)}, frozen in the heave`).toEqual({ x: -1, y: 0 });
      if (now(f) >= first) late += 1;
      rideTo(f, by(f, -1, 0));
      return false;
    }, 'the heave ends');
    expect(late, 'ticks of the heave the Freeze added').toBeGreaterThan(0);
    untold(f, 'the heave over');

    const g = chief();
    planted(g, 1, 0);
    struckDown(g, 1, 0);
    runsToIt(g, 1, 0);
    expect(g.body.facing).toEqual({ x: -1, y: 0 });
    g.role.rest(g.state, g.ctx, g.fight, g.body, g.data.number('revive_boss_rest_s'));
    untold(g, 'a Rise again in the heave');
    expect(standard(g).stand?.how).toBe('planted');
  });

  it('laid down by a signature\'s stagger (no run, no heave): his way is told on no tick', () => {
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
    planted(f, 1, 0);
    until(f, () => {
      if (own(f).toppled) return true;
      rideTo(f, by(f, 1, 0));
      ask = true;
      return false;
    }, 'the stagger lays the standard down');
    expect(standard(f).stand?.fall).toBe(-1);
    let lay = 0;
    until(f, () => {
      if (!own(f).toppled) return true;
      expect(own(f).phase).not.toBe('raise');
      untold(f, 'laid down by a stagger');
      lay += 1;
      rideTo(f, by(f, -1, 0));
      return false;
    }, 'the standard stands again');
    expect(lay).toBeGreaterThan(0);
    untold(f, 'it stands again');
  });
});
