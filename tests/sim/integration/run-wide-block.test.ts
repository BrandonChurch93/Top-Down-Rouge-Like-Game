// The bed's run on the wide window with the boss's block as composed (the lead's order of Dec 2, 2026,
// 9:18 PM MT, the manager's ruling of 9:16 PM MT: "hudTop is the bottom of the boss's block as composed (the
// row with the boss's bar and its name plate) ... the same value always"; game-plan/SCREENS-run.md l.993, the
// boss's bar never covers the arena floor; BALANCE-feel.md l.176, the whole ring fits in the HUD-clear
// rectangle). It stands beside run-wide.test.ts, which rides the plan's table's 12% strip. The window is the
// wide one of config/showcase.json; its strip is what src/ui/hud-top.ts measures on the composed layout, the
// value the app sends. No zoom is typed: the bed sums the zoom the ring needs from the ring it saw.
import { expect, it } from 'vitest';
import showcase from '../../../config/showcase.json';
import { planTable, settingNumber } from '../../../src/data/index';
import { ZOOM_NONE, viewOf } from '../../../src/sim/contract/index';
import { hudTopShareOf } from '../../../src/ui/hud-top';
import { referenceWindow, textScales } from '../../../src/ui/window-rule';
import { BED_SEEDS, EveryTickRider, data, start } from './bed';
import { frameZoom, knightRoom, lockZoom, ringNeed } from './ring';
import { aimClauses } from './ring-aim';
import { bedSuite } from './suite';
import { rideLimit } from './limits';

rideLimit();

const PER_CENT = 100;
/** The name of the wide window in config/showcase.json. */
const NAME = 'wide';
const spec = (showcase.windows as unknown as Record<string, { width: number; height: number }>)[NAME]!;
const win = referenceWindow(NAME, spec);
/** The Text size a new player has: the first of the window rule's scales. */
const TEXT = textScales()[0]! * PER_CENT;
const SHARE = hudTopShareOf(win, TEXT);
const VIEW = viewOf(win.width / win.height, data, SHARE);
/** The plan's share for the same shape (BALANCE-feel.md l.55): the first row of its table. */
const shapes = planTable('BALANCE-feel').tables.find((t) => t.header.includes('Top HUD share'))!;
const PLAN_SHARE = parseFloat(shapes.rows[0]![shapes.header.indexOf('Top HUD share')]!) / PER_CENT;

bedSuite({
  name: `a new steer every tick on the ${NAME} window with the boss's block as composed, seed ${BED_SEEDS[0]}`,
  seed: BED_SEEDS[0],
  rider: () => new EveryTickRider(BED_SEEDS[0]),
  start: { ...start, view: VIEW },
  also: (run) => {
    /** The zoom the ring seen needs in this window: the bed's own sum (BALANCE-feel.md l.132, l.176). */
    const need = (): number => ringNeed(VIEW, run().facts.ring.ringR);
    /** The zoom of its lock: what it needs, and the knight's room above it where the data makes one (addendum 018). */
    const lock = (): number => lockZoom(data, VIEW, run().facts.ring.ringR);

    it('the window is wider than tall and its strip is the composed block, deeper than the plan\'s share', () => {
      console.log(`  the window: ${win.width}x${win.height}, the composed block ${(SHARE * PER_CENT).toFixed(1)}% of its height = ${VIEW.hudTop} L of ${VIEW.h} L (the plan's share ${(PLAN_SHARE * PER_CENT).toFixed(1)}%)`);
      expect(VIEW.w).toBeGreaterThan(VIEW.h);
      expect(SHARE).toBeGreaterThan(PLAN_SHARE);
      expect(run().file.start.view.hudTop).toBe(VIEW.hudTop);
    });

    it('the run meets a ring fight and rides it past the ease\'s end', () => {
      expect(run().facts.boss.ringsLocked).toBeGreaterThan(0);
      expect(run().facts.ring.watched).toBeGreaterThan(0);
    });

    it('from the ease\'s end to the fight\'s end the zoom is the lock\'s over the composed block: what the ring needs, over none and under the cap, and the knight\'s room above it where the data makes one', () => {
      const ring = run().facts.ring;
      console.log(`  the zoom the ring of ${ring.ringR} L needs here: ${need()}; with the knight's room of ${knightRoom(data)} L the lock's: ${lock()} (the cap ${settingNumber('boss_camera_max_zoom_out')})`);
      expect(need()).toBeGreaterThan(ZOOM_NONE);
      expect(need()).toBeLessThanOrEqual(settingNumber('boss_camera_max_zoom_out'));
      // No room, no change: the lock is what the ring needs. A room never brings the zoom under it or over the cap.
      if (knightRoom(data) === 0) expect(lock()).toBe(need());
      expect(lock()).toBeGreaterThanOrEqual(need());
      expect(lock()).toBeLessThanOrEqual(settingNumber('boss_camera_max_zoom_out'));
      expect(ring.zoomLeast).toBeCloseTo(lock());
      expect(ring.zoomMost).toBeCloseTo(lock());
    });

    // The bed's word on addendum 019 (the lead's yes of Dec 4, 2026, 4:46 AM MT): under the composed block
    // this window still holds no ring at the cap, so the lock stands still and the test below may ask the
    // outer ring whole in every tick of the rest. A deeper block or a data set that turned it into a held window
    // would say so here, and not as a ring cut.
    it('the frame of addendum 018 (the outer ring and the knight\'s room above it) fits this window at or under the cap: no ring is held here (addendum 019, rule 4)', () => {
      expect(frameZoom(data, VIEW, run().facts.ring.ringR)).toBeLessThanOrEqual(settingNumber('boss_camera_max_zoom_out'));
    });

    // Turned by rule 9 of kit/addenda/048-the-camera-keeps-the-knight-through-a-warning.md (the lead's order
    // of Dec 7, 2026, 2:23 AM MT). The clause was "from the ease's end to the fight's end", on the ring as
    // drawn, the warning's ticks among them: rule 6 of addendum 007 aimed the camera at the would-be spot.
    // Addendum 048 aims it at the knight through the warning and brings it to the locked centre by the
    // glide's length a tick (its rule 2: "until the lock, and through the glide after it, the faint ring may
    // stand off the picture's middle by its slide"), so the ring whole in the picture is the plan's line 176
    // from the camera's rest alone (./ring.ts, RingRest and dueTicks), on the locked wall.
    // The clause that stood beside it is turned into this one and the two of ./ring-aim.ts. It was the lead's
    // bound of Dec 3, 2026, 2:28 AM MT under rule 6 of addendum 007: "the locked wall is cut only while the
    // drawn ring stands off it, and by no more than the gap left on that tick". With the camera aimed at the
    // knight the wall may be cut while the drawn ring rests on it, on the camera's own way, so that bound is
    // no rule any more: its two counts are said below, not held. What is held is that the wall is cut in no
    // tick of the rest, and the way itself.
    it('from the camera\'s rest on the locked centre to the fight\'s end the whole outer ring of the locked wall lies inside the HUD-clear rectangle: the wall is cut only on the camera\'s way to it', () => {
      const ring = run().facts.ring;
      console.log(`  the locked wall: cut in ${ring.wallCutTicks} watched ticks, ${ring.rest.cutTicks} of them in the ${ring.rest.ticks} ticks of the rest (the old bound's counts, said: ${ring.wallCutAtRest} with the drawn ring at rest on it, ${ring.wallCutPastGap} by more than the drawn ring's gap); the drawn ring cut from the ease's end in ${ring.cutTicks}`);
      expect(ring.rest.ticks).toBeGreaterThan(0);
      expect(ring.rest.firstCut).toBe('');
      expect(ring.rest.cutTicks).toBe(0);
    });

    aimClauses(run);

    it('after a lock the drawn ring closes on the wall: the gap between them never grows', () => {
      const ring = run().facts.ring;
      expect(ring.firstGapGrew).toBe('');
      expect(ring.gapGrewTicks).toBe(0);
    });
  },
});
