// T51, HOW THE STANDARD STANDS (the contract's Enemy.stand, src/sim/contract/types.ts, PartStand; the giants
// painter's finding of Dec 5, 2026, 11:02 PM MT: the rules held the Warchief's standard toppled and its
// picture stood upright; the lead's ruling of Dec 6, 2026, 12:27 AM MT; the plan: game-plan/boss-cards/
// LA1-borderland-keep.md l.133 "the standard (its own layer, planted or carried)", l.148 "the planted
// standard is a target", l.149 "it topples ... the Warchief breaks off what it was doing to run and raise
// it"). The Warlord's role made the part and writes its `facing`: it writes the word beside it.
//
// WHAT THE ROLE OWES, on every tick the standard has a body:
//   'planted' while its foot is in the ground and it stands, `since` the tick it came to stand so;
//   'held' while the Warchief holds it up (the Roar's and the Muster Line's tell and strike), `since` the
//   tick he took it up;
//   'lie' from the tick it topples, `since` that tick, with NO `until` while he runs to it, and from the
//   tick the heave begins `until` the tick it stands again; the state of the tick `until` is the first that
//   holds it 'planted', with `since` that tick (the contract's sentence at Enemy.stand);
//   and the state never strays (partStandStrays of state.ts).
//
// One clause, one test:
//   1. planted: the word on the tick the body is first there, and the same on every tick it stands planted;
//   2. held up and planted again: 'held' since the tick he took it up, 'planted' since the tick of the new
//      planting; no `until` on either;
//   3. toppled: 'lie' since the topple with no `until` on the run; `until` through the heave, the bag's own
//      end of it, ahead of every tick; the tick `until` is the first that holds it planted;
//   4. a Freeze in the heave holds the heave: `until` moves with it and is never the state's tick or behind;
//   5. given up: a Rise again while it lies plants it on that tick; the Warchief dead in the heave leaves no
//      `until` behind on the faded part;
//   6. whole loops with topples: the word is the bag's on every tick, plain data, and no state strays; a
//      Warlord with no standard as a body says the word on no body.
// The Warchief of land 1 has the standard as a body (warlord-la1.ts); the role's own loop is ridden. No
// number of the game.
import { describe, expect, it, vi } from 'vitest';
import { partStandStrays } from '../../../src/sim/contract/index';
import type { Enemy, PartStand, Vec } from '../../../src/sim/contract/index';
import { warlord, warlordOwn } from '../../../src/sim/boss/warlord';
import type { WarlordKit } from '../../../src/sim/boss/warlord';
import { strikeTheStandard } from '../../../src/sim/boss/warlord-la1';
import { loopOf, rideTo, roleFixture, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of Dec 4,
// 2026, 1:22 AM MT). These tests ride the role's fixture, not the real loop, and read no carried file. No
// number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

/** How many loops the whole ride plays, and how many ticks a Freeze of the test lasts: the test's own. */
const LOOPS = 3;
const FROZEN = 7;

type F = RoleFixture<WarlordKit>;

/** The Warchief: the Warlord's role with the Keep's signature; and a Warlord with no signature, no standard as a body. */
const chief = (): F => roleFixture((frame) => warlord(frame, [strikeTheStandard()]), 'Warlord', false);
const plain = (): F => roleFixture((frame) => warlord(frame, []), 'Warlord', false);
const own = (f: F) => warlordOwn(f.fight);
const now = (f: F): number => f.state.clock.tick;
const part = (f: F): Enemy | undefined => f.state.enemies.find((e) => e.id === own(f).standard && !e.gone);
const standard = (f: F): Enemy => {
  const p = part(f);
  if (!p) throw new Error('the standard has no body');
  return p;
};
/** The word of the standard, which the role owes on every tick it has a body. */
const word = (f: F): PartStand => {
  const s = standard(f).stand;
  expect(s, `the standard says how it stands, tick ${now(f)} (the bag: ${own(f).phase}, planted ${own(f).planted}, toppled ${own(f).toppled})`).toBeDefined();
  return s!;
};
/** A side of the Warchief for the knight: so many half rings along x and y from where the Warchief stands. */
function side(f: F, x: number, y: number): Vec {
  const r = f.fight.ring!.r / 2;
  return { x: f.body.pos.x + x * r, y: f.body.pos.y + y * r };
}
/** The knight is kept on a side of the Warchief, tick by tick, until a thing holds. */
function keptAt(f: F, holds: () => boolean, what: string): void {
  until(f, () => {
    if (holds()) return true;
    rideTo(f, side(f, 1, 0));
    return false;
  }, what);
}
/** Run to the tick the standard's body is first there. */
function planted(f: F): Enemy {
  keptAt(f, () => part(f) !== undefined, 'the standard is planted');
  return standard(f);
}
/** The standard is struck down as the frame deals a part's hit, on the first tick it is a target; run to the tick it topples. */
function toppled(f: F): void {
  keptAt(f, () => {
    if (own(f).toppled) return true;
    const s = part(f);
    if (s && s.targetable) {
      const dealt = s.hp;
      s.hp = 0;
      f.role.hit!(f.state, f.ctx, f.fight, s, dealt);
    }
    return own(f).toppled;
  }, 'the standard is toppled');
}
/**
 * The side a standard toppled on this tick falls to (the contract's `fall` on a lying stand; the lead's
 * ruling of Dec 6, 2026, 3:05 PM MT; warlord-standard-fall.test.ts): away from the knight, counted from the
 * pole's foot. The knight of these tests is kept off the pole's line.
 */
function away(f: F): 1 | -1 {
  expect(f.state.rider.pos.x, 'the knight is off the pole\'s line').not.toBe(own(f).banner.x);
  return f.state.rider.pos.x < own(f).banner.x ? 1 : -1;
}
/** What the bag says of the standard, in the contract's words. */
const bagSays = (f: F): PartStand['how'] => (own(f).toppled ? 'lie' : own(f).planted ? 'planted' : 'held');

describe('the standard says how it stands (Enemy.stand of the part; T51)', () => {
  it('1. planted: the word on the tick its body is first there, since that tick, no `until`; the same on every tick it stands planted', () => {
    const f = chief();
    const p = planted(f);
    const first = now(f);
    expect(p.stand).toEqual({ how: 'planted', since: first });
    expect('until' in p.stand!).toBe(false);
    expect(partStandStrays(f.state)).toBe(false);
    let seen = 0;
    keptAt(f, () => {
      if (!own(f).planted || own(f).toppled) return true;
      expect(word(f)).toEqual({ how: 'planted', since: first });
      seen += 1;
      return false;
    }, 'the standard is taken up');
    expect(seen).toBeGreaterThan(1);
  });

  it('2. held up in his hands: `held` since the tick he took it up; planted again: `planted` since that tick; no `until` on either', () => {
    const f = chief();
    planted(f);
    keptAt(f, () => !own(f).planted, 'the standard is taken up');
    const up = now(f);
    expect(own(f).toppled).toBe(false);
    expect(word(f)).toEqual({ how: 'held', since: up });
    let seen = 0;
    keptAt(f, () => {
      if (own(f).planted) return true;
      expect(word(f)).toEqual({ how: 'held', since: up });
      expect(partStandStrays(f.state)).toBe(false);
      seen += 1;
      return false;
    }, 'the standard is planted again');
    expect(seen).toBeGreaterThan(1);
    const down = now(f);
    expect(down).toBeGreaterThan(up);
    expect(word(f)).toEqual({ how: 'planted', since: down });
  });

  it('3. toppled: `lie` since the topple, no `until` while he runs to it; through the heave `until` is the heave\'s end; the tick `until` is the first that holds it planted', () => {
    const f = chief();
    planted(f);
    toppled(f);
    const fell = now(f);
    // The lying word names the side it fell to, from the topple tick and as it is while it lies.
    const lay = away(f);
    expect(word(f)).toEqual({ how: 'lie', since: fell, fall: lay });
    // The run to it: the tick it stands again is not known.
    let ran = 0;
    keptAt(f, () => {
      if (own(f).phase !== 'toBanner') return true;
      expect(word(f)).toEqual({ how: 'lie', since: fell, fall: lay });
      expect('until' in word(f)).toBe(false);
      expect(partStandStrays(f.state)).toBe(false);
      ran += 1;
      return false;
    }, 'the heave begins');
    expect(ran).toBeGreaterThan(0);
    // The heave: from its first tick the word names the tick it stands again.
    expect(own(f).phase).toBe('raise');
    const stands = own(f).until;
    expect(stands).toBeGreaterThan(now(f));
    let heaved = 0;
    keptAt(f, () => {
      if (now(f) >= stands) return true;
      expect(own(f).phase).toBe('raise');
      expect(word(f)).toEqual({ how: 'lie', since: fell, fall: lay, until: stands });
      expect(partStandStrays(f.state)).toBe(false);
      heaved += 1;
      return false;
    }, 'the heave ends');
    expect(heaved).toBeGreaterThan(1);
    // The state of the tick `until`: the first that holds it planted, since that tick.
    expect(now(f)).toBe(stands);
    expect(word(f)).toEqual({ how: 'planted', since: stands });
    expect(partStandStrays(f.state)).toBe(false);
  });

  it('4. a Freeze in the heave holds the heave: `until` moves with its end and is never the state\'s tick or behind it', () => {
    const f = chief();
    planted(f);
    toppled(f);
    keptAt(f, () => own(f).phase === 'raise', 'the heave begins');
    const told = word(f).until!;
    expect(told).toBe(own(f).until);
    // Frozen for longer than the heave has left: an `until` not moved would be behind the state's tick.
    const frozen = told - now(f) + FROZEN;
    f.body.stunUntil = now(f) + 1 + frozen;
    let moved = 0;
    keptAt(f, () => {
      if (own(f).phase !== 'raise') return true;
      const s = word(f);
      expect(s.how).toBe('lie');
      expect(s.until).toBe(own(f).until);
      expect(s.until!).toBeGreaterThan(now(f));
      expect(partStandStrays(f.state)).toBe(false);
      if (s.until! > told) moved += 1;
      return false;
    }, 'the heave ends');
    expect(moved, 'ticks the word named a later end').toBeGreaterThan(0);
    expect(now(f)).toBeGreaterThan(told);
    expect(word(f)).toEqual({ how: 'planted', since: now(f) });
  });

  it('5. given up: a Rise again while it lies plants it on that tick; the Warchief dead in the heave leaves no `until` on the faded part', () => {
    const f = chief();
    planted(f);
    toppled(f);
    keptAt(f, () => own(f).phase === 'raise', 'the heave begins');
    expect(word(f).until).toBeDefined();
    f.role.rest(f.state, f.ctx, f.fight, f.body, f.data.number('revive_boss_rest_s'));
    expect(word(f)).toEqual({ how: 'planted', since: now(f) });
    expect(partStandStrays(f.state)).toBe(false);

    const g = chief();
    planted(g);
    toppled(g);
    keptAt(g, () => own(g).phase === 'raise', 'the heave begins');
    const body = standard(g);
    const end = body.stand!.until!;
    g.role.died!(g.state, g.ctx, g.fight, g.body);
    expect(body.stand!.how).toBe('lie');
    expect('until' in body.stand!).toBe(false);
    // The clock runs on past the heave's end with the part still in the state: no stray.
    while (g.state.clock.tick <= end) {
      g.state.clock.tick += 1;
      expect(partStandStrays(g.state), `tick ${g.state.clock.tick}`).toBe(false);
    }
  });

  it('6. whole loops with topples: the word is the bag\'s on every tick, plain data, never a stray; a Warlord with no standard as a body says it on no body', () => {
    const f = chief();
    planted(f);
    const hows = new Set<string>();
    let topples = 0;
    let last: string = word(f).how;
    f.answer = () => true;
    const whole = f.ctx.ticks(f.data.number('level_length_s'));
    for (let i = 0; i < whole && loopOf(f).loop < LOOPS; i++) {
      // Struck down whenever it is a target: each loop topples it anew.
      const s = part(f);
      if (s && s.targetable && !own(f).toppled) {
        const dealt = s.hp;
        s.hp = 0;
        f.role.hit!(f.state, f.ctx, f.fight, s, dealt);
        if (own(f).toppled) {
          // It lies from the hit's own tick.
          topples += 1;
          expect(word(f)).toEqual({ how: 'lie', since: now(f), fall: away(f) });
          last = 'lie';
        }
      }
      rideTo(f, side(f, 1, 0));
      tick(f);
      expect(partStandStrays(f.state), `tick ${now(f)}`).toBe(false);
      const p = part(f);
      if (!p) continue;
      const w = word(f);
      expect(w.how, `tick ${now(f)}`).toBe(bagSays(f));
      expect(JSON.parse(JSON.stringify(w))).toStrictEqual(w);
      // `since` is the tick the word last changed, and `until` stands in the heave alone.
      if (w.how !== last) expect(w.since, `tick ${now(f)}, ${last} to ${w.how}`).toBe(now(f));
      expect('until' in w, `tick ${now(f)} (${own(f).phase})`).toBe(own(f).toppled && own(f).phase === 'raise');
      last = w.how;
      hows.add(w.how);
    }
    expect(loopOf(f).loop, 'the loops ridden').toBeGreaterThanOrEqual(LOOPS);
    expect(topples).toBeGreaterThan(1);
    expect([...hows].sort()).toEqual(['held', 'lie', 'planted']);
    // Every other body: no word.
    for (const e of f.state.enemies) if (e.form !== 'part') expect('stand' in e).toBe(false);

    const g = plain();
    g.answer = () => true;
    for (let i = 0; i < whole && loopOf(g).loop < LOOPS; i++) {
      tick(g);
      for (const e of g.state.enemies) expect('stand' in e, `tick ${now(g)}`).toBe(false);
      expect(partStandStrays(g.state)).toBe(false);
    }
    expect(loopOf(g).loop).toBeGreaterThanOrEqual(LOOPS);
  });
});
