// THE RUNNER AND THE OPEN GATE OF HIS RING UNDER THE BOSS'S BAR AT HIS LEAVING (row O2652 of work/OWED.md,
// the app's builder's, the scene's builder the other side; the lead's pm181 of Dec 10, 2026, 5:43 AM MT: "the
// Runner and the open opening under the boss bar in the wide window, and the same on the sideways phone"; my
// fifty-third and fifty-fourth sheets, FB15 and FB16, which READ it from stills of two rides stored nowhere,
// on main 817cc4b7). A figure of a builder's own probe is STATED until a test holds it: this file MEASURES it
// on the real rules, in the four windows of the showcase, each with the whole view the page hands the rules
// under the Runner's own kind of bar (src/ui/hud-top.ts, windowView, barKindAhead), from EVERY START of the
// field's view the data names (the closer view rule: `field_zoom_start_choices`, each carried by name), and holds the plan's
// line as an EXPECTED FAIL while the fault stands (the app's builder's YES of Dec 10, 2026, 7:20 AM MT: "ONE
// test in your folder, tests alone"). BESIDE IT, as a plain test, what the bar does while that line is not met
// (the app's builder's word of Dec 12, 2026, 3:29 PM MT, a working pick of src/ui/hud-top.ts after the lead's
// cure of R48; the plan's clash stays the lead's): a piece of the block over his body or over the open gate's
// point is one the app draws thinned.
//
// THE PLAN: game-plan/SCREENS-run.md l.993, of the boss's bar: "Never covers the knight, lord silhouette or
// body change, arena floor, any danger mark"; game-plan/BALANCE-feel.md l.176: where the full outer ring does
// not fit the HUD-clear rectangle the camera follows the knight (the upright phone) or blends (the others),
// "paired with HUD-safe edge markers"; game-plan/ENEMIES-bosses.md l.542: "The gate farthest from the knight
// unbars, an edge marker points to it, and the Runner rides for it".
//
// WHAT IS MEASURED, each tick from the one a gate unbars to the last the Runner stands on the field, WITH THE
// APP'S OWN WORDS (nothing of the bar is reckoned here): the bar's moment that stands (src/ui/flow.ts,
// runScreen), its carried file (hud-top.ts, topFileOf), the pieces of the boss's block as the scene shows
// them (blockShares, blockAsShown), the pieces the Runner's body stands under (blockUnderBigBody: the ones the
// app draws thinner over a big body, R48, src/app/slots-under.ts) and the rows of slots he stands under
// (partsUnderBody); and, this file's own reading with the same rectangles, the pieces and the rows the open
// gate's POINT lies under (a gate is no body; since the working pick of Dec 12, 2026, the app thins the block's pieces over it too), the ticks that point lies past
// the window's edge, and the ticks it lies above the foot of the top strip (the view's base.hudTop).
//
// WHAT IS THE TEST'S OWN and no rule of the game: the seeds; the two hands (AWAY: the bed's rider who keeps as
// far from the Runner as the ring lets him, the roles' builder's hand of tests/sim/boss/runner-ring.test.ts;
// AFTER HIM: the same until a gate unbars, then steered straight at the Runner, the player who rides after
// him); the rider's health is filled each tick and, AFTER HIM, the Runner's too, so that every fight ends got
// away and the leaving is seen (no stored ride, nothing judged of the fight). No size of the game is typed.
// The lines it prints ("RUNNER UNDER THE BAR") are the measure, pinned nowhere: one a window and a hand, and
// every ride's own with RUNNER_BAR=all in the environment.
import { describe, expect, it } from 'vitest';
import showcase from '../../../config/showcase.json';
import { capRow } from '../../../src/core/window';
import { levels, proseNumber } from '../../../src/data/index';
import { capRule } from '../../../src/scenes/test/plan';
import { runnerOwn } from '../../../src/sim/boss/runner';
import { STEER_GRID, fieldZoomChoices, hudOverGround } from '../../../src/sim/contract/index';
import { buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { CapRowName, InputBody, LevelId, State, ViewSize } from '../../../src/sim/index';
import { freshRunUi, runScreen } from '../../../src/ui/flow';
import { barKindAhead, blockAsShown, blockShares, blockUnderBigBody, blockUnderBody, partsUnderBody, topFileOf, windowView } from '../../../src/ui/hud-top';
import type { BarKind } from '../../../src/ui/hud-top';
import { layoutWindow, referenceWindow, textScales } from '../../../src/ui/window-rule';
import type { WindowLayout } from '../../../src/ui/window-rule';
import { AwayRider } from '../../sim/integration/bed';
import { RIDE_MS } from './limits';

const data = buildData();
/** Every ride's own line is printed with RUNNER_BAR=all in the environment; without it one line a window. */
const EVERY = process.env['RUNNER_BAR'] === 'all';
/** The test's own: the seeds of the fights (the build's own seed of its pictures first), and its hands. */
const SEEDS = [20261202, 1, 2] as const;
type Hand = 'away' | 'after him';
const HANDS: readonly Hand[] = ['away', 'after him'];
const HALF = 2;
const PER_CENT = 100;
/** The Text size a new player has: the first of the window rule's scales. */
const TEXT = textScales()[0]! * PER_CENT;
const BAND = proseNumber('boss_arena_band_L');
/** THE CLOSER VIEW RULE: every start of the field's view the data names (`field_zoom_start_choices`), each carried by name. */
const STARTS: readonly number[] = fieldZoomChoices(data);

/** Every level of the first land that holds a Runner's fight, and the fight's place in it. */
const LEVELS: { id: LevelId; fight: number }[] = levels[0]!.levels.flatMap((lv) => {
  const fight = lv.fights.findIndex((x) => x.role === 'Runner');
  return fight >= 0 ? [{ id: `LA${levels[0]!.number}.${lv.level}` as LevelId, fight }] : [];
});
type Level = (typeof LEVELS)[number];
/** The kind of the bar a level's Runner's fight shows, by the app's own rule (hud-top.ts, barKindAhead). */
const kindOf = (level: Level): BarKind => barKindAhead(data.level(level.id).fights, level.fight, []);

interface Win { name: string; row: CapRowName; heightPx: number; lay: WindowLayout; view: (kind: BarKind) => ViewSize }
/** Every window of the showcase, with the row the plan's rule gives it and the whole view the page hands the rules under a kind of bar. */
const WINDOWS: Win[] = Object.entries(showcase.windows as unknown as Record<string, { width: number; height: number } | string>)
  .flatMap(([name, spec]) => (typeof spec === 'string' ? [] : [referenceWindow(name, spec)]))
  .map((win) => {
    const lay = layoutWindow(win);
    return { name: win.name!, row: capRow(win, capRule), heightPx: win.height, lay, view: (kind: BarKind) => windowView(win, lay, data, TEXT, kind) };
  });

type Side = 'top' | 'bottom';
interface Read {
  level: LevelId; win: string; seed: number; hand: Hand; start: number; side: Side;
  /** The ticks from the unbarring to his last on the field. */
  ticks: number;
  /** The bar's moments that stood over those ticks. */
  moments: Set<string>;
  /** The pieces of the boss's block and the rows of slots his body stood under, each with its ticks; and the ticks under any. */
  body: Map<string, number>; bodyTicks: number;
  /** The same for the open gate's point; and the ticks it lay past the window's edge, and above the strip's foot inside the window. */
  gate: Map<string, number>; gateTicks: number; gateOut: number; gateInStrip: number;
  /** The pieces of the boss's block that lay over his body or over the open gate's point and that the app did NOT draw thinned, each with its ticks. */
  bare: Map<string, number>;
  /** At his last tick: what his body and the gate's point stood under, how far the gate's point lay above the strip's foot (in L), and the px a L is. */
  bodyLast: string[]; gateLast: string[]; gateOutLast: boolean; gateAboveFootLast: number; pxPerL: number;
}

/** The names of the rows of slots (the state's own parts over the field), told apart from the pieces of the boss's block. */
const hudRows = new Set<string>();

const count = (m: Map<string, number>, names: readonly string[]): void => { for (const n of names) m.set(n, (m.get(n) ?? 0) + 1); };

function ride(level: Level, win: Win, seed: number, hand: Hand, start: number): Read | string {
  const row = data.level(level.id);
  const modules = buildModules();
  const sim = createSim({ ...firstRideStart(data), level: level.id, firstRun: false, fieldZoomStart: start, view: win.view(kindOf(level)) }, seed, win.row, modules);
  const state: State = sim.state;
  // One tick before the Runner's warning, the fights before it written down as done (the frame's own tests' way).
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < level.fight);
  state.clock.wave = sim.ctx.ticks(row.fights[level.fight]!.atS) - 1;
  const away = new AwayRider(seed, 'far');
  const ui = freshRunUi();
  const cap = HALF * sim.ctx.ticks(data.number('boss_warning_s')) + HALF * sim.ctx.ticks(data.number('runner.escape_s')) + sim.ctx.ticks(row.lengthS);
  let began = false;
  let gone = false;
  let read: Read | null = null;
  for (let i = 0; i < cap && state.run.end === null; i += 1) {
    state.rider.hp = state.rider.maxHp;
    const fight = state.boss;
    const body = fight === null ? undefined : state.enemies.find((e) => e.id === fight.enemyId && !e.gone);
    const open = fight !== null && fight.stage === 'fight' ? runnerOwn(fight).gate : null;
    let inputs: InputBody[] = away.inputs(state);
    if (hand === 'after him' && open !== null && body !== undefined && state.run.overlay === null) {
      body.hp = body.maxHp;
      const dx = body.pos.x - state.rider.pos.x, dy = body.pos.y - state.rider.pos.y;
      const d = Math.hypot(dx, dy);
      if (d > 0) inputs = [{ type: 'steer', x: Math.round((dx / d) * STEER_GRID), y: Math.round((dy / d) * STEER_GRID) }];
    }
    const said = sim.step(inputs).events;
    if (said.some((e) => e.type === 'bossEscaped')) { gone = true; break; }
    const now = state.boss;
    if (now === null) { if (began) break; continue; }
    began = true;
    if (now.stage !== 'fight' || !now.ring) continue;
    const gate = runnerOwn(now).gate;
    const he = state.enemies.find((e) => e.id === now.enemyId && !e.gone);
    if (gate === null || he === undefined) continue;
    // The bar as the app lays it at this state (src/app/slots-under.ts, note): the screen, its file, its block where the scene shows it.
    const screen = runScreen(state, ui);
    const file = screen.moment === null ? null : topFileOf(win.lay, TEXT, screen.id, screen.moment);
    if (file === null) return `${level.id}, ${win.name}, seed ${seed}, ${hand}, the field's view started at ${f2(start)}: no carried file of the bar at the screen ${screen.id}/${String(screen.moment)}`;
    const block = blockAsShown(blockShares(file, win.lay), state.view, win.lay);
    const v = state.view;
    const top = v.y - v.h / HALF, bottom = v.y + v.h / HALF, left = v.x - v.w / HALF, right = v.x + v.w / HALF;
    for (const r of hudOverGround(state)) hudRows.add(r.part);
    const bodyUnder = [...blockUnderBigBody(state, block), ...partsUnderBody(state)];
    const onGround = [...block.map((p) => ({ part: p.part, x: left + p.x * v.w, y: top + p.y * v.h, w: p.w * v.w, h: p.h * v.h })), ...hudOverGround(state)];
    const gateUnder = onGround.filter((r) => gate.x >= r.x && gate.x <= r.x + r.w && gate.y >= r.y && gate.y <= r.y + r.h).map((r) => r.part).sort();
    // What the app draws thinned at this state (hud-top.ts, blockUnderBody), and the pieces of the block over his body or over the gate's point that it does not.
    const thinned = blockUnderBody(state, block);
    const pieces = new Set(block.map((p) => p.part));
    const bare = [...new Set([...bodyUnder, ...gateUnder])].filter((p) => pieces.has(p) && !thinned.includes(p)).sort();
    const out = gate.y < top || gate.y > bottom || gate.x < left || gate.x > right;
    const aboveFoot = top + v.base.hudTop! * v.zoom - gate.y;
    read ??= { level: level.id, win: win.name, seed, hand, start, side: gate.y < now.ring.y ? 'top' : 'bottom', ticks: 0, moments: new Set(), body: new Map(), bodyTicks: 0, gate: new Map(), bare: new Map(), gateTicks: 0, gateOut: 0, gateInStrip: 0, bodyLast: [], gateLast: [], gateOutLast: true, gateAboveFootLast: 0, pxPerL: 0 };
    read.ticks += 1;
    read.moments.add(String(screen.moment));
    count(read.body, bodyUnder);
    if (bodyUnder.length > 0) read.bodyTicks += 1;
    count(read.gate, gateUnder);
    count(read.bare, bare);
    if (gateUnder.length > 0) read.gateTicks += 1;
    if (out) read.gateOut += 1; else if (aboveFoot > 0) read.gateInStrip += 1;
    read.bodyLast = bodyUnder;
    read.gateLast = gateUnder;
    read.gateOutLast = out;
    read.gateAboveFootLast = aboveFoot;
    read.pxPerL = win.heightPx / v.h;
  }
  if (!gone || read === null) return `${level.id}, ${win.name}, seed ${seed}, ${hand}, the field's view started at ${f2(start)}: the fight did not end got away (${gone ? 'away with no gate read' : 'not ended so in the cap'})`;
  return read;
}

const f2 = (n: number): string => n.toFixed(2);
const named = (m: Map<string, number>): string => (m.size === 0 ? 'nothing' : [...m].sort(([a], [b]) => (a < b ? -1 : 1)).map(([n, t]) => `${n} ${t}`).join(', '));
const list = (names: readonly string[]): string => (names.length === 0 ? 'nothing' : names.join(', '));

describe('the Runner and the open gate of his ring under the boss\'s bar at his leaving, by the app\'s own rectangles (row O2652)', () => {
  const reads: Read[] = [];

  it(`the Runner's fights of the first land (${LEVELS.map((l) => l.id).join(', ')}) ridden in the ${WINDOWS.length} windows of the showcase end got away by a gate, and the bar's file stands at every tick read`, { timeout: RIDE_MS * LEVELS.length * WINDOWS.length * SEEDS.length * HANDS.length * STARTS.length }, () => {
    expect(LEVELS.length).toBeGreaterThan(0);
    expect(WINDOWS.length).toBeGreaterThan(0);
    const lines: string[] = [];
    const not: string[] = [];
    for (const level of LEVELS) {
      const kind = kindOf(level);
      expect(kind, `${level.id}: the bar of a Runner's fight is the Runner's kind`).toBe('runner');
      for (const win of WINDOWS) {
        const v = win.view(kind);
        const ringH = HALF * (data.number('boss_arena_radius_runner_L') + BAND);
        lines.push(`RUNNER UNDER THE BAR ${level.id}, ${win.name} (the row ${win.row}), the bar of the kind ${kind}: the window at 1.00x shows ${f2(v.w)} by ${f2(v.h)} L; the foot of its top strip ${f2(v.hudTop ?? 0)} L down (${Math.round(((v.hudTop ?? 0) / v.h) * win.heightPx)} px of ${win.heightPx}); under it ${f2(v.h - (v.hudTop ?? 0))} L; the Runner's outer ring is ${f2(ringH)} L high`);
        for (const start of STARTS) for (const seed of SEEDS) for (const hand of HANDS) {
          const r = ride(level, win, seed, hand, start);
          if (typeof r === 'string') { not.push(r); lines.push(`RUNNER UNDER THE BAR ${r}`); continue; }
          reads.push(r);
          if (EVERY) lines.push(`RUNNER UNDER THE BAR ${r.level}, ${r.win}, the field's view started at ${f2(r.start)}, seed ${r.seed}, ${r.hand}: left by the ${r.side} gate, ${r.ticks} ticks from the unbarring, the bar at ${[...r.moments].join(', ')}; HIS BODY under a piece on ${r.bodyTicks} ticks (${named(r.body)}), at his last tick under ${list(r.bodyLast)}; THE GATE'S POINT under a piece on ${r.gateTicks} ticks (${named(r.gate)}), past the window's edge on ${r.gateOut}, above the strip's foot inside the window on ${r.gateInStrip}; at his last tick under ${list(r.gateLast)}, ${f2(r.gateAboveFootLast)} L (${Math.round(r.gateAboveFootLast * r.pxPerL)} px) above the strip's foot`);
        }
      }
    }
    // One line a window over every level, seed and hand.
    for (const win of WINDOWS) for (const start of STARTS) for (const hand of HANDS) {
      const of = reads.filter((r) => r.win === win.name && r.hand === hand && r.start === start);
      const block = (m: Map<string, number>): string[] => [...m.keys()].filter((n) => !hudRows.has(n));
      const most = (pick: (r: Read) => number): number => of.reduce((n, r) => Math.max(n, pick(r)), 0);
      const pieces = (pick: (r: Read) => Map<string, number>): string => list([...new Set(of.flatMap((r) => [...pick(r).keys()]))].sort());
      lines.push(`RUNNER UNDER THE BAR, ${win.name}, the field's view started at ${f2(start)}, the hand ${hand}: ${of.length} fights got away (${of.filter((r) => r.side === 'top').length} by the top gate, ${of.filter((r) => r.side === 'bottom').length} by the bottom); HIS BODY under a piece of the boss's block in ${of.filter((r) => block(r.body).length > 0).length} (the most ticks ${most((r) => r.bodyTicks)}; at his last tick in ${of.filter((r) => r.bodyLast.some((n) => !hudRows.has(n))).length}; the pieces and rows met: ${pieces((r) => r.body)}); THE GATE'S POINT under a piece of the block in ${of.filter((r) => block(r.gate).length > 0).length} (the most ticks ${most((r) => r.gateTicks)}; met: ${pieces((r) => r.gate)}), never inside the window in ${of.filter((r) => r.gateOut === r.ticks).length}, inside it at his last tick in ${of.filter((r) => r.gateOutLast === false).length}`);
    }
    console.log(lines.join('\n'));
    // A fight that names no file of the bar is a fault of the bed, not a measure.
    expect(not.filter((n) => n.includes('no carried file'))).toEqual([]);
    expect(STARTS.length).toBeGreaterThan(0);
    for (const level of LEVELS) for (const win of WINDOWS) for (const start of STARTS) expect(reads.filter((r) => r.level === level.id && r.win === win.name && r.start === start).length, `${level.id}, ${win.name}, the field's view started at ${f2(start)}: a fight that ended got away`).toBeGreaterThan(0);
  });

  // THE PLAN'S LINE, RED TODAY: held as an expected fail (the repo's way with a fault whose cure is another's),
  // so the file is green while the fault stands and turns red the day it is cured: then `it.fails` becomes `it`.
  it.fails('O2652, the plan (SCREENS-run.md l.993, "never covers ... arena floor"): on no tick of his ride for the gate does a piece of the boss\'s block lie over the Runner\'s body or over the open gate\'s point, in any window', () => {
    expect(reads.length).toBeGreaterThan(0);
    const block = (m: Map<string, number>): string[] => [...m.keys()].filter((n) => !hudRows.has(n));
    const under = reads.filter((r) => block(r.body).length > 0 || block(r.gate).length > 0);
    expect(under.map((r) => `${r.level}, ${r.win}, the field's view started at ${f2(r.start)}, seed ${r.seed}, ${r.hand}: his body under ${list(block(r.body))}, the gate's point under ${list(block(r.gate))}`)).toEqual([]);
  });

  // WHAT THE BAR DOES WHILE THE PLAN'S LINE ABOVE IS NOT MET (row O2652, not closed by this). The camera's rule
  // lays a Runner's ring where it does not fit the HUD-clear rectangle (BALANCE-feel.md l.176), so a piece of
  // the boss's block can lie over his body or over the open gate; there the piece is drawn thinned, as the
  // lead's cure of R48 has it over a big body (src/ui/hud-top.ts), so that the opening reads through the bar.
  // This strikes nothing of the expected fail above: that one goes on the lead's word alone.
  it('O2652, while the plan\'s line is not met: on every tick of his ride for the gate a piece of the boss\'s block that lies over the Runner\'s body or over the open gate\'s point is one the app draws thinned, in any window, and on some ride a piece does lie over the gate\'s point', { timeout: RIDE_MS }, () => {
    expect(reads.length).toBeGreaterThan(0);
    const block = (m: Map<string, number>): string[] => [...m.keys()].filter((n) => !hudRows.has(n));
    expect(reads.some((r) => block(r.gate).length > 0), 'a ride with a piece of the block over the open gate\'s point').toBe(true);
    const bare = reads.filter((r) => r.bare.size > 0);
    expect(bare.map((r) => `${r.level}, ${r.win}, the field's view started at ${f2(r.start)}, seed ${r.seed}, ${r.hand}: at its whole strength over his body or the gate's point: ${named(r.bare)}`)).toEqual([]);
  });
});
