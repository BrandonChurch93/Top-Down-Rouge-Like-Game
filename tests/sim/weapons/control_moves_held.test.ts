// A FREEZE OR A ROOT OF L TICKS HOLDS L LESS 1 MOVES, AND NOT ONE MORE (the keeper's row O1386, a pick of
// the weapons' builder ruled STANDS AS BUILT by the lead; taken by floor reader 10 by rule 24 (6), Dec 11,
// 2026, with the weapons' builder's yes of 12:37 PM MT: "Your new file under tests/sim/weapons by your hand
// is fine"). A HOLDING test: tests alone, no file of the build touched.
// THE PICK, in the doc of `tickStatuses` (src/sim/weapons/frame.ts): "a control of L ticks that a weapon
// lays in step 7 of tick N stands until tick N + L, read as every clock of the build is (`until > tick`).
// The bodies' move of tick N is made before step 7, so a Freeze holds the L - 1 moves of the ticks N + 1 to
// N + L - 1, and the next move is L ticks after the last." And of a root: "a root, a Chill or a slow laid
// on tick N is written to slowMult by the turn of N + 1 and a walk reads it from N + 2; it leaves slowMult
// a tick late the same way, so it holds L - 1 walks as a Freeze does, one tick later."
// WHY THIS FILE (READ on main 567ee9a4, Dec 11, 2026): the test the row names,
// ./made_7c_freeze_under_ground.test.ts, says in its own header that it "takes either count (the Freeze's
// ticks, or one fewer)". The grid, ./made_7e_grid.test.ts, reads of a Freeze that the body's place stands
// for its ticks less one and that the ride after is the twin's; of a ROOT it reads that the place stands
// through the root's last tick and asks no step on which the walk must be made again, so a root that held
// one walk more would pass it. Here both are counted to the step, each side: the last move made before the
// hold, every move held, and the first move made after it.
// THE BED is ./made_loop.ts: the real loop with every module of the registry but the director, a rider who
// stands, the start's window stood out; the first body of the first land's roster put a quarter of the
// view's width before him on his way forward, as the grid puts it, on the land's first level. THE TWIN is
// the same ride with no weapon. Each control is laid BY A WEAPON'S OWN WORD in the loop's step 7:
//   - the root: one snare of the Iron Snares' own drop, of the first row of the plan's check, carried to
//     the body's place and armed at once (made_loop.ts, laySnare); the knight's own drops are held;
//   - the Freeze: the Frost Horn of the evolved row of the plan's check, taken up when the arrival's grace
//     is out and laid down on the step its Freeze has landed, so that one Freeze is read.
// A MOVE HELD is a step on which the body's place is the place of the step before, to the last bit.
// No number of the game is typed: the lengths are the data's, read by name, and the state's.
// PRINT_HELD=1 prints what each ride measured.
import { describe, expect, it } from 'vitest';
import { rosters, settingNumber } from '../../../src/data/index';
import { levelId, sharedStatus } from '../../../src/sim/contract/index';
import type { Enemy, SimEvent, Vec } from '../../../src/sim/contract/index';
import { bodyId } from '../../../src/sim/enemies/index';
import { wayForward } from '../../../src/sim/weapons/frame';
import { checkRows, rowSetting } from './helper';
import type { CheckRow } from './helper';
import { LOOP_MS, carry, holdDrops, laySnare, levelTicks, made, put, standOutStart, step, whole } from './made_loop';
import type { Made } from './made_loop';

/** The test's own words, no numbers of the game: none, one tick of the loop, twice, a quarter, the first of a list. */
const NONE = 0;
const A_TICK = 1;
const TWICE = 2;
const QUARTER = 4;
const FIRST = 1;
/** The time limit of each test of this file, in milliseconds: the bed's own, it steps the real loop. */
const RIDE_MS = LOOP_MS;

const SNARES = 'iron_snares';
const HORN = 'frost_horn';
const snares: CheckRow = checkRows(SNARES)[NONE]!;
const horn: CheckRow = checkRows(HORN).find((r) => r.form === 'evolved')!;

type Control = 'root' | 'freeze';
interface Frame { tick: number; pos: Vec; act: string; root: number; frozen: number; gone: boolean }
interface Ride { frames: Frame[]; told: SimEvent[]; at: number; length: number; wanted: number }

const bagOf = (e: Enemy) => e.status as unknown as { frozenUntil?: number };
const same = (a: Vec, b: Vec): boolean => a.x === b.x && a.y === b.y;
const until = (f: Frame, control: Control): number => (control === 'root' ? f.root : f.frozen);

/**
 * One ride of the body before the standing rider. `control` null: the twin, ridden `steps` steps. Else the
 * control's weapon is brought when the arrival's grace is out, and the ride goes on twice the control's
 * length and a tick past the step it landed on (`at`; -1 where it never landed inside the level's length).
 */
function ride(control: Control | null, steps: number = NONE): Ride {
  const land = rosters[NONE]!;
  const code = `LA${land.number}`;
  const level = levelId({ land: land.number, level: FIRST });
  const m: Made = made(level, null);
  const { state, ctx } = m.sim;
  standOutStart(m);
  const rider = state.rider.pos;
  const way = wayForward(state);
  const near = state.view.w / QUARTER;
  // The body's health is its own times the rider's full health, as the grid's: the case asks what a control
  // holds, not who lives; it is made whole before every step besides (made_loop.ts, step).
  const e = put(m, bodyId(m.sim.data, code, land.bodies[NONE]!.name), { x: rider.x + way.x * near, y: rider.y + way.y * near }, state.rider.maxHp);
  const grace = ctx.ticks(settingNumber('arrival_grace_s'));
  const wanted = control === 'root' ? ctx.ticks(rowSetting('w_snares_root_s', snares)) : ctx.ticks(settingNumber('status_freeze_s'));
  const out: Ride = { frames: [], told: [], at: -1, length: NONE, wanted };
  const most = control === null ? steps : levelTicks(level);
  for (let i = 0; i < most; i += 1) {
    if (control === 'root' && i === grace) {
      carry(m, { id: SNARES, rank: snares.rank, form: snares.form });
      holdDrops(m);
      laySnare(m, { x: e.pos.x, y: e.pos.y });
    }
    if (control === 'freeze' && i === grace) carry(m, { id: HORN, rank: horn.rank, form: horn.form });
    const before = control === null ? NONE : control === 'root' ? sharedStatus(e).rootUntil ?? NONE : bagOf(e).frozenUntil ?? NONE;
    const events = step(m);
    out.told.push(...events.filter((ev) => ev.type === 'statusLaid' && ev.id === e.id));
    const f: Frame = {
      tick: state.clock.tick, pos: { x: e.pos.x, y: e.pos.y }, act: e.act?.state ?? 'move', gone: e.gone,
      root: sharedStatus(e).rootUntil ?? NONE, frozen: bagOf(e).frozenUntil ?? NONE,
    };
    out.frames.push(f);
    if (!whole(e)) throw new Error(`a number of the body that is no finite one at step ${i}`);
    if (control !== null && out.at < 0 && until(f, control) > before) {
      out.at = i;
      out.length = until(f, control) - f.tick;
      // The knight lays his weapon down: one control is read, and not the weapon's next attack.
      state.build.weapons = [];
      m.modules.weapons.rebuild(state, ctx);
      m.slot = null;
    }
    if (out.at >= 0 && i >= out.at + out.length * TWICE + A_TICK) break;
  }
  return out;
}

/** The rides, each ridden once, the first time a test asks for one. */
const ridden = new Map<string, Ride>();
function got(control: Control): Ride {
  if (!ridden.has(control)) ridden.set(control, ride(control));
  return ridden.get(control)!;
}
function twin(): Ride {
  const longest = Math.max(got('root').frames.length, got('freeze').frames.length);
  if (!ridden.has('twin')) ridden.set('twin', ride(null, longest));
  return ridden.get('twin')!;
}

/** The steps after `at` on which the body's place is the place of the step before: the moves held. */
const heldSteps = (g: readonly Frame[], at: number): number[] => g.map((_f, i) => i).filter((i) => i > at && same(g[i]!.pos, g[i - A_TICK]!.pos));

const print = (name: string, x: Ride): void => {
  if (process.env['PRINT_HELD'] !== undefined) console.log(`${name}: landed at step ${x.at}, tick ${x.frames[x.at]?.tick}; its length ${x.length} ticks, the data's ${x.wanted}; moves held, by step after it: ${heldSteps(x.frames, x.at).map((i) => i - x.at).join(' ')}; ${x.frames.length} steps ridden`);
};

describe('row O1386: a control of L ticks laid by a weapon in step 7 holds L less 1 moves, no more and no fewer', () => {
  it('the stage is whole: each control landed once, by its weapon, for the data\'s length, and the twin walks on every step of it that is read', () => {
    for (const [control, id] of [['root', SNARES], ['freeze', HORN]] as const) {
      const x = got(control);
      print(control, x);
      expect(x.at, `${control}: it never landed`).toBeGreaterThan(NONE);
      expect(x.told.map((ev) => (ev.type === 'statusLaid' ? [ev.status, ev.weapon] : [])).filter((p) => p[NONE] === control)).toEqual([[control, id]]);
      expect(x.length).toBe(x.wanted);
      // A hold of fewer than three ticks would hold fewer than two moves, and "one fewer" would read little.
      expect(x.length).toBeGreaterThan(TWICE);
      expect(x.frames.length).toBe(x.at + x.length * TWICE + TWICE);
      expect(x.frames.some((f) => f.gone)).toBe(false);
    }
    // The twin's steps the two clauses below read: from the first lay to the last step the thawed ride is laid
    // beside (the twin's own ride goes on to the rider, where it walks no more: not read).
    const t = twin().frames;
    const from = Math.min(got('root').at, got('freeze').at);
    const last = Math.max(got('root').at + A_TICK, got('freeze').frames.length - got('freeze').length);
    expect(last).toBeGreaterThan(from);
    for (let i = from; i <= last; i += 1) {
      expect([i, t[i]!.act, same(t[i]!.pos, t[i - A_TICK]!.pos), t[i]!.root, t[i]!.frozen]).toEqual([i, 'move', false, NONE, NONE]);
    }
  }, RIDE_MS);

  it('a Freeze: the move of the tick it is laid on is made as the twin\'s; the L less 1 moves after it are held, each one; the move L ticks after the last is made', () => {
    const x = got('freeze');
    const g = x.frames;
    const t = twin().frames;
    const { at, length } = x;
    // To the step it is laid on, that step too, the ride is the twin's: the move of that tick is made before the lay.
    for (let i = 0; i <= at; i += 1) expect([i, g[i]!.pos]).toEqual([i, t[i]!.pos]);
    expect(same(g[at]!.pos, g[at - A_TICK]!.pos)).toBe(false);
    // The moves held, each by its step after the lay: the first to the one before the Freeze's last tick.
    const want = Array.from({ length: length - A_TICK }, (_v, k) => at + A_TICK + k);
    expect(heldSteps(g, at)).toEqual(want);
    expect(heldSteps(g, at).length).toBe(length - A_TICK);
    // The first move after the hold is the twin's first after the lay, and so on: the ride is L less 1 steps later.
    for (let k = A_TICK; at + length - A_TICK + k < g.length; k += 1) {
      const a = g[at + length - A_TICK + k]!;
      const b = t[at + k]!;
      expect([k, a.act, a.pos]).toEqual([k, b.act, b.pos]);
    }
  }, RIDE_MS);

  it('a root: one walk more is made, the twin\'s; the L less 1 walks after it are held, each one; the walk after the root\'s last tick is made', () => {
    const x = got('root');
    const g = x.frames;
    const t = twin().frames;
    const { at, length } = x;
    // To the step after the one it is laid on, the ride is the twin's: the walk of the next tick is made.
    for (let i = 0; i <= at + A_TICK; i += 1) expect([i, g[i]!.pos]).toEqual([i, t[i]!.pos]);
    expect(same(g[at + A_TICK]!.pos, g[at]!.pos)).toBe(false);
    // The walks held, each by its step: from the second after the lay to the root's last tick.
    const want = Array.from({ length: length - A_TICK }, (_v, k) => at + TWICE + k);
    expect(heldSteps(g, at)).toEqual(want);
    expect(heldSteps(g, at).length).toBe(length - A_TICK);
    // A root stops travel and nothing else: the body is in no part of a card through it, and walks on after.
    for (const i of want) expect([i, g[i]!.act]).toEqual([i, 'move']);
    expect(same(g[at + length + A_TICK]!.pos, g[at + length]!.pos)).toBe(false);
  }, RIDE_MS);
});
