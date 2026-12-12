// Pin the Shadow, the signature of the Hob Horse-Thief (game-plan/boss-cards/LA7-gloaming-glade.md l.192 to
// l.197): one describe a line of its card, Sees, Happens, Can do, Never. Every expected number is read from
// the data by its name, never from the role's kit or the signature's file.
//
// The role asks at every seam of the signature (`begin`, `tick`, `holds`, `shies`), and the tests ride the
// role's own loop: the knight keeps close behind the horse, so that its Burr Spill and its Pin Flick are
// played, and is put on the shadow's head where a test pins it.
//
// One number of l.193 had no name in the data until its DV16 (`horsethief.shadow_head_L`, main 4d7e88cd).
// The data names it since, so every test here runs on the plan's own number and none on a stand-in (the
// keeper's row O264). What the signature does on a data set that does not name it is still proved, by the
// last describe but one, on the data with that one name taken away.
import { describe, expect, it, vi } from 'vitest';
import { buildData } from '../../../src/sim/contract/index';
import type { SimData } from '../../../src/sim/contract/index';
import type { Hazard } from '../../../src/sim/contract/index';
import { runner, runnerOwn } from '../../../src/sim/boss/runner';
import type { RunnerKit } from '../../../src/sim/boss/runner';
import { PIN_THE_SHADOW_KEY, pinTheShadow, shadowOf, shadowOwn } from '../../../src/sim/boss/runner-la7';
import { NEAR, at, rideTo, standing, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { bareTells, cueAsks, landFixture, named, saidAt } from './signs-b-helpers';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of Dec 4,
// 2026, 1:22 AM MT, and his word of 3:17 AM MT: no test file stands on vitest's own 5,000). Its ground: these
// tests ride a fixture, a second or two the file on a quiet machine, and a whole run on two cores under load
// has made such files many times slower; no limit nobody named may redden it. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

type F = RoleFixture<RunnerKit>;
type P = { x: number; y: number };

const LAND = 7;
const HEAD = 'horsethief.shadow_head_L';
const real = buildData();
/** The data with the one name of the head's length taken away (a stage of the test): asked for it, it throws. */
const NAMELESS: SimData = {
  ...real,
  number: (name) => {
    if (name === HEAD) throw new Error(`the data of this test holds no ${HEAD}`);
    return real.number(name);
  },
};

/** The Horse-Thief: the Runner's role with the Glade's signature. */
const thief = (strong = false, data = real): F => landFixture((frame) => runner(frame, [pinTheShadow()]), LAND, 'Runner', strong, data);
/** The role with no signature handed in. */
const plain = (strong = false): F => landFixture(runner, LAND, 'Runner', strong, real);
const own = (f: F) => runnerOwn(f.fight);
const shadow = (f: F) => shadowOwn(f.fight);
const n = (f: F, name: string) => f.data.number(name as Parameters<F['data']['number']>[0]);
const far = (a: P, b: P) => Math.hypot(a.x - b.x, a.y - b.y);
const stretchTicks = (f: F) => f.ctx.ticks(n(f, 'horsethief.shadow_s'));
const pinnedTicks = (f: F) => f.ctx.ticks(n(f, 'horsethief.pinned_open_s'));
const footprint = (f: F) => n(f, 'rider_body_radius_L');
/** The marks of the Horse-Thief's own that show or are live. */
const marks = (f: F): Hazard[] => standing(f).filter((h) => h.ownerId === f.body.id);

/** A place straight behind the horse, so far from its middle. */
const behind = (f: F, away: number): P => at(f.body.pos, own(f).head + Math.PI, away);
/** Close on its tail: his body against the horse's, far short of the shadow's head. */
const close = (f: F) => f.body.radius + footprint(f);

/** One world tick with the knight close on its tail (or where the test puts him). */
function step(f: F, where?: P): void {
  rideTo(f, where ?? behind(f, close(f)));
  tick(f);
}

/** Ticks on its tail until a thing holds; throws if it never does. Gives the ticks run. */
function run(f: F, holds: () => boolean, what: string): number {
  const limit = f.ctx.ticks(n(f, 'level_length_s'));
  for (let i = 0; i < limit; i++) {
    if (holds()) return i;
    step(f);
  }
  throw new Error(`never reached: ${what}`);
}

/** On its tail until the shadow stretches: the stretch, on its first tick. */
function stretched(f: F) {
  run(f, () => shadow(f).stretch !== null, 'the shadow stretches');
  return shadow(f).stretch!;
}

/** The middle of the stretched shadow's head, and its far end. */
function head(f: F) {
  const s = shadowOf(f.ctx, f.fight, f.body);
  if (!s) throw new Error('the shadow is not stretched');
  return s;
}

/** The knight rides onto the middle of the shadow's head: the tick of the pin. */
function pin(f: F): void {
  step(f, head(f).head);
}

describe('Pin the Shadow, Sees (LA7 l.193)', () => {
  it('once each loop, in the rest after Pin Flick, the shadow stretches and stays so for horsethief.shadow_s, in both forms', () => {
    for (const strong of [false, true]) {
      const f = thief(strong);
      expect(f.fight.own[PIN_THE_SHADOW_KEY]).toEqual({ owed: null, stretch: null, pinned: false });
      const began: { loop: number; step: number; ticks: number; after: string }[] = [];
      let last = '';
      let flickAt = -1;
      run(f, () => {
        const o = own(f);
        if (o.attack) last = o.attack;
        if (o.attack === 'flick') flickAt = o.step;
        const s = shadow(f).stretch;
        if (s) {
          expect(o.phase).toBe('rest');
          expect(o.step).toBe(flickAt);
          if (s.from === f.state.clock.tick) began.push({ loop: o.loop, step: o.step, ticks: s.until - s.from, after: last });
          expect(f.state.clock.tick).toBeLessThan(s.until);
        }
        return o.loop >= 2;
      }, 'two loops');
      expect(began).toEqual([0, 1].map((loop) => ({ loop, step: flickAt, ticks: stretchTicks(f), after: 'flick' })));
    }
  });

  it('it stretches straight out behind the horse to horsethief.shadow_length_L, its head the last part of it, and moves with the horse', () => {
    const f = thief();
    stretched(f);
    const seen: P[] = [];
    run(f, () => {
      if (!shadow(f).stretch) return true;
      const s = head(f);
      const back = { x: Math.cos(own(f).head + Math.PI), y: Math.sin(own(f).head + Math.PI) };
      const long = n(f, 'horsethief.shadow_length_L');
      expect(far(s.end, at(f.body.pos, own(f).head + Math.PI, long))).toBeLessThan(NEAR * NEAR);
      expect(far(s.end, f.body.pos)).toBeCloseTo(long, 9);
      // The head's middle: half the head's length short of the far end, on the shadow's own line.
      expect(far(s.head, s.end)).toBeCloseTo(n(f, HEAD) / 2, 9);
      expect(far(s.head, f.body.pos)).toBeCloseTo(long - n(f, HEAD) / 2, 9);
      expect((s.head.x - f.body.pos.x) * back.y - (s.head.y - f.body.pos.y) * back.x).toBeCloseTo(0, 9);
      seen.push({ ...s.end });
      return false;
    }, 'the shadow shrinks back');
    expect(seen).toHaveLength(stretchTicks(f));
    expect(far(seen[0]!, seen[seen.length - 1]!)).toBeGreaterThan(n(f, 'horsethief.shadow_length_L'));
  });

  it('the rest lasts as long as the stretch: the next attack is told after the shadow has shrunk back; the role with no signature rests the land\'s rest', () => {
    const f = thief();
    const s = stretched(f);
    const restBegan = own(f).from;
    run(f, () => own(f).phase !== 'rest', 'the rest ends');
    expect(f.state.clock.tick).toBe(s.until);
    expect(shadow(f).stretch).toBeNull();
    expect(s.until - restBegan).toBeGreaterThan(stretchTicks(f));
    const p = plain();
    run(p, () => own(p).phase === 'rest' && own(p).step === own(f).step - 1, 'the plain rest after the Pin Flick');
    const rest = run(p, () => own(p).phase !== 'rest', 'the plain rest ends');
    expect(rest).toBe(p.ctx.ticks(real.numbers('boss_rest_by_land_s')[LAND - 1]!));
    expect(p.fight.own[PIN_THE_SHADOW_KEY]).toBeUndefined();
  });

  it('the shadow is neutral: no hazard is laid for it, and the signature\'s state is plain data', () => {
    const f = thief();
    stretched(f);
    expect(f.state.hazards.filter((h) => h.phase !== 'spent')).toEqual([]);
    expect(JSON.parse(JSON.stringify(f.fight.own[PIN_THE_SHADOW_KEY]))).toEqual(f.fight.own[PIN_THE_SHADOW_KEY]);
  });

  named(HEAD, 'by the plan\'s own number: the head is the last horsethief.shadow_head_L of the shadow', () => {
    const f = thief();
    stretched(f);
    expect(far(head(f).head, head(f).end)).toBeCloseTo(real.number(HEAD as Parameters<typeof real.number>[0]) / 2, 9);
  });
});

describe('Pin the Shadow, Happens (LA7 l.194)', () => {
  it('the knight\'s footprint covers the middle of the shadow\'s head: the horse stops dead, open for horsethief.pinned_open_s, with no coin spilled', () => {
    const f = thief();
    stretched(f);
    step(f);
    const spilt = own(f).spilt;
    const placed = f.calls.placed.length;
    pin(f);
    expect(own(f).phase).toBe('opening');
    expect(f.fight.open).toBe(true);
    expect(shadow(f).pinned).toBe(true);
    const stood = { ...f.body.pos };
    const open = until(f, () => {
      if (f.fight.open) expect(f.body.pos).toEqual(stood);
      return !f.fight.open;
    }, 'the opening ends');
    expect(open).toBe(pinnedTicks(f));
    expect(own(f).spilt).toBe(spilt);
    expect(f.calls.placed.length).toBe(placed);
  });

  it('then the shadow snaps back and the loop goes on at its next place', () => {
    for (const [strong, next] of [[false, 'gore'], [true, 'cart']] as const) {
      const f = thief(strong);
      stretched(f);
      const place = own(f).step;
      pin(f);
      // Through the opening the shadow stays stretched, held under the knight.
      until(f, () => {
        if (f.fight.open) expect(shadow(f)).toMatchObject({ pinned: true, stretch: { step: place } });
        return !f.fight.open;
      }, 'the opening ends');
      expect(shadow(f)).toEqual({ owed: null, stretch: null, pinned: false });
      expect(own(f).loop).toBe(0);
      run(f, () => own(f).phase === 'tell', 'the next tell');
      expect(own(f).attack).toBe(next);
      expect(own(f).step).toBe(place + 1);
      expect(shadow(f).stretch).toBeNull();
    }
  });

  it('covers is his body\'s circle over the head\'s middle: a hair inside its edge pins, a hair beyond it does not', () => {
    for (const [off, pins] of [[-NEAR, true], [NEAR, false]] as const) {
      const f = thief();
      stretched(f);
      const s = head(f);
      // Beside the head's middle, across the shadow's line.
      step(f, at(s.head, own(f).head + Math.PI / 2, footprint(f) + off));
      expect(f.fight.open).toBe(pins);
      expect(shadow(f).pinned).toBe(pins);
    }
  });

  it('the pin is of the head\'s middle alone: on the shadow\'s far end, or on its stretch near the horse, nothing is pinned', () => {
    const f = thief();
    stretched(f);
    step(f, head(f).end);
    expect(f.fight.open).toBe(false);
    step(f, behind(f, n(f, 'horsethief.shadow_length_L') - n(f, HEAD) - footprint(f)));
    expect(f.fight.open).toBe(false);
    expect(shadow(f).pinned).toBe(false);
  });

  it('no pin: the shadow shrinks back at the end of horsethief.shadow_s and nothing else happens', () => {
    const f = thief();
    const s = stretched(f);
    run(f, () => {
      expect(f.fight.open).toBe(false);
      return shadow(f).stretch === null;
    }, 'the shadow shrinks back');
    expect(f.state.clock.tick).toBe(s.until);
    expect(shadow(f)).toEqual({ owed: null, stretch: null, pinned: false });
    expect(own(f).loop).toBe(0);
    run(f, () => own(f).phase === 'tell', 'the next tell');
    expect(own(f).attack).toBe('gore');
  });

  it('one stretch a loop: after a pin the shadow does not stretch again in that loop; the next loop\'s can be pinned again', () => {
    const f = thief();
    stretched(f);
    pin(f);
    until(f, () => !f.fight.open, 'the opening ends');
    run(f, () => {
      if (own(f).loop === 0) expect(shadow(f).stretch).toBeNull();
      return own(f).loop === 1;
    }, 'the next loop');
    stretched(f);
    expect(own(f).loop).toBe(1);
    pin(f);
    expect(until(f, () => !f.fight.open, 'the opening ends')).toBe(pinnedTicks(f));
  });
});

describe('Pin the Shadow, Can do (LA7 l.195)', () => {
  it('stay on its tail after Pin Flick: a knight who starts beyond the shadow\'s far end and rides at his full speed for the head reaches it inside the stretch', () => {
    const f = thief();
    stretched(f);
    const stride = n(f, 'knight_ride_speed_L_s') / f.ctx.ticks(1);
    // He starts behind the shadow's far end by his own body, on its line.
    let knight = behind(f, n(f, 'horsethief.shadow_length_L') + footprint(f));
    expect(far(knight, head(f).head)).toBeGreaterThan(footprint(f));
    let rode = 0;
    until(f, () => {
      if (f.fight.open || !shadow(f).stretch) return true;
      const to = head(f).head;
      const gap = far(knight, to);
      const go = Math.min(stride, gap);
      knight = gap > 0 ? { x: knight.x + ((to.x - knight.x) / gap) * go, y: knight.y + ((to.y - knight.y) / gap) * go } : knight;
      rideTo(f, knight);
      rode += 1;
      return false;
    }, 'the pin, or the shadow shrinks back');
    expect(f.fight.open).toBe(true);
    expect(shadow(f).pinned).toBe(true);
    expect(rode).toBeLessThan(stretchTicks(f));
  });
});

describe('Pin the Shadow, Never (LA7 l.196)', () => {
  it('no mark of the Horse-Thief\'s is showing or live while the shadow is stretched, in both forms', () => {
    for (const strong of [false, true]) {
      const f = thief(strong);
      let seen = 0;
      run(f, () => {
        if (shadow(f).stretch) {
          seen += 1;
          expect(marks(f)).toEqual([]);
          expect(own(f).patches).toEqual([]);
        }
        return own(f).loop >= 2;
      }, 'two loops');
      expect(seen).toBe(2 * stretchTicks(f));
    }
  });

  it('the stretch waits for its own marks: with the Burr Spill\'s patches still lying in the rest after the Pin Flick, it begins on the first tick none of them stands', () => {
    const f = thief();
    run(f, () => own(f).phase === 'rest' && shadow(f).owed === own(f).step, 'the rest after the Pin Flick');
    // MEASURED on this ride (the knight on its tail, each card played as soon as its When holds): the patches lie on.
    expect(own(f).patches.length).toBeGreaterThan(0);
    expect(shadow(f).stretch).toBeNull();
    const lastPatch = Math.max(...own(f).patches.map((p) => p.until));
    const rest = f.ctx.ticks(real.numbers('boss_rest_by_land_s')[LAND - 1]!);
    expect(lastPatch - own(f).from).toBeGreaterThan(rest);
    const s = stretched(f);
    expect(s.from).toBe(lastPatch);
    expect(own(f).phase).toBe('rest');
  });

  it('a mark that is not its own holds nothing: with a helper\'s mark on the floor the shadow stretches all the same', () => {
    const f = thief();
    run(f, () => own(f).patches.length > 0, 'the Burr Spill\'s patches');
    const own1 = f.state.hazards.find((h) => h.id === own(f).patches[0]!.id)!;
    const lastPatch = Math.max(...own(f).patches.map((p) => p.until));
    // An id far beyond those the role's next marks take, and a life beyond the fight (stages of the test).
    const beyond = f.ctx.ticks(n(f, 'level_length_s'));
    const helpers: Hazard = { ...structuredClone(own1), id: Math.max(...f.state.hazards.map((h) => h.id)) + beyond, ownerId: f.body.id + 1, endAt: lastPatch + beyond };
    f.state.hazards.push(helpers);
    const s = stretched(f);
    expect(s.from).toBe(lastPatch);
    expect(helpers.phase).not.toBe('spent');
  });

  it('the stretch never starts while it runs for the gate', () => {
    const f = thief();
    run(f, () => own(f).attack === 'flick' && own(f).phase === 'recovery', 'the Pin Flick\'s recovery');
    // The escape time runs out in the Pin Flick: it finishes the attack and starts no other.
    own(f).lived = f.ctx.ticks(n(f, 'runner.escape_s'));
    run(f, () => {
      expect(shadow(f).stretch).toBeNull();
      return own(f).phase === 'gone';
    }, 'it is gone');
    expect(own(f).leaving).toBe(true);
  });

  it('a shadow stretched when the escape time runs out snaps back, and no pin is earned on the way to the gate', () => {
    const f = thief();
    stretched(f);
    own(f).lived = f.ctx.ticks(n(f, 'runner.escape_s'));
    step(f);
    expect(own(f).phase).toBe('gate');
    step(f);
    expect(shadow(f)).toEqual({ owed: null, stretch: null, pinned: false });
    run(f, () => {
      expect(f.fight.open).toBe(false);
      expect(shadow(f).stretch).toBeNull();
      return own(f).phase === 'gone';
    }, 'it is gone');
  });

  it('a Rise again breaks the stretch off; the loop begun again earns its own', () => {
    const f = thief();
    stretched(f);
    f.role.rest(f.state, f.ctx, f.fight, f.body, n(f, 'horsethief.pinned_open_s'));
    step(f);
    expect(shadow(f).stretch).toBeNull();
    // In the rest of the Rise again no shadow stretches: it is not the rest after a Pin Flick.
    run(f, () => {
      expect(shadow(f).stretch).toBeNull();
      return own(f).phase !== 'rest';
    }, 'the rest of the Rise again ends');
    stretched(f);
    expect(own(f).phase).toBe('rest');
    pin(f);
    expect(f.fight.open).toBe(true);
  });

  it('a Rise again in the Pin Flick: the stretch it owed is not paid in the rest of the Rise again', () => {
    const f = thief();
    run(f, () => own(f).attack === 'flick' && own(f).phase === 'recovery', 'the Pin Flick\'s recovery');
    expect(shadow(f).owed).toBe(own(f).step);
    f.role.rest(f.state, f.ctx, f.fight, f.body, n(f, 'horsethief.shadow_s'));
    // Its marks go; the lying patches of an earlier Caltrop Spill alone stay, each live and not spent by a hit
    // (ENEMIES-bosses.md l.196 "caltrop patches stay"; LR34; the lead's ruling of Dec 11, 2026, row O3173). This
    // line and the two after it are the roles' builder's, on Agent E's loan of the one line by name (Dec 11,
    // 2026, 3:21 PM MT), with the cure of O3173.
    expect(marks(f).filter((h) => !own(f).patches.some((p) => p.id === h.id))).toEqual([]);
    expect(marks(f).every((h) => h.phase === 'live' && !h.once)).toBe(true);
    const rested = run(f, () => {
      expect(shadow(f).stretch).toBeNull();
      return own(f).phase !== 'rest';
    }, 'the rest of the Rise again ends');
    // That rest is not held: it lasts its own seconds.
    expect(rested).toBe(stretchTicks(f));
    expect(own(f).loop).toBe(0);
    expect(own(f).step).toBe(0);
  });

  it('in its flight at the Pin Flick\'s place, before the Pin Flick is thrown, no shadow stretches: a stretch still owed from a loop a Rise again broke off waits for the new Pin Flick', () => {
    const f = thief();
    run(f, () => own(f).attack === 'flick' && own(f).phase === 'recovery', 'the Pin Flick\'s recovery');
    const place = own(f).step;
    f.role.rest(f.state, f.ctx, f.fight, f.body, n(f, 'horsethief.shadow_s'));
    // The loop begun again: its Burr Spill, then its flight at the Pin Flick's place with the knight out of range.
    run(f, () => own(f).phase === 'rest' && own(f).step === place - 1, 'the rest after the new Burr Spill');
    const ring = f.fight.ring!;
    // Farther from it than the ring is wide across its middle to the wall: beyond the Pin Flick's range.
    const away = () => at(f.body.pos, Math.atan2(ring.y - f.body.pos.y, ring.x - f.body.pos.x), ring.r + footprint(f));
    until(f, () => {
      rideTo(f, away());
      return own(f).phase === 'run' && own(f).step === place;
    }, 'the flight at the Pin Flick\'s place');
    expect(shadow(f).owed).toBe(place);
    const lastPatch = Math.max(...own(f).patches.map((p) => p.until));
    until(f, () => {
      rideTo(f, away());
      expect(shadow(f).stretch).toBeNull();
      return f.state.clock.tick > lastPatch + 1 || own(f).phase !== 'run';
    }, 'its marks are gone');
    expect(own(f).phase).toBe('run');
    expect(marks(f)).toEqual([]);
  });

  it('a Freeze in the pin\'s opening makes it longer by the hold, and the shadow stays stretched to its end', () => {
    const f = thief();
    stretched(f);
    pin(f);
    const hold = f.ctx.ticks(real.numbers('boss_rest_by_land_s')[LAND - 1]!);
    f.body.stunUntil = f.state.clock.tick + 1 + hold;
    const open = until(f, () => {
      if (f.fight.open) expect(shadow(f)).toMatchObject({ pinned: true });
      if (f.fight.open) expect(shadow(f).stretch).not.toBeNull();
      return !f.fight.open;
    }, 'the opening ends');
    expect(open).toBe(pinnedTicks(f) + hold);
    expect(shadow(f).stretch).toBeNull();
  });

  it('a Rise again in the pin\'s opening: the shadow snaps back at once', () => {
    const f = thief();
    stretched(f);
    pin(f);
    tick(f);
    f.role.rest(f.state, f.ctx, f.fight, f.body, n(f, 'horsethief.pinned_open_s'));
    expect(f.fight.open).toBe(false);
    step(f);
    expect(shadow(f)).toEqual({ owed: null, stretch: null, pinned: false });
  });

  it('the shadow never hurts the knight and never moves him: through the stretch and the pin no hazard is laid and no coin, pickup or weapon is asked for', () => {
    const f = thief();
    stretched(f);
    const placed = f.calls.placed.length;
    const spawned = f.calls.spawned.length;
    pin(f);
    const knight = JSON.stringify(f.state.rider);
    until(f, () => {
      if (f.fight.open) expect(f.state.hazards.filter((h) => h.phase !== 'spent')).toEqual([]);
      return !f.fight.open;
    }, 'the opening ends');
    expect(JSON.stringify(f.state.rider)).toBe(knight);
    expect(f.calls.placed.length).toBe(placed);
    expect(f.calls.spawned.length).toBe(spawned);
  });

  // WHAT WAITED HERE AS A TODO, and waits no longer: "its hounds' copies cannot be pinned" (l.196). This file's
  // made fight holds no hound and no copy; the real loop does, and the Land 7 team's test holds the clause there:
  // tests/lands/la7/runner-copies.test.ts (a knight put on a hound's copy beside the stretched shadow pops the copy
  // and pins nothing; put on the head of the Horse-Thief's own shadow in the same stretch, he pins it). WHAT THAT
  // TEST DOES NOT HOLD: a line of runner-la7.ts that would pin under a knight over a STANDING copy is not caught
  // by it, since the copy's pop comes first on the tick and no copy stands under him when a pin is asked.
});

describe('Pin the Shadow, the stronger form and the role (LA7 l.199)', () => {
  it('the Coffer Swing comes after the Pin Flick: the shadow stretches in the rest between them', () => {
    const f = thief(true);
    const s = stretched(f);
    run(f, () => own(f).phase === 'tell', 'the next tell');
    expect(own(f).attack).toBe('cart');
    expect(f.state.clock.tick).toBeGreaterThanOrEqual(s.until);
  });

  it('the role with no signature keeps no state of it and is never pinned', () => {
    const p = plain();
    run(p, () => own(p).loop >= 1, 'a loop');
    expect(p.fight.own[PIN_THE_SHADOW_KEY]).toBeUndefined();
  });
});

describe('Pin the Shadow, on a data set that names no length of the head', () => {
  it('while the data holds no name for the head no shadow stretches and no rest is held: the fight is the role\'s own', () => {
    const f = thief(false, NAMELESS);
    const p = landFixture(runner, LAND, 'Runner', false, NAMELESS);
    run(f, () => {
      expect(shadow(f)).toEqual({ owed: null, stretch: null, pinned: false });
      expect(own(f)).toEqual(own(p));
      expect(f.body.pos).toEqual(p.body.pos);
      step(p);
      return own(f).loop >= 2;
    }, 'two loops');
  });
});

describe('Pin the Shadow, its sounds (game-plan/sound/cues.tsv, B333 and B334)', () => {
  /** The signature's name on its card: the name its tell is said under. */
  const NAME = pinTheShadow().name;

  it('the data asks for B333 by the tell of an attack of the Horse-Thief\'s named as the signature, and for B334 by a moment of its own, in both forms', () => {
    for (const strong of [false, true]) {
      const f = thief(strong);
      expect(cueAsks(f, 'B333', 'attackBeat', NAME, 'tell')).toBe(true);
      expect(cueAsks(f, 'B334', 'bossBeat', 'B334')).toBe(true);
    }
  });

  it('B333, the shadow stretches: one tell under the signature\'s name on the stretch\'s first tick, with no hazard and no class, at the horse; none before it and none through the stretch', () => {
    const f = thief();
    run(f, () => {
      if (shadow(f).stretch === null) expect(bareTells(f, NAME)).toEqual([]);
      return shadow(f).stretch !== null;
    }, 'the shadow stretches');
    const s = shadow(f).stretch!;
    expect(f.state.clock.tick).toBe(s.from);
    const said = bareTells(f, NAME);
    expect(said).toHaveLength(1);
    expect(said[0]).toMatchObject({ type: 'attackBeat', tick: s.from, id: f.body.id, body: f.body.body, hazard: -1, attack: NAME, class: 'none', beat: 'tell' });
    // At the horse, where it stood when the stretch began: the seam is asked before that tick's stride.
    expect((said[0] as { pos: P }).pos).toEqual(f.body.prev);
    expect(marks(f)).toEqual([]);
    run(f, () => shadow(f).stretch === null, 'the shadow shrinks back');
    expect(bareTells(f, NAME)).toHaveLength(1);
    expect(saidAt(f, 'B334')).toEqual([]);
  });

  it('B334, the shadow pinned: said on the tick of the pin, once, and not through the opening', () => {
    const f = thief();
    stretched(f);
    step(f);
    expect(saidAt(f, 'B334')).toEqual([]);
    pin(f);
    expect(shadow(f).pinned).toBe(true);
    const pinned = f.state.clock.tick;
    expect(saidAt(f, 'B334')).toEqual([pinned]);
    until(f, () => !f.fight.open, 'the opening ends');
    expect(saidAt(f, 'B334')).toEqual([pinned]);
  });

  it('once a loop: the next loop\'s stretch tells again, and its pin is said again', () => {
    const f = thief();
    stretched(f);
    pin(f);
    until(f, () => !f.fight.open, 'the opening ends');
    run(f, () => own(f).loop === 1, 'the next loop');
    expect(bareTells(f, NAME)).toHaveLength(1);
    const s = stretched(f);
    expect(bareTells(f, NAME).map((e) => e.tick)).toEqual([bareTells(f, NAME)[0]!.tick, s.from]);
    pin(f);
    expect(saidAt(f, 'B334')).toHaveLength(2);
  });

  it('the role with no signature says neither through two loops on its tail', () => {
    const f = plain();
    run(f, () => own(f).loop >= 2, 'two loops');
    expect(bareTells(f, NAME)).toEqual([]);
    expect(saidAt(f, 'B334')).toEqual([]);
  });
});
