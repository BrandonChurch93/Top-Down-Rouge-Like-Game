// The bed's run in a held window (the lead's order of Dec 4, 2026, 4:46 AM MT: "a third bed run in a held
// window (019's rules 1 to 3: the zoom at the cap, the clear rectangle's lower edge never past the ring's
// lowest point, its upper edge never past the room above the ring), holding what B built, with a red
// control"). kit/addenda/019-a-standard-ring-held-at-the-cap.md: a standard boss's ring whose frame of
// addendum 018 does not fit the HUD-clear rectangle by its height at the cap is held all the same; the zoom
// stands at the cap, side to side the view stands on the ring's centre, and up and down it moves with the
// knight's place across the floor. The kiter rides a whole run on the real modules in such a window, and
// from the camera's rest on the locked ring to the fight's end the bed holds the addendum's rules 1 and 3 on
// every tick and of rule 2 that the view moved, by no more than what the frame lacks.
// Where the watch begins (kit/addenda/048-the-camera-keeps-the-knight-through-a-warning.md, rule 9; the
// lead's order of Dec 7, 2026, 2:23 AM MT: "the watch of the rules of addendum 019 begins where the aim
// rests on the locked centre, not in the warning"): through the warning the camera is aimed at the knight
// and from the lock it goes to the locked centre by the glide's length a tick (its rules 1 and 3), so the
// stand on the ring is a rule from the rest alone (./ring.ts, RingRest and dueTicks), on the locked wall.
// The zoom is no part of the aim and is held from the ease's end as before. The way itself is held by the
// two clauses of ./ring-aim.ts.
// PICK: "a held window" is read as the showcase's wide window under the bar with a row of words, the window
// the addendum's own fact measures (kit/addenda/019-a-standard-ring-held-at-the-cap.md l.12: "The ring needs
// 1.2595 against the cap 1.25"); it is held with the knight's room in the data and without it. To undo:
// another window of ./ring.ts frameZoom over the cap, one line here.
// The red controls: the measure on made views (ring-frame.test.ts), and here what the bed's two wide runs
// ask of a window that fits, which this window does not give.
import { expect, it } from 'vitest';
import showcase from '../../../config/showcase.json';
import { viewOf } from '../../../src/sim/contract/index';
import { hudTopShareOf } from '../../../src/ui/hud-top';
import { referenceWindow, textScales } from '../../../src/ui/window-rule';
import { BED_SEEDS, EveryTickRider, data, start } from './bed';
import { RING_BAND_L, frameZoom, knightRoom } from './ring';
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
/** The strip under the boss's bar with a row of words (src/ui/hud-top.ts, BarKind `captioned`). */
const SHARE = hudTopShareOf(win, TEXT, 'captioned');
const VIEW = viewOf(win.width / win.height, data, SHARE);

const CAP = data.number('boss_camera_max_zoom_out');
const R = data.number('boss_arena_radius_L');
const OUTER = (R + RING_BAND_L) + (R + RING_BAND_L);
const ROOM = knightRoom(data);
/** The HUD-clear rectangle's height at the cap, and what the frame lacks of it (addendum 019, rule 6 (a)). */
const CLEAR = (VIEW.h - (VIEW.hudTop ?? 0)) * CAP;
const LACK = OUTER + ROOM - CLEAR;

bedSuite({
  name: `a new steer every tick on the ${NAME} window under the bar with a row of words, a held window, seed ${BED_SEEDS[0]}`,
  seed: BED_SEEDS[0],
  rider: () => new EveryTickRider(BED_SEEDS[0]),
  start: { ...start, view: VIEW },
  also: (run) => {
    it('the window is a held one by the bed\'s own sums: wider than tall, the outer ring fits its width at the cap, and the frame needs more than the cap by its height (addendum 019, rule 1)', () => {
      console.log(`  the window: ${win.width}x${win.height}, the strip ${(SHARE * PER_CENT).toFixed(1)}% of its height = ${VIEW.hudTop} L of ${VIEW.h} L; the frame needs ${frameZoom(data, VIEW, R)} (the cap ${CAP}); the clear rectangle at the cap ${CLEAR} L for an outer ring of ${OUTER} L and a room of ${ROOM} L: the frame lacks ${LACK} L`);
      expect(VIEW.w).toBeGreaterThan(VIEW.h);
      expect(OUTER / VIEW.w).toBeLessThanOrEqual(CAP);
      expect(frameZoom(data, VIEW, R)).toBeGreaterThan(CAP);
      expect(LACK).toBeGreaterThan(0);
      expect(run().file.start.view.hudTop).toBe(VIEW.hudTop);
    });

    it('the run meets a ring fight of the standard ring and rides it past the ease\'s end and into the camera\'s rest', () => {
      expect(run().facts.boss.ringsLocked).toBeGreaterThan(0);
      expect(run().facts.ring.watched).toBeGreaterThan(0);
      expect(run().facts.ring.rest.ticks).toBeGreaterThan(0);
      expect(run().facts.ring.ringR).toBe(R);
    });

    aimClauses(run);

    it('rule 1: from the ease\'s end to the fight\'s end the zoom stands at the cap', () => {
      const ring = run().facts.ring;
      expect(ring.zoomLeast).toBe(CAP);
      expect(ring.zoomMost).toBe(CAP);
    });

    it('rule 1: side to side the view stands on the ring\'s centre in every tick of the rest', () => {
      const rest = run().facts.ring.rest;
      expect(rest.firstSideOff).toBe('');
      expect(rest.sideOffMost).toBe(0);
      expect(rest.sideOffTicks).toBe(0);
    });

    it('rule 3: in the rest the lower edge of the HUD-clear rectangle never passes the ring\'s lowest point', () => {
      const rest = run().facts.ring.rest;
      expect(rest.firstLowerPast).toBe('');
      expect(rest.lowerPastTicks).toBe(0);
    });

    it('rule 3: in the rest its upper edge never passes the knight\'s room above the ring\'s highest point', () => {
      const rest = run().facts.ring.rest;
      expect(rest.firstUpperPast).toBe('');
      expect(rest.upperPastTicks).toBe(0);
    });

    it('rule 2: in the rest the view moved with the knight\'s place across the floor, and by no more than what the frame lacks', () => {
      const ring = run().facts.ring;
      const rest = ring.rest;
      console.log(`  the stand in the held window, in the ${rest.ticks} ticks of the rest: the ground above the ring's highest point from ${rest.aboveLeast} to ${rest.aboveMost} L (the room ${ROOM} L), the lower edge from ${rest.belowLeast} to ${rest.belowMost} L past its lowest point (the frame lacks ${LACK} L)`);
      expect(rest.aboveMost - rest.aboveLeast).toBeGreaterThan(ring.roundingMost);
      expect(rest.aboveMost - rest.aboveLeast).toBeLessThanOrEqual(LACK + ring.roundingMost);
      expect(rest.belowLeast).toBeGreaterThanOrEqual(-LACK - ring.roundingMost);
    });

    // The red control in the ride itself: the bed's two wide runs ask the outer ring whole in every tick of
    // the rest (run-wide.test.ts, run-wide-block.test.ts), which is right where the frame fits. Here it does
    // not, and the same count says so: the ring is cut, by no more than what the frame lacks.
    it('the control: what the wide runs ask of a window that fits is not given here, the outer ring is cut in a tick of the rest, and never by more than the frame lacks', () => {
      const ring = run().facts.ring;
      expect(ring.rest.cutTicks).toBeGreaterThan(0);
      expect(ring.rest.firstCut).not.toBe('');
      expect(ring.rest.slackLeast).toBeGreaterThanOrEqual(-LACK - ring.roundingMost);
    });
  },
});
