// THE CIRCLE OF A MARK, src/sim/weapons/the_wild_hunt.ts (game-plan/BALANCE-weapons.md l.1122, "A falcon dive
// marks its target for 4.0 s"; the effects painter's ask of Dec 9, 2026, 6:33 PM MT, by the lead's fx26 of
// 3:23 PM MT and fx29 of 6:26 PM MT; src/sim/contract/types.ts, WeaponShape.what: "the weapon's own word, the
// same on every tick the shape is listed").
//
// THE RULE HELD HERE, a clause a test:
//   (1) on the tick a dive strikes its target a circle that says `mark` is listed: at the body's place, the
//       body's own `hurtRadius` wide, `from` that tick, `until` the last tick the mark stands (that tick +
//       ticks(f_wildhunt_mark_s) - 1), phase `live`, no `flight`, no `show`; none before that tick;
//   (2) it is listed on every tick the slot's `marks` hold the body, one circle a marked body, under one id, at
//       the body's place on that tick;
//   (3) a later dive at the marked body sets `from` and `until` again, the id the same;
//   (4) no dive renewing it, it is listed up to its `until` and on no tick after;
//   (5) a marked body taken off the field: no circle on that tick;
//   (6) a marked body that dies on a tick by the weapon's own hit: no circle on that tick;
//   (7) two marked bodies: two circles, each at its own body's place, each its own body's radius wide;
//   (8) the weapons' door (shape_hits.ts; the contract's `shapeHits`) says of it on every tick: hits nothing;
//   (9) every other shape of the weapon holds no key, and the contract's guard names no fault on any tick.
//
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW); no test here reads the view.
// Every loop is a count of ticks or stands under helper.ts's `bound`. No number of the game is typed: every
// time and length is read from the data or from the state.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { shapeHits, shapeWhatStrays } from '../../../src/sim/contract/index';
import type { Enemy, WeaponShape } from '../../../src/sim/contract/index';
import { isWait } from './falcons_wait';
import { bound, forward, fusionRow, liftMarks, run, runWhile, still, weaponFixture } from './helper';
import type { WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: at
// least 60,000 for a test that reads the data's files; none stands on vitest's own 5,000). No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const ID = 'the_wild_hunt';
/** The key (types.ts, WeaponShape) and the weapon's word. Names, no number of the game. */
const KEY = 'what';
const WORD = 'mark';
const r = fusionRow(ID);
type Stat = 'falcon_damage' | 'arrow_damage' | 'dive_s' | 'arrow_cooldown_s' | 'mark_s';
const own = (stat: Stat) => settingNumber(`f_wildhunt_${stat}`);
const dive = own('falcon_damage');
const arrow = own('arrow_damage');
const reach = settingNumber('aim_reach_strongest_L');
const orbit = settingNumber('w_falcons_orbit_L');
/** A size for a test's body (helper.ts, `still`, gives it none): the knight's own, a length of the data. */
const body = settingNumber('rider_body_radius_L');
/** A share of a length or of a hit. The test's own. */
const HALF = 1 / 2;
/** The marks' lives a test watches. The test's own count. */
const WATCH = 2;

const hunt = () => weaponFixture(ID, r.rank, r.form);
const life = (fx: WeaponFixture) => fx.ctx.ticks(own('mark_s'));
const marks = (fx: WeaponFixture) => (fx.slot.own['marks'] ?? []) as [number, number][];
const flockOf = (fx: WeaponFixture) => (fx.slot.own['flock'] ?? {}) as { dives?: { target: number }[] };
/** The dives' hits on a body, as the test's enemies noted them. */
const struck = (fx: WeaponFixture, e: Enemy) => fx.hits.filter((h) => h.enemyId === e.id && h.amount === dive);
const wordOf = (s: WeaponShape): string | undefined => (KEY in s ? String((s as unknown as Record<string, unknown>)[KEY]) : undefined);
/** The weapon's shapes of the tick just run that say the word. */
const circles = (fx: WeaponFixture): WeaponShape[] => fx.state.shapes.filter((s) => s.weapon === ID && wordOf(s) === WORD);
/** A circle as a body asks it: at its place, its own radius wide. */
const on = (e: Enemy) => ({ kind: 'circle', x: e.pos.x, y: e.pos.y, r: e.hurtRadius });
/** The circles of the tick just run that lie at a body's place. */
const at = (fx: WeaponFixture, e: Enemy): WeaponShape[] => circles(fx).filter((s) => s.shape.kind === 'circle' && s.shape.x === e.pos.x && s.shape.y === e.pos.y);

/** A still body `far` L along the knight's way forward (helper.ts, `forward`), `radius` wide. */
function ahead(fx: WeaponFixture, far: number, form: Enemy['form'], radius: number): Enemy {
  const way = forward(fx);
  const e = still(fx, way.x * far, way.y * far, form);
  e.hurtRadius = radius;
  return e;
}

/** An ordinary body near the knight and an elite farther off behind him: the falcons dive at the elite (the_wild_hunt.test.ts, `field`). */
function field(): { fx: WeaponFixture; near: Enemy; elite: Enemy } {
  const fx = hunt();
  const near = ahead(fx, orbit, 'regular', body * HALF);
  const elite = ahead(fx, -reach * HALF, 'elite', body);
  return { fx, near, elite };
}

/** Run to the tick after the first dive strikes `e`; the tick it struck. */
function toStrike(fx: WeaponFixture, e: Enemy, each?: () => void): number {
  const within = bound(fx);
  while (struck(fx, e).length === 0 && within()) {
    each?.();
    run(fx, 1, liftMarks);
  }
  return struck(fx, e)[0]!.tick;
}

describe('the_wild_hunt.ts: the circle of a mark says `mark` (WeaponShape.what; BALANCE-weapons.md l.1122)', () => {
  it('(1) on the tick a dive strikes its target the circle is listed: at the body\'s place, its `hurtRadius` wide, from that tick until that tick + ticks(`f_wildhunt_mark_s`) - 1, `live`, no `flight`, no `show`; none before', () => {
    const { fx, elite } = field();
    const tick = toStrike(fx, elite, () => expect(circles(fx)).toEqual([]));
    expect(tick).toBe(fx.state.clock.tick - 1);
    const seen = circles(fx);
    expect(seen.length).toBe(1);
    const s = seen[0]!;
    expect(s.shape).toEqual(on(elite));
    expect(elite.hurtRadius).toBe(body);
    expect([s.from, s.until, s.phase]).toEqual([tick, tick + life(fx) - 1, 'live']);
    expect(['flight' in s, 'show' in s]).toEqual([false, false]);
  });

  it(`(2) over ${WATCH} lives of a mark: listed on every tick the slot's \`marks\` hold the body and on no other, one circle, one id for each time the mark was laid and no id twice, at the body's place on that tick, the body moving`, () => {
    const { fx, elite } = field();
    toStrike(fx, elite);
    /** The id of the circle of each laying, by the tick it was laid (`from`). */
    const ids = new Map<number, number>([[circles(fx)[0]!.from, circles(fx)[0]!.id]]);
    const way = forward(fx);
    /** The body's way a tick: across the knight's way forward, its own radius a life of a mark. */
    const drift = body / life(fx);
    let held = 0;
    for (let i = 0; i < WATCH * life(fx); i++) {
      run(fx, 1, (f) => {
        liftMarks(f);
        elite.pos.x -= way.y * drift;
        elite.pos.y += way.x * drift;
      });
      const m = marks(fx).find((x) => x[0] === elite.id);
      const seen = circles(fx);
      expect(seen.length, `tick ${fx.state.clock.tick - 1}`).toBe(m === undefined ? 0 : 1);
      if (m === undefined) continue;
      held += 1;
      const s = seen[0]!;
      if (!ids.has(s.from)) {
        // A mark laid again: a circle of its own, under an id no circle held before.
        expect([...ids.values()].includes(s.id), `tick ${fx.state.clock.tick - 1}: the id ${s.id} is new`).toBe(false);
        ids.set(s.from, s.id);
      }
      expect([s.id, s.from, s.until]).toEqual([ids.get(s.from), m[1] - life(fx), m[1] - 1]);
      expect(s.shape).toEqual(on(elite));
    }
    expect(held).toBeGreaterThan(life(fx));
    // The premise: the mark was laid again within the watch.
    expect(ids.size).toBeGreaterThan(1);
  });

  it('(3) a later dive at the marked body: one circle in the place of the old, under a new id, `from` the tick of that dive, `until` that tick + ticks(`f_wildhunt_mark_s`) - 1; the old id is listed on no tick after (a shape keeps its id and its start for its whole life: contract3.test.ts)', () => {
    const { fx, elite } = field();
    const first = toStrike(fx, elite);
    const before = circles(fx)[0]!;
    runWhile(fx, () => struck(fx, elite).filter((h) => h.tick > first + fx.ctx.ticks(settingNumber('w_falcons_hit_s'))).length === 0, liftMarks);
    const second = struck(fx, elite).at(-1)!.tick;
    expect(second).toBeGreaterThan(first);
    expect(second).toBe(fx.state.clock.tick - 1);
    const after = circles(fx);
    expect(after.length).toBe(1);
    expect([after[0]!.id === before.id, after[0]!.from, after[0]!.until]).toEqual([false, second, second + life(fx) - 1]);
    expect(after[0]!.shape).toEqual(on(elite));
    expect(before.from).toBe(first);
    // The old id on no tick of the new circle's life.
    for (let i = 0; i < life(fx); i++) {
      run(fx, 1, liftMarks);
      expect(fx.state.shapes.some((s) => s.id === before.id), `tick ${fx.state.clock.tick - 1}`).toBe(false);
    }
  });

  it('(4) no dive renewing it (the body out of reach), it is listed up to its `until` and on no tick after', () => {
    const { fx, elite } = field();
    toStrike(fx, elite);
    // The body leaves reach; the dives already on the wing follow it and mark it again as they land
    // (the_wild_hunt.test.ts). The flock then dives at the body that is left, which is marked in its turn: the
    // circles asked here are those at the first body's place.
    const way = forward(fx);
    elite.pos.x -= way.x * (reach + reach);
    elite.pos.y -= way.y * (reach + reach);
    runWhile(fx, () => (flockOf(fx).dives ?? []).some((d) => d.target === elite.id), liftMarks);
    const until = marks(fx).find((m) => m[0] === elite.id)![1] - 1;
    const left = until - (fx.state.clock.tick - 1);
    expect(left).toBeGreaterThan(0);
    for (let i = 0; i < left; i++) {
      run(fx, 1, liftMarks);
      expect(at(fx, elite).map((s) => [s.until, s.shape]), `tick ${fx.state.clock.tick - 1}`).toEqual([[until, on(elite)]]);
    }
    expect(fx.state.clock.tick - 1).toBe(until);
    for (let i = 0; i < life(fx); i++) {
      run(fx, 1, liftMarks);
      expect(at(fx, elite), `tick ${fx.state.clock.tick - 1}`).toEqual([]);
    }
  });

  it('(5) a marked body taken off the field: no circle on that tick', () => {
    const { fx, elite } = field();
    toStrike(fx, elite);
    expect(circles(fx).length).toBe(1);
    elite.gone = true;
    fx.state.enemies = fx.state.enemies.filter((e) => e !== elite);
    run(fx, 1, liftMarks);
    expect(circles(fx)).toEqual([]);
  });

  it('(6) a marked body that dies on a tick by the weapon\'s own hit: a circle on the tick before, none on that tick', () => {
    const { fx, elite } = field();
    toStrike(fx, elite);
    // The health left it once it is marked: a part of one arrow's hit.
    elite.hp = arrow * HALF;
    expect([elite.gone, circles(fx).length]).toEqual([false, 1]);
    const within = bound(fx);
    let before = circles(fx).length;
    while (!elite.gone && within()) {
      before = circles(fx).length;
      run(fx, 1, liftMarks);
    }
    expect(elite.gone).toBe(true);
    expect([before, circles(fx).length]).toEqual([1, 0]);
  });

  it('(7) two marked bodies: two circles, each at its own body\'s place, each its own body\'s radius wide', () => {
    const fx = hunt();
    const far = ahead(fx, -reach * HALF, 'elite', body);
    const close = ahead(fx, orbit, 'elite', body * HALF);
    // Both elites are dived at: the nearer is the stronger until it is marked, the farther after (the_wild_hunt.test.ts).
    const stronger = () => {
      if (marks(fx).some((m) => m[0] === close.id)) close.hp = far.hp * HALF;
      else far.hp = close.hp * HALF;
    };
    const within = bound(fx);
    while (marks(fx).length <= 1 && within()) {
      stronger();
      run(fx, 1, liftMarks);
    }
    expect(far.hurtRadius === close.hurtRadius).toBe(false);
    const byPlace = (a: { x: number }, b: { x: number }) => a.x - b.x;
    expect(circles(fx).map((s) => s.shape).sort((a, b) => byPlace(a as { x: number }, b as { x: number })))
      .toEqual([on(far), on(close)].sort(byPlace));
    expect(new Set(circles(fx).map((s) => s.id)).size).toBe(marks(fx).length);
  });

  it(`(8) the weapons' door says of it on every tick of ${WATCH} lives: it hits nothing (shape_hits.ts; the contract's \`shapeHits\`)`, () => {
    const { fx, elite } = field();
    toStrike(fx, elite);
    let asked = 0;
    for (let i = 0; i < WATCH * life(fx); i++) {
      for (const s of circles(fx)) {
        asked += 1;
        expect(shapeHits(fx.state, fx.ctx, s), `tick ${fx.state.clock.tick - 1}`).toBe(false);
      }
      run(fx, 1, liftMarks);
    }
    expect(asked).toBeGreaterThan(life(fx));
  });

  it(`(9) over ${WATCH} lives: every other shape of the weapon holds no key, a dive and an arrow among them, and the contract's guard names no fault`, () => {
    const { fx, elite } = field();
    toStrike(fx, elite);
    const kinds = new Set<string>();
    let flights = 0;
    for (let i = 0; i < WATCH * life(fx); i++) {
      run(fx, 1, liftMarks);
      expect(shapeWhatStrays(fx.state.shapes)).toEqual([]);
      // A bird that waits says a word of its own (row O2951; falcons_wait.ts; held in falcons_perch_shape.test.ts)
      // and is no mark: it is not among the shapes asked here to hold no key.
      for (const s of fx.state.shapes.filter((x) => x.weapon === ID && !circles(fx).includes(x) && !isWait(x))) {
        expect(KEY in s, `the shape ${s.id}, ${s.shape.kind}, tick ${fx.state.clock.tick - 1}`).toBe(false);
        kinds.add(s.shape.kind);
        if (s.flight === true) flights += 1;
      }
    }
    expect([kinds.has('circle'), kinds.has('capsule'), flights > 0]).toEqual([true, true, true]);
  });
});
