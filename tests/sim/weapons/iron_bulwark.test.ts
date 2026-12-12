// S3 of work/PHASE-1-MAP.md, 3.8, for the Iron Bulwark (game-plan/BALANCE-weapons.md l.557 to l.601): the
// `One target` and `Crowd` columns of the plan's check for ranks 1 to 5 and the evolved row; the pulse, the
// growing wave, the push by class, the evolved Bleed, Area and attack speed; the block (`weapons.block` of the
// contract's revision 1, and this weapon's own answer `bulwarkBlock`). Every expected number is read from
// the data or computed from settings.
import { describe, expect, it } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { ZOOM_NONE, setViewBase } from '../../../src/sim/contract/index';
import type { Fixture, RiderHit } from '../../../src/sim/contract/index';
import { weapons } from '../../../src/sim/weapons/index';
import { bulwarkBlock } from '../../../src/sim/weapons/iron_bulwark';
import { checkRows, checkTolerance, closerViews, crowdReads, dataView, rowSetting, run, settled, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

const ID = 'iron_bulwark';
const rows = checkRows(ID);
const evolved = rows.at(-1)!;
const pulse = (r: CheckRow) => rowSetting('w_bulwark_pulse_s', r);
const radius = (r: CheckRow) => rowSetting('w_bulwark_radius_L', r);
const damage = (r: CheckRow) => rowSetting('w_bulwark_damage', r);
const recharge = (r: CheckRow) => rowSetting('w_bulwark_recharge_s', r);
const charges = (r: CheckRow) => rowSetting('w_bulwark_charges', r);
const pushL = (r: CheckRow) => rowSetting('w_bulwark_push_L', r);
const bleeds = (r: CheckRow) => rowSetting('w_bulwark_bleed', r) as unknown as boolean;
/** The data's name of the Bleed stacks one wave hit lays where the row says Bleed (the evolved form's). */
const BLEED_STACKS_NAME = 'w_bulwark_bleed_stacks_per_hit_evolved';

/**
 * The check's waves a second over the pulse's own (check_weapons.py l.259; BALANCE-weapons.md l.574): under
 * pressure each charge blocks once every recharge / w_bulwark_block_expected_share, and each block adds a
 * wave: 1 + pulse x charges x share / recharge.
 */
const blockFactor = (r: CheckRow) => 1 + (pulse(r) * charges(r) * settingNumber('w_bulwark_block_expected_share')) / recharge(r);

/** One Bleed tick of one wave hit a pulse: how far a flow counted unbroken may stand from ticks (greatsword.test.ts). */
const bleedTick = (r: CheckRow) =>
  bleeds(r) ? (settingNumber('status_bleed_dps_share') * damage(r) * settingNumber('status_dot_tick_s')) / pulse(r) : 0;

/** `n` still foes in a ring round the knight, at half the wave's radius. */
function ring(fx: WeaponFixture, r: CheckRow, n: number): void {
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n;
    still(fx, (Math.cos(a) * radius(r)) / 2, (Math.sin(a) * radius(r)) / 2);
  }
}

/** The damage a second of the pulse alone on `n` foes, times the check's block factor. */
function measure(r: CheckRow, n: number): number {
  const fx = weaponFixture(ID, r.rank, r.form);
  ring(fx, r, n);
  return settled(fx, pulse(r)) * blockFactor(r);
}

const direct = (fx: WeaponFixture, r: CheckRow) => fx.hits.filter((h) => h.amount === damage(r));
/** The ticks from a wave's start to the end of its hit span. */
const waveTicks = (fx: Fixture) => fx.ctx.ticks(settingNumber('w_bulwark_windup_s')) + fx.ctx.ticks(settingNumber('w_bulwark_hit_s'));
const wavesOf = (fx: WeaponFixture) => ((fx.slot.own['attackNo'] as number | undefined) ?? 0) + ((fx.slot.own['blocks'] as number | undefined) ?? 0);

describe('the Iron Bulwark against the plan\'s check (check_weapons.py)', () => {
  it('the check holds its five ranks and its evolved row', () => {
    expect(rows.length).toBe(settingNumber('rank_cap') + 1);
    expect(evolved.form).toBe('evolved');
  });

  // The columns count the waves of the pulse and those of the blocks the check expects under pressure
  // (BALANCE-weapons.md l.574). The pulse alone is run, and read times the check's own block factor.
  for (const r of rows) {
    it(`${r.label}: a still target takes the One target column, ${r.one} (the pulse alone times the check's block factor)`, () => {
      expect(Math.abs(measure(r, 1) - r.one)).toBeLessThanOrEqual(r.unit + bleedTick(r) * blockFactor(r));
    });
    it(`${r.label}: a crowd takes the Crowd column, ${r.crowd}`, () => {
      expect(crowdReads(r, (n) => measure(r, n)).off).toBeLessThanOrEqual(checkTolerance());
    });
    it(`${r.label}: with no block the pulse alone gives the row's damage each pulse`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      still(fx, radius(r) / 2, 0);
      const pulses = settingNumber('rank_cap');
      run(fx, pulses * fx.ctx.ticks(pulse(r)));
      expect(direct(fx, r).length).toBe(pulses);
      expect(fx.slot.own['blocks']).toBeUndefined();
    });
  }
});

describe('the Iron Bulwark: the wave', () => {
  for (const r of rows) {
    it(`${r.label}: the wave grows over its hit span: the near foe first, the foe at its edge last, none past it, each once`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const near = still(fx, radius(r) / 4, 0);
      const edge = still(fx, 0, radius(r));
      const out = still(fx, -(radius(r) + radius(r) / 4), 0);
      run(fx, fx.ctx.ticks(pulse(r)));
      const hits = direct(fx, r);
      expect(hits.map((h) => h.enemyId)).toEqual([near.id, edge.id]);
      const from = fx.ctx.ticks(settingNumber('w_bulwark_windup_s'));
      expect(hits[0]!.tick).toBeGreaterThanOrEqual(from);
      expect(hits[0]!.tick).toBeLessThan(hits[1]!.tick);
      expect(hits[1]!.tick).toBe(waveTicks(fx) - 1);
      expect(fx.hits.some((h) => h.enemyId === out.id)).toBe(false);
      expect(fx.slot.own['waves']).toEqual([]);
    });

    it(`${r.label}: a wave hit pushes away from the knight: the row's push on an ordinary body, the class share on an elite, none on a boss`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const foe = still(fx, radius(r) / 2, 0);
      const elite = still(fx, 0, -radius(r) / 2, 'elite');
      const boss = still(fx, -radius(r) / 2, 0, 'boss');
      run(fx, waveTicks(fx));
      const asked = (e: typeof foe) => e.status['push'] as { x: number; y: number } | undefined;
      expect(asked(foe)!.x).toBeCloseTo(pushL(r));
      expect(asked(foe)!.y).toBeCloseTo(0);
      expect(asked(elite)!.y).toBeCloseTo(-pushL(r) * settingNumber('elite_push_root_share'));
      expect(asked(boss)).toBeUndefined();
      // The boss takes the wave's damage all the same.
      expect(direct(fx, r).map((h) => h.enemyId).sort((a, b) => a - b)).toEqual([foe.id, elite.id, boss.id]);
    });

    it(`${r.label}: the wave ${bleeds(r) ? `lays the Bleed stacks of its name a hit (${BLEED_STACKS_NAME})` : 'lays no Bleed'}`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const foe = still(fx, radius(r) / 2, 0);
      run(fx, waveTicks(fx));
      // The count by its name in the data (ROW O3303), typed nowhere here.
      expect(((foe.status['bleed'] as unknown[] | undefined) ?? []).length).toBe(bleeds(r) ? proseNumber(BLEED_STACKS_NAME) : 0);
    });
  }

  it('Area scales the wave', () => {
    const r = rows[0]!;
    // A test about the view: on the view the data starts a ride at (helper.ts, dataView).
    const fx = weaponFixture(ID, r.rank, r.form, { start: { fieldZoomStart: dataView() } });
    const area = settingNumber('area_mult_cap');
    fx.state.build.derived.areaMult = area;
    // The window at 1.00x (shapes.ts, radial: state.view.base), not the rectangle shown.
    const cap = Math.max(radius(r), settingNumber('area_local_short_side_share') * Math.min(fx.state.view.base.w, fx.state.view.base.h));
    const grown = Math.min(radius(r) * area, cap);
    expect(grown).toBeGreaterThan(radius(r));
    const far = still(fx, (radius(r) + grown) / 2, 0);
    still(fx, grown + radius(r), 0);
    run(fx, fx.ctx.ticks(pulse(r)));
    expect(direct(fx, r).map((h) => h.enemyId)).toEqual([far.id]);
  });

  it('the wave does not grow when the camera eases out at a ring (work/CAMERA.md: the radial cap reads the window at 1.00x, state.view.base)', () => {
    const r = rows[0]!;
    const area = settingNumber('area_mult_cap');
    const zoom = settingNumber('boss_camera_max_zoom_out');
    expect(zoom).toBeGreaterThan(ZOOM_NONE);
    const struck = (out: number): number[] => {
      const fx = weaponFixture(ID, r.rank, r.form);
      fx.state.build.derived.areaMult = area;
      const share = settingNumber('area_local_short_side_share');
      // A window small enough for the cap to bite: its short side's share is the authored radius itself.
      const side = radius(r) / share;
      fx.state.view.base = { ...fx.state.view.base, w: side, h: side };
      const base = fx.state.view.base;
      // The rectangle shown, as the rider's step writes it at this zoom; the base stands.
      fx.state.view.zoom = out;
      fx.state.view.w = base.w * out;
      fx.state.view.h = base.h * out;
      const cap = Math.max(radius(r), share * Math.min(base.w, base.h));
      const shown = Math.max(radius(r), share * Math.min(fx.state.view.w, fx.state.view.h));
      const grown = Math.min(radius(r) * area, cap);
      const wider = Math.min(radius(r) * area, shown);
      expect(grown).toBeCloseTo(radius(r));
      const inside = still(fx, grown / 2, 0);
      // A foe past the radius at 1.00x: inside the radius a cap read from the rectangle shown would give.
      const past = still(fx, out > ZOOM_NONE ? (grown + wider) / 2 : grown + radius(r), 0);
      if (out > ZOOM_NONE) expect(wider).toBeGreaterThan(grown);
      run(fx, fx.ctx.ticks(pulse(r)));
      const ids = direct(fx, r).map((h) => h.enemyId);
      expect(ids).toEqual([inside.id]);
      expect(ids).not.toContain(past.id);
      return ids;
    };
    expect(struck(zoom).length).toBe(struck(ZOOM_NONE).length);
  });

  // The twin of the test above, at the other end: a ride that STARTS at a closer view (field_zoom_start_choices,
  // the rows under the window itself). The rule reads the window at 1.00x, so the wave is as wide as on the
  // window; a cap read from the rectangle shown would take Area's growth away.
  it('the data holds a view closer than the window (the rows the twin below stands on)', () => {
    expect(closerViews().length).toBeGreaterThan(0);
  });

  for (const z of closerViews()) {
    it(`the wave does not shrink on a ride that starts at the closer view ${z}: the radial cap reads the window at 1.00x (state.view.base)`, () => {
      const r = rows[0]!;
      const area = settingNumber('area_mult_cap');
      const share = settingNumber('area_local_short_side_share');
      const fx = weaponFixture(ID, r.rank, r.form, { start: { fieldZoomStart: z } });
      fx.state.build.derived.areaMult = area;
      expect(fx.state.view.zoom).toBe(z);
      // A window whose short side's share is the radius with all of Area's growth: the cap leaves it whole.
      const side = (radius(r) * area) / share;
      setViewBase(fx.state, side, side, fx.state.view.base.hudTop);
      const base = fx.state.view.base;
      // The rectangle shown, as the contract writes it at the view that stands.
      expect(fx.state.view.w).toBe(base.w * z);
      expect(fx.state.view.h).toBe(base.h * z);
      const grown = Math.min(radius(r) * area, Math.max(radius(r), share * Math.min(base.w, base.h)));
      const narrower = Math.min(radius(r) * area, Math.max(radius(r), share * Math.min(fx.state.view.w, fx.state.view.h)));
      expect(grown).toBeCloseTo(radius(r) * area);
      expect(narrower).toBeLessThan(grown);
      // A foe inside the radius the rule gives, past the radius a cap read from the rectangle shown would give.
      const reached = still(fx, (narrower + grown) / 2, 0);
      const past = still(fx, grown + radius(r), 0);
      run(fx, fx.ctx.ticks(pulse(r)));
      const ids = direct(fx, r).map((h) => h.enemyId);
      expect(ids).toEqual([reached.id]);
      expect(ids).not.toContain(past.id);
    });
  }

  it('attack speed shortens the pulse', () => {
    const r = rows[0]!;
    const fx = weaponFixture(ID, r.rank, r.form);
    const rate = 1 + settingNumber('up_attack_speed');
    fx.state.build.derived.attackRateMult = rate;
    const period = fx.ctx.ticks(pulse(r) / rate);
    expect(period).toBeLessThan(fx.ctx.ticks(pulse(r)));
    run(fx, period + 1);
    expect(fx.slot.own['attackNo']).toBe(2);
  });
});

describe('the Iron Bulwark: the block (weapons.block of the contract\'s revision 1)', () => {
  it('weapons.block is the Bulwark\'s answer: a charged shield turns a hit away through the module, and a shield with no charge does not', () => {
    const r = rows[0]!;
    const fx = weaponFixture(ID, r.rank, r.form);
    const hit: RiderHit = { class: 'Hit', raw: fx.state.rider.maxHp, attack: 'contact', from: -1, contact: true };
    for (let i = 0; i < charges(r); i++) {
      expect(weapons.block?.(fx.state, fx.ctx, hit)).toBe(true);
      run(fx, fx.ctx.ticks(settingNumber('w_bulwark_block_gap_s')));
    }
    expect(weapons.block?.(fx.state, fx.ctx, hit)).toBe(false);
  });

  it('answers no when the Bulwark is not carried', () => {
    const fx = weaponFixture('greatsword', 1);
    expect(bulwarkBlock(fx.state, fx.ctx)).toBe(false);
  });

  for (const r of rows) {
    it(`${r.label}: a charged shield blocks, the wave goes out at once, the pulse restarts, the charge recharges`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const foe = still(fx, radius(r) / 2, 0);
      // Part of the way into a pulse: after the first wave is over.
      run(fx, waveTicks(fx));
      const before = direct(fx, r).length;
      const at = fx.state.clock.tick;
      for (let i = 0; i < charges(r); i++) {
        expect(bulwarkBlock(fx.state, fx.ctx)).toBe(true);
        // Inside the gap no second charge blocks; past it the next does.
        expect(bulwarkBlock(fx.state, fx.ctx)).toBe(false);
        run(fx, fx.ctx.ticks(settingNumber('w_bulwark_block_gap_s')));
      }
      // Every charge is spent: no block until the first is whole again.
      expect(fx.slot.own['charges']).toBe(0);
      expect(bulwarkBlock(fx.state, fx.ctx)).toBe(false);
      // The waves of the blocks land inside one wave's time of each block.
      run(fx, waveTicks(fx));
      expect(direct(fx, r).length).toBe(before + charges(r));
      expect(direct(fx, r)[before]!.tick).toBeLessThan(at + waveTicks(fx));
      expect(direct(fx, r)[before]!.enemyId).toBe(foe.id);
      // The pulse clock restarted at the last block: the next pulse starts one pulse after it.
      const lastBlock = fx.slot.own['blockAt'] as number;
      expect(fx.slot.own['nextAt']).toBe(lastBlock + fx.ctx.ticks(pulse(r)));
      // The first spent charge is whole again one recharge after its block, and not a tick sooner.
      const whole = at + fx.ctx.ticks(recharge(r));
      run(fx, whole - 1 - fx.state.clock.tick);
      expect(bulwarkBlock(fx.state, fx.ctx)).toBe(false);
      run(fx, 1);
      expect(bulwarkBlock(fx.state, fx.ctx)).toBe(true);
    });

    it(`${r.label}: under the check's pressure every block adds a wave and restarts the pulse (a fault of the plan: the check's rate is not reached)`, () => {
      // The check adds the blocks' waves to an unbroken pulse (check_weapons.py l.259); the rule restarts
      // the pulse clock at a block (BALANCE-weapons.md l.572), so the part of a pulse run before a block is
      // lost. Blocks come evenly, each charge once every recharge / share.
      const fx = weaponFixture(ID, r.rank, r.form);
      const every = fx.ctx.ticks(recharge(r) / settingNumber('w_bulwark_block_expected_share') / charges(r));
      const period = fx.ctx.ticks(pulse(r));
      const blocks = settingNumber('rank_cap');
      let refused = 0;
      run(fx, blocks * every, () => {
        if (fx.state.clock.tick % every === 0 && !bulwarkBlock(fx.state, fx.ctx)) refused += 1;
      });
      expect(refused).toBe(0);
      expect(fx.slot.own['blocks']).toBe(blocks);
      // Between two blocks: the block's wave, and a pulse wave for every whole pulse that ends before the next block.
      expect(wavesOf(fx)).toBe(blocks * Math.ceil(every / period));
      const checkWaves = (blocks * every * blockFactor(r)) / period;
      expect(wavesOf(fx)).toBeLessThan(checkWaves);
    });
  }
});
