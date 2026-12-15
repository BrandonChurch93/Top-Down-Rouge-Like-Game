// A GATE OF THE RUNNER'S RING UNDER THE BOSS'S BLOCK HAS ITS MARK AT THE BORDER (a hold beside row O2652).
//
// Row O2652 of the keeper's list: "the Runner and the open opening of his ring stand under the boss bar". The
// plan clashes with itself there (game-plan/SCREENS-run.md l.993, the bar "Never covers ... arena floor",
// against game-plan/BALANCE-feel.md l.140 to l.149: the Runner's 9 L ring fits no window and is paired with
// edge marks; l.176; l.405), and the lead rules it. The screens and app builder's order of Dec 10, 2026,
// 5:57 PM MT: "The green hold: YES. A test of tests/app: at every tick the open gate's point lies under a piece
// of the block, a gate's mark stands at the HUD-safe border. It holds what stands today whatever he rules."
//
// The plan the hold reads: BALANCE-feel.md l.127 (always on: "both Runner exit gate edge marks during a `9 L`
// Runner fight"), l.405 (a tracked "exit gate whose centre lies outside this HUD-safe rectangle pins its marker
// cleanly along that border").
//
// WHAT IS RIDDEN: every Runner's fight of the first land of the data, on the real loop, in the four windows of
// the showcase, by the test's own seeds; the fights before it marked over and the app's own rule telling the
// rules the bar's number, the fight called by the mark the loop itself sets (state.due.bossWarning), the knight
// kept alive by the rules' own test switch. THE HAND, the test's own and no rule of the game: no one steers
// until a gate unbars; from then, AFTER HIM (the floors builder's hand of
// tests/world/floors/runner-gate-under-bar.test.ts), the knight is steered straight at the Runner, or, BACK
// FROM THE GATE, straight away from the open gate's point (on a phone held upright the camera follows the
// knight, and the gate comes under the block as he falls back from it). The Runner's health is filled each
// step so that he lives to ride for the gate. Nothing is judged of the fight.
//
// WHAT IS READ on every step with the ring locked, by the app's own readers and as its page lays them
// (src/app/game.ts): the pieces of the boss's block where the scene shows them (src/ui/hud-top.ts `topFileOf`,
// `blockShares`, `blockAsShown`), the gates' points (src/ui/gate-marks.ts `gatesToMark`), and, on a step a
// gate's point lies under a piece, the danger marks of the border (`dangerOnBorder` with the page's own
// `settle`, then `clearOfHud` over the screen's own elements bound to the state). The scene's small bars, which
// the page clears the marks of too, are no part of it: no scene runs under Node.
//
// WHAT IS HELD, on every such step: (1) one gate's mark is drawn for each gate whose point lies outside the
// HUD-safe rectangle (src/ui/edge-marker.ts `bossSafe`, the view's own strip while the bar is shown, as the
// page asks it), no more, and every gate under a piece is one of them; (2) each gate's mark drawn lies whole
// inside that rectangle, to a pixel; (3) no gate's mark shares ground with a piece of the block. And that the
// case is met at all: in every window, steps on which an OPEN gate's point lies under a piece.
// SHOWN TO BITE (Dec 10, 2026, not kept): with `pinOnBorder` giving no pin on the top side, the file is red.
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { levelId, STEER_GRID, ticksOf, VIEW_UNITS_PER_L } from '../../src/sim/contract/index';
import type { LevelId } from '../../src/sim/contract/index';
import { dangerOnBorder } from '../../src/ui/border-danger';
import { bound } from '../../src/ui/bound';
import { pctOf } from '../../src/ui/chest-extras';
import { bossMarkerForm, bossSafe, clearOfHud, inDrawOrder, markerSource } from '../../src/ui/edge-marker';
import { LIVE_SCREENS } from '../../src/ui/flow';
import { GATE_MARKER, gatesToMark } from '../../src/ui/gate-marks';
import { barKindOf, blockAsShown, blockShares, hudRowShare, topFileOf, viewInputOf, windowView } from '../../src/ui/hud-top';
import type { LayoutElement } from '../../src/ui/layouts';
import { pinnedRect, textScales } from '../../src/ui/window-rule';
import type { Pin, WindowLayout } from '../../src/ui/window-rule';
import { RIDES_REAL_LOOP_MS, WINDOWS } from './hand-head';
import { layoutFile, makeCore, SEED, windowOf } from './helpers';

/** The test's own: the seeds of the fights (the showcase's own first). */
const SEEDS = [SEED, 1, 2] as const;
/** The test's own: the two hands from the step a gate unbars (the header's THE HAND). */
type Hand = 'after him' | 'back from the gate';
const HANDS: readonly Hand[] = ['after him', 'back from the gate'];
/** The test's own patience, not a number of the game: the most steps a fight is ridden for. */
const PATIENCE_STEPS = 12_000;
/** The Text size a new player has: the first of the window rule's scales. */
const PCT = pctOf(textScales()[0]!);
const HALF = 2;
/** A pixel of the window: a unit. A mark is laid on whole design units, the border in L. */
const PIXEL = 1;
const PLACES = 1; // the places a logged measure is written to
/** Every fight's own line is printed with GATE_UNDER=all in the environment; without it one line a window. */
const EVERY = process.env['GATE_UNDER'] === 'all';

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

/** Every level of the first land of the data that holds a Runner's fight, and the fight's place in it. */
function runnersOf(core: Core): { level: LevelId; at: number }[] {
  const land = core.data.tables.levels[0]!;
  return land.levels.flatMap((row) => {
    const level = levelId({ land: land.number, level: row.level });
    const at = core.data.level(level).fights.findIndex((fight) => barKindOf(fight) === 'runner');
    return at >= 0 ? [{ level, at }] : [];
  });
}

describe('O2652, what stands today: a gate of the Runner\'s ring whose point lies under a piece of the boss\'s block has its mark at the HUD-safe border', () => {
  for (const window of WINDOWS) {
    it(`${window}: the Runner's fights of the first land ridden after him on the real loop: on every step a gate's point lies under a piece of the block, a gate's mark is drawn whole inside the HUD-safe rectangle and on no piece of the block`, () => {
      const fights = runnersOf(makeCore(window));
      expect(fights.length).toBeGreaterThan(0);
      const lines: string[] = [];
      const off: string[] = [];
      let openUnder = 0;
      for (const { level, at } of fights) for (const seed of SEEDS) for (const hand of HANDS) {
        const core = makeCore(window, seed);
        core.rideAt(level, true);
        const lay = core.layout();
        const row = hudRowShare(lay, PCT);
        // The fights before his are over: the bar ahead is the Runner's, and the app's own rule tells the rules its number.
        const begun = core.state()!;
        for (let i = 0; i < at; i++) if (!begun.fightsDone.includes(i)) begun.fightsDone.push(i);
        const ease = ticksOf(core.data.number('boss_camera_ease_s'));
        for (let n = 0; n <= ease + core.data.stepHz; n++) core.step();
        // The number the rules hold is the Runner's bar's: as a run's start carries it (in L) or as an input lays it (whole thousandths of L).
        const want = viewInputOf(windowView(windowOf(window), lay, core.data, PCT, 'runner')).hudTop! / VIEW_UNITS_PER_L;
        expect(Math.abs(core.state()!.view.base.hudTop - want), `${level} seed ${seed}: the rules hold ${core.state()!.view.base.hudTop} L, the Runner's bar's number is ${want} L`).toBeLessThan(1 / VIEW_UNITS_PER_L);
        core.state()!.due.bossWarning = at;
        let form: LayoutElement | null = null;
        const seen = { locked: 0, gateOpen: 0, under: 0, openUnder: 0, marks: 0, missing: 0, offBorder: 0, onBlock: 0, overlay: 0 };
        let mostOut = 0, mostFar = 0;
        const pieces = new Set<string>();
        const sides = new Set<string>();
        for (let n = 0; n < PATIENCE_STEPS; n++) {
          // The hand: after him, from the step a gate unbars.
          const before = core.state()!;
          const he = before.boss === null ? undefined : before.enemies.find((e) => e.id === before.boss!.enemyId && !e.gone);
          const open = gatesToMark(before).find((gate) => gate.open);
          if (he !== undefined && before.run.overlay === null && open !== undefined) {
            he.hp = he.maxHp;
            const [to, way] = hand === 'after him' ? [he.pos, 1] : [open, -1];
            const dx = to.x - before.rider.pos.x, dy = to.y - before.rider.pos.y;
            const d = Math.hypot(dx, dy);
            if (d > 0) core.steer(Math.round(((way * dx) / d) * STEER_GRID), Math.round(((way * dy) / d) * STEER_GRID));
          }
          if (!core.step()) break;
          const state = core.state()!;
          if (state.boss === null && state.fightsDone.includes(at)) break;
          if (state.run.overlay !== null) seen.overlay += 1;
          const ring = state.boss?.ring ?? null;
          if (ring === null || !ring.locked) continue;
          seen.locked += 1;
          const gates = gatesToMark(state);
          if (gates.some((gate) => gate.open)) seen.gateOpen += 1;
          const screen = core.screen();
          if (!LIVE_SCREENS.includes(screen.id) || screen.moment === null) continue;
          const file = topFileOf(lay, PCT, screen.id, screen.moment);
          if (file === null) continue;
          // The pieces of the block on the ground, as the scene shows them.
          const v = state.view;
          const left = v.x - v.w / HALF, top = v.y - v.h / HALF;
          const block = blockAsShown(blockShares(file, lay), v, lay);
          const onGround = block.map((p) => ({ part: p.part, x: left + p.x * v.w, y: top + p.y * v.h, w: p.w * v.w, h: p.h * v.h }));
          const over = (gate: { x: number; y: number }): string[] => onGround.filter((r) => gate.x >= r.x && gate.x <= r.x + r.w && gate.y >= r.y && gate.y <= r.y + r.h).map((r) => r.part);
          const under = gates.filter((gate) => over(gate).length > 0);
          if (under.length === 0) continue;
          seen.under += 1;
          for (const gate of under) for (const part of over(gate)) pieces.add(part);
          if (under.some((gate) => gate.open)) seen.openUnder += 1;
          // The danger marks of the border, as the page lays them.
          const source = markerSource(state);
          expect(source, `${level} seed ${seed} tick ${state.clock.tick}: a fight that stands names its warning's file`).not.toBeNull();
          form ??= bossMarkerForm(layoutFile(source!.id, source!.moment, lay.family))!;
          const hud = bound(screen.id, layoutFile(screen.id, screen.moment, lay.family), state, core.ui(), true).elements;
          const barShown = screen.id === 'boss_bar';
          const danger = dangerOnBorder(form, state, lay, barShown, row, (marker) => clearOfHud([marker], hud, lay, state.view)[0]!);
          const drawn = clearOfHud(inDrawOrder(danger, []), hud, lay, state.view);
          const marks = drawn.filter((el) => el.name.startsWith(GATE_MARKER));
          seen.marks += marks.length;
          for (const mark of marks) sides.add(mark.name);
          const at3 = `${level} seed ${seed}, ${hand}, tick ${state.clock.tick} (${screen.id}/${screen.moment})`;
          // The HUD-safe rectangle, by the strip the page asks the marks' border of; the gates outside it, in the ring's own order (the marks' order).
          const safe = bossSafe(v, barShown ? undefined : row);
          const outside = gates.filter((gate) => gate.x < safe.left || gate.x > safe.right || gate.y < safe.top || gate.y > safe.bottom);
          if (marks.length !== outside.length || under.some((gate) => !outside.includes(gate))) { seen.missing += 1; if (seen.missing === 1) off.push(`${at3}: ${under.length} gates under a piece (${[...new Set(under.flatMap(over))].join(', ')}), ${outside.length} gates outside the HUD-safe rectangle, ${marks.length} gates' marks drawn`); }
          const px = { left: ((safe.left - left) / v.w) * lay.widthPx, right: ((safe.right - left) / v.w) * lay.widthPx, top: ((safe.top - top) / v.h) * lay.heightPx, bottom: ((safe.bottom - top) / v.h) * lay.heightPx };
          const blockPx = block.map((p) => ({ x: p.x * lay.widthPx, y: p.y * lay.heightPx, width: p.w * lay.widthPx, height: p.h * lay.heightPx }));
          let outNow = 0, onNow = 0;
          marks.forEach((mark, k) => {
            const r = rectOf(mark, lay);
            // How far the mark's middle stands from its gate's point brought to the rectangle's border, in pixels (printed, pinned nowhere: a mark may stand beside the boss's marker).
            const gate = outside[k];
            if (gate !== undefined) {
              const gx = ((Math.min(safe.right, Math.max(safe.left, gate.x)) - left) / v.w) * lay.widthPx, gy = ((Math.min(safe.bottom, Math.max(safe.top, gate.y)) - top) / v.h) * lay.heightPx;
              mostFar = Math.max(mostFar, Math.hypot(r.x + r.width / HALF - gx, r.y + r.height / HALF - gy));
            }
            outNow = Math.max(outNow, px.left - r.x, r.x + r.width - px.right, px.top - r.y, r.y + r.height - px.bottom);
            onNow += blockPx.reduce((sum, piece) => sum + shared(r, piece), 0);
          });
          mostOut = Math.max(mostOut, outNow);
          if (outNow > PIXEL) { seen.offBorder += 1; if (seen.offBorder === 1) off.push(`${at3}: a gate's mark ${outNow.toFixed(PLACES)} px outside the HUD-safe rectangle`); }
          if (onNow > 0) { seen.onBlock += 1; if (seen.onBlock === 1) off.push(`${at3}: a gate's mark shares ${onNow.toFixed(PLACES)} square px with a piece of the block`); }
        }
        openUnder += seen.openUnder;
        lines.push(`${level} fight ${at}, seed ${seed}, ${hand}: ${JSON.stringify(seen)}; pieces ${[...pieces].sort().join(', ') || 'none'}; marks ${[...sides].sort().join(' | ') || 'none'}; a mark at most ${mostOut.toFixed(PLACES)} px past the HUD-safe rectangle, its middle at most ${mostFar.toFixed(PLACES)} px from its gate's point on the border; ended ${core.state()!.fightsDone.includes(at) ? 'yes' : 'NO'}`);
      }
      console.log(`[gate mark under block] ${window}, Text ${PCT}: ${lines.length} fights; steps on which an open gate's point lies under a piece of the block ${openUnder}${EVERY ? `\n${lines.join('\n')}` : ''}`);
      // The case is met: an open gate's point under a piece of the block.
      expect(openUnder, `${window}: steps on which an open gate's point lies under a piece of the block`).toBeGreaterThan(0);
      expect(off).toEqual([]);
    }, RIDES_REAL_LOOP_MS);
  }
});
