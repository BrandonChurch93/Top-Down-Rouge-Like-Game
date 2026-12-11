// O1811: THE LORD'S EDGE MARKER OVER HIS OWN MARK, in the four judged windows (the keeper's row, rev 241: "the
// lords edge marker over his live mark (a still by the third screens helper first, the row the apps builders)";
// the helper's still of Dec 6, 2026, 5:54 PM MT, STATED by him: "on the upright phone the apex of the swept cone
// (y622) stands 14 rows over the marker's top (y636) and reads both ways; on the computer the apex lies inside
// the marker's box behind the chevron and reads neither way"). The apps' builder's YES of Dec 10, 2026, 5:45 AM
// MT: "does it stand today in the four windows, then a failing test of its own commit, tests alone".
//
// WHAT IS HELD. A mark of the lord's that has a way (a fan, a lane, a beam) is read from its START: the apex of
// the fan, the end of the lane at his feet. The marker of the lord out of view is pinned on the HUD-safe
// border toward him (src/ui/edge-marker.ts bossMarker), which is where a strike of his enters the window. Held,
// by the place alone: at no step of his fight does the start of a mark of his that shows lie under the box of
// his marker as the page lays it; once for the marks in their tell, once for the live ones.
//
// PICK (game-plan/BALANCE-feel.md l.105: "every off-screen attack MUST paint an always-on HUD-safe attack-entry
// chevron plus its lane/line danger mark for the full tell duration"; l.127: the chevrons are "paired with the
// lane's full ground danger mark", beside "the boss-icon edge marker showing where an active Boss, Lord, or
// Runner lies when outside the HUD-safe rectangle"; l.405 pins the marker "cleanly along that border" and names
// no rule where the marker and a mark meet): the mark's start is the part that must not lie under the plate, in
// the tell as in the strike. The lead's "one rule for every edge marker" (ruled to the apps' builder Dec 6,
// 2026, 5:56 PM MT, by the helper's record) is in no record this file's writer has read: UNKNOWN here.
// PICK (the same lines): the PLACE alone is judged. A cure by a look (a state on the plate that lets the ground
// be seen through it, the mark painted over the marker) is not seen by this file: `hides` is its one judge, and
// the one to turn with such a cure.
// PICK: a round mark (a disk, a ring) has no start and is not judged.
//
// WHAT IS RIDDEN: the short ride of tests/sim/boss/lords/lord-ride-by-play.test.ts, by its own lines (the
// lord's level of the data's first land that has one, found and not typed; the fights before his marked over in
// state.fightsDone; his block told by the app's own rule; the lord called by the mark the loop itself sets,
// state.due.bossWarning; the knight, kept alive by the rules' own test switch, kites between the four ends of
// the ring for a named count of crossings). No ride by play, and not called one.
//
// THE CURE (the apps' builder's PICK of Dec 10, 2026, 6:02 AM MT, src/ui/marker-aside.ts markerAside): "THE
// MARKER GIVES WAY: while the start of a mark of his that has a way lies under the marker's box, the marker
// stands aside along its own border, by the plan's inset (BALANCE-feel.md l.405) ... unmoved where neither
// fits; back at its place the step the start is clear. The place alone, no look."
//
// THE MARKER, THREE WAYS, each on the view's own strip while the screen of the boss's bar shows, and each
// settled as the page settles it (src/app/game.ts: clearOfHud over the screen's own bound parts):
//   as it stood  : bossMarker alone (the fault's own measure, so that the ride is seen to bite);
//   the reader   : bossMarker, then markerAside judging the settled box;
//   the app      : what src/ui/border-danger.ts dangerOnBorder lays, handed the page's settling as its sixth
//                  (the apps' builder's two lines, his file; a head without them lays the marker as it stood).
// Not ridden of the page: the gold arrows and the bars of the small bodies (they move no box of his marker).
//
// TOLD BESIDE IT AND HELD BY NOTHING (each window's line of console.info): the steps the middle of the marker's
// box lies on the ground of a mark of his (`plateOnMark`; the apps' builder's word of 6:02 AM: "NOT ruled
// against: no assertion on it"), as it stood and with the reader.
//
// No number of the game is typed: the ride's numbers are this file's own named choices.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import showcase from '../../config/showcase.json';
import { settingNumber } from '../../src/data/index';
import { STEER_GRID, VIEW_UNITS_PER_L, levelId, stepSeconds } from '../../src/sim/contract/index';
import type { Hazard, LevelId, State } from '../../src/sim/contract/index';
import { makerOf } from '../../src/sim/contract/maker';
import { inShape } from '../../src/sim/boss/lords/geometry';
import { bound } from '../../src/ui/bound';
import { pctOf } from '../../src/ui/chest-extras';
import { dangerOnBorder } from '../../src/ui/border-danger';
import { bossMarker, bossMarkerForm, bossSafe, clearOfHud, entryChevrons, markerSource } from '../../src/ui/edge-marker';
import { barKindOf, hudRowShare, viewInputOf, windowView } from '../../src/ui/hud-top';
import { chevronsBeside } from '../../src/ui/lane-entry';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { markerAside } from '../../src/ui/marker-aside';
import { pinnedRect, textScales } from '../../src/ui/window-rule';
import type { Pin, Rect, WindowLayout } from '../../src/ui/window-rule';
import type { Core } from '../../src/app/core';
import { READS_FILES_MS, RIDES_LOOP_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, composed, layoutFile, makeCore, windowOf } from './helpers';

// THE TIME LIMIT: the file rides the real loop (tests/ui/fit/patience.ts, 240,000 ms). A window's ride took
// about 3 s, the file 22 s alone on this machine (MEASURED Dec 10, 2026).
vi.setConfig({ testTimeout: RIDES_LOOP_MS });

/** The windows ridden: the four of config/showcase.json, or those LORD_MARK_WINDOWS names. */
const JUDGED = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const NAMED = process.env['LORD_MARK_WINDOWS']?.split(',').filter((name) => JUDGED.includes(name));
const WINDOWS = NAMED !== undefined && NAMED.length > 0 ? NAMED : JUDGED;

/** The kind of bar a lord's fight shows (src/ui/hud-top.ts, barKindOf: a lord's row). */
const LORD_BAR = 'captioned';
/** The screen on which the boss's block stands (src/app/game.ts: the marker is laid while it shows). */
const BAR_SCREEN = 'boss_bar';
const HALF = 2; // the middle of a side

// The test's own choices of the knight's riding, none of them a number of the game: those of the short ride of
// tests/sim/boss/lords/lord-ride-by-play.test.ts, so that the two files ride the same ride.
/** The kite: an end of the ring stands this share of the ring's radius from its middle. */
const END_SHARE = 7 / 8;
/** The kite: the knight stands at an end when nearer to it than this share of the ring's radius. */
const AT_END_SHARE = 1 / 16;
/** The kite: he leaves an end when the lord is nearer to him than this share of the ring's radius. */
const TURN_SHARE = 1 / 2;
/** The kite: the longest he stands at an end with the lord not come, in crossings of the ring's floor at his mount's speed. */
const WAIT_CROSSINGS = 1;
/** The kite's ends in their order, as ways from the ring's middle: west, east, north, south. */
const ENDS: readonly { x: number; y: number }[] = [{ x: -1, y: 0 }, { x: 1, y: 0 }, { x: 0, y: -1 }, { x: 0, y: 1 }];
/** How many times the ring's floor is crossed at the mount's speed, as a count of ticks. */
const CROSSINGS = 12;
/** The most steps an overlay may stand with no control taking a press before the ride is called stuck. */
const STUCK_STEPS = 600;
/** How many of the first faults are kept in words, a marker's way and a phase. */
const KEPT_FAULTS = 4;
/** The two ways of the marker that are held, as the faults name them. */
const READER = 'the reader';
const APP = 'the app';

type Vec = { x: number; y: number };
type Phase = 'tell' | 'live';
interface Count { tell: number; live: number }
const none = (): Count => ({ tell: 0, live: 0 });
interface Rode {
  window: string;
  level: LevelId;
  /** Steps of his fight with no overlay, and those of them with his marker laid; the sides it stood on. */
  steps: number;
  withMarker: number;
  sides: Record<string, number>;
  /** Marker-steps the page's settling (clearOfHud) moved the marker as it stood, and the most it moved it, in device pixels. */
  movedByHud: number;
  mostMovedPx: number;
  /** Steps a mark of his with a way showed, by the attack's name; the marks' kinds of shape seen. */
  shown: Record<string, Count>;
  shapes: Record<string, number>;
  /** Marker-steps a mark of his with a way showed. */
  both: Count;
  /** THE FAULT AS IT STOOD: steps the start of a mark of his lay under his marker's box; the strikes (hazards) it was of. */
  stood: Count;
  stoodBy: Record<string, Count>;
  strikes: Set<number>;
  /** THE SAME under the reader's marker, and under the app's. */
  reader: Count;
  app: Count;
  /** The reader: steps it stood the marker aside, the most it moved it along its border in device pixels, and the steps of them it went to the far side. */
  aside: number;
  mostAsidePx: number;
  /** The reader: steps a start lay under the marker and it stayed (neither side fits). */
  stayed: number;
  /** The reader: steps the settled marker left the HUD-safe rectangle, or its own border's line. */
  outOfSafe: number;
  offBorder: number;
  /** The reader's marker and the lanes' chevrons stood beside it (lane-entry.ts chevronsBeside), settled: marker-steps a chevron is laid, those of them the marker stood aside, and those a chevron shares ground with the marker. */
  withChevron: number;
  asideWithChevron: number;
  chevronMeets: number;
  /** Told beside it, held by nothing: marker-steps the middle of the marker's box lay on the ground of a mark of his, as it stood and with the reader. */
  plateOnMark: Count;
  plateOnMarkReader: Count;
  faults: string[];
  end: string;
}

/** The lord's level and his fight's place in it: the first lord's row of the data's levels. */
function lordLevel(core: Core): { level: LevelId; at: number } {
  for (const land of core.data.tables.levels) for (const row of land.levels) {
    const level = levelId({ land: land.number, level: row.level });
    const at = core.data.level(level).fights.findIndex((fight) => barKindOf(fight) === LORD_BAR);
    if (at >= 0) return { level, at };
  }
  throw new Error('no level of the data holds a lord\'s fight');
}

/** A press as a player's: a card of the hand first, else the first control of the screen that takes one. */
function answer(core: Core): boolean {
  const controls = composed(core).controls.filter((c) => c.enabled !== false);
  const cards = controls.filter((c) => c.id.startsWith('card:'));
  for (const c of [...cards, ...controls.filter((c) => !cards.includes(c))]) if (core.act(c.id) !== 'none') return true;
  return false;
}

type Settle = (marker: LayoutElement) => LayoutElement;
/**
 * dangerOnBorder as the app is to call it (src/app/game.ts): the page's settling handed as its sixth, the apps'
 * builder's line. A head whose dangerOnBorder takes five lays the marker as it stood, and the app's tests fail.
 */
const lays: (form: LayoutElement, state: State, lay: WindowLayout, barShown: boolean, row: number, settle?: Settle) => LayoutElement[] = dangerOnBorder;

interface Laid { form: LayoutElement; bare: LayoutElement; settle: Settle; stood: LayoutElement; reader: LayoutElement; unsettled: LayoutElement; app: LayoutElement }
/**
 * THE SEAM: the lord's marker the three ways of the file's head, each settled by the page's own line
 * (src/app/game.ts: `clearOfHud(more, laid.elements, lay, state.view)` over the screen's bound parts). Null
 * where the page lays none: no warning's form, another screen than the boss's bar, the lord in view.
 */
function laidMarker(core: Core, state: State): Laid | null {
  const source = markerSource(state);
  const screen = core.screen();
  if (source === null || screen.id !== BAR_SCREEN || screen.moment === null) return null;
  const lay = core.layout();
  // The files of the Text size the store holds, as the page takes them.
  const pct = core.store.textSizePct();
  const scale = textScales().find((s) => pctOf(s) === pct) ?? textScales()[0]!;
  const form = bossMarkerForm(layoutFile(source.id, source.moment, lay.family, scale));
  const bare = form === null ? null : bossMarker(form, state, lay);
  if (form === null || bare === null) return null;
  const sibling = (moment: string): LayoutFile | null => { try { return layoutFile(screen.id, moment, lay.family, scale); } catch { return null; } };
  const hud = bound(screen.id, layoutFile(screen.id, screen.moment, lay.family, scale), state, core.ui(), true, sibling, core.view()).elements;
  const settle: Settle = (marker) => clearOfHud([marker], hud, lay, state.view)[0]!;
  const unsettled = markerAside(bare, state, lay, bossSafe(state.view), settle)!;
  const app = lays(form, state, lay, true, hudRowShare(lay, pct), settle).find((el) => el.name === bare.name);
  if (app === undefined) throw new Error(`tick ${state.clock.tick}: dangerOnBorder lays no ${bare.name} where bossMarker lays one`);
  return { form, bare, settle, stood: settle(bare), reader: settle(unsettled), unsettled, app: settle(app) };
}

/** The marker's box in the window, in device pixels. */
function boxOf(core: Core, marker: LayoutElement): Rect {
  const [x, y, width, height] = marker.box as [number, number, number, number];
  return pinnedRect(core.layout(), { x, y, width, height }, marker.pin as Pin);
}

/** A place of the ground in the window, in device pixels, and back. */
const toWindow = (core: Core, v: State['view'], p: Vec): Vec => ({ x: ((p.x - (v.x - v.w / HALF)) / v.w) * core.layout().widthPx, y: ((p.y - (v.y - v.h / HALF)) / v.h) * core.layout().heightPx });
const toGround = (core: Core, v: State['view'], p: Vec): Vec => ({ x: v.x - v.w / HALF + (p.x / core.layout().widthPx) * v.w, y: v.y - v.h / HALF + (p.y / core.layout().heightPx) * v.h });

/** What is drawn of a hazard at a tick (src/sim/contract/types.ts, HazardMark): its printed footprint, else its shape; nothing of a mark that says none or is not yet shown. */
function drawnOf(h: Hazard, tick: number): Hazard['shape'] | null {
  if (h.mark === undefined) return h.shape;
  if (h.mark.kind === 'none' || tick < h.mark.from) return null;
  return h.mark.shape;
}

/** The start of a mark that has a way: a fan's apex; of a lane or a beam, the end nearer its maker. None of a round mark (the PICK of the head). */
function startOf(shape: Hazard['shape'], maker: Vec): Vec | null {
  if (!('kind' in shape)) return null;
  const nearer = (a: Vec, b: Vec): Vec => (Math.hypot(a.x - maker.x, a.y - maker.y) <= Math.hypot(b.x - maker.x, b.y - maker.y) ? a : b);
  switch (shape.kind) {
    case 'sector': return { x: shape.x, y: shape.y };
    case 'box': return nearer({ x: shape.x - shape.hx, y: shape.y - shape.hy }, { x: shape.x + shape.hx, y: shape.y + shape.hy });
    case 'capsule': return nearer({ x: shape.x0, y: shape.y0 }, { x: shape.x1, y: shape.y1 });
    default: return null;
  }
}

/** THE ONE JUDGE: true where a place of the window lies under the marker's box (the PLACE alone; the PICK of the head). */
const hides = (box: Rect, p: Vec): boolean => p.x >= box.x && p.x <= box.x + box.width && p.y >= box.y && p.y <= box.y + box.height;
const sharing = (a: Rect, b: Rect): boolean => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
/** What a place in device pixels may stand off its whole by the arithmetic alone. No measure of the game. */
const HAIR = 1e-6;

/** One short ride of the lord's level in a window, and what the marker and his marks did in it. */
function ride(name: string): Rode {
  const core = makeCore(name);
  const { level, at } = lordLevel(core);
  core.rideAt(level, true);
  const rode: Rode = { window: name, level, steps: 0, withMarker: 0, sides: {}, movedByHud: 0, mostMovedPx: 0, shown: {}, shapes: {}, both: none(), stood: none(), stoodBy: {}, strikes: new Set(), reader: none(), app: none(), aside: 0, mostAsidePx: 0, stayed: 0, outOfSafe: 0, offBorder: 0, withChevron: 0, asideWithChevron: 0, chevronMeets: 0, plateOnMark: none(), plateOnMarkReader: none(), faults: [], end: 'not ended' };
  // The most steps the ride may take: the lord's level twice over, and his fight as long again. A limit of the test.
  const patience = Math.ceil(settingNumber('lord_level_length_s') / stepSeconds()) * (HALF + HALF);

  // The stand-in of the short ride: the fights before his marked over, his block told by the app's own rule, the lord called.
  for (let i = 0; i < at; i++) core.state()!.fightsDone.push(i);
  const told = viewInputOf(windowView(windowOf(name), core.layout(), core.data, core.store.textSizePct(), LORD_BAR)).hudTop! / VIEW_UNITS_PER_L;
  for (let n = 0; core.state()!.view.base.hudTop !== told; n++) {
    if (n >= patience || !core.step()) throw new Error(`${name}: the lord's block was never told to the rules`);
  }
  core.state()!.due.bossWarning = at;

  let steer = { x: 0, y: 0 };
  let goal = 0;
  let waited = 0;
  let stuck = 0;
  let left = -1;
  for (let n = 0; n < patience; n++) {
    const before = core.state()!;
    if (before.run.end !== null) { rode.end = String(before.run.end.route); break; }
    if (before.run.overlay !== null) {
      // An overlay stands: the rules take no press before its inputFrom; then a player's press.
      const from = (before.run.overlay as { inputFrom?: number }).inputFrom;
      if (from === undefined || before.run.gateTick >= from) {
        if (answer(core)) stuck = 0; else if (++stuck > STUCK_STEPS) throw new Error(`${name}: no control of ${core.screen().id}/${core.screen().moment ?? ''} takes a press`);
      }
      if (!core.step()) { rode.end = 'the core stepped no further'; break; }
      continue;
    }
    // The stick: in the lord's ring the kite.
    const boss = before.boss;
    const body = boss === null ? undefined : before.enemies.find((e) => e.id === boss.enemyId);
    let to: Vec | null = null;
    if (boss !== null && body !== undefined && boss.stage !== 'warning' && boss.fight === at && boss.ring !== undefined && boss.ring !== null) {
      const ring = boss.ring;
      const lordNear = Math.hypot(body.pos.x - before.rider.pos.x, body.pos.y - before.rider.pos.y);
      const end = { x: ring.x + ENDS[goal]!.x * ring.r * END_SHARE, y: ring.y + ENDS[goal]!.y * ring.r * END_SHARE };
      const here = Math.hypot(end.x - before.rider.pos.x, end.y - before.rider.pos.y);
      // He leaves an end when the lord has come near, or when he has stood there as long as a crossing takes.
      if (here < ring.r * AT_END_SHARE) {
        waited += 1;
        if (lordNear < ring.r * TURN_SHARE || waited > WAIT_CROSSINGS * Math.ceil((ring.r + ring.r) / (before.build.derived.mountSpeed * stepSeconds()))) { goal = (goal + 1) % ENDS.length; waited = 0; }
      } else to = end;
    }
    let sx = 0;
    let sy = 0;
    if (to !== null) {
      const dx = to.x - before.rider.pos.x;
      const dy = to.y - before.rider.pos.y;
      const d = Math.hypot(dx, dy);
      if (d > 0) { sx = Math.round((dx / d) * STEER_GRID); sy = Math.round((dy / d) * STEER_GRID); }
    }
    if (sx !== steer.x || sy !== steer.y) { steer = { x: sx, y: sy }; core.queueInputs([{ type: 'steer', x: sx, y: sy, tick: before.clock.tick + 1 }]); }
    if (!core.step()) { rode.end = 'the core stepped no further'; break; }

    const state = core.state()!;
    const tick = state.clock.tick;
    const fight = state.boss;
    if (fight === null || fight.fight !== at) continue;
    const lord = state.enemies.find((e) => e.id === fight.enemyId);
    if (fight.stage === 'fight' && left < 0) left = CROSSINGS * Math.ceil((fight.ring!.r + fight.ring!.r) / (state.build.derived.mountSpeed * stepSeconds()));
    if (fight.stage === 'dead') { rode.end = 'the lord fell'; break; }
    if (fight.stage !== 'warning' && lord !== undefined && !lord.gone && state.run.overlay === null) {
      rode.steps += 1;
      const lay = core.layout();
      const v = state.view;
      const laid = laidMarker(core, state);
      const boxes = laid === null ? null : { stood: boxOf(core, laid.stood), reader: boxOf(core, laid.reader), app: boxOf(core, laid.app) };
      const side = laid === null ? '' : laid.bare.name.slice(laid.bare.name.lastIndexOf(' ') + 1);
      const lying = side === 'top' || side === 'bottom';
      if (laid !== null && boxes !== null) {
        rode.withMarker += 1;
        rode.sides[side] = (rode.sides[side] ?? 0) + 1;
        const bare = boxOf(core, laid.bare);
        if (laid.stood !== laid.bare) { rode.movedByHud += 1; rode.mostMovedPx = Math.max(rode.mostMovedPx, Math.abs(boxes.stood.y - bare.y)); }
        // The reader's marker: aside along its own border alone, inside the HUD-safe rectangle as the window shows it.
        if (laid.unsettled !== laid.bare) {
          rode.aside += 1;
          const went = boxOf(core, laid.unsettled);
          rode.mostAsidePx = Math.max(rode.mostAsidePx, lying ? Math.abs(went.x - bare.x) : Math.abs(went.y - bare.y));
          if (lying ? went.y !== bare.y : went.x !== bare.x) rode.offBorder += 1;
        }
        const safe = bossSafe(v);
        const px = (l: number): number => ((l - (v.x - v.w / HALF)) / v.w) * lay.widthPx;
        const py = (l: number): number => ((l - (v.y - v.h / HALF)) / v.h) * lay.heightPx;
        const r = boxes.reader;
        if (!(r.x >= px(safe.left) - HAIR && r.x + r.width <= px(safe.right) + HAIR && r.y >= py(safe.top) - HAIR && r.y + r.height <= py(safe.bottom) + HAIR)) rode.outOfSafe += 1;
        // The lanes' chevrons, stood beside the reader's marker and settled as the marker is.
        const chevrons = chevronsBeside(entryChevrons(laid.form, state, lay), laid.unsettled, state, lay, safe).map(laid.settle);
        if (chevrons.length > 0) {
          rode.withChevron += 1;
          if (laid.unsettled !== laid.bare) rode.asideWithChevron += 1;
          if (chevrons.some((c) => sharing(boxOf(core, c), r))) rode.chevronMeets += 1;
        }
      }
      const middleOf = (box: Rect): Vec => toGround(core, v, { x: box.x + box.width / HALF, y: box.y + box.height / HALF });
      const blank = (): { both: boolean; stood: boolean; reader: boolean; app: boolean; plate: boolean; plateReader: boolean } => ({ both: false, stood: false, reader: false, app: false, plate: false, plateReader: false });
      const seen: Record<Phase, ReturnType<typeof blank>> = { tell: blank(), live: blank() };
      let anyUnder = false;
      for (const h of state.hazards) {
        if (makerOf(h) !== lord.id || h.phase === 'spent') continue;
        const drawn = drawnOf(h, tick);
        const start = drawn === null ? null : startOf(drawn, lord.pos);
        if (drawn === null || start === null) continue;
        const phase: Phase = h.phase;
        const kind = 'kind' in drawn ? drawn.kind : 'holed';
        rode.shapes[kind] = (rode.shapes[kind] ?? 0) + 1;
        (rode.shown[h.attack] ??= none())[phase] += 1;
        if (laid === null || boxes === null) continue;
        seen[phase].both = true;
        if (inShape(drawn, middleOf(boxes.stood))) seen[phase].plate = true;
        if (inShape(drawn, middleOf(boxes.reader))) seen[phase].plateReader = true;
        const at2 = toWindow(core, v, start);
        const words = (which: string, box: Rect): string => `tick ${tick}, ${which}: the start of the ${phase} mark of ${h.attack} (hazard ${h.id}, a ${kind}) at ${Math.round(at2.x)},${Math.round(at2.y)} lies under the marker ${laid.bare.name} at ${Math.round(box.x)},${Math.round(box.y)}, ${Math.round(box.width)} by ${Math.round(box.height)}`;
        const keep = (which: string, box: Rect): void => { if (rode.faults.filter((f) => f.includes(`, ${which}: `) && f.includes(` ${phase} `)).length < KEPT_FAULTS / HALF) rode.faults.push(words(which, box)); };
        if (hides(boxes.stood, at2)) {
          seen[phase].stood = true;
          anyUnder = true;
          (rode.stoodBy[h.attack] ??= none())[phase] += 1;
          rode.strikes.add(h.id);
        }
        if (hides(boxes.reader, at2)) { seen[phase].reader = true; keep(READER, boxes.reader); }
        if (hides(boxes.app, at2)) { seen[phase].app = true; keep(APP, boxes.app); }
      }
      if (laid !== null && anyUnder && laid.unsettled === laid.bare) rode.stayed += 1;
      for (const phase of ['tell', 'live'] as const) {
        if (seen[phase].both) rode.both[phase] += 1;
        if (seen[phase].stood) rode.stood[phase] += 1;
        if (seen[phase].reader) rode.reader[phase] += 1;
        if (seen[phase].app) rode.app[phase] += 1;
        if (seen[phase].plate) rode.plateOnMark[phase] += 1;
        if (seen[phase].plateReader) rode.plateOnMarkReader[phase] += 1;
      }
    }
    if (left >= 0 && --left < 0) { rode.end = 'the short ride\'s span'; break; }
  }
  return rode;
}

const rides = new Map<string, Rode>();
function rodeIn(name: string): Rode {
  if (!rides.has(name)) {
    const rode = ride(name);
    rides.set(name, rode);
    console.info(`[lord marker over mark] ${name} ${JSON.stringify({ ...rode, strikes: [...rode.strikes] })}`);
  }
  return rides.get(name)!;
}

const faultsOf = (rode: Rode, which: string, phase: Phase): string[] => rode.faults.filter((f) => f.includes(`, ${which}: `) && f.includes(` ${phase} `));

describe('O1811: the lord\'s edge marker and the start of his own mark', () => {
  it('the four judged windows of the showcase are ridden, or those named', () => {
    expect(WINDOWS.length).toBeGreaterThan(0);
    if (NAMED === undefined || NAMED.length === 0) expect(WINDOWS).toEqual(JUDGED);
  });

  for (const name of WINDOWS) {
    it(`${name}: the ride bites (the marker is laid, marks of his with a way show beside it in the tell and live, and as it stood the start of one lies under it)`, () => {
      const rode = rodeIn(name);
      expect(rode.end, 'the ride\'s end').toBe('the short ride\'s span');
      expect(rode.withMarker, 'steps his marker is laid').toBeGreaterThan(0);
      expect(rode.both.tell, 'marker-steps a mark of his in its tell shows').toBeGreaterThan(0);
      expect(rode.both.live, 'marker-steps a live mark of his shows').toBeGreaterThan(0);
      expect(rode.stood.tell + rode.stood.live, 'steps the start of a mark of his lies under the marker as it stood').toBeGreaterThan(0);
    });

    it(`${name}: THE READER (markerAside): at no step does the start of a mark of his lie under his marker's box, in its tell or live; the marker stands aside along its own border alone, inside the HUD-safe rectangle, at every step a start was under it; no chevron shares ground with it`, () => {
      const rode = rodeIn(name);
      expect(faultsOf(rode, READER, 'tell'), 'the first such steps, the tell').toEqual([]);
      expect(faultsOf(rode, READER, 'live'), 'the first such steps, live').toEqual([]);
      expect(rode.reader, 'steps the start of a mark lies under the reader\'s marker').toEqual(none());
      expect(rode.aside, 'steps the marker stood aside (the cure bites)').toBeGreaterThan(0);
      expect(rode.stayed, 'steps a start lay under it and neither side fitted').toBe(0);
      expect(rode.offBorder, 'steps it left its own border\'s line').toBe(0);
      expect(rode.outOfSafe, 'steps it left the HUD-safe rectangle').toBe(0);
      expect(rode.chevronMeets, 'marker-steps a lane\'s chevron shares ground with it').toBe(0);
    });

    it(`${name}: THE APP (dangerOnBorder, handed the page's settling): at no step does the start of a mark of his IN ITS TELL lie under his marker's box`, () => {
      const rode = rodeIn(name);
      expect(faultsOf(rode, APP, 'tell'), 'the first such steps').toEqual([]);
      expect(rode.app.tell, 'steps the start of a mark in its tell lies under the marker').toBe(0);
    });

    it(`${name}: THE APP (dangerOnBorder, handed the page's settling): at no step does the start of a LIVE mark of his lie under his marker's box`, () => {
      const rode = rodeIn(name);
      expect(faultsOf(rode, APP, 'live'), 'the first such steps').toEqual([]);
      expect(rode.app.live, 'steps the start of a live mark lies under the marker').toBe(0);
    });
  }

  it('the page hands dangerOnBorder its own settling, clearOfHud (src/app/game.ts, read)', () => {
    const page = readFileSync(new URL('../../src/app/game.ts', import.meta.url), 'utf8');
    const calls = page.split('\n').filter((line) => line.includes('dangerOnBorder(') && !line.trimStart().startsWith('import'));
    expect(calls.length, 'the page\'s calls of dangerOnBorder').toBeGreaterThan(0);
    for (const line of calls) expect(line, 'the call hands the page\'s clearOfHud as the marker\'s settling').toContain('clearOfHud(');
  }, READS_FILES_MS);
});
