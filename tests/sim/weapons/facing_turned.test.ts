// GAME-PLAN-systems.md l.92: "Facing is the last direction ridden; he keeps it while standing still. Forward
// weapons use it. Each run starts facing right". The hand-in of the aim proof (the lead's order of Dec 5,
// 2026, 10:01 PM MT; Brandon's words of 9:31 PM MT: "I have no way to know where my attack is coming from").
// THE RULE HELD HERE, for every weapon whose Aim is Facing (the table of GAME-PLAN-systems.md from l.144; the
// fusions) and everything laid by the facing (BALANCE-weapons.md l.120 to l.139): THE WEAPON IS THE SAME WEAPON,
// TURNED. The knight stands on a field of still bodies and has last ridden to the right (a run's start); beside
// it the same knight on the same field, both turned by one angle: the direction he last rode and every body's
// place round him. Every shape the weapon lists on every tick is the first field's, turned by that angle, and
// every body takes the same hits on the same ticks. So "angles are measured from the facing, positive to the
// knight's left" (l.120) holds on any facing: the left of the facing is the left of the turned field.
// The plan's own lines, each by its weapon below: the Greatsword's cuts (l.124), the Lance's lane (l.125), the
// Flail's start (l.126), the Hatchets' fan (l.129), the Horn's cone (l.131), the Snares behind him and round
// him (l.134), the Rune Stones (l.136), the Falcons' circle (l.137), the Ray's start (l.139), the Hellfire
// plus, the Cathedral's first beam, the Charge's lanes, the Comet Flail, the Frost line's breath.
// No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber, settings } from '../../../src/data/index';
import type { AnyShape, Vec } from '../../../src/sim/contract/index';
import { checkRows, forward, fusionRow, ridden, run, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: none
// stands on vitest's own). No number of the game. The bed is weaponFixture's: the view of 1 by name (BED_VIEW,
// helper.ts); the field is laid inside that view on any turn, so no test here is about the view.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

/** What the rounding may leave, of a length in L or an angle: a bound of the arithmetic, no number of the game. */
const ROUND = 1e-9;
const TURN = 2 * Math.PI;

/**
 * The field's own counts (no number of the game). The bodies stand on a winding line round the knight, each a
 * step farther out than the last and a spoke farther round, so that no two are as near as each other (an aim
 * at the nearest has no tie for the rounding of a turn to break); and on a lane ahead of him and behind him,
 * a hair off his line, so that a narrow lane and a thing laid behind him have bodies to hit.
 */
const BODIES = 48;
const SPOKES = 12;
/** A share of a spoke's step the winding line stands off the field's width by: no body stands on a line a cut ends on. */
const OFF = (Math.sqrt(5) - 1) / 2;
/** The lane's hair off his line, as a share of a turn. */
const HAIR = 1 / (SPOKES * SPOKES * SPOKES);

/** The weapons that take the facing, and the fusions: each with the line of the plan it holds here. */
const WEAPONS: { id: string; fusion?: true; grid?: true; holds: string }[] = [
  { id: 'greatsword', holds: 'WPN l.124: cut 1 from (arc minus 10) deg left of facing; the third cut starts on the facing' },
  { id: 'knight_lance', holds: 'WPN l.125: a straight lane on the facing' },
  { id: 'spiked_flail', holds: 'WPN l.126: the ball starts on the facing' },
  { id: 'cinder_hatchets', holds: 'WPN l.129: the fan centred on the facing' },
  { id: 'frost_horn', holds: 'WPN l.131: the cone opens on the facing' },
  { id: 'iron_snares', holds: 'WPN l.134: a line straight behind the knight; evolved, at 45, 135, 225 and 315 deg from the facing' },
  { id: 'rune_stones', holds: 'WPN l.136: stones leave on the facing' },
  { id: 'storm_falcons', holds: 'WPN l.137: the circle, counted from the facing' },
  { id: 'saints_ray', holds: 'WPN l.139: the beam appears on the facing' },
  { id: 'cathedral_of_dawn', fusion: true, holds: 'the first beam on the facing' },
  { id: 'unbroken_charge', fusion: true, holds: 'the lanes on the facing' },
  { id: 'stormward_snares', fusion: true, holds: 'WPN l.1018, l.1106: three snares in a line behind the knight' },
  { id: 'comet_flail', fusion: true, grid: true, holds: 'the chain starts on the facing' },
  { id: 'the_wild_hunt', fusion: true, holds: 'the circle, counted from the facing' },
];

/** The directions ridden, each of length 1, as the rider keeps one (the steering over its own length). */
const unit = (x: number, y: number): Vec => ({ x: x / Math.hypot(x, y), y: y / Math.hypot(x, y) });
const QUARTERS: { name: string; d: Vec }[] = [
  { name: 'to the left', d: unit(-1, 0) },
  { name: 'along the height, one way', d: unit(0, 1) },
  { name: 'along the height, the other way', d: unit(0, -1) },
];
const ASLANT: { name: string; d: Vec }[] = [
  { name: 'aslant', d: unit(1, 1) },
  { name: 'aslant, the other way', d: unit(-1, -1) },
];

/** The longest cooldown the data holds for a weapon, in seconds: a field is watched for two of them. */
const longest = Math.max(...Object.entries(settings).filter(([k, v]) => /^w_[a-z]+_cooldown_s/.test(k) && typeof v.value === 'number').map(([, v]) => v.value as number));

/** A point turned by the angle that takes the field's width onto `d`; and turned back. */
const turned = (p: Vec, d: Vec): Vec => ({ x: p.x * d.x - p.y * d.y, y: p.x * d.y + p.y * d.x });
const back = (p: Vec, d: Vec): Vec => ({ x: p.x * d.x + p.y * d.y, y: -p.x * d.y + p.y * d.x });

/** A shape turned back by the direction's angle: every point of it, and the way a sector points. */
function shapeBack(s: AnyShape, d: Vec): AnyShape {
  if (s.kind === 'circle' || s.kind === 'ring') return { ...s, ...back(s, d) };
  if (s.kind === 'sector') return { ...s, ...back(s, d), dir: s.dir - Math.atan2(d.y, d.x) };
  if (s.kind === 'capsule') {
    const a = back({ x: s.x0, y: s.y0 }, d);
    const b = back({ x: s.x1, y: s.y1 }, d);
    return { ...s, x0: a.x, y0: a.y, x1: b.x, y1: b.y };
  }
  const h = back({ x: s.hx, y: s.hy }, d);
  return { ...s, ...back(s, d), hx: h.x, hy: h.y };
}

/** Two shapes are one: the same kind, every length within the rounding, a sector's way within it round the circle. */
function same(a: AnyShape, b: AnyShape): boolean {
  if (a.kind !== b.kind) return false;
  const an = a as unknown as Record<string, number | string>;
  const bn = b as unknown as Record<string, number | string>;
  return Object.keys(an).every((k) => {
    if (k === 'kind') return true;
    const x = an[k] as number;
    const y = bn[k] as number;
    if (k === 'dir') return Math.abs(Math.sin((x - y) / (1 + 1))) < ROUND;
    return Math.abs(x - y) < ROUND * Math.max(1, Math.abs(x), Math.abs(y));
  });
}

interface Seen {
  /** Every shape of the weapon on every tick, turned back onto the first field: its tick, its span and phase, the shape. */
  shapes: { tick: number; from: number; until: number; phase: string; shape: AnyShape }[];
  /** Every hit: its tick, the body's place in the field's order, the amount. */
  hits: [number, number, number][];
}

/**
 * The field watched for two of the longest cooldowns, the knight having last ridden along `d` (null: a run's
 * start). `one`: no field is turned; one body stands where it stands, and every shape is read from the middle
 * of the tick's shapes (the Hellfire's spot, which no facing moves) and turned back round it. `on`: one body,
 * on the knight himself (a weapon aimed at the nearest has no way to it but the facing).
 */
function watch(id: string, r: CheckRow, d: Vec | null, field: 'turned' | 'one' | 'on' = 'turned', lay?: (fx: WeaponFixture) => void): Seen {
  const one = field === 'one';
  const fx = weaponFixture(id, r.rank, r.form);
  // A run's start: the way the state itself starts with (makeState lays the contract's word to the right).
  const way = d ?? forward(fx);
  if (d !== null) ridden(fx, d.x, d.y);
  lay?.(fx);
  const knight = { ...fx.state.rider.pos };
  // Every body stands inside the shown view on any turn (the aim's own rule reads the view: frame.ts, aimable).
  const reach = Math.min(settingNumber('aim_reach_nearest_L'), fx.state.view.w / 2, fx.state.view.h / 2);
  const ids: number[] = [];
  const put = (angle: number, far: number): void => {
    const at = one ? { x: Math.cos(angle) * far, y: Math.sin(angle) * far } : turned({ x: Math.cos(angle) * far, y: Math.sin(angle) * far }, way);
    ids.push(still(fx, at.x, at.y).id);
  };
  if (one) put((OFF * TURN) / SPOKES, reach * OFF);
  else if (field === 'on') put(0, 0);
  else {
    for (let i = 0; i < BODIES; i++) put(((i + OFF) * TURN) / SPOKES, (reach * (i + 1)) / BODIES);
    for (let i = 0; i < BODIES; i++) put((i % 2) * (TURN / 2) + HAIR * TURN, (reach * (i + OFF)) / BODIES);
  }
  const out: Seen = { shapes: [], hits: [] };
  const ticks = fx.ctx.ticks(longest) * (1 + 1);
  for (let i = 0; i < ticks; i++) {
    run(fx, 1);
    const list = fx.state.shapes;
    const round = one ? middle(list.map((s) => s.shape)) : knight;
    for (const s of list) out.shapes.push({ tick: fx.state.clock.tick, from: s.from, until: s.until, phase: s.phase, shape: shapeBack(moved(s.shape, round), way) });
  }
  out.hits = fx.hits.map((h) => [h.tick, ids.indexOf(h.enemyId), h.amount] as [number, number, number]).sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
  return out;
}

/** The middle of a tick's circles (the bed of the Hellfire: its blasts are circles). */
function middle(list: AnyShape[]): Vec {
  const at = list.flatMap((s) => (s.kind === 'circle' ? [{ x: s.x, y: s.y }] : []));
  return { x: at.reduce((sum, p) => sum + p.x, 0) / Math.max(1, at.length), y: at.reduce((sum, p) => sum + p.y, 0) / Math.max(1, at.length) };
}

/** A shape read from a place: every point of it less that place. */
function moved(s: AnyShape, from: Vec): AnyShape {
  if (s.kind === 'capsule') return { ...s, x0: s.x0 - from.x, y0: s.y0 - from.y, x1: s.x1 - from.x, y1: s.y1 - from.y };
  return { ...s, x: s.x - from.x, y: s.y - from.y };
}

/** The turned field shows what the first field shows: shape for shape, hit for hit. */
function expectSame(seen: Seen, first: Seen): void {
  expect(first.shapes.length).toBeGreaterThan(0);
  expect(first.hits.length).toBeGreaterThan(0);
  expect(seen.shapes.length).toBe(first.shapes.length);
  const off = seen.shapes.findIndex((s, i) => {
    const f = first.shapes[i]!;
    return s.tick !== f.tick || s.from !== f.from || s.until !== f.until || s.phase !== f.phase || !same(s.shape, f.shape);
  });
  expect(off === -1 ? 'the same' : JSON.stringify({ at: off, seen: seen.shapes[off], first: first.shapes[off] })).toBe('the same');
  expect(seen.hits.map((h) => [h[0], h[1]])).toEqual(first.hits.map((h) => [h[0], h[1]]));
  seen.hits.forEach((h, i) => expect(Math.abs(h[2] - first.hits[i]![2])).toBeLessThan(ROUND * Math.max(1, first.hits[i]![2])));
}

describe('a weapon that takes the facing is the same weapon on any direction last ridden, turned with it', () => {
  it('the direction of a run\'s start is to the right, and the field of a start is the field ridden to the right', () => {
    const r = checkRows(WEAPONS[0]!.id)[0]!;
    expectSame(watch(WEAPONS[0]!.id, r, unit(1, 0)), watch(WEAPONS[0]!.id, r, null));
  });

  // THE ONE DOOR (frame.ts, wayForward; kit/addenda/036): the way forward is the contract's word rider.dir, or
  // the told side, level, while rider.faceTold stands. Each on the first weapon of the list, at its first rank.
  it('the side his PICTURE shows turns no weapon: the picture laid to the left, the direction not ridden, the field is the start\'s', () => {
    const r = checkRows(WEAPONS[0]!.id)[0]!;
    const first = watch(WEAPONS[0]!.id, r, null);
    expectSame(watch(WEAPONS[0]!.id, r, null, 'turned', (fx) => { fx.state.rider.facing = -fx.state.rider.facing as 1 | -1; }), first);
  });
  it('the rider module\'s own pair turns no weapon: the pair laid along the height, the word not, the field is the start\'s', () => {
    const r = checkRows(WEAPONS[0]!.id)[0]!;
    const up = QUARTERS[1]!.d;
    const first = watch(WEAPONS[0]!.id, r, null);
    expectSame(watch(WEAPONS[0]!.id, r, null, 'turned', (fx) => { fx.state.rider.own['dirX'] = up.x; fx.state.rider.own['dirY'] = up.y; }), first);
  });
  it('a told side stands over the direction ridden, level (SYS l.93, rider.faceTold): ridden along the height and told the left, the field is the start\'s turned to the left', () => {
    const r = checkRows(WEAPONS[0]!.id)[0]!;
    const left = QUARTERS[0]!.d;
    const up = QUARTERS[1]!.d;
    const first = watch(WEAPONS[0]!.id, r, null);
    expectSame(watch(WEAPONS[0]!.id, r, left, 'turned', (fx) => { ridden(fx, up.x, up.y); fx.state.rider.faceTold = Math.sign(left.x) as 1 | -1; }), first);
  });
  it('a told DIRECTION stands over the told side and the direction ridden (SYS l.93; the contract\'s wayForward, rider.faceToldDir): ridden along the height, told aslant, the field is the start\'s turned aslant', () => {
    const r = checkRows(WEAPONS[0]!.id)[0]!;
    const told = ASLANT[0]!.d;
    const up = QUARTERS[1]!.d;
    const first = watch(WEAPONS[0]!.id, r, null);
    expectSame(watch(WEAPONS[0]!.id, r, told, 'turned', (fx) => {
      ridden(fx, up.x, up.y);
      fx.state.rider.faceTold = Math.sign(told.x) as 1 | -1;
      fx.state.rider.faceToldDir = { x: told.x, y: told.y };
    }), first);
  });

  for (const w of WEAPONS) {
    const rows = w.fusion ? [fusionRow(w.id)] : [checkRows(w.id)[0]!, checkRows(w.id).at(-1)!];
    // A weapon that also aims by the field's own grid (frame.ts, densestSpot: the Comet Flail's hurled fireball)
    // is held on the quarter turns, which lay the grid on itself; aslant its chain is the Flail's, held there.
    const ways = w.grid ? QUARTERS : [...QUARTERS, ...ASLANT];
    for (const r of rows) {
      for (const way of ways) {
        it(`${w.id}, ${r.label}, ridden ${way.name}: every shape and every hit is the start's, turned (${w.holds})`, () => {
          expectSame(watch(w.id, r, way.d), watch(w.id, r, null));
        });
      }
    }
  }

  // The Hellfire Barrage (fireball.ts: "four w_fireball_child_offset_L from it in a plus turned to the facing").
  // Its spot is aimed by the field (the densest group), so no field is turned: one body, one spot, and the plus
  // round the spot is the start's plus, turned. A quarter turn lays a plus on itself; aslant it does not.
  for (const way of [...QUARTERS, ...ASLANT]) {
    it(`fireball, Evolved, ridden ${way.name}: the plus round the spot is the start's plus, turned to the facing`, () => {
      const r = checkRows('fireball').at(-1)!;
      const first = watch('fireball', r, null, 'one');
      expectSame(watch('fireball', r, way.d, 'one'), first);
      // The plus is a plus: on some tick more than one blast stands off the spot.
      expect(first.shapes.filter((s) => s.shape.kind === 'circle' && Math.hypot(s.shape.x, s.shape.y) > ROUND).length).toBeGreaterThan(0);
    });
  }
  // longbow.ts: "A foe on the knight himself: the arrow leaves on the facing." The Longbow aims at the nearest,
  // so the facing is its way only there; the facing is the direction last ridden there as everywhere.
  for (const way of [...QUARTERS, ...ASLANT]) {
    it(`longbow, Rank 1, a foe on the knight himself, ridden ${way.name}: the arrow leaves on the facing, the start's arrow turned`, () => {
      const r = checkRows('longbow')[0]!;
      expectSame(watch('longbow', r, way.d, 'on'), watch('longbow', r, null, 'on'));
    });
  }

  it('fireball, Evolved, ridden aslant: the plus is NOT the start\'s plus where it lies (the turn is seen)', () => {
    const r = checkRows('fireball').at(-1)!;
    const at = (seen: Seen): number[] => seen.shapes.flatMap((s) => (s.shape.kind === 'circle' ? [s.shape.x, s.shape.y] : []));
    // Read with no turn back (a way to the right turns nothing): the same run laid on the first is another plus.
    const aslant = watch('fireball', r, ASLANT[0]!.d, 'one');
    const first = watch('fireball', r, null, 'one');
    const there = at({ shapes: aslant.shapes.map((s) => ({ ...s, shape: shapeBack(s.shape, { x: ASLANT[0]!.d.x, y: -ASLANT[0]!.d.y }) })), hits: [] });
    expect(there.some((v, i) => Math.abs(v - at(first)[i]!) > ROUND)).toBe(true);
  });
});
