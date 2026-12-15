// The standard's way (the giants painter's ask of Dec 5, 2026, 11:15 AM MT, ruled YES by the lead at 11:09
// AM MT: "the standard keeps the side it had when it was planted"). The painted pole is drawn at the rim of
// the standard's target circle on the side the body faces, and a standing body that is told no way faces
// the rider: so the pole changed sides when the knight rode past. The Warlord's rules tell the part its way
// (the contract's Enemy.facing, E4): the side the Warlord faces on the tick it is planted, his own `facing`
// where one is told, else the side the rider stands on from him; held until it is planted or stands anew.
//
// The Warchief of land 1 has the standard as a body (warlord-la1.ts); the role's own loop is ridden. Every
// length of a test's stage is the ring's own; no number of the game.
import { describe, expect, it, vi } from 'vitest';
import type { Enemy, Vec } from '../../../src/sim/contract/index';
import { warlord, warlordOwn } from '../../../src/sim/boss/warlord';
import type { WarlordKit } from '../../../src/sim/boss/warlord';
import { strikeTheStandard } from '../../../src/sim/boss/warlord-la1';
import { rideTo, roleFixture, tick, until } from './role-helpers';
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
/** A side of the Warchief for the knight: so many half rings along x and y from where the Warchief stands. */
function side(f: F, x: number, y: number): Vec {
  const r = f.fight.ring!.r / 2;
  return { x: f.body.pos.x + x * r, y: f.body.pos.y + y * r };
}
/** The step of length one from a place to another. */
function toward(from: Vec, to: Vec): Vec {
  const d = Math.hypot(to.x - from.x, to.y - from.y);
  return { x: (to.x - from.x) / d, y: (to.y - from.y) / d };
}
/** The knight is kept on a side of the Warchief, tick by tick, until a thing holds. */
function keptAt(f: F, x: number, y: number, holds: () => boolean, what: string): void {
  until(f, () => {
    if (holds()) return true;
    rideTo(f, side(f, x, y));
    return false;
  }, what);
}
/** Run to the tick the standard's body is first there, the knight kept on a side. */
function planted(f: F, x: number, y: number): Enemy {
  keptAt(f, x, y, () => part(f) !== undefined, 'the standard is planted');
  return standard(f);
}
const close = (v: Vec) => ({ x: expect.closeTo(v.x, 9), y: expect.closeTo(v.y, 9) });

describe('the standard keeps the side it had when it was planted (Enemy.facing of the part)', () => {
  it('planted, it is told the side the rider stands on from the Warchief on that tick: a step of length one', () => {
    for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [-1, -1]] as const) {
      const f = chief();
      const p = planted(f, x, y);
      expect(p.facing, `the knight at ${x}, ${y}`).toEqual(close(toward(f.body.pos, f.state.rider.pos)));
      // The side the painter reads, where the knight is off the Warchief's own line (a sine at a half turn is not nought to the last bit).
      if (x !== 0) expect(Math.sign(p.facing!.x), `the knight at ${x}, ${y}`).toBe(Math.sign(x));
      if (y !== 0) expect(Math.sign(p.facing!.y), `the knight at ${x}, ${y}`).toBe(Math.sign(y));
    }
  });

  it('where the Warchief is told a way of his own (his `facing`), the standard takes that and not the rider\'s side; it holds a copy', () => {
    const f = chief();
    f.body.facing = { x: 0, y: 1 };
    const p = planted(f, -1, 0);
    expect(p.facing).toEqual({ x: 0, y: 1 });
    expect(p.facing).not.toBe(f.body.facing);
  });

  it('it keeps that side while it stands planted, wherever the knight rides: past it, round it, onto its very place', () => {
    const f = chief();
    const p = planted(f, 1, 0);
    const first = { ...p.facing! };
    let seen = 0;
    const rounds: (readonly [number, number])[] = [[-1, 0], [0, -1], [0, 1], [0, 0], [1, 1]];
    until(f, () => {
      if (!own(f).planted || own(f).toppled) return true;
      expect(standard(f).facing).toEqual(first);
      const [x, y] = rounds[seen % rounds.length]!;
      rideTo(f, side(f, x, y));
      seen += 1;
      return false;
    }, 'the standard is taken up');
    expect(seen).toBeGreaterThan(rounds.length);
  });

  it('held up in the Warchief\'s hands it keeps the side; planted again it takes the side he faces then', () => {
    const f = chief();
    const p = planted(f, 1, 0);
    const first = { ...p.facing! };
    keptAt(f, -1, 0, () => !own(f).planted, 'the standard is taken up');
    // In his hands: the side it had.
    until(f, () => {
      if (own(f).planted) return true;
      expect(standard(f).facing).toEqual(first);
      rideTo(f, side(f, -1, 0));
      return false;
    }, 'the standard is planted again');
    tick(f);
    expect(standard(f).id).toBe(p.id);
    expect(standard(f).facing!.x).toBeLessThan(0);
    expect(standard(f).facing).not.toEqual(first);
  });

  it('a standard that lay toppled and stands again takes the side he faces then', () => {
    const f = chief();
    const p = planted(f, 1, 0);
    const first = { ...p.facing! };
    // Toppled by hits, as the frame deals a part's hit.
    until(f, () => {
      if (own(f).toppled) return true;
      const s = standard(f);
      if (s.targetable) {
        const dealt = s.hp;
        s.hp = 0;
        f.role.hit!(f.state, f.ctx, f.fight, s, dealt);
      }
      rideTo(f, side(f, 1, 0));
      return false;
    }, 'the standard is toppled');
    // While it lies: the side it had.
    until(f, () => {
      if (!own(f).toppled) return true;
      expect(standard(f).facing).toEqual(first);
      rideTo(f, side(f, -1, 0));
      return false;
    }, 'the standard stands again');
    expect(own(f).planted, 'it stands planted on the tick it stands again: no later planting is waited for').toBe(true);
    expect(standard(f).facing!.x).toBeLessThan(0);
  });

  it('a standard another module removed is made again and takes the side he faces then; its way is plain data', () => {
    const f = chief();
    const p = planted(f, 1, 0);
    expect(p.facing!.x).toBeGreaterThan(0);
    p.gone = true;
    keptAt(f, -1, 0, () => part(f) !== undefined && part(f)!.id !== p.id, 'a new body stands');
    const again = standard(f);
    expect(again.facing!.x).toBeLessThan(0);
    expect(JSON.parse(JSON.stringify(again.facing))).toStrictEqual(again.facing);
  });
});
