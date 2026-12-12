// THE SIGN THAT A MARK'S BLAST CAME, by what the watcher of this land's rides saw (signs.ts, burstSeen;
// ride.ts, SeenHazard.lastHits, leftTick, leftHits).
// WHY (MEASURED Dec 10, 2026, 10:44 to 10:50 AM MT, on trial/t64-join 932aadc7, the kiter's ride of the
// third level, the Rotcap Sporemother's lob laid on tick 53223): its last ring turned live on clock 53331
// and was spent on the same clock by the rider's takeHits (src/sim/rider/index.ts, "if (h.once) spend(h)"):
// its blast landed on the kiter on its first live tick. The watcher reads between two steps: it last saw
// the ring in its tell and never live, and level-3-kiter.test.ts read "never seen live" as "never burst"
// and asked no cloud of that lob. The cloud was there, by the plan (game-plan/boss-cards/
// LA2-blackwood-weald.md l.87: "The last Bo1 ring's 1.4 L radius remains a cloud ... from impact").
// HELD HERE, on a mark laid in the enemies' own bed and read by the land's own watcher tick by tick, the
// rider's part played as his takeHits has it (his own word `spend`, and his count of hits taken):
//   1. a mark that lands on the rider on its first live tick is never seen live, and its blast came;
//   2. a mark seen live: its blast came;
//   3. a mark taken off in its tell before its live tick: no blast, though a hit of another's is counted;
//   4. a mark that leaves the list on its live tick with no hit counted (its maker took it off): no blast;
//   5. a mark that still stands in its tell: no blast;
//   6. a mark the Iron Bulwark turned into 0 on its first live tick is never seen live, no hit is counted,
//      and its blast came (THE RULINGS of the lead, Dec 10, 2026, 9:53 and 11:02 AM MT, rows O2717 and
//      O2720: "a hit that the shield turns into 0 is a landed hit of 0 and starts safety_after_hit_s and
//      contact_damage_interval_s"; "a shot of one hit that the Iron Bulwark blocks is spent as on a landed
//      hit"). MEASURED by the rider's builder on his 44d9a601 (2:50 PM MT that day): the lob laid on tick
//      48014 of the kiter's ride of the third level, "3 rings of 3, its last never seen live: its clouds:
//      expected 1 to be +0". The rider's part is played as his 44d9a601 has it (src/sim/rider/index.ts,
//      startClocks: the clock of safety set, no count of a landed hit).
// No test of this file is about the view: the bed is laid at the view of 1 by name. The mark's times and
// its size are the lob's own, read from the kit by name; no number of the game is typed.
import { describe, expect, it } from 'vitest';
import { NO_TICK, ticksOf } from '../../../src/sim/index';
import { addHazard } from '../../../src/sim/contract/index';
import type { Hazard } from '../../../src/sim/contract/index';
import { bombardierKit } from '../../../src/sim/boss/bombardier';
import { spend } from '../../../src/sim/rider/words';
import { VIEW_OF_ONE, makeBed } from '../../sim/enemies/driver';
import type { Bed } from '../../sim/enemies/driver';
import { data } from '../../sim/integration/bed';
import { Watcher, land } from './ride';
import type { SeenHazard } from './ride';
import { NONE, ONE, burstSeen } from './signs';

/** The limit of each test of this file: it reads the pack and the kit. */
const PACK_MS = 60_000;
/** The name of the test's own mark: no attack of the game. */
const MADE = 'a made ring of the test';
const lob = bombardierKit(data, land.number).lob;
const TELL = ticksOf(lob.windupS);
const STRIKE = ticksOf(lob.strikeS);

interface Laid { bed: Bed; watcher: Watcher; mark: Hazard; seen: () => SeenHazard }

/** A bed of the enemies' own with one made ring on the rider's place, in its tell; the watcher reads it. */
function laid(): Laid {
  const bed = makeBed(undefined, VIEW_OF_ONE);
  const watcher = new Watcher({ inputs: () => [] });
  const tick = bed.state.clock.tick;
  const rider = bed.state.rider.pos;
  const mark = addHazard(bed.state, {
    ownerId: NO_TICK, owner: 'enemies', attack: MADE, class: lob.class, phase: 'tell',
    shape: { kind: 'circle', x: rider.x, y: rider.y, r: lob.radiusL }, liveAt: tick + TELL, endAt: tick + TELL + STRIKE, once: true, own: {},
  });
  return { bed, watcher, mark, seen: () => watcher.seen.hazards.find((h) => h.attack === MADE)! };
}

/**
 * One tick as the loop has it for this mark: the watcher reads, the clock steps, the enemies' move turns
 * the mark's phase, the rider's part (`lands`: a live `once` mark that lands is spent by his own word and
 * the hit is counted, src/sim/rider/index.ts takeHits; `turned`: a live `once` mark the Iron Bulwark turns
 * into 0 is spent by the same word, the clock of safety is started and no hit is counted; `other`: a hit of
 * another's is counted), the clean-up.
 */
function tick(l: Laid, part: { lands?: boolean; turned?: boolean; other?: boolean } = {}): void {
  l.watcher.inputs(l.bed.state);
  l.bed.state.clock.tick += ONE;
  l.bed.ctx.modules.enemies.move(l.bed.state, l.bed.ctx);
  if (part.lands === true && l.mark.phase === 'live') {
    spend(l.mark);
    l.bed.state.stats.hitsTaken += ONE;
  }
  if (part.turned === true && l.mark.phase === 'live') {
    spend(l.mark);
    l.bed.state.rider.safetyUntil = l.bed.state.clock.tick + ticksOf(data.number('safety_after_hit_s'));
  }
  if (part.other === true) l.bed.state.stats.hitsTaken += ONE;
  l.bed.ctx.modules.enemies.cleanUp(l.bed.state, l.bed.ctx);
}

/** Ticks to the read on the mark's last tick of tell: the next step turns it live. */
function toLastTell(l: Laid): void {
  for (let i = NONE; i < TELL && l.bed.state.clock.tick < l.mark.liveAt - ONE; i++) tick(l);
  expect(l.bed.state.clock.tick).toBe(l.mark.liveAt - ONE);
  expect(l.mark.phase).toBe('tell');
}

describe('the sign that a mark\'s blast came, by what the watcher saw (LA2-blackwood-weald.md l.87 "from impact"; MEASURED on trial/t64-join 932aadc7)', () => {
  it('the bed: the lob\'s tell and its strike are each a tick or more, and the made ring stands in its tell', { timeout: PACK_MS }, () => {
    expect(TELL).toBeGreaterThan(ONE);
    expect(STRIKE).toBeGreaterThan(NONE);
    const l = laid();
    tick(l);
    expect(l.seen().lastPhase).toBe('tell');
    expect(l.seen().leftTick).toBe(NO_TICK);
  });

  it('a mark that lands on the rider on its first live tick is never seen live, and its blast came', { timeout: PACK_MS }, () => {
    const l = laid();
    toLastTell(l);
    tick(l, { lands: true });
    l.watcher.inputs(l.bed.state);
    const seen = l.seen();
    expect(l.bed.state.hazards.some((h) => h.id === l.mark.id), 'spent in the step it turned live, and cleaned').toBe(false);
    expect(seen.liveSeen, 'the watcher never saw it live').toBe(NO_TICK);
    expect(seen.lastPhase).toBe('tell');
    expect(seen.lastTick).toBe(l.mark.liveAt - ONE);
    expect(seen.leftTick, 'gone on the read of its live tick').toBe(l.mark.liveAt);
    expect(seen.leftHits - seen.lastHits, 'the rider\'s hits counted over that step').toBe(ONE);
    expect(burstSeen(seen), 'its blast came').toBe(true);
  });

  it('a mark seen live: its blast came', { timeout: PACK_MS }, () => {
    const l = laid();
    toLastTell(l);
    tick(l);
    tick(l, { lands: true });
    l.watcher.inputs(l.bed.state);
    expect(l.seen().liveSeen).toBe(l.mark.liveAt);
    expect(burstSeen(l.seen())).toBe(true);
  });

  it('a mark taken off in its tell before its live tick, a hit of another\'s counted on that step: no blast', { timeout: PACK_MS }, () => {
    const l = laid();
    tick(l);
    expect(l.bed.state.clock.tick).toBeLessThan(l.mark.liveAt - ONE);
    l.mark.phase = 'spent';
    tick(l, { other: true });
    l.watcher.inputs(l.bed.state);
    const seen = l.seen();
    expect(seen.leftTick).not.toBe(NO_TICK);
    expect(seen.leftTick).toBeLessThan(l.mark.liveAt);
    expect(seen.leftHits).toBeGreaterThan(seen.lastHits);
    expect(burstSeen(seen)).toBe(false);
  });

  it('a mark that leaves the list on its live tick with no hit counted (its maker took it off): no blast', { timeout: PACK_MS }, () => {
    const l = laid();
    toLastTell(l);
    l.mark.phase = 'spent';
    tick(l);
    l.watcher.inputs(l.bed.state);
    const seen = l.seen();
    expect(seen.leftTick).toBe(l.mark.liveAt);
    expect(seen.leftHits).toBe(seen.lastHits);
    expect(seen.leftSafe, 'no clock of safety started over that step').toBe(seen.lastSafe);
    expect(burstSeen(seen)).toBe(false);
  });

  it('a mark that still stands in its tell: no blast', { timeout: PACK_MS }, () => {
    const l = laid();
    toLastTell(l);
    l.watcher.inputs(l.bed.state);
    expect(l.seen().leftTick).toBe(NO_TICK);
    expect(burstSeen(l.seen())).toBe(false);
  });

  it('a mark the Iron Bulwark turned into 0 on its first live tick is never seen live, no hit is counted, and its blast came (the lead\'s rulings O2717 and O2720)', { timeout: PACK_MS }, () => {
    const l = laid();
    toLastTell(l);
    tick(l, { turned: true });
    l.watcher.inputs(l.bed.state);
    const seen = l.seen();
    expect(l.bed.state.hazards.some((h) => h.id === l.mark.id), 'spent in the step it turned live, and cleaned').toBe(false);
    expect(seen.liveSeen, 'the watcher never saw it live').toBe(NO_TICK);
    expect(seen.lastPhase).toBe('tell');
    expect(seen.lastTick).toBe(l.mark.liveAt - ONE);
    expect(seen.leftTick, 'gone on the read of its live tick').toBe(l.mark.liveAt);
    expect(seen.leftHits, 'no hit of the rider\'s counted over that step').toBe(seen.lastHits);
    expect(seen.leftSafe, 'the clock of safety started over that step').toBeGreaterThan(seen.lastSafe);
    expect(burstSeen(seen), 'its blast came').toBe(true);
  });
});
