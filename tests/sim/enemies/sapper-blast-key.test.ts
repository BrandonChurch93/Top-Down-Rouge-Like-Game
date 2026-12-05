// A Sapper that died of its own live blast says so on its leaving (the lead's ruling of Dec 5, 2026,
// 8:29 AM MT: "one optional key on the Departure (blast with strikeUntil and recoverUntil, summed by the
// rules, absent on every other leaving)"; the contract's words of Departure.blast: the strike is shown on
// every tick before strikeUntil, the recovery from strikeUntil and before recoverUntil).
// game-plan/ENEMIES-behaviours.md l.283 to l.285: "Self dies at S1"; the strike's and the recovery's times
// are the card's. The module is the real one (./driver.ts). No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { attackCard } from '../../../src/data/index';
import type { Departure, Enemy, Hazard } from '../../../src/sim/contract/index';
import { keysOf } from '../../../src/sim/enemies/hand';
import { bodyId, enemies } from '../../../src/sim/enemies/index';
import { num } from '../../../src/sim/enemies/reads';
import { RIDE_LIMIT_MS, hazardsOf, makeBed } from './driver';
import type { Bed } from './driver';

const LIT = 'Lit Fuse, Sapper';
const DEEP = 'Deep Fuse, elite Sapper';
const LAND = 'LA1';
const BODY = 'Siege Sapper';
type Form = 'regular' | 'elite';
const headingOf = (form: Form): string => (form === 'elite' ? DEEP : LIT);
const leftOf = (bed: Bed, e: Enemy): Departure[] => bed.state.departed.filter((d) => d.enemyId === e.id);

/** A Siege Sapper set in reach of the rider and stepped to the first tick of its tell, with its rings, the innermost first. */
function armed(form: Form): { bed: Bed; e: Enemy; rings: Hazard[] } {
  const bed = makeBed();
  const rider = bed.state.rider.pos;
  const e = bed.put(bodyId(bed.data, LAND, BODY), form, { x: rider.x - num(headingOf(form), 'range_L'), y: rider.y });
  const wait = bed.ctx.ticks(bed.data.number('arrival_grace_s')) + bed.ctx.ticks(bed.data.number('despawn_far_delay_s'));
  for (let i = 0; i < wait && keysOf(e).st !== 'tell'; i++) bed.step();
  expect(keysOf(e).st).toBe('tell');
  const rings = [...hazardsOf(bed, e)].sort((a, b) => a.id - b.id);
  expect(rings.length).toBe(form === 'elite' ? 2 : 1);
  return { bed, e, rings };
}

describe('a Sapper\'s leaving at its live blast carries the blast\'s two ends', () => {
  it.each<Form>(['regular', 'elite'])('%s: strikeUntil is the tick its ring ends, recoverUntil the card\'s recovery after it', { timeout: RIDE_LIMIT_MS }, (form) => {
    const { bed, e, rings } = armed(form);
    const first = rings[0]!;
    for (let i = bed.ctx.ticks(num(headingOf(form), 'tell_s')); i > 0 && !e.gone; i--) bed.step();
    expect(e.gone).toBe(true);
    const blastAt = bed.state.clock.tick;
    expect(blastAt).toBe(first.liveAt);
    const recovery = attackCard('behaviours', headingOf(form)).recovery_s;
    expect(recovery).toBeGreaterThan(0);
    const strikeUntil = blastAt + bed.ctx.ticks(num(headingOf(form), 'strike_s'));
    // The ring's own end is the strike's: the two say one tick.
    expect(first.endAt).toBe(strikeUntil);
    const left = leftOf(bed, e);
    expect(left.length).toBe(1);
    expect(left[0]).toMatchObject({ tick: blastAt, credit: false, weapon: null });
    expect(left[0]!.blast).toEqual({ strikeUntil, recoverUntil: strikeUntil + bed.ctx.ticks(recovery!) });
  });

  it('a Sapper killed in its tell (a Dead Fuse) leaves with no blast', { timeout: RIDE_LIMIT_MS }, () => {
    const { bed, e } = armed('regular');
    bed.step();
    enemies.kill(bed.state, bed.ctx, e.id, null);
    const left = leftOf(bed, e);
    expect(left.length).toBe(1);
    expect('blast' in left[0]!).toBe(false);
  });

  it('a Sapper another Sapper\'s live blast killed leaves with no blast of its own, and the one that blasted keeps its own', { timeout: RIDE_LIMIT_MS }, () => {
    const { bed, e } = armed('regular');
    // A second Sapper beside the first, inside its blast, with no fuse lit: it dies of the first's blast.
    const other = bed.put(e.body, 'regular', { x: e.pos.x, y: e.pos.y - num(LIT, 'range_L') / 2 });
    for (let i = bed.ctx.ticks(num(LIT, 'tell_s')); i > 0 && !e.gone; i--) bed.step();
    expect(e.gone).toBe(true);
    for (let i = bed.ctx.ticks(num(LIT, 'strike_s')) * 4; i > 0 && !other.gone; i--) bed.step();
    expect(other.gone, 'the second fell to the blast').toBe(true);
    expect(leftOf(bed, e)[0]!.blast).toBeDefined();
    const fell = leftOf(bed, other);
    expect(fell.length).toBe(1);
    expect('blast' in fell[0]!).toBe(false);
  });

  it('a body of another role that leaves carries no blast', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = makeBed();
    const rider = bed.state.rider.pos;
    const e = bed.put(bodyId(bed.data, 'LA1', 'Boar Raider'), 'regular', { x: rider.x - bed.state.view.w / 4, y: rider.y });
    bed.step();
    enemies.kill(bed.state, bed.ctx, e.id, null);
    const left = leftOf(bed, e);
    expect(left.length).toBe(1);
    expect('blast' in left[0]!).toBe(false);
  });
});
