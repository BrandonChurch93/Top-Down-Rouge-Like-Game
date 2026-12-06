// The veteran's word at an elite's arrival (rows O450 and O651 of work/OWED.md, `eliteArrived.veteran`; the
// lead's row of Dec 6, 2026, 9:58 AM MT). The contract's event (src/sim/contract/events.ts, Contract 3, V5):
// "`veteran` is true when the elites' data names this one the veteran; absent else". The elites' data is
// game-plan/ENEMIES-elites.md l.24: "Starting on Level 6 of each land, named elites appear in veteran trim",
// the level's number in its land against the data's `elite_veteran_from_level`, as the elites' own hand
// reads it (src/sim/enemies/elites/play.ts, veteranAt). The sounds add a cue of their own to the word
// (src/sound/signals.ts, 'eliteArrived.veteran').
//
// Not about the view: every bed is laid at the view of 1 by name. Every number is the data's by its name.
import { describe, expect, it } from 'vitest';
import type { LevelId, SimEvent } from '../../../src/sim/contract/index';
import { director, eliteSlots } from '../../../src/sim/director/index';
import { veteranAt } from '../../../src/sim/enemies/elites/play';
import { VIEW_OF_ONE } from '../enemies/driver';
import { RIDE_LIMIT_MS, makeBed } from './driver';

/** The limit of each test of this file, a number of its own: each bed is the real loop's. */
const FILE_MS = RIDE_LIMIT_MS;
type Arrived = Extract<SimEvent, { type: 'eliteArrived' }>;

const probe = makeBed({ start: { fieldZoomStart: VIEW_OF_ONE } });
const data = probe.sim.data;
const FROM = data.number('elite_veteran_from_level');
const LANDS = data.tables.levels.map((land) => ({ number: land.number, levels: land.levels.map((l) => l.level) }));
const idOf = (land: number, level: number): LevelId => `LA${land}.${level}` as LevelId;

/** The arrival of one slot of a level, asked of the director on a bed of that level one step old; the state it came in. */
function arrival(level: LevelId, slot: number): { event: Arrived; named: boolean; byHand: boolean } {
  const bed = makeBed({ start: { level, fieldZoomStart: VIEW_OF_ONE } });
  bed.steps(1);
  const ctx = bed.sim.ctx;
  ctx.takeEvents();
  let event: Arrived | undefined;
  // A level with walls may hold the elite back a tick for a legal place: a bound of one second of ticks.
  for (let i = ctx.ticks(1); i > 0 && !event; i--) {
    bed.state.clock.tick += 1;
    bed.state.due.elites = i === ctx.ticks(1) ? [slot] : [];
    director.spawn(bed.state, ctx);
    event = ctx.takeEvents().find((e): e is Arrived => e.type === 'eliteArrived');
  }
  if (!event) throw new Error(`No elite of slot ${slot} arrived on ${level}`);
  expect(event.slot).toBe(slot);
  const def = eliteSlots(data, data.level(level))[slot]!;
  expect(event.body).toBe(def.body);
  return { event, named: def.form === 'namedElite', byHand: veteranAt(bed.state, ctx) };
}

describe('the veteran\'s word at an elite\'s arrival (events.ts, eliteArrived.veteran; ENEMIES-elites.md l.24)', () => {
  it('the data names a level the veterans come from, inside every land\'s levels and after its first', () => {
    expect(FROM).toBeGreaterThan(1);
    for (const land of LANDS) {
      expect(land.levels).toContain(FROM);
      expect(land.levels).toContain(FROM - 1);
    }
  }, FILE_MS);

  it.each(LANDS.map((land) => [land.number]))('land %i: a named elite says veteran from that level on, and no elite says it before', (land) => {
    const levels = LANDS.find((l) => l.number === land)!.levels;
    const last = levels[levels.length - 1]!;
    let veterans = 0;
    let plain = 0;
    for (const level of [1, FROM - 1, FROM, last]) {
      const id = idOf(land, level);
      const slots = eliteSlots(data, data.level(id));
      for (let slot = 0; slot < slots.length; slot++) {
        const { event, named, byHand } = arrival(id, slot);
        const wanted = named && level >= FROM;
        if (wanted) {
          veterans += 1;
          expect(event.veteran, `${id} slot ${slot}`).toBe(true);
          // The hand that plays him reads the same level: his cards are the veteran's.
          expect(byHand, `${id} slot ${slot}`).toBe(true);
        } else {
          plain += 1;
          // "Absent else": no key at all, so that a stored ride of such a level says what it said.
          expect('veteran' in event, `${id} slot ${slot}`).toBe(false);
          if (named) expect(byHand, `${id} slot ${slot}`).toBe(false);
        }
      }
    }
    expect(veterans).toBeGreaterThan(0);
    expect(plain).toBeGreaterThan(0);
  }, FILE_MS);
});
