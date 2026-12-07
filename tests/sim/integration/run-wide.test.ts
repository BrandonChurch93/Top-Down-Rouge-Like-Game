// The bed's run on the plan's wide window with its top HUD strip (the lead's job of Dec 2, 2026, 8:36 PM MT;
// work/CAMERA.md; game-plan/BALANCE-feel.md, the tables of l.55 and l.139): the kiter rides a whole run on
// the real modules in the first window of the plan's table (the computer's), and from the camera's rest on
// the locked centre to the fight's end the whole outer ring lies inside the HUD-clear rectangle at the
// table's zoom (kit/addenda/048-the-camera-keeps-the-knight-through-a-warning.md: before the rest the camera
// keeps the knight and comes to the ring, which ./ring-aim.ts holds).
// PICK: "the wide window" is read as the first row of the table of l.55 (Computer 16:9), the row the run's
// cap is named after; the sideways phone is wider and is ridden by the rider's own test, not here.
import { expect, it } from 'vitest';
import { planTable } from '../../../src/data/index';
import { ZOOM_NONE, viewOf } from '../../../src/sim/contract/index';
import { BED_SEEDS, EveryTickRider, data, start } from './bed';
import { frameZoom, knightRoom, lockZoom, ringNeed } from './ring';
import { aimClauses } from './ring-aim';
import { bedSuite } from './suite';
import { rideLimit } from './limits';

rideLimit();

const PER_CENT = 100;
/** The two places the table writes a zoom to. */
const PLACES = 2;

const tables = planTable('BALANCE-feel').tables;
const shapes = tables.find((t) => t.header.includes('Top HUD share'))!;
const zooms = tables.find((t) => t.header.includes('Zoom applied'))!;
const row = shapes.rows[0]!;
const size = /`(\d+)x(\d+)`/.exec(row[0]!)!;
const device = row[0]!.slice(0, row[0]!.indexOf('(')).trim().replace(/\s+\d[\d.:]*$/, '');
const zoomRow = zooms.rows.find((z) => z[0]!.startsWith(device) && z[zooms.header.indexOf('Ring')]!.startsWith('Boss'))!;
const WINDOW = {
  aspect: Number(size[1]) / Number(size[2]),
  share: parseFloat(row[shapes.header.indexOf('Top HUD share')]!) / PER_CENT,
  zoom: parseFloat(zoomRow[zooms.header.indexOf('Zoom applied')]!),
  fits: zoomRow[zooms.header.indexOf('Full outer fits?')] === 'Yes',
};

const VIEW = viewOf(WINDOW.aspect, data, WINDOW.share);

bedSuite({
  name: `a new steer every tick on the window ${device} with its top HUD strip, seed ${BED_SEEDS[0]}`,
  seed: BED_SEEDS[0],
  rider: () => new EveryTickRider(BED_SEEDS[0]),
  start: { ...start, view: VIEW },
  also: (run) => {
    it('the window is the plan\'s: wider than tall, with a strip, a zoom over ZOOM_NONE and a ring that fits', () => {
      expect(WINDOW.aspect).toBeGreaterThan(1);
      expect(WINDOW.share).toBeGreaterThan(0);
      expect(WINDOW.zoom).toBeGreaterThan(ZOOM_NONE);
      expect(WINDOW.fits).toBe(true);
      expect(run().file.start.view.hudTop).toBeGreaterThan(0);
    });

    it('the run meets a ring fight and rides it past the ease\'s end', () => {
      expect(run().facts.boss.ringsLocked).toBeGreaterThan(0);
      expect(run().facts.ring.watched).toBeGreaterThan(0);
    });

    // The plan's table is held over the ring alone, with the setting or without it: the zoom the ring seen
    // needs in this window is the table's. The ride's zoom is the lock's (kit/addenda/018-the-knights-room-
    // above-a-ring.md, rules 1 and 2; the lead's ruling of Dec 4, 2026, 2:14 AM MT): the table's where the
    // data makes no room for the knight, and the least that holds the ring and his room where it does.
    it('the zoom the ring needs is the table\'s; from the ease\'s end to the fight\'s end the zoom is the lock\'s, the table\'s where the data makes no room above the ring', () => {
      const ring = run().facts.ring;
      const need = ringNeed(VIEW, ring.ringR);
      const lock = lockZoom(data, VIEW, ring.ringR);
      console.log(`  the zoom the ring of ${ring.ringR} L needs here: ${need} (the table's ${WINDOW.zoom}); with the knight's room of ${knightRoom(data)} L the lock's: ${lock}`);
      expect(need).toBeCloseTo(WINDOW.zoom, PLACES);
      if (knightRoom(data) === 0) expect(lock).toBe(need);
      expect(lock).toBeGreaterThanOrEqual(need);
      expect(ring.zoomLeast).toBeCloseTo(lock, PLACES);
      expect(ring.zoomMost).toBeCloseTo(lock, PLACES);
    });

    // The bed's word on addendum 019 (the lead's yes of Dec 4, 2026, 4:46 AM MT): this window holds no ring
    // at the cap, so the lock stands still and the test below may ask the outer ring whole in every tick of the rest.
    // A data set or a strip that turned it into a held window would say so here, and not as a ring cut.
    it('the frame of addendum 018 (the outer ring and the knight\'s room above it) fits this window at or under the cap: no ring is held here (addendum 019, rule 4)', () => {
      expect(frameZoom(data, VIEW, run().facts.ring.ringR)).toBeLessThanOrEqual(data.number('boss_camera_max_zoom_out'));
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
