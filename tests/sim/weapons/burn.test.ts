// The Burn of BALANCE-build.md l.86 after the manager's ruling of Dec 2, 2026, 8:44 PM MT: "each unexpired
// Burn keeps its own strength and its own timer; on the one cadence the strongest unexpired pays; a weaker
// one laid later pays on after the stronger ends, to its own timer; at equal strength a weapon before a
// mutation, then the older." Every expected number is computed from the settings; the strengths are two rows
// of the Fireball's damage, read from the data.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { DataId, Enemy } from '../../../src/sim/contract/index';
import { addBurn } from '../../../src/sim/weapons/frame';
import type { Fire } from '../../../src/sim/weapons/frame';
import { mutationId } from '../../../src/sim/weapons/mutation';
import { checkRows, rowSetting, run, still, weaponFixture } from './helper';
import type { WeaponFixture } from './helper';

const WEAPON = 'fireball';
const OTHER = 'comet_flail';
const MUTATION = mutationId('fire');
const rows = checkRows(WEAPON);
const damages = rows.map((r) => rowSetting('w_fireball_damage', r));
const weak = Math.min(...damages);
const strong = Math.max(...damages);
const tickS = settingNumber('status_dot_tick_s');
const share = settingNumber('status_burn_dps_share');

interface Laid { at: number; basis: number; weapon: DataId }
interface Paid { tick: number; amount: number; weapon: DataId | null }

/** A field with one still body and no weapon firing: only the statuses tick. */
function field(): { fx: WeaponFixture; foe: Enemy; every: number; life: number } {
  const fx = weaponFixture(WEAPON, rows[0]!.rank, rows[0]!.form);
  const foe = still(fx, 0, 0);
  fx.state.build.weapons = [];
  return { fx, foe, every: fx.ctx.ticks(tickS), life: fx.ctx.ticks(settingNumber('status_burn_s')) };
}

function fireOf(fx: WeaponFixture, weapon: DataId): Fire {
  return { state: fx.state, ctx: fx.ctx, slot: fx.slot, own: {}, id: weapon, key: weapon, prefix: 'w', now: fx.state.clock.tick, d: fx.state.build.derived, evolved: false };
}

/** Lays each Burn before the fire of its tick, runs past the last one's end, and gives what was paid. */
function play(laid: Laid[]): { paid: Paid[]; every: number; life: number; foe: Enemy } {
  const { fx, foe, every, life } = field();
  const end = Math.max(...laid.map((b) => b.at)) + life + every;
  run(fx, end, () => {
    for (const b of laid) if (b.at === fx.state.clock.tick) addBurn(fireOf(fx, b.weapon), foe, b.basis);
  });
  return { paid: fx.hits.map((h) => ({ tick: h.tick, amount: h.amount, weapon: h.weapon })), every, life, foe };
}

/** The ruling, worked by hand: on each tick of the one cadence, the Burn that pays. */
function ruled(laid: Laid[], every: number, life: number): Paid[] {
  const out: Paid[] = [];
  const first = Math.min(...laid.map((b) => b.at));
  const last = Math.max(...laid.map((b) => b.at)) + life;
  for (let t = first + every; t <= last; t += every) {
    const live = laid.filter((b) => b.at <= t && b.at + life >= t);
    if (live.length === 0) continue;
    const payer = live.reduce((a, b) => {
      if (a.basis !== b.basis) return a.basis > b.basis ? a : b;
      const am = a.weapon === MUTATION;
      const bm = b.weapon === MUTATION;
      if (am !== bm) return am ? b : a;
      return a.at <= b.at ? a : b;
    });
    out.push({ tick: t, amount: payer.basis * share * tickS, weapon: payer.weapon });
  }
  return out;
}

function same(paid: Paid[], want: Paid[]): void {
  expect(paid.map((p) => [p.tick, p.weapon])).toEqual(want.map((p) => [p.tick, p.weapon]));
  paid.forEach((p, i) => expect(p.amount).toBeCloseTo(want[i]!.amount));
}

describe('Burn: each unexpired Burn keeps its own strength and its own timer (BALANCE-build.md l.86)', () => {
  it('the two strengths differ', () => {
    expect(strong).toBeGreaterThan(weak);
  });

  it('one isolated Burn pays status_burn_s x status_burn_dps_share of its basis, a tick every status_dot_tick_s, the last at its expiry', () => {
    const { paid, every, life, foe } = play([{ at: 0, basis: strong, weapon: WEAPON }]);
    expect(paid.map((p) => p.tick)).toEqual(Array.from({ length: Math.floor(life / every) }, (_, i) => (i + 1) * every));
    expect(paid.reduce((sum, p) => sum + p.amount, 0)).toBeCloseTo(strong * share * settingNumber('status_burn_s'));
    expect(foe.status['burn']).toBeUndefined();
  });

  it('a weaker Burn laid later does not erase the stronger, and pays on after the stronger ends, to its own timer', () => {
    const { every, life } = field();
    const later = Math.floor(life / 2) + 1;
    const laid: Laid[] = [{ at: 0, basis: strong, weapon: WEAPON }, { at: later, basis: weak, weapon: OTHER }];
    const { paid, foe } = play(laid);
    same(paid, ruled(laid, every, life));
    const byStrong = paid.filter((p) => p.tick <= life);
    const byWeak = paid.filter((p) => p.tick > life);
    expect(byStrong.length).toBeGreaterThan(0);
    expect(byWeak.length).toBeGreaterThan(0);
    for (const p of byStrong) expect([p.weapon, p.amount]).toEqual([WEAPON, expect.closeTo(strong * share * tickS)]);
    for (const p of byWeak) expect([p.weapon, p.amount]).toEqual([OTHER, expect.closeTo(weak * share * tickS)]);
    // The weaker Burn's strength does not outlast its own timer, and the cadence was never reset.
    expect(paid.at(-1)!.tick).toBeLessThanOrEqual(later + life);
    expect(paid.at(-1)!.tick).toBeGreaterThan(later + life - every);
    for (const p of paid) expect(p.tick % every).toBe(0);
    expect(foe.status['burn']).toBeUndefined();
  });

  it('a stronger Burn laid later pays from its laying on, to its own timer', () => {
    const { every, life } = field();
    const later = Math.floor(life / 2) + 1;
    const laid: Laid[] = [{ at: 0, basis: weak, weapon: WEAPON }, { at: later, basis: strong, weapon: OTHER }];
    const { paid } = play(laid);
    same(paid, ruled(laid, every, life));
    for (const p of paid) expect(p.weapon).toBe(p.tick < later ? WEAPON : OTHER);
    expect(paid.at(-1)!.tick).toBeGreaterThan(life);
  });

  it('at equal strength a weapon pays before a mutation, whichever was laid first', () => {
    const { every, life } = field();
    const later = Math.floor(life / 2) + 1;
    const weaponFirst: Laid[] = [{ at: 0, basis: strong, weapon: WEAPON }, { at: later, basis: strong, weapon: MUTATION }];
    const a = play(weaponFirst).paid;
    same(a, ruled(weaponFirst, every, life));
    for (const p of a) expect(p.weapon).toBe(p.tick <= life ? WEAPON : MUTATION);
    expect(a.some((p) => p.weapon === MUTATION)).toBe(true);

    const mutationFirst: Laid[] = [{ at: 0, basis: strong, weapon: MUTATION }, { at: later, basis: strong, weapon: WEAPON }];
    const b = play(mutationFirst).paid;
    same(b, ruled(mutationFirst, every, life));
    for (const p of b) expect(p.weapon).toBe(p.tick < later ? MUTATION : WEAPON);
    expect(b.some((p) => p.weapon === MUTATION)).toBe(true);
  });

  it('at equal strength and of one kind the older pays to its end, then the newer', () => {
    const { every, life } = field();
    const later = Math.floor(life / 2) + 1;
    const laid: Laid[] = [{ at: 0, basis: strong, weapon: WEAPON }, { at: later, basis: strong, weapon: OTHER }];
    const { paid } = play(laid);
    same(paid, ruled(laid, every, life));
    for (const p of paid) expect(p.weapon).toBe(p.tick <= life ? WEAPON : OTHER);
    expect(paid.some((p) => p.weapon === OTHER)).toBe(true);
  });

  it('three Burns, weaker and weaker, each pay in turn to their own timers; a Burn that can never pay is not held', () => {
    const { fx, foe, every, life } = field();
    const step = Math.floor(life / 3) + 1;
    const middle = (strong + weak) / 2;
    const laid: Laid[] = [
      { at: 0, basis: strong, weapon: WEAPON },
      { at: step, basis: middle, weapon: MUTATION },
      { at: step + step, basis: weak, weapon: OTHER },
    ];
    same(play(laid).paid, ruled(laid, every, life));
    // The same source at the same strength again renews its own Burn: one is held, to the later timer.
    const again = field();
    addBurn(fireOf(again.fx, WEAPON), again.foe, weak);
    again.fx.state.clock.tick += again.every;
    addBurn(fireOf(again.fx, WEAPON), again.foe, weak);
    const held = (again.foe.status['burn'] as unknown as { shots: { until: number; born: number }[] }).shots;
    expect(held).toEqual([expect.objectContaining({ until: again.every + again.life, born: 0 })]);
    // A stronger Burn laid last outlasts and outpays every other: one Burn is held.
    for (const b of [weak, middle, strong]) addBurn(fireOf(fx, WEAPON), foe, b);
    expect((foe.status['burn'] as unknown as { shots: unknown[] }).shots.length).toBe(1);
  });
});
