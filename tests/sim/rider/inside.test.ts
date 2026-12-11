// A knight inside a giant's, a boss's or a lord's body (the manager's mail BUILD-22, Dec 3, 2026, 3:39 AM MT,
// point 1: "One switch, on. The grace is not touched (BALANCE-feel.md l.251). After the grace the body is
// solid again by l.250, inside as at its rim: while his circle lies over such a body and no grace runs, the
// part of his own step that points at the body's middle is not taken, the part along the flank is kept
// whole, and the shove of addendum 008 carries him out. Bounds: where the shove moves nothing because
// neither side is free (008 rule 2, fifth bound) his step is taken whole (zero hard pin); where a line of the
// plan carries him through a body that line governs (the grace; the Herald on its wide stilts,
// ENEMIES-bosses.md l.128 and its card ...); regular enemies and elites are not touched; a lord's body by 008
// rule 7; the shove still takes nothing from his riding").
// Each test reads the switch SOLID_INSIDE and asks for what its state gives.
// Every expected number is read from the data or computed from it; none of the game is typed. The steers,
// the depths and the tolerances are the tests' own shapes.
import { describe, expect, it, vi } from 'vitest';
import { planTable, settingNumber } from '../../../src/data/index';
import { STEER_GRID, levelId, makeFixture, stepSeconds, ticksOf } from '../../../src/sim/contract/index';
import type { BossFight, Enemy, Fixture, RiderHit, SolidShape } from '../../../src/sim/contract/index';
import { field } from '../../../src/sim/field/index';
import { WALLED_COURTYARD } from '../../../src/sim/field/maps';
import { SHOVE_GOES_ROUND, SOLID_INSIDE, phasing, rider } from '../../../src/sim/rider/index';
import { body } from './helpers';
import { BED_SEEDS } from '../integration/bed';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const BODY = settingNumber('rider_body_radius_L');
const SOFT = settingNumber('enemy_sep_push_L_s');
const FULL = settingNumber('knight_ride_speed_L_s');
const RING_R = settingNumber('boss_arena_radius_L');
const PROP_R = settingNumber('prop_small_radius_L');
const HEAVY = settingNumber('rider_heavy_block_mult');
const DT = stepSeconds();
const ACCEL = ticksOf(settingNumber('rider_accel_s'));
const TWO = 1 + 1;
const COURT_MOST = settingNumber('courtyard_size_L') / TWO - BODY;
const RING_MOST = RING_R - BODY;
const SMALL = Number.EPSILON * COURT_MOST * COURT_MOST;
/** A hair: more than the rounding of a place, far less than any step of his. */
const HAIR = SMALL * COURT_MOST;
/** Half of his body's radius: more than his longest step of a tick. */
const HAND = BODY / TWO;

/** The solid bodies of the ruling: a giant, a boss, and a lord (by its health class alone: addendum 008, rule 7). */
const SOLID_BODIES: readonly { name: string; over: Partial<Enemy> }[] = [
  { name: 'a giant', over: { form: 'giant', hpClass: 'Boss', owner: 'boss', radius: settingNumber('enemy_giant_body_radius_L'), contact: false } },
  { name: 'a boss', over: { form: 'boss', hpClass: 'Boss', owner: 'boss', radius: settingNumber('enemy_boss_body_radius_L'), contact: false } },
  { name: 'a lord', over: { form: 'regular', hpClass: 'Lord', owner: 'enemies', radius: settingNumber('enemy_boss_body_radius_L'), contact: false } },
];
const BOSS = SOLID_BODIES[1]!.over;
const reachOf = (e: Enemy): number => e.radius + BODY;
/** How near the rim he is told clear: the root of the machine's own step, of the body's reach. */
const nearOf = (e: Enemy): number => Math.sqrt(Number.EPSILON) * reachOf(e);
/** The longest way round a body: under the whole of it, at the plan's soft pace. */
const chordOf = (e: Enemy): number => Math.ceil((reachOf(e) + reachOf(e)) / (SOFT * DT));

/** The first Courtyard level of the plan (GAME-PLAN-systems.md, How the ten levels differ). */
const COURT_LEVEL = ((): number => {
  const table = planTable('GAME-PLAN-systems').tables.find((t) => t.header.includes('Map shape'))!;
  const row = table.rows.find((r) => r[table.header.indexOf('Map shape')] === WALLED_COURTYARD)!;
  return Number(row[table.header.indexOf('Level')]);
})();

/** The wall is on his left (the lesser x), the open ground on his right; along the wall is up and down (y). */
const WALLS = ['the ring\'s wall', 'a wall of the Courtyard', 'a prop'] as const;
type Wall = (typeof WALLS)[number];

function steer(f: Fixture, x: number, y: number): void {
  rider.steer(f.state, f.ctx, { type: 'steer', x, y, tick: f.state.run.gateTick });
}
function tick(f: Fixture, n = 1): void {
  for (let i = 0; i < n; i++) {
    f.state.clock.tick += 1;
    rider.move(f.state, f.ctx);
  }
}
function stand(f: Fixture, x: number, y: number): void {
  f.state.rider.pos = { x, y };
  f.state.rider.prev = { x, y };
}
const apart = (f: Fixture, e: Enemy): number => Math.sqrt((f.state.rider.pos.x - e.pos.x) * (f.state.rider.pos.x - e.pos.x) + (f.state.rider.pos.y - e.pos.y) * (f.state.rider.pos.y - e.pos.y));
const clear = (f: Fixture, e: Enemy): boolean => apart(f, e) >= reachOf(e) - nearOf(e);
/** He steers at the body's middle, as on this tick he sees it, by a share of the whole tilt. */
function steerAtMiddle(f: Fixture, e: Enemy, tilt = 1): void {
  const dx = e.pos.x - f.state.rider.pos.x;
  const dy = e.pos.y - f.state.rider.pos.y;
  const d = Math.sqrt(dx * dx + dy * dy);
  if (d > 0) steer(f, Math.round((dx / d) * STEER_GRID * tilt), Math.round((dy / d) * STEER_GRID * tilt));
  else steer(f, 0, 0);
}
/** A hit that lands: half of the health he has, so that he lives. */
function strike(f: Fixture): void {
  const hit: RiderHit = { class: 'Hit', raw: f.state.rider.hp / TWO, attack: 'test-attack', from: -1, contact: false };
  expect(rider.hurt(f.state, f.ctx, hit).landed).toBe(true);
}

interface Scene {
  f: Fixture;
  e: Enemy;
  /** His place on the wall, dead in line with the body's middle. */
  wall: { x: number; y: number };
  /** The clear ground between his body and the scene's wall and solids; under zero he is through one. */
  room(): number;
}
/**
 * A body that stands its own radius inside a wall (the boss agent's measure of Dec 3, 2026, 3:16 AM MT: "it
 * stands 0.60 L inside the wall"): between its middle and the wall his centre has the body's radius less his
 * own. More solids as given, about his place on the wall.
 */
function scene(wall: Wall | null, over: Partial<Enemy>, more: readonly ((x: number, y: number) => SolidShape)[] = []): Scene {
  const court = wall === WALLS[1];
  const f = court ? makeFixture({ seed: BED_SEEDS[0], start: { level: levelId({ land: 1, level: COURT_LEVEL }) }, modules: { rider, field } }) : makeFixture({ modules: { rider } });
  const at = court ? { x: -COURT_MOST, y: 0 } : { x: f.state.rider.pos.x, y: f.state.rider.pos.y };
  const shapes: SolidShape[] = more.map((m) => m(at.x, at.y));
  let ring: BossFight['ring'] = null;
  if (wall === WALLS[0]) {
    ring = { x: at.x + RING_MOST, y: at.y, r: RING_R, locked: true };
    f.state.boss = { fight: 0, last: false, card: 'test-card', enemyId: -1, stage: 'fight', warningUntil: f.state.clock.tick, ring, open: false, openUntil: 0, own: {} };
  } else if (wall === WALLS[WALLS.length - 1]) {
    shapes.push({ kind: 'circle', x: at.x - (PROP_R + BODY), y: at.y, r: PROP_R });
  }
  if (!court) f.state.field.solids = shapes.map((shape, id) => ({ id, class: 'small', shape }));
  const e = body(f, at.x + (over.radius ?? 0) - BODY, at.y, over);
  stand(f, at.x, at.y);
  const room = (): number => {
    const p = f.state.rider.pos;
    let least = Infinity;
    for (const s of shapes) if (s.kind === 'circle') least = Math.min(least, Math.sqrt((p.x - s.x) * (p.x - s.x) + (p.y - s.y) * (p.y - s.y)) - s.r - BODY);
    if (ring !== null) least = Math.min(least, RING_MOST - Math.sqrt((p.x - ring.x) * (p.x - ring.x) + (p.y - ring.y) * (p.y - ring.y)));
    if (court) least = Math.min(least, COURT_MOST - Math.abs(p.x), COURT_MOST - Math.abs(p.y));
    return least;
  };
  return { f, e, wall: at, room };
}
/** A prop that stands against him, down the wall (way 1) or up it (way -1): it shuts that side. */
const shut = (way: number) => (x: number, y: number): SolidShape => ({ kind: 'circle', x, y: y + way * (PROP_R + BODY), r: PROP_R });

/**
 * Where he starts inside the body, from his place on the wall: `in` of the room between the wall and the
 * body's middle toward the middle, `off` along the wall.
 */
const STARTS: readonly { name: string; in: number; off: number }[] = [
  { name: 'on the wall, dead in line', in: 0, off: 0 },
  { name: 'on the wall, a hair off the line', in: 0, off: HAIR },
  { name: 'half way to the middle, dead in line', in: 1 / TWO, off: 0 },
  { name: 'half way to the middle, a hand down the wall', in: 1 / TWO, off: HAND },
  { name: 'half way to the middle, a hand up the wall', in: 1 / TWO, off: -HAND },
  { name: 'beside the middle, a hand down the wall', in: 1, off: HAND },
  { name: 'past the middle, a hand up the wall', in: 1 + 1 / TWO, off: -HAND },
];
function start(sc: Scene, s: { in: number; off: number }): void {
  stand(sc.f, sc.wall.x + s.in * (sc.e.radius - BODY), sc.wall.y + s.off);
}

describe('BUILD-22, point 1: a body that stands over him at a wall, and he steers at its middle', () => {
  for (const wall of WALLS) {
    for (const kind of SOLID_BODIES) {
      it(`${kind.name} at ${wall}: ${SOLID_INSIDE ? 'the shove carries him out within the longest way round, he stays out while he steers so, and he is never through the wall' : 'the switch off: he is held under it'}`, () => {
        if (!SHOVE_GOES_ROUND) return;
        let held = 0;
        for (const s of STARTS) {
          const sc = scene(wall, kind.over);
          start(sc, s);
          const chord = chordOf(sc.e);
          let out = -1;
          for (let i = 0; i < chord + chord; i++) {
            steerAtMiddle(sc.f, sc.e);
            tick(sc.f);
            expect(phasing(sc.f.state)).toBe(false);
            expect(sc.room(), `${s.name}, tick ${i}`).toBeGreaterThanOrEqual(-SMALL);
            if (out < 0 && clear(sc.f, sc.e)) out = i + 1;
            // Out, he is at its rim for as long as he steers at its middle: the body is solid.
            else if (out >= 0 && SOLID_INSIDE) expect(clear(sc.f, sc.e), `${s.name}, tick ${i}`).toBe(true);
          }
          if (SOLID_INSIDE) {
            expect(out, s.name).toBeGreaterThan(0);
            expect(out, s.name).toBeLessThanOrEqual(chord);
          } else if (!clear(sc.f, sc.e)) held += 1;
        }
        // MEASURED before the ruling was built: the thumb read whole takes the shove back under the body.
        if (!SOLID_INSIDE) expect(held).toBeGreaterThan(0);
      });
    }
  }

  it('at half a tilt and at a tenth of one he is carried out the same: the shove is the body\'s, not his riding\'s', () => {
    if (!SOLID_INSIDE || !SHOVE_GOES_ROUND) return;
    const tenth = 1 / (TWO * (TWO + TWO + 1));
    for (const tilt of [1 / TWO, tenth]) {
      for (const wall of WALLS) {
        for (const s of STARTS) {
          const sc = scene(wall, BOSS);
          start(sc, s);
          let out = -1;
          for (let i = 0; i < chordOf(sc.e) && out < 0; i++) {
            steerAtMiddle(sc.f, sc.e, tilt);
            tick(sc.f);
            if (clear(sc.f, sc.e)) out = i + 1;
          }
          expect(out, `${wall}, ${s.name}, tilt ${tilt}`).toBeGreaterThan(0);
        }
      }
    }
  });
});

describe('BUILD-22, point 1: inside as at its rim, the part of his step at the middle is not taken and the part along the flank is whole', () => {
  /** His velocity of the tick as the steering alone makes it: a twin with no body, steered the same. */
  function twin(x: number, y: number, struck = false): { x: number; y: number } {
    const f = makeFixture({ modules: { rider } });
    if (struck) strike(f);
    steer(f, x, y);
    tick(f);
    return { ...f.state.rider.vel };
  }
  /** How deep in the body he stands: on its rim, a quarter, a half and three quarters of the way to its middle. */
  const DEPTHS: readonly number[] = [0, 1, TWO, TWO + 1].map((k) => k / (TWO + TWO));
  const HALF = Math.round(STEER_GRID * Math.SQRT1_2);
  /** The body's middle is to his right (the greater x). */
  const STEERS: readonly { name: string; x: number; y: number }[] = [
    { name: 'at its middle', x: STEER_GRID, y: 0 },
    { name: 'half at its middle, half down its flank', x: HALF, y: HALF },
    { name: 'half at its middle, half up its flank', x: HALF, y: -HALF },
    { name: 'along its flank', x: 0, y: STEER_GRID },
    { name: 'half away from it', x: -HALF, y: HALF },
    { name: 'away from it', x: -STEER_GRID, y: 0 },
  ];

  for (const kind of SOLID_BODIES) {
    it(`${kind.name} on open ground: at every depth and steer his velocity is the steering's less its part at the middle, and his step is that and the soft shove straight out`, () => {
      for (const deep of DEPTHS) {
        for (const s of STEERS) {
          const sc = scene(null, kind.over);
          const reach = reachOf(sc.e);
          stand(sc.f, sc.e.pos.x - reach * (1 - deep), sc.e.pos.y);
          const from = { ...sc.f.state.rider.pos };
          steer(sc.f, s.x, s.y);
          tick(sc.f);
          const v = twin(s.x, s.y);
          expect(Math.sqrt(v.x * v.x + v.y * v.y)).toBeGreaterThan(0);
          // The body's middle is dead to his right: the part at it is the part along x, where it points there.
          const kept = { x: Math.min(0, v.x), y: v.y };
          const name = `depth ${deep}, steering ${s.name}`;
          expect(Math.abs(sc.f.state.rider.vel.x - kept.x), name).toBeLessThanOrEqual(SMALL);
          expect(Math.abs(sc.f.state.rider.vel.y - kept.y), name).toBeLessThanOrEqual(SMALL);
          // His own step, then the shove: straight out from the middle, the soft pace's share or the overlap.
          const px = from.x + kept.x * DT;
          const py = from.y + kept.y * DT;
          const d = Math.sqrt((px - sc.e.pos.x) * (px - sc.e.pos.x) + (py - sc.e.pos.y) * (py - sc.e.pos.y));
          const by = Math.max(0, Math.min(reach - d, SOFT * DT));
          expect(Math.abs(sc.f.state.rider.pos.x - (px + ((px - sc.e.pos.x) / d) * by)), name).toBeLessThanOrEqual(SMALL);
          expect(Math.abs(sc.f.state.rider.pos.y - (py + ((py - sc.e.pos.y) / d) * by)), name).toBeLessThanOrEqual(SMALL);
        }
      }
    });
  }

  it('riding at a boss\'s middle from outside he stops on its rim and stands there on every tick, to the hair of a step', () => {
    const sc = scene(null, BOSS);
    const reach = reachOf(sc.e);
    stand(sc.f, sc.e.pos.x - reach - HAND, sc.e.pos.y + HAND);
    let met = -1;
    const ticks = ACCEL + Math.ceil((HAND + HAND) / (FULL * DT)) + chordOf(sc.e);
    for (let i = 0; i < ticks + ticks; i++) {
      steerAtMiddle(sc.f, sc.e);
      tick(sc.f);
      if (met < 0 && apart(sc.f, sc.e) < reach + HAIR) met = i;
      if (met >= 0 && i > met + 1) expect(Math.abs(apart(sc.f, sc.e) - reach), `tick ${i}`).toBeLessThanOrEqual(SOLID_INSIDE ? nearOf(sc.e) : FULL * DT);
    }
    expect(met).toBeGreaterThanOrEqual(0);
    expect(met).toBeLessThan(ticks);
  });

  it('the grace is not touched: in it no body turns his step or moves him, at any depth (BALANCE-feel.md l.251)', () => {
    for (const kind of SOLID_BODIES) {
      for (const deep of DEPTHS) {
        for (const s of STEERS) {
          const sc = scene(null, kind.over);
          stand(sc.f, sc.e.pos.x - reachOf(sc.e) * (1 - deep), sc.e.pos.y);
          const from = { ...sc.f.state.rider.pos };
          strike(sc.f);
          expect(phasing(sc.f.state)).toBe(true);
          steer(sc.f, s.x, s.y);
          tick(sc.f);
          const v = twin(s.x, s.y, true);
          expect(sc.f.state.rider.vel).toEqual(v);
          expect(sc.f.state.rider.pos).toEqual({ x: from.x + v.x * DT, y: from.y + v.y * DT });
        }
      }
    }
  });

  it('regular enemies and elites are not touched: no shove moves a standing knight out of one, and he slides round an elite at rider_heavy_block_mult of his speed', () => {
    const others: readonly Partial<Enemy>[] = [
      { form: 'regular', hpClass: 'Fodder', radius: settingNumber('enemy_fodder_body_radius_L'), contact: false },
      { form: 'regular', hpClass: 'Heavy', radius: settingNumber('enemy_heavy_body_radius_L'), contact: false },
      { form: 'elite', hpClass: 'Elite', radius: settingNumber('enemy_elite_body_radius_L'), contact: false },
    ];
    for (const over of others) {
      for (const deep of DEPTHS) {
        const sc = scene(null, over);
        stand(sc.f, sc.e.pos.x - reachOf(sc.e) * (1 - deep), sc.e.pos.y);
        const from = { ...sc.f.state.rider.pos };
        tick(sc.f, chordOf(sc.e));
        expect(sc.f.state.rider.pos).toEqual(from);
        if (over.hpClass === 'Fodder') continue;
        steer(sc.f, STEER_GRID, 0);
        tick(sc.f);
        const v = twin(STEER_GRID, 0);
        const speed = Math.sqrt(sc.f.state.rider.vel.x * sc.f.state.rider.vel.x + sc.f.state.rider.vel.y * sc.f.state.rider.vel.y);
        expect(Math.abs(speed - Math.sqrt(v.x * v.x + v.y * v.y) * HEAVY)).toBeLessThanOrEqual(SMALL);
      }
    }
  });
});

describe('BUILD-22, point 1: where neither side is free his step is taken whole (zero hard pin)', () => {
  /** A corner the body stands over: the wall behind him and a prop against him on each side. */
  const corner = (wall: Wall): Scene => scene(wall, BOSS, [shut(1), shut(-1)]);
  const CORNERS: readonly Wall[] = [WALLS[0], WALLS[WALLS.length - 1]];

  it('standing there nothing moves him, as before (addendum 008, rule 2, fifth bound)', () => {
    if (!SHOVE_GOES_ROUND) return;
    for (const wall of CORNERS) {
      const sc = corner(wall);
      const from = { ...sc.f.state.rider.pos };
      tick(sc.f, chordOf(sc.e));
      expect(Math.abs(sc.f.state.rider.pos.x - from.x)).toBeLessThanOrEqual(SMALL);
      expect(Math.abs(sc.f.state.rider.pos.y - from.y)).toBeLessThanOrEqual(SMALL);
      expect(rider.shoveWay(sc.f.state, sc.f.ctx, sc.e)).toBeNull();
    }
  });

  it(`steering at the body's middle from the corner: ${SOLID_INSIDE ? 'each step is the steering\'s own, whole, with no shove laid on it, while the shove has no free side; then the shove carries him out the far side' : 'the switch off: he stands'}`, () => {
    if (!SHOVE_GOES_ROUND) return;
    const tenth = 1 / (TWO * (TWO + TWO + 1));
    for (const wall of CORNERS) {
      for (const tilt of [1, 1 / TWO, tenth]) {
        const sc = corner(wall);
        const from = { ...sc.f.state.rider.pos };
        // A twin on open ground with no body, steered the same: his riding as the steering alone makes it.
        const free = makeFixture({ modules: { rider } });
        const freeFrom = { ...free.state.rider.pos };
        const reach = reachOf(sc.e);
        // The ticks to ride under the whole body at this tilt's speed, and the longest way round after.
        let whole = 0;
        let out = -1;
        const name = `${wall}, tilt ${tilt}`;
        for (let i = 0; out < 0; i++) {
          const shutIn = rider.shoveWay(sc.f.state, sc.f.ctx, sc.e) === null && !clear(sc.f, sc.e);
          const was = { ...sc.f.state.rider.pos };
          steer(sc.f, Math.round(STEER_GRID * tilt), 0);
          steer(free, Math.round(STEER_GRID * tilt), 0);
          const freeWas = { ...free.state.rider.pos };
          tick(sc.f);
          tick(free);
          expect(sc.room(), `${name}, tick ${i}`).toBeGreaterThanOrEqual(-SMALL);
          const rode = free.state.rider.pos.x - freeWas.x;
          expect(rode).toBeGreaterThan(0);
          if (!SOLID_INSIDE) {
            expect(Math.abs(sc.f.state.rider.pos.x - from.x) + Math.abs(sc.f.state.rider.pos.y - from.y)).toBeLessThanOrEqual(SMALL);
            if (i >= chordOf(sc.e)) break;
            continue;
          }
          if (shutIn && sc.f.state.rider.pos.x < sc.e.pos.x) {
            // Shut in: the step of the tick is his riding's, whole, and nothing more.
            expect(Math.abs(sc.f.state.rider.pos.x - was.x - rode), `${name}, tick ${i}`).toBeLessThanOrEqual(SMALL);
            expect(Math.abs(sc.f.state.rider.pos.y - was.y), `${name}, tick ${i}`).toBeLessThanOrEqual(SMALL);
            whole += 1;
          }
          if (clear(sc.f, sc.e)) out = i + 1;
          // No longer than his riding under the whole body and the longest way round.
          expect(i, name).toBeLessThan(Math.ceil((reach + reach) / rode) + ACCEL + chordOf(sc.e));
        }
        if (!SOLID_INSIDE) continue;
        expect(whole, name).toBeGreaterThan(0);
        expect(out, name).toBeGreaterThan(0);
        // He came out on the far side of the body, by his riding and the shove.
        expect(sc.f.state.rider.pos.x, name).toBeGreaterThan(sc.e.pos.x);
        expect(free.state.rider.pos.x - freeFrom.x).toBeGreaterThan(0);
      }
    }
  });

  it('re-steering at the middle on every tick from the corner he is out too, and never through the wall or a prop', () => {
    if (!SOLID_INSIDE || !SHOVE_GOES_ROUND) return;
    for (const wall of CORNERS) {
      const sc = corner(wall);
      const most = ACCEL + Math.ceil((reachOf(sc.e) + reachOf(sc.e)) / (FULL * DT)) + chordOf(sc.e) + chordOf(sc.e);
      let out = -1;
      for (let i = 0; i < most && out < 0; i++) {
        steerAtMiddle(sc.f, sc.e);
        tick(sc.f);
        expect(sc.room(), `${wall}, tick ${i}`).toBeGreaterThanOrEqual(-SMALL);
        if (clear(sc.f, sc.e)) out = i + 1;
      }
      expect(out, wall).toBeGreaterThan(0);
    }
  });
});

describe('BUILD-22, point 1: the Herald of LA7 on its wide stilts (ENEMIES-bosses.md l.128; its card l.166)', () => {
  /** The key and the word of the boss module's state of the stilts (src/sim/boss/warlord-la7.ts): names. */
  const STILTS = 'warlord.la7';
  function herald(wide: boolean): Scene {
    const sc = scene(null, BOSS);
    sc.f.state.boss = {
      fight: 0, last: false, card: 'test-card', enemyId: sc.e.id, stage: 'fight', warningUntil: sc.f.state.clock.tick,
      ring: null, open: false, openUntil: 0, own: { [STILTS]: { wide } },
    };
    return sc;
  }
  const from = (sc: Scene): { x: number; y: number } => ({ x: sc.e.pos.x - reachOf(sc.e) - HAND, y: sc.e.pos.y });
  /** The ticks to ride through the whole body and a hand on each side of it. */
  const through = (sc: Scene): number => ACCEL + Math.ceil((TWO * (reachOf(sc.e) + HAND)) / (FULL * DT));

  it(`${SOLID_INSIDE ? 'planted wide it gives no shove and does not block him: he rides straight under it as on open ground, and standing under it he is not moved' : 'the switch off: it is solid as any boss'}`, () => {
    const sc = herald(true);
    const free = makeFixture({ modules: { rider } });
    stand(sc.f, from(sc).x, from(sc).y);
    const offset = { x: sc.f.state.rider.pos.x - free.state.rider.pos.x, y: sc.f.state.rider.pos.y - free.state.rider.pos.y };
    steer(sc.f, STEER_GRID, 0);
    steer(free, STEER_GRID, 0);
    for (let i = 0; i < through(sc); i++) {
      tick(sc.f);
      tick(free);
      if (!SOLID_INSIDE) continue;
      expect(sc.f.state.rider.vel).toEqual(free.state.rider.vel);
      expect(Math.abs(sc.f.state.rider.pos.x - free.state.rider.pos.x - offset.x)).toBeLessThanOrEqual(SMALL);
      expect(Math.abs(sc.f.state.rider.pos.y - free.state.rider.pos.y - offset.y)).toBeLessThanOrEqual(SMALL);
    }
    if (SOLID_INSIDE) expect(sc.f.state.rider.pos.x).toBeGreaterThan(sc.e.pos.x + reachOf(sc.e));
    else expect(sc.f.state.rider.pos.x).toBeLessThanOrEqual(sc.e.pos.x - reachOf(sc.e) + FULL * DT);
    // Standing under it.
    const under = herald(true);
    stand(under.f, under.e.pos.x - HAND, under.e.pos.y);
    const was = { ...under.f.state.rider.pos };
    tick(under.f, chordOf(under.e));
    if (SOLID_INSIDE) expect(under.f.state.rider.pos).toEqual(was);
    else expect(clear(under.f, under.e)).toBe(true);
  });

  it('with its stilts drawn in it is solid as any boss: he stops on its rim, and when they close with him under it the shove carries him out', () => {
    const sc = herald(false);
    stand(sc.f, from(sc).x, from(sc).y);
    steer(sc.f, STEER_GRID, 0);
    tick(sc.f, through(sc));
    expect(sc.f.state.rider.pos.x).toBeLessThanOrEqual(sc.e.pos.x - reachOf(sc.e) + FULL * DT);
    const under = herald(true);
    stand(under.f, under.e.pos.x - HAND, under.e.pos.y);
    (under.f.state.boss!.own[STILTS] as { wide: boolean }).wide = false;
    const chord = chordOf(under.e);
    let out = -1;
    for (let i = 0; i < chord && out < 0; i++) {
      tick(under.f);
      if (clear(under.f, under.e)) out = i + 1;
    }
    expect(out).toBe(Math.ceil((reachOf(under.e) - HAND) / (SOFT * DT)));
  });

  it('another solid body beside the Herald on its wide stilts is solid: only the fight\'s own body is ridden under', () => {
    const sc = herald(true);
    const giant = body(sc.f, sc.e.pos.x, sc.e.pos.y + TWO * TWO * reachOf(sc.e), SOLID_BODIES[0]!.over);
    stand(sc.f, giant.pos.x - reachOf(giant) - HAND, giant.pos.y);
    steer(sc.f, STEER_GRID, 0);
    tick(sc.f, through(sc));
    expect(sc.f.state.rider.pos.x).toBeLessThanOrEqual(giant.pos.x - reachOf(giant) + FULL * DT);
  });
});

// The manager's mail BUILD-23, Dec 3, 2026, 4:34 AM MT, point 2: "outside the grace no steer keeps him over
// a solid body"; "a thumb that points back under the body does not turn the shove"; "his own step as the
// hold leaves it may not bring him nearer the middle". His bed: a straight wall, the body's middle two of
// the knight's radii from it, the knight on the wall under the body. Here: a giant at a wall of the
// Courtyard. His four cases, each asked of every tick.
describe('BUILD-23: at a straight wall no steer keeps him over a solid body', () => {
  const GIANT = SOLID_BODIES[0]!.over;
  /** The giant with its middle two of his radii from the wall; he on the wall, `off` down it from the middle. */
  function bed(off: number): Scene {
    const sc = scene(WALLS[1], GIANT);
    sc.e.pos.x = sc.wall.x + BODY;
    stand(sc.f, sc.wall.x, sc.wall.y + off);
    return sc;
  }
  /** Along the wall from the body's middle to the place on the wall where his circle leaves the body. */
  const rimOnWall = (e: Enemy): number => Math.sqrt(reachOf(e) * reachOf(e) - BODY * BODY);
  /** Places on the wall under the body: dead in line, a hair, a hand and three hands to each side. */
  const UNDER: readonly number[] = [0, HAIR, -HAIR, HAND, -HAND, HAND + HAND + HAND, -(HAND + HAND + HAND)];
  /**
   * He steers so on every tick, the longest way round and as long again and again: the ticks on which his
   * circle lay over the body, the last of them, and whether he was ever through the wall.
   */
  function rideSo(sc: Scene, so: (sc: Scene) => void): { over: number; last: number } {
    let over = 0;
    let last = 0;
    for (let i = 1; i <= rideTicks(sc.e); i++) {
      so(sc);
      tick(sc.f);
      expect(sc.room()).toBeGreaterThanOrEqual(-SMALL);
      expect(phasing(sc.f.state)).toBe(false);
      if (!clear(sc.f, sc.e)) {
        over += 1;
        last = i;
      }
    }
    return { over, last };
  }
  const atMiddle = (sc: Scene): void => steerAtMiddle(sc.f, sc.e);
  /** Along the wall toward the body's middle, as on this tick he sees it. */
  const alongToward = (sc: Scene): void => steer(sc.f, 0, Math.sign(sc.e.pos.y - sc.f.state.rider.pos.y) * STEER_GRID);
  /**
   * The boss agent's wall-steerer (its measure of Dec 3, 2026, 4:47 AM MT: "out to the wall, then along it
   * toward the giant", "his steer turning every one or two ticks"): off the wall he steers straight at
   * it; on it, along it toward the body's middle.
   */
  const outThenAlong = (sc: Scene): void => {
    if (sc.f.state.rider.pos.x > sc.wall.x + nearOf(sc.e)) steer(sc.f, -STEER_GRID, 0);
    else alongToward(sc);
  };
  /** How long a ride of rideSo is. */
  const rideTicks = (e: Enemy): number => chordOf(e) + chordOf(e) + chordOf(e);
  /**
   * With the switch off the two riders stay as the boss agent measured them on main (the same mail, its
   * lines 2 and 4): over the body on more than two thirds of the ride, and still over it at its end.
   */
  const stays = (sc: Scene, ride: { over: number; last: number }): void => {
    expect(ride.over).toBeGreaterThan(chordOf(sc.e) + chordOf(sc.e));
    expect(ride.last).toBe(rideTicks(sc.e));
  };

  it('the bed is his: under the body there is no room for the knight between it and the wall, and every start of UNDER lies over the body', () => {
    const sc = bed(0);
    expect(sc.e.pos.x - (sc.wall.x - BODY)).toBeCloseTo(BODY + BODY, 9);
    // The body reaches to within less than his width of the wall.
    expect(BODY + BODY - sc.e.radius).toBeLessThan(BODY + BODY);
    expect(BODY + BODY - sc.e.radius).toBeGreaterThan(0);
    for (const off of UNDER) expect(Math.abs(off)).toBeLessThan(rimOnWall(sc.e) - HAND);
    expect(SOFT).toBeLessThan(FULL);
  });

  it('1. he steers at the body\'s middle: clear within the longest way round, and not over it again while he steers so (with the switch off he stays over it)', () => {
    if (!SHOVE_GOES_ROUND) return;
    for (const off of UNDER) {
      const sc = bed(off);
      const ride = rideSo(sc, atMiddle);
      if (!SOLID_INSIDE) {
        stays(sc, ride);
        continue;
      }
      expect(ride.last, `off ${off}`).toBeLessThanOrEqual(chordOf(sc.e));
      expect(ride.over, `off ${off}`).toBe(ride.last);
      // He rests on its rim, a hand from the wall at the most.
      expect(apart(sc.f, sc.e)).toBeLessThanOrEqual(reachOf(sc.e) + nearOf(sc.e));
      expect(sc.f.state.rider.pos.x - sc.wall.x).toBeLessThan(HAND);
    }
  });

  it('2. he steers along the wall toward the body, turning as he passes its middle, from the wall or out to it first: clear within the longest way round and not over it again; from outside he is never over it, and rests on its rim (with the switch off he stays over it)', () => {
    if (!SHOVE_GOES_ROUND) return;
    /** From the wall, and from half way and the whole way in to the line of the body's middle. */
    const INS: readonly number[] = [0, 1 / TWO, 1];
    let turned = 0;
    for (const off of UNDER) {
      for (const inn of INS) {
        const sc = bed(off);
        stand(sc.f, sc.wall.x + inn * BODY, sc.wall.y + off);
        // His steer along the wall turns as he passes the middle: counted, so that the ride is the rocking one.
        let was = 0;
        const ride = rideSo(sc, () => {
          outThenAlong(sc);
          const now = Math.sign(sc.f.state.rider.steer.y);
          if (was !== 0 && now !== 0 && now !== was) turned += 1;
          if (now !== 0) was = now;
        });
        if (!SOLID_INSIDE) {
          if (Math.abs(off) >= HAND) stays(sc, ride);
          continue;
        }
        expect(ride.last, `off ${off}, in ${inn}`).toBeLessThanOrEqual(chordOf(sc.e));
        expect(ride.over, `off ${off}, in ${inn}`).toBe(ride.last);
        expect(apart(sc.f, sc.e)).toBeLessThanOrEqual(reachOf(sc.e) + nearOf(sc.e));
      }
    }
    // With the switch off he rocks across the body's foot, his steer turning; with it on he is carried out,
    // and it turns less than once a ride.
    if (SOLID_INSIDE) expect(turned).toBeLessThan(UNDER.length * INS.length);
    else expect(turned).toBeGreaterThan(chordOf(bed(0).e));
    if (!SOLID_INSIDE) return;
    for (const way of [1, -1]) {
      const far = bed(0);
      const sc = bed(way * (rimOnWall(far.e) + reachOf(far.e)));
      expect(clear(sc.f, sc.e)).toBe(true);
      expect(rideSo(sc, alongToward).over).toBe(0);
      expect(apart(sc.f, sc.e)).toBeLessThanOrEqual(reachOf(sc.e) + nearOf(sc.e));
      expect(Math.sign(sc.f.state.rider.pos.y - sc.e.pos.y)).toBe(way);
    }
  });

  it('3. the plain steers from under the middle (none, along the wall, into the wall): clear within the longest way round and not over it again; along the wall he rides on', () => {
    if (!SHOVE_GOES_ROUND) return;
    const PLAIN: readonly { name: string; x: number; y: number }[] = [
      { name: 'none', x: 0, y: 0 },
      { name: 'along the wall, down it', x: 0, y: STEER_GRID },
      { name: 'along the wall, up it', x: 0, y: -STEER_GRID },
      { name: 'into the wall', x: -STEER_GRID, y: 0 },
    ];
    for (const s of PLAIN) {
      for (const off of [0, HAIR, -HAIR]) {
        const sc = bed(off);
        const ride = rideSo(sc, () => steer(sc.f, s.x, s.y));
        expect(ride.last, `${s.name}, off ${off}`).toBeLessThanOrEqual(chordOf(sc.e));
        expect(ride.over, `${s.name}, off ${off}`).toBe(ride.last);
        if (s.y !== 0) expect((sc.f.state.rider.pos.y - sc.e.pos.y) * Math.sign(s.y), s.name).toBeGreaterThan(reachOf(sc.e));
      }
    }
  });

  it('4. the cost: a steer along the wall from one side that points under the body is not carried through: he is out the side he came from, and stands on the rim for as long as he steers so; a steer away rides free (with the switch off he is carried through)', () => {
    if (!SHOVE_GOES_ROUND) return;
    for (const way of [1, -1]) {
      for (const off of [HAND, HAND + HAND + HAND]) {
        const sc = bed(-way * off);
        const ride = rideSo(sc, () => steer(sc.f, 0, way * STEER_GRID));
        expect(ride.last).toBeLessThanOrEqual(chordOf(sc.e));
        expect(ride.over).toBe(ride.last);
        const side = Math.sign(sc.f.state.rider.pos.y - sc.e.pos.y);
        if (!SOLID_INSIDE) {
          expect(side).toBe(way);
          continue;
        }
        expect(side).toBe(-way);
        expect(apart(sc.f, sc.e)).toBeGreaterThanOrEqual(reachOf(sc.e) - nearOf(sc.e));
        expect(apart(sc.f, sc.e)).toBeLessThanOrEqual(reachOf(sc.e) + nearOf(sc.e));
        // He is not over it and not held: any steer away is his whole riding on the first tick.
        const was = { ...sc.f.state.rider.pos };
        steer(sc.f, 0, -way * STEER_GRID);
        tick(sc.f, ACCEL + 1);
        const before = (sc.f.state.rider.pos.y - was.y) * -way;
        tick(sc.f);
        expect((sc.f.state.rider.pos.y - was.y) * -way - before).toBeCloseTo(FULL * DT, 9);
      }
    }
  });

  it('the grace is not touched: while it runs he rides through the body at the wall by any of these steers, and no body moves him', () => {
    for (const so of [atMiddle, alongToward]) {
      const free = bed(-(HAND + HAND + HAND));
      free.e.gone = true;
      const sc = bed(-(HAND + HAND + HAND));
      strike(sc.f);
      strike(free.f);
      for (let i = 0; i < ACCEL && phasing(sc.f.state); i++) {
        so(sc);
        so(free);
        tick(sc.f);
        tick(free.f);
        expect(sc.f.state.rider.pos).toEqual(free.f.state.rider.pos);
      }
    }
  });
});

// The sweep of Dec 10, 2026 (thumbOf of src/sim/rider/index.ts): "His thumb for a shove's side ... is the
// steer as his own step keeps it over the body: less the part that points at the body's middle"
// (kit/addenda/008-a-boss-over-the-knight.md, rule 2: "Where his own steer has a part along the wall, the
// shove goes his way"; the manager's mail BUILD-22, point 1). A steer straight at the middle has no part
// left, so it is no thumb: the shove goes as it goes for a knight who steers nothing. Found: with the part
// at the middle taken off across alone and left whole along the wall, every test was green: he came out,
// later, and no test said when.
describe('BUILD-22, point 1: a steer at the body\'s middle is no thumb (addendum 008, rule 2)', () => {
  /** How far up the wall from the line he starts: one hand to four. */
  const UP: readonly number[] = [1, TWO, TWO + 1, TWO + TWO];
  /** The tick on which he is first clear: with the side down the wall shut by a prop, he up the wall from the line. */
  function outOn(wall: Wall, over: Partial<Enemy>, hands: number, atMiddle: boolean): number {
    const sc = scene(wall, over, [shut(1)]);
    stand(sc.f, sc.wall.x, sc.wall.y - hands * HAND);
    for (let i = 1; i <= chordOf(sc.e) + chordOf(sc.e); i++) {
      if (atMiddle) steerAtMiddle(sc.f, sc.e);
      tick(sc.f);
      expect(sc.room(), `tick ${i}`).toBeGreaterThanOrEqual(-SMALL);
      if (clear(sc.f, sc.e)) return i;
    }
    return -1;
  }

  for (const wall of [WALLS[0], WALLS[WALLS.length - 1]!]) {
    for (const kind of SOLID_BODIES) {
      it(`${kind.name} at ${wall}, the side down the wall shut, he up the wall from the line: steering at its middle he is clear on the tick a knight who steers nothing is`, () => {
        if (!SOLID_INSIDE || !SHOVE_GOES_ROUND) return;
        for (const hands of UP) {
          const still = outOn(wall, kind.over, hands, false);
          expect(still, `${hands} hands`).toBeGreaterThan(0);
          expect(still, `${hands} hands`).toBeLessThanOrEqual(chordOf(scene(wall, kind.over).e));
          expect(outOn(wall, kind.over, hands, true), `${hands} hands`).toBe(still);
        }
      });
    }
  }

  it('the bed: at every start his steer at the middle has a part along the wall beyond facing_flip_deadzone, so a thumb read whole would be a thumb', () => {
    for (const kind of SOLID_BODIES) {
      for (const hands of UP) {
        const sc = scene(WALLS[0], kind.over, [shut(1)]);
        stand(sc.f, sc.wall.x, sc.wall.y - hands * HAND);
        expect((hands * HAND) / apart(sc.f, sc.e)).toBeGreaterThan(settingNumber('facing_flip_deadzone'));
      }
    }
  });
});
