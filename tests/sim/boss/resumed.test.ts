// O158, CLAUSE 3: A RIDE TAKEN UP FROM THE STORE MAKES ITS BOSS FIGHT ANEW (game-plan/GAME-PLAN-exact-rules.md
// l.125, H4: "If a boss or lord fight was in progress ... On resuming live play, replay its full warning and
// start the same boss at full health and the opening phase, not its recorded tell or old helper positions.
// Do not run field clearing or pay warning loot a second time. ... A cleared boss does not restart. If the
// save is at a Revive decision, present it first"; the lead's order ct127 of Dec 12, 2026, 5:46 PM MT: "the
// fight is made anew at its full warning with the boss at full health and the opening phase, `fieldClearAt`
// behind it and the warnings loot marked paid; the Runners budget and an escaping Runner as H4 says; a
// Revive decision first").
//
// THE DOOR is the contract's (src/sim/contract/modules.ts, Resumable.resumed), called by the loop's
// `resumeRide` alone, held by tests/sim/loop/resume-ride.test.ts. This file holds what the BOSS does behind
// it, on the boss's fixture, the door called as the loop calls it: `boss.resumed(state, ctx)`.
//
// HELD, for the data's first fight of a giant, of the Breaker and of a role that is no lord's, each alone:
// - a fight under way, its body hurt, a mark of the boss standing, a helper on the field: after the door
//   the fight is the same fight of the level at 'warning', no body named, the clock parked 'warning', the
//   warning as long as a first warning's from this tick, one `bossWarning` sent; the old body and the
//   helper are faded with no kill, every mark of the boss is spent; the director is not asked to withdraw
//   the elites again; the run's own words (an open decision among them) are as they were saved;
// - the clearing is not run a second time: a regular body that stands on the field at the take-up stands
//   there still when the fight begins again (the control: at a first warning such a body is cleared);
// - played on: the same boss stands in its ring with a new body at full health, in its entry, the loop at
//   its start; the stats hold one begun tick for the fight, as before the take-up;
// - NO STATUS OF THE OLD FIGHT COMES BACK (the lead's ld219 of Dec 12, 2026, 11:25 PM MT, for a lord, and
//   his bb117 (5)(b) for a giant and a boss of a level: "a boss started anew carries none"): the old body
//   slowed, stunned, its bag filled and every status shown at the take-up; the body that enters again holds
//   what a body of the fight holds as its fight first begins, and no more;
// - the same save taken up twice gives the same state;
// - a take-up inside the warning, before its clearing: the warning is whole again and the clearing, still
//   owed, runs once; after its clearing: whole again and no second clearing;
// - no fight: the door changes nothing and sends nothing; a boss that is dead does not restart.
// NOT HELD here: what a role keeps over the take-up (the roles' builder's hook `resumed` of role.ts and his
// tests: the Runner's budget, an escaping Runner, a role's own solids), a lord's fight (the lords'), the
// Breaker's signature's own state (its seam `over` is called by clearMade as at a death).
// No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { boss } from '../../../src/sim/boss/index';
import { SHOWN_STATUSES } from '../../../src/sim/contract/index';
import type { Enemy, LevelId } from '../../../src/sim/contract/index';
import { body as put, bossBody, bossFixture, enter, events, hit, own, tick, until, warn } from './helpers';
import type { BossFixture } from './helpers';

/** This file's own limit for a test of the boss's fixture, in milliseconds. No number of the game. */
const FIXTURE_TEST_MS = 240_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** The share of its health the test takes off the body before the take-up, and how far from the rider a body of the test's is put, in ring radii: the test's own. */
const HURT = 1 / 2;
const ASIDE = 1 / 2;
/** The share the test's hand leaves of the old body's speed, a tick no ride of this file reaches, and the test's own word in the bag. */
const SLOWED = 1 / 2;
const NEVER = Number.MAX_SAFE_INTEGER;
const LAID = 'laidByTheTest';

/** What a status leaves on a body, as the contract names it (types.ts, Enemy: slowMult, stunUntil, status, shown). */
function statusOf(f: BossFixture, body: Enemy): { slowMult: number; held: boolean; bag: string; shown: string[] } {
  return { slowMult: body.slowMult, held: body.stunUntil > f.state.clock.tick, bag: JSON.stringify(body.status), shown: [...(body.shown ?? [])] };
}

type Row = { id: LevelId; fight: number; what: string };

/** The built data, as every fixture holds it. */
const DATA = bossFixture().data;

/** The data's first fight that `is` holds of, by the level's own rows. */
function first(what: string, is: (row: { giantOf?: string[]; role?: string; lord?: boolean }) => boolean): Row {
  for (const land of levels) {
    for (const lv of land.levels) {
      const id = `LA${land.number}.${lv.level}` as LevelId;
      const fights = DATA.level(id).fights;
      const fight = fights.findIndex((f) => is(f.row));
      if (fight >= 0) return { id, fight, what: `${what} (${fights[fight]!.card}, ${id})` };
    }
  }
  throw new Error(`the data holds no fight of ${what}`);
}

const BREAKER = 'Breaker';
const ROWS: Row[] = [
  first('a giant', (r) => r.giantOf !== undefined),
  first('the Breaker', (r) => r.giantOf === undefined && r.lord !== true && r.role === BREAKER),
  first('a role', (r) => r.giantOf === undefined && r.lord !== true && r.role !== undefined && r.role !== BREAKER),
];

/** The door, as the loop's resumeRide calls it. */
function takeUp(f: BossFixture): void {
  expect(typeof boss.resumed, 'the boss holds the door').toBe('function');
  boss.resumed!(f.state, f.ctx);
}

/** A place beside the rider, inside the ring. */
function aside(f: BossFixture, way: number): { x: number; y: number } {
  const ring = f.state.boss!.ring!;
  return { x: f.state.rider.pos.x + way * ring.r * ASIDE, y: f.state.rider.pos.y };
}

/** A fight under way: the body hurt, a mark of the boss standing, a helper of the test's on the field. */
function underWay(row: Row): { f: BossFixture; old: Enemy; helper: Enemy } {
  const f = bossFixture({ level: row.id });
  const old = enter(f, row.fight);
  until(f, () => f.state.hazards.some((h) => h.owner === 'boss' && h.phase !== 'spent'), 'a mark of the boss stands');
  hit(f, old.hp * HURT);
  const helper = put(f, aside(f, 1), 'helper');
  return { f, old, helper };
}

/** How long a first warning of the fight is, in ticks, on a fixture of its own. */
function firstWarning(row: Row): number {
  const g = bossFixture({ level: row.id });
  warn(g, row.fight);
  return g.state.boss!.warningUntil - g.state.clock.tick;
}

describe('O158, exact-rules l.125, H4: the boss makes its fight anew for a ride taken up from the store', () => {
  it('a run with no fight: the door changes nothing and sends nothing', () => {
    const f = bossFixture();
    const before = JSON.stringify(f.state);
    const heard = f.ctx.events.length;
    takeUp(f);
    expect(JSON.stringify(f.state)).toBe(before);
    expect(f.ctx.events.length).toBe(heard);
  });

  it('a boss that is dead does not restart: the door changes nothing and sends nothing', () => {
    const row = ROWS[0]!;
    const f = bossFixture({ level: row.id });
    enter(f, row.fight);
    const kills = f.state.stats.bossKillTicks.length;
    until(f, () => {
      const fight = f.state.boss;
      if (fight === null || fight.stage !== 'fight') return true;
      hit(f, bossBody(f).hp);
      return false;
    }, 'the boss is dead');
    expect(f.state.stats.bossKillTicks.length).toBe(kills + 1);
    const before = JSON.stringify(f.state);
    const heard = f.ctx.events.length;
    takeUp(f);
    expect(JSON.stringify(f.state)).toBe(before);
    expect(f.ctx.events.length).toBe(heard);
  });

  for (const row of ROWS) {
    describe(row.what, () => {
      it('the control: at a first warning a regular body on the field is cleared', () => {
        const f = bossFixture({ level: row.id });
        warn(f, row.fight);
        const stray = put(f, aside(f, -1));
        until(f, () => f.state.boss!.stage === 'fight', 'the fight starts');
        expect(f.calls.removed.some((r) => r.id === stray.id)).toBe(true);
      });

      it('a fight under way: the same fight stands at its full warning, what the boss made is gone with no kill, and nothing is cleared again', () => {
        const { f, old, helper } = underWay(row);
        const was = { fight: f.state.boss!.fight, card: f.state.boss!.card, last: f.state.boss!.last };
        expect(old.hp).toBeLessThan(old.maxHp);
        const run = JSON.stringify(f.state.run);
        const begun = f.state.stats.bossStartTicks.length;
        const withdrawals = f.calls.withdrawals;
        const killed = f.calls.killed.length;
        const heard = f.ctx.events.length;
        const stray = put(f, aside(f, -1));

        takeUp(f);

        const fight = f.state.boss!;
        const tick0 = f.state.clock.tick;
        expect({ fight: fight.fight, card: fight.card, last: fight.last }).toEqual(was);
        expect(fight.stage).toBe('warning');
        expect(fight.enemyId).toBe(-1);
        expect(fight.open).toBe(false);
        expect(f.state.clock.held).toBe('warning');
        expect(fight.warningUntil - tick0, 'the warning is whole').toBe(firstWarning(row));
        expect(own(f).cleared, 'the clearing is marked done').toBe(true);
        expect(own(f).clearAt, 'and its moment is not ahead').toBeLessThanOrEqual(tick0);
        const told = f.ctx.events.slice(heard).filter((e) => e.type === 'bossWarning');
        expect(told).toHaveLength(1);
        expect(told[0]).toMatchObject({ fight: was.fight, card: was.card });
        // What the boss made is gone, with no kill.
        for (const gone of [old, helper]) expect(f.calls.removed.filter((r) => r.id === gone.id).map((r) => r.how), `the body ${gone.id}`).toEqual(['faded']);
        expect(f.calls.killed.length).toBe(killed);
        expect(f.state.hazards.filter((h) => h.owner === 'boss' && h.phase !== 'spent')).toEqual([]);
        // Nothing of the warning's first tick is done again, and the run's words are as saved.
        expect(f.calls.withdrawals).toBe(withdrawals);
        expect(JSON.stringify(f.state.run)).toBe(run);
        expect(f.state.stats.bossStartTicks.length).toBe(begun - 1);

        // Played on: the same boss, a new body at full health, in its entry; no second clearing.
        until(f, () => f.state.boss!.stage === 'fight', 'the fight starts again');
        const body = bossBody(f);
        expect(body.id).not.toBe(old.id);
        expect(body.body).toBe(old.body);
        expect(body.maxHp).toBe(old.maxHp);
        expect(body.hp).toBe(body.maxHp);
        expect(own(f).phase).toBe('entry');
        expect(own(f).loop).toBe(0);
        expect(f.state.boss!.fight).toBe(was.fight);
        expect(f.state.stats.bossStartTicks.length).toBe(begun);
        expect(f.calls.removed.some((r) => r.id === stray.id), 'the body that stood at the take-up is not cleared').toBe(false);
        expect(f.calls.withdrawals).toBe(withdrawals);
      });

      it('a fight under way, its body slowed, stunned, its bag filled, every status shown: the body that enters again holds none of it', () => {
        // The control: what a body of this fight holds as its fight first begins, on a fixture of its own.
        const g = bossFixture({ level: row.id });
        const clean = statusOf(g, enter(g, row.fight));

        // The test's own hand lays what the weapons lay; each word then differs from the clean body's.
        const { f, old } = underWay(row);
        old.slowMult = old.slowMult * SLOWED;
        old.stunUntil = NEVER;
        old.status = { ...old.status, [LAID]: true };
        old.shown = [...SHOWN_STATUSES];
        const laid = statusOf(f, old);
        expect(laid.slowMult).not.toBe(clean.slowMult);
        expect(laid.held).toBe(true);
        expect(clean.held).toBe(false);
        expect(laid.bag).not.toBe(clean.bag);
        expect(laid.shown).not.toEqual(clean.shown);

        takeUp(f);
        until(f, () => f.state.boss!.stage === 'fight', 'the fight starts again');
        const body = bossBody(f);
        expect(body.id).not.toBe(old.id);
        expect(statusOf(f, body), 'the body that enters again').toEqual(clean);
      });

      it('the same save taken up twice gives the same state', () => {
        const a = underWay(row).f;
        const b = underWay(row).f;
        expect(JSON.stringify(b.state)).toBe(JSON.stringify(a.state));
        takeUp(a);
        takeUp(b);
        expect(JSON.stringify(b.state)).toBe(JSON.stringify(a.state));
        expect(events(b, 'bossWarning')).toEqual(events(a, 'bossWarning'));
      });

      it('a take-up inside the warning, before its clearing: the warning is whole again and the clearing runs once', () => {
        const f = bossFixture({ level: row.id });
        warn(f, row.fight);
        tick(f);
        expect(own(f).cleared).toBe(false);
        const stray = put(f, aside(f, -1));
        const withdrawals = f.calls.withdrawals;
        takeUp(f);
        expect(f.state.boss!.stage).toBe('warning');
        expect(f.state.boss!.warningUntil - f.state.clock.tick).toBe(firstWarning(row));
        expect(own(f).cleared).toBe(false);
        expect(own(f).clearAt).toBeGreaterThan(f.state.clock.tick);
        expect(f.state.stats.bossStartTicks).toEqual([]);
        until(f, () => f.state.boss!.stage === 'fight', 'the fight starts');
        expect(f.calls.removed.filter((r) => r.id === stray.id)).toHaveLength(1);
        expect(f.calls.withdrawals).toBe(withdrawals);
      });

      it('a take-up inside the warning, after its clearing: the warning is whole again and nothing is cleared again', () => {
        const f = bossFixture({ level: row.id });
        warn(f, row.fight);
        until(f, () => own(f).cleared, 'the field is cleared');
        expect(f.state.boss!.stage).toBe('warning');
        const stray = put(f, aside(f, -1));
        takeUp(f);
        expect(f.state.boss!.stage).toBe('warning');
        expect(f.state.boss!.warningUntil - f.state.clock.tick).toBe(firstWarning(row));
        expect(own(f).cleared).toBe(true);
        until(f, () => f.state.boss!.stage === 'fight', 'the fight starts');
        expect(f.calls.removed.some((r) => r.id === stray.id)).toBe(false);
        expect(bossBody(f).hp).toBe(bossBody(f).maxHp);
      });
    });
  }
});
