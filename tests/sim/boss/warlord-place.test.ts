// The one place of a Warlord's standard (kit/addenda/014-the-hierarchs-standard.md), the role's part of it:
// the seam `place` of WarlordSeams (src/sim/boss/warlord.ts) and what the role does with a place. Rule 5:
// the walk to the place before the loop. Rule 7: it stands on the place. Rule 9: the banner's place is the
// place. Each rule has its test, and each test its red control: the same fight with no place, which plays
// the kit's Warlord as it was (ENEMIES-bosses.md l.477 "hangs back at Slow, keeping 5 L away").
//
// The place is the test's own: the land's signature finds the real one (warlord-la8.ts). No land is named
// here, as none is in the role's file. Every expected number is read from the data by its name.
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file that names none of its own, in milliseconds: a named number of
// the file's own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT, and his word of 3:17 AM MT: no test file
// stands on vitest's own 5,000). Its ground: such a test rides a fixture, well under a second alone, and a
// whole run on two cores has made a file many times slower. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });
import { kitCardNumber } from '../../../src/data/index';
import { solidCircle, solidGap } from '../../../src/sim/contract/index';
import type { BossFight, Enemy, Solid, Vec } from '../../../src/sim/contract/index';
import { warlord, warlordOwn } from '../../../src/sim/boss/warlord';
import type { WarlordKit, WarlordSeams } from '../../../src/sim/boss/warlord';
import { at, fightOf, phaseLog, rideTo, roleFixture, standing, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';

type F = RoleFixture<WarlordKit>;
type Where = (fight: BossFight, body: Enemy) => Vec | null;

/** No measure of the game: the rounding two lengths may differ by. */
const TOUCH = 1e-9;

const n = (f: F, name: Parameters<F['data']['number']>[0]) => f.data.number(name);
const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
const own = (f: F) => warlordOwn(f.fight);
const middle = (f: F): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y });
/** A stride at Slow, the Warlord's own walk (l.477), in L a tick. */
const stride = (f: F) => (n(f, 'speed_slow') * n(f, 'knight_ride_speed_L_s')) / f.data.stepHz;
const restTicks = (f: F) => f.ctx.ticks(f.data.numbers('boss_rest_by_land_s')[f.state.meta.level.land - 1]!);
const copy = (p: Vec): Vec => ({ x: p.x, y: p.y });

/** How often a fixture's seam was asked. */
interface Asked { times: number }

/** A Warlord whose land's signature gives a place for its standard: `where` is the test's own. */
function placed(where: Where, strong = false, asked: Asked = { times: 0 }, more: WarlordSeams = {}): F {
  const land = fightOf('Warlord', strong).land;
  return roleFixture((frame) => warlord(frame, [{
    land, role: 'Warlord', name: 'the place of a test', key: 'test.place',
    seams: {
      ...more,
      place(_state, _ctx, fight, body) {
        asked.times += 1;
        return where(fight, body);
      },
    },
  }]), 'Warlord', strong);
}

/** The red control: the same fight with a signature that gives no place, and with no signature at all. */
const unplaced = (strong = false): F => placed(() => null, strong);
const kits = (strong = false): F => roleFixture((frame) => warlord(frame, []), 'Warlord', strong);

/** The ring's middle: where the Hierarch's standard stands when the middle passes (rule 1). */
const atMiddle: Where = (fight) => ({ x: fight.ring!.x, y: fight.ring!.y });

/** Runs the walk to its end; gives the ticks it took. Throws where it never ends. */
function walk(f: F, each: () => void = () => undefined): number {
  tick(f);
  let took = 1;
  const limit = f.ctx.ticks(n(f, 'level_length_s'));
  while (own(f).phase === 'toPlace') {
    each();
    tick(f);
    took += 1;
    if (took > limit) throw new Error('the walk never ended');
  }
  return took;
}

describe('addendum 014, rule 1 and the seam: the place is asked once, at the fight\'s start, and kept', () => {
  it('the role asks its land\'s signature for the place once, as its bag is laid, keeps it to the fight\'s end and never asks again; a signature that gives none, and no signature, leave the bag\'s place null', () => {
    const asked: Asked = { times: 0 };
    const f = placed(atMiddle, false, asked);
    expect(asked.times).toBe(1);
    expect(own(f).place).toEqual(middle(f));
    // Through the walk and a whole loop: asked no more, and the place as it was given.
    until(f, () => own(f).loop > 0, 'a second loop');
    expect(asked.times).toBe(1);
    expect(own(f).place).toEqual(middle(f));
    // The bag is the place's own copy: the signature's answer is not held by reference.
    const given = { x: f.fight.ring!.x, y: f.fight.ring!.y };
    const g = placed(() => given);
    given.x += f.fight.ring!.r;
    expect(own(g).place).toEqual(middle(g));
    // The red control.
    expect(own(unplaced()).place).toBeNull();
    expect(own(kits()).place).toBeNull();
  });
});

describe('addendum 014, rule 5: after the entry\'s last key it walks to the place at Slow and starts no attack on the walk', () => {
  for (const strong of [false, true]) {
    it(`${strong ? 'the stronger form' : 'the plain form'}: every tick of the walk is a stride at Slow straight to the place, with no mark, no guard and no opening; the loop starts on the tick it stands on the place, with the first Call to Arms told from there`, () => {
      const f = placed(atMiddle, strong);
      const place = middle(f);
      const from = copy(f.body.pos);
      const whole = far(from, place);
      expect(whole).toBeCloseTo(f.fight.ring!.r - n(f, 'enemy_boss_body_radius_L'), 9);
      let left = whole;
      const took = walk(f, () => {
        const o = own(f);
        // A stride nearer on every tick, on the straight line (bare ground).
        expect(far(f.body.pos, place)).toBeCloseTo(left - stride(f), 9);
        left = far(f.body.pos, place);
        expect(Math.abs(f.body.pos.y - from.y)).toBeLessThanOrEqual(TOUCH);
        // No attack: no card, no mark, no hazard, no guard; no opening; no banner in the ground.
        expect(o.attack).toBe('');
        expect(o.card ?? '').toBe('');
        expect(o.marks).toEqual([]);
        expect(standing(f)).toEqual([]);
        expect(f.calls.helpers).toEqual([]);
        expect(o.planted).toBe(false);
        expect(f.fight.open).toBe(false);
        // "It can be hit on the walk as in a rest, and its body does not hurt the knight on it."
        expect(f.body.targetable).toBe(true);
        expect(f.body.contact).toBe(false);
      });
      // As many ticks as the way is strides long: the walk's seconds are the way over Slow. One tick more
      // where the strides' sum falls a rounding short of the way (the walk of every role: role.ts stepToward).
      const strides = Math.ceil(whole / stride(f) - TOUCH);
      expect(took).toBeGreaterThanOrEqual(strides);
      expect(took).toBeLessThanOrEqual(strides + 1);
      expect(took / f.data.stepHz).toBeCloseTo(whole / (n(f, 'speed_slow') * n(f, 'knight_ride_speed_L_s')), 1);
      // "Its loop starts on the tick it stands on the place, so the first Call to Arms is told from there."
      const o = own(f);
      expect(f.body.pos).toEqual(place);
      expect(o.phase).toBe('tell');
      expect(o.attack).toBe('call');
      expect(o.from).toBe(f.state.clock.tick);
      expect(o.until - f.state.clock.tick).toBe(f.ctx.ticks(kitCardNumber('W1', 'Tell', 'time_s') + n(f, 'boss_first_loop_extra_tell_s')));
      expect(o.banner).toEqual(place);
      expect(o.step).toBe(0);
      expect(o.loop).toBe(0);

      // The red control: with no place the first tick after the entry tells the Call to Arms at the wall.
      for (const c of [unplaced(strong), kits(strong)]) {
        const stood = copy(c.body.pos);
        tick(c);
        expect(own(c).phase).toBe('tell');
        expect(own(c).attack).toBe('call');
        expect(c.body.pos).toEqual(stood);
        expect(own(c).banner).toEqual(stood);
      }
    });
  }

  it('a body that enters on the place walks nowhere: its loop starts on the first tick, as the kit\'s does', () => {
    const f = placed((_fight, body) => copy(body.pos));
    const stood = copy(f.body.pos);
    tick(f);
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('call');
    expect(f.body.pos).toEqual(stood);
  });

  it('it walks round a solid that stands in its way, as the phase back walks: never into it, off the straight line, and its loop starts on the tick it stands on the place', () => {
    const lay = (f: F): Solid[] => {
      // A round prop of the data's medium size, half way between the entry and the place.
      const mid = { x: (f.body.pos.x + middle(f).x) / 2, y: (f.body.pos.y + middle(f).y) / 2 };
      const solids: Solid[] = [{ id: 1, class: 'medium', shape: solidCircle(mid.x, mid.y, n(f, 'prop_medium_radius_L')) }];
      f.state.field.solids = solids;
      return solids;
    };
    const f = placed(atMiddle);
    const solids = lay(f);
    const place = middle(f);
    const from = copy(f.body.pos);
    // The test's own conditions: the prop lies on the straight way, clear of both ends of it.
    expect(solidGap(solids[0]!.shape, from.x, from.y, f.body.radius)).toBeGreaterThan(0);
    expect(solidGap(solids[0]!.shape, place.x, place.y, f.body.radius)).toBeGreaterThan(0);
    let offLine = 0;
    const took = walk(f, () => {
      expect(solidGap(solids[0]!.shape, f.body.pos.x, f.body.pos.y, f.body.radius)).toBeGreaterThanOrEqual(-TOUCH);
      expect(far(f.body.pos, f.body.prev)).toBeLessThanOrEqual(stride(f) + TOUCH);
      offLine = Math.max(offLine, Math.abs(f.body.pos.y - from.y));
      expect(own(f).attack).toBe('');
      expect(standing(f)).toEqual([]);
    });
    expect(offLine).toBeGreaterThan(0);
    expect(far(f.body.pos, place)).toBeLessThanOrEqual(TOUCH);
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('call');
    expect(own(f).from).toBe(f.state.clock.tick);
    // The red control: with no prop the same walk is the straight one, and shorter.
    const straight = walk(placed(atMiddle));
    expect(took).toBeGreaterThan(straight);
  });

  it('a Freeze holds the walk as it holds a rest (LR67) and a slow slows it; a hit on the walk starts nothing', () => {
    const plain = walk(placed(atMiddle));
    // A Freeze of the test's own length: the body stands for those ticks and the walk is that much longer.
    const f = placed(atMiddle);
    const hold = f.ctx.ticks(1);
    tick(f);
    const stood = copy(f.body.pos);
    f.body.stunUntil = f.state.clock.tick + 1 + hold;
    for (let i = 0; i < hold; i++) {
      tick(f);
      expect(f.body.pos).toEqual(stood);
      expect(own(f).phase).toBe('toPlace');
    }
    let took = 1 + hold;
    while (own(f).phase === 'toPlace') {
      tick(f);
      took += 1;
    }
    expect(took).toBe(plain + hold);
    expect(f.body.pos).toEqual(middle(f));
    // A slow of the weapons (LR67): at half its pace the strides are half as long.
    const s = placed(atMiddle);
    s.body.slowMult = 1 / 2;
    tick(s);
    expect(far(s.body.pos, s.body.prev)).toBeCloseTo(stride(s) / 2, 9);
    // A hit on the walk: the walk goes on.
    const h = placed(atMiddle);
    tick(h);
    h.role.hit?.(h.state, h.ctx, h.fight, h.body, 1);
    tick(h);
    expect(own(h).phase).toBe('toPlace');
    expect(far(h.body.pos, h.body.prev)).toBeCloseTo(stride(h), 9);
  });

  it('a Rise again on the walk rests nothing: the walk goes on, its loop starts on the tick it stands on the place and its first tells are the first loop\'s; a Rise again after that rests it as the kit\'s (LR34)', () => {
    const plain = walk(placed(atMiddle));
    const f = placed(atMiddle);
    tick(f);
    const stood = copy(f.body.pos);
    f.role.rest(f.state, f.ctx, f.fight, f.body, n(f, 'revive_boss_rest_s'));
    expect(own(f).phase).toBe('toPlace');
    expect(own(f).planted).toBe(false);
    expect(f.body.pos).toEqual(stood);
    let took = 1;
    while (own(f).phase === 'toPlace') {
      tick(f);
      took += 1;
    }
    expect(took).toBe(plain);
    expect(f.body.pos).toEqual(middle(f));
    expect(own(f).phase).toBe('tell');
    expect(own(f).until - f.state.clock.tick).toBe(f.ctx.ticks(kitCardNumber('W1', 'Tell', 'time_s') + n(f, 'boss_first_loop_extra_tell_s')));
    // The red control: the same call in the loop rests it for the seconds given.
    f.role.rest(f.state, f.ctx, f.fight, f.body, n(f, 'revive_boss_rest_s'));
    expect(own(f).phase).toBe('rest');
    expect(own(f).until - f.state.clock.tick).toBe(f.ctx.ticks(n(f, 'revive_boss_rest_s')));
  });

  it('nothing of its land\'s signature breaks the walk: no stagger is asked on it, and a hit its signature answers with a stand waits for the tick it stands on the place; the red control is the same signature in the loop, which stands open at once', () => {
    // A signature of the test's own that would stagger it on every tick, for a second of the test's.
    const asked = { times: 0 };
    const f = placed(atMiddle, false, { times: 0 }, {
      staggers() {
        asked.times += 1;
        return { openS: 1 };
      },
    });
    const took = walk(f, () => {
      expect(asked.times).toBe(0);
      expect(f.fight.open).toBe(false);
    });
    expect(took).toBe(walk(placed(atMiddle)));
    // The red control: the loop's first tick after the walk asks, and it stands open.
    tick(f);
    expect(asked.times).toBeGreaterThan(0);
    expect(f.fight.open).toBe(true);

    // A signature that answers every hit with a stand, open for a second of the test's.
    const stand = { openS: 1, coins: 0, skip: 0, slowTo: null };
    const h = placed(atMiddle, false, { times: 0 }, { hit: () => stand });
    tick(h);
    h.role.hit?.(h.state, h.ctx, h.fight, h.body, 1);
    const hTook = 1 + walk(h, () => {
      expect(own(h).phase).toBe('toPlace');
      expect(h.fight.open).toBe(false);
    });
    expect(hTook).toBe(took);
    expect(h.body.pos).toEqual(middle(h));
    // On the tick it stands on the place the stand that waited is played, on the place; the loop's first
    // Call to Arms follows it from there.
    expect(own(h).phase).toBe('beat');
    expect(h.fight.open).toBe(true);
    until(h, () => own(h).phase === 'tell', 'the first tell');
    expect(own(h).attack).toBe('call');
    expect(h.body.pos).toEqual(middle(h));
    expect(own(h).banner).toEqual(middle(h));
    // The red control: the same hit in a rest of the loop stands it open on the hit's own tick.
    const c = placed(atMiddle, false, { times: 0 }, { hit: () => stand });
    walk(c);
    until(c, () => own(c).phase === 'rest', 'a rest');
    expect(c.fight.open).toBe(false);
    c.role.hit?.(c.state, c.ctx, c.fight, c.body, 1);
    expect(c.fight.open).toBe(true);
  });

  it('the walk never holds the fight: where it cannot come to the place its loop starts once its strides add up to the ring\'s diameter, where it stands', () => {
    // The test's own conditions: a place beyond the ring's wall, across the ring from the entry. No
    // signature of the plan gives such a place; the role's pick must hold for any.
    const beyond: Where = (fight) => ({ x: fight.ring!.x - fight.ring!.r - fight.ring!.r, y: fight.ring!.y });
    const f = placed(beyond);
    const ring = f.fight.ring!;
    const took = walk(f, () => {
      expect(far(f.body.pos, ring)).toBeLessThanOrEqual(ring.r - f.body.radius + TOUCH);
      expect(own(f).attack).toBe('');
    });
    const most = (ring.r + ring.r) / stride(f);
    expect(took).toBeGreaterThanOrEqual(Math.floor(most));
    expect(took).toBeLessThanOrEqual(Math.ceil(most) + 1);
    // It stands at the wall, short of the place, and its loop has started there.
    expect(far(f.body.pos, ring)).toBeCloseTo(ring.r - f.body.radius, 9);
    expect(far(f.body.pos, own(f).place!)).toBeGreaterThan(ring.r);
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('call');
    // The red control: a place it can come to starts the loop on the tick it stands there, sooner.
    expect(walk(placed(atMiddle))).toBeLessThan(took);
  });
});

describe('addendum 014, rule 7: on the place it stands, and warlord.keep_L moves it in no rest and in no other state', () => {
  it('with the rider nearer than warlord.keep_L through a whole loop it never leaves the place; the kit\'s Warlord, the same rider as near, steps away in its rests', () => {
    const keep = (f: F) => n(f, 'warlord.keep_L');
    const f = placed(atMiddle);
    const place = middle(f);
    walk(f);
    // The rider beside it, nearer than keep_L and farther than the Reave reaches: every tick of a loop.
    rideTo(f, at(place, Math.PI / 2, keep(f) / 2));
    expect(far(f.state.rider.pos, place)).toBeLessThan(keep(f));
    const seen = new Set<string>();
    until(f, () => {
      seen.add(own(f).phase);
      expect(f.body.pos).toEqual(place);
      return own(f).loop > 0;
    }, 'a second loop');
    expect([...seen].sort()).toEqual(expect.arrayContaining(['opening', 'recovery', 'rest', 'tell']));

    // The red control: no place. The kit's Warlord at the wall, the rider as near beside it: in a rest it
    // steps away from him, a stride at Slow or what the wall leaves of it, and is farther from him after.
    for (const c of [unplaced(), kits()]) {
      rideTo(c, at(c.body.pos, Math.PI / 2, keep(c) / 2));
      until(c, () => own(c).phase === 'rest', 'a rest');
      const stood = copy(c.body.pos);
      const was = far(stood, c.state.rider.pos);
      tick(c);
      expect(own(c).phase).toBe('rest');
      expect(far(c.body.pos, stood)).toBeGreaterThan(0);
      expect(far(c.body.pos, stood)).toBeLessThanOrEqual(stride(c) + TOUCH);
      expect(far(c.body.pos, c.state.rider.pos)).toBeGreaterThan(was);
    }
  });

  it('moved off the place it walks back at Slow in its rests and stands still in every other phase; no tell, strike, recovery or opening waits for it: the loop\'s phases are tick for tick those of a twin never moved', () => {
    const stage = (): F => {
      const f = placed(atMiddle);
      // The rider far from every place the body takes here: no Reave, in either twin.
      rideTo(f, at(middle(f), Math.PI / 2, f.fight.ring!.r - n(f, 'rider_body_radius_L')));
      walk(f);
      return f;
    };
    const twin = stage();
    const f = stage();
    const place = middle(f);
    // The test's hand moves it off the place, to the wall it entered at, as its first recovery begins.
    until(f, () => own(f).phase === 'recovery', 'the first recovery');
    until(twin, () => own(twin).phase === 'recovery', 'the first recovery');
    const off = at(place, 0, f.fight.ring!.r - f.body.radius);
    f.body.pos = copy(off);
    f.body.prev = copy(off);
    // The test's own conditions: farther off than one rest's walk, so the next attack finds it off the place.
    expect(far(off, place)).toBeGreaterThan(stride(f) * restTicks(f));
    let rests = 0;
    let others = 0;
    let back = false;
    const logOf = (g: F, each: () => void) => phaseLog(g, () => {
      each();
      return own(g).loop > 1;
    });
    let was = copy(f.body.pos);
    let phaseWas = own(f).phase;
    const mine = logOf(f, () => {
      const o = own(f);
      const moved = far(f.body.pos, was);
      if (phaseWas === 'rest' && o.phase === 'rest' && far(was, place) > 0) {
        // A rest's tick off the place: a stride at Slow toward it, no farther than the place.
        expect(moved).toBeCloseTo(Math.min(stride(f), far(was, place)), 9);
        expect(far(f.body.pos, place)).toBeCloseTo(far(was, place) - moved, 9);
        rests += 1;
      } else if (o.phase !== 'rest' && phaseWas !== 'rest') {
        expect(f.body.pos).toEqual(was);
        if (far(was, place) > 0) others += 1;
      }
      if (far(f.body.pos, place) === 0) back = true;
      was = copy(f.body.pos);
      phaseWas = o.phase;
    });
    const theirs = logOf(twin, () => undefined);
    // Nothing waited: the same phases, each as long, from the first recovery on.
    expect(mine).toEqual(theirs);
    // It walked in rests, it stood off the place in other phases, and it came back to the place.
    expect(rests).toBeGreaterThan(restTicks(f));
    expect(others).toBeGreaterThan(0);
    expect(back).toBe(true);
    expect(f.body.pos).toEqual(place);

    // The red control: the kit's Warlord, moved as far from where it stood, walks nowhere in its rests
    // (the rider is farther off than keep_L): it stays where the test's hand put it.
    const c = kits();
    rideTo(c, at(middle(c), Math.PI, c.fight.ring!.r - n(c, 'rider_body_radius_L')));
    until(c, () => own(c).phase === 'recovery', 'the first recovery');
    const put = at(middle(c), 0, c.fight.ring!.r / 2);
    c.body.pos = copy(put);
    c.body.prev = copy(put);
    expect(far(put, c.state.rider.pos)).toBeGreaterThan(n(c, 'warlord.keep_L'));
    until(c, () => own(c).loop > 0, 'a second loop');
    expect(c.body.pos).toEqual(put);
  });
});

describe('addendum 014, rule 9: the banner\'s place is the given place at each Call to Arms, after the Rallying Roar and after the Muster Line', () => {
  /**
   * A loop and more with the body held off the place by the test's hand (put back to `off` after every
   * tick), so that where it stands and where the place is are two places at every planting. Gives where
   * the banner stood, and where the body stood, at each planting.
   */
  function plantings(f: F, off: Vec): { what: string; banner: Vec; body: Vec }[] {
    const out: { what: string; banner: Vec; body: Vec }[] = [];
    // Nothing seen yet: a Call to Arms that is being told as the watch begins is the first planting.
    let was = { phase: '', attack: '', planted: own(f).planted };
    const hold = () => {
      f.body.pos = copy(off);
      f.body.prev = copy(off);
    };
    hold();
    until(f, () => {
      const o = own(f);
      const stood = copy(f.body.pos);
      if (o.phase === 'tell' && o.attack === 'call' && (was.phase !== 'tell' || was.attack !== 'call')) out.push({ what: 'call', banner: copy(o.banner), body: stood });
      if (o.phase === 'recovery' && was.phase === 'strike' && (o.attack === 'roar' || o.attack === 'muster')) {
        // "it slams the banner down again" (l.503); "the standard is lowered and planted" (l.525).
        expect(was.planted).toBe(false);
        expect(o.planted).toBe(true);
        out.push({ what: o.attack, banner: copy(o.banner), body: stood });
      }
      was = { phase: o.phase, attack: o.attack, planted: o.planted };
      hold();
      return o.loop > 1;
    }, 'a third loop');
    return out;
  }

  for (const strong of [false, true]) {
    it(`${strong ? 'the stronger form' : 'the plain form'}: with the body held off the place, every planting stands the banner on the place; with no place, where the body stands`, () => {
      const f = placed(atMiddle, strong);
      const place = middle(f);
      // The rider far from the body: the loop's last place is a second Call to Arms, not the Reave.
      rideTo(f, at(place, Math.PI, f.fight.ring!.r - n(f, 'rider_body_radius_L')));
      walk(f);
      const off = at(place, 0, f.fight.ring!.r / 2);
      const seen = plantings(f, off);
      const kinds = [...new Set(seen.map((p) => p.what))].sort();
      expect(kinds).toEqual(strong ? ['call', 'muster', 'roar'] : ['call', 'roar']);
      expect(seen.filter((p) => p.what === 'call').length).toBeGreaterThan(1);
      for (const p of seen) {
        expect(p.banner).toEqual(place);
        expect(far(p.body, place)).toBeGreaterThan(0);
      }

      // The red control: no place. Held at the same spot, the kit's Warlord plants where it stands.
      for (const c of [unplaced(strong), kits(strong)]) {
        rideTo(c, at(middle(c), Math.PI, c.fight.ring!.r - n(c, 'rider_body_radius_L')));
        const theirs = plantings(c, off);
        expect([...new Set(theirs.map((p) => p.what))].sort()).toEqual(kinds);
        for (const p of theirs) {
          expect(p.banner).toEqual(p.body);
          expect(far(p.banner, middle(c))).toBeGreaterThan(0);
        }
      }
    });
  }

  it('what the kit measures from the banner is measured from the place: a guard inside warlord.banner_radius_L of the place glows while the Warlord stands farther off than that, and a guard beside the Warlord does not', () => {
    const f = placed(atMiddle);
    const place = middle(f);
    rideTo(f, at(place, Math.PI, f.fight.ring!.r - n(f, 'rider_body_radius_L')));
    walk(f);
    until(f, () => own(f).phase === 'recovery' && own(f).guards.length > 1, 'the guards of the first call');
    // The test's hand: the body off the place, beyond the banner's radius; one guard by the place, one by the body.
    const off = at(place, 0, f.fight.ring!.r - f.body.radius);
    expect(far(off, place)).toBeGreaterThan(n(f, 'warlord.banner_radius_L') + n(f, 'warlord.banner_radius_L') / 2);
    f.body.pos = copy(off);
    f.body.prev = copy(off);
    const [a, b] = own(f).guards.map((g) => f.state.enemies.find((e) => e.id === g.id)!);
    a!.pos = at(place, Math.PI / 2, n(f, 'warlord.banner_radius_L') / 2);
    b!.pos = at(off, Math.PI, n(f, 'warlord.banner_radius_L') / 2);
    tick(f);
    expect(own(f).planted).toBe(true);
    expect(own(f).banner).toEqual(place);
    expect(a!.takenMult).toBe(1 - n(f, 'warlord.banner_guard_share'));
    expect(b!.takenMult).toBeUndefined();

    // The red control: no place. The banner stands where the kit's Warlord planted it, at the wall, and
    // the same two guards glow the other way round.
    const c = kits();
    rideTo(c, at(middle(c), Math.PI, c.fight.ring!.r - n(c, 'rider_body_radius_L')));
    until(c, () => own(c).phase === 'recovery' && own(c).guards.length > 1, 'the guards of the first call');
    expect(own(c).banner).toEqual(off);
    const [x, y] = own(c).guards.map((g) => c.state.enemies.find((e) => e.id === g.id)!);
    x!.pos = at(middle(c), Math.PI / 2, n(c, 'warlord.banner_radius_L') / 2);
    y!.pos = at(off, Math.PI, n(c, 'warlord.banner_radius_L') / 2);
    tick(c);
    expect(x!.takenMult).toBeUndefined();
    expect(y!.takenMult).toBe(1 - n(c, 'warlord.banner_guard_share'));
  });
});

describe('addendum 014, rule 7\'s last line: every other Warlord hangs back as the kit writes it', () => {
  it('the Warlord of the game\'s own wiring (src/sim/boss/roles.ts) has no place in a land whose signature gives none: its first tick tells the Call to Arms where it entered, and in a rest it keeps warlord.keep_L from a rider who comes nearer', async () => {
    const { rolesOn } = await import('../../../src/sim/boss/roles');
    for (const strong of [false, true]) {
      const f = roleFixture((frame) => rolesOn(frame).Warlord as ReturnType<typeof warlord>, 'Warlord', strong);
      expect(own(f).place).toBeNull();
      const stood = copy(f.body.pos);
      tick(f);
      expect(own(f).phase).toBe('tell');
      expect(f.body.pos).toEqual(stood);
      rideTo(f, at(f.body.pos, Math.PI / 2, n(f, 'warlord.keep_L') / 2));
      until(f, () => own(f).phase === 'rest', 'a rest');
      const was = far(f.body.pos, f.state.rider.pos);
      tick(f);
      expect(far(f.body.pos, f.state.rider.pos)).toBeGreaterThan(was);
      // The red control: the same fight with a place does not step away (rule 7).
      const p = placed((_fight, body) => copy(body.pos), strong);
      rideTo(p, at(p.body.pos, Math.PI / 2, n(p, 'warlord.keep_L') / 2));
      until(p, () => own(p).phase === 'rest', 'a rest');
      const there = copy(p.body.pos);
      tick(p);
      expect(p.body.pos).toEqual(there);
    }
  });
});
