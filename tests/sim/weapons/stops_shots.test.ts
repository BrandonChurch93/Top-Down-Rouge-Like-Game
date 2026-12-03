// A barrier that stops shots (src/sim/contract/types.ts, Barrier.stopsShots; game-plan/ENEMIES-behaviours.md
// l.564, "Straight floor-level projectiles from either side, including the rider's arrows, terminate at the
// near edge ..., no bounce or penetration; area spells and explicitly airborne travel keep their card rules")
// and the helper's weapons: the Rime Glaive, the Rune Stones and The Wild Hunt's arrows end at its near edge;
// the Saint's Ray (an area) and a falcon's dive (airborne) never read it. Also The Wild Hunt's arrows as
// shapes in flight and the Storm Eagles' lightning as a shape for the scene (contract 3, W1). The Longbow's
// own case stands in contract3.test.ts.
// Every expected number is read from the data, from the slot or from what the weapons said.
import { afterAll, describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { solidCapsule, solidCircle } from '../../../src/sim/contract/index';
import type { BarrierAsk, Enemy, SimEvent, SolidShape, WeaponShape } from '../../../src/sim/contract/index';
import { contract3Events, TURN } from '../../../src/sim/weapons/frame';
import { weapons } from '../../../src/sim/weapons/index';
import { checkRows, fusionRow, rowSetting, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

// The weapons send weaponFired only when the contract's EVENT_TYPES names it (frame.ts, contract3Events).
// This file reads the beats as they will be sent, so it sets the switch for itself and puts it back, as
// contract3.test.ts does.
const AS_SHIPPED = contract3Events.on;
contract3Events.on = true;
afterAll(() => { contract3Events.on = AS_SHIPPED; });

type Fired = Extract<SimEvent, { type: 'weaponFired' }> & { tick: number };

/** What the weapons said, tick by tick: the beats, and the shapes that stand after each tick. */
interface Seen { fired: Fired[]; shapes: WeaponShape[][] }

/** Step 7 alone for `ticks` ticks, as helper.ts's `run`, with the beats and the shapes kept. */
function watch(fx: WeaponFixture, ticks: number): Seen {
  const seen: Seen = { fired: [], shapes: [] };
  for (let i = 0; i < ticks; i++) {
    fx.ctx.takeEvents();
    weapons.fire(fx.state, fx.ctx);
    const tick = fx.state.clock.tick;
    for (const e of fx.ctx.takeEvents()) if (e.type === 'weaponFired') seen.fired.push({ ...e, tick });
    seen.shapes.push(fx.state.shapes.map((s) => ({ ...s })));
    fx.state.clock.tick += 1;
  }
  return seen;
}

/** A span every weapon here starts an attack in and ends a shot in (asserted where it is leaned on). */
const span = (fx: WeaponFixture) => fx.ctx.ticks(settingNumber('w_snares_armed_s'));
const reach = settingNumber('aim_reach_nearest_L');
const body = settingNumber('rider_body_radius_L');
const half = (n: number) => n / 2;

/** A barrier for the whole span; `stopsShots` undefined leaves the flag off the ask. */
function raise(fx: WeaponFixture, shape: SolidShape, stopsShots: boolean | undefined): void {
  const ask: BarrierAsk = { shape, until: fx.state.clock.tick + span(fx), owner: 'enemies' };
  if (stopsShots !== undefined) ask.stopsShots = stopsShots;
  fx.modules.field.raise!(fx.state, fx.ctx, ask);
}

const count = (seen: Seen, beat: Fired['beat']) => seen.fired.filter((b) => b.beat === beat).length;
const hitsOn = (fx: WeaponFixture, e: Enemy) => fx.hits.filter((h) => h.enemyId === e.id && h.kind !== 'status').length;
const named = (fx: WeaponFixture) => fx.slot.own['named'] as number;
const open = (fx: WeaponFixture, key: string) => (fx.slot.own[key] as unknown[]).length;
/** How far ahead of the knight a shape's leading place stands. */
function ahead(fx: WeaponFixture, s: WeaponShape): number {
  const at = fx.state.rider.pos;
  if (s.shape.kind === 'capsule') return (s.shape.x1 - at.x) * fx.state.rider.facing;
  if (s.shape.kind === 'circle') return (s.shape.x - at.x) * fx.state.rider.facing;
  throw new Error(`a shot's shape is a circle or a capsule, not ${s.shape.kind}`);
}
const farthest = (fx: WeaponFixture, seen: Seen) => Math.max(...seen.shapes.flat().filter((s) => s.flight === true).map((s) => ahead(fx, s)));

describe('rime_glaive: a barrier that stops shots ends the glaive at its near edge', () => {
  /** A foe before the barrier, a round barrier of the knight's own width on the throw, a foe behind it. */
  function thrown(r: CheckRow, stopsShots: boolean | undefined) {
    const fx = weaponFixture('rime_glaive', r.rank, r.form);
    const facing = fx.state.rider.facing;
    const out = rowSetting('w_glaive_throw_L', r);
    const quarter = half(half(out));
    const near = still(fx, quarter * facing, 0);
    const far = still(fx, (out - quarter) * facing, 0);
    const radius = settingNumber('w_glaive_radius_L');
    // The glaive at the barrier's near edge has passed the near foe and does not reach the far one.
    expect(quarter).toBeGreaterThan(body + radius);
    raise(fx, solidCircle(fx.state.rider.pos.x + half(out) * facing, fx.state.rider.pos.y, body), stopsShots);
    const seen = watch(fx, span(fx));
    return {
      fx, seen, out, edge: half(out) - body - radius,
      facts: { near: hitsOn(fx, near), far: hitsOn(fx, far), farthest: farthest(fx, seen), thrown: named(fx), caught: count(seen, 'catch'), ended: count(seen, 'end') },
    };
  }

  for (const r of [checkRows('rime_glaive')[0]!, checkRows('rime_glaive').at(-1)!]) {
    it(`${r.label}: the foe before it is hit, the foe behind it never; the glaive is gone at the edge, says \`end\` there and is not caught`, () => {
      const { fx, seen, edge, facts } = thrown(r, true);
      const facing = fx.state.rider.facing;
      expect(facts.thrown).toBeGreaterThan(0);
      expect(facts.near).toBeGreaterThan(0);
      expect(facts.far).toBe(0);
      expect(facts.farthest).toBeLessThanOrEqual(edge);
      // Every glaive thrown is caught, ended by the barrier or still in flight; the ones thrown at the foe ended.
      expect(facts.ended).toBeGreaterThan(0);
      expect(facts.caught + facts.ended + open(fx, 'glaives')).toBe(facts.thrown);
      for (const b of seen.fired.filter((x) => x.beat === 'end')) {
        expect((b.pos.x - fx.state.rider.pos.x) * facing).toBeCloseTo(edge);
        expect(b.pos.y).toBeCloseTo(fx.state.rider.pos.y);
      }
      // `last` is true on the `end` after which no glaive of the weapon flies (the shapes that stand after the tick).
      const first = fx.state.clock.tick - seen.shapes.length;
      for (const b of seen.fired.filter((x) => x.beat === 'end')) expect(b.last).toBe(seen.shapes[b.tick - first]!.length === 0);
      // The row's own glaives: the one at the foe ends at the barrier; only the evolved row's second, thrown the other way, comes home.
      const own = rowSetting('w_glaive_count', r);
      expect(facts.caught > 0).toBe(own > 1);
    });

    it(`${r.label}: a barrier that does not stop shots, by its flag or by having none, changes nothing: out and back through it, and caught`, () => {
      const stopped = thrown(r, true).facts;
      const open = thrown(r, false);
      expect(open.facts).toEqual(thrown(r, undefined).facts);
      expect(open.facts.ended).toBe(0);
      expect(open.facts.caught).toBeGreaterThan(0);
      expect(open.facts.far).toBeGreaterThan(0);
      expect(open.facts.farthest).toBeGreaterThan(half(open.out) + body);
      // The near foe is passed on both legs of a glaive that comes home, on one leg of a glaive the barrier ends.
      expect(open.facts.near).toBeGreaterThan(stopped.near);
    });
  }
});

describe('rune_stones: a barrier that stops shots ends a stone at its near edge', () => {
  const bounceReach = settingNumber('w_runestones_bounce_reach_L');
  const side = settingNumber('w_runestones_box_L');
  const radius = settingNumber('w_runestones_radius_L');
  /**
   * A foe before a wall across the facing, a foe behind it within a bounce's reach of the first. The wall is
   * twice the box's side long, so that no stone flies round a tip of it inside the box.
   */
  function cast(r: CheckRow, stopsShots: boolean | undefined) {
    const fx = weaponFixture('rune_stones', r.rank, r.form);
    const facing = fx.state.rider.facing;
    const wall = bounceReach;
    const near = still(fx, half(wall) * facing, 0);
    const far = still(fx, (wall + half(half(wall))) * facing, 0);
    // The far foe stands behind the wall's far face, clear of a stone that ends at the near one, and inside the box.
    expect(half(half(wall))).toBeGreaterThan(body + radius);
    expect(wall + half(half(wall))).toBeLessThan(half(side));
    raise(fx, solidCapsule(fx.state.rider.pos.x + wall * facing, fx.state.rider.pos.y, side + side, body + body, TURN / 4), stopsShots);
    const seen = watch(fx, span(fx));
    return {
      fx, seen, wall,
      facts: { near: hitsOn(fx, near), far: hitsOn(fx, far), farthest: farthest(fx, seen), thrown: named(fx), ended: count(seen, 'end'), flying: open(fx, 'stones') },
    };
  }

  for (const r of [checkRows('rune_stones')[0]!, checkRows('rune_stones').at(-1)!]) {
    it(`${r.label}: the foe before it is hit, the foe behind it never, though a stone turns to it; no stone is shown past the near edge`, () => {
      const { fx, seen, wall, facts } = cast(r, true);
      const facing = fx.state.rider.facing;
      expect(facts.thrown).toBeGreaterThan(0);
      expect(facts.near).toBeGreaterThan(0);
      expect(facts.far).toBe(0);
      expect(facts.farthest).toBeLessThanOrEqual(wall - body - radius);
      // Every stone thrown says `end` or is still on the field; one that ended at the wall says it at the near edge.
      expect(facts.ended + facts.flying).toBe(facts.thrown);
      const atEdge = seen.fired.filter((b) => b.beat === 'end' && Math.abs((b.pos.x - fx.state.rider.pos.x) * facing - (wall - body - radius)) < radius);
      expect(atEdge.length).toBeGreaterThan(0);
      // No `end` and no `bounce` is said past the near edge.
      for (const b of seen.fired) expect((b.pos.x - fx.state.rider.pos.x) * facing).toBeLessThanOrEqual(wall - body);
    });

    it(`${r.label}: a barrier that does not stop shots, by its flag or by having none, changes nothing: the stone turns to the foe behind it and hits it`, () => {
      const open = cast(r, false);
      expect(open.facts).toEqual(cast(r, undefined).facts);
      expect(open.facts.far).toBeGreaterThan(0);
      // A stone is shown past the wall's near face: it flies on through the wall (it hits the foe behind it at once after).
      expect(open.facts.farthest).toBeGreaterThan(open.wall - body);
      expect(open.facts.ended + open.facts.flying).toBe(open.facts.thrown);
    });
  }
});

describe('the_wild_hunt: the arrows are shots in flight for the scene, and a barrier that stops shots ends them', () => {
  const r = fusionRow('the_wild_hunt');
  const range = settingNumber('w_longbow_range_L');
  const strongest = settingNumber('aim_reach_strongest_L');
  const quarter = half(half(reach));
  /**
   * A foe before the barrier, which the falcons dive at and the arrows home on; a round barrier of the
   * knight's own width on the arrows' way; a foe behind it, past the falcons' reach and inside the arrows'
   * range, so that every hit on it is an arrow's.
   */
  function volley(stopsShots: boolean | undefined) {
    const fx = weaponFixture('the_wild_hunt', r.rank, r.form);
    const facing = fx.state.rider.facing;
    const beyond = half(strongest + range);
    expect(beyond).toBeGreaterThan(Math.max(strongest, reach));
    expect(beyond).toBeLessThan(range);
    expect(quarter).toBeGreaterThan(body + settingNumber('w_longbow_arrow_radius_L'));
    const near = still(fx, quarter * facing, 0);
    const far = still(fx, beyond * facing, 0);
    raise(fx, solidCircle(fx.state.rider.pos.x + half(reach) * facing, fx.state.rider.pos.y, body), stopsShots);
    const seen = watch(fx, span(fx));
    const arrows = seen.shapes.map((list) => list.filter((s) => s.shape.kind === 'capsule'));
    return {
      fx, seen, arrows,
      facts: {
        near: hitsOn(fx, near), far: hitsOn(fx, far), loosed: named(fx), volleys: fx.slot.own['attackNo'] as number,
        farthest: Math.max(...arrows.flat().map((s) => ahead(fx, s))),
      },
    };
  }

  it('every arrow loosed is one shape in flight under the fusion\'s id, a capsule from where it was to where it is, tick after tick', () => {
    const { fx, arrows, facts } = volley(undefined);
    expect(facts.volleys).toBeGreaterThan(0);
    // Every volley looses the row's arrows; the last one counted may still be in its wind-up.
    const each = settingNumber('f_wildhunt_arrows');
    expect(facts.loosed % each).toBe(0);
    expect(facts.loosed).toBeGreaterThanOrEqual((facts.volleys - 1) * each);
    expect(facts.loosed).toBeLessThanOrEqual(facts.volleys * each);
    // One id an arrow, for its whole flight.
    expect(new Set(arrows.flat().map((s) => s.id)).size).toBe(facts.loosed);
    const first = fx.state.clock.tick - arrows.length;
    const before = new Map<number, WeaponShape>();
    for (const [i, list] of arrows.entries()) {
      for (const s of list) {
        if (s.shape.kind !== 'capsule') throw new Error('an arrow is a capsule');
        expect(s.flight).toBe(true);
        expect(s.phase).toBe('live');
        expect(s.weapon).toBe('the_wild_hunt');
        expect(s.form).toBe('fusion');
        expect(s.slot).toBe(fx.state.build.weapons.indexOf(fx.slot));
        expect(s.shape.r).toBe(settingNumber('w_longbow_arrow_radius_L'));
        expect(s.until).toBe(first + i);
        const was = before.get(s.id);
        if (was === undefined) {
          // Its first stretch leaves the knight on the tick it is loosed.
          expect(s.from).toBe(first + i);
          expect({ x: s.shape.x0, y: s.shape.y0 }).toEqual(fx.state.rider.pos);
        } else {
          if (was.shape.kind !== 'capsule') throw new Error('an arrow is a capsule');
          expect(s.from).toBe(was.from);
          expect(was.until).toBe(first + i - 1);
          expect({ x: s.shape.x0, y: s.shape.y0 }).toEqual({ x: was.shape.x1, y: was.shape.y1 });
        }
        before.set(s.id, s);
      }
    }
  });

  it('an arrow ends at the near edge of a barrier that stops shots: the foe before it is hit, the foe behind it never', () => {
    const stopped = volley(true).facts;
    expect(stopped.volleys).toBeGreaterThan(0);
    expect(stopped.near).toBeGreaterThan(0);
    expect(stopped.far).toBe(0);
    expect(stopped.farthest).toBeLessThan(half(reach) - body);
    // A barrier that does not stop shots, by its flag or by having none, changes nothing of the arrows' way.
    const open = volley(false).facts;
    expect(open).toEqual(volley(undefined).facts);
    expect(open.far).toBeGreaterThan(0);
    expect(open.near).toBe(stopped.near);
    expect(open.farthest).toBeGreaterThan(half(reach) + body);
  });
});

describe('storm_falcons: the Storm Eagles\' lightning is a shape for the scene', () => {
  for (const r of [checkRows('storm_falcons')[0]!, checkRows('storm_falcons').at(-1)!]) {
    it(`${r.label}: ${r.form === 'evolved' ? 'one circle of the lightning\'s radius at every `land`, on that tick alone' : 'no lightning, so no such circle'}`, () => {
      const fx = weaponFixture('storm_falcons', r.rank, r.form);
      still(fx, half(reach) * fx.state.rider.facing, 0);
      const seen = watch(fx, span(fx));
      const lands = seen.fired.filter((b) => b.beat === 'land');
      expect(lands.length).toBeGreaterThan(0);
      const wide = settingNumber('w_falcons_bolt_radius_L_evolved');
      expect(wide).toBeGreaterThan(rowSetting('w_falcons_strike_radius_L', r));
      const first = fx.state.clock.tick - seen.shapes.length;
      const bolts = seen.shapes.flatMap((list, i) => list.filter((s) => s.shape.kind === 'circle' && s.shape.r === wide).map((s) => ({ s, tick: first + i })));
      if (r.form !== 'evolved') {
        expect(bolts).toEqual([]);
        return;
      }
      // One for each landing, where it lands, there for its own tick and no other; never a tell, never in flight.
      expect(bolts.map((b) => [b.tick, b.s.shape.kind === 'circle' ? { x: b.s.shape.x, y: b.s.shape.y } : null])).toEqual(lands.map((b) => [b.tick, b.pos]));
      expect(new Set(bolts.map((b) => b.s.id)).size).toBe(bolts.length);
      for (const b of bolts) {
        expect([b.s.from, b.s.until]).toEqual([b.tick, b.tick]);
        expect(b.s.phase).toBe('live');
        expect(b.s.flight).toBeUndefined();
      }
    });
  }
});

describe('what is no straight floor-level shot reads no barrier (l.564, "area spells and explicitly airborne travel keep their card rules")', () => {
  /** A foe behind a wall across the facing, inside the weapon's reach; everything the weapon did to it. */
  function behind(id: string, r: CheckRow, stopsShots: boolean | undefined) {
    const fx = weaponFixture(id, r.rank, r.form);
    const facing = fx.state.rider.facing;
    const far = still(fx, half(reach) * facing, 0);
    raise(fx, solidCapsule(fx.state.rider.pos.x + half(half(reach)) * facing, fx.state.rider.pos.y, reach + reach, body + body, TURN / 4), stopsShots);
    const seen = watch(fx, span(fx));
    return { hits: fx.hits.filter((h) => h.enemyId === far.id && h.kind !== 'status').map((h) => [h.tick, h.amount]), fired: seen.fired, shapes: seen.shapes };
  }

  for (const id of ['saints_ray', 'storm_falcons']) {
    for (const r of [checkRows(id)[0]!, checkRows(id).at(-1)!]) {
      it(`${id}, ${r.label}: the foe behind a barrier that stops shots is hit as with no such barrier, and the beats and shapes are the same`, () => {
        const stopped = behind(id, r, true);
        expect(stopped.hits.length).toBeGreaterThan(0);
        expect(stopped).toEqual(behind(id, r, undefined));
      });
    }
  }

  it('the_wild_hunt: a falcon\'s dive strikes the foe behind a barrier that stops shots; the arrows at it end at the barrier', () => {
    const r = fusionRow('the_wild_hunt');
    const stopped = behind('the_wild_hunt', r, true);
    const plain = behind('the_wild_hunt', r, undefined);
    // The dives: one `land` a strike, the same with and without the barrier.
    const lands = (x: typeof stopped) => x.fired.filter((b) => b.beat === 'land').map((b) => [b.tick, b.pos]);
    expect(lands(stopped).length).toBeGreaterThan(0);
    expect(lands(stopped)).toEqual(lands(plain));
    // The hits behind the barrier are then the dives' alone: fewer than with the arrows, and one on each tick a dive lands.
    expect(stopped.hits.length).toBeLessThan(plain.hits.length);
    expect(stopped.hits.map((h) => h[0])).toEqual(lands(stopped).map((l) => l[0]));
  });
});
