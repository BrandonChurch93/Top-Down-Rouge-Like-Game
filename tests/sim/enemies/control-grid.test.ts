// THE GRID OF THE CONTROLS (BUILD-53 point 7 (e), "THE GATE'S HOLE"; the lead's yes of Dec 4, 2026, 9:13 AM
// MT): "every control (root, push, pull, Freeze, slows) by every behaviour by each state (walking, tell,
// travelling strike, recovery, under ground, in the air, untargetable) at least once in a test that steps
// the real loop, on made cases, land 1's behaviours first".
//
// THE LANDS: every land of the catalogue, land 1 first, each behaviour of a land's roster that is no elite
// by its class, on the land's first level (so the land's own rule rides with its carriers).
//
// THE BED is the real loop (createSim, sim.step) with the real enemies and a stub for every other module:
// a rider that stands where the run starts him, one body of the behaviour beside him, no director. THE
// CELLS ARE FOUND, not typed: an untouched ride of each behaviour (the twin) is read step by step, and each
// state the body shows there is a cell; the control lands in the middle of the state's first stretch.
// THE CONTROLS are laid as the contract says the weapons write them (src/sim/contract/types.ts, SharedStatus
// and Enemy; modules.ts, enemies.push): a root is `status.rootUntil` with slowMult 0 while it lasts, a
// Freeze is `stunUntil`, a slow is `slowMult`, a push and a pull are enemies.push with a distance over and
// under 0. Who may lay one, its immunity and an elite's share of its time are the weapons' own.
//
// THE CLAUSES, each the plan's sentence, read against the twin (game-plan/BALANCE-build.md):
//  - root (l.108): "A root stops travel and nothing else: a tell runs on. If a root lands during a
//    travelling strike, the body stops where it is, the part of its danger mark it has not reached is
//    cleared at once, and the strike ends into its recovery."
//  - push, pull (l.100 to l.112): the class's share of the asked distance while it moves and in its
//    recovery ("Full requested distance"; "0.50 x requested distance" on a Heavy regular); in a tell or a
//    strike that share or none ("an enemy card may only lower it for a pose", l.112); "Use the listed inward
//    direction for a pulling snare"; a push moves no clock. Under the soil a Burrower takes none (the
//    lead's ruling of Dec 4, 2026, 8:21 AM MT).
//  - Freeze (l.96, LR80): "its body and all its clocks stop. Its danger marks stay as they are and stop
//    filling. At the thaw the body, clocks and marks resume from the same point."
//  - slow (l.110): speed lost on the way it walks; "No slow shortens an attack warning or changes its aim or
//    floor geometry"; ENEMIES-behaviours.md l.24: "An attack that travels uses its stated distance and time,
//    not the gait speed."
//  - every cell: no throw, every place a finite number, and the body acts again after the control.
// Every number here is the data's, the state's or one the test itself hands in and reads back.
import { describe, expect, it } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { firstRideStart, levelId, stubModules } from '../../../src/sim/contract/index';
import type { AnyShape, DataId, Enemy, Vec } from '../../../src/sim/contract/index';
import { bodyDef, bodyId, enemies } from '../../../src/sim/enemies/index';
import { createSim } from '../../../src/sim/loop/index';
import type { Sim } from '../../../src/sim/loop/index';

/** The time limit of a test of this file, in milliseconds: it steps the real loop; no number of the game. */
const LIMIT_MS = 240_000;
/** What the rounding may leave: a bound of the arithmetic, no number of the game. */
const ROUND = 1e-9;
/** The seed of every ride here: the test's own. */
const SEED = 1;
/** The length of a made ride, in seconds of the loop: the test's own span, no number of the game. */
const RIDE_S = 16;
/** The level of a land a made ride stands on: its first. */
const FIRST = 1;

/** The loop on a land's first level with the real enemies and a stub for every other module. */
const loop = (land: number): Sim => createSim({ ...firstRideStart(), level: levelId({ land, level: FIRST }) }, SEED, 'computer', { ...stubModules(), enemies });

/** The lands the grid rides, in the catalogue's order: land 1's behaviours first (BUILD-53 point 7 (e)). */
const LANDS: { code: string; number: number }[] = loop(FIRST).data.tables.rosters.map((r) => ({ code: r.code, number: r.number }));

/** The behaviour whose warning and band are its flock's, not a body's (the Crow Sweep): a name of the data. */
const FLOCK = 'Swarmer (event)';

const CONTROLS = ['root', 'push', 'pull', 'Freeze', 'slow'] as const;
type Control = (typeof CONTROLS)[number];
const STATES = ['walking', 'tell', 'travelling strike', 'recovery', 'under ground', 'in the air', 'untargetable'] as const;
type StateName = (typeof STATES)[number];

/** One step of a ride, as the body stood after it. */
interface Frame {
  pos: Vec;
  act: string;
  until: number;
  gone: boolean;
  states: StateName[];
  /**
   * The body's marks that are not spent: id, phase, the tick it goes live, its shape, and `land`: true for
   * the effect of a land's rule (Hazard.own.rule names it), which is the land's once it is placed.
   */
  marks: { id: number; phase: string; liveAt: number; endAt: number; shape: AnyShape; land: boolean }[];
}

interface Ride {
  /** Where the rider stands, the whole ride, and the way he faces along x. */
  rider: Vec;
  facing: number;
  /** The body's place before the first step, and its radius. */
  from: Vec;
  radius: number;
  /** The length of each control, in steps, and its size. */
  z: ReturnType<typeof sizes>;
  frames: Frame[];
  /** Why the ride broke off, when it threw. */
  threw: string | null;
  role: string;
  hpClass: string;
  /** Its longest step of the ride while it walks, in L. */
  stride: number;
}

interface Laid {
  control: Control;
  /** The step after which the control is laid. */
  at: number;
}

const marksOf = (sim: Sim, e: Enemy): Frame['marks'] =>
  sim.state.hazards
    .filter((h) => h.ownerId === e.id && h.owner === 'enemies' && h.phase !== 'spent')
    .map((h) => ({ id: h.id, phase: h.phase, liveAt: h.liveAt, endAt: h.endAt, shape: JSON.parse(JSON.stringify(h.shape)) as AnyShape, land: typeof h.own['rule'] === 'string' }));

/** The length of each control, in steps, and its size: the data's. */
function sizes(sim: Sim): { rootN: number; freezeN: number; slowN: number; graceN: number; loss: number; push: number } {
  return {
    graceN: sim.ctx.ticks(sim.data.number('arrival_grace_s')),
    rootN: sim.ctx.ticks(settingNumber('snare_root_s')),
    freezeN: sim.ctx.ticks(settingNumber('status_freeze_s')),
    slowN: sim.ctx.ticks(settingNumber('status_chill_s')),
    loss: settingNumber('status_chill_slow_per_stack'),
    push: settingNumber('control_push_cap_L'),
  };
}

/** A ride of one body beside a standing rider; `laid` lays one control after one step. */
function ride(land: number, body: DataId, laid: Laid | null): Ride {
  const sim = loop(land);
  const { state, ctx } = sim;
  const rider = state.rider.pos;
  // A quarter of the view's width from the rider, along the way he faces: in view, out of touch.
  const e = enemies.spawn(state, ctx, { body, form: 'regular', pos: { x: rider.x + (state.rider.facing * state.view.w) / 4, y: rider.y }, hpMult: 1, hp: null, slot: -1 });
  const z = sizes(sim);
  const out: Ride = { rider: { x: rider.x, y: rider.y }, facing: state.rider.facing, from: { x: e.pos.x, y: e.pos.y }, radius: e.radius, z, frames: [], threw: null, role: e.role, hpClass: e.hpClass, stride: 0 };
  const steps = ctx.ticks(RIDE_S);
  let restoreAt = -1;
  let was = { x: e.pos.x, y: e.pos.y };
  try {
    for (let i = 0; i < steps; i++) {
      sim.step();
      const act = e.act?.state ?? 'move';
      const states: StateName[] = [];
      const moved = e.pos.x !== was.x || e.pos.y !== was.y;
      if (!e.gone) {
        if (act === 'move' && (e.pose ?? 'ground') === 'ground') states.push('walking');
        if (act === 'tell') states.push('tell');
        if (act === 'strike' && moved) states.push('travelling strike');
        if (act === 'recover') states.push('recovery');
        if (e.pose === 'under') states.push('under ground');
        if (e.pose === 'air') states.push('in the air');
        if (!e.targetable) states.push('untargetable');
      }
      out.frames.push({ pos: { x: e.pos.x, y: e.pos.y }, act, until: e.act?.until ?? -1, gone: e.gone, states, marks: marksOf(sim, e) });
      if (act === 'move') out.stride = Math.max(out.stride, Math.hypot(e.pos.x - was.x, e.pos.y - was.y));
      was = { x: e.pos.x, y: e.pos.y };
      if (i === restoreAt) {
        e.slowMult = 1;
        delete e.status['rootUntil'];
      }
      if (laid && i === laid.at && !e.gone) {
        const tick = state.clock.tick;
        if (laid.control === 'root') {
          e.status['rootUntil'] = tick + z.rootN;
          e.slowMult = 0;
          restoreAt = i + z.rootN;
        } else if (laid.control === 'Freeze') e.stunUntil = tick + z.freezeN + 1;
        else if (laid.control === 'slow') {
          e.slowMult = 1 - z.loss;
          restoreAt = i + z.slowN;
        } else ctx.modules.enemies.push?.(state, ctx, rider, state.view.w, laid.control === 'push' ? z.push : 0 - z.push);
      }
    }
  } catch (err) {
    out.threw = err instanceof Error ? `${err.message} at step ${out.frames.length}` : String(err);
  }
  return out;
}

/** The first body of each behaviour of a land's roster that is no elite by its class, in the roster's order. */
function behaviours(land: string): { role: string; name: string; body: DataId }[] {
  const sim = loop(FIRST);
  const roster = sim.data.tables.rosters.find((r) => r.code === land)!;
  const out: { role: string; name: string; body: DataId }[] = [];
  for (const b of roster.bodies) {
    if (b.fields['Stats']?.classes?.['health']?.class === 'Elite') continue;
    const body = bodyId(sim.data, land, b.name);
    const role = bodyDef(sim.data, body, 'regular').role;
    if (!out.some((o) => o.role === role)) out.push({ role, name: b.name, body });
  }
  return out;
}

interface Cell {
  land: string;
  /** The land's number: the made ride stands on its first level. */
  n: number;
  role: string;
  name: string;
  body: DataId;
  state: StateName;
  /** The step in the middle of the state's first stretch in the twin. */
  at: number;
}

const TWINS = new Map<DataId, Ride>();
const CELLS: Cell[] = [];
for (const { code: land, number: n } of LANDS) {
  for (const b of behaviours(land)) {
    const twin = ride(n, b.body, null);
    TWINS.set(b.body, twin);
    for (const state of STATES) {
      // RULED (the manager's BUILD-57, point 10 (c), work/manager/BUILD-57.md l.62: "the grace is a clock of
      // that body"; BALANCE-build.md l.94, LR80): a tick a body is held inside its arrival grace is no tick
      // of the grace (the module's standStill; tests/sim/enemies/grace-freeze.test.ts). A state's stretch is
      // looked for from the grace's end, so no control of the grid lands in it.
      // Not to be hit and above the soil (a Burrower in the first key of its tell, ENEMIES-behaviours.md
      // l.468) is the cell of 'untargetable' where a ride shows it: under the soil is a cell of its own.
      const bare = (f: Frame): boolean => f.states.includes('untargetable') && !f.states.includes('under ground');
      const shows = state === 'untargetable' && twin.frames.some((f, i) => i >= twin.z.graceN && bare(f)) ? bare : (f: Frame): boolean => f.states.includes(state);
      const first = twin.frames.findIndex((f, i) => i >= twin.z.graceN && shows(f));
      if (first < 0) continue;
      let last = first;
      while (last + 1 < twin.frames.length && shows(twin.frames[last + 1]!)) last += 1;
      CELLS.push({ land, n, ...b, state, at: Math.floor((first + last) / 2) });
    }
  }
}

const far = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);
const same = (a: Vec, b: Vec): boolean => far(a, b) <= ROUND;

/** True when the point lies in the shape (a mark's own geometry, read here for one clause of the root). */
function holds(shape: AnyShape, p: Vec): boolean {
  if (shape.kind === 'circle') return far(shape, p) <= shape.r;
  if (shape.kind === 'ring') return far(shape, p) <= shape.rOuter && far(shape, p) >= shape.rInner;
  if (shape.kind === 'sector') {
    const d = far(shape, p);
    if (d > shape.rOuter || d < shape.rInner) return false;
    const turn = Math.atan2(p.y - shape.y, p.x - shape.x) - shape.dir;
    return Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn))) <= shape.halfAngle;
  }
  if (shape.kind === 'capsule') {
    const dx = shape.x1 - shape.x0;
    const dy = shape.y1 - shape.y0;
    const len2 = dx * dx + dy * dy;
    const t = len2 > 0 ? Math.max(0, Math.min(1, ((p.x - shape.x0) * dx + (p.y - shape.y0) * dy) / len2)) : 0;
    return far({ x: shape.x0 + dx * t, y: shape.y0 + dy * t }, p) <= shape.r;
  }
  const len = Math.hypot(shape.hx, shape.hy);
  const along = ((p.x - shape.x) * shape.hx + (p.y - shape.y) * shape.hy) / len;
  const across = ((p.y - shape.y) * shape.hx - (p.x - shape.x) * shape.hy) / len;
  return Math.abs(along) <= len && Math.abs(across) <= shape.w;
}

/** The first step from `from` on at which the body's act is `act`; -1 when none. */
const firstAct = (r: Ride, from: number, act: string): number => r.frames.findIndex((f, i) => i >= from && f.act === act);
/** The first step from `from` on at which the body's act is no longer `act`; -1 when none. */
const firstNot = (r: Ride, from: number, act: string): number => r.frames.findIndex((f, i) => i >= from && f.act !== act);

/** The faults of a cell: the clauses of the control in that state that the ride breaks, each a sentence. */
function faults(cell: Cell, control: Control, twin: Ride, got: Ride): string[] {
  const out: string[] = [];
  const at = cell.at;
  const z = twin.z;
  const t = twin.frames;
  const g = got.frames;
  if (got.threw !== null) return [`threw: ${got.threw}`];
  if (g.some((f) => !Number.isFinite(f.pos.x) || !Number.isFinite(f.pos.y))) out.push('a place that is no finite number');
  for (let i = 0; i <= at; i++) if (!same(g[i]!.pos, t[i]!.pos)) return [`the ride is not the twin's before the control (step ${i})`];
  const actAt = t[at]!.act;
  const n = control === 'root' ? z.rootN : control === 'Freeze' ? z.freezeN : control === 'slow' ? z.slowN : 1;
  // Every cell: the body acts again after the control, where the twin acts at all after as long a wait.
  const end = Math.min(at + n, g.length - 1);
  const alive = (f: readonly Frame[]): boolean => f.some((x, i) => i > end && (!same(x.pos, f[end]!.pos) || x.act !== f[end]!.act || x.gone));
  if (alive(t) && !alive(g) && end < g.length - 1) out.push('the body never acts again after the control');

  if (control === 'root') {
    // "A root stops travel": the body's place is its place when the root landed, while it lasts.
    for (let i = at + 1; i <= at + n && i < g.length; i++) {
      if (g[i]!.gone) break;
      if (!same(g[i]!.pos, g[at]!.pos)) {
        out.push(`rooted, it travels (step ${i - at} of ${n}: ${far(g[i]!.pos, g[at]!.pos).toFixed(4)} L)`);
        break;
      }
    }
    if (actAt === 'tell') {
      // "and nothing else: a tell runs on": it ends on the twin's step.
      const want = firstNot(twin, at, 'tell');
      const has = firstNot(got, at, 'tell');
      if (want !== has) out.push(`the tell does not run on: it ends at step ${has}, the twin's at ${want}`);
      else if (want >= 0 && want <= at + n && t[want]!.states.includes('travelling strike')) {
        // RULED, the reading stands (the manager's BUILD-57, point 10 (c), work/manager/BUILD-57.md l.62,
        // "The other two picks stand", of the lead's mail 43, point 7: "a root still holding when a tell ends
        // lets the strike end into its recovery"). BALANCE-build.md l.108 says what a root does that lands
        // in a travelling strike, "the body
        // stops where it is ... and the strike ends into its recovery", and not what one does that still
        // holds when the travel would begin: the same, at the strike's first step: no step is gone, the
        // lane ahead is cleared and the recovery begins where the body stands.
        const rec = firstAct(got, want, 'recover');
        if (rec < 0 || rec > want + 1) out.push(`rooted at its tell's end, the travelling strike does not end into its recovery at once (recovery at step ${rec}, the tell's end ${want})`);
      } else if (want >= 0 && g[want]!.act !== t[want]!.act) out.push(`after its tell the act is '${g[want]!.act}', the twin's '${t[want]!.act}'`);
    }
    if (cell.state === 'travelling strike') {
      // "the strike ends into its recovery".
      if (g[at + 1]!.act !== 'recover') out.push(`the strike does not end into its recovery: the act is '${g[at + 1]!.act}' the step after`);
      // "the part of its danger mark it has not reached is cleared at once": the place the strike would
      // have ended at (the twin's) lies in no mark the body still has.
      const last = firstNot(twin, at, 'strike');
      const goal = t[(last < 0 ? t.length : last) - 1]!.pos;
      // The mark is the strike's own: a land rule's effect is laid from where the body in fact stopped
      // (ENEMIES-behaviours.md l.517, "Post-strike effects read the legal endpoint at the end of the parent
      // move, using actual clipped travel") and may well reach that place.
      if (far(goal, g[at]!.pos) > twin.radius && g[at + 1]!.marks.some((m) => !m.land && holds(m.shape, goal))) out.push('the part of its mark it has not reached still stands');
    }
    if (cell.state === 'recovery') {
      const want = firstNot(twin, at, 'recover');
      const has = firstNot(got, at, 'recover');
      if (want !== has) out.push(`the recovery does not run on: it ends at step ${has}, the twin's at ${want}`);
    }
  }

  if (control === 'push' || control === 'pull') {
    const away = { x: t[at]!.pos.x - twin.rider.x, y: t[at]!.pos.y - twin.rider.y };
    const len = Math.hypot(away.x, away.y);
    const share = twin.hpClass === 'Heavy' ? proseNumber('heavy_regular_push_share') : 1;
    const d = (control === 'push' ? z.push : 0 - z.push) * share;
    // A body on the very point is sent the way the rider faces (enemies.push says so: the same every run).
    const want = len > 0 ? { x: (away.x / len) * d, y: (away.y / len) * d } : { x: twin.facing * d, y: 0 };
    const moved = { x: g[at + 1]!.pos.x - t[at + 1]!.pos.x, y: g[at + 1]!.pos.y - t[at + 1]!.pos.y };
    // What the body's own step of that tick may add: twice its longest step of the twin's ride.
    const own = twin.stride * 2 + ROUND;
    const whole = far(moved, want) <= own;
    const none = Math.hypot(moved.x, moved.y) <= own;
    if (t[at]!.states.includes('under ground')) {
      // A Burrower under the soil is planted (the lead's ruling of Dec 4, 2026, 8:21 AM MT;
      // ENEMIES-behaviours.md l.462, "ordinary hits miss"): no push moves it.
      if (!none) out.push(`under the soil it is moved ${Math.hypot(moved.x, moved.y).toFixed(4)} L by a push`);
    } else if (actAt === 'tell' || actAt === 'strike') {
      if (!whole && !none) out.push(`in its ${actAt} it is moved ${Math.hypot(moved.x, moved.y).toFixed(4)} L: neither the class's ${Math.abs(d).toFixed(2)} L nor none`);
    } else if (!whole) out.push(`it is moved (${moved.x.toFixed(4)}, ${moved.y.toFixed(4)}) L, the class's share is (${want.x.toFixed(4)}, ${want.y.toFixed(4)}) L`);
    // A push moves no clock.
    if (actAt === 'tell') {
      const wantAt = firstAct(twin, at, 'strike');
      const has = firstAct(got, at, 'strike');
      if (wantAt !== has) out.push(`the push moves the tell's clock: the strike begins at step ${has}, the twin's at ${wantAt}`);
    }
    if (actAt === 'recover') {
      const wantAt = firstNot(twin, at, 'recover');
      const has = firstNot(got, at, 'recover');
      if (wantAt !== has) out.push(`the push moves the recovery's clock: it ends at step ${has}, the twin's at ${wantAt}`);
    }
  }

  if (control === 'Freeze') {
    // "its body and all its clocks stop".
    for (let i = at + 1; i <= at + n && i < g.length; i++) {
      if (!same(g[i]!.pos, g[at]!.pos)) {
        out.push(`frozen, it moves (step ${i - at} of ${n})`);
        break;
      }
    }
    // "Its danger marks stay as they are and stop filling. ... Shots already loosed fly on": a mark that
    // is still a warning when the Freeze lands is a warning yet at the thaw.
    // RULED, as built (the lead's mail to all builders of Dec 4, 2026, 12:48 PM MT: "a land rule's placed
    // effect fills on while the body that laid it is frozen (as built)"). BALANCE-build.md l.94, LR80, "Its
    // danger marks stay as they are and stop filling", names the
    // frozen body's marks; ENEMIES-behaviours.md l.517 calls a land rule's follow-up a "delayed follow-up"
    // with a warning place of its own, dropped "on an arena boundary or stage end, not merely because their
    // source gets hit"; such an effect, once placed, is the land's and fills on, as a shot already loosed
    // flies on; the marks LR80 stops are those of the body's own attack (landrule.ts, ridges.ts, shards.ts,
    // the Toad's pool).
    const kept = g[Math.min(at + n, g.length - 1)]!.marks;
    for (const m of g[at]!.marks.filter((k) => k.phase === 'tell' && !k.land)) {
      const now = kept.find((k) => k.id === m.id);
      if (!now) out.push(`a mark of the frozen body is gone in the Freeze (hazard ${m.id})`);
      else if (now.phase !== 'tell') out.push(`a mark of the frozen body went on filling (hazard ${m.id} is '${now.phase}')`);
    }
    // "At the thaw the body, clocks and marks resume from the same point": the ride from the thaw on is the
    // twin's from the step the Freeze landed, step by step (the rider stands, nothing else is on the field).
    // RULED, the reading stands (the manager's BUILD-57, point 10 (c), work/manager/BUILD-57.md l.62, "The
    // other two picks stand", of the lead's mail 43, point 7: "a crow frozen before the launch falls behind").
    // The Crow Sweep's lane and band (ENEMIES-behaviours.md l.112 to l.121) are one mark of the whole flock:
    // the band times the flock's crossing (the tick it is live, the tick it reaches the far edge, the tick
    // the head row is launched) and is the flock's, not a bird's; it goes on, and a held bird falls behind
    // it (src/sim/enemies/crow.ts, hold). A bird's own clock, its recovery, stops as LR80 says.
    const flocks = twin.role === FLOCK && actAt !== 'recover';
    for (let k = 1; !flocks && at + n + k < g.length; k++) {
      const a = g[at + n + k]!;
      const b = t[at + k]!;
      if (a.act !== b.act || a.gone !== b.gone) {
        out.push(`after the thaw its clocks are not where they stopped: ${k} steps on its act is '${a.act}', the twin's '${b.act}'`);
        break;
      }
      if (!same(a.pos, b.pos)) {
        out.push(`after the thaw it does not resume from the same point: ${k} steps on it is ${far(a.pos, b.pos).toFixed(4)} L off the twin`);
        break;
      }
      const warns = (f: Frame): number => f.marks.filter((m) => m.phase === 'tell' && !m.land).length;
      if (warns(a) !== warns(b)) {
        out.push(`after the thaw its warnings are not the twin's: ${k} steps on it has ${warns(a)}, the twin ${warns(b)}`);
        break;
      }
    }
  }

  if (control === 'slow') {
    if (actAt === 'move') {
      // The speed lost on the way it walks: the first slowed step is the twin's less the loss.
      const wantLen = far(t[at + 1]!.pos, t[at]!.pos) * (1 - z.loss);
      const has = far(g[at + 1]!.pos, g[at]!.pos);
      if (Math.abs(has - wantLen) > ROUND) out.push(`slowed, its step is ${has.toFixed(5)} L; the twin's less the loss is ${wantLen.toFixed(5)} L`);
    }
    if (actAt === 'tell') {
      // "No slow shortens an attack warning or changes its aim or floor geometry."
      const wantAt = firstAct(twin, at, 'strike');
      const has = firstAct(got, at, 'strike');
      if (wantAt !== has) out.push(`the slow moves the warning: the strike begins at step ${has}, the twin's at ${wantAt}`);
      else if (wantAt >= 0 && JSON.stringify(g[wantAt]!.marks.map((m) => m.shape)) !== JSON.stringify(t[wantAt]!.marks.map((m) => m.shape))) out.push('the slow changes the aim or the floor geometry of the strike');
    }
    if (actAt === 'strike') {
      // "An attack that travels uses its stated distance and time, not the gait speed."
      const last = firstNot(twin, at, 'strike');
      for (let i = at + 1; i < (last < 0 ? t.length : last); i++) {
        if (!same(g[i]!.pos, t[i]!.pos)) {
          out.push(`slowed, its travelling strike is not the stated one: ${far(g[i]!.pos, t[i]!.pos).toFixed(4)} L off the twin ${i - at} steps on`);
          break;
        }
      }
      if (firstNot(got, at, 'strike') !== last) out.push(`slowed, its strike ends at step ${firstNot(got, at, 'strike')}, the twin's at ${last}`);
    }
    if (actAt === 'recover') {
      const wantAt = firstNot(twin, at, 'recover');
      const has = firstNot(got, at, 'recover');
      if (wantAt !== has) out.push(`the slow moves the recovery's clock: it ends at step ${has}, the twin's at ${wantAt}`);
    }
  }
  return out;
}

const GRID = CELLS.flatMap((cell) => CONTROLS.map((control) => ({ cell, control })));

describe('the grid of the controls: every land, land 1 first', () => {
  it('holds a cell for every state a behaviour of a land shows beside a standing rider, by every control', () => {
    console.log(`GRID: ${GRID.length} cells: ${CELLS.length} states of ${TWINS.size} behaviours by ${CONTROLS.length} controls. ${[...TWINS].map(([body, t]) => `${t.role}: ${CELLS.filter((c) => c.body === body).map((c) => c.state).join(', ')}`).join('; ')}`);
    expect([...TWINS.values()].filter((t) => t.threw !== null)).toEqual([]);
    expect(GRID.length).toBe(CELLS.length * CONTROLS.length);
    // Each behaviour shows a state; the states a made ride reaches are each in the grid, and among the lands
    // each state of the ruling's list is reached but a travelling strike under ground.
    for (const [body] of TWINS) expect(CELLS.some((c) => c.body === body)).toBe(true);
    for (const state of STATES) expect(CELLS.some((c) => c.state === state), state).toBe(true);
  }, LIMIT_MS);

  it.each(GRID.map((row) => [`${row.cell.land} ${row.cell.role} (${row.cell.name}): ${row.control} in the state '${row.cell.state}'`, row] as const))('%s', (_name, row) => {
    const twin = TWINS.get(row.cell.body)!;
    const got = ride(row.cell.n, row.cell.body, { control: row.control, at: row.cell.at });
    expect(faults(row.cell, row.control, twin, got)).toEqual([]);
  }, LIMIT_MS);
});
