// S6 of work/PHASE-1-MAP.md, 3.8: the warning, the field clearing (no kill added, no on-kill effect, gems and
// coins left by on-screen bodies only; the elites withdraw through the director), the ring and the entry.
// Every expected number is read from the data or from the plan's own line (plan-kit.ts).
import { describe, expect, it, vi } from 'vitest';
import { boss } from '../../../src/sim/boss/index';
import { body, bossBody, bossFixture, catalogueId, events, planNumber, rideTo, tick, ticks, until, warn } from './helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). The tests play the boss's fixture,
 * not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

describe('the warning (ENEMIES-bosses.md l.53 to l.61)', () => {
  it('step 14 clears due.bossWarning, parks the clock and starts the count of boss_warning_s', () => {
    const f = bossFixture();
    const row = f.data.level(f.state.meta.start.level).fights[0]!;
    warn(f, 0);
    expect(f.state.due.bossWarning).toBeNull();
    expect(f.state.clock.held).toBe('warning');
    const fight = f.state.boss!;
    expect(fight.stage).toBe('warning');
    expect(fight.fight).toBe(0);
    expect(fight.card).toBe(row.card);
    expect(fight.last).toBe(row.last);
    expect(fight.enemyId).toBe(-1);
    expect(fight.warningUntil).toBe(f.state.clock.tick + f.ctx.ticks(f.data.number('boss_warning_s')));
    // The warning tells the fight's role (the contract's B7): the level's first fight is a giant's.
    expect(row.row.giantOf).toBeDefined();
    expect(fight.role).toBe('giant');
    expect(events(f, 'bossWarning')).toEqual([{ type: 'bossWarning', fight: 0, card: row.card, role: 'giant', tick: f.state.clock.tick }]);
    expect(f.ctx.asks).toEqual(['bossWarning']);
  });

  it('does nothing when no warning is due', () => {
    const f = bossFixture();
    boss.warning(f.state, f.ctx);
    expect(f.state.boss).toBeNull();
    expect(f.state.clock.held).toBe('none');
    expect(f.ctx.events).toEqual([]);
  });

  it('the ring is drawn round the rider, moves with him, and locks where he is when the warning ends', () => {
    const f = bossFixture();
    warn(f, 0);
    const r = f.data.number('boss_arena_radius_L');
    // The entry side stands on the ring from the first tick (row O3030; tests/sim/boss/ring-gate.test.ts holds the angle).
    const gate = f.state.boss!.ring!.gate;
    expect(typeof gate).toBe('number');
    expect(f.state.boss!.ring).toEqual({ x: f.state.rider.pos.x, y: f.state.rider.pos.y, r, locked: false, gate });
    const n = f.ctx.ticks(f.data.number('boss_warning_s'));
    // The rider rides on through the warning: a step of the test each tick.
    for (let i = 1; i < n; i++) {
      rideTo(f, { x: f.state.rider.pos.x + r / n, y: f.state.rider.pos.y - r / n });
      tick(f);
      expect(f.state.boss!.stage).toBe('warning');
      expect(f.state.boss!.ring).toEqual({ x: f.state.rider.pos.x, y: f.state.rider.pos.y, r, locked: false, gate });
      expect(f.state.clock.held).toBe('warning');
    }
    const lockedAt = { ...f.state.rider.pos };
    tick(f);
    expect(f.state.boss!.stage).toBe('fight');
    expect(f.state.boss!.ring).toEqual({ x: lockedAt.x, y: lockedAt.y, r, locked: true, gate });
    expect(events(f, 'ringLocked')).toEqual([{ type: 'ringLocked', fight: 0, role: 'giant', tick: f.state.clock.tick }]);
    expect(f.state.clock.held).toBe('fight');
    expect(f.state.stats.bossStartTicks).toEqual([f.state.clock.tick]);
    // The ring stays where it locked.
    rideTo(f, { x: lockedAt.x - r / 2, y: lockedAt.y });
    ticks(f, n);
    expect(f.state.boss!.ring).toEqual({ x: lockedAt.x, y: lockedAt.y, r, locked: true, gate });
  });

  it("the boss's body stands inside the ring wall, boss_entry_min_L or more from the rider, owned by the boss", () => {
    for (const fight of [0, 1]) {
      const f = bossFixture();
      warn(f, fight);
      until(f, () => f.state.boss!.stage === 'fight', 'the fight starts');
      const b = bossBody(f);
      const ring = f.state.boss!.ring!;
      const giant = fight === 0;
      expect(b.owner).toBe('boss');
      expect(b.form).toBe(giant ? 'giant' : 'boss');
      // Its `body` is the id of its row in the plan's catalogue, found by the name the level's row shows.
      const shown = f.data.level(f.state.meta.start.level).fights[fight]!.card;
      expect(b.body).toBe(catalogueId(f.state.meta.level.land, shown));
      expect(b.body).not.toBe(shown);
      expect(b.radius).toBe(f.data.number(giant ? 'enemy_giant_body_radius_L' : 'enemy_boss_body_radius_L'));
      expect(b.hurtRadius).toBe(f.data.number(giant ? 'enemy_giant_hurt_radius_L' : 'enemy_boss_hurt_radius_L'));
      expect(b.targetable).toBe(true);
      // There is no hit on entry (l.60): the body is no contact and no hazard is laid.
      expect(b.contact).toBe(false);
      expect(f.state.hazards).toEqual([]);
      const fromCentre = Math.hypot(b.pos.x - ring.x, b.pos.y - ring.y);
      expect(fromCentre + b.radius).toBeCloseTo(ring.r);
      expect(Math.hypot(b.pos.x - f.state.rider.pos.x, b.pos.y - f.state.rider.pos.y)).toBeGreaterThanOrEqual(f.data.number('boss_entry_min_L'));
      expect(events(f, 'enemySpawned').map((e) => (e.type === 'enemySpawned' ? e.id : -1))).toEqual([b.id]);
    }
  });

  it('it enters on the side the rider faced when the warning started', () => {
    for (const facing of [1, -1] as const) {
      const f = bossFixture();
      f.state.rider.facing = facing;
      warn(f, 0);
      until(f, () => f.state.boss!.stage === 'fight', 'the fight starts');
      expect(Math.sign(bossBody(f).pos.x - f.state.boss!.ring!.x)).toBe(facing);
    }
  });
});

describe('the field clearing (ENEMIES-bosses.md l.63 to l.72; LR33, LR4; ruling O14)', () => {
  /** A field with bodies on and off the screen and an elite; gives their ids. */
  function field(f: ReturnType<typeof bossFixture>) {
    const v = f.state.view;
    const radius = f.data.number('enemy_fodder_body_radius_L');
    const near = body(f, { x: v.x + v.w / 4, y: v.y - v.h / 4 });
    // Its centre is past the edge and its box still reaches into the rectangle: on screen (BALANCE-feel.md l.404).
    const onEdge = body(f, { x: v.x + v.w / 2 + radius / 2, y: v.y });
    // Its whole box is outside.
    const justOff = body(f, { x: v.x + v.w / 2 + radius * 2, y: v.y });
    const far = body(f, { x: v.x, y: v.y + v.h });
    const event = body(f, { x: v.x - v.w / 4, y: v.y }, 'event');
    const elite = body(f, { x: v.x, y: v.y + v.h / 4 }, 'elite');
    const named = body(f, { x: v.x - v.w, y: v.y }, 'namedElite');
    return { near, onEdge, justOff, far, event, elite, named };
  }

  it('happens at the plan\'s moment of the warning and not before', () => {
    const f = bossFixture();
    field(f);
    warn(f, 0);
    const at = f.ctx.ticks(planNumber('warning.clear_at_s'));
    expect(at).toBeLessThan(f.ctx.ticks(f.data.number('boss_warning_s')));
    ticks(f, at - 1);
    expect(f.calls.removed).toEqual([]);
    expect(events(f, 'fieldCleared')).toEqual([]);
    tick(f);
    expect(f.calls.removed.length).toBeGreaterThan(0);
    expect(f.calls.withdrawals).toBe(1);
    // Once only.
    const removed = f.calls.removed.length;
    until(f, () => f.state.boss!.stage === 'fight', 'the fight starts');
    expect(f.calls.removed.length).toBe(removed);
    expect(f.calls.withdrawals).toBe(1);
    expect(events(f, 'fieldCleared').length).toBe(1);
  });

  it('a body on screen leaves by clearedOnScreen and one off screen by silent; no elite is touched', () => {
    const f = bossFixture();
    const b = field(f);
    warn(f, 0);
    ticks(f, f.ctx.ticks(planNumber('warning.clear_at_s')));
    expect(f.calls.removed).toEqual([
      { id: b.near.id, how: 'clearedOnScreen' },
      { id: b.onEdge.id, how: 'clearedOnScreen' },
      { id: b.justOff.id, how: 'silent' },
      { id: b.far.id, how: 'silent' },
      { id: b.event.id, how: 'clearedOnScreen' },
    ]);
    // The elites are the director's: it was asked once, on the warning's first tick, and the clearing takes
    // none of them off.
    expect(f.calls.withdrawals).toBe(1);
    expect(f.calls.withdrawnAt).toEqual([f.state.clock.tick - f.ctx.ticks(planNumber('warning.clear_at_s'))]);
    expect(b.elite.gone).toBe(false);
    expect(b.named.gone).toBe(false);
    const onScreen = f.calls.removed.filter((r) => r.how === 'clearedOnScreen').length;
    expect(events(f, 'fieldCleared')).toEqual([{ type: 'fieldCleared', left: onScreen, removed: f.calls.removed.length, tick: f.state.clock.tick }]);
  });

  it('adds no kill and sets off no on-kill effect: nothing is killed, dropped or paid by the boss', () => {
    const f = bossFixture();
    field(f);
    const kills = f.state.stats.kills;
    warn(f, 0);
    until(f, () => f.state.boss!.stage === 'fight', 'the fight starts');
    expect(f.state.stats.kills).toBe(kills);
    expect(f.calls.killed).toEqual([]);
    expect(events(f, 'enemyKilled')).toEqual([]);
    // What a cleared body leaves is the enemies module's, by the way it was removed: the boss drops nothing,
    // places nothing, credits nothing and gives no experience.
    expect(f.calls.fieldDrops).toBe(0);
    expect(f.calls.placed).toEqual([]);
    expect(f.calls.gold).toEqual([]);
    expect(f.calls.xp).toEqual([]);
    expect(f.calls.chestsDropped).toBe(0);
  });

  it('the view the clearing reads is the camera rectangle where it is then', () => {
    const f = bossFixture();
    const v = f.state.view;
    const one = body(f, { x: v.x + v.w * 2, y: v.y });
    warn(f, 0);
    // The camera follows the rider (the rider module writes its centre): the body is on screen by the clearing.
    f.state.view.x = one.pos.x;
    ticks(f, f.ctx.ticks(planNumber('warning.clear_at_s')));
    expect(f.calls.removed).toEqual([{ id: one.id, how: 'clearedOnScreen' }]);
  });
});
