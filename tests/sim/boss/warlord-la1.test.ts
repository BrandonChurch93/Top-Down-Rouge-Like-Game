// Strike the Standard, the signature of the Skull-Banner Warchief (game-plan/boss-cards/LA1-borderland-keep.md
// l.147 to l.153): one test a line of its card, Sees, Happens, Can do, Never. Every expected number is read
// from the data, never from the role's kit or the signature's file.
//
// The standard has no body of its own yet (WAITS, src/sim/boss/warlord-la1.ts): a hit on it comes as the
// frame will bring it, through the role's `hit` with a body of the fight that is not the Warlord's own.
import { describe, expect, it } from 'vitest';
import { kitCardNumber } from '../../../src/data/index';
import type { Enemy, Vec } from '../../../src/sim/contract/index';
import { warlord, warlordOwn } from '../../../src/sim/boss/warlord';
import type { WarlordKit } from '../../../src/sim/boss/warlord';
import { standardOwn, strikeTheStandard, STRIKE_THE_STANDARD_KEY } from '../../../src/sim/boss/warlord-la1';
import { at, events, phaseLog, rideTo, roleFixture, standing, tick, until, untilPhase } from './role-helpers';
import type { RoleFixture } from './role-helpers';

type F = RoleFixture<WarlordKit>;

/** The Warchief: the Warlord's role with the Keep's signature. */
const chief = (strong = false): F => roleFixture((frame) => warlord(frame, [strikeTheStandard()]), 'Warlord', strong);
/** The role with no signature handed in. */
const plain = (strong = false): F => roleFixture(warlord, 'Warlord', strong);
const own = (f: F) => warlordOwn(f.fight);
const bar = (f: F) => standardOwn(f.fight);
const n = (f: F, name: Parameters<F['data']['number']>[0]) => f.data.number(name);
const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
/** The standard's body as the frame will hand it: a body of the fight that is not the Warlord's own. */
const standard = (f: F): Enemy => ({ ...f.body, id: f.body.id + 1 });
/** A weapon's hit on the standard, of that much damage. */
const strike = (f: F, dealt: number) => f.role.hit!(f.state, f.ctx, f.fight, standard(f), dealt);
/** The damage that topples the standard: the setting's share of the boss's health. */
const full = (f: F) => n(f, 'warchief.standard_topple_share') * f.body.maxHp;
/** The rider rides to a place near the Warlord, in front of it: nearer than the Reave's range. */
const rideNear = (f: F) => rideTo(f, at(f.body.pos, Math.PI, kitCardNumber('W3', 'When', 'within_L') / 2));

describe('Strike the Standard, Sees (LA1 l.148)', () => {
  it('the planted standard has its own bar, warchief.standard_topple_share of the boss\'s health, and a hit on it fills the bar by its damage', () => {
    const f = chief();
    expect(bar(f)).toEqual({ taken: 0, full: full(f), fell: -1 });
    expect(f.fight.own[STRIKE_THE_STANDARD_KEY]).toBe(bar(f));
    untilPhase(f, 'tell', 'call');
    expect(own(f).planted).toBe(true);
    expect(own(f).banner).toEqual(f.body.pos);
    strike(f, full(f) / 4);
    expect(bar(f).taken).toBe(full(f) / 4);
    strike(f, full(f) / 4);
    expect(bar(f).taken).toBe(full(f) / 2);
    expect(own(f).toppled).toBe(false);
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('call');
  });

  it('a hit on the Warlord itself is no hit on the standard', () => {
    const f = chief();
    untilPhase(f, 'tell', 'call');
    f.role.hit!(f.state, f.ctx, f.fight, f.body, full(f));
    expect(bar(f).taken).toBe(0);
    expect(own(f).toppled).toBe(false);
  });

  it('is a target only while it is planted: not before the first Call to Arms, and not while the Warlord holds it up in the Roar', () => {
    const f = chief();
    expect(own(f).phase).toBe('start');
    expect(own(f).planted).toBe(false);
    strike(f, full(f));
    expect(bar(f).taken).toBe(0);
    for (const phase of ['tell', 'strike']) {
      untilPhase(f, phase, 'roar');
      expect(own(f).planted).toBe(false);
      strike(f, full(f));
      expect(bar(f).taken).toBe(0);
      expect(own(f).phase).toBe(phase);
    }
    // "it slams the banner down again" (ENEMIES-bosses.md l.503): planted, a target again.
    untilPhase(f, 'recovery', 'roar');
    expect(own(f).planted).toBe(true);
    strike(f, full(f) / 2);
    expect(bar(f).taken).toBe(full(f) / 2);
  });

  it('the stronger form holds it up through the Muster Line too, and plants it as the row has marched', () => {
    const f = chief(true);
    for (const phase of ['tell', 'strike']) {
      untilPhase(f, phase, 'muster');
      expect(own(f).planted).toBe(false);
      strike(f, full(f));
      expect(bar(f).taken).toBe(0);
    }
    untilPhase(f, 'recovery', 'muster');
    expect(own(f).planted).toBe(true);
  });
});

describe('Strike the Standard, Happens (LA1 l.149)', () => {
  /** The Reave's tell with the Warlord a way off its standard, and the hit that topples the standard. */
  function toppled(f: F) {
    rideNear(f);
    untilPhase(f, 'tell', 'reave');
    expect(standing(f)).toHaveLength(1);
    // A stage of the test: the Warlord stands a Reave's reach off its standard, toward the ring's middle.
    const ring = f.fight.ring!;
    const off = at(own(f).banner, Math.atan2(ring.y - own(f).banner.y, ring.x - own(f).banner.x), kitCardNumber('W3', 'Tell', 'reach_L'));
    f.body.pos = { ...off };
    f.body.prev = { ...off };
    const before = { step: own(f).step, loop: own(f).loop, hazards: f.state.hazards.length };
    strike(f, full(f));
    return before;
  }

  it('when the bar is full the standard topples: the Warchief breaks off what it was doing, its mark is spent, and it runs to the standard at Run', () => {
    const f = chief();
    toppled(f);
    expect(own(f).toppled).toBe(true);
    expect(own(f).phase).toBe('toBanner');
    expect(own(f).attack).toBe('');
    expect(standing(f)).toHaveLength(0);
    expect(bar(f).fell).toBe(own(f).loop);
    const banner = { ...own(f).banner };
    const away = far(f.body.pos, banner);
    tick(f);
    const stride = (n(f, 'speed_run') * n(f, 'knight_ride_speed_L_s')) / f.data.stepHz;
    expect(away - far(f.body.pos, banner)).toBeCloseTo(stride, 9);
    const ran = until(f, () => own(f).phase !== 'toBanner', 'it reaches the standard');
    expect(ran + 1).toBe(Math.ceil(away / stride));
    expect(f.body.pos).toEqual(banner);
    // The standard did not move.
    expect(own(f).banner).toEqual(banner);
  });

  it('it heaves the pole upright with its back to the rider, open for warchief.raise_open_s; then the standard stands again with a full bar', () => {
    const f = chief();
    untilPhase(f, 'tell', 'call');
    strike(f, full(f));
    expect(f.fight.open).toBe(false);
    untilPhase(f, 'raise');
    expect(f.fight.open).toBe(true);
    expect(f.fight.openUntil - f.state.clock.tick).toBe(f.ctx.ticks(n(f, 'warchief.raise_open_s')));
    expect(events(f, 'bossOpen')).toMatchObject([{ type: 'bossOpen', fight: f.fight.fight, open: true }]);
    // Its back to the rider: it faces straight away from him.
    const rider = f.state.rider.pos;
    const to = Math.atan2(rider.y - f.body.pos.y, rider.x - f.body.pos.x);
    expect(Math.cos(own(f).aim - to)).toBeCloseTo(-1, 9);
    const log = phaseLog(f, () => own(f).phase !== 'raise');
    expect(log).toHaveLength(1);
    expect(log[0]!.ticks).toBe(f.ctx.ticks(n(f, 'warchief.raise_open_s')));
    expect(f.fight.open).toBe(false);
    expect(own(f).toppled).toBe(false);
    expect(own(f).planted).toBe(true);
    expect(bar(f).taken).toBe(0);
  });

  it('what it broke off is over: after the raising the loop goes on with what follows that attack', () => {
    const f = chief();
    const before = toppled(f);
    until(f, () => own(f).phase !== 'toBanner' && own(f).phase !== 'raise', 'the raising ends');
    // The Reave was the loop's last attack: the opening follows it.
    expect(own(f).phase).toBe('opening');
    expect(own(f).loop).toBe(before.loop);
    expect(f.fight.open).toBe(true);
    expect(f.fight.openUntil - f.state.clock.tick).toBe(f.ctx.ticks(n(f, 'boss_opening_s')));

    // Broken off in the Call to Arms: no guard steps in, and the land's rest and the Roar follow.
    const g = chief();
    untilPhase(g, 'tell', 'call');
    strike(g, full(g));
    expect(own(g).marks).toHaveLength(0);
    until(g, () => own(g).phase !== 'toBanner' && own(g).phase !== 'raise', 'the raising ends');
    expect(own(g).guards).toHaveLength(0);
    expect(own(g).phase).toBe('rest');
    const log = phaseLog(g, () => own(g).phase !== 'rest');
    expect(log[0]!.ticks).toBe(g.ctx.ticks(g.data.numbers('boss_rest_by_land_s')[g.state.meta.level.land - 1]!));
    expect(own(g).phase).toBe('tell');
    expect(own(g).attack).toBe('roar');
  });

  it('once per loop: the standard raised in this loop takes no damage until the next loop, and falls again in the next', () => {
    const f = chief();
    untilPhase(f, 'tell', 'call');
    strike(f, full(f));
    until(f, () => own(f).phase !== 'toBanner' && own(f).phase !== 'raise', 'the raising ends');
    expect(own(f).loop).toBe(0);
    strike(f, full(f));
    expect(bar(f).taken).toBe(0);
    expect(own(f).toppled).toBe(false);
    expect(own(f).phase).toBe('rest');
    until(f, () => own(f).loop === 1 && own(f).phase === 'tell', 'the next loop\'s first tell');
    strike(f, full(f));
    expect(own(f).toppled).toBe(true);
    expect(own(f).phase).toBe('toBanner');
    expect(bar(f).fell).toBe(1);
  });

  it('a standard that topples in the loop\'s opening ends the opening; the next loop follows the raising and the land\'s rest', () => {
    const f = chief();
    untilPhase(f, 'opening');
    const loop = own(f).loop;
    strike(f, full(f));
    expect(own(f).phase).toBe('toBanner');
    expect(f.fight.open).toBe(false);
    untilPhase(f, 'raise');
    expect(f.fight.open).toBe(true);
    until(f, () => own(f).phase !== 'raise', 'the raising ends');
    expect(own(f).phase).toBe('rest');
    expect(own(f).loop).toBe(loop + 1);
    // Room under the guard cap, so that the next loop's Call to Arms is not skipped (ENEMIES-bosses.md l.489).
    for (const e of f.state.enemies) if (e.form === 'helper') e.gone = true;
    until(f, () => own(f).phase !== 'rest', 'the rest ends');
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('call');
    expect(own(f).step).toBe(0);
  });

  it('is the Keep\'s alone: the role with no signature has no bar, and a hit on another body of its fight changes nothing', () => {
    const f = plain();
    expect(f.fight.own[STRIKE_THE_STANDARD_KEY]).toBeUndefined();
    untilPhase(f, 'tell', 'call');
    const before = structuredClone(own(f));
    f.role.hit!(f.state, f.ctx, f.fight, standard(f), f.body.maxHp);
    expect(own(f)).toEqual(before);
  });
});

describe('Strike the Standard, Can do (LA1 l.150)', () => {
  it('the rider who hits the standard, not the guards, earns the Warchief\'s back: hit by hit the bar fills, the guards stand untouched, and the opening is the raising\'s', () => {
    const f = chief();
    untilPhase(f, 'rest');
    const guards = own(f).guards.map((g) => g.id);
    expect(guards.length).toBeGreaterThan(0);
    const health = guards.map((id) => f.state.enemies.find((e) => e.id === id)!.hp);
    const hits = 8;
    for (let k = 1; k <= hits; k++) {
      expect(own(f).toppled).toBe(false);
      strike(f, full(f) / hits);
      tick(f);
    }
    expect(own(f).toppled).toBe(true);
    untilPhase(f, 'raise');
    expect(f.fight.open).toBe(true);
    expect(f.fight.openUntil - f.state.clock.tick).toBe(f.ctx.ticks(n(f, 'warchief.raise_open_s')));
    expect(guards.map((id) => f.state.enemies.find((e) => e.id === id)!.hp)).toEqual(health);
  });
});

describe('Strike the Standard, Never (LA1 l.151)', () => {
  it('a toppled standard never falls on the rider: the topple lays no hazard, and none stands until the standard is up', () => {
    const f = chief();
    rideNear(f);
    untilPhase(f, 'tell', 'reave');
    const made = f.state.hazards.length;
    strike(f, full(f));
    until(f, () => {
      if (own(f).phase !== 'toBanner' && own(f).phase !== 'raise') return true;
      expect(standing(f)).toHaveLength(0);
      expect(f.state.hazards).toHaveLength(made);
      return false;
    }, 'the raising ends');
    expect(own(f).toppled).toBe(false);
  });

  it('a guard never gains its glow back until the standard stands: it is toppled on every tick from its fall to the raising\'s end, and no hit on it counts', () => {
    const f = chief();
    untilPhase(f, 'tell', 'call');
    strike(f, full(f));
    let seen = 0;
    until(f, () => {
      if (own(f).phase !== 'toBanner' && own(f).phase !== 'raise') return true;
      seen += 1;
      expect(own(f).toppled).toBe(true);
      strike(f, full(f));
      expect(bar(f).taken).toBe(full(f));
      return false;
    }, 'the raising ends');
    expect(seen).toBeGreaterThanOrEqual(f.ctx.ticks(n(f, 'warchief.raise_open_s')));
    expect(own(f).toppled).toBe(false);
    expect(bar(f).taken).toBe(0);
  });

  it('at a Rise again a toppled standard stands again with a full bar, and the loop starts from its first attack', () => {
    const f = chief();
    untilPhase(f, 'tell', 'call');
    strike(f, full(f));
    untilPhase(f, 'raise');
    const seconds = n(f, 'revive_boss_rest_s');
    f.role.rest(f.state, f.ctx, f.fight, f.body, seconds);
    expect(f.fight.open).toBe(false);
    expect(own(f).toppled).toBe(false);
    expect(own(f).planted).toBe(true);
    expect(bar(f).taken).toBe(0);
    const log = phaseLog(f, () => own(f).phase !== 'rest');
    expect(log[0]!.ticks).toBe(f.ctx.ticks(seconds));
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('call');
  });
});
