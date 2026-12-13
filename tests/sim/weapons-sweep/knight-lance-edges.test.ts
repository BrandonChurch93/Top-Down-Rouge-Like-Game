// THE EDGES OF THE KNIGHT'S LANCE THAT NO FAST TEST HELD (the lead's wh33 of Dec 10, 2026, 10:39 PM MT: the
// sweep goes on, four weapon files a lot; the weapons' builder's word of 10:42 PM: knight_lance.ts first).
//
// HOW THEY WERE FOUND: 40 small changes of src/sim/weapons/knight_lance.ts, drawn by the seed 20261210 from
// the 56 places where one sign may be turned, each ridden alone against 108 files of tests/sim/weapons
// (every file that rides no long loop bed, and iron_snares_ring.test.ts). A change that stood is held here
// by a clause that is red on the change and green on the rule as it stands. Each clause names its place
// (the line of knight_lance.ts at main caf5e0f3) and the sign that stood.
//
// THE RIDE OF THESE BEDS IS LAID BY HAND where an exact edge is asked: the knight stands on the bed's own
// place and the place he came from is laid behind him before every tick, so his speed is the step laid over
// the tick's time and nothing is rounded on the way.
//
// No number of the game is typed: every amount, time and length is read from the data or from the bed.
import { describe, expect, it } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { stepSeconds } from '../../../src/sim/contract/index';
import { checkRows, forward, rowSetting, run, still, weaponFixture } from '../weapons/helper';
import type { CheckRow, WeaponFixture } from '../weapons/helper';

const LANCE = 'knight_lance';
const rows = checkRows(LANCE);
const SUNDER = rows.find((r) => r.form === 'evolved')!;
const cooldown = (r: CheckRow): number => rowSetting('w_lance_cooldown_s', r);
const couch = (r: CheckRow): number => rowSetting('w_lance_couch_s', r);
const minShare = settingNumber('w_lance_couch_min_speed_share');
const windup = settingNumber('w_lance_windup_s');
const hitS = settingNumber('w_lance_hit_s');
const anim = settingNumber('w_lance_anim_s');
const half = (n: number): number => n / [n, n].length;

/** Before a tick: the place the knight came from is laid `far` behind him, against his way forward. */
function came(fx: WeaponFixture, far: number): void {
  const r = fx.state.rider;
  const way = forward(fx);
  r.prev = { x: r.pos.x - far * way.x, y: r.pos.y - far * way.y };
}
/** The beats the Lance says over `ticks` ticks of a ride laid by `came`, each with its tick. */
function told(fx: WeaponFixture, ticks: number, far: number): { beat: string; at: number }[] {
  const out: { beat: string; at: number }[] = [];
  fx.ctx.takeEvents();
  for (let i = 0; i < ticks; i++) {
    const at = fx.state.clock.tick;
    run(fx, 1, () => came(fx, far));
    for (const e of fx.ctx.takeEvents()) if (e.type === 'weaponFired') out.push({ beat: e.beat, at });
  }
  return out;
}
/** The hurried jab. PICK of this file: a rate no build reaches, laid by hand, so the period is the game's shortest cooldown. */
function hurried(r: CheckRow): { fx: WeaponFixture; scale: number; from: number; to: number; period: number } {
  const fx = weaponFixture(LANCE, r.rank, r.form);
  const periodS = settingNumber('cooldown_min_s');
  fx.state.build.derived.attackRateMult = cooldown(r) / periodS;
  const scale = periodS / anim;
  return { fx, scale, from: fx.ctx.ticks(windup * scale), to: fx.ctx.ticks((windup + hitS) * scale), period: fx.ctx.ticks(periodS) };
}
const shapesOf = (fx: WeaponFixture) => fx.state.shapes.filter((s) => s.weapon === LANCE);

describe('the least speed of the couch (knight_lance.ts, `couchClock`, l.27)', () => {
  it.each(rows)('l.27, `speed < num(\'w_lance_couch_min_speed_share\') * f.d.mountSpeed` turned to `<=`, $label: a knight who rides at exactly the least speed of the couch keeps it: the couch is told when its time is ridden', (r) => {
    const fx = weaponFixture(LANCE, r.rank, r.form);
    const least = minShare * fx.state.build.derived.mountSpeed;
    const far = least * stepSeconds();
    // The premise: the step laid is exactly the least speed over a tick, and the knight stands where nothing is rounded.
    expect(far / stepSeconds()).toBe(least);
    expect(fx.state.rider.pos.x - (fx.state.rider.pos.x - far * forward(fx).x)).toBe(far * forward(fx).x);
    const beats = told(fx, fx.ctx.ticks(couch(r)) + 1, far);
    expect(beats.filter((b) => b.beat === 'couched').map((b) => b.at)).toEqual([fx.ctx.ticks(couch(r))]);
  });
});

describe('the shapes of a jab that is hurried (knight_lance.ts, `tick`, l.77)', () => {
  it.each(rows)('l.77, `times.from * scale` turned to `/`, $label: at the shortest cooldown the tell stands to the tick before the shrunk wind-up ends, the lane from that tick to the end of the shrunk hit, and nothing is said after it', (r) => {
    const { fx, scale, from, to, period } = hurried(r);
    // The premise: the cast is scaled, and its hit is over before the next cast begins.
    expect(scale).toBeLessThan(1);
    expect(from).toBeLessThan(fx.ctx.ticks(windup / scale));
    expect(to).toBeLessThan(period);
    const seen = { tell: 0, lane: 0, none: 0 };
    for (let now = 0; now < period; now++) {
      run(fx, 1);
      const said = shapesOf(fx);
      if (now < from) {
        expect(said.map((s) => [s.phase, s.from, s.until])).toEqual([['tell', 0, from - 1]]);
        seen.tell += 1;
      } else if (now < to) {
        expect(said.map((s) => [s.phase, s.from, s.until])).toEqual([['live', from, to - 1]]);
        seen.lane += 1;
      } else {
        expect(said).toEqual([]);
        seen.none += 1;
      }
    }
    expect(seen.lane).toBeGreaterThan(0);
    expect(seen.none).toBeGreaterThan(0);
  });
});

describe('the end of a hurried jab\'s hit (knight_lance.ts, `tick`, l.78)', () => {
  /** A foe laid in the lane before the tick `at` of the first, hurried jab: the hits it takes on that tick. */
  function laidAt(r: CheckRow, at: number): number {
    const { fx } = hurried(r);
    run(fx, at);
    const way = forward(fx);
    const reach = half(rowSetting('w_lance_jab_length_L', r));
    still(fx, way.x * reach, way.y * reach);
    run(fx, 1);
    return fx.hits.length;
  }
  it.each(rows)('l.78, `times.to * scale` turned to `/`, $label: at the shortest cooldown the hit ends with the shrunk hit time: a foe that comes into the lane on its last tick is hit, one that comes on the tick after is not', (r) => {
    const { scale, from, to, period } = hurried(r);
    expect(scale).toBeLessThan(1);
    expect(to).toBeGreaterThan(from);
    expect(to).toBeLessThan(period);
    expect(laidAt(r, to - 1)).toBe(1);
    expect(laidAt(r, to)).toBe(0);
  });
});

describe('where the Sunderlance\'s far share begins (knight_lance.ts, `tick`, l.115)', () => {
  it('l.115, `dist(e.pos, r.pos) > near` turned to `>=`: a body exactly w_lance_far_past_L_evolved from the knight takes the whole couched damage; the far share is for the bodies past it', () => {
    const fx = weaponFixture(LANCE, SUNDER.rank, SUNDER.form);
    const near = proseNumber('w_lance_far_past_L_evolved');
    const far = fx.state.build.derived.mountSpeed * stepSeconds();
    const period = fx.ctx.ticks(cooldown(SUNDER));
    // The premise: the couch time is ridden before the second attack, so that attack is couched.
    expect(fx.ctx.ticks(couch(SUNDER))).toBeLessThanOrEqual(period);
    const first = told(fx, period, far);
    expect(first.map((b) => b.beat)).toContain('couched');
    const way = forward(fx);
    const body = still(fx, way.x * near, way.y * near);
    const second = told(fx, period, far);
    expect(second.map((b) => b.beat)).toContain('couchedThrust');
    const thrust = fx.hits.filter((h) => h.enemyId === body.id && h.pierces === true);
    expect(thrust.map((h) => h.amount)).toEqual([rowSetting('w_lance_couch_damage', SUNDER)]);
    expect(settingNumber('w_lance_far_share_evolved')).toBeLessThan(1);
  });
});
