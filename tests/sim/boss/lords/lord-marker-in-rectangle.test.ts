// THE LORD'S MARKER LIES WHOLE IN THE HUD-SAFE RECTANGLE, ON A MADE SCENE (the lead's order of Dec 5, 2026,
// 7:58 AM MT: "the cure RED FIRST on a MADE scene: the lord astride the window's edge at the place of tick
// 81196 with no part in the HUD-safe rectangle, the marker's every side asked to lie in the rectangle; a
// fault held by a ride alone is lost when the next round moves the ride").
//
// THE FAULT IT HOLDS (MEASURED on T47's join 11bc7acd by tests/sim/boss/lords/lord-ride-by-play.test.ts,
// LORD_RIDE=all, the upright phone's whole ride of the first lord's level): at ticks 81196, 81197 and 81198
// the marker "boss edge marker, top" hung over the rectangle's right side by 1.22, 5.90 and 10.57 device
// pixels. src/ui/edge-marker.ts, place(), lays the marker's box "centred on the pinned point along the
// border"; pinOnBorder holds the POINT in the rectangle and nothing holds the BOX, so a marker pinned nearer
// to a corner than half its own width hangs over the next side.
//
// THE PLAN: game-plan/BALANCE-feel.md l.137 ("uses HUD-safe edge markers for anything beyond the side edges")
// and l.405 ("an inner rectangle inset ... Any tracked boss ... whose centre lies outside this HUD-safe
// rectangle pins its marker cleanly along that border"); R118 (the lead, Dec 4, 2026, 2:47 PM MT): the marker
// is laid only while NO part of the body's picture box lies inside that same rectangle.
//
// THE MADE SCENE: the lord is called as the game calls him (the rules told his block by the app's own rule,
// his fight due, the steps to his lock stepped), so the state holds his own body, his ring, the view and its
// strip. Then, with no step more, his feet are laid by hand at places read from the rectangle, and the marker
// is asked for as the page asks (src/app/game.ts: `barShown ? bossMarker(form, state, lay) : null`).
//
// No number of the game is typed. The place of tick 81196 stands once, as the dump of that ride wrote it
// (RECORDED): a report's figures, compared with what the functions give.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import showcase from '../../../../config/showcase.json';
import { VIEW_UNITS_PER_L, levelId } from '../../../../src/sim/contract/index';
import type { Enemy, LevelId, State } from '../../../../src/sim/contract/index';
import { bossMarker, bossMarkerForm, bossSafe, markerSource, pictureBox } from '../../../../src/ui/edge-marker';
import type { SafeRect } from '../../../../src/ui/edge-marker';
import { barKindOf, viewInputOf, windowView } from '../../../../src/ui/hud-top';
import type { LayoutElement } from '../../../../src/ui/layouts';
import { pinnedRect } from '../../../../src/ui/window-rule';
import type { Core } from '../../../../src/app/core';
import { WINDOW_NAMES, layoutFile, makeCore, windowOf } from '../../../app/helpers';

// THE TIME LIMIT, in milliseconds, a number of the test machine's patience and none of the game's (the lead's
// rule 1 of Dec 4, 2026, 1:22 AM MT: a named number of the file's own, at least 240,000 for a test that rides
// the real loop). The scene steps the real loop to the lord's lock.
const FILE_MS = 240_000;
vi.setConfig({ testTimeout: FILE_MS, hookTimeout: FILE_MS });

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The kind of bar a lord's fight shows (src/ui/hud-top.ts, barKindOf: a lord's row). */
const LORD_BAR = 'captioned';
/** The screen on which the boss's block stands (src/app/game.ts: the marker is laid while it shows). */
const BAR_SCREEN = 'boss_bar';
/** The upright phone among the judged windows: the one taller than wide. Found, not named. */
const upright = (name: string): boolean => windowOf(name).height > windowOf(name).width;

const HALF = 2; // the middle of a side
const PER_CENT = 100;
/** What a length in device pixels may stand off its whole by the arithmetic alone. No measure of the game. */
const SLACK = 1 / (PER_CENT * PER_CENT * PER_CENT);
/** The most steps the scene may take to the lord's lock. A limit of the test. */
const PATIENCE = 6000;
/** The grid: the places of his feet across the rectangle and round it, this many a way. The test's own choice. */
const GRID = 48;
/** The faults a clause shows by name; the rest are counted. */
const SHOWN = 4;

/**
 * THE PLACE OF TICK 81196 of the upright phone's whole ride on T47's join 11bc7acd, as that ride's dump wrote
 * it, digit for digit: the view's middle and Vane's feet, in L of the ground (his picture box there: left
 * 7.078487153647451, right 9.27848715364745, bottom -3.9048110834644385). A record of a ride, typed here once.
 */
const RECORDED = { tick: 81196, view: { x: 3.0510072179412715, y: 2.828151607661468 }, feet: { x: 8.17848715364745, y: -3.9048110834644385 } } as const;

interface Px { left: number; right: number; top: number; bottom: number }
interface Scene { core: Core; state: State; lord: Enemy; form: LayoutElement }

/** The lord's level and his fight's place in it: the first lord's row of the data's levels. */
function lordLevel(core: Core): { level: LevelId; at: number } {
  for (const land of core.data.tables.levels) for (const row of land.levels) {
    const level = levelId({ land: land.number, level: row.level });
    const at = core.data.level(level).fights.findIndex((fight) => barKindOf(fight) === LORD_BAR);
    if (at >= 0) return { level, at };
  }
  throw new Error('no level of the data holds a lord\'s fight');
}

/** The scene: the lord called as the game calls him, stepped to his lock; nothing laid by hand yet. */
function scene(name: string): Scene {
  const core = makeCore(name);
  const { level, at } = lordLevel(core);
  core.rideAt(level, true);
  for (let i = 0; i < at; i++) core.state()!.fightsDone.push(i);
  // The lord's block as the app's own rule tells it to the rules (windowView through viewInputOf).
  const told = viewInputOf(windowView(windowOf(name), core.layout(), core.data, core.store.textSizePct(), LORD_BAR)).hudTop! / VIEW_UNITS_PER_L;
  for (let n = 0; core.state()!.view.base.hudTop !== told; n++) {
    if (n >= PATIENCE || !core.step()) throw new Error(`${name}: the lord's block was never told to the rules`);
  }
  core.state()!.due.bossWarning = at;
  for (let n = 0; ; n++) {
    const boss = core.state()!.boss;
    if (boss !== null && boss.fight === at && boss.stage === 'fight') break;
    if (n >= PATIENCE || !core.step()) throw new Error(`${name}: the lord's ring never locked`);
  }
  const state = core.state()!;
  const lord = state.enemies.find((e) => e.id === state.boss!.enemyId);
  const source = markerSource(state);
  if (lord === undefined || source === null) throw new Error(`${name}: no lord stands, or his marker has no source`);
  const form = bossMarkerForm(layoutFile(source.id, source.moment, core.layout().family));
  if (form === null) throw new Error(`${name}: the composed file holds no marker's form`);
  return { core, state, lord, form };
}

/** THE SEAM: the lord's marker as the page lays it (src/app/game.ts: `barShown ? bossMarker(form, state, lay) : null`). */
function laidMarker(s: Scene): LayoutElement | null {
  return s.core.screen().id === BAR_SCREEN ? bossMarker(s.form, s.state, s.core.layout()) : null;
}

/** The HUD-safe rectangle of the view as the window shows it, in device pixels. */
function safePx(s: Scene): Px {
  const lay = s.core.layout();
  const v = s.state.view;
  const safe = bossSafe(v);
  const px = (l: number): number => ((l - (v.x - v.w / HALF)) / v.w) * lay.widthPx;
  const py = (l: number): number => ((l - (v.y - v.h / HALF)) / v.h) * lay.heightPx;
  return { left: px(safe.left), right: px(safe.right), top: py(safe.top), bottom: py(safe.bottom) };
}

/** The marker's box as laid in the window, in device pixels. */
function boxPx(s: Scene, marker: LayoutElement): Px {
  const [x, y, width, height] = marker.box as [number, number, number, number];
  const box = pinnedRect(s.core.layout(), { x, y, width, height }, 'top_left');
  return { left: box.x, right: box.x + box.width, top: box.y, bottom: box.y + box.height };
}

/** The sides of the marker's box that lie out of the rectangle, each with how far in device pixels. */
function over(box: Px, safe: Px): string[] {
  const out: string[] = [];
  if (box.left < safe.left - SLACK) out.push(`left by ${(safe.left - box.left).toFixed(HALF)} px`);
  if (box.right > safe.right + SLACK) out.push(`right by ${(box.right - safe.right).toFixed(HALF)} px`);
  if (box.top < safe.top - SLACK) out.push(`top by ${(safe.top - box.top).toFixed(HALF)} px`);
  if (box.bottom > safe.bottom + SLACK) out.push(`bottom by ${(box.bottom - safe.bottom).toFixed(HALF)} px`);
  return out;
}

const shares = (a: SafeRect, b: SafeRect): boolean => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
const sideOf = (marker: LayoutElement): string => marker.name.slice(marker.name.lastIndexOf(' ') + 1);

/**
 * The places of the grid: his feet from one picture box beyond the rectangle's one side to one beyond its
 * other, both ways, so that he stands beyond each side, beyond each corner, astride each border and within.
 */
function places(s: Scene): { x: number; y: number }[] {
  const safe = bossSafe(s.state.view);
  const box = pictureBox(s.lord);
  const wide = box.right - box.left;
  const high = box.bottom - box.top;
  const out: { x: number; y: number }[] = [];
  for (let i = 0; i <= GRID; i++) for (let j = 0; j <= GRID; j++) {
    out.push({
      x: safe.left - wide + ((safe.right - safe.left + wide + wide) * i) / GRID,
      y: safe.top - high + ((safe.bottom - safe.top + high + high) * j) / GRID,
    });
  }
  return out;
}

interface Read { places: number; laid: number; none: number; r118: string[]; out: string[]; outCount: number; offBorder: string[]; sides: Set<string> }

/** The grid read once: at each place his feet are laid by hand and the marker asked for; the feet are put back. */
function readGrid(s: Scene): Read {
  const read: Read = { places: 0, laid: 0, none: 0, r118: [], out: [], outCount: 0, offBorder: [], sides: new Set() };
  const home = { ...s.lord.pos };
  const safe = safePx(s);
  const rect = bossSafe(s.state.view);
  for (const place of places(s)) {
    s.lord.pos.x = place.x;
    s.lord.pos.y = place.y;
    read.places += 1;
    const at = `feet at ${place.x.toFixed(HALF + 1)}, ${place.y.toFixed(HALF + 1)} L`;
    const part = shares(pictureBox(s.lord), rect);
    const marker = laidMarker(s);
    if (marker === null) {
      read.none += 1;
      if (!part && read.r118.length < SHOWN) read.r118.push(`${at}: no part of him in the rectangle and no marker`);
      continue;
    }
    read.laid += 1;
    read.sides.add(sideOf(marker));
    if (part && read.r118.length < SHOWN) read.r118.push(`${at}: a part of him in the rectangle and the marker ${marker.name}`);
    const box = boxPx(s, marker);
    const sides = over(box, safe);
    if (sides.length > 0) { read.outCount += 1; if (read.out.length < SHOWN) read.out.push(`${at}: ${marker.name} lies over the rectangle's ${sides.join(', ')}`); }
    // Its outer side on the border it is pinned on (place(): "its outer side on it").
    const side = sideOf(marker);
    const off = side === 'left' ? box.left - safe.left : side === 'right' ? box.right - safe.right : side === 'top' ? box.top - safe.top : box.bottom - safe.bottom;
    if (Math.abs(off) > SLACK && read.offBorder.length < SHOWN) read.offBorder.push(`${at}: ${marker.name} stands ${off.toFixed(HALF)} px off its border`);
  }
  s.lord.pos.x = home.x;
  s.lord.pos.y = home.y;
  return read;
}

for (const name of WINDOWS) {
  describe(`${name}, the lord's marker on a made scene`, () => {
    let made: Scene | null = null;
    let grid: Read | null = null;
    const the = (): Scene => made!;
    beforeAll(() => {
      made = scene(name);
      grid = readGrid(made);
    }, FILE_MS);

    it('the scene stands as the game makes it: the lord in his fight, the boss\'s bar shown, his block told, and the grid lays his marker on every side', () => {
      const s = the();
      expect(s.state.boss!.stage).toBe('fight');
      expect(s.core.screen().id).toBe(BAR_SCREEN);
      expect(s.state.view.base.hudTop).toBeGreaterThan(0);
      expect(grid!.places).toBe((GRID + 1) * (GRID + 1));
      expect([...grid!.sides].sort()).toEqual(['bottom', 'left', 'right', 'top']);
    });

    it('R118 on the grid: a marker at every place where no part of his picture box is in the HUD-safe rectangle, none where a part is', () => {
      expect(grid!.r118).toEqual([]);
      expect(grid!.laid).toBeGreaterThan(0);
      expect(grid!.none).toBeGreaterThan(0);
    });

    it('the marker\'s outer side stands on the border it is pinned on, at every place of the grid', () => {
      expect(grid!.offBorder).toEqual([]);
    });

    it('EVERY SIDE of the marker lies in the HUD-safe rectangle at every place of the grid: beyond each side, beyond each corner and astride each border (BALANCE-feel.md l.137, l.405)', () => {
      console.log(`LORD MARKER ${name}: ${grid!.places} places, a marker at ${grid!.laid}, over the rectangle at ${grid!.outCount}${grid!.out.length > 0 ? `; ${grid!.out.join(' | ')}` : ''}`);
      expect({ over: grid!.outCount, shown: grid!.out }).toEqual({ over: 0, shown: [] });
    });

    if (upright(name)) {
      it(`THE PLACE OF TICK ${RECORDED.tick} of the upright phone's ride on T47's join: Vane astride the window's top with no part in the rectangle, his feet nearer its right side than half a marker; every side of his marker lies in the rectangle`, () => {
        const s = the();
        const home = { feet: { ...s.lord.pos }, x: s.state.view.x, y: s.state.view.y };
        s.state.view.x = RECORDED.view.x;
        s.state.view.y = RECORDED.view.y;
        s.lord.pos.x = RECORDED.feet.x;
        s.lord.pos.y = RECORDED.feet.y;
        try {
          const v = s.state.view;
          const rect = bossSafe(v);
          const box = pictureBox(s.lord);
          // The scene is the record's: a part of him in the window, none in the rectangle, his feet between its sides.
          expect(shares(box, { left: v.x - v.w / HALF, right: v.x + v.w / HALF, top: v.y - v.h / HALF, bottom: v.y + v.h / HALF })).toBe(true);
          expect(shares(box, rect)).toBe(false);
          expect(s.lord.pos.x).toBeGreaterThan(rect.left);
          expect(s.lord.pos.x).toBeLessThan(rect.right);
          const marker = laidMarker(s);
          expect(marker).not.toBeNull();
          expect(sideOf(marker!)).toBe('top');
          const laid = boxPx(s, marker!);
          // His feet stand nearer the rectangle's right side than half the marker is wide: the case of the record.
          expect(((rect.right - s.lord.pos.x) / v.w) * s.core.layout().widthPx).toBeLessThan((laid.right - laid.left) / HALF);
          expect(over(laid, safePx(s))).toEqual([]);
        } finally {
          s.state.view.x = home.x;
          s.state.view.y = home.y;
          s.lord.pos.x = home.feet.x;
          s.lord.pos.y = home.feet.y;
        }
      });
    }
  });
}
