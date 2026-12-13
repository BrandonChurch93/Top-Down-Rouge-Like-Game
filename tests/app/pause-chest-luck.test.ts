// ON PAUSE, THE STATS TAB'S ROW `run.pause.stat_chest_luck`, "Chest luck bonus", READS THE POINTS THE BUILD
// MOVES FROM THE ONE-PLACE CHEST, NOT A DASH.
//
// THE PLAN: game-plan/SCREENS-run.md l.765, of Pause: "**Stats tab** uses the section 8 `run.pause.stat_*`
// keys for current/max Health, Armour in HP, Ride speed in L/s, Damage and Area multipliers, Attack rate
// multiplier (not one shared cooldown), Critical chance and Chest luck bonus (percentage-point shift from
// eligible one-item rolls, not a generic Luck number), Pickup range in L, and remaining Rerolls, Banishes,
// Holds, Chest redraws and Revives. Use actual build totals from `BALANCE-build.md` sections Stat order and
// limits and Critical hits and Luck; use 0 for unowned redraw/revive."; l.766, the proof's own rows with no
// such relic carried: "79 / 100, 0 HP, 4.20 L/s, 1.08x, 1.00x, 1.00x, 5%, 0 percentage points, 1.50 L, 1, 1,
// 1, 0, 0". game-plan/GAME-PLAN-text.md l.262: `run.pause.stat_chest_luck`, `Chest luck bonus`, "Percentage
// points moved from eligible one-item rolls; no generic Luck stat". game-plan/BALANCE-build.md l.60 and l.62:
// `luck_chest_shift_cap`, and at a chest's drop "P3 += 0.03 x rank; P5 += 0.01 x rank; P1 -= 0.04 x rank".
//
// ON MAIN (c8fa7029), MEASURED in the window `wide` on a real ride paused at 7 s, with no rank bought and with
// every rank bought: the row reads the dash, the thirteen other rows read figures of the ride. READ:
// src/ui/binders/pause.ts l.70, "A stat the state does not hold (chest luck) shows the dash". The rules hold
// what moves it: src/sim/chests/index.ts `dropOdds` reads the rank of Gambler's Bones in the build.
//
// THE BED: a ride of the first level on a quiet field through the core (tests/app/helpers.ts), Gambler's
// Bones laid in the build's relics by hand at a rank (as ./helpers `toDefeat` lays the rider's revives), Pause
// opened by its own control and the Stats tab by its own. The points are the rules' own: the one-place chest's
// share of an elite's chest by `dropOdds` with the relic out, less the same with it in.
//
// WHAT IS HELD: that the value beside the label is no dash and begins with those points as a figure, with no
// relic (0), at the relic's first rank and at the rank of the data's own example; and, as guards that pass on
// main, that the rules do move points for the relic and that the tab stands with the label and with a
// figure in the row before it (Critical chance). NOT HELD HERE: the words after the figure (the composed sample reads
// "0 percentage points"); the Build tab; a chest of a boss past the level where its own odds begin.
// No number and no name of the game is typed but the relic's id, which the rules' own file names.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { gamblersBonesChestShift } from '../../src/data/index';
import { dropOdds } from '../../src/sim/chests/index';
import type { State } from '../../src/sim/index';
import { NO_VALUE } from '../../src/ui/bind';
import { words } from '../../src/ui/words';
import { WINDOWS } from '../ui/binders/screens3_helpers';
import { composed, makeCore, quietField } from './helpers';

/** The relic that moves a chest's odds (src/sim/chests/index.ts l.16). */
const BONES = 'relic_gamblers_bones';
const FIRST_LEVEL = 'LA1.1';
const PAUSE = 'pause';
const STATS_TAB = 'run.pause.tab_stats';
const LABEL = words('run.pause.stat_chest_luck');
const FROM = gamblersBonesChestShift.perRank[0]!.fromItems;
const RANKS = [...new Set([1, gamblersBonesChestShift.example.rank])];

/** A ride of the first level, the relic laid at `rank` (0: none), paused on the Stats tab. */
function paused(window: string, rank: number): Core {
  const core = makeCore(window, undefined, quietField);
  core.rideAt(FIRST_LEVEL, true);
  core.step();
  const state = core.state()!;
  if (rank > 0) state.build.relics.push({ item: BONES, rank, form: 'base', since: state.clock.tick, own: {} });
  expect(core.act(PAUSE), 'Pause opens').not.toBe('none');
  core.step();
  expect(core.screen().id).toBe('pause');
  expect(core.act(STATS_TAB), 'the Stats tab opens').toBe('screen');
  core.step();
  return core;
}
const texts = (core: Core): string[] => composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));
/** The words drawn next after a label. */
function beside(core: Core, label: string): string | undefined {
  const all = texts(core);
  const at = all.indexOf(label);
  return at < 0 ? undefined : all[at + 1];
}
/** The share of the one-place chest among an elite's, as the rules draw it for this build. */
const onePlace = (state: State): number => dropOdds(state, 'elite').find((o) => o.count === FROM)!.points;
/** The points the build moves from the one-place chest. */
function moved(state: State): number {
  const bare = { ...state, build: { ...state.build, relics: state.build.relics.filter((slot) => slot.item !== BONES) } };
  return Math.round((onePlace(bare) - onePlace(state)) * 1e6) / 1e6;
}

describe('Pause, the Stats tab: "Chest luck bonus (percentage-point shift from eligible one-item rolls)" (SCREENS-run.md l.765)', () => {
  it('the bed: the rules move points from the one-place chest for the relic, more at a higher rank, and none without it', () => {
    const none = moved(paused('wide', 0).state()!);
    const points = RANKS.map((rank) => moved(paused('wide', rank).state()!));
    expect(none).toBe(0);
    expect(points[0]).toBeGreaterThan(0);
    for (let i = 1; i < points.length; i += 1) expect(points[i]).toBeGreaterThan(points[i - 1]!);
  });

  for (const window of WINDOWS) {
    it(`${window}: the bed: the tab stands with the label, and the row before it reads a figure`, () => {
      const core = paused(window, 0);
      expect(texts(core)).toContain(LABEL);
      const before = beside(core, words('run.pause.stat_crit'));
      expect(before).toBeDefined();
      expect(before).not.toBe(NO_VALUE);
      expect(before).toMatch(/^\d/);
    });

    for (const rank of [0, ...RANKS]) {
      it(`${window}: ${rank === 0 ? 'with no relic that moves a chest' : `with the relic at rank ${rank}`} the row reads the points moved, not a dash`, () => {
        const core = paused(window, rank);
        const value = beside(core, LABEL);
        expect(value, 'a value stands beside the label').toBeDefined();
        expect(value, 'the row reads a figure').not.toBe(NO_VALUE);
        const figure = /^\d+(?:\.\d+)?/.exec(value!)?.[0];
        expect(figure, `"${value}" begins with a figure`).toBeDefined();
        expect(Number(figure)).toBe(moved(core.state()!));
      });
    }
  }
});
