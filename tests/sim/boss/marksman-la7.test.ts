// Follow Her Through, the signature of the Lantern Courtier, the Marksman of the Gloaming Glade
// (game-plan/boss-cards/LA7-gloaming-glade.md l.81 to l.86, the land table's row l.77): one test a clause of
// its card, Sees, Happens, Can do, Never, the stronger form's sound, its sounds and the M9 line of its
// ground marks. Every expected number is read from the data (the settings `courtier.*`, the kit card's named
// measures), never from the role's kit or the signature's file.
//
// The role is made here with the signature handed in (`marksman(frame, [followHerThrough()])`): the table of
// roles (roles.ts) is the roles' agent's, and hands it in its own rev (the lead's rule of Dec 3, 8:39 PM MT).
//
// THE DOOR THAT MOVES THE KNIGHT is the rider's (Contract 4, OWED O885: RiderModule.carryFree and carry,
// agent/integration 18918e44, not on this tree): the signature asks it guarded and moves nobody. The tests
// hand the fixture's rider a door of their own that writes down what it is asked and answers as the test
// says; one test holds the card with no door at all.
//
// FOUR NUMBERS of the card have no name in the data yet (asked of the data's agent for DV31):
// `courtier.arch_mouth_L`, `courtier.arch_pass_s`, `courtier.arch_exit_behind_L`, `courtier.arch_wilt_s`.
// The signature reads them `namedOrNull`; every fixture here names each for the data it rides on where the
// data names none, by a stand-in taken from another number of the data (it proves the rule, not the value),
// so these tests stand before DV31 and after it. One test holds the card off while a name is lacking.
import { describe, expect, it } from 'vitest';
import { bossAttackCards, bossSignature, kitCard, kitCardNumber, kitNumber, soundCues } from '../../../src/data/index';
import { addEnemy, addHazard } from '../../../src/sim/contract/index';
import type { Hazard, HazardEffect, Vec } from '../../../src/sim/contract/index';
import { HAZARD_EFFECTS } from '../../../src/sim/contract/index';
import { marksman, marksmanOwn } from '../../../src/sim/boss/marksman';
import type { Leap, MarksmanKit } from '../../../src/sim/boss/marksman';
import { FOLLOW_KEY, archesOf, followHerThrough, followOwn } from '../../../src/sim/boss/marksman-la7';
import { NEAR, rideTo, roleFixture, tick, ticks, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { bareTells, cueAsks, named, saidAt } from './signs-b-helpers';

type F = RoleFixture<MarksmanKit>;
/** What the rider's door is asked with (Contract 4, types.ts RiderCarry). */
type Ask = { to: Vec; at: number; safeUntil: number; by: number; source: string };
/** The door the tests hand the rider: what it was asked, in order, each with the tick of the asking. */
type Doors = { probes: (Ask & { tick: number })[]; asks: (Ask & { tick: number })[] };

/** The land of the card, as the signature says it. */
const LAND = followHerThrough().land;
/** The signature's name, as the data holds it (views.json, bossSignatures: the plan's own name of the move). */
const BODY = 'enemy_la7_lantern_courtier';
const NAME = bossSignature(BODY).name;
/** The names the data is asked for the card's four numbers by. */
const MOUTH = 'courtier.arch_mouth_L';
const PASS = 'courtier.arch_pass_s';
const BEHIND = 'courtier.arch_exit_behind_L';
const WILT = 'courtier.arch_wilt_s';
const ASKED = [MOUTH, PASS, BEHIND, WILT];
/** The number each of the four rides on where the data names none: another number of the data, no value of the card. */
const STAND_INS: Record<string, string> = {
  [MOUTH]: 'enemy_boss_body_radius_L',
  [PASS]: 'boss_reach_margin_s',
  [BEHIND]: 'courtier.lure_bulge_L',
  [WILT]: 'boss_flinch_s',
};
/** The kit's Fall Back, by its card's name (ENEMIES-bosses.md, card M3). */
const FALL = kitCard('M3').name;
/** "when the rider closes inside 2.5 L" (l.82): the Fall Back's own measure, and its leap's length (card M3). */
const WITHIN = kitCardNumber('M3', 'When', 'within_L');
const LEAP = kitNumber('M3', 'Strike', 'leap_L');
/** The names of her tells' times, the plain form's; the stronger form's Bolt Wall has its own. */
const TELLS = ['marksman.fan.tell_s', 'marksman.burst.tell_s', 'marksman.fallback.tell_s'];
/** A half: a share of the tests' own. */
const HALF = [NAME].length / [NAME, NAME].length;

/**
 * The fixture's data names the four: its own where it names one (after DV31), the stand-in where it names
 * none. `over` puts a number of the test's in a name's place, whatever the data holds (null: no such name).
 */
function named4<T extends F>(f: T, over: Record<string, number | null> = {}): T {
  const real = f.data.number.bind(f.data) as (name: string) => number;
  const number = (name: string): number => {
    if (name in over) {
      const value = over[name];
      if (value === null || value === undefined) throw new Error(`no setting ${name}`);
      return value;
    }
    const standIn = STAND_INS[name];
    if (standIn === undefined) return real(name);
    try {
      return real(name);
    } catch {
      return real(standIn);
    }
  };
  (f.data as { number: unknown }).number = number;
  expect(f.ctx.data).toBe(f.data);
  return f;
}

/** The Courtier: the Marksman's role with the Glade's signature. */
const courtier = (strong = false, over: Record<string, number | null> = {}): F =>
  named4(roleFixture((frame) => marksman(frame, [followHerThrough()]), 'Marksman', strong, LAND), over);
/** The role with no signature handed in, in the same fight. */
const plain = (strong = false): F => named4(roleFixture((frame) => marksman(frame), 'Marksman', strong, LAND));

const own = (f: F) => marksmanOwn(f.fight);
const sign = (f: F) => followOwn(f.fight);
const n = (f: F, name: string) => (f.data.number as (name: string) => number)(name);
const now = (f: F) => f.state.clock.tick;
const middle = (f: F): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y });
const away = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
const arches = (f: F) => archesOf(f.fight, f.body.pos);
/** The ticks of a named time. */
const t = (f: F, name: string) => f.ctx.ticks(n(f, name));
/** The ticks of his pass: one at the least (a pass of no tick is no pass). */
const passTicks = (f: F) => Math.max([f].length, t(f, PASS));
/** "the whole footprint he arrives in": the larger of his body's circle and his hurt circle. */
const footprint = (f: F) => Math.max(n(f, 'rider_body_radius_L'), n(f, 'rider_hurt_radius_L'));
/** The one cue of the plan's sound list with a name. */
function cue(name: string): string {
  const found = Object.entries(soundCues).filter(([, c]) => String(c['name']).endsWith(`: ${name}`));
  expect(found).toHaveLength([name].length);
  return found[0]![0];
}

/**
 * The rider's door, the tests' own: it writes down each asking and answers as the test says. It moves
 * nobody: where he comes out is the rider's own step, played by a test that needs it.
 */
function door(f: F, answers: { free?: (ask: Ask) => boolean; carries?: (ask: Ask) => boolean } = {}): Doors {
  const out: Doors = { probes: [], asks: [] };
  const modules = f.ctx.modules as unknown as { rider: Record<string, unknown> };
  modules.rider = {
    ...modules.rider,
    carryFree(_state: unknown, _ctx: unknown, ask: Ask): boolean {
      out.probes.push({ ...structuredClone(ask), tick: now(f) });
      return answers.free?.(ask) ?? true;
    },
    carry(_state: unknown, _ctx: unknown, ask: Ask): boolean {
      out.asks.push({ ...structuredClone(ask), tick: now(f) });
      return answers.carries?.(ask) ?? true;
    },
  };
  return out;
}

/** The leap of a Fall Back as the role keeps it, and the line it runs along. */
function leapOf(f: F): Leap & { ux: number; uy: number } {
  const l = own(f).leap;
  const length = Math.hypot(l.x1 - l.x0, l.y1 - l.y0);
  return { from: { x: l.x0, y: l.y0 }, to: { x: l.x1, y: l.y1 }, rings: [], tellS: [].length, ux: (l.x1 - l.x0) / length, uy: (l.y1 - l.y0) / length };
}
/** His exit behind a place of hers: the card's length beyond it on the line from the near arch through the far one. */
function behind(f: F, her: Vec): Vec {
  const l = leapOf(f);
  return { x: her.x + l.ux * n(f, BEHIND), y: her.y + l.uy * n(f, BEHIND) };
}

/**
 * She is played to her first rest with the knight in the ring's middle; then he comes within the Fall
 * Back's measure of her, and the Fall Back locks on the next tick. `first` is called before that tick.
 */
function lock(f: F, first: () => void = () => {}): void {
  until(f, () => own(f).phase === 'rest', 'her first rest');
  const her = f.body.pos;
  const share = (WITHIN * HALF) / away(her, middle(f));
  rideTo(f, { x: her.x + (middle(f).x - her.x) * share, y: her.y + (middle(f).y - her.y) * share });
  first();
  tick(f);
  expect(own(f).attack).toBe('fallback');
  expect(own(f).phase).toBe('tell');
}
/** From the lock, the knight in the ring's middle: to the tick she is out of the far arch. Gives that tick. */
function out(f: F): number {
  rideTo(f, middle(f));
  until(f, () => own(f).phase === 'recovery', 'her coming out of the far arch');
  expect(own(f).attack).toBe('fallback');
  expect(away(f.body.pos, leapOf(f).to)).toBe([].length);
  return now(f);
}
/** The arches stand, the knight in the ring's middle: the Courtier with a door, at the tick she is out. */
function standing(strong = false, answers: Parameters<typeof door>[1] = {}, over: Record<string, number | null> = {}): { f: F; d: Doors; outAt: number } {
  const f = courtier(strong, over);
  const d = door(f, answers);
  lock(f);
  const outAt = out(f);
  expect(sign(f).arch).toBe('stands');
  return { f, d, outAt };
}
/** The knight rides into the near arch's mouth, to its middle, and the tick is played. */
function rideIn(f: F): void {
  rideTo(f, arches(f)!.near);
  tick(f);
}
/** The leap of the fight as it will lock, learned from a fight played the same way (the role draws nothing). */
function foreseen(strong = false): { near: Vec; far: Vec; exit: Vec } {
  const f = courtier(strong);
  door(f);
  lock(f);
  return { near: leapOf(f).from, far: leapOf(f).to, exit: behind(f, leapOf(f).to) };
}
/** A mark of somebody else's: a circle that hurts, or one with an effect, in its tell or live. */
function mark(f: F, at: Vec, r: number, phase: Hazard['phase'], liveIn = [f].length, effect?: HazardEffect): Hazard {
  const liveAt = now(f) + (phase === 'tell' ? liveIn : [].length);
  return addHazard(f.state, {
    ownerId: -[f].length, owner: 'enemies', attack: 'a mark of the test', class: 'Hit', phase, shape: { kind: 'circle', x: at.x, y: at.y, r },
    liveAt, endAt: liveAt + f.ctx.ticks(n(f, 'level_length_s')), once: false, raw: [].length, own: {},
    ...(effect === undefined ? {} : { effect }),
  });
}
/** The ticks at which she stood open, from now until she is open no more (the fight played on with the knight where he is). */
function openTicks(f: F): number[] {
  const seen: number[] = [];
  if (f.fight.open) seen.push(now(f));
  until(f, () => {
    if (!f.fight.open) return true;
    if (seen[seen.length - [f].length] !== now(f)) seen.push(now(f));
    return false;
  }, 'the open stand\'s end');
  return seen;
}

describe('Follow Her Through (LA7-gloaming-glade.md l.81 to l.86), the Lantern Courtier\'s signature', () => {
  it('is the signature of land 7\'s Marksman, by the name the data holds, with a state of its own and no arches', () => {
    const s = followHerThrough();
    const card = bossAttackCards(`LA${s.land}`).find((b) => b.role === 'Marksman')!;
    expect(card.name).toBe(bossSignature(BODY).shown);
    expect(bossSignature(BODY).land).toBe(`LA${s.land}`);
    expect(s.role).toBe(bossSignature(BODY).role);
    expect(s.name).toBe(NAME);
    expect(s.key).toBe(FOLLOW_KEY);
    const f = courtier();
    expect(f.body.body).toBe(BODY);
    expect(f.fight.own[FOLLOW_KEY]).toBeDefined();
    expect(sign(f)).toMatchObject({ arch: '', caught: false, formed: [].length, plain: [].length, followed: [].length, refused: [].length, unused: [].length });
    expect(arches(f)).toBeNull();
  });

  // WAITS for the data (DV31): no stand-in is typed in the signature's file.
  it.each(ASKED)('is off while the data names no %s: no arches form, nothing is said, the door is never asked, and she plays the kit\'s plain leap tick for tick', (name) => {
    const f = courtier(false, { [name]: null });
    const d = door(f);
    const p = plain();
    lock(f);
    lock(p);
    expect(now(f)).toBe(now(p));
    const end = now(f) + t(f, 'marksman.fallback.tell_s') + t(f, 'courtier.arch_open_s') + t(f, 'courtier.caught_open_s');
    while (now(f) < end) {
      // The knight stands where she stood: in the mouth, were there an arch.
      rideTo(f, leapOf(f).from);
      rideTo(p, leapOf(p).from);
      tick(f);
      tick(p);
      expect(f.body.pos).toEqual(p.body.pos);
      expect(own(f).phase).toBe(own(p).phase);
      expect(arches(f)).toBeNull();
    }
    expect(sign(f).formed).toBe([].length);
    expect(sign(f).plain).toBe([].length);
    expect(bareTells(f, NAME)).toEqual([]);
    expect(saidAt(f, cue('vine_arch_wilt'))).toEqual([]);
    expect(d.probes).toEqual([]);
    expect(d.asks).toEqual([]);
    expect(f.state.hazards.map((h) => h.attack)).toEqual(p.state.hazards.map((h) => h.attack));
  });

  // The value of a number asked of the data, by its name: a test from the data set that names it on.
  named(PASS, 'the pass is the card\'s "0.25 s later" (l.83): the time the sound list writes for the knight\'s own passage (cue vine_arch_step)', () => {
    const f = courtier();
    const step = (soundCues as Record<string, unknown>)[cue('vine_arch_step')];
    expect(JSON.stringify(step)).toContain(`the knight's own passage (${n(f, PASS)} s`);
  });

  // "she Falls Back: a vine arch rises round her and a second arch shows ... 3 L away" (l.82).
  it('Sees: when her Fall Back locks the arches form, the near one where she stands and the far one where her leap ends, the kit\'s leap away; they grow through her tell', () => {
    const f = courtier();
    door(f);
    expect(arches(f)).toBeNull();
    lock(f);
    const l = leapOf(f);
    expect(sign(f).formed).toBe([f].length);
    expect(sign(f).plain).toBe([].length);
    const a = arches(f)!;
    expect(a.state).toBe('grows');
    expect(a.near).toEqual(l.from);
    expect(a.near).toEqual(f.body.pos);
    expect(a.far).toEqual(l.to);
    expect(away(a.near, a.far)).toBeCloseTo(LEAP);
    // Through the whole tell.
    rideTo(f, middle(f));
    until(f, () => own(f).phase !== 'tell', 'the tell\'s end');
    expect(own(f).phase).toBe('strike');
    expect(arches(f)!.near).toEqual(l.from);
    expect(arches(f)!.far).toEqual(l.to);
  });

  // "She steps into the near arch and out of the far one" (l.82); the table's row (l.77): "she vanishes into
  // the near arch and comes out of the far one 0.4 s later".
  it('Sees: through her leap she travels in the arches, and on the tick she is out the near arch stands; the role is answered `unseen` for the leap (the stand-in of its door B5), and nothing where no arches form', () => {
    const f = courtier();
    door(f);
    lock(f);
    rideTo(f, middle(f));
    until(f, () => own(f).phase === 'strike', 'her leap');
    const outAt = own(f).until;
    while (now(f) < outAt - [f].length) {
      expect(arches(f)!.state).toBe('travels');
      tick(f);
    }
    expect(arches(f)!.state).toBe('travels');
    tick(f);
    expect(now(f)).toBe(outAt);
    expect(own(f).phase).toBe('recovery');
    expect(arches(f)!.state).toBe('stands');
    // The answer itself, asked as the role asks it.
    const leaps = followHerThrough().seams.leaps! as unknown as (...args: unknown[]) => unknown;
    const g = courtier();
    door(g);
    const leap: Leap = { from: { ...g.body.pos }, to: middle(g), rings: [], tellS: n(g, 'marksman.fallback.tell_s') };
    expect(leaps(g.state, g.ctx, g.fight, g.body, leap)).toEqual({ unseen: true });
    expect(sign(g).formed).toBe([g].length);
    // A leap of no length: the two arches would be one.
    expect(leaps(g.state, g.ctx, g.fight, g.body, { ...leap, to: { ...g.body.pos } }) ?? null).toBeNull();
    expect(sign(g).formed).toBe([g].length);
    expect(sign(g).plain).toBe([g].length);
    expect(arches(g)).toBeNull();
  });

  // "The near arch stays standing, its flowers lit, for `courtier.arch_open_s` = 1.5 s after she comes out"
  // (l.82); "The arches then wilt" (l.83); the wilt's time (l.85, "0.25 s, with `vine_arch_wilt`").
  it('Sees: with nobody riding in, the near arch stands courtier.arch_open_s from the tick she is out, then the arches wilt for courtier.arch_wilt_s, with the wilt\'s sound once, and are gone', () => {
    const { f, d, outAt } = standing();
    const seen: number[] = [outAt];
    until(f, () => {
      if (arches(f)?.state !== 'stands') return true;
      if (seen[seen.length - [f].length] !== now(f)) seen.push(now(f));
      return false;
    }, 'the standing\'s end');
    expect(seen).toHaveLength(t(f, 'courtier.arch_open_s'));
    expect(arches(f)!.until).toBe(now(f) + t(f, WILT));
    const wilting: number[] = [];
    until(f, () => {
      if (arches(f)?.state !== 'wilts') return true;
      wilting.push(now(f));
      return false;
    }, 'the wilt\'s end');
    expect(wilting[0]).toBe(outAt + t(f, 'courtier.arch_open_s'));
    expect(wilting).toHaveLength(t(f, WILT));
    expect(arches(f)).toBeNull();
    expect(saidAt(f, cue('vine_arch_wilt'))).toEqual([wilting[0]]);
    expect(sign(f)).toMatchObject({ unused: [f].length, followed: [].length, refused: [].length });
    expect(d.asks).toEqual([]);
    expect(f.fight.open).toBe(false);
  });

  // "from the moment the arches form, his exit point, 1.0 L behind her, is drawn as a small silver hoof-mark
  // on the moss that moves with her ..., so he sees where he will come out before he chooses to enter" (l.83).
  it('Happens: the hoof-mark lies courtier.arch_exit_behind_L beyond her on the line through the two arches: behind the far arch from the forming, behind her once she is out, and it moves with her', () => {
    const f = courtier();
    door(f);
    lock(f);
    const l = leapOf(f);
    const first = arches(f)!.exit!;
    expect(first).toEqual(behind(f, l.to));
    expect(away(first, l.to)).toBeCloseTo(n(f, BEHIND));
    // Beyond the far arch, not between the two.
    expect(away(first, l.from)).toBeCloseTo(away(l.from, l.to) + n(f, BEHIND));
    rideTo(f, middle(f));
    until(f, () => {
      if (arches(f)!.state === 'stands') return true;
      expect(arches(f)!.exit).toEqual(first);
      return false;
    }, 'the standing');
    expect(arches(f)!.exit).toEqual(first);
    // She is moved (by the test: the kit stands her still): the mark is behind her where she is.
    const moved = { x: f.body.pos.x + (middle(f).x - f.body.pos.x) * HALF, y: f.body.pos.y + (middle(f).y - f.body.pos.y) * HALF };
    f.body.pos = { ...moved };
    expect(arches(f)!.exit).toEqual(behind(f, moved));
    expect(arches(f)!.exit).not.toEqual(first);
  });

  // "If the knight rides into the near arch's mouth (within 0.5 L of its centre) while it stands, he comes
  // out of the far arch 0.25 s later, 1.0 L behind her. ... Nothing can hurt the knight for
  // `courtier.arch_arrival_grace_s` = 0.4 s after he comes out" (l.83).
  it('Happens: the knight rides into the mouth while it stands: the rider\'s door is asked once, to his exit behind her, courtier.arch_pass_s on, safe courtier.arch_arrival_grace_s more, by her body and under the data\'s word of the move', () => {
    const { f, d } = standing();
    ticks(f, t(f, 'courtier.arch_open_s') - passTicks(f));
    expect(d.asks).toEqual([]);
    const exit = behind(f, f.body.pos);
    rideIn(f);
    expect(d.asks).toHaveLength([f].length);
    const ask = d.asks[0]!;
    expect(ask.tick).toBe(now(f));
    expect(ask.to).toEqual(exit);
    expect(away(ask.to, f.body.pos)).toBeCloseTo(n(f, BEHIND));
    expect(ask.at).toBe(now(f) + passTicks(f));
    expect(ask.safeUntil).toBe(ask.at + t(f, 'courtier.arch_arrival_grace_s'));
    expect(ask.by).toBe(f.body.id);
    expect(ask.source).toBe(NAME);
    expect(arches(f)!.state).toBe('passes');
    expect(arches(f)!.exit).toEqual(exit);
    expect(arches(f)!.until).toBe(ask.at);
    // Where he comes out is fixed on the tick he is asked for: were she moved while he is carried, the
    // hoof-mark stays where the door was told.
    const stood = { ...f.body.pos };
    f.body.pos = { x: stood.x + (middle(f).x - stood.x) * HALF, y: stood.y + (middle(f).y - stood.y) * HALF };
    expect(arches(f)!.exit).toEqual(exit);
    f.body.pos = stood;
    // Once: he is asked for no more while he is carried, wherever he stands.
    ticks(f, passTicks(f) - [f].length);
    expect(d.asks).toHaveLength([f].length);
  });

  it('Happens: the mouth is courtier.arch_mouth_L round the near arch\'s middle: a hair inside it he is carried, a hair outside it nobody is asked for the whole standing', () => {
    const inside = standing();
    const near = arches(inside.f)!.near;
    rideTo(inside.f, { x: near.x + n(inside.f, MOUTH) - NEAR, y: near.y });
    tick(inside.f);
    expect(inside.d.asks).toHaveLength([inside.f].length);
    const outside = standing();
    until(outside.f, () => {
      if (arches(outside.f)?.state !== 'stands') return true;
      rideTo(outside.f, { x: near.x + n(outside.f, MOUTH) + NEAR, y: near.y });
      return false;
    }, 'the standing\'s end');
    expect(outside.d.asks).toEqual([]);
    expect(sign(outside.f).unused).toBe([outside.f].length);
  });

  // "while it stands" (l.83); "for `courtier.arch_open_s` = 1.5 s after she comes out" (l.82).
  it('Happens: the mouth is open from the tick she is out of the far arch and not before: a knight who stands in it through her tell and her leap is asked for on that tick', () => {
    const f = courtier();
    const d = door(f);
    lock(f);
    let outAt = [].length;
    until(f, () => {
      if (d.asks.length > [].length) return true;
      if (own(f).phase === 'strike') outAt = own(f).until;
      rideTo(f, arches(f)!.near);
      return false;
    }, 'the asking');
    expect(outAt).toBeGreaterThan([].length);
    expect(d.asks[0]!.tick).toBe(outAt);
    expect(d.asks[0]!.to).toEqual(behind(f, leapOf(f).to));
  });

  it('Happens: the mouth is open on the last tick of courtier.arch_open_s and shut on the tick after', () => {
    const last = standing();
    ticks(last.f, t(last.f, 'courtier.arch_open_s') - [last.f, last.f].length);
    rideIn(last.f);
    expect(now(last.f)).toBe(last.outAt + t(last.f, 'courtier.arch_open_s') - [last.f].length);
    expect(last.d.asks).toHaveLength([last.f].length);
    const late = standing();
    ticks(late.f, t(late.f, 'courtier.arch_open_s') - [late.f].length);
    expect(arches(late.f)!.state).toBe('stands');
    rideIn(late.f);
    expect(now(late.f)).toBe(late.outAt + t(late.f, 'courtier.arch_open_s'));
    expect(late.d.asks).toEqual([]);
    expect(arches(late.f)!.state).toBe('wilts');
    // And it does not open again.
    until(late.f, () => {
      if (arches(late.f) === null) return true;
      rideTo(late.f, arches(late.f)!.near);
      return false;
    }, 'the wilt\'s end');
    expect(late.d.asks).toEqual([]);
  });

  // "She is caught: she whirls, her mask slips, and she stands open for `courtier.caught_open_s` = 2.0 s
  // (`open_bonus_boss`). ... The arches then wilt" (l.83).
  it('Happens: on the tick he comes out she is caught: open from that tick for courtier.caught_open_s, the gasp and the mask\'s clink said once, and the arches wilt then; not a tick before', () => {
    const { f, d } = standing();
    rideIn(f);
    const ask = d.asks[0]!;
    while (now(f) < ask.at - [f].length) {
      tick(f);
      expect(f.fight.open).toBe(false);
      expect(arches(f)!.state).toBe('passes');
      expect(sign(f).followed).toBe([].length);
    }
    expect(saidAt(f, cue('courtier_caught_gasp'))).toEqual([]);
    // The rider's own step puts him there, before the boss's.
    rideTo(f, ask.to);
    tick(f);
    expect(now(f)).toBe(ask.at);
    expect(f.fight.open).toBe(true);
    expect(sign(f).followed).toBe([f].length);
    expect(arches(f)!.state).toBe('wilts');
    expect(arches(f)!.exit).toBeNull();
    expect(arches(f)!.until).toBe(ask.at + t(f, WILT));
    const seen = openTicks(f);
    expect(seen[0]).toBe(ask.at);
    expect(seen).toHaveLength(t(f, 'courtier.caught_open_s'));
    expect(saidAt(f, cue('courtier_caught_gasp'))).toEqual([ask.at]);
    expect(saidAt(f, cue('mask_slip_clink'))).toEqual([ask.at]);
    expect(saidAt(f, cue('vine_arch_wilt'))).toEqual([ask.at]);
    expect(arches(f)).toBeNull();
    // Once: she is not open again before her next attack's own opening.
    expect(sign(f).caught).toBe(false);
    until(f, () => own(f).phase === 'tell', 'her next attack');
    expect(f.fight.open).toBe(false);
  });

  // "The loop goes on from where it was" (l.83).
  it('Happens: after the catch the loop goes on from where it was: the same loop, and the attack that followed the one she was caught in', () => {
    const { f, d } = standing();
    const p = plain();
    lock(p);
    out(p);
    rideIn(f);
    tick(p);
    const ask = d.asks[0]!;
    while (now(f) < ask.at - [f].length) {
      tick(f);
      tick(p);
    }
    expect(now(p)).toBe(now(f));
    // What she is in when she is caught, and what the plain kit plays after it.
    const loop = own(f).loop;
    const caughtIn = own(f).attack;
    expect(own(p).attack).toBe(caughtIn);
    expect(own(p).step).toBe(own(f).step);
    const stepNow = own(p).step;
    until(p, () => own(p).step !== stepNow && own(p).phase === 'tell', 'the plain kit\'s next attack');
    tick(f);
    expect(f.fight.open).toBe(true);
    openTicks(f);
    until(f, () => own(f).phase === 'tell', 'her next attack');
    expect(own(f).loop).toBe(loop);
    expect(own(f).loop).toBe(own(p).loop);
    expect(own(f).attack).toBe(own(p).attack);
    expect(own(f).step).toBe(own(p).step);
  });

  // The arch stands longer than her Fall Back's recovery: a knight who rides in late finds her in her next attack.
  it('Happens: a knight who rides in on the last tick the mouth is open catches her in the attack she has gone on to: its marks not yet live are gone on that tick, she stands open for the whole of courtier.caught_open_s, and the loop goes on in the same loop with the attack after it', () => {
    const { f, d } = standing();
    ticks(f, t(f, 'courtier.arch_open_s') - [f, f].length);
    // She has gone on: the attack that follows her Fall Back is told.
    expect(own(f).attack).not.toBe('fallback');
    expect(own(f).phase).toBe('tell');
    const caughtIn = own(f).attack;
    const step = own(f).step;
    const loop = own(f).loop;
    const hers = () => f.state.hazards.filter((h) => h.ownerId === f.body.id && h.attack !== FALL && h.phase !== 'spent');
    expect(hers().length).toBeGreaterThan([].length);
    rideIn(f);
    expect(d.asks).toHaveLength([f].length);
    const ask = d.asks[0]!;
    while (now(f) < ask.at - [f].length) tick(f);
    expect(f.fight.open).toBe(false);
    expect(own(f).attack).toBe(caughtIn);
    tick(f);
    // Caught: what she was in is broken off, and none of its marks is left to go live.
    expect(sign(f).followed).toBe([f].length);
    expect(f.fight.open).toBe(true);
    expect(hers().filter((h) => h.phase === 'tell')).toEqual([]);
    expect(openTicks(f)).toHaveLength(t(f, 'courtier.caught_open_s'));
    expect(hers()).toEqual([]);
    until(f, () => own(f).phase === 'tell', 'her next attack');
    expect(own(f).loop).toBe(loop);
    expect(own(f).step).toBe(step + [f].length);
    expect(own(f).attack).not.toBe(caughtIn);
  });

  // "the far arch never opens under a live mark (if it would, the arches do not form and the kit's plain
  // leap is used)" (l.85).
  it.each(['live', 'tell'] as const)('Never: a mark that hurts, %s, under his exit behind the far arch when her Fall Back locks: no arches form, nothing is said, and the kit\'s plain leap is played', (phase) => {
    const seen = foreseen();
    const f = courtier();
    const d = door(f);
    const p = plain();
    lock(f, () => mark(f, seen.exit, NEAR, phase));
    lock(p);
    expect(leapOf(f).to).toEqual(seen.far);
    expect(sign(f).formed).toBe([].length);
    expect(sign(f).plain).toBe([f].length);
    expect(arches(f)).toBeNull();
    expect(bareTells(f, NAME)).toEqual([]);
    const end = now(f) + t(f, 'marksman.fallback.tell_s') + t(f, 'courtier.arch_open_s');
    while (now(f) < end) {
      rideTo(f, seen.near);
      rideTo(p, seen.near);
      tick(f);
      tick(p);
      expect(f.body.pos).toEqual(p.body.pos);
      expect(own(f).phase).toBe(own(p).phase);
    }
    expect(arches(f)).toBeNull();
    expect(d.asks).toEqual([]);
    expect(saidAt(f, cue('vine_arch_wilt'))).toEqual([]);
  });

  it('Never: a live mark under the far arch itself: no arches form', () => {
    const seen = foreseen();
    const f = courtier();
    door(f);
    lock(f, () => mark(f, seen.far, NEAR, 'live'));
    expect(sign(f)).toMatchObject({ formed: [].length, plain: [f].length });
    expect(arches(f)).toBeNull();
  });

  // "the whole footprint he arrives in" (l.85): the larger of his two circles (the lead's ruling of 10:34 PM MT).
  it('Never: the footprint is the larger of his body\'s circle and his hurt circle: a mark a hair inside it stops the arches, a hair outside it does not', () => {
    const seen = foreseen();
    const r = n(courtier(), 'rider_hurt_radius_L');
    expect(footprint(courtier())).toBeGreaterThanOrEqual(r);
    // Out beyond the exit, on the line of the arches: the far arch's own check is farther off.
    const ux = (seen.exit.x - seen.far.x) / away(seen.exit, seen.far);
    const uy = (seen.exit.y - seen.far.y) / away(seen.exit, seen.far);
    const off = (f: F, by: number): Vec => ({ x: seen.exit.x + ux * (r + footprint(f) + by), y: seen.exit.y + uy * (r + footprint(f) + by) });
    const touched = courtier();
    door(touched);
    lock(touched, () => mark(touched, off(touched, -NEAR), r, 'live'));
    expect(sign(touched)).toMatchObject({ formed: [].length, plain: [touched].length });
    const clear = courtier();
    door(clear);
    lock(clear, () => mark(clear, off(clear, NEAR), r, 'live'));
    expect(sign(clear)).toMatchObject({ formed: [clear].length, plain: [].length });
  });

  // A hazard hurts exactly when it has no `effect` (types.ts, HAZARD_EFFECTS never hurt); a spent one is gone.
  it('Never: a mark that cannot hurt (each effect of the contract) and a spent mark under his exit stop no arches', () => {
    const seen = foreseen();
    for (const effect of HAZARD_EFFECTS) {
      const f = courtier();
      door(f);
      lock(f, () => mark(f, seen.exit, NEAR, 'live', [f].length, effect));
      expect(sign(f)).toMatchObject({ formed: [f].length, plain: [].length });
    }
    const f = courtier();
    door(f);
    lock(f, () => mark(f, seen.exit, NEAR, 'spent'));
    expect(sign(f)).toMatchObject({ formed: [f].length, plain: [].length });
  });

  it('Never: where the rider\'s door says of his exit that it would not take him there, no arches form: it is asked of the exit behind the far arch, and writes nothing', () => {
    const seen = foreseen();
    const f = courtier();
    const d = door(f, { free: () => false });
    lock(f);
    expect(d.probes).toHaveLength([f].length);
    expect(d.probes[0]!.to).toEqual(seen.exit);
    expect(d.probes[0]!.by).toBe(f.body.id);
    expect(d.probes[0]!.source).toBe(NAME);
    expect(d.asks).toEqual([]);
    expect(sign(f)).toMatchObject({ formed: [].length, plain: [f].length });
    expect(arches(f)).toBeNull();
    // A door that takes him: asked the same, and the arches form.
    const g = courtier();
    const e = door(g);
    lock(g);
    expect(e.probes).toHaveLength([g].length);
    expect(e.asks).toEqual([]);
    expect(sign(g).formed).toBe([g].length);
  });

  // Her own body is not asked at the forming: she is not then where she will stand. A leap cut short by a
  // solid thing (marksman.ts, the leap of a travelling body) can end inside the circle she stands in.
  it('Never: at the forming her own body is asked neither for the far arch nor for his exit: a leap that ends within her own circle forms its arches; another body there forms none', () => {
    const reach = (f: F) => f.body.radius + n(f, 'rider_body_radius_L');
    const base = courtier();
    // The leap, a quarter of her reach long; his exit, half her reach beyond its end: both inside her circle now.
    const short = reach(base) / [base, base, base, base].length;
    const make = () => {
      const f = courtier(false, { [BEHIND]: reach(base) * HALF });
      const d = door(f);
      const toward = { x: middle(f).x - f.body.pos.x, y: middle(f).y - f.body.pos.y };
      const length = Math.hypot(toward.x, toward.y);
      const from = { ...f.body.pos };
      const to = { x: from.x + (toward.x / length) * short, y: from.y + (toward.y / length) * short };
      const leap: Leap = { from, to, rings: [], tellS: n(f, 'marksman.fallback.tell_s') };
      return { f, d, leap };
    };
    const hers = make();
    expect(away(hers.leap.to, hers.f.body.pos)).toBeLessThan(reach(hers.f));
    expect(away(hers.leap.to, hers.f.body.pos) + n(hers.f, BEHIND)).toBeLessThan(reach(hers.f));
    followHerThrough().seams.leaps!(hers.f.state, hers.f.ctx, hers.f.fight, hers.f.body, hers.leap);
    expect(sign(hers.f)).toMatchObject({ arch: 'grows', formed: [hers.f].length, plain: [].length });
    expect(hers.d.probes).toHaveLength([hers.f].length);
    // Another body where she stands: it is asked, and no arches form.
    const other = make();
    const { id: _id, ...rest } = other.f.body;
    addEnemy(other.f.state, { ...structuredClone(rest), pos: { ...other.f.body.pos }, prev: { ...other.f.body.pos } });
    followHerThrough().seams.leaps!(other.f.state, other.f.ctx, other.f.fight, other.f.body, other.leap);
    expect(sign(other.f)).toMatchObject({ arch: '', formed: [].length, plain: [other.f].length });
    expect(other.d.probes).toEqual([]);
  });

  // "The check is made again at the moment the knight rides into the near arch, on his exact exit point
  // 1.0 L behind her and the whole footprint he arrives in: if any mark is live or showing there ... the near
  // arch wilts shut in front of him (0.25 s, with `vine_arch_wilt`) and he simply rides on" (l.85).
  it.each(['live', 'tell'] as const)('Never: a mark that hurts, %s, under his exit when he rides in: the door is not asked, the near arch wilts shut for courtier.arch_wilt_s with the wilt\'s sound, she is not caught, and it does not open again', (phase) => {
    const { f, d } = standing();
    // Showing, and live long after his grace would end: showing is enough.
    mark(f, behind(f, f.body.pos), NEAR, phase, t(f, 'level_length_s'));
    rideIn(f);
    const shutAt = now(f);
    expect(d.asks).toEqual([]);
    expect(sign(f)).toMatchObject({ refused: [f].length, followed: [].length, unused: [].length });
    expect(arches(f)!.state).toBe('wilts');
    expect(arches(f)!.until).toBe(shutAt + t(f, WILT));
    expect(saidAt(f, cue('vine_arch_wilt'))).toEqual([shutAt]);
    const end = shutAt + t(f, 'courtier.arch_open_s') + t(f, 'courtier.caught_open_s');
    while (now(f) < end) {
      rideTo(f, { x: sign(f).x0, y: sign(f).y0 });
      tick(f);
      expect(arches(f)?.state ?? 'wilts').toBe('wilts');
      expect(arches(f) === null).toBe(now(f) >= shutAt + t(f, WILT));
    }
    expect(d.asks).toEqual([]);
    expect(sign(f)).toMatchObject({ refused: [f].length, followed: [].length, caught: false });
    expect(saidAt(f, cue('courtier_caught_gasp'))).toEqual([]);
    expect(saidAt(f, cue('mask_slip_clink'))).toEqual([]);
    expect(saidAt(f, cue('vine_arch_wilt'))).toEqual([shutAt]);
  });

  it('Never: the entry\'s check is on his exit where she is then: with her moved, a mark under the new exit shuts the arch, and a mark under the old one does not', () => {
    const shift = (f: F): Vec => ({ x: f.body.pos.x + (middle(f).x - f.body.pos.x) * HALF, y: f.body.pos.y + (middle(f).y - f.body.pos.y) * HALF });
    const under = standing();
    const old = behind(under.f, under.f.body.pos);
    under.f.body.pos = shift(under.f);
    const fresh = behind(under.f, under.f.body.pos);
    expect(away(old, fresh)).toBeGreaterThan(footprint(under.f) + NEAR);
    mark(under.f, fresh, NEAR, 'live');
    rideIn(under.f);
    expect(under.d.asks).toEqual([]);
    expect(sign(under.f).refused).toBe([under.f].length);
    const beside = standing();
    beside.f.body.pos = shift(beside.f);
    mark(beside.f, old, NEAR, 'live');
    rideIn(beside.f);
    expect(beside.d.asks).toHaveLength([beside.f].length);
    expect(beside.d.asks[0]!.to).toEqual(fresh);
  });

  // "a body over `to` is the asker's to keep clear" (modules.ts, carryFree, of Contract 4).
  it('Never: a body that stands over his exit when he rides in shuts the arch, a body a hair clear of his body\'s circle does not; her own body counts when the exit lies in it', () => {
    const twin = (f: F, at: Vec) => {
      const { id: _id, ...rest } = f.body;
      return addEnemy(f.state, { ...structuredClone(rest), pos: { ...at }, prev: { ...at } });
    };
    const reach = (f: F) => f.body.radius + n(f, 'rider_body_radius_L');
    const over = standing();
    const exit = behind(over.f, over.f.body.pos);
    const l = leapOf(over.f);
    twin(over.f, { x: exit.x + l.ux * (reach(over.f) - NEAR), y: exit.y + l.uy * (reach(over.f) - NEAR) });
    rideIn(over.f);
    expect(over.d.asks).toEqual([]);
    expect(sign(over.f).refused).toBe([over.f].length);
    const clear = standing();
    twin(clear.f, { x: exit.x + l.ux * (reach(clear.f) + NEAR), y: exit.y + l.uy * (reach(clear.f) + NEAR) });
    rideIn(clear.f);
    expect(clear.d.asks).toHaveLength([clear.f].length);
    // A body that is gone is no body.
    const gone = standing();
    twin(gone.f, exit).gone = true;
    rideIn(gone.f);
    expect(gone.d.asks).toHaveLength([gone.f].length);
    // Her own: an exit so near behind her that he would stand in her (a number of the test in the name's place).
    const base = courtier();
    const inHer = standing(false, {}, { [BEHIND]: reach(base) - NEAR });
    expect(sign(inHer.f).formed).toBe([inHer.f].length);
    rideIn(inHer.f);
    expect(inHer.d.asks).toEqual([]);
    expect(sign(inHer.f).refused).toBe([inHer.f].length);
  });

  it.each([
    ['says it would not take him', { carries: () => false }, true],
    ['is not there (the rider has none: O885 not landed)', null, false],
  ] as const)('Never: where the rider\'s door %s, nobody is moved, the near arch wilts shut in front of him, and she is not caught', (_what, answers, asked) => {
    const f = courtier();
    const d = answers === null ? { probes: [], asks: [] } : door(f, answers);
    lock(f);
    expect(sign(f).formed).toBe([f].length);
    out(f);
    rideIn(f);
    const shutAt = now(f);
    expect(d.asks).toHaveLength(asked ? [f].length : [].length);
    expect(sign(f)).toMatchObject({ refused: [f].length, followed: [].length });
    expect(arches(f)!.state).toBe('wilts');
    expect(saidAt(f, cue('vine_arch_wilt'))).toEqual([shutAt]);
    const end = shutAt + t(f, 'courtier.arch_open_s') + t(f, 'courtier.caught_open_s');
    while (now(f) < end) {
      rideTo(f, { x: sign(f).x0, y: sign(f).y0 });
      tick(f);
      expect(f.fight.open).toBe(false);
    }
    expect(d.asks).toHaveLength(asked ? [f].length : [].length);
    expect(sign(f)).toMatchObject({ refused: [f].length, followed: [].length, caught: false });
  });

  // "or would go live inside his 0.4 s grace" (l.85): a mark not yet showing. Every mark of hers shows for
  // its tell first, so the half holds while her shortest tell is longer than his pass and his grace.
  it('Never: a pass so long that a mark not yet showing could go live inside his grace forms no arches: her shortest tell less the grace is a pass too long, a tick less is not', () => {
    const base = courtier();
    const hz = n(base, 'level_length_s') / t(base, 'level_length_s');
    const shortest = base.ctx.ticks(Math.min(...TELLS.map((name) => n(base, name))));
    const most = shortest - t(base, 'courtier.arch_arrival_grace_s');
    expect(most).toBeGreaterThan([base].length);
    const long = courtier(false, { [PASS]: most * hz });
    expect(passTicks(long)).toBe(most);
    door(long);
    lock(long);
    expect(sign(long)).toMatchObject({ formed: [].length, plain: [long].length });
    const short = courtier(false, { [PASS]: (most - [base].length) * hz });
    expect(passTicks(short)).toBe(most - [base].length);
    door(short);
    lock(short);
    expect(sign(short)).toMatchObject({ formed: [short].length, plain: [].length });
  });

  it('Never (stronger form): the Bolt Wall\'s tell is counted among her tells only where she has the Bolt Wall', () => {
    const base = courtier(true);
    const hz = n(base, 'level_length_s') / t(base, 'level_length_s');
    const shortest = Math.min(...TELLS.map((name) => n(base, name)));
    // A Bolt Wall told shorter than the others (a number of the test in the name's place).
    const quick = shortest * HALF;
    const most = base.ctx.ticks(quick) - t(base, 'courtier.arch_arrival_grace_s');
    const pass = Math.max([base].length, most) * hz;
    const quicken = (f: F) => {
      (f.kit.wall as { tellS: number }).tellS = quick;
      return f;
    };
    const plainForm = quicken(courtier(false, { [PASS]: pass }));
    door(plainForm);
    lock(plainForm);
    expect(sign(plainForm)).toMatchObject({ formed: [plainForm].length, plain: [].length });
    const strong = quicken(courtier(true, { [PASS]: pass }));
    door(strong);
    lock(strong);
    expect(sign(strong)).toMatchObject({ formed: [].length, plain: [strong].length });
  });

  // "The arches never take the knight anywhere he did not ride into" (l.85); the lead's order of Dec 3,
  // 9:02 PM MT: "no move of the knight by your own hand".
  it('Never: the signature writes nothing of the knight: through a whole follow, from the forming to the wilt\'s end, the rider is as the test left him on every tick', () => {
    const f = courtier();
    const d = door(f);
    const same = (step: () => void) => {
      const before = JSON.stringify(f.state.rider);
      step();
      expect(JSON.stringify(f.state.rider)).toBe(before);
    };
    until(f, () => own(f).phase === 'rest', 'her first rest');
    const share = (WITHIN * HALF) / away(f.body.pos, middle(f));
    rideTo(f, { x: f.body.pos.x + (middle(f).x - f.body.pos.x) * share, y: f.body.pos.y + (middle(f).y - f.body.pos.y) * share });
    same(() => tick(f));
    expect(arches(f)!.state).toBe('grows');
    rideTo(f, arches(f)!.near);
    while (arches(f) !== null) same(() => tick(f));
    expect(d.asks).toHaveLength([f].length);
    expect(sign(f).followed).toBe([f].length);
  });

  // A Rise again in her tell (marksman.ts, `rest`): nobody comes out of the far arch.
  it('a Fall Back broken off in its tell (a Rise again): the arches wilt on the next tick, with the wilt\'s sound, and the mouth never opens', () => {
    const f = courtier();
    const d = door(f);
    lock(f);
    rideTo(f, middle(f));
    tick(f);
    f.role.rest(f.state, f.ctx, f.fight, f.body, n(f, 'courtier.caught_open_s'));
    expect(arches(f)!.state).toBe('grows');
    tick(f);
    expect(arches(f)!.state).toBe('wilts');
    expect(saidAt(f, cue('vine_arch_wilt'))).toEqual([now(f)]);
    until(f, () => arches(f) === null, 'the wilt\'s end');
    expect(now(f)).toBe(saidAt(f, cue('vine_arch_wilt'))[0]! + t(f, WILT));
    expect(d.asks).toEqual([]);
    expect(sign(f)).toMatchObject({ formed: [f].length, unused: [].length, refused: [].length, followed: [].length });
  });

  it('each loop\'s Fall Back forms its own arches: a second one, after a follow, stands where she then leaps', () => {
    const { f, d } = standing();
    const firstNear = arches(f)!.near;
    rideIn(f);
    rideTo(f, middle(f));
    until(f, () => own(f).loop > [].length && own(f).phase === 'rest', 'a rest of her second loop');
    expect(arches(f)).toBeNull();
    const her = f.body.pos;
    const share = (WITHIN * HALF) / away(her, middle(f));
    rideTo(f, { x: her.x + (middle(f).x - her.x) * share, y: her.y + (middle(f).y - her.y) * share });
    tick(f);
    expect(own(f).attack).toBe('fallback');
    expect(sign(f).formed).toBe([f, f].length);
    expect(arches(f)!.state).toBe('grows');
    expect(arches(f)!.near).toEqual(leapOf(f).from);
    expect(arches(f)!.near).not.toEqual(firstNear);
    expect(d.asks).toHaveLength([f].length);
  });

  // "stronger form adds `double_string_release`" (l.87); cues.tsv B298: "Dread form: release (strike) of M4
  // Bolt Wall".
  it('stronger form: the double string is said once for each Bolt Wall, on the first tick its strike is under way; the plain form says none', () => {
    const f = courtier(true);
    door(f);
    const begun: number[] = [];
    until(f, () => {
      if (own(f).loop > [f].length) return true;
      if (own(f).phase === 'strike' && own(f).attack === 'wall' && own(f).from === now(f)) begun.push(now(f));
      return false;
    }, 'the second loop\'s end');
    expect(begun.length).toBeGreaterThan([f].length);
    expect(saidAt(f, cue('double_string_release'))).toEqual(begun.map((at) => at + [f].length));
    const p = courtier(false);
    door(p);
    until(p, () => own(p).loop > [p].length, 'the second loop\'s end');
    expect(saidAt(p, cue('double_string_release'))).toEqual([]);
  });

  // The sounds (l.87; game-plan/sound/cues.tsv): each cue is asked by the event the signature says.
  it('its sounds: the arch\'s growing is a tell under the signature\'s name, said once at the near arch on the tick the arches form; the data\'s triggers ask each cue by what is said', () => {
    const f = courtier();
    door(f);
    lock(f);
    const tells = bareTells(f, NAME) as { tick: number; pos: Vec; class: string }[];
    expect(tells).toHaveLength([f].length);
    expect(tells[0]!.tick).toBe(now(f));
    expect(tells[0]!.pos).toEqual(arches(f)!.near);
    expect(tells[0]!.class).toBe('none');
    expect(cueAsks(f, cue('vine_arch_grow'), 'attackBeat', NAME, 'tell')).toBe(true);
    for (const name of ['vine_arch_wilt', 'courtier_caught_gasp', 'mask_slip_clink', 'double_string_release']) {
      expect(cueAsks(f, cue(name), 'bossBeat', cue(name))).toBe(true);
    }
    // The step through the arches is the kit's own strike (the role's hazards say it), not the signature's.
    expect(cueAsks(f, cue('vine_arch_step'), 'attackBeat', FALL, 'strike')).toBe(true);
  });

  // M9 (tools/GATE-2.md row M9; tests/sim/boss/m9-roles.test.ts): the ground marks of the signature, counted.
  it('M9: Follow Her Through lays no ground mark: through two loops with a follow and an arch left unused, every mark of the body is a kit card\'s of its land card, and none carries the signature\'s name', () => {
    const f = courtier();
    const d = door(f);
    const card = bossAttackCards(`LA${LAND}`).find((b) => b.role === 'Marksman')!;
    const codes = card.attacks.map((a) => a.kitCard);
    lock(f);
    out(f);
    rideIn(f);
    rideTo(f, middle(f));
    until(f, () => own(f).loop > [].length && own(f).phase === 'rest', 'a rest of her second loop');
    const share = (WITHIN * HALF) / away(f.body.pos, middle(f));
    rideTo(f, { x: f.body.pos.x + (middle(f).x - f.body.pos.x) * share, y: f.body.pos.y + (middle(f).y - f.body.pos.y) * share });
    tick(f);
    rideTo(f, middle(f));
    until(f, () => own(f).loop > [f].length, 'the second loop\'s end');
    expect(d.asks).toHaveLength([f].length);
    expect(sign(f)).toMatchObject({ formed: [f, f].length, followed: [f].length, unused: [f].length });
    const laid = f.state.hazards.filter((h) => h.ownerId === f.body.id);
    expect(laid.length).toBeGreaterThan([].length);
    expect(laid.filter((h) => h.card === undefined || !codes.includes(h.card))).toEqual([]);
    expect(laid.filter((h) => h.attack === NAME)).toEqual([]);
  });
});
