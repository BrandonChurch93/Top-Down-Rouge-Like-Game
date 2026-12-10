// HOW MUCH OF AN ELITE'S WARNING CAN BE HIDDEN AT THE STEP IT BEGINS TO HURT (the lead's row for T52, Dec 6,
// 2026, 3:48 AM MT: "A WARNING OF AN ELITE OR A BOSS MUST BE SEEN WHOLE ENOUGH TO BE READ BEFORE IT HURTS, at
// every view the data names. ASKED: (a) MEASURE on main at 0.75, 0.80 and 1.0 in the four windows how much
// of a warning's shape can stand under the strip or outside the window at the step it begins to hurt, worst
// case by the rules (the strip's depth is the window's, hudTop of the view)"). A MEASURE AND NO RULE: nothing
// of the scene is built on it ("No build before my look").
// WHAT THE RULES HOLD ALREADY (game-plan/ENEMIES-behaviours.md l.37; src/sim/enemies/elites/play.ts, inFull;
// tests/sim/enemies/elites/cards-window.test.ts): a named elite's card BEGINS only while every shape of it
// that hurts lies whole in the rectangle shown, under the top strip's lower edge. Nothing holds the window
// still AFTER the tell began: the window is the knight's (the camera's rest place, its lead and its catch-up,
// src/sim/rider/index.ts), and he rides while the tell runs.
// HOW IT IS MEASURED, on the real rules alone:
//  - the window: the whole view the app hands the rules for each of the four judged windows of
//    config/showcase.json (src/ui/hud-top.ts, windowView), at each view asked;
//  - the camera: the real rider's module on a fixture of that window, steered as the case says, tick by tick:
//    where the knight is and where the rectangle shown is, from the tick the tell begins;
//  - the card: the elites' own bed (tests/sim/enemies/elites/bed.ts, the hand's real rules and its PLAYS, each
//    card with the knight where its "When" has him), the knight laid on each of four sides of the elite and
//    nearer or farther than that place by the test's own shares; the card must BEGIN there by the rules;
//  - then the knight and the window move as the camera's fixture moved, the hand's rules run on, and at the
//    first tick a shape of the card that hurts is live the share of its PAINTED area (the shape grown by
//    mark_paint_outset_L, game-plan/BALANCE-feel.md l.189) outside the window or under the strip is counted
//    on a grid of the test's own, with the share of the elite's body beside it.
// THE FOUR WAYS THE KNIGHT RIDES: `stands` (RED CONTROL: the window stands, so by the rule nothing of a bound
// card is hidden), `away` (from rest, straight away from the elite), `turns` (riding toward the elite as the
// tell begins, then straight away: the camera's lead swings from one side to the other), `across` (from
// rest, square to the way between them).
// WHETHER A HIDDEN WARNING BEARS ON HIM is said beside each share: how far the painted shape lies from his
// place at that tick, how many steps it hurts for and how far he rides in a step. A warning he has ridden
// away from is hidden and cannot reach him; one within his ride while it hurts can.
// NOT MEASURED HERE (said plainly): a boss's cards (a ring's camera is another rule, work/CAMERA.md); the
// crowd's elite forms (their guard is the body's box alone, src/sim/enemies/index.ts, underHud); a knight
// faster than his ride (a dash, a boon); the HUD's parts over the field (the tray of slots).
// PICK (the order names a view of 0.80; the data's rows are field_zoom_start_choices and no row of 0.80
// stands there): 0.80 is laid as the order's own figure, by a made data whose start it is; the field's view
// passes through it on every ride that starts closer (src/sim/rider/field-zoom.ts). To undo: ORDERED.
// Without WARNING_SAY the file holds the measure's own bed on one window (the control and the bounds of a
// share); with it, it measures everything and writes out/work/scene/t52/warning-seen.json.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import showcase from '../../../config/showcase.json';
import { settingNumber } from '../../../src/data/index';
import { riderRadius } from '../../../src/scenes/level/kinds';
import { STEER_GRID, ZOOM_NONE, buildData, fieldZoomStart, firstRideStart, makeFixture, viewAtStart, wholeOf } from '../../../src/sim/contract/index';
import type { Fixture, Hazard, HazardShape, SimData, State, ViewSize } from '../../../src/sim/contract/index';
import { eliteHas, eliteNumber } from '../../../src/sim/enemies/elites/index';
import { shapeTouchesRider } from '../../../src/sim/rider/geometry';
import { rider } from '../../../src/sim/rider/index';
import { windowView } from '../../../src/ui/hud-top';
import { layoutWindow, referenceWindow, textScales } from '../../../src/ui/window-rule';
import { NEVER, PLAYS, makeEliteBed, stepWhile } from '../../sim/enemies/elites/bed';
import type { EliteBed, Play } from '../../sim/enemies/elites/bed';
import { storedRide } from './stored-ride';

/** A test of this file rides no loop of the game but many beds: its own limit, in milliseconds. */
const RIDE_MS = 1_200_000;
const SAY = process.env['WARNING_SAY'] !== undefined;
const DATA = buildData();
const PAINT = settingNumber('mark_paint_outset_L');
const PER_CENT = 100;
const TEXT_PCT = textScales()[0]! * PER_CENT;
/** The view the order names beside the data's own (see PICK above): no row of the data. */
const ORDERED = 0.8;
const START = fieldZoomStart(firstRideStart(DATA), DATA);
const VIEWS: readonly number[] = [...new Set([START, ORDERED, ZOOM_NONE])].sort((a, b) => a - b);

interface Win { name: string; size: ViewSize }
const WINDOWS: Win[] = Object.entries(showcase.windows as Record<string, unknown>).flatMap(([name, entry]) => {
  const size = entry as { width?: unknown; height?: unknown };
  if (typeof size.width !== 'number' || typeof size.height !== 'number') return [];
  const win = referenceWindow(name, { width: size.width, height: size.height });
  return [{ name, size: windowView(win, layoutWindow(win), DATA, TEXT_PCT) }];
});

/** The four sides the knight is laid on, as the way from the elite to him (y grows downward). */
const SIDES = [
  { name: 'elite above him (toward the strip)', x: 0, y: 1 },
  { name: 'elite below him', x: 0, y: -1 },
  { name: 'elite left of him', x: 1, y: 0 },
  { name: 'elite right of him', x: -1, y: 0 },
] as const;
type Side = (typeof SIDES)[number];
const WAYS = ['stands', 'away', 'turns', 'across'] as const;
type Way = (typeof WAYS)[number];
/** Counts of the test, none of the game: the shares of the card's own distance the knight is laid at, and the grid a share is counted on. */
const SHARES = [0.5, 0.75, 1, 1.25, 1.5] as const;
const GRID = 40;

/** The made data with another start of the field's view: every other word as made. */
function dataAt(zoom: number): SimData {
  const made = Object.create(DATA) as SimData;
  made.number = (name) => (name === 'field_zoom_start' ? zoom : DATA.number(name));
  return made;
}

/**
 * The real camera about a knight who rides as the case says: from the tick a tell begins (step 0), where he
 * is and where the rectangle shown is, each as the way from where it stood at that tick; and how the
 * rectangle stood about him then. Made longer as it is asked.
 */
class Path {
  private readonly f: Fixture;
  private readonly r0: { x: number; y: number };
  private readonly v0: { x: number; y: number };
  readonly off: { x: number; y: number };
  readonly zoom: number;
  private readonly riderD: { x: number; y: number }[] = [{ x: 0, y: 0 }];
  private readonly viewD: { x: number; y: number }[] = [{ x: 0, y: 0 }];
  private readonly ax: number;
  private readonly ay: number;

  constructor(size: ViewSize, zoom: number, side: Side, way: Way) {
    this.f = makeFixture({ data: dataAt(zoom), start: { view: { ...size } }, modules: { rider } });
    const s = this.f.state;
    if (way === 'turns') {
      // Riding toward the elite (against the way from the elite to him) until the rectangle stands still about him.
      this.steer(-side.x, -side.y);
      let was = { x: Number.NaN, y: Number.NaN };
      // The loop's bound: a second of the rules for every step of a second.
      for (let i = 0; i < DATA.stepHz * DATA.stepHz; i++) {
        this.tick();
        const now = { x: s.view.x - s.rider.pos.x, y: s.view.y - s.rider.pos.y };
        if (now.x === was.x && now.y === was.y) break;
        was = now;
      }
    } else this.tick();
    this.r0 = { ...s.rider.pos };
    this.v0 = { x: s.view.x, y: s.view.y };
    this.off = { x: this.v0.x - this.r0.x, y: this.v0.y - this.r0.y };
    this.zoom = s.view.zoom;
    this.ax = way === 'stands' ? 0 : way === 'across' ? -side.y : side.x;
    this.ay = way === 'stands' ? 0 : way === 'across' ? side.x : side.y;
  }
  private steer(x: number, y: number): void {
    rider.steer(this.f.state, this.f.ctx, { type: 'steer', x: x * STEER_GRID, y: y * STEER_GRID, tick: this.f.state.run.gateTick });
  }
  private tick(): void {
    this.f.state.clock.tick += 1;
    rider.move(this.f.state, this.f.ctx);
  }
  /** The knight's way and the rectangle's way since the tell began, `k` ticks on. */
  at(k: number): { rider: { x: number; y: number }; view: { x: number; y: number }; zoom: number } {
    const s = this.f.state;
    while (this.riderD.length <= k) {
      this.steer(this.ax, this.ay);
      this.tick();
      this.riderD.push({ x: s.rider.pos.x - this.r0.x, y: s.rider.pos.y - this.r0.y });
      this.viewD.push({ x: s.view.x - this.v0.x, y: s.view.y - this.v0.y });
    }
    return { rider: this.riderD[k]!, view: this.viewD[k]!, zoom: s.view.zoom };
  }
}

const eliteOf = (heading: string): string => heading.slice(heading.indexOf(',') + 1).trim();
const harmOf = (bed: EliteBed, heading: string): Hazard[] => bed.hazards().filter((h) => h.card === heading && h.own['harm'] === true);

/**
 * Where the interface is DRAWN over a window, read from the game's own stills by tests/scenes/level/dev/hud-mask.py
 * (the lead's order of Dec 6, 5:45 AM MT: the strip's drawn pieces counted, not its open depth): cells of the
 * window, a row a string, '1' where a piece is drawn. Read only for the written measure; absent, no piece is counted.
 */
interface Mask { cols: number; rows: string[] }
const MASK_FILE = 'out/work/scene/t52/hud-mask.json';
/** Two masks a window: the strip of a wave, and the strip with a giant's bar standing (the script's words). */
type Masks = { wave: Mask; giant: Mask };
const MASKS: Record<string, Masks> = SAY && existsSync(MASK_FILE) ? (JSON.parse(readFileSync(MASK_FILE, 'utf8')) as { windows: Record<string, Masks> }).windows : {};
/** The window of config/showcase.json a cap row's ride is drawn in (the stored rides name the row). */
const WINDOW_OF_ROW: Record<string, string> = { computer: 'wide' };
/** True where a piece of the interface is drawn at the share (fx, fy) of the window from its upper left corner. */
function drawnOver(mask: Mask, fx: number, fy: number): boolean {
  const row = mask.rows[Math.min(mask.rows.length - 1, Math.max(0, Math.floor(fy * mask.rows.length)))]!;
  return row.charAt(Math.min(mask.cols - 1, Math.max(0, Math.floor(fx * mask.cols)))) === '1';
}

/** The share of a painted shape (grown by `grow`) that lies outside the window, under the strip's depth inside it, and inside it under a drawn piece (`piece` in a wave, `pieceBar` with a giant's bar standing; with masks); counted on the grid. */
function hidden(shape: HazardShape, grow: number, v: State['view'], from?: { x: number; y: number }, mask?: Masks): { out: number; strip: number; gap: number; piece: number; pieceBar: number } {
  const s = wholeOf(shape);
  let x0: number; let y0: number; let x1: number; let y1: number;
  if (s.kind === 'circle') { x0 = s.x - s.r; x1 = s.x + s.r; y0 = s.y - s.r; y1 = s.y + s.r; }
  else if (s.kind === 'ring' || s.kind === 'sector') { x0 = s.x - s.rOuter; x1 = s.x + s.rOuter; y0 = s.y - s.rOuter; y1 = s.y + s.rOuter; }
  else if (s.kind === 'capsule') { x0 = Math.min(s.x0, s.x1) - s.r; x1 = Math.max(s.x0, s.x1) + s.r; y0 = Math.min(s.y0, s.y1) - s.r; y1 = Math.max(s.y0, s.y1) + s.r; }
  else { const reach = Math.hypot(s.hx, s.hy) + s.w; x0 = s.x - reach; x1 = s.x + reach; y0 = s.y - reach; y1 = s.y + reach; }
  x0 -= grow; y0 -= grow; x1 += grow; y1 += grow;
  const left = v.x - v.w / 2;
  const right = v.x + v.w / 2;
  const top = v.y - v.h / 2;
  const foot = v.y + v.h / 2;
  const stripFoot = top + v.base.hudTop * v.zoom;
  let all = 0; let out = 0; let strip = 0; let piece = 0; let pieceBar = 0; let gap = Number.POSITIVE_INFINITY;
  for (let i = 0; i < GRID; i++) {
    for (let j = 0; j < GRID; j++) {
      const p = { x: x0 + ((i + 0.5) / GRID) * (x1 - x0), y: y0 + ((j + 0.5) / GRID) * (y1 - y0) };
      if (!shapeTouchesRider(shape, p, p, grow)) continue;
      all++;
      if (from !== undefined) gap = Math.min(gap, Math.hypot(p.x - from.x, p.y - from.y));
      if (p.x < left || p.x > right || p.y < top || p.y > foot) out++;
      else {
        if (p.y < stripFoot) strip++;
        // A drawn piece is counted wherever it stands in the window (a giant's bar reaches under the strip's depth).
        if (mask !== undefined && drawnOver(mask.wave, (p.x - left) / v.w, (p.y - top) / v.h)) piece++;
        if (mask !== undefined && drawnOver(mask.giant, (p.x - left) / v.w, (p.y - top) / v.h)) pieceBar++;
      }
    }
  }
  return all === 0 ? { out: 0, strip: 0, gap, piece: 0, pieceBar: 0 } : { out: out / all, strip: strip / all, gap, piece: piece / all, pieceBar: pieceBar / all };
}

interface Row {
  window: string; view: number; card: string; side: string; way: Way; share: number;
  /** The steps from the tick the card began to the first tick a shape of it hurts. */
  steps: number;
  /** Of the painted warning, at that tick: outside the window, under the strip, both. */
  out: number; strip: number; hid: number;
  /** Of the painted warning: inside the window under a drawn piece of the interface, in a wave and with a giant's bar standing (0 with no mask); the body's likewise. */
  piece: number; pieceBar: number; bodyPiece: number; bodyPieceBar: number;
  /** Of the elite's body, the same. */
  bodyHid: number;
  /** The view's zoom at that tick (the field's view may widen while the tell runs). */
  zoomThen: number;
  /**
   * Whether the warning bears on him at that tick: `gap` the way from his place to the nearest counted point
   * of that painted shape, in L; `lasts` the steps it hurts for; `stride` his way in one step, as he rode it.
   */
  gap: number; lasts: number; stride: number;
}

/** One card on one side at one share of its distance: null where the card does not begin there, or lays no shape that hurts. */
function measure(win: Win, view: number, p: Play, side: Side, way: Way, share: number, path: Path): Row | null {
  const bed = makeEliteBed(eliteOf(p.heading));
  const n = (key: string): number => (eliteHas(p.heading, key) ? eliteNumber(p.heading, key) : 0);
  p.setup?.(bed, n);
  const spot = p.rider(n);
  const d = Math.hypot(spot.x - bed.e.pos.x, spot.y - bed.e.pos.y) * share;
  const r0 = { x: bed.e.pos.x + side.x * d, y: bed.e.pos.y + side.y * d };
  bed.rider(r0.x, r0.y);
  const v = viewAtStart(win.size, path.zoom);
  const v0 = { x: r0.x + path.off.x, y: r0.y + path.off.y };
  v.x = v0.x; v.y = v0.y;
  bed.state.view = v;
  const at = bed.cards.findIndex((c) => c.heading === p.heading);
  const bag = bed.bag();
  bag.cds = bag.cds.map((_, i) => (i === at ? 0 : NEVER));
  bed.step();
  if (bag.card !== at) return null;
  let k = 0;
  const live = (): Hazard[] => harmOf(bed, p.heading).filter((h) => h.phase === 'live');
  stepWhile(bed, () => live().length === 0 && bag.card === at, () => {
    k++;
    const moved = path.at(k);
    bed.rider(r0.x + moved.rider.x, r0.y + moved.rider.y);
    const now = viewAtStart(win.size, moved.zoom);
    now.x = v0.x + moved.view.x; now.y = v0.y + moved.view.y;
    bed.state.view = now;
    bed.step();
  }, `${p.heading}: a shape that hurts, or the card's end`);
  const hurting = live();
  if (hurting.length === 0) return null;
  let worst = { out: 0, strip: 0, gap: Number.POSITIVE_INFINITY, piece: 0, pieceBar: 0 };
  let lasts = 0;
  for (const h of hurting) {
    const got = hidden(h.shape, PAINT, bed.state.view, bed.state.rider.pos, MASKS[win.name]);
    if (got.out + got.strip > worst.out + worst.strip || worst.gap === Number.POSITIVE_INFINITY) { worst = got; lasts = h.endAt - h.liveAt; }
  }
  const last = path.at(k);
  const before = path.at(k - 1);
  const stride = Math.hypot(last.rider.x - before.rider.x, last.rider.y - before.rider.y);
  const body = hidden({ kind: 'circle', x: bed.e.pos.x, y: bed.e.pos.y, r: bed.e.radius }, 0, bed.state.view, undefined, MASKS[win.name]);
  return { window: win.name, view, card: p.heading, side: side.name, way, share, steps: k, out: worst.out, strip: worst.strip, hid: worst.out + worst.strip, piece: worst.piece, pieceBar: worst.pieceBar, bodyHid: body.out + body.strip, bodyPiece: body.piece, bodyPieceBar: body.pieceBar, zoomThen: bed.state.view.zoom, gap: worst.gap, lasts, stride };
}

function all(windows: readonly Win[], views: readonly number[], sides: readonly Side[], ways: readonly Way[], shares: readonly number[]): { rows: Row[]; begun: number; asked: number } {
  const rows: Row[] = [];
  let begun = 0; let asked = 0;
  for (const win of windows) for (const view of views) for (const side of sides) for (const way of ways) {
    const path = new Path(win.size, view, side, way);
    for (const p of PLAYS) for (const share of shares) {
      asked++;
      const row = measure(win, view, p, side, way, share, path);
      if (row !== null) { begun++; rows.push(row); }
    }
  }
  return { rows, begun, asked };
}

describe('how much of an elite\'s warning can be hidden at the step it begins to hurt (a measure, T52)', () => {
  it('the bed of the measure: a share is a share; the knight standing, nothing of a card that began whole is hidden (RED CONTROL); the knight riding away, some of one is', () => {
    const win = WINDOWS.find((w) => w.name === 'wide')!;
    expect(win).toBeDefined();
    const got = all([win], [START], [SIDES[0]], WAYS, [1]);
    expect(got.begun).toBeGreaterThan(0);
    for (const r of got.rows) {
      expect(r.hid, `${r.card}, ${r.way}`).toBeGreaterThanOrEqual(0);
      expect(r.hid, `${r.card}, ${r.way}`).toBeLessThanOrEqual(1);
      expect(r.steps, r.card).toBeGreaterThan(0);
    }
    // RED CONTROL: the window standing, the rule that binds a card's beginning holds to the step it hurts.
    const stood = got.rows.filter((r) => r.way === 'stands');
    expect(stood.length).toBeGreaterThan(0);
    for (const r of stood) expect(r.hid, `${r.card}, the knight standing`).toBe(0);
    // And the measure bites: riding away from the elite hides some of a warning.
    expect(Math.max(...got.rows.filter((r) => r.way !== 'stands').map((r) => r.hid))).toBeGreaterThan(0);
  }, RIDE_MS);

  it.runIf(SAY)('MEASURED, written out: the four windows at the views asked, every card, four sides, four ways of riding', () => {
    expect(WINDOWS.length).toBeGreaterThan(0);
    const got = all(WINDOWS, VIEWS, SIDES, WAYS, SHARES);
    mkdirSync('out/work/scene/t52', { recursive: true });
    writeFileSync('out/work/scene/t52/warning-seen.json', JSON.stringify({ views: VIEWS, paint: PAINT, knightRadius: riderRadius(), stepHz: DATA.stepHz, windows: WINDOWS.map((w) => ({ name: w.name, w: w.size.w, h: w.size.h, hudTop: w.size.hudTop })), asked: got.asked, begun: got.begun, rows: got.rows }));
    const pct = (x: number): string => `${(x * PER_CENT).toFixed(0)}%`;
    const lines: string[] = [`asked ${got.asked}, begun and hurt ${got.begun}`];
    for (const win of WINDOWS) for (const view of VIEWS) for (const way of WAYS) {
      const rows = got.rows.filter((r) => r.window === win.name && r.view === view && r.way === way);
      if (rows.length === 0) { lines.push(`${win.name} ${view} ${way}: none begun`); continue; }
      const worst = rows.reduce((a, b) => (b.hid > a.hid ? b : a));
      const cards = new Set(rows.map((r) => r.card));
      const worstOf = (card: string): number => Math.max(...rows.filter((r) => r.card === card).map((r) => r.hid));
      const over = (x: number): number => [...cards].filter((c) => worstOf(c) >= x).length;
      const whole = [...cards].filter((c) => worstOf(c) >= 1).length;
      lines.push(`${win.name} ${view} ${way}: worst ${pct(worst.hid)} (out ${pct(worst.out)}, strip ${pct(worst.strip)}; body ${pct(worst.bodyHid)}) ${worst.card}, ${worst.side}, at ${worst.share} of its distance, ${worst.steps} steps; cards of ${cards.size} with any hidden ${over(Number.MIN_VALUE)}, a quarter ${over(1 / 4)}, a half ${over(1 / 2)}, all ${whole}`);
    }
    console.log(lines.join('\n'));
  }, RIDE_MS);

  it.runIf(SAY)('MET ON THE STORED RIDES, written out: every mark of an elite, a named elite or a boss at the step it begins to hurt, as the ride was recorded', () => {
    const met: { ride: string; step: number; tick: number; window: string; view: number; attack: string; card: string | undefined; body: string; form: string; out: number; strip: number; piece: number; pieceBar: number; hid: number; bodyHid: number; gap: number; lasts: number; shape: Hazard['shape']; at: { x: number; y: number; w: number; h: number; strip: number }; knight: { x: number; y: number }; by: { x: number; y: number; r: number } }[] = [];
    let marks = 0;
    for (const name of readdirSync('replays').filter((f) => f.endsWith('.json')).sort()) {
      const { file, sim, inputsAt } = storedRide(`replays/${name}`);
      const seen = new Set<number>();
      // The loop is bound by the ride's own length.
      for (let n = 0; n < file.steps && sim.state.run.end === null; n++) {
        sim.step(inputsAt(sim.state.run.gateTick));
        const st = sim.state;
        for (const h of st.hazards) {
          if (h.phase !== 'live' || seen.has(h.id)) continue;
          seen.add(h.id);
          const by = st.enemies.find((e) => e.id === h.ownerId);
          if (by === undefined || by.form === 'regular') continue;
          marks++;
          const got = hidden(h.shape, PAINT, st.view, st.rider.pos, MASKS[WINDOW_OF_ROW[file.capRow] ?? '']);
          const body = hidden({ kind: 'circle', x: by.pos.x, y: by.pos.y, r: by.radius }, 0, st.view);
          met.push({ ride: name, step: st.run.gateTick, tick: st.clock.tick, window: file.capRow, view: st.view.zoom, attack: h.attack, card: h.card, body: by.body, form: by.form, out: got.out, strip: got.strip, piece: got.piece, pieceBar: got.pieceBar, hid: got.out + got.strip, bodyHid: body.out + body.strip, gap: got.gap, lasts: h.endAt - h.liveAt, shape: h.shape, at: { x: st.view.x, y: st.view.y, w: st.view.w, h: st.view.h, strip: st.view.base.hudTop * st.view.zoom }, knight: { x: st.rider.pos.x, y: st.rider.pos.y }, by: { x: by.pos.x, y: by.pos.y, r: by.radius } });
        }
      }
    }
    mkdirSync('out/work/scene/t52', { recursive: true });
    writeFileSync('out/work/scene/t52/warning-met.json', JSON.stringify({ marks, met }));
    const some = met.filter((m) => m.hid > 0);
    console.log(`stored rides: ${marks} marks of an elite or a boss began to hurt; ${some.length} with some of the paint hidden, ${met.filter((m) => m.hid >= 1 / 2).length} with half or more, ${met.filter((m) => m.hid >= 1).length} whole`);
    expect(marks).toBeGreaterThan(0);
  }, RIDE_MS);
});
