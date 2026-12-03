// Outrider Fork, the signature of the Sand-Khan of the Jackals (game-plan/boss-cards/LA4-scorched-wastes.md
// l.156 to l.162): one describe a line of its card, Sees, Happens, Never, and the stronger form's line. Every
// expected number is read from the data by its name, never from the signature's file.
//
// Two ways: the signature's seams asked as the role asks them, on the role's own called guards, to prove each
// answer; and the Khan's whole loop run through the role (the last describe), to prove the answers are played.
import { describe, expect, it } from 'vitest';
import type { Enemy } from '../../../src/sim/contract/index';
import { warlord, warlordOwn } from '../../../src/sim/boss/warlord';
import type { WarlordKit } from '../../../src/sim/boss/warlord';
import { OUTRIDER_FORK, OUTRIDER_FORK_KEY, forkOwn, outriderFork } from '../../../src/sim/boss/warlord-la4';
import { rideTo, roleFixture, standing, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';

type F = RoleFixture<WarlordKit>;
const n = (f: F, name: Parameters<F['data']['number']>[0]) => f.data.number(name);
/** The Wastes. */
const LAND = outriderFork().land;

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
  const k = called();
  const fresh = forkOwn(khan().f.fight);
  Object.assign(forkOwn(k.f.fight), JSON.parse(JSON.stringify(fresh)));
  k.tick();
  return k;
}
const riders = (k: Khan) => forkOwn(k.f.fight).riders;

describe('Outrider Fork: its place', () => {
  it('is the Warlord\'s signature of land 4, under its own key, and lays its state there at the fight\'s start', () => {
    const k = khan();
    expect(k.sign).toMatchObject({ land: LAND, role: 'Warlord', name: OUTRIDER_FORK, key: OUTRIDER_FORK_KEY });
    expect(forkOwn(k.f.fight)).toMatchObject({ seen: [], riders: [], shut: true, snapped: false });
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

  it.todo('the V-fork: two entry marks "4.0 L left and right of the Khan", "at least 2.0 L from the rider", and the neutral trails to them for sandkhan.fork_trail_s (LA4 l.157): both lengths have no name (asked of the data agent) and the role lays a call\'s marks itself (asked of its owner)');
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
      expect(k.staggers()).toEqual({ openS: n(k.f, 'sandkhan.fork_open_s') });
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

  it.todo('the snapped tether collapses the opposite flank\'s banner guard buff, pauses that flank\'s guards "for 1.0 s" (no name, asked of the data agent) and cancels the W2 haste queued next (LA4 l.158): the role\'s guards and Roar, no seam reaches them (asked of its owner)');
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
