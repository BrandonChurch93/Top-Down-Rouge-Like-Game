// The land's shared count of attacks under way (the manager's BUILD-25; ENEMIES-behaviours.md l.38: "Reserve
// one global place and one of that behaviour's places from first tell through last possible damage or active
// spawn cue, including linked attacks", "An elite within range claims the next free place, never steals an
// active one", "Non-damaging buffs count while announced, not while their links sit on screen";
// ENEMIES-elites.md l.17: an elite "obeys the shared `WarningBudget`"). The count is the module's; the hand
// asks `host.place` as its last question on the tick a card would begin and says `host.free` when nothing of
// the card can hurt any more. Each card's own test asks the first tell and the give-back (./bed.ts, prove),
// and the bed asks on every tick of every test of this folder that a mark that hurts holds the place
// (./bed.ts, placeHolds). Here: a refusal, the cards of several strikes and the chained card with a rider who
// is struck, a shot in flight past the recovery, a held body, a body that leaves, a rally and a summon.
import { describe, expect, it, vi } from 'vitest';
import { eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { canHurtNow, half, makeEliteBed, NEVER, runOut, start, stepWhile } from './bed';
import type { EliteBed } from './bed';

/**
 * The time limit of every test of this file that names none beside its own title, in the machine's
 * milliseconds: a named number of its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: none stands on
 * vitest's own; the keeper's row O3634). No test of this file rides the real loop. No number of the game.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** A bed with the rider where the card's "When" has him. */
function bedFor(heading: string, where: (n: (key: string) => number) => number, takes = false): EliteBed {
  const bed = makeEliteBed(heading.slice(heading.indexOf(',') + 1).trim(), takes);
  bed.rider(where((key) => eliteNumber(heading, key)), 0);
  return bed;
}
const mid = (n: (key: string) => number): number => half(n('rangeFrom_L') + n('range_L'));
const far = (n: (key: string) => number): number => n('range_L');
const reach = (n: (key: string) => number): number => n('reach_L');

/** Make the card ready and the other wait, without a step. */
function ready(bed: EliteBed, heading: string): number {
  const at = bed.cards.findIndex((c) => c.heading === heading);
  expect(at).toBeGreaterThanOrEqual(0);
  const bag = bed.bag();
  bag.cds = bag.cds.map((_, i) => (i === at ? 0 : NEVER));
  return at;
}

describe('a place of the land\'s count, asked last and on the tick the card would begin', () => {
  it('no place free: the card does not begin, lays nothing, and the body asks again on every tick', () => {
    const heading = 'Heavy Cleave, Ironclad Captain';
    const bed = bedFor(heading, (n) => half(n('reach_L')));
    const at = ready(bed, heading);
    bed.room = false;
    const from = bed.state.clock.tick;
    const waits = bed.cards[at]!.acts[0]!.tell;
    bed.step(waits);
    expect(bed.bag().card).toBe(-1);
    expect(bed.hazards()).toEqual([]);
    expect(bed.e.act).toBeUndefined();
    expect(bed.keys().st).toBe('move');
    expect(bed.places.took).toEqual([]);
    // A claim lives while the body asked on the tick before: it asks on every tick it is ready.
    expect(bed.places.refused).toEqual(Array.from({ length: waits }, (_, i) => from + 1 + i));
    // A place comes free: the card begins on that tick, and its cooldown has not run while it waited.
    bed.room = true;
    bed.step();
    expect(bed.bag().card).toBe(at);
    expect(bed.places.took).toEqual([from + waits + 1]);
    expect(bed.hazards().length).toBeGreaterThan(0);
  });

  it('the place is not asked while the module forbids a start, nor while the card\'s own "When" is not met', () => {
    const heading = 'Heavy Cleave, Ironclad Captain';
    const bed = bedFor(heading, (n) => half(n('reach_L')));
    ready(bed, heading);
    bed.room = false;
    bed.may = false;
    bed.step();
    expect(bed.places.refused, 'mayStart is asked before the place').toEqual([]);
    bed.may = true;
    bed.rider(eliteNumber(heading, 'reach_L') + eliteNumber(heading, 'reach_L'), 0);
    bed.step();
    expect(bed.places.refused, 'the "When" is asked before the place').toEqual([]);
    bed.rider(half(eliteNumber(heading, 'reach_L')), 0);
    bed.step();
    expect(bed.places.refused).toEqual([bed.state.clock.tick]);
  });
});

describe('one place a body, to the last possible damage', () => {
  for (const [heading, where] of [
    ['Triple Briar Lunge, Alpha Dire Wolf', mid],
    ['Tri-Orb Barrage, Brimstone Warlock', mid],
    ['Twin-Blade Rush, Dread Champion', far],
  ] as const) {
    it(`${heading}: a rider who is struck, and the place is one from the first tell to the last strike`, () => {
      const bed = bedFor(heading, where, true);
      const at = start(bed, heading);
      const began = bed.state.clock.tick;
      let last = began;
      const strikes: number[] = [];
      const seen = runOut(bed, at, () => {
        const tick = bed.state.clock.tick;
        // A mark that hurts lies, a tell is shown, or the body turns to its next strike or its chained card.
        if (canHurtNow(bed) || bed.keys().st === 'tell' || bed.bag().st === 'pivot' || bed.bag().st === 'chain') last = tick;
        if (bed.e.act?.state === 'strike' && bed.e.act.since === tick) strikes.push(tick);
      });
      expect(bed.hits.length, 'the rider is struck').toBeGreaterThan(0);
      expect(strikes.length, 'a card of more strikes than one').toBeGreaterThan(1);
      expect(bed.places.took).toEqual([began]);
      expect(bed.places.gave.length).toBe(1);
      // Not before the last strike began, nor while a mark that hurts lies; and no later than the body's next
      // thought after that (a mark the rider spends after the body thought is seen gone a tick later).
      expect(bed.places.gave[0]).toBeGreaterThan(Math.max(last, strikes[strikes.length - 1]!));
      expect(bed.places.gave[0]).toBeLessThanOrEqual(last + 1 + 1);
      expect(seen.end).toBeGreaterThan(0);
    });
  }

  it('a shot in flight holds the place past the recovery (Sunburst Split-Orb)', () => {
    const heading = 'Sunburst Split-Orb, Sun-Priestess';
    const bed = bedFor(heading, far);
    const at = start(bed, heading);
    const began = bed.state.clock.tick;
    let flew = 0;
    const seen = runOut(bed, at, () => {
      if (bed.bag().card < 0 && canHurtNow(bed)) {
        flew++;
        expect(bed.held).toBe(true);
      }
    });
    expect(flew, 'shots fly after the card has ended').toBeGreaterThan(0);
    expect(bed.places.took).toEqual([began]);
    expect(bed.places.gave).toEqual([seen.end + flew]);
  });

  it('a held body keeps its place through its tell, and a body held past its shots gives it back when the last ends', () => {
    const heading = 'Crystal Hail Fan, Blizzard Caller';
    const bed = bedFor(heading, mid);
    start(bed, heading);
    const began = bed.state.clock.tick;
    const tell = bed.cards.find((c) => c.heading === heading)!.acts[0]!.tell;
    bed.e.stunUntil = bed.state.clock.tick + 1 + tell;
    bed.step(tell);
    expect(bed.keys().st).toBe('tell');
    expect(bed.held).toBe(true);
    expect(bed.places.gave).toEqual([]);
    // Thawed, it shoots; then held again for good: the shots fly on and end, and the place is free though the
    // body has not thought since.
    stepWhile(bed, () => !canHurtNow(bed) || bed.hazards().some((h) => h.phase === 'tell'), () => bed.step(), 'thawed and his shots let fly');
    bed.e.stunUntil = NEVER;
    const st = bed.keys().st;
    let last = bed.state.clock.tick;
    for (let i = 0; i < bed.cards[0]!.cooldown + bed.cards[1]!.cooldown && bed.held; i++) {
      bed.step(1, () => { if (canHurtNow(bed)) last = bed.state.clock.tick; });
    }
    expect(bed.keys().st, 'the body has not thought').toBe(st);
    expect(bed.bag().card).toBeGreaterThanOrEqual(0);
    expect(bed.places.took).toEqual([began]);
    expect(bed.places.gave).toEqual([last + 1]);
  });

  it('a body that leaves in its tell says nothing: the module frees the place of a body that is gone', () => {
    const heading = 'Heavy Cleave, Ironclad Captain';
    const bed = bedFor(heading, (n) => half(n('reach_L')));
    start(bed, heading);
    expect(bed.held).toBe(true);
    bed.leave();
    expect(bed.bag().place).toBe(false);
    expect(bed.places.gave).toEqual([]);
  });
});

describe('a card of no damage holds its place while announced', () => {
  it('a rally gives the place back on the strike\'s first tick, its links still on (Shield-Wall Rally)', () => {
    const heading = 'Shield-Wall Rally, Ironclad Captain';
    const bed = bedFor(heading, reach);
    bed.regular(half(eliteNumber(heading, 'reach_L')), 0);
    const at = start(bed, heading);
    const began = bed.state.clock.tick;
    const tell = bed.cards[at]!.acts[0]!.tell;
    bed.step(tell - 1);
    expect(bed.held, 'held to the tell\'s last tick').toBe(true);
    expect(bed.links).toEqual([]);
    bed.step();
    expect(bed.places.gave).toEqual([began + tell]);
    expect(bed.links.length).toBeGreaterThan(0);
    expect(bed.links.every((l) => l.until > bed.state.clock.tick), 'the links sit on').toBe(true);
  });

  it('a zone that stays holds no place after its tell (Solar Standard)', () => {
    const heading = 'Solar Standard, Sun-Priestess';
    const bed = bedFor(heading, reach);
    bed.regular(half(eliteNumber(heading, 'reach_L')), 0);
    const at = start(bed, heading);
    const began = bed.state.clock.tick;
    bed.step(bed.cards[at]!.acts[0]!.tell);
    expect(bed.places.gave).toEqual([began + bed.cards[at]!.acts[0]!.tell]);
    expect(bed.bag().zone, 'the zone stands').not.toBeNull();
    expect(bed.held).toBe(false);
  });

  for (const [heading, where] of [
    ['Kennel Call, Houndmaster', mid],
    ['Briar Ring Call, Elder Briar Witch', far],
    ['Drift Summon, Blizzard Caller', far],
    ['Cinder Muster, Brimstone Warlock', far],
  ] as const) {
    it(`${heading}: the place is held to the births and no longer`, () => {
      const bed = bedFor(heading, where);
      const at = start(bed, heading);
      const began = bed.state.clock.tick;
      let born = -1;
      runOut(bed, at, () => {
        if (bed.children.length > 0 && born < 0) born = bed.state.clock.tick;
        if (bed.children.length === 0) expect(bed.held, 'held until the births').toBe(true);
      });
      expect(born).toBeGreaterThan(began);
      const all = bed.children.length;
      expect(bed.places.took).toEqual([began]);
      expect(bed.places.gave).toEqual([born]);
      expect(all, 'every birth of the call is made on the tick the place is given back').toBe(bed.children.filter((c) => c.spawnTick <= born).length);
    });
  }
});

// The HUD's guard for a start by a body that still holds its place (src/sim/enemies/frame.ts, Host.clear:
// "for a card's START by a body that still holds its place of the land, where `place` is not asked again (a
// start while its last card's marks still warn ...)", "`laid`: the shapes the card would lay that hurt",
// "False: it does not begin on this tick. Nothing is taken, noted or told: the body is not ready, and asks
// again on a later tick"; ENEMIES-behaviours.md l.37: "Attack attempts blocked by walls, obscured by UI, or
// denied by pacing do not enter wind-up"). The bed's host lends no such word of its own; a test here lends it.
describe('a start by a body that still holds its place asks the HUD\'s guard (Host.clear)', () => {
  /** A test of this file's that plays a card out has its own limit (the lead's three rules of Dec 4, 2026, 1:22 AM MT). */
  const LIMIT_MS = 60_000;
  const CLEAVE = 'Glacial Cleave, Frost Giant Jarl';
  const DRAG = 'Frost-Wake Drag, Frost Giant Jarl';
  /** Where the Cleave's "When" has the rider (./bed, PLAYS: as in the card's own test). */
  const near = (n: (key: string) => number): number => half(n('range_L'));

  /**
   * The Jarl's Glacial Cleave played to its recovery's end, a mark of it that hurts still on the ground (the
   * place is his yet), the rider where the Drag's "When" has him, and the Drag ready on the next tick.
   */
  const lingering = (): { bed: EliteBed; drag: number } => {
    const bed = bedFor(CLEAVE, near);
    start(bed, CLEAVE);
    const most = bed.cards.reduce((sum, c) => sum + c.cooldown, 0);
    for (let i = 0; i < most && bed.bag().card >= 0; i++) bed.step();
    expect(bed.bag().card).toBe(-1);
    expect(canHurtNow(bed), 'a mark of the Cleave hurts after the card has ended').toBe(true);
    expect(bed.held).toBe(true);
    expect(bed.bag().place).toBe(true);
    bed.rider(bed.e.pos.x + mid((key) => eliteNumber(DRAG, key)), bed.e.pos.y);
    return { bed, drag: ready(bed, DRAG) };
  };

  it('the control, a host that lends no such word: the Drag begins on the place the body holds, and the way out is asked', () => {
    const { bed, drag } = lingering();
    const took = [...bed.places.took];
    bed.step();
    expect(bed.bag().card).toBe(drag);
    expect(bed.places.took).toEqual(took);
    expect(bed.asked[bed.asked.length - 1]!.how).toBe('room');
  }, LIMIT_MS);

  it('the guard says no: the card does not begin and lays nothing, the way out is not asked, and the body asks again on every tick; the guard says yes: it begins on that tick, on the place it held', () => {
    const { bed, drag } = lingering();
    const clears: { tick: number; laid: number }[] = [];
    let lets = false;
    bed.host.clear = (_e, laid) => {
      clears.push({ tick: bed.state.clock.tick, laid: laid.length });
      return lets;
    };
    const took = [...bed.places.took];
    const asked = bed.asked.length;
    const drags = (): number => bed.hazards().filter((h) => h.card === DRAG).length;
    const from = bed.state.clock.tick + 1;
    // Two ticks under the guard's no, the Cleave's mark still on the ground (the place is still his).
    bed.step();
    bed.step();
    expect(canHurtNow(bed)).toBe(true);
    expect(bed.bag().card).toBe(-1);
    expect(drags()).toBe(0);
    expect(clears.map((c) => c.tick)).toEqual([from, from + 1]);
    // What the guard is handed: the shapes the card would lay that hurt.
    for (const c of clears) expect(c.laid).toBeGreaterThan(0);
    expect(bed.asked.length, 'the way out is not asked of a card the guard refused').toBe(asked);
    expect(bed.places.took).toEqual(took);
    expect(bed.held).toBe(true);
    lets = true;
    bed.step();
    expect(bed.bag().card).toBe(drag);
    expect(drags()).toBeGreaterThan(0);
    expect(bed.places.took, 'no second place is asked').toEqual(took);
    expect(bed.asked[bed.asked.length - 1]!.how).toBe('room');
  }, LIMIT_MS);
});
