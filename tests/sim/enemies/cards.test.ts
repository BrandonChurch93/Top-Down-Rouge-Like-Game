// The map's 3.8, S4, first row: each attack card's tell, strike and recovery last the card's times in ticks,
// and no tell starts inside arrival_grace_s of coming on screen (ENEMIES-behaviours.md l.78, l.90, l.127,
// l.139; BALANCE-feel.md l.399). The cards here are the module's own (a Swarmer's, a Pack Flanker's, in
// their regular and elite forms); a named elite's are the second hand's (tests/sim/enemies/elites/, and
// wiring.test.ts for a hand's body in the real module).
// A regular's card lays no ground mark (l.81, l.130: "No ground mark for a regular"): its hazard is first on
// the field live, on the strike's first tick. An elite's lays its mark for the whole tell (l.93, l.142).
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
  /** The tick on which the hazard was first on the field, and whether it was in its tell then (a ground mark). */
  made: number;
  marked: boolean;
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
      if (!seen.has(h.id)) seen.set(h.id, { attack: h.attack, made: tick, marked: h.phase === 'tell', live: -1, over: -1, liveAt: h.liveAt, endAt: h.endAt });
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

/** The tick a card's tell began: the tick its mark was laid, or its tell's length before its unmarked strike. */
function startOf(bed: Bed, s: Seen): number {
  return s.marked ? s.made : s.made - bed.ctx.ticks(first(cardOf(s.attack), 'Tell', 's'));
}

/** True for a card whose Tell says it lays no ground mark (the plan's own words, as bodies.ts reads them). */
const unmarked = (attack: string): boolean => cardOf(attack).fields['Tell']!.raw.startsWith('No ground mark');

describe('the attack cards as machines', () => {
  const probe = makeBed();
  const all = bodiesOf(probe);
  const bodies = all.filter((b) => b.form !== 'namedElite');

  it('the first Ride holds the two taught regulars, their elite forms and the named elite', () => {
    expect(bodies.filter((b) => b.form === 'regular').length).toBeGreaterThan(1);
    expect(bodies.some((b) => b.form === 'elite')).toBe(true);
    expect(all.some((b) => b.form === 'namedElite')).toBe(true);
  });

  it.each(bodies)('$name: every hazard of its cards holds the tell, the strike and the recovery of its card, in ticks', ({ body, form }) => {
    // A first watch finds the body's attacks; the watch proper checks each.
    const bed = makeBed();
    const ticks = (s: number): number => bed.ctx.ticks(s);
    const rider = bed.state.rider.pos;
    // Set down where the farthest-reaching regular card holds; a body of a shorter card walks in.
    const e = bed.put(body, form, { x: rider.x + nearOf(cardOf('Cut-in')), y: rider.y });
    const seen: Seen[] = [];
    // After each cut the rider is set where the card's "When" holds again, so that a card of two cuts plays both.
    const place = (all: Seen[]): void => {
      const last = all[all.length - 1];
      if (!last || last.over < 0) return;
      const near = nearOf(cardOf(last.attack));
      bed.state.rider.pos = { x: e.pos.x - near, y: e.pos.y };
    };
    const run = watch(bed, e, longEnough(['Hook', 'Cut-in']), place);
    seen.push(...run.seen);
    expect(seen.length).toBeGreaterThan(0);

    for (const s of seen) {
      const card = cardOf(s.attack);
      const tell = ticks(first(card, 'Tell', 's'));
      const strike = ticks(first(card, 'Strike', 's'));
      const recovery = ticks(first(card, 'Recovery', 's'));
      // A regular's card lays no mark, an elite's lays one: as the card's Tell says.
      expect(s.marked, `${s.attack}: a ground mark`).toBe(!unmarked(s.attack));
      const start = startOf(bed, s);
      // The tell lasts the card's tell: the hazard is live that many ticks after the tell began.
      expect(s.liveAt - start, `${s.attack}: tell`).toBe(tell);
      // A mark laid so late that its live tick lies past the watch's end has no live tick to read (O969: a body
      // that stops at touch stays on the field and plays its card to the watch's last tick).
      if (start + tell <= bed.state.clock.tick) expect(s.live, `${s.attack}: first live tick`).toBe(start + tell);
      // The strike lasts the card's strike.
      expect(s.endAt - s.liveAt, `${s.attack}: strike`).toBe(strike);
      if (s.over >= 0) expect(s.over, `${s.attack}: first tick past the strike`).toBe(start + tell + strike);
      // The recovery lasts the card's recovery: the body is attacking through all three and starts nothing new.
      const end = start + tell + strike + recovery;
      if (end > bed.state.clock.tick) continue;
      for (let t = start; t < end; t++) expect(run.busy.has(t), `${s.attack}: attacking at tick ${t}`).toBe(true);
      // The tick before its tell the body was free (a second cut's tell begins as the first recovery ends).
      for (const other of seen) if (other !== s && other.made > s.made) expect(startOf(bed, other), `${s.attack}: the next tell`).toBeGreaterThanOrEqual(end);
      // A card of two cuts (its Tell opens with "Two") starts its second tell on the tick the first recovery ends.
      const pair = /^Two\b/.test(card.fields['Tell']!.raw);
      const next = seen.filter((o) => o.made > s.made).sort((a, b) => a.made - b.made)[0];
      const nth = seen.filter((o) => o.attack === s.attack && o.made <= s.made).length;
      if (pair && nth % 2 === 1) {
        if (next) expect(startOf(bed, next), `${s.attack}: the second cut`).toBe(end);
        else expect(run.busy.has(end), `${s.attack}: the second cut`).toBe(true);
      } else {
        // Else the body is free on that tick and the card waits out its cooldown.
        expect(run.busy.has(end), `${s.attack}: free at tick ${end}`).toBe(false);
        const again = seen.find((o) => o.attack === s.attack && o.made > s.made);
        if (again) expect(startOf(bed, again) - end, `${s.attack}: cooldown`).toBeGreaterThanOrEqual(ticks(first(card, 'When', 's')));
      }
    }
    // A lane's strike carries the body the lane's length; a cone's strike leaves it standing.
    expect(seen.every((s) => isLane(cardOf(s.attack)) === isLane(cardOf(seen[0]!.attack)))).toBe(true);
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
    for (const s of run.seen) expect(startOf(bed, s)).toBeGreaterThanOrEqual(off.onScreenTick + grace);
    for (const [tick, touch] of run.contact) if (tick < off.onScreenTick + grace) expect(touch, `tick ${tick}`).toBe(false);
    expect(run.contact.get(off.onScreenTick + grace)).toBe(true);
  });

  it('a body set down in range of its card tells on the very tick its grace ends', () => {
    const bed = makeBed();
    const b = bodies.find((x) => x.form === 'regular' && !isLane(cardOf('Hook')))!;
    const rider = bed.state.rider.pos;
    const e = bed.put(b.body, 'regular', { x: rider.x + nearOf(cardOf('Hook')), y: rider.y });
    const run = watch(bed, e, settingNumber('arrival_grace_s') + first(cardOf('Hook'), 'Tell', 's'));
    expect(Math.min(...run.busy)).toBe(e.onScreenTick + bed.ctx.ticks(settingNumber('arrival_grace_s')));
  });
});

describe('the cards as the machine reads them', () => {
  const probe = makeBed();
  const data = probe.data;
  const all = bodiesOf(probe);
  const bodies = all.filter((b) => b.form !== 'namedElite');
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
        const word = enemyAttack(heading!).strikeClass;
        if (word !== null) expect(card.class).toBe(word);
        expect(def.guardHalf).toBe(0);
      }
    }
    // A named elite holds no card of the module's: his are the second hand's. His guard is read from them.
    const named = all.filter((b) => b.form === 'namedElite').map((b) => bodyDef(data, b.body, b.form));
    expect(named.length).toBeGreaterThan(0);
    const his = (name: string) => views.enemyAttacks.order.filter((h) => h.endsWith(`, ${name}`));
    for (const def of named) {
      expect(def.cards).toEqual([]);
      const arc = his(def.name).find((h) => enemyAttackHas(h, 'GuardArc_deg'));
      expect(arc, def.name).toBeDefined();
      expect(def.guardHalf).toBeCloseTo(radians(enemyAttackNumber(arc!, 'GuardArc_deg')) / 2);
    }
    // Every card the data names is some body's of the module, or a named elite's.
    expect([...read, ...named.flatMap((def) => his(def.name))].sort()).toEqual([...views.enemyAttacks.order].sort());
  });
});

// The travel of a strike (the keeper's row O4196). The line of l.138 above compares a body's card with itself: a body
// of the first Ride holds one card a form. What its comment says is asked here of the body's own place:
// ENEMIES-behaviours.md l.84, the Hook: "Feet do not lunge"; l.95, the Raking Pair: "Each cut is a stationary" cone;
// l.133, the Cut-in: its lane's length; l.144, the Crossing Pair: "Each cut advances" that length in its strike.
describe('the travel of a strike', () => {
  const bodies = bodiesOf(makeBed()).filter((b) => b.form !== 'namedElite');

  it.each(bodies)("$name: a lane's strike carries the body the lane's length, a cone's strike leaves it standing", ({ body, form }) => {
    const bed = makeBed();
    const rider = bed.state.rider.pos;
    // The stage of the first case: set down where the farthest-reaching regular card holds; after each cut the
    // rider is set where the card's "When" holds again.
    const e = bed.put(body, form, { x: rider.x + nearOf(cardOf('Cut-in')), y: rider.y });
    // Where the body stood at the end of each tick of the watch.
    const stood = new Map<number, { x: number; y: number }>();
    const note = (all: Seen[]): void => {
      stood.set(bed.state.clock.tick, { x: e.pos.x, y: e.pos.y });
      const last = all[all.length - 1];
      if (!last || last.over < 0) return;
      bed.state.rider.pos = { x: e.pos.x - nearOf(cardOf(last.attack)), y: e.pos.y };
    };
    const run = watch(bed, e, longEnough(['Hook', 'Cut-in']), note);
    // The strikes whose whole travel the watch saw: over inside it, the tick before the first step noted.
    const whole = run.seen.filter((s) => s.over >= 0 && stood.has(s.liveAt - 1) && stood.has(s.endAt - 1));
    expect(whole.length).toBeGreaterThan(0);
    for (const s of whole) {
      const card = cardOf(s.attack);
      // A strike's first step is made on the tick it is live, its last on the tick before its end.
      const from = stood.get(s.liveAt - 1)!;
      const to = stood.get(s.endAt - 1)!;
      const went = Math.hypot(to.x - from.x, to.y - from.y);
      if (isLane(card)) expect(went, `${s.attack}: the lane's length`).toBeCloseTo(first(card, 'Strike', 'L'));
      else expect(went, `${s.attack}: standing`).toBe(0);
    }
  });
});
