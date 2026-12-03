// S3 of work/PHASE-1-MAP.md, 3.8, for the Blight Curse (game-plan/BALANCE-weapons.md l.888 to l.935): the
// `One target`, `Crowd` and `Boss in reach` columns of the plan's check for ranks 1 to 5 and the evolved
// row; the aim, the hold, the cast and its jumps, Rot, the returns on a lone target (LR78), and the evolved
// Pestilence: the burst of a cursed foe that dies, its window, no cascade, the thread cap, a boss by D14.
// Every expected number is read from the data.
import { describe, expect, it } from 'vitest';
import { settingFlag, settingNumber, weapons as weaponRows } from '../../../src/data/index';
import { stepSeconds } from '../../../src/sim/contract/index';
import type { Enemy } from '../../../src/sim/contract/index';
import { PERCENT } from '../../../src/sim/weapons/frame';
import { weapons } from '../../../src/sim/weapons/index';
import { checkRows, checkTolerance, crowdReads, liftMarks, rowSetting, run, still, weaponFixture } from './helper';
import type { CheckRow, Landed, WeaponFixture } from './helper';

const ID = 'blight_curse';
const rows = checkRows(ID);
const evolved = rows.at(-1)!;
const cooldown = (r: CheckRow) => rowSetting('w_curse_cooldown_s', r);
const damage = (r: CheckRow) => rowSetting('w_curse_damage', r);
const jumps = (r: CheckRow) => rowSetting('w_curse_jumps', r);
const rotS = (r: CheckRow) => rowSetting('w_curse_rot_s', r);
const reach = settingNumber('aim_reach_nearest_L');
const range = settingNumber('w_curse_jump_range_L');
const loneShare = settingNumber('w_curse_lone_return_total_share');
const pestShare = settingNumber('w_curse_pestilence_share_evolved');
const pestJumps = settingNumber('w_curse_pest_jumps_evolved');
const maxThreads = settingNumber('w_curse_max_threads');
const rot = 1 + settingNumber('status_rot_damage_taken');

const bossInReach = (r: CheckRow) => {
  const table = weaponRows[ID]!.tables!.find((t) => t.header.includes('Boss in reach'))!;
  return Number(table.rows[rows.indexOf(r)]!['Boss in reach']!.raw);
};

const same = (a: number, b: number) => Math.abs(a - b) <= Number.EPSILON * Math.max(a, b) * PERCENT;
const isStrike = (r: CheckRow, h: Landed) => same(h.amount, damage(r));
const isBurst = (r: CheckRow, h: Landed) => same(h.amount, damage(r) * pestShare);

const windup = (fx: WeaponFixture) => fx.ctx.ticks(settingNumber('w_curse_windup_s'));
const gap = (fx: WeaponFixture) => fx.ctx.ticks(settingNumber('w_curse_jump_gap_s'));
const period = (fx: WeaponFixture, r: CheckRow) => fx.ctx.ticks(cooldown(r));
/** One whole cast, from its start to the tick before the next. Rot is lifted: the check's columns count none. */
const cast = (fx: WeaponFixture, r: CheckRow) => run(fx, period(fx, r), liftMarks);

/** `n` still foes in a line away from the knight, each half a jump range from the last, the first at `from`. */
function line(fx: WeaponFixture, n: number, from = reach / 4): Enemy[] {
  return Array.from({ length: n }, (_, i) => still(fx, from + (i * range) / 2, 0));
}

/** A body of a given health at an offset from the knight. */
function body(fx: WeaponFixture, dx: number, hp: number, form: Enemy['form'] = 'regular'): Enemy {
  const at = fx.state.rider.pos;
  return fx.modules.enemies.spawn(fx.state, fx.ctx, {
    body: 'still_target', form, pos: { x: at.x + dx, y: at.y }, hpMult: 1, hp, slot: -1,
  });
}

/** The death of a body by another hand. */
function slay(e: Enemy): void {
  e.hp = 0;
  e.gone = true;
}

const sum = (hits: Landed[]) => hits.reduce((s, h) => s + h.amount, 0);

/** The damage a second of whole casts on `n` still foes in a line; `keep` chooses the hits counted. */
function measure(r: CheckRow, n: number, keep: (h: Landed) => boolean = () => true): number {
  const fx = weaponFixture(ID, r.rank, r.form);
  line(fx, n);
  const span = period(fx, r) * settingNumber('rank_cap');
  run(fx, span, liftMarks);
  return sum(fx.hits.filter(keep)) / (span * stepSeconds());
}

/**
 * The evolved crowd of the check ("about 1 burst per cast in a crowd", check_weapons.py l.382): `n` bodies
 * in a line of which the nearest dies to each cast's first strike and stands again for the next cast.
 */
function measurePestilence(r: CheckRow, n: number): number {
  const fx = weaponFixture(ID, r.rank, r.form);
  line(fx, n - 1, reach / 4 + range / 2);
  const span = period(fx, r) * settingNumber('rank_cap');
  run(fx, span, () => {
    liftMarks(fx);
    if (fx.state.clock.tick % period(fx, r) === 0) body(fx, reach / 4, damage(r));
  });
  return sum(fx.hits) / (span * stepSeconds());
}

describe('the Blight Curse against the plan\'s check (check_weapons.py)', () => {
  it('the check holds its five ranks and its evolved row', () => {
    expect(rows.length).toBe(settingNumber('rank_cap') + 1);
    expect(evolved.form).toBe('evolved');
  });

  for (const r of rows) {
    it(`${r.label}: a still target takes the One target column in first strikes, ${r.one}`, () => {
      expect(Math.abs(measure(r, 1, (h) => isStrike(r, h)) - r.one)).toBeLessThanOrEqual(r.unit);
    });
    it(`${r.label}: a lone target takes the Boss in reach column, ${bossInReach(r)}, its returns counted`, () => {
      expect(Math.abs(measure(r, 1) - bossInReach(r))).toBeLessThanOrEqual(r.unit);
    });
    it(`${r.label}: a crowd takes the Crowd column, ${r.crowd}`, () => {
      const read = crowdReads(r, (n) => (r.form === 'evolved' ? measurePestilence(r, n) : measure(r, n)));
      expect(read.off).toBeLessThanOrEqual(checkTolerance());
    });
  }
});

describe('the Blight Curse: the aim, the cast, the jumps, Rot', () => {
  for (const r of rows) {
    it(`${r.label}: strikes the nearest at the end of the wind-up, then jumps ${jumps(r)} times, one jump gap apart, outward along the line`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const foes = line(fx, jumps(r) + 2);
      cast(fx, r);
      expect(fx.hits.map((h) => h.enemyId)).toEqual(foes.slice(0, jumps(r) + 1).map((e) => e.id));
      expect(fx.hits.map((h) => h.tick)).toEqual(foes.slice(0, jumps(r) + 1).map((_, i) => windup(fx) + i * gap(fx)));
      expect(fx.hits.every((h) => h.amount === damage(r))).toBe(true);
      expect(fx.state.stats.damageByWeapon[ID]).toBe((jumps(r) + 1) * damage(r));
    });

    it(`${r.label}: each strike lays Rot for ${rotS(r)} s; a return renews none`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const foe = still(fx, reach / 2, 0);
      run(fx, period(fx, r));
      const marks = (foe.status['rot'] ?? []) as { until: number }[];
      expect(marks.map((m) => m.until)).toEqual([windup(fx) + fx.ctx.ticks(rotS(r))]);
    });

    it(`${r.label}: on a lone target the ${jumps(r)} jumps return, one a jump gap, and together deal w_curse_lone_return_total_share of the first strike`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      still(fx, reach / 2, 0);
      cast(fx, r);
      expect(fx.hits.length).toBe(1 + jumps(r));
      const back = fx.hits.slice(1);
      expect(back.map((h) => h.tick)).toEqual(back.map((_, i) => windup(fx) + (i + 1) * gap(fx)));
      for (const h of back) expect(h.amount).toBeCloseTo((damage(r) * loneShare) / jumps(r));
      expect(sum(back)).toBeCloseTo(damage(r) * loneShare);
      expect(back.every((h) => !h.crit)).toBe(true);
    });
  }

  const r = rows[0]!;

  it('holds with nothing in reach, and casts when a foe comes into reach', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const foe = still(fx, reach + reach, 0);
    cast(fx, r);
    expect(fx.slot.own['attackNo']).toBeUndefined();
    expect(fx.hits.length).toBe(0);
    foe.pos.x = fx.state.rider.pos.x + reach / 2;
    const at = fx.state.clock.tick;
    cast(fx, r);
    expect(fx.hits[0]!.tick).toBe(at + windup(fx));
  });

  it('a jump goes to the nearest foe the cast has not struck, measured from the body last hit, and never past the jump range', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const first = still(fx, reach / 2, 0);
    // Nearer to the first than `behind` is, though farther from the knight.
    const beyond = still(fx, reach / 2 + range / 4, 0);
    const behind = still(fx, reach / 2 - range / 2, 0);
    still(fx, reach / 2, range + range);
    cast(fx, r);
    const strikes = fx.hits.filter((h) => isStrike(r, h));
    // The knight's nearest is `behind`; from it the nearest unstruck is `first`, then `beyond`.
    expect(strikes.map((h) => h.enemyId)).toEqual([behind.id, first.id, beyond.id]);
    // The fourth foe is past the range: the jumps left return to the body last hit.
    const back = fx.hits.filter((h) => !isStrike(r, h));
    expect(back.length).toBe(jumps(r) - 2);
    expect(back.every((h) => h.enemyId === beyond.id)).toBe(true);
    expect(sum(back)).toBeCloseTo(damage(r) * loneShare);
  });

  it('a strike on a body that carries the curse\'s Rot takes its bonus, and its returns are the share of that hit', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    still(fx, reach / 2, 0);
    expect(period(fx, r)).toBeLessThan(fx.ctx.ticks(rotS(r)));
    run(fx, period(fx, r));
    const from = fx.hits.length;
    run(fx, period(fx, r));
    const second = fx.hits.slice(from);
    expect(second[0]!.amount).toBeCloseTo(damage(r) * rot);
    expect(sum(second.slice(1))).toBeCloseTo(damage(r) * rot * loneShare);
  });

  it('the returns left are dropped when the body is gone', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const foe = still(fx, reach / 2, 0);
    run(fx, windup(fx) + gap(fx) + 1);
    expect(fx.hits.length).toBe(2);
    foe.gone = true;
    cast(fx, r);
    expect(fx.hits.length).toBe(2);
    expect(fx.slot.own['threads']).toEqual([]);
  });

  it('Area and Projectile count do nothing', () => {
    const plain = weaponFixture(ID, r.rank, r.form);
    const grown = weaponFixture(ID, r.rank, r.form);
    grown.state.build.derived.areaMult = settingNumber('area_mult_cap');
    grown.state.build.derived.extraCount = settingNumber('extra_projectile_cap');
    for (const fx of [plain, grown]) {
      line(fx, 2);
      still(fx, reach / 4 + range / 2 + range + range / 4, 0);
      cast(fx, r);
    }
    expect(grown.hits).toEqual(plain.hits);
  });

  it('attack speed shortens the cooldown', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const rate = 1 + settingNumber('up_attack_speed');
    fx.state.build.derived.attackRateMult = rate;
    still(fx, reach / 2, 0);
    const short = fx.ctx.ticks(cooldown(r) / rate);
    expect(short).toBeLessThan(period(fx, r));
    run(fx, short + 1);
    expect(fx.slot.own['attackNo']).toBe(2);
  });

  for (const base of rows.filter((x) => x.form === 'base')) {
    it(`${base.label}: a cursed foe that dies bursts into nothing`, () => {
      const fx = weaponFixture(ID, base.rank, base.form);
      const dying = body(fx, reach / 4, damage(base));
      line(fx, jumps(base), reach / 4 + range / 2);
      cast(fx, base);
      expect(dying.gone).toBe(true);
      expect(fx.hits.length).toBe(1 + jumps(base));
    });
  }
});

describe('Pestilence: the burst of a cursed foe that dies', () => {
  const r = evolved;
  /** The ticks from a cast's start to the end of its chain on a full line, and one more. */
  const chain = (fx: WeaponFixture) => windup(fx) + jumps(r) * gap(fx) + 1;

  it('a cursed foe slain by another hand bursts: a jump gap later the nearest foe within the jump range of the dead foe is struck, then two jumps, each for the Pestilence share', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const foes = line(fx, jumps(r) + 1);
    const far = still(fx, reach / 4 + range / 2 + (jumps(r) + 1) * range, 0);
    run(fx, chain(fx), liftMarks);
    const from = fx.hits.length;
    expect(from).toBe(jumps(r) + 1);
    const at = fx.state.clock.tick;
    slay(foes[0]!);
    cast(fx, r);
    const burst = fx.hits.slice(from).filter((h) => isBurst(r, h));
    expect(burst.map((h) => h.enemyId)).toEqual(foes.slice(1, 2 + pestJumps).map((e) => e.id));
    expect(burst.map((h) => h.tick)).toEqual(burst.map((_, i) => at + (i + 1) * gap(fx)));
    expect(fx.hits.some((h) => h.enemyId === far.id)).toBe(false);
  });

  it('a burst jumps from the body it last hit, and with nowhere to go it ends: it makes no return of its own', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const foes = line(fx, pestJumps + 1);
    run(fx, chain(fx), liftMarks);
    const from = fx.hits.length;
    // The last of the line dies: the burst goes back along the line and runs out of foes one jump early.
    slay(foes.at(-1)!);
    run(fx, (pestJumps + 2) * gap(fx), liftMarks);
    const after = fx.hits.slice(from);
    expect(after.map((h) => h.enemyId)).toEqual(foes.slice(0, -1).reverse().map((e) => e.id));
    expect(after.every((h) => isBurst(r, h))).toBe(true);
    expect(fx.slot.own['threads']).toEqual([]);
  });

  it('a foe the curse never struck, and a foe whose Rot time has run out, burst into nothing', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const foes = line(fx, 2);
    const never = still(fx, reach / 4 + range / 2 + range + range, 0);
    run(fx, chain(fx), liftMarks);
    const from = fx.hits.length;
    slay(never);
    // The knight rides out of reach: the curse holds, and the Rot time of the struck runs out.
    fx.state.rider.pos.x -= reach + reach;
    fx.state.view.x -= reach + reach;
    run(fx, fx.ctx.ticks(rotS(r)), liftMarks);
    slay(foes[0]!);
    cast(fx, r);
    expect(fx.hits.length).toBe(from);
  });

  it('a cursed foe that is removed with health left bursts into nothing', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const foes = line(fx, 2);
    run(fx, chain(fx), liftMarks);
    const from = fx.hits.length;
    foes[0]!.gone = true;
    run(fx, gap(fx) + gap(fx), liftMarks);
    expect(fx.hits.slice(from).some((h) => isBurst(r, h))).toBe(false);
  });

  /** A body leaves the list as step 15 takes it out: with its death counted, as enemies.kill counts it, or without. */
  function leaves(fx: WeaponFixture, e: Enemy, died: boolean): void {
    fx.state.enemies.splice(fx.state.enemies.indexOf(e), 1);
    if (died) fx.state.stats.kills += 1;
  }
  const pests = (fx: WeaponFixture) => (fx.slot.own['threads'] as { pest: boolean }[]).filter((t) => t.pest).length;
  /** One tick as the loop orders it: the weapons fire, then `after` (the rest of the tick), then the clock goes on. */
  function tickThen(fx: WeaponFixture, after: () => void): void {
    weapons.fire(fx.state, fx.ctx);
    after();
    fx.state.clock.tick += 1;
  }

  it('PICK: a cursed foe that left the list since the last look, with a death counted since, is read as dead, and bursts', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const foes = line(fx, 2);
    run(fx, chain(fx), liftMarks);
    const from = fx.hits.length;
    leaves(fx, foes[0]!, true);
    run(fx, gap(fx) + 1, liftMarks);
    expect(fx.hits.slice(from).map((h) => [h.enemyId, isBurst(r, h)])).toEqual([[foes[1]!.id, true]]);
  });

  it('a cursed foe that left the list with no death counted since the last look was removed: it bursts into nothing', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const foes = line(fx, 2);
    run(fx, chain(fx), liftMarks);
    const from = fx.hits.length;
    leaves(fx, foes[0]!, false);
    run(fx, 1, liftMarks);
    expect(pests(fx)).toBe(0);
    expect(fx.slot.own['marks']).toHaveLength(1);
    run(fx, gap(fx) + gap(fx), liftMarks);
    expect(fx.hits.slice(from).some((h) => isBurst(r, h))).toBe(false);
  });

  it('a cursed foe killed by the curse\'s own strike is seen dead in the list, and bursts at the next look though no death is counted after it', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const frail = body(fx, reach / 4, damage(r));
    const beside = still(fx, reach / 4 + range / 2, 0);
    // The cast's first strike kills the frail body; the rest of that tick takes it out of the list (step 15).
    while (!frail.gone) tickThen(fx, () => { liftMarks(fx); if (frail.gone) fx.state.enemies.splice(fx.state.enemies.indexOf(frail), 1); });
    const from = fx.hits.length;
    run(fx, gap(fx) + 1, liftMarks);
    expect(fx.hits.slice(from).filter((h) => isBurst(r, h)).map((h) => h.enemyId)).toEqual([beside.id]);
  });

  it('a cursed foe that lay where the far removal takes a body (despawn_far_margin_L past the edge) and left the list was removed: no burst, though a death was counted since', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const foes = line(fx, 2);
    run(fx, chain(fx), liftMarks);
    const from = fx.hits.length;
    // The body is carried past the edge of the view by more than the margin; the weapon sees it there once.
    const view = fx.state.view;
    foes[0]!.pos.x = view.x + view.w / 2 + foes[0]!.radius + settingNumber('despawn_far_margin_L') + settingNumber('despawn_far_margin_L');
    run(fx, 1, liftMarks);
    leaves(fx, foes[0]!, true);
    run(fx, 1, liftMarks);
    expect(pests(fx)).toBe(0);
    run(fx, gap(fx) + gap(fx), liftMarks);
    expect(fx.hits.slice(from).some((h) => isBurst(r, h))).toBe(false);
  });

  it('a body inside the margin past the edge is not far: it left with a death counted, and bursts', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const foes = line(fx, 2);
    run(fx, chain(fx), liftMarks);
    const view = fx.state.view;
    foes[0]!.pos.x = view.x + view.w / 2 + foes[0]!.radius + settingNumber('despawn_far_margin_L') / 2;
    run(fx, 1, liftMarks);
    leaves(fx, foes[0]!, true);
    run(fx, 1, liftMarks);
    expect(pests(fx)).toBe(1);
  });

  it('a cursed helper that left the list on the tick its boss died faded with it (ENEMIES-bosses.md l.111): no burst', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const helper = still(fx, reach / 4, 0, 'helper');
    still(fx, reach / 4 + range / 2, 0);
    run(fx, chain(fx), liftMarks);
    expect((fx.slot.own['marks'] as { id: number }[]).some((m) => m.id === helper.id)).toBe(true);
    const from = fx.hits.length;
    // After the curse fired, a later weapon kills the boss: its death is counted, its tick kept, the helper fades.
    tickThen(fx, () => {
      fx.state.stats.bossKillTicks.push(fx.state.clock.tick);
      leaves(fx, helper, true);
    });
    run(fx, 1, liftMarks);
    expect(pests(fx)).toBe(0);
    run(fx, gap(fx) + gap(fx), liftMarks);
    expect(fx.hits.slice(from).some((h) => isBurst(r, h))).toBe(false);
  });

  it('a cursed helper that left the list with a death counted and no boss dead was killed: it bursts', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const helper = still(fx, reach / 4, 0, 'helper');
    still(fx, reach / 4 + range / 2, 0);
    run(fx, chain(fx), liftMarks);
    tickThen(fx, () => leaves(fx, helper, true));
    run(fx, 1, liftMarks);
    expect(pests(fx)).toBe(1);
  });

  it(`w_curse_pest_cascade is ${settingFlag('w_curse_pest_cascade') ? 'yes' : 'no'}: a foe killed by a Pestilence curse ${settingFlag('w_curse_pest_cascade') ? 'bursts again' : 'does not burst again'}`, () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    // The nearest dies to the cast's first strike; the next is left by the cast's jump with just the health
    // a burst's strike takes, and dies to the burst.
    body(fx, reach / 4, damage(r));
    const second = body(fx, reach / 4 + range / 2, damage(r) + damage(r) * pestShare);
    line(fx, jumps(r) + pestJumps, reach / 4 + range);
    cast(fx, r);
    expect(second.gone).toBe(true);
    const bursts = fx.hits.filter((h) => isBurst(r, h)).length / (1 + pestJumps);
    expect(bursts).toBe(settingFlag('w_curse_pest_cascade') ? 2 : 1);
  });

  it('at most w_curse_max_threads curses are live at once: extra bursts are dropped', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const here = line(fx, jumps(r) + 1);
    run(fx, chain(fx), liftMarks);
    // A second crowd, far from the first: the knight is taken to it for the next cast.
    const off = reach * settingNumber('rank_cap');
    run(fx, period(fx, r) - chain(fx), liftMarks);
    fx.state.rider.pos.x += off;
    fx.state.view.x += off;
    const there = line(fx, jumps(r) + 1);
    run(fx, chain(fx), liftMarks);
    expect(here.length + there.length).toBeGreaterThan(maxThreads);
    expect(fx.slot.own['threads']).toEqual([]);
    for (const e of [...here, ...there]) slay(e);
    run(fx, 1);
    expect((fx.slot.own['threads'] as unknown[]).length).toBe(maxThreads);
  });

  it('a cursed boss bursts as it loses each boss_kill_proc_every_share of its health (D14); the burst strikes a foe beside it', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    // One strike of the cast takes the boss past a step or more of its health.
    const boss = body(fx, reach / 4, damage(r) / settingNumber('boss_kill_proc_every_share'), 'boss');
    const beside = still(fx, reach / 4 + range / 2, 0);
    cast(fx, r);
    expect(boss.gone).toBe(false);
    const burst = fx.hits.filter((h) => isBurst(r, h));
    expect(burst.length).toBeGreaterThan(0);
    expect(burst.every((h) => h.enemyId === beside.id)).toBe(true);
  });

  it('on a lone boss a burst adds nothing: the cast deals its strike and the lone share of it', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    body(fx, reach / 4, damage(r) / settingNumber('boss_kill_proc_every_share'), 'boss');
    cast(fx, r);
    expect(fx.hits.length).toBe(1 + jumps(r));
    expect(sum(fx.hits)).toBeCloseTo(damage(r) * (1 + loneShare));
  });
});
