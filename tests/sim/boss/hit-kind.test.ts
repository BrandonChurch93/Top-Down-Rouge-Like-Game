/**
 * T51: THE EVENT enemyHit SAYS A TICK OF A STATUS, on a hit the boss's own frame lands.
 *
 * The contract's key (src/sim/contract/events.ts, `enemyHit`; game-plan/SOUND.md l.166, a tick of a Bleed or a
 * Burn gives no hit cue): `kind: 'status'` on the event ONLY where the request says 'status', absent on every
 * blow and on a request that says no kind. The one reading is the contract's hitKindTold (hits.ts), spread
 * into the event by whoever lands the hit; the bed's hitKindStrays calls a blow's word on the event a fault.
 * The lead's yes of Dec 5, 2026, 10:05 PM MT and his order to build of Dec 6, 1:48 AM MT; the contract
 * builder's mail of Dec 6, 1:57 AM MT ("YOURS, one place: emitHit of src/sim/boss/index.ts").
 *
 * Held here for every fight of the fixture's level that the boss's own frame plays (a giant and a Breaker; a
 * role's part and a lord's body land their hits in files of their own builders, a role's first body through
 * this frame). The sound's ride of the three senders is tests/sound/ticks.test.ts, the sound's own.
 * No number of the game is typed.
 */
import { describe, expect, it } from 'vitest';
import { boss } from '../../../src/sim/boss/index';
import { hitKindStrays } from '../../../src/sim/index';
import { TEST_WEAPON, bossFixture, enter, events, own } from './helpers';

describe('T51: the event enemyHit of a hit the boss lands says when it is a tick of a status', () => {
  it("a request of kind 'status' is told on the event; a blow's kind and a request with none leave no key; the other keys stand beside it", () => {
    const level = bossFixture().data.level(bossFixture().state.meta.start.level);
    const kinds: string[] = [];
    for (let fight = 0; fight < level.fights.length; fight++) {
      if (level.fights[fight]!.row.lord === true) continue;
      const f = bossFixture();
      const b = enter(f, fight);
      const kind = own(f).kind;
      if (kind !== 'giant' && kind !== 'breaker') continue;
      kinds.push(kind);
      const part = b.maxHp / 8;
      boss.damage(f.state, f.ctx, b, { enemyId: b.id, amount: part, weapon: TEST_WEAPON, crit: false });
      boss.damage(f.state, f.ctx, b, { enemyId: b.id, amount: part, weapon: TEST_WEAPON, crit: false, kind: 'direct' });
      boss.damage(f.state, f.ctx, b, { enemyId: b.id, amount: part, weapon: TEST_WEAPON, crit: false, kind: 'area' });
      boss.damage(f.state, f.ctx, b, { enemyId: b.id, amount: part, weapon: TEST_WEAPON, crit: false, kind: 'status' });
      boss.damage(f.state, f.ctx, b, { enemyId: b.id, amount: part, weapon: TEST_WEAPON, crit: false, kind: 'status', smite: true, shockSpent: true });
      const hits = events(f, 'enemyHit');
      expect(hits.length).toBe(5);
      // A request with no kind, a direct blow, an area blow: no key at all.
      for (const blow of hits.slice(0, 3)) expect('kind' in blow, `${kind}: a blow's event carries the key`).toBe(false);
      // A tick of a status: the one word, beside the keys the event already copies.
      expect(hits[3], `${kind}: a tick of a status is not told`).toMatchObject({ type: 'enemyHit', id: b.id, amount: part, kind: 'status' });
      expect(hits[4]).toMatchObject({ type: 'enemyHit', id: b.id, amount: part, kind: 'status', smite: true, shockSpent: true });
      // The bed's own question of every event: none strays.
      expect(hits.filter((e) => hitKindStrays(e)).length).toBe(0);
    }
    expect([...new Set(kinds)].sort()).toEqual(['breaker', 'giant']);
  });
});
