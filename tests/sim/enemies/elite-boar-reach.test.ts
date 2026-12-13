/**
 * A MEASURE, NO CURE (the keeper's row O969: "Whether anything but the chase keeps the elite Boar Raider's
 * larger body off the knight: a line D owes the lead", from the elites' builder's report of ELITES 20:
 * "UNKNOWN: whether anything but the chase keeps the elite's larger body off the knight (the crowd's soft
 * separation, a push)"). Lent by the enemies' builder by name (his YES of Dec 10, 2026, 7:33 AM MT: "the
 * measure, and the figures to me ... the figures printed, held only as counts. The line to the lead stays
 * mine"). Nothing of src/ is touched.
 *
 * THE PLAN'S LINES:
 *   game-plan/ENEMIES-behaviours.md l.76, the Swarmer: "Fodder, Walk, straight to the rider with soft
 *     separation. A visible melee line engages one or two at a time; the rest keep closing and may deal
 *     ordinary touch damage."
 *   game-plan/ENEMIES-behaviours.md l.92, Raking Pair, elite Swarmer, When: "Hook's front-facing range at most
 *     0.85 L, clear feet and same cap."
 *   game-plan/BALANCE-feel.md l.248: "soft repulsion keeps enemy centres at least `enemy_sep_factor = 0.90`
 *     times `(body_rA + body_rB)` apart, capped at `enemy_sep_push_L_s = 3.0 L/s`."
 *   game-plan/BALANCE-feel.md l.250: "Heavy (`1.4x`) and Elite (`1.8x`) enemies resist sideways push".
 *
 * WHAT IS RIDDEN: the first Ride's level from its first step on the real loop and every real module
 * (createSim, buildModules), the cap row `computer`, to the tick the level's first elite of the name is gone
 * (the director brings him by the level's own slot; nothing is made due by hand). Beside it THE ONE SWITCH OF A
 * TEST, RunStart.keptAlive, so that a ride reaches him and outlasts him.
 * THE VIEW: this measure is not about the view; its rides stand at a view of 1 BY NAME (./driver VIEW_OF_ONE).
 *
 * THE TWO RIDERS, each of the integration bed's own (tests/sim/integration/bed.ts), read and not changed:
 * - `steers`: EveryTickRider, a new steering every tick, who "turns away from the bodies that come near, as a
 *   player who reads the screen would": the chase.
 * - `stands`: StandRider, who answers a hand, a chest and the prompt and sends nothing else: no chase at all.
 * PICK (the row names "the chase" and no rider): these two, the ends of it. To undo: RIDERS below.
 * THE SEEDS are the integration bed's own (BED_SEEDS), names of rides and no numbers of the game.
 *
 * WHAT IS COUNTED, for each elite body of the name, on the world's ticks alone (a step on which the clock
 * stood, under a hand, is no tick):
 * - `pursuit`: the ticks he was in pursuit (his state `move`); `card`: the ticks his card was under way;
 * - `held`: the ticks of pursuit on which THE CROWD HELD HIM (src/sim/enemies/index.ts, `wait`: "1 while the
 *   crowd holds the body (the separation pushed it at the cap's full rate on the last tick)");
 * - `back`: the ticks of pursuit on which he ended FARTHER from where the knight stood than he began, by his
 *   own displacement alone (a push: the crowd's, a blow's), and `backL` the ground so lost;
 * - `still`: the ticks of pursuit on which he did not move at all;
 * - `closes` and `opens`: the mean of his own displacement toward the knight, and of the knight's own away
 *   from him, in L a second, over his life;
 * - `nearest`: the least distance of the two centres; `inRange`: the ticks it was no more than his first
 *   card's range, and `firstIn` the first such tick (-1: none); `touch`: the ticks it was no more than the two
 *   bodies' radii together; `inside`: the ticks his centre stood inside the knight's own body circle
 *   (`rider_body_radius_L`);
 * - `tells`: the tells he began, and `firstTell` the tick of the first (-1: none); `hits`: the hits the knight
 *   took from him, by the attack's name.
 * `came` and `gone` are the ticks he was first seen and first missed. Beside them a ride prints its steps, the
 * steps on which the clock stood, the knight's run level at its end and the level's own length in ticks.
 *
 * WHAT IS HELD, counts alone: each ride saw an elite of the name in pursuit; and with the chase taken away
 * (`stands`) he comes into his card's range and begins a tell. No figure above is held.
 * No number of the game is typed: the name's body, his range and the radii are read from the data.
 */
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { buildData, firstRideStart } from '../../../src/sim/contract/index';
import type { RunStart } from '../../../src/sim/contract/index';
import { bodyDef } from '../../../src/sim/enemies/bodies';
import { buildModules, createSim } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider, StandRider } from '../integration/bed';
import type { BedRider } from '../integration/bed';
import { RIDE_LIMIT_MS, VIEW_OF_ONE } from './driver';

const NAME = 'Boar Raider';
const FORM = 'elite';
const data = buildData();
const RIDERS: readonly (readonly [string, (seed: number) => BedRider])[] = [
  ['steers', (seed) => new EveryTickRider(seed)],
  ['stands', () => new StandRider()],
];

interface Row {
  id: number; came: number; gone: number; pursuit: number; card: number; held: number; back: number; backL: number; still: number;
  closes: number; opens: number; nearest: number; inRange: number; firstIn: number; touch: number; inside: number; tells: number; firstTell: number;
  hits: Record<string, number>;
}

/** One ride to the tick the level's first elite of the name is gone (or the level's end): a row for each elite of the name it saw. */
function ride(rider: BedRider, seed: number): { rows: Row[]; steps: number; stood: number; runLevel: number; ended: boolean; levelTicks: number } {
  const start: RunStart = { ...firstRideStart(data), keptAlive: true, fieldZoomStart: VIEW_OF_ONE };
  const sim = createSim(start, seed, 'computer', buildModules());
  const state = sim.state;
  const knight = data.number('rider_body_radius_L');
  const hz = data.stepHz;
  const rows = new Map<number, Row & { at: { x: number; y: number } | null; was: unknown; ticks: number; range: number; radius: number }>();
  let before = { x: state.rider.pos.x, y: state.rider.pos.y };
  let steps = 0;
  let stood = 0;
  // The loop's bound: twice the level's own length in steps (a hand holds the clock, never so long).
  const levelTicks = Math.ceil(data.level(start.level).lengthS * hz);
  const most = 2 * levelTicks;
  let firstGone = false;
  while (state.run.end === null && steps < most && !firstGone) {
    const tickBefore = state.clock.tick;
    const report = sim.step(rider.inputs(state));
    steps += 1;
    for (const ev of report.events) {
      if (ev.type !== 'riderHit') continue;
      const row = rows.get(ev.from);
      if (row !== undefined) row.hits[ev.attack] = (row.hits[ev.attack] ?? 0) + 1;
    }
    if (state.clock.tick === tickBefore) { stood += 1; continue; }
    const live = new Set<number>();
    for (const e of state.enemies) {
      if (e.form !== FORM || e.gone) continue;
      const def = bodyDef(data, e.body, e.form);
      if (def.name !== NAME) continue;
      live.add(e.id);
      let row = rows.get(e.id);
      if (row === undefined) {
        row = { id: e.id, came: state.clock.tick, gone: -1, pursuit: 0, card: 0, held: 0, back: 0, backL: 0, still: 0, closes: 0, opens: 0, nearest: Infinity, inRange: 0, firstIn: -1, touch: 0, inside: 0, tells: 0, firstTell: -1, hits: {}, at: null, was: 'move', ticks: 0, range: def.cards[0]!.rangeL, radius: e.radius };
        rows.set(e.id, row);
      }
      const st = e.ai['st'];
      const d = hypot(e.pos.x - state.rider.pos.x, e.pos.y - state.rider.pos.y);
      row.ticks += 1;
      if (d < row.nearest) row.nearest = d;
      if (d <= row.range) { row.inRange += 1; if (row.firstIn < 0) row.firstIn = state.clock.tick; }
      if (d <= row.radius + knight) row.touch += 1;
      if (d <= knight) row.inside += 1;
      if (st === 'tell' && row.was !== 'tell') { row.tells += 1; if (row.firstTell < 0) row.firstTell = state.clock.tick; }
      row.was = st;
      if (st === 'move') row.pursuit += 1; else row.card += 1;
      if (row.at !== null) {
        const ux = before.x - row.at.x;
        const uy = before.y - row.at.y;
        const ul = hypot(ux, uy);
        const bx = e.pos.x - row.at.x;
        const by = e.pos.y - row.at.y;
        const own = ul > 0 ? (bx * ux + by * uy) / ul : 0;
        row.closes += own;
        row.opens += ul > 0 ? ((state.rider.pos.x - before.x) * ux + (state.rider.pos.y - before.y) * uy) / ul : 0;
        if (st === 'move') {
          if (e.ai['wait'] === 1) row.held += 1;
          if (own < 0) { row.back += 1; row.backL -= own; }
          if (bx === 0 && by === 0) row.still += 1;
        }
      }
      row.at = { x: e.pos.x, y: e.pos.y };
    }
    for (const row of rows.values()) {
      if (row.gone < 0 && !live.has(row.id)) { row.gone = state.clock.tick; firstGone = true; }
    }
    before = { x: state.rider.pos.x, y: state.rider.pos.y };
  }
  const out: Row[] = [...rows.values()].map(({ at: _at, was: _was, ticks, range: _range, radius: _radius, ...row }) => ({ ...row, closes: (row.closes / ticks) * hz, opens: (row.opens / ticks) * hz }));
  return { rows: out, steps, stood, runLevel: state.xp.level, ended: state.run.end !== null, levelTicks };
}

const PLACES = 3; // the digits a figure is printed to: the print's, not the game's
const brief = (row: Row): string => JSON.stringify({ ...row, backL: Number(row.backL.toFixed(PLACES)), closes: Number(row.closes.toFixed(PLACES)), opens: Number(row.opens.toFixed(PLACES)), nearest: Number(row.nearest.toFixed(PLACES)) });

describe('O969, a measure: what keeps the elite Boar Raider\'s larger body off the knight', () => {
  const seen: Record<string, Row[]> = {};
  for (const [who, make] of RIDERS) for (const seed of BED_SEEDS) {
    it(`the knight who ${who}, seed ${seed}: an elite ${NAME} comes by the level's own slot and is in pursuit; the figures are printed`, { timeout: RIDE_LIMIT_MS }, () => {
      const { rows, steps, stood, runLevel, ended, levelTicks } = ride(make(seed), seed);
      seen[`${who} ${seed}`] = rows;
      const def = rows.length > 0 ? null : 'no elite of the name came';
      console.log(`O969 MEASURE  ${who}, seed ${seed}, view ${VIEW_OF_ONE}: ${steps} steps (the clock stood on ${stood}), the knight's run level ${runLevel}, the level ${levelTicks} ticks${ended ? ', the ride ended' : ''}; ${def ?? rows.map(brief).join(' | ')}`);
      expect(rows.length, 'an elite of the name came').toBeGreaterThan(0);
      expect(rows[0]!.pursuit, 'he was in pursuit').toBeGreaterThan(0);
    });
  }

  it(`with the chase taken away (the knight who stands) the elite ${NAME} comes into his card's range and begins a tell, on each seed`, { timeout: RIDE_LIMIT_MS }, () => {
    for (const seed of BED_SEEDS) {
      const rows = seen[`stands ${seed}`] ?? ride(new StandRider(), seed).rows;
      expect(rows.length, `seed ${seed}: an elite of the name came`).toBeGreaterThan(0);
      expect(rows[0]!.inRange, `seed ${seed}: ticks in his card's range`).toBeGreaterThan(0);
      expect(rows[0]!.tells, `seed ${seed}: tells begun`).toBeGreaterThan(0);
    }
  });
});
