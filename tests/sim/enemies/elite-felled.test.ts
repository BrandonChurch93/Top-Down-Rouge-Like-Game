// AN ELITE FELLED BY ANYTHING BUT THE RIDER LEAVES NONE OF ITS REWARD (the lead's ruling en22 of Dec 9, 2026,
// 8:59 PM MT: "YES, by game-plan/ENEMIES-elites.md l.21 (Only an actual rider kill drops the elites reward):
// an elite felled by anything but the rider leaves none of the chest, the elite experience and the pouch
// gold").
//
// THE PLAN: game-plan/ENEMIES-elites.md l.21, "Only an actual rider kill drops the elite's reward: one
// upgrade chest rolled from `chest_odds` and `chest_gold`, plus elite experience and `pouch` gold per
// `BALANCE.md`". Beside it, for a body of the waves: game-plan/ENEMIES-behaviours.md l.59 and l.283 (a body
// another body's blast fells leaves its ordinary gem and its carried coin, with no credit of a kill: the
// lead's word en22, "Your picks of en21 STAND").
//
// THE DIFFERENCE (MEASURED by the first test of the second group, red without the cure): an elite that a
// Sapper's blast felled left its drop of the field (the elite's gem and its pouch) and its chest.
// THE CURE: src/sim/enemies/index.ts, fall.
//
// The bed is the module's own (./driver, makeBed): the field's `drop` and the chests' `drop` are doubles
// that note each call. The test is not about the view: its bed lies at a view of one by name. No number of
// the game is typed: the bodies are the first Ride's by the data, the blast is the Sapper's card.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { Enemy, EnemyForm, SimEvent } from '../../../src/sim/contract/index';
import { bodyId } from '../../../src/sim/enemies/index';
import { num } from '../../../src/sim/enemies/reads';
import { VIEW_OF_ONE, bodiesOf, enemies, makeBed } from './driver';
import type { Bed } from './driver';

/** The time limit of a test of this file, in the machine's milliseconds: it reads the pack and steps a bed; no number of the game. */
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

/** The Sapper's card (the heading before the comma), and the land and the body that carry it on the first Ride's land. */
const FUSE = 'Lit Fuse, Sapper';
const LAND = 'LA1';
const SAPPER = 'Siege Sapper';
/** Counts of the tests, no number of the game. */
const TWICE = 2;

const probe = makeBed(undefined, VIEW_OF_ONE);
const bodies = bodiesOf(probe);
const regular = bodies.find((b) => b.form === 'regular')!;
/** Each form of an elite the first Ride holds: the plain elite and the named one. */
const elites = bodies.filter((b) => b.form === 'elite' || b.form === 'namedElite');

function of<T extends SimEvent['type']>(bed: Bed, type: T): Extract<SimEvent, { type: T }>[] {
  return bed.events.filter((e): e is Extract<SimEvent, { type: T }> => e.type === type);
}

interface Blast { bed: Bed; sapper: Enemy; beside: Enemy; wave: Enemy; kills: number }

/**
 * A Sapper set down inside its card's range of the rider, with two bodies beside it that stand still and
 * have less health than its blast deals: `beside` of the form asked, and a body of the waves (the control).
 * Ridden until the fuse has burnt and the blast has struck.
 */
function blast(body: string, form: EnemyForm): Blast {
  const bed = makeBed(undefined, VIEW_OF_ONE);
  const rider = bed.state.rider.pos;
  const d = num(FUSE, 'range_L') / TWICE;
  const sapper = bed.put(bodyId(bed.data, LAND, SAPPER), 'regular', { x: rider.x + d, y: rider.y });
  const beside = bed.put(body, form, { x: rider.x + d, y: rider.y + sapper.radius });
  const wave = bed.put(regular.body, 'regular', { x: rider.x + d, y: rider.y - sapper.radius });
  for (const o of [beside, wave]) {
    o.slowMult = 0;
    o.hp = Math.min(o.hp, 1);
  }
  const kills = bed.state.stats.kills;
  bed.step(bed.ctx.ticks(settingNumber('arrival_grace_s')) + bed.ctx.ticks(num(FUSE, 'tell_s') + num(FUSE, 'strike_s')) + TWICE);
  return { bed, sapper, beside, wave, kills };
}

describe('the bed of the tests: a Sapper\'s blast and the bodies beside it', () => {
  it('the first Ride holds an elite of each form, and a body of the waves', () => {
    expect([...new Set(elites.map((b) => b.form))].sort()).toEqual(['elite', 'namedElite']);
    expect(regular).toBeDefined();
  });

  it('a body of the waves the blast fells leaves its drop with no credit and no chest, and is no kill (the control; ENEMIES-behaviours.md l.59, l.283)', () => {
    const { bed, sapper, beside, wave, kills } = blast(regular.body, 'regular');
    expect([sapper.gone, beside.gone, wave.gone]).toEqual([true, true, true]);
    expect(bed.calls.drops.map((c) => c.id).sort((a, b) => a - b)).toEqual([sapper.id, beside.id, wave.id].sort((a, b) => a - b));
    expect(bed.calls.drops.every((c) => !c.credit)).toBe(true);
    expect(bed.calls.chests).toEqual([]);
    expect(of(bed, 'enemyKilled')).toEqual([]);
    expect(bed.state.stats.kills).toBe(kills);
  });

  it.each(elites)('the rider\'s kill of an elite ($form) leaves its drop with the credit and its chest (the control; ENEMIES-elites.md l.21)', ({ body, form }) => {
    const bed = makeBed(undefined, VIEW_OF_ONE);
    const rider = bed.state.rider.pos;
    const e = bed.put(body, form, { x: rider.x + num(FUSE, 'range_L'), y: rider.y });
    enemies.kill(bed.state, bed.ctx, e.id, null);
    expect(bed.calls.drops).toEqual([{ id: e.id, credit: true }]);
    expect(bed.calls.chests).toEqual([{ pos: e.pos, source: 'elite' }]);
  });
});

describe('an elite felled by anything but the rider leaves none of its reward (ENEMIES-elites.md l.21; the lead\'s ruling en22)', () => {
  it.each(elites)('an elite ($form) a Sapper\'s blast fells: it is gone, and it leaves no drop of the field (its gem, its pouch) and no chest', ({ body, form }) => {
    const { bed, sapper, beside, wave } = blast(body, form);
    expect([sapper.gone, beside.gone, wave.gone]).toEqual([true, true, true]);
    expect(bed.calls.drops.some((c) => c.id === beside.id)).toBe(false);
    expect(bed.calls.chests).toEqual([]);
    // The bodies of the waves beside it leave theirs as before.
    expect(bed.calls.drops.map((c) => c.id).sort((a, b) => a - b)).toEqual([sapper.id, wave.id].sort((a, b) => a - b));
  });

  it.each(elites)('an elite ($form) so felled is no kill of the rider: no event of a kill, no count, and its leaving is noted without the credit', ({ body, form }) => {
    const { bed, beside, kills } = blast(body, form);
    expect(of(bed, 'enemyKilled')).toEqual([]);
    expect(bed.state.stats.kills).toBe(kills);
    expect(bed.state.departed.find((d) => d.enemyId === beside.id)).toMatchObject({ enemyId: beside.id, credit: false, weapon: null });
  });
});
