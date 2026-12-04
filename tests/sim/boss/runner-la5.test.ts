// Cut Loose, the signature of the Draugr Sled-Robber (game-plan/boss-cards/LA5-frostpeak-pass.md l.158 to
// l.163): one describe a line of its card, Sees, Happens, Never, and the stronger form's line. Every expected
// number is read from the data by its name, never from the signature's file.
//
// Two ways: the signature's seams asked as the role asks them, to prove each answer; and the Sled's flight
// run through the role (the last describe), to prove the answers are played.
import { describe, expect, it, vi } from 'vitest';
import { tellSeconds } from '../../../src/sim/boss/role';
import type { Beat, BeatNow, Joint } from '../../../src/sim/boss/role';
import { runner, runnerOwn } from '../../../src/sim/boss/runner';
import type { RunnerKit } from '../../../src/sim/boss/runner';
import type { SimEvent } from '../../../src/sim/contract/index';
import { CUT_LOOSE, CUT_LOOSE_KEY, cutLoose, cutLooseOwn } from '../../../src/sim/boss/runner-la5';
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

type F = RoleFixture<RunnerKit>;
type Circle = { kind: 'circle'; x: number; y: number; r: number };
/** The Pass. */
const LAND = cutLoose().land;
const DATA = roleFixture((frame) => runner(frame, []), 'Runner', false, LAND).data;
const n = (name: Parameters<F['data']['number']>[0]) => DATA.number(name);
/** The release ring's time (LA5 l.159) and the Stalkers' arrival grace (l.160), by their names. */
const TELL = n('sled.cut_loose_tell_s');
const GRACE = n('sled.cut_loose_arrival_grace_s');
const far = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);
/** Where the two Stalkers burst free: on the rim of the sled's body, a quarter turn to each side of the way it heads. */
const sides = (s: Sled) => [Math.PI / 2, -Math.PI / 2].map((turn) => at(s.f.body.pos, runnerOwn(s.f.fight).head + turn, s.f.body.radius));
const SHARE = n('sled.cut_loose_share');

/** The Sled-Robber: the Runner's role with the Pass's signature. */
function sled(strong = false, land = LAND) {
  const sign = cutLoose();
  const f: F = roleFixture((frame) => runner(frame, [sign]), 'Runner', strong, land);
  f.answer = () => true;
  const seams = sign.seams;
  const joint: Joint = { next: 'rest', last: 'caltrop', nth: 1, step: 0, loop: 0 };
  return {
    f,
    sign,
    /** Its health set to a share of the whole. */
    hurtTo: (share: number) => {
      f.body.hp = f.body.maxHp * share;
    },
    hit: (now: BeatNow | null = null) => seams.hit!(f.state, f.ctx, f.fight, f.body, 1, now) as Beat | null,
    beat: () => seams.beat!(f.state, f.ctx, f.fight, f.body, joint),
    tick: (now: BeatNow) => seams.beatTick!(f.state, f.ctx, f.fight, f.body, now),
    /** Walk, by the settings: speed_walk of the riding speed the kit's Run is speed_run of. */
    walk: () => (f.kit.runLs / n('speed_run')) * n('speed_walk'),
  };
}
type Sled = ReturnType<typeof sled>;
const now = (s: Sled, phase: BeatNow['phase'], name = CUT_LOOSE): BeatNow => {
  const t = s.f.state.clock.tick;
  return { name, phase, from: t, until: t + 1, began: t };
};

describe('Cut Loose: its place', () => {
  it('is the Runner\'s signature of land 5, under its own key, and lays its state there at the fight\'s start', () => {
    const s = sled();
    expect(s.sign).toMatchObject({ land: LAND, role: 'Runner', name: CUT_LOOSE, key: CUT_LOOSE_KEY });
    expect(cutLooseOwn(s.f.fight)).toEqual({ cut: false, stalled: false });
    expect(JSON.parse(JSON.stringify(s.f.fight.own[CUT_LOOSE_KEY]))).toEqual(s.f.fight.own[CUT_LOOSE_KEY]);
  });
});

describe('Cut Loose, Sees (LA5 l.159)', () => {
  it('at sled.cut_loose_share of its health, not a hair above: a blow that leaves it there shows the ring', () => {
    const above = sled();
    above.hurtTo(SHARE + 1 / above.f.body.maxHp);
    expect(above.hit()).toBeNull();
    expect(above.beat()).toBeNull();
    expect(cutLooseOwn(above.f.fight).cut).toBe(false);
    const there = sled();
    there.hurtTo(SHARE);
    expect(there.hit()).not.toBeNull();
    expect(cutLooseOwn(there.f.fight).cut).toBe(true);
  });

  it('the ring: one neutral circle on the rim of its own body where it stands, for sled.cut_loose_tell_s, before what it broke off', () => {
    const s = sled();
    s.hurtTo(SHARE / 2);
    const beat = s.hit()!;
    expect(beat.name).toBe(CUT_LOOSE);
    expect(beat.marks).toHaveLength(1);
    expect(beat.marks[0]!.class).toBeNull();
    const ring = beat.marks[0]!.shape as Circle;
    expect(ring).toEqual({ kind: 'circle', x: s.f.body.pos.x, y: s.f.body.pos.y, r: s.f.body.radius });
    expect(beat.tellS).toBe(TELL);
    expect(beat.strikeS).toBe(0);
    expect(beat.openS).toBe(0);
    expect(beat.instead).toBe(false);
    expect(beat.by).toBe(s.f.body.id);
    expect(beat.face).toBeNull();
    expect(beat.clearOf).toBeNull();
  });

  it('health lost with no blow: the same ring at the loop\'s next joint', () => {
    const s = sled();
    s.hurtTo(SHARE);
    const beat = s.beat();
    expect(beat?.name).toBe(CUT_LOOSE);
    expect(beat?.marks[0]!.class).toBeNull();
    expect(cutLooseOwn(s.f.fight).cut).toBe(true);
  });

  it('once a fight: neither a later blow nor a later joint shows it again', () => {
    const s = sled();
    s.hurtTo(SHARE);
    expect(s.hit()).not.toBeNull();
    s.hurtTo(SHARE / 2);
    expect(s.hit()).toBeNull();
    expect(s.beat()).toBeNull();
  });

  it('a sled that already rides for the gate is not cut loose', () => {
    const s = sled();
    runnerOwn(s.f.fight).leaving = true;
    s.hurtTo(SHARE / 2);
    expect(s.hit()).toBeNull();
    expect(s.beat()).toBeNull();
    expect(cutLooseOwn(s.f.fight).cut).toBe(false);
  });
});

describe('Cut Loose, Happens (LA5 l.160)', () => {
  it('the Stalkers are the Runner\'s own helpers, its behaviour and its cap, when the role has not let them loose', () => {
    const s = sled();
    s.hurtTo(SHARE);
    const ring = s.f.fight.ring!;
    for (const p of sides(s)) expect(far(p, ring)).toBeLessThan(ring.r);
    const called = s.hit()!.helpers!;
    expect(called).toMatchObject({ behaviour: s.f.kit.helper, count: s.f.kit.helperCap, graceS: GRACE });
    expect(called.count).toBe(['left', 'right'].length);
    // Beside the sled: one at each side.
    expect(called.at).toHaveLength(called.count);
    called.at!.forEach((p, k) => expect(far(p, sides(s)[k]!)).toBeLessThan(NEAR));
  });

  it('a side of the sled beyond the ring wall: that Stalker comes at the wall', () => {
    const s = sled();
    const ring = s.f.fight.ring!;
    const p = at(ring, 0, ring.r - s.f.body.radius / 2);
    s.f.body.pos.x = p.x;
    s.f.body.pos.y = p.y;
    runnerOwn(s.f.fight).head = Math.PI / 2;
    s.hurtTo(SHARE);
    const [inner, outer] = [sides(s)[0]!, sides(s)[1]!];
    expect(far(outer, ring)).toBeGreaterThan(ring.r);
    const spots = s.hit()!.helpers!.at!;
    expect(far(spots[0]!, inner)).toBeLessThan(NEAR);
    expect(far(spots[1]!, at(ring, 0, ring.r))).toBeLessThan(NEAR);
  });

  it('a blow in the tell or the strike of an attack of the kit answers nothing: the slash is given at the joint after it, made where the sled then stands', () => {
    for (const phase of ['tell', 'strike'] as const) {
      const s = sled();
      s.hurtTo(SHARE);
      runnerOwn(s.f.fight).phase = phase;
      expect(s.hit()).toBeNull();
      expect(cutLooseOwn(s.f.fight).cut).toBe(false);
      // It rides on, and the joint comes.
      const ring = s.f.fight.ring!;
      s.f.body.pos.x = ring.x;
      s.f.body.pos.y = ring.y;
      runnerOwn(s.f.fight).phase = 'run';
      const beat = s.beat()!;
      expect(beat.marks[0]!.shape).toMatchObject({ x: ring.x, y: ring.y });
      beat.helpers!.at!.forEach((p, k) => expect(far(p, sides(s)[k]!)).toBeLessThan(NEAR));
    }
  });

  it('"replacing the 15 s helper call if not yet used": after the role\'s own call the slash frees none', () => {
    const s = sled();
    runnerOwn(s.f.fight).helped = true;
    s.hurtTo(SHARE);
    const beat = s.hit()!;
    expect(beat).not.toBeNull();
    expect(beat.helpers).toBeNull();
  });

  it('the stall: on the first tick after the ring\'s time, open sled.cut_loose_open_s, and Walk to the fight\'s end; not in the tell, and once', () => {
    const s = sled();
    s.hurtTo(SHARE);
    const beat = s.hit()!;
    expect(beat.recoveryS).toBe(n('sled.cut_loose_open_s'));
    expect(s.tick(now(s, 'tell'))).toBeNull();
    expect(cutLooseOwn(s.f.fight).stalled).toBe(false);
    expect(s.walk()).toBeLessThan(s.f.kit.runLs);
    expect(s.tick(now(s, 'recovery'))).toEqual({ openS: n('sled.cut_loose_open_s'), coins: 0, skip: 0, slowTo: s.walk() });
    expect(cutLooseOwn(s.f.fight).stalled).toBe(true);
    expect(s.tick(now(s, 'recovery'))).toBeNull();
  });

  it('a strike\'s tick gives the stall as well, and another beat\'s tick gives nothing', () => {
    const s = sled();
    s.hurtTo(SHARE);
    s.hit();
    expect(s.tick(now(s, 'recovery', 'another beat'))).toBeNull();
    expect(s.tick(now(s, 'strike'))?.openS).toBe(n('sled.cut_loose_open_s'));
  });
});

describe('Cut Loose, Never (LA5 l.162)', () => {
  it('never deals damage with the trace-slash cue: the beat has no danger mark and no strike', () => {
    const s = sled();
    s.hurtTo(SHARE);
    const beat = s.hit()!;
    expect(beat.marks.filter((m) => m.class !== null)).toHaveLength(0);
    expect(beat.strikeS).toBe(0);
  });
});

describe('Cut Loose, the stronger form (LA5 l.163)', () => {
  it('the Dread Sled-Robber is cut loose the same', () => {
    const s = sled(true);
    expect(runnerOwn(s.f.fight).strong).toBe(true);
    s.hurtTo(SHARE);
    const beat = s.hit()!;
    expect(beat.tellS).toBe(TELL);
    expect(s.tick(now(s, 'recovery'))?.slowTo).toBe(s.walk());
  });
});

describe('Cut Loose, through the role', () => {
  const bag = (s: Sled) => runnerOwn(s.f.fight);
  const slashing = (s: Sled) => bag(s).phase === 'beat' && bag(s).attack === CUT_LOOSE;
  /** The rider kept on its heels, so that the loop's attacks play. */
  const chase = (s: Sled) => rideTo(s.f, at(s.f.body.pos, bag(s).head + Math.PI, s.f.kit.gore.withinL / 2));
  /** A blow that leaves it at the share. */
  function blow(s: Sled): void {
    s.hurtTo(SHARE);
    s.f.role.hit!(s.f.state, s.f.ctx, s.f.fight, s.f.body, 1);
  }
  /** The flight run a little, then the blow, then on to the ring's first tick. */
  function atSlash(strong = false): Sled {
    const s = sled(strong);
    for (let k = 0; k < s.f.ctx.ticks(s.f.kit.caltrop.tellS); k++) {
      chase(s);
      tick(s.f);
    }
    blow(s);
    until(s.f, () => {
      if (!slashing(s)) chase(s);
      return slashing(s);
    }, 'the release ring');
    return s;
  }

  it('above the share nothing of it plays through a whole loop', () => {
    const s = sled();
    s.hurtTo(SHARE + 1 / s.f.body.maxHp);
    until(s.f, () => {
      chase(s);
      s.f.role.hit!(s.f.state, s.f.ctx, s.f.fight, s.f.body, 1);
      expect(slashing(s)).toBe(false);
      return bag(s).loop > 0;
    }, 'the second loop');
    expect(cutLooseOwn(s.f.fight)).toEqual({ cut: false, stalled: false });
    expect(s.f.calls.helpers).toHaveLength(0);
    expect(bag(s).pace).toBeNull();
  });

  it('the ring hurts nothing and is not open; at its time\'s end the helpers are loose and it stalls open sled.cut_loose_open_s; then it rides on at Walk to the fight\'s end', () => {
    for (const strong of [false, true]) {
      const s = atSlash(strong);
      const from = s.f.state.clock.tick;
      const tell = s.f.ctx.ticks(tellSeconds(s.f.data, bag(s), TELL));
      let hazards = 0;
      let open = 0;
      until(s.f, () => {
        hazards += standing(s.f).filter((h) => h.attack === CUT_LOOSE).length;
        open += s.f.fight.open ? 1 : 0;
        return s.f.state.clock.tick - from >= tell - 1;
      }, 'the last tick of the ring');
      expect(hazards).toBe(0);
      expect(open).toBe(0);
      expect(s.f.calls.helpers).toHaveLength(0);
      expect(cutLooseOwn(s.f.fight).stalled).toBe(false);
      tick(s.f);
      // The traces part.
      expect(s.f.fight.open).toBe(true);
      expect(cutLooseOwn(s.f.fight).stalled).toBe(true);
      expect(s.f.calls.helpers).toHaveLength(s.f.kit.helperCap);
      for (const h of s.f.calls.helpers) expect(h.behaviour).toBe(s.f.kit.helper);
      expect(bag(s).pace).toBe(s.walk());
      const stall = s.f.state.clock.tick;
      until(s.f, () => !s.f.fight.open, 'the stall ends');
      expect(s.f.state.clock.tick - stall).toBe(s.f.ctx.ticks(n('sled.cut_loose_open_s')));
      // On to the fight's end: where it flees (its run, its rest, its ride for the gate; an attack's charge is
      // the card's own pace) its stride is Walk's and never longer, through two bursts' time and more.
      const stride = s.walk() / s.f.data.stepHz;
      const long = s.f.ctx.ticks(s.f.kit.burstEveryS + s.f.kit.burstS) * 2;
      let fled = 0;
      let longest = 0;
      const need = s.f.ctx.ticks(s.f.kit.burstEveryS + s.f.kit.burstS);
      for (let k = 0; k < long * 4 && fled < need && bag(s).phase !== 'gone'; k++) {
        const was = { x: s.f.body.pos.x, y: s.f.body.pos.y };
        chase(s);
        tick(s.f);
        const phase = bag(s).phase;
        if (phase !== 'run' && phase !== 'rest' && phase !== 'gate') continue;
        fled += 1;
        longest = Math.max(longest, Math.hypot(s.f.body.pos.x - was.x, s.f.body.pos.y - was.y));
      }
      expect(fled).toBe(need);
      expect(longest).toBeLessThanOrEqual(stride * (1 + NEAR));
      expect(longest).toBeGreaterThan(stride * (1 - NEAR));
      expect(bag(s).pace).toBe(s.walk());
      // And it is cut loose once: another blow under the share shows no ring.
      s.hurtTo(SHARE / 2);
      s.f.role.hit!(s.f.state, s.f.ctx, s.f.fight, s.f.body, 1);
      for (let k = 0; k < long && bag(s).phase !== 'gone'; k++) {
        chase(s);
        tick(s.f);
        expect(slashing(s)).toBe(false);
      }
    }
  });

  it('after the role\'s own helper call the slash frees no more, and stalls the same', () => {
    const s = sled();
    until(s.f, () => {
      chase(s);
      return bag(s).helped;
    }, 'the role\'s own call');
    const called = s.f.calls.helpers.length;
    expect(called).toBeGreaterThan(0);
    expect(bag(s).leaving).toBe(false);
    blow(s);
    until(s.f, () => {
      chase(s);
      return cutLooseOwn(s.f.fight).stalled;
    }, 'the stall');
    expect(s.f.calls.helpers).toHaveLength(called);
    expect(s.f.fight.open).toBe(true);
  });

  it('never more than the cap\'s Stalkers in the fight (l.162): after an early slash the role\'s own call at runner.helpers_at_s comes no more, though the Stalkers fell before it', () => {
    for (const strong of [false, true]) {
      const s = atSlash(strong);
      expect(bag(s).helped).toBe(false);
      until(s.f, () => cutLooseOwn(s.f.fight).stalled, 'the stall');
      expect(bag(s).helped).toBe(true);
      expect(s.f.calls.helpers).toHaveLength(s.f.kit.helperCap);
      expect(s.f.state.clock.tick).toBeLessThan(s.f.ctx.ticks(s.f.kit.helpersAtS));
      // Both fall to the rider before the role's own time.
      for (const e of s.f.state.enemies) {
        if (e.form !== 'helper') continue;
        e.hp = 0;
        e.gone = true;
      }
      until(s.f, () => {
        chase(s);
        return bag(s).lived > s.f.ctx.ticks(s.f.kit.helpersAtS) || bag(s).leaving;
      }, 'past the role\'s own call');
      expect(bag(s).lived).toBeGreaterThan(s.f.ctx.ticks(s.f.kit.helpersAtS));
      expect(s.f.calls.helpers).toHaveLength(s.f.kit.helperCap);
    }
  });

  it('the Stalkers burst free beside the sled, with sled.cut_loose_arrival_grace_s of grace (l.160)', () => {
    for (const strong of [false, true]) {
      const s = atSlash(strong);
      const spots = sides(s);
      const ring = s.f.fight.ring!;
      // The ring shows where the sled stands, though the blow fell in an attack it rode on through.
      expect(bag(s).inter!.neutral).toEqual([{ kind: 'circle', x: s.f.body.pos.x, y: s.f.body.pos.y, r: s.f.body.radius }]);
      until(s.f, () => cutLooseOwn(s.f.fight).stalled, 'the stall');
      const loose = s.f.state.clock.tick;
      expect(s.f.calls.helpers).toHaveLength(spots.length);
      s.f.calls.helpers.forEach((h, k) => {
        const want = far(spots[k]!, ring) > ring.r ? at(ring, Math.atan2(spots[k]!.y - ring.y, spots[k]!.x - ring.x), ring.r) : spots[k]!;
        expect(far(h.mark, want)).toBeLessThan(NEAR);
      });
      const came = s.f.state.enemies.filter((e) => e.form === 'helper').map((e) => e.id);
      expect(came).toHaveLength(spots.length);
      expect(bag(s).graced).toEqual(came.map((id) => ({ id, until: loose + s.f.ctx.ticks(GRACE) })));
    }
  });

  it('in another land the same Runner is not cut loose', () => {
    const s = sled(false, LAND - 1);
    blow(s);
    for (let k = 0; k < s.f.ctx.ticks(s.f.kit.helpersAtS) / 2; k++) {
      chase(s);
      tick(s.f);
      expect(slashing(s)).toBe(false);
    }
    expect(bag(s).pace).toBeNull();
  });
});

describe('Cut Loose, its beat and its moment said (src/sim/boss/beats.ts, rules 2 and 3 of the seam)', () => {
  type Said = Extract<SimEvent, { type: 'attackBeat' }>;
  const bag = (s: Sled) => runnerOwn(s.f.fight);
  const slashing = (s: Sled) => bag(s).phase === 'beat' && bag(s).attack === CUT_LOOSE;
  const chase = (s: Sled) => rideTo(s.f, at(s.f.body.pos, bag(s).head + Math.PI, s.f.kit.gore.withinL / 2));
  /** The beats said under the slash's name. */
  const rings = (s: Sled) => s.f.ctx.events.filter((e): e is Said => e.type === 'attackBeat' && e.attack === CUT_LOOSE);
  /** The moment the data keys to the Sled-Robber whose cue the plan words so (game-plan/sound/cues.tsv), and the ticks it was said on. */
  const cue = (s: Sled, words: RegExp) => momentOf(s.f as unknown as BossFixture, words);
  const saidAt = (s: Sled, moment: string) => moments(s.f as unknown as BossFixture, moment).map((e) => e.tick);
  const SNAP = /the trace-snap is one shot at the slash/;
  /** The flight run a little, then the blow that leaves it at the share, then on to the ring's first tick. */
  function atSlash(): Sled {
    const s = sled();
    for (let k = 0; k < s.f.ctx.ticks(s.f.kit.caltrop.tellS); k++) {
      chase(s);
      tick(s.f);
    }
    s.hurtTo(SHARE);
    s.f.role.hit!(s.f.state, s.f.ctx, s.f.fight, s.f.body, 1);
    until(s.f, () => {
      if (slashing(s)) return true;
      chase(s);
      expect(rings(s)).toEqual([]);
      return false;
    }, 'the release ring');
    return s;
  }

  it('the release ring\'s tell is said by the signature, the ring being no hazard: once, on the tick the ring is laid (the role\'s beatLaid), as a tell that hurts nothing, at the sled, with the tick the ring ends', () => {
    const s = atSlash();
    const shown = s.f.state.clock.tick;
    const ends = shown + s.f.ctx.ticks(tellSeconds(s.f.data, bag(s), TELL));
    expect(rings(s)).toHaveLength(1);
    expect(rings(s)[0]).toMatchObject({ tick: shown, id: s.f.body.id, body: s.f.body.body, hazard: -1, class: 'none', beat: 'tell', pos: { ...s.f.body.pos }, liveAt: ends });
    let hazards = 0;
    until(s.f, () => {
      hazards += standing(s.f).filter((h) => h.attack === CUT_LOOSE).length;
      return cutLooseOwn(s.f.fight).stalled;
    }, 'the traces part');
    expect(s.f.state.clock.tick).toBe(ends);
    expect(hazards).toBe(0);
    until(s.f, () => !s.f.fight.open, 'the stall ends');
    expect(rings(s)).toHaveLength(1);
  });

  it('the trace-snap: said once on the tick the ring ends and the traces part, not in the ring\'s time, and never again to the fight\'s end', () => {
    const s = atSlash();
    const snap = cue(s, SNAP);
    until(s.f, () => {
      if (cutLooseOwn(s.f.fight).stalled) return true;
      expect(saidAt(s, snap)).toEqual([]);
      return false;
    }, 'the traces part');
    const parted = s.f.state.clock.tick;
    expect(saidAt(s, snap)).toEqual([parted]);
    s.hurtTo(SHARE / 2);
    s.f.role.hit!(s.f.state, s.f.ctx, s.f.fight, s.f.body, 1);
    const long = s.f.ctx.ticks(s.f.kit.burstEveryS + s.f.kit.burstS);
    for (let k = 0; k < long && bag(s).phase !== 'gone'; k++) {
      chase(s);
      tick(s.f);
    }
    expect(saidAt(s, snap)).toEqual([parted]);
    expect(rings(s)).toHaveLength(1);
  });

  it('above the share nothing of it is said through a whole loop', () => {
    const s = sled();
    const snap = cue(s, SNAP);
    s.hurtTo(SHARE + 1 / s.f.body.maxHp);
    until(s.f, () => {
      chase(s);
      s.f.role.hit!(s.f.state, s.f.ctx, s.f.fight, s.f.body, 1);
      return bag(s).loop > 0;
    }, 'the second loop');
    expect(rings(s)).toEqual([]);
    expect(saidAt(s, snap)).toEqual([]);
  });
});
