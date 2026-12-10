// THE BAND OF A RING IS CLEAR (the lead's ruling of Dec 6, 2026, 12:49 AM MT, and his word of 12:53 AM on
// the seven picks; seen on the floors builder's sheet 47: crates, a barrel and a chest stood on the line of
// a ring and its stakes ran through them).
// The band is the wall's foot: from the ring's centre, from ring.r to ring.r and boss_arena_band_L
// (BALANCE-feel.md l.132, "a `0.40 L` outer stake/wall band on each side"). While a ring stands locked:
//  (a) a breakable prop whose foot lies in the band breaks as if struck (the event propBroken at its own
//      place, its original roll: BALANCE-build.md l.130, "boss arenas, relocation and save/resume never
//      reroll them"), and what it holds is laid at the nearest free place inside the ring;
//  (b) a pickup, or a chest not yet opened, in the band is moved to the nearest free place inside;
//  (c) the gems and the coins stay where they fell (ENEMIES-bosses.md l.70); the solids are not the field's
//      to move (the floors builder leaves the ring's pieces off their feet).
// "Inside" is where his body can stand: within ring.r less rider_body_radius_L of the centre, straight
// toward the middle, and on along that way past a solid (the field's own freePlaceAlong).
// One clause, one test. No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { solidGap } from '../../../src/sim/contract/index';
import type { BarrierAsk, BossFight, ChestSource, SimEvent, SolidShape, Vec } from '../../../src/sim/contract/index';
import { LINE, PICKUP, PROP, field } from '../../../src/sim/field/index';
import { fieldFixture, tick } from './helpers';
import type { FieldFixture } from './helpers';
import { TEST_LIMIT_MS } from '../rider/ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const TWO = 1 + 1;
const BAND = proseNumber('boss_arena_band_L');
const BODY = settingNumber('rider_body_radius_L');
const PROP_R = settingNumber('prop_small_radius_L');
const TOUCH = settingNumber('pickup_collect_radius_L');
/** The digits to which two places are one: far finer than any length of this file, wider than the rounding of a sum. */
const DIGITS = 9;
/** A hair: the root of the machine's own step of a number, for a distance that is a sum of rounded parts. */
const HAIR = Math.sqrt(Number.EPSILON);

/** The rings of the plan by their radii (ENEMIES-bosses.md l.80, l.82; ENEMIES-lords.md, the lord's). */
const RINGS = [
  { name: 'a boss\'s ring', r: settingNumber('boss_arena_radius_L') },
  { name: 'a lord\'s ring', r: settingNumber('lord_arena_radius_L') },
  { name: 'the Runner\'s ring', r: settingNumber('boss_arena_radius_runner_L') },
];

/** Eight ways round the ring: the four sides and the four between. */
const WAYS: Vec[] = [
  { x: 1, y: 0 }, { x: Math.SQRT1_2, y: Math.SQRT1_2 }, { x: 0, y: 1 }, { x: -Math.SQRT1_2, y: Math.SQRT1_2 },
  { x: -1, y: 0 }, { x: -Math.SQRT1_2, y: -Math.SQRT1_2 }, { x: 0, y: -1 }, { x: Math.SQRT1_2, y: -Math.SQRT1_2 },
];

const never = Number.MAX_SAFE_INTEGER;
const ask = (shape: SolidShape): BarrierAsk => ({ shape, until: never, owner: 'enemies' });

/** A field with a ring about the knight, locked or still in its warning. */
function ringed(r: number, locked = true): FieldFixture {
  const f = fieldFixture();
  const { x, y } = f.state.rider.pos;
  const fight: BossFight = {
    fight: 0, last: false, card: 'test-card', enemyId: -1, stage: locked ? 'fight' : 'warning', warningUntil: f.state.clock.tick,
    ring: { x, y, r, locked }, open: false, openUntil: 0, own: {},
  };
  f.state.boss = fight;
  return f;
}
const ringOf = (f: FieldFixture): { x: number; y: number; r: number } => f.state.boss!.ring!;
/** The place at a way and a distance from the ring's centre. */
const at = (f: FieldFixture, way: Vec, d: number): Vec => ({ x: ringOf(f).x + way.x * d, y: ringOf(f).y + way.y * d });
/** How far a place is from the ring's centre. */
const far = (f: FieldFixture, p: Vec): number => Math.sqrt((p.x - ringOf(f).x) * (p.x - ringOf(f).x) + (p.y - ringOf(f).y) * (p.y - ringOf(f).y));
/** How far a place lies off the line from the centre along a way. */
const off = (f: FieldFixture, way: Vec, p: Vec): number => Math.abs((p.x - ringOf(f).x) * way.y - (p.y - ringOf(f).y) * way.x);
/** The middle of the band. */
const inBand = (f: FieldFixture): number => ringOf(f).r + BAND / TWO;
/**
 * The nearest free place inside, by the ruling: straight toward the middle to where his body can stand, and
 * on along that way past a solid by the field's own function.
 */
const inside = (f: FieldFixture, way: Vec): Vec => field.freePlaceAlong(f.state, f.ctx, at(f, way, ringOf(f).r - BODY), 0, -way.x, -way.y);
/** The ways on which no solid of the level has the place inside: there the place is the straight one. */
function clearWays(f: FieldFixture): Vec[] {
  const ways = WAYS.filter((w) => {
    const straight = at(f, w, ringOf(f).r - BODY);
    const given = inside(f, w);
    return given.x === straight.x && given.y === straight.y;
  });
  if (ways.length < TWO + TWO) throw new Error(`fewer than ${TWO + TWO} of the eight ways are clear of the level's solids: the bed does not hold`);
  return ways;
}
/** The events of one kind sent so far, in order. */
const sent = <T extends SimEvent['type']>(f: FieldFixture, type: T): Extract<SimEvent, { type: T }>[] =>
  f.ctx.events.filter((e): e is Extract<SimEvent, { type: T }> => e.type === type);
const same = (a: Vec, b: Vec): void => {
  expect(a.x).toBeCloseTo(b.x, DIGITS);
  expect(a.y).toBeCloseTo(b.y, DIGITS);
};
const rolls = (f: FieldFixture): { propLoot: Record<string, string>; propItem: Record<string, string> } =>
  f.state.field.own as unknown as { propLoot: Record<string, string>; propItem: Record<string, string> };
const propAt = (f: FieldFixture, id: number, pos: Vec, kind: string): void => {
  f.state.field.props.push({ id, pos: { ...pos }, kind, hp: 0, radius: PROP_R });
};
const chestAt = (f: FieldFixture, id: number, pos: Vec, source: ChestSource, opened = false): void => {
  f.state.field.chests.push({ id, pos: { ...pos }, source, baseGold: f.ctx.data.numbers('chest_gold')[0]!, opened, touched: false });
};

for (const ring of RINGS) {
  describe(`the band of ${ring.name} is clear`, () => {
    it('(1) a breakable whose foot lies in the band breaks as if struck: propBroken at its own place, and its own roll, the gold and the item, laid at the nearest free place inside', () => {
      const f = ringed(ring.r);
      const way = clearWays(f)[0]!;
      const stood = at(f, way, inBand(f));
      propAt(f, 0, stood, PROP.standard);
      rolls(f).propLoot['0'] = LINE.pouch;
      rolls(f).propItem['0'] = PICKUP.horn;
      tick(f);
      expect(f.state.field.props).toEqual([]);
      expect(sent(f, 'propBroken').map((e) => e.pos)).toEqual([stood]);
      const place = at(f, way, ring.r - BODY);
      expect(f.state.field.coins.map((c) => ({ gold: c.gold, line: c.line }))).toEqual([{ gold: settingNumber('pouch'), line: LINE.breakable }]);
      same(f.state.field.coins[0]!.pos, place);
      expect(f.state.field.pickups.map((p) => ({ kind: p.kind, amount: p.amount }))).toEqual([{ kind: PICKUP.horn, amount: 0 }]);
      same(f.state.field.pickups[0]!.pos, place);
      // The roll is spent with the prop: nothing of it is kept.
      expect(rolls(f).propLoot).toEqual({});
      expect(rolls(f).propItem).toEqual({});
    });

    it('(2) a food breakable in the band breaks likewise and its food is laid inside', () => {
      const f = ringed(ring.r);
      const way = clearWays(f)[0]!;
      propAt(f, 0, at(f, way, inBand(f)), PROP.food);
      tick(f);
      expect(f.state.field.props).toEqual([]);
      expect(f.state.field.pickups.map((p) => ({ kind: p.kind, amount: p.amount }))).toEqual([{ kind: PICKUP.food, amount: settingNumber('food_heal') }]);
      same(f.state.field.pickups[0]!.pos, at(f, way, ring.r - BODY));
    });

    it('(3) the foot: one that reaches the band from the floor or from outside breaks; one whole on the floor and one whole outside the wall stand', () => {
      const f = ringed(ring.r);
      const ways = clearWays(f);
      const fromFloor = at(f, ways[0]!, ring.r - PROP_R / TWO);
      const fromOutside = at(f, ways[1]!, ring.r + BAND + PROP_R / TWO);
      const onFloor = at(f, ways[2]!, ring.r - PROP_R - BAND);
      const outside = at(f, ways[3]!, ring.r + BAND + PROP_R + BAND);
      [fromFloor, fromOutside, onFloor, outside].forEach((p, id) => {
        propAt(f, id, p, PROP.standard);
        rolls(f).propLoot[String(id)] = LINE.coin;
      });
      tick(f);
      expect(f.state.field.props.map((p) => ({ id: p.id, pos: p.pos }))).toEqual([{ id: TWO, pos: onFloor }, { id: TWO + 1, pos: outside }]);
      expect(sent(f, 'propBroken').map((e) => e.pos)).toEqual([fromFloor, fromOutside]);
      expect(f.state.field.coins).toHaveLength(TWO);
    });

    it('(4) a pickup of every kind in the band, on every way round, is moved to the nearest free place inside, and is the same pickup', () => {
      const f = ringed(ring.r);
      const kinds = Object.values(PICKUP);
      WAYS.forEach((way, i) => {
        f.state.field.pickups.push({ id: i, pos: at(f, way, inBand(f)), kind: kinds[i % kinds.length]!, amount: i });
      });
      tick(f);
      expect(f.state.field.pickups.map((p) => ({ id: p.id, kind: p.kind, amount: p.amount }))).toEqual(WAYS.map((_, i) => ({ id: i, kind: kinds[i % kinds.length]!, amount: i })));
      WAYS.forEach((way, i) => {
        const p = f.state.field.pickups[i]!.pos;
        same(p, inside(f, way));
        // On its own line to the middle, where his body can stand, and in no solid.
        expect(off(f, way, p)).toBeCloseTo(0, DIGITS);
        expect(far(f, p)).toBeLessThanOrEqual(ring.r - BODY + HAIR);
        for (const s of f.state.field.solids ?? []) if (s.clearedAt === undefined) expect(solidGap(s.shape, p.x, p.y, 0)).toBeGreaterThanOrEqual(0);
      });
      // A second tick moves none of them again.
      const places = f.state.field.pickups.map((p) => ({ ...p.pos }));
      tick(f);
      expect(f.state.field.pickups.map((p) => p.pos)).toEqual(places);
    });

    it('(5) a pickup on the floor and one outside the wall\'s outer reach are not moved', () => {
      const f = ringed(ring.r);
      const ways = clearWays(f);
      const onFloor = at(f, ways[0]!, ring.r - BAND);
      const outside = at(f, ways[1]!, ring.r + BAND + BAND);
      f.state.field.pickups.push({ id: 0, pos: { ...onFloor }, kind: PICKUP.keg, amount: 0 }, { id: 1, pos: { ...outside }, kind: PICKUP.phial, amount: 0 });
      tick(f);
      expect(f.state.field.pickups.map((p) => p.pos)).toEqual([onFloor, outside]);
    });

    it('(6) a chest not yet opened in the band is moved inside and is the same chest; an opened one, one on the floor and one outside stay', () => {
      const f = ringed(ring.r);
      const ways = clearWays(f);
      const opened = at(f, ways[1]!, inBand(f));
      const onFloor = at(f, ways[2]!, ring.r - BAND);
      const outside = at(f, ways[3]!, ring.r + BAND + BAND);
      chestAt(f, 0, at(f, ways[0]!, inBand(f)), 'elite');
      chestAt(f, 1, opened, 'boss', true);
      chestAt(f, TWO, onFloor, 'war');
      chestAt(f, TWO + 1, outside, 'elite');
      const was = f.state.field.chests.map((c) => ({ ...c, pos: { ...c.pos } }));
      tick(f);
      const now = f.state.field.chests;
      same(now[0]!.pos, at(f, ways[0]!, ring.r - BODY));
      expect({ ...now[0]!, pos: null }).toEqual({ ...was[0]!, pos: null });
      expect(now.slice(1)).toEqual(was.slice(1));
    });

    it('(7) the gems and the coins in the band stay where they fell', () => {
      const f = ringed(ring.r);
      const ways = clearWays(f);
      field.place(f.state, f.ctx, { kind: 'gem', pos: at(f, ways[0]!, inBand(f)), xp: settingNumber('xp_fodder') });
      field.place(f.state, f.ctx, { kind: 'coin', pos: at(f, ways[1]!, inBand(f)), gold: settingNumber('coin'), line: LINE.coin });
      const gems = f.state.field.gems.map((g) => ({ ...g.pos }));
      const coins = f.state.field.coins.map((c) => ({ ...c.pos }));
      tick(f);
      expect(f.state.field.gems.map((g) => g.pos)).toEqual(gems);
      expect(f.state.field.coins.map((c) => c.pos)).toEqual(coins);
    });

    it('(8) a ring still in its warning, and a field with no ring, move and break nothing', () => {
      for (const f of [ringed(ring.r, false), fieldFixture()]) {
        const centre = { ...f.state.rider.pos };
        const band = (way: Vec): Vec => ({ x: centre.x + way.x * (ring.r + BAND / TWO), y: centre.y + way.y * (ring.r + BAND / TWO) });
        propAt(f, 0, band(WAYS[0]!), PROP.standard);
        rolls(f).propLoot['0'] = LINE.coin;
        f.state.field.pickups.push({ id: 0, pos: band(WAYS[1]!), kind: PICKUP.keg, amount: 0 });
        chestAt(f, 0, band(WAYS[TWO]!), 'elite');
        tick(f);
        expect(f.state.field.props.map((p) => p.pos)).toEqual([band(WAYS[0]!)]);
        expect(f.state.field.pickups.map((p) => p.pos)).toEqual([band(WAYS[1]!)]);
        expect(f.state.field.chests.map((c) => c.pos)).toEqual([band(WAYS[TWO]!)]);
        expect(sent(f, 'propBroken')).toEqual([]);
      }
    });

    it('(9) where a solid has the place inside, the thing goes on along its way to the middle, past it, and lies in no solid', () => {
      const f = ringed(ring.r);
      const way = clearWays(f)[0]!;
      const shape: SolidShape = { kind: 'circle', x: at(f, way, ring.r - BODY).x, y: at(f, way, ring.r - BODY).y, r: PROP_R };
      field.raise(f.state, f.ctx, ask(shape));
      f.state.field.pickups.push({ id: 0, pos: at(f, way, inBand(f)), kind: PICKUP.keg, amount: 0 });
      tick(f);
      const p = f.state.field.pickups[0]!.pos;
      same(p, inside(f, way));
      expect(off(f, way, p)).toBeCloseTo(0, DIGITS);
      expect(far(f, p)).toBeLessThanOrEqual(ring.r - BODY - PROP_R + HAIR);
      expect(solidGap(shape, p.x, p.y, 0)).toBeGreaterThanOrEqual(0);
    });

    it('(10) it is held on every tick the ring stands locked: a pickup laid in the band after the lock is moved on the next tick', () => {
      const f = ringed(ring.r);
      const way = clearWays(f)[0]!;
      tick(f, TWO);
      f.state.field.pickups.push({ id: 0, pos: at(f, way, inBand(f)), kind: PICKUP.phial, amount: 0 });
      tick(f);
      same(f.state.field.pickups[0]!.pos, at(f, way, ring.r - BODY));
    });

    it('(11) a rim that moves carries its band: a pickup on the floor that the band comes over is moved inside the new rim', () => {
      const f = ringed(ring.r);
      const way = clearWays(f)[0]!;
      const lay = at(f, way, ring.r - BAND);
      f.state.field.pickups.push({ id: 0, pos: { ...lay }, kind: PICKUP.horn, amount: 0 });
      tick(f);
      expect(f.state.field.pickups[0]!.pos).toEqual(lay);
      // The rim comes in by a band and a half: the place lies in the middle of the new band.
      f.state.boss!.ring!.r = ring.r - BAND - BAND / TWO;
      tick(f);
      const p = f.state.field.pickups[0]!.pos;
      same(p, inside(f, way));
      expect(off(f, way, p)).toBeCloseTo(0, DIGITS);
      expect(far(f, p)).toBeLessThanOrEqual(ring.r - BAND - BAND / TWO - BODY + HAIR);
    });

    it('(12) he can take what was moved: the place is one his body can stand on inside the wall, and standing there he takes it', () => {
      const f = ringed(ring.r);
      const way = clearWays(f)[0]!;
      f.state.field.pickups.push({ id: 0, pos: at(f, way, inBand(f)), kind: PICKUP.phial, amount: 0 });
      tick(f);
      const p = f.state.field.pickups[0]!.pos;
      // His centre can stand at ring.r less his body, and the touch reaches at least his body.
      expect(far(f, p)).toBeLessThanOrEqual(ring.r - BODY + HAIR);
      expect(TOUCH).toBeGreaterThanOrEqual(BODY);
      f.state.rider.pos = { x: p.x, y: p.y };
      tick(f);
      expect(f.state.field.pickups).toEqual([]);
      expect(sent(f, 'pickupCollected').map((e) => e.kind)).toEqual([PICKUP.phial]);
    });
  });
}
