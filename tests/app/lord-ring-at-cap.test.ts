// A LORD'S RING ON A WINDOW WIDER THAN HIGH, AT THE CAP (row O853 of the keeper's list; the case no test held).
//
// O853, the screens and app builder's own measure: "under the captioned bar the 6 L ring needs a zoom of 1.260
// on the wide window, over the cap of 1.25: THE WHOLE RING NO LONGER FITS TOP TO BOTTOM ON THE WIDE WINDOW IN A
// LEVEL'S LAST FIGHT". tests/app/captioned-bar-ring.test.ts holds what came of it: the captioned bar stands over
// a lord's fight alone, and the standard ring under every bar it is fought under. What stood in no test: THE
// LORD'S OWN RING under his captioned bar on the wide window. The screens and app builder's order of Dec 10,
// 2026, 5:57 PM MT: "write the missing test: a lord's fight on the wide window at the cap, by
// captioned-bar-ring's own measure. If it is red, the red alone and its figures".
//
// THE PLAN (game-plan/BALANCE-feel.md, the table of l.140 to l.149): "Computer 16:9 | Lord 8 L / Runner 9 L |
// 16.8 / 18.8 | 1.25x (cap) | ... | Full outer fits? No | ... | Edge markers: Yes (boss / gates / lanes)"; l.176:
// "On computer, iPad, or sideways phone when a ring exceeds `boss_camera_max_zoom_out = 1.25`, the camera clamps
// the fitting axis so the ring stays framed and uses a weighted blend ... on the narrower axis".
//
// WHAT IS READ, and nothing of it typed here:
// 1. BY THE SUM (src/sim/rider/index.ts `ringFit`, on the view the app hands the rules under the captioned bar:
//    `windowView` through `viewInputOf`), on the wide window at every Text size: the lord's ring asks more than
//    the cap, the zoom stands at the cap, the ring is whole side to side and not top to bottom, and it is no
//    ring "held" (kit/addenda/019, rule 4: a lord's ring stays with line 176). The other windows are printed,
//    pinned nowhere.
// 2. RIDDEN on the real loop, every lord's fight of the data on the wide window at every Text size, as
//    captioned-bar-ring rides them (the fights before his marked over, the app's own rule telling the rules the
//    bar's number, his warning called, a knight no one steers kept alive by the rules' own test switch): from
//    the end of the camera's ease, on every step of the test's own span, the camera stands at the cap, the
//    outer ring lies whole between the view's two sides, and the knight's point lies in the HUD-clear rectangle
//    (under the foot of the block the rules hold, over the window's foot). What is printed and pinned nowhere:
//    how much of the outer ring the HUD-clear rectangle leaves out top to bottom, and the knight's least way to
//    its top and to its foot beside the plan's least (camera_ring_knight_min_edge_L, the rules' own to hold).
import { beforeAll, describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { proseNumber } from '../../src/data/index';
import { levelId, ticksOf, VIEW_UNITS_PER_L } from '../../src/sim/contract/index';
import type { LevelId } from '../../src/sim/contract/index';
import { ringFit } from '../../src/sim/rider/index';
import { pctOf } from '../../src/ui/chest-extras';
import { barKindOf, barMomentsOf, viewInputOf, windowView } from '../../src/ui/hud-top';
import type { BarKind } from '../../src/ui/hud-top';
import { textScales } from '../../src/ui/window-rule';
import { RIDES_REAL_LOOP_MS, WINDOWS } from './hand-head';
import { makeCore, windowOf } from './helpers';

/** The window of the row: the computer's. */
const WIDE = 'wide';
/** The kind of bar with a caption under it: a lord's. */
const LORDS_BAR: BarKind = 'captioned';
/** The test's own patience, not a number of the game: the most steps a lord is waited for (tests/app/captioned-bar-ring.test.ts). */
const PATIENCE_STEPS = 200_000;
/** The test's own span, not a number of the game: the seconds of a lord's fight ridden after the camera's ease. */
const SPAN_S = 20;
/** The test's own: a hair of L, for a sum of floats (the rules lay a view in whole thousandths of L). */
const HAIR_L = 1 / VIEW_UNITS_PER_L;
const HALF = 2;
const PLACES = 3; // the places a logged measure is written to

interface LordsFight { level: LevelId; at: number; land: number; card: string }
const lords: LordsFight[] = [];

/** The views the app has sent the rules in this ride. */
const views = (core: Core): number => core.replay()!.inputs.filter((e) => e.type === 'view').length;
/** The view the app hands the rules under a kind of bar, in L, as the rules lay it (an input's whole thousandths of L). */
function baseOf(core: Core, window: string, pct: number, kind: BarKind): { w: number; h: number; hudTop: number } {
  const sent = viewInputOf(windowView(windowOf(window), core.layout(), core.data, pct, kind));
  return { w: sent.w / VIEW_UNITS_PER_L, h: sent.h / VIEW_UNITS_PER_L, hudTop: sent.hudTop! / VIEW_UNITS_PER_L };
}
const f3 = (n: number): string => n.toFixed(PLACES);

beforeAll(() => {
  const probe = makeCore();
  for (const land of probe.data.tables.levels) for (const row of land.levels) {
    const level = levelId({ land: land.number, level: row.level });
    probe.data.level(level).fights.forEach((fight, at) => {
      if (fight.row.lord === true) lords.push({ level, at, land: land.number, card: fight.card });
    });
  }
});

describe('O853: a lord\'s ring under his captioned bar on the wide window, at the cap', () => {
  it('the data holds lords\' fights, each under the captioned bar, and the wide window is one of the showcase', () => {
    const data = makeCore().data;
    expect(lords.length).toBeGreaterThan(0);
    expect(lords.filter((f) => barKindOf(data.level(f.level).fights[f.at]!) !== LORDS_BAR).map((f) => `${f.level} fight ${f.at}`)).toEqual([]);
    expect(WINDOWS).toContain(WIDE);
  }, RIDES_REAL_LOOP_MS);

  it('by the camera\'s own sum, on the wide window at every Text size: the lord\'s ring asks more than the cap, the zoom stands at the cap, the ring is whole side to side and not top to bottom, and is no ring held (the plan\'s table: "1.25x (cap)", "No")', () => {
    const data = makeCore().data;
    const lordR = data.number('lord_arena_radius_L');
    const lines: string[] = [];
    for (const window of WINDOWS) for (const scale of textScales()) {
      const pct = pctOf(scale);
      const core = makeCore(window);
      const base = baseOf(core, window, pct, LORDS_BAR);
      const fit = ringFit(core.data, base, lordR);
      const clear = (base.h - base.hudTop) * fit.zoom;
      lines.push(`${window} Text ${pct}: the window ${f3(base.w)} by ${f3(base.h)} L, the captioned block's foot ${f3(base.hudTop)} L; the ring (outer ${f3(fit.outer)} L) asks ${f3(fit.need)}, the cap ${fit.cap}, the zoom ${f3(fit.zoom)}; side to side ${fit.fitsX ? 'whole' : 'NOT whole'}; top to bottom ${fit.fitsY ? 'whole' : `NOT whole, ${f3(fit.outer - clear)} L of it outside the ${f3(clear)} L under the block`}; held ${fit.held}`);
      if (window !== WIDE) continue;
      expect(base.w, `${window} Text ${pct}: wider than high`).toBeGreaterThan(base.h);
      expect(fit.cap).toBe(data.number('boss_camera_max_zoom_out'));
      expect([window, pct, fit.need > fit.cap], `${window} Text ${pct}: asks ${fit.need}`).toEqual([window, pct, true]);
      expect([window, pct, fit.zoom]).toEqual([window, pct, fit.cap]);
      expect([window, pct, fit.fitsX, fit.fitsY, fit.held]).toEqual([window, pct, true, false, false]);
    }
    console.log(`lord-ring-at-cap, BY THE SUM, the lord's ring (${lordR} L) under the captioned bar:\n${lines.join('\n')}`);
  }, RIDES_REAL_LOOP_MS);

  it('ridden, every lord\'s fight of the data on the wide window at every Text size: from the end of the camera\'s ease the camera stands at the cap, the outer ring lies whole between the view\'s two sides, and the knight\'s point lies in the HUD-clear rectangle, on every step', () => {
    const band = proseNumber('boss_arena_band_L');
    const keep = proseNumber('camera_ring_knight_min_edge_L');
    const lines: string[] = [];
    const off: string[] = [];
    let met = 0;
    for (const scale of textScales()) {
      const pct = pctOf(scale);
      for (const f of lords) {
        const core = makeCore(WIDE);
        core.setTextSize(pct);
        core.rideAt(f.level, true);
        const want = baseOf(core, WIDE, pct, LORDS_BAR);
        // The fights before his are over: the bar ahead is his, and the app's rule tells the rules its number (captioned-bar-ring's own way).
        const state = core.state()!;
        for (let i = 0; i < f.at; i++) if (!state.fightsDone.includes(i)) state.fightsDone.push(i);
        const ease = ticksOf(core.data.number('boss_camera_ease_s'));
        const opens = barKindOf(core.data.level(f.level).fights[0]!);
        for (let n = 0; n <= ease + core.data.stepHz && views(core) === 0; n++) core.step();
        core.step();
        expect([pct, f.land, core.state()!.view.base.hudTop]).toEqual([pct, f.land, want.hudTop]);
        expect(views(core)).toBe(opens === LORDS_BAR ? 0 : 1);
        // His warning, he stands, and the camera's ease is over.
        core.state()!.due.bossWarning = f.at;
        const stands = (): boolean => { const boss = core.state()!.boss; return boss !== null && boss.stage !== 'warning'; };
        for (let n = 0; n < PATIENCE_STEPS && !stands(); n++) if (!core.step()) break;
        expect(stands(), `Text ${pct} land ${f.land}`).toBe(true);
        for (let n = 0; n < ease + ease; n++) core.step();
        expect(barMomentsOf(LORDS_BAR)).toContain(core.screen().moment);
        const fit = ringFit(core.data, core.state()!.view.base, core.state()!.boss!.ring!.r);
        expect([pct, f.land, fit.zoom]).toEqual([pct, f.land, fit.cap]);
        // The span: every step while his fight stands.
        const seen = { steps: 0, zoomOff: 0, acrossOff: 0, knightOff: 0 };
        let leastTop = Infinity, leastFoot = Infinity, mostCut = 0, mostAcross = -Infinity;
        for (let n = 0; n < SPAN_S * core.data.stepHz; n++) {
          if (!core.step()) break;
          const now = core.state()!;
          const ring = now.boss?.ring ?? null;
          if (now.boss === null || ring === null || now.run.end !== null) break;
          const v = now.view;
          seen.steps += 1;
          if (v.zoom !== fit.cap) seen.zoomOff += 1;
          const outer = HALF * (ring.r + band);
          const left = v.x - v.w / HALF, right = v.x + v.w / HALF;
          // How far the outer ring lies past a side of the view (under 0: inside it).
          const across = Math.max(left - (ring.x - outer / HALF), (ring.x + outer / HALF) - right);
          mostAcross = Math.max(mostAcross, across);
          if (across > HAIR_L) seen.acrossOff += 1;
          // The HUD-clear rectangle: under the foot of the block the rules hold, over the window's foot.
          const clearTop = v.y - v.h / HALF + v.base.hudTop * v.zoom, clearFoot = v.y + v.h / HALF;
          mostCut = Math.max(mostCut, outer - (clearFoot - clearTop));
          const toTop = now.rider.pos.y - clearTop, toFoot = clearFoot - now.rider.pos.y;
          leastTop = Math.min(leastTop, toTop);
          leastFoot = Math.min(leastFoot, toFoot);
          if (toTop < 0 || toFoot < 0 || now.rider.pos.x < left || now.rider.pos.x > right) seen.knightOff += 1;
        }
        const said = `Text ${pct}, ${f.level} fight ${f.at} (${f.card}): ${seen.steps} steps; the camera off the cap on ${seen.zoomOff}; the outer ring past a side of the view on ${seen.acrossOff} (at most ${f3(mostAcross)} L past, under 0 is inside); the knight outside the HUD-clear rectangle on ${seen.knightOff}; top to bottom ${f3(mostCut)} L of the outer ring outside it; the knight's least way to its top ${f3(leastTop)} L, to its foot ${f3(leastFoot)} L (the plan's least ${keep} L)`;
        lines.push(said);
        expect(seen.steps, said).toBeGreaterThan(0);
        if (seen.zoomOff > 0 || seen.acrossOff > 0 || seen.knightOff > 0) off.push(said);
        met += 1;
      }
    }
    console.log(`lord-ring-at-cap, RIDDEN on the ${WIDE} window (${SPAN_S} s of each fight after the camera's ease):\n${lines.join('\n')}`);
    expect(met).toBe(textScales().length * lords.length);
    expect(off).toEqual([]);
  }, RIDES_REAL_LOOP_MS);
});
