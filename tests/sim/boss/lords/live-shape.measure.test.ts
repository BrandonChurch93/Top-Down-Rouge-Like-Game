/**
 * A MEASURE, NO CURE (the lead's ruling of Dec 6, 2026, 8:41 AM MT: "the sweep of the other lords' cards that
 * turn a laid fan into another shape, listed in the red's mail"): for every lord, every danger hazard of his
 * that stood in a ride of his fight on the real loop: the shape it was told with, the shapes it hurt with,
 * whether its shape moved in the strike, the footprint it prints, and how the scene reads it while it is
 * live by the lead's ruling of Dec 3, 2026, 7:59 AM MT, point 2 ("a live `once` capsule with a mark is
 * ground, not a missile"): a live hazard spent by its first hit whose shape is a capsule and which prints
 * no footprint is a MISSILE, with nothing on the ground.
 *
 * IT RUNS ONLY WHEN ASKED: `LORD_LIVE_SHAPE=all npx vitest run tests/sim/boss/lords/live-shape.measure.test.ts`
 * (or the lands' numbers with commas between in the place of `all`). Without the word it is skipped whole:
 * it holds no rule. What it prints is the measure; what it holds is only that each ride came to its lord.
 *
 * THE RIDES: union-ride's lordRide on the real loop with the close rider's hands (close-ride.ts), three rides
 * a lord, the rider keeping inside one, two and four times the reach of Castellan Vane's Gate Sweep (the
 * plan's own line; the multiples are the measure's own numbers), so that cards that ask a near rider and
 * cards that ask a far one are both played. Each phase's loop is ridden LOOPS times, then he is struck to his
 * next gate. A card no ride played is named as NOT PLAYED: nothing is said of it.
 */
import { describe, expect, it, vi } from 'vitest';
import type { Hazard } from '../../../../src/sim/contract/index';
import { lordSection } from '../../../../src/sim/boss/lords/index';
import { closeRide } from './close-ride';
import { take } from './plan-lords';
import { LANDS, data } from './union-ride';

/** The limit of one test of this file on the machine's own clock, named. Of the test alone. */
const FILE_LIMIT_MS = 600_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const asked = process.env['LORD_LIVE_SHAPE'] ?? '';
const lands = asked === 'all' ? LANDS : asked.split(',').map((s) => Number(s.trim())).filter((n) => LANDS.includes(n));

/** How often each phase's loop is ridden through: the measure's own number. */
const LOOPS = 4;
/** The most ticks a phase or a break may take before the ride gives the phase up: a limit of the measure. */
const PHASE_CAP = 40_000;
/** The rides' reaches as multiples of V1's: the measure's own numbers. */
const MULTIPLES = [1, 2, 4];

const [v1Within] = take('V1. Gate Sweep, Castellan Vane', 'When', '^Rider within NUM L');

interface Seen {
  card: string;
  attack: string;
  tell: Set<string>;
  live: Set<string>;
  marks: Set<string>;
  once: Set<boolean>;
  /** Live ticks on which it was a capsule spent by its first hit that prints no footprint. */
  missile: number;
  liveTicks: number;
  /** True when its own shape on a live tick was not the shape it had on its first tick. */
  moved: boolean;
  /** True when its mark's shape on any tick was not the mark's shape on the first tick it had one. */
  markMoved: boolean;
  hazards: number;
}

function ride(land: number): { rows: Map<string, Seen>; notes: string[] } {
  const rows = new Map<string, Seen>();
  const notes: string[] = [];
  for (const multiple of MULTIPLES) {
    const c = closeRide(land, v1Within! * multiple);
    const { ride: r } = c;
    const first = new Map<number, { shape: string; mark: string | null }>();
    const see = (): void => {
      const id = r.state.boss?.enemyId;
      for (const h of r.state.hazards as Hazard[]) {
        if (h.owner !== 'boss' || h.ownerId !== id || h.phase === 'spent' || h.effect !== undefined) continue;
        const card = String(h.own['card'] ?? '?');
        const key = `${card} | ${h.attack}`;
        let row = rows.get(key);
        if (!row) rows.set(key, (row = { card, attack: h.attack, tell: new Set(), live: new Set(), marks: new Set(), once: new Set(), missile: 0, liveTicks: 0, moved: false, markMoved: false, hazards: 0 }));
        const shape = JSON.stringify(h.shape);
        const mark = h.mark === undefined ? null : JSON.stringify(h.mark.shape);
        let was = first.get(h.id);
        if (!was) { first.set(h.id, (was = { shape, mark })); row.hazards += 1; }
        if (was.mark === null && mark !== null) was.mark = mark;
        if (mark !== null && was.mark !== null && mark !== was.mark) row.markMoved = true;
        row.marks.add(h.mark === undefined ? 'no mark' : h.mark.kind);
        row.once.add(h.once === true);
        if (h.phase === 'live') {
          row.live.add(h.shape.kind);
          row.liveTicks += 1;
          if (shape !== was.shape) row.moved = true;
          const prints = h.mark !== undefined && h.mark.kind !== 'none';
          if (h.once === true && h.shape.kind === 'capsule' && !prints) row.missile += 1;
        } else row.tell.add(h.shape.kind);
      }
    };
    const step = (): void => { c.step(); see(); };
    see();
    for (let phase = 1; phase <= r.phases; phase++) {
      const from = c.told.length;
      const loop = lordSection(data, land).order[phase - 1] ?? [];
      const slots = (): number => c.told.filter((t, i) => i >= from && t.phase === phase && t.asked !== null).length;
      let ticks = 0;
      while ((slots() < LOOPS * loop.length || r.own().step !== 'rest') && ticks < PHASE_CAP) { step(); ticks += 1; }
      if (ticks >= PHASE_CAP) notes.push(`reach x${multiple}, phase ${phase}: ${slots()} slots in ${PHASE_CAP} ticks, the loop not ridden ${LOOPS} times`);
      if (phase < r.phases) {
        r.strike();
        ticks = 0;
        while ((r.own().phase === phase || r.own().step === 'break') && ticks < PHASE_CAP) { step(); ticks += 1; }
        if (r.own().phase === phase) { notes.push(`reach x${multiple}: the gate after phase ${phase} not passed, the later phases NOT RIDDEN`); break; }
      }
    }
  }
  return { rows, notes };
}

// Unasked, the lands are still named, each a skipped test, so that the file's count says what was not ridden.
describe.runIf(lands.length > 0)('a measure: what every lord\'s danger hazard is told with, hurts with and prints', () => {
  for (const land of lands.length > 0 ? lands : LANDS) {
    it(`land ${land}: ${lordSection(data, land).name}`, () => {
      const section = lordSection(data, land);
      const { rows, notes } = ride(land);
      const list = (s: Set<string>): string => (s.size === 0 ? 'none' : [...s].sort().join('+'));
      for (const row of [...rows.values()].sort((a, b) => a.card.localeCompare(b.card) || a.attack.localeCompare(b.attack))) {
        const read = row.missile > 0 ? `MISSILE on ${row.missile} of ${row.liveTicks} live ticks` : 'ground';
        console.log(`LORD LIVE SHAPE land ${land} ${section.name}, ${row.card} (${row.attack}): told ${list(row.tell)}; hurts ${list(row.live)}; its shape moves in the strike ${row.moved ? 'YES' : 'no'}; prints ${list(row.marks)}${row.markMoved ? ' (THE MARK MOVES)' : ''}; once ${[...row.once].join('+')}; read live as ${read}; ${row.hazards} hazards`);
      }
      const played = new Set([...rows.values()].map((r) => r.card));
      const all = Object.keys(section.cardHeading).sort();
      console.log(`LORD LIVE SHAPE land ${land} ${section.name}, cards with no danger hazard seen (NOT PLAYED, or a card that lays none): ${all.filter((c) => !played.has(c)).join(', ') || 'none'}`);
      for (const n of notes) console.log(`LORD LIVE SHAPE land ${land} ${section.name}, NOTE: ${n}`);
      expect(rows.size).toBeGreaterThan(0);
    });
  }
});
