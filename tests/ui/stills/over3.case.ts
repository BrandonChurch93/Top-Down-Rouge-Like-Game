// THE CASE OF THE LOOK tests/ui/stills/over3.mjs (the keeper's rows O2148 and O3808; the lead's sh3bs of
// Dec 13, 2026, 2:31 PM MT, point 5: "a sheet at true size, before and after, the worst case of each of the
// four windows, the place enlarged beside it"; his sh3bt of 2:38 PM MT, point 1: "one made case of a foe
// before him inside a marks box"). Pure: no page and no painter is read here; the look's page draws it
// (over3.entry.ts).
// THE MEASURE IS THE TEST'S OWN, word for word where it can be (tests/ui/status-row-over-knight.test.ts:
// `bed`, `put`, `fightAt`, `stoodAt`, `measure`, `roomOf`): a fight on the walled map, the ring locked where
// the rules lock it for a knight so far from the left and the top wall, he stood at the highest place of the
// floor at a way across it, the window come to rest. The worst stand of a window is, of those where a mark's
// place lies over his picture, the deepest under the row's foot.
// No number of the game is typed: every one is read by its name from src/data.
import { planTable, proseNumber, settingNumber } from '../../../src/data/index';
import type { SettingName } from '../../../src/data/index';
import { addEnemy, buildData, levelId, makeFixture, STEER_GRID, ticksOf, viewOf } from '../../../src/sim/contract/index';
import type { BossFight, Enemy, Fixture, LevelId, ShownStatus, State } from '../../../src/sim/contract/index';
import { field } from '../../../src/sim/field/index';
import { WALLED_COURTYARD } from '../../../src/sim/field/maps';
import { ringSpot } from '../../../src/sim/boss/index';
import { PHASE_1_BODIES, placeBody } from '../../../src/scenes/level/dev/demo-state';
import { ringFit, rider } from '../../../src/sim/rider/index';
import { named } from '../../../src/ui/bind';
import { bind } from '../../../src/ui/binders/boss_bar';
import { fightsOf } from '../../../src/ui/binders/boss_warning';
import { freshRunUi, runScreen } from '../../../src/ui/flow';
import { BAR_KINDS, barKindOf, bossBarFile, hudTopShare, stripBottomPx } from '../../../src/ui/hud-top';
import type { BarKind } from '../../../src/ui/hud-top';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { chipPx, layRow, ROW_KINDS } from '../../../src/ui/status-row';
import { BAR } from '../../../src/ui/status-row-bar';
import { layoutWindow, pinnedRect, referenceWindow, textScales } from '../../../src/ui/window-rule';
import type { Pin, WindowLayout } from '../../../src/ui/window-rule';
import type { WindowSpec } from '../../../src/core/window';
import showcase from '../../../config/showcase.json';

const windows = showcase.windows as unknown as Record<string, { width: number; height: number } | string>;
/** The windows of the showcase (its list carries a note beside them). */
export const WINDOWS = Object.keys(windows).filter((name) => typeof windows[name] === 'object');
export const windowOf = (name: string): WindowSpec => referenceWindow(name, windows[name] as { width: number; height: number });
export const SEED = showcase.seed;
export const PCT = 100; // per cent: a unit
const TWO = 2; // a half
export const BODY = settingNumber('rider_body_radius_L');
export const UP = settingNumber('rider_picture_reach_up_L');
const BAND = proseNumber('boss_arena_band_L');
const HALF = settingNumber('courtyard_size_L') / TWO;
const WARNING = ticksOf(settingNumber('boss_warning_s'));
const EASE = ticksOf(settingNumber('boss_camera_ease_s'));
/** The most ticks the camera is given to come to rest on a place; a ride ends sooner where the window stands still. */
const REST = EASE * PCT;
/** The window stands still: it moved less than this share of a L in a tick. */
const STILL = Number.EPSILON * HALF * HALF;
/** The ring of each kind of bar, by its setting's name (game-plan/BALANCE-feel.md l.132: the rings and their band). */
export const RING_OF: Record<BarKind, SettingName> = {
  bar: 'boss_arena_radius_L', dread: 'boss_arena_radius_L', twin: 'boss_arena_radius_L',
  runner: 'boss_arena_radius_runner_L', captioned: 'lord_arena_radius_L',
};
/** The places across a floor, as shares of its reach to either side: from one end to the other. */
const STEPS = 32;
const SHARES = Array.from({ length: STEPS + 1 }, (_, i) => (i + i) / STEPS - 1);
/** Where he stands at the lock, as shares of the way from the left wall to the map's middle. */
const NEAR = Array.from({ length: STEPS / TWO + 1 }, (_, i) => (i + i) / STEPS);

/** The plan's level of a map shape (GAME-PLAN-systems.md, How the ten levels differ). */
const levelOf = (shape: string): number => {
  const table = planTable('GAME-PLAN-systems').tables.find((t) => t.header.includes('Map shape'))!;
  return Number(table.rows.find((row) => row[table.header.indexOf('Map shape')] === shape)![table.header.indexOf('Level')]);
};

export interface Box { x: number; y: number; w: number; h: number }
/** The row of all five under the bar of a kind's file (its marks and their room), in the window's pixels, and the strip's foot over it. */
export function roomOf(lay: WindowLayout, textPct: number, kind: BarKind): { room: Box; marks: readonly Box[]; strip: number } {
  const file = bossBarFile(lay, textPct, kind);
  const bar = named(file.elements, BAR)!;
  const [x, y, width, height] = bar.box as [number, number, number, number];
  const strip = stripBottomPx(file, lay, ['row', 'boss']);
  const row = layRow(pinnedRect(lay, { x, y, width, height }, bar.pin as Pin).x, strip, chipPx(lay), ROW_KINDS);
  return { room: row.room, marks: row.marks, strip };
}

/** The level whose ground the field is drawn on: the first land's level of the walled map. */
export const GROUND: LevelId = levelId({ land: 1, level: levelOf(WALLED_COURTYARD) });

/** One step of the rider. */
function step(f: Fixture): void {
  f.state.clock.tick += 1;
  rider.move(f.state, f.ctx);
}
/** He is stood at a place, steering nowhere, and the window comes to rest; tells whether it did. */
function put(f: Fixture, x: number, y: number): boolean {
  f.state.rider.pos = { x, y };
  f.state.rider.prev = { x, y };
  rider.steer(f.state, f.ctx, { type: 'steer', x: 0 * STEER_GRID, y: 0 * STEER_GRID, tick: f.state.run.gateTick });
  for (let i = 0; i < REST; i++) {
    const { x: wasX, y: wasY, zoom: wasZoom } = f.state.view;
    step(f);
    const v = f.state.view;
    if (i > EASE && Math.abs(v.x - wasX) <= STILL && Math.abs(v.y - wasY) <= STILL && Math.abs(v.zoom - wasZoom) <= STILL) return true;
  }
  return false;
}
/** A fight: he stands at `knight` through the warning, and the ring locks at `spot`, as the boss tells it. */
function fightAt(f: Fixture, knight: { x: number; y: number }, spot: { x: number; y: number }, r: number): BossFight {
  put(f, knight.x, knight.y);
  const fight: BossFight = {
    fight: 0, last: false, card: 'look-card', enemyId: -1, stage: 'warning', warningUntil: f.state.clock.tick + WARNING,
    ring: { x: spot.x, y: spot.y, r, locked: false }, open: false, openUntil: 0, own: {},
  };
  f.state.boss = fight;
  for (let i = 0; i < WARNING; i++) step(f);
  fight.ring!.locked = true;
  fight.stage = 'fight';
  return fight;
}

/** One stand: the window, the kind, where he stood at the lock, and how deep his picture stands under the row's foot (0: clear). */
export interface Stood {
  window: string; kind: BarKind;
  /** How far he stood from the left wall and from the top wall at the lock, in L. */
  fromLeft: number; fromTop: number;
  share: number; rested: boolean; under: number;
  /** Of the five marks' places from the left, the first that lies over his picture; 0 where none does. */
  place: number;
}

/** A fight on the walled map in a window under a kind of bar: he stood so far from the left and the top wall at the lock. */
export function bed(name: string, kind: BarKind, fromLeft: number, fromTop: number): { f: Fixture; fight: BossFight } {
  const win = windowOf(name);
  const lay = layoutWindow(win);
  const r = settingNumber(RING_OF[kind]);
  const f = makeFixture({ seed: SEED, start: { level: GROUND, view: viewOf(win.width / win.height, undefined, hudTopShare(lay, textScales()[0]! * PCT, kind)) }, modules: { rider, field } });
  const bounds = f.state.field.bounds;
  if (bounds === undefined || bounds === null) throw new Error('the walled map told no walls');
  const knight = { x: fromLeft - HALF, y: fromTop - HALF };
  const spot = ringSpot([], knight, r, settingNumber('way_out_clear_L'), settingNumber('boss_arena_slide_keep_inside_L'), { bounds, bandL: BAND, bodyR: BODY });
  return { f, fight: fightAt(f, knight, spot, r) };
}
/** He is stood at the highest place of the floor at a way across it (the ring's wall or the map's, whichever is lower); tells whether the window came to rest. */
export function stoodAt(f: Fixture, fight: BossFight, reach: number, share: number): boolean {
  const x = Math.max(BODY - HALF, fight.ring!.x + share * reach);
  const off = x - fight.ring!.x;
  const y = Math.max(BODY - HALF, fight.ring!.y - Math.sqrt(Math.max(0, reach * reach - off * off)));
  return put(f, x, y);
}
/** The reach of a kind's floor: its ring less his body. */
export const reachOf = (kind: BarKind): number => settingNumber(RING_OF[kind]) - BODY;

/** Where his picture stands in the window now: the middle of his body across, the top of his picture and his foot, in the window's pixels, and the pixels to one L. */
export function pictureOf(state: State, lay: WindowLayout): { at: number; top: number; foot: number; perL: number } {
  const v = state.view;
  const perL = lay.widthPx / v.w;
  const down = lay.heightPx / v.h;
  return { at: (state.rider.pos.x - (v.x - v.w / TWO)) * perL, top: (state.rider.pos.y - UP - (v.y - v.h / TWO)) * down, foot: (state.rider.pos.y - (v.y - v.h / TWO)) * down, perL };
}

/** The whole measure of one window: every kind of bar, every place at the lock, every way across the floor. */
export function measure(name: string): Stood[] {
  const all: Stood[] = [];
  const scale = textScales()[0]!;
  for (const kind of BAR_KINDS) {
    const lay = layoutWindow(windowOf(name));
    const { room, marks } = roomOf(lay, scale * PCT, kind);
    const r = settingNumber(RING_OF[kind]);
    const reach = r - BODY;
    // From the top wall: at it, the ring's whole reach from it (the ring lies whole inside), the map's middle.
    for (const fromTop of [BODY, r + BAND, HALF]) for (const near of NEAR) {
      const fromLeft = BODY + near * (HALF - BODY);
      const { f, fight } = bed(name, kind, fromLeft, fromTop);
      if (ringFit(f.ctx.data, f.state.view.base, r).held && fromTop === HALF && near === 1) continue;
      for (const share of SHARES) {
        const rested = stoodAt(f, fight, reach, share);
        const { at, top, perL } = pictureOf(f.state, lay);
        const across = at + BODY * perL > room.x && at - BODY * perL < room.x + room.w;
        const place = marks.findIndex((m) => at + BODY * perL > m.x && at - BODY * perL < m.x + m.w && m.y + m.h > top) + 1;
        all.push({ window: name, kind, fromLeft, fromTop, share, rested, under: across ? Math.max(0, room.y + room.h - top) : 0, place });
      }
    }
  }
  return all;
}
/** The stands of a window where a mark's place lies over his picture, the deepest under the row's foot first (equals in the measure's order). */
export function standsOf(name: string): Stood[] {
  return measure(name).filter((s) => s.place > 0).map((s, i) => ({ s, i })).sort((a, b) => b.s.under - a.s.under || a.i - b.i).map((r) => r.s);
}

/**
 * The bodies of the first land's row the made case may stand before him, in the row's order: those of the
 * owner the row's first body has (no body of a boss's own: its pictures follow a fight's record, and this made
 * field holds none of its fight). Read from the bodies as they are placed, on a field that is never drawn.
 */
export function foeSpecs(name: string, stood: Stood): number[] {
  const { f } = bed(name, stood.kind, stood.fromLeft, stood.fromTop);
  const owners = PHASE_1_BODIES.map((spec) => placeBody(f.state, spec, 0, 0).owner);
  return owners.flatMap((owner, i) => (owner === owners[0] ? [i] : []));
}

/** The worst stand of a window: of those where a mark's place lies over his picture, the deepest under the row's foot (the first of equals). */
export function worstOf(name: string): Stood | undefined {
  return measure(name).filter((s) => s.place > 0).reduce<Stood | undefined>((a, b) => (a === undefined || b.under > a.under ? b : a), undefined);
}

const data = buildData();
/** The first fight of the data of each kind of bar: its level and its place in the level. */
export const fightOfKind = ((): Record<BarKind, { id: LevelId; at: number }> => {
  const out: Partial<Record<BarKind, { id: LevelId; at: number }>> = {};
  for (const land of data.tables.levels) for (const row of land.levels) {
    const id = levelId({ land: land.number, level: row.level });
    data.level(id).fights.forEach((fight, at) => { out[barKindOf(fight)] ??= { id, at }; });
  }
  return out as Record<BarKind, { id: LevelId; at: number }>;
})();

/**
 * THE STATE THE BAR IS BOUND FOR: a run on the level of the data's first fight of the kind, that fight's record
 * put in it as the boss's module would hold it, its body standing at whole health and showing these marks (as
 * tests/ui/binders/boss_helpers.ts `stand` makes it, with the contract's fixture and no page's core). It is NOT
 * the state the field is drawn from (`bed`): the walled map is not that fight's level. Gives the state and the
 * screen and moment the page would lay for it.
 */
export function barState(name: string, kind: BarKind, shown: readonly ShownStatus[]): { state: State; screen: string; moment: string } {
  const win = windowOf(name);
  const { id, at } = fightOfKind[kind];
  const { state } = makeFixture({ seed: SEED, start: { level: id, view: viewOf(win.width / win.height) }, modules: { rider, field } });
  const fight = fightsOf(state)[at]!;
  state.boss = { fight: at, last: fight.last, card: fight.card, enemyId: -1, stage: 'fight', warningUntil: state.clock.tick, ring: null, open: false, openUntil: 0, own: {} };
  const body: Enemy = addEnemy(state, {
    body: fight.card, role: '', hpClass: '', form: 'boss', owner: 'boss',
    pos: { ...state.rider.pos }, prev: { ...state.rider.pos }, vel: { x: 0, y: 0 }, radius: 0, hurtRadius: 0,
    hp: 1, maxHp: 1, spawnTick: state.clock.tick, onScreenTick: state.clock.tick, targetable: true, contact: false, contactClass: 'Graze',
    slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
  });
  body.shown = [...shown];
  state.boss.enemyId = body.id;
  const now = runScreen(state, freshRunUi());
  if (now.moment === undefined || now.moment === null) throw new Error(`the run's screen "${now.id}" names no moment`);
  return { state, screen: now.id, moment: now.moment };
}
/** The carried file of that screen and moment, bound by the bar's own binder for the state: the elements the page would compose. */
export function barBound(file: LayoutFile, screen: string, state: State): LayoutElement[] {
  const elements = structuredClone(file.elements);
  bind(elements, { screen, state, ui: freshRunUi(), file });
  return elements;
}
/** The marks a row shows in this look: all five (src/ui/status-row.ts `ROW_KINDS`). */
export const SHOWN: readonly ShownStatus[] = [...ROW_KINDS];
