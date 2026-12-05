// ENEMIES BEATS (contract 3: V1 attackBeat, V2 enemyBeat, H6 Hazard.tellAt, E4 Enemy.facing; the lead's order
// of Dec 3, 2026, 6:58 AM MT; ENEMIES-behaviours.md l.81, l.37, l.163; SOUND.md, section 6): one beat of an
// attack on the tick each stage begins, a body's own moments that are no attack, the tick a hazard's tell
// began, and the way a body faces. Every expected number is the card's own or the state's, read and not typed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { wholeOf } from '../../../src/sim/contract/index';
import type { DamageClass, Enemy, Hazard, SimEvent, State, Vec } from '../../../src/sim/contract/index';
import { bodyDef, bodyId } from '../../../src/sim/enemies/index';
import { underground } from '../../../src/sim/enemies/burrower';
import { handOf } from '../../../src/sim/enemies/hands';
import { classOrNone, num } from '../../../src/sim/enemies/reads';
import { makeBed as makeRide, mine } from '../director/driver';
import { cardOf, enemies, hazardsOf, makeBed, nearOf, toItsSide } from './driver';
import type { Bed } from './driver';

type Beat = Extract<SimEvent, { type: 'attackBeat' }>;
type Moment = Extract<SimEvent, { type: 'enemyBeat' }>;

/** The seed of the ride the lead names (its order of 5:17 AM MT): a seed is no number of the game. */
const RIDE_SEED = 20261202;
const nameOf = (heading: string): string => heading.split(',')[0]!.trim();
const graceOf = (bed: Bed): number => bed.ctx.ticks(settingNumber('arrival_grace_s'));
const STAGE: Record<string, string> = { tell: 'tell', strike: 'strike', recover: 'recovery' };

/** True where a point lies in a hazard's shape or on its edge, by the shape's own numbers. */
function inShape(h: Hazard, p: Vec): boolean {
  const s = wholeOf(h.shape);
  if (s.kind === 'capsule') {
    const ax = s.x1 - s.x0;
    const ay = s.y1 - s.y0;
    const len2 = ax * ax + ay * ay;
    const t = len2 > 0 ? Math.max(0, Math.min(1, ((p.x - s.x0) * ax + (p.y - s.y0) * ay) / len2)) : 0;
    return Math.sqrt((p.x - s.x0 - ax * t) * (p.x - s.x0 - ax * t) + (p.y - s.y0 - ay * t) * (p.y - s.y0 - ay * t)) <= s.r;
  }
  const d = Math.sqrt((p.x - s.x) * (p.x - s.x) + (p.y - s.y) * (p.y - s.y));
  if (s.kind === 'sector') return d >= s.rInner && d <= s.rOuter;
  return true;
}

/**
 * One body's attack, played to its end in the enemies' bed: every beat sent for it, each with the tick it
 * was sent on, what `act` said on that tick and the body's hazards as they stood.
 */
function play(bed: Bed, e: Enemy, ticks: number): { beat: Beat; tick: number; act: Enemy['act']; at: Vec; hazards: Hazard[] }[] {
  const out: { beat: Beat; tick: number; act: Enemy['act']; at: Vec; hazards: Hazard[] }[] = [];
  let read = bed.events.length;
  bed.step(ticks, () => {
    for (const ev of bed.events.slice(read)) {
      if (ev.type === 'attackBeat' && ev.id === e.id) out.push({ beat: ev, tick: bed.state.clock.tick, act: e.act ? { ...e.act } : undefined, at: { ...e.pos }, hazards: hazardsOf(bed, e).map((h) => ({ ...h })) });
    }
    read = bed.events.length;
  });
  return out;
}

describe('attackBeat of a card of the module\'s own', () => {
  it('a Hook, which lays no mark in its tell: tell, strike and recovery, each once, on the tick its stage begins', () => {
    const bed = makeBed();
    const card = cardOf('Hook');
    const rider = bed.state.rider.pos;
    const e = bed.put(bodyId(bed.data, 'LA1', 'Boar Raider'), 'regular', { x: rider.x + nearOf(card), y: rider.y });
    e.slowMult = 0;
    const def = bodyDef(bed.data, e.body, e.form).cards[0]!;
    const whole = bed.ctx.ticks(def.tellS) + bed.ctx.ticks(def.strikeS) + bed.ctx.ticks(def.recoveryS);
    const seen = play(bed, e, graceOf(bed) + whole);
    expect(seen.map((s) => s.beat.beat)).toEqual(['tell', 'strike', 'recovery']);
    const [tell, strike, recovery] = seen as [typeof seen[0], typeof seen[0], typeof seen[0]];
    for (const s of seen) {
      expect(s.beat.body).toBe(e.body);
      expect(s.beat.attack).toBe(def.name);
      expect(s.beat.class).toBe(def.class);
      // The beat is sent on the tick `act` first says its stage.
      expect(STAGE[s.act!.state]).toBe(s.beat.beat);
      expect(s.act!.since).toBe(s.tick);
    }
    // The tell: no hazard yet, the tick the strike goes live, where the body stands.
    expect(tell.beat.hazard).toBe(-1);
    expect(tell.beat.liveAt).toBe(tell.tick + bed.ctx.ticks(def.tellS));
    expect(tell.beat.pos).toEqual(tell.at);
    // The strike: the strike's own hazard, on the tick the tell said, and where it lands and not where the body stands.
    expect(strike.tick).toBe(tell.beat.liveAt);
    expect(strike.hazards.length).toBe(1);
    expect(strike.beat.hazard).toBe(strike.hazards[0]!.id);
    expect(strike.beat.liveAt).toBeUndefined();
    expect(strike.beat.pos).not.toEqual(strike.at);
    expect(inShape(strike.hazards[0]!, strike.beat.pos)).toBe(true);
    expect(recovery.tick).toBe(strike.tick + bed.ctx.ticks(def.strikeS));
    expect(recovery.beat.liveAt).toBeUndefined();
    expect(recovery.beat.pos).toEqual(recovery.at);
  });

  it('a rallied Hook: the strike\'s beat carries the class its hazard was laid with, the tell\'s the card\'s own', () => {
    const bed = makeBed();
    const card = cardOf('Hook');
    const rider = bed.state.rider.pos;
    const e = bed.put(bodyId(bed.data, 'LA1', 'Boar Raider'), 'regular', { x: rider.x + nearOf(card), y: rider.y });
    e.slowMult = 0;
    const def = bodyDef(bed.data, e.body, e.form).cards[0]!;
    const whole = bed.ctx.ticks(def.tellS) + bed.ctx.ticks(def.strikeS) + bed.ctx.ticks(def.recoveryS);
    // A live rally's raise (BALANCE.md l.194), as a Rally Caller's link writes it on the body's bag.
    const bag = e.ai as unknown as { rallyUntil: number; rallyHit: number };
    bag.rallyUntil = bed.state.clock.tick + graceOf(bed) + whole + 1;
    bag.rallyHit = 1;
    const seen = play(bed, e, graceOf(bed) + whole);
    const tell = seen.find((s) => s.beat.beat === 'tell')!;
    const strike = seen.find((s) => s.beat.beat === 'strike')!;
    const raised = bed.data.word('rally_strike_class');
    expect(raised).not.toBe(def.class);
    expect(tell.beat.class).toBe(def.class);
    expect(strike.hazards[0]!.class).toBe(raised);
    expect(strike.beat.class).toBe(raised);
  });

  it('an elite\'s Crossing Pair, which lays its lane in the tell: the tell names the lane and the tick it goes live, once for each cut', () => {
    const bed = makeBed();
    const rider = bed.state.rider.pos;
    const e = toItsSide(bed, bed.put(bodyId(bed.data, 'LA1', 'Gargoyle Hound'), 'elite', { x: rider.x + nearOf(cardOf('Cut-in')), y: rider.y }));
    expect(handOf(e)).toBeUndefined();
    const def = bodyDef(bed.data, e.body, e.form).cards[0]!;
    expect(def.pair).toBe(true);
    const cut = bed.ctx.ticks(def.tellS) + bed.ctx.ticks(def.strikeS) + bed.ctx.ticks(def.recoveryS);
    const seen = play(bed, e, graceOf(bed) + cut + cut + 1);
    const tells = seen.filter((s) => s.beat.beat === 'tell');
    expect(tells.length).toBeGreaterThanOrEqual(1);
    for (const t of tells) {
      const lane = t.hazards.find((h) => h.id === t.beat.hazard);
      expect(lane).toBeDefined();
      expect(lane!.phase).toBe('tell');
      expect(t.beat.liveAt).toBe(lane!.liveAt);
      expect(t.beat.class).toBe(lane!.class);
      // A tell is sent from where the body stands, also when its lane is already laid.
      expect(t.beat.pos).toEqual(t.at);
      // H6: the lane carries the tick its tell began.
      expect(lane!.tellAt).toBe(t.tick);
    }
    // No stage is sent twice running, and each strike follows a tell.
    seen.forEach((s, i) => {
      if (i > 0) expect(s.beat.beat).not.toBe(seen[i - 1]!.beat.beat);
      if (s.beat.beat === 'strike') expect(seen[i - 1]!.beat.beat).toBe('tell');
    });
    expect(seen.filter((s) => s.beat.beat === 'strike').length).toBe(tells.length);
  });
});

describe('attackBeat of a hand\'s card', () => {
  it('a Skirmisher\'s Single Bolt: the three beats, with the card\'s class and the tick its tell ends', () => {
    const bed = makeBed();
    const heading = 'Single Bolt, Skirmisher';
    const rider = bed.state.rider.pos;
    const e = bed.put(bodyId(bed.data, 'LA1', 'Brigand Crossbowman'), 'regular', { x: rider.x + (num(heading, 'rangeFrom_L') + num(heading, 'range_L')) / 2, y: rider.y });
    e.slowMult = 0;
    const whole = bed.ctx.ticks(num(heading, 'tell_s')) + bed.ctx.ticks(num(heading, 'strike_s')) + bed.ctx.ticks(num(heading, 'recovery_s'));
    const seen = play(bed, e, graceOf(bed) + whole + 1);
    expect(seen.map((s) => s.beat.beat)).toEqual(['tell', 'strike', 'recovery']);
    const cls: DamageClass | 'none' = classOrNone(heading);
    expect(cls).not.toBe('none');
    for (const s of seen) {
      expect(s.beat.attack).toBe(nameOf(heading));
      expect(s.beat.body).toBe(e.body);
      expect(s.act!.since).toBe(s.tick);
      expect(STAGE[s.act!.state]).toBe(s.beat.beat);
    }
    expect(seen[0]!.beat.liveAt).toBe(seen[0]!.tick + bed.ctx.ticks(num(heading, 'tell_s')));
    expect(seen[0]!.beat.liveAt).toBe(seen[0]!.act!.until);
    expect(seen[1]!.tick).toBe(seen[0]!.beat.liveAt);
    for (const s of seen) expect(s.beat.class).toBe(s.beat.hazard < 0 ? cls : s.hazards.find((h) => h.id === s.beat.hazard)!.class);
  });
});

describe('a ride of the first level', () => {
  it('one attackBeat for every stage a body\'s act begins and no other; every tell\'s hazard carries its tick; every body faces a way', () => {
    const bed = makeRide({ seed: RIDE_SEED });
    const level = bed.sim.data.level(bed.state.meta.start.level);
    const wrong: string[] = [];
    const seenAt = new Map<number, number>();
    let beats = 0;
    let begun = 0;
    let stamped = 0;
    let faced = 0;
    const each = (state: State, events: SimEvent[]): void => {
      const tick = state.clock.tick;
      const sent = events.filter((ev): ev is Beat => ev.type === 'attackBeat');
      beats += sent.length;
      for (const e of mine(state)) {
        if (e.facing === undefined) wrong.push(`tick ${tick}: body ${e.id} faces no way`);
        else {
          faced += 1;
          const len = Math.sqrt(e.facing.x * e.facing.x + e.facing.y * e.facing.y);
          if (Math.abs(len - 1) > Number.EPSILON * 4) wrong.push(`tick ${tick}: body ${e.id} faces ${len} long`);
          // In a tell the body faces along its locked bearing (E4, "locked at its tell").
          if (e.act?.state === 'tell' && (e.facing.x !== e.act.dir.x || e.facing.y !== e.act.dir.y)) wrong.push(`tick ${tick}: body ${e.id} faces off its tell`);
        }
        if (e.act?.since !== tick) continue;
        begun += 1;
        const own = sent.filter((ev) => ev.id === e.id);
        if (own.length !== 1 || own[0]!.beat !== STAGE[e.act.state] || own[0]!.attack !== nameOf(e.act.card)) wrong.push(`tick ${tick}: body ${e.id} began ${e.act.state} of ${e.act.card}, sent ${own.map((o) => o.beat).join(' ')}`);
      }
      for (const h of state.hazards) {
        if (h.owner !== 'enemies') continue;
        if (!seenAt.has(h.id)) seenAt.set(h.id, h.phase === 'tell' ? tick : -1);
        const first = seenAt.get(h.id)!;
        if (first < 0) continue;
        stamped += 1;
        if (h.tellAt !== first) wrong.push(`tick ${tick}: hazard ${h.id} ${h.attack} tellAt ${h.tellAt}, first seen in its tell ${first}`);
      }
    };
    // To the first elite's time: the regulars of the level alone are on the field, none of the second hand.
    bed.toWave(level.eliteTimesS[0]!, each);
    expect(wrong.slice(0, 5)).toEqual([]);
    expect(begun).toBeGreaterThan(0);
    // A body that began a stage and left the field on the same tick sent its beat too: never fewer beats than begins.
    expect(beats).toBeGreaterThanOrEqual(begun);
    expect(faced).toBeGreaterThan(0);
    expect(stamped).toBeGreaterThanOrEqual(0);
  });
});

describe('Enemy.facing', () => {
  it('a body that stands and aims faces the rider, a unit vector, and its tell\'s locked bearing while it tells', () => {
    const bed = makeBed();
    const heading = 'Single Bolt, Skirmisher';
    const rider = bed.state.rider.pos;
    const d = (num(heading, 'rangeFrom_L') + num(heading, 'range_L')) / 2;
    const e = bed.put(bodyId(bed.data, 'LA1', 'Brigand Crossbowman'), 'regular', { x: rider.x, y: rider.y + d });
    e.slowMult = 0;
    let told = 0;
    bed.step(graceOf(bed) + bed.ctx.ticks(num(heading, 'tell_s')), () => {
      expect(e.facing).toBeDefined();
      // It stands straight below the rider on the state's ground: it faces up it, whatever its speed says.
      expect(e.facing!.x).toBeCloseTo(0);
      expect(e.facing!.y).toBeCloseTo(-1);
      if (e.act?.state === 'tell') {
        told += 1;
        expect(e.facing).toEqual(e.act.dir);
      }
    });
    expect(told).toBeGreaterThan(0);
  });
});

describe('enemyBeat: a body\'s own moments that are no attack', () => {
  function moments(bed: Bed, from = 0): Moment[] {
    return bed.events.slice(from).filter((ev): ev is Moment => ev.type === 'enemyBeat');
  }

  it('a Burrower: dig on the tick its dig begins, under on the first tick it is under the soil, surface on the first it is not', () => {
    const bed = makeBed();
    const ERUPT = 'Erupt, Burrower';
    const rider = bed.state.rider.pos;
    const e = bed.put(bodyId(bed.data, 'LA2', 'Root Creeper'), 'regular', { x: rider.x + (num(ERUPT, 'digFrom_L') + num(ERUPT, 'digTo_L')) / 2, y: rider.y });
    const travel = bed.ctx.ticks(settingNumber('burrower_soil_travel_s'));
    const log: { beat: string; tick: number; under: boolean; was: boolean }[] = [];
    let read = bed.events.length;
    let was = false;
    bed.step(graceOf(bed) + bed.ctx.ticks(num(ERUPT, 'dig_s')) + travel + travel + bed.ctx.ticks(num(ERUPT, 'tell_s')) + bed.ctx.ticks(num(ERUPT, 'strike_s')), () => {
      for (const m of moments(bed, read)) {
        expect(m.id).toBe(e.id);
        expect(m.body).toBe(e.body);
        log.push({ beat: m.beat, tick: bed.state.clock.tick, under: underground(e), was });
      }
      read = bed.events.length;
      was = underground(e);
    });
    expect(log.map((l) => l.beat).slice(0, 3)).toEqual(['dig', 'under', 'surface']);
    const [dig, under, surface] = log as [typeof log[0], typeof log[0], typeof log[0]];
    expect(dig.under).toBe(false);
    expect(under.under).toBe(true);
    expect(under.was).toBe(false);
    expect(under.tick).toBe(dig.tick + bed.ctx.ticks(num(ERUPT, 'dig_s')));
    expect(surface.under).toBe(false);
    expect(surface.was).toBe(true);
    // Each once in one dig.
    expect(log.filter((l) => l.tick <= surface.tick).length).toBe(3);
  });

  it('a Splitter: split once, on the tick its brood\'s circles are laid', () => {
    const bed = makeBed();
    const split = 'Split, Splitter on death';
    const rider = bed.state.rider.pos;
    const e = bed.put(bodyId(bed.data, 'LA4', 'Sand Wraith'), 'regular', { x: rider.x + 1, y: rider.y });
    bed.step();
    expect(moments(bed)).toEqual([]);
    enemies.kill(bed.state, bed.ctx, e.id, null);
    let laid = -1;
    let sentOn = -1;
    let read = bed.events.length;
    bed.step(bed.ctx.ticks(num(split, 'rise_s')) + bed.ctx.ticks(num(split, 'tell_s')) + 2, () => {
      if (laid < 0 && bed.state.hazards.some((h) => h.ownerId === e.id)) laid = bed.state.clock.tick;
      if (sentOn < 0 && moments(bed, read).length > 0) sentOn = bed.state.clock.tick;
      read = bed.events.length;
    });
    const all = moments(bed);
    expect(all.map((m) => [m.id, m.body, m.beat])).toEqual([[e.id, e.body, 'split']]);
    expect(laid).toBeGreaterThan(0);
    expect(sentOn).toBe(laid);
  });

  it('a Summoner: summon once a cast, on the tick the bodies it called arrive', () => {
    const bed = makeBed();
    const heading = 'Raise, Summoner';
    const rider = bed.state.rider.pos;
    const e = bed.put(bodyId(bed.data, 'LA2', 'Coven Hexer'), 'regular', { x: rider.x + (num(heading, 'rangeFrom_L') + num(heading, 'range_L')) / 2, y: rider.y });
    e.slowMult = 0;
    let born = -1;
    let sentOn = -1;
    let read = bed.events.length;
    bed.step(graceOf(bed) + bed.ctx.ticks(num(heading, 'tell_s') + num(heading, 'strike_s')) + 1, () => {
      if (born < 0 && bed.state.enemies.some((o) => o.parent === e.id)) born = bed.state.clock.tick;
      if (sentOn < 0 && moments(bed, read).length > 0) sentOn = bed.state.clock.tick;
      read = bed.events.length;
    });
    expect(moments(bed).map((m) => [m.id, m.body, m.beat])).toEqual([[e.id, e.body, 'summon']]);
    expect(born).toBeGreaterThan(0);
    expect(sentOn).toBe(born);
  });

  // BUILD-53, point 10 (the lead's mail of Dec 4, 2026, 8:47 AM MT): "where there is no room the cast is
  // skipped"; "the count told is the count born". So a cast that bears no body is no more: with the cap full
  // none begins, and one that began bears what it told though the cap falls in its tell.
  it('a Summoner with no room at the cap casts none: no summon', () => {
    const bed = makeBed();
    const heading = 'Raise, Summoner';
    const rider = bed.state.rider.pos;
    const e = bed.put(bodyId(bed.data, 'LA2', 'Coven Hexer'), 'regular', { x: rider.x + (num(heading, 'rangeFrom_L') + num(heading, 'range_L')) / 2, y: rider.y });
    e.slowMult = 0;
    const full = bed.state.enemies.filter((o) => o.owner === 'enemies' && !o.gone).length;
    bed.state.meta.capRow = { ...bed.state.meta.capRow, ordinary: full, event: full };
    let told = false;
    bed.step(graceOf(bed) + bed.ctx.ticks(num(heading, 'tell_s') + num(heading, 'strike_s')) + 1, () => {
      told ||= e.act?.state === 'tell';
    });
    expect(told).toBe(false);
    expect(bed.state.enemies.some((o) => o.parent === e.id)).toBe(false);
    expect(moments(bed)).toEqual([]);
  });

  it('a Summoner whose cast began: the cap falls to the bodies that stand in its tell, and it bears what it told and says summon once', () => {
    const bed = makeBed();
    const heading = 'Raise, Summoner';
    const rider = bed.state.rider.pos;
    const e = bed.put(bodyId(bed.data, 'LA2', 'Coven Hexer'), 'regular', { x: rider.x + (num(heading, 'rangeFrom_L') + num(heading, 'range_L')) / 2, y: rider.y });
    e.slowMult = 0;
    let told = 0;
    bed.step(graceOf(bed) + bed.ctx.ticks(num(heading, 'tell_s') + num(heading, 'strike_s')) + 1, () => {
      if (told > 0 || e.act?.state !== 'tell') return;
      told = bed.state.hazards.filter((h) => h.ownerId === e.id && h.phase === 'tell').length;
      const full = bed.state.enemies.filter((o) => o.owner === 'enemies' && !o.gone).length;
      bed.state.meta.capRow = { ...bed.state.meta.capRow, ordinary: full, event: full };
    });
    expect(told).toBeGreaterThan(0);
    expect(bed.state.enemies.filter((o) => o.parent === e.id).length).toBe(told);
    expect(moments(bed).map((m) => [m.id, m.body, m.beat])).toEqual([[e.id, e.body, 'summon']]);
  });

  it('a Plunderer: escape once, on the tick it leaves the field off the camera with its clock over, and none while it runs', () => {
    const bed = makeBed();
    const rider = bed.state.rider.pos;
    const e = bed.put(bodyId(bed.data, 'LA1', 'Camp Looter'), 'regular', { x: rider.x + bed.state.view.w / 4, y: rider.y });
    const clock = bed.ctx.ticks(settingNumber('gold_runner_escape_s'));
    bed.step(clock);
    expect(moments(bed)).toEqual([]);
    expect(e.gone).toBe(false);
    let left = -1;
    let read = bed.events.length;
    let sentOn = -1;
    for (let i = 0; i < clock + clock && left < 0; i++) {
      bed.step();
      if (moments(bed, read).length > 0 && sentOn < 0) sentOn = bed.state.clock.tick;
      read = bed.events.length;
      if (!bed.state.enemies.includes(e) || e.gone) left = bed.state.clock.tick;
    }
    expect(left).toBeGreaterThan(0);
    expect(moments(bed).map((m) => [m.id, m.body, m.beat])).toEqual([[e.id, e.body, 'escape']]);
    expect(sentOn).toBe(left);
  });
});
