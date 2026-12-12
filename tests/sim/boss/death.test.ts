// S6 of work/PHASE-1-MAP.md, 3.8: what the death of each boss does.
// The middle boss: the payout (boss_payout_levels, laid as gems that fly: row O2979), the pile (boss_gold_pile), its chest through chests.drop,
// the helpers faded, director.resume, the wave clock released.
// The last boss: clock.held is 'cleared' at the hit (the last kill wins before pending enemy damage); no hand
// opens; no chest drops, and a ground chest is left as it lies, to pay its base gold only (exact-rules F1, J7).
// Every expected number is read from the settings.
import { describe, expect, it, vi } from 'vitest';
import { enemyById, hashState, noteDeparture, takeId } from '../../../src/sim/contract/index';
import type { SettingName } from '../../../src/data/index';
import { TELLS_NEW_EVENTS, boss } from '../../../src/sim/boss/index';
import { TEST_WEAPON, bossBody, bossFixture, enter, events, hit, hookMeasure, own, planNumber, rideRound, showerWorth, tick, ticks, until, untilPhase, warn } from './helpers';
import type { BossFixture } from './helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). The tests play the boss's fixture,
 * not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** The middle boss in its fight, with the rider in the Hook's range. */
function middle(): BossFixture {
  const f = bossFixture();
  enter(f, 0);
  rideRound(f, hookMeasure('When', 'L') / 2, Math.PI);
  return f;
}

describe('damage to the boss', () => {
  it('a hit takes its amount off the health and is told back; the hit that empties it kills', () => {
    const f = middle();
    const b = bossBody(f);
    const part = b.maxHp / 4;
    expect(hit(f, part)).toEqual({ dealt: part, killed: false });
    expect(b.hp).toBe(b.maxHp - part);
    // A hit larger than what is left deals what is left.
    expect(hit(f, b.maxHp)).toEqual({ dealt: b.maxHp - part, killed: true });
    expect(b.hp).toBe(0);
  });

  it('a hit on a boss that is dead, or of no amount, does nothing', () => {
    const f = middle();
    const b = bossBody(f);
    expect(hit(f, 0)).toEqual({ dealt: 0, killed: false });
    hit(f, b.maxHp);
    const calls = structuredClone(f.calls);
    expect(boss.damage(f.state, f.ctx, b, { enemyId: b.id, amount: b.maxHp, weapon: TEST_WEAPON, crit: false })).toEqual({ dealt: 0, killed: false });
    expect(f.calls).toEqual(calls);
  });

  // The lead's ruling of 6:44 PM: the one who changes the body's health sends `enemyHit`; for the boss's
  // bodies that is boss.damage, once for every call that lowers the health.
  it('sends enemyHit once for every hit that lowers its health, with what the body lost', () => {
    const f = middle();
    const b = bossBody(f);
    const part = b.maxHp / 4;
    expect(events(f, 'enemyHit')).toEqual([]);
    hit(f, 0);
    expect(events(f, 'enemyHit')).toEqual([]);
    hit(f, part);
    boss.damage(f.state, f.ctx, b, { enemyId: b.id, amount: part, weapon: TEST_WEAPON, crit: true });
    expect(events(f, 'enemyHit')).toMatchObject([
      { type: 'enemyHit', id: b.id, weapon: TEST_WEAPON, amount: part, crit: false, pos: { ...b.pos } },
      { type: 'enemyHit', id: b.id, weapon: TEST_WEAPON, amount: part, crit: true, pos: { ...b.pos } },
    ]);
  });

  it('sends enemyHit for the hit that kills, before the kill is told, and none for a hit on the dead boss', () => {
    const f = middle();
    const b = bossBody(f);
    const part = b.maxHp / 4;
    hit(f, part);
    hit(f, b.maxHp);
    boss.damage(f.state, f.ctx, b, { enemyId: b.id, amount: b.maxHp, weapon: TEST_WEAPON, crit: false });
    const sent = events(f, 'enemyHit');
    expect(sent.map((e) => (e.type === 'enemyHit' ? e.amount : null))).toEqual([part, b.maxHp - part]);
    const order = f.ctx.events.map((e) => e.type);
    expect(order.lastIndexOf('enemyHit')).toBeLessThan(order.indexOf('bossKilled'));
  });

  it('every mark it lays holds the damage of its class on this level before armour (Hazard.raw), and nothing in its bag', () => {
    for (const fight of [0, 1]) {
      const f = bossFixture();
      const n = f.data.number;
      const { land, level } = f.state.meta.level;
      const steps = (1 + n('level_dmg_step') * (level - 1)) * (1 + n('land_dmg_step') * (land - 1));
      enter(f, fight);
      rideRound(f, hookMeasure('When', 'L') / 2, Math.PI);
      const seen = new Set<string>();
      // Through one whole loop: every attack of the fight.
      until(f, () => {
        for (const h of f.state.hazards) {
          if (h.owner !== 'boss') continue;
          seen.add(h.attack);
          expect(h.raw).toBe(n(h.class.toLowerCase() as SettingName) * steps);
          expect(h.own).toEqual({});
        }
        return own(f).loop > 0;
      }, 'the second loop');
      expect(seen.size).toBeGreaterThan(1);
    }
  });
});

describe('the death of the middle boss', () => {
  // Row O2979 (BALANCE.md l.369; exact-rules B1): the payment is laid as gems that fly and is credited by the
  // field as each arrives, not here. How many and where: middle-boss-shower.test.ts.
  it('pays boss_payout_levels of the level-ups the rider needs, once, as gems that fly: nothing is credited through cards.gainXp on the tick of the kill', () => {
    const f = middle();
    hit(f, bossBody(f).maxHp);
    expect(f.calls.xp).toEqual([]);
    expect(showerWorth(f)).toBeCloseTo(f.data.number('boss_payout_levels') * f.xpNeed);
  });

  it('leaves the pile where it fell: one coin of boss_gold_pile, raw, on its own gold line', () => {
    const f = middle();
    const b = bossBody(f);
    const where = { ...b.pos };
    hit(f, b.maxHp);
    expect(f.calls.placed.filter((t) => t.kind === 'coin')).toEqual([{ kind: 'coin', pos: where, gold: f.data.number('boss_gold_pile'), line: 'boss_gold_pile' }]);
    // Nothing but the pile and the shower's gems is laid (row O2979).
    expect(f.calls.placed.every((t) => t.kind === 'coin' || t.kind === 'gem')).toBe(true);
    // Nothing is credited at once: the field credits the coin when the rider takes it.
    expect(f.calls.gold).toEqual([]);
  });

  it('is a kill through enemies.kill (which counts it and tells it), once, with the weapon of the hit', () => {
    const f = middle();
    const b = bossBody(f);
    hit(f, b.maxHp);
    expect(f.calls.killed).toEqual([{ id: b.id, weapon: TEST_WEAPON }]);
    expect(b.gone).toBe(true);
  });

  it("drops the middle boss's chest where it fell: one chest, of the source 'boss', through chests.drop", () => {
    const f = middle();
    const b = bossBody(f);
    const where = { ...b.pos };
    expect(f.calls.chests).toEqual([]);
    hit(f, b.maxHp);
    expect(f.calls.chests).toEqual([{ pos: where, source: 'boss' }]);
    // The chest lies on the ground, not touched: it opens when the rider rides onto it.
    expect(f.state.field.touchedChests).toEqual([]);
  });

  it('its helpers fade with it: taken off by faded, with no kill', () => {
    const f = middle();
    untilPhase(f, 'strike', 'warcry');
    const helpers = f.state.enemies.filter((e) => e.form === 'helper').map((e) => e.id);
    expect(helpers.length).toBe(planNumber('giant.warcry.helper_cap'));
    const b = bossBody(f);
    hit(f, b.maxHp);
    expect(f.calls.removed.filter((r) => r.how === 'faded').map((r) => r.id)).toEqual(helpers);
    expect(f.calls.killed).toEqual([{ id: b.id, weapon: TEST_WEAPON }]);
  });

  it('leaves its record in state.departed, once, with the credit of a kill and the weapon; each helper removed with it leaves one with no credit', () => {
    const f = middle();
    untilPhase(f, 'strike', 'warcry');
    const helpers = f.state.enemies.filter((e) => e.form === 'helper');
    expect(helpers.length).toBeGreaterThan(0);
    const b = bossBody(f);
    const pos = { ...b.pos };
    hit(f, b.maxHp);
    const tick = f.state.clock.tick;
    // objectContaining: the contract's record may carry more than these (revision 1 credit adds `helper`).
    expect(f.state.departed.filter((d) => d.enemyId === b.id)).toEqual([
      expect.objectContaining({ enemyId: b.id, body: b.body, form: b.form, owner: 'boss', tick, credit: true, weapon: TEST_WEAPON, pos }),
    ]);
    for (const h of helpers) {
      expect(f.state.departed.filter((d) => d.enemyId === h.id)).toEqual([
        expect.objectContaining({ enemyId: h.id, body: h.body, form: 'helper', owner: h.owner, tick, credit: false, weapon: null, pos: { ...h.pos } }),
      ]);
    }
    expect(f.state.departed.length).toBe(helpers.length + 1);
  });

  it('a body that enemies.kill or enemies.remove has noted already is not noted again', () => {
    const f = middle();
    untilPhase(f, 'strike', 'warcry');
    const b = bossBody(f);
    // The real enemies module notes a body in kill and in remove (the contract's revision 1): as it would.
    const { kill, remove } = f.ctx.modules.enemies;
    f.ctx.modules.enemies.kill = (state, ctx, id, weapon) => {
      noteDeparture(state, enemyById(state, id)!, true, weapon);
      kill(state, ctx, id, weapon);
    };
    f.ctx.modules.enemies.remove = (state, ctx, id, how) => {
      noteDeparture(state, enemyById(state, id)!, false, null);
      remove(state, ctx, id, how);
    };
    const bodies = f.state.enemies.filter((e) => !e.gone).length;
    hit(f, b.maxHp);
    expect(f.state.departed.length).toBe(bodies);
    expect(new Set(f.state.departed.map((d) => d.enemyId)).size).toBe(bodies);
  });

  it('the waves go on: director.resume once, the clock released, the fight closed and noted as done', () => {
    const f = middle();
    untilPhase(f, 'tell', 'hook');
    expect(f.state.clock.held).toBe('fight');
    hit(f, bossBody(f).maxHp);
    expect(f.calls.resumes).toBe(1);
    expect(f.state.clock.held).toBe('none');
    expect(f.state.boss).toBeNull();
    expect(f.state.fightsDone).toEqual([0]);
    expect(f.state.stats.bossKillTicks).toEqual([f.state.clock.tick]);
    const row = f.data.level(f.state.meta.start.level).fights[0]!;
    expect(events(f, 'bossKilled')).toEqual([{ type: 'bossKilled', fight: 0, card: row.card, last: false, tick: f.state.clock.tick }]);
    // The ring is over, told once (the contract's V9).
    expect(events(f, 'ringFell')).toEqual(TELLS_NEW_EVENTS ? [{ type: 'ringFell', fight: 0, tick: f.state.clock.tick }] : []);
    expect(f.ctx.asks).toEqual(['bossWarning', 'bossDeath']);
    // Its mark on the ground is spent with it.
    expect(f.state.hazards.every((h) => h.phase === 'spent')).toBe(true);
    // The module rests until the next warning.
    const hash = hashState(f.state);
    boss.move(f.state, f.ctx);
    expect(hashState(f.state)).toBe(hash);
  });

  it('the last boss can be warned of after it: the second fight starts clean', () => {
    const f = middle();
    hit(f, bossBody(f).maxHp);
    tick(f);
    warn(f, 1);
    expect(f.state.boss!.fight).toBe(1);
    expect(f.state.boss!.last).toBe(true);
    expect(f.state.boss!.stage).toBe('warning');
    expect(f.state.clock.held).toBe('warning');
  });
});

describe('the death of the last boss', () => {
  function last(): BossFixture {
    const f = bossFixture();
    enter(f, 1);
    return f;
  }

  it('leaves its record in state.departed, once, with the credit of a kill and the weapon', () => {
    const f = last();
    const b = bossBody(f);
    const pos = { ...b.pos };
    hit(f, b.maxHp);
    expect(f.state.departed).toEqual([
      expect.objectContaining({ enemyId: b.id, body: b.body, form: b.form, owner: 'boss', tick: f.state.clock.tick, credit: true, weapon: TEST_WEAPON, pos }),
    ]);
  });

  it('the kill marks Clear at the hit: clock.held is cleared, and every mark and strike of the boss is spent before enemy damage', () => {
    const f = last();
    // The Smash is coming down on the rider: its ring is live on this tick.
    untilPhase(f, 'strike', 'smash');
    expect(f.state.hazards.some((h) => h.owner === 'boss' && h.phase === 'live')).toBe(true);
    expect(f.state.clock.held).toBe('fight');
    const result = hit(f, bossBody(f).maxHp);
    expect(result.killed).toBe(true);
    expect(f.state.clock.held).toBe('cleared');
    expect(f.state.hazards.every((h) => h.phase === 'spent')).toBe(true);
    expect(f.state.boss!.stage).toBe('dead');
    expect(f.state.boss!.open).toBe(false);
    expect(f.state.fightsDone).toEqual([1]);
    expect(f.state.stats.bossKillTicks).toEqual([f.state.clock.tick]);
    const row = f.data.level(f.state.meta.start.level).fights[1]!;
    expect(events(f, 'bossKilled')).toEqual([{ type: 'bossKilled', fight: 1, card: row.card, last: true, tick: f.state.clock.tick }]);
    // The ring is over, told once (the contract's V9).
    expect(events(f, 'ringFell')).toEqual(TELLS_NEW_EVENTS ? [{ type: 'ringFell', fight: 1, tick: f.state.clock.tick }] : []);
    expect(f.ctx.asks).toEqual(['bossWarning', 'bossDeath']);
  });

  it('no hand opens and nothing stops the world: the payment is last_boss_payout_levels through cards.gainXp alone', () => {
    const f = last();
    hit(f, bossBody(f).maxHp);
    expect(f.calls.xp).toEqual([{ amount: f.data.number('last_boss_payout_levels') * f.xpNeed, source: 'boss' }]);
    expect(f.calls.handsOpened).toBe(0);
    expect(f.state.run.overlay).toBeNull();
    expect(f.calls.resumes).toBe(0);
  });

  it('drops no chest, and a chest on the ground is left as it lies, to pay its base gold only', () => {
    const f = last();
    // A chest an elite left, never touched. Its base gold is the chests module's to fix: any amount here.
    const chest = { id: takeId(f.state, 'chest'), pos: { x: 1, y: 1 }, source: 'elite' as const, baseGold: f.data.number('boss_gold_pile'), opened: false, touched: false };
    f.state.field.chests.push(chest);
    const before = structuredClone(chest);
    const b = bossBody(f);
    const kills = f.state.stats.kills;
    hit(f, b.maxHp);
    expect(f.calls.chestsDropped).toBe(0);
    // The last boss is not handed to enemies.kill; the kill is still counted, once, and in its minute.
    expect(f.calls.killed).toEqual([]);
    expect(f.state.stats.kills).toBe(kills + 1);
    expect(f.state.stats.killsByMinute[f.state.clock.minute]).toBe(1);
    expect(b.gone).toBe(true);
    expect(events(f, 'enemyKilled').length).toBe(1);
    expect(f.state.field.chests).toEqual([before]);
    expect(f.state.field.touchedChests).toEqual([]);
    expect(events(f, 'chestDropped')).toEqual([]);
    // The pile lies on the ground for the settlement of Clear.
    expect(f.calls.placed).toEqual([{ kind: 'coin', pos: { ...b.pos }, gold: f.data.number('boss_gold_pile'), line: 'boss_gold_pile' }]);
  });

  it('after it nothing of the boss moves or hurts again, and a later hit does nothing', () => {
    const f = last();
    untilPhase(f, 'tell', 'quake');
    const b = bossBody(f);
    hit(f, b.maxHp);
    const hash = hashState(f.state);
    const calls = structuredClone(f.calls);
    boss.move(f.state, f.ctx);
    expect(boss.damage(f.state, f.ctx, b, { enemyId: b.id, amount: b.maxHp, weapon: TEST_WEAPON, crit: false })).toEqual({ dealt: 0, killed: false });
    expect(hashState(f.state)).toBe(hash);
    expect(f.calls).toEqual(calls);
    expect(f.state.clock.held).toBe('cleared');
  });

  it('an open last boss dies to a hit that the opening bonus makes large enough', () => {
    const f = last();
    untilPhase(f, 'opening');
    const b = bossBody(f);
    const bonus = f.data.number('open_bonus_boss');
    // Just under its health as a plain hit; with the bonus it is more than enough.
    expect(hit(f, b.hp / (1 + bonus / 2)).killed).toBe(true);
    expect(f.state.clock.held).toBe('cleared');
  });
});

describe('the same fight twice', () => {
  it('two runs driven the same way end in the same state', () => {
    const run = () => {
      const f = bossFixture();
      enter(f, 1);
      untilPhase(f, 'recovery', 'smash');
      hit(f, bossBody(f).maxHp / 3);
      untilPhase(f, 'strike', 'quake');
      ticks(f, 3);
      return hashState(f.state);
    };
    expect(run()).toBe(run());
  });
});
