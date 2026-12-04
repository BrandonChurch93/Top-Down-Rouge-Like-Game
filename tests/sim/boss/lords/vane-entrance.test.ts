// Castellan Vane's entrance (game-plan/ENEMIES-lords.md l.26, l.27): the warning, the field clearing, the
// faint ring on the moving rider, the lock, and no hit before the first tell is over.
import { describe, expect, it, vi } from 'vitest';
import { at, enter, events, hazards, hit, kit, lordBody, lordFixture, own, regular, rideTo, tick, ticks, until, view, warn } from './helpers';
import { SHARED_SPACE, take } from './plan-lords';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

describe('the entrance of Castellan Vane', () => {
  it('holds the clock, names him and stands him harmless at the gate, at the top of the ring', () => {
    const f = lordFixture();
    warn(f);
    const fight = f.state.boss!;
    expect(f.state.clock.held).toBe('warning');
    expect(f.state.due.bossWarning).toBeNull();
    expect(fight.card).toBe('Castellan Vane');
    expect(fight.last).toBe(true);
    expect(events(f, 'bossWarning')).toMatchObject([{ type: 'bossWarning', fight: fight.fight, card: 'Castellan Vane' }]);
    const body = lordBody(f);
    expect(body.hpClass).toBe('Lord');
    expect(body.owner).toBe('boss');
    expect(body.targetable).toBe(false);
    expect(body.contact).toBe(false);
    expect(f.data.tables.catalogue['Bestiary / LA1: Borderland Keep']!.items[body.body]!['Shown name']!.raw).toBe('Castellan Vane');
    // The gate is the rim point at the top of the screen: the state's y grows down.
    expect(body.pos.x).toBeCloseTo(fight.ring!.x);
    expect(body.pos.y).toBeCloseTo(fight.ring!.y - (fight.ring!.r - body.radius));
    expect(fight.ring!.r).toBe(take(SHARED_SPACE, 'Arena', 'Radius is NUM L unless')[0]);
    expect(fight.ring!.locked).toBe(false);
    expect(hazards(f)).toHaveLength(0);
  });

  it('takes no damage in the entrance', () => {
    const f = lordFixture();
    warn(f);
    ticks(f, 3);
    const body = lordBody(f);
    expect(hit(f, body.maxHp)).toEqual({ dealt: 0, killed: false });
    expect(body.hp).toBe(body.maxHp);
  });

  it('clears the field at the moment the plan names: a body on screen leaves its drops, one off screen leaves silent; the elites withdrew when the warning began (elites-t0.test.ts) and are not the clearing\'s', () => {
    const f = lordFixture();
    const seen = regular(f, { x: f.state.rider.pos.x + 1, y: f.state.rider.pos.y });
    const unseen = regular(f, { x: f.state.rider.pos.x + f.state.view.w * 2, y: f.state.rider.pos.y });
    const elite = regular(f, { x: f.state.rider.pos.x - 1, y: f.state.rider.pos.y }, 'elite');
    warn(f);
    expect(f.calls.withdrawals).toBe(1);
    const clearAt = f.ctx.ticks(take(SHARED_SPACE, 'Arrival', 'At NUM s into the warning')[0]!);
    ticks(f, clearAt - 1);
    expect(f.calls.removed).toHaveLength(0);
    tick(f);
    expect(f.calls.removed).toEqual([{ id: seen.id, how: 'clearedOnScreen' }, { id: unseen.id, how: 'silent' }]);
    expect(f.calls.withdrawals).toBe(1);
    expect(f.calls.removed.some((r) => r.id === elite.id)).toBe(false);
    expect(events(f, 'fieldCleared')).toMatchObject([{ type: 'fieldCleared', left: 1, removed: 2 }]);
    expect(f.state.stats.kills).toBe(0);
  });

  it('draws the ring on the moving rider and locks it where he is when the warning ends', () => {
    const f = lordFixture();
    warn(f);
    const warning = f.ctx.ticks(f.data.number('lord_entry_warning_s'));
    ticks(f, warning - 1);
    const there = { x: f.state.rider.pos.x + 3, y: f.state.rider.pos.y - 2 };
    rideTo(f, there);
    tick(f);
    const fight = f.state.boss!;
    expect(fight.stage).toBe('fight');
    expect(fight.ring).toMatchObject({ x: there.x, y: there.y, locked: true });
    expect(f.state.clock.held).toBe('fight');
    expect(events(f, 'ringLocked')).toHaveLength(1);
    expect(f.state.stats.bossStartTicks).toEqual([f.state.clock.tick]);
    const body = lordBody(f);
    expect(body.targetable).toBe(true);
    // His stand: the plan's offset toward the gate from the locked middle.
    expect(body.pos.x).toBeCloseTo(there.x);
    expect(body.pos.y).toBeCloseTo(there.y - take(SHARED_SPACE, 'Arena', 'gate-side offset up to NUM L')[0]!);
    // The rider is the plan's room inside the wall.
    expect(fight.ring!.r - Math.hypot(there.x - fight.ring!.x, there.y - fight.ring!.y)).toBeGreaterThanOrEqual(take(SHARED_SPACE, 'Arena', 'at least NUM L inside')[0]!);
  });

  it('opens with the full warning of his first card: nothing of his can hurt before that tell is over', () => {
    const f = lordFixture();
    const body = enter(f);
    // The rider goes into the reach of the first card.
    rideTo(f, at(body.pos, Math.PI / 2, 2));
    const locked = f.state.clock.tick;
    until(f, () => own(f).step === 'tell', 'the first tell');
    const extra = take(SHARED_SPACE, 'Tell floors', 'Add NUM s to every tell in the first pass')[0]!;
    const tell = f.ctx.ticks(kit(f).firstLoopExtraS + take('V1. Gate Sweep, Castellan Vane', 'Tell', '^Cone, NUM s')[0]!);
    expect(kit(f).firstLoopExtraS).toBe(extra);
    const from = f.state.clock.tick;
    until(f, () => hazards(f).some((h) => h.phase === 'live'), 'the first live strike');
    expect(f.state.clock.tick - from).toBe(tell);
    expect(from).toBeGreaterThanOrEqual(locked);
    expect(view(f).phase).toBe(1);
  });
});
