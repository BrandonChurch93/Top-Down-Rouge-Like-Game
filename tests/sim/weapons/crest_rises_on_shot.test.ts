// A barrier that stops shots and rises on a shot that is already inside it: the helper's three weapons whose
// shots fly along the floor, the Rime Glaive, the Rune Stones and The Wild Hunt's arrows. The Longbow's arrow
// against the Sand Ridges rule's own crest stands in tests/sim/enemies/sand-ridges-shot.test.ts (work/OWED.md,
// O651: "A ridge that rises on a body or on a shot already inside it: not played by a test"), which shows
// that the rule raises its crest on a knight's shot; here the crest is raised by the field's own call, in
// the Sand Ridge's own measures (the card's, read by the rule's ridgeMeasures), before the weapons' step of
// the tick, as the enemies' step comes before the weapons' in the loop (src/sim/loop/sim.ts).
// game-plan/ENEMIES-behaviours.md l.564: "Straight floor-level projectiles from either side, including the
// rider's arrows, terminate at the near edge with a small sand puff, no bounce or penetration".
// PICK (l.564 names the near edge and says nothing of a shot that is inside the footprint when the crest
// rises; src/sim/contract/solids.ts, firstHit: "A path that starts inside a solid meets it at once"): a shot
// inside ends where it stood when the crest rose, whichever half of the crest it stood in and whatever it
// had hit before: no part of its way lies through the crest. To undo: the lines of this file that ask the
// place, and rune_stones.ts's `edge`.
// Every expected number is read from the data, from the slot or from what the weapons said.
import { describe, expect, it, vi } from 'vitest';
import { atan2, hypot } from '../../../src/core/math';
import { settingNumber } from '../../../src/data/index';
import { solidCapsule, solidGap } from '../../../src/sim/contract/index';
import type { Enemy, SimEvent, SolidShape, Vec, WeaponShape } from '../../../src/sim/contract/index';
import { ridgeMeasures } from '../../../src/sim/enemies/ridges';
import { TURN } from '../../../src/sim/weapons/frame';
import { weapons } from '../../../src/sim/weapons/index';
import { checkRows, fusionRow, rowSetting, still, weaponFixture } from './helper';
import type { WeaponFixture } from './helper';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

type Fired = Extract<SimEvent, { type: 'weaponFired' }> & { tick: number };

/** What the weapons said: the beats, and the shapes that stand after each tick, by the tick. */
interface Seen { fired: Fired[]; shapes: Map<number, WeaponShape[]> }
const seenNothing = (): Seen => ({ fired: [], shapes: new Map() });

/** Step 7 alone for `ticks` ticks, as helper.ts's `run`, with the beats and the shapes kept. */
function watch(fx: WeaponFixture, ticks: number, seen: Seen): void {
  for (let i = 0; i < ticks; i++) {
    fx.ctx.takeEvents();
    weapons.fire(fx.state, fx.ctx);
    const tick = fx.state.clock.tick;
    for (const e of fx.ctx.takeEvents()) if (e.type === 'weaponFired') seen.fired.push({ ...e, tick });
    seen.shapes.set(tick, fx.state.shapes.map((s) => ({ ...s })));
    fx.state.clock.tick += 1;
  }
}

/** A span every weapon here starts an attack in and ends a shot in (asserted where it is leaned on; tests/sim/weapons/stops_shots.test.ts). */
const span = (fx: WeaponFixture) => fx.ctx.ticks(settingNumber('w_snares_armed_s'));
const reach = settingNumber('aim_reach_nearest_L');
const body = settingNumber('rider_body_radius_L');
const half = (n: number) => n / 2;
const m = ridgeMeasures();

/** A crest of the Sand Ridge's own measures (ridges.ts, ridgeAt: 1.50 L from tip to tip, the round ends inside the length), its middle at `at`, across `dir`. */
const crest = (at: Vec, dir: Vec): SolidShape => solidCapsule(at.x, at.y, m.across, m.thick, atan2(dir.y, dir.x) + TURN / 4);

/** The crest rises: a barrier that stops shots, for the ridge's own solid time, as the rule raises it (ridges.ts, tick). */
function rise(fx: WeaponFixture, shape: SolidShape): void {
  fx.modules.field.raise!(fx.state, fx.ctx, { shape, until: fx.state.clock.tick + fx.ctx.ticks(m.solid), owner: 'enemies', stopsShots: true });
}

/** The crest stands on no body: "no rider or ground body overlaps" (l.564) holds of the knight and of every foe. */
function standsClear(fx: WeaponFixture, shape: SolidShape): void {
  expect(solidGap(shape, fx.state.rider.pos.x, fx.state.rider.pos.y, body)).toBeGreaterThan(0);
  for (const e of fx.state.enemies) expect(solidGap(shape, e.pos.x, e.pos.y, e.radius), `foe ${e.id}`).toBeGreaterThan(0);
}

const hitsOn = (fx: WeaponFixture, e: Enemy) => fx.hits.filter((h) => h.enemyId === e.id && h.kind !== 'status').length;
const named = (fx: WeaponFixture) => fx.slot.own['named'] as number | undefined;
const beats = (seen: Seen, beat: Fired['beat'], tick?: number) => seen.fired.filter((b) => b.beat === beat && (tick === undefined || b.tick === tick));
const flying = (seen: Seen, tick: number, kind: WeaponShape['shape']['kind']) => (seen.shapes.get(tick) ?? []).filter((s) => s.flight === true && s.shape.kind === kind);
/** How far ahead of the knight a place stands, along his facing. */
const ahead = (fx: WeaponFixture, x: number) => (x - fx.state.rider.pos.x) * fx.state.rider.facing;

describe('rime_glaive: a crest that rises on a glaive in flight ends it where it stood', () => {
  const r = checkRows('rime_glaive')[0]!;
  const out = rowSetting('w_glaive_throw_L', r);
  const quarter = half(half(out));

  /** The knight with the first row's one glaive and a foe three quarters of the throw ahead, which it is thrown at. */
  function thrown() {
    const fx = weaponFixture('rime_glaive', r.rank, r.form);
    const far = still(fx, (out - quarter) * fx.state.rider.facing, 0);
    return { fx, far, seen: seenNothing() };
  }
  const placeOf = (seen: Seen, tick: number): Vec | null => {
    const s = flying(seen, tick, 'circle')[0];
    return s && s.shape.kind === 'circle' ? { x: s.shape.x, y: s.shape.y } : null;
  };

  const dry = thrown();
  watch(dry.fx, span(dry.fx), dry.seen);
  const ticks = [...dry.seen.shapes.keys()];
  const aheadAt = (tick: number): number | null => {
    const p = placeOf(dry.seen, tick);
    return p === null ? null : ahead(dry.fx, p.x);
  };
  const caughtAt = beats(dry.seen, 'catch')[0]?.tick ?? -1;
  /** The out leg: the first tick the glaive stands half the throw out or farther and flies farther on the next. */
  const outAt = ticks.find((t) => t < caughtAt && aheadAt(t) !== null && aheadAt(t + 1) !== null && aheadAt(t)! >= half(out) && aheadAt(t + 1)! > aheadAt(t)!)!;
  /** The back leg: the first tick the glaive stands half the throw out or nearer and flies nearer on the next. */
  const backAt = ticks.find((t) => t > outAt && t < caughtAt && aheadAt(t) !== null && aheadAt(t + 1) !== null && aheadAt(t)! <= half(out) && aheadAt(t + 1)! < aheadAt(t)!)!;

  /** The same throw, and the crest rises on the glaive's place of `at`, before the weapons' step of the next tick. */
  function risen(at: number) {
    const wet = thrown();
    watch(wet.fx, at + 1, wet.seen);
    const place = placeOf(wet.seen, at)!;
    const shape = crest(place, { x: wet.fx.state.rider.facing, y: 0 });
    standsClear(wet.fx, shape);
    rise(wet.fx, shape);
    watch(wet.fx, caughtAt - at, wet.seen);
    return { ...wet, place, shape };
  }

  it('the case stands: one glaive is thrown, flies out past the half of its throw, turns, flies back past it and is caught; the foe is hit on both legs', () => {
    expect(rowSetting('w_glaive_count', r)).toBe(1);
    expect(caughtAt).toBeGreaterThan(0);
    expect(outAt).toBeGreaterThan(0);
    expect(backAt).toBeGreaterThan(outAt);
    // One throw alone in the time looked at.
    expect(beats(dry.seen, 'catch').filter((b) => b.tick <= caughtAt).length).toBe(1);
    for (const t of ticks.filter((x) => x <= caughtAt)) expect(flying(dry.seen, t, 'circle').length, `tick ${t}`).toBeLessThanOrEqual(1);
    expect(dry.fx.hits.filter((h) => h.enemyId === dry.far.id && h.tick <= caughtAt).length).toBe(1 + 1);
    expect(beats(dry.seen, 'end')).toEqual([]);
  });

  for (const leg of ['out', 'back'] as const) {
    it(`on its ${leg} leg: to the tick before the rise it flies as with no crest; on the tick of the rise it is gone and says \`end\` at the very place it stood; it is never caught`, () => {
      const at = leg === 'out' ? outAt : backAt;
      const wet = risen(at);
      for (const t of ticks.filter((x) => x <= at)) expect(wet.seen.shapes.get(t), `tick ${t}`).toEqual(dry.seen.shapes.get(t));
      expect(wet.place).toEqual(placeOf(dry.seen, at));
      expect(solidGap(wet.shape, wet.place.x, wet.place.y, 0)).toBeLessThan(0);
      // With no crest it flies on.
      expect(placeOf(dry.seen, at + 1)).not.toBeNull();
      for (let t = at + 1; t <= caughtAt; t++) expect(flying(wet.seen, t, 'circle'), `tick ${t}`).toEqual([]);
      const ends = beats(wet.seen, 'end');
      expect(ends.map((b) => ({ tick: b.tick, pos: { x: b.pos.x, y: b.pos.y }, last: b.last }))).toEqual([{ tick: at + 1, pos: wet.place, last: true }]);
      expect(beats(wet.seen, 'catch')).toEqual([]);
      expect((wet.fx.slot.own['glaives'] as unknown[]).length).toBe(0);
      // The foe stands past the crest: never reached on the out leg; on the back leg the glaive had passed it
      // both ways before it came to the crest's place.
      expect(hitsOn(wet.fx, wet.far)).toBe(leg === 'out' ? 0 : 1 + 1);
    });
  }
});

describe('the_wild_hunt: a crest that rises on an arrow in flight ends it where it stood', () => {
  const r = fusionRow('the_wild_hunt');
  const range = settingNumber('w_longbow_range_L');
  const strongest = settingNumber('aim_reach_strongest_L');
  interface Arrow { id: number; x0: number; y0: number; x1: number; y1: number }

  /** As stops_shots.test.ts's volley: a foe a quarter of the reach ahead, which the arrows home on, and one past the falcons' reach. */
  function volley() {
    const fx = weaponFixture('the_wild_hunt', r.rank, r.form);
    const facing = fx.state.rider.facing;
    still(fx, half(half(reach)) * facing, 0);
    still(fx, half(strongest + range) * facing, 0);
    return { fx, seen: seenNothing() };
  }
  const arrowsAt = (seen: Seen, tick: number): Arrow[] => flying(seen, tick, 'capsule').map((s) => {
    if (s.shape.kind !== 'capsule') throw new Error('an arrow is a capsule');
    return { id: s.id, x0: s.shape.x0, y0: s.shape.y0, x1: s.shape.x1, y1: s.shape.y1 };
  });

  const dry = volley();
  watch(dry.fx, span(dry.fx), dry.seen);
  const has = (tick: number, id: number) => arrowsAt(dry.seen, tick).some((a) => a.id === id);
  /** The arrow and the tick: the first arrow whose tip stands half the reach ahead or farther and that flies on for two ticks more. */
  let pick: { tick: number; arrow: Arrow } | null = null;
  for (const tick of dry.seen.shapes.keys()) {
    if (pick !== null) break;
    for (const a of arrowsAt(dry.seen, tick)) {
      if (ahead(dry.fx, a.x1) < half(reach) || !has(tick + 1, a.id) || !has(tick + 1 + 1, a.id)) continue;
      pick = { tick, arrow: a };
      break;
    }
  }

  it('the case stands: an arrow in flight past the foe it homed on, half the reach out, that flies on with no crest', () => {
    expect(pick).not.toBeNull();
    const a = pick!.arrow;
    expect(hypot(a.x1 - a.x0, a.y1 - a.y0)).toBeGreaterThan(0);
    const next = arrowsAt(dry.seen, pick!.tick + 1).find((b) => b.id === a.id)!;
    expect({ x: next.x0, y: next.y0 }).toEqual({ x: a.x1, y: a.y1 });
    expect(hypot(next.x1 - next.x0, next.y1 - next.y0)).toBeGreaterThan(0);
  });

  it('to the tick before the rise it flies as with no crest; on the tick of the rise it is shown with no stretch at the very place it stood, and on the next it is gone', () => {
    const { tick: at, arrow } = pick!;
    const wet = volley();
    watch(wet.fx, at + 1, wet.seen);
    for (const t of [...dry.seen.shapes.keys()].filter((x) => x <= at)) expect(wet.seen.shapes.get(t), `tick ${t}`).toEqual(dry.seen.shapes.get(t));
    const tip: Vec = { x: arrow.x1, y: arrow.y1 };
    const far = hypot(arrow.x1 - arrow.x0, arrow.y1 - arrow.y0);
    const shape = crest(tip, { x: (arrow.x1 - arrow.x0) / far, y: (arrow.y1 - arrow.y0) / far });
    standsClear(wet.fx, shape);
    expect(solidGap(shape, tip.x, tip.y, 0)).toBeLessThan(0);
    rise(wet.fx, shape);
    watch(wet.fx, 1 + 1, wet.seen);
    expect(arrowsAt(wet.seen, at + 1).find((a) => a.id === arrow.id)).toEqual({ id: arrow.id, x0: tip.x, y0: tip.y, x1: tip.x, y1: tip.y });
    expect(arrowsAt(wet.seen, at + 1 + 1).some((a) => a.id === arrow.id)).toBe(false);
    expect(has(at + 1 + 1, arrow.id)).toBe(true);
  });
});

describe('rune_stones: a crest that rises on a stone in flight ends it where it stood', () => {
  const r = checkRows('rune_stones')[0]!;
  const bounceReach = settingNumber('w_runestones_bounce_reach_L');
  const side = settingNumber('w_runestones_box_L');
  interface Flying { x: number; y: number; dx: number; dy: number; step: number; radius: number; bounces: number; taken: number[]; back: number }

  /**
   * One stone is thrown, straight along the facing. With `struck`, a foe stands on its line half a bounce's
   * reach ahead of the knight; a second, the one behind the crest, stands a bounce's reach ahead: the stone
   * that hits the first turns to it and flies on along the same line.
   */
  function cast(struck: boolean) {
    const fx = weaponFixture('rune_stones', r.rank, r.form);
    const seen = seenNothing();
    const facing = fx.state.rider.facing;
    const stones = () => (fx.slot.own['stones'] as unknown as Flying[]).filter((s) => s.back < 0);
    for (let i = span(fx); i > 0 && named(fx) === undefined; i--) watch(fx, 1, seen);
    const first = struck ? still(fx, half(bounceReach) * facing, 0) : undefined;
    const behind = still(fx, bounceReach * facing, 0);
    return { fx, seen, stones, first, behind };
  }
  type Cast = ReturnType<typeof cast>;

  /** The stone flies until it stands three quarters of a bounce's reach ahead, between the two foes' places, or past it. */
  function toTheMiddle(c: Cast): Flying {
    const middle = half(half(bounceReach) + bounceReach);
    for (let i = span(c.fx); i > 0 && c.stones().length === 1 && ahead(c.fx, c.stones()[0]!.x) < middle; i--) watch(c.fx, 1, c.seen);
    return { ...c.stones()[0]!, taken: [...c.stones()[0]!.taken] };
  }

  /** How far past the crest's middle the stone stands when it rises: a quarter of the crest's depth before it, on it, a quarter past it. */
  const PLACES = [
    { name: 'in the crest\'s near half', past: -half(half(m.thick)) },
    { name: 'on the crest\'s middle', past: 0 },
    { name: 'in the crest\'s far half', past: half(half(m.thick)) },
  ] as const;

  /**
   * The crest rises with the stone `past` its middle, before the weapons' step of the next tick: the stone is
   * gone on that tick and says `end` where it stood; to the end of the crest's time nothing of the weapon is
   * shown past that place and the foe behind the crest is never hit.
   */
  function endsThere(c: Cast, stone: Flying, past: number): void {
    const at = c.fx.state.clock.tick - 1;
    const shape = crest({ x: stone.x - stone.dx * past, y: stone.y - stone.dy * past }, { x: stone.dx, y: stone.dy });
    standsClear(c.fx, shape);
    // The stone's middle is inside the crest.
    expect(solidGap(shape, stone.x, stone.y, 0)).toBeLessThan(0);
    rise(c.fx, shape);
    const ended = beats(c.seen, 'end').length;
    watch(c.fx, 1, c.seen);
    expect(c.stones()).toEqual([]);
    expect(flying(c.seen, at + 1, 'circle')).toEqual([]);
    expect(beats(c.seen, 'end').slice(ended).map((b) => ({ tick: b.tick, pos: { x: b.pos.x, y: b.pos.y } }))).toEqual([{ tick: at + 1, pos: { x: stone.x, y: stone.y } }]);
    const hitsBefore = c.first ? hitsOn(c.fx, c.first) : 0;
    watch(c.fx, c.fx.ctx.ticks(m.solid) - 1, c.seen);
    for (const [t, list] of c.seen.shapes) if (t > at) for (const s of list) if (s.flight === true && s.shape.kind === 'circle') expect(ahead(c.fx, s.shape.x), `tick ${t}`).toBeLessThanOrEqual(ahead(c.fx, stone.x));
    expect(hitsOn(c.fx, c.behind)).toBe(0);
    // The stone that ended pays no return to the foe it had hit: every hit on it after is a new stone's, one
    // a stone where the foe stands before the crest, none where the crest stands before it.
    if (c.first) expect(hitsOn(c.fx, c.first) - hitsBefore).toBe(ahead(c.fx, c.first.pos.x) < ahead(c.fx, stone.x) ? (named(c.fx) ?? 0) - 1 : 0);
  }

  for (const struck of [false, true]) {
    const what = struck ? 'a stone that has hit a foe and flies to the next' : 'a stone that has hit nothing';

    it(`the case stands, ${what}: with no crest it flies on and hits the foe ahead`, () => {
      const c = cast(struck);
      expect(c.stones().length).toBe(1);
      expect(c.stones()[0]!.dy).toBe(0);
      expect(c.stones()[0]!.bounces).toBeGreaterThan(0);
      expect(bounceReach).toBeLessThan(half(side));
      const stone = toTheMiddle(c);
      expect(stone.taken).toEqual(struck ? [c.first!.id] : []);
      expect([stone.dx, stone.dy]).toEqual([c.fx.state.rider.facing, 0]);
      expect(ahead(c.fx, stone.x)).toBeLessThan(bounceReach - half(m.thick) - c.behind.radius);
      expect(hitsOn(c.fx, c.behind)).toBe(0);
      watch(c.fx, span(c.fx), c.seen);
      expect(hitsOn(c.fx, c.behind)).toBeGreaterThan(0);
    });

    for (const place of PLACES) {
      it(`${what}, ${place.name} when it rises: it is gone on that tick and says \`end\` at the very place it stood; no stone is shown past it and the foe behind the crest is never hit`, () => {
        const c = cast(struck);
        endsThere(c, toTheMiddle(c), place.past);
      });
    }
  }

  it('a stone that turned at a foe on the tick before, where no barrier stood, in the crest\'s far half when it rises: it ends where it stood as the others; a turn at a foe lets no leg go', () => {
    const c = cast(true);
    for (let i = span(c.fx); i > 0 && c.stones().length === 1 && c.stones()[0]!.taken.length === 0; i--) watch(c.fx, 1, c.seen);
    const stone: Flying = { ...c.stones()[0]!, taken: [...c.stones()[0]!.taken] };
    // The hit and the turn to the next foe were on the tick just played.
    expect(stone.taken).toEqual([c.first!.id]);
    expect(beats(c.seen, 'bounce').map((b) => b.tick)).toEqual([c.fx.state.clock.tick - 1]);
    endsThere(c, stone, PLACES[PLACES.length - 1]!.past);
  });
});
