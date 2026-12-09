// The shove's way round a body at a wall, the clauses that a change of one line showed no test to hold (the
// sweep of the lead's order of Dec 9, 2026, 12:32 AM MT, its batch of the way round a boss's body; OWED
// O2269). The rule is kit/addenda/008-a-boss-over-the-knight.md, rules 1 to 3, with the manager's mails
// BUILD-22 (Dec 3, 2026, 3:39 AM MT, point 1) and BUILD-23 (Dec 3, 2026, 4:34 AM MT, point 2) as
// src/sim/rider/index.ts quotes them. tests/sim/rider/shove-round.test.ts and inside.test.ts hold the rule
// at a bare wall and in a corner whose props touch him; here the same scenes stand with a prop a little
// farther along the wall, where the two ways round are not one length and a side is shut farther on.
// Every expected number is read from the data or computed from it; none of the game is typed. The steers,
// the depths, the gaps and the tolerances are the tests' own shapes. The tests read the build as it stands,
// with the way round and the solid inside both on (SHOVE_GOES_ROUND, SOLID_INSIDE).
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { STEER_GRID, makeFixture, solidGap, stepSeconds } from '../../../src/sim/contract/index';
import type { BossFight, Enemy, Fixture, Solid, SolidShape } from '../../../src/sim/contract/index';
import { field } from '../../../src/sim/field/index';
import { cellSide, solidsNear } from '../../../src/sim/field/solids';
import { rider } from '../../../src/sim/rider/index';
import { body } from './helpers';
import { BED_SEEDS } from '../integration/bed';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const BODY = settingNumber('rider_body_radius_L');
const SOFT = settingNumber('enemy_sep_push_L_s');
const RING_R = settingNumber('boss_arena_radius_L');
/** The part of a whole tilt beyond which a sideways input is a side (BALANCE-feel.md l.263). */
const PART = settingNumber('facing_flip_deadzone');
const WIDE = settingNumber('enemy_boss_body_radius_L');
const DT = stepSeconds();
const MOST = RING_R - BODY;
/** The distance of the two centres at which he is clear of the body. */
const REACH = WIDE + BODY;
/** The rounding of a few sums of places of this size. */
const SMALL = Number.EPSILON * RING_R * RING_R;
/** How near the rim a way's end is told: the root of the machine's own step, of the body's reach. */
const NEAR = Math.sqrt(Number.EPSILON) * REACH;
const BOSS: Partial<Enemy> = { form: 'boss', hpClass: 'Boss', owner: 'boss', radius: WIDE, contact: false };
/** The longest way round: under the whole body at the plan's soft pace. */
const CHORD = Math.ceil((REACH + REACH) / (SOFT * DT));

/** The real field's own solids give the sizes: a long one for the wall, a small one for the prop. */
const REAL = makeFixture({ seed: BED_SEEDS[0], modules: { rider, field } });
const SIDE = cellSide(REAL.ctx);
const CLASSES: readonly Solid['class'][] = ['small', 'medium', 'long'];
function oneOf(f: Fixture, cls: Solid['class']): SolidShape {
  const far = (s: Solid): number => s.shape.x * s.shape.x + s.shape.y * s.shape.y;
  return solidsNear(f.state, f.ctx, { x: 0, y: 0 }, SIDE * (CLASSES.length + CLASSES.length)).filter((s) => s.class === cls).sort((a, b) => far(a) - far(b))[0]!.shape;
}
const LONG = oneOf(REAL, 'long');
const PROP = oneOf(REAL, 'small');
const LONG_HALF = (LONG.kind === 'capsule' ? Math.sqrt(LONG.hx * LONG.hx + LONG.hy * LONG.hy) : 0) + REACH + REACH;

/** The wall is on his left (the lesser x), the open ground on his right; along the wall is up and down (y). */
const WALLS = ['the ring\'s wall', 'a long solid made longer (a map wall\'s stand-in)', 'a prop'] as const;
type Wall = (typeof WALLS)[number];
const DEPTHS: readonly number[] = [1, 1 + 1, 1 + 1 + 1].map((k) => (REACH * k) / (1 + 1 + 1 + 1));
/** A hair: more than the rounding of a place, far less than any step of his. */
const HAIR = SMALL * RING_R;
/** Half of his body's radius: more than his longest step of a tick. */
const HAND = BODY / (1 + 1);
const OFFS: readonly number[] = [0, HAIR, -HAIR, HAND, -HAND];
const CASES: readonly { deep: number; off: number }[] = DEPTHS.flatMap((deep) => OFFS.filter((off) => Math.abs(off) < REACH - deep).map((off) => ({ deep, off })));

type Lay = (x: number, y: number) => SolidShape;
/** A prop down the wall from him (way 1) or up it (way -1), `gap` clear of his body: it touches him where the gap is none. */
const prop = (way: number, gap = 0): Lay => (x, y) => ({ kind: 'circle', x, y: y + way * (PROP.r + BODY + gap), r: PROP.r });

interface Scene {
  f: Fixture;
  e: Enemy;
  /** The clear ground between his body and the nearest wall of the scene; under zero he is through one. */
  room(): number;
}
/** He on a wall, a boss over him `deep` inside its reach on the open side, `off` down the wall from him; more solids as given. */
function scene(wall: Wall, deep: number, off: number, more: readonly Lay[] = []): Scene {
  const f = makeFixture({ modules: { rider } });
  const { x, y } = f.state.rider.pos;
  const shapes: SolidShape[] = more.map((m) => m(x, y));
  let fight: BossFight | null = null;
  if (wall === WALLS[0]) {
    fight = {
      fight: 0, last: false, card: 'test-card', enemyId: -1, stage: 'fight', warningUntil: f.state.clock.tick,
      ring: { x: x + MOST, y, r: RING_R, locked: true }, open: false, openUntil: 0, own: {},
    };
    f.state.boss = fight;
  } else if (wall === WALLS[1]) shapes.push({ kind: 'capsule', x: x - (LONG.r + BODY), y, hx: 0, hy: LONG_HALF, r: LONG.r });
  else shapes.push({ kind: 'circle', x: x - (PROP.r + BODY), y, r: PROP.r });
  f.state.field.solids = shapes.map((shape, id) => ({ id, class: shape.kind === 'circle' ? 'small' : 'long', shape }));
  const across = Math.sqrt((REACH - deep) * (REACH - deep) - off * off);
  const e = body(f, x + across, y + off, BOSS);
  const room = (): number => {
    const p = f.state.rider.pos;
    let least = Infinity;
    for (const s of shapes) least = Math.min(least, solidGap(s, p.x, p.y, BODY));
    if (fight !== null) least = Math.min(least, MOST - Math.sqrt((p.x - fight.ring!.x) * (p.x - fight.ring!.x) + (p.y - fight.ring!.y) * (p.y - fight.ring!.y)));
    return least;
  };
  return { f, e, room };
}
function steer(f: Fixture, x: number, y: number): void {
  rider.steer(f.state, f.ctx, { type: 'steer', x, y, tick: f.state.run.gateTick });
}
function tick(f: Fixture): void {
  f.state.clock.tick += 1;
  rider.move(f.state, f.ctx);
}
function apart(f: Fixture, e: Enemy): number {
  const dx = f.state.rider.pos.x - e.pos.x;
  const dy = f.state.rider.pos.y - e.pos.y;
  return Math.sqrt(dx * dx + dy * dy);
}
const clear = (f: Fixture, e: Enemy): boolean => apart(f, e) >= REACH - SMALL;
/** How far he is from a place. */
const stepOf = (f: Fixture, from: { x: number; y: number }): number => Math.sqrt((f.state.rider.pos.x - from.x) * (f.state.rider.pos.x - from.x) + (f.state.rider.pos.y - from.y) * (f.state.rider.pos.y - from.y));

const HALF = Math.round(STEER_GRID * Math.SQRT1_2);
/** A whole tilt into the wall (-1) or away from it (1) with `y` parts of the grid along it. */
const tilt = (y: number, across: number): { x: number; y: number } => ({ x: across * Math.round(Math.sqrt(STEER_GRID * STEER_GRID - y * y)), y });
/** The last step of the grid under the deadzone. */
const UNDER = Math.floor(STEER_GRID * PART) - 1;
interface Steer { name: string; x: number; y: number }
const STEERS: readonly Steer[] = [
  { name: 'none', x: 0, y: 0 },
  { name: 'down the wall', x: 0, y: STEER_GRID },
  { name: 'up the wall', x: 0, y: -STEER_GRID },
  { name: 'straight away from the wall', x: STEER_GRID, y: 0 },
  { name: 'straight into the wall', x: -STEER_GRID, y: 0 },
  { name: 'half down, half away', x: HALF, y: HALF },
  { name: 'half up, half away', x: HALF, y: -HALF },
  { name: 'half down, half into', x: -HALF, y: HALF },
  { name: 'half up, half into', x: -HALF, y: -HALF },
  { name: 'into the wall, a part down under the deadzone', ...tilt(UNDER, -1) },
  { name: 'into the wall, a part up under the deadzone', ...tilt(-UNDER, -1) },
];
/** The scenes' props: none, one that touches him on a side, one or two a little farther on. */
const LAYS: readonly { name: string; more: readonly Lay[]; far?: true }[] = [
  { name: 'bare', more: [] },
  { name: 'a prop that touches him down the wall', more: [prop(1)] },
  { name: 'a prop that touches him up the wall', more: [prop(-1)] },
  { name: 'a prop a hand farther down the wall', more: [prop(1, HAND)], far: true },
  { name: 'a prop a hand farther up the wall', more: [prop(-1, HAND)], far: true },
  { name: 'a prop a hand farther on each side', more: [prop(1, HAND), prop(-1, HAND)], far: true },
  { name: 'a prop that touches him down the wall and one his body\'s radius farther up it', more: [prop(1), prop(-1, BODY)], far: true },
];


/** Rides until he is clear of the body or the ticks are out; tells each tick where it began. The ticks ridden. */
function ride(sc: Scene, ticks: number, each: (was: { x: number; y: number }, i: number) => void = () => {}): number {
  for (let i = 0; i < ticks; i++) {
    if (clear(sc.f, sc.e)) return i;
    const was = { ...sc.f.state.rider.pos };
    tick(sc.f);
    each(was, i);
  }
  return ticks;
}
const SIDES: readonly (1 | -1)[] = [1, -1];
const side = (way: number): string => (way > 0 ? 'down' : 'up');

describe('the shove\'s way round a body at a wall with a prop on it: every tick, whatever he steers', () => {
  for (const wall of WALLS) {
    it(`at ${wall}: he is never through the wall or a prop (rule 2, the first bound)`, () => {
      const bad: string[] = [];
      for (const lay of LAYS) {
        for (const s of STEERS) {
          for (const { deep, off } of CASES) {
            const sc = scene(wall, deep, off, lay.more);
            steer(sc.f, s.x, s.y);
            for (let i = 0; i < CHORD; i++) {
              tick(sc.f);
              if (!(sc.room() >= -SMALL)) bad.push(`${lay.name}, steering ${s.name}, depth ${deep}, off ${off}, tick ${i}: ${sc.room()}`);
            }
          }
        }
      }
      expect(bad.join('\n')).toBe('');
    });

    it(`at ${wall}: his place of the tick before (Rider.prev) is where the tick began`, () => {
      const bad: string[] = [];
      for (const lay of LAYS) {
        for (const s of STEERS) {
          for (const { deep, off } of CASES) {
            const sc = scene(wall, deep, off, lay.more);
            steer(sc.f, s.x, s.y);
            for (let i = 0; i < CHORD; i++) {
              const was = { ...sc.f.state.rider.pos };
              tick(sc.f);
              const prev = sc.f.state.rider.prev;
              if (prev.x !== was.x || prev.y !== was.y) bad.push(`${lay.name}, steering ${s.name}, depth ${deep}, off ${off}, tick ${i}`);
            }
          }
        }
      }
      expect(bad.join('\n')).toBe('');
    });
  }
});

describe('his own step against the body (the manager\'s mails BUILD-22, point 1, and BUILD-23, point 2)', () => {
  it('over the body at a wall, a steer along the wall back under its middle: his own step is not taken, he has no speed, and the shove moves him no nearer the middle', () => {
    const bad: string[] = [];
    for (const wall of WALLS) {
      for (const deep of DEPTHS) {
        for (const way of SIDES) {
          const sc = scene(wall, deep, way * HAND);
          steer(sc.f, 0, way * STEER_GRID);
          const far = apart(sc.f, sc.e);
          tick(sc.f);
          const v = sc.f.state.rider.vel;
          if (v.x !== 0 || v.y !== 0) bad.push(`${wall}, depth ${deep}, ${side(way)}: speed ${v.x} ${v.y}`);
          if (!(apart(sc.f, sc.e) >= far - SMALL)) bad.push(`${wall}, depth ${deep}, ${side(way)}: nearer ${apart(sc.f, sc.e) - far}`);
        }
      }
    }
    expect(bad.join('\n')).toBe('');
  });

  it('with one side shut and the other free he is not shut in: a steer at the body\'s middle is not taken whole, and no tick ends nearer the middle than it began', () => {
    const bad: string[] = [];
    for (const wall of WALLS) {
      for (const deep of DEPTHS) {
        for (const way of SIDES) {
          const sc = scene(wall, deep, 0, [prop(way)]);
          steer(sc.f, STEER_GRID, 0);
          let far = apart(sc.f, sc.e);
          const ticks = ride(sc, CHORD + CHORD, (_was, i) => {
            if (!(apart(sc.f, sc.e) >= far - SMALL)) bad.push(`${wall}, depth ${deep}, shut ${side(way)}, tick ${i}: nearer ${apart(sc.f, sc.e) - far}`);
            far = apart(sc.f, sc.e);
          });
          if (!clear(sc.f, sc.e)) bad.push(`${wall}, depth ${deep}, shut ${side(way)}: not clear after ${ticks}`);
        }
      }
    }
    expect(bad.join('\n')).toBe('');
  });
});

describe('which way round, with a side shut or a prop farther on (rule 2)', () => {
  // At the ring's round wall the wall turns under him as he goes: a steer into it gains a part along it,
  // back toward the shut side, where he then stands, and the build's own pick stops the shove there (sideOf:
  // "where his steer has a part along the wall (where he stands) toward the shut side, none"). So the flat
  // wall and the prop, and the body's middle in line or toward the shut side: toward the free side the way
  // out leads under the middle, which is another clause's.
  it('one side shut, a part of his thumb toward it under facing_flip_deadzone: no part of a steer, and he is out the free side', () => {
    const bad: string[] = [];
    for (const wall of WALLS.slice(1)) {
      for (const { deep, off } of CASES.filter((c) => Math.abs(c.off) <= HAIR || c.off > 0)) {
        for (const way of SIDES) {
          const sc = scene(wall, deep, way * off, [prop(way)]);
          const start = { ...sc.f.state.rider.pos };
          const t = tilt(way * UNDER, -1);
          steer(sc.f, t.x, t.y);
          ride(sc, CHORD + CHORD);
          if (!clear(sc.f, sc.e)) bad.push(`${wall}, depth ${deep}, off ${way * off}, shut ${side(way)}: not clear`);
          else if (Math.sign(sc.f.state.rider.pos.y - start.y) !== -way) bad.push(`${wall}, depth ${deep}, off ${way * off}, shut ${side(way)}: out the other side`);
        }
      }
    }
    expect(bad.join('\n')).toBe('');
  });

  // The deeper two depths, the ring's wall and the flat one: at the least depth, and at the prop, the way
  // round the farther prop on his thumb's side first leads nearer the body's middle, a thumb back under the
  // body by the build's reading (backUnder), and the shove goes the shorter way (the report names it).
  it('a prop a hand farther on his thumb\'s side, the body\'s middle the other way: on the first tick the shove goes his way along the wall, and he is clear on his thumb\'s side', () => {
    const bad: string[] = [];
    for (const wall of WALLS.slice(0, WALLS.length - 1)) {
      for (const deep of DEPTHS.slice(1)) {
        for (const way of SIDES) {
          const sc = scene(wall, deep, -way * HAND, [prop(way, HAND)]);
          const start = { ...sc.f.state.rider.pos };
          steer(sc.f, 0, way * STEER_GRID);
          ride(sc, CHORD + CHORD, (was, i) => {
            if (i === 0 && !((sc.f.state.rider.pos.y - was.y) * way > 0)) bad.push(`${wall}, depth ${deep}, ${side(way)}: the first step ${(sc.f.state.rider.pos.y - was.y) * way}`);
          });
          if (!clear(sc.f, sc.e)) bad.push(`${wall}, depth ${deep}, ${side(way)}: not clear`);
          else if (!((sc.f.state.rider.pos.y - start.y) * way > 0)) bad.push(`${wall}, depth ${deep}, ${side(way)}: out the other side`);
        }
      }
    }
    expect(bad.join('\n')).toBe('');
  });
});

describe('shoveWay with a prop on the wall (rule 3)', () => {
  it('a corner with one side free: the way is the free side\'s, it ends on the body\'s rim, and a standing knight rides it', () => {
    const bad: string[] = [];
    for (const wall of WALLS) {
      for (const deep of DEPTHS) {
        for (const way of SIDES) {
          const sc = scene(wall, deep, 0, [prop(way)]);
          const start = { ...sc.f.state.rider.pos };
          const told = rider.shoveWay(sc.f.state, sc.f.ctx, sc.e);
          const at = `${wall}, depth ${deep}, shut ${side(way)}`;
          if (told === null) { bad.push(`${at}: no way`); continue; }
          if (Math.sign(told.at.y - start.y) !== -way) bad.push(`${at}: the way ends on the shut side`);
          if (Math.abs(Math.sqrt((told.at.x - sc.e.pos.x) * (told.at.x - sc.e.pos.x) + (told.at.y - sc.e.pos.y) * (told.at.y - sc.e.pos.y)) - REACH) > NEAR) bad.push(`${at}: the way's end is not on the rim`);
          ride(sc, CHORD + CHORD);
          if (stepOf(sc.f, told.at) > NEAR) bad.push(`${at}: he ends ${stepOf(sc.f, told.at)} from the way's end`);
        }
      }
    }
    expect(bad.join('\n')).toBe('');
  });

  it('a prop farther along the wall: a standing knight rides the very way told: its first step, its length and its end, and never through the prop', () => {
    const bad: string[] = [];
    for (const wall of WALLS) {
      for (const lay of LAYS.filter((l) => l.far)) {
        for (const { deep, off } of CASES) {
          const sc = scene(wall, deep, off, lay.more);
          const at = `${wall}, ${lay.name}, depth ${deep}, off ${off}`;
          const told = rider.shoveWay(sc.f.state, sc.f.ctx, sc.e);
          if (told === null) { bad.push(`${at}: no way`); continue; }
          let gone = 0;
          ride(sc, CHORD + CHORD, (was, i) => {
            const made = stepOf(sc.f, was);
            gone += made;
            if (i === 0 && made > 0 && Math.abs((sc.f.state.rider.pos.x - was.x) / made - told.x) + Math.abs((sc.f.state.rider.pos.y - was.y) / made - told.y) > NEAR) bad.push(`${at}: the first step is not the way's`);
            if (!(sc.room() >= -SMALL)) bad.push(`${at}, tick ${i}: through ${sc.room()}`);
          });
          if (stepOf(sc.f, told.at) > NEAR) bad.push(`${at}: he ends ${stepOf(sc.f, told.at)} from the way's end`);
          if (Math.abs(gone - told.far) > NEAR) bad.push(`${at}: he went ${gone} for ${told.far}`);
        }
      }
    }
    expect(bad.join('\n')).toBe('');
  });
});

// The cure of Dec 9, 2026 (the sweep's finding, mailed 1:05 PM MT): within a hair of the body's rim both ways
// round have no length, and the side was then the fixed turn's whatever lay that way; where that was the
// side of the body's middle, the step along the wall ran to the far rim, through the body. MEASURED before
// the cure, on a trace: a long wall, a prop down it, the middle a hand down the wall, the thumb held down:
// carried back under the body every 24 ticks for as long as he steered so.
describe('on the rim to a hair (rule 2: "the way that brings him clear soonest")', () => {
  for (const wall of WALLS) {
    it(`at ${wall}: once he is clear of the body the way round never carries him back under it, whatever he steers and wherever a prop stands`, () => {
      const bad: string[] = [];
      for (const lay of LAYS) {
        for (const s of STEERS) {
          for (const { deep, off } of CASES) {
            const sc = scene(wall, deep, off, lay.more);
            steer(sc.f, s.x, s.y);
            for (let i = 0; i < CHORD + CHORD; i++) {
              const far = apart(sc.f, sc.e);
              tick(sc.f);
              if (far >= REACH - NEAR && !(apart(sc.f, sc.e) >= REACH - NEAR)) bad.push(`${lay.name}, steering ${s.name}, depth ${deep}, off ${off}, tick ${i}: ${REACH - apart(sc.f, sc.e)} under it again`);
            }
          }
        }
      }
      expect(bad.join('\n')).toBe('');
    });
  }
});
