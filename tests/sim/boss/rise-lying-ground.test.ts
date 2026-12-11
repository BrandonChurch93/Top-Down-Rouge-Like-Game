// What a boss leaves lying at a Rise again, role by role (game-plan/ENEMIES-bosses.md l.196: "At that moment
// every enemy attack in flight (bolts, kegs, dives, charges, travelling bands) is removed, and every mark is
// cleared. Lingering pools, clouds and caltrop patches stay but cannot hurt during the safety window";
// game-plan/LEAD-RULINGS.md LR34, l.60: "pools stay"; game-plan/GAME-PLAN-exact-rules.md G2, l.95: "existing
// pools keep their remaining lives"; the lead's ruling of Dec 11, 2026, 2:14 PM MT, row O3173: a role's rest
// that spends every lying patch of the boss is a fault).
//
// THE GROUND THAT LIES, by a count of the roles' own files (said in the record): the Runner's caltrops that
// landed (card R1), the Marksman's caltrops of a Fall Back that lie live (card M3), and the ground a land's
// signature lays beside the loop that stays (src/sim/boss/beat.ts, Ground with `once` false and no mark that
// travels: a cloud, a pool, a rift), through each door a role lays it by: the Marksman's and the Bombardier's
// `lays`, the Skylord's `landed`, the Warlord's `called`. The Runner lays no such ground today.
//
// WHAT IS HELD, at the role's own `rest` (the rise's call, src/sim/rider): what lay live lies on, live, with
// the end it had, in the role's bag, and is taken up at that end; nothing else of the boss stands; a patch
// still in its tell goes with the marks; ground spent by its first hit and a mark that travels go.
// NOT HELD HERE: that what stays cannot hurt in the safety window (the rider's, on the real loop:
// tests/lands/la7/revive-patches.test.ts); the Breaker and the giants, whose rest is the frame's.
//
// The signature is the test's own: its seconds and lengths are stand-ins, no number of the game. Every number
// of the game is read from the data by name.
import { describe, expect, it, vi } from 'vitest';
import { kitCardNumber } from '../../../src/data/index';
import type { Hazard, Vec } from '../../../src/sim/contract/index';
import type { BeatsOwn, Ground } from '../../../src/sim/boss/beat';
import { bombardier } from '../../../src/sim/boss/bombardier';
import { marksman, marksmanOwn } from '../../../src/sim/boss/marksman';
import { ownOf } from '../../../src/sim/boss/role';
import type { Frame, LoopOwn, Role, RoleName } from '../../../src/sim/boss/role';
import { runner, runnerOwn } from '../../../src/sim/boss/runner';
import { skylord } from '../../../src/sim/boss/skylord';
import { warlord } from '../../../src/sim/boss/warlord';
import { fightOf, rideTo, roleFixture, standing, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';

// THE TIME LIMIT of every test of this file, in milliseconds: a named number of the file's own. Its ground:
// each rides a fixture, well under a second alone. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

type F = RoleFixture;

/** The test's own seconds and lengths: stand-ins, no number of the game. */
const T = { tell: 1 / 4, life: 1 };
const R = 3 / 8;

const ids = (list: readonly { id: number }[]) => list.map((x) => x.id);
const restS = (f: F) => f.data.number('revive_boss_rest_s');
const rest = (f: F) => f.role.rest(f.state, f.ctx, f.fight, f.body, restS(f));
const live = (f: F, id: number) => f.state.hazards.some((h) => h.id === id && h.phase === 'live');
const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);

/** The rider stands on the line from the boss to the ring's middle, a length from the boss. */
function standBy(f: F, away: number): void {
  const ring = f.fight.ring!;
  const d = far(f.body.pos, ring);
  const u = d > 0 ? { x: (ring.x - f.body.pos.x) / d, y: (ring.y - f.body.pos.y) / d } : { x: 1, y: 0 };
  rideTo(f, { x: f.body.pos.x + u.x * away, y: f.body.pos.y + u.y * away });
}

/**
 * What lay lies on: each hazard live, with the end it had, and nothing else of the boss stands; then each is
 * taken up on the tick of its end, and not a tick before.
 */
function liesOn(f: F, lay: Hazard[], ends: number[]): void {
  expect(lay.map((h) => h.phase), 'what lay, after the rest').toEqual(lay.map(() => 'live'));
  expect(lay.map((h) => h.endAt), 'the ends they had').toEqual(ends);
  expect(ids(standing(f)), 'what stands of the boss after the rest').toEqual(ids(lay));
  const end = Math.max(...ends);
  expect(end, 'life is left beyond the rise').toBeGreaterThan(f.state.clock.tick + 1);
  until(f, () => f.state.clock.tick >= end - 1, 'the tick before the last end');
  for (const h of lay) expect(h.phase, `patch ${h.id} on tick ${f.state.clock.tick}, its end ${h.endAt}`).toBe(f.state.clock.tick < h.endAt ? 'live' : 'spent');
  tick(f);
  expect(lay.map((h) => h.phase), 'at the last end').toEqual(lay.map(() => 'spent'));
}

describe('the Runner at a Rise again (card R1; l.196 "caltrop patches stay")', () => {
  const fixture = (): F => {
    const f = roleFixture(runner, 'Runner');
    f.answer = () => true;
    return f;
  };
  const own = (f: F) => runnerOwn(f.fight);
  /** The rider chases: he rides where the Runner rode a few ticks ago, nearer than every card's range. */
  const chaser = (f: F): (() => void) => {
    const trail: Vec[] = [];
    const nearest = Math.min(...(['R1', 'R2', 'R3', 'R4'] as const).map((c) => kitCardNumber(c, 'When', 'within_L')));
    const pace = f.data.number('speed_run') * f.data.number('knight_ride_speed_L_s');
    const lag = Math.max(1, Math.round((nearest / 2 / pace) * f.data.stepHz));
    return () => {
      trail.push({ ...f.body.pos });
      if (trail.length > lag) rideTo(f, trail[trail.length - 1 - lag]!);
    };
  };

  it('the caltrops that landed lie on, live, with the end they had, in its bag, and are taken up at that end; nothing else of it stands', () => {
    const f = fixture();
    const chase = chaser(f);
    until(f, () => {
      if (own(f).patches.length > 0) return true;
      chase();
      return false;
    }, 'caltrops that landed');
    const lay = f.state.hazards.filter((h) => own(f).patches.some((p) => p.id === h.id));
    expect(lay.length).toBeGreaterThan(0);
    expect(lay.every((h) => h.phase === 'live' && !h.once)).toBe(true);
    const ends = lay.map((h) => h.endAt);
    rest(f);
    expect(own(f).phase).toBe('rest');
    expect(ids(own(f).patches), 'the bag keeps what lies').toEqual(ids(lay));
    expect(own(f).patches.map((p) => p.until)).toEqual(ends);
    liesOn(f, lay, ends);
    expect(own(f).patches, 'the bag after the end').toEqual([]);
  });

  it('a spill still in its tell is a mark: it goes, and the bag keeps none of it', () => {
    const f = fixture();
    const chase = chaser(f);
    until(f, () => {
      if (own(f).phase === 'tell' && own(f).attack === 'caltrop') return true;
      chase();
      return false;
    }, 'the tell of a Caltrop Spill');
    const told = f.state.hazards.filter((h) => own(f).hazards.includes(h.id));
    expect(told.length).toBeGreaterThan(0);
    expect(told.every((h) => h.phase === 'tell' && !h.once)).toBe(true);
    rest(f);
    expect(told.map((h) => h.phase)).toEqual(told.map(() => 'spent'));
    expect(standing(f)).toEqual([]);
    expect(own(f).hazards).toEqual([]);
    expect(own(f).patches).toEqual([]);
  });
});

describe('the Marksman at a Rise again (card M3; l.196 "caltrop patches stay", "bolts ... removed")', () => {
  const fixture = (): F => {
    const f = roleFixture((frame) => marksman(frame, []), 'Marksman');
    f.answer = () => true;
    return f;
  };
  const own = (f: F) => marksmanOwn(f.fight);
  const within = kitCardNumber('M3', 'When', 'within_L');
  /** He stands by it, inside the Fall Back's range, until a thing holds. */
  const near = (f: F, holds: () => boolean, what: string) => until(f, () => {
    if (holds()) return true;
    standBy(f, within / 2);
    return false;
  }, what);

  it('the caltrops of a Fall Back that lie live lie on, with the end they had, in its bag, and are taken up at that end; its lines go', () => {
    const f = fixture();
    // Caltrops lie, and lines of a later attack stand beside them.
    near(f, () => own(f).patches.some((p) => live(f, p.id)) && own(f).shots.length > 0, 'caltrops that lie and lines that stand');
    const lay = f.state.hazards.filter((h) => h.phase === 'live' && own(f).patches.some((p) => p.id === h.id));
    expect(lay.length).toBeGreaterThan(0);
    expect(lay.every((h) => !h.once)).toBe(true);
    expect(standing(f).length, 'more of it stands than the caltrops').toBeGreaterThan(lay.length);
    const ends = lay.map((h) => h.endAt);
    rest(f);
    expect(own(f)).toMatchObject({ phase: 'rest', attack: '', shots: [] });
    expect(ids(own(f).patches), 'the bag keeps what lies').toEqual(ids(lay));
    expect(own(f).patches.map((p) => p.endAt)).toEqual(ends);
    // He rides off, out of every range: nothing new is laid while what lay is watched to its end.
    rideTo(f, { x: f.fight.ring!.x, y: f.fight.ring!.y });
    expect(lay.map((h) => h.phase)).toEqual(lay.map(() => 'live'));
    expect(lay.map((h) => h.endAt)).toEqual(ends);
    expect(ids(standing(f)), 'what stands of the boss after the rest').toEqual(ids(lay));
    const end = Math.max(...ends);
    expect(end).toBeGreaterThan(f.state.clock.tick + 1);
    until(f, () => f.state.clock.tick >= end - 1, 'the tick before the last end');
    expect(lay.some((h) => h.phase === 'live'), 'a tick before the last end').toBe(true);
    tick(f);
    expect(lay.map((h) => h.phase)).toEqual(lay.map(() => 'spent'));
    expect(own(f).patches, 'the bag after the end').toEqual([]);
  });

  it('caltrops still in their tell are marks: they go, and the bag keeps none of them', () => {
    const f = fixture();
    near(f, () => own(f).patches.length > 0, 'a Fall Back that locks');
    const told = f.state.hazards.filter((h) => own(f).patches.some((p) => p.id === h.id));
    expect(told.length).toBeGreaterThan(0);
    expect(told.every((h) => h.phase === 'tell' && !h.once)).toBe(true);
    rest(f);
    expect(told.map((h) => h.phase)).toEqual(told.map(() => 'spent'));
    expect(standing(f)).toEqual([]);
    expect(own(f).patches).toEqual([]);
  });
});

/** A role that lays the ground of a test's signature through its own door, once: the first time it is asked. */
interface Door {
  name: RoleName;
  door: string;
  make(give: () => Ground | null): (frame: Frame) => Role;
}
const sign = <S>(role: RoleName, seams: S) => ({ land: fightOf(role, false).land, role, name: 'a test', key: 'test', seams });
const DOORS: Door[] = [
  { name: 'Marksman', door: 'lays', make: (give) => (frame) => marksman(frame, [sign('Marksman', { lays: () => { const g = give(); return g ? [g] : null; } })]) },
  { name: 'Bombardier', door: 'lays', make: (give) => (frame) => bombardier(frame, [sign('Bombardier', { lays: () => { const g = give(); return g ? [g] : null; } })]) },
  { name: 'Skylord', door: 'landed', make: (give) => (frame) => skylord(frame, [sign('Skylord', { landed: () => { const g = give(); return g ? { lifeS: 0, lines: g } : null; } })]) },
  { name: 'Warlord', door: 'called', make: (give) => (frame) => warlord(frame, [sign('Warlord', { called: () => give() })]) },
];

const NAME = 'G';
const bag = (f: F) => ownOf<LoopOwn & BeatsOwn>(f.fight, f.role.key);
const laidOf = (f: F) => f.state.hazards.filter((h) => h.attack === NAME);

/** The role with a signature that gives the ground at the first asking, every way-out check passed. */
function laying(d: Door, ground: (f: F) => Ground): F {
  let given = false;
  let f: F | null = null;
  const made = roleFixture(d.make(() => {
    if (given || f === null) return null;
    given = true;
    return ground(f);
  }), d.name);
  made.answer = () => true;
  f = made;
  return made;
}

/** Ground that stays: circles by the ring's middle. */
const pool = (f: F): Ground => ({
  name: NAME, class: 'Graze', tellS: T.tell, lifeS: T.life, once: false,
  marks: [-1, 1].map((side) => ({ kind: 'circle' as const, x: f.fight.ring!.x + side * R * 2, y: f.fight.ring!.y, r: R })),
});

describe.each(DOORS)('the $name at a Rise again, the ground its land\'s signature lays through `$door` (beat.ts; l.196 "Lingering pools, clouds ... stay")', (d) => {
  it('ground that stays and lies live lies on, with the end it had, in the bag, and is taken up at that end; nothing else of it stands', () => {
    const f = laying(d, pool);
    until(f, () => laidOf(f).length > 0 && laidOf(f).every((h) => h.phase === 'live'), 'the ground lies live');
    const lay = laidOf(f);
    expect(lay).toHaveLength(2);
    expect(lay.every((h) => !h.once && h.ownerId === f.body.id)).toBe(true);
    const ends = lay.map((h) => h.endAt);
    rest(f);
    expect(bag(f).phase).toBe('rest');
    expect(ids(bag(f).ground), 'the bag keeps what lies').toEqual(ids(lay));
    expect(bag(f).ground.map((g) => g.endAt)).toEqual(ends);
    liesOn(f, lay, ends);
    expect(bag(f).ground, 'the bag after the end').toEqual([]);
  });

  it('ground that stays, still in its tell, is a mark: it goes, and the bag keeps none of it', () => {
    const f = laying(d, pool);
    until(f, () => laidOf(f).length > 0, 'the ground is laid');
    const told = laidOf(f);
    expect(told.every((h) => h.phase === 'tell' && !h.once)).toBe(true);
    rest(f);
    expect(told.map((h) => h.phase)).toEqual(told.map(() => 'spent'));
    expect(standing(f)).toEqual([]);
    expect(bag(f).ground).toEqual([]);
  });
});

describe('ground beside the loop that does not lie (beat.ts, one for every role; asked through the Marksman\'s `lays`)', () => {
  const d = DOORS[0]!;

  it('ground spent by its first hit, live at the rise, is an attack in flight: it goes', () => {
    const f = laying(d, (x) => ({ ...pool(x), once: true }));
    until(f, () => laidOf(f).length > 0 && laidOf(f).every((h) => h.phase === 'live'), 'the ground is live');
    const lay = laidOf(f);
    expect(lay.every((h) => h.once)).toBe(true);
    rest(f);
    expect(lay.map((h) => h.phase)).toEqual(lay.map(() => 'spent'));
    expect(standing(f)).toEqual([]);
    expect(bag(f).ground).toEqual([]);
  });

  it('a mark that travels, live at the rise, is a travelling band though it stays: it goes, and the ground laid with it that lies stays', () => {
    const f = laying(d, (x) => {
      const ring = x.fight.ring!;
      const from = { x: ring.x - R * 2, y: ring.y + R * 3 };
      const to = { x: ring.x + R * 2, y: ring.y + R * 3 };
      return {
        ...pool(x),
        marks: [...pool(x).marks, { kind: 'capsule' as const, x0: from.x, y0: from.y, x1: to.x, y1: to.y, r: R }],
        travels: { from, to, wideL: R * 2 },
      };
    });
    until(f, () => laidOf(f).length > 0 && laidOf(f).every((h) => h.phase === 'live'), 'the ground is live');
    const lay = laidOf(f);
    expect(lay).toHaveLength(3);
    expect(lay.every((h) => !h.once)).toBe(true);
    const band = lay[2]!;
    expect(bag(f).ground.find((g) => g.id === band.id)?.travel, 'the last mark travels').toBeDefined();
    rest(f);
    expect(band.phase).toBe('spent');
    expect(lay.slice(0, 2).map((h) => h.phase)).toEqual(['live', 'live']);
    expect(ids(standing(f))).toEqual(ids(lay.slice(0, 2)));
    expect(ids(bag(f).ground)).toEqual(ids(lay.slice(0, 2)));
  });
});
