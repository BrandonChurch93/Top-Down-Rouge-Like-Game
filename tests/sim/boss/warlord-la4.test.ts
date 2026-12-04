// Outrider Fork, the signature of the Sand-Khan of the Jackals (game-plan/boss-cards/LA4-scorched-wastes.md
// l.156 to l.162): one describe a line of its card, Sees, Happens, Never, and the stronger form's line. Every
// expected number is read from the data by its name, never from the signature's file.
//
// Two ways: the signature's seams asked as the role asks them, on the role's own called guards, to prove each
// answer; and the Khan's whole loop run through the role (the last describe), to prove the answers are played.
import { describe, expect, it, vi } from 'vitest';
import type { Enemy, HazardShape, Vec } from '../../../src/sim/contract/index';
import { warlord, warlordOwn } from '../../../src/sim/boss/warlord';
import type { WarlordKit } from '../../../src/sim/boss/warlord';
import { OUTRIDER_FORK, OUTRIDER_FORK_KEY, forkOwn, outriderFork } from '../../../src/sim/boss/warlord-la4';
import { tellSeconds } from '../../../src/sim/boss/role';
import { NEAR, at, rideTo, roleFixture, standing, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { momentOf, moments } from './helpers';
import type { BossFixture } from './helpers';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule 1 of Dec 4, 2026, 1:22 AM MT, and his word of 3:17 AM MT, by J2's mail of 4:35 AM MT: no test
 * file stands on vitest's own 5,000). These tests ride the role's fixture, not the real loop, and read no
 * carried file; a loaded whole run has made such files many times slower. No number of the game.
 */
const ROLE_FIXTURE_MS = 60_000;
vi.setConfig({ testTimeout: ROLE_FIXTURE_MS });

type F = RoleFixture<WarlordKit>;
const n = (f: F, name: Parameters<F['data']['number']>[0]) => f.data.number(name);
/** The Wastes. */
const LAND = outriderFork().land;

const PLAIN = roleFixture((frame) => warlord(frame, []), 'Warlord', false, LAND);
/** The fork's side, its clear of the rider (LA4 l.157) and the opposite flank's pause (l.158), by their names. */
const SIDE = PLAIN.data.number('sandkhan.fork_side_L');
const CLEAR = PLAIN.data.number('sandkhan.fork_clear_L');
const PAUSE = PLAIN.data.number('sandkhan.fork_pause_s');
const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
const QUARTER = Math.PI / 2;
/**
 * The two ends of a trail. It takes every shape the contract has (HazardShape, the widest), so that it stands
 * when the role opens `marksOf`'s `neutral` and its `trails.shapes` from Shape (J2's word, row O895): a trail
 * that is no line fails here by its kind.
 */
const ends = (s: HazardShape): [Vec, Vec] => {
  if (s.kind !== 'capsule') throw new Error('a trail is a line');
  return [{ x: s.x0, y: s.y0 }, { x: s.x1, y: s.y1 }];
};

/** The Khan: the Warlord's role with the Wastes' signature; the rider at the ring's middle. */
function khan(strong = false) {
  const sign = outriderFork();
  const f: F = roleFixture((frame) => warlord(frame, [sign]), 'Warlord', strong, LAND);
  f.answer = () => true;
  rideTo(f, { x: f.fight.ring!.x, y: f.fight.ring!.y });
  const bag = warlordOwn(f.fight);
  const seams = sign.seams;
  const body = (id: number): Enemy => f.state.enemies.find((e) => e.id === id)!;
  return {
    f,
    sign,
    bag,
    body,
    tick: () => seams.tick!(f.state, f.ctx, f.fight, f.body),
    staggers: () => seams.staggers!(f.state, f.ctx, f.fight, f.body),
    marksOf: () => seams.marksOf!(f.state, f.ctx, f.fight, f.body),
    /** A guard falls to the rider. */
    fells: (id: number) => {
      body(id).hp = 0;
      body(id).gone = true;
    },
  };
}
type Khan = ReturnType<typeof khan>;
const windowTicks = (k: Khan) => k.f.ctx.ticks(n(k.f, 'sandkhan.fork_window_s'));
/** The Khan's first call played by the role to the tick its guards stand in the bag. */
function called(strong = false): Khan {
  const k = khan(strong);
  until(k.f, () => k.bag.guards.length > 0, 'the call brings its guards');
  return k;
}
/**
 * The same, and the signature's own state laid again as the fight's start lays it, so that the test asks its
 * seams by hand from the arrival on: the first ask is the arrival.
 */
function arrived(): Khan {
  const k = called(false);
  const fresh = forkOwn(khan().f.fight);
  Object.assign(forkOwn(k.f.fight), JSON.parse(JSON.stringify(fresh)));
  k.tick();
  return k;
}
const riders = (k: Khan) => forkOwn(k.f.fight).riders;

/** The Khan at the lock of his first call: the role has asked for the fork's marks. */
function atLock(strong = false): Khan {
  const k = khan(strong);
  until(k.f, () => k.bag.attack === 'call' && k.bag.phase === 'tell', 'the call locks');
  return k;
}

/** His back to the wall, facing the ring's middle; the rider on that line, `away` before him. */
function backToWall(away: number): Khan {
  const k = khan();
  const ring = k.f.fight.ring!;
  const p = at(ring, Math.PI, ring.r - k.f.body.radius);
  k.f.body.pos.x = p.x;
  k.f.body.pos.y = p.y;
  k.bag.aim = 0;
  rideTo(k.f, at(p, 0, away));
  return k;
}

/** He stands at the ring's middle, facing along the first axis: both of the fork's marks lie inside the wall. */
function midRing(): Khan {
  const k = khan();
  const ring = k.f.fight.ring!;
  k.f.body.pos.x = ring.x;
  k.f.body.pos.y = ring.y;
  k.bag.aim = 0;
  expect(SIDE).toBeLessThan(ring.r);
  return k;
}
/** A place beyond the ring wall brought to it, as the role brings an entry mark (warlord.ts, startCall). */
function toWall(k: Khan, p: Vec): Vec {
  const ring = k.f.fight.ring!;
  return far(p, ring) > ring.r ? at(ring, Math.atan2(p.y - ring.y, p.x - ring.x), ring.r) : p;
}

describe('Outrider Fork: its place', () => {
  it('is the Warlord\'s signature of land 4, under its own key, and lays its state there at the fight\'s start', () => {
    const k = khan();
    expect(k.sign).toMatchObject({ land: LAND, role: 'Warlord', name: OUTRIDER_FORK, key: OUTRIDER_FORK_KEY });
    expect(forkOwn(k.f.fight)).toMatchObject({ seen: [], fork: [], flank: [], broken: [], riders: [], shut: true, snapped: false });
    expect(JSON.parse(JSON.stringify(k.f.fight.own[OUTRIDER_FORK_KEY]))).toEqual(k.f.fight.own[OUTRIDER_FORK_KEY]);
  });
});

describe('Outrider Fork: Sees (l.157)', () => {
  it('the call brings its guards: the first guard of each of the two arms is an Outrider, from that tick', () => {
    const k = arrived();
    const ids = k.bag.guards.map((g) => g.id);
    expect(ids.length).toBeGreaterThan(riders(k).length);
    expect(riders(k)).toEqual(ids.slice(0, riders(k).length));
    expect(new Set(riders(k)).size).toBe(['left', 'right'].length);
    expect(forkOwn(k.f.fight)).toMatchObject({ from: k.f.state.clock.tick, shut: false, snapped: false, seen: ids });
  });

  it('a call that brings fewer guards than the fork has arms has as many Outriders; a later call\'s fork takes the first one\'s place', () => {
    const k = called();
    const all = [...k.bag.guards];
    Object.assign(forkOwn(k.f.fight), JSON.parse(JSON.stringify(forkOwn(khan().f.fight))));
    k.bag.guards = all.slice(0, 1);
    k.tick();
    expect(riders(k)).toEqual([all[0]!.id]);
    k.fells(all[0]!.id);
    k.f.state.clock.tick += 1;
    k.bag.guards = all;
    k.tick();
    expect(riders(k)).toEqual(all.slice(1, 1 + riders(k).length).map((g) => g.id));
    expect(forkOwn(k.f.fight)).toMatchObject({ from: k.f.state.clock.tick, shut: false, snapped: false });
    expect(k.staggers()).toBeNull();
  });

  it('the V-fork: an entry mark sandkhan.fork_side_L to his left and one to his right of the way he faces, each given twice; two neutral trails from one place of the wall behind him, for sandkhan.fork_trail_s', () => {
    for (const strong of [false, true]) {
      const k = atLock(strong);
      const body = k.f.body.pos;
      const ring = k.f.fight.ring!;
      const left = toWall(k, at(body, k.bag.aim + QUARTER, SIDE));
      const right = toWall(k, at(body, k.bag.aim - QUARTER, SIDE));
      expect(k.bag.marks).toHaveLength(['left', 'right'].length * ['an Outrider', 'a regular guard'].length);
      k.bag.marks.forEach((m, i) => {
        const want = i % 2 === 0 ? left : right;
        expect(far(m, want)).toBeLessThan(NEAR);
        expect(far(m, k.f.state.rider.pos)).toBeGreaterThanOrEqual(CLEAR);
      });
      expect(forkOwn(k.f.fight).fork.map((m) => m.arm)).toEqual([0, 1]);
      const trails = k.bag.trails!;
      expect(trails.shapes).toHaveLength(['left', 'right'].length);
      const [point, toLeft] = ends(trails.shapes[0]!);
      const [same, toRight] = ends(trails.shapes[1]!);
      expect(same).toEqual(point);
      expect(far(point, ring)).toBeCloseTo(ring.r);
      // Straight behind him: on his facing line, on the far side of him from the rider.
      expect(far(point, at(body, k.bag.aim + Math.PI, far(point, body)))).toBeLessThan(NEAR);
      expect(far(toLeft, left)).toBeLessThan(NEAR);
      expect(far(toRight, right)).toBeLessThan(NEAR);
      expect(trails.until - trails.from).toBe(k.f.ctx.ticks(n(k.f, 'sandkhan.fork_trail_s')));
      // The guards step out no sooner than the trails end (the role's pick, warlord.ts startCall).
      const tell = Math.max(tellSeconds(k.f.data, k.bag, k.f.kit.call.tellS), n(k.f, 'sandkhan.fork_trail_s'));
      expect(k.bag.until - k.bag.from).toBe(k.f.ctx.ticks(tell));
    }
  });

  it('each arm delivers its Outrider and one regular guard: the first guard that came by each arm is the Outrider', () => {
    for (const strong of [false, true]) {
      const k = atLock(strong);
      const marks = forkOwn(k.f.fight).fork.map((m) => ({ ...m }));
      until(k.f, () => k.bag.guards.length > 0, 'the call brings its guards');
      tick(k.f);
      const ids = k.bag.guards.map((g) => g.id);
      expect(ids).toHaveLength(Math.min(k.f.kit.call.guards, k.f.kit.helperCap, marks.length * ['an Outrider', 'a regular guard'].length));
      const flank = forkOwn(k.f.fight).flank;
      expect(flank.map((g) => g.id)).toEqual(ids);
      for (const g of flank) {
        const here = k.body(g.id).pos;
        const mine = marks.find((m) => m.arm === g.arm)!;
        for (const m of marks) expect(far(here, mine)).toBeLessThanOrEqual(far(here, m));
      }
      for (const m of marks) expect(flank.filter((g) => g.arm === m.arm).length).toBeGreaterThan(0);
      expect(riders(k)).toEqual(marks.map((m) => flank.find((g) => g.arm === m.arm)!.id));
      // The fork's marks are spent once its guards came: the next call lays its own.
      expect(forkOwn(k.f.fight).fork).toEqual([]);
    }
  });

  it('a mark beyond the ring wall is brought to the wall, and its trail ends on it', () => {
    const k = backToWall(SIDE + CLEAR);
    const ring = k.f.fight.ring!;
    const laid = k.marksOf()!;
    expect(laid.neutral).toHaveLength(['left', 'right'].length);
    laid.neutral.forEach((trail, arm) => {
      const raw = at(k.f.body.pos, arm === 0 ? QUARTER : -QUARTER, SIDE);
      expect(far(raw, ring)).toBeGreaterThan(ring.r);
      const mark = laid.marks[arm]!;
      expect(far(mark, ring)).toBeCloseTo(ring.r);
      // On the line from the ring's middle through the place the card names.
      expect(far(mark, at(ring, Math.atan2(raw.y - ring.y, raw.x - ring.x), ring.r))).toBeLessThan(NEAR);
      expect(ends(trail)[1]).toEqual(mark);
    });
  });
});

describe('Outrider Fork: Happens (l.158), Can do (l.159)', () => {
  it('either Outrider felled in sandkhan.fork_window_s of arrival: the Khan drops into the opening of sandkhan.fork_open_s, once', () => {
    for (const which of [0, 1]) {
      const k = arrived();
      expect(k.staggers()).toBeNull();
      k.fells(riders(k)[which]!);
      k.f.state.clock.tick += 1;
      k.tick();
      expect(forkOwn(k.f.fight)).toMatchObject({ snapped: true, shut: true });
      // No fork was laid (the signature's state was laid again after the lock): no flank is known, so no glow falls and nobody is paused.
      expect(k.staggers()).toEqual({ openS: n(k.f, 'sandkhan.fork_open_s'), noGlow: [], noHaste: true });
      expect(k.staggers()).toBeNull();
      // The other falls too: the fork is spent.
      for (const id of riders(k)) k.fells(id);
      k.f.state.clock.tick += 1;
      k.tick();
      expect(k.staggers()).toBeNull();
    }
  });

  it('a guard that is no Outrider falls: nothing', () => {
    const k = arrived();
    const other = k.bag.guards.map((g) => g.id).find((id) => !riders(k).includes(id))!;
    k.fells(other);
    k.f.state.clock.tick += 1;
    k.tick();
    expect(forkOwn(k.f.fight)).toMatchObject({ snapped: false, shut: false });
    expect(k.staggers()).toBeNull();
  });

  it('on the window\'s last tick it counts; one tick later the window is shut', () => {
    for (const [late, snaps] of [[0, true], [1, false]] as const) {
      const k = arrived();
      k.f.state.clock.tick = forkOwn(k.f.fight).from + windowTicks(k) + late;
      k.fells(riders(k)[0]!);
      k.tick();
      expect(forkOwn(k.f.fight).snapped, `${late} ticks late`).toBe(snaps);
      expect(k.staggers() !== null).toBe(snaps);
      expect(forkOwn(k.f.fight).shut).toBe(true);
    }
  });

  it('before W2 fires: the Roar\'s tell leaves the window open, its strike shuts it for good', () => {
    const k = arrived();
    k.bag.attack = 'roar';
    k.bag.phase = 'tell';
    k.f.state.clock.tick += 1;
    k.tick();
    expect(forkOwn(k.f.fight).shut).toBe(false);
    k.bag.phase = 'strike';
    k.tick();
    expect(forkOwn(k.f.fight).shut).toBe(true);
    k.bag.phase = 'recovery';
    k.fells(riders(k)[0]!);
    k.f.state.clock.tick += 1;
    k.tick();
    expect(k.staggers()).toBeNull();
    // Another attack's strike shuts nothing.
    const other = arrived();
    other.bag.attack = 'call';
    other.bag.phase = 'strike';
    other.tick();
    expect(forkOwn(other.f.fight).shut).toBe(false);
  });

  it('the snapped tether takes the opposite flank\'s glow, pauses that flank\'s guards sandkhan.fork_pause_s, and takes the haste of the Roar that follows', () => {
    for (const which of [0, 1]) {
      // The role's call with the fork laid; the signature's seams asked by hand from the arrival on.
      const k = called();
      k.tick();
      const flank = forkOwn(k.f.fight).flank.map((g) => ({ ...g }));
      const fell = riders(k)[which]!;
      const arm = flank.find((g) => g.id === fell)!.arm;
      const other = flank.filter((g) => g.arm !== arm).map((g) => g.id);
      expect(other.length).toBeGreaterThan(0);
      expect(other).not.toContain(fell);
      for (const id of other) expect(flank.find((g) => g.id === id)!.arm).toBe(['left', 'right'].length - 1 - arm);
      k.fells(fell);
      k.f.state.clock.tick += 1;
      k.tick();
      expect(k.staggers()).toEqual({ openS: n(k.f, 'sandkhan.fork_open_s'), noGlow: other, noHaste: true, hold: { ids: other, s: PAUSE } });
      expect(k.staggers()).toBeNull();
    }
  });
});

describe('Outrider Fork: Never (l.160)', () => {
  it('the opening topples no standard and moves him nowhere; the fork lays no hazard', () => {
    const k = arrived();
    k.fells(riders(k)[0]!);
    k.tick();
    const fall = k.staggers()!;
    expect(fall.toppled).toBeFalsy();
    expect(fall.at).toBeUndefined();
    expect(standing(k.f).filter((h) => h.attack === OUTRIDER_FORK)).toHaveLength(0);
  });

  it('never a trail or an entry mark on top of the rider: an arm whose mark or trail comes nearer him than sandkhan.fork_clear_L is left out whole', () => {
    // The rider by the left mark: the left arm is left out, the right stands, twice.
    const k = midRing();
    const left = at(k.f.body.pos, k.bag.aim + QUARTER, SIDE);
    const right = at(k.f.body.pos, k.bag.aim - QUARTER, SIDE);
    for (const [away, arms] of [[CLEAR * (1 - NEAR), [1]], [CLEAR * (1 + NEAR), [0, 1]]] as const) {
      rideTo(k.f, at(left, k.bag.aim, away));
      const laid = k.marksOf()!;
      expect(forkOwn(k.f.fight).fork.map((m) => m.arm), `${away} from the left mark`).toEqual(arms);
      expect(laid.neutral).toHaveLength(arms.length);
      expect(laid.marks).toHaveLength(arms.length * 2);
      for (const m of laid.marks) expect(far(m, k.f.state.rider.pos)).toBeGreaterThanOrEqual(CLEAR);
      if (arms.length === 1) for (const m of laid.marks) expect(far(m, right)).toBeLessThan(NEAR);
    }
    // His back to the wall and the rider close before him: both trails pass by the rider, no arm is left,
    // and the kit's own marks stand.
    const near = backToWall(CLEAR / 2);
    for (const side of [QUARTER, -QUARTER]) expect(far(at(near.f.body.pos, side, SIDE), near.f.state.rider.pos)).toBeGreaterThan(CLEAR);
    expect(near.marksOf()).toBeNull();
    expect(forkOwn(near.f.fight).fork).toEqual([]);
    // A fight with no ring has no wall behind him: no fork.
    const bare = midRing();
    bare.f.fight.ring = null;
    expect(bare.marksOf()).toBeNull();
    expect(forkOwn(bare.f.fight).fork).toEqual([]);
  });

  it('the trails are no hazard: through the call\'s tell nothing of the fork stands among the fight\'s marks', () => {
    const k = khan();
    until(k.f, () => k.bag.attack === 'call' && k.bag.phase === 'tell', 'the call locks');
    expect(k.bag.trails).not.toBeNull();
    until(k.f, () => {
      expect(standing(k.f)).toHaveLength(0);
      return k.bag.guards.length > 0;
    }, 'the guards arrive');
  });

  it('before any call there is no fork: nothing is watched', () => {
    const k = khan();
    k.tick();
    expect(forkOwn(k.f.fight)).toMatchObject({ riders: [], shut: true, snapped: false });
    expect(k.staggers()).toBeNull();
  });
});

describe('Outrider Fork, through the role', () => {
  /** The role's call played, and one tick more: the signature has seen the guards arrive. */
  function forked(strong = false): Khan {
    const k = called(strong);
    tick(k.f);
    expect(riders(k)).toHaveLength(['left', 'right'].length);
    expect(forkOwn(k.f.fight).from).toBe(k.f.state.clock.tick);
    return k;
  }
  /** How many ticks it stands open before the loop's own opening, from now to the loop's end. */
  function openBeforeTheOpening(k: Khan): number {
    const loop = k.bag.loop;
    let open = 0;
    until(k.f, () => {
      if (k.f.fight.open && k.bag.phase !== 'opening') open += 1;
      return k.bag.loop > loop;
    }, 'the loop ends');
    return open;
  }

  it('an Outrider felled in the window: the Khan stands open sandkhan.fork_open_s, and the loop goes on to its Roar', () => {
    for (const strong of [false, true]) {
      const k = forked(strong);
      k.fells(riders(k)[1]!);
      until(k.f, () => k.f.fight.open, 'he opens');
      const from = k.f.state.clock.tick;
      until(k.f, () => !k.f.fight.open, 'the opening ends');
      expect(k.f.state.clock.tick - from).toBe(k.f.ctx.ticks(n(k.f, 'sandkhan.fork_open_s')));
      until(k.f, () => k.bag.attack === 'roar', 'the Roar');
      expect(openBeforeTheOpening(k)).toBe(0);
    }
  });

  it('with the fork laid: the broken flank\'s glow falls while he stands open, its guards are paused sandkhan.fork_pause_s, and the Roar that follows hastes no guard', () => {
    for (const strong of [false, true]) {
      const k = called(strong);
      tick(k.f);
      const flank = forkOwn(k.f.fight).flank.map((g) => ({ ...g }));
      const fell = riders(k)[0]!;
      const other = flank.filter((g) => g.arm !== flank.find((x) => x.id === fell)!.arm).map((g) => g.id);
      expect(other.length).toBeGreaterThan(0);
      k.fells(fell);
      until(k.f, () => k.f.fight.open, 'he opens');
      const from = k.f.state.clock.tick;
      expect(k.bag.noGlow).toEqual(other);
      expect(k.bag.paused).toEqual(other.map((id) => ({ id, until: from + k.f.ctx.ticks(PAUSE) })));
      expect(k.bag.noHaste).toBe(true);
      until(k.f, () => !k.f.fight.open, 'the opening ends');
      expect(k.f.state.clock.tick - from).toBe(k.f.ctx.ticks(n(k.f, 'sandkhan.fork_open_s')));
      until(k.f, () => k.bag.attack === 'roar', 'the Roar');
      expect(k.bag.noGlow).toEqual([]);
      let hasted = 0;
      until(k.f, () => {
        hasted += k.bag.hasted.length;
        return k.bag.attack !== 'roar';
      }, 'the Roar ends');
      expect(hasted).toBe(0);
      // The same Khan with no Outrider felled: his Roar hastes the guards its gust passes.
      const whole = called(strong);
      until(whole.f, () => whole.bag.attack === 'roar', 'the Roar');
      until(whole.f, () => {
        hasted += whole.bag.hasted.length;
        return whole.bag.attack !== 'roar';
      }, 'the Roar ends');
      expect(hasted).toBeGreaterThan(0);
    }
  });

  it('no Outrider felled: no opening but the loop\'s own', () => {
    const k = forked();
    expect(openBeforeTheOpening(k)).toBe(0);
  });

  it('an Outrider felled after the window, or after W2 fired: no opening but the loop\'s own', () => {
    const k = forked();
    until(k.f, () => forkOwn(k.f.fight).shut, 'the window shuts');
    for (const id of riders(k)) k.fells(id);
    expect(openBeforeTheOpening(k)).toBe(0);
  });
});

describe('Outrider Fork, its moment said (src/sim/boss/beats.ts, rule 3 of the seam)', () => {
  /** The moment the data keys to the Khan whose cue the plan words so (game-plan/sound/cues.tsv), and the ticks it was said on. */
  const cue = (k: Khan, words: RegExp) => momentOf(k.f as unknown as BossFixture, words);
  const saidAt = (k: Khan, moment: string) => moments(k.f as unknown as BossFixture, moment).map((m) => m.tick);
  const SNAP = /Outrider falls and its ribbon parts/;

  it('the tether snap (l.157 "a resonant snapped bronze chime when an Outrider falls"): said once an Outrider, on the first tick the Khan is moved with it fallen; the other\'s fall chimes too', () => {
    const k = called();
    const snap = cue(k, SNAP);
    // The signature sees the guards on the first tick the role is moved with them in its bag.
    tick(k.f);
    expect(riders(k)).toHaveLength(['left', 'right'].length);
    expect(saidAt(k, snap)).toEqual([]);
    k.fells(riders(k)[0]!);
    tick(k.f);
    const first = k.f.state.clock.tick;
    expect(saidAt(k, snap)).toEqual([first]);
    tick(k.f);
    expect(saidAt(k, snap)).toEqual([first]);
    k.fells(riders(k)[1]!);
    tick(k.f);
    expect(saidAt(k, snap)).toEqual([first, k.f.state.clock.tick]);
    for (let i = 0; i < windowTicks(k); i++) tick(k.f);
    expect(saidAt(k, snap)).toHaveLength(riders(k).length);
  });

  it('a guard that is no Outrider falls: nothing is said', () => {
    const k = called();
    const snap = cue(k, SNAP);
    tick(k.f);
    expect(riders(k)).toHaveLength(['left', 'right'].length);
    const other = k.bag.guards.map((g) => g.id).find((id) => !riders(k).includes(id))!;
    k.fells(other);
    tick(k.f);
    tick(k.f);
    expect(saidAt(k, snap)).toEqual([]);
  });

  it('the ribbon is the Outrider\'s, the window the opening\'s (l.158): one that falls after the window chimes, and opens nothing', () => {
    const k = arrived();
    const snap = cue(k, SNAP);
    k.f.state.clock.tick = forkOwn(k.f.fight).from + windowTicks(k) + 1;
    k.tick();
    expect(forkOwn(k.f.fight).shut).toBe(true);
    k.fells(riders(k)[0]!);
    k.f.state.clock.tick += 1;
    k.tick();
    expect(saidAt(k, snap)).toEqual([k.f.state.clock.tick]);
    expect(forkOwn(k.f.fight).snapped).toBe(false);
    expect(k.staggers()).toBeNull();
  });
});
