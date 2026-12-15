// LR67's "COMMITTED" IS THE FIGHT'S WORD WHERE THE FIGHT SPEAKS (the lead's ruling ct77 (3) of Dec 10, 2026,
// 5:43 PM MT, as the contract builder's mail of 5:49 PM MT gives it: "A WINDUP IS COMMITTED under LR67 ... a
// Freeze attempt in a windup lays the hard-body slow and no hold").
// The plan: game-plan/BALANCE-build.md l.96 ("A giant, boss or lord may hard-freeze only in a move, rest or
// recovery without a committed hostile tell or strike. A Freeze attempt during a committed tell or strike
// instead applies the hard-body slow").
// The contract: src/sim/contract/modules.ts, BossModule.committed ("true from the first step of a windup to
// the end of its strike ... false while the fight says the body walks, rests or recovers ... undefined where
// the fight of this body says nothing"); src/sim/contract/state.ts, committedNow ("THE WORD ADDS AND NEVER
// TAKES AWAY ... the body is committed where the fight says yes, with or without a hazard ..., and where a
// hazard of the body's own ... is in its tell or live, whatever the fight says: yes, no or nothing"; the
// lead's ruling ct81 of Dec 10, 2026, 7:00 PM MT. This quote and the test of the fight's no under a hazard
// were turned by the contract builder on that ruling, which names him for it).
// THE READER: src/sim/weapons/frame.ts, `freeze`, on a hard body (`hardBody`: a giant, a boss, a part of the
// boss's): it asks `committedNow` in place of a reading of the hazards of its own.
//
// RED FIRST on the frame that reads the hazards alone: the fight's yes with no hazard of the body's own (a
// windup lays none) was a hold, and the fight's no under a hazard of the body's own was a slow.
//
// What the fight says is laid by the test's hand: a boss module of the stub's with the door `committed`
// answering by the body's id. The Freeze is the frame's own (`freeze`), as tests/sim/weapons/
// lr67_real_fight.test.ts lays it. The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture:
// BED_VIEW); no test here reads the view. No loop. No number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { addHazard, stubBoss } from '../../../src/sim/contract/index';
import type { BossModule, Enemy } from '../../../src/sim/contract/index';
import { freeze } from '../../../src/sim/weapons/frame';
import { checkRows, still, weaponFixture } from './helper';
import type { WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: at
// least 60,000 for a test that reads the data's files; none stands on vitest's own 5,000). No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const SOURCE = 'greatsword';
const row = checkRows(SOURCE)[0]!;

/** What the fight says of a body: yes, no, or nothing (the door answers undefined). */
type Word = boolean | undefined;

/** The asks the door took: the id, and the tick of the state it was handed. */
interface Ask { id: number; tick: number }

interface Bed {
  fx: WeaponFixture;
  /** The fight's word by the body's id; a body not named is said nothing of. */
  says: Map<number, Word>;
  asks: Ask[];
}

/** A bed with no weapon firing and a boss module whose door `committed` answers what the test laid for the id. */
function bed(door = true): Bed {
  const says = new Map<number, Word>();
  const asks: Ask[] = [];
  const boss: BossModule = door
    ? { ...stubBoss, committed: (state, _ctx, enemyId) => { asks.push({ id: enemyId, tick: state.clock.tick }); return says.get(enemyId); } }
    : stubBoss;
  const fx = weaponFixture(SOURCE, row.rank, row.form, { modules: { boss } });
  fx.state.build.weapons = [];
  return { fx, says, asks };
}

/** A still body a way off the knight, the `n`th of the bed (each a little further along). */
function body(b: Bed, form: Enemy['form'], n = 0): Enemy {
  const far = Math.min(b.fx.state.view.w, b.fx.state.view.h) / 4;
  return still(b.fx, far, far * n, form);
}

/** A hazard of the body's own in its tell: the reading of the hazards (the lead's ruling of Dec 2, 2026, 7:44 PM MT). */
function tell(b: Bed, e: Enemy): void {
  const now = b.fx.state.clock.tick;
  const span = b.fx.ctx.ticks(settingNumber('status_freeze_s'));
  addHazard(b.fx.state, {
    ownerId: e.id, owner: e.owner, attack: 'test-attack', class: 'Hit', phase: 'tell', shape: { kind: 'circle', x: e.pos.x, y: e.pos.y, r: 0 },
    liveAt: now + span, endAt: now + span, once: false, own: {},
  });
}

const freezeNow = (b: Bed, e: Enemy): void => freeze({ now: b.fx.state.clock.tick, ctx: b.fx.ctx, state: b.fx.state }, e);

/** The length a hard body takes a Freeze for, and the immunity after it, in ticks (BALANCE-build.md l.96, l.87). */
const resisted = (b: Bed): number => b.fx.ctx.ticks(settingNumber('status_freeze_s') * settingNumber('boss_freeze_resistance'));
const immunity = (b: Bed): number => b.fx.ctx.ticks(settingNumber('status_freeze_immunity_s'));

/** The body took the hard-body slow and no hold: for the resisted length, and the immunity all the same. */
function slowed(b: Bed, e: Enemy, from: number, stunBefore: number): void {
  const until = from + resisted(b);
  expect(e.stunUntil).toBe(stunBefore);
  expect(e.status['frozenUntil']).toBeUndefined();
  expect(e.status['slow']).toEqual({ until, loss: settingNumber('hard_body_control_slow') });
  expect(e.status['freezeImmuneUntil']).toBe(until + immunity(b));
}

/** The body is held: frozen and stopped to the end of the resisted length, no slow, and the immunity after. */
function held(b: Bed, e: Enemy, from: number): void {
  const thaw = from + resisted(b);
  expect(e.status['frozenUntil']).toBe(thaw);
  expect(e.stunUntil).toBe(thaw);
  expect(e.status['slow']).toBeUndefined();
  expect(e.status['freezeImmuneUntil']).toBe(thaw + immunity(b));
}

/** The hard bodies a fight speaks of: its giant and its boss (frame.ts, hardBody). */
const HARD: Enemy['form'][] = ['giant', 'boss'];

describe('LR67: a Freeze on a hard body asks the fight whether the body is committed (BALANCE-build.md l.96; BossModule.committed; committedNow)', () => {
  for (const form of HARD) {
    it(`a ${form} the fight says is committed, with no hazard of its own (a windup): the hard-body slow for the resisted length and no hold`, () => {
      const b = bed();
      const e = body(b, form);
      b.says.set(e.id, true);
      expect(b.fx.state.hazards.filter((h) => h.ownerId === e.id)).toEqual([]);
      const stun = e.stunUntil;
      const from = b.fx.state.clock.tick;
      freezeNow(b, e);
      slowed(b, e, from, stun);
    });

    // TURNED on the lead's ruling ct81 (Dec 10, 2026, 7:00 PM MT): "a modules false does not lift a standing
    // hazard, so the slow is laid there as before the word". Before it this test asked the hold.
    it(`a ${form} the fight says is not committed, under a hazard of its own in its tell: the hard-body slow for the resisted length and no hold, as before the word`, () => {
      const b = bed();
      const e = body(b, form);
      b.says.set(e.id, false);
      tell(b, e);
      const stun = e.stunUntil;
      const from = b.fx.state.clock.tick;
      freezeNow(b, e);
      slowed(b, e, from, stun);
    });

    it(`a ${form} the fight says nothing of: the hazards are read as before the word, a tell of its own a slow, none a hold`, () => {
      const b = bed();
      const under = body(b, form);
      const free = body(b, form, 1);
      tell(b, under);
      expect(b.says.get(under.id)).toBeUndefined();
      expect(b.says.get(free.id)).toBeUndefined();
      const stun = under.stunUntil;
      const from = b.fx.state.clock.tick;
      freezeNow(b, under);
      freezeNow(b, free);
      slowed(b, under, from, stun);
      held(b, free, from);
      // The door was there and was asked of both: it said nothing.
      expect(b.asks.map((a) => a.id)).toEqual([under.id, free.id]);
    });

    it(`a ${form} on a bed whose boss module holds no door: the hazards are read, a tell of its own a slow, none a hold`, () => {
      const b = bed(false);
      expect(b.fx.ctx.modules.boss.committed).toBeUndefined();
      const under = body(b, form);
      const free = body(b, form, 1);
      tell(b, under);
      const stun = under.stunUntil;
      const from = b.fx.state.clock.tick;
      freezeNow(b, under);
      freezeNow(b, free);
      slowed(b, under, from, stun);
      held(b, free, from);
    });

    it(`two of a ${form}, the fight's yes for one and its no for the other: each is asked by its own id on this tick, the one slowed, the other held`, () => {
      const b = bed();
      const yes = body(b, form);
      const no = body(b, form, 1);
      b.says.set(yes.id, true);
      b.says.set(no.id, false);
      const stun = yes.stunUntil;
      const from = b.fx.state.clock.tick;
      freezeNow(b, no);
      freezeNow(b, yes);
      held(b, no, from);
      slowed(b, yes, from, stun);
      expect(b.asks).toEqual([{ id: no.id, tick: from }, { id: yes.id, tick: from }]);
    });
  }

  it('a plain body the fight says is committed is held all the same, for the whole length: the word is of hard bodies alone', () => {
    const b = bed();
    const e = body(b, 'regular');
    b.says.set(e.id, true);
    const from = b.fx.state.clock.tick;
    freezeNow(b, e);
    const thaw = from + b.fx.ctx.ticks(settingNumber('status_freeze_s'));
    expect(e.status['frozenUntil']).toBe(thaw);
    expect(e.stunUntil).toBe(thaw);
    expect(e.status['slow']).toBeUndefined();
  });
});
