// The stampede's speed and where it starts, and the bodies of a ring event (the manager's rulings 4 and 5 of
// Dec 2, 2026, 10:43 PM MT).
// The stampede (game-plan/BALANCE-feel.md l.114, the row Event Stampede: the Sprint, the tell, and for each
// window the tell and then the HUD-clear half of its short axis at the Sprint; l.398, the spawn rule): "One
// test, on the four windows, the knight still at the HUD-clear centre and the lane along the window's short
// axis: the head row stands where he stood no sooner than that window's time in l.114 ... and later only by
// what the spawn margin, the body's radius and the top strip add at 4.40 L/s."
// The ring (game-plan/BALANCE.md l.340: "Nothing spawns inside the screen except event landings"): "One test
// on the four windows, the rider off the view's centre by his rest place and his lead: no body of a ring
// lands inside the view."
// The windows and their top HUD shares are the plan's table of BALANCE-feel.md l.55; the times are the cells
// of the row of l.114; every other number is a setting.
import { describe, expect, it, vi } from 'vitest';
import { attackSpeed, attackSpeedLS, planTable, proseNumber, settingNumber, settings } from '../../../src/data/index';
import { ZOOM_NONE, fieldZoomChoices, viewOf } from '../../../src/sim/contract/index';
import type { Enemy, Hazard, State, Vec } from '../../../src/sim/contract/index';
import { laneEntry } from '../../../src/sim/director/index';
import { makeBed } from './driver';
import type { Bed } from './driver';

/**
 * The time limit of one test of this file that names none of its own, in the machine's milliseconds (the
 * lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 240,000 for a test that rides the real loop, at least
 * 60,000 for one that reads a pack ...; none stands on vitest's own 5,000").
 * PICK (no line of the plan): the least the rule names for a ride: the lanes are ridden on the director's bed at every view of the data's choices. A limit of the clock only: no rule of the game reads it and no expect
 * is moved.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const PER_CENT = 100;
const ROW = attackSpeed('Event Stampede');
const SPRINT = attackSpeedLS('Event Stampede');
const MARGIN = settingNumber('spawn_ring_margin_L');

interface Window { name: string; device: string; aspect: number; share: number }
/** The four windows of the plan (BALANCE-feel.md l.55): the reference size and the top HUD share. */
function windows(): Window[] {
  const shapes = planTable('BALANCE-feel').tables.find((t) => t.header.includes('Top HUD share'))!;
  return shapes.rows.map((row) => {
    const cell = row[0]!;
    const size = /`(\d+)x(\d+)`/.exec(cell)!;
    const name = cell.slice(0, cell.indexOf('(')).trim();
    return {
      name,
      device: name.replace(/\s+\d[\d.:]*$/, ''),
      aspect: Number(size[1]) / Number(size[2]),
      share: parseFloat(row[shapes.header.indexOf('Top HUD share')]!) / PER_CENT,
    };
  });
}
const WINDOWS = windows();

/** The cell of the row of l.114 for a window: its heading (the HUD-clear half of the short axis in L) and its time in seconds. */
function cellOf(w: Window): { halfL: number; timeS: number } {
  const key = Object.keys(ROW.cells).find((k) => k.startsWith(w.device))!;
  return { halfL: parseFloat(/\(([\d.]+) L\)/.exec(key)![1]!), timeS: parseFloat(ROW.cells[key]!) };
}

interface Own { next: Record<string, number>; pending: { kind: string; angle: number; x: number; y: number; at: number }[] }
const ownOf = (state: State): Own => state.director.own as unknown as Own;
const eventBodies = (state: State): Enemy[] => state.enemies.filter((e) => e.form === 'event' && !e.gone);
/** The event's bodies as they were laid: each at the place it was spawned on (they run on from the same tick). */
function laid(bed: Bed): Enemy[] {
  return eventBodies(bed.state).map((e) => {
    const at = bed.events.find((x) => x.type === 'enemySpawned' && x.id === e.id);
    if (!at || at.type !== 'enemySpawned') throw new Error('an event body that was never spawned');
    return { ...e, pos: { ...at.pos } };
  });
}

/** A bed on a window, one step in, on which only the event `kind` is due, now. `zoom`: the zoom its field starts at; the data's setting when not given. */
function bedOn(w: Window, kind: 'stampede' | 'ring', zoom?: number): Bed {
  const bed = makeBed({ start: { view: viewOf(w.aspect, undefined, w.share), ...(zoom === undefined ? {} : { fieldZoomStart: zoom }) } });
  bed.steps(1);
  const own = ownOf(bed.state);
  // No other event before the level's end; this one on the next tick.
  const never = bed.sim.data.level(bed.state.meta.start.level).lengthS;
  for (const k of Object.keys(own.next)) own.next[k] = never + never;
  own.next[kind] = bed.state.clock.wave / bed.sim.data.stepHz;
  return bed;
}

/** Step until the event's warning starts; the tick it started on. */
function toWarning(bed: Bed): number {
  const limit = bed.sim.data.stepHz;
  for (let i = 0; i < limit && !bed.events.some((e) => e.type === 'eventStarted'); i++) bed.steps(1);
  expect(bed.events.some((e) => e.type === 'eventStarted')).toBe(true);
  return bed.state.clock.tick;
}

/** How far a point lies outside the view's rectangle, straight (0 inside it). */
function outside(state: State, p: Vec): number {
  const dx = Math.max(Math.abs(p.x - state.view.x) - state.view.w / 2, 0);
  const dy = Math.max(Math.abs(p.y - state.view.y) - state.view.h / 2, 0);
  return Math.sqrt(dx * dx + dy * dy);
}
/** How far past the view's edge a body's nearest side lies (under 0: some of it is in the view). */
function past(state: State, e: Enemy): number {
  return Math.max(Math.abs(e.pos.x - state.view.x) - state.view.w / 2, Math.abs(e.pos.y - state.view.y) - state.view.h / 2) - e.radius;
}

describe('the stampede: at the Sprint, from just off the screen where its lane enters it', () => {
  it('the row of l.114 is the data the rules read: the tell is ev_stampede_warn_s and the lane stampede_lane_wide_L', () => {
    expect(ROW.tell_s).toBe(settingNumber('ev_stampede_warn_s'));
    expect(ROW.inBrackets?.value).toBe(proseNumber('stampede_lane_wide_L'));
    expect(WINDOWS.length).toBe(Object.keys(ROW.cells).filter((k) => / L\)$/.test(k)).length);
  });

  // The lane along the window's short axis, from each of its two ends. The heading of a lane that comes in by
  // the top is down the screen, the greater y.
  // The lane starts just off the screen, so the test is one about the view (the lead's rule of Dec 5, 2026,
  // 7:55 PM MT, (i): "A test that is about the view reads the start from the data and reckons its figures
  // from it; no figure of a view of 1 typed"): it is ridden at every row of `field_zoom_start_choices`, the
  // view of 1 first, and the row of l.114, which the plan reckons at a view of 1 ("a centred full-speed
  // scenario", l.107), is taken by the view's own zoom: the half axis times the zoom, and the row's time
  // with its way at the Sprint (the time less the tell) times the zoom. At a view of 1 they are the row's.
  const ZOOMS = [...fieldZoomChoices(makeBed().sim.data)].sort((a, b) => b - a);
  it('the views the lane is ridden at are the data\'s rows, the view of 1 among them', () => {
    expect(ZOOMS[0]).toBe(ZOOM_NONE);
    expect(ZOOMS.length).toBeGreaterThan(1);
  });
  const cases = ZOOMS.flatMap((zoom) => WINDOWS.flatMap((w) => {
    const upright = w.aspect < 1;
    return [
      { w, zoom, from: upright ? 'left' : 'top', angle: upright ? 0 : Math.PI / 2 },
      { w, zoom, from: upright ? 'right' : 'bottom', angle: upright ? Math.PI : -Math.PI / 2 },
    ];
  }));

  it.each(cases.map((c) => ({ ...c, name: c.w.name })))('$name at a view of $zoom, the lane from the $from: the head row stands where he stood no sooner than the row\'s time, later only by the margin, the radius and the top strip', ({ w, zoom, from, angle }) => {
    const bed = bedOn(w, 'stampede', zoom);
    const state = bed.state;
    const view = state.view;
    expect(view.zoom).toBe(zoom);
    const hz = bed.sim.data.stepHz;
    const strip = view.base.hudTop * view.zoom;
    // The knight still at the HUD-clear centre (BALANCE-feel.md l.107: "rider at HUD-clear centre, zero camera lead").
    state.rider.pos = { x: view.x, y: view.y + strip / 2 };
    const stood = { ...state.rider.pos };
    const warned = toWarning(bed);
    // The lane's heading is drawn; the test lays it along the short axis (the mark keeps the drawn one: this
    // test reads the bodies only).
    const pending = ownOf(state).pending[0]!;
    expect(pending.kind).toBe('stampede');
    expect({ x: pending.x, y: pending.y }).toEqual(stood);
    pending.angle = angle;
    const dir = { x: Math.round(Math.cos(angle)), y: Math.round(Math.sin(angle)) };
    const along = (e: Enemy): number => (e.pos.x - stood.x) * dir.x + (e.pos.y - stood.y) * dir.y;

    // The tell's end: the bodies land on the tick the warning ends, and none sooner.
    const tell = bed.sim.ctx.ticks(ROW.tell_s);
    bed.steps(tell - 1);
    expect(eventBodies(state).length).toBe(0);
    bed.steps(1);
    expect(state.clock.tick).toBe(warned + tell);
    const landed = laid(bed);
    expect(landed.length).toBeGreaterThan(0);
    const r = landed[0]!.radius;
    // The spawn rule (l.398): the whole of every body is spawn_ring_margin_L past the edge or more, and the
    // head row is just that far: it stands just off the screen, on the side the lane comes in by.
    for (const e of landed) expect(past(state, e)).toBeGreaterThanOrEqual(MARGIN - 1 / hz / hz);
    const head = Math.max(...landed.map(along));
    const headRow = landed.filter((e) => head - along(e) < r);
    for (const e of headRow) expect(past(state, e)).toBeCloseTo(MARGIN);
    const edge = from === 'left' || from === 'right' ? view.w / 2 : from === 'top' ? (view.h - strip) / 2 + strip : (view.h - strip) / 2;
    expect(0 - head).toBeCloseTo(edge + MARGIN + r);
    // The rows behind it stand a body apart.
    const rows = [...new Set(landed.map((e) => Math.round((head - along(e)) / (2 * r))))].sort((a, b) => a - b);
    expect(rows).toEqual(rows.map((_, i) => i));

    // It crosses at the Sprint: the head row's way over one second, once it runs.
    bed.steps(1);
    const before = Math.max(...eventBodies(state).map(along));
    let tick = state.clock.tick;
    let reached = -1;
    const limit = bed.sim.ctx.ticks(ROW.tell_s) * WINDOWS.length;
    for (let i = 0; i < limit && reached < 0; i++) {
      bed.steps(1);
      if (Math.max(...eventBodies(state).map(along)) >= 0) reached = state.clock.tick;
    }
    expect(reached).toBeGreaterThan(0);
    tick = reached - tick;
    expect((Math.max(...eventBodies(state).map(along)) - before) / (tick / hz)).toBeCloseTo(SPRINT);

    // The row's time for this window, from the warning's start: no sooner.
    const cell = cellOf(w);
    const clearHalf = from === 'left' || from === 'right' ? view.w / 2 : (view.h - strip) / 2;
    // The window of the test is the window of the row: its HUD-clear half axis is the heading's, as the plan rounds it.
    expect(Math.abs(clearHalf - cell.halfL * zoom)).toBeLessThan(1 / PER_CENT);
    const seconds = (reached - warned) / hz;
    // The row's time at this view: the row's own at a view of 1, to the letter; closer, the tell and the
    // row's way at the Sprint taken by the zoom.
    const rowTime = zoom === ZOOM_NONE ? cell.timeS : ROW.tell_s + (cell.timeS - ROW.tell_s) * zoom;
    expect(seconds).toBeGreaterThanOrEqual(rowTime - (zoom === ZOOM_NONE ? 0 : 1 / PER_CENT));
    if (w === WINDOWS[0]) console.log(`STAMPEDE at a view of ${zoom}, ${w.name}, from the ${from}: the head row where the knight stood ${seconds.toFixed(3)} s after the warning's start; the row of l.114 at a view of 1 says ${cell.timeS} s, the tell ${ROW.tell_s} s`);
    // And later only by what the spawn margin, the body's radius and the top strip (for a lane from the top)
    // add at the Sprint: to the whole tick it arrives in. (It runs from the tick it lands on.)
    const added = (MARGIN + r + (from === 'top' ? strip : 0)) / SPRINT;
    const exact = ROW.tell_s + clearHalf / SPRINT + added - 1 / hz;
    expect(seconds).toBeLessThan(exact + 1 / hz + 1 / hz / hz);
    expect(seconds).toBeGreaterThanOrEqual(exact - 1 / hz / hz);
  });

  it('what slows a body slows it as before: a stampede body at half its pace crosses at half the Sprint', () => {
    const w = WINDOWS[0]!;
    const bed = bedOn(w, 'stampede');
    const hz = bed.sim.data.stepHz;
    toWarning(bed);
    bed.steps(bed.sim.ctx.ticks(ROW.tell_s) + 1);
    const [slowed, free] = eventBodies(bed.state);
    slowed!.slowMult = 1 / 2;
    const from = [{ ...slowed!.pos }, { ...free!.pos }];
    bed.steps(hz);
    const went = [slowed!, free!].map((e, i) => Math.sqrt((e.pos.x - from[i]!.x) * (e.pos.x - from[i]!.x) + (e.pos.y - from[i]!.y) * (e.pos.y - from[i]!.y)));
    expect(went[1]).toBeCloseTo(SPRINT);
    expect(went[0]).toBeCloseTo(SPRINT / 2);
    // The Sprint of the speed classes (BALANCE.md l.86) is the row's speed.
    expect(settingNumber('speed_sprint') * settingNumber('knight_ride_speed_L_s')).toBeCloseTo(SPRINT);
  });

  it('a lane that no longer crosses the view at the tell\'s end stays where it was marked: the head row starts where the lane entered the view of the warning\'s start', () => {
    const w = WINDOWS[0]!;
    const bed = bedOn(w, 'stampede');
    const state = bed.state;
    const view = state.view;
    const warned = toWarning(bed);
    const pending = ownOf(state).pending[0]!;
    const mark = state.hazards.find((h) => h.shape.kind === 'capsule')!;
    const shape = { ...mark.shape };
    const at = { x: view.x, y: view.y, w: view.w, h: view.h };
    const dir = { x: Math.cos(pending.angle), y: Math.sin(pending.angle) };
    // The rider rides off across the lane and the view goes with him: twice the view's own size to the side
    // of the lane, so that no part of the lane is in it.
    const far = (view.w + view.h) * 2;
    bed.steps(1);
    view.x += 0 - dir.y * far;
    view.y += dir.x * far;
    state.rider.pos = { x: view.x, y: view.y };
    bed.steps(bed.sim.ctx.ticks(ROW.tell_s) - 1);
    expect(state.clock.tick).toBe(warned + bed.sim.ctx.ticks(ROW.tell_s));
    const landed = laid(bed);
    expect(landed.length).toBeGreaterThan(0);
    const r = landed[0]!.radius;
    // The lane is where it was marked.
    expect(shape).toEqual(mark.shape);
    const off = (e: Enemy): number => Math.abs((e.pos.x - pending.x) * (0 - dir.y) + (e.pos.y - pending.y) * dir.x);
    for (const e of landed) expect(off(e) + e.radius).toBeLessThanOrEqual(proseNumber('stampede_lane_wide_L') / 2 + 1 / PER_CENT / PER_CENT);
    // The head row stands just off the view as it stood at the warning's start, and no body is in the view of now.
    const old = { ...state, view: { ...view, ...at } } as State;
    const along = (e: Enemy): number => (e.pos.x - pending.x) * dir.x + (e.pos.y - pending.y) * dir.y;
    const head = Math.max(...landed.map(along));
    const nearest = Math.min(...landed.filter((e) => head - along(e) < r).map((e) => past(old, e)));
    expect(nearest).toBeCloseTo(MARGIN);
    for (const e of landed) expect(past(old, e)).toBeGreaterThanOrEqual(MARGIN - 1 / PER_CENT / PER_CENT);
    for (const e of landed) expect(outside(state, e.pos)).toBeGreaterThan(view.w);
  });

  it('laneEntry: the last place along a lane before a body of the row would come nearer the view than asked; none for a lane that passes the view by', () => {
    const view = { x: 0, y: 0, w: WINDOWS[0]!.aspect, h: 1 };
    const out = view.h / 2;
    const p = { x: view.w / 4, y: 0 - view.h / 4 };
    // Straight in from the left: the grown view's left side.
    expect(laneEntry(view, p, { x: 1, y: 0 }, [0], out)).toBeCloseTo(0 - view.w / 2 - out - p.x);
    // Down the screen from the top.
    expect(laneEntry(view, p, { x: 0, y: 1 }, [0], out)).toBeCloseTo(0 - view.h / 2 - out - p.y);
    // A row of two across a slanted lane: the row stops for the body that would be in first.
    const s = Math.SQRT1_2;
    const slant = { x: s, y: s };
    const sides = [0 - out, out];
    const t = laneEntry(view, p, slant, sides, out)!;
    const each = sides.map((side) => ({ x: p.x - slant.y * side + slant.x * t, y: p.y + slant.x * side + slant.y * t }));
    const gaps = each.map((q) => Math.max(Math.abs(q.x - view.x) - view.w / 2, Math.abs(q.y - view.y) - view.h / 2));
    expect(Math.min(...gaps)).toBeCloseTo(out);
    for (const g of gaps) expect(g).toBeGreaterThanOrEqual(out - 1 / PER_CENT / PER_CENT);
    // A lane level with the top side and above the grown view: it never enters.
    expect(laneEntry(view, { x: 0, y: 0 - view.h - out }, { x: 1, y: 0 }, [0], out)).toBeNull();
    // A slanted lane far to the side.
    expect(laneEntry(view, { x: (view.w + view.h + out) * 2, y: 0 }, slant, sides, out)).toBeNull();
  });
});

describe('the ring event: no body lands inside the view, wherever the rider stands in it', () => {
  const lead = settingNumber('camera_lead_max_L');
  const s = Math.SQRT1_2;
  // The camera leads the rider by up to camera_lead_max_L the way he rides: each way of the compass, and none.
  const leads: { way: string; x: number; y: number }[] = [
    { way: 'no lead', x: 0, y: 0 },
    { way: 'right', x: 1, y: 0 }, { way: 'down and right', x: s, y: s }, { way: 'down', x: 0, y: 1 }, { way: 'down and left', x: 0 - s, y: s },
    { way: 'left', x: 0 - 1, y: 0 }, { way: 'up and left', x: 0 - s, y: 0 - s }, { way: 'up', x: 0, y: 0 - 1 }, { way: 'up and right', x: s, y: 0 - s },
  ];

  it.each(WINDOWS.flatMap((w) => leads.map((l) => ({ w, l, name: w.name, way: l.way }))))('$name, the camera\'s lead $way', ({ w, l }) => {
    const bed = bedOn(w, 'ring');
    const state = bed.state;
    const view = state.view;
    // His rest place in the window (BALANCE-feel.md l.172) and the camera's lead ahead of him (l.173).
    const restY = settingNumber(w.aspect < 1 ? 'camera_rest_y_portrait' : 'camera_rest_y_landscape');
    state.rider.pos = {
      x: view.x + (settingNumber('camera_rest_x') - 1 / 2) * view.w - l.x * lead,
      y: view.y + (restY - 1 / 2) * view.h - l.y * lead,
    };
    const rider = { ...state.rider.pos };
    const warned = toWarning(bed);
    const tell = bed.sim.ctx.ticks(settingNumber('ev_ring_warn_s'));
    bed.steps(tell - 1);
    expect(eventBodies(state).length).toBe(0);
    const mark = state.hazards.find((h: Hazard) => h.shape.kind === 'ring')!;
    const gapDir = mark.own['gapDir'] as number;
    // Contract 3 (H10): the gap stands on the hazard itself too, for the scene.
    expect([mark.gapDir, mark.gapL]).toEqual([gapDir, settingNumber('ev_ring_gap_L')]);
    const gapL = mark.own['gapL'] as number;
    const landR = mark.own['landR'] as number;
    bed.steps(1);
    expect(state.clock.tick).toBe(warned + tell);
    const landed = laid(bed);
    const size = settings.ev_ring_size.value as { from: number; to: number };
    expect(landed.length).toBeGreaterThanOrEqual(Math.min(size.from, state.meta.capRow.event));
    // No body lands inside the view: no part of any body, and the whole of each spawn_ring_margin_L outside it.
    for (const e of landed) {
      expect(outside(state, e.pos)).toBeGreaterThan(e.radius);
      expect(outside(state, e.pos)).toBeGreaterThanOrEqual(e.radius + MARGIN - 1 / PER_CENT / PER_CENT);
    }
    // A circle round the rider, at the radius the mark names.
    for (const e of landed) expect(Math.sqrt((e.pos.x - rider.x) * (e.pos.x - rider.x) + (e.pos.y - rider.y) * (e.pos.y - rider.y))).toBeCloseTo(landR);
    // The gap's angle is taken from that same radius: ev_ring_gap_L wide there, and the bodies even over the rest.
    expect(gapL).toBe(settingNumber('ev_ring_gap_L'));
    const gap = gapL / landR;
    const turn = 2 * Math.PI;
    const fromGap = landed.map((e) => {
      const a = Math.atan2(e.pos.y - rider.y, e.pos.x - rider.x) - gapDir;
      return a - Math.floor(a / turn) * turn;
    }).sort((a, b) => a - b);
    const step = (turn - gap) / landed.length;
    fromGap.forEach((a, i) => expect(a).toBeCloseTo(gap / 2 + step * (i + 1 / 2)));
  });
});
