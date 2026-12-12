// THE EDGES OF THE RUNE STONES THAT NO FAST TEST HELD (the lead's wh31 of Dec 10, 2026, 7:00 PM MT: the sweep
// of small changes, on the next files the weapons' builder names; his word of 7:05 PM: rune_stones.ts first).
//
// HOW THEY WERE FOUND: 40 places of src/sim/weapons/rune_stones.ts, drawn by the seed 20261210 from the 173
// places of the file where one sign may be turned, each turned alone and ridden against 107 files of
// tests/sim/weapons (every file that rides no long loop bed). A change that stood is held here by a clause
// that is red on the change and green on the rule as it stands. Each clause names its place (the line of
// rune_stones.ts at main caf5e0f3) and the sign that stood.
//
// No number of the game is typed: every length is read from the data or from the stone the weapon threw.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { BarrierAsk, Enemy, SimEvent, SolidShape } from '../../../src/sim/contract/index';
import { weapons } from '../../../src/sim/weapons/index';
import { bound, checkRows, forward, weaponFixture } from '../weapons/helper';
import type { WeaponFixture } from '../weapons/helper';

const STONES = 'rune_stones';
type Fired = Extract<SimEvent, { type: 'weaponFired' }>;

/** A stone as the weapon keeps it (rune_stones.ts, Stone): what these clauses read of it. */
interface Flying { x: number; y: number; dx: number; dy: number; step: number; radius: number; bounces: number; back: number }
const stonesOf = (fx: WeaponFixture): Flying[] => (fx.slot.own['stones'] ?? []) as unknown as Flying[];

/** Step 7 alone for one tick: the beats said in it, and what each stone in flight says of its way since its turn. */
function tick(fx: WeaponFixture): { beats: Fired['beat'][]; since: number[] } {
  fx.ctx.takeEvents();
  weapons.fire(fx.state, fx.ctx);
  const beats = fx.ctx.takeEvents().filter((e): e is Fired => e.type === 'weaponFired').map((e) => e.beat);
  const since = fx.state.shapes.filter((s) => s.weapon === STONES && s.flight === true).map((s) => s.sinceTurn!);
  fx.state.clock.tick += 1;
  return { beats, since };
}

/** A bed of the first row of the Rune Stones, ridden to the tick its one stone is thrown (under the level's bound). */
function thrown(): WeaponFixture {
  const first = checkRows(STONES)[0]!;
  const fx = weaponFixture(STONES, first.rank, first.form);
  const turn = bound(fx);
  while (fx.slot.own['named'] === undefined && turn()) tick(fx);
  expect(stonesOf(fx).length).toBe(1);
  // The stone flies up the field's width, the way forward of the bed.
  expect([stonesOf(fx)[0]!.dx, stonesOf(fx)[0]!.dy]).toEqual([forward(fx).x, 0]);
  expect(forward(fx).x).toBeGreaterThan(0);
  return fx;
}

const foe = (fx: WeaponFixture, x: number, y: number): Enemy =>
  fx.modules.enemies.spawn(fx.state, fx.ctx, { body: 'still_target', form: 'regular', pos: { x, y }, hpMult: 1, hp: Number.MAX_SAFE_INTEGER, slot: -1 });
const hitsOn = (fx: WeaponFixture, e: Enemy): number => fx.hits.filter((h) => h.enemyId === e.id).length;

const reach = settingNumber('w_runestones_bounce_reach_L');
const side = settingNumber('w_runestones_box_L');
const body = settingNumber('rider_body_radius_L');

describe('the box\'s edge (rune_stones.ts, `edge`, l.127)', () => {
  it('l.128, `place > hi` turned to `>=`, and l.130, `from <= hi` turned to `<`: a stone that comes to stand exactly ON the edge is not turned on that tick; it turns on the next, and its whole step past the edge is its way since the turn', () => {
    const fx = thrown();
    const stone = stonesOf(fx)[0]!;
    const hi = fx.state.rider.pos.x + side / 2;
    // The window is wider than the box here, so the box's edge is the plan's.
    expect(fx.state.view.x + fx.state.view.w / 2).toBeGreaterThan(hi);
    // The scene: the stone is set, by this test's hand, one step short of the edge on its own way, so that its
    // step ends on the edge to the bit (the sum the rule makes is asserted).
    const way = stone.dx;
    const step = stone.step;
    stone.x = hi - step;
    expect(stone.x + way * step).toBe(hi);
    const on = tick(fx);
    expect([stonesOf(fx)[0]!.x, stonesOf(fx)[0]!.dx]).toEqual([hi, way]);
    expect(on.beats).toEqual([]);
    const past = tick(fx);
    expect(past.beats).toEqual(['bounce']);
    expect(stonesOf(fx)[0]!.dx).toBe(-way);
    // It stood on the edge before the step: the turn's place is the edge, where it stood, a whole step back.
    expect(past.since.length).toBe(1);
    expect(past.since[0]!).toBeCloseTo(step);
    expect(step).toBeGreaterThan(0);
  });
});

describe('a hit that turns the stone to its next foe (rune_stones.ts l.239 to l.260)', () => {
  it('l.247, `dy !== s.dy` turned to `===`: a stone whose way to the next foe is the way it already flies by has not turned, and its straight way runs on from the throw', () => {
    const fx = thrown();
    const from = fx.state.rider.pos.x;
    const stone = { ...stonesOf(fx)[0]! };
    // Two foes on the stone's own line, the second within a bounce's reach of the first.
    const near = foe(fx, stone.x + reach / 2, stone.y);
    foe(fx, stone.x + reach, stone.y);
    const turn = bound(fx);
    let seen = tick(fx);
    while (hitsOn(fx, near) === 0 && turn()) seen = tick(fx);
    // The tick of the first hit: the turn is said, the way is as it was, and the word is the whole way flown.
    expect(seen.beats).toEqual(['bounce']);
    const now = stonesOf(fx)[0]!;
    expect([now.dx, now.dy]).toEqual([stone.dx, stone.dy]);
    expect(seen.since).toEqual([now.x - from]);
    expect(now.x - from).toBeGreaterThan(0);
  });
});

describe('a stone that turned at the near edge of a barrier that stops shots (rune_stones.ts l.204 to l.208, the pick of `leaves`)', () => {
  /**
   * As tests/sim/weapons/stops_shots.test.ts lays it: the barrier's near edge ends the stone half a step past
   * a whole count of its steps, and the foe before it is reached only in that tick. The barrier stands
   * upright to the bit (its two ends share one place along the width: a quarter turn by the cosine leaves a
   * hair of tilt), so a way straight up the field from its edge is exactly ALONG it.
   */
  function scene(mateAt?: { x: number; y: number }) {
    const fx = thrown();
    const stone = { ...stonesOf(fx)[0]! };
    const steps = Math.ceil(reach / 2 / stone.step);
    const edge = stone.x + (steps + 1 / 2) * stone.step;
    const first = foe(fx, edge + (stone.radius - stone.step / 4), stone.y);
    const shape: SolidShape = { kind: 'capsule', x: edge + stone.radius + body, y: stone.y, hx: 0, hy: side, r: body };
    const ask: BarrierAsk = { shape, until: fx.state.clock.tick + fx.ctx.ticks(settingNumber('w_runestones_life_s')), owner: 'enemies', stopsShots: true };
    fx.modules.field.raise!(fx.state, fx.ctx, ask);
    const mate = mateAt ? foe(fx, mateAt.x, mateAt.y) : undefined;
    return { fx, first, mate, steps };
  }

  it('l.207, `> 0` turned to `>= 0`: a leg ALONG the barrier ends at once, having hit nothing', () => {
    // Where the stone stands when it hits at the edge: read from a scene with no second foe.
    const alone = scene();
    for (let i = alone.steps + 1; i > 0; i--) tick(alone.fx);
    expect(hitsOn(alone.fx, alone.first)).toBe(1);
    const stood = { ...stonesOf(alone.fx)[0]! };
    // The same scene with a second foe straight up the field from that place, within a bounce's reach.
    const { fx, first, mate, steps } = scene({ x: stood.x, y: stood.y + reach / 4 });
    for (let i = steps; i > 0; i--) tick(fx);
    const turned = tick(fx);
    expect(turned.beats).toEqual(['bounce']);
    expect(hitsOn(fx, first)).toBe(1);
    const now = stonesOf(fx)[0]!;
    expect([now.x, now.y]).toEqual([stood.x, stood.y]);
    // Its new way has no part toward the barrier or away from it.
    expect([now.dx, now.dy]).toEqual([0, 1]);
    expect(reach / 4).toBeGreaterThan(now.step + now.radius);
    const next = tick(fx);
    expect(next.beats).toEqual(['end']);
    expect(stonesOf(fx).length).toBe(0);
    expect(hitsOn(fx, mate!)).toBe(0);
  });
});
