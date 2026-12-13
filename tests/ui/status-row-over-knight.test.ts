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
// stands under the row. The row of work/OWED.md that waits on the lead's ruling for the upright phone is O2148;
// the keeper's row of this file's find in the other three windows is O3808 (his word of 2:20 PM MT). This file's
// EXPECTED FAIL is that fault in all four windows. Its cure's owner is the ruling's to say.
import './fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { planTable, proseNumber, settingNumber } from '../../src/data/index';
import type { SettingName } from '../../src/data/index';
import { levelId, makeFixture, STEER_GRID, ticksOf, viewOf } from '../../src/sim/contract/index';
import type { BossFight, Fixture } from '../../src/sim/contract/index';
import { field } from '../../src/sim/field/index';
import { WALLED_COURTYARD } from '../../src/sim/field/maps';
import { ringSpot } from '../../src/sim/boss/index';
import { ringFit, rider } from '../../src/sim/rider/index';
import { named } from '../../src/ui/bind';
import { BAR_KINDS, bossBarFile, hudTopShare, stripBottomPx } from '../../src/ui/hud-top';
import type { BarKind } from '../../src/ui/hud-top';
import { chipPx, layRow, ROW_KINDS } from '../../src/ui/status-row';
import { BAR } from '../../src/ui/status-row-bar';
import { layoutWindow, pinnedRect, textScales } from '../../src/ui/window-rule';
import type { Pin, WindowLayout } from '../../src/ui/window-rule';
import showcase from '../../config/showcase.json';
import { SEED, WINDOW_NAMES, windowOf } from '../app/helpers';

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
      const f = makeFixture({ seed: SEED, start: { level: levelId({ land: 1, level: levelOf(WALLED_COURTYARD) }), view: viewOf(win.width / win.height, undefined, hudTopShare(lay, scale * PCT, kind)) }, modules: { rider, field } });
      const bounds = f.state.field.bounds;
      if (bounds === undefined || bounds === null) throw new Error('the walled map told no walls');
      const knight = { x: fromLeft - HALF, y: fromTop - HALF };
      const spot = ringSpot([], knight, r, settingNumber('way_out_clear_L'), settingNumber('boss_arena_slide_keep_inside_L'), { bounds, bandL: BAND, bodyR: BODY });
      const fight = fightAt(f, knight, spot, r);
      const held = ringFit(f.ctx.data, f.state.view.base, r).held;
      for (const share of SHARES) {
        // The highest place of the floor at this way across: the ring's wall or the map's, whichever is lower.
        const x = Math.max(BODY - HALF, fight.ring!.x + share * reach);
        const off = x - fight.ring!.x;
        const y = Math.max(BODY - HALF, fight.ring!.y - Math.sqrt(Math.max(0, reach * reach - off * off)));
        const rested = put(f, x, y);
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

  it.fails('EXPECTED FAIL O3808 and O2148 (the ruling of the lead is owed, and it says who owns the cure): SCREENS-run.md l.993, of the bar of a boss, "Never covers the knight": at no place of the floor of a ring does his picture stand under the row', () => {
    expect(measured().filter((s) => s.under > 0)).toEqual([]);
  }, RIDES_MS);
});
