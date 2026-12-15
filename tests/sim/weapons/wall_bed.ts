// The bed of the tests of a player's weapon at a map's wall (tests/sim/weapons/*_wall.test.ts).
//
// THE RULING (the lead's, Dec 6, 2026, 9:58 AM MT, the plan silent: game-plan/BALANCE-weapons.md has no word
// of a map's wall for a weapon): "(a) a snare's jaw past a wall laid at the face; (b) arrows and hatchets end
// at the face, the glaive turns back at it; each weapon in its own test"; "(c) beams, swings and falcons: the
// rules stay". The face is the wall's inner face in the field's own word, state.field.bounds (Contract 3 S3;
// a gate lies on its wall's face and is the wall to everybody but an escaping Plunderer, types.ts, FieldGate).
//
// TWO BEDS. The weapons' own bed (helper.ts, weaponFixture: step 7 alone, still bodies that are a point and
// cannot die) on a walled level of the data, the level's bounds laid as the field lays them at init
// (src/sim/field/maps.ts, boundsOf): the knight is stood by the test's hand, so a case is the place it names.
// And the real loop (made_loop.ts): the real rider rides to the wall and a body of the land's own roster is
// held against it. Both stand on the view of 1 BY NAME (helper.ts, BED_VIEW; made_loop.ts): no test here is
// about the view. Every loop has a bound. No number of the game is typed: the walled levels are the data's,
// by the plan's map shapes; a distance is a setting of the data or a body's own radius.
import { describe, expect, it } from 'vitest';
import { levels, settingNumber } from '../../../src/data/index';
import { STEER_GRID, levelId } from '../../../src/sim/contract/index';
import type { Bounds, DataId, Enemy, EnemyHit, InputBody, LevelId, SimEvent, Vec, WeaponShape } from '../../../src/sim/contract/index';
import { boundsOf, shapeOfLevel, walledLevel } from '../../../src/sim/field/maps';
import { weapons } from '../../../src/sim/weapons/index';
import { ridden, runWhile, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';
import { levelTicks, made, ofLand, step } from './made_loop';
import type { Made } from './made_loop';
import type { Snare } from '../../../src/sim/weapons/iron_snares';

export const steer = (x: number, y: number): InputBody[] => [{ type: 'steer', x: x * STEER_GRID, y: y * STEER_GRID }];
export const half = (n: number): number => n / 2;

/** A side of a map: the way to it, and its wall's inner face in the field's own word (null where that side has no wall). */
export interface Side { name: string; way: Vec; face: (b: Bounds) => number | null }
export const SIDES: Side[] = [
  { name: 'right', way: { x: 1, y: 0 }, face: (b) => b.x1 },
  { name: 'foot', way: { x: 0, y: 1 }, face: (b) => b.y1 },
  { name: 'left', way: { x: -1, y: 0 }, face: (b) => b.x0 },
  { name: 'head', way: { x: 0, y: -1 }, face: (b) => b.y0 },
];

/** A walled level of the data and its map shape in the plan's words. */
export interface Walled { level: LevelId; shape: string }

/** The first level of the data, in the lands' order, of each map shape that has a wall (src/sim/field/maps.ts, walledLevel, shapeOfLevel). */
export function walledLevels(): Walled[] {
  const out: Walled[] = [];
  for (const land of levels) {
    for (const row of land.levels) {
      if (!walledLevel(row.level)) continue;
      const shape = shapeOfLevel(row.level);
      if (!out.some((w) => w.shape === shape)) out.push({ level: levelId({ land: land.number, level: row.level }), shape });
    }
  }
  if (out.length === 0) throw new Error('no level of the data has a wall');
  return out;
}

/**
 * How far a place lies past a wall's inner face, in L: over 0 past a face, exactly 0 on one, under 0 inside
 * every face (the nearest face's distance, negative).
 */
export function past(b: Bounds, p: Vec): number {
  return Math.max(
    b.x1 === null ? -Infinity : p.x - b.x1, b.x0 === null ? -Infinity : b.x0 - p.x,
    b.y1 === null ? -Infinity : p.y - b.y1, b.y0 === null ? -Infinity : b.y0 - p.y,
  );
}

/** The sides of a map that have a wall. */
export const walls = (b: Bounds): Side[] => SIDES.filter((s) => s.face(b) !== null);

/** The corners of a map: the pairs of a side along x and a side along y that both have a wall (none on a Bridge). */
export function corners(b: Bounds): [Side, Side][] {
  const out: [Side, Side][] = [];
  for (const sx of walls(b).filter((s) => s.way.x !== 0)) for (const sy of walls(b).filter((s) => s.way.y !== 0)) out.push([sx, sy]);
  return out;
}

/**
 * The place `off` L inside the face of a side and `along` L along its wall from the line of the level's
 * start (src/sim/field/maps.ts: the walls stand about the start, the place a run's rider is made at).
 */
export function inside(b: Bounds, side: Side, off: number, along = 0, start: Vec = { x: 0, y: 0 }): Vec {
  const face = side.face(b)!;
  return side.way.x !== 0 ? { x: face - side.way.x * off, y: start.y + along } : { x: start.x + along, y: face - side.way.y * off };
}

/** The place `off` L inside both faces of a corner. */
export function inCorner(b: Bounds, corner: [Side, Side], off: number): Vec {
  return { x: corner[0].face(b)! - corner[0].way.x * off, y: corner[1].face(b)! - corner[1].way.y * off };
}

/** The weapons' bed on a level: with the level's walls as the field lays them at init, or (the twin) with none. */
export interface WallFixture extends WeaponFixture { bounds: Bounds; start: Vec }
export function fixtureOn(id: DataId, r: CheckRow, level: LevelId, walled = true): WallFixture {
  const fx = weaponFixture(id, r.rank, r.form, { start: { level } });
  const bounds = boundsOf(fx.state, fx.ctx);
  if (bounds === null) throw new Error(`the level ${level} has no wall`);
  if (walled) fx.state.field.bounds = bounds;
  return { ...fx, bounds, start: { ...fx.state.rider.pos } };
}

/** The knight stands at a place, his window on him, having last ridden along `way` (helper.ts, ridden). */
export function stand(fx: WeaponFixture, at: Vec, way: Vec): void {
  const r = fx.state.rider;
  r.pos = { ...at };
  r.prev = { ...at };
  fx.state.view.x = at.x;
  fx.state.view.y = at.y;
  const len = Math.hypot(way.x, way.y);
  ridden(fx, way.x / len, way.y / len);
}

/** A still body (a point that cannot die) at a place of the field. */
export function stillAt(fx: WeaponFixture, at: Vec): Enemy {
  const k = fx.state.rider.pos;
  return still(fx, at.x - k.x, at.y - k.y);
}

export type Fired = Extract<SimEvent, { type: 'weaponFired' }> & { tick: number };
/** What the weapons said, tick by tick: the beats, and the shapes that stand after each tick. */
export interface Seen { fired: Fired[]; shapes: WeaponShape[][] }

/** Step 7 alone for `ticks` ticks (helper.ts, run), the beats and the shapes kept. `each` runs before every tick's fire. */
export function watch(fx: WeaponFixture, ticks: number, each?: () => void): Seen {
  const seen: Seen = { fired: [], shapes: [] };
  for (let i = 0; i < ticks; i++) {
    each?.();
    fx.ctx.takeEvents();
    weapons.fire(fx.state, fx.ctx);
    const tick = fx.state.clock.tick;
    for (const e of fx.ctx.takeEvents()) if (e.type === 'weaponFired') seen.fired.push({ ...e, tick });
    seen.shapes.push(fx.state.shapes.map((s) => ({ ...s, shape: { ...s.shape } })));
    fx.state.clock.tick += 1;
  }
  return seen;
}

/**
 * A span every weapon of these tests starts more than one attack in and ends a shot in (asserted where it is
 * leaned on: shots flew, more than one attack began): the armed life of a snare, a time of the data.
 */
export const spanOf = (ticks: (s: number) => number): number => ticks(settingNumber('w_snares_armed_s'));

/** The kind of shape a weapon's shot in flight is said as (contract 3, W1). */
export type ShotKind = 'capsule' | 'circle';

/** The middle of a shot in flight where it stands after a tick: a capsule's leading end, a circle's middle. */
export function middle(s: WeaponShape): Vec {
  if (s.shape.kind === 'capsule') return { x: s.shape.x1, y: s.shape.y1 };
  if (s.shape.kind === 'circle') return { x: s.shape.x, y: s.shape.y };
  throw new Error(`a shot's shape is a circle or a capsule, not ${s.shape.kind}`);
}

/** What the shots of one weapon did against the walls, over every tick seen. */
export interface Flown {
  /** The shots seen in flight. */
  shots: number;
  /** The farthest any shot's middle (and a capsule's trailing end) lay past a face on any tick: over 0 is past. */
  past: number;
  /** The shots whose middle stood exactly on a face after a tick: the ones a wall ended. */
  onFace: number;
}

export function flown(shapes: WeaponShape[][], b: Bounds, id: DataId, kind: ShotKind): Flown {
  const ids = new Set<number>();
  const on = new Set<number>();
  let far = -Infinity;
  for (const tick of shapes) {
    for (const s of tick) {
      if (s.weapon !== id || s.flight !== true || s.shape.kind !== kind) continue;
      ids.add(s.id);
      const at = past(b, middle(s));
      far = Math.max(far, at, s.shape.kind === 'capsule' ? past(b, { x: s.shape.x0, y: s.shape.y0 }) : -Infinity);
      if (at === 0) on.add(s.id);
    }
  }
  return { shots: ids.size, past: far, onFace: on.size };
}

/** The hits a weapon's own blow dealt a body (no status tick). */
export const hitsOn = (fx: WeaponFixture, e: Enemy): number => fx.hits.filter((h) => h.enemyId === e.id && h.kind !== 'status').length;
export const beats = (seen: Seen, beat: Fired['beat']): number => seen.fired.filter((f) => f.beat === beat).length;

/** The shapes of one weapon that are no shot of `kind` in flight (a falcon, a mark, a burst), tick by tick. */
export const others = (shapes: WeaponShape[][], id: DataId, kind: ShotKind): WeaponShape[][] =>
  shapes.map((tick) => tick.filter((s) => s.weapon === id && !(s.flight === true && s.shape.kind === kind)));

/** The escape gate's width (game-plan/BALANCE-feel.md l.307): the distance these tests stand the knight off a wall he throws at. */
export const GATE = settingNumber('escape_gate_width_L');

// ---------------------------------------------------------------------------------------------------
// The real loop

/** A spawn's own words, not numbers of the game (made_loop.ts): the health unscaled, and no slot of the director's. */
const WHOLE = 1;
const NO_SLOT = -1;

/** What a ride to a wall in the real loop saw of one weapon's shots. */
export interface Ride extends Flown {
  m: Made;
  bounds: Bounds;
  /** The body of the land's roster held against the wall, and the hits the weapon's own blows dealt it. */
  foe: Enemy;
  hits: number;
  /** Row O3726: of the blows asked for that body, the ones that say they pierce (EnemyHit.pierces): a shot's own where the weapon's other blows say none. */
  pierced: number;
  /** The beats the weapon sent. */
  fired: Fired[];
  /** How far off the face the knight stood when he threw. */
  off: number;
}

/**
 * THE REAL LOOP: the real rider rides from the level's start straight at the wall of a side and stops a
 * gate's width off its face (where the start's line meets a gate, at that gate's mouth); a Swarmer of the
 * land's roster is held against the wall before him, its body's rim on the face, where a body may stand; the
 * knight throws for the span. The body's health is whole before every step (made_loop.ts, step).
 */
export function rideAtWall(level: LevelId, side: Side, weapon: { id: DataId; rank: number; form: CheckRow['form'] }, kind: ShotKind): Ride {
  const m = made(level, weapon);
  const { state, ctx } = m.sim;
  const bounds = state.field.bounds;
  if (bounds === undefined) throw new Error(`the level ${level} has no wall`);
  const face = side.face(bounds)!;
  const most = levelTicks(level);
  const gap = (): number => (face - (side.way.x !== 0 ? state.rider.pos.x : state.rider.pos.y)) * (side.way.x + side.way.y);
  let turns = 0;
  const turn = (): void => {
    if (turns >= most) throw new Error(`a wait of the ride outlasted the ${most} ticks of the level ${level}`);
    turns += 1;
  };
  step(m, steer(side.way.x, side.way.y));
  while (gap() > GATE) {
    turn();
    step(m);
  }
  // He lets the reins go and comes to a stand.
  step(m, steer(0, 0));
  let stood = 0;
  while (stood < 1) {
    turn();
    const was = { ...state.rider.pos };
    step(m);
    stood = state.rider.pos.x === was.x && state.rider.pos.y === was.y ? stood + 1 : 0;
  }
  const off = gap();
  const body = ofLand(state.meta.level.land, 'Swarmer');
  const at = { ...state.rider.pos };
  // A body that cannot die in a test (as helper.ts's still body): its health is a number of the machine, whole before every step.
  const foe = m.modules.enemies.spawn(state, ctx, { body: body.body, form: 'regular', pos: { ...at }, hpMult: WHOLE, hp: Number.MAX_SAFE_INTEGER, slot: NO_SLOT });
  // The whole the bed's step fills it to before every step (made_loop.ts, step) is that health.
  foe.maxHp = foe.hp;
  m.put.push(foe);
  // Against the wall before him: the body's rim on the face.
  const held = side.way.x !== 0 ? { x: face - side.way.x * foe.radius, y: at.y } : { x: at.x, y: face - side.way.y * foe.radius };
  const shapes: WeaponShape[][] = [];
  const fired: Fired[] = [];
  let hits = 0;
  // Row O3726: the enemies' own door for a hit is watched for the span, each ask handed on whole and its answer
  // back. The door is one for every ride of a file (src/sim/index.ts, buildModules), so it is laid back whether
  // the span ends or throws.
  let pierced = 0;
  const door = m.modules.enemies;
  const asked = door.damage;
  door.damage = (s, c, h: EnemyHit) => {
    if (h.enemyId === foe.id && h.pierces === true) pierced += 1;
    return asked.call(door, s, c, h);
  };
  const span = spanOf((s) => ctx.ticks(s));
  try {
    for (let i = 0; i < span; i++) {
      foe.pos = { ...held };
      foe.prev = { ...held };
      for (const e of step(m)) {
        if (e.type === 'weaponFired') fired.push({ ...e, tick: state.clock.tick });
        if (e.type === 'enemyHit' && e.id === foe.id && e.weapon === weapon.id && e.kind !== 'status') hits += 1;
      }
      shapes.push((state.shapes ?? []).map((s) => ({ ...s, shape: { ...s.shape } })));
    }
  } finally {
    door.damage = asked;
  }
  expect(foe.gone).toBe(false);
  return { m, bounds, foe, hits, pierced, fired, off, ...flown(shapes, bounds, weapon.id, kind) };
}

// ---------------------------------------------------------------------------------------------------
// The snares (iron_snares.ts, `drop`: the Iron Snares' and, through dropOnCooldown, the Stormward Snares')

/** The knight's body radius (the rider's own setting): how far off a wall's face his middle stands against it. */
export const BODY = settingNumber('rider_body_radius_L');
/** The radius a waiting snare springs in (BALANCE-weapons.md l.134; no Area scales it). */
export const TRIGGER = settingNumber('w_snares_trigger_radius_L');

/** The snares of a slot, as the weapon keeps them (slot.own.snares). */
export const jawsOf = (own: Record<string, unknown>): Snare[] => (own['snares'] ?? []) as Snare[];

/** The eight ways a case faces the knight: along the two axes and between them. */
export const WAYS: Vec[] = [-1, 0, 1].flatMap((x) => [-1, 0, 1].map((y) => ({ x, y }))).filter((v) => v.x !== 0 || v.y !== 0);

/**
 * The place a snare is laid at for the place the plan gives it (the ruling's (a), and the pick of
 * iron_snares.ts, `laid`): along each axis by itself, no nearer a wall's face than the trigger's radius.
 */
export function heldIn(b: Bounds, p: Vec): Vec {
  const held = (v: number, lo: number | null, hi: number | null): number => (hi !== null && v > hi - TRIGGER ? hi - TRIGGER : lo !== null && v < lo + TRIGGER ? lo + TRIGGER : v);
  return { x: held(p.x, b.x0, b.x1), y: held(p.y, b.y0, b.y1) };
}

/** The first drop of a knight stood at a place facing a way, on the weapons' bed: the fixture and the places of its snares. */
export function firstDrop(id: DataId, r: CheckRow, level: LevelId, walled: boolean, at: Vec, way: Vec): { fx: WallFixture; jaws: Vec[] } {
  const fx = fixtureOn(id, r, level, walled);
  stand(fx, at, way);
  runWhile(fx, () => jawsOf(fx.slot.own).length === 0);
  return { fx, jaws: jawsOf(fx.slot.own).map((s) => ({ x: s.x, y: s.y })) };
}

/** The places the knight stands against the walls of a map: against each wall on the start's line, and in each corner. */
export function against(b: Bounds): { name: string; at: Vec }[] {
  return [
    ...walls(b).map((side) => ({ name: `the wall at the ${side.name}`, at: inside(b, side, BODY) })),
    ...corners(b).map((c) => ({ name: `the corner of the ${c[0].name} and the ${c[1].name}`, at: inCorner(b, c, BODY) })),
  ];
}

/** The let-go's own count beside rider_stop_s: his last sample, the one step it looks back from. A count of the rule, not a number of the game. */
const LAST_SAMPLE = 1;

/**
 * HE TURNS HIS BACK to a wall he rode against, and lets the reins go: `way` is the way he rode to it.
 *
 * THE LET-GO (src/sim/rider/index.ts, letGo; the lead's ruling of Dec 6, 2026, 9:19 PM MT, read against
 * game-plan/GAME-PLAN-systems.md l.92: "At a let-go the way kept is the one he had rider_stop_s before his
 * last sample; a tap from a standstill is kept as built"). A step steered off the wall straight out of the
 * ride INTO it is a let-go of that ride: his heading goes back to the way into the wall and his back is to
 * the open field (FOUND on the joined round aaae4d6a, Dec 7, 2026, 2:43 AM MT: the three rides of the
 * Stormward Snares laid no snare at a face, the rule whole and the ride no longer the one named). So he
 * first lets the reins go against the wall and rests for as long as the let-go looks back (rider_stop_s of
 * his steps and his last sample, read from the data): the tap that turns him is then a tap from a
 * standstill, which the ruling keeps. `turn` is the ride's own bound, called once a step.
 */
export function turnsHisBack(m: Made, way: Vec, turn: () => void): void {
  const rest = m.sim.ctx.ticks(settingNumber('rider_stop_s')) + LAST_SAMPLE;
  step(m, steer(0, 0));
  for (let i = 0; i < rest; i++) {
    turn();
    step(m);
  }
  step(m, steer(-way.x, -way.y));
  step(m, steer(0, 0));
}

/**
 * THE REAL LOOP: the real rider rides from the level's start straight to the wall of a side and against it,
 * then turns his back to it and stands; the weapon drops for the span. What every snare the weapon kept on
 * any step stood at, along the way to that wall.
 */
export function dropsAtWall(level: LevelId, side: Side, weapon: { id: DataId; rank: number; form: CheckRow['form'] }): { bounds: Bounds; off: number; jaws: Vec[]; drops: number } {
  const m = made(level, weapon);
  const { state } = m.sim;
  const bounds = state.field.bounds;
  if (bounds === undefined) throw new Error(`the level ${level} has no wall`);
  const face = side.face(bounds)!;
  const most = levelTicks(level);
  let turns = 0;
  const turn = (): void => {
    if (turns >= most) throw new Error(`a wait of the ride outlasted the ${most} ticks of the level ${level}`);
    turns += 1;
  };
  const stands = (): void => {
    let stood = 0;
    while (stood < 1) {
      turn();
      const was = { ...state.rider.pos };
      step(m);
      stood = state.rider.pos.x === was.x && state.rider.pos.y === was.y ? stood + 1 : 0;
    }
  };
  step(m, steer(side.way.x, side.way.y));
  stands();
  // He turns his back to the wall and lets the reins go (turnsHisBack: a tap from a standstill).
  turnsHisBack(m, side.way, turn);
  stands();
  const off = (face - (side.way.x !== 0 ? state.rider.pos.x : state.rider.pos.y)) * (side.way.x + side.way.y);
  const seen = new Map<number, Vec>();
  const span = spanOf((s) => m.sim.ctx.ticks(s));
  for (let i = 0; i < span; i++) {
    step(m);
    for (const s of jawsOf(m.slot!.own)) seen.set(s.n, { x: s.x, y: s.y });
  }
  return { bounds, off, jaws: [...seen.values()], drops: seen.size };
}

/**
 * THE CASES OF A WEAPON THAT DROPS SNARES at a map's wall, on each walled map shape of the data: the Iron
 * Snares' rows and the Stormward Snares' (each from its own test file). RED FIRST on the src that laid every
 * snare at the plan's place: all but the keep.
 */
export function snareCases(id: DataId, rows: CheckRow[]): void {
  for (const w of walledLevels()) {
    describe(`${id}: a snare past a wall of the ${w.shape} (${w.level}) is laid at the face`, () => {
      for (const r of rows) {
        it(`${r.label}: against each wall and in each corner, facing each of the eight ways: every snare lies at the plan's place held in by the trigger's radius along each axis, its middle inside every face; snares were held in at every place`, () => {
          const b = fixtureOn(id, r, w.level).bounds;
          const places = against(b);
          expect(places.length).toBeGreaterThan(0);
          for (const place of places) {
            let moved = 0;
            for (const way of WAYS) {
              const walled = firstDrop(id, r, w.level, true, place.at, way).jaws;
              const plan = firstDrop(id, r, w.level, false, place.at, way).jaws;
              expect(walled.length).toBeGreaterThan(0);
              expect(walled).toEqual(plan.map((p) => heldIn(b, p)));
              for (const jaw of walled) expect(past(b, jaw)).toBeLessThan(0);
              moved += walled.filter((jaw, i) => jaw.x !== plan[i]!.x || jaw.y !== plan[i]!.y).length;
            }
            // The case is the one named: at this place the plan lays snares past the face, or nearer it than the trigger's radius.
            expect(moved, place.name).toBeGreaterThan(0);
          }
        });

        it(`${r.label}: against each wall, his back to it: a foe between the first snare held in and the wall springs it and is hit`, () => {
          const b = fixtureOn(id, r, w.level).bounds;
          for (const side of walls(b)) {
            const at = inside(b, side, BODY);
            const back = { x: -side.way.x, y: -side.way.y };
            const { fx, jaws } = firstDrop(id, r, w.level, true, at, back);
            const plan = firstDrop(id, r, w.level, false, at, back).jaws;
            const k = jaws.findIndex((jaw, i) => jaw.x !== plan[i]!.x || jaw.y !== plan[i]!.y);
            expect(k).toBeGreaterThanOrEqual(0);
            const jaw = jaws[k]!;
            // Half the trigger's radius off the face, on the snare's line to the wall: inside the wall, as a body's middle stands.
            const foe = stillAt(fx, side.way.x !== 0 ? { x: side.face(b)! - side.way.x * half(TRIGGER), y: jaw.y } : { x: jaw.x, y: side.face(b)! - side.way.y * half(TRIGGER) });
            // On the plan's place past the face the snare lies out of the foe's reach: the case is the one named.
            expect(Math.hypot(plan[k]!.x - foe.pos.x, plan[k]!.y - foe.pos.y)).toBeGreaterThan(TRIGGER);
            watch(fx, spanOf((s) => fx.ctx.ticks(s)));
            expect(hitsOn(fx, foe)).toBeGreaterThan(0);
          }
        });

        it(`${r.label}: THE KEEP: at the level's start, facing each of the eight ways: every snare lies at the plan's place`, () => {
          const b = fixtureOn(id, r, w.level).bounds;
          const start = fixtureOn(id, r, w.level).start;
          for (const way of WAYS) {
            const walled = firstDrop(id, r, w.level, true, start, way).jaws;
            expect(walled.length).toBeGreaterThan(0);
            expect(walled).toEqual(firstDrop(id, r, w.level, false, start, way).jaws);
            for (const jaw of walled) expect(past(b, jaw)).toBeLessThan(-TRIGGER);
          }
        });
      }

      it(`${rows.at(-1)!.label}, THE REAL LOOP: he rides from the start to the first wall, turns his back to it and stands: of the snares he drops some lie the trigger's radius inside the face, and none nearer it`, () => {
        const r = rows.at(-1)!;
        const side = walls(fixtureOn(id, r, w.level).bounds)[0]!;
        const ride = dropsAtWall(w.level, side, { id, rank: r.rank, form: r.form });
        const along = (p: Vec): number => (side.way.x !== 0 ? p.x : p.y) * (side.way.x + side.way.y);
        // The nearest a snare's middle lies to the face: the face less the trigger's radius, along the way to the wall.
        const reach = along(inside(ride.bounds, side, TRIGGER));
        expect(ride.drops).toBeGreaterThan(1);
        for (const jaw of ride.jaws) expect(along(jaw)).toBeLessThanOrEqual(reach);
        expect(ride.jaws.filter((jaw) => along(jaw) === reach).length).toBeGreaterThan(0);
      });
    });
  }
}
