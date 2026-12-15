// The Giant Pack Flanker (ENEMIES-bosses.md section 3, l.611 and card G2, l.635 to l.643; the card "Giant
// Cut-in" of ENEMIES-behaviours.md l.150 to l.159; the manager's addendum 005): its loop in ticks, the lane of
// the Cut-in, the three lanes of the Pounce Chain and their timeline, the lane cancelled where it leaves no
// way out, the slot of a place whose When does not hold, and the giants of every land that are made of it.
// Every expected number is read from the data: the settings, the two cards' named measures, the card's words.
import { describe, expect, it, vi } from 'vitest';
import { enemyCardNumber, kitCard, kitCardDurationS, kitCardNumber, kitNumber, levels, proseNumber } from '../../../src/data/index';
import { boss } from '../../../src/sim/boss/index';
import { kitOf } from '../../../src/sim/boss/kit';
import type { LungeTold } from '../../../src/sim/boss/index';
import type { DangerMarkKind, Hazard, LevelId, Vec } from '../../../src/sim/contract/index';
import { NEAR, at, bossBody, bossFixture, enter, events, inside, own, rideTo, tick, tickWithHits, until, untilPhase } from './helpers';
import type { BossFixture } from './helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). The tests play the boss's fixture,
 * not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

const CUT_IN = 'Giant Cut-in, inherited giant Pack Flanker move';
/**
 * T50: the word of a lane whose tell is the plan's way A, travelling chevrons (the contract's DANGER_MARK_KINDS;
 * tsc holds the name). The Giant Cut-in (ENEMIES-behaviours.md l.48, LEAD-RULINGS.md LR270) and the three lanes
 * of the Pounce Chain (ENEMIES-bosses.md l.638) are way A.
 */
const CHEVRONS: DangerMarkKind = 'chevrons';
const cut = (field: string, name: string): number => enemyCardNumber(CUT_IN, field, name);
const g2 = (field: string, name: string): number => kitCardNumber('G2', field, name);

/** The count of the lanes as the card's Tell words it ("three Charge lanes"): the word's place among the counting words. */
function lanesOfCard(): number {
  const word = kitCard('G2').fields['Tell']!.raw.split(' ')[0]!;
  const n = ['zero', 'one', 'two', 'three', 'four', 'five', 'six'].indexOf(word);
  if (n < 1) throw new Error(`the card G2 opens its Tell with "${word}"`);
  return n;
}

/** The first fight of a level's list that is a giant made of the Pack Flanker, for every land. */
function flankerFights(): { level: LevelId; fight: number; land: number }[] {
  const all: { level: LevelId; fight: number; land: number }[] = [];
  for (const land of levels) {
    for (const lv of land.levels) {
      const fight = lv.fights.findIndex((x) => x.giantOf?.[0] === 'Pack Flanker');
      if (fight >= 0) all.push({ level: `LA${land.number}.${lv.level}` as LevelId, fight, land: land.number });
    }
  }
  return all;
}

/** The Giant Gargoyle Hound of the Keep in its ring. */
function hound(): BossFixture {
  const where = flankerFights().find((x) => x.land === 1)!;
  const f = bossFixture({ level: where.level });
  enter(f, where.fight);
  expect(own(f).kind).toBe('giant');
  expect(own(f).giant).toBe('Pack Flanker');
  return f;
}

/** The way from the giant to the ring's middle; along x where it stands on it. */
function inward(f: BossFixture): number {
  const ring = f.state.boss!.ring!;
  const b = bossBody(f).pos;
  return Math.hypot(ring.x - b.x, ring.y - b.y) > NEAR ? Math.atan2(ring.y - b.y, ring.x - b.x) : 0;
}

/** The rider at a distance from the giant on the ring's middle side (the stub of the rider moves nobody). */
function keep(f: BossFixture, away: number): void {
  rideTo(f, at(bossBody(f).pos, inward(f), away));
}

function place(f: BossFixture, pos: Vec): void {
  const b = bossBody(f);
  b.pos = { ...pos };
  b.prev = { ...pos };
}

/** A distance at which the Cut-in's When and the Pounce Chain's both hold. */
function bothRange(): number {
  const d = (g2('When', 'from_L') + cut('When', 'to_L')) / 2;
  expect(d).toBeGreaterThan(cut('When', 'from_L'));
  expect(d).toBeLessThan(g2('When', 'to_L'));
  return d;
}

/**
 * The phases of the loop with the rider kept at a distance from the giant between two attacks: in a tell, a
 * lunge and a crouch he stands where he stood.
 */
function loopLog(f: BossFixture, away: number, stop: () => boolean): [string, string, number][] {
  const log: [string, string, number][] = [];
  let last = '';
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  for (let i = 0; i < limit && !stop(); i++) {
    const o = own(f);
    if (o.phase !== 'tell' && o.phase !== 'strike' && o.phase !== 'crouch') keep(f, away);
    const key = `${o.phase}/${o.attack}/${o.step}/${o.loop}/${o.run}`;
    if (key === last) log[log.length - 1]![2] += 1;
    else log.push([o.phase, o.attack, 1]);
    last = key;
    tick(f);
  }
  return log;
}

/** The place of the added attack in a giant's loop, counted from nothing (ENEMIES-bosses.md l.614: the third attack). */
const ADDED_PLACE = 2;

/**
 * The ticks the Pounce Chain lasts at its plain values, "from the start of its tell to the end of its
 * recovery" (addendum 011, rule 3): the first lane's tell, every lunge, the crouch between two, the recovery.
 */
function chainSlot(f: BossFixture): number {
  const T = (s: number) => f.ctx.ticks(s);
  const lanes = lanesOfCard();
  return T(g2('Tell', 'for_s')) + lanes * T(f.data.number('giant.pounce.travel_s')) + (lanes - 1) * T(g2('Timeline', 'for_s')) + T(kitCardDurationS('G2', 'Recovery'));
}

function laneHazard(f: BossFixture, l: LungeTold): Hazard {
  const h = f.state.hazards.find((x) => x.id === l.hazard);
  if (!h) throw new Error('the lane has no hazard');
  return h;
}

/** Run to the last tick before a place of the giant's loop begins, the rider on the giant: nearer than every range. */
function beforePlace(f: BossFixture, step: number): void {
  until(f, () => {
    keep(f, 0);
    const o = own(f);
    const before = step === 0 ? o.phase === 'entry' : o.phase === 'rest' && o.step === step - 1;
    return before && o.until - f.state.clock.tick <= 1;
  }, `the last tick before place ${step}`);
}

describe('the data of the Giant Pack Flanker', () => {
  it('the count the data names for card G2 (DV20) is the card\'s word and the lanes its Timeline shows', () => {
    expect(kitNumber('G2', 'Tell', 'count')).toBe(lanesOfCard());
    const shown = [...kitCard('G2').fields['Timeline']!.raw.matchAll(/lane (\d+) shows/g)].map((m) => Number(m[1]));
    expect(shown).toEqual(Array.from({ length: lanesOfCard() }, (_, k) => k + 1));
  });
});

describe('the loop of the Giant Gargoyle Hound', () => {
  it('plays Cut-in, rest, Cut-in, rest, Pounce Chain, opening, each for the ticks of its card; the first loop tells longer', () => {
    const f = hound();
    const T = (s: number) => f.ctx.ticks(s);
    const n = f.data.number;
    const extra = n('boss_first_loop_extra_tell_s');
    const rest = T(f.data.numbers('boss_rest_by_land_s')[f.state.meta.level.land - 1]!);
    const cutIn = (more: number): [string, string, number][] => [
      ['tell', 'cutin', T(cut('Tell', 'duration_s') + more)],
      ['strike', 'cutin', T(cut('Strike', 'for_s'))],
      ['recovery', 'cutin', T(cut('Recovery', 'duration_s'))],
    ];
    const lunges: [string, string, number][] = [];
    for (let k = 0; k < lanesOfCard(); k++) {
      if (k > 0) lunges.push(['crouch', 'pounce', T(g2('Timeline', 'for_s'))]);
      lunges.push(['strike', 'pounce', T(n('giant.pounce.travel_s'))]);
    }
    const loop = (more: number): [string, string, number][] => [
      ...cutIn(more),
      ['rest', 'cutin', rest],
      ...cutIn(more),
      ['rest', 'cutin', rest],
      ['tell', 'pounce', T(g2('Tell', 'for_s') + more)],
      ...lunges,
      ['recovery', 'pounce', T(kitCardDurationS('G2', 'Recovery'))],
      ['opening', 'pounce', T(n('boss_opening_s'))],
    ];
    const expected: [string, string, number][] = [['entry', '', T(proseNumber('giant_entry_s'))], ...loop(extra), ...loop(0)];
    expect(loopLog(f, bothRange(), () => own(f).loop === 2)).toEqual(expected);
    expect(extra).toBeGreaterThan(0);
    // The card's own time of a lunge is the setting's (card G2: "`giant.pounce.travel_s` = 0.30").
    expect(g2('Strike', 'in_s')).toBe(n('giant.pounce.travel_s'));
  });

  it('is open through the Pounce Chain\'s recovery and through the opening, and through no recovery of a Cut-in', () => {
    const f = hound();
    const d = bothRange();
    const seen: Record<string, boolean[]> = {};
    loopLog(f, d, () => {
      const o = own(f);
      if (f.state.boss!.stage === 'fight' && (o.phase === 'recovery' || o.phase === 'opening')) (seen[`${o.phase} ${o.attack}`] ??= []).push(f.state.boss!.open);
      return o.loop === 1;
    });
    expect(Object.keys(seen).sort()).toEqual(['opening pounce', 'recovery cutin', 'recovery pounce']);
    expect(seen['recovery cutin']!.every((open) => !open)).toBe(true);
    // The first tick of a phase is seen before the loop has run it: open from the second on.
    expect(seen['recovery pounce']!.slice(1).every((open) => open)).toBe(true);
    expect(seen['opening pounce']!.slice(1).every((open) => open)).toBe(true);
  });
});

describe('the Giant Cut-in', () => {
  // The manager's addendum 010 (kit/addenda/010-a-giant-against-its-body.md), rule 1: "At giant size the
  // inherited rush has no near end. The When of the Giant Cut-in ... hold[s] from the row's far end down to the
  // touch and nearer."
  it('is tried from its far range down to the touch and nearer, and at no distance beyond its far range', () => {
    const n = bossFixture().data.number;
    const touch = n('enemy_giant_body_radius_L') + n('rider_body_radius_L');
    expect(touch).toBeLessThan(cut('When', 'from_L'));
    for (const [away, tells] of [
      [cut('When', 'to_L') + NEAR, false], [cut('When', 'to_L') - NEAR, true],
      [cut('When', 'from_L') + NEAR, true], [cut('When', 'from_L') - NEAR, true],
      [touch, true], [touch / 2, true],
    ] as const) {
      const f = hound();
      until(f, () => {
        keep(f, away);
        return own(f).phase !== 'entry';
      }, 'the first place');
      expect(own(f).phase, `at ${away} L`).toBe(tells ? 'tell' : 'approach');
      expect(own(f).attack).toBe('cutin');
      expect(f.state.hazards.length).toBe(tells ? 1 : 0);
    }
  });

  it('reads its range by the data\'s own names of it at giant size (DV21): the row\'s far end and no near end; the near end the kit holds is the one the rule reads', () => {
    const f0 = hound();
    const n = f0.data.number;
    const touch = n('enemy_giant_body_radius_L') + n('rider_body_radius_L');
    const range = kitOf(f0.data, f0.state.meta.level.land).giant.cutin;
    expect(range.fromL).toBe(proseNumber('giant_cut_in_from_L'));
    expect(range.toL).toBe(proseNumber('giant_cut_in_to_L'));
    // The far end is the row's. The near end is the manager's override of the row's (addendum 010, rules 1
    // and 3): under the regular's, and no distance between two middles is under it.
    expect(proseNumber('giant_cut_in_to_L')).toBe(cut('When', 'to_L'));
    expect(proseNumber('giant_cut_in_from_L')).toBeLessThan(cut('When', 'from_L'));
    expect(proseNumber('giant_cut_in_from_L')).toBeLessThanOrEqual(0);
    // The control: a near end handed to the kit of a fixture of its own (the touch) is held by the rule, so
    // the read is no dead line: a hair beyond it the Cut-in is tried, a hair nearer and nearer still it is not.
    for (const [away, tells] of [[touch + NEAR, true], [touch - NEAR, false], [touch / 2, false]] as const) {
      const f = hound();
      const handed = kitOf(f.data, f.state.meta.level.land).giant.cutin;
      expect(handed).not.toBe(range);
      handed.fromL = touch;
      until(f, () => {
        keep(f, away);
        return own(f).phase !== 'entry';
      }, 'the first place');
      expect(own(f).phase, `at ${away} L`).toBe(tells ? 'tell' : 'approach');
      expect(f.state.hazards.length).toBe(tells ? 1 : 0);
    }
    // The kit of another fixture is not moved by it.
    expect(range.fromL).toBe(proseNumber('giant_cut_in_from_L'));
  });

  it('tells a lane from its front edge, as long and as wide as its card, locked at the tell; Hit, once', () => {
    const f = hound();
    const b = bossBody(f);
    const d = bothRange();
    until(f, () => {
      keep(f, d);
      return own(f).phase === 'tell';
    }, 'the tell');
    const aim = inward(f);
    const l = own(f).chain[0]!;
    const h = laneHazard(f, l);
    const long = cut('Strike', 'long_L');
    const half = cut('Strike', 'wide_L') / 2;
    expect(own(f).chain.length).toBe(1);
    expect(own(f).hazard).toBe(h.id);
    expect([l.x, l.y]).toEqual([b.pos.x, b.pos.y]);
    expect(l.aim).toBeCloseTo(aim);
    expect(l.travel).toBe(long);
    expect(h.owner).toBe('boss');
    expect(h.ownerId).toBe(b.id);
    expect(h.class).toBe('Hit');
    expect(h.card).toBe(CUT_IN);
    expect(h.phase).toBe('tell');
    expect(h.once).toBe(true);
    expect(h.tellAt).toBe(f.state.clock.tick);
    expect(h.liveAt - h.tellAt!).toBe(f.ctx.ticks(cut('Tell', 'duration_s') + f.data.number('boss_first_loop_extra_tell_s')));
    expect(h.endAt - h.liveAt).toBe(f.ctx.ticks(cut('Strike', 'for_s')));
    // The lane as the plan draws it: square-ended, from the body's front edge to where its front stops
    // (ENEMIES-bosses.md l.153; the ruling of row O3219). The body's own start stays its feet (above).
    const mark = h.mark!;
    const edge = at(b.pos, aim, b.hurtRadius);
    // T50: way A, FX6-2 (LR270: "The Giant Cut-in is FX6-2 too").
    expect(mark.kind).toBe(CHEVRONS);
    expect(mark.from).toBe(f.state.clock.tick);
    const side = aim + Math.PI / 2;
    for (const shape of [mark.shape, h.shape]) {
      expect(inside(shape, at(edge, aim, NEAR))).toBe(true);
      expect(inside(shape, at(edge, aim, long - NEAR))).toBe(true);
      expect(inside(shape, at(edge, aim, -NEAR))).toBe(false);
      expect(inside(shape, at(edge, aim, long + NEAR))).toBe(false);
      expect(inside(shape, at(at(edge, aim, long / 2), side, half - NEAR))).toBe(true);
      expect(inside(shape, at(at(edge, aim, long / 2), side, half + NEAR))).toBe(false);
      expect(inside(shape, at(at(edge, aim, long / 2), side, -half - NEAR))).toBe(false);
    }
    // The drawn lane's corner is square, and the shape it is told by is that rectangle, corner and all
    // (lane.ts, laneTold: the box in the stand-in's place; the row O779).
    const corner = at(at(edge, aim, long - NEAR), side, half - NEAR);
    expect(inside(mark.shape, corner)).toBe(true);
    expect(inside(h.shape, corner)).toBe(true);
    expect(h.shape).toEqual(mark.shape);
    // The mark never follows the rider after it appears.
    const locked = structuredClone(h.shape);
    rideTo(f, at(b.pos, aim + Math.PI / 2, d));
    until(f, () => f.state.clock.tick === h.liveAt - 1, 'the last tick of the tell');
    expect(h.shape).toEqual(locked);
    expect(h.phase).toBe('tell');
    expect(bossBody(f).pos).toEqual({ x: l.x, y: l.y });
  });

  it('lunges the lane\'s length in the ticks of its strike and stands at its end; what hurts keeps inside the told lane', () => {
    const f = hound();
    const d = bothRange();
    until(f, () => {
      keep(f, d);
      return own(f).phase === 'tell';
    }, 'the tell');
    const l = own(f).chain[0]!;
    const h = laneHazard(f, l);
    const told = structuredClone(h.shape);
    const long = cut('Strike', 'long_L');
    const strike = f.ctx.ticks(cut('Strike', 'for_s'));
    const deep = cut('Strike', 'deep_L');
    untilPhase(f, 'strike', 'cutin');
    const b = bossBody(f);
    for (let i = 1; i <= strike; i++) {
      // The first tick of the strike has run when the phase is seen.
      if (i > 1) tick(f);
      expect(h.phase).toBe('live');
      const gone = (long * i) / strike;
      expect(Math.hypot(b.pos.x - l.x, b.pos.y - l.y)).toBeCloseTo(gone);
      expect(b.pos.x).toBeCloseTo(at(l, l.aim, gone).x);
      expect(b.pos.y).toBeCloseTo(at(l, l.aim, gone).y);
      // The pace of the card (ENEMIES-bosses.md l.611 "travel 2.25 L in 0.30 s").
      expect(Math.hypot(b.vel.x, b.vel.y)).toBeCloseTo(long / cut('Strike', 'for_s'));
      // The leading body: as deep as the card says, the giant's leading part, its foremost point the body's
      // front edge, where the lane has room for it (the ruling of row O3219: the lane starts at the front
      // edge; the body's own travel, above, is not changed by it).
      // It hurts only where the front has come (the lead's ruling of Dec 11, 2026, 8:21 PM MT, the same row):
      // until the front has gone the depth it is as deep as the front has gone.
      const front = b.hurtRadius;
      const half = Math.min(deep, gone) / 2;
      const middle = front + gone - half;
      expect(inside(h.shape, at(l, l.aim, middle + half - NEAR))).toBe(true);
      expect(inside(h.shape, at(l, l.aim, middle + half + NEAR))).toBe(false);
      // Nothing of it outside the lane that was told.
      for (const turn of [0, 1, 2, 3]) {
        const edge = at(at(l, l.aim, middle), l.aim + (turn * Math.PI) / 2, half + NEAR);
        if (!inside(told, edge)) expect(inside(h.shape, edge)).toBe(false);
      }
      expect(inside(h.shape, at(l, l.aim, front - NEAR))).toBe(false);
      expect(inside(h.shape, at(l, l.aim, front + long + NEAR))).toBe(false);
    }
    tick(f);
    expect(h.phase).toBe('spent');
    expect(own(f).phase).toBe('recovery');
    expect(f.state.boss!.open).toBe(false);
    expect(Math.hypot(b.pos.x - l.x, b.pos.y - l.y)).toBeCloseTo(long);
    const stood = { ...b.pos };
    until(f, () => own(f).phase !== 'recovery', 'the end of the recovery');
    expect(b.pos).toEqual(stood);
  });

  it('aims at the place the rider reaches in the lead time, the lead capped', () => {
    const lead = proseNumber('flanker_lead_time_s');
    const cap = proseNumber('flanker_lead_cap_L');
    const d = bothRange();
    for (const speed of [cap / lead / 2, (cap / lead) * 2]) {
      const f = hound();
      until(f, () => {
        keep(f, d);
        // He rides across the giant's line.
        const across = inward(f) + Math.PI / 2;
        f.state.rider.vel = { x: Math.cos(across) * speed, y: Math.sin(across) * speed };
        return own(f).phase === 'tell';
      }, 'the tell');
      const b = bossBody(f).pos;
      const r = f.state.rider.pos;
      const v = f.state.rider.vel;
      const far = Math.min(speed * lead, cap);
      const to = { x: r.x + (v.x / speed) * far, y: r.y + (v.y / speed) * far };
      expect(own(f).chain[0]!.aim).toBeCloseTo(Math.atan2(to.y - b.y, to.x - b.x));
      expect(Math.abs(own(f).chain[0]!.aim - Math.atan2(r.y - b.y, r.x - b.x))).toBeGreaterThan(NEAR);
    }
  });

  it('stops where its front meets the ring wall: a shorter lane, a shorter lunge, no Wall Stun', () => {
    const f = hound();
    const ring = f.state.boss!.ring!;
    const d = bothRange();
    const hurt = f.data.number('enemy_giant_hurt_radius_L');
    const long = cut('Strike', 'long_L');
    // The giant stands so that its front is half a lane from the wall, the rider between it and the wall.
    const room = long / 2;
    beforePlace(f, 0);
    place(f, { x: ring.x + ring.r - hurt - room, y: ring.y });
    rideTo(f, { x: bossBody(f).pos.x + Math.min(d, room), y: ring.y });
    tick(f);
    expect(own(f).phase).toBe('tell');
    const l = own(f).chain[0]!;
    const h = laneHazard(f, l);
    expect(l.travel).toBeCloseTo(room);
    expect(h.endAt - h.liveAt).toBe(f.ctx.ticks((cut('Strike', 'for_s') * room) / long));
    // The mark from the body's front edge to the wall, where its front stops (the ruling of row O3219).
    expect(inside(h.mark!.shape, at(l, l.aim, hurt + NEAR))).toBe(true);
    expect(inside(h.mark!.shape, at(l, l.aim, hurt - NEAR))).toBe(false);
    expect(inside(h.mark!.shape, at(l, l.aim, hurt + room - NEAR))).toBe(true);
    expect(inside(h.mark!.shape, at(l, l.aim, hurt + room + NEAR))).toBe(false);
    untilPhase(f, 'recovery', 'cutin');
    const b = bossBody(f);
    expect(b.pos.x + hurt).toBeCloseTo(ring.x + ring.r);
    expect(f.state.boss!.open).toBe(false);
    expect(f.ctx.events.some((e) => e.type === 'bossOpen')).toBe(false);
  });
});

describe('the Pounce Chain (card G2)', () => {
  /** The chain told from a place of the test's, at a rider at a place of the test's. */
  function tellChain(f: BossFixture, giantAt: Vec, riderAt: Vec): void {
    beforePlace(f, 2);
    place(f, giantAt);
    rideTo(f, riderAt);
    // The tell locks at the top of the tick: the two are where the test put them.
    tick(f);
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('pounce');
    expect(bossBody(f).pos).toEqual(giantAt);
  }

  it('shows its lanes one after another, a lunge and a crouch apart: the first at the rider, each next from the end of the last at the rider of that moment', () => {
    const f = hound();
    const ring = f.state.boss!.ring!;
    const T = (s: number) => f.ctx.ticks(s);
    const n = f.data.number;
    const long = g2('Tell', 'long_L');
    const apart = T(n('giant.pounce.travel_s')) + T(g2('Timeline', 'for_s'));
    // "shown one after another 0.45 s apart": the card's lunge and its crouch together.
    expect(kitCard('G2').fields['Tell']!.measures.some((m) => m.unit === 's' && T(m.value) === apart && m.value !== g2('Tell', 'for_s'))).toBe(true);
    const tell = T(g2('Tell', 'for_s'));
    const from = { x: ring.x - long, y: ring.y };
    const riders = [{ x: ring.x + long, y: ring.y }, { x: ring.x, y: ring.y + long }, { x: ring.x - long, y: ring.y + long / 2 }];
    // The second loop: plain tells.
    until(f, () => {
      keep(f, 0);
      return own(f).loop === 1;
    }, 'the second loop');
    tellChain(f, from, riders[0]!);
    const t0 = f.state.clock.tick;
    expect(own(f).chainAt).toBe(t0);
    const starts: Vec[] = [from];
    for (let k = 0; k < lanesOfCard(); k++) {
      if (k > 0) {
        until(f, () => f.state.clock.tick === t0 + k * apart - 1, `the tick before lane ${k + 1} shows`);
        expect(own(f).chain.length).toBe(k);
        rideTo(f, riders[k]!);
        tick(f);
      }
      expect(own(f).chain.length).toBe(k + 1);
      const l = own(f).chain[k]!;
      const h = laneHazard(f, l);
      const start = starts[k]!;
      expect(l.x).toBeCloseTo(start.x);
      expect(l.y).toBeCloseTo(start.y);
      expect(l.aim).toBeCloseTo(Math.atan2(riders[k]!.y - start.y, riders[k]!.x - start.x));
      expect(l.travel).toBe(long);
      starts.push(at(start, l.aim, long));
      expect(h.tellAt).toBe(t0 + k * apart);
      expect(h.liveAt).toBe(t0 + k * apart + tell);
      expect(h.endAt - h.liveAt).toBe(T(n('giant.pounce.travel_s')));
      expect(h.phase).toBe('tell');
      expect(h.once).toBe(true);
      expect(h.class).toBe('Hit');
      expect(h.card).toBe('G2');
      // T50: "three Charge lanes (FX6-2, way A)" (ENEMIES-bosses.md l.638).
      expect(h.mark!.kind).toBe(CHEVRONS);
      // Each lane's mark from the landed body's front edge along that lane's own aim, as long as the lunge
      // (the ruling of row O3219). The body's start, above, is where the last lunge set it down.
      const edge = at(start, l.aim, bossBody(f).hurtRadius);
      expect(inside(h.mark!.shape, at(edge, l.aim, NEAR))).toBe(true);
      expect(inside(h.mark!.shape, at(edge, l.aim, -NEAR))).toBe(false);
      expect(inside(h.mark!.shape, at(edge, l.aim, long - NEAR))).toBe(true);
      expect(inside(h.mark!.shape, at(edge, l.aim, long + NEAR))).toBe(false);
      expect(inside(h.mark!.shape, at(at(edge, l.aim, long / 2), l.aim + Math.PI / 2, g2('Tell', 'wide_L') / 2 - NEAR))).toBe(true);
      expect(inside(h.mark!.shape, at(at(edge, l.aim, long / 2), l.aim + Math.PI / 2, g2('Tell', 'wide_L') / 2 + NEAR))).toBe(false);
    }
    // No fourth lane, and the card's own timeline: each lunge runs from its lane's release for the lunge's time.
    const b = bossBody(f);
    const hazards = own(f).chain.map((l) => laneHazard(f, l));
    const end = hazards[hazards.length - 1]!.endAt;
    while (f.state.clock.tick < end) {
      tick(f);
      const now = f.state.clock.tick;
      hazards.forEach((h, k) => {
        expect(h.phase, `lane ${k + 1} at ${now - t0}`).toBe(now < h.liveAt ? 'tell' : now < h.endAt ? 'live' : 'spent');
        // It stands at a lane's end from the tick the lunge is over to the tick the next begins.
        if (now >= h.endAt - 1 && (k + 1 === hazards.length || now < hazards[k + 1]!.liveAt)) {
          expect(b.pos.x).toBeCloseTo(starts[k + 1]!.x);
          expect(b.pos.y).toBeCloseTo(starts[k + 1]!.y);
        }
      });
      const k = hazards.findIndex((h) => now >= h.liveAt && now < h.endAt);
      expect(own(f).phase).toBe(k >= 0 ? 'strike' : now < hazards[0]!.liveAt ? 'tell' : now >= end ? 'recovery' : 'crouch');
      if (k >= 0) expect(own(f).run).toBe(k);
      expect(own(f).chain.length).toBe(lanesOfCard());
    }
    expect(own(f).phase).toBe('recovery');
    expect(f.state.boss!.open).toBe(true);
    expect(f.state.boss!.openUntil - f.state.clock.tick).toBe(T(kitCardDurationS('G2', 'Recovery')));
  });

  it('shows what it does: the crouch is its own pose, read as the next lane\'s tell, and the card is G2', () => {
    const f = hound();
    const ring = f.state.boss!.ring!;
    const long = g2('Tell', 'long_L');
    tellChain(f, { x: ring.x - long, y: ring.y }, { x: ring.x + long, y: ring.y });
    const seen = new Map<string, string>();
    until(f, () => {
      const act = bossBody(f).act!;
      const o = own(f);
      seen.set(f.state.boss!.pose!, `${act.state} ${act.card}`);
      if (o.phase === 'crouch') {
        expect(act.until).toBe(o.chain[o.run]!.liveAt);
        expect(act.dir.x).toBeCloseTo(Math.cos(o.chain[o.run]!.aim));
        expect(act.dir.y).toBeCloseTo(Math.sin(o.chain[o.run]!.aim));
      }
      return o.phase === 'opening';
    }, 'the opening');
    expect([...seen]).toEqual([['tell', 'tell G2'], ['strike', 'strike G2'], ['crouch', 'tell G2'], ['recovery', 'recover G2'], ['opening', 'move ']]);
  });

  it('the crouch turns the body along the lane it crouches for: the rider has left the first lane\'s line, and the body faces the second lane through its crouch and its lunge', () => {
    // Lot 6 of the sweep (the lead's bb57): a crouch that left the body facing along the first lane stood
    // green, since every scene kept the rider on that lane's line. Card G2: "Between lunges it lands and
    // crouches"; index.ts, nextPhase: "turned along it".
    const f = hound();
    const ring = f.state.boss!.ring!;
    const T = (s: number) => f.ctx.ticks(s);
    const long = g2('Tell', 'long_L');
    const apart = T(f.data.number('giant.pounce.travel_s')) + T(g2('Timeline', 'for_s'));
    tellChain(f, { x: ring.x - long, y: ring.y }, { x: ring.x + long, y: ring.y });
    const t0 = f.state.clock.tick;
    const first = own(f).chain[0]!.aim;
    // He leaves the first lane's line on the tick before the second lane shows: abeam of the first lane's end.
    until(f, () => f.state.clock.tick === t0 + apart - 1, 'the tick before the second lane shows');
    rideTo(f, { x: ring.x, y: ring.y + long });
    tick(f);
    expect(own(f).chain.length).toBe(2);
    const second = own(f).chain[1]!.aim;
    // The clause is no empty one: the second lane lies a quarter turn from the first.
    expect(Math.abs(Math.cos(second - first))).toBeLessThan(NEAR);
    untilPhase(f, 'crouch', 'pounce');
    expect(own(f).run).toBe(1);
    let crouched = 0;
    let lunged = 0;
    until(f, () => {
      const o = own(f);
      if (o.run !== 1 || (o.phase !== 'crouch' && o.phase !== 'strike')) return true;
      const dir = bossBody(f).act!.dir;
      expect(dir.x, `${o.phase} at tick ${f.state.clock.tick}`).toBeCloseTo(Math.cos(second));
      expect(dir.y, `${o.phase} at tick ${f.state.clock.tick}`).toBeCloseTo(Math.sin(second));
      if (o.phase === 'crouch') crouched += 1;
      else lunged += 1;
      return false;
    }, 'the second lunge is over');
    expect(crouched).toBe(T(g2('Timeline', 'for_s')));
    expect(lunged).toBe(T(f.data.number('giant.pounce.travel_s')));
  });

  it('a later lane that leaves no way out is cancelled with the ones after it, and the recovery starts after the last lunge', () => {
    const f = hound();
    const ring = f.state.boss!.ring!;
    const T = (s: number) => f.ctx.ticks(s);
    const n = f.data.number;
    const long = g2('Tell', 'long_L');
    const apart = T(n('giant.pounce.travel_s')) + T(g2('Timeline', 'for_s'));
    tellChain(f, { x: ring.x - long, y: ring.y }, { x: ring.x + long, y: ring.y });
    const t0 = f.state.clock.tick;
    until(f, () => f.state.clock.tick === t0 + apart - 1, 'the tick before the second lane shows');
    expect(own(f).way).not.toBeNull();
    // The ring is made small about the second lane's start on the tick it would show (the test's own doing):
    // wide enough for the lane to have a run to the wall, and too small for a clear disk beside it, so no place
    // of the ring is a way out of that lane.
    const whole = { ...ring };
    const run = long / 8;
    ring.x = own(f).chain[0]!.x + long;
    ring.r = n('enemy_giant_hurt_radius_L') + run;
    expect(ring.r - n('way_out_clear_L') / 2).toBeLessThan(g2('Tell', 'wide_L') / 2 + n('boss_safe_gap_L') / 2 - run);
    expect(run).toBeGreaterThan(long / T(n('giant.pounce.travel_s')));
    rideTo(f, { x: ring.x, y: ring.y + ring.r / 2 });
    tick(f);
    Object.assign(ring, whole);
    // The check ran and found no way (own.way is what the latest check found).
    expect(own(f).way).toBeNull();
    expect(own(f).chain.length).toBe(1);
    expect(own(f).chainOff).toBe(true);
    const h = laneHazard(f, own(f).chain[0]!);
    until(f, () => own(f).phase !== 'tell' && own(f).phase !== 'strike', 'the end of the first lunge');
    expect(f.state.clock.tick).toBe(h.endAt);
    expect(own(f).phase).toBe('recovery');
    expect(own(f).chain.length).toBe(1);
    expect(f.state.boss!.open).toBe(true);
    expect(f.state.hazards.filter((x) => x.card === 'G2').length).toBe(1);
    const left = own(f).until - f.state.clock.tick;
    expect(left).toBe(T(kitCardDurationS('G2', 'Recovery')));
    until(f, () => own(f).phase !== 'recovery', 'the end of the recovery');
    expect(own(f).phase).toBe('opening');
  });

  it('a first lane that leaves no way out is not told: the giant plays its plain attack, checked in its turn, and rests in its place', () => {
    const f = hound();
    const ring = f.state.boss!.ring!;
    beforePlace(f, 2);
    const whole = ring.r;
    ring.r = f.data.number('way_out_clear_L') / 2 - NEAR;
    place(f, { x: ring.x - g2('When', 'from_L') - NEAR, y: ring.y });
    rideTo(f, { x: ring.x, y: ring.y });
    tick(f);
    ring.r = whole;
    expect(own(f).phase).toBe('rest');
    expect(own(f).attack).toBe('');
    expect(f.state.hazards.filter((h) => h.phase !== 'spent')).toEqual([]);
    until(f, () => own(f).phase !== 'rest', 'the end of the rest');
    expect(own(f).phase).toBe('opening');
  });

  it('a Rise again in the chain spends every lane and starts the loop again from the Cut-in', () => {
    const f = hound();
    const ring = f.state.boss!.ring!;
    const long = g2('Tell', 'long_L');
    tellChain(f, { x: ring.x - long, y: ring.y }, { x: ring.x + long, y: ring.y });
    untilPhase(f, 'crouch', 'pounce');
    expect(own(f).chain.length).toBeGreaterThan(1);
    boss.rest!(f.state, f.ctx, f.data.number('revive_boss_rest_s'));
    expect(f.state.hazards.every((h) => h.phase === 'spent')).toBe(true);
    expect(own(f).phase).toBe('rest');
    expect(own(f).chain).toEqual([]);
    const lanes = f.state.hazards.length;
    until(f, () => {
      keep(f, bothRange());
      return own(f).phase === 'tell';
    }, 'the next tell');
    expect(own(f).attack).toBe('cutin');
    expect(own(f).step).toBe(0);
    // No lane of the chain that was cut short shows after it.
    expect(f.state.hazards.length).toBe(lanes + 1);
  });

  it('a freeze in the chain holds nothing: every lunge starts on its lane\'s tick', () => {
    const f = hound();
    const ring = f.state.boss!.ring!;
    const long = g2('Tell', 'long_L');
    tellChain(f, { x: ring.x - long, y: ring.y }, { x: ring.x + long, y: ring.y });
    untilPhase(f, 'crouch', 'pounce');
    const b = bossBody(f);
    b.stunUntil = f.state.clock.tick + f.ctx.ticks(g2('Tell', 'for_s'));
    const next = own(f).chain[own(f).run]!;
    until(f, () => own(f).phase === 'strike', 'the next lunge');
    expect(f.state.clock.tick).toBe(next.liveAt);
    until(f, () => own(f).phase === 'recovery', 'the recovery');
    const end = own(f).until;
    until(f, () => own(f).phase !== 'recovery', 'the end of the recovery');
    expect(f.state.clock.tick).toBe(end);
  });
});

// The manager's addendum 010 (kit/addenda/010-a-giant-against-its-body.md), rule 4: "On the first tick of that
// place the added attack starts if its card's When holds. If it does not, the giant's inherited move is told in
// that place, with its own full tell, and the opening follows as written ... The place is not passed. Where the
// inherited move cannot start on that tick either ... the land's rest stands in the place, and then the opening."
describe('the Pounce Chain\'s place in the loop', () => {
  it('starts the chain on its first tick where the chain\'s When holds; nearer, the Cut-in is told in it; beyond its far end the place is a slot and the giant walks', () => {
    expect(g2('When', 'from_L')).toBeLessThan(cut('When', 'to_L'));
    for (const [away, phase, attack] of [
      [g2('When', 'from_L') - NEAR, 'tell', 'cutin'], [g2('When', 'from_L') + NEAR, 'tell', 'pounce'],
      [g2('When', 'to_L') - NEAR, 'tell', 'pounce'], [g2('When', 'to_L') + NEAR, 'approach', 'pounce'],
    ] as const) {
      const f = hound();
      const ring = f.state.boss!.ring!;
      beforePlace(f, 2);
      // Along a line through the ring's middle, so that both stand inside the wall.
      place(f, { x: ring.x - away / 2, y: ring.y });
      rideTo(f, { x: ring.x + away / 2, y: ring.y });
      tick(f);
      expect(own(f).phase, `at ${away} L`).toBe(phase);
      expect(own(f).attack, `at ${away} L`).toBe(attack);
      expect(own(f).step).toBe(2);
      // A tell locks where the test put the giant: no tick of the place was a walk before it.
      if (phase === 'tell') expect(bossBody(f).pos).toEqual({ x: ring.x - away / 2, y: ring.y });
      // Beyond the far end no tick of the place tells anything: the giant walks at him (addendum 011, rule 3).
      if (phase === 'approach') expect(bossBody(f).pos.x).toBeGreaterThan(ring.x - away / 2);
      // Whatever stood in the place, the opening follows it and no other attack is told before it. The stub's
      // rider stands, so the giant that walks at him from beyond the far end comes within it and the chain is
      // told (the slot's own tests are below).
      const told = new Set<string>();
      until(f, () => {
        if (own(f).phase === 'tell') told.add(own(f).attack);
        return own(f).phase === 'opening';
      }, 'the opening');
      expect([...told], `at ${away} L`).toEqual([attack]);
      expect(own(f).loop).toBe(0);
    }
  });

  // Addendum 011 (kit/addenda/011-a-mend-to-010.md), rule 3: "Too far ... the place is a slot ... It stays open
  // for as long as the added attack itself lasts, from the start of its tell to the end of its recovery at
  // their plain values ... While it is open the giant walks at the rider and tries on every tick. On the first
  // tick the When holds, the added attack starts and plays whole".
  it('beyond the chain\'s far end the slot is open: the giant walks at him and tries on every tick, and the chain starts on the first tick he is within it and plays whole', () => {
    const f = hound();
    const T = (s: number) => f.ctx.ticks(s);
    const n = f.data.number;
    const ring = f.state.boss!.ring!;
    const far = g2('When', 'to_L');
    beforePlace(f, ADDED_PLACE);
    // The giant against the wall, he a hair beyond the far end on the line through the ring's middle.
    place(f, { x: ring.x - ring.r + n('enemy_giant_body_radius_L'), y: ring.y });
    rideTo(f, at(bossBody(f).pos, 0, far + NEAR));
    tick(f);
    expect(own(f).phase).toBe('approach');
    expect(own(f).attack).toBe('pounce');
    expect(own(f).step).toBe(ADDED_PLACE);
    const laid = f.state.hazards.length;
    const walked = T(cut('Tell', 'duration_s'));
    expect(walked).toBeLessThan(chainSlot(f) - 1);
    for (let i = 0; i < walked; i++) {
      const x = bossBody(f).pos.x;
      rideTo(f, at(bossBody(f).pos, 0, far + NEAR));
      tick(f);
      expect(own(f).phase, `tick ${i} of the slot`).toBe('approach');
      expect(bossBody(f).pos.x, `tick ${i} of the slot`).toBeGreaterThan(x);
      expect(f.state.hazards.length).toBe(laid);
    }
    // The first tick the When holds: the chain is told on it. It plays whole, every lane of the card, and
    // the opening follows its recovery.
    rideTo(f, at(bossBody(f).pos, 0, far - NEAR));
    const log: [string, string, number][] = [];
    let was = '';
    until(f, () => {
      const o = own(f);
      const key = `${o.phase}/${o.attack}/${o.run}`;
      if (key === was) log[log.length - 1]![2] += 1;
      else log.push([o.phase, o.attack, 1]);
      was = key;
      return o.loop === 1;
    }, 'the next loop');
    const lunges: [string, string, number][] = [];
    for (let k = 0; k < lanesOfCard(); k++) {
      if (k > 0) lunges.push(['crouch', 'pounce', T(g2('Timeline', 'for_s'))]);
      lunges.push(['strike', 'pounce', T(n('giant.pounce.travel_s'))]);
    }
    // The slot's one tick is the tick he rode in on, read before the giant tried.
    expect(log.slice(0, lunges.length + 4)).toEqual([
      ['approach', 'pounce', 1],
      ['tell', 'pounce', T(g2('Tell', 'for_s') + n('boss_first_loop_extra_tell_s'))],
      ...lunges,
      ['recovery', 'pounce', T(kitCardDurationS('G2', 'Recovery'))],
      ['opening', 'pounce', T(n('boss_opening_s'))],
    ]);
  });

  // Addendum 011, rule 4: "A slot of rule 3 that closes with nothing started is passed, and the opening
  // follows ... No rest is laid in its place and no inherited move is told there".
  it('a rider who stays beyond the chain\'s far end for the whole slot: the place is passed when the slot closes, as long as the chain lasts at its plain values; no rest is laid in it, no Cut-in is told there, and the opening follows', () => {
    const f = hound();
    const T = (s: number) => f.ctx.ticks(s);
    const n = f.data.number;
    const ring = f.state.boss!.ring!;
    const far = g2('When', 'to_L');
    beforePlace(f, ADDED_PLACE);
    place(f, { x: ring.x - ring.r + n('enemy_giant_body_radius_L'), y: ring.y });
    const laid = f.state.hazards.length;
    const log: [string, string, number][] = [];
    let was = '';
    let nearest = Infinity;
    until(f, () => {
      // The stub's rider stands where the test puts him: a hair beyond the far end on every tick, which no
      // ring holds for long (the measures of 300 s are of the real rider, below).
      rideTo(f, at(bossBody(f).pos, 0, far + NEAR));
      const o = own(f);
      const key = `${o.phase}/${o.attack}`;
      if (key === was) log[log.length - 1]![2] += 1;
      else log.push([o.phase, o.attack, 1]);
      was = key;
      if (o.phase === 'approach' && o.step === ADDED_PLACE) nearest = Math.min(nearest, Math.hypot(f.state.rider.pos.x - bossBody(f).pos.x, f.state.rider.pos.y - bossBody(f).pos.y));
      return o.loop === 1;
    }, 'the next loop');
    expect(n('boss_first_loop_extra_tell_s')).toBeGreaterThan(0);
    expect(log.slice(1, 3)).toEqual([['approach', 'pounce', chainSlot(f)], ['opening', 'pounce', T(n('boss_opening_s'))]]);
    expect(nearest).toBeGreaterThan(far);
    expect(f.state.hazards.length).toBe(laid);
    console.log(`READING G2 slot: tell ${g2('Tell', 'for_s')} s, ${lanesOfCard()} lunges of ${n('giant.pounce.travel_s')} s, ${lanesOfCard() - 1} crouches of ${g2('Timeline', 'for_s')} s, recovery ${kitCardDurationS('G2', 'Recovery')} s, ${chainSlot(f)} ticks`);
  });

  it('is not passed by a rider who stands on the giant: the Cut-in is told with its own full tell, strikes and recovers, and the opening follows', () => {
    const f = hound();
    const T = (s: number) => f.ctx.ticks(s);
    const n = f.data.number;
    beforePlace(f, 2);
    // The rider stands on the giant: nearer than the chain's near end.
    const log: [string, string, number][] = [];
    let was = '';
    until(f, () => {
      keep(f, 0);
      const o = own(f);
      const key = `${o.phase}/${o.attack}`;
      if (key === was) log[log.length - 1]![2] += 1;
      else log.push([o.phase, o.attack, 1]);
      was = key;
      return o.loop === 1;
    }, 'the next loop');
    expect(log.slice(1)).toEqual([
      ['tell', 'cutin', T(cut('Tell', 'duration_s') + n('boss_first_loop_extra_tell_s'))],
      ['strike', 'cutin', T(cut('Strike', 'for_s'))],
      ['recovery', 'cutin', T(cut('Recovery', 'duration_s'))],
      ['opening', 'cutin', T(n('boss_opening_s'))],
      // The last tick of the log is the first of the next loop.
      log[log.length - 1]!,
    ]);
    expect(f.state.hazards.some((h) => h.card === 'G2')).toBe(false);
  });
});

describe('the giants made of the Pack Flanker', () => {
  it('stand in a level of every land, enter under their own body and play the loop to its opening', () => {
    const fights = flankerFights();
    expect(new Set(fights.map((x) => x.land)).size).toBe(levels.length);
    for (const where of fights) {
      const f = bossFixture({ level: where.level });
      const b = enter(f, where.fight);
      expect(own(f).giant, where.level).toBe('Pack Flanker');
      expect(b.form).toBe('giant');
      expect(b.role).toBe('Pack Flanker');
      expect(f.state.boss!.role).toBe('giant');
      const log = loopLog(f, bothRange(), () => own(f).loop === 1);
      expect(log.filter((p) => p[0] === 'tell').map((p) => p[1]), where.level).toEqual(['cutin', 'cutin', 'pounce']);
      expect(log[log.length - 1]![0]).toBe('opening');
    }
  });
});

/** The span addendum 005 names for its measure (kit/addenda/005-a-giants-loop.md, rules 6 and 7): a length of a test, no number of the game. */
const ADDENDUM_SPAN_S = 300;

type Steer = (f: BossFixture) => Vec;

function unit(x: number, y: number): Vec {
  const l = Math.hypot(x, y);
  return l > 0 ? { x: x / l, y: y / l } : { x: 0, y: 0 };
}

/** He only rides away, at full speed: out to the ring wall on the side away from the giant, then round it. */
const kites: Steer = (f) => {
  const n = f.data.number;
  const ring = f.state.boss!.ring!;
  const b = bossBody(f).pos;
  const r = f.state.rider.pos;
  const out = unit(r.x - ring.x, r.y - ring.y);
  if (out.x === 0 && out.y === 0) return unit(r.x - b.x, r.y - b.y);
  const stride = n('knight_ride_speed_L_s') / f.data.stepHz;
  if (Math.hypot(r.x - ring.x, r.y - ring.y) < ring.r - n('rider_body_radius_L') - stride) return out;
  return unit(out.x - out.y, out.y + out.x);
};

/** He rides at the giant and stays against its body: nearer than the near end of both of its ranges. */
const hugs: Steer = (f) => {
  const n = f.data.number;
  const b = bossBody(f).pos;
  const r = f.state.rider.pos;
  const touch = n('enemy_giant_body_radius_L') + n('rider_body_radius_L');
  const stride = n('knight_ride_speed_L_s') / f.data.stepHz;
  return Math.hypot(b.x - r.x, b.y - r.y) > touch + stride ? unit(b.x - r.x, b.y - r.y) : { x: 0, y: 0 };
};

/**
 * He stays against its body as `hugs`, and leaves each told mark by the way the way-out check counted for it
 * (BossOwn.way, the latest check's place): at full speed to that place, and on it until the strike is over.
 */
const sidesteps: Steer = (f) => {
  const o = own(f);
  if ((o.phase !== 'tell' && o.phase !== 'strike') || !o.way) return hugs(f);
  const r = f.state.rider.pos;
  const stride = f.data.number('knight_ride_speed_L_s') / f.data.stepHz;
  const to = o.way.place;
  return Math.hypot(to.x - r.x, to.y - r.y) > stride ? unit(to.x - r.x, to.y - r.y) : { x: 0, y: 0 };
};


/** Ride the span; what the giant did in it. */
function reading(steer: Steer): { loops: number; openings: number; open: number; cuts: number; chains: number; lanes: number; passed: number; rests: number; hits: number; byAdded: number; byInherited: number; byRest: number; byPassed: number; idle: number; twice: number } {
  const where = flankerFights().find((x) => x.land === 1)!;
  const f = bossFixture({ level: where.level, rider: true });
  enter(f, where.fight);
  const n = f.data.number;
  const stride = n('knight_ride_speed_L_s') / f.data.stepHz;
  const got = { loops: 0, openings: 0, open: 0, cuts: 0, chains: 0, lanes: 0, passed: 0, rests: 0, hits: 0, byAdded: 0, byInherited: 0, byRest: 0, byPassed: 0, idle: 0, twice: 0 };
  // What stood in the place of the added attack, loop by loop (addendum 010, rule 4, as addendum 011 mends
  // it): the added attack, the inherited move told there, the land's rest, or a far slot that closed with
  // nothing started and was passed. A loop with none of the four did nothing in that place.
  const ends = new Map<number, 'added' | 'inherited' | 'rest' | 'passed'>();
  const end = (loop: number, by: 'added' | 'inherited' | 'rest' | 'passed'): void => {
    if (ends.has(loop)) got.twice += 1;
    ends.set(loop, by);
  };
  let before = '';
  for (let i = 0, span = f.ctx.ticks(ADDENDUM_SPAN_S); i < span; i++) {
    const way = steer(f);
    const r = f.state.rider.pos;
    rideTo(f, { x: r.x + way.x * stride, y: r.y + way.y * stride });
    // A tick of the far slot on which the added attack's When holds: the giant tries on it, so the slot must
    // be over after it (addendum 011, rule 3). One on which it is still open is a tick the giant did nothing.
    const slot = own(f).phase === 'approach' && own(f).step === ADDED_PLACE;
    const away = Math.hypot(f.state.rider.pos.x - bossBody(f).pos.x, f.state.rider.pos.y - bossBody(f).pos.y);
    const holds = away >= g2('When', 'from_L') && away <= g2('When', 'to_L');
    tickWithHits(f);
    const o = own(f);
    if (slot && holds && o.phase === 'approach') got.idle += 1;
    const now = `${o.phase}/${o.attack}/${o.step}/${o.loop}/${o.run}`;
    if (now !== before) {
      if (o.phase === 'tell' && o.attack === 'pounce') end(o.loop, 'added');
      if (o.phase === 'tell' && o.attack === 'cutin' && o.step === ADDED_PLACE) end(o.loop, 'inherited');
      if (o.phase === 'rest' && o.attack === '' && o.step === ADDED_PLACE) end(o.loop, 'rest');
      if (o.phase === 'tell' && o.attack === 'cutin') got.cuts += 1;
      if (o.phase === 'tell' && o.attack === 'pounce') got.chains += 1;
      if (o.phase === 'strike' && o.attack === 'pounce') got.lanes += 1;
      if (o.phase === 'opening' && before.startsWith('approach/')) end(o.loop, 'passed');
      if (o.phase === 'opening' && before.startsWith('approach/')) got.passed += 1;
      if (o.phase === 'opening' && before.startsWith('rest/')) got.rests += 1;
      if (o.phase === 'opening') got.openings += 1;
    }
    before = now;
  }
  got.loops = own(f).loop;
  // Only the loops that are over are counted: the one under way has not reached its last place yet, or has.
  for (const [loop, by] of ends) {
    if (loop >= got.loops) continue;
    if (by === 'added') got.byAdded += 1;
    else if (by === 'inherited') got.byInherited += 1;
    else if (by === 'rest') got.byRest += 1;
    else got.byPassed += 1;
  }
  got.open = events(f, 'bossOpen').filter((e) => e.type === 'bossOpen' && e.open).length;
  got.hits = events(f, 'riderHit').length;
  return got;
}

// The measures of addendum 010, rule 8 (kit/addenda/010-a-giant-against-its-body.md): "on the Giant Pack Flanker
// ... with this addendum built, the rider who stays against the body for 300 s: loops, openings, inherited moves
// told, added attacks told, and hits landed on him. Second ... the rider who only rides away, who should read as
// he does in the measures above". The hits are the real rider's (step 10, rider.takeHits), kept alive by the test.
describe('addendum 010, rule 8: 300 s against the Giant Gargoyle Hound', () => {
  it('he who only rides away is met by the chain: it starts in its place and the opening comes in every loop', () => {
    const got = reading(kites);
    expect(got.loops).toBeGreaterThan(0);
    expect(got.openings).toBeGreaterThanOrEqual(got.loops);
    expect(got.openings).toBeLessThanOrEqual(got.loops + 1);
    // Every loop of the ride is answered for: its last place held the chain, a Cut-in, the land's rest, or a
    // far slot that closed with nothing started (addendum 011, rule 4), one of the four and once. A loop that
    // did nothing there is red, and so is a tick of the slot on which the chain's When held and nothing
    // started.
    expect(got.byAdded + got.byInherited + got.byRest + got.byPassed).toBe(got.loops);
    expect(got.twice).toBe(0);
    expect(got.idle).toBe(0);
    expect(got.chains).toBeGreaterThan(0);
    console.log(`READING G2 kiter ${ADDENDUM_SPAN_S} s: ${JSON.stringify(got)}`);
  });

  it('he who stays against its body is struck at: Cut-ins are told at him in every loop, no place of the chain is passed, and the opening comes in every loop', () => {
    const n = bossFixture().data.number;
    expect(n('enemy_giant_body_radius_L') + n('rider_body_radius_L')).toBeLessThan(cut('When', 'from_L'));
    expect(cut('When', 'from_L')).toBeLessThan(g2('When', 'from_L'));
    const got = reading(hugs);
    expect(got.loops).toBeGreaterThan(0);
    expect(got.openings).toBeGreaterThanOrEqual(got.loops);
    expect(got.openings).toBeLessThanOrEqual(got.loops + 1);
    expect(got.passed).toBe(0);
    // Every loop of the ride is answered for: its last place held the added attack, the inherited move or
    // the land's rest, one of the three and once. A loop that did nothing there is red.
    expect(got.byAdded + got.byInherited + got.byRest).toBe(got.loops);
    expect(got.twice).toBe(0);
    expect(got.cuts).toBeGreaterThan(got.loops);
    // He who does not leave the lane is struck: the rush lands.
    expect(got.hits).toBeGreaterThan(got.loops);
    console.log(`READING G2 hugger ${ADDENDUM_SPAN_S} s: ${JSON.stringify(got)}`);
  });

  it('he who stays against its body and leaves each told mark by the check\'s way: the marks are told at him all the same, and the opening comes in every loop', () => {
    const got = reading(sidesteps);
    expect(got.loops).toBeGreaterThan(0);
    expect(got.openings).toBeGreaterThanOrEqual(got.loops);
    expect(got.openings).toBeLessThanOrEqual(got.loops + 1);
    expect(got.passed).toBe(0);
    // Every loop of the ride is answered for: its last place held the added attack, the inherited move or
    // the land's rest, one of the three and once. A loop that did nothing there is red.
    expect(got.byAdded + got.byInherited + got.byRest).toBe(got.loops);
    expect(got.twice).toBe(0);
    // No mark lands on him: the way the check counted is ridden in the tell's time.
    expect(got.hits).toBe(0);
    console.log(`READING G2 sidestepper ${ADDENDUM_SPAN_S} s: ${JSON.stringify(got)}`);
  });
});
