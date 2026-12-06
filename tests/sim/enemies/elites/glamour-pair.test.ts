// The Huntsman of the Glade and the land's Fae Glamour, THE PAIR, in the real enemies module (../driver.ts):
// game-plan/ENEMIES-elites.md l.437 to l.441; game-plan/ENEMIES-behaviours.md l.594 to l.601 ("The Huntsman
// ... use the same formula, cues, timing, caps and cancellation rules"); the mapper's rows O451 ('copyStep'),
// O479 and O643.
// The pair has two sides, by two owners. The hand's (this folder: ./glamour-step.test.ts holds it against a
// double): where the Spear-Vault is ready, it asks the frame's Host.ruleStart and does as it is answered.
// The rule's (src/sim/enemies/glamour.ts, the land rules' agent's): its list of carriers. The rule is one
// and stands in that file alone; nothing of it is written here or in the hand.
// WHICH TESTS RUN: the rule says itself whether the Huntsman carries it (`carriesGlamour`). While it says no,
// the one test of "until the rule names him" runs, and the tests of the pair are SKIPPED and counted so; once
// the rule's owner's line is in the tree, the pair's tests run and that one is skipped. No test here is
// loosened by the answer: each side of the fork asks all of its own.
import { describe, expect, it } from 'vitest';
import type { Enemy, Hazard, SimEvent, Vec } from '../../../../src/sim/contract/index';
import { bagOf, cardsOfElite, eliteNumber } from '../../../../src/sim/enemies/elites/index';
import type { Card, EliteBag } from '../../../../src/sim/enemies/elites/index';
import { COPY, carriesGlamour, copyOf, copyOffset, formed, glamourMeasures, glamourStage } from '../../../../src/sim/enemies/glamour';
import { makeBed } from '../driver';
import type { Bed } from '../driver';
import { atWindowItself, idByName, NEVER } from './bed';

/** The time limit of each test of this file, its own: a bed of the real enemies module is stepped. */
const LIMIT_MS = 240_000;

const ELITE = 'Huntsman of the Glade';
const VAULT = 'Glamour Spear-Vault, Huntsman of the Glade';
const n = (key: string): number => eliteNumber(VAULT, key);

/** A bed on the Huntsman's own land, at the level where the elites' veterans begin (past every lesson). */
function bedAt(): Bed {
  const bed = atWindowItself(makeBed());
  const land = Number(idByName(ELITE).land.replace(/\D/g, ''));
  bed.state.meta.level = { ...bed.state.meta.level, land, level: bed.data.number('elite_veteran_from_level') };
  return bed;
}
const cards = (bed: Bed): Card[] => cardsOfElite((s) => bed.ctx.ticks(s), bed.data.stepHz, ELITE, true);
const vaultOf = (bed: Bed): number => cards(bed).findIndex((c) => c.heading === VAULT);
const bag = (bed: Bed, e: Enemy): EliteBag => bagOf(e, cards(bed).length);
const graceTicks = (bed: Bed): number => bed.ctx.ticks(bed.data.number('arrival_grace_s'));
const appearTicks = (bed: Bed): number => bed.ctx.ticks(glamourMeasures().appear);
const stepTicks = (bed: Bed): number => Math.max(1, bed.ctx.ticks(glamourMeasures().step));
const centre = (h: Hazard): Vec => (h.shape.kind === 'circle' ? { x: h.shape.x, y: h.shape.y } : { x: Number.NaN, y: Number.NaN });
const gap = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);
/** The marks of the hand's own cards that lie. */
const marks = (bed: Bed, e: Enemy): Hazard[] => bed.state.hazards.filter((h) => h.ownerId === e.id && h.own['elite'] === true && h.phase !== 'spent');
/** Every copy the rule laid for the body that still stands. */
const copies = (bed: Bed, e: Enemy): Hazard[] => bed.state.hazards.filter((h) => h.ownerId === e.id && h.own['hand'] === COPY && h.phase !== 'spent');
const steps = (bed: Bed, e: Enemy): SimEvent[] => bed.events.filter((ev) => ev.type === 'enemyBeat' && ev.beat === 'copyStep' && ev.id === e.id);
/** In the card's range from a point: its "When" of the distance (l.437, "Rider within ... L"). */
const inRange = (bed: Bed, from: Vec): boolean => {
  const d = gap(from, bed.state.rider.pos);
  return d >= n('rangeFrom_L') && d <= n('range_L');
};

/** He comes on past the Spear-Vault's range, both his cards held back. */
function arrive(bed: Bed): Enemy {
  const rider = bed.state.rider.pos;
  const e = bed.put(idByName(ELITE).id, 'namedElite', { x: rider.x + n('range_L') + n('rangeFrom_L'), y: rider.y });
  bag(bed, e).cds = bag(bed, e).cds.map(() => NEVER);
  return e;
}

/**
 * Step, the cards held back, until his copy stands whole and the card may begin from the copy's point; then
 * the Spear-Vault comes due. The copy as it stood on that tick.
 */
function due(bed: Bed, e: Enemy): Hazard {
  // A bound of the test, not of the game: his grace, the copy's threading in, and his walk across the range.
  let guard = graceTicks(bed) + appearTicks(bed) + cards(bed).reduce((sum, c) => sum + c.cooldown, 0);
  let h = copyOf(bed.state, e);
  while (!(h && formed(bed.state, h) && inRange(bed, centre(h))) && guard-- > 0) {
    bed.step();
    h = copyOf(bed.state, e);
  }
  expect(h, 'his copy stands').toBeDefined();
  expect(formed(bed.state, h!), 'whole').toBe(true);
  expect(inRange(bed, centre(h!)), 'and the Spear-Vault may begin from its point').toBe(true);
  bag(bed, e).cds[vaultOf(bed)] = bed.state.clock.tick;
  return h!;
}

const probe = bedAt();
const NAMED = carriesGlamour(probe.ctx, probe.put(idByName(ELITE).id, 'namedElite', { ...probe.state.rider.pos }));

describe.runIf(NAMED)('the pair: the Huntsman carries the land\'s Fae Glamour (ENEMIES-elites.md l.437 to l.441)', () => {
  it('after his grace one copy threads in beside him, its offset the rule\'s own of his radius; it is no mark of the hand, takes no place and sends no step', () => {
    const bed = bedAt();
    const e = arrive(bed);
    bed.step(graceTicks(bed) + appearTicks(bed) + 1);
    expect(glamourStage(e)).toBe('copy');
    expect(copies(bed, e).length).toBe(1);
    const h = copyOf(bed.state, e)!;
    // "`max(GlamourOffset ..., 2 x enemy_elite_body_radius_L + GlamourClearance ...)`" (l.437): the rule's
    // own offset of this body, whose radius is the elites'.
    expect(e.radius).toBe(bed.data.number('enemy_elite_body_radius_L'));
    expect(gap(centre(h), e.pos)).toBeCloseTo(copyOffset(e));
    expect(copyOffset(e)).toBeCloseTo(Math.max(glamourMeasures().offset, e.radius + e.radius + glamourMeasures().clearance));
    expect(h.effect).toBe('none');
    expect(marks(bed, e)).toEqual([]);
    expect(e.ai['place']).toBeUndefined();
    expect(bag(bed, e).place).toBe(false);
    expect(steps(bed, e)).toEqual([]);
  }, LIMIT_MS);

  it('the Spear-Vault comes due with the copy whole: the step begins on that tick ("copyStep", once, his own id), the one place is taken then, and no card and no mark is his until he lands', () => {
    const bed = bedAt();
    const e = arrive(bed);
    due(bed, e);
    bed.step();
    const began = bed.state.clock.tick;
    expect(glamourStage(e)).toBe('step');
    // "lock the copy's current ground point" (ENEMIES-behaviours.md l.595): where it stands as the step begins.
    const point = centre(copyOf(bed.state, e)!);
    expect(steps(bed, e).length).toBe(1);
    expect(steps(bed, e)[0]).toMatchObject({ id: e.id, body: e.body });
    // "reserves the attack place" (l.438): the land's count holds it from this tick, and the hand knows it.
    expect(e.ai['place']).toBeDefined();
    const place = e.ai['place'];
    expect(bag(bed, e).place).toBe(true);
    expect(bag(bed, e).card).toBe(-1);
    expect(e.ai['st']).toBe('move');
    expect(e.act).toBeUndefined();
    expect(marks(bed, e)).toEqual([]);
    // The walk: "zero body touch during the step" (l.438), the place his own on every tick of it, no mark.
    for (let i = 1; i < stepTicks(bed); i++) {
      bed.step();
      expect(glamourStage(e)).toBe('step');
      expect(gap(centre(copyOf(bed.state, e)!), point), 'the point is locked').toBeCloseTo(0);
      expect(e.contact).toBe(false);
      expect(e.ai['place']).toBe(place);
      expect(bag(bed, e).card).toBe(-1);
      expect(marks(bed, e)).toEqual([]);
    }
    // "popping the copy at P3 and immediately locking the full unshortened ... Charge lane from that true new
    // origin (the step adds time before W1 and never shortens the tell ...)" (l.438).
    bed.step();
    const tick = bed.state.clock.tick;
    expect(tick - began).toBe(stepTicks(bed));
    expect(gap(e.pos, point)).toBeCloseTo(0);
    expect(copies(bed, e)).toEqual([]);
    expect(bag(bed, e).card).toBe(vaultOf(bed));
    expect(e.ai['st']).toBe('tell');
    expect(e.act?.card).toBe(VAULT);
    const tell = cards(bed)[vaultOf(bed)]!.acts[0]!.tell;
    const lane = marks(bed, e).filter((m) => m.own['harm'] === true);
    expect(lane.length).toBeGreaterThan(0);
    for (const m of lane) {
      expect(m.tellAt).toBe(tick);
      expect(m.liveAt - tick).toBe(tell);
    }
    expect(bag(bed, e).lock!.ox).toBeCloseTo(point.x);
    expect(bag(bed, e).lock!.oy).toBeCloseTo(point.y);
    // One place for the step and the card: the one taken when the step began.
    expect(e.ai['place']).toBe(place);
    // And it is given back as any card's: by the card's end the land's count holds none of his.
    const c = cards(bed)[vaultOf(bed)]!;
    bed.step(tell + c.acts[0]!.strike + c.recovery + 1);
    expect(e.ai['place']).toBeUndefined();
    expect(bag(bed, e).place).toBe(false);
    // Once per life (l.437): the next Spear-Vault is the plain one.
    expect(glamourStage(e)).toBe('over');
    expect(steps(bed, e).length).toBe(1);
  }, LIMIT_MS);

  it('he lands where the Spear-Vault may not begin: no card, and the place the step took is given back on that tick', () => {
    const bed = bedAt();
    const e = arrive(bed);
    due(bed, e);
    bed.step();
    expect(glamourStage(e)).toBe('step');
    expect(e.ai['place']).toBeDefined();
    // The rider is gone past the card's range while he walks ("otherwise release the reserved place and
    // reposition once free", ENEMIES-behaviours.md l.597).
    bed.state.rider.pos = { x: bed.state.rider.pos.x - n('range_L') - n('range_L'), y: bed.state.rider.pos.y };
    bed.state.rider.prev = { ...bed.state.rider.pos };
    bed.step(stepTicks(bed));
    expect(glamourStage(e)).toBe('over');
    expect(inRange(bed, e.pos)).toBe(false);
    expect(bag(bed, e).card).toBe(-1);
    expect(marks(bed, e)).toEqual([]);
    expect(e.ai['place']).toBeUndefined();
    expect(bag(bed, e).place).toBe(false);
  }, LIMIT_MS);

  // The walk (the land rules' owner's ask of Dec 4, 2026, 6:36 AM MT; ENEMIES-behaviours.md l.595: "test the
  // fully formed copy's position first, rather than requiring the original feet to be in range"). His copy
  // stands beside him, across his way, so on a straight walk at a rider who stands its point comes into the
  // card's range after his feet do. The rule's side is its own test (../glamour.test.ts, "on a straight walk at
  // a standing rider the rule waits ..."); here the pair, the module walking him and the hand asking: while
  // the rule waits the hand begins no card and says he is free to walk on (Host.ruleStart 'wait').
  it('on a straight walk at a rider who stands, the Spear-Vault ready all the way: while his feet are in range and his copy\'s point is not, no card begins, no place is taken and he walks on; on the first tick the point is in range he steps, and the Spear-Vault begins from where the copy stood', () => {
    const bed = bedAt();
    const rider = bed.state.rider.pos;
    // Twice the card's range away: his grace and the copy's threading in are over before his feet are in range.
    const e = bed.put(idByName(ELITE).id, 'namedElite', { x: rider.x + n('range_L') + n('range_L'), y: rider.y });
    bag(bed, e).cds = bag(bed, e).cds.map((_, i) => (i === vaultOf(bed) ? bed.state.clock.tick : NEVER));
    // A bound of the test, not of the game: his grace, the copy's threading in, and his walk across the range.
    let guard = graceTicks(bed) + appearTicks(bed) + cards(bed).reduce((sum, c) => sum + c.cooldown, 0);
    let waited = 0;
    let was = gap(e.pos, rider);
    while (glamourStage(e) !== 'step' && guard-- > 0) {
      bed.step();
      const h = copyOf(bed.state, e);
      const now = gap(e.pos, rider);
      // No card of his begins on the walk: not from his feet, in range or out of it.
      expect(bag(bed, e).card, `tick ${bed.state.clock.tick}`).toBe(-1);
      expect(marks(bed, e)).toEqual([]);
      if (glamourStage(e) === 'step') break;
      expect(e.ai['place'], 'no place is taken while the rule waits').toBeUndefined();
      expect(steps(bed, e)).toEqual([]);
      if (inRange(bed, e.pos)) {
        // His feet are in range: the copy stands whole, its point is not in range yet, and he walks on nearer.
        expect(h && formed(bed.state, h), 'his copy stands whole before his feet are in range').toBe(true);
        expect(inRange(bed, centre(h!)), 'the rule waits for the point alone').toBe(false);
        expect(now, 'he walks on').toBeLessThan(was);
        expect(e.ai['st']).toBe('move');
        waited += 1;
      }
      was = now;
    }
    expect(waited, 'ticks with his feet in range and the point not').toBeGreaterThan(0);
    // The first tick the point is in range: the step, once, with the one place.
    expect(glamourStage(e)).toBe('step');
    const point = centre(copyOf(bed.state, e)!);
    expect(inRange(bed, point)).toBe(true);
    expect(steps(bed, e).length).toBe(1);
    expect(e.ai['place']).toBeDefined();
    bed.step(stepTicks(bed));
    // He stands where the copy stood, and the Spear-Vault is told from there.
    expect(gap(e.pos, point)).toBeCloseTo(0);
    expect(bag(bed, e).card).toBe(vaultOf(bed));
    expect(e.ai['st']).toBe('tell');
    expect(bag(bed, e).lock!.ox).toBeCloseTo(point.x);
    expect(bag(bed, e).lock!.oy).toBeCloseTo(point.y);
    expect(steps(bed, e).length).toBe(1);
  }, LIMIT_MS);
});

describe.runIf(!NAMED)('until the rule names him (src/sim/enemies/glamour.ts, its owner\'s list): the Spear-Vault is the plain rush', () => {
  it('on his own land no copy shows beside him and no step is sent; the card begins from his feet when it is ready and in range', () => {
    const bed = bedAt();
    const e = arrive(bed);
    bed.step(graceTicks(bed) + appearTicks(bed) + 1);
    expect(glamourStage(e)).toBe('none');
    expect(copies(bed, e)).toEqual([]);
    let guard = cards(bed).reduce((sum, c) => sum + c.cooldown, 0);
    while (!inRange(bed, e.pos) && guard-- > 0) bed.step();
    expect(inRange(bed, e.pos)).toBe(true);
    bag(bed, e).cds[vaultOf(bed)] = bed.state.clock.tick;
    const stood = { ...e.pos };
    bed.step();
    expect(bag(bed, e).card).toBe(vaultOf(bed));
    expect(gap(e.pos, stood)).toBeCloseTo(0);
    expect(bag(bed, e).lock!.ox).toBeCloseTo(stood.x);
    expect(bag(bed, e).lock!.oy).toBeCloseTo(stood.y);
    expect(steps(bed, e)).toEqual([]);
    expect(copies(bed, e)).toEqual([]);
  }, LIMIT_MS);
});
