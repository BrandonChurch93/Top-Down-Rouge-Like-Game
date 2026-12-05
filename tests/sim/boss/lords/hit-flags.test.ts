// What a hit on a lord's body tells the sound and the scene (O653; gate line M12): the event `enemyHit` the
// lords' frame sends carries the request's two marks, `smite` (contract 2) and `shockSpent` (contract 3A2;
// src/sim/contract/modules.ts, EnemyHit: "whoever lands the hit (enemies.damage, boss.damage) copies it to
// the event enemyHit"), each absent when it is not true. Asked through the module's own door (boss.damage) for
// the lord of each of the eight lands: the eight ride one frame. And `source` (contract 3, H13) the same way.
import { describe, expect, it, vi } from 'vitest';
import type { EnemyHit, EnemyHitResult, SimEvent } from '../../../../src/sim/contract/index';
import { hasLord } from '../../../../src/sim/boss/lords/index';
import { TEST_WEAPON, enter, events, kit, lordBody, lordFixture, own, rideRound, toPhase, until } from './helpers';
import type { LordFixture } from './helpers';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

type Marks = Pick<EnemyHit, 'smite' | 'shockSpent' | 'source'>;
type HitEvent = Extract<SimEvent, { type: 'enemyHit' }>;

/** The lands that have a lord, as the registry answers: asked, not typed. */
const LANDS: number[] = [];
for (let land = 1; hasLord(land); land++) LANDS.push(land);

/** A hit of a weapon on the lord's body with the request's marks as given. */
function strike(f: LordFixture, amount: number, marks: Marks): EnemyHitResult {
  const body = lordBody(f);
  return f.modules.boss.damage(f.state, f.ctx, body, { enemyId: body.id, amount, weapon: TEST_WEAPON, crit: false, ...marks });
}

/** The fight run to a tick on which a hit lands: a card's tell, no shield of a card's own up. */
function hittable(f: LordFixture): void {
  until(f, () => own(f).step === 'tell' && !own(f).shielded, 'a tell with no shield');
}

/** The last event of a hit on the lord. */
function last(f: LordFixture): HitEvent {
  const all = events(f, 'enemyHit');
  return all[all.length - 1]!;
}

/** The keys an event of a hit always has (src/sim/contract/events.ts, enemyHit), with the tick the context stamps. */
const PLAIN = ['amount', 'crit', 'id', 'pos', 'tick', 'type', 'weapon'];
const keys = (e: HitEvent): string[] => Object.keys(e).sort();

/** Each request and the keys its event has beyond the plain ones. */
const REQUESTS: { name: string; marks: Marks; more: string[] }[] = [
  { name: 'no mark', marks: {}, more: [] },
  { name: 'smite', marks: { smite: true }, more: ['smite'] },
  { name: 'a spent Shock', marks: { shockSpent: true }, more: ['shockSpent'] },
  { name: 'both', marks: { smite: true, shockSpent: true }, more: ['shockSpent', 'smite'] },
  { name: 'smite said false', marks: { smite: false }, more: [] },
  // Contract 3 (H13; modules.ts, EnemyHit.weapon: "a hit no weapon of the rider dealt ... says `source: 'enemy'`
  // ... the event enemyHit then carries `source: 'enemy'` too"). J's line of Dec 4, 2026, 9:30 AM MT.
  { name: "a hit no weapon of the rider dealt (source: 'enemy')", marks: { source: 'enemy' }, more: ['source'] },
  { name: "source: 'enemy' with a spent Shock", marks: { source: 'enemy', shockSpent: true }, more: ['shockSpent', 'source'] },
];

describe("a hit on a lord's body: the event carries the request's marks", () => {
  it('the registry holds the eight lords', () => {
    expect(LANDS).toHaveLength(lordFixture().data.tables.levels.length);
  });

  for (const land of LANDS) {
    it(`land ${land}: smite, shockSpent and source are copied when said and absent otherwise; nothing else is added`, () => {
      const f = lordFixture({ land });
      const body = enter(f);
      hittable(f);
      for (const r of REQUESTS) {
        const before = events(f, 'enemyHit').length;
        const hp = body.hp;
        const result = strike(f, 1, r.marks);
        expect(events(f, 'enemyHit'), r.name).toHaveLength(before + 1);
        const e = last(f);
        expect(keys(e), r.name).toEqual([...PLAIN, ...r.more].sort());
        if (r.more.includes('smite')) expect(e.smite, r.name).toBe(true);
        if (r.more.includes('shockSpent')) expect(e.shockSpent, r.name).toBe(true);
        if (r.more.includes('source')) expect(e.source, r.name).toBe('enemy');
        // The rest of the event is what it was: the body, the weapon, what the body lost.
        expect([e.id, e.weapon, e.crit, e.amount], r.name).toEqual([body.id, TEST_WEAPON, false, result.dealt]);
        expect(hp - body.hp, r.name).toBe(result.dealt);
      }
    });
  }

  it('a hit the gate cuts short carries them, with what the body lost; a hit in the break that follows sends no event', () => {
    const f = lordFixture();
    const body = enter(f);
    hittable(f);
    const above = body.hp;
    const result = strike(f, body.maxHp + body.maxHp, { smite: true, shockSpent: true });
    expect(result.killed).toBe(false);
    expect(result.dealt).toBeLessThan(above);
    const e = last(f);
    expect([e.amount, e.smite, e.shockSpent]).toEqual([result.dealt, true, true]);
    // The break (l.38): unhittable, so nothing is lost and nothing is said, whatever the request's marks.
    expect(own(f).step).toBe('break');
    const said = events(f, 'enemyHit').length;
    expect(strike(f, 1, { smite: true, shockSpent: true })).toEqual({ dealt: 0, killed: false });
    expect(events(f, 'enemyHit')).toHaveLength(said);
  });

  it('the hit that kills him carries them', () => {
    const f = lordFixture();
    const body = enter(f);
    toPhase(f, kit(f).phases);
    hittable(f);
    const result = strike(f, body.maxHp + body.maxHp, { shockSpent: true });
    expect(result.killed).toBe(true);
    const e = last(f);
    expect(keys(e)).toEqual([...PLAIN, 'shockSpent'].sort());
    expect([e.amount, e.shockSpent]).toEqual([result.dealt, true]);
  });

  it("a hit in an opening carries them beside the opening's bonus", () => {
    const f = lordFixture();
    enter(f);
    const bonus = f.data.number('open_bonus_lord');
    until(f, () => { rideRound(f, lordBody(f).hurtRadius + 1, Math.PI / 2); return f.state.boss!.open; }, 'an opening');
    const result = strike(f, 1, { smite: true });
    expect(result.dealt).toBeCloseTo(1 + bonus);
    const e = last(f);
    expect(keys(e)).toEqual([...PLAIN, 'smite'].sort());
    expect([e.amount, e.smite]).toEqual([result.dealt, true]);
  });
});
