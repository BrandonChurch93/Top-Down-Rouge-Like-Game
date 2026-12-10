// A lord's helper that may not attack still paces: the frame holds it back from a tell and does not stop it.
//
// game-plan/ENEMIES-lords.md l.41: "Only then can helpers start an attack. Reserve one helper at a time through
// its full regular tell, strike and recovery ...; no reservation crosses the next lord tell. ... if none
// qualify, keep pacing and recheck while time remains. Outside that window helpers never attack, deal contact
// damage or block the rider's escape."; l.135 (the Horned Warden): "the other paces unless its full attack
// fits after that reservation"; l.558 (the Gloaming Queen): "one legal Cut-in from the first-born eligible
// hound. The other paces".
// The contract's word for it (src/sim/contract/types.ts, Enemy.holdAttackUntil, E7 (c)): "the body starts no
// tell before this tick (a helper paces while its boss tells, a lord lets one helper strike at a time) ...
// Written by the boss or the lord, read by the body's owner where a body may start a tell". Enemy.stunUntil
// is the weapons' hold, under which a body stands still (src/sim/enemies/index.ts, standStill).
//
// FOUND by Land 7's team on the real loop (its mail of Dec 9, 2026, 5:09 PM MT, MEASURED by it: the Queen's
// second-born Gloam Hound moved 0 L from its entry to its removal): the frame held a helper by stunUntil.
//
// Held here, on the lords' fixture (whose enemies are stubs: no gait walks a body, so the pacing itself is
// held on the real loop by the land's own test), each lord who calls helpers:
//  - a called helper is held back by holdAttackUntil to the end of its life, and is not stunned;
//  - in the post-call rest the first-born is let go, and the other stays held back and is not stunned;
//  - a helper's touch deals nothing while it is held back (Enemy.harmlessUntil, the contract's word for a
//    body whose touch lands no hit: a body that walks has its `contact` written by its owner on every step, so
//    the frame's `contact = false` at the call does not hold on a pacing body; MEASURED red in the real loop,
//    tests/sim/boss/lords/over-loop.test.ts, lands 1, 2 and 7: a held helper's touch hit the rider in the
//    lord's tell), and the one let go has its own touch through its reservation;
//  - at the lord's next tell every helper is held back again; a helper whose own mark still stands is stopped
//    where it is (its mark spent, stunned: holdAttackUntil lets "a card under way" go on, and "no reservation
//    crosses the next lord tell"), and one with no mark is not.
// The lords who call helpers are found in the data (numbers.ts, lordHelpers). No number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { harmlessAt } from '../../../../src/sim/contract/index';
import type { Enemy, Hazard } from '../../../../src/sim/contract/index';
import { lordHelpers } from '../../../../src/sim/boss/lords/numbers';
import { enter, kit, lordFixture, own, tick, toPhase, until } from './helpers';
import type { LordFixture } from './helpers';
import { inRange } from './lord-suite';

/** The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM MT). */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** The lands a lord fights in, as the data counts them, and those whose lord calls helpers. */
const DATA = lordFixture({ land: 1 }).data;
const LANDS = DATA.tables.levels.filter((l) => l.lord).map((l) => l.number);
const CALLERS = LANDS.filter((land) => lordHelpers(DATA, land) !== null);

const live = (f: LordFixture): Enemy[] => f.state.enemies.filter((e) => e.form === 'helper' && !e.gone);
const now = (f: LordFixture): number => f.state.clock.tick;
const heldBack = (f: LordFixture, e: Enemy): boolean => e.holdAttackUntil !== undefined && now(f) < e.holdAttackUntil;
const stunned = (f: LordFixture, e: Enemy): boolean => now(f) < e.stunUntil;

/**
 * The one step more a helper takes on the tick its life runs out, before the frame takes it off (the loop's
 * step 6: enemies.move, then boss.move): the hold stands over it. A count of the loop's order.
 */
const LAST_STEP = 1;

/** The fight on the tick its lord's call has brought his helpers out. */
function called(land: number): LordFixture {
  const f = lordFixture({ land });
  enter(f);
  // Every lord who calls does so past his first gate (l.57 V6, l.135 W4, l.557 "II: G4 once per fight on phase entry").
  toPhase(f, 2);
  until(f, () => { inRange(f); return live(f).length > 0; }, 'the call brings a helper out');
  return f;
}

/** A mark of a helper's own that still stands: a tell, as the enemies' module lays one for a regular's card. */
function markOf(f: LordFixture, e: Enemy): Hazard {
  const id = Math.max(0, ...f.state.hazards.map((h) => h.id), ...f.state.enemies.map((x) => x.id)) + 1;
  const h = { id, ownerId: e.id, owner: 'enemies', attack: 'a helper\'s card', class: 'Hit', phase: 'tell', shape: { kind: 'circle', x: e.pos.x, y: e.pos.y, r: e.radius }, liveAt: now(f) + f.ctx.ticks(kit(f).helperLifeS), endAt: now(f) + f.ctx.ticks(kit(f).helperLifeS) + 1, once: true, own: {} } as unknown as Hazard;
  f.state.hazards.push(h);
  return h;
}

describe('a lord\'s helper is held back from a tell and paces on (ENEMIES-lords.md l.41, l.135, l.558; Enemy.holdAttackUntil)', () => {
  it('the lords who call helpers are those of the data, more than one', () => {
    expect(CALLERS.length).toBeGreaterThan(1);
  });

  for (const land of CALLERS) {
    it(`land ${land}: a called helper is held back to the end of its life and is not stunned`, () => {
      const f = called(land);
      const life = f.ctx.ticks(kit(f).helperLifeS);
      for (const e of live(f)) {
        const born = own(f).helpers.find((h) => h.id === e.id)!.born;
        expect(e.holdAttackUntil).toBe(born + life + LAST_STEP);
        expect(stunned(f, e)).toBe(false);
        expect(e.contact).toBe(false);
      }
    });

    // FOUND by the Land 7 builder on the real loop (his mail of Dec 9, 2026, 9:24 PM MT; tests/lands/la7/
    // queen-helpers.test.ts): "the first-born says a second Cut-in tell ... on the very tick it is taken off":
    // the loop's step 6 calls enemies.move before boss.move, so on the tick its life runs out the body takes
    // one step more before the frame takes it off, and a hold that ends ON that tick ("the body starts no
    // tell before this tick") is over at that step. l.41: "Outside that window helpers never attack".
    it(`land ${land}: on the tick a helper's life runs out and the frame takes it off, it is held back and harmless still`, () => {
      const f = called(land);
      const all = live(f);
      expect(all.length).toBeGreaterThan(0);
      const offAt = new Map<number, number>();
      until(f, () => {
        inRange(f);
        for (const e of all) {
          if (!e.gone || offAt.has(e.id)) continue;
          offAt.set(e.id, now(f));
          // The enemies' step of this tick came before the frame took it off: what it read.
          expect(heldBack(f, e), `helper ${e.id}, taken off at tick ${now(f)}, hold to ${e.holdAttackUntil}`).toBe(true);
          expect(harmlessAt(e, now(f)), `helper ${e.id}, taken off at tick ${now(f)}, harmless to ${e.harmlessUntil}`).toBe(true);
        }
        return offAt.size === all.length;
      }, 'every helper of the call is taken off');
      // Each lived its whole life: none was taken off by a gate or a blow in this walk.
      const life = f.ctx.ticks(kit(f).helperLifeS);
      for (const e of all) expect(offAt.get(e.id)).toBe(e.spawnTick + life);
    });

    it(`land ${land}: in the post-call rest the first-born is let go; the other stays held back and is not stunned`, () => {
      const f = called(land);
      until(f, () => { inRange(f); return own(f).reserved >= 0; }, 'a helper is let go');
      const helpers = live(f);
      const first = helpers.find((e) => e.id === own(f).reserved)!;
      expect(first.id).toBe(own(f).helpers[0]!.id);
      expect(heldBack(f, first)).toBe(false);
      for (const e of helpers) {
        expect(stunned(f, e)).toBe(false);
        if (e !== first) expect(heldBack(f, e)).toBe(true);
      }
    });

    it(`land ${land}: a held helper's touch deals nothing to the end of its life; the one let go has its own touch, and loses it again at the lord's next tell`, () => {
      const f = called(land);
      const life = f.ctx.ticks(kit(f).helperLifeS);
      for (const e of live(f)) {
        expect(harmlessAt(e, now(f))).toBe(true);
        expect(e.harmlessUntil).toBe(own(f).helpers.find((h) => h.id === e.id)!.born + life + LAST_STEP);
      }
      until(f, () => { inRange(f); return own(f).reserved >= 0; }, 'a helper is let go');
      for (const e of live(f)) expect(harmlessAt(e, now(f)), e.id === own(f).reserved ? 'the helper let go' : 'a held helper').toBe(e.id !== own(f).reserved);
      until(f, () => { inRange(f); return own(f).reserved < 0 && !own(f).window; }, 'the window shuts');
      expect(live(f).length).toBeGreaterThan(0);
      for (const e of live(f)) expect(harmlessAt(e, now(f))).toBe(true);
    });

    it(`land ${land}: at the lord's next tell every helper is held back again; one whose own mark stands is stopped and its mark spent, one with none paces on`, () => {
      const f = called(land);
      until(f, () => { inRange(f); return own(f).reserved >= 0; }, 'a helper is let go');
      const first = live(f).find((e) => e.id === own(f).reserved)!;
      const mark = markOf(f, first);
      until(f, () => { inRange(f); return own(f).reserved < 0 && !own(f).window; }, 'the window shuts');
      expect(own(f).step).toBe('tell');
      expect(mark.phase).toBe('spent');
      const helpers = live(f);
      expect(helpers.length).toBeGreaterThan(0);
      for (const e of helpers) {
        expect(heldBack(f, e)).toBe(true);
        expect(stunned(f, e), e === first ? 'the helper whose mark stood' : 'a helper with no mark').toBe(e === first);
      }
      // The stopped one stands stopped to the end of its life, as the frame held it before the word.
      if (helpers.includes(first)) expect(first.stunUntil).toBe(first.holdAttackUntil);
      tick(f);
    });
  }
});
