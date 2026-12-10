// Strike the Standard, the signature of the Skull-Banner Warchief (game-plan/boss-cards/LA1-borderland-keep.md
// l.147 to l.153): one test a line of its card, Sees, Happens, Can do, Never. Every expected number is read
// from the data, never from the role's kit or the signature's file.
//
// The standard is a body of the fight, a part of the Warchief (src/sim/boss/role.ts, addPart). A hit on it
// comes here as the frame deals a part's hit (the mapper's B15): the body's health is lowered, the body is
// never removed, and the role is told through `hit`.
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file that names none of its own, in milliseconds: a named number of
// the file's own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT, and his word of 3:17 AM MT: no test file
// stands on vitest's own 5,000). Its ground: such a test rides a fixture, well under a second alone, and a
// whole run on two cores has made a file many times slower. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });
import { kitCardNumber } from '../../../src/data/index';
import type { Enemy, Vec } from '../../../src/sim/contract/index';
import { PART_FORM, isPart, partName } from '../../../src/sim/boss/role';
import { STANDARD, warlord, warlordOwn } from '../../../src/sim/boss/warlord';
import { isBig, killEffects, smites, stepped } from '../../../src/sim/weapons/frame';
import type { WarlordKit } from '../../../src/sim/boss/warlord';
import { standardOwn, strikeTheStandard, STRIKE_THE_STANDARD_KEY } from '../../../src/sim/boss/warlord-la1';
import { at, events, momentNamed, momentsSince, phaseLog, rideTo, roleFixture, standing, tick, tickSaid, timesSaid, until, untilPhase } from './role-helpers';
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
/** The standard's body, once it was planted. */
const standard = (f: F): Enemy => {
  const part = f.state.enemies.find((e) => e.id === own(f).standard);
  if (!part) throw new Error('the standard has no body');
  return part;
};
/** The damage the standard's bar shows. */
const taken = (f: F) => standard(f).maxHp - standard(f).hp;
/**
 * A weapon's hit on the standard, of that much damage, as the enemies module and the frame deal it: a body
 * that is no target takes nothing (enemies.damage); else its health is lowered, it is never removed, and
 * the role is told. Gives what was dealt.
 */
function strike(f: F, amount: number): number {
  const part = f.state.enemies.find((e) => e.id === own(f).standard);
  if (!part || part.gone || !part.targetable) return 0;
  const dealt = Math.min(part.hp, amount);
  part.hp -= dealt;
  f.role.hit!(f.state, f.ctx, f.fight, part, dealt);
  return dealt;
}
/**
 * The standard's target circle, in L, by the data's two names (kit/addenda/012-sizes-and-lengths.md, rule 1,
 * on LA1 l.148 and l.153).
 */
const SIZE = { plain: 'warchief.standard_radius_L', strong: 'warchief.standard_radius_strong_L' } as const;
/**
 * The fixture's data with the test's own number under one name: a condition the test sets, so that what it
 * asks (which name a size is read from) does not rest on the two numbers of the data being unlike.
 */
function renamed(f: F, name: string, value: number): void {
  const real = f.ctx.data;
  (f.ctx as { data: typeof real }).data = { ...real, number: (asked) => (asked === name ? value : real.number(asked)) };
}
/** The damage that topples the standard: the setting's share of the boss's health. */
const full = (f: F) => n(f, 'warchief.standard_topple_share') * f.body.maxHp;
/** The rider rides to a place near the Warlord, in front of it: nearer than the Reave's range. */
const rideNear = (f: F) => rideTo(f, at(f.body.pos, Math.PI, kitCardNumber('W3', 'When', 'within_L') / 2));

describe('Strike the Standard, Sees (LA1 l.148)', () => {
  for (const strong of [false, true]) {
    const mine = strong ? SIZE.strong : SIZE.plain;
    const other = strong ? SIZE.plain : SIZE.strong;
    it(`addendum 012, rule 1: the ${strong ? 'three-tier standard of the stronger form' : 'planted standard'} has the target circle ${mine}, read by that name, about the pole's foot`, () => {
      // On the data as it is: the circle a weapon's hit is tested against, and the body's own.
      const f = chief(strong);
      untilPhase(f, 'tell', 'call');
      expect(n(f, mine)).toBeGreaterThan(0);
      expect(standard(f).hurtRadius).toBe(n(f, mine));
      expect(standard(f).radius).toBe(n(f, mine));
      expect(standard(f).pos).toEqual(own(f).banner);
      // The test's own number under this form's name: the circle is that number.
      const g = chief(strong);
      const wide = n(g, mine) + n(g, other);
      renamed(g, mine, wide);
      untilPhase(g, 'tell', 'call');
      expect(standard(g).hurtRadius).toBe(wide);
      expect(standard(g).radius).toBe(wide);
      // The test's own number under the other form's name: this form's circle does not move.
      const h = chief(strong);
      renamed(h, other, wide);
      untilPhase(h, 'tell', 'call');
      expect(standard(h).hurtRadius).toBe(n(f, mine));
    });
  }

  it('the planted standard has its own bar, warchief.standard_topple_share of the boss\'s health, and a hit on it fills the bar by its damage', () => {
    const f = chief();
    expect(bar(f)).toEqual({ fell: -1 });
    expect(f.fight.own[STRIKE_THE_STANDARD_KEY]).toBe(bar(f));
    expect(own(f).standard).toBe(-1);
    untilPhase(f, 'tell', 'call');
    expect(own(f).planted).toBe(true);
    expect(own(f).banner).toEqual(f.body.pos);
    expect(standard(f).maxHp).toBe(full(f));
    expect(standard(f).hp).toBe(full(f));
    expect(strike(f, full(f) / 4)).toBe(full(f) / 4);
    expect(taken(f)).toBe(full(f) / 4);
    strike(f, full(f) / 4);
    expect(taken(f)).toBe(full(f) / 2);
    expect(own(f).toppled).toBe(false);
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('call');
  });

  it('the standard is a body of the fight, a part of the Warchief: a circle of the ruled size about the pole\'s foot, a target, that neither hurts nor blocks nor pays nor counts as a guard', () => {
    for (const strong of [false, true]) {
      const f = chief(strong);
      untilPhase(f, 'tell', 'call');
      const part = standard(f);
      expect(part.id).not.toBe(f.fight.enemyId);
      expect(isPart(f.fight, part)).toBe(true);
      expect(isPart(f.fight, f.body)).toBe(false);
      expect(partName(part)).toBe(STANDARD);
      expect(part.owner).toBe('boss');
      expect(part.form).toBe(PART_FORM);
      // Centre: the pole's foot on the ground, the banner's place.
      expect(part.pos).toEqual(own(f).banner);
      const ruled = n(f, strong ? SIZE.strong : SIZE.plain);
      expect(part.hurtRadius).toBe(ruled);
      expect(part.radius).toBe(ruled);
      // The Warchief's own circles are the boss's in both forms.
      expect(f.body.radius).toBe(n(f, 'enemy_boss_body_radius_L'));
      expect(f.body.hurtRadius).toBe(n(f, 'enemy_boss_hurt_radius_L'));
      expect(part.targetable).toBe(true);
      // No contact damage; never blocks riding: no form and no health class the mount stands against
      // (src/sim/rider/index.ts, standOf); no helper of any cap; no coin.
      expect(part.contact).toBe(false);
      expect(['boss', 'giant', 'elite', 'namedElite', 'helper']).not.toContain(part.form);
      expect(part.hpClass).toBe('');
      expect(part.carriesGold).toBe(false);
      // Drawn by its body: the Warchief's own catalogue id.
      expect(part.body).toBe(f.body.body);
      expect(events(f, 'enemySpawned')).toMatchObject([{ type: 'enemySpawned', id: part.id, body: f.body.body, form: PART_FORM, pos: own(f).banner }]);
      // One body for the whole fight: it is never made twice while it lives.
      until(f, () => own(f).loop === 1, 'the next loop');
      expect(f.state.enemies.filter((e) => isPart(f.fight, e))).toHaveLength(1);
      expect(events(f, 'enemySpawned').filter((e) => e.type === 'enemySpawned' && e.form === PART_FORM)).toHaveLength(1);
    }
  });

  it('the standard carries the contract\'s form of a part (CONTRACT 3, B15); the weapons\' reader of the big reads it as a thing and not as its boss: not big (the lead\'s ruling of Dec 5, 2026, 3:53 AM MT, O1229), and their reader of Smite reads it as a thing: no Smite (the lead\'s ruling of Dec 4, 2026, 4:28 PM MT)', () => {
    for (const strong of [false, true]) {
      const f = chief(strong);
      untilPhase(f, 'tell', 'call');
      const part = standard(f);
      // The contract's word (src/sim/contract/types.ts, EnemyForm): no word of the role's own stands in for it.
      expect(PART_FORM).toBe('part');
      expect(part.form).toBe('part');
      expect(events(f, 'enemySpawned')).toMatchObject([{ type: 'enemySpawned', id: part.id, form: 'part' }]);
      // "A reader that sorts by form treats a part as the boss's: aimed at and hit like the boss". NOT BIG.
      // RULED by the lead, Dec 5, 2026, 3:53 AM MT (O1229): "a part that is a THING is NOT big: the big-first
      // weapons and the flash's order read bodies (the plan's bosses, Giants and elites); a thing is aimed at
      // only by a weapon's plain rule where it may be hit at all." The weapons' reader a test can call
      // (src/sim/weapons/frame.ts, `isBig`) says big of the Warchief and not of the standard, with the state
      // and without; the expect on the standard was `true` until the weapons' mend of that ruling and is moved
      // with the rule by the weapons' builder on this file's owner's yes (J2, 4:01 AM MT). A body of the
      // boss's with the form of an event is not big either.
      // NO SMITE on it. RULED by the lead, Dec 4, 2026, 4:28 PM MT, for every part that is a thing
      // (BALANCE-build.md l.89 "Elites, giants, bosses and lords all qualify. An ordinary helper does not
      // inherit its caller's class"): "a part says for itself whether it takes Smite, and the default is
      // NO". Until then this test read `big` as Smite's word too. The weapons' word for it is
      // `smites(state, e)` (the weapons' builder's mail of 4:31 PM MT): true of the Warchief, false of the
      // standard, with the state and without. Rot and Shock act on it as built; that is the weapons' own
      // test (tests/sim/weapons/part_smite.test.ts, part_thing.test.ts), not read here.
      // NOT stepped: the kill effects go by the steps of the BOSS's health (ENEMIES-bosses.md l.175), and
      // the standard's bar is its own, no share of the Warchief's. RULED by the lead, Dec 4, 2026, 1:01 PM
      // MT: "A PART PAYS NO KILL EFFECT BY A BAR OF ITS OWN". This expect was `true` until the weapons'
      // mend of that ruling; moved with the rule, with the state and without.
      expect(isBig(f.body)).toBe(true);
      expect(stepped(f.body)).toBe(true);
      expect(stepped(f.body, f.state)).toBe(true);
      expect(isBig(part)).toBe(false);
      expect(isBig(part, f.state)).toBe(false);
      expect(stepped(part)).toBe(false);
      expect(stepped(part, f.state)).toBe(false);
      expect(smites(f.state, f.body)).toBe(true);
      expect(smites(undefined, f.body)).toBe(true);
      expect(smites(f.state, part)).toBe(false);
      expect(smites(undefined, part)).toBe(false);
      // Nothing is written where the part is made: the role says no word of Smite on it.
      expect(Object.keys(part).filter((k) => /smite/i.test(k))).toEqual([]);
      // The standard shares no bar: the fight names no body beside the Warchief's.
      expect(f.fight.enemyIds).toBeUndefined();
      expect(isBig({ ...part, form: 'event' })).toBe(false);
      expect(stepped({ ...part, form: 'event' })).toBe(false);
      // It is still no body the mount stands against and no helper of a cap.
      expect(part.hpClass).toBe('');
      expect(part.form).not.toBe('helper');
    }
  });

  it('the standard pays no kill effect by a bar of its own (the lead\'s ruling of Dec 4, 2026, 1:01 PM MT, on ENEMIES-bosses.md l.175: the effects of a kill go by the boss\'s health; the standard\'s does not come off the boss\'s bar): struck alone through one whole raise, in many hits or in one, the weapons\' count of kill effects is none', () => {
    // RED FIRST on a scratch, before the weapons' mend (MEASURED Dec 4, 2026, 1:10 PM MT, on 8d7e6e2a's
    // tree): one topple of the standard in one hit paid 25 by this count, as many as a whole boss.
    for (const hits of [1, 7, 40]) {
      const f = chief();
      untilPhase(f, 'tell', 'call');
      const part = standard(f);
      const boss = f.body.hp;
      expect(part.hp).toBe(full(f));
      let paid = 0;
      for (let k = 0; k < hits; k += 1) {
        const before = part.hp;
        part.hp = Math.max(0, before - full(f) / hits);
        // The weapons' own count, read after the damage (src/sim/weapons/frame.ts, killEffects), with the
        // state as the weapons call it and without: the standard is never killed, its body stands for
        // the whole fight.
        paid += killEffects(part, before, false, f.state) + killEffects(part, before, false);
        tick(f);
      }
      part.hp = 0;
      tick(f);
      expect(own(f).toppled, `${hits} hits`).toBe(true);
      // The boss's own bar never moved: no step of it was passed.
      expect(f.body.hp).toBe(boss);
      expect(paid, `${hits} hits: kill effects off the standard's own bar`).toBe(0);
    }
  });

  it('a hit on the Warlord itself is no hit on the standard', () => {
    const f = chief();
    untilPhase(f, 'tell', 'call');
    f.role.hit!(f.state, f.ctx, f.fight, f.body, full(f));
    expect(taken(f)).toBe(0);
    expect(own(f).toppled).toBe(false);
  });

  it('the hit is read off the standard\'s health: with a frame that only lowers it, the role counts it on its next tick, once', () => {
    const f = chief();
    untilPhase(f, 'tell', 'call');
    standard(f).hp -= full(f) / 2;
    tick(f);
    expect(taken(f)).toBe(full(f) / 2);
    expect(own(f).toppled).toBe(false);
    standard(f).hp = 0;
    tick(f);
    expect(own(f).toppled).toBe(true);
    // It stands on the standard's own point in the Call to Arms: the run is over at once.
    expect(own(f).phase).toBe('raise');
    // The frame that tells the role too: nothing is counted twice.
    const g = chief();
    untilPhase(g, 'tell', 'call');
    strike(g, full(g) / 2);
    tick(g);
    tick(g);
    expect(taken(g)).toBe(full(g) / 2);
    expect(own(g).toppled).toBe(false);
  });

  it('a standard another module removed (a kill that goes round the frame\'s hand for a part) is neither toppled nor filled: a new body stands on the role\'s next tick with the bar as it stood', () => {
    // MEASURED Dec 3, 2026 in the real loop: the field's Powder Keg kills a part on screen (enemies.kill),
    // and the body is out of the state before the role's next tick. Both ways a body can be gone are played.
    for (const how of ['flagged gone', 'out of the state'] as const) {
      const f = chief();
      untilPhase(f, 'tell', 'call');
      const first = standard(f);
      strike(f, full(f) / 4);
      tick(f);
      expect(taken(f)).toBe(full(f) / 4);
      // As enemies.kill leaves it: the health at nothing, the body gone.
      first.hp = 0;
      first.gone = true;
      first.targetable = false;
      if (how === 'out of the state') f.state.enemies.splice(f.state.enemies.indexOf(first), 1);
      // Before the catch the role's count is at nothing (BUILD-33 point 7).
      expect(own(f).standardCaught, how).toBe(0);
      tick(f);
      expect(own(f).toppled, how).toBe(false);
      // The catch is counted where a test reads it, once: the ticks after it catch nothing more.
      expect(own(f).standardCaught, how).toBe(1);
      const again = standard(f);
      expect(again.id, how).not.toBe(first.id);
      expect(again.gone, how).toBe(false);
      expect(again.targetable, how).toBe(true);
      expect(again.pos, how).toEqual(own(f).banner);
      expect(again.maxHp, how).toBe(full(f));
      // The bar as it stood: the quarter it had lost, no more and no less.
      expect(taken(f), how).toBe(full(f) / 4);
      expect(isPart(f.fight, again), how).toBe(true);
      // And it is struck on: the rest of the bar topples it.
      strike(f, (3 * full(f)) / 4);
      tick(f);
      expect(own(f).toppled, how).toBe(true);
      expect(own(f).standardCaught, how).toBe(1);
    }
  });

  it('is a target only while it is planted: not before the first Call to Arms, and not while the Warlord holds it up in the Roar', () => {
    const f = chief();
    expect(own(f).phase).toBe('start');
    expect(own(f).planted).toBe(false);
    // Before the first Call to Arms there is no body to hit.
    expect(f.state.enemies.filter((e) => isPart(f.fight, e))).toHaveLength(0);
    expect(strike(f, full(f))).toBe(0);
    for (const phase of ['tell', 'strike']) {
      untilPhase(f, phase, 'roar');
      tick(f);
      expect(own(f).planted).toBe(false);
      // Held up, it is in the Warlord's hands and no target.
      expect(standard(f).targetable).toBe(false);
      expect(standard(f).pos).toEqual(f.body.pos);
      expect(strike(f, full(f))).toBe(0);
      expect(taken(f)).toBe(0);
      expect(own(f).phase).toBe(phase);
    }
    // "it slams the banner down again" (ENEMIES-bosses.md l.503): planted, a target again.
    untilPhase(f, 'recovery', 'roar');
    tick(f);
    expect(own(f).planted).toBe(true);
    expect(standard(f).targetable).toBe(true);
    expect(standard(f).pos).toEqual(own(f).banner);
    strike(f, full(f) / 2);
    expect(taken(f)).toBe(full(f) / 2);
  });

  it('the stronger form holds it up through the Muster Line too, and plants it as the row has marched', () => {
    const f = chief(true);
    for (const phase of ['tell', 'strike']) {
      untilPhase(f, phase, 'muster');
      tick(f);
      expect(own(f).planted).toBe(false);
      expect(standard(f).targetable).toBe(false);
      expect(strike(f, full(f))).toBe(0);
      expect(taken(f)).toBe(0);
    }
    untilPhase(f, 'recovery', 'muster');
    tick(f);
    expect(own(f).planted).toBe(true);
    expect(standard(f).targetable).toBe(true);
  });
});

describe('Strike the Standard on a share the plan does not hold (the lead\'s order of Dec 4, 2026, 2:02 PM MT)', () => {
  it.each<[string, (share: number) => number]>([
    ['0', () => 0],
    ['under 0', (share) => -share],
    ['no number (NaN)', () => Number.NaN],
  ])('warchief.standard_topple_share of %s: no body of no health enters the field; the standard is no target, through a whole loop', (_name, of) => {
    const f = chief();
    renamed(f, 'warchief.standard_topple_share', of(n(f, 'warchief.standard_topple_share')));
    let planted = 0;
    while (own(f).loop < 1) {
      tick(f);
      if (own(f).planted) planted += 1;
      for (const e of f.state.enemies) expect(e.maxHp > 0, `tick ${f.state.clock.tick}: a body of ${e.maxHp} health`).toBe(true);
      expect(own(f).standard).toBe(-1);
      expect(own(f).toppled).toBe(false);
    }
    // The banner itself was planted as the kit plants it: the role's loop goes on with no bar.
    expect(planted).toBeGreaterThan(0);
    expect(own(f).standardCaught).toBe(0);
    expect(JSON.parse(JSON.stringify(f.fight.own))).toEqual(f.fight.own);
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
    expect(taken(f)).toBe(0);
    expect(standard(f).hp).toBe(full(f));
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
    // It stands with a full bar and is no target: a weapon's hit deals it nothing.
    expect(standard(f).targetable).toBe(false);
    expect(strike(f, full(f))).toBe(0);
    expect(taken(f)).toBe(0);
    // A frame that lowered its health all the same: the hit does not count, and the bar is full again.
    standard(f).hp -= full(f) / 2;
    tick(f);
    expect(taken(f)).toBe(0);
    expect(own(f).toppled).toBe(false);
    expect(own(f).phase).toBe('rest');
    until(f, () => own(f).loop === 1 && own(f).phase === 'tell', 'the next loop\'s first tell');
    tick(f);
    expect(standard(f).targetable).toBe(true);
    strike(f, full(f));
    expect(own(f).toppled).toBe(true);
    expect(own(f).phase).toBe('toBanner');
    expect(bar(f).fell).toBe(1);
    // BUILD-33 point 7: two bars, two topples and a raising, and the role's net caught nothing: the body
    // of the standard was never made a second time.
    expect(own(f).standardCaught).toBe(0);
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
    // No body of a standard: the banner is no target.
    expect(own(f).standard).toBe(-1);
    expect(f.state.enemies.filter((e) => isPart(f.fight, e))).toHaveLength(0);
    const before = structuredClone(own(f));
    f.role.hit!(f.state, f.ctx, f.fight, { ...f.body, id: f.body.id + 1 }, f.body.maxHp);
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
      // It lies with an empty bar and is no target.
      expect(strike(f, full(f))).toBe(0);
      expect(taken(f)).toBe(full(f));
      return false;
    }, 'the raising ends');
    expect(seen).toBeGreaterThanOrEqual(f.ctx.ticks(n(f, 'warchief.raise_open_s')));
    expect(own(f).toppled).toBe(false);
    expect(taken(f)).toBe(0);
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
    expect(taken(f)).toBe(0);
    const log = phaseLog(f, () => own(f).phase !== 'rest');
    expect(log[0]!.ticks).toBe(f.ctx.ticks(seconds));
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('call');
    // BUILD-33 point 7: a topple, a Rise again and the standard up again are no catch of the role's net.
    expect(own(f).standardCaught).toBe(0);
  });

  it('when the Warchief dies its standard goes with it, with no kill and no reward', () => {
    const f = chief();
    untilPhase(f, 'tell', 'call');
    const id = standard(f).id;
    const kills = f.state.stats.kills;
    f.role.died!(f.state, f.ctx, f.fight, f.body);
    expect(f.calls.removed).toEqual([id]);
    expect(own(f).standard).toBe(-1);
    expect(own(f).standardCaught).toBe(0);
    expect(f.state.stats.kills).toBe(kills);
    expect(events(f, 'enemyKilled')).toHaveLength(0);
    expect(f.calls.xp).toHaveLength(0);
    expect(f.calls.chests).toHaveLength(0);
    expect(f.calls.placed).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------------------------------
// The standard's moments (the contract's `bossBeat`; the lead's order of Dec 4, 2026, 8:58 PM MT). Each is
// named by the plan's own words of its cue (game-plan/sound/cues.tsv); no cue's id is typed here.
describe('Strike the Standard, its moments (LA1 l.149; game-plan/sound/cues.tsv, standard_topple and warchief_heave)', () => {
  const TOPPLE = /standard_topple/;
  const HEAVE = /warchief_heave/;

  it('"it topples": said once, by the hit that empties the standard\'s bar, and by no hit short of it; "it heaves the pole upright": said once, on the tick the heave begins at the standard, and on no tick of its run there or of the heave', () => {
    const f = chief();
    const topple = momentNamed(f.body.body, TOPPLE);
    const heave = momentNamed(f.body.body, HEAVE);
    untilPhase(f, 'tell', 'call');
    // A hit short of the bar.
    strike(f, full(f) / [f, f].length);
    expect(own(f).toppled).toBe(false);
    expect(timesSaid(momentsSince(f, 0), topple)).toBe(0);
    const from = f.ctx.events.length;
    strike(f, full(f));
    expect(own(f).toppled).toBe(true);
    expect(timesSaid(momentsSince(f, from), topple)).toBe(1);
    expect(timesSaid(momentsSince(f, 0), heave)).toBe(0);
    // The run to the standard: nothing of either; the heave's first tick: the heave.
    const ran = f.ctx.events.length;
    until(f, () => {
      if (own(f).phase === 'raise') return true;
      expect(timesSaid(momentsSince(f, ran), heave)).toBe(0);
      return false;
    }, 'the heave');
    expect(timesSaid(momentsSince(f, ran), heave)).toBe(1);
    expect(f.fight.openUntil - f.state.clock.tick).toBe(f.ctx.ticks(n(f, 'warchief.raise_open_s')));
    const raised = f.ctx.events.length;
    until(f, () => own(f).phase !== 'raise', 'the heave ends');
    expect(timesSaid(momentsSince(f, raised), heave)).toBe(0);
    expect(timesSaid(momentsSince(f, from), topple)).toBe(1);
    expect(tickSaid(f).filter((m) => m === topple || m === heave)).toEqual([]);
  });

  it('the role with no signature topples no standard: a whole loop says neither', () => {
    const f = plain();
    const topple = momentNamed(f.body.body, TOPPLE);
    const heave = momentNamed(f.body.body, HEAVE);
    until(f, () => own(f).loop >= 1, 'a loop');
    expect(momentsSince(f, 0).filter((m) => m === topple || m === heave)).toEqual([]);
  });
});
