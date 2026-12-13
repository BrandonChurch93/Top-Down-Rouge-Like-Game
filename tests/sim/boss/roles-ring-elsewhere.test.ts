// A FIGHT WHOSE RING IS NOT ABOUT THE WORLD'S MIDDLE IS THE SAME FIGHT, MOVED, ON EVERY ROLE OF MINE
// (src/sim/boss/marksman.ts, bombardier.ts, skylord.ts, warlord.ts, runner.ts), found by the sweep the lead
// asked for (br176 of Dec 10, 2026, 3:28 PM MT, and his br180 of 5:52 PM MT: "a fourth head, the other three
// roles").
//
// The sweep: a second seeded sample of the small changes of one sign of bombardier.ts, marksman.ts and
// skylord.ts, one at a time, against the tests of tests/sim/boss that read each role. Three that stood with
// every such test green are sums that take the ring's place away from a place (marksman.ts, the landing
// spot of a leap held inside the wall; skylord.ts, the place of the wall nearest it, and a long block's
// side): with a plus in the minus's place each is the same sum WHERE THE RING, OR THE BLOCK, LIES ABOUT THE
// WORLD'S MIDDLE, and there the roles' fixture locks every ring (role-helpers.ts: "the ring locked on the
// rider", who stands at the world's middle). In the game the ring locks where the rider is (ENEMIES-bosses.md
// l.133), which is anywhere.
//
// So, for every role: the fight is played twice from one seed, once as the fixture lays it and once with
// the whole scene (the ring, the body, the rider) laid the test's own length away along both of the world's
// lines; the rider rides the same way about the ring in both. On every tick of the test's own stretch the
// role is in the same phase of the same attack, its body is where it is in the first fight, moved as the
// ring is, and so is every mark it tells and every entry mark it asks a helper on.
//
// The fifth head (br182 of Dec 10, 2026, 7:00 PM MT: "YES to a fifth head: the 21 ring sums and the rest
// lines, tests alone"): the sums of the roles that this fight, moved, did not ride, each one a place
// brought inside the wall of the ring. Each is asked here on a ring laid elsewhere:
//   - the Marksman circling in its rest at the wall, the rider across the ring from it (marksman.ts, `act`:
//     "A stride to a side, held inside the wall"; ENEMIES-bosses.md l.84, "it stays inside");
//   - a stand a signature asks at a place beyond the wall (beat.ts, `standAt`: "brought inside the ring's
//     wall by the body's own radius");
//   - a land's entry marks of a Call to Arms that lie beyond the wall (warlord.ts, WarlordSeams.marksOf:
//     "A mark outside the ring wall is brought to it").
// The footing's own sums are held in tests/sim/boss/footing-ring-elsewhere.test.ts, the side a toppled
// standard falls to in tests/sim/boss/warlord-standard-wall.test.ts.
// No number of the game is typed here: the test's own seconds and lengths are stand-ins.
import { describe, expect, it, vi } from 'vitest';
import { kitCardNumber } from '../../../src/data/index';
import type { Vec } from '../../../src/sim/contract/index';
import type { BeatsOwn } from '../../../src/sim/boss/beat';
import { ownOf } from '../../../src/sim/boss/role';
import type { Frame, LoopOwn, Role, RoleName, Signature } from '../../../src/sim/boss/role';
import { bombardier } from '../../../src/sim/boss/bombardier';
import { marksman } from '../../../src/sim/boss/marksman';
import type { MarksmanSeams } from '../../../src/sim/boss/marksman';
import { runner } from '../../../src/sim/boss/runner';
import { skylord } from '../../../src/sim/boss/skylord';
import { warlord, warlordOwn } from '../../../src/sim/boss/warlord';
import type { WarlordSeams } from '../../../src/sim/boss/warlord';
import { at, fightOf, NEAR, rideTo, roleFixture, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule 1 of Dec 4, 2026, 1:22 AM MT). These tests ride the role's fixture, not the real loop, and
 * read no carried file. No number of the game.
 */
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

type F = RoleFixture;

const NONE = 0;
const ONE = 1;
const TWICE = 2;
/** The places a length is compared to, and the base they are counted in. */
const PLACES = 6;
const TEN = 10;
/** The test's own stand-ins, no number of the game: how far the scene is laid away, the seconds played, and the rider's way about the ring (a turn a second, at a share of the ring's reach). */
const T = { off: { x: 7 / 2, y: -5 / 2 }, seconds: 60, turn: 1 / 3, share: 1 / 2 };

interface Case {
  name: RoleName;
  strong: boolean;
  make: (frame: Frame) => Role;
}
const CASES: Case[] = (['Marksman', 'Bombardier', 'Skylord', 'Warlord', 'Runner'] as const).flatMap((name) => {
  const make = { Marksman: marksman, Bombardier: bombardier, Skylord: skylord, Warlord: warlord, Runner: runner }[name] as (frame: Frame) => Role;
  return [false, true].map((strong) => ({ name, strong, make }));
});

const bag = (f: F) => ownOf<LoopOwn & BeatsOwn>(f.fight, f.role.key);

/** The role in its fight; with `off`, the whole scene laid that far from where the fixture lays it, and the role's bag laid anew there (in both fights: `begin` once more). */
function scene(c: Case, off: Vec | null): F {
  const f = roleFixture(c.make, c.name, c.strong);
  if (off) {
    for (const p of new Set<Vec>([f.fight.ring!, f.body.pos, f.body.prev, f.state.rider.pos, f.state.rider.prev])) {
      p.x += off.x;
      p.y += off.y;
    }
  }
  f.role.begin(f.state, f.ctx, f.fight, f.body);
  return f;
}

/**
 * What the rider does before a tick, the same about the ring in both fights: he chases the Runner (he rides
 * where it rode a few ticks ago, nearer than every card's range, as tests/sim/boss/beat.test.ts drives it),
 * so that its cards' When hold; about the other roles he rides round the ring's middle.
 */
function driver(c: Case, f: F): (n: number) => void {
  const ring = f.fight.ring!;
  if (c.name !== 'Runner') return (n) => rideTo(f, at(ring, (n * T.turn) / f.data.stepHz, ring.r * T.share));
  const trail: Vec[] = [];
  const nearest = Math.min(...(['R1', 'R2', 'R3', 'R4'] as const).map((k) => kitCardNumber(k, 'When', 'within_L')));
  const pace = f.data.number('speed_run') * f.data.number('knight_ride_speed_L_s');
  const lag = Math.max(ONE, Math.round((nearest / TWICE / pace) * f.data.stepHz));
  return () => {
    if (bag(f).phase === 'beat') return;
    trail.push({ ...f.body.pos });
    if (trail.length > lag) rideTo(f, trail[trail.length - ONE - lag]!);
  };
}

/** Every leaf of a thing, by its path; a place's (x, y, and a line's two ends) with the scene's move taken away. */
function leaves(thing: unknown, off: Vec, path = ''): [string, unknown][] {
  if (thing === null || typeof thing !== 'object') return [[path, thing]];
  return Object.entries(thing as Record<string, unknown>).flatMap(([key, value]) => {
    const moved = typeof value !== 'number' ? value
      : key === 'x' || key === 'x0' || key === 'x1' ? value - off.x
      : key === 'y' || key === 'y0' || key === 'y1' ? value - off.y
      : value;
    return leaves(moved, off, `${path}.${key}`);
  });
}

/** Where two things differ, one of them moved by `off` (the same leaves, the numbers to the test's places); null where they are the same thing. */
function differs(here: unknown, there: unknown, off: Vec): string | null {
  const a = leaves(here, { x: NONE, y: NONE });
  const b = leaves(there, off);
  if (a.length !== b.length) return `${a.length} leaves here, ${b.length} there`;
  const near = Math.pow(TEN, -PLACES);
  for (let i = NONE; i < a.length; i++) {
    const [path, value] = a[i]!;
    const [otherPath, other] = b[i]!;
    if (path !== otherPath) return `${path} here, ${otherPath} there`;
    const same = typeof value === 'number' && typeof other === 'number' ? Math.abs(value - other) < near : value === other;
    if (!same) return `${path}: ${String(value)} here, ${String(other)} there (moved back)`;
  }
  return null;
}

/** What of a fight is compared on a tick: the role's place in its loop, its body's place, its marks, the helpers' entry marks asked so far. */
function seen(f: F) {
  const own = bag(f);
  return {
    phase: own.phase, attack: own.attack, loop: own.loop, part: own.inter?.part ?? null, open: f.fight.open,
    body: { x: f.body.pos.x, y: f.body.pos.y },
    marks: f.state.hazards.map((h) => ({ id: h.id, attack: h.attack, phase: h.phase, liveAt: h.liveAt, endAt: h.endAt, shape: h.shape, mark: h.mark?.shape ?? null })),
    helpers: f.calls.helpers.map((h) => ({ behaviour: h.behaviour, mark: h.mark })),
  };
}

describe.each(CASES)('the $name (stronger form: $strong) with its ring laid elsewhere than about the world\'s middle', (c) => {
  it('plays the same fight, moved: on every tick its phase and attack are the same, and its body, its marks and its helpers\' entry marks are where they are in the first fight, moved as the ring is', () => {
    const here = scene(c, null);
    const there = scene(c, T.off);
    const rideHere = driver(c, here);
    const rideThere = driver(c, there);
    const ticks = Math.round(T.seconds * here.data.stepHz);
    const attacks = new Set<string>();
    for (let n = NONE; n < ticks; n++) {
      rideHere(n);
      rideThere(n);
      tick(here);
      tick(there);
      const differ = differs(seen(here), seen(there), T.off);
      if (differ !== null) expect.fail(`tick ${here.state.clock.tick}: ${differ}`);
      if (bag(here).attack !== '') attacks.add(bag(here).attack);
    }
    // The stretch is no empty one: it played attacks of the kit, and marks were told.
    expect(attacks.size).toBeGreaterThan(ONE);
    expect(here.state.nextId).toEqual(there.state.nextId);
    expect(bag(here).loop).toBeGreaterThanOrEqual(c.name === 'Runner' ? NONE : ONE);
  });
});

/**
 * The fifth head's own stand-ins, no number of the game: where the rider keeps across the ring (a share of
 * its radius beyond its middle); how far beyond the middle a place is asked (a share of the ring's radius,
 * beyond its wall) and at what turn, off the world's lines; a stand's open seconds; the marks a land gives
 * and the seconds their trails run.
 */
const W = { across: 7 / 8, beyond: 3 / 2, turn: 1 / 13, openS: 1, marks: 5, trailS: 1 / 2 };

const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
const sign = <S>(role: RoleName, seams: S): Signature<S> => ({ land: fightOf(role, false).land, role, name: 'a test', key: 'test', seams });
/** Is a place the place where the line from the ring's middle to `asked` meets a circle of radius `r` about that middle, to the test's places. */
function onLineAt(ring: Vec, asked: Vec, r: number, place: Vec): boolean {
  const out = far(asked, ring);
  const near = Math.pow(TEN, -PLACES);
  return Math.abs(place.x - (ring.x + ((asked.x - ring.x) / out) * r)) < near && Math.abs(place.y - (ring.y + ((asked.y - ring.y) / out) * r)) < near;
}

describe.each([false, true])('the Marksman (stronger form: %s) circling at the wall of a ring laid elsewhere than about the world\'s middle (marksman.ts, act; ENEMIES-bosses.md l.84)', (strong) => {
  it('plays the same fight, moved, the rider across the ring from it: its strides to a side are held inside the wall where the wall is', () => {
    const c: Case = { name: 'Marksman', strong, make: marksman as (frame: Frame) => Role };
    const here = scene(c, null);
    const there = scene(c, T.off);
    const ring = here.fight.ring!;
    const ticks = Math.round(T.seconds * here.data.stepHz);
    let atWall = NONE;
    for (let n = NONE; n < ticks; n++) {
      // The rider keeps across the ring's middle from where the Marksman stands: the same place in both fights, moved.
      const out = far(here.body.pos, ring);
      const rider = out > NONE
        ? { x: ring.x - ((here.body.pos.x - ring.x) / out) * ring.r * W.across, y: ring.y - ((here.body.pos.y - ring.y) / out) * ring.r * W.across }
        : at(ring, W.turn, ring.r * W.across);
      rideTo(here, rider);
      rideTo(there, { x: rider.x + T.off.x, y: rider.y + T.off.y });
      const was = { ...here.body.pos };
      tick(here);
      tick(there);
      const differ = differs(seen(here), seen(there), T.off);
      if (differ !== null) expect.fail(`tick ${here.state.clock.tick}: ${differ}`);
      // A stride of its rest that ends on the wall's line, drawn in by its body.
      if (bag(here).phase === 'rest' && far(was, here.body.pos) > NONE && far(here.body.pos, ring) >= ring.r - here.body.radius - NEAR) atWall += ONE;
    }
    // The stretch asks what the sum is for: strides of its rest along the wall.
    expect(atWall).toBeGreaterThan(NONE);
    console.info(`READING the Marksman (stronger form: ${strong}), the rider across the ring: ${atWall} strides of its rest that end on the wall's line of ${ticks} ticks`);
  });
});

describe('a stand a signature asks beyond the wall of a ring laid elsewhere than about the world\'s middle (beat.ts, standAt)', () => {
  it('the Marksman comes to stand where the wall lets its body: on the line from the ring\'s middle to the place asked, its own radius inside the wall, and there it stands open', () => {
    let asked: Vec | null = null;
    const seams: MarksmanSeams = {
      before(_state, _ctx, fight) {
        if (asked !== null) return null;
        asked = at(fight.ring!, W.turn, fight.ring!.r * W.beyond);
        return { at: asked, openS: W.openS };
      },
    };
    const f = scene({ name: 'Marksman', strong: false, make: (frame) => marksman(frame, [sign('Marksman', seams)]) }, T.off);
    const ring = f.fight.ring!;
    until(f, () => bag(f).inter?.part === 'come', 'it sets out for the stand\'s place');
    expect(asked).not.toBeNull();
    const to = bag(f).inter!.to!;
    expect(onLineAt(ring, asked!, ring.r - f.body.radius, to), `the place asked (${asked!.x}, ${asked!.y}), the stand's (${to.x}, ${to.y})`).toBe(true);
    until(f, () => bag(f).inter?.part === 'stand', 'it stands');
    expect(far(f.body.pos, to)).toBeLessThan(NEAR);
    expect(far(f.body.pos, ring)).toBeLessThanOrEqual(ring.r - f.body.radius + NEAR);
    expect(f.fight.open).toBe(true);
  });
});

describe('a land\'s entry marks of a Call to Arms beyond the wall of a ring laid elsewhere than about the world\'s middle (warlord.ts, WarlordSeams.marksOf)', () => {
  it('each mark beyond the wall is brought to it: it lies on the wall, on the line from the ring\'s middle to the place the land gave; a mark inside the wall stays', () => {
    const given: Vec[] = [];
    const seams: WarlordSeams = {
      marksOf(_state, _ctx, fight) {
        const ring = fight.ring!;
        given.length = NONE;
        for (let k = NONE; k < W.marks; k++) given.push(at(ring, W.turn + (k * TWICE * Math.PI) / W.marks, ring.r * (k === NONE ? W.across : W.beyond)));
        return { marks: given.map((m) => ({ ...m })), neutral: [], trailS: W.trailS };
      },
    };
    const f = scene({ name: 'Warlord', strong: false, make: (frame) => warlord(frame, [sign('Warlord', seams)]) }, T.off);
    const ring = f.fight.ring!;
    const own = warlordOwn(f.fight);
    until(f, () => own.phase === 'tell' && own.attack === 'call', 'the Call to Arms');
    expect(given.length).toBe(W.marks);
    expect(own.marks.length).toBe(W.marks);
    given.forEach((m, k) => {
      const mark = own.marks[k]!;
      const inside = far(m, ring) <= ring.r;
      expect(inside, `mark ${k}: the stage`).toBe(k === NONE);
      expect(onLineAt(ring, m, inside ? far(m, ring) : ring.r, mark), `mark ${k}: given (${m.x}, ${m.y}), kept (${mark.x}, ${mark.y})`).toBe(true);
    });
  });
});
