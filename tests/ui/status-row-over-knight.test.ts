// WHAT STANDS UNDER THE ROW OF STATUS MARKS UNDER A BOSS'S BAR: THE KNIGHT'S PICTURE AT THE TOP OF A RING'S FLOOR
// (the keeper's row O2136; the lead's ruling of Dec 8, 2026, 4:00 PM MT, his thing 95: "what can lie under or over
// the row of status marks now that it hangs under the strip (the knight at a top wall, foes, edge markers, a lords
// pill, a runners line, the twins second bar)"; his sh3br of Dec 13, 2026, 1:51 PM MT: "the rest of row O2136,
// reads and single tests only, your sheets finds of Dec 9 against the working copy of today").
// The plan, game-plan/SCREENS-run.md l.993, of the boss's bar: "What it must never cover: Never covers the knight,
// lord silhouette or body change, arena floor, any danger mark".
// HOW IT IS MEASURED, with no browser: the real rider and the real field on the walled map, in each of the four
// windows of config/showcase.json with the top strip of each kind of bar as src/ui/hud-top.ts tells the camera.
// The knight stands at a place when the warning ends, from the map's corner to its middle; the ring locks where
// the boss's own rule puts it for that place (ringSpot of src/sim/boss/index.ts, kit/addenda/007); he is then
// stood at the highest place of the ring's floor at each way across it, and the camera is left to come to rest.
// Then the place of his picture's top in the window (the plan's setting rider_picture_reach_up_L above his place,
// his body's breadth across: the least his picture is) against the room of five of the row as
// src/ui/status-row.ts lays it under the bar of the kind's file. No number of the game is typed: every one is
// read by its name. It is measured at the first Text size; the last clause holds that the strip's foot and the
// row's room are the same at every Text size, so that measure is every size's.
// WHAT IT FOUND (Dec 13, 2026, MEASURED by this file): where the ring locks near the map's LEFT wall the camera
// holds at that wall, the ring stands left of the window's middle, and at the top of its floor the knight's head
// stands under the row. The row of work/OWED.md of the upright phone is O2148; the keeper's row of this file's
// find in the other three windows is O3808 (his word of 2:20 PM MT).
// THE RULING (the lead's sh3bs of Dec 13, 2026, 2:31 PM MT, for the four windows): "the row keeps its place; where
// a mark lies on the knights picture the knight is drawn whole over it, by his own outline, and the rest of the
// mark is drawn as before. Not moved, not thinned, no box cut round him"; his sh3bt of 2:38 PM MT: "the knights
// pictures a second time over the mark, and not the mark cut by his form". So the row stands where it stood (the
// measure's clauses hold that he does stand under it), and the last clauses read THE ORDER OF DRAWING at the
// deepest stand of each window: the row's binder names a depth after its last mark; the scene, told the boxes of
// the row's marks, hands a node that holds his own pictures a second time, as its picture laid them, cut to
// those boxes; the page seats that node at that depth and tells the boxes before each drawing.
// The cure's files are asked by their names where the head before the cure does not hold them, so that this
// file is read by the compiler on that head too and is red there by its last clauses alone.
import './fit/limit-loop';
import { readFileSync } from 'node:fs';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import type { Container, Texture } from 'pixi.js';
import { planTable, proseNumber, settingNumber } from '../../src/data/index';
import type { SettingName } from '../../src/data/index';
import { buildData, levelId, makeFixture, STEER_GRID, ticksOf, viewOf } from '../../src/sim/contract/index';
import type { BossFight, Fixture, LevelId, ShownStatus } from '../../src/sim/contract/index';
import { field } from '../../src/sim/field/index';
import { WALLED_COURTYARD } from '../../src/sim/field/maps';
import { ringSpot } from '../../src/sim/boss/index';
import { ringFit, rider } from '../../src/sim/rider/index';
import type { WorldPainter } from '../../src/contracts/world';
import { isKnight } from '../../src/scenes/level/kinds';
import { named } from '../../src/ui/bind';
import { bind } from '../../src/ui/binders/boss_bar';
import { compose } from '../../src/ui/compose';
import { freshRunUi, runScreen } from '../../src/ui/flow';
import { BAR_KINDS, barKindOf, bossBarFile, hudTopShare, stripBottomPx } from '../../src/ui/hud-top';
import type { BarKind } from '../../src/ui/hud-top';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { chipPx, layRow, ROOM_NAME, ROW_KINDS } from '../../src/ui/status-row';
import { BAR } from '../../src/ui/status-row-bar';
import { layoutWindow, pinnedRect, textScales } from '../../src/ui/window-rule';
import type { Family, Pin, WindowLayout } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { ANY, register, unregister } from '../../src/world/index';
import showcase from '../../config/showcase.json';
import { SEED, WINDOW_NAMES, windowOf } from '../app/helpers';
import { layout, runState, stand } from './binders/boss_helpers';

/** The windows of the showcase (its list carries a note beside them). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const PCT = 100; // per cent: a unit
const TWO = 2; // a half
/** The limit of a clause, in ms: the first to ask rides the rider's step to rest at every place. */
const RIDES_MS = 600_000;
const BODY = settingNumber('rider_body_radius_L');
const UP = settingNumber('rider_picture_reach_up_L');
const BAND = proseNumber('boss_arena_band_L');
const HALF = settingNumber('courtyard_size_L') / TWO;
const WARNING = ticksOf(settingNumber('boss_warning_s'));
const EASE = ticksOf(settingNumber('boss_camera_ease_s'));
/** The most ticks the camera is given to come to rest on a place; a ride ends sooner where the window stands still. */
const REST = EASE * PCT;
/** The window stands still: it moved less than this share of a L in a tick. */
const STILL = Number.EPSILON * HALF * HALF;
/** The ring of each kind of bar, by its setting's name (game-plan/BALANCE-feel.md l.132: the rings and their band). */
const RING_OF: Record<BarKind, SettingName> = {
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

interface Box { x: number; y: number; w: number; h: number }
/** The row of all five under the bar of a kind's file (its marks and their room), in the window's pixels, and the strip's foot over it. */
function roomOf(lay: WindowLayout, textPct: number, kind: BarKind): { room: Box; marks: readonly Box[]; strip: number } {
  const file = bossBarFile(lay, textPct, kind);
  const bar = named(file.elements, BAR)!;
  const [x, y, width, height] = bar.box as [number, number, number, number];
  const strip = stripBottomPx(file, lay, ['row', 'boss']);
  const row = layRow(pinnedRect(lay, { x, y, width, height }, bar.pin as Pin).x, strip, chipPx(lay), ROW_KINDS);
  return { room: row.room, marks: row.marks, strip };
}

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
    fight: 0, last: false, card: 'test-card', enemyId: -1, stage: 'warning', warningUntil: f.state.clock.tick + WARNING,
    ring: { x: spot.x, y: spot.y, r, locked: false }, open: false, openUntil: 0, own: {},
  };
  f.state.boss = fight;
  for (let i = 0; i < WARNING; i++) step(f);
  fight.ring!.locked = true;
  fight.stage = 'fight';
  return fight;
}

/** One stand: the window, the kind, where he stood at the lock, and how deep his picture stands under the row's foot (0: clear). */
interface Stood {
  window: string; kind: BarKind;
  /** He stood at the lock in the map's middle, far from every wall. */
  middle: boolean;
  /** The window holds this ring at its cap (kit/addenda/019). */
  held: boolean;
  /** How far he stood from the left wall and from the top wall at the lock, in L. */
  fromLeft: number; fromTop: number;
  share: number; rested: boolean; across: boolean; under: number;
  /** Of the five marks' places from the left, the first that lies over his picture; 0 where none does. */
  place: number;
  /** The row's own height under the strip, in the window's pixels. */
  row: number;
}

/** A fight on the walled map in a window under a kind of bar: he stood so far from the left and the top wall at the lock. */
function bed(name: string, kind: BarKind, fromLeft: number, fromTop: number): { f: Fixture; fight: BossFight } {
  const win = windowOf(name);
  const lay = layoutWindow(win);
  const r = settingNumber(RING_OF[kind]);
  const f = makeFixture({ seed: SEED, start: { level: levelId({ land: 1, level: levelOf(WALLED_COURTYARD) }), view: viewOf(win.width / win.height, undefined, hudTopShare(lay, textScales()[0]! * PCT, kind)) }, modules: { rider, field } });
  const bounds = f.state.field.bounds;
  if (bounds === undefined || bounds === null) throw new Error('the walled map told no walls');
  const knight = { x: fromLeft - HALF, y: fromTop - HALF };
  const spot = ringSpot([], knight, r, settingNumber('way_out_clear_L'), settingNumber('boss_arena_slide_keep_inside_L'), { bounds, bandL: BAND, bodyR: BODY });
  return { f, fight: fightAt(f, knight, spot, r) };
}
/** He is stood at the highest place of the floor at a way across it (the ring's wall or the map's, whichever is lower); tells whether the window came to rest. */
function stoodAt(f: Fixture, fight: BossFight, reach: number, share: number): boolean {
  const x = Math.max(BODY - HALF, fight.ring!.x + share * reach);
  const off = x - fight.ring!.x;
  const y = Math.max(BODY - HALF, fight.ring!.y - Math.sqrt(Math.max(0, reach * reach - off * off)));
  return put(f, x, y);
}

/** The whole measure: every window, every kind of bar, every place at the lock, every way across the floor. */
function measure(): Stood[] {
  const all: Stood[] = [];
  const scale = textScales()[0]!;
  for (const name of WINDOWS) for (const kind of BAR_KINDS) {
    const win = windowOf(name);
    const lay = layoutWindow(win);
    const { room, marks, strip } = roomOf(lay, scale * PCT, kind);
    const r = settingNumber(RING_OF[kind]);
    const reach = r - BODY;
    // From the top wall: at it, the ring's whole reach from it (the ring lies whole inside), the map's middle.
    for (const fromTop of [BODY, r + BAND, HALF]) for (const near of NEAR) {
      const fromLeft = BODY + near * (HALF - BODY);
      const { f, fight } = bed(name, kind, fromLeft, fromTop);
      const held = ringFit(f.ctx.data, f.state.view.base, r).held;
      for (const share of SHARES) {
        const rested = stoodAt(f, fight, reach, share);
        const v = f.state.view;
        const perL = lay.widthPx / v.w;
        const at = (f.state.rider.pos.x - (v.x - v.w / TWO)) * perL;
        const top = (f.state.rider.pos.y - UP - (v.y - v.h / TWO)) * (lay.heightPx / v.h);
        const across = at + BODY * perL > room.x && at - BODY * perL < room.x + room.w;
        const place = marks.findIndex((m) => at + BODY * perL > m.x && at - BODY * perL < m.x + m.w && m.y + m.h > top) + 1;
        all.push({ window: name, kind, middle: fromTop === HALF && near === 1, held, fromLeft, fromTop, share, rested, across, under: across ? Math.max(0, room.y + room.h - top) : 0, place, row: room.y + room.h - strip });
      }
    }
  }
  return all;
}
let made: Stood[] | undefined;
const measured = (): Stood[] => (made ??= measure());
const deepest = (list: readonly Stood[]): Stood | undefined => list.reduce<Stood | undefined>((a, b) => (a === undefined || b.under > a.under ? b : a), undefined);
/** The worst stand of a window: of those where a mark's place lies over his picture, the deepest under the row's foot. */
const worstOf = (name: string): Stood | undefined => deepest(measured().filter((s) => s.window === name && s.place > 0));


// THE CURE'S PARTS, asked by their names (the head before the cure holds none of them).
/** The scene's door and node of the knight's second picture (src/contracts/level-scene.ts, `setRiderOver`, `riderOver`). */
interface Over { setRiderOver?(boxes: readonly Box[] | null): void; readonly riderOver?: Container }
/** The row's and the page's half (src/ui/status-row-over.ts). */
interface OverFile {
  OVER_NAME: string;
  OVER_DEPTH: string;
  overBoxes(elements: readonly LayoutElement[], lay: WindowLayout): Box[];
  tellRiderOver(scene: Over, laid: { laid: { elements: readonly LayoutElement[] }; family: Family } | null, lay: WindowLayout): void;
}
const OVER_FILE = '../../src/ui/status-row-over';
const overFile = async (): Promise<OverFile> => (await import(/* @vite-ignore */ OVER_FILE)) as OverFile;
/** The page's file, and its three words read in it: the node seated, the boxes told, the scene drawn. */
const PAGE = '../../src/app/game.ts';
const SEATS = 'painter.guest(OVER_DEPTH, scene.riderOver)';
const TELLS = 'tellRiderOver(scene, laidNow, core.layout())';
const DRAWS = 'scene.draw(state, alpha)';

/** The scene's view and the engine, loaded once the browser's name stands (the engine reads it where it is loaded). */
type ViewModule = typeof import('../../src/scenes/level/view');
type Pixi = typeof import('pixi.js');
let viewModule: ViewModule;
let pixi: Pixi;
beforeAll(async () => {
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  pixi = await import('pixi.js');
  viewModule = await import('../../src/scenes/level/view');
}, RIDES_MS);
const painted: string[] = [];
function paint(kind: 'rider', painter: WorldPainter): void {
  unregister(kind, ANY, ANY);
  register(kind, ANY, ANY, painter);
  painted.push(kind);
}
afterEach(() => {
  for (const kind of painted.splice(0)) unregister(kind as 'rider', ANY, ANY);
  viewModule.setFrameSource(null);
});
/** The test's own frame of the knight and its sheet's sides in pixels; its tint; a pixel; a box's four sides. No number of the game. */
const FRAME = 'status-row-over-knight/knight';
const SHEET = { w: 64, h: 64 };
const WHITE = 0xffffff;
const ONE_PX = 1;
const SIDES = ['x', 'y', 'w', 'h'] as const;

/** The pictures of a frame that show under a node, in the order drawn. */
type Picture = Container & { texture: Texture; tint: number; flat?: boolean };
function picturesOf(root: Container, texture: Texture): Picture[] {
  const out: Picture[] = [];
  const walk = (node: Container): void => {
    for (const child of node.children) {
      if (!child.visible) continue;
      if ((child as Picture).texture === texture) out.push(child as Picture);
      walk(child);
    }
  };
  walk(root);
  return out;
}
/** Where a picture stands in the window and how it is drawn. */
function placeOf(pic: Picture): Record<string, number | boolean | string | undefined> {
  const b = pic.getBounds();
  return { left: b.minX, top: b.minY, right: b.maxX, foot: b.maxY, turn: pic.rotation, tint: pic.tint, strength: pic.alpha, flat: pic.flat, blend: String(pic.blendMode) };
}

const data = buildData();
/** The first fight of the data of each kind of bar: its level and its place in the level. */
const fightOfKind = ((): Record<BarKind, { id: LevelId; at: number }> => {
  const out: Partial<Record<BarKind, { id: LevelId; at: number }>> = {};
  for (const land of data.tables.levels) for (const row of land.levels) {
    const id = levelId({ land: land.number, level: row.level });
    data.level(id).fights.forEach((fight, at) => { out[barKindOf(fight)] ??= { id, at }; });
  }
  return out as Record<BarKind, { id: LevelId; at: number }>;
})();
/** The bar of a kind as the page lays it for a window's family, bound by the bar's own binder for a standing boss whose body shows these marks. */
function boundRow(kind: BarKind, lay: WindowLayout, shown: readonly ShownStatus[]): { file: LayoutFile; elements: LayoutElement[] } {
  const { id, at } = fightOfKind[kind];
  const state = runState(id);
  stand(state, at, 1, 1).shown = [...shown];
  const now = runScreen(state, freshRunUi());
  const file = layout(now.id, now.moment!, lay.family);
  const elements = structuredClone(file.elements);
  bind(elements, { screen: now.id, state, ui: freshRunUi(), file });
  return { file, elements };
}

describe('the knight\'s picture and the row of status marks under a boss\'s bar, at the top of a locked ring\'s floor', () => {
  it('the measure stands on real ground: every stand comes to rest, and in every window and kind he stands across the row\'s room', () => {
    const all = measured();
    expect(all.filter((s) => !s.rested)).toEqual([]);
    for (const name of WINDOWS) for (const kind of BAR_KINDS) {
      const mine = all.filter((s) => s.window === name && s.kind === kind);
      expect(mine.filter((s) => s.across).length, `${name} ${kind}`).toBeGreaterThan(0);
      expect(mine.filter((s) => s.middle).length, `${name} ${kind}`).toBe(SHARES.length);
    }
    if (process.env['G3_TABLE'] !== undefined) {
      const line = (s: Stood | undefined): string => (s === undefined ? 'none' : `${s.under.toFixed(1)} of the row's ${s.row.toFixed(1)} px (at the lock ${s.fromLeft.toFixed(2)} L from the left wall, ${s.fromTop.toFixed(2)} L from the top; share ${s.share})`);
      console.log(['THE KNIGHT UNDER THE ROW, MEASURED', ...WINDOWS.flatMap((name) => BAR_KINDS.map((kind) => {
        const mine = all.filter((s) => s.window === name && s.kind === kind);
        const first = (list: readonly Stood[]): string => String(list.filter((s) => s.place > 0).map((s) => s.place).sort()[0] ?? 'none');
        return `${name} ${kind}${mine[0]!.held ? ' (held)' : ''}: stands ${mine.length}, across the room ${mine.filter((s) => s.across).length}, under the row ${mine.filter((s) => s.under > 0).length}, the first place of five over him ${first(mine)}; deepest ${line(deepest(mine))}; far from the top wall ${line(deepest(mine.filter((s) => s.fromTop === HALF)))}; in the map's middle ${line(deepest(mine.filter((s) => s.middle)))}, the first place over him there ${first(mine.filter((s) => s.middle))}`;
      }))].join('\n'));
    }
  }, RIDES_MS);

  it('far from every wall, in a ring the window does not hold at its cap, his picture is clear of the row', () => {
    const far = measured().filter((s) => s.middle && !s.held);
    expect(far.length).toBeGreaterThan(0);
    expect(far.filter((s) => s.under > 0)).toEqual([]);
  }, RIDES_MS);

  it('the strip\'s foot and the row\'s room of five are the same at every Text size, in every window and kind: the measure of the first is that of all', () => {
    const [first, ...others] = textScales();
    expect(others.length).toBeGreaterThan(0);
    for (const name of WINDOWS) for (const kind of BAR_KINDS) {
      const lay = layoutWindow(windowOf(name));
      for (const scale of others) expect(roomOf(lay, scale * PCT, kind), `${name} ${kind} ${scale}`).toEqual(roomOf(lay, first! * PCT, kind));
    }
  }, RIDES_MS);

  it('SCREENS-run.md l.993, of the bar of a boss, "Never covers the knight"; the ruling: "the row keeps its place": in each of the four windows there is a place of a ring\'s floor where his picture stands under a mark of the row', () => {
    for (const name of WINDOWS) {
      const worst = worstOf(name);
      expect(worst, name).toBeDefined();
      expect(worst!.under, name).toBeGreaterThan(0);
    }
  }, RIDES_MS);

  it('the order of drawing, the row\'s half: the bar\'s binder lays after the last mark of a row that shows one ONE element that draws nothing and names a depth, and composed that depth begins after everything the screen lays; a row that shows no mark has none; the boxes told are the marks\' own', async () => {
    let file: OverFile | undefined;
    for (const kind of BAR_KINDS) for (const name of WINDOWS) {
      const lay = layoutWindow(windowOf(name));
      const shown = boundRow(kind, lay, [...ROW_KINDS]);
      const seat = shown.elements[shown.elements.length - 1]!;
      expect(seat.depth, `${name} ${kind}: the row's last element names a depth`).toBeDefined();
      const over = (file ??= await overFile());
      expect({ name: seat.name, depth: seat.depth }, `${name} ${kind}`).toEqual({ name: over.OVER_NAME, depth: over.OVER_DEPTH });
      expect(Object.keys(seat).sort(), `${name} ${kind}`).toEqual(['box', 'depth', 'name', 'pin']);
      expect(shown.elements.filter((el) => el.depth === over.OVER_DEPTH).length, `${name} ${kind}`).toBe(1);
      const composed = compose({ ...shown.file, elements: shown.elements }, lay, { overScene: true, words, nameOf: (id) => id, deviceScale: windowOf(name).deviceScale });
      const depth = composed.depths?.find((d) => d.name === over.OVER_DEPTH);
      expect(depth, `${name} ${kind}`).toBeDefined();
      expect(composed.items.length, `${name} ${kind}`).toBeGreaterThan(0);
      expect(depth!.at, `${name} ${kind}`).toBe(composed.items.length);
      // The boxes told: first one a mark, each where the measure's row has it; then what else the row draws (a meter, a pip), inside the room.
      const { marks, room } = roomOf(lay, textScales()[0]! * PCT, kind);
      const boxes = over.overBoxes(shown.elements, lay);
      expect(boxes.length, `${name} ${kind}`).toBeGreaterThanOrEqual(marks.length);
      marks.forEach((m, i) => { for (const side of SIDES) expect(Math.abs(boxes[i]![side] - m[side]), `${name} ${kind} mark ${i} ${side}`).toBeLessThan(ONE_PX); });
      for (const b of boxes.slice(marks.length)) {
        expect(b.x > room.x - ONE_PX && b.y > room.y - ONE_PX && b.x + b.w < room.x + room.w + ONE_PX && b.y + b.h < room.y + room.h + ONE_PX, `${name} ${kind}: inside the room`).toBe(true);
      }
      // No mark: the room alone, no depth, no box.
      const none = boundRow(kind, lay, []);
      expect(none.elements.some((el) => el.name === ROOM_NAME), `${name} ${kind}`).toBe(true);
      expect(none.elements.some((el) => el.depth !== undefined || el.name === over.OVER_NAME), `${name} ${kind}`).toBe(false);
      expect(over.overBoxes(none.elements, lay), `${name} ${kind}`).toEqual([]);
    }
  }, RIDES_MS);

  it.each(WINDOWS)('the order of drawing, the scene\'s half, %s at its deepest stand under a mark: told the boxes of the row\'s marks, the scene hands a node, in no layer of its root, that holds his own pictures a second time as its picture laid them, cut to those boxes; nothing where he stands clear of every mark, where the boxes are taken back, and in a scene never told', async (name) => {
    const texture = new pixi.Texture({ source: new pixi.TextureSource({ width: SHEET.w, height: SHEET.h }) });
    viewModule.setFrameSource((frame) => (frame === FRAME ? texture : null));
    paint('rider', (item, sink) => {
      if (isKnight(item)) sink.picture(FRAME, item.x, item.y, BODY * TWO, UP, 0, WHITE, 1, 1 / TWO, 1);
    });
    {
      const worst = worstOf(name)!;
      const clear = measured().find((s) => s.window === name && s.kind === worst.kind && s.fromLeft === worst.fromLeft && s.fromTop === worst.fromTop && s.place === 0 && s.under === 0);
      expect(clear, `${name}: a place of the same floor clear of the row`).toBeDefined();
      const lay = layoutWindow(windowOf(name));
      const { room, marks } = roomOf(lay, textScales()[0]! * PCT, worst.kind);
      const laid = { laid: { elements: boundRow(worst.kind, lay, [...ROW_KINDS]).elements }, family: lay.family };
      const reach = settingNumber(RING_OF[worst.kind]) - BODY;
      const { f, fight } = bed(name, worst.kind, worst.fromLeft, worst.fromTop);
      const scene = new viewModule.LevelView();
      const door = scene as Over;
      scene.resize(lay.widthPx, lay.heightPx);
      // The case as it was measured, drawn before anything is told: the scene has the node of his second picture.
      stoodAt(f, fight, reach, worst.share);
      scene.tick(f.state, []);
      scene.draw(f.state, 1);
      expect(door.riderOver, `${name}, ${worst.kind}, at the lock ${worst.fromLeft} L from the left wall and ${worst.fromTop} L from the top wall: his picture stands ${worst.under} px under the row's foot and of the row's places from the left the place ${worst.place} lies over it: the scene's node of his second picture`).toBeDefined();
      const over = await overFile();
      const boxes = over.overBoxes(laid.laid.elements, lay);
      const inABox = (point: { x: number; y: number }): boolean => boxes.some((b) => point.x >= b.x && point.x <= b.x + b.w && point.y >= b.y && point.y <= b.y + b.h);
      const drawn = (share: number, tell: boolean): Container | undefined => {
        stoodAt(f, fight, reach, share);
        scene.tick(f.state, []);
        if (tell) over.tellRiderOver(door, laid, lay);
        scene.draw(f.state, 1);
        return door.riderOver;
      };
      // Never told: the node shows nothing.
      expect(drawn(worst.share, false)?.visible ?? false, `${name}: never told`).toBe(false);
      // Told, under a mark: his pictures a second time, as the picture laid them.
      const node = drawn(worst.share, true);
      expect(node, `${name}: the scene hands the node`).toBeDefined();
      expect(node!.visible, `${name}: under a mark`).toBe(true);
      expect(node!.parent, `${name}: in no layer of the scene's root`).toBeNull();
      const first = picturesOf(scene.root, texture);
      const second = picturesOf(node!, texture);
      expect(first.length, `${name}: his pictures of the picture`).toBeGreaterThan(0);
      expect(second.length, `${name}: as many a second time`).toBe(first.length);
      second.forEach((pic, i) => {
        expect(pic, `${name}: a second picture, not the first moved`).not.toBe(first[i]);
        expect(placeOf(pic), `${name}: picture ${i}`).toEqual(placeOf(first[i]!));
      });
      // The measure's own words of it: its top stands so deep over the row's foot, and it lies across a mark.
      const top = Math.min(...second.map((pic) => pic.getBounds().minY));
      expect(Math.abs(room.y + room.h - top - worst.under), `${name}: the depth measured`).toBeLessThan(ONE_PX);
      // Cut to the boxes: the middle of every box told is in the cut; the room's four sides and the gaps between two marks, where no box told lies, are not.
      const cut = node!.mask as Container & { containsPoint(point: { x: number; y: number }): boolean };
      expect(cut, `${name}: the cut`).not.toBeNull();
      expect(boxes.length, `${name}: boxes told`).toBeGreaterThanOrEqual(marks.length);
      for (const b of boxes) expect(cut.containsPoint({ x: b.x + b.w / TWO, y: b.y + b.h / TWO }), `${name}: a box's middle`).toBe(true);
      const sides = [{ x: room.x - ONE_PX, y: room.y + room.h / TWO }, { x: room.x + room.w + ONE_PX, y: room.y + room.h / TWO }, { x: room.x + room.w / TWO, y: room.y + room.h + ONE_PX }, { x: room.x + room.w / TWO, y: room.y - ONE_PX }];
      const gaps = marks.slice(1).map((m, i) => ({ x: (m.x + marks[i]!.x + marks[i]!.w) / TWO, y: room.y + room.h / TWO }));
      const out = [...sides, ...gaps].filter((point) => !inABox(point));
      expect(out.length, `${name}: places outside every box`).toBeGreaterThanOrEqual(sides.length);
      for (const point of out) expect(cut.containsPoint(point), `${name}: outside every box at ${point.x}, ${point.y}`).toBe(false);
      // Clear of every mark on the same floor: nothing; under again: there again; the boxes taken back: nothing, at once.
      expect(drawn(clear!.share, true)!.visible, `${name}: clear of every mark`).toBe(false);
      expect(drawn(worst.share, true)!.visible, `${name}: under a mark again`).toBe(true);
      over.tellRiderOver(door, null, lay);
      expect(node!.visible, `${name}: the boxes taken back`).toBe(false);
      expect(drawn(worst.share, false)!.visible, `${name}: drawn with none told`).toBe(false);
      scene.destroy();
    }
  }, RIDES_MS);

  it('the order of drawing, the page\'s half: the page seats the scene\'s node at the row\'s depth, and tells the boxes of the row before the scene is drawn', async () => {
    const page = readFileSync(new URL(PAGE, import.meta.url), 'utf8');
    expect(page.includes(SEATS), SEATS).toBe(true);
    const tells = page.indexOf(TELLS);
    expect(tells, TELLS).toBeGreaterThan(0);
    expect(page.indexOf(DRAWS, tells), DRAWS).toBeGreaterThan(tells);
    const over = await overFile();
    expect(over.OVER_DEPTH.length).toBeGreaterThan(0);
  }, RIDES_MS);
});
