// The Powder Keg's hit on an open body of the boss's (the lead's ruling bb47 of Dec 10, 2026, 4:40 PM MT, on
// the contract builder's finding of 4:29 PM MT on the real loop: LA1.7, an open boss took the opening's bonus
// on the Keg's hit, over the listed cap).
// The plan: game-plan/BALANCE-build.md l.124, the Powder Keg: "Against elite, giant, boss and lord
// respectively, `keg_large_hit_by_class` ..., pairs of max-HP share and HP cap. Send one pickup hit of
// `min(current_max_HP x share, HP cap)` ... Rot can amplify up to the same listed HP cap; phase gates still
// apply. No crit, opening, Shock or Smite."
// So: the Keg's hit on an open boss is the plain capped hit, and with Rot on the body it stays at or under
// the listed cap. Measured here for each open body the folder holds: the open middle boss, the open giant, the
// giant open from behind (the Bulwark Slam's recovery, ENEMIES-bosses.md l.662), the open part that shares its
// boss's bar (the Hammer Warden of Crossfire, LA6-ashen-citadel.md l.81), and the open lord (lords/frame.ts).
//
// The hit is built as the field sends it (src/sim/field/index.ts, usePickup): the weapon the field's own word
// of the Keg, an area hit from where the keg lay, no crit, the amount by the body's pair. The field's own
// sending, on the real loop, is the contract builder's test (tests/sim/integration/keg-ride.test.ts, O2855).
// Every number of the game is read from the data by its name.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { boss } from '../../../src/sim/boss/index';
import { PICKUP } from '../../../src/sim/field/index';
import { rotOn } from '../../../src/sim/weapons/frame';
import type { Enemy, EnemyHit, EnemyHitResult, LevelId, State, Vec } from '../../../src/sim/contract/index';
import { TEST_WEAPON, at, bossBody, bossFixture, enter, own, tick, until } from './helpers';
import type { BossFixture } from './helpers';
import * as lord from './lords/helpers';

/** This file's own limit for a test, in ms: it plays every kind of fight of the data to its first opening. A limit of the test, no number of the game. */
const KEG_TEST_MS = 120_000;
vi.setConfig({ testTimeout: KEG_TEST_MS });

/** The pairs' width: a share and a cap. */
const TWO = 1 + 1;
/** The large bodies in the order of keg_large_hit_by_class's pairs (BALANCE-build.md l.124). */
const LARGE = ['elite', 'giant', 'boss', 'lord'];

interface Reader { data: BossFixture['data'] }

/** The pair of a body, as the field reads it: a lord by its class of health, a part of the boss's as the boss, every other by its form. */
function pair(f: Reader, e: Enemy): { share: number; cap: number } {
  const pairs = f.data.numbers('keg_large_hit_by_class');
  const form = e.form === 'part' ? 'boss' : e.form;
  const large = LARGE.indexOf(e.hpClass === 'Lord' ? 'lord' : form);
  expect(large, `a large body: ${e.form}`).toBeGreaterThanOrEqual(0);
  return { share: pairs[large * TWO]!, cap: pairs[large * TWO + 1]! };
}

/** The amount the field sends: the lesser of the body's most health times the share, and the cap. */
function amountOf(f: Reader, e: Enemy): number {
  const p = pair(f, e);
  return Math.min(e.maxHp * p.share, p.cap);
}

/** The Keg's hit as the field sends it: from where the keg lay (by default where the knight stands). */
function keg(f: Reader & { state: State }, e: Enemy, from: Vec = f.state.rider.pos): EnemyHit {
  return { enemyId: e.id, amount: amountOf(f, e), weapon: PICKUP.keg, crit: false, kind: 'area', from: { x: from.x, y: from.y } };
}

/** A weapon's hit of the same amount: the teeth of each test (it takes the bonus where the Keg may not). */
function blow(f: Reader & { state: State }, e: Enemy, part: Partial<EnemyHit> = {}): EnemyHit {
  return { enemyId: e.id, amount: amountOf(f, e), weapon: TEST_WEAPON, crit: false, ...part };
}

const strike = (f: BossFixture, e: Enemy, h: EnemyHit): EnemyHitResult => boss.damage(f.state, f.ctx, e, h);

/** The amount the last `enemyHit` said. */
function said(f: { ctx: BossFixture['ctx'] }): number {
  const e = f.ctx.events.filter((x) => x.type === 'enemyHit').at(-1);
  if (!e || e.type !== 'enemyHit') throw new Error('no enemyHit');
  return e.amount;
}

/** Each kind of fight of a middle boss or a giant the levels hold, once a land, card and form. */
function fights(): { level: LevelId; fight: number; who: string; giant: string | undefined }[] {
  const out: { level: LevelId; fight: number; who: string; giant: string | undefined }[] = [];
  const seen = new Set<string>();
  for (const land of levels) {
    for (const lv of land.levels) {
      lv.fights.forEach((x, fight) => {
        if (x.lord === true) return;
        const key = `${land.number} ${x.card} ${x.strongerForm}`;
        if (seen.has(key)) return;
        seen.add(key);
        out.push({ level: `LA${land.number}.${lv.level}`, fight, who: `${x.who} (LA${land.number}.${lv.level}, fight ${fight})`, giant: x.giantOf?.[0] });
      });
    }
  }
  return out;
}

/** A fight in its ring, run with a still knight to its first opening; null where it ends or never opens (the Runner). */
function opened(level: LevelId, fight: number): BossFixture | null {
  const f = bossFixture({ level });
  enter(f, fight);
  // Many loops of a boss: a limit of the test, no number of the game.
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  for (let i = 0; i < limit; i++) {
    if (!f.state.boss || f.state.boss.stage !== 'fight') return null;
    if (f.state.boss.open) return f;
    tick(f);
  }
  return null;
}

/** A mark of Rot on a body, as the weapons lay it (weapons/frame.ts, addRot): read back by the weapons' own reader. */
function rot(f: BossFixture, e: Enemy): void {
  const bonus = f.data.number('status_rot_damage_taken');
  (e.status as unknown as { rot: { until: number; bonus: number; weapon: string }[] }).rot = [{ until: f.state.clock.tick + f.ctx.ticks(f.data.number('level_length_s')), bonus, weapon: TEST_WEAPON }];
  expect(rotOn(f.state, e)).toBe(bonus);
  expect(bonus).toBeGreaterThan(0);
}

describe('the Powder Keg on an open boss (BALANCE-build.md l.124: "No crit, opening, Shock or Smite")', () => {
  it('every middle boss and giant of the data that comes open takes the Keg\'s plain hit, min(most health x share, cap), where a weapon\'s hit of the same amount takes the opening\'s bonus', () => {
    let bosses = 0;
    let giants = 0;
    let capped = 0;
    for (const x of fights()) {
      const f = opened(x.level, x.fight);
      if (!f) continue;
      const twin = opened(x.level, x.fight)!;
      const body = bossBody(f);
      const amount = amountOf(f, body);
      const p = pair(f, body);
      const bonus = f.data.number(body.form === 'giant' ? 'open_bonus_giant' : 'open_bonus_boss');
      expect(bonus, x.who).toBeGreaterThan(0);
      // Both hits come from across the body from the knight: behind it, where the planted shield of a Giant
      // Heavy does not stand (ENEMIES-bosses.md l.662: its first opening is the Bulwark Slam's recovery).
      const across = (g: BossFixture): Vec => ({ x: bossBody(g).pos.x + bossBody(g).pos.x - g.state.rider.pos.x, y: bossBody(g).pos.y + bossBody(g).pos.y - g.state.rider.pos.y });
      // The teeth: the same amount by a weapon takes the bonus on the twin.
      expect(strike(twin, bossBody(twin), blow(twin, bossBody(twin), { kind: 'area', from: across(twin) })).dealt, `a weapon's hit, ${x.who}`).toBeCloseTo(amount * (1 + bonus));
      const before = body.hp;
      const out = strike(f, body, keg(f, body, across(f)));
      expect(out.killed, x.who).toBe(false);
      expect(out.dealt, `the Keg's hit, ${x.who}`).toBeCloseTo(amount);
      expect(out.dealt, `the cap, ${x.who}`).toBeLessThanOrEqual(p.cap);
      expect(said(f), x.who).toBe(out.dealt);
      expect(body.hp, x.who).toBeCloseTo(before - amount);
      expect(f.state.boss!.open, x.who).toBe(true);
      if (body.form === 'giant') giants++;
      else bosses++;
      if (body.maxHp * p.share >= p.cap) capped++;
    }
    // The teeth of the walk: bosses and giants came open, and some of them stand at the cap.
    expect(bosses).toBeGreaterThan(0);
    expect(giants).toBeGreaterThan(0);
    expect(capped).toBeGreaterThan(0);
  });

  it('with Rot on the open boss the Keg\'s hit stays at or under the listed cap: a boss whose share reaches the cap takes the cap and no more', () => {
    const where = fights().find((x) => {
      if (x.giant !== undefined) return false;
      const f = opened(x.level, x.fight);
      return f !== null && bossBody(f).maxHp * pair(f, bossBody(f)).share >= pair(f, bossBody(f)).cap;
    });
    if (!where) throw new Error('no open boss of the data reaches the cap');
    const f = opened(where.level, where.fight)!;
    const body = bossBody(f);
    rot(f, body);
    const cap = pair(f, body).cap;
    const out = strike(f, body, keg(f, body));
    expect(out.dealt).toBeLessThanOrEqual(cap);
    expect(out.dealt).toBeCloseTo(cap);
  });
});

describe('the Powder Keg on an open giant, and on the giant open from behind (ENEMIES-bosses.md l.662)', () => {
  /** A giant made of the Heavy in its ring: the first the data holds. */
  function heavy(): BossFixture {
    const where = fights().find((x) => x.giant === 'Heavy');
    if (!where) throw new Error('no giant made of the Heavy');
    const f = bossFixture({ level: where.level });
    enter(f, where.fight);
    expect(own(f).giant).toBe('Heavy');
    return f;
  }

  /** Run to the first tick of the Bulwark Slam's recovery; the knight stays where the fixture put him. */
  function slammed(f: BossFixture): void {
    until(f, () => own(f).phase === 'recovery' && own(f).attack === 'bulwark', 'the Bulwark Slam\'s recovery');
    expect(f.state.boss!.open).toBe(true);
  }

  /** A place behind the giant: across it from where its tell locked its aim. */
  function behind(f: BossFixture): Vec {
    const b = bossBody(f);
    return at(b.pos, own(f).aim + Math.PI, b.radius + b.radius);
  }

  it('in the Bulwark Slam\'s recovery a weapon\'s hit from behind takes open_bonus_giant, and the Keg\'s from behind is the plain capped hit; so is the Keg\'s from the front', () => {
    const f = heavy();
    slammed(f);
    const body = bossBody(f);
    const amount = amountOf(f, body);
    const bonus = f.data.number('open_bonus_giant');
    expect(bonus).toBeGreaterThan(0);
    const back = behind(f);
    const front = at(body.pos, own(f).aim, body.radius + body.radius);
    // The teeth: a weapon's area hit from behind takes the bonus; from the front it lands on the shield.
    expect(strike(f, body, blow(f, body, { kind: 'area', from: back })).dealt).toBeCloseTo(amount * (1 + bonus));
    expect(strike(f, body, blow(f, body, { kind: 'area', from: front })).dealt).toBeCloseTo(amount);
    const cap = pair(f, body).cap;
    const fromBehind = strike(f, body, keg(f, body, back));
    expect(fromBehind.dealt, 'the Keg from behind').toBeCloseTo(amount);
    expect(fromBehind.dealt).toBeLessThanOrEqual(cap);
    expect(said(f)).toBe(fromBehind.dealt);
    expect(strike(f, body, keg(f, body, front)).dealt, 'the Keg from the front').toBeCloseTo(amount);
  });

  it('with Rot on the giant open from behind the Keg\'s hit stays at or under the listed cap', () => {
    const f = heavy();
    slammed(f);
    const body = bossBody(f);
    rot(f, body);
    const out = strike(f, body, keg(f, body, behind(f)));
    expect(out.dealt).toBeLessThanOrEqual(pair(f, body).cap);
    expect(out.dealt).toBeCloseTo(amountOf(f, body));
  });
});

describe('the Powder Keg on an open part that shares its boss\'s bar (LA6-ashen-citadel.md l.81; index.ts, damage)', () => {
  /** The first fight of the data in which a part that shares the bar stands open with a still knight; the open part. */
  function staggered(): { f: BossFixture; part: Enemy } {
    for (const x of fights()) {
      if (x.giant !== undefined) continue;
      const f = bossFixture({ level: x.level });
      enter(f, x.fight);
      const shared = (): Enemy[] => f.state.enemies.filter((e) => !e.gone && e.id !== f.state.boss!.enemyId && e.ai['shared'] === true);
      const limit = f.ctx.ticks(f.data.number('level_length_s'));
      for (let i = 0; i < limit && f.state.boss?.stage === 'fight'; i++) {
        const open = shared().find((e) => e.ai['open'] === true);
        if (open) return { f, part: open };
        // A fight that has laid no such part by its first opening has none (shared-part.test.ts, (d)).
        if (f.state.boss.open && shared().length === [].length) break;
        tick(f);
      }
    }
    throw new Error('no fight of the data holds an open part that shares the bar');
  }

  it('the open part takes the Keg\'s plain hit off the one bar, where a weapon\'s hit of the same amount on it takes open_bonus_boss', () => {
    const { f, part } = staggered();
    const twin = staggered();
    const bonus = f.data.number('open_bonus_boss');
    const amount = amountOf(f, part);
    expect(f.state.boss!.open).toBe(false);
    expect(strike(twin.f, twin.part, blow(twin.f, twin.part)).dealt).toBeCloseTo(amount * (1 + bonus));
    const body = bossBody(f);
    const before = body.hp;
    const out = strike(f, part, keg(f, part));
    expect(out.dealt).toBeCloseTo(amount);
    expect(out.dealt).toBeLessThanOrEqual(pair(f, part).cap);
    expect(said(f)).toBe(out.dealt);
    expect(body.hp).toBeCloseTo(before - amount);
    expect(part.hp).toBe(body.hp);
  });
});

describe('the Powder Keg on an open lord (lords/frame.ts, damageLord: the same form, measured)', () => {
  /** A lord in his first opening: the knight rides round him, as hit-flags.test.ts rides. A quarter turn and a length of the test's own. */
  function open(): lord.LordFixture {
    const f = lord.lordFixture();
    lord.enter(f);
    const away = lord.lordBody(f).hurtRadius + lord.lordBody(f).radius;
    lord.until(f, () => {
      lord.rideRound(f, away, Math.PI / TWO);
      return f.state.boss!.open;
    }, 'an opening');
    return f;
  }

  // The lord's damage (src/sim/boss/lords/frame.ts, damageLord) is the lords' builder's file. Measured red on
  // Dec 10, 2026: land 1's open lord took the bonus on the Keg, over the listed cap. It stood here as an expected
  // fail (O2855) until the lords' cure (28de32b6, in ded58768) met this file: the mark is turned plain and its
  // row is out of tests/tools/skips.list.ts, by the lords' builder on the lead's ld181 of Dec 10, 2026, 6:35 PM
  // MT and the bosses' builder's yes of 5:21 PM MT.
  it('O2855, the lord (lords/frame.ts): the open lord takes the plain hit of the Keg, min(most health x share, cap), where the hit of a weapon of the same amount takes open_bonus_lord', () => {
    const f = open();
    const twin = open();
    const body = lord.lordBody(f);
    const amount = amountOf(f, body);
    const bonus = f.data.number('open_bonus_lord');
    expect(bonus).toBeGreaterThan(0);
    expect(body.hpClass).toBe('Lord');
    expect(f.modules.boss.damage(twin.state, twin.ctx, lord.lordBody(twin), blow(twin, lord.lordBody(twin))).dealt).toBeCloseTo(amount * (1 + bonus));
    const out = f.modules.boss.damage(f.state, f.ctx, body, keg(f, body));
    expect(out.dealt).toBeCloseTo(amount);
    expect(out.dealt).toBeLessThanOrEqual(pair(f, body).cap);
  });
});
