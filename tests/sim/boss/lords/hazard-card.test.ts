/**
 * The code of the card on every mark a lord lays (CONTRACT 3, H8; the lead's order LD5Q of Dec 10, 2026,
 * 1:08 AM MT, the keeper's row O2565).
 *
 *   src/sim/contract/types.ts, Hazard.card: "the code of the card it plays, the key the data's tables of the
 *   cards are read by (a kit card's code such as `G1`, `B1`, `M1`; an enemy card's own code). `attack` stays
 *   the name for the mark and the results."
 *
 * FOUND by the contract's builder and the marks' painter (their mails of Dec 10, 2026): the frame's `lay`
 * wrote the code in the hazard's own bag alone (`own.card`), which no hand outside the lords' frame may
 * read; only the entry mark (`neutralMark`) wrote `card`. So the scene had no card to hand on to a marks
 * row of a lord's strike, and the two signs of B5 The Toll Returns (game-plan/ENEMIES-lords.md l.261 to
 * l.270) had nothing to be read by.
 *
 * The rides are the real loop's (union-ride.ts), a lord a ride, his phases through: nothing is laid by the
 * test but the knight's steer and the hit that takes the lord to his next gate. No number of the game is
 * typed: a card is known by its code and its name, as the lord's own table holds them.
 */
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { lordOf } from '../../../../src/sim/boss/lords/index';
import { LANDS, lordRide } from './union-ride';

/** A file of real-loop rides names its own time limit. A test's own number. */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

/** The ticks ridden in a phase before the lord is taken to his next gate. A test's own number. */
const PHASE_TICKS = 7200;
/** The knight rides in for this many ticks, then stands for as many, over and over. A test's own number. */
const TURN_TICKS = 300;
/** The card the order names, by the name on its card. */
const TOLL = 'The Toll Returns';

interface Mark {
  land: number;
  id: number;
  tick: number;
  /** The contract's word, or none. */
  card: string | undefined;
  /** The frame's own word of the same mark. */
  ownCard: unknown;
  attack: string;
  /** True for a mark that can hurt (no `effect` of the neutral family). */
  hurts: boolean;
}

interface Rode {
  land: number;
  /** code -> name, of the lord's own table. */
  names: Record<string, string>;
  marks: Mark[];
}

const rode: Rode[] = [];

beforeAll(() => {
  for (const land of LANDS) {
    const r = lordRide(land, 1);
    const cards = lordOf(r.ctx, land).cards;
    const out: Rode = { land, names: Object.fromEntries(Object.values(cards).map((c) => [c.code, c.name])), marks: [] };
    const known = new Set<number>();
    for (let phase = 1; phase <= r.phases && r.state.boss !== null; phase += 1) {
      for (let i = 0; i < PHASE_TICKS; i += 1) {
        r.step(i % (TURN_TICKS * 2) < TURN_TICKS ? 'in' : 'still');
        if (r.state.boss === null) break;
        for (const h of r.state.hazards) {
          if (h.owner !== 'boss' || known.has(h.id)) continue;
          known.add(h.id);
          out.marks.push({ land, id: h.id, tick: r.state.clock.tick, card: h.card, ownCard: h.own['card'], attack: h.attack, hurts: h.effect === undefined });
        }
      }
      if (r.state.boss === null) break;
      if (phase < r.phases) {
        r.strike();
        r.until(() => r.own().step !== 'break', 'the end of the break');
      }
    }
    rode.push(out);
  }
});

const said = (m: Mark): string => `land ${m.land}, the mark ${m.id} of "${m.attack}" laid at tick ${m.tick}`;

describe('the code of the card on a lord\'s marks (CONTRACT 3, H8)', () => {
  it('every lord is ridden, and each lays marks that can hurt, of more than one card', () => {
    expect(rode.map((r) => r.land)).toEqual(LANDS);
    for (const r of rode) expect(new Set(r.marks.filter((m) => m.hurts).map((m) => m.attack)).size, `land ${r.land}`).toBeGreaterThan(1);
  });

  it('every mark of a lord that can hurt says `card`: a code of his own table, the code of the card whose name the mark carries', () => {
    const bare: string[] = [];
    for (const r of rode) {
      for (const m of r.marks) {
        if (!m.hurts) continue;
        if (m.card === undefined || r.names[m.card] !== m.attack) bare.push(`${said(m)}: card ${String(m.card)}`);
      }
    }
    expect(bare.slice(0, 8), `${bare.length} marks`).toEqual([]);
  });

  it('the contract\'s word and the frame\'s own are one code on every mark of a lord, the entry mark too', () => {
    const apart: string[] = [];
    for (const r of rode) for (const m of r.marks) if (m.card !== m.ownCard) apart.push(`${said(m)}: card ${String(m.card)}, its own ${String(m.ownCard)}`);
    expect(apart.slice(0, 8), `${apart.length} marks`).toEqual([]);
  });

  it(`${TOLL} is played on a ride, and each of its marks says the code of that card`, () => {
    const lord = rode.find((r) => Object.values(r.names).includes(TOLL));
    expect(lord, 'a lord holds the card').toBeDefined();
    const code = Object.keys(lord!.names).find((c) => lord!.names[c] === TOLL)!;
    const marks = lord!.marks.filter((m) => m.attack === TOLL);
    expect(marks.length).toBeGreaterThan(0);
    expect(marks.map((m) => m.card)).toEqual(marks.map(() => code));
  });
});
