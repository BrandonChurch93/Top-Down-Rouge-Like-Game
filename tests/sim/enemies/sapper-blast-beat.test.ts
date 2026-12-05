// A Sapper's live blast says its strike (the lead's ruling of Dec 5, 2026, 8:29 AM MT, on the question of
// the bodies' builder and the scene's: "sapper.ts sends attackBeat strike on the blasts tick (the contracts
// own words, events.ts l.10 to 14; a gap, cured); no recovery beat unless the sounds builder asks").
// src/sim/contract/events.ts l.10 to 14: "'strike' on the tick the hazard goes live". ENEMIES-behaviours.md
// l.283: "Self dies at S1": the body leaves the field on that tick, before the module's copy of its card
// (index.ts, setAct) could say the beat, so the hand says it itself.
// The module is the real one (./driver.ts). No number of the game is typed: the card's measures by name.
import { describe, expect, it } from 'vitest';
import { attackCard } from '../../../src/data/index';
import type { Enemy, Hazard, SimEvent } from '../../../src/sim/contract/index';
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
type Beat = Extract<SimEvent, { type: 'attackBeat' }>;
const beatsOf = (bed: Bed, e: Enemy): Beat[] => bed.events.filter((v): v is Beat => v.type === 'attackBeat' && v.id === e.id);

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

describe('a Sapper\'s live blast says its strike', () => {
  it.each<Form>(['regular', 'elite'])('%s: one attackBeat strike on the tick the ring goes live, of the body, the attack and the first ring, at the ring\'s middle', { timeout: RIDE_LIMIT_MS }, (form) => {
    const { bed, e, rings } = armed(form);
    const first = rings[0]!;
    const middle = first.shape as { x: number; y: number };
    for (let i = bed.ctx.ticks(num(headingOf(form), 'tell_s')); i > 0 && !e.gone; i--) bed.step();
    expect(e.gone).toBe(true);
    expect(bed.state.clock.tick).toBe(first.liveAt);
    const strikes = beatsOf(bed, e).filter((v) => v.beat === 'strike');
    expect(strikes).toEqual([{
      type: 'attackBeat', tick: first.liveAt, id: e.id, hazard: first.id, body: e.body, attack: first.attack, class: first.class, beat: 'strike',
      pos: { x: middle.x, y: middle.y },
    }]);
    // No recovery beat (the ruling), through the strike's ticks and the recovery's.
    const recovery = attackCard('behaviours', headingOf(form)).recovery_s;
    expect(recovery).toBeGreaterThan(0);
    bed.step(bed.ctx.ticks(num(headingOf(form), 'strike_s')) + bed.ctx.ticks(recovery!));
    expect(beatsOf(bed, e).map((v) => v.beat)).toEqual(['tell', 'strike']);
  });

  it('a Sapper killed in its tell says no strike of its fuse: its blast never went live (its Dead Fuse says its own)', { timeout: RIDE_LIMIT_MS }, () => {
    const { bed, e, rings } = armed('regular');
    bed.step();
    enemies.kill(bed.state, bed.ctx, e.id, null);
    bed.step(bed.ctx.ticks(num(LIT, 'tell_s')) + bed.ctx.ticks(num(LIT, 'strike_s')));
    expect(beatsOf(bed, e).filter((v) => v.attack === rings[0]!.attack).map((v) => v.beat)).toEqual(['tell']);
    // The pop's beat is another attack's (the lead's yes of Dec 5, 2026, 11:09 AM MT; dead-fuse-beat.test.ts).
    expect(beatsOf(bed, e).filter((v) => v.attack !== rings[0]!.attack).map((v) => [v.attack, v.beat])).toEqual([['Dead Fuse', 'strike']]);
  });
});
