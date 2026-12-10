// Hold Still, the signature of the Powder-Badger, the Bombardier of Borderland Keep
// (game-plan/boss-cards/LA1-borderland-keep.md l.92 to l.99; game-plan/ENEMIES-bosses.md l.694): one test a
// clause of its card, Sees, Happens, Can do, Never, the stronger form, its sounds, and the M9 line of its
// ground marks. Every expected number is read from the data (the settings `badger.*`, the kit card's words
// and times), never from the role's kit or the signature's file.
//
// The role is made here with the signature handed in (`bombardier(frame, [holdStill()])`): the table of
// roles (roles.ts) is the roles' agent's, and hands it in its own rev.
//
// THE TEST'S RIDER: the stub of the rider moves nobody, so a rider who rides is put at another place before
// every tick (`stir`), and one who stands is left where he is.
import { describe, expect, it } from 'vitest';
import { bossAttackCards, kitCard, soundCues } from '../../../src/data/index';
import type { KitCardCode } from '../../../src/data/index';
import type { SimEvent, Vec } from '../../../src/sim/contract/index';
import { bombardier, bombardierOwn } from '../../../src/sim/boss/bombardier';
import type { BombardierKit } from '../../../src/sim/boss/bombardier';
import { HOLD_STILL_KEY, holdStill, holdStillOwn } from '../../../src/sim/boss/bombardier-la1';
import { at, awayFrom, events, momentsNamed, phaseLog, rideTo, roleFixture, standing, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';

type F = RoleFixture<BombardierKit>;

/** The land of the card, as the signature says it. */
const LAND = holdStill().land;
/** The Badger: the Bombardier's role with the Keep's signature. */
const badger = (strong = false): F => roleFixture((frame) => bombardier(frame, [holdStill()]), 'Bombardier', strong, LAND);
/** The role with no signature handed in, in the same fight. */
const plain = (strong = false): F => roleFixture((frame) => bombardier(frame), 'Bombardier', strong, LAND);
const own = (f: F) => bombardierOwn(f.fight);
const sign = (f: F) => holdStillOwn(f.fight);
const n = (f: F, name: Parameters<F['data']['number']>[0]) => f.data.number(name);
const now = (f: F) => f.state.clock.tick;
const middle = (f: F): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y });

/** A number a card writes in its words, as this test reads them (the data names it not yet; as bombardier.test.ts). */
const wordsOf = (code: KitCardCode, field: string, words: RegExp): number => {
  const found = words.exec(kitCard(code).fields[field]!.raw);
  expect(found).not.toBeNull();
  return Number(found![1]);
};
/** The words the plan counts with, as this test reads them: no number of the game. */
const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
/** The kegs of a Keg Lob: "Three Landing rings" (card Bo1, Tell). */
const lobCount = (): number => {
  const found = /^(\w+) Landing rings/.exec(kitCard('Bo1').fields['Tell']!.raw);
  expect(found).not.toBeNull();
  const count = WORDS.indexOf(found![1]!.toLowerCase());
  expect(count).toBeGreaterThan([].length);
  return count;
};
/** The ticks between two throws of a Keg Lob (card Bo1, Tell: "throws are 0.4 s apart"). */
const gapTicks = (f: F, throws: number) => f.ctx.ticks(throws * wordsOf('Bo1', 'Tell', /throws are ([\d.]+) s apart/));
/** The ticks the rider must have stood: `badger.still_s` (l.94). */
const stillTicks = (f: F) => f.ctx.ticks(n(f, 'badger.still_s'));
/** The ticks it shakes its paw, open: `badger.singed_paw_open_s` (l.94). */
const pawTicks = (f: F) => f.ctx.ticks(n(f, 'badger.singed_paw_open_s'));
/** A stride of the knight's, in L a tick. */
const stride = (f: F) => n(f, 'knight_ride_speed_L_s') / f.data.stepHz;

/** The rider is at another place than on the tick before: a stride up, a stride down. */
function stir(f: F): void {
  const p = f.state.rider.pos;
  rideTo(f, { x: p.x, y: p.y + (now(f) % [f, f].length === [].length ? stride(f) : -stride(f)) });
}
/** Ticks are run to a tick, the rider riding. */
function rideUntil(f: F, to: number): void {
  while (now(f) < to) {
    stir(f);
    tick(f);
  }
}
/** Ticks are run to a tick, the rider standing. */
function standUntil(f: F, to: number): void {
  while (now(f) < to) tick(f);
}
/** The rider riding, the loop is played to the first tick of a Keg Lob's wind-up. The last ride is seen on that tick. */
function toWindup(f: F): void {
  until(f, () => {
    if (own(f).phase === 'windup') return true;
    stir(f);
    return false;
  }, 'the wind-up of the Keg Lob');
  expect(own(f).attack).toBe('lob');
}
/** The tick of a throw of the Keg Lob under way, from the first (the role's own clock of its wind-up). */
const throwTick = (f: F, nth: number) => own(f).lob.began + gapTicks(f, nth);
/** Is a stand under way (beat.ts: the role's phase `beat`, its part `stand`)? */
const stands = (f: F) => own(f).phase === 'beat' && own(f).inter?.part === 'stand';
/** The Landing rings of the body, as they were laid: every hazard of its own, spent or not. */
const ringsOf = (f: F) => f.state.hazards.filter((h) => h.ownerId === f.body.id);
/** The id of a cue by the name the plan's sound list gives it (game-plan/sound/cues.tsv, the Badger's rows). */
const cue = (name: string): string => {
  const found = Object.entries(soundCues).filter(([, c]) => String(c['name']).endsWith(`: ${name}`));
  expect(found).toHaveLength([name].length);
  return found[0]![0];
};
/**
 * The moments of the kit's own that the body says whatever its signature does: a keg's fall and the kegs
 * coming back (tests/sim/boss/bombardier.test.ts proves their ticks), named by the plan's words of their cues.
 */
const kitsOwn = (f: F) => momentsNamed(f.body.body, /between the throw or drop and the landing|the kegs come back onto the frame/);
/** The moments of the boss said since a count of events, every one but the kit's own. */
const momentsSince = (f: F, from: number) => {
  const kit = kitsOwn(f);
  return (events(f, 'bossBeat') as Extract<SimEvent, { type: 'bossBeat' }>[]).slice(from).map((e) => e.moment).filter((m) => !kit.includes(m));
};

/**
 * The rider rides to the last tick but `still` before a throw of the Keg Lob and stands from then on: at the
 * throw he has stood `still` ticks. Gives the tick of the throw; the ticks are run to the tick before it.
 */
function standBefore(f: F, nth: number, still: number): number {
  toWindup(f);
  const at = throwTick(f, nth);
  expect(at - still, 'the stand begins in the Keg Lob').toBeGreaterThanOrEqual(now(f));
  rideUntil(f, at - still);
  standUntil(f, at - [f].length);
  return at;
}

describe('Hold Still (LA1-borderland-keep.md l.92 to l.99), the Powder-Badger\'s signature', () => {
  it('is the signature of land 1\'s Bombardier, by its card\'s name, with a state of its own', () => {
    const s = holdStill();
    expect(bossAttackCards(`LA${s.land}`).find((b) => b.role === s.role)?.name).toBe('Powder-Badger');
    expect(s.role).toBe('Bombardier');
    expect(s.name).toBe('Hold Still');
    expect(s.key).toBe(HOLD_STILL_KEY);
    const f = badger();
    expect(f.fight.own[HOLD_STILL_KEY]).toBeDefined();
    expect(sign(f)).toMatchObject({ still: [].length, drops: [].length });
  });

  // Sees (l.93): "a small ring of hoof-dust puffs under the horse with every stride. When the horse stops,
  // the puffs stop and the Badger's ears swing about, hunting."
  it('Sees: the state counts the ticks the horse has stood: none while he rides, one more a tick while he stands, none again at his next stride', () => {
    const f = badger();
    toWindup(f);
    expect(sign(f).still).toBe([].length);
    const stood = [f, f, f].length;
    standUntil(f, now(f) + stood);
    expect(sign(f).still).toBe(stood);
    stir(f);
    tick(f);
    expect(sign(f).still).toBe([].length);
  });

  // Happens (l.94): "if the rider has stood still for the last `badger.still_s` = 0.6 s before a throw's ring
  // would appear, the Badger loses him. No ring is drawn and no keg flies. ... open for
  // `badger.singed_paw_open_s` = 1.5 s (`open_bonus_boss`), and the rest of that Keg Lob is cancelled."
  it('Happens: a rider who has stood badger.still_s before the first throw is lost: no ring, no keg, and it stands open for badger.singed_paw_open_s', () => {
    const f = badger();
    const before = events(f, 'bossOpen').length;
    const at = standBefore(f, [].length, stillTicks(f));
    expect(own(f).phase).toBe('windup');
    tick(f);
    expect(now(f)).toBe(at);
    expect(ringsOf(f)).toEqual([]);
    expect(own(f).lob.thrown).toBe([].length);
    expect(stands(f)).toBe(true);
    expect(f.fight.open).toBe(true);
    expect(sign(f).drops).toBe([f].length);
    expect(sign(f).dropped).toBe(at);
    const opened = events(f, 'bossOpen').slice(before);
    expect(opened).toHaveLength([f].length);
    expect(opened[0]).toMatchObject({ open: true });
    let open = 0;
    while (f.fight.open) {
      expect(stands(f)).toBe(true);
      open += 1;
      tick(f);
    }
    expect(open).toBe(pawTicks(f));
  });

  it('Happens: the time is badger.still_s to the tick: a tick less and the ring is drawn as the kit draws it', () => {
    const f = badger();
    const at = standBefore(f, [].length, stillTicks(f) - [f].length);
    const where = { ...f.state.rider.pos };
    tick(f);
    expect(now(f)).toBe(at);
    expect(stands(f)).toBe(false);
    expect(own(f).lob.thrown).toBe([f].length);
    const rings = standing(f);
    expect(rings).toHaveLength([f].length);
    expect(rings[0]!.shape).toMatchObject({ kind: 'circle', x: where.x, y: where.y });
    expect(sign(f).drops).toBe([].length);
  });

  it('Happens: the rest of that Keg Lob is cancelled: no keg is thrown through the stand or after it, though he rides again, and the loop goes on to its next attack', () => {
    const f = badger();
    standBefore(f, [].length, stillTicks(f));
    tick(f);
    expect(stands(f)).toBe(true);
    until(f, () => {
      expect(ringsOf(f).filter((h) => h.attack === f.kit.lob.name)).toEqual([]);
      if (own(f).attack !== '' && own(f).attack !== 'lob') return true;
      stir(f);
      return false;
    }, 'the next attack of the loop');
    expect(own(f).loop).toBe([].length);
    expect(own(f).attack).toBe('roll');
    expect(sign(f).drops).toBe([f].length);
  });

  it('Happens: a later throw is lost the same way: the kegs before it are thrown, it and those after it are not, and it stands open when the rings drawn have burst', () => {
    const count = lobCount();
    expect(count).toBeGreaterThan([count].length);
    for (let nth = [count].length; nth < count; nth++) {
      const f = badger();
      const at = standBefore(f, nth, stillTicks(f));
      tick(f);
      expect(now(f)).toBe(at);
      // The kegs before it were thrown; this one was not.
      const drawn = ringsOf(f);
      expect(drawn, `the throw ${nth}`).toHaveLength(nth);
      expect(own(f).lob.thrown).toBe(nth);
      expect(sign(f).lost).toBe(at);
      expect(stands(f)).toBe(false);
      const last = Math.max(...drawn.map((h) => h.endAt));
      expect(last).toBeGreaterThan(at);
      // He rides again: the Badger has lost him for this Keg Lob.
      until(f, () => {
        if (stands(f)) return true;
        expect(f.fight.open).toBe(false);
        stir(f);
        return false;
      }, 'the yelp');
      expect(now(f)).toBe(last);
      expect(ringsOf(f).map((h) => h.id)).toEqual(drawn.map((h) => h.id));
      expect(sign(f).drops).toBe([f].length);
      expect(sign(f).lost).toBeLessThan([].length);
      let open = 0;
      while (f.fight.open) {
        open += 1;
        stir(f);
        tick(f);
      }
      expect(open).toBe(pawTicks(f));
      expect(ringsOf(f).map((h) => h.id)).toEqual(drawn.map((h) => h.id));
    }
  });

  // Can do (l.95): "dodge the first keg's ring, then let go of the controls so the horse stops ..., outside
  // every live ring. Stand still through the next throw's tell and punish the yelp."
  it('Can do: a rider at the knight\'s speed rides through the first throw, stops, loses the Badger at a later throw, rides out of the rings drawn before they burst, and finds it open', () => {
    const f = badger();
    const body = n(f, 'rider_body_radius_L');
    const count = lobCount();
    // He starts on the Badger's side of the ring's middle and rides away from it, through the middle.
    const way = Math.atan2(middle(f).y - f.body.pos.y, middle(f).x - f.body.pos.x);
    rideTo(f, at(f.body.pos, way, f.fight.ring!.r / [f, f].length));
    const on = () => rideTo(f, at(f.state.rider.pos, way, stride(f)));
    until(f, () => {
      if (own(f).phase === 'windup') return true;
      on();
      return false;
    }, 'the wind-up of the Keg Lob');
    // The last throw is the one he loses: he stops badger.still_s before it.
    const lost = throwTick(f, count - [count].length);
    const stop = lost - stillTicks(f);
    expect(stop, 'he rides through the first throw').toBeGreaterThan(throwTick(f, [].length));
    const touched: number[] = [];
    const look = () => {
      for (const h of standing(f)) if (h.liveAt <= now(f) && now(f) < h.endAt && awayFrom(h.shape, f.state.rider.pos) <= body) touched.push(h.id);
    };
    while (now(f) < stop) {
      on();
      tick(f);
      look();
    }
    while (now(f) < lost) {
      tick(f);
      look();
    }
    expect(sign(f).lost).toBe(lost);
    expect(ringsOf(f)).toHaveLength(count - [count].length);
    // He rides on, out of the rings that were drawn, until it yelps.
    until(f, () => {
      look();
      if (stands(f)) return true;
      on();
      return false;
    }, 'the yelp');
    expect(touched).toEqual([]);
    expect(f.fight.open).toBe(true);
    expect(sign(f).drops).toBe([f].length);
    expect(Math.hypot(f.state.rider.pos.x - middle(f).x, f.state.rider.pos.y - middle(f).y)).toBeLessThan(f.fight.ring!.r - body);
  });

  // Never (l.96): "a dropped keg never bursts".
  it('Never: a dropped keg does not burst: from the yelp to the end of the stand no mark is laid, and the Badger\'s health is what it was', () => {
    const f = badger();
    standBefore(f, [].length, stillTicks(f));
    const health = f.body.hp;
    tick(f);
    expect(stands(f)).toBe(true);
    while (stands(f)) {
      expect(ringsOf(f)).toEqual([]);
      expect(own(f).blasts).toEqual([]);
      tick(f);
    }
    expect(ringsOf(f)).toEqual([]);
    expect(f.body.hp).toBe(health);
  });

  // Never (l.96): "the play works only on Keg Lob".
  for (const strong of [false, true]) {
    it(`Never: only on Keg Lob: a rider who stands through every other attack of the ${strong ? 'stronger form\'s ' : ''}loop changes nothing of it`, () => {
      const ride = (f: F) => phaseLog(f, () => {
        // He rides while the Keg Lob is under way and before it; he stands from its recovery on.
        if (own(f).phase === 'start' || (own(f).attack === 'lob' && own(f).phase !== 'recovery')) stir(f);
        return own(f).loop > [].length;
      });
      const f = badger(strong);
      const with_ = ride(f);
      const without = ride(plain(strong));
      expect(with_).toEqual(without);
      const tells = with_.filter((l) => l.phase === 'tell').map((l) => l.attack);
      expect(tells).toContain('roll');
      expect(tells).toContain('ring');
      if (strong) expect(tells).toContain('barrel');
      expect(sign(f).drops).toBe([].length);
      expect(with_.filter((l) => l.phase === 'beat')).toEqual([]);
    });
  }

  // Never (l.96): "a ring already drawn always lands."
  it('Never: a ring already drawn lands: each ring drawn before the lost throw goes live and ends on its own ticks, as it would with no signature', () => {
    const count = lobCount();
    const nth = count - [count].length;
    const f = badger();
    const at = standBefore(f, nth, stillTicks(f));
    tick(f);
    expect(sign(f).lost).toBe(at);
    const drawn = ringsOf(f).map((h) => ({ id: h.id, shape: h.shape, liveAt: h.liveAt, endAt: h.endAt }));
    // The same ride with no signature: the same rings, at the same ticks.
    const p = plain();
    standBefore(p, nth, stillTicks(p));
    tick(p);
    expect(ringsOf(p).slice([].length, nth).map((h) => ({ id: h.id, shape: h.shape, liveAt: h.liveAt, endAt: h.endAt }))).toEqual(drawn);
    expect(ringsOf(p).length).toBeGreaterThan(drawn.length);
    // Each goes live on its tick and is not spent before its end.
    const live = new Set<number>();
    until(f, () => {
      for (const h of ringsOf(f)) {
        const d = drawn.find((x) => x.id === h.id)!;
        expect({ liveAt: h.liveAt, endAt: h.endAt }).toEqual({ liveAt: d.liveAt, endAt: d.endAt });
        if (now(f) < d.endAt) expect(h.phase, `ring ${h.id} at tick ${now(f)}`).not.toBe('spent');
        if (now(f) >= d.liveAt && now(f) < d.endAt && h.phase === 'live') live.add(h.id);
      }
      return stands(f);
    }, 'the yelp');
    expect([...live].sort()).toEqual(drawn.map((d) => d.id).sort());
  });

  it('A loss whose Keg Lob another hand breaks off (a Rise again) owes no yelp: the next Keg Lob\'s recovery is the kit\'s', () => {
    const f = badger();
    const count = lobCount();
    const at = standBefore(f, count - [count].length, stillTicks(f));
    tick(f);
    expect(sign(f).lost).toBe(at);
    f.role.rest(f.state, f.ctx, f.fight, f.body, f.data.numbers('boss_rest_by_land_s')[LAND - [LAND].length]!);
    stir(f);
    tick(f);
    expect(sign(f).lost).toBeLessThan([].length);
    // He rides through the whole of the next Keg Lob: it recovers as the kit does.
    until(f, () => {
      if (own(f).phase === 'recovery' && own(f).attack === 'lob') return true;
      expect(stands(f)).toBe(false);
      stir(f);
      return false;
    }, 'the recovery of the next Keg Lob');
    expect(sign(f).drops).toBe([].length);
    expect(f.fight.open).toBe(false);
  });

  // The stronger form (l.99): "Hold Still still works on its Keg Lob."
  it('Stronger form: Hold Still works on its Keg Lob: no ring, no keg, open for badger.singed_paw_open_s', () => {
    const f = badger(true);
    standBefore(f, [].length, stillTicks(f));
    tick(f);
    expect(ringsOf(f)).toEqual([]);
    expect(stands(f)).toBe(true);
    let open = 0;
    while (f.fight.open) {
      open += 1;
      tick(f);
    }
    expect(open).toBe(pawTicks(f));
  });

  // The sounds (l.100; game-plan/sound/cues.tsv: badger_sniff, badger_yelp, fuse_sputter, each a moment of the boss).
  it('Sounds: the sniff is said on the tick the Badger loses him, the yelp and the sputter on the tick it drops the keg, each once', () => {
    const [sniff, yelp, sputter] = [cue('badger_sniff'), cue('badger_yelp'), cue('fuse_sputter')];
    // A later throw: the sniff at the loss, the two others when the rings drawn have burst.
    const f = badger();
    const said = events(f, 'bossBeat').length;
    standBefore(f, lobCount() - [f].length, stillTicks(f));
    expect(momentsSince(f, said)).toEqual([]);
    tick(f);
    expect(momentsSince(f, said)).toEqual([sniff]);
    until(f, () => stands(f), 'the yelp');
    expect(momentsSince(f, said)).toEqual([sniff, yelp, sputter]);
    until(f, () => !stands(f), 'the stand\'s end');
    expect(momentsSince(f, said)).toEqual([sniff, yelp, sputter]);
    // The first throw: nothing is drawn, so all three on one tick.
    const g = badger();
    const before = events(g, 'bossBeat').length;
    standBefore(g, [].length, stillTicks(g));
    tick(g);
    expect(momentsSince(g, before)).toEqual([sniff, yelp, sputter]);
    for (const e of events(g, 'bossBeat').slice(before)) expect(e).toMatchObject({ id: g.body.id, body: g.body.body });
  });

  // M9 (tools/GATE-2.md row M9; tests/sim/boss/m9-roles.test.ts): the ground marks of the signature, counted.
  it('M9: Hold Still lays no ground mark: in a loop with a dropped keg every mark of the body is a kit card\'s of its land card, and none is first seen while it sniffs or shakes its paw', () => {
    const f = badger();
    const card = bossAttackCards(`LA${LAND}`).find((b) => b.role === 'Bombardier')!;
    const codes = card.attacks.map((a) => a.kitCard);
    const known = new Set<number>();
    const inPlay: number[] = [];
    // The last throw of the first Keg Lob is lost; the rest of the loop he rides.
    const lost = standBefore(f, lobCount() - [f].length, stillTicks(f));
    for (const h of f.state.hazards) known.add(h.id);
    until(f, () => {
      for (const h of f.state.hazards) {
        if (known.has(h.id)) continue;
        known.add(h.id);
        if (stands(f) || sign(f).lost >= [].length) inPlay.push(h.id);
      }
      if (own(f).loop > [].length) return true;
      if (now(f) >= lost) stir(f);
      return false;
    }, 'the loop\'s end');
    expect(sign(f).drops).toBe([f].length);
    const laid = ringsOf(f);
    expect(laid.length).toBeGreaterThan([].length);
    // The signature's own marks: a hazard with no kit card, or first seen in its play.
    const signs = laid.filter((h) => h.card === undefined || !codes.includes(h.card) || inPlay.includes(h.id));
    expect(signs).toEqual([]);
  });
});
