// A rally's raise on the cards a hand plays (BALANCE.md l.194: "their next Graze strike becomes Hit 10;
// contact and other strikes never change"): the rule is one function for the module's own cards and the
// hands' (src/sim/enemies/hand.ts, strikeClass). Every expected class is the data's word or the card's own.
import { describe, expect, it } from 'vitest';
import type { DamageClass, Enemy } from '../../../src/sim/contract/index';
import { keysOf, strikeClass } from '../../../src/sim/enemies/hand';
import { plunderer } from '../../../src/sim/enemies/plunderer';
import { classOf, num } from '../../../src/sim/enemies/reads';
import { splitter } from '../../../src/sim/enemies/splitter';
import { summoner } from '../../../src/sim/enemies/summoner';
import { makeHandBed, spendBurst } from './handbed';
import type { HandBed } from './handbed';

const SNAP = 'Shell Snap, Splitter';
const KICK = 'Back Kick, Plunderer';
const FAIRY = 'Fairy-ring Raise, LA7 Ring-Weaver';
const CLASSES: readonly DamageClass[] = ['Graze', 'Hit', 'Heavy', 'Crushing'];

/** The module's link on a body (index.ts, Host.link): the rally's end and whether its raise is to spend. */
function link(e: Enemy, until: number, raise: boolean): void {
  e.ai['rallyUntil'] = until;
  e.ai['rallyHit'] = raise ? 1 : 0;
}

const raisedOf = (bed: HandBed): DamageClass => CLASSES.find((c) => c === bed.ctx.data.word('rally_strike_class'))!;

describe('a rally\'s raise of the next Graze strike', () => {
  it('raises one Graze strike of a linked body in a live rally, and no other', () => {
    const bed = makeHandBed([splitter]);
    const { state, ctx } = bed;
    const e = bed.put('LA4', 'Sand Wraith', 'regular', { x: 0, y: 0 });
    const raised = raisedOf(bed);
    expect(raised).not.toBe('Graze');
    const live = state.clock.tick + ctx.ticks(num(SNAP, 'tell_s'));
    // No link: the card's own.
    for (const cls of CLASSES) expect(strikeClass(state, ctx, e, cls)).toBe(cls);
    // A live link with its raise: the other classes never change and never spend it; the Graze is raised once.
    link(e, live, true);
    for (const cls of CLASSES.filter((c) => c !== 'Graze')) expect(strikeClass(state, ctx, e, cls)).toBe(cls);
    expect(strikeClass(state, ctx, e, 'Graze')).toBe(raised);
    expect(strikeClass(state, ctx, e, 'Graze')).toBe('Graze');
    // A link of speed alone (a marching rally's): none.
    link(e, live, false);
    expect(strikeClass(state, ctx, e, 'Graze')).toBe('Graze');
    // A rally that is over: none, and its raise is not spent by the ask.
    link(e, state.clock.tick, true);
    expect(strikeClass(state, ctx, e, 'Graze')).toBe('Graze');
    expect(e.ai['rallyHit']).toBe(1);
  });

  it('raises a linked Splitter\'s next Shell Snap, and the one after is its own again', () => {
    const bed = makeHandBed([splitter]);
    const { state, ctx } = bed;
    bed.rider({ x: num(SNAP, 'range_L') / 2, y: 0 });
    const e = bed.put('LA4', 'Sand Wraith', 'regular', { x: 0, y: 0 });
    const k = keysOf(e);
    expect(classOf(SNAP)).toBe('Graze');
    // The rally outlasts the first snap and the second.
    const whole = ctx.ticks(num(SNAP, 'tell_s')) + ctx.ticks(num(SNAP, 'strike_s')) + ctx.ticks(num(SNAP, 'recovery_s')) + ctx.ticks(num(SNAP, 'cooldown_s'));
    link(e, state.clock.tick + whole + whole + whole, true);
    bed.step(ctx.ticks(num(SNAP, 'tell_s')) + 1);
    expect(k.st).toBe('strike');
    bed.step(whole);
    expect(k.st).toBe('strike');
    const boxes = [...bed.seen.values()].map((s) => s.hazard);
    expect(boxes.map((h) => h.class)).toEqual([raisedOf(bed), classOf(SNAP)]);
    expect(boxes.map((h) => h.raw)).toEqual([bed.host.raw(raisedOf(bed)), bed.host.raw(classOf(SNAP))]);
    expect(bed.touches.map((t) => t.class)).toEqual([raisedOf(bed), classOf(SNAP)]);
  });

  it('raises the disk of a linked Ring-Weaver\'s Fairy-ring Raise where it is laid', () => {
    for (const linked of [true, false]) {
      const bed = makeHandBed([summoner]);
      const { state, ctx } = bed;
      bed.rider({ x: (num(FAIRY, 'rangeFrom_L') + num(FAIRY, 'range_L')) / 2, y: 0 });
      const e = bed.put('LA7', 'Ring-Weaver', 'regular', { x: 0, y: 0 });
      expect(classOf(FAIRY)).toBe('Graze');
      if (linked) link(e, state.clock.tick + ctx.ticks(num(FAIRY, 'tell_s')), true);
      bed.step();
      expect(keysOf(e).st).toBe('tell');
      const want = linked ? raisedOf(bed) : classOf(FAIRY);
      const disk = state.hazards.find((h) => h.id === keysOf(e).hz)!;
      expect([disk.class, disk.raw]).toEqual([want, bed.host.raw(want)]);
      expect(e.ai['rallyHit'] ?? 0).toBe(0);
    }
  });

  it('raises a linked Plunderer\'s Back Kick, and leaves an unlinked one\'s its own', () => {
    for (const linked of [true, false]) {
      const bed = makeHandBed([plunderer]);
      const { state, ctx } = bed;
      bed.rider({ x: 0 - num(KICK, 'range_L') / 2, y: 0 });
      const e = bed.put('LA1', 'Camp Looter', 'regular', { x: 0, y: 0 });
      // Its burst spent: a body in a Sprint burst kicks at no one (ENEMIES-behaviours.md l.492).
      spendBurst(bed, e);
      expect(classOf(KICK)).toBe('Graze');
      const tell = ctx.ticks(num(KICK, 'tell_s'));
      if (linked) link(e, state.clock.tick + tell + tell, true);
      bed.step(tell + 1);
      expect(keysOf(e).st).toBe('strike');
      const want = linked ? raisedOf(bed) : classOf(KICK);
      expect([...bed.seen.values()].map((s) => [s.hazard.class, s.hazard.raw])).toEqual([[want, bed.host.raw(want)]]);
      expect(e.ai['rallyHit'] ?? 0).toBe(0);
    }
  });
});
