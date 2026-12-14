// CONTRACT 3, E15 (src/sim/contract/types.ts, EnemyAct): an elite's card writes the body's `act` from the
// tell's first tick. The bed asks on every tick of every test of this folder that `act` reads as the module's
// keys do (./bed.ts, actHolds), and each card's own test asks the tell's first tick (./bed.ts, prove). Here:
// a card of several strikes, a chained card, a held body, a body that leaves, and the real module on LA1.1.
import { describe, expect, it, vi } from 'vitest';
import type { EnemyAct } from '../../../../src/sim/contract/index';
import type { CardKeys } from '../../../../src/sim/enemies/frame';
import { eliteCards, eliteHas, eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { hazardsOf, makeBed } from '../driver';
import { atWindowItself, half, idByName, makeEliteBed, runOut, start, walkerOf } from './bed';
import type { EliteBed } from './bed';

/**
 * The time limit of every test of this file that names none beside its own title, in the machine's
 * milliseconds: a named number of its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: none stands on
 * vitest's own; the keeper's row O3634). No test of this file rides the real loop. No number of the game.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** The runs of the body's `act` over a card: each state with its card and its first tick, in order. */
function runs(bed: EliteBed, heading: string): { state: EnemyAct['state']; card: string; since: number; at: number }[] {
  const out: { state: EnemyAct['state']; card: string; since: number; at: number }[] = [];
  const note = (): void => {
    const act = bed.e.act;
    const last = out[out.length - 1];
    if (act && (!last || last.state !== act.state || last.card !== act.card || last.since !== act.since)) out.push({ state: act.state, card: act.card, since: act.since, at: bed.state.clock.tick });
  };
  const at = start(bed, heading);
  note();
  runOut(bed, at, note);
  return out;
}

describe('Enemy.act of a named elite (CONTRACT 3, E15)', () => {
  it('a card of several strikes reads tell, strike, recover again with the same card (Triple Briar Lunge)', () => {
    const heading = 'Triple Briar Lunge, Alpha Dire Wolf';
    const bed = makeEliteBed('Alpha Dire Wolf');
    bed.rider(half(eliteNumber(heading, 'rangeFrom_L') + eliteNumber(heading, 'range_L')), 0);
    const seen = runs(bed, heading);
    expect(seen.map((r) => r.state)).toEqual(['tell', 'strike', 'recover', 'tell', 'strike', 'recover', 'tell', 'strike', 'recover']);
    for (const r of seen) {
      expect(r.card).toBe(heading);
      // `since` is the first tick of the state: the tick the state was first read on.
      expect(r.since).toBe(r.at);
    }
    expect(bed.e.act, 'no act after the card').toBeUndefined();
  });

  it('a chained card reads the first card to the end of its rest, then the second from its tell (Twin-Blade Rush into X-Cleave Finish)', () => {
    const heading = 'Twin-Blade Rush, Dread Champion';
    const next = 'X-Cleave Finish, Dread Champion';
    const bed = makeEliteBed('Dread Champion');
    bed.rider(eliteNumber(heading, 'range_L'), 0);
    const seen = runs(bed, heading);
    expect(seen.map((r) => [r.state, r.card])).toEqual([['tell', heading], ['strike', heading], ['recover', heading], ['tell', next], ['strike', next], ['recover', next]]);
    for (const r of seen) expect(r.since).toBe(r.at);
  });

  it('a held body keeps its state and its `since`, and its `until` moves a tick a held tick', () => {
    const heading = 'Heavy Cleave, Ironclad Captain';
    const bed = makeEliteBed('Ironclad Captain');
    bed.rider(half(eliteNumber(heading, 'reach_L')), 0);
    start(bed, heading);
    const before = structuredClone(bed.e.act!);
    const held = bed.cards.find((c) => c.heading === heading)!.acts[0]!.tell;
    bed.e.stunUntil = bed.state.clock.tick + 1 + held;
    bed.step(held);
    expect(bed.e.act).toEqual({ ...before, until: before.until + held });
    // Thawed, the tell runs what was left of it and the strike begins on the shifted tick.
    bed.step(before.until + held - bed.state.clock.tick);
    expect(bed.e.act!.state).toBe('strike');
    expect(bed.e.act!.since).toBe(before.until + held);
  });

  it('a body that leaves holds no act', () => {
    const heading = 'Heavy Cleave, Ironclad Captain';
    const bed = makeEliteBed('Ironclad Captain');
    bed.rider(half(eliteNumber(heading, 'reach_L')), 0);
    start(bed, heading);
    expect(bed.e.act?.state).toBe('tell');
    bed.leave();
    expect(bed.e.act).toBeUndefined();
  });
});

describe('Enemy.act in the real module, on LA1.1', () => {
  const probe = atWindowItself(makeBed());
  const all = eliteCards((s) => probe.ctx.ticks(s), probe.data.stepHz);

  // The elites of LA1 (game-plan/ENEMIES-elites.md l.32, l.64), each with a walking regular of its land beside
  // it for its rally, against a rider who stands at the far edge of its longest card.
  it.each(['Ironclad Captain', 'Houndmaster'])('%s: every card reads tell from the first tick a mark of it lies, and the module leaves the act as the hand wrote it', (name) => {
    const cards = all.filter((c) => c.elite === name);
    const far = Math.max(...cards.filter((c) => eliteHas(c.heading, 'range_L')).map((c) => eliteNumber(c.heading, 'range_L')));
    const bed = atWindowItself(makeBed());
    expect(bed.state.meta.start.level).toBe('LA1.1');
    const rider = bed.state.rider.pos;
    const e = bed.put(idByName(name).id, 'namedElite', { x: rider.x + far, y: rider.y });
    bed.put(idByName(walkerOf(idByName(name).land)).id, 'regular', { x: e.pos.x + far / 2, y: e.pos.y });
    const known = new Set<number>();
    const told = new Set<string>();
    let last: EnemyAct | undefined;
    bed.step(cards.reduce((sum, c) => sum + c.cooldown, 0) * 2, () => {
      const tick = bed.state.clock.tick;
      const k = e.ai as unknown as CardKeys;
      const act = e.act;
      // The act reads as the module's keys do, after the module's whole tick.
      if (k.st === 'move') expect(act, `no act between cards (tick ${tick})`).toBeUndefined();
      else {
        expect(act?.state, `tick ${tick}`).toBe(k.st);
        expect(act!.until).toBe(k.until);
        expect(cards.map((c) => c.heading)).toContain(act!.card);
      }
      // A tell begins: on that very tick, and every mark of the body laid on it is of the act's card.
      if (act && act.state === 'tell' && (!last || last.state !== 'tell' || last.since !== act.since)) {
        expect(act.since, 'the tell is read on its first tick').toBe(tick);
        told.add(act.card);
      }
      for (const h of hazardsOf(bed, e)) {
        if (known.has(h.id)) continue;
        known.add(h.id);
        // No mark of a card lies before the body's act reads that card (a shot loosed late is of a card read before).
        expect(told.has(String(h.card)), `${h.attack} lies and its card was read (tick ${tick})`).toBe(true);
        if (h.tellAt === tick && act?.state === 'tell') expect(h.card).toBe(act.card);
      }
      last = act ? structuredClone(act) : undefined;
    });
    expect([...told].sort()).toEqual(cards.map((c) => c.heading).sort());
  });
});
