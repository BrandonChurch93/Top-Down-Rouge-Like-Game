// Empty the Banner, the signature of the Marshal of Ruin (game-plan/boss-cards/LA6-ashen-citadel.md l.131 to
// l.135): one describe a line of its card, Sees, Happens, Can do, Never. Every expected number is read from
// the data by its name, never from the role's kit or the signature's file.
//
// The role asks at every seam of the signature (`begin`, `tick`, `staggers`, `called`): the tests ride the
// role's own loop, the rifts are the hazards the role laid at the signature's word, and the kneel is the
// role's own stand. The guards are the helpers the role's own Call to Arms called; the stand of the enemies
// in these tests moves nobody, so a test herds them: so many beside the Marshal, the rest beyond his aura.
//
// Two numbers of l.132 and l.133 had no name in the data until its DV16 (main 4d7e88cd). On a data set
// that names one, the test of its own value runs; on one that does not, the fixture stands another number of
// the data in for it (signs-b-helpers.ts), so the rule is proved and not the value.
import { describe, expect, it, vi } from 'vitest';
import { kitCardDurationS, kitCardNumber } from '../../../src/data/index';
import { buildData } from '../../../src/sim/contract/index';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { LevelId } from '../../../src/sim/index';
import { PULSE, carriesCinder, cinderMeasures } from '../../../src/sim/enemies/landrule';
import type { Enemy, Hazard } from '../../../src/sim/contract/index';
import { warlord, warlordOwn } from '../../../src/sim/boss/warlord';
import type { WarlordKit } from '../../../src/sim/boss/warlord';
import { bannerAuraOwn, emptyTheBanner, EMBER_RIFT, EMPTY_THE_BANNER_KEY } from '../../../src/sim/boss/warlord-la6';
import { at, NEAR, fightOf, rideTo, tick } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { cueAsks, landFixture, named, saidAt, turns, unnamed, withStandIns } from './signs-b-helpers';
import { BED_SEEDS, EveryTickRider } from '../integration/bed';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of Dec 4,
// 2026, 1:22 AM MT, and his word of 3:17 AM MT: no test file stands on vitest's own 5,000). Its ground: these
// tests ride a fixture, a second or two the file on a quiet machine, and a whole run on two cores under load
// has made such files many times slower; no limit nobody named may redden it. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });
/** A ride of the real loop: its own limit, in milliseconds (the lead's rule: 240,000 at the least). No number of the game. */
const RIDE_MS = 240_000;
/** The seed of the real loop's ride: the bed's first (tests/sim/integration/bed.ts). */
const SEED = BED_SEEDS[0];

type F = RoleFixture<WarlordKit>;

const LAND = 6;
const real = buildData();
/** The stand-ins (a stage of the test): the rider's clear way for the rift's radius, a rift's seconds for the guards needed. */
const DATA = withStandIns({
  'marshal.rift_radius_L': real.number('way_out_clear_L'),
  'marshal.isolate_min_guards': real.number('marshal.rift_life_s'),
});
const S = emptyTheBanner().seams;

/** The Marshal: the Warlord's role with the Citadel's signature. */
const marshal = (strong = false, data = DATA): F => landFixture((frame) => warlord(frame, [emptyTheBanner()]), LAND, 'Warlord', strong, data);
/** The role with no signature handed in. */
const plain = (strong = false): F => landFixture(warlord, LAND, 'Warlord', strong, DATA);
const own = (f: F) => warlordOwn(f.fight);
const aura = (f: F) => bannerAuraOwn(f.fight);
const n = (f: F, name: string) => f.data.number(name as Parameters<F['data']['number']>[0]);
const least = (f: F) => n(f, 'marshal.isolate_min_guards');
const reach = (f: F) => n(f, 'marshal.aura_radius_L');
const isolate = (f: F) => f.ctx.ticks(n(f, 'marshal.isolate_s'));
const far = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);

/** The guards this Marshal called whose bodies live, in the order they were called. */
function guards(f: F): Enemy[] {
  return own(f).guards.map((g) => f.state.enemies.find((e) => e.id === g.id)!).filter((e) => e && !e.gone && e.hp > 0);
}

/** The first `inside` living guards stand beside the Marshal, half his aura from him; the rest just beyond it. */
function herd(f: F, inside: number): void {
  guards(f).forEach((g, k) => {
    g.pos = at(f.body.pos, k, k < inside ? reach(f) / 2 : reach(f) + NEAR);
    g.prev = { ...g.pos };
  });
}

/** One world tick with the guards herded first: the Marshal has walked, and they are where the test wants them. */
function step(f: F, inside: number): void {
  herd(f, inside);
  tick(f);
}

/** Ticks with the guards herded until a thing holds; throws if it never does. Gives the ticks run. */
function run(f: F, inside: number, holds: () => boolean, what: string): number {
  const limit = f.ctx.ticks(n(f, 'level_length_s'));
  for (let i = 0; i < limit; i++) {
    if (holds()) return i;
    step(f, inside);
  }
  throw new Error(`never reached: ${what}`);
}

const inPhase = (f: F, phase: string, attack?: string) => () => own(f).phase === phase && (attack === undefined || own(f).attack === attack);

/** The role's first Call to Arms has stepped its guards out: the tick of it. All of them stand beside him. */
function called(f: F): number {
  run(f, 0, inPhase(f, 'recovery', 'call'), 'the guards step out');
  expect(guards(f).length).toBeGreaterThan(0);
  herd(f, guards(f).length);
  return f.state.clock.tick;
}

/** The Ember Rifts the role has laid, spent or not. */
const rifts = (f: F): Hazard[] => f.state.hazards.filter((h) => h.attack === EMBER_RIFT);

/** The banner goes out: the guards kept beyond the aura until the Marshal kneels. Gives the ticks it took. */
function emptied(f: F): number {
  return run(f, 0, inPhase(f, 'beat'), 'the banner goes out');
}

describe('Empty the Banner, Sees (LA6 l.132): the rifts', () => {
  it('as the guards of the Rift Muster step out, each entry mark fills a danger ring of marshal.rift_radius_L: an Ember Rift, Graze, the Marshal\'s own', () => {
    const f = marshal();
    expect(f.fight.own[EMPTY_THE_BANNER_KEY]).toEqual({ aura: 'off', empty: 0, out: -1 });
    run(f, 0, inPhase(f, 'tell', 'call'), 'the call is told');
    const marks = structuredClone(own(f).marks);
    expect(marks.length).toBeGreaterThan(0);
    // Never (l.135): nothing burns while the entry marks are told.
    run(f, 0, () => {
      if (own(f).phase === 'tell') expect(rifts(f)).toHaveLength(0);
      return own(f).phase !== 'tell';
    }, 'the tell ends');
    expect(own(f).phase).toBe('recovery');
    expect(rifts(f).map((h) => h.shape)).toEqual(marks.map((m) => ({ kind: 'circle', x: m.x, y: m.y, r: n(f, 'marshal.rift_radius_L') })));
    for (const h of rifts(f)) {
      expect(h.class).toBe('Graze');
      expect(h.owner).toBe('boss');
      expect(h.ownerId).toBe(f.body.id);
      expect(h.phase).toBe('tell');
    }
  });

  it('a rift fills for marshal.rift_tell_s (longer by boss_first_loop_extra_tell_s in the fight\'s first loop), then burns live for marshal.rift_life_s, Graze again and again inside, and is gone', () => {
    const f = marshal();
    const stepped = called(f);
    expect(own(f).loop).toBe(0);
    const laid = rifts(f);
    for (const h of laid) {
      expect(h.liveAt - stepped).toBe(f.ctx.ticks(n(f, 'marshal.rift_tell_s') + n(f, 'boss_first_loop_extra_tell_s')));
      expect(h.endAt - h.liveAt).toBe(f.ctx.ticks(n(f, 'marshal.rift_life_s')));
      expect(h.once).toBe(false);
    }
    const all = guards(f).length;
    run(f, all, () => f.state.clock.tick === laid[0]!.liveAt, 'the fill ends');
    expect(laid.every((h) => h.phase === 'live')).toBe(true);
    for (const h of laid) expect(h.mark).toMatchObject({ kind: 'patch', shape: h.shape });
    run(f, all, () => f.state.clock.tick === laid[0]!.endAt - 1, 'the last live tick');
    expect(laid.every((h) => h.phase === 'live')).toBe(true);
    step(f, all);
    expect(laid.every((h) => h.phase === 'spent')).toBe(true);
  });

  it('the seam\'s own answer: the card\'s tell and life by their names, a ring at each mark; no mark, no rift', () => {
    const f = marshal();
    const marks = [{ x: f.fight.ring!.x, y: f.fight.ring!.y }, { ...f.body.pos }];
    expect(S.called!(f.state, f.ctx, f.fight, f.body, marks)).toEqual({
      name: EMBER_RIFT, class: 'Graze', tellS: n(f, 'marshal.rift_tell_s'), lifeS: n(f, 'marshal.rift_life_s'), once: false, mark: 'patch',
      marks: marks.map((m) => ({ kind: 'circle', x: m.x, y: m.y, r: n(f, 'marshal.rift_radius_L') })),
    });
    expect(S.called!(f.state, f.ctx, f.fight, f.body, [])).toBeNull();
  });

  it('in a later loop the rift fills for marshal.rift_tell_s plain', () => {
    const f = marshal();
    called(f);
    // The role calls no guard past its cap of helpers (ENEMIES-bosses.md l.107): the first guards leave the field.
    run(f, guards(f).length, () => own(f).loop >= 1, 'the next loop');
    for (const g of guards(f)) g.gone = true;
    run(f, guards(f).length, inPhase(f, 'recovery', 'call'), 'the next loop\'s call');
    const now = f.state.clock.tick;
    const fresh = rifts(f).filter((h) => h.phase === 'tell');
    expect(fresh.length).toBeGreaterThan(0);
    for (const h of fresh) expect(h.liveAt - now).toBe(f.ctx.ticks(n(f, 'marshal.rift_tell_s')));
  });

  named('marshal.rift_radius_L', 'the plan\'s own number stands by its name: marshal.rift_radius_L', () => {
    const f = marshal(false, real);
    called(f);
    expect(rifts(f).length).toBeGreaterThan(0);
    for (const h of rifts(f)) expect((h.shape as { r: number }).r).toBe(real.number('marshal.rift_radius_L' as never));
  });
});

describe('Empty the Banner, Sees (LA6 l.132): the banner aura', () => {
  it('warm whenever any guard stands inside marshal.aura_radius_L of the Marshal; ash with none inside and marshal.isolate_min_guards living guards outside; else off', () => {
    const f = marshal();
    expect(aura(f).aura).toBe('off');
    called(f);
    const all = guards(f).length;
    step(f, all);
    expect(aura(f).aura).toBe('warm');
    step(f, 1);
    expect(aura(f).aura).toBe('warm');
    step(f, 0);
    expect(aura(f).aura).toBe('ash');
    step(f, 1);
    expect(aura(f).aura).toBe('warm');
    // One guard short of the count lives, all outside: no garrison to miss.
    for (const g of guards(f).slice(least(f) - 1)) g.hp = 0;
    expect(guards(f)).toHaveLength(least(f) - 1);
    step(f, 0);
    expect(aura(f).aura).toBe('off');
    step(f, 1);
    expect(aura(f).aura).toBe('warm');
  });

  it('a guard stands inside by its middle: at marshal.aura_radius_L it is inside, a hair beyond it is not; the aura lies round the Marshal, not round the place his banner is planted at', () => {
    const f = marshal();
    called(f);
    const edge = (away: number) => {
      herd(f, 0);
      const g = guards(f)[0]!;
      // Along the floor's own axis from the Marshal, so the reach is the plain difference of two numbers.
      g.pos = { x: f.body.pos.x - away, y: f.body.pos.y };
      // The role moves him after the signature's `tick` looks: the look is at where he stood before this tick.
      tick(f);
      return aura(f).aura;
    };
    expect(edge(reach(f))).toBe('warm');
    expect(edge(reach(f) + NEAR)).toBe('ash');
    // The Marshal stands away from where his banner is planted (the test moves him here; his own walk by
    // warlord.keep_L is the next test's): the aura has gone with him.
    const banner = { ...own(f).banner };
    f.body.pos = at(banner, Math.PI, reach(f));
    f.body.prev = { ...f.body.pos };
    expect(far(f.body.pos, banner)).toBeCloseTo(reach(f), 9);
    expect(edge(reach(f))).toBe('warm');
    expect(edge(reach(f) + NEAR)).toBe('ash');
  });

  named('warlord.keep_L', 'by the plan\'s own number, the slow-walking Marshal (l.134): in a rest, with the knight nearer than warlord.keep_L, he backs away by himself, no faster than Slow and no farther than warlord.keep_L from the knight; the aura goes with him, and a guard that stands still where it stood inside is left outside it', () => {
    const f = marshal();
    called(f);
    run(f, guards(f).length, inPhase(f, 'rest'), 'a rest of the Marshal');
    const keep = n(f, 'warlord.keep_L');
    // The plan's number leaves him room to walk a guard out of his aura: the aura is the smaller.
    expect(keep).toBeGreaterThan(reach(f));
    // The knight rides up beside him, on the side of the ring's middle: the Marshal has the ring behind him to give.
    const toMiddle = Math.atan2(f.fight.ring!.y - f.body.pos.y, f.fight.ring!.x - f.body.pos.x);
    f.body.pos = at(f.fight.ring!, toMiddle + Math.PI, NEAR);
    f.body.prev = { ...f.body.pos };
    const knight = at(f.body.pos, toMiddle, f.body.radius + n(f, 'rider_body_radius_L') + NEAR);
    rideTo(f, knight);
    // One guard stands still, inside the aura, on the knight's side of him; the others stay beyond it.
    herd(f, 0);
    const still = guards(f)[0]!;
    // It stands half a rest's walk at Slow short of the aura's edge: his walk of one rest carries the aura off it.
    const slow = (n(f, 'speed_slow') * n(f, 'knight_ride_speed_L_s')) / f.data.stepHz;
    const post = at(f.body.pos, toMiddle, reach(f) - (slow * f.ctx.ticks(f.kit.restS)) / 2);
    let walked = 0;
    let left = -1;
    for (const go = turns(f); go() && own(f).phase === 'rest'; ) {
      const stood = { ...f.body.pos };
      herd(f, 0);
      still.pos = { ...post };
      still.prev = { ...post };
      rideTo(f, knight);
      tick(f);
      const strode = far(stood, f.body.pos);
      // No faster than Slow, straight away from the knight, and never past the distance he keeps.
      expect(strode).toBeLessThanOrEqual(slow + 1e-9);
      expect(far(f.body.pos, knight)).toBeGreaterThanOrEqual(far(stood, knight) - 1e-9);
      expect(far(f.body.pos, knight)).toBeLessThanOrEqual(keep + 1e-9);
      walked += strode;
      if (left < 0 && far(f.body.pos, post) > reach(f)) left = walked;
      // The signature looks before the role's step: it saw him where he stood at this tick's start.
      expect(aura(f).aura).toBe(far(stood, post) <= reach(f) ? 'warm' : 'ash');
      if (left >= 0 && aura(f).aura === 'ash') break;
    }
    // He walked, the guard did not: his own walk, and no hand of the test, took the aura off the guard.
    expect(walked).toBeGreaterThan(0);
    expect(left).toBeGreaterThan(0);
    expect(aura(f).aura).toBe('ash');
    expect(far(still.pos, post)).toBe(0);
  });

  it('a guard that has fallen, or has left the field, is no living guard', () => {
    const f = marshal();
    called(f);
    const all = guards(f);
    // The count exactly lives: ash. One of them falls: off. Stood up again and gone from the field: off.
    for (const g of all.slice(least(f))) g.hp = 0;
    step(f, 0);
    expect(aura(f).aura).toBe('ash');
    const last = all[least(f) - 1]!;
    const hp = last.hp;
    last.hp = 0;
    step(f, 0);
    expect(aura(f).aura).toBe('off');
    last.hp = hp;
    step(f, 0);
    expect(aura(f).aura).toBe('ash');
    last.gone = true;
    step(f, 0);
    expect(aura(f).aura).toBe('off');
  });

  it('the aura is neutral ground: it lays no hazard, whatever it shows', () => {
    const f = marshal();
    called(f);
    const before = f.state.hazards.length;
    step(f, guards(f).length);
    step(f, 0);
    expect(aura(f).aura).toBe('ash');
    expect(f.state.hazards).toHaveLength(before);
  });
});

describe('Empty the Banner, Happens (LA6 l.133)', () => {
  it('empty for marshal.isolate_s with guards enough on the field: the banner goes out and the Marshal kneels, open for marshal.isolate_open_s', () => {
    const f = marshal();
    called(f);
    step(f, guards(f).length);
    expect(aura(f).empty).toBe(0);
    for (let k = 1; k < isolate(f); k++) {
      step(f, 0);
      expect(aura(f).empty).toBe(k);
      expect(f.fight.open).toBe(false);
      expect(own(f).phase).not.toBe('beat');
    }
    const where = { ...f.body.pos };
    step(f, 0);
    expect(own(f).phase).toBe('beat');
    expect(f.fight.open).toBe(true);
    expect(f.fight.openUntil - f.state.clock.tick).toBe(f.ctx.ticks(n(f, 'marshal.isolate_open_s')));
    expect(f.body.pos).toEqual(where);
    expect(aura(f)).toMatchObject({ empty: 0, out: own(f).loop });
    run(f, 0, () => !f.fight.open, 'the opening ends');
    expect(own(f).phase).not.toBe('beat');
  });

  it('a guard back inside the aura a tick before the time is up starts the count again', () => {
    const f = marshal();
    called(f);
    step(f, guards(f).length);
    for (let k = 1; k < isolate(f); k++) step(f, 0);
    step(f, 1);
    expect(aura(f).empty).toBe(0);
    for (let k = 1; k < isolate(f); k++) {
      step(f, 0);
      expect(own(f).phase).not.toBe('beat');
    }
    step(f, 0);
    expect(own(f).phase).toBe('beat');
  });

  it('with fewer living guards than marshal.isolate_min_guards on the field the banner never goes out, and before any guard is called neither', () => {
    const f = marshal();
    // Before the first call: no guard on the field.
    run(f, 0, () => {
      expect(aura(f)).toMatchObject({ aura: 'off', empty: 0 });
      return own(f).phase === 'recovery' && own(f).attack === 'call';
    }, 'the guards step out');
    // The role calls more guards with every Call to Arms: all but one short of the count are kept fallen.
    const thin = () => {
      for (const g of guards(f).slice(least(f) - 1)) g.hp = 0;
    };
    run(f, 0, () => {
      thin();
      expect(own(f).phase).not.toBe('beat');
      expect(f.fight.open && own(f).phase !== 'opening').toBe(false);
      return own(f).loop >= 1;
    }, 'a whole loop');
    expect(aura(f)).toMatchObject({ empty: 0, out: -1 });
  });

  it('at most once per loop: it stands empty on, and the banner does not go out again before the next loop; there it does', () => {
    const f = marshal();
    called(f);
    emptied(f);
    const loop = own(f).loop;
    expect(aura(f).out).toBe(loop);
    run(f, 0, () => !f.fight.open, 'the opening ends');
    let knelt = 0;
    run(f, 0, () => {
      if (own(f).loop === loop && own(f).phase === 'beat') knelt += 1;
      return own(f).loop > loop;
    }, 'the next loop');
    expect(knelt).toBe(0);
    expect(aura(f).empty).toBeGreaterThanOrEqual(isolate(f));
    emptied(f);
    expect(own(f).loop).toBe(loop + 1);
    expect(aura(f).out).toBe(loop + 1);
    expect(f.fight.openUntil - f.state.clock.tick).toBe(f.ctx.ticks(n(f, 'marshal.isolate_open_s')));
  });

  it('a strike under way is played out: the banner goes out on the first tick after it', () => {
    const f = marshal();
    called(f);
    const all = () => guards(f).length;
    run(f, all(), inPhase(f, 'strike'), 'a strike');
    const struck = own(f).attack;
    let ran = 0;
    for (const go = turns(f); go() && own(f).phase === 'strike'; ) {
      step(f, 0);
      ran += 1;
      if (own(f).phase === 'strike') expect(f.fight.open).toBe(false);
    }
    // The aura stood empty its whole time inside the strike, and the strike had its whole time.
    expect(ran).toBe(f.ctx.ticks(kitCardDurationS(struck === 'roar' ? 'W2' : 'W3', 'Strike')));
    expect(aura(f).empty).toBeGreaterThanOrEqual(isolate(f));
    expect(own(f).phase).not.toBe('beat');
    expect(f.fight.open).toBe(false);
    step(f, 0);
    expect(own(f).phase).toBe('beat');
    expect(f.fight.open).toBe(true);
  });

  it('the rifts already filling burn on through the kneel; the Marshal\'s own tell not yet live is cleared, and after the kneel the loop is taken up with a whole tell', () => {
    const f = marshal();
    called(f);
    const laid = rifts(f);
    emptied(f);
    expect(laid.every((h) => h.phase !== 'spent')).toBe(true);
    run(f, 0, () => f.state.clock.tick === laid[0]!.liveAt, 'the fill ends');
    expect(laid.every((h) => h.phase === 'live')).toBe(true);
    // A later tell broken off by the kneel: its marks are spent, the next tell is whole.
    const g = marshal();
    called(g);
    run(g, guards(g).length, inPhase(g, 'tell'), 'a tell');
    const marks = g.state.hazards.filter((h) => h.attack !== EMBER_RIFT && h.phase === 'tell');
    emptied(g);
    expect(marks.every((h) => h.phase === 'spent')).toBe(true);
    run(g, guards(g).length, inPhase(g, 'tell'), 'the loop is taken up with a tell');
    const began = g.state.clock.tick;
    const told = run(g, guards(g).length, () => own(g).phase !== 'tell', 'the tell ends');
    expect(began).toBeGreaterThan(0);
    expect(told).toBeGreaterThanOrEqual(g.ctx.ticks(Math.min(...(['W1', 'W2', 'W3'] as const).map((c) => kitCardNumber(c, 'Tell', 'time_s')))));
  });

  named('marshal.isolate_min_guards', 'the plan\'s own number stands by its name: with marshal.isolate_min_guards living guards outside the aura the banner goes out, with one fewer it does not', () => {
    const f = marshal(false, real);
    called(f);
    const need = real.number('marshal.isolate_min_guards' as never);
    for (const g of guards(f).slice(need)) g.hp = 0;
    emptied(f);
    const g = marshal(false, real);
    called(g);
    for (const e of guards(g).slice(need - 1)) e.hp = 0;
    for (let k = 0; k <= isolate(g); k++) step(g, 0);
    expect(own(g).phase).not.toBe('beat');
    expect(aura(g).aura).toBe('off');
  });
});

describe('Empty the Banner, Can do (LA6 l.134)', () => {
  it('keep the guards alive and past marshal.aura_radius_L of the slow-walking Marshal for marshal.isolate_s, then wheel back in: the rider reaches him from beyond the aura inside the kneel', () => {
    const f = marshal();
    called(f);
    const alive = guards(f).length;
    // The rider waits beyond the aura with the guards, on the side away from the Marshal's walk.
    rideTo(f, at(f.body.pos, 0, reach(f) + NEAR));
    emptied(f);
    expect(guards(f)).toHaveLength(alive);
    const open = f.fight.openUntil - f.state.clock.tick;
    const stride = n(f, 'knight_ride_speed_L_s') / f.data.stepHz;
    let rode = 0;
    for (const go = turns(f); go() && far(f.state.rider.pos, f.body.pos) > f.body.radius + n(f, 'rider_body_radius_L'); ) {
      const to = Math.atan2(f.body.pos.y - f.state.rider.pos.y, f.body.pos.x - f.state.rider.pos.x);
      rideTo(f, at(f.state.rider.pos, to, stride));
      step(f, 0);
      rode += 1;
      expect(f.fight.open).toBe(true);
    }
    // He is at the Marshal with most of the kneel left to punish him in.
    expect(rode).toBeLessThan(open / 2);
    expect(own(f).phase).toBe('beat');
  });
});

describe('Empty the Banner, Never (LA6 l.135)', () => {
  it('never requires killing guards on a timer: with every guard alive beside him a whole loop long the Marshal plays the kit\'s loop, and the signature takes no health of a guard', () => {
    const a = marshal();
    const b = plain();
    const log = (f: F) => {
      const seen: string[] = [];
      run(f, f.ctx.ticks(n(f, 'level_length_s')), () => {
        const key = `${own(f).phase}/${own(f).attack}/${own(f).loop}`;
        if (seen[seen.length - 1] !== key) seen.push(key);
        return own(f).loop >= 1;
      }, 'a whole loop');
      return seen;
    };
    expect(log(a)).toEqual(log(b));
    expect(aura(a)).toMatchObject({ empty: 0, out: -1 });
    expect(guards(a).length).toBeGreaterThanOrEqual(least(a));
    expect(guards(a).map((g) => g.hp)).toEqual(guards(b).map((g) => g.hp));
    expect(a.calls.removed).toEqual(b.calls.removed);
  });

  it('never burns the rider during W1\'s neutral entry mark, nor without its full fill tell: no rift lies before the guards step out, and none goes live sooner than marshal.rift_tell_s after', () => {
    for (const strong of [false, true]) {
      const f = marshal(strong);
      const laidAt = new Map<number, number>();
      run(f, f.ctx.ticks(n(f, 'level_length_s')), () => {
        for (const h of rifts(f)) {
          if (!laidAt.has(h.id)) {
            laidAt.set(h.id, f.state.clock.tick);
            expect(h.phase).toBe('tell');
            // Laid on the tick the guards step out, the Call's own tell over.
            expect(own(f).phase).toBe('recovery');
            expect(own(f).attack).toBe('call');
          }
          if (h.phase === 'live') expect(f.state.clock.tick - laidAt.get(h.id)!).toBeGreaterThanOrEqual(f.ctx.ticks(n(f, 'marshal.rift_tell_s')));
        }
        return own(f).loop >= 2;
      }, 'two loops');
      expect(laidAt.size).toBeGreaterThan(0);
    }
  });

  it('never takes away a tell of the kit: with the signature every attack is told as long as without it', () => {
    const tells = (f: F) => {
      const out: Record<string, number> = {};
      run(f, f.ctx.ticks(n(f, 'level_length_s')), () => {
        if (own(f).phase === 'tell') out[`${own(f).loop}/${own(f).attack}/${own(f).step}`] = (out[`${own(f).loop}/${own(f).attack}/${own(f).step}`] ?? 0) + 1;
        return own(f).loop >= 2;
      }, 'two loops');
      return out;
    };
    expect(tells(marshal())).toEqual(tells(plain()));
  });

  it('lays nothing but its rifts, and nothing that slows or holds the rider: beside the kit\'s own marks only Ember Rifts lie, with their tell', () => {
    const a = marshal();
    const b = plain();
    const all = (f: F) => run(f, f.ctx.ticks(n(f, 'level_length_s')), () => own(f).loop >= 1, 'a whole loop');
    const rider = structuredClone(a.state.rider);
    all(a);
    all(b);
    expect(a.state.hazards.filter((h) => h.attack !== EMBER_RIFT).map((h) => [h.attack, h.liveAt, h.endAt])).toEqual(b.state.hazards.map((h) => [h.attack, h.liveAt, h.endAt]));
    expect(a.state.rider).toEqual(rider);
  });

  // The land's rule is the enemies' (src/sim/enemies/landrule.ts, Cinder Fall, ENEMIES-behaviours.md l.581 to
  // l.590) and the guards are the frame's bodies: no seam of the role or of the signature is asked at a
  // guard's death, so the clause is proved where it lives, in the real loop: `createSim` with
  // `buildModules()`, a level of land 6 stepped to the Marshal's fight as the game steps it (as
  // signs-la1-loop.test.ts steps to its fights), his own Call to Arms calling the guards. Each guard is killed
  // by the enemies' own kill, the doorway a weapon's lethal hit comes through. That the rule would have
  // played is proved beside it: a regular of the same body, put where the guard fell and killed the same
  // way, leaves the pulse. The measure's hands: the rider's health and the Marshal's are filled every tick.
  it('never triggers Cinder Fall when any called guard dies (l.135), in the real loop: every guard he calls is a helper; killed by the enemies\' own kill it leaves no pulse, and a regular of the same body killed where it fell leaves one', () => {
    const seen = cinderRide();
    expect(seen.reached, 'the Marshal called guards of a body that carries the land\'s rule').toBe(true);
    expect(seen.guards.length).toBeGreaterThan([].length);
    // Every guard he called is the frame's helper, and no rule of the land is carried by one.
    expect(seen.guards.filter((g) => g.form !== 'helper')).toEqual([]);
    expect(seen.guards.filter((g) => g.carried)).toEqual([]);
    // At least one of them is a body whose death plays the rule in this land (the three of l.583).
    const carriers = seen.guards.filter((g) => g.carrier);
    expect(carriers.length).toBeGreaterThan([].length);
    // Each died by the kill, and no pulse lay after any of them, on that tick or through the pulse's whole tell.
    expect(seen.guards.filter((g) => !g.died)).toEqual([]);
    expect(seen.guards.filter((g) => g.pulses !== [].length)).toEqual([]);
    expect(seen.after).toBe([].length);
    // The rule was there to play: the regular twin of a carrier, killed where that guard fell, left its pulse.
    expect(seen.twin).toEqual({ carried: true, pulses: [seen].length, own: true });
  }, RIDE_MS);
});

interface GuardSeen { body: string; form: string; carried: boolean; carrier: boolean; died: boolean; pulses: number }
interface CinderSeen {
  reached: boolean;
  guards: GuardSeen[];
  /** The pulses that lay at the end of the pulse's tell after the last guard fell. */
  after: number;
  /** The regular twin of the first carrier among the guards, killed where that guard fell. */
  twin: { carried: boolean; pulses: number; own: boolean } | null;
}

/**
 * Land 6's fight of the Warlord in its plain form, in the real loop, to the tick his called guards stand
 * with a carrier of Cinder Fall among them: then each is killed by the enemies' own kill, and a regular of
 * the first carrier's body is put where it fell and killed too.
 */
function cinderRide(): CinderSeen {
  const where = fightOf('Warlord', false, LAND);
  const row = real.level(where.level);
  const sim = createSim({ ...firstRideStart(real), level: where.level as LevelId, firstRun: false }, SEED, 'computer', buildModules());
  const { state, ctx } = sim;
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < where.fight);
  state.clock.wave = ctx.ticks(row.fights[where.fight]!.atS) - [where].length;
  const bed = new EveryTickRider(SEED);
  const pulses = (): Hazard[] => state.hazards.filter((h) => h.own['hand'] === PULSE);
  const out: CinderSeen = { reached: false, guards: [], after: -1, twin: null };
  const cap = ctx.ticks(real.number('boss_warning_s')) + ctx.ticks(row.lengthS);
  for (let i = 0; i < cap && state.run.end === null; i += 1) {
    state.rider.hp = state.rider.maxHp;
    const fight = state.boss;
    const stood = fight !== null && fight.stage === 'fight' ? state.enemies.find((e) => e.id === fight.enemyId && !e.gone) : undefined;
    if (stood !== undefined) stood.hp = stood.maxHp;
    sim.step(bed.inputs(state));
    if (fight === null || fight.stage !== 'fight' || fight.ring === null || stood === undefined) continue;
    const called = warlordOwn(fight).guards.map((g) => state.enemies.find((e) => e.id === g.id)).filter((e): e is Enemy => e !== undefined && !e.gone && e.hp > 0);
    // A regular of a guard's body, as the land's rule reads it (the body's name is the roster's, by its id).
    const carrier = (e: Enemy): boolean => carriesCinder(ctx, { ...e, form: 'regular' });
    if (!called.some(carrier)) continue;
    out.reached = true;
    expect(pulses(), 'no pulse lies before a guard falls').toEqual([]);
    let fell: Enemy | null = null;
    for (const g of called) {
      const seen: GuardSeen = { body: g.body, form: g.form, carried: carriesCinder(ctx, g), carrier: carrier(g), died: false, pulses: -1 };
      ctx.modules.enemies.kill(state, ctx, g.id, null);
      seen.died = g.gone || g.hp <= 0;
      seen.pulses = pulses().length;
      if (seen.carrier && fell === null) fell = g;
      out.guards.push(seen);
    }
    // The twin: a regular of the first carrier's body where that guard fell, killed by the same doorway.
    const twin = ctx.modules.enemies.spawn(state, ctx, { body: fell!.body, form: 'regular', pos: { ...fell!.pos }, hpMult: [fell].length, hp: null, slot: -[fell].length });
    const carried = carriesCinder(ctx, twin);
    ctx.modules.enemies.kill(state, ctx, twin.id, null);
    out.twin = { carried, pulses: pulses().length, own: pulses().every((h) => h.ownerId === twin.id) };
    // Through the pulse's whole tell and strike no pulse of a guard comes after: only the twin's lies, and is spent.
    const m = cinderMeasures();
    for (let k = ctx.ticks(m.tell) + ctx.ticks(m.strike); k > 0 && state.run.end === null; k -= 1) {
      state.rider.hp = state.rider.maxHp;
      sim.step(bed.inputs(state));
    }
    out.after = pulses().filter((h) => h.ownerId !== twin.id).length;
    return out;
  }
  return out;
}

describe('Empty the Banner, the stronger form and the role (LA6 l.136)', () => {
  it('the Dread Marshal\'s banner empties by the same rule, and its rifts are laid the same', () => {
    const f = marshal(true);
    expect(own(f).strong).toBe(true);
    const stepped = called(f);
    expect(rifts(f)).toHaveLength(own(f).marks.length);
    for (const h of rifts(f)) expect(h.liveAt - stepped).toBeGreaterThanOrEqual(f.ctx.ticks(n(f, 'marshal.rift_tell_s')));
    expect(emptied(f)).toBe(isolate(f));
    expect(f.fight.openUntil - f.state.clock.tick).toBe(f.ctx.ticks(n(f, 'marshal.isolate_open_s')));
  });

  it('the role with no signature handed in keeps no aura, lays no rift and never kneels, though its guards stand far from it', () => {
    const f = plain();
    expect(f.fight.own[EMPTY_THE_BANNER_KEY]).toBeUndefined();
    run(f, 0, () => {
      expect(own(f).phase).not.toBe('beat');
      return own(f).loop >= 1;
    }, 'a whole loop');
    expect(rifts(f)).toHaveLength(0);
    expect(guards(f).length).toBeGreaterThanOrEqual(least(f));
  });
});

describe('Empty the Banner, the numbers the card writes with no name (LA6 l.132, l.133)', () => {
  if (unnamed('marshal.rift_radius_L')) {
    it('while the data holds no marshal.rift_radius_L no rift is laid: the Call to Arms is the kit\'s', () => {
      const f = marshal(false, real);
      called(f);
      expect(rifts(f)).toHaveLength(0);
      expect(S.called!(f.state, f.ctx, f.fight, f.body, own(f).marks)).toBeNull();
    });
  }
  if (unnamed('marshal.isolate_min_guards')) {
    it('while the data holds no marshal.isolate_min_guards the banner never goes out and the aura never shows ash', () => {
      const f = marshal(false, real);
      called(f);
      run(f, 0, () => {
        expect(aura(f).aura).toBe('off');
        expect(own(f).phase).not.toBe('beat');
        return own(f).loop >= 1;
      }, 'a whole loop');
      expect(aura(f)).toMatchObject({ empty: 0, out: -1 });
    });
  }
  it('every other number of the card stands in the data by its name', () => {
    for (const name of ['marshal.rift_tell_s', 'marshal.rift_life_s', 'marshal.aura_radius_L', 'marshal.isolate_s', 'marshal.isolate_open_s']) {
      expect(unnamed(name)).toBe(false);
    }
  });
});

describe('Empty the Banner, its sounds (game-plan/sound/cues.tsv, B263 and B264)', () => {
  it('the data asks for both cues by a moment of the Marshal, and of the Dread Marshal', () => {
    for (const strong of [false, true]) {
      const f = marshal(strong);
      expect(cueAsks(f, 'B263', 'bossBeat', 'B263')).toBe(true);
      expect(cueAsks(f, 'B264', 'bossBeat', 'B264')).toBe(true);
    }
  });

  it('B263, the rift flame: said on the tick the rifts of a call go live, once for them all, and not while they fill or burn', () => {
    const f = marshal();
    called(f);
    const laid = rifts(f);
    expect(laid.length).toBeGreaterThan(1);
    const all = guards(f).length;
    run(f, all, () => f.state.clock.tick === laid[0]!.liveAt - 1, 'the last tick of the fill');
    expect(saidAt(f, 'B263')).toEqual([]);
    step(f, all);
    expect(saidAt(f, 'B263')).toEqual([laid[0]!.liveAt]);
    // The cue is as long as the burn (marshal.rift_life_s): nothing more of it while these rifts burn.
    run(f, all, () => f.state.clock.tick === laid[0]!.endAt, 'the burn ends');
    expect(saidAt(f, 'B263')).toEqual([laid[0]!.liveAt]);
  });

  it('B263 is said again for the rifts of the next call, and never by a role with no signature', () => {
    const f = marshal();
    called(f);
    const first = rifts(f)[0]!.liveAt;
    const all = () => guards(f).length;
    run(f, all(), () => rifts(f).some((h) => h.liveAt > first), 'the next call\'s rifts are laid');
    const second = rifts(f).find((h) => h.liveAt > first)!.liveAt;
    run(f, all(), () => f.state.clock.tick === second, 'they go live');
    expect(saidAt(f, 'B263')).toEqual([first, second]);
    const p = plain();
    run(p, 0, () => own(p).loop >= 1, 'a whole loop');
    expect(saidAt(p, 'B263')).toEqual([]);
    expect(saidAt(p, 'B264')).toEqual([]);
  });

  it('B264, the banner snuffed: said on the tick the banner goes out, once, and not through the kneel', () => {
    const f = marshal();
    called(f);
    step(f, guards(f).length);
    for (let k = 1; k < isolate(f); k++) step(f, 0);
    expect(saidAt(f, 'B264')).toEqual([]);
    step(f, 0);
    expect(own(f).phase).toBe('beat');
    const out = f.state.clock.tick;
    expect(saidAt(f, 'B264')).toEqual([out]);
    run(f, 0, () => !f.fight.open, 'the kneel ends');
    expect(saidAt(f, 'B264')).toEqual([out]);
  });

  it('B264 is not said while a guard stands in the aura, however long', () => {
    const f = marshal();
    called(f);
    for (let k = 0; k < isolate(f) + isolate(f); k++) step(f, guards(f).length);
    expect(saidAt(f, 'B264')).toEqual([]);
  });
});
