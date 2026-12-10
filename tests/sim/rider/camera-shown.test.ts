// The camera and the ring's shown spot (kit/addenda/007-a-ring-and-the-solids.md, rule 6: the faint ring and
// the camera's aim are one spot; work/CAMERA.md, The rule, 4). The boss module writes two things into its
// own part (the boss builder's mail of Dec 3, 2026, 1:58 AM MT): own.ringShownOff, the shown spot's offset
// for the camera's own tick, from the knight's place while the ring is not locked and from the locked
// centre once it is, never null; and own.ringShown, the spot of this tick for the scene, which is that
// same sum. The camera reads the offset alone. These tests play the boss's part by that law (the lead's
// pick of 1:30 AM MT): the offset moves a fixed length a tick at most, in the warning toward the would-be
// spot's offset from the knight, from the lock on toward none.
// The boss's own test of the law is tests/sim/boss/ringshown.test.ts; here it is only the camera's read.
// TURNED BY THE LEAD'S RULING OF DEC 6, 2026, 10:05 PM MT (O902: in 22 of 26 warnings measured the would-be
// spot jumped from one side of a prop to the other and the picture went after it; "through the warning the
// camera aims at the knight held inside the maps walls and takes no props slide; from the lock it goes ONCE
// to the locked centre at the glides own length"). The boss's part played here is what it was: the drawn
// ring still glides. What the clauses below held of the rectangle ON THE DRAWN RING in a warning they hold
// now of the rectangle ON HIM, and from the lock on of its one way to the locked centre. The rule's own
// clauses (the saw, the walls, the way) are tests/sim/rider/camera-warning-aim.test.ts.
// The windows are the plan's own (src/data/plan-tables/BALANCE-feel.json, the tables of l.55 and l.139); no
// number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { STEER_GRID, hashState, makeFixture, stepSeconds, ticksOf, viewOf } from '../../../src/sim/contract/index';
import type { BossFight, Fixture, SimData, Vec } from '../../../src/sim/contract/index';
import { rider } from '../../../src/sim/rider/index';
import { planTables } from './helpers';
import { BARE, ROOMY, liftOf } from './knight-room';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const RING_R = settingNumber('boss_arena_radius_L');
const WARNING = ticksOf(settingNumber('boss_warning_s'));
const EASE = ticksOf(settingNumber('boss_camera_ease_s'));
/**
 * The length the shown spot moves in a tick at most (the lead's pick of Dec 3, 2026, 1:30 AM MT, as the boss
 * builder mailed it): the knight's riding speed times (the ring's radius less the keep-inside) over the
 * keep-inside, a tick's share of it.
 */
const KEEP = settingNumber('boss_arena_slide_keep_inside_L');
const GLIDE = ((settingNumber('knight_ride_speed_L_s') * (RING_R - KEEP)) / KEEP) * stepSeconds();
/** The ticks of the test's glide: a jump of the would-be spot that takes this many ticks to close. */
const GLIDES = 1 + 1 + 1 + 1;
const PER_CENT = 100;
/** The rounding of a few sums of places of this size. */
const SMALL = Number.EPSILON * RING_R * RING_R * PER_CENT;

interface Window { name: string; aspect: number; share: number }
/** The plan's windows in which the boss's ring fits whole (the table of l.55 beside that of l.139). */
function windows(): Window[] {
  const tables = planTables('BALANCE-feel');
  const shapes = tables.find((t) => t.header.includes('Top HUD share'))!;
  const zooms = tables.find((t) => t.header.includes('Zoom applied'))!;
  const col = (t: typeof shapes, name: string) => t.header.indexOf(name);
  return shapes.rows.flatMap((row) => {
    const cell = row[0]!;
    const size = /`(\d+)x(\d+)`/.exec(cell)!;
    const name = cell.slice(0, cell.indexOf('(')).trim();
    const device = name.replace(/\s+\d[\d.:]*$/, '');
    const zoomRow = zooms.rows.find((z) => z[0]!.startsWith(device) && z[col(zooms, 'Ring')]!.startsWith('Boss'))!;
    if (zoomRow[col(zooms, 'Full outer fits?')] !== 'Yes') return [];
    return [{ name, aspect: Number(size[1]) / Number(size[2]), share: parseFloat(row[col(shapes, 'Top HUD share')]!) / PER_CENT }];
  });
}
const WINDOWS = windows();

function fixture(w: Window, data?: SimData): Fixture {
  return makeFixture({ modules: { rider }, start: { view: viewOf(w.aspect, undefined, w.share) }, ...(data !== undefined ? { data } : {}) });
}
function steer(f: Fixture, x: number, y: number): void {
  rider.steer(f.state, f.ctx, { type: 'steer', x, y, tick: f.state.run.gateTick });
}
/** The spot the scene draws the ring at, as the boss's step last wrote it. */
const shown = (f: Fixture): Vec => f.state.boss!.own.ringShown as unknown as Vec;
/** A spot moved toward another by the glide's length at most; on it where it is nearer. */
function toward(from: Vec, to: Vec): Vec {
  const gap = far({ x: to.x - from.x, y: to.y - from.y });
  if (gap <= GLIDE) return { x: to.x, y: to.y };
  return { x: from.x + ((to.x - from.x) / gap) * GLIDE, y: from.y + ((to.y - from.y) / gap) * GLIDE };
}
/**
 * The boss's part of a tick, after the rider's step. The spot of this tick is the camera's own sum: the
 * knight's place (the locked centre, once locked) and the offset the tick before left. Then the offset of
 * the next tick: in the warning the rules' ring is where it would lock now (the knight's place moved by
 * `wouldBe`) and the offset moves toward that; `locks` ends the warning on this tick, and the offset is
 * from the locked centre from then on and moves toward none.
 */
function bossStep(f: Fixture, wouldBe: Vec, locks = false): void {
  const fight = f.state.boss!;
  const ring = fight.ring!;
  const at = f.state.rider.pos;
  const off = fight.own.ringShownOff as unknown as Vec;
  if (ring.locked) {
    fight.own.ringShown = { x: ring.x + off.x, y: ring.y + off.y };
    fight.own.ringShownOff = { ...toward(off, NONE) };
    return;
  }
  const spot = { x: at.x + off.x, y: at.y + off.y };
  fight.own.ringShown = spot;
  ring.x = at.x + wouldBe.x;
  ring.y = at.y + wouldBe.y;
  if (locks) {
    ring.locked = true;
    fight.stage = 'fight';
    fight.own.ringShownOff = { ...toward({ x: spot.x - ring.x, y: spot.y - ring.y }, NONE) };
  } else {
    fight.own.ringShownOff = { ...toward(off, wouldBe) };
  }
}
/** The warning starts, as the boss module starts it: a faint ring on the knight, not locked. */
function warn(f: Fixture, writesTheSpot = true): BossFight {
  const { x, y } = f.state.rider.pos;
  const fight: BossFight = {
    fight: 0, last: false, card: 'test-card', enemyId: -1, stage: 'warning', warningUntil: f.state.clock.tick + WARNING,
    ring: { x, y, r: RING_R, locked: false }, open: false, openUntil: 0,
    own: writesTheSpot ? { ringShown: { x, y }, ringShownOff: { x: 0, y: 0 } } : {},
  };
  f.state.boss = fight;
  return fight;
}
/** One tick: the rider's step with the camera, then the boss's part. */
function tick(f: Fixture, wouldBe: Vec, locks = false): void {
  f.state.clock.tick += 1;
  rider.move(f.state, f.ctx);
  bossStep(f, wouldBe, locks);
}
/** From a spot to the centre of the HUD-clear rectangle shown; nothing when the rectangle stands on it. */
function offTheSpot(f: Fixture, spot: Vec): number {
  const v = f.state.view;
  const dx = v.x - spot.x;
  // Top to bottom the spot lies under the middle of the HUD-clear rectangle by half the knight's room shown
  // (kit/addenda/018, rules 1 to 3; ./knight-room.ts): on it where the data makes no room. At a ring held
  // at the cap (kit/addenda/019, rule 2) it lies by the stand of his place under the spot.
  const dy = v.y + (v.base.hudTop * v.zoom) / (1 + 1) + liftOf(f.ctx.data, v, RING_R, f.state.rider.pos.y - spot.y) - spot.y;
  return Math.sqrt(dx * dx + dy * dy);
}
const NONE: Vec = { x: 0, y: 0 };
/** The camera's aim of this tick, where the rider's step keeps it (src/sim/rider/index.ts, CameraOwn: ax, ay). */
function aimOf(f: Fixture): Vec {
  const cam = (f.state.rider.own as unknown as { cam: { ax: number; ay: number } }).cam;
  return { x: cam.ax, y: cam.ay };
}
/** His own place, a copy. */
const placeOf = (f: Fixture): Vec => ({ x: f.state.rider.pos.x, y: f.state.rider.pos.y });
/** A would-be spot beside him, up and to the right, as far off as the glide goes in its ticks. */
const ASIDE: Vec = { x: GLIDE * GLIDES * Math.SQRT1_2, y: -GLIDE * GLIDES * Math.SQRT1_2 };
function far(v: Vec): number {
  return Math.sqrt(v.x * v.x + v.y * v.y);
}

describe('the camera and the ring\'s shown spot: on him through the warning, once to the locked centre after it', () => {
  for (const w of WINDOWS) {
    describe(w.name, () => {
      it('with no prop near, the shown spot is the knight and then the locked centre: the view is, to the bit, what it is where no spot is written', () => {
        const withSpot = fixture(w);
        const without = fixture(w);
        for (const f of [withSpot, without]) steer(f, STEER_GRID, 0);
        warn(withSpot);
        warn(without, false);
        for (let i = 1; i <= WARNING + EASE; i++) {
          tick(withSpot, NONE, i === WARNING);
          // The same without a written spot: the rules' ring rides with him, and locks where he is.
          without.state.clock.tick += 1;
          rider.move(without.state, without.ctx);
          const ring = without.state.boss!.ring!;
          if (!ring.locked) {
            ring.x = without.state.rider.pos.x;
            ring.y = without.state.rider.pos.y;
          }
          if (i === WARNING) {
            ring.locked = true;
            without.state.boss!.stage = 'fight';
          }
          expect(withSpot.state.view).toEqual(without.state.view);
        }
        expect(hashState({ ...withSpot.state, boss: null })).toBe(hashState({ ...without.state, boss: null }));
      });

      it('in the warning, a spot that rides beside him: once the ease is over the rectangle stands on HIM on every tick, as he rides, and the drawn ring beside him by its offset', () => {
        const f = fixture(w);
        steer(f, STEER_GRID, 0);
        warn(f);
        // The offset stands from the start (a prop beside him when the warning began).
        f.state.boss!.own.ringShownOff = { ...ASIDE };
        for (let i = 1; i <= EASE + WARNING; i++) {
          tick(f, ASIDE);
          if (i > EASE) expect(offTheSpot(f, placeOf(f))).toBeLessThanOrEqual(SMALL);
        }
        expect(far({ x: shown(f).x - f.state.rider.pos.x, y: shown(f).y - f.state.rider.pos.y })).toBeCloseTo(far(ASIDE), 9);
      });

      it('in the warning, a spot that jumps as he passes a prop: the rectangle stands on HIM on every tick of the drawn ring\'s glide and after it, and moves by no more than his own step: nothing of the glide', () => {
        const f = fixture(w);
        steer(f, STEER_GRID, 0);
        warn(f);
        for (let i = 1; i <= EASE + 1; i++) tick(f, NONE);
        expect(offTheSpot(f, placeOf(f))).toBeLessThanOrEqual(SMALL);
        for (let i = 1; i <= GLIDES + WARNING; i++) {
          const before = { x: f.state.view.x, y: f.state.view.y };
          tick(f, ASIDE);
          expect(offTheSpot(f, placeOf(f))).toBeLessThanOrEqual(SMALL);
          const moved = far({ x: f.state.view.x - before.x, y: f.state.view.y - before.y });
          expect(moved).toBeLessThanOrEqual(far(f.state.rider.vel) * stepSeconds() + SMALL);
        }
        expect(far({ x: shown(f).x - f.state.rider.pos.x - ASIDE.x, y: shown(f).y - f.state.rider.pos.y - ASIDE.y })).toBeLessThanOrEqual(SMALL);
      });

      it('the lock in the middle of the drawn ring\'s glide: the rectangle stands on him to the lock, moves by the glide\'s step at most from the lock on, never away from the locked centre, and ends on it', () => {
        const f = fixture(w);
        steer(f, STEER_GRID, 0);
        warn(f);
        for (let i = 1; i <= EASE + 1; i++) tick(f, NONE);
        // The spot jumps, and the warning ends on the next tick: the drawn ring's glide has only begun.
        tick(f, ASIDE);
        tick(f, ASIDE, true);
        expect(offTheSpot(f, placeOf(f))).toBeLessThanOrEqual(SMALL);
        const ring = f.state.boss!.ring!;
        expect(far({ x: shown(f).x - ring.x, y: shown(f).y - ring.y })).toBeGreaterThan(GLIDE);
        let gap = far({ x: aimOf(f).x - ring.x, y: aimOf(f).y - ring.y });
        expect(gap).toBeGreaterThan(GLIDE);
        for (let i = 1; i <= WARNING; i++) {
          const before = { x: f.state.view.x, y: f.state.view.y };
          tick(f, ASIDE);
          // The window stands on the aim, lifted as at any ring; the aim is on its one way to the centre.
          expect(offTheSpot(f, aimOf(f))).toBeLessThanOrEqual(SMALL);
          const left = far({ x: aimOf(f).x - ring.x, y: aimOf(f).y - ring.y });
          expect(left).toBeLessThanOrEqual(Math.max(0, gap - GLIDE) + SMALL);
          gap = left;
          // No jump: the aim no longer rides with him, and the rectangle moves by the one way alone.
          const moved = far({ x: f.state.view.x - before.x, y: f.state.view.y - before.y });
          expect(moved).toBeLessThanOrEqual(GLIDE + SMALL);
        }
        expect(shown(f)).toEqual({ x: ring.x, y: ring.y });
        expect(aimOf(f)).toEqual({ x: ring.x, y: ring.y });
        expect(f.state.view.x).toBeCloseTo(ring.x, 9);
      });

      it('the offset as the fight\'s own field (Contract 3, B12: BossFight.ringShownOff): the view is, to the bit, what it is by the key of the boss\'s own part, and the field stands over the key', () => {
        const byKey = fixture(w);
        const byField = fixture(w);
        const both = fixture(w);
        for (const f of [byKey, byField, both]) steer(f, STEER_GRID, 0);
        warn(byKey);
        warn(byField, false);
        warn(both);
        let moved = false;
        for (let i = 1; i <= EASE + GLIDES + WARNING; i++) {
          // A jump after the ease, and the lock in the middle of the glide.
          const wouldBe = i > EASE ? ASIDE : NONE;
          tick(byKey, wouldBe, i === EASE + 1 + 1);
          const off = byKey.state.boss!.own.ringShownOff as unknown as Vec;
          if (off.x !== 0 || off.y !== 0) moved = true;
          for (const f of [byField, both]) {
            f.state.clock.tick += 1;
            rider.move(f.state, f.ctx);
            const fight = f.state.boss!;
            fight.ring = { ...byKey.state.boss!.ring! };
            fight.stage = byKey.state.boss!.stage;
            // The field carries the offset; in `both` the key holds another, which is not read.
            fight.ringShownOff = { ...off };
            if (f === both) fight.own.ringShownOff = { x: off.x + RING_R, y: off.y - RING_R };
            expect(f.state.view).toEqual(byKey.state.view);
          }
        }
        // The offset was not nothing all the way: the three were asked a thing.
        expect(moved).toBe(true);
      });
    });
  }
});

describe('the camera\'s aim with the knight\'s room and without it (kit/addenda/018; the lead\'s ruling of Dec 6, 2026, 10:05 PM MT on kit/addenda/007, rule 6)', () => {
  it('on every tick of a warning the aim is his own place, to the last bit, beside a drawn ring that stands off him; from the lock it closes on the locked centre and rests on it: the room lifts the window over the aim and moves the aim nowhere', () => {
    let lifted = 0;
    for (const data of [ROOMY, BARE]) {
      for (const w of WINDOWS) {
        const f = fixture(w, data);
        steer(f, STEER_GRID, 0);
        warn(f);
        f.state.boss!.own.ringShownOff = { ...ASIDE };
        let gap = Infinity;
        for (let i = 1; i <= WARNING + EASE; i++) {
          tick(f, ASIDE, i === WARNING);
          // The camera of the lock's own tick ran before the boss locked: it is the warning's last.
          if (i <= WARNING) expect(aimOf(f), `${w.name}, tick ${i}`).toEqual(placeOf(f));
          else {
            const ring = f.state.boss!.ring!;
            const left = far({ x: aimOf(f).x - ring.x, y: aimOf(f).y - ring.y });
            expect(left, `${w.name}, tick ${i}`).toBeLessThanOrEqual(gap);
            gap = left;
          }
          if (i > EASE) expect(offTheSpot(f, aimOf(f))).toBeLessThanOrEqual(SMALL);
        }
        // The drawn ring stood off him at the lock, so the way was asked; and it is ended.
        expect(far(ASIDE)).toBeGreaterThan(GLIDE);
        expect(aimOf(f), w.name).toEqual({ x: f.state.boss!.ring!.x, y: f.state.boss!.ring!.y });
        if (liftOf(data, f.state.view, RING_R) > 0) lifted += 1;
        // Without the setting the window stands on the spot itself.
        if (data === BARE) expect(liftOf(data, f.state.view, RING_R)).toBe(0);
      }
    }
    // In one window at the least the room lifts the window: the aim was asked beside a lift.
    expect(lifted).toBeGreaterThan(0);
  });
});
