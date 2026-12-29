// C1 of work/PHASE-2-MAP.md, 3.1, for the Iron Snares (game-plan/BALANCE-weapons.md l.603 to l.652): the
// `One target` and `Crowd` columns of the plan's check for ranks 1 to 5 and the evolved row; the line behind
// the knight, the arming, the trigger, the snap with its root and Bleed, the armed life and the most alive;
// the Maw's ring, pull and bites; Area, Duration, attack speed, Quiver. Every expected number is read from
// the data or computed from settings.
import { describe, expect, it } from 'vitest';
import { cos, sin } from '../../../src/core/math';
import { proseNumber, settingNumber } from '../../../src/data/index';
import type { Enemy, Fixture } from '../../../src/sim/contract/index';
import { DEG, facingAngle, LEFT } from '../../../src/sim/weapons/frame';
import { weapons } from '../../../src/sim/weapons/index';
import { cards } from '../../../src/sim/cards/index';
import { planWord, planWords } from '../../../src/sim/weapons/plan_words';
import { checkRows, checkTolerance, crowdReads, forward, rideStraight, rowSetting, run, settled, still, testEnemies, weaponFixture } from './helper';
import type { CheckRow, Landed, WeaponFixture } from './helper';

const ID = 'iron_snares';
const rows = checkRows(ID);
const evolved = rows.at(-1)!;
const base = rows.filter((r) => r.form === 'base');
const cooldown = (r: CheckRow) => rowSetting('w_snares_cooldown_s', r);
const count = (r: CheckRow) => rowSetting('w_snares_count', r);
const damage = (r: CheckRow) => rowSetting('w_snares_damage', r);
const snapL = (r: CheckRow) => rowSetting('w_snares_snap_radius_L', r);
const rootS = (r: CheckRow) => rowSetting('w_snares_root_s', r);
const bleedS = (r: CheckRow) => rowSetting('w_snares_bleed_s', r);
const bites = settingNumber('w_snares_bites_evolved');
const trigger = settingNumber('w_snares_trigger_radius_L');
const first = planWord('w_snares_line_first_L');
const gap = planWord('w_snares_line_gap_L');

const blows = (fx: WeaponFixture) => fx.hits.filter((h) => h.kind !== 'status');
const dropAt = (fx: Fixture) => fx.ctx.ticks(settingNumber('w_snares_windup_s'));
const armAt = (fx: Fixture) => dropAt(fx) + fx.ctx.ticks(planWord('w_snares_armed_after_s'));
const snares = (fx: WeaponFixture) => (fx.slot.own['snares'] ?? []) as { x: number; y: number; sprungAt: number }[];
/** One Bleed tick of one snap a cooldown: how far a flow counted unbroken may stand from ticks (greatsword.test.ts). */
const bleedTick = (r: CheckRow, hits: number) =>
  (hits * settingNumber('status_bleed_dps_share') * damage(r) * settingNumber('status_dot_tick_s')) / cooldown(r);

/** The place of snare `i` of a base row's drop, as an offset from the knight at the drop. */
const behind = (fx: Fixture, i: number) => -(first + i * gap) * forward(fx).x;

it('keeps the armed snap and its painted reach through rank and relic picks', () => {
  const r = base[0]!;
  const fx = weaponFixture(ID, r.rank);
  run(fx, armAt(fx) + 1);
  const armed = fx.state.shapes!.find(sh => sh.weapon === ID && sh.phase === 'armed')!;
  const x = behind(fx, 0);
  for (const item of [ID, ID, ID, 'relic_grimoire', 'relic_whetstone']) cards.grant(fx.state, fx.ctx, item);
  expect(fx.slot.rank).toBe(4);
  expect(fx.state.build.derived.areaMult).toBeGreaterThan(1);
  const on = still(fx, x, 0);
  const beyond = still(fx, x, snapL(r) * (1 + fx.state.build.derived.areaMult) / 2);
  const now = fx.state.clock.tick;
  run(fx, 1);
  expect(blows(fx).map(hit => hit.enemyId)).toEqual([on.id]);
  expect(beyond.status['rootUntil']).toBeUndefined();
  expect(on.status['rootUntil']).toBe(now + fx.ctx.ticks(rootS(r)));
  expect(on.status['bleed']).toMatchObject([{ basis: damage(r), until: now + fx.ctx.ticks(bleedS(r)) }]);
  expect(fx.state.shapes!.find(sh => sh.id === armed.id)).toMatchObject({
    phase: 'live', shape: { kind: 'circle', r: snapL(r) },
  });
  const next = base[3]!;
  const reach = snapL(next) * fx.state.build.derived.areaMult;
  for (let i = 0; i < fx.ctx.ticks(cooldown(next)) + armAt(fx) && !beyond.status['rootUntil']; i++) run(fx, 1);
  const caught = blows(fx).find(hit => hit.enemyId === beyond.id)!;
  expect(beyond.status['rootUntil']).toBe(caught.tick + fx.ctx.ticks(rootS(next)));
  expect(beyond.status['bleed']).toMatchObject([{
    basis: damage(next) * fx.state.build.derived.damageMult, until: caught.tick + fx.ctx.ticks(bleedS(next)),
  }]);
  expect(fx.state.shapes!.find(sh => sh.weapon === ID && sh.phase === 'live')?.shape).toMatchObject({ r: reach });
});

/** The place of jaw `i` of the Maw's drop, as an offset from the knight. */
function jaw(fx: Fixture, i: number, ring = planWord('w_snares_ring_L_evolved')): { x: number; y: number } {
  const a = facingAngle(fx.state) + LEFT * planWords('w_snares_ring_deg_evolved')[i]! * DEG;
  return { x: cos(a) * ring, y: sin(a) * ring };
}

/**
 * The rows of the ranks: the knight rides straight and `n` foes follow his track in one clump, far enough
 * behind the drop's last snare that every snare is armed when they come to it (BALANCE-weapons.md l.626, "A
 * foe following the knight's track walks over every snare of a drop").
 */
function followed(r: CheckRow, n: number): number {
  const fx = weaponFixture(ID, r.rank, r.form);
  const speed = fx.state.build.derived.mountSpeed;
  const back = first + (count(r) - 1) * gap + trigger + speed * (settingNumber('w_snares_windup_s') + planWord('w_snares_armed_after_s')) * (1 + 1);
  expect(back / speed).toBeLessThan(settingNumber('w_snares_armed_s'));
  for (let i = 0; i < n; i++) still(fx, -back * forward(fx).x, 0);
  return settled(fx, cooldown(r), rideStraight);
}

/** The Maw: the knight stands, and `n` foes stand on the jaws' places, one after another round the ring. */
function onJaws(r: CheckRow, n: number): number {
  const fx = weaponFixture(ID, r.rank, r.form);
  for (let i = 0; i < n; i++) {
    const at = jaw(fx, i % count(r));
    still(fx, at.x, at.y);
  }
  return settled(fx, cooldown(r));
}

const measure = (r: CheckRow, n: number) => (r.form === 'evolved' ? onJaws(r, n) : followed(r, n));

describe('the Iron Snares against the plan\'s check (check_weapons.py)', () => {
  it('the check holds its five ranks and its evolved row', () => {
    expect(rows.length).toBe(settingNumber('rank_cap') + 1);
    expect(evolved.form).toBe('evolved');
  });

  for (const r of rows) {
    const hits = r.form === 'evolved' ? bites : count(r);
    it(`${r.label}: one target takes the One target column, ${r.one} (${r.form === 'evolved' ? 'a body on a jaw' : 'a foe following the knight\'s track'})`, () => {
      expect(Math.abs(measure(r, 1) - r.one)).toBeLessThanOrEqual(r.unit + bleedTick(r, hits));
    });
    it(`${r.label}: a crowd takes the Crowd column, ${r.crowd}`, () => {
      expect(crowdReads(r, (n) => measure(r, n)).off).toBeLessThanOrEqual(checkTolerance());
    });
  }
});

describe('the Iron Snares: the drop, the arming, the snap', () => {
  for (const r of base) {
    it(`${r.label}: the row's snares land at the wind-up's end in a line straight behind the knight, and stay on the ground`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const from = { ...fx.state.rider.pos };
      run(fx, dropAt(fx));
      expect(snares(fx).length).toBe(0);
      run(fx, 1);
      expect(snares(fx).map((s) => s.x - from.x)).toEqual(Array.from({ length: count(r) }, (_, i) => behind(fx, i)));
      for (const s of snares(fx)) expect(s.y).toBe(from.y);
      const before = snares(fx).map((s) => s.x);
      run(fx, armAt(fx), rideStraight);
      expect(snares(fx).map((s) => s.x)).toEqual(before);
    });

    it(`${r.label}: a snare springs no sooner than it is armed; the snap hits every foe in its radius once, roots it and lays the row's Bleed`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const on = still(fx, behind(fx, 0), 0);
      // Inside the snap, outside the trigger, and nearer the first snare than the second's trigger.
      const near = still(fx, behind(fx, 0), (trigger + snapL(r)) / 2);
      const out = still(fx, behind(fx, 0), -(snapL(r) + trigger));
      run(fx, armAt(fx));
      expect(fx.hits.length).toBe(0);
      run(fx, fx.ctx.ticks(settingNumber('w_snares_hit_s')) + 1);
      const hits = blows(fx);
      expect(hits.map((h) => h.enemyId)).toEqual([on.id, near.id]);
      for (const h of hits) {
        expect(h.tick).toBe(armAt(fx));
        expect(h.amount).toBe(damage(r));
        expect(h.kind).toBe('area');
      }
      for (const e of [on, near]) {
        expect(e.status['rootUntil']).toBe(armAt(fx) + fx.ctx.ticks(rootS(r)));
        const stacks = e.status['bleed'] as { until: number }[];
        expect(stacks.length).toBe(settingNumber('w_snares_bleed_stacks_per_hit'));
        expect(stacks[0]!.until).toBe(armAt(fx) + fx.ctx.ticks(bleedS(r)));
      }
      expect(fx.hits.some((h) => h.enemyId === out.id)).toBe(false);
      // The sprung snare is gone; the others of the drop wait.
      expect(snares(fx).length).toBe(count(r) - 1);
    });
  }

  const r = rows[0]!;

  it('a foe whose hurt circle does not touch the trigger springs nothing, though it stands in the snap\'s radius', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    still(fx, behind(fx, 0), (trigger + snapL(r)) / 2);
    run(fx, fx.ctx.ticks(cooldown(r)));
    expect(fx.hits.length).toBe(0);
    expect(snares(fx).length).toBe(count(r));
  });

  it('a body that comes into the snap while it is live is hit; one that comes after is not', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    still(fx, behind(fx, 0), 0);
    const late = still(fx, behind(fx, 0), snapL(r) + snapL(r));
    const after = still(fx, behind(fx, 0), -(snapL(r) + snapL(r)));
    const live = fx.ctx.ticks(settingNumber('w_snares_hit_s'));
    run(fx, armAt(fx) + live - 1);
    late.pos.y = fx.state.rider.pos.y + snapL(r) / 2;
    run(fx, 1);
    after.pos.y = fx.state.rider.pos.y - snapL(r) / 2;
    run(fx, live);
    expect(blows(fx).filter((h) => h.enemyId === late.id).length).toBe(1);
    expect(blows(fx).filter((h) => h.enemyId === late.id)[0]!.tick).toBe(armAt(fx) + live - 1);
    expect(fx.hits.some((h) => h.enemyId === after.id)).toBe(false);
  });

  it('a boss springs a snare like any foe and takes the full hit; its root is a short slow', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const boss = still(fx, behind(fx, 0), 0, 'boss');
    run(fx, armAt(fx) + 1);
    expect(blows(fx).map((h) => h.amount)).toEqual([damage(r)]);
    expect(boss.status['rootUntil']).toBeUndefined();
    const slow = boss.status['slow'] as { until: number; loss: number };
    expect(slow.loss).toBe(settingNumber('hard_body_control_slow'));
    expect(slow.until).toBe(armAt(fx) + fx.ctx.ticks(rootS(r) * settingNumber('elite_push_root_share')));
  });

  // The manager's BUILD-53 point 7 (b): under ground nothing new roots a body (game-plan/BALANCE-weapons.md
  // l.618, "a foe whose hurt circle touches this circle springs the snare"; ENEMIES-behaviours.md l.462,
  // "Underground, body has no contact and ordinary hits miss"). A body under ground is one not targetable.
  it('a body that is not targetable springs no snare, though it lies on it for the whole cooldown', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const under = still(fx, behind(fx, 0), 0);
    under.targetable = false;
    run(fx, fx.ctx.ticks(cooldown(r)));
    expect(fx.hits.length).toBe(0);
    expect(snares(fx).length).toBe(count(r));
    expect(under.status).toEqual({});
  });

  it('a snare another foe springs hits, roots and bleeds no body in its snap that is not targetable', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const on = still(fx, behind(fx, 0), 0);
    const under = still(fx, behind(fx, 0), (trigger + snapL(r)) / 2);
    under.targetable = false;
    run(fx, armAt(fx) + fx.ctx.ticks(settingNumber('w_snares_hit_s')) + 1);
    expect(blows(fx).map((h) => h.enemyId)).toEqual([on.id]);
    expect(on.status['rootUntil']).toBe(armAt(fx) + fx.ctx.ticks(rootS(r)));
    expect(under.status).toEqual({});
  });

  it('a snare that nothing springs vanishes when its armed life is over; Duration lengthens it', () => {
    const life = (mult: number): number => {
      const fx = weaponFixture(ID, r.rank, r.form);
      fx.state.build.derived.durationMult = mult;
      // Past the first drop's wind-up: the first snare is the oldest on the ground.
      run(fx, dropAt(fx) + 1);
      const x = snares(fx)[0]!.x;
      let ticks = 0;
      // The knight rides on, so no later drop lands where the first lay.
      while (snares(fx).some((s) => s.x === x) && ticks < fx.ctx.ticks(settingNumber('w_snares_armed_s') * mult) * (1 + 1)) {
        run(fx, 1, rideStraight);
        ticks += 1;
      }
      return ticks;
    };
    const fx = weaponFixture(ID, r.rank, r.form);
    const armed = fx.ctx.ticks(planWord('w_snares_armed_after_s'));
    expect(life(1)).toBe(armed + fx.ctx.ticks(settingNumber('w_snares_armed_s')));
    const more = 1 + settingNumber('up_attack_speed');
    expect(life(more)).toBe(armed + fx.ctx.ticks(settingNumber('w_snares_armed_s') * more));
  });

  it('no more than w_snares_max_alive wait on the ground: the oldest vanishes for a new one', () => {
    const top = rows.at(-1 - 1)!;
    const most = settingNumber('w_snares_max_alive');
    const fx = weaponFixture(ID, top.rank, top.form);
    // A life long enough that only the cap takes a snare away.
    fx.state.build.derived.durationMult = most;
    const drops = Math.ceil(most / count(top)) + 1;
    let seen = 0;
    let oldest: number | undefined;
    run(fx, drops * fx.ctx.ticks(cooldown(top)), (f) => {
      rideStraight(f);
      seen = Math.max(seen, snares(fx).length);
      oldest ??= snares(fx)[0]?.x;
    });
    expect(count(top) * drops).toBeGreaterThan(most);
    expect(seen).toBe(most);
    expect(snares(fx).length).toBe(most);
    // The first drop's first snare, the oldest, is gone.
    expect(oldest).toBeDefined();
    expect(snares(fx).some((s) => s.x === oldest)).toBe(false);
  });

  it('attack speed shortens the cooldown; Quiver adds no snare', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const rate = 1 + settingNumber('up_attack_speed');
    fx.state.build.derived.attackRateMult = rate;
    const period = fx.ctx.ticks(cooldown(r) / rate);
    expect(period).toBeLessThan(fx.ctx.ticks(cooldown(r)));
    run(fx, period + 1);
    expect(fx.slot.own['attackNo']).toBe(1 + 1);

    const quiver = weaponFixture(ID, r.rank, r.form);
    quiver.state.build.relics = [{ item: 'relic_quiver', rank: settingNumber('rank_cap'), form: 'base' as const, since: 0, own: {} }];
    weapons.rebuild(quiver.state, quiver.ctx);
    expect(quiver.state.build.derived.extraCount).toBeGreaterThan(0);
    run(quiver, dropAt(quiver) + 1);
    expect(snares(quiver).length).toBe(count(r));
  });

  it('Area scales the snap radius', () => {
    const area = settingNumber('area_mult_cap');
    const struck = (mult: number): number => {
      const fx = weaponFixture(ID, r.rank, r.form);
      fx.state.build.derived.areaMult = mult;
      still(fx, behind(fx, 0), 0);
      const wide = still(fx, behind(fx, 0), (snapL(r) + snapL(r) * area) / 2);
      run(fx, armAt(fx) + 1);
      return blows(fx).filter((h) => h.enemyId === wide.id).length;
    };
    expect(struck(1)).toBe(0);
    expect(struck(area)).toBe(1);
  });
});

describe('the Iron Snares: the Maw of the Pit', () => {
  const r = evolved;
  const gapTicks = (fx: Fixture) => fx.ctx.ticks(settingNumber('w_snares_bite_gap_s_evolved'));

  it('the row\'s jaws land in a ring round the knight, evenly from the first angle off the facing; Area scales the ring', () => {
    for (const mult of [1, settingNumber('area_mult_cap')]) {
      const fx = weaponFixture(ID, r.rank, r.form);
      fx.state.build.derived.areaMult = mult;
      const from = { ...fx.state.rider.pos };
      run(fx, dropAt(fx) + 1);
      expect(snares(fx).length).toBe(count(r));
      snares(fx).forEach((s, i) => {
        const at = jaw(fx, i, planWord('w_snares_ring_L_evolved') * mult);
        expect(s.x - from.x).toBeCloseTo(at.x);
        expect(s.y - from.y).toBeCloseTo(at.y);
      });
    }
  });

  it('a jaw that springs bites its count of times, a gap apart, each bite the row\'s hit, root and Bleed', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const at = jaw(fx, 0);
    const foe = still(fx, at.x, at.y);
    const last = armAt(fx) + (bites - 1) * gapTicks(fx);
    run(fx, last + 1);
    const hits = blows(fx);
    expect(hits.length).toBe(bites);
    expect(hits.map((h) => h.tick)).toEqual(Array.from({ length: bites }, (_, i) => armAt(fx) + i * gapTicks(fx)));
    for (const h of hits) expect(h.amount).toBe(damage(r));
    expect(foe.status['rootUntil']).toBe(hits.at(-1)!.tick + fx.ctx.ticks(rootS(r)));
    expect((foe.status['bleed'] as unknown[]).length).toBe(Math.min(bites * settingNumber('w_snares_bleed_stacks_per_hit'), settingNumber('status_bleed_max_stacks')));
    // The sprung jaw is gone after its last bite, and bites no more; the other jaws wait.
    run(fx, fx.ctx.ticks(cooldown(r)) - last - 1);
    expect(blows(fx).length).toBe(bites);
    expect(snares(fx).length).toBe(count(r) - 1);
  });

  // The two fixed cases of the fight, without a ride (the lead's word of Dec 3, 2026, 3:29 AM MT): the real
  // ride's knight rides onto the boss, and what his jaws bite there turns with the ride.
  for (const size of ['enemy_giant_hurt_radius_L', 'enemy_boss_hurt_radius_L'] as const) {
    it(`a boss that stands on a jaw is bitten by every bite of it, each the row's hit (${size})`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const at = jaw(fx, 0);
      const boss = still(fx, at.x, at.y, 'boss');
      boss.hurtRadius = settingNumber(size);
      run(fx, fx.ctx.ticks(cooldown(r)));
      const mine = blows(fx).filter((h) => h.enemyId === boss.id);
      expect(mine.map((h) => h.amount)).toEqual(Array.from({ length: bites }, () => damage(r)));
    });

    it(`a boss the knight stands on is struck by no jaw: the ring lies round it (${size})`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const boss = still(fx, 0, 0, 'boss');
      boss.hurtRadius = settingNumber(size);
      // Why: from the knight's place every jaw is the ring's radius away, further than the trigger's reach
      // and the boss's hurt circle together (BALANCE-weapons.md l.134, l.618).
      expect(planWord('w_snares_ring_L_evolved')).toBeGreaterThan(trigger + boss.hurtRadius);
      run(fx, fx.ctx.ticks(cooldown(r)) + fx.ctx.ticks(cooldown(r)));
      expect(blows(fx)).toEqual([]);
    });
  }

  /** The body's owner carries a push out in its next move: here the test does, before each tick's fire. */
  const carry = (fx: Fixture) => {
    for (const e of fx.state.enemies) {
      const ask = e.status['push'] as { x: number; y: number } | undefined;
      if (!ask) continue;
      e.pos.x += ask.x;
      e.pos.y += ask.y;
      delete e.status['push'];
    }
  };
  const pullTicks = (fx: Fixture) => fx.ctx.ticks(planWord('w_snares_pull_s_evolved'));

  it('a jaw that springs pulls the foes within its pull radius toward it over the pull\'s time, no further than the jaw; a boss not at all', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const at = jaw(fx, 0);
    const reach = settingNumber('w_snares_pull_radius_L_evolved');
    const pullL = settingNumber('w_snares_pull_L_evolved');
    still(fx, at.x, at.y);
    // Outward along the ring's radius from the jaw: far, near (nearer than the pull is long), out of the pull, and a boss.
    const dir = { x: at.x / planWord('w_snares_ring_L_evolved'), y: at.y / planWord('w_snares_ring_L_evolved') };
    const place = (d: number, form?: Enemy['form']) => still(fx, at.x + dir.x * d, at.y + dir.y * d, form);
    const far = place((pullL + reach) / 2);
    const near = place((trigger + pullL) / 2);
    const out = place(reach + trigger);
    const boss = place(-(pullL + reach) / 2, 'boss');
    const from = [far, near, out, boss].map((e) => ({ ...e.pos }));
    run(fx, armAt(fx) + 1);
    // The tick the jaw springs: one step of the pull, the distance over the ticks of its time.
    const asked = (e: Enemy) => e.status['push'] as { x: number; y: number } | undefined;
    expect(asked(far)!.x).toBeCloseTo((-dir.x * pullL) / pullTicks(fx));
    expect(asked(far)!.y).toBeCloseTo((-dir.y * pullL) / pullTicks(fx));
    expect(asked(out)).toBeUndefined();
    expect(asked(boss)).toBeUndefined();
    // Carried out tick by tick to the pull's end and past it: the far body has come the whole distance and
    // no further, the near one stands on the jaw, the others where they stood.
    run(fx, pullTicks(fx) + pullTicks(fx), carry);
    expect(far.pos.x - from[0]!.x).toBeCloseTo(-dir.x * pullL);
    expect(far.pos.y - from[0]!.y).toBeCloseTo(-dir.y * pullL);
    const jawAt = { x: fx.state.rider.pos.x + at.x, y: fx.state.rider.pos.y + at.y };
    expect(near.pos.x).toBeCloseTo(jawAt.x);
    expect(near.pos.y).toBeCloseTo(jawAt.y);
    expect(out.pos).toEqual(from[2]);
    expect(boss.pos).toEqual(from[3]);
  });

  // BUILD-53 point 7 (b), the Maw: its jaws spring on no body under ground, and bite, root and pull none.
  it('a body that is not targetable springs no jaw; a jaw another foe springs bites, roots and pulls no body that is not targetable', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const lone = jaw(fx, 1);
    const alone = still(fx, lone.x, lone.y);
    alone.targetable = false;
    const at = jaw(fx, 0);
    const on = still(fx, at.x, at.y);
    const dir = { x: at.x / planWord('w_snares_ring_L_evolved'), y: at.y / planWord('w_snares_ring_L_evolved') };
    // Inside the snap of the sprung jaw, and past the snap inside its pull: both under ground.
    const pullR = settingNumber('w_snares_pull_radius_L_evolved');
    expect(pullR).toBeGreaterThan(snapL(r));
    const inSnap = still(fx, at.x + dir.x * ((trigger + snapL(r)) / 2), at.y + dir.y * ((trigger + snapL(r)) / 2));
    const inPull = still(fx, at.x + dir.x * ((snapL(r) + pullR) / 2), at.y + dir.y * ((snapL(r) + pullR) / 2));
    for (const e of [inSnap, inPull]) e.targetable = false;
    run(fx, armAt(fx) + bites * gapTicks(fx) + pullTicks(fx));
    expect(blows(fx).length).toBe(bites);
    expect(blows(fx).every((h) => h.enemyId === on.id)).toBe(true);
    // The jaw the body under ground lies on waits still: the sprung one alone is gone from the ring.
    expect(snares(fx).filter((j) => j.sprungAt < 0).length).toBe(count(r) - 1);
    for (const e of [alone, inSnap, inPull]) expect(e.status).toEqual({});
  });

  // BUILD-53 point 7 (d): a share of 0 is lawful. The pull is a push toward the jaw; a body whose share of a
  // push the enemies give as 0 (BALANCE-build.md l.102, a named elite in a planted tell or strike) is bitten
  // and is never asked to move.
  it('the pull on a body whose share of a push is 0: bitten by the jaw, never pulled, no number that is no number', () => {
    const planted = proseNumber('named_elite_push_share_planted');
    expect(planted === 0).toBe(true);
    const hits: Landed[] = [];
    const fx = weaponFixture(ID, r.rank, r.form, { modules: { enemies: { ...testEnemies(hits), pushShare: () => planted } } });
    const at = jaw(fx, 0);
    still(fx, at.x, at.y);
    const off = (trigger + snapL(r)) / 2;
    const near = still(fx, at.x + (at.x / planWord('w_snares_ring_L_evolved')) * off, at.y + (at.y / planWord('w_snares_ring_L_evolved')) * off, 'elite');
    let asked = false;
    run(fx, armAt(fx) + bites * gapTicks(fx) + pullTicks(fx), () => {
      asked ||= near.status['push'] !== undefined;
    });
    expect(hits.filter((h) => h.enemyId === near.id && h.kind !== 'status').length).toBe(bites);
    expect(asked).toBe(false);
    expect(Object.values(near.status).every((v) => typeof v !== 'number' || Number.isFinite(v))).toBe(true);
    expect(Number.isFinite(near.slowMult)).toBe(true);
  });

  it('a body pulled into the jaws is bitten by the bites still to come when it is there', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const at = jaw(fx, 0);
    still(fx, at.x, at.y);
    const pulled = still(fx, at.x, at.y + (snapL(r) + settingNumber('w_snares_pull_radius_L_evolved')) / 2);
    const sprang = armAt(fx);
    run(fx, fx.ctx.ticks(cooldown(r)), carry);
    const mine = blows(fx).filter((h) => h.enemyId === pulled.id);
    // It stood outside the jaws when they sprang, and the last bite, after the pull's end, finds it.
    expect(mine.length).toBeGreaterThan(0);
    expect(mine.length).toBeLessThanOrEqual(bites);
    const gap = fx.ctx.ticks(settingNumber('w_snares_bite_gap_s_evolved'));
    expect((bites - 1) * gap).toBeGreaterThanOrEqual(pullTicks(fx));
    expect(mine.at(-1)!.tick).toBeGreaterThanOrEqual(sprang + (bites - 1) * gap);
  });
});
