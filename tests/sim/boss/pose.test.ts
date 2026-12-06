// What the fight shows to the scene (CONTRACT 3: BossFight.role B7, BossFight.pose B11, BossFight.ringShown
// B12, Enemy.act E15, Hazard.card H8; kit/REQUESTS.md, R19; the lead's order of Dec 3, 2026, 4:03 AM MT).
// Every expected number is read from the settings.
import { describe, expect, it, vi } from 'vitest';
import { attackCardHas, kitCards, levels } from '../../../src/data/index';
import { boss, FRAME } from '../../../src/sim/boss/index';
import { ownOf } from '../../../src/sim/boss/role';
import type { LoopOwn } from '../../../src/sim/boss/role';
import { rolesOn } from '../../../src/sim/boss/roles';
import type { EnemyAct } from '../../../src/sim/contract/index';
import { bossBody, bossFixture, enter, events, own, planNumber, tick, until, untilPhase, warn } from './helpers';
import type { BossFixture } from './helpers';
import { fightOf } from './role-helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). The tests play the boss's fixture,
 * not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** The state of an act a phase of the frame's own loop reads as. */
function stateOf(phase: string): EnemyAct['state'] {
  if (phase === 'tell' || phase === 'strike') return phase;
  return phase === 'recovery' || phase === 'wallStun' ? 'recover' : 'move';
}

/**
 * Plays a fight of the frame's own loop (a giant's, the Breaker's) until a stop, holding on every tick what
 * the fight shows against the loop's own bag. Gives the poses seen and the card codes seen.
 */
function watch(f: BossFixture, stop: () => boolean): { poses: Set<string>; cards: Set<string> } {
  const poses = new Set<string>();
  const cards = new Set<string>();
  let words = '';
  let since = -1;
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  for (let i = 0; i < limit && !stop(); i++) {
    const o = own(f);
    const fight = f.state.boss!;
    const act = bossBody(f).act!;
    const now = `${o.phase} ${o.attack} ${o.run}`;
    if (now !== words) {
      words = now;
      since = f.state.clock.tick;
    }
    expect(fight.pose).toBe(o.phase);
    expect(act.state).toBe(stateOf(o.phase));
    // The first tick of the phase now running and the tick it ends: the tick itself lies between them.
    expect(act.since).toBe(since);
    expect(act.until).toBe(o.until);
    expect(act.since).toBeLessThanOrEqual(f.state.clock.tick);
    expect(Math.hypot(act.dir.x, act.dir.y)).toBeCloseTo(1);
    expect(Math.atan2(act.dir.y, act.dir.x)).toBeCloseTo(Math.atan2(Math.sin(o.face), Math.cos(o.face)));
    if (act.state === 'move') {
      expect(act.card).toBe('');
    } else {
      // The code of the attack's card: a kit card of that name, or an enemy's card by its heading.
      const kit = (kitCards as Record<string, { name: string } | undefined>)[act.card];
      if (kit) expect(kit.name).toBe(nameOf(f, o.attack));
      else expect(attackCardHas('behaviours', act.card)).toBe(true);
      cards.add(act.card);
      // The mark of the attack carries the same code while it stands.
      const mark = f.state.hazards.find((h) => h.id === o.hazard && h.phase !== 'spent');
      if (mark) {
        expect(mark.card).toBe(act.card);
        if (kit) expect(mark.attack).toBe(kit.name);
      }
    }
    poses.add(fight.pose!);
    tick(f);
  }
  return { poses, cards };
}

/** The name on its card of an attack of the frame's loop, read off its mark the last time it stood. */
const names = new Map<string, string>();
function nameOf(f: BossFixture, attack: string): string {
  const mark = f.state.hazards.find((h) => h.id === own(f).hazard);
  if (mark) names.set(attack, mark.attack);
  return names.get(attack)!;
}

describe('the fight\'s role (CONTRACT 3, B7)', () => {
  it('a giant\'s fight is told as \'giant\' and a boss\'s as \'boss\', from the warning\'s first tick, on the fight and on its two events', () => {
    for (const [fight, word] of [[0, 'giant'], [1, 'boss']] as const) {
      const f = bossFixture();
      const row = f.data.level(f.state.meta.start.level).fights[fight]!;
      expect(row.row.giantOf !== undefined).toBe(word === 'giant');
      warn(f, fight);
      expect(f.state.boss!.role).toBe(word);
      expect(events(f, 'bossWarning').map((e) => (e.type === 'bossWarning' ? e.role : null))).toEqual([word]);
      until(f, () => f.state.boss!.stage === 'fight', 'the lock');
      expect(events(f, 'ringLocked').map((e) => (e.type === 'ringLocked' ? e.role : null))).toEqual([word]);
    }
    // A role of the kit is a boss as well; which role it plays is on its body.
    const where = fightOf('Marksman', false);
    const f = bossFixture({ level: where.level });
    const b = enter(f, where.fight);
    expect(f.state.boss!.role).toBe('boss');
    expect(b.role).toBe('Marksman');
  });
});

describe('the fight\'s pose and its body\'s act (CONTRACT 3, B11 and E15)', () => {
  it('through the warning the pose is none and the shown ring is the fight\'s own field, tick by tick; at the lock the body stands in its entry', () => {
    const f = bossFixture();
    warn(f, 0);
    while (f.state.boss!.stage === 'warning') {
      expect(f.state.boss!.pose).toBe('');
      expect(f.state.boss!.ringShown).toEqual(own(f).ringShown);
      expect(f.state.boss!.ringShownOff).toEqual(own(f).ringShownOff);
      tick(f);
    }
    const locked = f.state.clock.tick;
    expect(f.state.boss!.pose).toBe('entry');
    expect(bossBody(f).act).toEqual({ state: 'move', since: locked, until: own(f).until, card: '', dir: bossBody(f).act!.dir });
    expect(own(f).until - locked).toBe(f.ctx.ticks(planNumber('giant.entry_s')));
  });

  it('a giant: every tick of two loops shows the loop\'s own phase, its first tick and its end, and the card of its attack', () => {
    const f = bossFixture();
    enter(f, 0);
    const seen = watch(f, () => own(f).loop === 2);
    for (const pose of ['entry', 'tell', 'strike', 'recovery', 'rest', 'opening']) expect([...seen.poses]).toContain(pose);
    expect(seen.cards.has('G1')).toBe(true);
    // The inherited Hook's card is an enemy's: its code is the plan's heading.
    expect([...seen.cards].some((c) => c !== 'G1' && attackCardHas('behaviours', c))).toBe(true);
    // The shown ring is the fight's own field after the lock as well.
    expect(f.state.boss!.ringShown).toEqual(own(f).ringShown);
    expect(f.state.boss!.ringShownOff).toEqual(own(f).ringShownOff);
  });

  it('the Breaker, plain and stronger: every tick of two loops; its cards are B1, B2, B3 and, stronger, B4', () => {
    for (const strong of [false, true]) {
      const where = strong ? strongBreaker() : { level: undefined, fight: 1 };
      const f = bossFixture(where.level ? { level: where.level } : {});
      enter(f, where.fight);
      expect(own(f).kind).toBe('breaker');
      expect(own(f).strong).toBe(strong);
      const seen = watch(f, () => own(f).loop === 2);
      for (const pose of ['entry', 'tell', 'strike', 'recovery', 'rest', 'opening']) expect([...seen.poses]).toContain(pose);
      expect([...seen.cards].sort()).toEqual(strong ? ['B1', 'B2', 'B3', 'B4'] : ['B1', 'B2', 'B3']);
    }
  });

  it('a tell\'s first tick and its end are the tell\'s whole length apart: the first loop\'s extension shows in them', () => {
    const f = bossFixture();
    enter(f, 1);
    const n = f.data.number;
    untilPhase(f, 'tell', 'charge');
    const first = bossBody(f).act!;
    expect(first.state).toBe('tell');
    expect(first.card).toBe('B1');
    expect(first.until - first.since).toBe(f.ctx.ticks(n('breaker.charge.tell_s') + n('boss_first_loop_extra_tell_s')));
    until(f, () => own(f).loop === 1 && own(f).phase === 'tell' && own(f).attack === 'charge', 'the second loop\'s Charge');
    const second = bossBody(f).act!;
    expect(second.until - second.since).toBe(f.ctx.ticks(n('breaker.charge.tell_s')));
  });

  it('a Wall Stun is shown as a recovery of the Charge\'s card, by its own pose', () => {
    const f = bossFixture();
    enter(f, 1);
    untilPhase(f, 'wallStun');
    expect(f.state.boss!.pose).toBe('wallStun');
    const act = bossBody(f).act!;
    expect(act.state).toBe('recover');
    expect(act.card).toBe('B1');
    expect(act.since).toBe(f.state.clock.tick);
    expect(act.until - act.since).toBe(f.ctx.ticks(f.data.number('breaker.wall_stun_s')));
  });

  it('a freeze that holds a rest moves its first tick and its end on alike (LR67): the share played stands', () => {
    const f = bossFixture();
    enter(f, 1);
    untilPhase(f, 'rest');
    tick(f);
    const before = { ...bossBody(f).act! };
    const hold = f.ctx.ticks(f.data.number('boss_reach_margin_s'));
    bossBody(f).stunUntil = f.state.clock.tick + hold;
    for (let i = 0; i < hold; i++) tick(f);
    const after = bossBody(f).act!;
    expect(f.state.boss!.pose).toBe('rest');
    expect(after.until - before.until).toBeGreaterThan(0);
    expect(after.since - before.since).toBe(after.until - before.until);
  });

  it('a Rise again begins a rest anew on its tick, even over a rest', () => {
    const f = bossFixture();
    enter(f, 1);
    untilPhase(f, 'rest');
    tick(f);
    expect(bossBody(f).act!.since).toBeLessThan(f.state.clock.tick);
    const seconds = f.data.number('revive_boss_rest_s');
    boss.rest!(f.state, f.ctx, seconds);
    expect(f.state.boss!.pose).toBe('rest');
    expect(bossBody(f).act).toMatchObject({ state: 'move', since: f.state.clock.tick, until: f.state.clock.tick + f.ctx.ticks(seconds), card: '' });
  });

  it('a role of the kit: \'entry\' while it enters, then the phase word of the role\'s own bag, with that phase\'s first tick and end', () => {
    for (const name of ['Marksman', 'Skylord'] as const) {
      const where = fightOf(name, false);
      const f = bossFixture({ level: where.level });
      const b = enter(f, where.fight);
      const role = rolesOn(FRAME)[name]!;
      expect(f.state.boss!.pose).toBe('entry');
      until(f, () => own(f).phase === 'role', 'the entry\'s end');
      const seen = new Set<string>();
      for (let i = 0; i < f.ctx.ticks(f.data.number('boss_warning_s')) * 4; i++) {
        const bag = ownOf<LoopOwn>(f.state.boss!, role.key);
        expect(f.state.boss!.pose).toBe(bag.phase);
        expect(b.act).toMatchObject({ state: stateOf(bag.phase), since: bag.from, until: bag.until });
        seen.add(bag.phase);
        tick(f);
      }
      expect(seen.size).toBeGreaterThan([name].length);
    }
  });

  it('a role\'s bag that says a pose of its own (role.ts, LoopOwn.pose): the fight shows that word in the phase\'s place, the body\'s act stays the phase\'s; the word gone, the phase again', () => {
    // A word of the test, said by no role: the frame hands on whatever the bag says.
    const WORD = 'a pose of the test';
    const where = fightOf('Marksman', false);
    const f = bossFixture({ level: where.level });
    const b = enter(f, where.fight);
    const role = rolesOn(FRAME)['Marksman']!;
    until(f, () => own(f).phase === 'role', 'the entry\'s end');
    const bag = ownOf<LoopOwn>(f.state.boss!, role.key);
    expect('pose' in bag).toBe(false);
    expect(f.state.boss!.pose).toBe(bag.phase);
    bag.pose = WORD;
    tick(f);
    expect(ownOf<LoopOwn>(f.state.boss!, role.key).pose).toBe(WORD);
    expect(f.state.boss!.pose).toBe(WORD);
    expect(b.act).toMatchObject({ state: stateOf(bag.phase), since: bag.from, until: bag.until });
    delete bag.pose;
    tick(f);
    expect(f.state.boss!.pose).toBe(bag.phase);
    expect(b.act).toMatchObject({ state: stateOf(bag.phase), since: bag.from, until: bag.until });
  });

  it('at the last boss\'s death the pose is none', () => {
    const f = bossFixture();
    const b = enter(f, 1);
    expect(f.state.boss!.last).toBe(true);
    boss.damage(f.state, f.ctx, b, { enemyId: b.id, amount: b.hp, weapon: 'test-weapon', crit: false });
    expect(f.state.boss!.stage).toBe('dead');
    expect(f.state.boss!.pose).toBe('');
    tick(f);
    expect(f.state.boss!.pose).toBe('');
  });
});

/** The first stronger Breaker of land 1. */
function strongBreaker(): { level: `LA${number}.${number}`; fight: number } {
  for (const lv of levels.find((l) => l.number === 1)!.levels) {
    const fight = lv.fights.findIndex((x) => x.role === 'Breaker' && x.strongerForm === true);
    if (fight >= 0) return { level: `LA1.${lv.level}`, fight };
  }
  throw new Error('land 1 has no stronger Breaker');
}
