// DO TWO DANGER MARKS OF THE BORDER MEET? THE FIRST RUNNER'S FIGHT RIDDEN, AS THE APP LAYS THEM (row O1372).
//
// The plan: game-plan/BALANCE-feel.md l.127 names, always on, "the boss-icon edge marker showing where an active
// Boss, Lord, or Runner lies when outside the HUD-safe rectangle; and both Runner exit gate edge marks during a
// `9 L` Runner fight", with the attack-entry chevrons; l.405 pins each on the border of the HUD-safe rectangle.
// It names no order among them and no room between two that are pinned at one place: the Runner rides for a gate,
// so his marker and that gate's mark can be pinned toward the same point of the border.
//
// The screens app builder's ask of Dec 10, 2026 (his record names it "not measured": "two danger marks that meet
// on the border"): A FINDING, NOT A CURE. The first Runner's fight of the data is ridden on the real loop in the
// four windows of the showcase, and on every tick with its ring locked the danger marks are laid as the app's
// page lays them (src/app/game.ts): `dangerOnBorder` (src/ui/border-danger.ts) with the form of the warning that
// stands, the bar shown or not as the screen that stands says, the row's share of the window (hudRowShare), then
// `clearOfHud` over the screen's own elements bound to the state. Each mark's rectangle is the one clearOfHud
// itself reads (its box by its pin in the window). A gate's mark MEETS another mark where their two rectangles
// share ground (more than an edge). What is held: on no tick does a gate's mark's rectangle lie over the boss's
// marker's or over a chevron's. Where it does, this test is the red, and its count is the finding.
//
// The ride is begun by `Core.rideAt` with the rules' test switch `keptAlive` (no one steers the knight) and the
// fight is called by the mark the loop itself sets (state.due.bossWarning), as tests/ui/gate-marks.test.ts does.
// No number of the game is typed.
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { Core } from '../../src/app/core';
import { levelId } from '../../src/sim/contract/index';
import type { LevelId } from '../../src/sim/contract/index';
import { dangerOnBorder } from '../../src/ui/border-danger';
import { bound } from '../../src/ui/bound';
import { bossMarkerForm, CHEVRON, clearOfHud, inDrawOrder, markerSource } from '../../src/ui/edge-marker';
import { LIVE_SCREENS } from '../../src/ui/flow';
import { GATE_MARKER } from '../../src/ui/gate-marks';
import { barKindOf, hudRowShare } from '../../src/ui/hud-top';
import type { LayoutElement } from '../../src/ui/layouts';
import { pinnedRect, textScales } from '../../src/ui/window-rule';
import type { Pin, WindowLayout } from '../../src/ui/window-rule';
import { layoutFile, makeCore, WINDOW_NAMES } from './helpers';

/** A test that rides the real loop: its own limit (the lead's rule of Dec 4, 2026, 1:22 AM MT: at least 240,000 ms). Not a number of the game. */
const RIDES_LOOP_MS = 240_000;
/** The test's own patience, not a number of the game: the most steps the fight is ridden for. */
const PATIENCE_STEPS = 12_000;
const PCT = 100; // per cent: a unit
const BASE = textScales()[0]! * PCT;
const PLACES = 3; // the places a logged measure is written to

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');

type Rect = { x: number; y: number; width: number; height: number };
/** A mark's rectangle in the window, as clearOfHud reads it (src/ui/edge-marker.ts). */
function rectOf(el: LayoutElement, lay: WindowLayout): Rect {
  const [x, y, width, height] = el.box as [number, number, number, number];
  return pinnedRect(lay, { x, y, width, height }, el.pin as Pin);
}
/** The ground two rectangles share, in square pixels of the window; 0 where they share none or an edge alone. */
function shared(a: Rect, b: Rect): number {
  const w = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
  const h = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
  return w > 0 && h > 0 ? w * h : 0;
}
/** The kind of a danger mark, by the name its maker gives it. */
type Kind = 'gate' | 'chevron' | 'boss';
const kindOf = (el: LayoutElement): Kind => (el.name.startsWith(GATE_MARKER) ? 'gate' : el.name.startsWith(CHEVRON) ? 'chevron' : 'boss');

/** The first Runner's fight of the data's levels, in the data's order. */
function firstRunner(core: Core): { level: LevelId; at: number } {
  for (const land of core.data.tables.levels) for (const row of land.levels) {
    const level = levelId({ land: land.number, level: row.level });
    const at = core.data.level(level).fights.findIndex((fight) => barKindOf(fight) === 'runner');
    if (at >= 0) return { level, at };
  }
  throw new Error('No level of the data holds a Runner\'s fight.');
}

/** What one meeting was: the worst seen of its pair of kinds. */
interface Meet { ticks: number; first: number | null; mostShare: number; at: string }
const none = (): Meet => ({ ticks: 0, first: null, mostShare: 0, at: '' });

describe('O1372: a gate\'s mark and the other danger marks of the border, as the app lays them in a ridden Runner\'s fight', () => {
  for (const window of WINDOWS) {
    it(`${window}: the first Runner's fight of the data ridden on the real loop: on no tick does a gate's mark's rectangle lie over the boss's marker's or over a chevron's`, () => {
      const core = makeCore(window);
      const { level, at } = firstRunner(core);
      core.rideAt(level, true);
      core.state()!.due.bossWarning = at;
      const lay = core.layout();
      const row = hudRowShare(lay, BASE);
      let form: LayoutElement | null = null;
      const seen = { locked: 0, notLive: 0, laid: 0, gate: 0, boss: 0, chevron: 0, gateAndBoss: 0, gateMovedByHud: 0, bossMovedByHud: 0 };
      const screens: Record<string, number> = {};
      // As drawn (after clearOfHud): a gate's mark over the boss's marker, over a chevron, over the other gate's; and the boss's marker over a chevron.
      const meets: Record<string, Meet> = { 'gate over boss': none(), 'gate over chevron': none(), 'gate over gate': none(), 'boss over chevron': none() };
      // As laid on the border, before clearOfHud moves any off the HUD: the same pairs, for the record.
      const raw: Record<string, number> = { 'gate over boss': 0, 'gate over chevron': 0, 'gate over gate': 0, 'boss over chevron': 0 };
      for (let n = 0; n < PATIENCE_STEPS; n++) {
        if (!core.step()) break;
        const state = core.state()!;
        if (state.boss === null && state.fightsDone.includes(at)) break;
        const ring = state.boss?.ring ?? null;
        if (ring === null || !ring.locked) continue;
        seen.locked += 1;
        const screen = core.screen();
        screens[screen.id] = (screens[screen.id] ?? 0) + 1;
        const source = markerSource(state);
        // The page lays the border's marks on a live screen alone (src/app/game.ts).
        if (!LIVE_SCREENS.includes(screen.id) || screen.moment === null || source === null) { seen.notLive += 1; continue; }
        form ??= bossMarkerForm(layoutFile(source.id, source.moment, lay.family))!;
        const hud = bound(screen.id, layoutFile(screen.id, screen.moment, lay.family), state, core.ui(), true).elements;
        const danger = dangerOnBorder(form, state, lay, screen.id === 'boss_bar', row);
        const more = inDrawOrder(danger, []);
        const drawn = clearOfHud(more, hud, lay, state.view);
        expect(drawn.map((el) => el.name), `tick ${state.clock.tick}`).toEqual(more.map((el) => el.name));
        if (drawn.length === 0) continue;
        seen.laid += 1;
        const kinds = drawn.map(kindOf);
        if (kinds.includes('gate')) seen.gate += 1;
        if (kinds.includes('boss')) seen.boss += 1;
        if (kinds.includes('chevron')) seen.chevron += 1;
        if (kinds.includes('gate') && kinds.includes('boss')) seen.gateAndBoss += 1;
        const before = more.map((el) => rectOf(el, lay));
        const after = drawn.map((el) => rectOf(el, lay));
        // clearOfHud hands back the very mark it did not move.
        if (drawn.some((el, i) => el !== more[i] && kinds[i] === 'gate')) seen.gateMovedByHud += 1;
        if (drawn.some((el, i) => el !== more[i] && kinds[i] === 'boss')) seen.bossMovedByHud += 1;
        const met = new Set<string>();
        const metRaw = new Set<string>();
        for (let i = 0; i < drawn.length; i++) for (let j = 0; j < drawn.length; j++) {
          if (i === j) continue;
          const pair = `${kinds[i]} over ${kinds[j]}`;
          if (!(pair in meets) || (kinds[i] === kinds[j] && j < i)) continue;
          if (shared(before[i]!, before[j]!) > 0) metRaw.add(pair);
          const ground = shared(after[i]!, after[j]!);
          if (ground === 0) continue;
          met.add(pair);
          const meet = meets[pair]!;
          const share = ground / (after[i]!.width * after[i]!.height);
          meet.first ??= state.clock.tick;
          if (share > meet.mostShare) { meet.mostShare = share; meet.at = `tick ${state.clock.tick}, ${drawn[i]!.name} and ${drawn[j]!.name}`; }
        }
        for (const pair of met) meets[pair]!.ticks += 1;
        for (const pair of metRaw) raw[pair]! += 1;
      }
      // The fight was ridden to its end, with its ring locked and the marks laid.
      expect(core.state()!.fightsDone, 'the fight ended').toContain(at);
      expect(seen.locked).toBeGreaterThan(0);
      const told = Object.entries(meets).map(([pair, m]) => `${pair} ${m.ticks}${m.ticks > 0 ? ` (first tick ${m.first}; most ${(m.mostShare * PCT).toFixed(PLACES)} per cent of the first's rectangle, ${m.at})` : ''}`).join('; ');
      console.log(`[gate-marks meet] ${window} ${level} fight ${at}: ticks ${JSON.stringify(seen)}; screens ${JSON.stringify(screens)}; AS DRAWN: ${told}; as laid before clearOfHud: ${JSON.stringify(raw)}`);
      // THE FINDING: where either is more than 0 the marks meet, and the count above is what is owed a cure.
      expect(meets['gate over boss']!.ticks, `ticks on which a gate's mark lies over the boss's marker (${meets['gate over boss']!.at})`).toBe(0);
      expect(meets['gate over chevron']!.ticks, `ticks on which a gate's mark lies over a chevron (${meets['gate over chevron']!.at})`).toBe(0);
    }, RIDES_LOOP_MS);
  }
});
