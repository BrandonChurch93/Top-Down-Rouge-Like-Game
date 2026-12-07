// THE CAMERA'S AIM AT A RING (O902; the lead's ruling of Dec 6, 2026, 10:05 PM MT, which amends the camera's
// clause of kit/addenda/007-a-ring-and-the-solids.md, rule 6, for the warning alone): "through the warning
// the camera aims at the knight held inside the maps walls and takes no props slide; from the lock it goes
// ONCE to the locked centre at the glides own length. THE COST TAKEN: in the warning the faint ring may
// stand off the pictures middle by its slide ... until the lock".
// WHAT WAS MEASURED (work/reports/rider_field_builder.md, O902): the would-be spot of a warning is the
// nearest free spot, and it jumps from one side of a prop to the other as he rides by; the picture went
// after it, in 22 of 26 warnings measured, and a player meets it in the first fight of the first level.
// The boss's part is played here as tests/sim/rider/camera-shown.test.ts plays it; the last clause rides the
// real loop on the first walled level of the first land, and holds the camera's aim equal to the boss's own
// would-be spot with no prop in reach (the boss's exported ringSpot, given no solid), on every tick ("you copy the walls hold from your own
// field.bounds, with the test on the real loop that holds your aim equal to the bosss would-be spot where
// no prop is in reach").
// The windows are the plan's own (src/data/plan-tables/BALANCE-feel.json, the table of l.55); no number of
// the game is typed.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { STEER_GRID, levelId, makeFixture, stepSeconds, ticksOf, viewOf } from '../../../src/sim/contract/index';
import type { BossFight, Bounds, Fixture, Vec } from '../../../src/sim/contract/index';
import { ringSpot } from '../../../src/sim/boss/index';
import { buildModules, createSim } from '../../../src/sim/index';
import type { ReplayFile } from '../../../src/sim/index';
import { rider } from '../../../src/sim/rider/index';
import { EveryTickRider } from '../integration/bed';
import { JUDGED } from './field-zoom-level';
import { planTables } from './helpers';
import { LEVEL_LIMIT_MS, TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const RING_R = settingNumber('boss_arena_radius_L');
const WARNING = ticksOf(settingNumber('boss_warning_s'));
const KEEP = settingNumber('boss_arena_slide_keep_inside_L');
const BODY = settingNumber('rider_body_radius_L');
const RIDE = settingNumber('knight_ride_speed_L_s');
/** The ring's radius and its band: how far its middle keeps from a wall (kit/addenda/007, rule 5). */
const MARGIN = RING_R + proseNumber('boss_arena_band_L');
/** The glide's own length a tick (the boss's glideRing): the riding speed times (the radius less the keep-inside) over the keep-inside. */
const GLIDE = ((RIDE * (RING_R - KEEP)) / KEEP) * stepSeconds();
/** The most a slide moves a ring off him: the radius less the keep-inside. */
const SLIDE = RING_R - KEEP;
const PER_CENT = 100;
/** The rounding of a few sums of places of this size. */
const SMALL = Number.EPSILON * RING_R * RING_R * PER_CENT;
const NONE: Vec = { x: 0, y: 0 };

interface Window { name: string; aspect: number; share: number }
/** Every window of the plan's table of shapes (l.55), the upright ones and the held ring's among them. */
function windows(): Window[] {
  const shapes = planTables('BALANCE-feel').find((t) => t.header.includes('Top HUD share'))!;
  return shapes.rows.map((row) => {
    const cell = row[0]!;
    const size = /`(\d+)x(\d+)`/.exec(cell)!;
    return { name: cell.slice(0, cell.indexOf('(')).trim(), aspect: Number(size[1]) / Number(size[2]), share: parseFloat(row[shapes.header.indexOf('Top HUD share')]!) / PER_CENT };
  });
}
const WINDOWS = windows();

function fixture(w: Window): Fixture {
  return makeFixture({ modules: { rider }, start: { view: viewOf(w.aspect, undefined, w.share) } });
}
function steer(f: Fixture, x: number, y: number): void {
  rider.steer(f.state, f.ctx, { type: 'steer', x, y, tick: f.state.run.gateTick });
}
function far(v: Vec): number {
  return Math.sqrt(v.x * v.x + v.y * v.y);
}
/** The camera's aim of this tick, where the rider's step keeps it (src/sim/rider/index.ts, CameraOwn: ax, ay). */
function aimOf(f: Fixture): Vec {
  const cam = (f.state.rider.own as unknown as { cam: { ax: number; ay: number } }).cam;
  return { x: cam.ax, y: cam.ay };
}
const placeOf = (f: Fixture): Vec => ({ x: f.state.rider.pos.x, y: f.state.rider.pos.y });
/** The warning starts, as the boss module starts it: a faint ring on the knight, not locked. A lord's fight writes no shown spot. */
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
/**
 * One tick: the rider's step with the camera, then the boss's part, given whole by the test: where the
 * drawn ring stands off him (off the locked centre, once locked) for the camera's next tick, and, through a
 * warning, where the ring would lock, from him. `locks` ends the warning on this tick at that spot.
 */
function tick(f: Fixture, drawnOff: Vec, wouldBe: Vec = NONE, locks = false): void {
  f.state.clock.tick += 1;
  rider.move(f.state, f.ctx);
  const fight = f.state.boss!;
  const ring = fight.ring!;
  if (!ring.locked) {
    ring.x = f.state.rider.pos.x + wouldBe.x;
    ring.y = f.state.rider.pos.y + wouldBe.y;
    if (locks) {
      ring.locked = true;
      fight.stage = 'fight';
    }
  }
  if (fight.own.ringShownOff !== undefined) fight.own.ringShownOff = { ...drawnOff };
}
/** A drawn ring that saws from one side of him to the other, a whole slide each way, tick by tick. */
const saw = (i: number): Vec => ({ x: i % (1 + 1) === 0 ? SLIDE : -SLIDE, y: i % (1 + 1 + 1) === 0 ? -SLIDE : SLIDE });
/** Walls about a place: each wall so far from it; a way with none is open. */
function wallsAbout(at: Vec, left: number | null, right: number | null, up: number | null, down: number | null): Bounds {
  return { x0: left === null ? null : at.x - left, x1: right === null ? null : at.x + right, y0: up === null ? null : at.y - up, y1: down === null ? null : at.y + down };
}

describe('through the warning the camera aims at the knight and takes no prop\'s slide', () => {
  for (const w of WINDOWS) {
    it(`${w.name}: while the drawn ring saws from side to side of him, the aim is his own place on every tick, to the last bit`, () => {
      const f = fixture(w);
      steer(f, STEER_GRID, 0);
      warn(f);
      for (let i = 1; i <= WARNING; i++) {
        tick(f, saw(i), saw(i));
        expect(aimOf(f), `tick ${i}`).toEqual(placeOf(f));
      }
    });

    it(`${w.name}: the view of a warning and of the fight after it is to the last bit the view of one whose drawn ring never left him: no length of the slide reaches the picture`, () => {
      const sawn = fixture(w);
      const still = fixture(w);
      for (const f of [sawn, still]) {
        steer(f, STEER_GRID, 0);
        warn(f);
      }
      // Both lock at one spot, a whole slide off him; the sawn one's drawn ring is far from it at the lock.
      const lock: Vec = { x: SLIDE * Math.SQRT1_2, y: -SLIDE * Math.SQRT1_2 };
      for (let i = 1; i <= WARNING + WARNING; i++) {
        tick(sawn, saw(i), lock, i === WARNING);
        tick(still, NONE, lock, i === WARNING);
        expect(sawn.state.view, `tick ${i}`).toEqual(still.state.view);
      }
      expect(sawn.state.boss!.ring).toEqual(still.state.boss!.ring);
    });
  }
});

describe('through the warning the aim is held inside the map\'s walls as the ring\'s own lock is (kit/addenda/007, rule 5)', () => {
  const w = WINDOWS[0]!;
  /** Half the keep-inside: a hold that leaves him deeper in the ring than the keep-inside asks. */
  const SHALLOW = KEEP / (1 + 1);

  it('a wall nearer one side than the ring\'s radius and its band: the aim stands that far off the wall, and beside it as he rides along it', () => {
    const f = fixture(w);
    // He rides up, along a wall at his left that a ring round him would be through by SHALLOW.
    steer(f, 0, -STEER_GRID);
    f.state.field.bounds = wallsAbout(f.state.rider.pos, MARGIN - SHALLOW, null, null, null);
    const wall = f.state.field.bounds.x0!;
    expect(SHALLOW).toBeLessThanOrEqual(RING_R - KEEP);
    warn(f);
    const from = placeOf(f);
    for (let i = 1; i <= WARNING; i++) {
      tick(f, NONE);
      expect(aimOf(f), `tick ${i}`).toEqual({ x: wall + MARGIN, y: f.state.rider.pos.y });
    }
    // He rode: the clause is of a moving knight.
    expect(from.y - f.state.rider.pos.y).toBeGreaterThan(RING_R);
  });

  it('a corner: the aim keeps the radius and the band from both walls', () => {
    const f = fixture(w);
    f.state.field.bounds = wallsAbout(f.state.rider.pos, MARGIN - SHALLOW * Math.SQRT1_2, null, MARGIN - SHALLOW * Math.SQRT1_2, null);
    const { x0, y0 } = f.state.field.bounds;
    warn(f);
    tick(f, NONE);
    expect(aimOf(f)).toEqual({ x: x0! + MARGIN, y: y0! + MARGIN });
  });

  it('two walls nearer each other than the ring is wide: the aim stands on the line midway', () => {
    const f = fixture(w);
    f.state.field.bounds = wallsAbout(f.state.rider.pos, null, null, MARGIN - SHALLOW, MARGIN - SHALLOW - SHALLOW);
    const { y0, y1 } = f.state.field.bounds;
    warn(f);
    tick(f, NONE);
    expect(aimOf(f)).toEqual({ x: f.state.rider.pos.x, y: (y0! + y1!) / (1 + 1) });
    expect(aimOf(f).y).not.toBe(f.state.rider.pos.y);
  });

  it('at the wall itself, where no spot inside the walls holds his body in the ring: the aim stands the radius less his body off him, toward the nearest that is inside', () => {
    const f = fixture(w);
    // His body touches the wall at his left.
    f.state.field.bounds = wallsAbout(f.state.rider.pos, BODY, null, null, null);
    expect(MARGIN - BODY).toBeGreaterThan(RING_R - Math.min(KEEP, BODY));
    warn(f);
    tick(f, NONE);
    const at = placeOf(f);
    expect(aimOf(f).y).toBe(at.y);
    expect(aimOf(f).x - at.x).toBeCloseTo(RING_R - BODY, 9);
    // The view moved after the aim by no more than the hold itself: nothing steps past the hold.
    expect(aimOf(f).x).toBeLessThan(f.state.field.bounds.x0! + MARGIN);
  });

  it('the hold moves by no more than his own step in a tick: a wall is no prop, the aim does not jump at it', () => {
    const f = fixture(w);
    // He rides at a wall ahead of him, from where a ring round him is clear of it to where his body is at it.
    f.state.field.bounds = wallsAbout(f.state.rider.pos, null, MARGIN + SHALLOW, null, null);
    steer(f, STEER_GRID, 0);
    warn(f);
    let held = 0;
    for (let i = 1; i <= WARNING; i++) {
      const before = aimOf(f);
      const was = placeOf(f);
      tick(f, NONE);
      if (i === 1) continue;
      const moved = far({ x: aimOf(f).x - before.x, y: aimOf(f).y - before.y });
      expect(moved, `tick ${i}`).toBeLessThanOrEqual(far({ x: f.state.rider.pos.x - was.x, y: f.state.rider.pos.y - was.y }) + SMALL);
      if (aimOf(f).x !== f.state.rider.pos.x) held += 1;
    }
    expect(held).toBeGreaterThan(0);
  });

  it('a fight that writes no shown spot (a lord\'s: its ring rides on him and is held by no wall): the aim is his own place beside a wall', () => {
    const f = fixture(w);
    f.state.field.bounds = wallsAbout(f.state.rider.pos, MARGIN - SHALLOW, null, null, null);
    warn(f, false);
    for (let i = 1; i <= WARNING; i++) {
      tick(f, NONE);
      expect(aimOf(f), `tick ${i}`).toEqual(placeOf(f));
    }
  });
});

describe('from the lock the aim goes once to the locked centre, by the glide\'s own length a tick', () => {
  for (const w of WINDOWS) {
    it(`${w.name}: from where the warning left it (him), not from the drawn ring; each tick nearer by the glide's length; there in the slide's own ticks at the most, and it rests there while he rides on`, () => {
      const f = fixture(w);
      steer(f, STEER_GRID, 0);
      warn(f);
      // The ring locks a whole slide off him on one side; the drawn ring stood a whole slide off on the other.
      const lock: Vec = { x: SLIDE, y: 0 };
      const drawn: Vec = { x: -SLIDE, y: 0 };
      for (let i = 1; i <= WARNING; i++) tick(f, drawn, lock, i === WARNING);
      const ring = f.state.boss!.ring!;
      expect(ring.locked).toBe(true);
      // The camera of the lock's own tick ran before the lock: the aim is the warning's last, his place.
      expect(aimOf(f)).toEqual(placeOf(f));
      let gap = far({ x: aimOf(f).x - ring.x, y: aimOf(f).y - ring.y });
      expect(gap).toBeCloseTo(SLIDE, 9);
      // The slide's own ticks: the glide is as long as a knight a keep-inside deep needs to ride to the wall.
      const ticks = Math.ceil(SLIDE / GLIDE);
      expect(ticks).toBeLessThanOrEqual(ticksOf(KEEP / RIDE));
      let there = 0;
      for (let i = 1; i <= ticks + WARNING; i++) {
        tick(f, { x: drawn.x * (1 + 1), y: drawn.y });
        const left = far({ x: aimOf(f).x - ring.x, y: aimOf(f).y - ring.y });
        if (gap > GLIDE) expect(gap - left, `tick ${i}`).toBeCloseTo(GLIDE, 9);
        else expect(aimOf(f), `tick ${i}`).toEqual({ x: ring.x, y: ring.y });
        if (left === 0 && there === 0) there = i;
        gap = left;
      }
      expect(there).toBeGreaterThan(1);
      expect(there).toBeLessThanOrEqual(ticks);
    });
  }

  it('a ring first seen locked (no warning of it was seen): the aim is its centre at once', () => {
    const f = fixture(WINDOWS[0]!);
    const fight = warn(f);
    fight.ring!.x += SLIDE;
    fight.ring!.locked = true;
    fight.stage = 'fight';
    tick(f, NONE);
    expect(aimOf(f)).toEqual({ x: fight.ring!.x, y: fight.ring!.y });
  });
});

describe('the wall\'s hold is the boss\'s own, on the real loop', () => {
  it('on the first walled level of the first land, through the first fight\'s warning: on every tick the camera\'s aim is, to the last bit, the boss\'s own would-be spot with no prop in reach (its ringSpot given no solid); it is held off him by a wall on some of them, and it is the spot the ring would lock at wherever that took no prop\'s slide', () => {
    const judged = JUDGED[0]!;
    const file = JSON.parse(readFileSync(judged.file, 'utf8')) as ReplayFile;
    const data = createSim({ ...file.start, keptAlive: true }, file.seed, file.capRow, buildModules()).data;
    const land = data.tables.levels[0]!;
    // The first level of the land whose map the field walls (state.field.bounds, the field's to write at init).
    const sims = land.levels.map((l) => createSim({ ...file.start, level: levelId({ land: land.number, level: l.level }), firstRun: false, keptAlive: true }, file.seed, file.capRow, buildModules()));
    const sim = sims.find((s) => s.state.field.bounds !== undefined)!;
    expect(sim).toBeDefined();
    const state = sim.state;
    const bot = new EveryTickRider(file.seed);
    const cam = (state.rider.own as unknown as { cam: { ax: number; ay: number } }).cam;
    const cap = ticksOf(data.level(state.meta.start.level).lengthS);
    // The boss's ground of a walled map (src/sim/boss/index.ts, lockSpot), said from the same names.
    const ground = { bounds: state.field.bounds!, bandL: proseNumber('boss_arena_band_L'), bodyR: BODY };
    let seen = 0;
    let unslid = 0;
    let held = 0;
    let warned = 0;
    for (let steps = 0; steps < cap && state.run.end === null && !(state.boss?.ring?.locked === true); steps++) {
      sim.step(bot.inputs(state));
      const ring = state.boss?.ring ?? null;
      if (ring === null || ring.locked) continue;
      warned += 1;
      // The warning's first tick: the boss starts it after the camera's step of that tick; the camera has not seen it.
      if (warned === 1) continue;
      seen += 1;
      const aim = { x: cam.ax, y: cam.ay };
      expect(aim, `tick ${state.clock.tick}`).toEqual(ringSpot([], state.rider.pos, ring.r, settingNumber('way_out_clear_L'), KEEP, ground));
      if (aim.x === ring.x && aim.y === ring.y) unslid += 1;
      if (aim.x !== state.rider.pos.x || aim.y !== state.rider.pos.y) held += 1;
    }
    expect(state.boss?.ring?.locked).toBe(true);
    // A warning of more than its first tick was ridden, whole, and every tick of it after the first was held.
    expect(seen).toBeGreaterThan(0);
    expect(seen).toBe(warned - 1);
    expect(unslid).toBeGreaterThan(0);
    expect(held).toBeGreaterThan(0);
  }, LEVEL_LIMIT_MS);
});
