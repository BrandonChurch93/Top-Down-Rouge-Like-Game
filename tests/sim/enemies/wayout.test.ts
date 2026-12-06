// Keep a way out (game-plan/ENEMIES-behaviours.md l.39; l.141, l.216; the rider's wayOut and tellWayOut, the
// rider's hand's mail of Dec 3, 2026, 7:39 AM MT): a start asks the rider's way out of the damage shapes its
// card would lay, before any mark or wind-up and only when a place is its to take; with none it is held
// (told as delayed once, asked again no sooner than one `route_probe_step_s` later) and given up when its
// body asks no more; a later warning of a card under way asks once and is given up with none. Each start
// tells one end, once.
// The way out here is a double the test answers for; the rule of the way out itself is the rider's hand's.
// Every number is the data's, the state's, or computed from them.
import { afterEach, describe, expect, it } from 'vitest';
import { cos, sin } from '../../../src/core/math';
import { enemyCards, proseNumber, settingNumber } from '../../../src/data/index';
import { wholeOf } from '../../../src/sim/contract/index';
import type { AnyShape, Enemy, EnemyForm, Hazard, HazardShape, State, Vec } from '../../../src/sim/contract/index';
import { gaitSpeed } from '../../../src/sim/enemies/bodies';
import { HANDS } from '../../../src/sim/enemies/hands';
import { hasRoom, mayBegin } from '../../../src/sim/enemies/hand';
import { bodyDef, bodyId, enemies, hostOf, startGapS, wayHeld } from '../../../src/sim/enemies/index';
import type { Laid } from '../../../src/sim/enemies/frame';
import { routeProbeStepS } from '../../../src/sim/enemies/plan';
import { num } from '../../../src/sim/enemies/reads';
import { hazardsOf, makeBed } from './driver';
import type { Bed } from './driver';
import { makeHandBed, spendBurst } from './handbed';
import type { HandBed } from './handbed';

interface Ask { tick: number; laid: Laid[]; stage: unknown; hazards: number }

/** The riders' modules a test wrote a double on: taken off again after each test (the stubs are shared). */
const doubled: object[] = [];
afterEach(() => {
  for (const rider of doubled.splice(0)) {
    delete (rider as { wayOut?: unknown }).wayOut;
    delete (rider as { tellWayOut?: unknown }).tellWayOut;
  }
});

/** The rider's way out, doubled: it notes every asking and every telling, and answers as the test says. */
function double(bed: Bed, e: () => Enemy | undefined): { asks: Ask[]; told: string[]; open: (laid: readonly Laid[]) => boolean } {
  const way = { asks: [] as Ask[], told: [] as string[], open: (_laid: readonly Laid[]): boolean => true };
  doubled.push(bed.ctx.modules.rider);
  Object.assign(bed.ctx.modules.rider, {
    wayOut(state: State, _ctx: unknown, laid: readonly Laid[]) {
      const body = e();
      way.asks.push({ tick: state.clock.tick, laid: structuredClone(laid) as Laid[], stage: body?.ai['st'], hazards: body ? hazardsOf(bed, body).length : 0 });
      return way.open(laid) ? { place: { ...state.rider.pos }, at: state.clock.tick, still: true } : null;
    },
    tellWayOut: (_state: State, outcome: string) => void way.told.push(outcome),
  });
  return way;
}

const BOAR = { land: 'LA1', name: 'Boar Raider' };

/** A Boar Raider where its card's "When" holds, before the rider. */
function boar(bed: Bed, form: EnemyForm, dy = 0): Enemy {
  const id = bodyId(bed.data, BOAR.land, BOAR.name);
  const card = bodyDef(bed.data, id, form).cards[0]!;
  const rider = bed.state.rider.pos;
  return bed.put(id, form, { x: rider.x + (card.minL + card.rangeL) / 2, y: rider.y + dy });
}

const cardOfBoar = (bed: Bed, form: EnemyForm) => bodyDef(bed.data, bodyId(bed.data, BOAR.land, BOAR.name), form).cards[0]!;
const graceTicks = (bed: Bed): number => bed.ctx.ticks(bed.data.number('arrival_grace_s'));
const probeTicks = (bed: Bed): number => Math.max(1, bed.ctx.ticks(routeProbeStepS()));

/** Step until the test says stop; fails when the limit of ticks is over. */
function until(bed: Bed, stop: () => boolean, more = 0, toTheEnd = false): void {
  for (let i = graceTicks(bed) + bed.ctx.ticks(proseNumber('lesson_beat_s')) + more; i > 0 && !stop(); i--) bed.step();
  if (!toTheEnd) expect(stop(), 'the bed came to the awaited tick').toBe(true);
}

describe('Keep a way out: a card of the module\'s own', () => {
  it('the probe\'s step is the data\'s setting route_probe_step_s, and the card\'s own words name the same number (O481)', () => {
    expect(routeProbeStepS()).toBe(settingNumber('route_probe_step_s'));
    const raw = enemyCards.find((c) => c.heading === 'Marks, sound and reserved attacks')?.fields['Keep a way out']?.raw ?? '';
    const said = /`route_probe_step_s`\s+([0-9]+(?:\.[0-9]+)?)/.exec(raw);
    expect(said === null ? null : Number(said[1])).toBe(settingNumber('route_probe_step_s'));
  });

  it('asks once, before any mark or wind-up, of the shape and the ticks its strike then has, and tells begun', () => {
    const bed = makeBed();
    let e: Enemy | undefined;
    const way = double(bed, () => e);
    e = boar(bed, 'regular');
    const card = cardOfBoar(bed, 'regular');
    until(bed, () => way.asks.length > 0);
    const ask = way.asks[0]!;
    // Asked before the tell: the body was still between attacks and had laid nothing.
    expect([ask.stage, ask.hazards]).toEqual(['move', 0]);
    // And the tell began on that very tick.
    expect([e.ai['st'], bed.state.clock.tick]).toEqual(['tell', ask.tick]);
    expect(way.told).toEqual(['begun']);
    const from = ask.tick + bed.ctx.ticks(card.tellS);
    expect(ask.laid.map((l) => [l.from, l.to])).toEqual([[from, from + bed.ctx.ticks(card.strikeS)]]);
    // The strike's own hazard, when it comes, is that shape on those ticks.
    let hazard: Hazard | undefined;
    until(bed, () => (hazard = hazardsOf(bed, e!).find((h) => (h.raw ?? 0) > 0)) !== undefined);
    expect([hazard!.liveAt, hazard!.endAt, hazard!.shape]).toEqual([ask.laid[0]!.from, ask.laid[0]!.to, ask.laid[0]!.shape]);
    // One start, one asking.
    bed.step(bed.ctx.ticks(card.strikeS));
    expect(way.asks.length).toBe(1);
    expect(way.told).toEqual(['begun']);
  });

  it('with no way out begins nothing, takes no place and notes no claim, is told as delayed once, and asks again one step of the probe later', () => {
    const bed = makeBed();
    let e: Enemy | undefined;
    const way = double(bed, () => e);
    way.open = () => false;
    e = boar(bed, 'regular');
    until(bed, () => way.asks.length > 0);
    const rounds = 4;
    bed.step(probeTicks(bed) * rounds, () => {
      expect([e!.ai['st'], hazardsOf(bed, e!).length, e!.ai['place'], e!.ai['ask']]).toEqual(['move', 0, undefined, undefined]);
    });
    expect(way.told).toEqual(['delayed']);
    expect(way.asks.length).toBe(rounds + 1);
    for (let i = 1; i < way.asks.length; i++) expect(way.asks[i]!.tick - way.asks[i - 1]!.tick).toBe(probeTicks(bed));
    // A way out opens: the held start begins at its next asking, and is told as begun, once.
    way.open = () => true;
    until(bed, () => e!.ai['st'] === 'tell');
    expect(way.told).toEqual(['delayed', 'begun']);
    expect(bed.state.clock.tick).toBe(way.asks[way.asks.length - 1]!.tick);
    expect(e.ai['way']).toBeUndefined();
  });

  it('a body whose start is delayed goes on in pursuit, and each asks again on its own clock (l.38: "Waiting bodies continue to reposition, never all queue on the same reset")', () => {
    // The manager's BUILD-32B 4 (b), the first line owed. Two Boar Raiders where their card's "When" holds,
    // the second set down on the tick after the first was refused, a body's width beside it.
    const bed = makeBed();
    const way = double(bed, () => undefined);
    way.open = () => false;
    const near = boar(bed, 'regular');
    until(bed, () => way.asks.length > 0);
    const first = bed.state.clock.tick;
    bed.step();
    const far = boar(bed, 'regular', near.radius + near.radius);
    const asked = new Map<number, number[]>([[near.id, [first]], [far.id, []]]);
    const walked = new Map<number, number>([[near.id, 0], [far.id, 0]]);
    const rounds = 4;
    const watch = (): void => {
      for (const e of [near, far]) {
        // A refusal writes its next asking into the body's own bag, one step of the probe on: the ticks on
        // which this body asked.
        if (e.ai['wayNext'] === bed.state.clock.tick + probeTicks(bed)) asked.get(e.id)!.push(bed.state.clock.tick);
        expect([e.ai['st'], hazardsOf(bed, e).length, e.ai['place']]).toEqual(['move', 0, undefined]);
        if (e.ai['way'] !== undefined && (e.pos.x !== e.prev.x || e.pos.y !== e.prev.y)) walked.set(e.id, walked.get(e.id)! + 1);
      }
    };
    // The rider walks off at half the Boar's own stride, so that a held body has a way to go: where he stands
    // still the two come to rest at the crowd's distance and neither slides on the spot (./pack.test.ts).
    const stride = gaitSpeed(bed.data, bodyDef(bed.data, near.body, 'regular').gait) / bed.data.stepHz;
    for (let i = graceTicks(bed) + bed.ctx.ticks(proseNumber('lesson_beat_s')); i > 0 && asked.get(far.id)!.length <= rounds; i--) {
      bed.state.rider.prev = { ...bed.state.rider.pos };
      bed.state.rider.pos = { x: bed.state.rider.pos.x - stride / 2, y: bed.state.rider.pos.y };
      bed.step();
      watch();
    }
    const a = asked.get(near.id)!;
    const b = asked.get(far.id)!;
    expect(b.length).toBe(rounds + 1);
    expect(a.length).toBeGreaterThan(rounds);
    // Each on its own clock: every later asking one step of the probe after that body's last.
    for (const ticks of [a, b]) for (let i = 1; i < ticks.length; i++) expect(ticks[i]! - ticks[i - 1]!).toBe(probeTicks(bed));
    // Not on one reset: the second body's askings follow its own first, a tick and its arrival's grace after
    // the first body's, and the two never fall on one tick.
    expect(b[0]!).toBeGreaterThan(a[0]!);
    expect(a.filter((t) => b.includes(t))).toEqual([]);
    // Told as delayed once each, and nothing else.
    expect(way.told).toEqual(['delayed', 'delayed']);
    expect(wayHeld(bed.state)).toBe(asked.size);
    // They reposition meanwhile: a body walked on while its start was held.
    expect(walked.get(near.id)! + walked.get(far.id)!).toBeGreaterThan(0);
    console.log(`Keep a way out, the delayed bodies: the first asked at ticks ${a.join(', ')}; the second at ${b.join(', ')}; ticks walked while held: the first ${walked.get(near.id)}, the second ${walked.get(far.id)}`);
  });

  it('two bodies refused on one tick do not ask again on one tick, then or after (l.38: "Waiting bodies continue to reposition, never all queue on the same reset")', () => {
    // The lead's order of Dec 3, 2026, 4:57 PM MT, point 3. Two Boar Raiders set down on one tick where
    // their card's "When" holds, a body's width apart: both ask on one tick and both are refused.
    const bed = makeBed();
    const way = double(bed, () => undefined);
    way.open = () => false;
    const near = boar(bed, 'regular');
    const far = boar(bed, 'regular', near.radius + near.radius);
    until(bed, () => way.asks.length > 0);
    const first = bed.state.clock.tick;
    expect(way.asks.map((a) => a.tick)).toEqual([first, first]);
    const rounds = 4;
    const nexts: [unknown, unknown][] = [[near.ai['wayNext'], far.ai['wayNext']]];
    bed.step(rounds * probeTicks(bed) + rounds, () => nexts.push([near.ai['wayNext'], far.ai['wayNext']]));
    // Never one tick for the two, at any tick of the ride.
    for (const [a, b] of nexts) expect(a).not.toBe(b);
    const later = way.asks.map((a) => a.tick).filter((t) => t > first);
    expect(later.length).toBeGreaterThanOrEqual(rounds + rounds);
    expect(new Set(later).size).toBe(later.length);
    // And no body sooner than one step of the probe after its own last asking: at most two askings in any step of the probe.
    for (const t of later) expect(later.filter((o) => o >= t && o < t + probeTicks(bed)).length).toBeLessThanOrEqual(nexts[0]!.length);
    expect(way.told).toEqual(['delayed', 'delayed']);
    console.log(`Keep a way out, two refused on one tick (${first}): asked again at ticks ${later.join(', ')}`);
  });

  it('gives a held start up on the tick its body asks no more, and when its body is gone: cancelled, once', () => {
    for (const how of ['out of range', 'killed'] as const) {
      const bed = makeBed();
      let e: Enemy | undefined;
      const way = double(bed, () => e);
      way.open = () => false;
      e = boar(bed, 'regular');
      until(bed, () => way.asks.length > 0);
      expect(way.told).toEqual(['delayed']);
      if (how === 'killed') enemies.kill(bed.state, bed.ctx, e.id, null);
      else {
        // The rider is gone past the card's range, and the body cannot close on him in a tick.
        const far = cardOfBoar(bed, 'regular').rangeL * bed.data.stepHz;
        bed.state.rider.pos = { x: bed.state.rider.pos.x - far, y: bed.state.rider.pos.y };
        bed.state.rider.prev = { ...bed.state.rider.pos };
      }
      bed.step();
      expect(way.told, how).toEqual(['delayed', 'cancelled']);
      bed.step(probeTicks(bed) + 1);
      expect(way.told, how).toEqual(['delayed', 'cancelled']);
    }
  });

  it('asks only when a place is the body\'s to take: a start that StartGap holds asks nothing', () => {
    const bed = makeBed();
    const way = double(bed, () => undefined);
    const a = boar(bed, 'regular');
    const b = boar(bed, 'regular', a.radius * 4);
    until(bed, () => way.asks.length > 0);
    const first = bed.state.clock.tick;
    // Both stood ready on one tick; one began.
    expect([a.ai['st'], b.ai['st']].sort()).toEqual(['move', 'tell']);
    expect(way.asks.length).toBe(1);
    const gap = bed.ctx.ticks(startGapS());
    bed.step(gap - 1);
    expect(way.asks.length).toBe(1);
    until(bed, () => way.asks.length > 1);
    expect(bed.state.clock.tick).toBe(first + gap);
    expect(way.told).toEqual(['begun', 'begun']);
  });

  it('asks again for the second warning of a pair, once: begun with a way out, given up with none', () => {
    for (const open of [true, false]) {
      const bed = makeBed();
      let e: Enemy | undefined;
      const way = double(bed, () => e);
      way.open = () => way.asks.length === 1 || open;
      e = boar(bed, 'elite');
      const card = cardOfBoar(bed, 'elite');
      expect(card.pair, 'the elite\'s card is a pair').toBe(true);
      until(bed, () => way.asks.length > 0);
      const whole = bed.ctx.ticks(card.tellS) + bed.ctx.ticks(card.strikeS) + bed.ctx.ticks(card.recoveryS);
      bed.step(whole);
      expect(way.asks.length, `open ${open}`).toBe(2);
      expect(way.asks[1]!.tick).toBe(way.asks[0]!.tick + whole);
      expect(way.told, `open ${open}`).toEqual(['begun', open ? 'begun' : 'cancelled']);
      // With none the follow-up is skipped: no second tell, the card is over.
      expect(e.ai['st'], `open ${open}`).toBe(open ? 'tell' : 'move');
      const from = way.asks[1]!.tick + bed.ctx.ticks(card.tellS);
      expect(way.asks[1]!.laid.map((l) => [l.from, l.to])).toEqual([[from, from + bed.ctx.ticks(card.strikeS)]]);
    }
  });

  it('a hand\'s later warning asks through the module\'s own host, once: begun with a way out, given up with none', () => {
    for (const open of [true, false]) {
      const bed = makeBed();
      let e: Enemy | undefined;
      const way = double(bed, () => e);
      way.open = () => open;
      e = boar(bed, 'elite');
      const tick = bed.state.clock.tick;
      const laid: Laid[] = [{ shape: { kind: 'circle', x: e.pos.x, y: e.pos.y, r: e.radius }, from: tick, to: tick + 1 }];
      expect(hasRoom(hostOf(bed.state, bed.ctx), e, laid), `open ${open}`).toBe(open);
      expect(way.asks.map((a) => a.laid)).toEqual([laid]);
      expect(way.told).toEqual([open ? 'begun' : 'cancelled']);
      // A warning that lays no damage shape has room and is asked of no one.
      expect(hasRoom(hostOf(bed.state, bed.ctx), e, [])).toBe(true);
      expect(way.asks.length).toBe(1);
      expect(way.told.length).toBe(1);
    }
  });

  it('a start that takes no place of the land is held as a card\'s is: delayed once, asked a step of the probe later, begun', () => {
    const bed = makeBed();
    let e: Enemy | undefined;
    const way = double(bed, () => e);
    way.open = () => false;
    e = boar(bed, 'regular');
    const laid = (): Laid[] => [{ shape: { kind: 'circle', x: e!.pos.x, y: e!.pos.y, r: e!.radius }, from: bed.state.clock.tick, to: bed.state.clock.tick + 1 }];
    const host = (): ReturnType<typeof hostOf> => hostOf(bed.state, bed.ctx);
    expect(mayBegin(host(), e, laid())).toBe(false);
    expect(mayBegin(host(), e, laid())).toBe(false);
    expect([way.asks.length, way.told, wayHeld(bed.state)]).toEqual([1, ['delayed'], 1]);
    bed.state.clock.tick += probeTicks(bed);
    way.open = () => true;
    expect(mayBegin(host(), e, laid())).toBe(true);
    expect([way.asks.length, way.told, wayHeld(bed.state)]).toEqual([1 + 1, ['delayed', 'begun'], 0]);
    // A start that lays no damage shape begins unasked.
    expect(mayBegin(host(), e, [])).toBe(true);
    expect(way.asks.length).toBe(1 + 1);
  });

  it('every start that asked is begun, cancelled or held: the sum holds at every tick of a crowd\'s ride', () => {
    const bed = makeBed();
    const way = double(bed, () => undefined);
    // The bodies of the crowd, round the rider; a start is an asking by a body that holds none.
    const rider = bed.state.rider.pos;
    const card = cardOfBoar(bed, 'regular');
    const crowd: Enemy[] = [];
    const places = 8;
    for (let i = 0; i < places; i++) {
      const turn = (i / places) * (Math.PI + Math.PI);
      const d = (card.minL + card.rangeL) / 2;
      crowd.push(bed.put(bodyId(bed.data, BOAR.land, BOAR.name), 'regular', { x: rider.x + d * cos(turn), y: rider.y + d * sin(turn) }));
    }
    let starts = 0;
    way.open = (laid) => {
      const s = laid[0]!.shape as Extract<AnyShape, { kind: 'sector' }>;
      const by = crowd.find((o) => !o.gone && o.pos.x === s.x && o.pos.y === s.y)!;
      expect(by, 'the asking body is known by where its shape begins').toBeDefined();
      if (by.ai['way'] === undefined) starts += 1;
      // Refused twice in three, by the count of the askings.
      return way.asks.length % 3 === 0;
    };
    const count = (word: string): number => way.told.filter((t) => t === word).length;
    const seen = { begun: 0, cancelled: 0, held: 0 };
    const whole = bed.ctx.ticks(card.tellS) + bed.ctx.ticks(card.strikeS) + bed.ctx.ticks(card.recoveryS) + bed.ctx.ticks(card.cooldownS);
    let killed = false;
    until(bed, () => {
      expect(starts, `tick ${bed.state.clock.tick}`).toBe(count('begun') + count('cancelled') + wayHeld(bed.state));
      seen.begun = Math.max(seen.begun, count('begun'));
      seen.cancelled = Math.max(seen.cancelled, count('cancelled'));
      seen.held = Math.max(seen.held, wayHeld(bed.state));
      // A body whose start is held is killed, once: its start is given up.
      const held = crowd.find((o) => !o.gone && o.ai['way'] !== undefined);
      if (!killed && held && count('begun') > 0) {
        enemies.kill(bed.state, bed.ctx, held.id, null);
        killed = true;
      }
      return false;
    }, whole, true);
    // The three ends were all met on the way.
    expect(Math.min(seen.begun, seen.cancelled, seen.held)).toBeGreaterThan(0);
    expect(count('delayed')).toBeGreaterThanOrEqual(count('cancelled') + wayHeld(bed.state));
  });

  it('a card that lays no damage shape is not asked: a cast with no ring begins, and the way out is never called', () => {
    const raise = 'Raise, Summoner';
    const bed = makeBed();
    let e: Enemy | undefined;
    const way = double(bed, () => e);
    way.open = () => false;
    const rider = bed.state.rider.pos;
    e = bed.put(bodyId(bed.data, 'LA2', 'Coven Hexer'), 'regular', { x: rider.x + (num(raise, 'rangeFrom_L') + num(raise, 'range_L')) / 2, y: rider.y });
    until(bed, () => e!.ai['st'] === 'tell');
    expect(e.ai['st']).toBe('tell');
    expect(way.asks).toEqual([]);
    expect(way.told).toEqual([]);
  });

  it('asks nothing and holds nothing where no rider\'s module answers', () => {
    const bed = makeBed();
    const e = boar(bed, 'regular');
    until(bed, () => e.ai['st'] === 'tell');
    expect(e.ai['way']).toBeUndefined();
  });
});

// ---- The hands: what each card asks the way out of is what it then lays. ----

const mid = (heading: string): number => (num(heading, 'rangeFrom_L') + num(heading, 'range_L')) / 2;
const ORIGIN: Vec = { x: 0, y: 0 };
const HAIR = Math.sqrt(Number.EPSILON);

interface Scene {
  heading: string;
  form: EnemyForm;
  lay: (bed: HandBed, heading: string) => Enemy;
  /** How many warnings of the card ask: one, or two for a card of two linked attacks. */
  asks: number;
  /** Run after each tick: what the scene needs for its second warning. */
  follow?: (bed: HandBed, e: Enemy, heading: string) => void;
  /** 'same': the hazard's first shape is the shape asked. 'within': it lies in it (a shot in its lane, a zone in its blast). */
  shape: 'same' | 'within';
}

const body = (land: string, name: string, at: (h: string) => Vec, rider: (h: string) => Vec = () => ORIGIN) => (form: EnemyForm) => (bed: HandBed, heading: string): Enemy => {
  bed.rider(rider(heading));
  return bed.put(land, name, form, at(heading));
};
const shooter = body('LA1', 'Brigand Crossbowman', (h) => ({ x: mid(h), y: 0 }));
const toad = body('LA3', 'Venom Toad', () => ({ x: mid('Single Bolt, Skirmisher'), y: 0 }));
const sapper = body('LA1', 'Siege Sapper', () => ({ x: num('Lit Fuse, Sapper', 'range_L'), y: 0 }));
const rammer = body('LA1', 'Battering Rammer', () => ORIGIN, (h) => ({ x: mid(h), y: 0 }));
const wraith = body('LA4', 'Sand Wraith', () => ORIGIN, () => ({ x: num('Shell Snap, Splitter', 'range_L') / 2, y: 0 }));
const weaver = body('LA7', 'Ring-Weaver', () => ORIGIN, (h) => ({ x: mid(h), y: 0 }));
const gargoyle = body('LA1', 'Rookery Gargoyle', () => ORIGIN, (h) => ({ x: mid(h), y: 0 }));
const creeper = body('LA2', 'Root Creeper', () => ORIGIN, (h) => ({ x: (num(h, 'digFrom_L') + num(h, 'digTo_L')) / 2, y: 0 }));
const runner = body('LA1', 'Camp Looter', () => ORIGIN, (h) => ({ x: 0 - num(h, 'range_L') / 2, y: 0 }));
/** The Plunderer for its kick: its burst spent, since a body in a Sprint burst kicks at no one (l.492). */
const looter = (form: EnemyForm) => (bed: HandBed, heading: string): Enemy => {
  const e = runner(form)(bed, heading);
  spendBurst(bed, e);
  return e;
};

const SCENES: readonly Scene[] = [
  { heading: 'Single Bolt, Skirmisher', form: 'regular', lay: shooter('regular'), asks: 1, shape: 'within' },
  { heading: 'Fan Shot, elite Skirmisher', form: 'elite', lay: shooter('elite'), asks: 1, shape: 'within' },
  { heading: 'Lit Fuse, Sapper', form: 'regular', lay: sapper('regular'), asks: 1, shape: 'same' },
  { heading: 'Deep Fuse, elite Sapper', form: 'elite', lay: sapper('elite'), asks: 1, shape: 'within' },
  { heading: 'Ram, Telegraphed Charger', form: 'regular', lay: rammer('regular'), asks: 1, shape: 'same' },
  { heading: 'Turnback Ram, elite Telegraphed Charger', form: 'elite', lay: rammer('elite'), asks: 2, shape: 'same' },
  { heading: 'Shell Snap, Splitter', form: 'regular', lay: wraith('regular'), asks: 1, shape: 'same' },
  { heading: 'Elite Shell Snap, elite Splitter', form: 'elite', lay: wraith('elite'), asks: 1, shape: 'same' },
  { heading: 'Fairy-ring Raise, LA7 Ring-Weaver', form: 'regular', lay: weaver('regular'), asks: 1, shape: 'same' },
  { heading: 'Dive, Flier', form: 'regular', lay: gargoyle('regular'), asks: 1, shape: 'same' },
  // The first dive lands on the rider: he rides back into the dive's range through its recovery.
  { heading: 'Echo Dive, elite Flier', form: 'elite', lay: gargoyle('elite'), asks: 2, shape: 'same', follow: (bed, e, h) => { if (e.ai['st'] === 'recover') bed.rider({ x: e.pos.x + mid(h), y: e.pos.y }); } },
  { heading: 'Erupt, Burrower', form: 'regular', lay: creeper('regular'), asks: 1, shape: 'same' },
  { heading: 'Double Break, elite Burrower', form: 'elite', lay: creeper('elite'), asks: 2, shape: 'same' },
  { heading: 'Back Kick, Plunderer', form: 'regular', lay: looter('regular'), asks: 1, shape: 'same' },
];

/** How far a point lies from a capsule's middle line. */
function offLine(s: Extract<AnyShape, { kind: 'capsule' }>, x: number, y: number): number {
  const ax = s.x1 - s.x0;
  const ay = s.y1 - s.y0;
  const len2 = ax * ax + ay * ay;
  const t = len2 > 0 ? Math.min(Math.max(((x - s.x0) * ax + (y - s.y0) * ay) / len2, 0), 1) : 0;
  return Math.sqrt((x - s.x0 - ax * t) * (x - s.x0 - ax * t) + (y - s.y0 - ay * t) * (y - s.y0 - ay * t));
}

/** True when a hazard's shape lies in the shape asked: a shot on its lane's middle line and as wide, a zone about the blast's middle and no wider. */
function within(askedOf: HazardShape, gotOf: HazardShape): boolean {
  // Each read whole, a hole filled (contract 3, wholeOf): the test asks where a shape reaches.
  const asked = wholeOf(askedOf);
  const got = wholeOf(gotOf);
  if (asked.kind === 'capsule' && got.kind === 'capsule') return got.r === asked.r && offLine(asked, got.x0, got.y0) <= HAIR && offLine(asked, got.x1, got.y1) <= HAIR;
  if (asked.kind === 'circle' && (got.kind === 'circle' || got.kind === 'ring')) return got.x === asked.x && got.y === asked.y && (got.kind === 'circle' ? got.r : got.rOuter) <= asked.r;
  return false;
}

/** A hands' bed whose host notes every asking of `place` and of `room`, and answers as the test says. */
function asking(open: (nth: number) => boolean = () => true): { bed: HandBed; asks: { tick: number; by: 'place' | 'room' | 'hold'; laid: Laid[]; stage: unknown; hazards: number }[] } {
  const bed = makeHandBed(HANDS.map((h) => h.hand));
  const asks: { tick: number; by: 'place' | 'room' | 'hold'; laid: Laid[]; stage: unknown; hazards: number }[] = [];
  const note = (by: 'place' | 'room' | 'hold', e: Enemy | null, laid: readonly Laid[]): boolean => {
    if (laid.length === 0) return true;
    asks.push({ tick: bed.state.clock.tick, by, laid: structuredClone(laid) as Laid[], stage: e?.ai['st'], hazards: e ? bed.hazardsOf(e).filter((h) => h.phase !== 'spent' && h.own['effect'] !== 'none').length : 0 });
    return open(asks.length - 1);
  };
  bed.host.place = (e, laid) => note('place', e, laid ? laid() : []);
  bed.host.room = (e, laid) => note('room', e, laid);
  bed.host.hold = (e, laid) => note('hold', e, laid);
  return { bed, asks };
}

/** Play a scene until the test says stop or the bed's limit of ticks is over. */
function playScene(bed: HandBed, scene: Scene, e: Enemy, stop: () => boolean): void {
  for (let i = bed.ctx.ticks(bed.data.number('gold_runner_escape_s')); i > 0 && !stop(); i--) {
    bed.step();
    scene.follow?.(bed, e, scene.heading);
  }
}

describe('Keep a way out: the hands', () => {
  it.each(SCENES)('$heading: what is asked is what is then laid, shape and ticks, before any mark or wind-up', (scene) => {
    // One whole play of the card: to the first asking of its next play, which is refused.
    const { bed, asks } = asking((nth) => nth < scene.asks);
    const e = scene.lay(bed, scene.heading);
    playScene(bed, scene, e, () => asks.length > scene.asks);
    asks.length = Math.min(asks.length, scene.asks);
    const attack = scene.heading.split(',')[0]!.trim();
    // The first warning asks the land's place with what it would lay (a Burrower's as its travel ends, l.466), a later one the room.
    expect(asks.map((a) => a.by)).toEqual(['place', 'room'].slice(0, scene.asks));
    // The hazards of the card that can hurt, as each was first seen. A Bolt line is a mark and hurts nothing.
    const seen = [...bed.seen.values()].map((s) => s.hazard).filter((h) => (h.attack === attack || scene.heading.startsWith(h.attack)) && (h.raw ?? 0) > 0 && h.own['effect'] !== 'none' && h.own['hand'] !== 'skirmisher.line');
    expect(seen.length).toBeGreaterThan(0);
    const laid = asks.flatMap((a) => a.laid);
    for (const ask of asks) {
      // Asked before the warning: the body in no tell, no mark of its own on the ground.
      expect([ask.stage === 'tell' || ask.stage === 'strike', ask.hazards], `${ask.by} at ${ask.tick}`).toEqual([false, 0]);
      for (const l of ask.laid) {
        const got = seen.filter((h) => h.liveAt === l.from && h.endAt === l.to);
        expect(got.length, `a hazard live from ${l.from} to ${l.to}`).toBeGreaterThan(0);
        if (scene.shape === 'same') expect(got.map((h) => h.shape)).toContainEqual(l.shape);
        else expect(got.some((h) => within(l.shape, h.shape)), 'a hazard lies in the shape asked').toBe(true);
      }
    }
    if (scene.shape === 'within') for (const h of seen) expect(laid.some((l) => within(l.shape, h.shape)), `${h.attack} lies in a shape asked`).toBe(true);
    // And every hazard that can hurt was asked for.
    for (const h of seen) expect(laid.some((l) => l.from === h.liveAt && l.to === h.endAt), `${h.attack} live from ${h.liveAt} was asked`).toBe(true);
  });

  it('a Fan Shot asks for its whole fan in one asking, and with none the whole fan waits: never a ray alone (l.254: "postpone the whole fan if the combined path lacks a safe route")', () => {
    // The manager's BUILD-32B 4 (b), the second line owed: the card's own answer is the one played. The first
    // askings are refused, as many as the fan has rays; then a way out is given.
    const heading = 'Fan Shot, elite Skirmisher';
    const rays = num(heading, 'rays');
    const { bed, asks } = asking((nth) => nth >= rays);
    const e = shooter('elite')(bed, heading);
    const harmful = (): number => bed.hazardsOf(e).filter((h) => h.phase !== 'spent' && h.own['effect'] !== 'none').length;
    const laidAt: number[] = [];
    for (let i = bed.ctx.ticks(bed.data.number('gold_runner_escape_s')); i > 0 && laidAt.length === 0; i--) {
      bed.step();
      if (harmful() > 0) laidAt.push(bed.state.clock.tick);
      // While refused: no ray, no wind-up.
      else expect(e.ai['st'] === 'tell' || e.ai['st'] === 'strike').toBe(false);
    }
    expect(asks.length).toBe(rays + 1);
    // Every asking is for the whole fan: as many shapes as the card has rays, before any mark.
    for (const a of asks) expect([a.by, a.laid.length, a.hazards]).toEqual(['place', rays, 0]);
    // On the tick a way out is given, the whole fan rises together.
    expect(laidAt).toEqual([asks[asks.length - 1]!.tick]);
    expect(harmful()).toBe(rays);
    console.log(`Keep a way out, the Fan Shot: ${asks.length} askings of ${rays} shapes each at ticks ${asks.map((a) => a.tick).join(', ')}; rays laid while refused 0; all ${harmful()} laid at tick ${laidAt[0]}`);
  });

  it('a Toad asks for its glob\'s lane, and for its pool where the glob stops, before the ring: with none there is no pool', () => {
    const heading = 'Acid Glob and Puddle, LA3 Venom Toad';
    // The glob flies by the Skirmisher's own card; the pool is the Toad's.
    const bolt = 'Single Bolt, Skirmisher';
    for (const open of [true, false]) {
      const { bed, asks } = asking((nth) => nth === 0 || open);
      const e = toad('regular')(bed, heading);
      const at = { ...e.pos };
      // The rider rides off the glob's line once it is aimed: the glob flies its whole reach.
      bed.until(() => asks.length > 0);
      bed.rider({ x: 0, y: num(bolt, 'shotReach_L') });
      bed.until(() => asks.length > 1);
      expect(asks.map((a) => a.by), `open ${open}`).toEqual(['place', 'room']);
      // The rider stood on the x axis before the Toad: the aim is along it.
      const end = { x: at.x - num(bolt, 'shotReach_L'), y: at.y };
      expect(asks[0]!.laid.map((l) => l.shape)).toEqual([{ kind: 'capsule', x0: at.x, y0: at.y, x1: end.x, y1: end.y, r: num(bolt, 'shotDiameter_L') / 2 }]);
      const [pool] = asks[1]!.laid;
      expect(asks[1]!.laid.length).toBe(1);
      expect(pool!.shape.kind).toBe('circle');
      const c = pool!.shape as Extract<AnyShape, { kind: 'circle' }>;
      expect(c.r).toBe(num(heading, 'poolDiameter_L') / 2);
      expect(Math.abs(c.x - end.x) + Math.abs(c.y - end.y)).toBeLessThan(HAIR);
      expect(pool!.from).toBe(asks[1]!.tick + bed.ctx.ticks(num(heading, 'poolTell_s')));
      expect(pool!.to).toBe(pool!.from + bed.ctx.ticks(num(heading, 'poolLive_s')));
      // The ring was not yet in the list as it was asked for, and is there after it with a way out alone.
      const rings = (): Hazard[] => bed.state.hazards.filter((h) => h.shape.kind === 'circle' && h.shape.r === c.r && h.phase !== 'spent');
      expect(rings().length, `open ${open}`).toBe(open ? 1 : 0);
      if (open) expect([rings()[0]!.liveAt, rings()[0]!.endAt, rings()[0]!.shape]).toEqual([pool!.from, pool!.to, pool!.shape]);
      bed.step();
      expect(rings().length, `open ${open}`).toBe(open ? 1 : 0);
    }
  });

  it('a Crow Sweep asks for its whole lane before the lane is marked: with none the flock waits where it formed', () => {
    const sweep = 'Crow Sweep, Carrion Crow-Swarm event only';
    let open = false;
    const { bed, asks } = asking(() => open);
    const { state, data } = bed;
    const crows: Enemy[] = [];
    for (const file of [-1, 0, 1]) {
      const crow = bed.put('LA1', 'Carrion Crow-Swarm', 'event', ORIGIN);
      crow.pos = { x: state.view.x - state.view.w / 2 - data.number('spawn_ring_margin_L'), y: file * crow.radius * 2 };
      crow.prev = { ...crow.pos };
      crow.vel = { x: 1, y: 0 };
      crows.push(crow);
    }
    bed.rider({ x: 0, y: state.view.h });
    const formed = crows.map((c) => ({ ...c.pos }));
    const bands = (): Hazard[] => bed.state.hazards.filter((h) => h.attack === sweep.split(',')[0]!.trim());
    const rounds = 3;
    bed.step(rounds);
    // One body of the flock asks, each tick in this bed (the module's host waits a step of the probe).
    expect(asks.length).toBe(rounds);
    expect(asks.every((a) => a.by === 'hold' && a.laid.length === 1)).toBe(true);
    expect(bands()).toEqual([]);
    expect(crows.map((c) => c.pos)).toEqual(formed);
    open = true;
    bed.step();
    const [band] = bands();
    expect(bands().length).toBe(1);
    const last = asks[asks.length - 1]!;
    expect([band!.shape, band!.liveAt, band!.endAt]).toEqual([last.laid[0]!.shape, last.laid[0]!.from, last.laid[0]!.to]);
    expect(band!.phase).toBe('tell');
    expect(last.laid[0]!.from).toBe(last.tick + bed.ctx.ticks(data.number('ev_stampede_warn_s')));
    const asked = asks.length;
    bed.step(rounds);
    expect(asks.length).toBe(asked);
  });

  it('a cast with no ring and a rally lay no damage shape and ask nothing', () => {
    const { bed, asks } = asking();
    const raise = 'Raise, Summoner';
    bed.rider({ x: mid(raise), y: 0 });
    const hexer = bed.put('LA2', 'Coven Hexer', 'regular', ORIGIN);
    bed.until(() => hexer.ai['st'] === 'tell');
    expect(hexer.ai['st']).toBe('tell');
    expect(asks).toEqual([]);
  });

  it.each(['Turnback Ram, elite Telegraphed Charger', 'Echo Dive, elite Flier'])('%s: with no way out the second warning is given up and the card ends', (heading) => {
    const scene = SCENES.find((s) => s.heading === heading)!;
    const { bed, asks } = asking((nth) => nth === 0);
    const e = scene.lay(bed, heading);
    playScene(bed, scene, e, () => asks.length > 1);
    expect(asks.map((a) => a.by)).toEqual(['place', 'room']);
    const attack = heading.split(',')[0]!.trim();
    // The first warning's hazard alone was ever laid, and the card is over: the body is between attacks.
    expect([...bed.seen.values()].filter((s) => s.hazard.attack === attack).length).toBe(1);
    expect(e.ai['st']).toBe('move');
    bed.step();
    expect([...bed.seen.values()].filter((s) => s.hazard.attack === attack).length).toBe(1);
  });

  it.each(['Erupt, Burrower', 'Double Break, elite Burrower'])('%s: with no way out the warned break is given up for the harmless emergence', (heading) => {
    const scene = SCENES.find((s) => s.heading === heading)!;
    const { bed, asks } = asking(() => false);
    const e = scene.lay(bed, heading);
    bed.until(() => asks.length > 0);
    bed.step();
    const attack = heading.split(',')[0]!.trim();
    // No strip was laid, and the body is up, between attacks, where a hit can reach it.
    expect([...bed.seen.values()].filter((s) => s.hazard.attack === attack && (s.hazard.raw ?? 0) > 0).length).toBe(0);
    expect([e.ai['st'], e.targetable]).toEqual(['move', true]);
  });

  it('a first warning refused its place lays nothing and begins nothing', () => {
    for (const scene of SCENES.filter((s) => !s.heading.includes('Burrower'))) {
      const { bed, asks } = asking(() => false);
      const e = scene.lay(bed, scene.heading);
      bed.until(() => asks.length > 2);
      expect(asks.length, scene.heading).toBeGreaterThan(0);
      expect(asks.every((a) => a.by === 'place'), scene.heading).toBe(true);
      expect([...bed.seen.values()].filter((s) => (s.hazard.raw ?? 0) > 0 && s.hazard.own['effect'] !== 'none').length, scene.heading).toBe(0);
      expect(e.ai['st'] === 'tell' || e.ai['st'] === 'strike', scene.heading).toBe(false);
    }
  });
});

describe('Keep a way out: the harmless cues', () => {
  it('every neutral cue of the hands carries the contract\'s effect none, so that the way out reads it as no damage', () => {
    // The cards that lay a neutral cue: a rally's outline, a cast's spawn circles, a pool's reservation, a
    // dead fuse's spark, a brood's birth circles.
    const lays: [string, (bed: HandBed) => void][] = [
      ['Rally, War Banner', (bed) => {
        bed.rider({ x: 0, y: num('Rally, War Banner', 'range_L') * 3 });
        bed.put('LA1', 'Warhorn Herald', 'regular', ORIGIN);
        bed.put('LA1', 'Boar Raider', 'regular', { x: num('Rally, War Banner', 'range_L') / 2, y: 0 });
      }],
      ['Raise, Summoner', (bed) => { bed.rider({ x: mid('Raise, Summoner'), y: 0 }); bed.put('LA2', 'Coven Hexer', 'regular', ORIGIN); }],
      ['Acid Glob and Puddle, LA3 Venom Toad', (bed) => void toad('regular')(bed, '')],
      ['Dead Fuse, Sapper killed by the player or by another Sapper before a live blast', (bed) => { const e = sapper('regular')(bed, ''); bed.step(); bed.kill(e); }],
      ['Split, Splitter on death', (bed) => { const e = wraith('regular')(bed, ''); bed.step(); bed.kill(e); }],
      ['Second Brood, elite Splitter', (bed) => { const e = wraith('elite')(bed, ''); bed.step(); bed.kill(e); }],
    ];
    const hands: string[] = [];
    for (const [heading, lay] of lays) {
      const bed = makeHandBed(HANDS.map((h) => h.hand));
      lay(bed);
      bed.until(() => false);
      const cues = [...bed.seen.values()].map((s) => s.hazard).filter((h) => h.own['effect'] === 'none');
      expect(cues.length, heading).toBeGreaterThan(0);
      for (const h of cues) expect(h.effect, `${heading}: ${String(h.own['hand'])}`).toBe('none');
      hands.push(...cues.map((h) => String(h.own['hand'])));
    }
    // A kind of cue for each row at the least: the outline, the cast's circles, the reservation, the spark,
    // the births of a brood, and the mark of no size that waits for an elite's second brood.
    expect([...new Set(hands)].sort()).toEqual([...new Set(hands)].sort().filter((h) => h !== 'undefined'));
    expect(new Set(hands).size).toBeGreaterThanOrEqual(lays.length);
  });
});
