// The iPad at a lord's fight: the ring over the cap.
//
// work/CAMERA.md, ruling 6 ("Deeper blocks ... the block that counts is that fight's") and the lead's ruling
// under it of Dec 5, 2026, 12:59 AM MT: "THE CAMERA STANDS AS BUILT. boss_camera_max_zoom_out stays ... and
// the lord's captioned block stays whole; a lord's fight on the iPad takes l.176's branch for a ring over the
// cap, as the sideways phone does by ruling 3, with the HUD-safe markers. What parts from the plan is the
// table's row (the iPad: fits, no markers), for a lord's fight alone". The test he ordered with it: "the
// iPad's lord: zoom = the cap, the markers on, the knight never nearer than camera_ring_knight_min_edge_L".
//
// The plan: game-plan/BALANCE-feel.md l.176 (a ring that exceeds the cap on a computer, an iPad or a sideways
// phone: the zoom at the cap, the fitting axis clamped, the weighted blend on the other, the knight never
// nearer than the keeping to the edge, the HUD-safe edge markers), l.144 (the table's row of the iPad's lord,
// worked on the plan's share of the top HUD, l.57) and l.405 (the marker of a boss out of view).
//
// No number of the game is typed: the window is config/showcase.json's, the block is measured by
// src/ui/hud-top.ts as the app measures it, the ring, the cap and the keeping are read from the data by name,
// and the plan's share and zoom from the plan's own tables (src/data/plan-tables/BALANCE-feel.json).
import { describe, expect, it, vi } from 'vitest';
import showcase from '../../../../config/showcase.json';
import { proseNumber, settingNumber } from '../../../../src/data/index';
import { STEER_GRID, VIEW_UNITS_PER_L, levelId, stepSeconds, viewOf } from '../../../../src/sim/contract/index';
import type { State } from '../../../../src/sim/contract/index';
import { ringFit } from '../../../../src/sim/rider/index';
import { bossMarker, bossMarkerForm, bossSafe, markerSource, pictureBox } from '../../../../src/ui/edge-marker';
import { barKindOf, hudTopShare, viewInputOf, windowView } from '../../../../src/ui/hud-top';
import { layoutWindow, referenceWindow, textScales } from '../../../../src/ui/window-rule';
import { layoutFile, makeCore } from '../../../app/helpers';
import { planTables } from '../../rider/helpers';

// The file's own time limit (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: at least 240,000 ms for a test
// that rides the real loop). The test machine's time alone: no rule of the game reads it.
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** The key of the iPad among the judged windows of config/showcase.json. A name, no number. */
const IPAD = 'ipad';
/** The kind of bar a lord's fight shows (src/ui/hud-top.ts, barKindOf: a lord's row). */
const LORD_BAR = 'captioned';
/** The screen on which the boss's block stands (src/app/game.ts: the marker is laid while it shows). */
const BAR_SCREEN = 'boss_bar';
const PER_CENT = 100;
/** What a sum of the camera's fractions may stand off its whole: the arithmetic's, not the game's. */
const SMALL = 1 / (PER_CENT * PER_CENT * PER_CENT);

const LORD_R = settingNumber('lord_arena_radius_L');
const CAP = settingNumber('boss_camera_max_zoom_out');
const KEEP = proseNumber('camera_ring_knight_min_edge_L');
const TEXT_PCT = textScales()[0]! * PER_CENT;

const size = (showcase.windows as unknown as Record<string, { width: number; height: number }>)[IPAD]!;
const win = referenceWindow(IPAD, size);
const lay = layoutWindow(win);

/** The plan's own lines of the iPad: its share of the top HUD (the table of l.55) and the row of its lord's ring (the table of l.139). */
function plan(): { share: number; zoom: number; fits: boolean; markers: boolean } {
  const tables = planTables('BALANCE-feel');
  const shapes = tables.find((t) => t.header.includes('Top HUD share'))!;
  const zooms = tables.find((t) => t.header.includes('Zoom applied'))!;
  const shape = shapes.rows.find((row) => row[0]!.includes(`\`${size.width}x${size.height}\``))!;
  const name = shape[0]!.slice(0, shape[0]!.indexOf('(')).trim();
  const row = zooms.rows.find((z) => z[0] === name && z[zooms.header.indexOf('Ring')]!.startsWith('Lord'))!;
  return {
    share: parseFloat(shape[shapes.header.indexOf('Top HUD share')]!) / PER_CENT,
    zoom: parseFloat(row[zooms.header.indexOf('Zoom applied')]!),
    fits: row[zooms.header.indexOf('Full outer fits?')] === 'Yes',
    markers: !row[zooms.header.indexOf('Edge markers')]!.startsWith('No'),
  };
}

/** A way's part as a whole step of the stick: -1, 0 or 1 (a turn's cosine a hair off none is none). */
const whole = (part: number): number => (Math.round(part) === 0 ? 0 : Math.round(part));

/** The HUD-clear rectangle of a view: the window on the ground under its top strip. */
function clear(v: State['view']): { top: number; bottom: number } {
  return { top: v.y - v.h / (1 + 1) + v.base.hudTop * v.zoom, bottom: v.y + v.h / (1 + 1) };
}

/**
 * The view the rules hold once the app has told them the lord's block: the window at 1.00x under the captioned
 * strip, as the input `view` carries it (whole thousandths of L, src/ui/hud-top.ts viewInputOf).
 */
function toldView(data: Parameters<typeof windowView>[2]): { w: number; h: number; hudTop: number } {
  const sent = viewInputOf(windowView(win, lay, data, TEXT_PCT, LORD_BAR));
  return { w: sent.w / VIEW_UNITS_PER_L, h: sent.h / VIEW_UNITS_PER_L, hudTop: sent.hudTop! / VIEW_UNITS_PER_L };
}

interface Leg { name: string; zooms: Set<number>; nearestTop: number; nearestBottom: number; farthest: number; gateward: number; markerTicks: number; markerSides: Set<string>; markerWhileIn: number; screens: Set<string>; ticks: number }
interface Ride { startHudTop: number; toldAfter: number; base: State['view']['base']; lockZoom: number; legs: Leg[] }

/**
 * A lord's fight ridden on the real loop under the app's core at the iPad, as the page rides it: the lord's
 * level of the data's first land that has one, a knight kept alive by the rules' own test switch
 * (Core.rideAt).
 *
 * The lord is come to as a ride comes to him, with the level's fights before his over: the app tells the
 * rules the strip of the kind of bar that shows NEXT, and only with no fight on hand (src/ui/hud-top.ts,
 * barMemoAtStart and barOwedNow), so a lord called at the level's first tick would be fought under the
 * block of the level's first fight (a giant's Dread bar), which is not his. PICK (a stand-in of the test,
 * no rule of the game; work/reports/lords_builder.md, LORD 39): the fights before his are marked over in
 * state.fightsDone, as the loop marks them at their ends, and are not ridden; the app's own rule then tells
 * the lord's block, and only then is his fight called by the mark the loop itself sets
 * (state.due.bossWarning).
 *
 * From the tick the ring locks the knight rides four legs, each as long as the ring's floor is wide at his
 * mount's speed: to the far wall (away from the lord's gate), along it, back across to the gate-side wall,
 * along that.
 */
let ridden: Ride | null = null;
function ride(): Ride {
  if (ridden !== null) return ridden;
  const core = makeCore(IPAD);
  let pick: { level: string; at: number } | null = null;
  for (const land of core.data.tables.levels) for (const row of land.levels) {
    const level = levelId({ land: land.number, level: row.level });
    const at = core.data.level(level).fights.findIndex((fight) => barKindOf(fight) === LORD_BAR);
    if (at >= 0 && pick === null) pick = { level, at };
  }
  if (pick === null) throw new Error('no level of the data holds a lord\'s fight');
  core.rideAt(pick.level, true);
  // The most steps any wait of this ride takes: the lord's whole level. A limit of the test.
  const patience = Math.ceil(settingNumber('lord_level_length_s') / stepSeconds());
  const startHudTop = core.state()!.view.base.hudTop;
  for (let i = 0; i < pick.at; i++) core.state()!.fightsDone.push(i);
  const told = toldView(core.data);
  let toldAfter = 0;
  while (core.state()!.view.base.hudTop !== told.hudTop) {
    if (toldAfter >= patience || !core.step()) throw new Error('the lord\'s block was never told to the rules');
    toldAfter += 1;
  }
  core.state()!.due.bossWarning = pick.at;
  for (let n = 0; core.state()!.boss?.stage !== 'fight'; n++) {
    if (n >= patience || !core.step()) throw new Error('the ring never locked');
  }
  const locked = core.state()!;
  const ring = locked.boss!.ring!;
  if (ring.gate === undefined) throw new Error('the lord\'s ring names no gate');
  const far = { x: -Math.cos(ring.gate), y: -Math.sin(ring.gate) };
  const along = { x: -far.y, y: far.x };
  const legTicks = Math.ceil((ring.r + ring.r) / (locked.build.derived.mountSpeed * stepSeconds()));
  const ways: { name: string; x: number; y: number }[] = [
    { name: 'to the far wall', x: far.x, y: far.y },
    { name: 'along the far wall', x: far.x + along.x, y: far.y + along.y },
    { name: 'across to the gate-side wall', x: -far.x, y: -far.y },
    { name: 'along the gate-side wall', x: -far.x - along.x, y: -far.y - along.y },
  ];
  const rode: Ride = { startHudTop, toldAfter, base: locked.view.base, lockZoom: locked.view.zoom, legs: [] };
  for (const way of ways) {
    const leg: Leg = { name: way.name, zooms: new Set(), nearestTop: Infinity, nearestBottom: Infinity, farthest: -Infinity, gateward: -Infinity, markerTicks: 0, markerSides: new Set(), markerWhileIn: 0, screens: new Set(), ticks: 0 };
    core.queueInputs([{ type: 'steer', x: whole(way.x) * STEER_GRID, y: whole(way.y) * STEER_GRID, tick: core.state()!.clock.tick + 1 }]);
    while (leg.ticks < legTicks) {
      // A hand that opens is answered by its first card, as a player would: the fight goes on.
      if (core.state()!.run.overlay !== null) { core.act('card:0'); if (!core.step()) throw new Error('the ride ended'); continue; }
      if (!core.step()) throw new Error('the ride ended');
      const state = core.state()!;
      if (state.boss === null || state.boss.stage !== 'fight') throw new Error(`the fight left its stage: ${state.boss?.stage ?? 'none'}`);
      leg.ticks += 1;
      const v = state.view;
      const c = clear(v);
      const at = state.rider.pos;
      leg.zooms.add(v.zoom);
      leg.nearestTop = Math.min(leg.nearestTop, at.y - c.top);
      leg.nearestBottom = Math.min(leg.nearestBottom, c.bottom - at.y);
      const out = (at.x - ring.x) * far.x + (at.y - ring.y) * far.y;
      leg.farthest = Math.max(leg.farthest, out);
      leg.gateward = Math.max(leg.gateward, -out);
      // The marker as the page lays it (src/app/game.ts): the warning's composed marker, on the view's own strip.
      const source = markerSource(state);
      if (source === null) continue;
      const marker = bossMarker(bossMarkerForm(layoutFile(source.id, source.moment, lay.family))!, state, lay);
      if (marker === null) continue;
      leg.markerTicks += 1;
      leg.markerSides.add(marker.name.slice(marker.name.lastIndexOf(' ') + 1));
      leg.screens.add(core.screen().id);
      // The ruling R118 the marker stands on: no part of the lord's picture inside the HUD-safe rectangle.
      const body = state.enemies.find((e) => e.id === state.boss!.enemyId)!;
      const box = pictureBox(body);
      const safe = bossSafe(v);
      if (box.left < safe.right && safe.left < box.right && box.top < safe.bottom && safe.top < box.bottom) leg.markerWhileIn += 1;
    }
    rode.legs.push(leg);
  }
  ridden = rode;
  return rode;
}

describe('the iPad at a lord\'s fight: the ring over the cap (work/CAMERA.md ruling 6; the lead\'s ruling of Dec 5, 2026, 12:59 AM MT)', () => {
  const data = makeCore(IPAD).data;
  const lordShare = hudTopShare(lay, TEXT_PCT, LORD_BAR);
  const base = toldView(data);
  /** Half a unit of the input `view`: how far a told length may stand off the measured one. */
  const HALF_UNIT = 1 / (VIEW_UNITS_PER_L + VIEW_UNITS_PER_L);

  it('the lord\'s captioned block is deeper than the boss\'s block, and that than the plan\'s share of the iPad', () => {
    expect(lordShare).toBeGreaterThan(hudTopShare(lay, TEXT_PCT));
    expect(hudTopShare(lay, TEXT_PCT)).toBeGreaterThan(plan().share);
    expect(Math.abs(base.hudTop - lordShare * windowView(win, lay, data, TEXT_PCT, LORD_BAR).h)).toBeLessThanOrEqual(HALF_UNIT);
  });

  it('under that block the lord\'s ring asks more than the cap, top to bottom alone: the zoom is the cap, the ring fits side to side and not top to bottom, and it is no ring held at the cap (addendum 019 speaks of the boss\'s ring)', () => {
    const fit = ringFit(data, base, LORD_R);
    expect(fit.need).toBeGreaterThan(fit.cap);
    expect(fit.cap).toBe(CAP);
    expect(fit.zoom).toBe(CAP);
    expect(fit.fitsX).toBe(true);
    expect(fit.fitsY).toBe(false);
    expect(fit.held).toBe(false);
  });

  it('what the ruling parts from: under the plan\'s share of the iPad the same ring fits below the cap, at the zoom of the plan\'s row, which says it fits and lays no markers (BALANCE-feel.md l.144)', () => {
    const p = plan();
    const planned = viewOf(size.width / size.height, data, p.share);
    const fit = ringFit(data, { w: planned.w, h: planned.h, hudTop: planned.hudTop! }, LORD_R);
    expect(fit.need).toBeLessThan(fit.cap);
    // The table's cell is the need to two places.
    expect(fit.need).toBeCloseTo(p.zoom, 2);
    expect(p.fits).toBe(true);
    expect(p.markers).toBe(false);
  });

  it('on the real loop, the fights before his over, the app tells the rules the lord\'s block before his fight (another strip stood at the level\'s start), the fight is fought under it, and the zoom stands at the cap at the tick the ring locks', () => {
    const r = ride();
    expect(r.startHudTop).not.toBe(base.hudTop);
    expect(r.toldAfter).toBeGreaterThan(0);
    expect(r.base.hudTop).toBe(base.hudTop);
    expect(r.base.w).toBe(base.w);
    expect(r.base.h).toBe(base.h);
    expect(r.lockZoom).toBe(CAP);
  });

  it('on the real loop the zoom is the cap on every tick of the fight: to the far wall, along it, across to the gate-side wall and along that', () => {
    for (const leg of ride().legs) expect([...leg.zooms], leg.name).toEqual([CAP]);
  });

  it('on the real loop the knight is never nearer than camera_ring_knight_min_edge_L to the top or the bottom of the HUD-clear rectangle, at either wall and between them', () => {
    const legs = ride().legs;
    for (const leg of legs) {
      expect(leg.nearestTop, leg.name).toBeGreaterThanOrEqual(KEEP - SMALL);
      expect(leg.nearestBottom, leg.name).toBeGreaterThanOrEqual(KEEP - SMALL);
    }
    // He did ride out from the ring's centre both ways, further than the keeping's own length: toward the far wall and toward the gate's.
    expect(Math.max(...legs.map((leg) => leg.farthest))).toBeGreaterThan(KEEP);
    expect(Math.max(...legs.map((leg) => leg.gateward))).toBeGreaterThan(KEEP);
  });

  it('the markers on: with the knight at the ring\'s far wall the lord\'s marker is laid at the top border of the HUD-safe rectangle, on the screen of the boss\'s bar, and only while no part of his picture lies inside that rectangle', () => {
    const legs = ride().legs;
    const farWall = legs.filter((leg) => leg.name.includes('far wall'));
    const laid = farWall.reduce((sum, leg) => sum + leg.markerTicks, 0);
    expect(laid).toBeGreaterThan(0);
    for (const leg of farWall) {
      if (leg.markerTicks === 0) continue;
      expect([...leg.markerSides], leg.name).toEqual(['top']);
      expect([...leg.screens], leg.name).toEqual([BAR_SCREEN]);
    }
    for (const leg of legs) expect(leg.markerWhileIn, leg.name).toBe(0);
  });
});
