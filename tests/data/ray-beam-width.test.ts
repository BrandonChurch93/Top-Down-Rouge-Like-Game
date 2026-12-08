// THE SAINT'S RAY, MEASURED IN PLAY against the width of its beam (`w_ray_width_L`).
//
// THE PLAN: game-plan/BALANCE-weapons.md l.858, "`w_ray_width_L` = 0.5 (L): beam width; Area scales it and
// the length."; its row of the file's settings, l.1320; l.846, "A beam that starts on the facing and sweeps
// a full circle clockwise round the rider, then rests. Eye of Dawn has two beams opposite each other, each
// turning a full circle."
//
// WHY THIS TEST: the setting was named in no test. The Ray's own test (tests/sim/weapons/saints_ray.test.ts)
// asks that a body is met "no later than the beam's middle line comes to it": that holds for any width. A
// beam that turns a full circle comes to every foe inside its length whatever its width is, so the width
// shows in one place alone: BESIDE THE BEAM WHERE IT APPEARS, on the side it turns away from. A foe there
// is under the beam on the tick it appears if it stands within half the width of the beam's line, and is
// otherwise left behind until a beam has come round to it.
//
// WHAT IS ASKED, of every row of the plan's check of the Saint's Ray (ranks and the evolved form), at its
// first cast, with three still foes half the row's beam length ahead of the knight:
//   1. the foe on the line of his way forward is hit first on the tick the beam appears;
//   2. the foe laid beside that line, against the clock, a little less than half the width from it, is hit
//      first on that same tick;
//   3. the foe laid a little more than half the width from it on that side is not hit on that tick, and is
//      hit only when a beam has come round: later than half the way to the next beam's coming (a full
//      circle for one beam, half a circle for the Eye of Dawn's two), and within the circle's time.
//   4. THE FOE'S OWN SIZE: the same three asks of the first row with the foes given, in turn, the weapon
//      hit radius of every size the plan names (game-plan/BALANCE-feel.md l.488 to l.502, the rows
//      `enemy_<size>_hurt_radius_L`, "weapon hit radius"): the beam meets a body where its hurt circle
//      touches it, so the edge lies half the width and that radius from the line.
// "A little" is one part in THIN of half the width, the test's own measure and no number of the game. The
// bed's still foe has no size of its own; in asks 1 to 3 the test adds whatever it has.
// The check's rows cast slower than their circle lasts (asked below), so the circle's time is not scaled.
// NOT asked: Area on the width (the bed's build has none); the width at the beam's far end; the width
// drawn (src/world/effects is not this test's); the Ray's fusions.
// No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber, settings } from '../../src/data/index';
import type { SettingName } from '../../src/data/index';
import { CLOCKWISE } from '../../src/sim/contract/index';
import type { Enemy } from '../../src/sim/contract/index';
import { checkRows, forward, rowSetting, run, still, weaponFixture } from '../sim/weapons/helper';
import type { CheckRow, WeaponFixture } from '../sim/weapons/helper';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These run the weapon's own loop.
const RUNS_THE_LOOP_MS = 240_000;

const RAY = 'saints_ray';
const WIDTH = 'w_ray_width_L';
const LENGTH = 'w_ray_length_L';
const SWEEP = 'w_ray_sweep_s';
const COOLDOWN = 'w_ray_cooldown_s';
const BEAMS = 'w_ray_beams';
/** The contract's word for a hit that is no burst, no field and no status (src/sim/contract/modules.ts, HitKind). */
const DIRECT = 'direct';
/** "A little": one part in this many of half the width, inside the beam's edge or outside it. */
const THIN = 1024;

const rows = checkRows(RAY);

interface Bed { fx: WeaponFixture; on: Enemy; inside: Enemy; outside: Enemy; circle: number; beams: number }

/** The row's bed: one foe on the line ahead, one just inside the beam's edge and one just outside it, against the clock. */
function bed(row: CheckRow, hurt: number | null = null): Bed {
  const fx = weaponFixture(RAY, row.rank, row.form);
  const d = forward(fx);
  // The side the beam turns away from: a quarter turn from the way forward, against the clock (the
  // contract's CLOCKWISE is the sign of the angle's change in a turn seen as clockwise).
  const side = { x: CLOCKWISE * d.y, y: -CLOCKWISE * d.x };
  const along = rowSetting(LENGTH, row) / 2;
  const half = settingNumber(WIDTH) / 2;
  // A foe of the bed's, given the hurt radius asked where one is asked.
  const lay = (across: number): Enemy => {
    const e = still(fx, d.x * along + side.x * across, d.y * along + side.y * across);
    if (hurt !== null) e.hurtRadius = hurt;
    return e;
  };
  const on = lay(0);
  const reach = half + on.hurtRadius;
  return {
    fx, on, inside: lay(reach - half / THIN), outside: lay(reach + half / THIN),
    circle: fx.ctx.ticks(rowSetting(SWEEP, row)), beams: rowSetting(BEAMS, row),
  };
}

/** The sizes the plan gives a weapon hit radius: every word between `enemy_` and `_hurt_radius_L` among the settings. */
const HURT = /^enemy_([a-z]+)_hurt_radius_L$/;
const hurtRows = (Object.keys(settings) as SettingName[]).filter((name) => HURT.test(name));

/** The tick the Ray itself first hit the body; -1 where it never did. */
const firstHit = (fx: WeaponFixture, body: Enemy): number => fx.hits.find((h) => h.enemyId === body.id && h.kind === DIRECT)?.tick ?? -1;

describe('the Saint\'s Ray\'s beam is as wide as the plan sets, in play', () => {
  it('the plan sets a width, and no row of the check casts faster than its circle turns', () => {
    expect(settingNumber(WIDTH)).toBeGreaterThan(0);
    expect(rows.length).toBeGreaterThan(1);
    // The scale of the attack's times is one while the period is not shorter than the circle (l.871).
    for (const row of rows) expect(rowSetting(COOLDOWN, row), row.label).toBeGreaterThanOrEqual(rowSetting(SWEEP, row));
    // "A little" is less than the whole: the foe inside stands on the side, not on the line or across it.
    expect(THIN).toBeGreaterThan(1);
  }, RUNS_THE_LOOP_MS);

  for (const row of rows) {
    it(`${row.label}: beside the beam where it appears, a foe within half the width is hit on that tick and a foe past it only when a beam comes round`, () => {
      const b = bed(row);
      // One whole cast: the first starts on the first tick, and the row's period holds its circle.
      run(b.fx, b.fx.ctx.ticks(rowSetting(COOLDOWN, row)));
      const appears = firstHit(b.fx, b.on);
      expect(appears, `${row.label}: the foe on the line was never hit`).toBeGreaterThanOrEqual(0);
      const inside = firstHit(b.fx, b.inside);
      const outside = firstHit(b.fx, b.outside);
      console.log(`[ray-beam-width] ${row.label}: ${WIDTH} ${settingNumber(WIDTH)}, ${b.beams} beam(s), a circle of ${b.circle} ticks; the beam appears on tick ${appears}; inside the edge hit on ${inside}, outside it on ${outside}`);
      expect(inside, `${row.label}: the foe inside the beam's edge`).toBe(appears);
      expect(outside, `${row.label}: the foe outside the beam's edge`).toBeGreaterThan(appears + b.circle / b.beams / 2);
      expect(outside, `${row.label}: the foe outside the beam's edge`).toBeLessThan(appears + b.circle);
    }, RUNS_THE_LOOP_MS);
  }

  it('the plan names sizes with a weapon hit radius, and they differ', () => {
    expect(hurtRows.length).toBeGreaterThan(1);
    expect(new Set(hurtRows.map((name) => settingNumber(name))).size).toBeGreaterThan(1);
    for (const name of hurtRows) expect(settingNumber(name), name).toBeGreaterThan(0);
  }, RUNS_THE_LOOP_MS);

  for (const name of hurtRows) {
    it(`${name}: a foe of that hurt radius is met half the width and its radius from the beam's line, and not past it`, () => {
      const row = rows[0]!;
      const b = bed(row, settingNumber(name));
      expect(b.on.hurtRadius).toBe(settingNumber(name));
      run(b.fx, b.fx.ctx.ticks(rowSetting(COOLDOWN, row)));
      const appears = firstHit(b.fx, b.on);
      expect(appears, `${name}: the foe on the line was never hit`).toBeGreaterThanOrEqual(0);
      const inside = firstHit(b.fx, b.inside);
      const outside = firstHit(b.fx, b.outside);
      console.log(`[ray-beam-width] ${name} ${settingNumber(name)}, ${row.label}: the beam appears on tick ${appears}; inside the edge hit on ${inside}, outside it on ${outside}`);
      expect(inside, `${name}: the foe inside the edge`).toBe(appears);
      expect(outside, `${name}: the foe outside the edge`).toBeGreaterThan(appears + b.circle / b.beams / 2);
      expect(outside, `${name}: the foe outside the edge`).toBeLessThan(appears + b.circle);
    }, RUNS_THE_LOOP_MS);
  }
});
