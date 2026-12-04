// The Huntsman of the Glade's Glamour Spear-Vault and the land's Fae Glamour (game-plan/ENEMIES-elites.md
// l.439 to l.441; game-plan/ENEMIES-behaviours.md l.594 to l.601: "The Huntsman ... use the same formula,
// cues, timing, caps and cancellation rules"; the mapper's rows O451, O479, O643). The rule is one, the
// land's (src/sim/enemies/glamour.ts, not this hand's): the copy, its cap, the step and the word 'copyStep'
// are its own. THE HAND'S SIDE, held here: where the Spear-Vault is ready but for the feet, the place and the
// way out, the hand asks the frame's `Host.ruleStart(e, ready)` (src/sim/enemies/frame.ts) and does as it
// is answered: 'none', the card as ever; 'wait', no card on this tick; 'step', nothing more and `busy`, the
// place the rule took kept for the card that begins where the step lands, or given back there.
// The rule here is a double on the bed's host (the bed is of one hand and lends no rule): what the real rule
// answers the real body is the pair's other test, in the real module.
import { describe, expect, it } from 'vitest';
import type { Vec } from '../../../../src/sim/contract/index';
import { eliteCards, eliteNumber, elites } from '../../../../src/sim/enemies/elites/index';
import type { Laid } from '../../../../src/sim/enemies/frame';
import { actHolds, half, makeEliteBed, NEVER } from './bed';
import type { EliteBed } from './bed';

/** The time limit of each test of this file, its own: a bed of one hand, no ride of the real loop. */
const LIMIT_MS = 60_000;

const ELITE = 'Huntsman of the Glade';
const VAULT = 'Glamour Spear-Vault, Huntsman of the Glade';
const ORBIT = 'Chain-Snare Orbit, Huntsman of the Glade';
const n = (key: string): number => eliteNumber(VAULT, key);
type Says = 'none' | 'wait' | 'step';

/** One asking of the rule: the tick, what the bed's count had seen by then, and what `ready` gave. */
interface Asking {
  tick: number;
  /** The places taken and the way outs asked before the rule was. */
  took: number;
  asked: number;
  /** `ready` where the body stands. */
  feet: readonly Laid[] | null;
  /** `ready` with the body's feet on `at` for the call (as the rule asks the copy's point), when a point is given. */
  moved: readonly Laid[] | null | undefined;
  /** True when the two calls of `ready` changed nothing of the state. */
  pure: boolean;
}

/** The middle of the card's range along x: the rider there is in its "When" from the origin. */
const mid = (): number => half(n('rangeFrom_L') + n('range_L'));
/** A point beside the body, the card's least range to its side: the double's "copy". */
const beside = (): Vec => ({ x: 0, y: n('rangeFrom_L') });

function bedOf(rider: Vec, feet?: Vec): EliteBed {
  const bed = makeEliteBed(ELITE);
  if (feet) {
    bed.e.pos = { ...feet };
    bed.e.prev = { ...feet };
  }
  bed.rider(rider.x, rider.y);
  return bed;
}

/** Make a card ready and the other wait, without a step. */
function ready(bed: EliteBed, heading: string): number {
  const at = bed.cards.findIndex((c) => c.heading === heading);
  expect(at).toBeGreaterThanOrEqual(0);
  const bag = bed.bag();
  bag.cds = bag.cds.map((_, i) => (i === at ? 0 : NEVER));
  return at;
}

/**
 * The double of a land rule's start on the bed's host. `says` answers each asking; on 'step' the double takes
 * the body's place as the rule does (src/sim/enemies/glamour.ts, start: hand.takePlace with the shapes from
 * the point), so the answer is the frame's 'step' (src/sim/enemies/index.ts: a place held after the start).
 */
function rule(bed: EliteBed, says: () => Says, at?: Vec): Asking[] {
  const askings: Asking[] = [];
  bed.host.ruleStart = (e, give) => {
    const before = JSON.stringify([bed.state.enemies, bed.state.hazards, bed.state.rider]);
    const took = bed.places.took.length;
    const asked = bed.asked.length;
    const feet = give();
    let moved: readonly Laid[] | null | undefined;
    if (at) {
      const stood = e.pos;
      e.pos = { ...at };
      try {
        moved = give();
      } finally {
        e.pos = stood;
      }
    }
    const pure = JSON.stringify([bed.state.enemies, bed.state.hazards, bed.state.rider]) === before;
    askings.push({ tick: bed.state.clock.tick, took, asked, feet, moved, pure });
    const answer = says();
    if (answer === 'step') {
      const shapes = moved ?? feet;
      if (!shapes || !bed.host.place(e, () => shapes)) throw new Error('The double had no place to take for its step');
    }
    return answer;
  };
  return askings;
}

/**
 * One tick of the body's thought without the bed's `placeHolds`: on the tick a rule's step begins the body
 * holds a place with no card under way (frame.ts, LandRule.start: "True with the body's place taken by the
 * rule itself"), which the bed's own check of every tick knows nothing of; the tests ask the place here
 * themselves. No hazard lies (the tests say so), so the clock's flip of them is nothing.
 */
function think(bed: EliteBed): void {
  expect(bed.state.hazards).toEqual([]);
  bed.state.clock.tick += 1;
  elites.tick?.(bed.state, bed.ctx, bed.host);
  bed.e.prev = { x: bed.e.pos.x, y: bed.e.pos.y };
  bed.says = elites.think(bed.state, bed.ctx, bed.e, bed.host);
  actHolds(bed);
}

describe('the Glamour Spear-Vault asks the land rule\'s start (ENEMIES-elites.md l.439, l.440; frame.ts Host.ruleStart)', () => {
  it.each([['plain', false], ['veteran', true]] as const)('of the sixteen elites\' cards (%s) one alone follows the land\'s step: the Spear-Vault', (_name, veteran) => {
    const probe = makeEliteBed(ELITE);
    const all = eliteCards((s) => probe.ctx.ticks(s), probe.data.stepHz, veteran);
    expect(all.filter((c) => c.glamour).map((c) => c.heading)).toEqual([VAULT]);
  }, LIMIT_MS);

  it('asked once on the tick the card is ready, before the place and the way out, with the shapes the card would lay from his feet; answered none, the card begins on that tick as ever', () => {
    const bed = bedOf({ x: mid(), y: 0 });
    const at = ready(bed, VAULT);
    const askings = rule(bed, () => 'none');
    bed.step();
    expect(askings.length).toBe(1);
    expect(askings[0]!.tick).toBe(bed.state.clock.tick);
    expect(askings[0]!.took, 'no place was taken before the rule was asked').toBe(0);
    expect(askings[0]!.asked, 'no way out was asked before the rule was asked').toBe(0);
    expect(bed.bag().card).toBe(at);
    expect(bed.places.took).toEqual([bed.state.clock.tick]);
    // The shapes `ready` gave are the ones the card then asked its place with: the lane it lays.
    expect(askings[0]!.feet).not.toBeNull();
    expect(askings[0]!.feet!.length).toBeGreaterThan(0);
    expect(askings[0]!.feet).toEqual(bed.asked[0]!.laid);
    // Under way it asks no more.
    bed.step(bed.cards[at]!.acts[0]!.tell);
    expect(askings.length).toBe(1);
  }, LIMIT_MS);

  it('`ready` reads the card\'s "When" where the body stands when it is called, and changes nothing', () => {
    const rider = { x: mid(), y: 0 };
    const bed = bedOf(rider);
    ready(bed, VAULT);
    const askings = rule(bed, () => 'none', beside());
    bed.step();
    // The same card of a body that stands on that point, the rider where he is: its shapes from its feet.
    const twin = bedOf(rider, beside());
    ready(twin, VAULT);
    const there = rule(twin, () => 'none');
    twin.step();
    expect(askings[0]!.moved).not.toBeNull();
    expect(askings[0]!.moved).toEqual(there[0]!.feet);
    expect(askings[0]!.moved).not.toEqual(askings[0]!.feet);
    expect(askings[0]!.pure, 'the two readings changed nothing').toBe(true);
    // And the body is where it stood: the card it then began lies from its own feet.
    expect(askings[0]!.feet).toEqual(bed.asked[0]!.laid);
  }, LIMIT_MS);

  it('`ready` is null from a point the card may not begin from, though it may from the feet', () => {
    // The rider at the far edge of the range from the feet: from the point beside he is past it.
    const bed = bedOf({ x: n('range_L'), y: 0 });
    ready(bed, VAULT);
    const askings = rule(bed, () => 'none', beside());
    bed.step();
    expect(Math.hypot(n('range_L'), beside().y)).toBeGreaterThan(n('range_L'));
    expect(askings[0]!.feet).not.toBeNull();
    expect(askings[0]!.moved).toBeNull();
    expect(askings[0]!.pure).toBe(true);
  }, LIMIT_MS);

  it('answered wait: no card on this tick, no place and no way out asked, the body is the module\'s to move; asked again on every tick, and the card begins when the rule lets go', () => {
    const bed = bedOf({ x: mid(), y: 0 });
    const at = ready(bed, VAULT);
    let says: Says = 'wait';
    const askings = rule(bed, () => says);
    const ticks = bed.cards[at]!.acts[0]!.tell;
    const from = bed.state.clock.tick;
    bed.step(ticks, () => {
      expect(bed.bag().card).toBe(-1);
      expect(bed.says).toBe('free');
    });
    expect(askings.map((a) => a.tick)).toEqual(Array.from({ length: ticks }, (_, i) => from + i + 1));
    expect(bed.hazards()).toEqual([]);
    expect(bed.places.took).toEqual([]);
    expect(bed.places.refused).toEqual([]);
    expect(bed.asked).toEqual([]);
    says = 'none';
    bed.step();
    expect(bed.bag().card).toBe(at);
  }, LIMIT_MS);

  it('answered step: the hand says busy, begins no card, lays nothing, and keeps the place the rule took', () => {
    const bed = bedOf({ x: mid(), y: 0 });
    ready(bed, VAULT);
    const askings = rule(bed, () => 'step', beside());
    think(bed);
    expect(askings.length).toBe(1);
    expect(bed.says).toBe('busy');
    expect(bed.bag().card).toBe(-1);
    expect(bed.keys().st).toBe('move');
    expect(bed.e.act).toBeUndefined();
    expect(bed.hazards()).toEqual([]);
    // The place is the double's taking, once, and the hand gave nothing back and asked nothing more.
    expect(bed.places.took).toEqual([bed.state.clock.tick]);
    expect(bed.places.gave).toEqual([]);
    expect(bed.places.stray).toEqual([]);
    expect(bed.held).toBe(true);
    expect(bed.bag().place, 'the hand\'s own note of its place is the host\'s').toBe(true);
    expect(bed.asked.length, 'the way out of the step\'s shapes was the double\'s one asking').toBe(1);
  }, LIMIT_MS);

  it('the step lands: the card begins from the new feet with its whole tell, on the place the rule took, the way out asked anew of the lane as it now lies', () => {
    const rider = { x: mid(), y: 0 };
    const bed = bedOf(rider);
    const at = ready(bed, VAULT);
    let says: Says = 'step';
    const askings = rule(bed, () => says, beside());
    think(bed);
    const took = [...bed.places.took];
    // The rule's walk (LandRule.step) carried him to the point; on the tick it says false the hand thinks.
    bed.e.pos = beside();
    says = 'none';
    bed.step();
    const tick = bed.state.clock.tick;
    expect(bed.bag().card).toBe(at);
    expect(bed.keys().st).toBe('tell');
    expect(bed.places.took, 'no second place').toEqual(took);
    expect(bed.places.gave).toEqual([]);
    expect(bed.held).toBe(true);
    // "Retest the real tell at arrival, using current rider position and aim rules before the true tell
    // locks" (ENEMIES-behaviours.md l.595): the way out is asked of the shapes from the new feet.
    const last = bed.asked[bed.asked.length - 1]!;
    expect(last.tick).toBe(tick);
    expect(last.how).toBe('room');
    // The same lane the rule was shown from that point, its ticks counted from this tick and not the asking's.
    const shown = askings[0]!.moved!;
    const since = tick - askings[0]!.tick;
    expect(since).toBeGreaterThan(0);
    expect(last.laid).toEqual(shown.map((l) => ({ ...l, from: l.from + since, to: l.to + since })));
    // "immediately run the full parent Wind-up from that actual origin ... The step adds time; it never
    // replaces any warning key or time" (l.596): the lane's whole tell from this tick.
    const lane = bed.hazards().filter((h) => h.own['harm'] === true);
    expect(lane.length).toBeGreaterThan(0);
    for (const h of lane) {
      expect(h.tellAt).toBe(tick);
      expect(h.liveAt - tick).toBe(bed.cards[at]!.acts[0]!.tell);
    }
    expect(bed.keys().until - tick).toBe(bed.cards[at]!.acts[0]!.tell);
  }, LIMIT_MS);

  it('the step lands where the card may not begin: the place the rule took is given back on that tick, and the hand holds none', () => {
    const bed = bedOf({ x: mid(), y: 0 });
    ready(bed, VAULT);
    let says: Says = 'step';
    rule(bed, () => says, beside());
    think(bed);
    expect(bed.held).toBe(true);
    // He landed; the rider is past the card's range from there ("otherwise release the reserved place and
    // reposition once free", ENEMIES-behaviours.md l.597).
    bed.e.pos = beside();
    bed.rider(n('range_L') + n('range_L'), 0);
    says = 'none';
    bed.step();
    expect(bed.bag().card).toBe(-1);
    expect(bed.hazards()).toEqual([]);
    expect(bed.places.gave).toEqual([bed.state.clock.tick]);
    expect(bed.places.stray).toEqual([]);
    expect(bed.held).toBe(false);
    expect(bed.bag().place).toBe(false);
    expect(bed.says).toBe('free');
  }, LIMIT_MS);

  it('the Chain-Snare Orbit asks nothing of the rule: it begins as ever', () => {
    const bed = bedOf({ x: half(eliteNumber(ORBIT, 'range_L')), y: 0 });
    const at = ready(bed, ORBIT);
    const askings = rule(bed, () => 'step');
    bed.step();
    expect(bed.bag().card).toBe(at);
    expect(askings).toEqual([]);
  }, LIMIT_MS);

  it('not asked while the module forbids a start, nor while the card cools', () => {
    const bed = bedOf({ x: mid(), y: 0 });
    const at = ready(bed, VAULT);
    const askings = rule(bed, () => 'none');
    bed.may = false;
    bed.step(bed.cards[at]!.acts[0]!.tell);
    expect(askings).toEqual([]);
    bed.may = true;
    bed.bag().cds = bed.bag().cds.map(() => NEVER);
    bed.step(bed.cards[at]!.acts[0]!.tell);
    expect(askings).toEqual([]);
    expect(bed.bag().card).toBe(-1);
  }, LIMIT_MS);

  it('a host that lends no rule\'s start (no rule of the list has one): the card begins as ever', () => {
    const bed = bedOf({ x: mid(), y: 0 });
    const at = ready(bed, VAULT);
    expect(bed.host.ruleStart).toBeUndefined();
    bed.step();
    expect(bed.bag().card).toBe(at);
  }, LIMIT_MS);
});
