/**
 * BossFight.openIds (row O954; the contract, src/sim/contract/types.ts, BossFight.openIds, and its README,
 * "Two keys of a fight for t39": "the bodies of the fight that stand open in their own stagger, by Enemy id,
 * in id order ... Written by the boss module while such a body stands open and taken away when none does:
 * absent = none, never an empty list. `open` stays the loop's opening and the body of `enemyId`; this list is
 * the bodies open BESIDE it, and a body may stand in it while `open` is false. The scene flags each body in it
 * as it flags `enemyId` while `open` is true").
 *
 * The plan: game-plan/boss-cards/LA6-ashen-citadel.md l.81 "drops the struck warden into a 1.5 s open stagger
 * (`warden.crossfire_open_s` = 1.5, `open_bonus_boss`)", l.82 "earn a 1.5 s open punish window on the stunned
 * warden"; game-plan/ENEMIES-bosses.md l.98, the twins' one bar.
 *
 * What the frame holds as the body's own word is `ai.open === true` on a part that shares the bar (index.ts,
 * OPEN_WORD: a hit on it takes the opening's bonus). The list names exactly those bodies, by the tick's end.
 * The first tests lay a second body of the test's own beside a Bombardier; the last ride the Twin
 * Forge-Wardens' own fight through the frame, both forms. No number of the game is typed.
 */
import { describe, expect, it, vi } from 'vitest';
import { boss } from '../../../src/sim/boss/index';
import { bombardierOwn } from '../../../src/sim/boss/bombardier';
import { crossfire, crossfireOwn, hammerOf } from '../../../src/sim/boss/bombardier-la6';
import { addPart, isPart } from '../../../src/sim/boss/role';
import type { BossFight, Enemy, EnemyHit } from '../../../src/sim/contract/index';
import { TEST_WEAPON, bossFixture, enter, rideTo, tick, until } from './helpers';
import type { BossFixture } from './helpers';
import { fightOf } from './role-helpers';

/** This file's own limit for a test, in milliseconds: the last tests ride a fight through some of its loops. */
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

/** The Crossfire's stagger, by its name (LA6-ashen-citadel.md l.81). */
const CROSS = 'warden.crossfire_open_s';
/** The frame's two words on a part (index.ts, SHARED_WORD and OPEN_WORD). */
const SHARED = 'shared';
const OPEN = 'open';
/** How many openings of the loop the ride of the wardens' fight goes through: the test's own. */
const OPENINGS = 2;

const byId = (p: number, q: number): number => p - q;
const named = (fight: BossFight): number[] | undefined => fight.openIds;

/** A Bombardier in its ring with second bodies of the test's own beside it, each sharing the bar (the place and the size are the boss's own body's). */
function beside(parts: number): { f: BossFixture; fight: BossFight; first: Enemy; seconds: Enemy[] } {
  const where = fightOf('Bombardier', false);
  const f = bossFixture({ level: where.level });
  const first = enter(f, where.fight);
  const seconds: Enemy[] = [];
  for (let k = 1; k <= parts; k++) {
    const second = addPart(f.state, f.ctx, first, `twin${k}`, { x: first.pos.x + first.radius * (k + 1), y: first.pos.y }, first.radius, first.maxHp);
    second.ai[SHARED] = true;
    second.targetable = true;
    expect(isPart(f.state.boss!, second)).toBe(true);
    seconds.push(second);
  }
  return { f, fight: f.state.boss!, first, seconds };
}

describe('BossFight.openIds: the frame names the bodies that stand open beside the first (index.ts)', () => {
  it('absent while no second body is open; with the part\'s word it is the part\'s id by the tick\'s end, `open` not moved; the word off, the key is gone, never an empty list', () => {
    const { f, fight, seconds } = beside(1);
    const second = seconds[0]!;
    tick(f);
    expect('openIds' in fight).toBe(false);
    second.ai[OPEN] = true;
    expect(fight.open).toBe(false);
    tick(f);
    expect(named(fight)).toEqual([second.id]);
    expect(fight.open).toBe(false);
    // It stands as it is while the body stands open.
    tick(f);
    expect(named(fight)).toEqual([second.id]);
    second.ai[OPEN] = false;
    tick(f);
    expect('openIds' in fight).toBe(false);
  });

  it('in id order, whatever the order the bodies stand in the list; one closing leaves the other', () => {
    const { f, fight, seconds } = beside(2);
    const [a, b] = [seconds[0]!, seconds[1]!];
    expect(a.id).toBeLessThan(b.id);
    // The later body before the earlier in the state's list.
    const [ia, ib] = [f.state.enemies.indexOf(a), f.state.enemies.indexOf(b)];
    f.state.enemies[ia] = b;
    f.state.enemies[ib] = a;
    a.ai[OPEN] = true;
    b.ai[OPEN] = true;
    tick(f);
    expect(named(fight)).toEqual([a.id, b.id]);
    a.ai[OPEN] = false;
    tick(f);
    expect(named(fight)).toEqual([b.id]);
  });

  it('the first body is never in it: through the loop\'s own opening the key is absent, and with a second body open in it the list is that body alone', () => {
    const { f, fight, first, seconds } = beside(1);
    until(f, () => fight.open, 'the loop\'s opening');
    expect('openIds' in fight).toBe(false);
    seconds[0]!.ai[OPEN] = true;
    tick(f);
    expect(fight.open).toBe(true);
    expect(named(fight)).toEqual([seconds[0]!.id]);
    expect(named(fight)).not.toContain(first.id);
  });

  it('a body of the fight is one that shares the bar: a part without that word is not named though it says open, and a body gone is not named', () => {
    const { f, fight, seconds } = beside(2);
    const [a, b] = [seconds[0]!, seconds[1]!];
    delete a.ai[SHARED];
    a.ai[OPEN] = true;
    b.ai[OPEN] = true;
    tick(f);
    expect(named(fight)).toEqual([b.id]);
    b.gone = true;
    tick(f);
    expect('openIds' in fight).toBe(false);
  });

  it('the list names the bodies a hit on which takes the opening\'s bonus, and no other', () => {
    const { f, fight, first, seconds } = beside(2);
    const [a, b] = [seconds[0]!, seconds[1]!];
    b.ai[OPEN] = true;
    tick(f);
    const bonus = f.data.number('open_bonus_boss');
    const amount = first.maxHp / [first, a, b, first, a, b, first, a, b].length;
    const strike = (body: Enemy): number => {
      const h: EnemyHit = { enemyId: body.id, amount, weapon: TEST_WEAPON, crit: false };
      return boss.damage(f.state, f.ctx, body, h).dealt;
    };
    expect(named(fight)).toEqual([b.id]);
    expect(strike(b)).toBeCloseTo(amount * (1 + bonus));
    expect(strike(a)).toBeCloseTo(amount);
    expect(strike(first)).toBeCloseTo(amount);
  });
});

// ---------------------------------------------------------------------------------------------------
// The Twin Forge-Wardens' own fight, through the frame

/** The wardens' fight of the data in its ring, the knight standing in the ring's middle (the Hammer Warden walks up to him and the Lob thrown on him bursts on both). */
function wardens(strong: boolean): { f: BossFixture; fight: BossFight; first: Enemy } {
  const where = fightOf('Bombardier', strong, crossfire().land);
  const f = bossFixture({ level: where.level });
  const first = enter(f, where.fight);
  const fight = f.state.boss!;
  rideTo(f, { x: fight.ring!.x, y: fight.ring!.y });
  return { f, fight, first };
}

/** The second bodies of the fight that say open, in id order: what the list is to name. */
function openBeside(f: BossFixture, fight: BossFight): number[] {
  return f.state.enemies.filter((e) => !e.gone && e.id !== fight.enemyId && isPart(fight, e) && e.ai[SHARED] === true && e.ai[OPEN] === true).map((e) => e.id).sort(byId);
}

describe.each([['the plain form', false], ['the stronger form', true]] as const)('BossFight.openIds on the Twin Forge-Wardens\' fight, %s (LA6-ashen-citadel.md l.81, l.82)', (_form, strong) => {
  it('a Crossfire on the Hammer Warden: from that tick, for warden.crossfire_open_s, the list is his id alone and `open` is false; on the tick his stagger ends the key is gone', () => {
    const { f, fight, first } = wardens(strong);
    until(f, () => crossfireOwn(fight).crossfires > 0, 'a Crossfire');
    const hammer = hammerOf(f.state, fight)!;
    expect(crossfireOwn(fight).struck).toBe(hammer.id);
    expect(hammer.id).not.toBe(first.id);
    const from = f.state.clock.tick;
    const ends = bombardierOwn(fight).twin!.openUntil;
    expect(ends - from).toBe(f.ctx.ticks(f.data.number(CROSS)));
    for (;;) {
      expect(fight.open, `tick ${f.state.clock.tick - from} of his stagger`).toBe(false);
      expect(named(fight), `tick ${f.state.clock.tick - from} of his stagger`).toEqual([hammer.id]);
      tick(f);
      if (f.state.clock.tick >= ends) break;
    }
    expect(f.state.clock.tick).toBe(ends);
    expect(hammer.ai[OPEN]).toBe(false);
    expect('openIds' in fight).toBe(false);
  });

  it('through the fight to its later openings: at every tick\'s end the list is the second bodies that say open, in id order, absent with none; it is seen with `open` false and with `open` true, and `open` is seen without it', () => {
    const { f, fight, first } = wardens(strong);
    const seen = { alone: 0, both: 0, firstAlone: 0, none: 0 };
    let openings = 0;
    let was = false;
    until(f, () => {
      const want = openBeside(f, fight);
      if (want.length === 0) expect('openIds' in fight, `tick ${f.state.clock.tick}`).toBe(false);
      else expect(named(fight), `tick ${f.state.clock.tick}`).toEqual(want);
      expect(named(fight) ?? []).not.toContain(first.id);
      if (want.length > 0 && !fight.open) seen.alone += 1;
      else if (want.length > 0) seen.both += 1;
      else if (fight.open) seen.firstAlone += 1;
      else seen.none += 1;
      if (fight.open && !was) openings += 1;
      was = fight.open;
      return openings > OPENINGS;
    }, 'the fight\'s later openings');
    expect(seen.alone).toBeGreaterThan(0);
    expect(seen.both).toBeGreaterThan(0);
    expect(seen.firstAlone).toBeGreaterThan(0);
    expect(seen.none).toBeGreaterThan(0);
  });
});
