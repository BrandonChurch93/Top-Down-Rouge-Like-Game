// A part that shares its boss's bar (the lead's rulings of Dec 3, 2026, 9:06 PM MT, on Crossfire:
// game-plan/boss-cards/LA6-ashen-citadel.md l.81 "their shared health bar"). One word on a part,
// `ai.shared === true` (role.ts lays a part; the word is the role's to set): a weapon's hit on such a part
// goes down the boss's own path against the boss's bar. The bonus is the struck body's alone: `fight.open`
// for the fight's first body, the part's own `ai.open === true` for the part. The event is said with the
// struck body's id; the death is once, through the frame's `die`. The part's hp and maxHp are kept equal to
// the boss's (PICK, taken by the lead), so that a reader of either body reads the one bar.
//
// The tests the lead asked for by letter: (a) the damage is counted once, whichever body is struck; (b) the
// kill is counted once and the fight ends once; (c) an overkill on the shared part takes the bar to 0 and no
// lower; (d) which fights of the data take the branch: the Bombardier of Crossfire's land alone, with its one
// Hammer Warden (bombardier-la6.ts, J2's HOOK 5 of Dec 4, 2026), and no other.
//
// The second body of (a) to (c) is the test's own: its place and its size are the boss's own body's, no
// number of the game.
import { describe, expect, it } from 'vitest';
import { levels } from '../../../src/data/index';
import { boss } from '../../../src/sim/boss/index';
import { HAMMER, crossfire } from '../../../src/sim/boss/bombardier-la6';
import { addPart, isPart, partName } from '../../../src/sim/boss/role';
import type { Enemy, EnemyHit, LevelId, SimEvent } from '../../../src/sim/contract/index';
import { TEST_WEAPON, bossFixture, enter, own, tick } from './helpers';
import type { BossFixture } from './helpers';
import { fightOf } from './role-helpers';

/** The time the test that rides every middle boss's fight may take: a test's own clock, no number of the game. */
const EVERY_FIGHT_MS = 120_000;

type HitSaid = Extract<SimEvent, { type: 'enemyHit' }>;

/** The body whose card names the pair: the Bombardier of the land of Crossfire, in its ring, with the test's second body beside it. */
function pair(strong = false): { f: BossFixture; first: Enemy; second: Enemy } {
  const where = fightOf('Bombardier', strong);
  const f = bossFixture({ level: where.level });
  const first = enter(f, where.fight);
  expect(own(f).kind).toBe('role');
  const second = addPart(f.state, f.ctx, first, 'twin', { x: first.pos.x + first.radius * [first, first, first].length, y: first.pos.y }, first.radius, first.maxHp);
  second.ai['shared'] = true;
  second.targetable = true;
  expect(isPart(f.state.boss!, second)).toBe(true);
  return { f, first, second };
}

function strike(f: BossFixture, body: Enemy, amount: number): { dealt: number; killed: boolean } {
  const h: EnemyHit = { enemyId: body.id, amount, weapon: TEST_WEAPON, crit: false };
  return boss.damage(f.state, f.ctx, body, h);
}

const hitsSaid = (f: BossFixture, from = 0): HitSaid[] => f.ctx.events.slice(from).filter((e): e is HitSaid => e.type === 'enemyHit');

describe('a part that shares its boss\'s bar (index.ts, damage)', () => {
  it('(a) a hit on either body lowers the one bar once: the result, the one event with the struck body\'s id, and both bodies\' health after it', () => {
    const { f, first, second } = pair();
    const full = first.maxHp;
    const amount = full / [first, second, first, second].length;
    for (const [struck, n] of [[second, 1], [first, 2], [second, 3]] as const) {
      const from = f.ctx.events.length;
      const out = strike(f, struck, amount);
      expect(out).toEqual({ dealt: amount, killed: false });
      expect(hitsSaid(f, from).map((e) => [e.id, e.amount])).toEqual([[struck.id, amount]]);
      expect(first.hp).toBeCloseTo(full - amount * n);
      expect(second.hp).toBe(first.hp);
      expect(second.maxHp).toBe(first.maxHp);
    }
    // All that was said taken together is what the bar lost.
    const all = hitsSaid(f).reduce((sum, e) => sum + e.amount, 0);
    expect(all).toBeCloseTo(full - first.hp);
  });

  it('(a) the bonus is the struck body\'s alone: the open part takes it while the boss stands closed, and the open boss takes it while the part does not', () => {
    const { f, first, second } = pair();
    const bonus = f.data.number('open_bonus_boss');
    const amount = first.maxHp / [first, second, first, second, first, second, first, second].length;
    expect(f.state.boss!.open).toBe(false);
    // The part closed, the boss closed: plain.
    expect(strike(f, second, amount).dealt).toBeCloseTo(amount);
    // The part open (the role's word for the 1.5 s of the card): its hit takes the bonus, the boss's does not.
    second.ai['open'] = true;
    expect(strike(f, second, amount).dealt).toBeCloseTo(amount * (1 + bonus));
    expect(strike(f, first, amount).dealt).toBeCloseTo(amount);
    second.ai['open'] = false;
    // The boss open, the part closed: the boss's hit takes it, the part's does not.
    while (!f.state.boss!.open) {
      tick(f);
      expect(f.state.clock.tick).toBeLessThan(f.ctx.ticks(f.data.number('level_length_s')));
    }
    const before = first.hp;
    expect(strike(f, second, amount).dealt).toBeCloseTo(amount);
    expect(strike(f, first, amount).dealt).toBeCloseTo(amount * (1 + bonus));
    expect(first.hp).toBeCloseTo(before - amount - amount * (1 + bonus));
    expect(second.hp).toBe(first.hp);
  });

  it('(b) and (c) a hit on the part of more than the bar holds: the bar goes to 0 and no lower, the kill is one, the fight ends once, and a second hit on the same tick does nothing', () => {
    const { f, first, second } = pair();
    const fight = f.state.boss!;
    const had = first.hp;
    const from = f.ctx.events.length;
    const out = strike(f, second, had * [first, second].length);
    expect(out).toEqual({ dealt: had, killed: true });
    expect(first.hp).toBe(0);
    expect(second.hp).toBe(0);
    expect(fight.stage).toBe('dead');
    expect(hitsSaid(f, from).map((e) => [e.id, e.amount])).toEqual([[second.id, had]]);
    // One death: the boss's, by the enemies' kill; the part fades with no kill and no reward.
    const deaths = f.calls.killed.length + f.ctx.events.slice(from).filter((e) => e.type === 'enemyKilled').length;
    expect(deaths).toBe(1);
    expect(f.calls.killed.filter((k) => k.id === second.id)).toEqual([]);
    expect(f.ctx.events.slice(from).filter((e) => e.type === 'enemyKilled' && e.id === second.id)).toEqual([]);
    expect(f.state.fightsDone).toEqual([fight.fight]);
    expect(f.state.stats.bossKillTicks).toEqual([f.state.clock.tick]);
    expect(second.gone).toBe(true);
    // The same tick, another weapon on either body: nothing.
    const again = f.ctx.events.length;
    expect(strike(f, second, had)).toEqual({ dealt: 0, killed: false });
    expect(strike(f, first, had)).toEqual({ dealt: 0, killed: false });
    expect(f.ctx.events.slice(again)).toEqual([]);
    expect(f.state.fightsDone).toEqual([fight.fight]);
    expect(f.state.stats.bossKillTicks).toHaveLength(1);
  });

  it('(b) the killing hit on the boss\'s own body takes the part with it: its health is the bar\'s, 0, and it is gone with no kill', () => {
    const { f, first, second } = pair();
    const out = strike(f, first, first.hp);
    expect(out.killed).toBe(true);
    expect(second.hp).toBe(0);
    expect(second.gone).toBe(true);
    expect(f.calls.killed.filter((k) => k.id === second.id)).toEqual([]);
  });

  it('what a tick takes off the bar by no weapon (a role\'s own share of a blast: bombardier.ts, selfBlast) is on the part by the tick\'s end', () => {
    const { f, first, second } = pair();
    // As the role's share does: the body's health lowered by the role itself, no hit through the frame.
    first.hp -= first.maxHp * f.data.number('bombardier.self_blast_share');
    expect(second.hp).not.toBe(first.hp);
    tick(f);
    expect(second.hp).toBe(first.hp);
    expect(second.maxHp).toBe(first.maxHp);
  });

  it('a part with no such word keeps a bar of its own, as before: the boss\'s bar is not touched', () => {
    const { f, first, second } = pair();
    delete second.ai['shared'];
    const amount = second.maxHp / [first, second].length;
    expect(strike(f, second, amount)).toEqual({ dealt: amount, killed: false });
    expect(first.hp).toBe(first.maxHp);
    expect(second.hp).toBe(second.maxHp - amount);
  });

  it('the fight names every body of the one bar (contract, BossFight.enemyIds, B10: "in id order, `enemyId` among them"): both ids by the tick\'s end, and from a hit', () => {
    const { f, first, second } = pair();
    const fight = f.state.boss!;
    // The second body was laid after the tick's step: nothing is told yet.
    expect('enemyIds' in fight).toBe(false);
    tick(f);
    const ids = [first.id, second.id].sort((p, q) => p - q);
    expect(fight.enemyIds).toEqual(ids);
    expect(fight.enemyIds).toContain(fight.enemyId);
    // A hit tells it too, on a fight no tick has told yet.
    const other = pair();
    expect('enemyIds' in other.f.state.boss!).toBe(false);
    strike(other.f, other.second, other.first.maxHp / [other.first, other.second].length);
    expect(other.f.state.boss!.enemyIds).toEqual([other.first.id, other.second.id].sort((p, q) => p - q));
  });

  it('absent = the one body of `enemyId`: a part with no such word is never named, and the key is gone on the tick the sharing part is', () => {
    const { f, first, second } = pair();
    const fight = f.state.boss!;
    tick(f);
    expect(fight.enemyIds).toHaveLength([first, second].length);
    // The word taken off the part (a role's to do): the fight is the one body's again.
    delete second.ai['shared'];
    tick(f);
    expect('enemyIds' in fight).toBe(false);
    // Back on, and the part itself gone.
    second.ai['shared'] = true;
    tick(f);
    expect(fight.enemyIds).toHaveLength([first, second].length);
    second.gone = true;
    tick(f);
    expect('enemyIds' in fight).toBe(false);
  });

  it('(d) the one fight of the data that lays a part sharing the bar is the Bombardier of Crossfire\'s land, with one such part, the Hammer Warden; every other middle boss lays none and names no second body: two loops of each fight, the rider standing', () => {
    // The land and the role of the card that lays the second body (bombardier-la6.ts): read off the card, not typed.
    const card = crossfire();
    const seen = new Set<string>();
    let fights = 0;
    let parts = 0;
    let twins = 0;
    for (const land of levels) {
      for (const lv of land.levels) {
        lv.fights.forEach((x, fight) => {
          if (x.lord === true || (x.role === undefined && x.giantOf === undefined)) return;
          const key = `${land.number} ${x.card} ${x.strongerForm}`;
          if (seen.has(key)) return;
          seen.add(key);
          const level: LevelId = `LA${land.number}.${lv.level}`;
          const who = `${x.who} of ${level}`;
          const pairs = land.number === card.land && x.role === card.role;
          const f = bossFixture({ level });
          const body = enter(f, fight);
          const limit = f.ctx.ticks(f.data.number('level_length_s'));
          const loops = (): number => {
            const bag = Object.values(f.state.boss?.own ?? {}).find((b) => typeof b === 'object' && b !== null && 'phase' in b && 'loop' in b) as { loop: number } | undefined;
            return own(f).kind === 'role' ? bag?.loop ?? 0 : own(f).loop;
          };
          // The id of the part that shares the bar, once it stands: it is one body from then on.
          let twin = -1;
          let stood = 0;
          for (let i = 0; i < limit && f.state.boss && f.state.boss.stage === 'fight' && !body.gone && loops() < [0, 1].length; i++) {
            tick(f);
            const fightNow = f.state.boss;
            const sharing: Enemy[] = [];
            for (const e of f.state.enemies) {
              if (e.owner !== 'boss' || e.id === body.id || e.gone) continue;
              if (e.form === 'part') parts += 1;
              if (e.ai['shared'] !== undefined) sharing.push(e);
            }
            if (!pairs) {
              expect(sharing.map((e) => e.id), `${who}: a body of the boss's that shares its bar`).toEqual([]);
              expect(fightNow !== null && 'enemyIds' in fightNow, `${who}: the fight names more bodies than its one`).toBe(false);
              continue;
            }
            if (sharing.length === 0) {
              // Not laid yet: the fight is the one body's, and none was laid before.
              expect(twin, `${who}: the sharing part is gone before the death`).toBe(-1);
              expect(fightNow !== null && 'enemyIds' in fightNow, `${who}: a second body named before it stands`).toBe(false);
              continue;
            }
            expect(sharing, `${who}: the parts that share the bar`).toHaveLength(1);
            const part = sharing[0]!;
            if (twin < 0) twin = part.id;
            expect(part.id, `${who}: the sharing part is one body`).toBe(twin);
            expect(part.ai['shared'], who).toBe(true);
            expect(partName(part), who).toBe(HAMMER);
            expect(isPart(fightNow!, part), who).toBe(true);
            // Both bodies, in id order, on every tick it stands, the tick it is laid on among them; one bar.
            expect(fightNow!.enemyIds, `${who}: the bodies of the one bar`).toEqual([body.id, part.id].sort((p, q) => p - q));
            expect([part.hp, part.maxHp], `${who}: the part's bar is the boss's`).toEqual([body.hp, body.maxHp]);
            stood += 1;
          }
          if (pairs) {
            expect(stood, `${who}: the ticks its sharing part stood`).toBeGreaterThan(0);
            twins += 1;
          }
          fights += 1;
        });
      }
    }
    expect(twins).toBeGreaterThan(0);
    expect(fights).toBeGreaterThan(twins);
    console.log(`READING shared parts: ${fights} fights of middle bosses ridden two loops; ticks a part stood: ${parts}; fights with a part that shares its boss's bar: ${twins}, each the ${card.role} of land ${card.land} with its ${HAMMER}`);
    expect(fights).toBeGreaterThan(0);
  }, EVERY_FIGHT_MS);
});
