// The map's 3.8, S4, first row: each attack card's tell, strike and recovery last the card's times in ticks,
// and no tell starts inside arrival_grace_s of coming on screen (ENEMIES-behaviours.md l.78, l.90, l.127,
// l.139; ENEMIES-elites.md l.32 to l.44; BALANCE-feel.md l.399).
import { describe, expect, it } from 'vitest';
import { enemyAttack, enemyAttackHas, enemyAttackNumber, settingNumber, views } from '../../../src/data/index';
import type { EnemyAttackMeasure } from '../../../src/data/index';
import type { Enemy } from '../../../src/sim/contract/index';
import { bodyDef } from '../../../src/sim/enemies/index';
import { attacking, bodiesOf, cardOf, first, hazardsOf, isLane, makeBed, nearOf } from './driver';
import type { Bed } from './driver';

/** Degrees in half a turn: a unit of angle, not a number of the game. */
const HALF_TURN_DEG = 180;

interface Seen {
  attack: string;
  /** The tick on which the hazard was first on the field, in its tell. */
  made: number;
  /** The first tick on which it was live, and the first on which it was live no more. */
  live: number;
  over: number;
  liveAt: number;
  endAt: number;
}

/** Run one body beside the rider and note every hazard it makes and every tick on which it is attacking. */
function watch(bed: Bed, e: Enemy, seconds: number, each?: (seen: Seen[]) => void): { seen: Seen[]; busy: Set<number>; contact: Map<number, boolean> } {
  const seen = new Map<number, Seen>();
  const busy = new Set<number>();
  const contact = new Map<number, boolean>();
  bed.step(bed.ctx.ticks(seconds), () => {
    const tick = bed.state.clock.tick;
    if (attacking(e)) busy.add(tick);
    contact.set(tick, e.contact);
    const here = hazardsOf(bed, e);
    for (const h of here) {
      if (!seen.has(h.id)) {
        expect(h.phase).toBe('tell');
        seen.set(h.id, { attack: h.attack, made: tick, live: -1, over: -1, liveAt: h.liveAt, endAt: h.endAt });
      }
      const s = seen.get(h.id)!;
      if (h.phase === 'live' && s.live < 0) s.live = tick;
    }
    for (const [id, s] of seen) if (s.over < 0 && !here.some((h) => h.id === id && h.phase !== 'spent')) s.over = tick;
    each?.([...seen.values()]);
  });
  return { seen: [...seen.values()], busy, contact };
}

/** The cards a body holds, by the attacks it made in a long watch. */
function longEnough(attacks: string[]): number {
  let s = settingNumber('arrival_grace_s');
  for (const a of attacks) {
    const card = cardOf(a);
    // Two rounds of the card: its cooldown and twice its three parts (a card of two cuts plays them twice).
    s += 2 * (first(card, 'When', 's') + 2 * (first(card, 'Tell', 's') + first(card, 'Strike', 's') + first(card, 'Recovery', 's')));
  }
  return s;
}

describe('the attack cards as machines', () => {
  const probe = makeBed();
  const bodies = bodiesOf(probe);

  it('the first Ride holds the two taught regulars, their elite forms and the named elite', () => {
    expect(bodies.filter((b) => b.form === 'regular').length).toBeGreaterThan(1);
    expect(bodies.some((b) => b.form === 'elite')).toBe(true);
    expect(bodies.some((b) => b.form === 'namedElite')).toBe(true);
  });

  it.each(bodies)('$name: every hazard of its cards holds the tell, the strike and the recovery of its card, in ticks', ({ body, form }) => {
    // A first watch finds the body's attacks; the watch proper checks each.
    const bed = makeBed();
    const ticks = (s: number): number => bed.ctx.ticks(s);
    const rider = bed.state.rider.pos;
    // Set down where the farthest-reaching regular card holds; a body of a shorter card walks in.
    const e = bed.put(body, form, { x: rider.x + nearOf(cardOf('Cut-in')), y: rider.y });
    // A walking regular beside a named elite, for a card that asks for one (the Rally).
    const walker = bodies.find((b) => b.form === 'regular')!;
    if (form === 'namedElite') bed.put(walker.body, 'regular', { x: e.pos.x, y: e.pos.y + first(cardOf('Shield-Wall Rally'), 'When', 'L') / 2 });
    const seen: Seen[] = [];
    // After each cut the rider is set where the card's "When" holds again, so that a card of two cuts plays both.
    const place = (all: Seen[]): void => {
      const last = all[all.length - 1];
      if (!last || last.over < 0) return;
      const near = nearOf(cardOf(last.attack));
      bed.state.rider.pos = { x: e.pos.x - near, y: e.pos.y };
    };
    const run = watch(bed, e, longEnough(['Hook', 'Cut-in', 'Heavy Cleave', 'Shield-Wall Rally']), place);
    seen.push(...run.seen);
    expect(seen.length).toBeGreaterThan(0);

    for (const s of seen) {
      const card = cardOf(s.attack);
      const tell = ticks(first(card, 'Tell', 's'));
      const strike = ticks(first(card, 'Strike', 's'));
      const recovery = ticks(first(card, 'Recovery', 's'));
      // The tell lasts the card's tell: the hazard is live that many ticks after it was made.
      expect(s.liveAt - s.made, `${s.attack}: tell`).toBe(tell);
      expect(s.live, `${s.attack}: first live tick`).toBe(s.made + tell);
      // The strike lasts the card's strike.
      expect(s.endAt - s.liveAt, `${s.attack}: strike`).toBe(strike);
      if (s.over >= 0) expect(s.over, `${s.attack}: first tick past the strike`).toBe(s.made + tell + strike);
      // The recovery lasts the card's recovery: the body is attacking through all three and starts nothing new.
      const end = s.made + tell + strike + recovery;
      if (end > bed.state.clock.tick) continue;
      for (let t = s.made; t < end; t++) expect(run.busy.has(t), `${s.attack}: attacking at tick ${t}`).toBe(true);
      for (const other of seen) if (other !== s && other.made > s.made) expect(other.made, `${s.attack}: the next tell`).toBeGreaterThanOrEqual(end);
      // A card of two cuts (its Tell opens with "Two") starts its second tell on the tick the first recovery ends.
      const pair = /^Two\b/.test(card.fields['Tell']!.raw);
      const next = seen.filter((o) => o.made > s.made).sort((a, b) => a.made - b.made)[0];
      const nth = seen.filter((o) => o.attack === s.attack && o.made <= s.made).length;
      if (pair && nth % 2 === 1) expect(next?.made, `${s.attack}: the second cut`).toBe(end);
      else {
        // Else the body is free on that tick and the card waits out its cooldown.
        // (The named elite holds a second card with no hazard, which may start on that very tick.)
        if (form !== 'namedElite') expect(run.busy.has(end), `${s.attack}: free at tick ${end}`).toBe(false);
        const again = seen.find((o) => o.attack === s.attack && o.made > s.made);
        if (again) expect(again.made - end, `${s.attack}: cooldown`).toBeGreaterThanOrEqual(ticks(first(card, 'When', 's')));
      }
    }
    // A lane's strike carries the body the lane's length; a cone's strike leaves it standing.
    expect(seen.every((s) => isLane(cardOf(s.attack)) === isLane(cardOf(seen[0]!.attack)) || form === 'namedElite')).toBe(true);
  });

  it('the named elite plays a card with no hazard (the Rally) for its tell, strike and recovery', () => {
    const bed = makeBed();
    const named = bodies.find((b) => b.form === 'namedElite')!;
    const walker = bodies.find((b) => b.form === 'regular')!;
    const rider = bed.state.rider.pos;
    const rally = cardOf('Shield-Wall Rally');
    // Out of the reach of his damaging card, a walking regular inside the Rally's radius.
    const e = bed.put(named.body, 'namedElite', { x: rider.x + first(cardOf('Heavy Cleave'), 'When', 'L') + first(rally, 'When', 'L'), y: rider.y });
    e.slowMult = 0;
    const w = bed.put(walker.body, 'regular', { x: e.pos.x + first(rally, 'When', 'L') / 2, y: e.pos.y });
    w.slowMult = 0;
    const run = watch(bed, e, settingNumber('arrival_grace_s') + first(rally, 'When', 's'));
    const sorted = [...run.busy].sort((a, b) => a - b);
    const start = sorted[0]!;
    const whole = bed.ctx.ticks(first(rally, 'Tell', 's')) + bed.ctx.ticks(first(rally, 'Strike', 's')) + bed.ctx.ticks(first(rally, 'Recovery', 's'));
    expect(start).toBe(e.onScreenTick + bed.ctx.ticks(settingNumber('arrival_grace_s')));
    for (let t = start; t < start + whole; t++) expect(run.busy.has(t)).toBe(true);
    expect(run.busy.has(start + whole)).toBe(false);
    expect(run.seen.length).toBe(0);
  });

  it.each(bodies)('$name: no tell starts, and its touch does not count, inside arrival_grace_s of coming on screen', ({ body, form }) => {
    const bed = makeBed();
    const grace = bed.ctx.ticks(settingNumber('arrival_grace_s'));
    const rider = bed.state.rider.pos;
    // Off screen first: the grace counts from the first tick on which some of the body is inside the view.
    const off = bed.put(body, form, { x: rider.x + bed.state.view.w / 2 + settingNumber('spawn_ring_margin_L') + settingNumber('spawn_ring_margin_L'), y: rider.y });
    const run = watch(bed, off, settingNumber('despawn_far_delay_s'));
    expect(off.onScreenTick).toBeGreaterThan(0);
    const firstBusy = Math.min(...run.busy, Infinity);
    expect(firstBusy).toBeGreaterThanOrEqual(off.onScreenTick + grace);
    for (const s of run.seen) expect(s.made).toBeGreaterThanOrEqual(off.onScreenTick + grace);
    for (const [tick, touch] of run.contact) if (tick < off.onScreenTick + grace) expect(touch, `tick ${tick}`).toBe(false);
    expect(run.contact.get(off.onScreenTick + grace)).toBe(true);
  });

  it('a body set down in range of its card tells on the very tick its grace ends', () => {
    const bed = makeBed();
    const b = bodies.find((x) => x.form === 'regular' && !isLane(cardOf('Hook')))!;
    const rider = bed.state.rider.pos;
    const e = bed.put(b.body, 'regular', { x: rider.x + nearOf(cardOf('Hook')), y: rider.y });
    const run = watch(bed, e, settingNumber('arrival_grace_s') + first(cardOf('Hook'), 'Tell', 's'));
    expect(run.seen[0]?.made).toBe(e.onScreenTick + bed.ctx.ticks(settingNumber('arrival_grace_s')));
  });
});

describe('the cards as the machine reads them', () => {
  const probe = makeBed();
  const data = probe.data;
  const bodies = bodiesOf(probe);
  /** Degrees to radians: a half turn is Math.PI, and a whole turn the degrees the unit names. */
  const radians = (deg: number): number => (deg / HALF_TURN_DEG) * Math.PI;

  it('every card of the first land is read by the names of the data (enemyAttackNumber), none by place', () => {
    const read = new Set<string>();
    for (const b of bodies) {
      const def = bodyDef(data, b.body, b.form);
      for (const card of def.cards) {
        const heading = views.enemyAttacks.order.find((h) => h.startsWith(`${card.name},`));
        expect(heading, card.name).toBeDefined();
        read.add(heading!);
        const n = (name: EnemyAttackMeasure): number => enemyAttackNumber(heading!, name);
        expect(card.rangeL).toBe(n('range_L'));
        expect(card.cooldownS).toBe(n('cooldown_s'));
        expect(card.tellS).toBe(n('tell_s'));
        expect(card.strikeS).toBe(n('strike_s'));
        expect(card.recoveryS).toBe(n('recovery_s'));
        expect(card.reachL).toBe(n('reach_L'));
        expect(card.pair).toBe(n('cuts') > 1);
        expect(card.minL).toBe(enemyAttackHas(heading!, 'rangeFrom_L') ? n('rangeFrom_L') : 0);
        if (enemyAttackHas(heading!, 'cone_deg')) {
          expect(card.kind).toBe('cone');
          expect(card.halfAngle).toBeCloseTo(radians(n('cone_deg')) / 2);
        }
        if (enemyAttackHas(heading!, 'laneWidth_L')) {
          expect(card.kind).toBe('lane');
          expect(card.widthL).toBe(n('laneWidth_L'));
        }
        if (enemyAttackHas(heading!, 'secondFanTurn_deg')) expect(card.turn).toBeCloseTo(radians(n('secondFanTurn_deg')));
        if (enemyAttackHas(heading!, 'CaptainRallyDuration_s')) {
          expect(card.kind).toBe('rally');
          expect(card.rallyS).toBe(n('CaptainRallyDuration_s'));
        }
        const word = enemyAttack(heading!).strikeClass;
        if (word !== null) expect(card.class).toBe(word);
        if (enemyAttackHas(heading!, 'GuardArc_deg')) expect(def.guardHalf).toBeCloseTo(radians(n('GuardArc_deg')) / 2);
        else expect(def.guardHalf).toBe(0);
      }
    }
    // Every card the data names is some body's.
    expect([...read].sort()).toEqual([...views.enemyAttacks.order].sort());
  });
});
