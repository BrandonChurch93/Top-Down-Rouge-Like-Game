// THE FLAIL'S BALL, MEASURED IN PLAY against two things the data sets by time: the re-hit gate of a weapon's
// shape that stays live (`weapon_rehit_gate_s`) and the Rot timer of the Spiked Flail by rank (`w_flail_rot_s`).
//
// ---- THE RE-HIT GATE ----
// THE PLAN: game-plan/BALANCE-weapons.md l.84, "`weapon_rehit_gate_s` = 0.50 (s): a weapon shape that stays
// live (Flail ball, glaive, stone) cannot hit the same foe twice inside this time; the glaive's out and back
// legs count as separate passes."; its row of the file's settings, l.1264.
//
// WHY THIS TEST: the setting was named in no test. The Flail's own test
// (tests/sim/weapons/spiked_flail.test.ts) lays a still foe on the chain and counts one hit a ball a circle:
// a still foe is under the ball for a few ticks of a circle that lasts far longer than the gate, so that
// count holds whether the gate is the setting, half of it or twice it. Here a foe is CARRIED WITH THE BALL:
// before every tick it is laid where the weapon itself shows its ball (the state's shapes, the weapon's own
// circle), so it stands in the ball's path on every tick, and the gate alone says when it is hit.
//
// WHAT IS ASKED, of every row of the plan's check of the Spiked Flail (ranks and the evolved form) and of
// the fusion that keeps its ball (the Comet Flail: src/sim/weapons/comet_flail.ts swings the same ball):
//   1. the foe carried with the ball is hit by it on the first tick it is carried, and then again exactly
//      the setting's time after each hit: never sooner ("cannot hit the same foe twice inside this time"),
//      and no later (a later hit would be a longer gate than the plan sets);
//   2. the gate is of "the same foe": a second foe laid under the ball one tick after the first was hit is
//      hit on that tick, while the first is still shut out;
//   3. a foe taken from under the ball and laid back under it before its time ran out is not hit until the
//      time has run out, and is hit on the tick it has.
// Only the ball's own hits are counted (the contract's kind `direct`): a status's ticks and the blast the
// Comet Flail hurls are not the ball's.
//
// NOT asked here: the glaive and the stone, which the plan's line names with the ball. The build holds
// their hits by a list (src/sim/weapons/rime_glaive.ts, "one list a leg"; src/sim/weapons/rune_stones.ts,
// its hit list, the returns apart: BALANCE-weapons.md l.105, "`weapon_rehit_gate_s` does not apply to
// returns"), so no hit of theirs on one foe comes twice in a pass whatever the setting is, and this test
// could not turn red by them. Their own tests ask the passes.
//
// ---- THE ROT TIMER ----
// THE PLAN: game-plan/BALANCE-weapons.md l.244, the Flail's table, its last column "Rot timer (s)
// `w_flail_rot_s`" (a time a rank, and the evolved row's); l.254, "`w_flail_rot_stacks_per_hit` = 1
// (stacks): every hit renews Rot from rank 1 (Rot +0.08 damage taken, in `BALANCE-build.md`)"; l.255,
// "`w_flail_rot_bonus_evolved` = 0.12 (share): Morning Star's heavier Rot replaces the ordinary +0.08 on
// foes it hits"; game-plan/BALANCE-build.md l.90, Rot: "`status_rot_damage_taken` = 0.08 extra damage taken
// ... each application refreshes its source expiry".
// WHY: `w_flail_rot_s` was named in no test. The Flail's own test asks that the hit after a hit is raised
// by Rot, a circle later: it holds whatever the timer is, as long as it outlasts a circle.
// WHAT IS ASKED, of every row of the plan's check of the Spiked Flail: the same carried foe is hit once,
// taken away, and laid back under the ball for one tick:
//   4. the first hit carries the row's damage, bare; laid back one tick before the row's timer has run out
//      since that hit, it takes the row's damage raised by the Rot's share (the evolved row's own share);
//      laid back one tick after the timer has run out, it takes the row's damage, bare;
//   5. "every hit renews Rot": hit several times a gate apart and then taken away, it is still raised one
//      tick before the timer has run out since the LAST of those hits, which is past the timer of the first.
// A hit on the very tick the timer runs out is printed and not asked: whether the last tick is in or out is
// the weapon's own reading of "timer".
// NOT asked: the Comet Flail's Rot (its time is the weapon's own PICK, src/sim/weapons/comet_flail.ts: the
// fusion's row sets none); Rot from two sources; the mount's Blight; what Rot adds to a status's tick.
// No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../src/data/index';
import type { Enemy } from '../../src/sim/contract/index';
import { checkRows, fusionRow, rowSetting, run, still, weaponFixture } from '../sim/weapons/helper';
import type { CheckRow, WeaponFixture } from '../sim/weapons/helper';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These run the weapon's own loop.
const RUNS_THE_LOOP_MS = 240_000;

const GATE = 'weapon_rehit_gate_s';
const FLAIL = 'spiked_flail';
const COMET = 'comet_flail';
/** The contract's word for a hit that is no burst, no field and no status (src/sim/contract/modules.ts, HitKind). */
const DIRECT = 'direct';
/** How many times over the gate a foe is carried: enough for several hits after the first. */
const GATES = 4;

interface Bed { id: string; row: CheckRow }
const beds: Bed[] = [...checkRows(FLAIL).map((row) => ({ id: FLAIL, row })), { id: COMET, row: fusionRow(COMET) }];

/** Where the weapon shows its balls on this tick: its own circles among the state's shapes. */
function balls(fx: WeaponFixture, id: string): { x: number; y: number; r: number }[] {
  const out: { x: number; y: number; r: number }[] = [];
  for (const s of fx.state.shapes) {
    if (s.weapon !== id || s.phase !== 'live' || s.shape.kind !== 'circle') continue;
    // The ball is shown for as long as the weapon is carried (from the tick it was taken): a blast is not.
    if (s.from !== fx.slot.since) continue;
    out.push({ x: s.shape.x, y: s.shape.y, r: s.shape.r });
  }
  return out;
}

/** Lays the body where the ball nearest to it is shown; the first time, where the first ball is. */
function carry(fx: WeaponFixture, id: string, body: Enemy, first: boolean): void {
  const shown = balls(fx, id);
  if (shown.length === 0) throw new Error(`${id}: the weapon shows no ball among the state's shapes on tick ${fx.state.clock.tick}`);
  const at = first ? shown[0]! : shown.reduce((a, b) => (Math.hypot(a.x - body.pos.x, a.y - body.pos.y) <= Math.hypot(b.x - body.pos.x, b.y - body.pos.y) ? a : b));
  body.pos.x = at.x;
  body.pos.y = at.y;
}

/** The ticks on which the ball itself hit the body. */
const ballHits = (fx: WeaponFixture, body: Enemy): number[] => fx.hits.filter((h) => h.enemyId === body.id && h.kind === DIRECT).map((h) => h.tick);

/** A fixture whose weapon has turned one tick, so that its ball is shown, and a body far from every ball. */
function bed(b: Bed): { fx: WeaponFixture; far: { dx: number; dy: number } } {
  const fx = weaponFixture(b.id, b.row.rank, b.row.form);
  run(fx, 1);
  const shown = balls(fx, b.id);
  if (shown.length === 0) throw new Error(`${b.id}, ${b.row.label}: the weapon shows no ball after its first tick`);
  // Far: many times the ball's own circle from the knight, on the knight's own place's far side of nothing:
  // the chain is the ball's distance from him, and a body laid that many chains away is under no ball.
  const chain = Math.max(...shown.map((s) => Math.hypot(s.x - fx.state.rider.pos.x, s.y - fx.state.rider.pos.y) + s.r));
  return { fx, far: { dx: chain * GATES, dy: chain * GATES } };
}

describe('the re-hit gate of the Flail\'s ball is the plan\'s time, in play', () => {
  it('the plan sets a time, and it is more than one tick of the game', () => {
    expect(settingNumber(GATE)).toBeGreaterThan(0);
    const fx = weaponFixture(FLAIL, beds[0]!.row.rank, beds[0]!.row.form);
    // Else every ask below would hold with no gate at all.
    expect(fx.ctx.ticks(settingNumber(GATE))).toBeGreaterThan(1);
    expect(beds.length).toBeGreaterThan(1);
  }, RUNS_THE_LOOP_MS);

  for (const b of beds) {
    const name = `${b.id}, ${b.row.label}`;

    it(`${name}: a foe carried with the ball is hit on the first tick and again exactly the setting's time after each hit`, () => {
      const { fx, far } = bed(b);
      const gate = fx.ctx.ticks(settingNumber(GATE));
      const body = still(fx, far.dx, far.dy);
      const start = fx.state.clock.tick;
      let first = true;
      run(fx, gate * GATES + 1, () => { carry(fx, b.id, body, first); first = false; });
      const hits = ballHits(fx, body);
      // On the first tick it is carried, and on every tick the gate has run out since the hit before.
      const asked = Array.from({ length: GATES + 1 }, (_, i) => start + i * gate);
      expect(hits, `${name}: the ticks of the ball's hits on a foe carried with it from tick ${start}; the gate is ${gate} ticks`).toEqual(asked);
    }, RUNS_THE_LOOP_MS);

    it(`${name}: a second foe laid under the ball while the first is shut out is hit at once`, () => {
      const { fx, far } = bed(b);
      const gate = fx.ctx.ticks(settingNumber(GATE));
      const one = still(fx, far.dx, far.dy);
      const two = still(fx, far.dx, far.dy);
      const start = fx.state.clock.tick;
      let turn = 0;
      run(fx, gate, () => {
        carry(fx, b.id, one, turn === 0);
        if (turn === 1) { two.pos.x = one.pos.x; two.pos.y = one.pos.y; }
        if (turn > 1) carry(fx, b.id, two, false);
        turn += 1;
      });
      expect(ballHits(fx, one), `${name}: the first foe, carried ${gate} ticks from tick ${start}`).toEqual([start]);
      expect(ballHits(fx, two), `${name}: the second foe, laid under the ball on tick ${start + 1}`).toEqual([start + 1]);
    }, RUNS_THE_LOOP_MS);

    it(`${name}: a foe laid back under the ball before its time ran out is not hit until it has`, () => {
      const { fx, far } = bed(b);
      const gate = fx.ctx.ticks(settingNumber(GATE));
      const body = still(fx, far.dx, far.dy);
      const start = fx.state.clock.tick;
      const home = { x: body.pos.x, y: body.pos.y };
      let turn = 0;
      // Under the ball on the first tick; away for the ticks after it; back under it for the last two ticks
      // before the time runs out and the two after.
      const away = (t: number): boolean => t > 0 && t < gate - 2;
      run(fx, gate + 2, () => {
        if (away(turn)) { body.pos.x = home.x; body.pos.y = home.y; }
        else if (turn === 0) carry(fx, b.id, body, true);
        else {
          // Back: where the first ball is shown now (the body stood far, and nearest would still name a ball).
          carry(fx, b.id, body, true);
        }
        turn += 1;
      });
      // It was away for some ticks: else this is the first ask again.
      expect(gate - 2, `${name}: the gate in ticks leaves no tick to take the foe away`).toBeGreaterThan(1);
      expect(ballHits(fx, body), `${name}: under the ball on tick ${start}, away, back from tick ${start + gate - 2}; the gate is ${gate} ticks`).toEqual([start, start + gate]);
    }, RUNS_THE_LOOP_MS);
  }
});

describe('the Rot of the Spiked Flail\'s ball lasts the row\'s timer, in play', () => {
  const rows = beds.filter((b) => b.id === FLAIL);
  /** The share Rot adds to a hit on the row's form (BALANCE-weapons.md l.255: the evolved row's own replaces the ordinary). */
  const share = (r: CheckRow): number => (r.form === 'evolved' ? settingNumber('w_flail_rot_bonus_evolved') : settingNumber('status_rot_damage_taken'));
  /** Places after the point to which a raised hit is held: a product of two settings. */
  const PLACES = 9;

  /**
   * The foe is carried `renewals` gates (hit once and then once a gate), taken away, and laid back under the
   * ball for one tick `after` ticks past the last of those hits. What the ball's hits on it took, in order,
   * and the tick of the last carried hit.
   */
  function ride(b: Bed, renewals: number, after: number): { amounts: number[]; ticks: number[]; last: number; back: number } {
    const { fx, far } = bed(b);
    const gate = fx.ctx.ticks(settingNumber(GATE));
    const body = still(fx, far.dx, far.dy);
    const home = { x: body.pos.x, y: body.pos.y };
    const start = fx.state.clock.tick;
    const last = start + renewals * gate;
    const back = last + after;
    let first = true;
    run(fx, back - start + 1, () => {
      const now = fx.state.clock.tick;
      if (now <= last) { carry(fx, b.id, body, first); first = false; }
      else if (now === back) carry(fx, b.id, body, true);
      else { body.pos.x = home.x; body.pos.y = home.y; }
    });
    const mine = fx.hits.filter((h) => h.enemyId === body.id && h.kind === DIRECT);
    return { amounts: mine.map((h) => h.amount), ticks: mine.map((h) => h.tick), last, back };
  }

  it('the plan gives a timer a row, each longer than the gate, and a share Rot adds', () => {
    expect(rows.length).toBeGreaterThan(1);
    for (const b of rows) {
      const fx = weaponFixture(b.id, b.row.rank, b.row.form);
      // Else the foe laid back before the timer ran out would still be shut out by the gate.
      expect(fx.ctx.ticks(rowSetting('w_flail_rot_s', b.row)) - 1, b.row.label).toBeGreaterThan(fx.ctx.ticks(settingNumber(GATE)));
      expect(share(b.row), b.row.label).toBeGreaterThan(0);
    }
    // The rows do not all hold one timer: else a rank's timer could not be told from another's.
    expect(new Set(rows.map((b) => rowSetting('w_flail_rot_s', b.row))).size).toBeGreaterThan(1);
  }, RUNS_THE_LOOP_MS);

  const told: string[] = [];
  for (const b of rows) {
    const name = `${b.id}, ${b.row.label}`;
    const damage = rowSetting('w_flail_damage', b.row);
    const timer = rowSetting('w_flail_rot_s', b.row);

    it(`${name}: a hit one tick before the timer of ${timer} s has run out is raised by Rot, a hit one tick after it is bare`, () => {
      const rot = weaponFixture(b.id, b.row.rank, b.row.form).ctx.ticks(timer);
      const inside = ride(b, 0, rot - 1);
      expect(inside.ticks, `${name}: hit on the first tick and laid back ${rot - 1} ticks after`).toEqual([inside.last, inside.back]);
      expect(inside.amounts[0], `${name}: the first hit`).toBe(damage);
      expect(inside.amounts[1], `${name}: laid back ${rot - 1} ticks after the hit; the timer is ${rot} ticks`).toBeCloseTo(damage * (1 + share(b.row)), PLACES);
      const outside = ride(b, 0, rot + 1);
      expect(outside.ticks, `${name}: hit on the first tick and laid back ${rot + 1} ticks after`).toEqual([outside.last, outside.back]);
      expect(outside.amounts[1], `${name}: laid back ${rot + 1} ticks after the hit; the timer is ${rot} ticks`).toBe(damage);
      // Printed, not asked: the tick the timer runs out on.
      const edge = ride(b, 0, rot);
      told.push(`${b.row.label}: timer ${timer} s (${rot} ticks), bare ${damage}, raised ${inside.amounts[1]}, on the tick it runs out ${edge.amounts[1] === damage ? 'bare' : 'raised'}`);
    }, RUNS_THE_LOOP_MS);

    it(`${name}: every hit renews Rot: the timer runs from the last hit`, () => {
      const fx = weaponFixture(b.id, b.row.rank, b.row.form);
      const rot = fx.ctx.ticks(timer);
      const gate = fx.ctx.ticks(settingNumber(GATE));
      // As many gates as carry the last hit past half the timer: one tick before the timer has run out since
      // the last hit is then well past the timer of the first.
      const renewals = Math.ceil(rot / gate / (1 + 1));
      const r = ride(b, renewals, rot - 1);
      expect(r.ticks.length, `${name}: hits`).toBe(renewals + 1 + 1);
      expect(r.back - r.ticks[0]!, `${name}: the last hit comes after the first hit's timer has run out`).toBeGreaterThan(rot);
      expect(r.amounts[0], `${name}: the first hit`).toBe(damage);
      // Every hit after the first found Rot on it.
      for (const [i, a] of r.amounts.entries()) if (i > 0) expect(a, `${name}: hit ${i + 1} of ${r.amounts.length}, at tick ${r.ticks[i]}`).toBeCloseTo(damage * (1 + share(b.row)), PLACES);
    }, RUNS_THE_LOOP_MS);
  }

  it('prints what each row measured', () => {
    console.log(`the Spiked Flail's Rot: ${told.join('; ')}`);
    expect(told.length).toBe(rows.length);
  }, RUNS_THE_LOOP_MS);
});
