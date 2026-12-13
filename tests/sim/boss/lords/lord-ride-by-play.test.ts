// THE RIDE OF A LORD'S LEVEL BY PLAY, in the four judged windows (the lead's order of Dec 5, 2026, 2:40 AM MT:
// "THE TEST THAT HOLDS THE RIDE BY PLAY, tests alone, no src, so that your figures stop being a probe's. One
// file (or two) that plays LA1.10's fight through the app's own door with the app's windowView in the four
// windows, and holds, each by name: (1) the strip's share and the ring's fit figures you mailed ... as the game
// computes them, read from the game and not typed twice where a function gives them; (2) BALANCE-feel.md
// l.137: at every step of the ride where any part of the lord's body is outside the window or under the top
// block, his edge marker is drawn, HUD-safe, and at no step where he is wholly in clear view; the upright
// phone's phase I ... is a case of it by name; (3) the phases' steps and the break and dying stages the lord
// writes since LORD 36. Red first wherever you expect a figure not to hold; a figure that fails is reported,
// not bent.").
//
// WHAT IS PLAYED. The lord's level of the data's first land that has one (today LA1.10; found, not typed), by
// the app's own core (tests/app/helpers.ts makeCore, which hands the rules the app's windowView of the window)
// from Core.rideAt, a knight kept alive by the rules' own test switch. Nothing of the state is written by the
// test: the waves run on the level's clock, each giant comes at its own time and is ridden at until it falls,
// every hand, chest and change that opens is answered by a press of a control the screen shows (a card first),
// the app's own rule tells the rules the strip of the bar ahead (src/ui/hud-top.ts barOwedNow, inside the
// core), and the lord comes at his own time. In his fight the knight kites: to the west end of the ring, the
// east, the north, the south, and round again, leaving each end when the lord has come near or when he has
// stood there as long as a crossing of the ring takes; so the lord is left behind on every side of the window
// in turn, and the knight's weapons come to him again and again.
//
// WHAT STANDS IN, AND WHERE. A ride by play is some three minutes of one core a window (the waves before the
// lord are most of it), so the four whole rides go behind this file's switch, as the long measures of
// tests/sim/boss do: `LORD_RIDE=all npx vitest run tests/sim/boss/lords/lord-ride-by-play.test.ts`
// (`LORD_RIDE_WINDOWS=ipad,phoneUpright` narrows the windows). Without the switch the suite rides THE SHORT
// RIDE, which is no ride by play and is not called one: the fights before the lord's are marked over in
// state.fightsDone and not ridden, the app's own rule then tells his block, and only then is he called by the
// mark the loop itself sets (state.due.bossWarning), the stand-in of tests/sim/boss/lords/ipad-lord-camera.test.ts
// (LORD 39); the knight then kites as above for a named count of ticks. The short ride holds clause (1) by the
// functions and from the state at the lock, and clause (2) over its span; clause (3) and the strips' telling
// are held by the whole ride alone.
//
// THE MARKER, AS THE PAGE LAYS IT (src/app/game.ts, the three lines this file repeats and names `laidMarker`):
// the warning's composed marker, laid by src/ui/edge-marker.ts bossMarker on the view's own strip while the
// screen of the boss's bar shows. Not held here: clearOfHud (a marker over a HUD part goes under it), which
// wants the page's laid screen.
//
// THE BANDS OF CLAUSE (2), by the lord's picture box (src/ui/edge-marker.ts pictureBox, the scene's box)
// against the window on the ground and its HUD-clear rectangle (the window under the top block):
//   beyond  : no part of him in the window;
//   under   : in the window, and no part of him in the HUD-clear rectangle (he stands under the top block);
//   clear   : every part of him in the HUD-clear rectangle;
//   astride : the rest (a part of him in clear view, a part beyond a side or under the block).
// Held: a marker at every step of `beyond` and `under`, inside the HUD-safe rectangle; none at any step of
// `clear`; and `astride` as the marker's ruling R118 has it (the lead's of Dec 4, 2026, 2:47 PM MT,
// src/ui/edge-marker.ts bossMarker: "the marker is laid only while NO part of the body's picture box lies
// inside that same HUD-safe rectangle"): a marker where no part of him is inside the HUD-safe rectangle, none
// where a part is. The order's letter ("any part") asked one at every step of `astride`; the lead ruled on
// Dec 5, 2026, 4:14 AM MT that R118 stands: "a lord with a part of him in clear view needs no marker".
//
// THE LATER LANDS (row O1520, "lands 2 to 8 are not ridden by this" file; added Dec 10, 2026, 10:18 PM MT). Every level of
// the data after the first that holds a lord's fight (found, not typed) is ridden by THE SHORT RIDE in each of
// the windows, and clause (1) from the game and clause (2) are held on each ride as on the first land's. What
// a ride of one window may lack (a step beyond the window, a step under the block) is asked of the land's
// windows together, so no clause is a clause of nothing. Not held on the short rides: clause (3), the strips'
// telling, the mail's figures (the first land's alone).
//
// THE LATER LANDS BY PLAY (the same row; added Dec 13, 2026). The whole rides of the later lands' lords stand
// behind a switch of their own: `LORD_RIDE_LANDS=all`, or the levels by the data's ids with commas between
// (`LORD_RIDE_LANDS=LA2.10,LA5.10`); `LORD_RIDE_WINDOWS` narrows the windows as above. A name that is no later
// land's lord's level is a red of its own, not a ride of nothing. Each is the ride told under WHAT IS PLAYED,
// from Core.rideAt at that level: the first ride's knight, as the door gives him, with what he takes on the
// way, kept alive. Held on each, a window at a time: clause (1) from the game, clause (2), the strips'
// telling and clause (3), as on the first land's whole ride, but for the zoom through his fight: a ring that
// comes in (the fifth land's lord draws his rim in, src/sim/boss/lords/sovereign.ts) is fitted anew by the
// camera (src/sim/rider/index.ts: ringFit of the ring as it stands), so every zoom is held between the fits
// of his ring as it stood, and to the one zoom where his ring never changed (MEASURED Dec 13, 2026, on the
// iPad: the first clause, written for one zoom, was red there). Not held: the pace of the zoom's way from
// one fit to the next.
//
// THE PATIENCE OF A RIDE BY PLAY (row O3624; turned Dec 13, 2026, by the lead's ruling ld223 of that day,
// 6:17 AM MT: "the patience becomes the guard of a ride that stands still (her health not fallen and no step
// turned for one levels length), the tests clock limit stays"). The rider of these rides is a stand-in kept
// alive: the first ride's knight with what he takes on the way, steered by this file's kite, which rides him
// off the lord. He does about a twentieth of the harm the plan reckons with (game-plan/BALANCE.md l.58,
// "Lord kill time", each land's kill target; MEASURED Dec 13, 2026, on the seventh land's lord in the wide
// window: five sixths of her health in forty-one minutes of her fight; in her second phase the kite's round
// was twice her loop, so that he left each end as she walked up to him and never rode nearer to her than
// three L). So the length of a ride is no measure of the fight: the kill time is the riders' to measure, not
// this file's. What clause (3) asks stands: a ride that does not end clear is a red, told with its last
// turn. A ride that stands still is given up and is such a red; the test's clock limit (WHOLE_RIDE_MS)
// stands over every ride.
//
// THE TEXT SIZES (the same row, "the text sizes other than the first are not ridden"). The first land's lord
// is ridden by THE SHORT RIDE at each Text size of the window rule after the first (src/ui/window-rule.ts
// textScales; set by Core.setTextSize, the settings' own door, before the ride begins), in each window, and
// the same clauses are held: the view at the lock is the app's windowView at that Text size, and the marker
// is read from the file the page borrows at that size.
//
// No number of the game is typed. The figures of LORD 39's mail stand once, as the mail wrote them (MAILED),
// and are compared with what the functions and the state give.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import showcase from '../../../../config/showcase.json';
import { settingNumber } from '../../../../src/data/index';
import { STEER_GRID, VIEW_UNITS_PER_L, levelId, stepSeconds, ticksOf } from '../../../../src/sim/contract/index';
import type { LevelId, State } from '../../../../src/sim/contract/index';
import { gateHealth } from '../../../../src/sim/boss/lords/numbers';
import { ringFit } from '../../../../src/sim/rider/index';
import { bossMarker, bossMarkerForm, bossSafe, markerSource, pictureBox } from '../../../../src/ui/edge-marker';
import type { SafeRect } from '../../../../src/ui/edge-marker';
import { barKindAhead, barKindOf, hudTopShare, viewInputOf, windowView } from '../../../../src/ui/hud-top';
import type { LayoutElement } from '../../../../src/ui/layouts';
import { pctOf } from '../../../../src/ui/chest-extras';
import { pinnedRect, textScales } from '../../../../src/ui/window-rule';
import type { Core } from '../../../../src/app/core';
import { WINDOW_NAMES, composed, layoutFile, makeCore, windowOf } from '../../../app/helpers';

/** The whole rides by play: on with LORD_RIDE=all. */
const ALL = process.env['LORD_RIDE'] === 'all';
/** The windows ridden: the four of config/showcase.json, or those LORD_RIDE_WINDOWS names. */
const JUDGED = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const NAMED = process.env['LORD_RIDE_WINDOWS']?.split(',').filter((name) => JUDGED.includes(name));
const WINDOWS = NAMED !== undefined && NAMED.length > 0 ? NAMED : JUDGED;
/** The later lands' whole rides by play: what LORD_RIDE_LANDS names (`all`, or levels by the data's ids). */
const LANDS_NAMED = (process.env['LORD_RIDE_LANDS'] ?? '').split(',').filter((name) => name !== '');
const EVERY_LAND = 'all';

// THE TIME LIMITS, in milliseconds, numbers of the test machine's patience and none of the game's (the lead's
// rule 1 of Dec 4, 2026, 1:22 AM MT: a named number of the file's own, at least 240,000 for a test that rides
// the real loop). A whole ride by play took 190 s alone on this machine (MEASURED, the iPad's, Dec 5, 2026);
// a whole run on loaded cores has made a file several times slower.
const FILE_MS = 240_000;
const WHOLE_RIDE_MS = 1_200_000;
vi.setConfig({ testTimeout: FILE_MS });

/** The kind of bar a lord's fight shows (src/ui/hud-top.ts, barKindOf: a lord's row). */
const LORD_BAR = 'captioned';
/** The screen on which the boss's block stands (src/app/game.ts: the marker is laid while it shows). */
const BAR_SCREEN = 'boss_bar';
/** The upright phone among the judged windows: the one taller than wide. Found, not named. */
const upright = (name: string): boolean => windowOf(name).height > windowOf(name).width;

const PER_CENT = 100;
const HALF = 2; // the middle of a side
/** What a length in device pixels or in L may stand off its whole by the arithmetic alone. No measure of the game. */
const SLACK = 1 / (PER_CENT * PER_CENT * PER_CENT);

// The test's own choices of the knight's riding, none of them a number of the game.
/** Before the lord: the knight rides at a giant until he is this many of its radii from its middle. */
const AT_GIANT_RADII = 2;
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
/** The short ride: how many times the ring's floor is crossed at the mount's speed, as a count of ticks. */
const SHORT_CROSSINGS = 12;
/** The most steps an overlay may stand with no control taking a press before the ride is called stuck. */
const STUCK_STEPS = 600;

/**
 * THE FIGURES OF LORD 39's MAIL (Dec 5, 2026; the lead's of 1:13 AM MT, confirmed there), for the iPad at a
 * lord's fight, as the mail wrote them, digit for digit: the block as a share of the window's height in per
 * cent, the HUD-clear height in L, the zoom the ring asks, and the deepest strip in L under which the ring
 * still fits at the cap. A report's figures, typed here once; the game's own are read from the game.
 */
const MAILED = { window: 'ipad', blockPct: '26.89', clearL: '11.3970', need: '1.4741', fitsUnderL: '2.148' } as const;
const digits = (text: string): number => text.length - text.indexOf('.') - 1;

type Base = State['view']['base'];
interface Figures { kind: string; share: number; base: { w: number; h: number; hudTop: number }; clear: number; need: number; cap: number; zoom: number; fitsX: boolean; fitsY: boolean; outer: number }

/** A lord's level and his fight's place in it. */
interface LordLevel { level: LevelId; at: number }

/** The lords' levels of the data, in the data's order: each level that holds a lord's fight. */
function lordLevels(core: Core): LordLevel[] {
  const found: LordLevel[] = [];
  for (const land of core.data.tables.levels) for (const row of land.levels) {
    const level = levelId({ land: land.number, level: row.level });
    const at = core.data.level(level).fights.findIndex((fight) => barKindOf(fight) === LORD_BAR);
    if (at >= 0) found.push({ level, at });
  }
  return found;
}

/** The lord's level and his fight's place in it: the first lord's row of the data's levels. */
function lordLevel(core: Core): LordLevel {
  const first = lordLevels(core)[0];
  if (first === undefined) throw new Error('no level of the data holds a lord\'s fight');
  return first;
}

/** The app's core in a window, at a Text size where one is named (Core.setTextSize, the settings' own door). */
function coreAt(name: string, pct?: number): Core {
  const core = makeCore(name);
  if (pct !== undefined) core.setTextSize(pct);
  return core;
}

/**
 * The figures of a window under a kind of bar, each from the function that gives it to the game: the share
 * (hudTopShare), the view the rules are handed (windowView through viewInputOf, whole thousandths of L), and
 * the ring's fit under it (ringFit, the camera's own).
 */
function figures(core: Core, name: string, kind: Parameters<typeof windowView>[4]): Figures {
  const pct = core.store.textSizePct();
  const sent = viewInputOf(windowView(windowOf(name), core.layout(), core.data, pct, kind));
  const base = { w: sent.w / VIEW_UNITS_PER_L, h: sent.h / VIEW_UNITS_PER_L, hudTop: sent.hudTop! / VIEW_UNITS_PER_L };
  const fit = ringFit(core.data, base, settingNumber('lord_arena_radius_L'));
  return { kind: String(kind), share: hudTopShare(core.layout(), pct, kind), base, clear: base.h - base.hudTop, need: fit.need, cap: fit.cap, zoom: fit.zoom, fitsX: fit.fitsX, fitsY: fit.fitsY, outer: fit.outer };
}

type Band = 'beyond' | 'under' | 'clear' | 'astride';
interface Tally { steps: number; drawn: number; safe: number; first: number; last: number; sides: Set<string> }
const tally = (): Tally => ({ steps: 0, drawn: 0, safe: 0, first: -1, last: -1, sides: new Set() });
interface Turn { stage: string; phase: number; tick: number; hp: number; maxHp: number }
interface Rode {
  window: string;
  byPlay: boolean;
  level: LevelId;
  at: number;
  fights: number;
  /** The view's base at the ride's first tick, and at the tick the lord's ring locked, with the zoom there. */
  startBase: Base;
  lockBase: Base;
  lockZoom: number;
  /** Every zoom that stood on a tick of the lord's fight after the lock. */
  zooms: Set<number>;
  /** The zoom the camera's own fit (ringFit) gives for his ring as it stood, on each of those ticks. */
  fits: Set<number>;
  /** The tick the fight before the lord's came off hand, the tick the strip moved, the lord's warning and lock. */
  offHandAt: number;
  toldAt: number;
  warningAt: number;
  lockAt: number;
  /** Each change of the lord's stage or phase, in order. */
  turns: Turn[];
  bands: Record<Band, Tally>;
  /** `under` again, phase by phase. */
  underByPhase: Map<number, Tally>;
  /** `astride` in two: no part of him inside the HUD-safe rectangle (R118 lays a marker), and a part inside it (R118 lays none). */
  astrideOutOfSafe: Tally;
  astrideInSafe: Tally;
  /** The way the lord's middle went over the steps of his fight, in L: told, held by no clause. */
  way: number;
  /** Steps where he stood, the ride went, and the screen was not the boss's bar. */
  offBar: number;
  /** The first steps that broke a held clause, in words. */
  faults: string[];
  hands: number;
  steps: number;
  end: string;
}

const rect = (v: State['view']): SafeRect => ({ left: v.x - v.w / HALF, right: v.x + v.w / HALF, top: v.y - v.h / HALF, bottom: v.y + v.h / HALF });
/** The HUD-clear rectangle of a view: the window on the ground under its top block. */
const clearOf = (v: State['view']): SafeRect => ({ ...rect(v), top: v.y - v.h / HALF + v.base.hudTop * v.zoom });
const shares = (a: SafeRect, b: SafeRect): boolean => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
const within = (a: SafeRect, b: SafeRect): boolean => a.left >= b.left && a.right <= b.right && a.top >= b.top && a.bottom <= b.bottom;

/** THE SEAM: the lord's marker as the page lays it (src/app/game.ts: `barShown ? bossMarker(form, state, lay) : null`). */
function laidMarker(core: Core, state: State): LayoutElement | null {
  const source = markerSource(state);
  if (source === null || core.screen().id !== BAR_SCREEN) return null;
  // The page borrows the marker's file at the Text size that stands (src/app/game.ts, `formFile`).
  const scale = textScales().find((s) => pctOf(s) === core.store.textSizePct());
  const form = bossMarkerForm(layoutFile(source.id, source.moment, core.layout().family, scale));
  return form === null ? null : bossMarker(form, state, core.layout());
}

/** True where the marker's box, as laid in the window, lies inside the HUD-safe rectangle as the window shows it. */
function hudSafe(core: Core, state: State, marker: LayoutElement): boolean {
  const lay = core.layout();
  const v = state.view;
  const [x, y, width, height] = marker.box as [number, number, number, number];
  const box = pinnedRect(lay, { x, y, width, height }, 'top_left');
  const safe = bossSafe(v);
  const px = (l: number): number => ((l - (v.x - v.w / HALF)) / v.w) * lay.widthPx;
  const py = (l: number): number => ((l - (v.y - v.h / HALF)) / v.h) * lay.heightPx;
  return box.x >= px(safe.left) - SLACK && box.x + box.width <= px(safe.right) + SLACK && box.y >= py(safe.top) - SLACK && box.y + box.height <= py(safe.bottom) + SLACK;
}

/** A press as a player's: a card of the hand first, else the first control of the screen that takes one. */
function answer(core: Core): boolean {
  const controls = composed(core).controls.filter((c) => c.enabled !== false);
  const cards = controls.filter((c) => c.id.startsWith('card:'));
  for (const c of [...cards, ...controls.filter((c) => !cards.includes(c))]) if (core.act(c.id) !== 'none') return true;
  return false;
}

/**
 * One ride of the lord's level in a window. By play: the whole level, nothing written to the state. Else the
 * short ride (the stand-in named in the file's head): the fights before his marked over, the block told by the
 * app's own rule, the lord called, and SHORT_CROSSINGS crossings of his ring ridden.
 */
function ride(name: string, byPlay: boolean, of?: LordLevel, pct?: number): Rode {
  const core = coreAt(name, pct);
  const { level, at } = of ?? lordLevel(core);
  core.rideAt(level, true);
  const first = core.state()!;
  const rode: Rode = {
    window: name, byPlay, level, at, fights: core.data.level(level).fights.length, startBase: { ...first.view.base }, lockBase: first.view.base, lockZoom: 0,
    zooms: new Set(), fits: new Set(), offHandAt: -1, toldAt: -1, warningAt: -1, lockAt: -1, turns: [],
    bands: { beyond: tally(), under: tally(), clear: tally(), astride: tally() }, underByPhase: new Map(), astrideOutOfSafe: tally(), astrideInSafe: tally(),
    way: 0, offBar: 0, faults: [], hands: 0, steps: 0, end: 'not ended',
  };
  // The most steps the ride may take to the lord's warning (and the short ride in all): the lord's level four
  // times over. A limit of the test.
  const patience = Math.ceil(settingNumber('lord_level_length_s') / stepSeconds()) * (HALF + HALF);
  // THE GUARD OF A RIDE THAT STANDS STILL (ld223, as the file's head tells it): from the lord's warning the
  // ride is given up when, for as many steps as his level is long, his health has not fallen and no turn of
  // his fight was written.
  // PICK (ld223 says "her health not fallen and no step turned for one levels length" and is silent on what
  // a step turned is and on the way to her): a step turned is a turn of his stage or his phase, as `turns`
  // writes them; before his warning the limit above stands as it stood. To undo: `still` to the limit above
  // and the loop's bound to `rode.steps < patience` alone.
  const still = Math.ceil(settingNumber('lord_level_length_s') / stepSeconds());
  let low = Infinity;
  let movedAt = 0;
  const note = (t: Tally, tick: number, marker: LayoutElement | null, safe: boolean): void => {
    t.steps += 1;
    if (t.first < 0) t.first = tick;
    t.last = tick;
    if (marker !== null) { t.drawn += 1; t.sides.add(marker.name.slice(marker.name.lastIndexOf(' ') + 1)); if (safe) t.safe += 1; }
  };
  const fault = (words: string): void => { if (rode.faults.length < HALF + HALF) rode.faults.push(words); };

  if (!byPlay) {
    for (let i = 0; i < at; i++) core.state()!.fightsDone.push(i);
    const told = figures(core, name, LORD_BAR).base.hudTop;
    for (let n = 0; core.state()!.view.base.hudTop !== told; n++) {
      if (n >= patience || !core.step()) throw new Error(`${name}: the lord's block was never told to the rules`);
    }
    rode.toldAt = core.state()!.clock.tick;
    core.state()!.due.bossWarning = at;
  }

  let steer = { x: 0, y: 0 };
  let goal = 0;
  let waited = 0;
  let stuck = 0;
  let last = '';
  let shortLeft = -1;
  let hadBoss = -1;
  let stood: { x: number; y: number } | null = null;
  for (; rode.warningAt < 0 || !byPlay ? rode.steps < patience : rode.steps - movedAt < still; rode.steps++) {
    const before = core.state()!;
    if (before.run.end !== null) { rode.end = String(before.run.end.route); break; }
    if (before.run.overlay !== null) {
      // An overlay stands: the rules take no press before its inputFrom (card_input_delay_s); then a player's press.
      const from = (before.run.overlay as { inputFrom?: number }).inputFrom;
      if (from === undefined || before.run.gateTick >= from) {
        if (answer(core)) { rode.hands += 1; stuck = 0; } else if (++stuck > STUCK_STEPS) throw new Error(`${name}: no control of ${core.screen().id}/${core.screen().moment ?? ''} takes a press`);
      }
      if (!core.step()) { rode.end = 'the core stepped no further'; break; }
      continue;
    }
    // The stick: at a giant until near it; in the lord's ring the kite.
    const boss = before.boss;
    const body = boss === null ? undefined : before.enemies.find((e) => e.id === boss.enemyId);
    let to: { x: number; y: number } | null = null;
    if (boss !== null && body !== undefined && boss.stage !== 'warning') {
      const lordNear = Math.hypot(body.pos.x - before.rider.pos.x, body.pos.y - before.rider.pos.y);
      if (boss.fight === at && boss.ring !== undefined && boss.ring !== null) {
        const ring = boss.ring;
        const end = { x: ring.x + ENDS[goal]!.x * ring.r * END_SHARE, y: ring.y + ENDS[goal]!.y * ring.r * END_SHARE };
        const here = Math.hypot(end.x - before.rider.pos.x, end.y - before.rider.pos.y);
        // He leaves an end when the lord has come near, or when he has stood there as long as a crossing takes.
        if (here < ring.r * AT_END_SHARE) {
          waited += 1;
          if (lordNear < ring.r * TURN_SHARE || waited > WAIT_CROSSINGS * Math.ceil((ring.r + ring.r) / (before.build.derived.mountSpeed * stepSeconds()))) { goal = (goal + 1) % ENDS.length; waited = 0; }
        } else to = end;
      } else if (lordNear > body.radius * AT_GIANT_RADII) to = body.pos;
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
    if (rode.toldAt < 0 && state.view.base.hudTop !== rode.startBase.hudTop) rode.toldAt = tick;
    if (state.boss !== null) hadBoss = state.boss.fight;
    else if (hadBoss === at - 1 && rode.offHandAt < 0) rode.offHandAt = tick;
    if (state.boss === null || state.boss.fight !== at) continue;
    const fight = state.boss;
    const lord = state.enemies.find((e) => e.id === fight.enemyId);
    const key = `${fight.stage}/${fight.phase ?? 1}`;
    if (key !== last) {
      last = key;
      rode.turns.push({ stage: fight.stage, phase: fight.phase ?? 1, tick, hp: lord?.hp ?? 0, maxHp: lord?.maxHp ?? 0 });
      movedAt = rode.steps;
      if (fight.stage === 'warning' && rode.warningAt < 0) rode.warningAt = tick;
      if (fight.stage === 'fight' && rode.lockAt < 0) {
        rode.lockAt = tick; rode.lockBase = { ...state.view.base }; rode.lockZoom = state.view.zoom;
        if (!byPlay) shortLeft = SHORT_CROSSINGS * Math.ceil((fight.ring!.r + fight.ring!.r) / (state.build.derived.mountSpeed * stepSeconds()));
      }
    }
    if (fight.stage === 'dead') { if (!byPlay) break; continue; }
    if (fight.stage === 'warning' || lord === undefined || lord.gone) continue;
    if (lord.hp < low) { low = lord.hp; movedAt = rode.steps; }
    rode.zooms.add(state.view.zoom);
    if (fight.ring !== undefined && fight.ring !== null) rode.fits.add(ringFit(core.data, state.view.base, fight.ring.r).zoom);
    if (stood !== null) rode.way += Math.hypot(lord.pos.x - stood.x, lord.pos.y - stood.y);
    stood = { x: lord.pos.x, y: lord.pos.y };
    // Clause (2): the band he stands in, and the marker as the page lays it at this step.
    if (state.run.overlay === null) {
      const box = pictureBox(lord);
      const v = state.view;
      const band: Band = !shares(box, rect(v)) ? 'beyond' : !shares(box, clearOf(v)) ? 'under' : within(box, clearOf(v)) ? 'clear' : 'astride';
      if (core.screen().id !== BAR_SCREEN) rode.offBar += 1;
      const marker = laidMarker(core, state);
      const safe = marker !== null && hudSafe(core, state, marker);
      note(rode.bands[band], tick, marker, safe);
      if (band === 'under') { const p = fight.phase ?? 1; if (!rode.underByPhase.has(p)) rode.underByPhase.set(p, tally()); note(rode.underByPhase.get(p)!, tick, marker, safe); }
      if (band === 'astride') note(shares(box, bossSafe(v)) ? rode.astrideInSafe : rode.astrideOutOfSafe, tick, marker, safe);
      if ((band === 'beyond' || band === 'under') && marker === null) fault(`tick ${tick}, ${key}: he stands ${band} and no marker is laid (screen ${core.screen().id})`);
      if (marker !== null && !safe) fault(`tick ${tick}, ${key}: the marker ${marker.name} lies out of the HUD-safe rectangle (${band})`);
      if (band === 'clear' && marker !== null) fault(`tick ${tick}, ${key}: he stands wholly in clear view and the marker ${marker.name} is laid`);
    }
    if (shortLeft >= 0 && --shortLeft < 0) { rode.end = 'the short ride\'s span'; break; }
  }
  return rode;
}

const line = (t: Tally): string => `${t.steps} steps, ${t.drawn} with a marker (${t.safe} HUD-safe; ${[...t.sides].join(' ') || 'no side'})${t.steps > 0 ? `, ticks ${t.first} to ${t.last}` : ''}`;

const rides = new Map<string, Rode>();
const core0 = makeCore(WINDOWS[0]!);
const lord = lordLevel(core0);
const fightsOf = core0.data.level(lord.level).fights;
/** The kind of bar told at the level's start (src/ui/hud-top.ts barMemoAtStart: the first fight's). */
const START_BAR = barKindAhead(fightsOf, null, []);

describe('clause (1), by the functions that give the game its figures: the strip\'s share and the ring\'s fit at a lord\'s fight, a window at a time', () => {
  for (const name of WINDOWS) {
    it(`${name}: the block, the HUD-clear height and the zoom the lord's ring asks, printed; the ring fits where the asked zoom is no more than the window's cap, and only there`, () => {
      const f = figures(makeCore(name), name, LORD_BAR);
      const start = figures(makeCore(name), name, START_BAR);
      console.log(`LORD RIDE ${name}: lord's block ${(f.share * PER_CENT).toFixed(2)} per cent of the window, told ${f.base.hudTop} of ${f.base.h} L (${((f.base.hudTop / f.base.h) * PER_CENT).toFixed(2)} per cent), clear ${f.clear.toFixed(4)} L, outer ${f.outer} L, need ${f.need.toFixed(4)}, cap ${f.cap}, zoom ${f.zoom}, fits side to side ${f.fitsX}, top to bottom ${f.fitsY}; the level's first bar (${start.kind}) tells ${start.base.hudTop} L`);
      expect(Math.abs(f.base.hudTop - f.share * f.base.h)).toBeLessThanOrEqual(1 / (VIEW_UNITS_PER_L + VIEW_UNITS_PER_L) + f.share / VIEW_UNITS_PER_L);
      expect(f.fitsX && f.fitsY).toBe(f.need <= f.cap);
      expect(f.zoom).toBe(Math.min(f.zoom, f.cap));
    });
  }

  it.runIf(WINDOWS.includes(MAILED.window))(`the figures of LORD 39's mail for ${MAILED.window}: the block ${MAILED.blockPct} per cent, clear ${MAILED.clearL} L, need ${MAILED.need} against the cap boss_camera_max_zoom_out, the ring fitting only under a strip of ${MAILED.fitsUnderL} L or less`, () => {
    const f = figures(makeCore(MAILED.window), MAILED.window, LORD_BAR);
    expect((f.share * PER_CENT).toFixed(digits(MAILED.blockPct))).toBe(MAILED.blockPct);
    expect(((f.base.hudTop / f.base.h) * PER_CENT).toFixed(digits(MAILED.blockPct))).toBe(MAILED.blockPct);
    expect(f.clear.toFixed(digits(MAILED.clearL))).toBe(MAILED.clearL);
    expect(f.need.toFixed(digits(MAILED.need))).toBe(MAILED.need);
    expect(f.cap).toBe(settingNumber('boss_camera_max_zoom_out'));
    expect(f.need).toBeGreaterThan(f.cap);
    expect(f.zoom).toBe(f.cap);
    // The deepest strip under which the outer ring fits top to bottom at the cap: the window's height less the ring's at the cap.
    expect((f.base.h - f.outer / f.cap).toFixed(digits(MAILED.fitsUnderL))).toBe(MAILED.fitsUnderL);
    expect(f.base.hudTop).toBeGreaterThan(f.base.h - f.outer / f.cap);
  });
});

for (const name of WINDOWS) {
  for (const byPlay of ALL ? [false, true] : [false]) {
    const what = byPlay ? 'THE WHOLE RIDE BY PLAY' : 'the short ride (the lord called; no ride by play)';
    describe(`${name}, ${what}`, () => {
      const key = `${name}/${byPlay}`;
      beforeAll(() => {
        const r = ride(name, byPlay);
        rides.set(key, r);
        const heads = `LORD RIDE ${name}, ${byPlay ? 'by play' : 'short'}:`;
        console.log(`${heads} ${r.level}, ${r.steps} steps, ${r.hands} presses on overlays, end: ${r.end}; strip at the start ${r.startBase.hudTop} L, at the lock ${r.lockBase.hudTop} L, told at tick ${r.toldAt}${byPlay ? `, the fight before his off hand at tick ${r.offHandAt}` : ''}; warning tick ${r.warningAt}, lock tick ${r.lockAt}, zoom at the lock ${r.lockZoom}, zooms after it ${[...r.zooms].length === 1 ? [...r.zooms][0] : `${Math.min(...r.zooms)} to ${Math.max(...r.zooms)}`}`);
        console.log(`${heads} turns ${r.turns.map((t) => `${t.stage}/${t.phase}@${t.tick}`).join(' ')}`);
        for (const band of Object.keys(r.bands) as Band[]) console.log(`${heads} ${band}: ${line(r.bands[band])}`);
        console.log(`${heads} astride, no part in the HUD-safe rectangle: ${line(r.astrideOutOfSafe)}; a part in it: ${line(r.astrideInSafe)}`);
        for (const [phase, t] of r.underByPhase) console.log(`${heads} under the block in phase ${phase}: ${line(t)}`);
        console.log(`${heads} steps off the boss's bar ${r.offBar}; faults ${r.faults.length === 0 ? 'none' : r.faults.join(' | ')}`);
      }, byPlay ? WHOLE_RIDE_MS : FILE_MS);
      const rode = (): Rode => rides.get(key)!;

      it('clause (1), from the game: at the tick the lord\'s ring locks the rules hold the view the app\'s windowView gives under his block, and the zoom is the one the camera\'s own fit gives for it', () => {
        const r = rode();
        const f = figures(makeCore(name), name, LORD_BAR);
        expect(r.lockAt).toBeGreaterThan(0);
        expect({ w: r.lockBase.w, h: r.lockBase.h, hudTop: r.lockBase.hudTop }).toEqual(f.base);
        expect(r.lockZoom).toBe(f.zoom);
        expect([...r.zooms]).toEqual([f.zoom]);
      });

      it('clause (2), beyond: at every step where no part of the lord is in the window his marker is laid, inside the HUD-safe rectangle', () => {
        const t = rode().bands.beyond;
        // Not empty where his outer ring does not fit the window side to side at the camera's cap (the upright phone): there the
        // clause is asked of steps the ride has, and is no clause of nothing (floor reader 3's line on the row O1415).
        if (!figures(makeCore(name), name, LORD_BAR).fitsX) expect(t.steps).toBeGreaterThan(0);
        expect({ drawn: t.drawn, safe: t.safe }).toEqual({ drawn: t.steps, safe: t.steps });
      });

      it('clause (2), under the block: at every step where he is in the window and no part of him is in the HUD-clear rectangle his marker is laid, inside the HUD-safe rectangle', () => {
        const t = rode().bands.under;
        expect({ drawn: t.drawn, safe: t.safe }).toEqual({ drawn: t.steps, safe: t.steps });
      });

      it('clause (2), clear view: at no step where every part of him is in the HUD-clear rectangle is a marker laid', () => {
        const t = rode().bands.clear;
        expect(t.steps).toBeGreaterThan(0);
        expect(t.drawn).toBe(0);
      });

      it('clause (2), no case of it is empty where the ring does not fit: he is left out of clear view on this ride, and through his fight the screen is the boss\'s bar', () => {
        const r = rode();
        const f = figures(makeCore(name), name, LORD_BAR);
        if (!(f.fitsX && f.fitsY)) expect(r.bands.beyond.steps + r.bands.under.steps).toBeGreaterThan(0);
        expect(r.offBar).toBe(0);
        expect(r.faults).toEqual([]);
      });

      it.runIf(upright(name))('clause (2), THE UPRIGHT PHONE\'S PHASE I (the probe\'s ticks 1202 and 1473 of LORD 39): his body in the band above the strip\'s foot, behind the clock and the block, in the window: the marker is laid at the top border at every such step, and there are such steps', () => {
        const t = rode().underByPhase.get(1) ?? tally();
        expect(t.steps).toBeGreaterThan(0);
        expect({ drawn: t.drawn, safe: t.safe }).toEqual({ drawn: t.steps, safe: t.steps });
        expect([...t.sides]).toEqual(['top']);
      });

      // The order's letter of 2:40 AM MT asked a marker for "any part" of him out of clear view; R118 lays none while a part of him is inside the HUD-safe rectangle, and stands (the lead, Dec 5, 2026, 4:14 AM MT).
      it('clause (2), astride, as R118 has it: a marker at every such step where no part of him is inside the HUD-safe rectangle, and at none where a part is', () => {
        const r = rode();
        expect({ drawn: r.astrideOutOfSafe.drawn, safe: r.astrideOutOfSafe.safe }).toEqual({ drawn: r.astrideOutOfSafe.steps, safe: r.astrideOutOfSafe.steps });
        expect(r.astrideInSafe.steps).toBeGreaterThan(0);
        expect(r.astrideInSafe.drawn).toBe(0);
      });

      it.runIf(byPlay)('the strips, by play: the level begins under the strip of its first bar, the lord\'s is told by the app after the fight before his is off hand and the camera\'s way back (boss_camera_ease_s) is over, before his warning, and stands to the end', () => {
        stripsHeld(rode(), name, START_BAR);
      });

      it.runIf(byPlay)('clause (3), by play: the lord writes warning, fight, then for each gate a break of lord_phase_break_s at the gate\'s health into the next phase, and at the last phase\'s end a dying of lord_death_s at no health, then dead; the level is cleared', () => {
        stepsHeld(rode());
      });
    });
  }
}

/** The strips' telling on a whole ride by play in a window; `startBar` is the kind of bar told at the level's start. */
function stripsHeld(r: Rode, name: string, startBar: Parameters<typeof windowView>[4]): void {
  // A run's start is handed the app's windowView as it is (src/app/core.ts); an input `view` whole thousandths of L.
  const made = makeCore(name);
  expect(r.startBase.hudTop).toBe(windowView(windowOf(name), made.layout(), made.data, made.store.textSizePct(), startBar).hudTop);
  expect(r.offHandAt).toBeGreaterThan(0);
  expect(r.toldAt - r.offHandAt).toBeGreaterThan(ticksOf(settingNumber('boss_camera_ease_s')));
  expect(r.toldAt - r.offHandAt).toBeLessThanOrEqual(ticksOf(settingNumber('boss_camera_ease_s')) + HALF);
  expect(r.toldAt).toBeLessThan(r.warningAt);
}

/** Clause (3) on a whole ride by play: the lord's steps in their order, each as long as its setting, and the level clear. */
function stepsHeld(r: Rode): void {
  const phases = settingNumber('lord_phases');
  const want: string[] = ['warning/1', 'fight/1'];
  for (let p = 2; p <= phases; p++) want.push(`break/${p}`, `fight/${p}`);
  want.push(`dying/${phases}`, `dead/${phases}`);
  expect(r.turns.map((t) => `${t.stage}/${t.phase}`)).toEqual(want);
  const at = (stage: string, phase: number): Turn => r.turns.find((t) => t.stage === stage && t.phase === phase)!;
  expect(at('fight', 1).tick - at('warning', 1).tick).toBe(ticksOf(settingNumber('lord_entry_warning_s')));
  for (let p = 2; p <= phases; p++) {
    expect(at('fight', p).tick - at('break', p).tick).toBe(ticksOf(settingNumber('lord_phase_break_s')));
    expect(at('break', p).hp).toBe(gateHealth(at('break', p).maxHp, p - 1, phases));
  }
  expect(at('dead', phases).tick - at('dying', phases).tick).toBe(ticksOf(settingNumber('lord_death_s')));
  expect(at('dying', phases).hp).toBe(0);
  expect(r.end).toBe('clear');
}

/**
 * Clause (1) from the game and clause (2), held on a short ride of each window: the tests of one describe.
 * `rode` gives a window's ride, `figs` the figures of the window as that ride's core has them.
 */
function heldOnShortRides(rode: (name: string) => Rode, figs: (name: string) => Figures, level: LevelId): void {
  it.each(WINDOWS)('%s, clause (1), from the game: at the tick the lord\'s ring locks the rules hold the view the app\'s windowView gives under his block, and the zoom is the one the camera\'s own fit gives for it', (name) => {
    const r = rode(name);
    const f = figs(name);
    expect(r.level).toBe(level);
    expect(r.lockAt).toBeGreaterThan(0);
    expect({ w: r.lockBase.w, h: r.lockBase.h, hudTop: r.lockBase.hudTop }).toEqual(f.base);
    expect(r.lockZoom).toBe(f.zoom);
    expect([...r.zooms]).toEqual([f.zoom]);
  });

  it.each(WINDOWS)('%s, clause (2), beyond: at every step where no part of the lord is in the window his marker is laid, inside the HUD-safe rectangle', (name) => {
    const t = rode(name).bands.beyond;
    expect({ drawn: t.drawn, safe: t.safe }).toEqual({ drawn: t.steps, safe: t.steps });
  });

  it.each(WINDOWS)('%s, clause (2), under the block: at every step where he is in the window and no part of him is in the HUD-clear rectangle his marker is laid, inside the HUD-safe rectangle', (name) => {
    const t = rode(name).bands.under;
    expect({ drawn: t.drawn, safe: t.safe }).toEqual({ drawn: t.steps, safe: t.steps });
  });

  it.each(WINDOWS)('%s, clause (2), clear view: at no step where every part of him is in the HUD-clear rectangle is a marker laid, and there are such steps', (name) => {
    const t = rode(name).bands.clear;
    expect(t.steps).toBeGreaterThan(0);
    expect(t.drawn).toBe(0);
  });

  it.each(WINDOWS)('%s, clause (2), astride, as R118 has it: a marker at every such step where no part of him is inside the HUD-safe rectangle, and at none where a part is', (name) => {
    const r = rode(name);
    expect({ drawn: r.astrideOutOfSafe.drawn, safe: r.astrideOutOfSafe.safe }).toEqual({ drawn: r.astrideOutOfSafe.steps, safe: r.astrideOutOfSafe.steps });
    expect(r.astrideInSafe.drawn).toBe(0);
  });

  it.each(WINDOWS)('%s, clause (2): through his fight the screen is the boss\'s bar, and no step broke a held clause', (name) => {
    const r = rode(name);
    expect(r.offBar).toBe(0);
    expect(r.faults).toEqual([]);
  });

  // Asked of the judged windows together: where LORD_RIDE_WINDOWS narrows them it is not asked (MEASURED Dec 13,
  // 2026: with the iPad alone a later land's short ride lacks the steps the other windows give, and it was red).
  it.runIf(WINDOWS.length === JUDGED.length)('clause (2) is a clause of something here: in one window at least he stood out of clear view with no part of him in the HUD-safe rectangle, and in one astride with a part in it', () => {
    const all = WINDOWS.map(rode);
    expect(all.reduce((sum, r) => sum + r.bands.beyond.steps + r.bands.under.steps + r.astrideOutOfSafe.steps, 0)).toBeGreaterThan(0);
    expect(all.reduce((sum, r) => sum + r.astrideInSafe.steps, 0)).toBeGreaterThan(0);
  });
}

/** The print of a short ride, one line a window. */
function tell(heads: string, r: Rode): void {
  console.log(`${heads} fight ${r.at} of ${r.fights}, ${r.steps} steps, end: ${r.end}; lock tick ${r.lockAt}, strip at the lock ${r.lockBase.hudTop} L, zoom at the lock ${r.lockZoom}; the lord's way ${r.way.toFixed(HALF)} L; beyond: ${line(r.bands.beyond)}; under: ${line(r.bands.under)}; clear: ${line(r.bands.clear)}; astride, no part in the HUD-safe rectangle: ${line(r.astrideOutOfSafe)}; a part in it: ${line(r.astrideInSafe)}; steps off the boss's bar ${r.offBar}; faults ${r.faults.length === 0 ? 'none' : r.faults.join(' | ')}`);
}

/** The lords' levels after the first, in the data's order. */
const LATER = lordLevels(core0).slice(1);

for (const of of LATER) {
  describe(`${of.level}, a later land's lord: the short ride (the lord called; no ride by play) in each window`, () => {
    const rodeIn = new Map<string, Rode>();
    beforeAll(() => {
      for (const name of WINDOWS) {
        const r = ride(name, false, of);
        rodeIn.set(name, r);
        tell(`LORD RIDE ${of.level} ${name}, short:`, r);
      }
    }, FILE_MS);
    heldOnShortRides((name) => rodeIn.get(name)!, (name) => figures(makeCore(name), name, LORD_BAR), of.level);
  });
}

/** The later lands' lords ridden whole by play: those LORD_RIDE_LANDS names, in the data's order. */
const WHOLE = LATER.filter((of) => LANDS_NAMED.includes(EVERY_LAND) || LANDS_NAMED.includes(of.level));

describe.runIf(LANDS_NAMED.length > 0)('LORD_RIDE_LANDS, the switch of the later lands\' whole rides', () => {
  it('every name of it is `all` or the level of a later land\'s lord, as the data writes it', () => {
    const known = [EVERY_LAND, ...LATER.map((of) => String(of.level))];
    expect(LANDS_NAMED.filter((name) => !known.includes(name))).toEqual([]);
  });
});

for (const of of WHOLE) {
  /** The kind of bar told at this level's start (src/ui/hud-top.ts barMemoAtStart: the first fight's). */
  const startBar = barKindAhead(core0.data.level(of.level).fights, null, []);
  for (const name of WINDOWS) {
    describe(`${of.level}, a later land's lord, ${name}: THE WHOLE RIDE BY PLAY`, () => {
      let r: Rode;
      beforeAll(() => {
        r = ride(name, true, of);
        const heads = `LORD RIDE ${of.level} ${name}, by play:`;
        tell(heads, r);
        console.log(`${heads} ${r.hands} presses on overlays; told at tick ${r.toldAt}, the fight before his off hand at tick ${r.offHandAt}; turns ${r.turns.map((t) => `${t.stage}/${t.phase}@${t.tick}`).join(' ')}; the fits of his ring as it stood ${[...r.fits].length}, from ${Math.min(...r.fits)} to ${Math.max(...r.fits)}, the zooms ${[...r.zooms].length}; faults ${r.faults.length === 0 ? 'none' : r.faults.join(' | ')}`);
      }, WHOLE_RIDE_MS);

      // PICK, resting on the lead's ruling pr291 (4) of Dec 13, 2026, 5:01 AM MT ("AS BUILT STANDS, a working
      // pick, logged: the camera fits the ring as it stands"): the plan's card of the ring that comes in
      // (game-plan/ENEMIES-lords.md, F3, l.406 to l.411) is silent on the camera, so through the fight every
      // zoom is held between the fits of the ring as it stood, and to the one zoom of the lock only where the
      // ring never changed. To undo: where the plan gives the camera its line for such a ring, hold `r.zooms`
      // to that line in this clause and take this mark out.
      it('clause (1), from the game: at the tick the lord\'s ring locks the rules hold the view the app\'s windowView gives under his block, and the zoom is the one the camera\'s own fit gives for it; through his fight every zoom lies between the fits of his ring as it stood, and is that one zoom where his ring never changed', () => {
        const f = figures(makeCore(name), name, LORD_BAR);
        expect(r.level).toBe(of.level);
        expect(r.lockAt).toBeGreaterThan(0);
        expect({ w: r.lockBase.w, h: r.lockBase.h, hudTop: r.lockBase.hudTop }).toEqual(f.base);
        expect(r.lockZoom).toBe(f.zoom);
        const fits = [...r.fits];
        expect(fits).toContain(f.zoom);
        expect([...r.zooms].filter((zoom) => zoom < Math.min(...fits) || zoom > Math.max(...fits))).toEqual([]);
        if (fits.length === 1) expect([...r.zooms]).toEqual([f.zoom]);
      });

      it('clause (2), beyond and under the block: at every step where no part of the lord is in the HUD-clear rectangle his marker is laid, inside the HUD-safe rectangle', () => {
        for (const t of [r.bands.beyond, r.bands.under]) expect({ drawn: t.drawn, safe: t.safe }).toEqual({ drawn: t.steps, safe: t.steps });
      });

      it('clause (2), clear view: at no step where every part of him is in the HUD-clear rectangle is a marker laid', () => {
        expect(r.bands.clear.drawn).toBe(0);
      });

      it('clause (2), astride, as R118 has it: a marker at every such step where no part of him is inside the HUD-safe rectangle, and at none where a part is', () => {
        expect({ drawn: r.astrideOutOfSafe.drawn, safe: r.astrideOutOfSafe.safe }).toEqual({ drawn: r.astrideOutOfSafe.steps, safe: r.astrideOutOfSafe.steps });
        expect(r.astrideInSafe.drawn).toBe(0);
      });

      it('clause (2): through his fight the screen is the boss\'s bar, no step broke a held clause, and where his ring does not fit he was left out of clear view', () => {
        const f = figures(makeCore(name), name, LORD_BAR);
        if (!(f.fitsX && f.fitsY)) expect(r.bands.beyond.steps + r.bands.under.steps).toBeGreaterThan(0);
        expect(r.offBar).toBe(0);
        expect(r.faults).toEqual([]);
      });

      it('the strips, by play: the level begins under the strip of its first bar, and the lord\'s is told by the app after the fight before his is off hand and the camera\'s way back is over, before his warning', () => {
        stripsHeld(r, name, startBar);
      });

      it('clause (3), by play: warning, fight, a break at each gate\'s health into the next phase, a dying at no health, then dead, each as long as its setting; the level is clear', () => {
        stepsHeld(r);
      });
    });
  }
}

/** The Text sizes after the first, as the settings write them (per cent). */
const LARGER = textScales().slice(1).map(pctOf);

for (const pct of LARGER) {
  describe(`${lord.level} at the Text size ${pct}: the short ride (the lord called; no ride by play) in each window`, () => {
    const rodeIn = new Map<string, Rode>();
    beforeAll(() => {
      for (const name of WINDOWS) {
        const r = ride(name, false, lord, pct);
        rodeIn.set(name, r);
        tell(`LORD RIDE ${lord.level} ${name}, short, Text size ${pct}:`, r);
      }
    }, FILE_MS);
    heldOnShortRides((name) => rodeIn.get(name)!, (name) => figures(coreAt(name, pct), name, LORD_BAR), lord.level);

    it.each(WINDOWS)('%s: the Text size the ride was asked at stands in the store of a core made so', (name) => {
      expect(coreAt(name, pct).store.textSizePct()).toBe(pct);
    });
  });
}
