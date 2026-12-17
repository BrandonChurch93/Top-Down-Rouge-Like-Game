// THE LORD'S BAR, ITS NUMBER AND THE RING UNDER IT (rows O799 and O853 of the keeper's list).
//
// O799, the screens and app builder's own finding: "hudTop does not count the lord's caption under the bar";
// "`hudTop` is read on `bar_giant`, which has no caption". O853, his own measure: "under the captioned bar the 6 L
// ring needs a zoom of 1.260 on the wide window, over the cap of 1.25: THE WHOLE RING NO LONGER FITS TOP TO
// BOTTOM ON THE WIDE WINDOW IN A LEVEL'S LAST FI[GHT]", the last fight being captioned, a lord's or not, by his
// pick of that day. His order of Dec 10, 2026, 2:42 AM MT: "what stands today, by a test that reads
// src/ui/hud-top.ts's own readers and the data's ring".
//
// WHAT IS READ, and nothing of it typed here:
// 1. Every fight of every level of the data: its kind of bar (src/ui/hud-top.ts `barKindOf`) and the ring the
//    rules lay for it, read off the state of that fight begun on the real loop (state.boss.ring).
// 2. Each lord's fight on each window of the showcase at each Text size: the fights before his are marked over
//    in the state (as the quiet field's boss leaves them in tests/ui/hud-top.test.ts; no fight before his is
//    ridden here), the app's own rule then tells the rules the captioned bar's number (`barOwedNow`), his
//    warning is called and he is ridden on the real loop until he stands and the camera's ease is over.
// 3. The ring's fit under each kind's own number, by the camera's own sum (src/sim/rider/index.ts `ringFit`) on
//    the view the app hands the rules (`windowView` through `viewInputOf`).
// tests/ui/hud-top.test.ts holds the number on the carried files and its telling under the quiet field;
// tests/ui/bar-kinds.test.ts holds every fight's kind. This holds the two rows' own cases on the real loop.
import { beforeAll, describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { levelId, ticksOf, VIEW_UNITS_PER_L } from '../../src/sim/contract/index';
import type { LevelId } from '../../src/sim/contract/index';
import { ringFit } from '../../src/sim/rider/index';
import { pctOf } from '../../src/ui/chest-extras';
import { BAR_KINDS, barKindOf, barMomentFile, barMomentsOf, hudTopShare, stripBottomPx, viewInputOf, windowView } from '../../src/ui/hud-top';
import type { BarKind } from '../../src/ui/hud-top';
import { textScales } from '../../src/ui/window-rule';
import { RIDES_REAL_LOOP_MS, WINDOWS } from './hand-head';
import { makeCore, windowOf } from './helpers';

/** The test's own patience, not a number of the game: the most steps a boss is waited for (tests/app/fights-ride.test.ts). */
const PATIENCE_STEPS = 200_000;
/** The kind of bar with a caption under it: a lord's. */
const LORDS_BAR: BarKind = 'captioned';

interface FightSeen { level: LevelId; at: number; land: number; card: string; kind: BarKind; lord: boolean; last: boolean; r: number }
const fights: FightSeen[] = [];

/** The views the app has sent the rules in this ride. */
const views = (core: Core): number => core.replay()!.inputs.filter((e) => e.type === 'view').length;
/** The view the app hands the rules under a kind of bar, in L, as the rules lay it (an input's whole thousandths of L). */
function baseOf(core: Core, window: string, pct: number, kind: BarKind): { w: number; h: number; hudTop: number } {
  const sent = viewInputOf(windowView(windowOf(window), core.layout(), core.data, pct, kind));
  return { w: sent.w / VIEW_UNITS_PER_L, h: sent.h / VIEW_UNITS_PER_L, hudTop: sent.hudTop! / VIEW_UNITS_PER_L };
}

beforeAll(() => {
  const probe = makeCore();
  for (const land of probe.data.tables.levels) for (const row of land.levels) {
    const level = levelId({ land: land.number, level: row.level });
    probe.data.level(level).fights.forEach((fight, at) => {
      // The fight begun as the Ride's deed begins it, its warning called: the rules lay its ring at once.
      const core = makeCore();
      core.rideAt(level, true);
      core.state()!.due.bossWarning = at;
      for (let n = 0; n < PATIENCE_STEPS && core.state()!.boss?.ring === undefined; n++) if (!core.step()) break;
      const ring = core.state()!.boss?.ring;
      if (ring === undefined || ring === null) throw new Error(`${level}, fight ${at} (${fight.card}): the rules lay no ring for it.`);
      fights.push({ level, at, land: land.number, card: fight.card, kind: barKindOf(fight), lord: fight.row.lord === true, last: fight.last, r: ring.r });
    });
  }
}, RIDES_REAL_LOOP_MS);

describe('the lord\'s bar: its number in the rules, and the ring under it', () => {
  it('O853: the captioned bar stands over a lord\'s fight alone, in the lords\' ring; no fight of the standard ring stands under it, a level\'s last fight or not', () => {
    const data = makeCore().data;
    const captioned = fights.filter((f) => f.kind === LORDS_BAR);
    expect(captioned.length).toBeGreaterThan(0);
    expect(captioned.filter((f) => !f.lord || f.r !== data.number('lord_arena_radius_L')).map((f) => `${f.level} fight ${f.at} ${f.card}: ring ${f.r}`)).toEqual([]);
    expect(fights.filter((f) => f.lord && f.kind !== LORDS_BAR).map((f) => `${f.level} fight ${f.at}`)).toEqual([]);
    // The row's own case, a ring of boss_arena_radius_L under the captioned bar: the two rings are two numbers, so the line of the lords' ring above holds it.
    expect(data.number('boss_arena_radius_L')).not.toBe(data.number('lord_arena_radius_L'));
    // A level's last fight that is no lord's: the data holds one, the premise of the title's last clause; the line of the lords' fights above holds that none stands under the captioned bar.
    const lastNoLords = fights.filter((f) => f.last && !f.lord);
    expect(lastNoLords.length).toBeGreaterThan(0);
    const tally: Record<string, number> = {};
    for (const f of fights) { const key = `${f.kind}, ring ${f.r}${f.last ? ', last' : ''}`; tally[key] = (tally[key] ?? 0) + 1; }
    console.log(`captioned-bar-ring: ${fights.length} fights of the data, by kind of bar and ring: ${JSON.stringify(tally)}`);
  }, RIDES_REAL_LOOP_MS);

  it('O799: in every lord\'s fight, on every window at every Text size, the rules hold the captioned bar\'s number: told once before the fight by the app\'s own rule, never in it, and no deeper block of the kind stands under it', () => {
    const lords = fights.filter((f) => f.kind === LORDS_BAR);
    for (const window of WINDOWS) for (const scale of textScales()) {
      const pct = pctOf(scale);
      for (const f of lords) {
        const core = makeCore(window);
        core.setTextSize(pct);
        core.rideAt(f.level, true);
        const lay = core.layout();
        const want = baseOf(core, window, pct, LORDS_BAR);
        // The number is the foot of the deepest block either moment of his bar lays (the phase tag, `Guarded`, the notches).
        const feet = barMomentsOf(LORDS_BAR).map((moment) => stripBottomPx(barMomentFile(lay, pct, moment), lay, ['row', 'boss']));
        expect(hudTopShare(lay, pct, LORDS_BAR) * lay.heightPx, `${window} Text ${pct}`).toBe(Math.max(...feet));
        // The fights before his are over: the bar ahead is his, and the rule tells its number once the camera's way back is over.
        const state = core.state()!;
        for (let i = 0; i < f.at; i++) if (!state.fightsDone.includes(i)) state.fightsDone.push(i);
        const ease = ticksOf(core.data.number('boss_camera_ease_s'));
        const opens = barKindOf(core.data.level(f.level).fights[0]!);
        for (let n = 0; n <= ease + core.data.stepHz && views(core) === 0; n++) core.step();
        core.step();
        expect([window, pct, f.land, views(core)]).toEqual([window, pct, f.land, opens === LORDS_BAR ? 0 : 1]);
        expect([window, pct, f.land, core.state()!.view.base.hudTop]).toEqual([window, pct, f.land, want.hudTop]);
        // His warning, and he stands; through the ease after it no view more is sent and the number stands.
        core.state()!.due.bossWarning = f.at;
        const stands = (): boolean => { const boss = core.state()!.boss; return boss !== null && boss.stage !== 'warning'; };
        for (let n = 0; n < PATIENCE_STEPS && !stands(); n++) if (!core.step()) break;
        expect(stands(), `${window} Text ${pct} land ${f.land}`).toBe(true);
        for (let n = 0; n < ease + ease; n++) {
          core.step();
          expect(core.state()!.view.base.hudTop).toBe(want.hudTop);
        }
        expect(views(core)).toBe(opens === LORDS_BAR ? 0 : 1);
        expect(barMomentsOf(LORDS_BAR)).toContain(core.screen().moment);
        // The camera is at the zoom its own sum gives under that number, for the ring the rules laid.
        const fit = ringFit(core.data, core.state()!.view.base, core.state()!.boss!.ring!.r);
        expect([window, pct, f.land, core.state()!.view.zoom]).toEqual([window, pct, f.land, fit.zoom]);
      }
    }
  }, RIDES_REAL_LOOP_MS);

  it('the standard ring under the number of each kind of bar it is fought under: on a window wider than high it is held across, and top to bottom it fits or is held at the cap (kit/addenda/019, rule 1)', () => {
    const data = makeCore().data;
    const standard = data.number('boss_arena_radius_L');
    const kinds = BAR_KINDS.filter((kind) => fights.some((f) => f.kind === kind && f.r === standard));
    expect(kinds.length).toBeGreaterThan(0);
    const off: string[] = [];
    const short: string[] = [];
    let measured = 0;
    for (const window of WINDOWS) for (const scale of textScales()) {
      const pct = pctOf(scale);
      const core = makeCore(window);
      for (const kind of kinds) {
        const base = baseOf(core, window, pct, kind);
        if (base.h > base.w) continue;
        measured += 1;
        const fit = ringFit(core.data, base, standard);
        const said = `${window} Text ${pct} ${kind}: the strip ${base.hudTop} L, the ring needs ${fit.need.toFixed(3)}, the cap ${fit.cap}`;
        if (!fit.fitsX || !(fit.fitsY || fit.held) || fit.zoom > fit.cap) off.push(said);
        if (!fit.fitsY) short.push(said);
      }
    }
    expect(measured, 'no window wider than high was measured under any kind of bar: all were passed over at the leave, and the line below would pass on nothing').toBeGreaterThan(0);
    console.log(`captioned-bar-ring: the standard ring (${standard} L) under the bars of ${kinds.join(', ')}; held at the cap with its outer ring not whole top to bottom (kit/addenda/019): ${short.join('; ') || 'none'}`);
    expect(off).toEqual([]);
  }, RIDES_REAL_LOOP_MS);
});
