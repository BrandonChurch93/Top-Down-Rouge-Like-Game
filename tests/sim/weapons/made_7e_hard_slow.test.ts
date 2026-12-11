// BUILD-53 point 7, row (e) (work/manager/BUILD-53.md l.43), THE SLOWS' LAST LINE: "the hard slow" a body takes
// that never takes a root and, with a tell or a strike of its own standing, no Freeze (src/sim/weapons/frame.ts:
// freeze, "A giant or a boss hard-freezes only with no committed tell or strike (LR67); with one it takes the
// substituted slow"; root, "a giant or a boss takes hard_body_control_slow for half the root instead";
// freezeFrom, "A hard body never hard-freezes from it"). The grid beside this file
// (./made_7e_grid.test.ts) rides the rosters' behaviours, whose bodies are regulars: none of them is a hard
// body. This file rides the one hard body a level's own loop brings without a hand of the test on its form:
// THE GIANT OF LAND 1'S FIRST FIGHT.
//
// THE BED is ./made_loop.ts: the real loop with every module of the registry but the director. The warning
// of the level's first fight is asked as the director asks it (State.due.bossWarning, read by the boss's own
// step); the knight stands; the real boss module brings its giant, locks the ring and plays its cards. An
// untouched fight (the twin) is read step by step; a LAY is a weapon's own word, timed as in the grid:
//   - the Iron Snares' root (l.1101 of the weapons' builder's row): a snare of the weapon's own drop under the body;
//   - the Frost Horn's Freeze, evolved (l.1033): the knight takes the horn up on a tick the test finds by trying
//     and lays it down the tick its control has landed;
//   - the call weapons.freeze, as the Stillwater Phial's Freeze is asked (src/sim/weapons/index.ts, freeze).
// Every number here is the data's, the state's or one the test itself hands in and reads back.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { hypot } from '../../../src/core/math';
import { levelId, sharedStatus } from '../../../src/sim/contract/index';
import type { AnyShape, Enemy, SimEvent, Vec } from '../../../src/sim/contract/index';
import { PICKUP } from '../../../src/sim/field/index';
import { checkRows, rowSetting } from './helper';
import type { CheckRow } from './helper';
import { LOOP_MS, carry, holdDrops, laySnare, made, step } from './made_loop';
import type { Made } from './made_loop';

/** What the rounding may leave: a bound of the arithmetic, no number of the game. */
const ROUND = 1e-9;
/** The length of a made ride, in seconds of the loop: the test's own span (the grid's), no number of the game. */
const RIDE_S = 16;
/** The land and the level of the made fight: the first of each. */
const FIRST = 1;
/** The fight asked: the first of the level's list (State.due.bossWarning is an index of it). */
const FIRST_FIGHT = 0;
/** How often a carried weapon's tick is tried again for one place of a stretch: the test's own patience. */
const TRIES = 4;
const NONE = 0;
const WHOLE = 1;
/** A step of the loop. */
const A_TICK = 1;

const STATES = ['walking', 'tell'] as const;
type StateName = (typeof STATES)[number];

interface Slow { until: number; loss: number }

/** One step of a fight, as the giant stood after it; null before it stands in the ring. */
interface Frame {
  tick: number;
  pos: Vec;
  act: string;
  /** True when its place of this step is not its place of the step before. */
  moved: boolean;
  slow: Slow | null;
  root: number;
  frozen: number;
  stun: number;
  mult: number;
  /** The shapes of its own hazards that commit it: in their tell or live (frame.ts, freeze, by `committedNow` of src/sim/contract/state.ts where the fight says nothing). */
  commits: AnyShape[];
  /** The statuses told as laid on it in this step. */
  laid: string[];
}

interface Lay {
  by: string;
  /** True when the control is laid on the very tick the test arms it (a snare, the call). */
  exact: boolean;
  /** True when the test's hand comes after the step and not before it: a call made between two steps. */
  late?: true;
  arm(m: Made, e: Enemy): void;
  /** True when the weapon is laid down the tick its control has landed. */
  down: boolean;
  /** The slow the data asks of a hard body: its loss of speed and its length in ticks. */
  loss: number;
  ticks(m: Made): number;
  /** True for a control that is a Freeze on a body with nothing committed (LR67): the giant is stopped for `ticks`. */
  stops(committed: boolean): boolean;
}

interface Ride { frames: (Frame | null)[]; at: number; threw: string | null }

const far = (a: Vec, b: Vec): number => hypot(a.x - b.x, a.y - b.y);
const same = (a: Vec, b: Vec): boolean => far(a, b) <= ROUND;
const bagOf = (e: Enemy) => e.status as unknown as { frozenUntil?: number; slow?: Slow };

/** A fight of the level's giant before a standing knight. `lay` is armed at step `at` (a carried weapon is taken up there). */
function ride(lay: Lay | null, at: number): Ride {
  const m = made(levelId({ land: FIRST, level: FIRST }), null);
  const { state, ctx } = m.sim;
  state.due.bossWarning = FIRST_FIGHT;
  const out: Ride = { frames: [], at: -1, threw: null };
  let e: Enemy | undefined;
  let was: Vec | null = null;
  try {
    for (let i = 0; i < ctx.ticks(RIDE_S); i++) {
      if (e === undefined && state.boss?.stage === 'fight') {
        e = state.enemies.find((x) => x.id === state.boss!.enemyId);
        if (e === undefined || e.form !== 'giant') throw new Error('the first fight of the level brings no giant');
        // A case asks what a control does, not who lives: its health is made whole before every step.
        m.put.push(e);
      }
      if (e !== undefined && lay !== null && lay.late === undefined && i === at) lay.arm(m, e);
      const before = e === undefined ? null : { slow: bagOf(e).slow?.until ?? NONE, frozen: bagOf(e).frozenUntil ?? NONE };
      const events: SimEvent[] = step(m);
      if (e === undefined || before === null) {
        out.frames.push(null);
        continue;
      }
      if (lay !== null && lay.late && i === at) lay.arm(m, e);
      const body = e;
      const s = bagOf(body).slow;
      const f: Frame = {
        tick: state.clock.tick, pos: { x: body.pos.x, y: body.pos.y }, act: body.act?.state ?? 'move',
        moved: was !== null && !same(was, body.pos),
        slow: s === undefined ? null : { until: s.until, loss: s.loss },
        root: sharedStatus(body).rootUntil ?? NONE, frozen: bagOf(body).frozenUntil ?? NONE, stun: body.stunUntil, mult: body.slowMult,
        commits: state.hazards.filter((h) => h.ownerId === body.id && h.owner === body.owner && (h.phase === 'tell' || h.phase === 'live')).map((h) => JSON.parse(JSON.stringify(h.shape)) as AnyShape),
        laid: events.filter((ev) => ev.type === 'statusLaid' && ev.id === body.id).map((ev) => (ev as { status: string }).status),
      };
      out.frames.push(f);
      was = f.pos;
      if (lay !== null && out.at < 0 && i >= at && ((f.slow?.until ?? NONE) > before.slow || f.frozen > before.frozen)) {
        out.at = i;
        if (lay.down) {
          state.build.weapons = [];
          m.modules.weapons.rebuild(state, ctx);
          m.slot = null;
        }
      }
    }
  } catch (err) {
    out.threw = err instanceof Error ? `${err.message} at step ${out.frames.length}` : String(err);
  }
  return out;
}

const snares: CheckRow = checkRows('iron_snares')[0]!;
const horn: CheckRow = checkRows('frost_horn').find((r) => r.form === 'evolved')!;
const hard = settingNumber('hard_body_control_slow');

const LAYS: Lay[] = [
  {
    by: 'the root of the Iron Snares', exact: true, down: false,
    arm: (m, e) => {
      carry(m, { id: 'iron_snares', rank: snares.rank, form: snares.form });
      holdDrops(m);
      laySnare(m, { x: e.pos.x, y: e.pos.y });
    },
    // frame.ts, root: "hard_body_control_slow for half the root instead" (the share is elite_push_root_share).
    loss: hard, ticks: (m) => m.sim.ctx.ticks(rowSetting('w_snares_root_s', snares) * settingNumber('elite_push_root_share')),
    stops: () => false,
  },
  {
    by: 'the Freeze of frost_horn, evolved', exact: false, down: true,
    arm: (m) => void carry(m, { id: 'frost_horn', rank: horn.rank, form: horn.form }),
    // frame.ts, freeze: the resisted length (boss_freeze_resistance of status_freeze_s), a stop or the slow.
    loss: hard, ticks: (m) => m.sim.ctx.ticks(settingNumber('status_freeze_s') * settingNumber('boss_freeze_resistance')),
    stops: (committed) => !committed,
  },
  {
    by: 'the call weapons.freeze', exact: true, late: true, down: false,
    arm: (m, e) => m.modules.weapons.freeze!(m.sim.state, m.sim.ctx, e.id, settingNumber('phial_freeze_s'), settingNumber('phial_hard_body_slow'), settingNumber('phial_hard_body_slow_s'), PICKUP.phial),
    loss: settingNumber('phial_hard_body_slow'), ticks: (m) => m.sim.ctx.ticks(settingNumber('phial_hard_body_slow_s')),
    stops: () => false,
  },
];

const TWIN = ride(null, -1);
const shows: Record<StateName, (f: Frame) => boolean> = {
  // It walks: its place moves, and nothing of its own is committed.
  walking: (f) => f.act === 'move' && f.moved && f.commits.length === NONE,
  // Its tell stands: a hazard of its own commits it.
  tell: (f) => f.act === 'tell' && f.commits.length > NONE,
};

interface Stretch { state: StateName; first: number; last: number }
const STRETCHES: Stretch[] = [];
for (const state of STATES) {
  const first = TWIN.frames.findIndex((f) => f !== null && shows[state](f));
  if (first < 0) continue;
  let last = first;
  while (last + A_TICK < TWIN.frames.length && shows[state](TWIN.frames[last + A_TICK]!)) last += A_TICK;
  STRETCHES.push({ state, first, last });
}

const asTwin = (g: Ride, upTo: number): boolean => {
  for (let i = 0; i <= upTo; i++) {
    const a = g.frames[i];
    const b = TWIN.frames[i];
    if ((a === null) !== (b === null) || a === undefined || b === undefined) return false;
    if (a !== null && b !== null && (!same(a.pos, b.pos) || a.act !== b.act)) return false;
  }
  return true;
};

/** The fight in which the lay's control lands inside the stretch, the fight the twin's until then; null when the test finds none. */
function find(s: Stretch, lay: Lay): Ride | null {
  const good = (r: Ride): boolean => r.threw !== null || (r.at >= s.first && r.at <= s.last && asTwin(r, r.at));
  const tried: number[] = [];
  for (const place of [Math.floor((s.first + s.last) / 2), s.first, s.last]) {
    let lead = NONE;
    for (let n = 0; n < TRIES; n++) {
      const at = Math.max(NONE, place - lead);
      if (tried.includes(at)) break;
      tried.push(at);
      const got = ride(lay, at);
      if (good(got)) return got;
      if (lay.exact || got.at < 0) break;
      lead = got.at - at;
    }
  }
  return null;
}

interface Cell { s: Stretch; lay: Lay; got: Ride; ticks: number }
const CELLS: Cell[] = [];
const UNREACHED: string[] = [];
{
  const m = made(levelId({ land: FIRST, level: FIRST }), null);
  for (const s of STRETCHES) {
    for (const lay of LAYS) {
      const got = find(s, lay);
      if (got === null) UNREACHED.push(`${lay.by} in the state '${s.state}'`);
      else CELLS.push({ s, lay, got, ticks: lay.ticks(m) });
    }
  }
}

function faults(c: Cell): string[] {
  const { s, lay, got } = c;
  if (got.threw !== null) return [`threw: ${got.threw}`];
  const out: string[] = [];
  const g = got.frames;
  const t = TWIN.frames;
  const at = got.at;
  const now = g[at]!;
  const until = now.tick + c.ticks;
  const live = g.filter((f): f is Frame => f !== null);
  // No root is ever laid on it: "none on a giant or a boss" (BALANCE-build.md l.106).
  if (live.some((f) => f.root > NONE || f.laid.includes('root'))) out.push('a root is laid on the giant');
  if (lay.stops(s.state === 'tell')) {
    // LR67: with nothing committed the Freeze stops it, for the resisted length.
    if (now.frozen !== until || now.stun < until) out.push(`with nothing committed it is frozen to tick ${now.frozen} and stopped to ${now.stun}; the resisted length ends at ${until}`);
    if (now.slow !== null) out.push('with nothing committed it is slowed and not stopped');
    // AS BUILT (work/reports/weapons_helper.md, HELPER ROWS 7, finding 3): the move of the tick it is laid on is made.
    for (let i = at + A_TICK; i < at + c.ticks && i < g.length; i++) {
      if (!same(g[i]!.pos, now.pos)) {
        out.push(`stopped, it moves (step ${i - at} of ${c.ticks - A_TICK})`);
        break;
      }
    }
    if (!g.some((f, i) => i >= at + c.ticks && f !== null && !same(f.pos, now.pos))) out.push('it never walks again after the stop');
    return out;
  }
  // The hard slow: no stop, the data's loss, the data's length.
  if (live.some((f) => f.frozen > NONE || f.laid.includes('freeze'))) out.push('a Freeze is laid on the giant');
  if (now.stun !== t[at]!.stun) out.push(`it is stopped to tick ${now.stun}, the twin's ${t[at]!.stun}`);
  if (now.slow === null) return [...out, 'no slow is laid'];
  if (Math.abs(now.slow.loss - lay.loss) > ROUND) out.push(`the slow's loss is ${now.slow.loss}, the data's ${lay.loss}`);
  if (now.slow.until !== until) out.push(`the slow ends at tick ${now.slow.until}; the data's length ${c.ticks} ends it at ${until}`);
  // The loss is written as the body's slowMult by the statuses' turn of the next tick, and stands while the slow does.
  for (let i = at + A_TICK; i < g.length; i++) {
    const f = g[i]!;
    const want = f.tick < until ? WHOLE - lay.loss : WHOLE;
    if (Math.abs(f.mult - want) > ROUND) {
      out.push(`its slowMult is ${f.mult} at tick ${f.tick}, ${f.tick < until ? 'inside' : 'after'} the slow that ends at ${until}: ${want} is the data's`);
      break;
    }
  }
  if (s.state === 'walking') {
    // The boss's own stride reads it (src/sim/boss/index.ts, paceOf by slowMult): the second step after is the twin's less the loss.
    const i = at + A_TICK + A_TICK;
    const a = g[i]!;
    const b = t[i]!;
    if (a.act === 'move' && b.act === 'move' && b.moved && i <= s.last) {
      const want = far(b.pos, t[i - A_TICK]!.pos) * (WHOLE - lay.loss);
      const has = far(a.pos, g[i - A_TICK]!.pos);
      if (Math.abs(has - want) > ROUND) out.push(`slowed, its step is ${has.toFixed(5)} L; the twin's less the loss is ${want.toFixed(5)} L`);
    } else out.push('the test reads no step of its walk inside the slow');
  }
  if (s.state === 'tell') {
    // "No slow shortens an attack warning or changes its aim or floor geometry" (BALANCE-build.md l.96): its
    // strike comes on the twin's step, and what commits it is the twin's shape for shape through the slow.
    const first = (r: readonly (Frame | null)[]): number => r.findIndex((f, i) => i >= at && f !== null && f.act !== 'tell');
    if (first(g) !== first(t)) out.push(`the slow moves the warning: the tell ends at step ${first(g)}, the twin's at ${first(t)}`);
    for (let i = at; i < g.length && g[i]!.tick < until; i++) {
      if (JSON.stringify(g[i]!.commits) !== JSON.stringify(t[i]!.commits)) {
        out.push(`the slow changes what its attack lays: step ${i}`);
        break;
      }
    }
  }
  return out;
}

describe('BUILD-53 point 7 (e): the hard slow, laid by a weapon\'s own word on the real giant of land 1\'s first fight', () => {
  it('finds the giant walking and telling, and brings every lay to it in both', () => {
    console.log(`HARD SLOW: ${CELLS.length} cells: ${LAYS.length} lays by ${STRETCHES.length} states (${STRETCHES.map((s) => `${s.state} ${s.first}-${s.last}`).join(', ')}), less ${UNREACHED.length} not reached${UNREACHED.length > NONE ? `: ${UNREACHED.join('; ')}` : ''}`);
    expect(TWIN.threw).toBeNull();
    expect(STRETCHES.map((s) => s.state)).toEqual([...STATES]);
    expect(UNREACHED).toEqual([]);
  }, LOOP_MS);

  it.each(CELLS.map((c) => [`${c.lay.by} in the state '${c.s.state}' (step ${c.got.at}): ${c.lay.stops(c.s.state === 'tell') ? 'nothing committed, it is stopped for the resisted length' : `it takes a slow of ${c.lay.loss} for ${c.ticks} ticks, no root and no stop`}`, c] as const))('%s', (_name, c) => {
    const got = faults(c);
    if (got.length > NONE) console.log(`RED ${_name}: ${got.join(' | ')}`);
    expect(got).toEqual([]);
  }, LOOP_MS);
});
