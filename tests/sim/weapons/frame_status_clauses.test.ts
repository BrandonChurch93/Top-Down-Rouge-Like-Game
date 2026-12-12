// THE STATUSES' TURN AND THEIR READS, CLAUSE BY CLAUSE: src/sim/weapons/frame.ts, tickStatuses, endDots,
// openSmites, statusRow, showStatuses, ownNumber and ownList (l.1435 to l.1652 of the file on main 567ee9a4).
// The part the weapons builder gave this hand on Dec 11, 2026, 10:33 AM MT (his own: l.951 to l.1418, in
// frame_clauses.test.ts), so that no cut is written twice.
//
// WHAT IS HELD, each by the plan's line or the file's own sentence it stands under:
//   - game-plan/BALANCE-build.md l.83 to l.91 (the statuses' rows): a Bleed and a Burn pay a share of their
//     basis every status_dot_tick_s, "a tick at the expiry is paid before the mark ends"; a mark ends on the
//     tick its time is up (`until > tick`, as every clock of the build is read);
//   - l.87, l.172: Chill's stacks add their slows, a weakened stack its share of one; the greatest single
//     slow counts, and a root is the whole of it;
//   - game-plan/ENEMIES-lords.md l.38 (the contract's row R111): the Bleed and the Burn end at a lord's
//     gate, also where the gate is crossed by a status's own tick, and nothing else of the bag is touched;
//   - Contract 3 (E14, W4): what a body shows, in the order of SHOWN_STATUSES, absent when none; a status
//     the body starts to show is told laid once, by the first that laid it; Smite on its tick alone;
//   - row O2008: the read of the row under a boss's bar.
//
// HOW: a bed with no weapon firing; the statuses are laid by the frame's own hands (addBleed, addBurn,
// addChill, addRot, addShock, freeze, root, slow), the clock is set by the test's hand, and the turn
// (tickStatuses) and the showing (showStatuses) are called as step 7 calls them. The bag of a body is read
// by its keys where no other reader shows a clause (as gate_dots.test.ts reads it).
// WHERE THE TEST'S HAND DOES WHAT THE LOOP DOES NOT, it is said at the test: a turn that comes late (the
// clock moved on by more than one tick between two turns), and a mark read on the tick of its end before
// the turn has taken it off.
//
// THE PROBE (the weapons builder's cuts5.py, 103 hand-written changes of those lines, one at a time, against
// this file alone; MEASURED Dec 11, 2026): 99 of the 103 turn it red. The other four change nothing a caller
// can see, and no test of them is honest: (1) l.1446, the passing-by of an empty bag (the whole reading gives the same: no slow);
// (2) l.1483, `!s.chill ||` (a Chill list that ended leaves an empty list of shares, which `every` passes);
// (3) l.1517, the emptying of the Burn's list in endDots (the Burn is taken off the bag on the next line,
// and no loop stands over that list); (4) l.1617, the passing-by of the common body in showStatuses (the
// whole reading shows nothing and tells nothing).
//
// No number of the game is typed here: every one is read from the data or computed from the settings. Every
// loop has a bound.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { SettingName } from '../../../src/data/index';
import { LAID_STATUSES, SHOWN_STATUSES, sharedStatus } from '../../../src/sim/contract/index';
import type { DataId, EnemiesModule, Enemy, LaidStatus, ShownStatus, SimEvent } from '../../../src/sim/contract/index';
import {
  ROW_STATUSES, addBleed, addBurn, addChill, addRot, addShock, endDots, freeze, noteSmite, openSmites, ownList, ownNumber,
  root, showStatuses, slow, statusRow, tickStatuses,
} from '../../../src/sim/weapons/frame';
import type { Fire, RowStatus } from '../../../src/sim/weapons/frame';
import { checkRows, rowSetting, still, testEnemies, weaponFixture } from './helper';
import type { Landed, WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: at
// least 60,000 for a test that reads the data's files). No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

/** The two that lay: ids of weapons of the armoury, as names of who laid a status. */
const SOURCE: DataId = 'greatsword';
const OTHER: DataId = 'fireball';
const row = checkRows(SOURCE)[0]!;
/** A basis of a Bleed and of a Burn: a weapon's own hit, read from its row. */
const basis = rowSetting('w_greatsword_damage', row);

const tickS = settingNumber('status_dot_tick_s');
const bleedShare = settingNumber('status_bleed_dps_share');
const burnShare = settingNumber('status_burn_dps_share');
const slowAStack = settingNumber('status_chill_slow_per_stack');
const toFreeze = settingNumber('status_chill_stacks_to_freeze');
/** A slow a weapon lays: the one the plan gives a hard body in the place of a hold. */
const aSlow = settingNumber('hard_body_control_slow');

/** The test's own two: a half and a pair. No number of the game. */
const HALF = 2;
const PAIR = 2;

/** The stand-in of a lord's gate (as gate_dots.test.ts has it): the next damage on the body crosses it. */
interface Gate { id: number; armed: boolean; crossed: number }

interface Bed { fx: WeaponFixture; hits: Landed[]; gate: Gate }

/**
 * A bed with no weapon firing. Its enemies are the tests' own (helper.ts, testEnemies) with a gate on one
 * body: while it is armed, the damage that comes next on that body crosses it, and the weapons' endDots is
 * called before the damage call returns, as the lords' gate() does (src/sim/boss/lords/frame.ts).
 */
function bed(): Bed {
  const hits: Landed[] = [];
  const gate: Gate = { id: -1, armed: false, crossed: 0 };
  const base = testEnemies(hits);
  const enemies: EnemiesModule = {
    ...base,
    damage(state, ctx, sent) {
      const result = base.damage(state, ctx, sent);
      const e = state.enemies.find((b) => b.id === sent.enemyId);
      if (e && gate.armed && e.id === gate.id) {
        gate.armed = false;
        gate.crossed += 1;
        endDots(e);
      }
      return result;
    },
  };
  const fx = weaponFixture(SOURCE, row.rank, row.form, { modules: { enemies } });
  fx.state.build.weapons = [];
  return { fx, hits, gate };
}

/** A still body a way off the knight. */
const body = (fx: WeaponFixture, form: Enemy['form'] = 'regular'): Enemy => still(fx, Math.min(fx.state.view.w, fx.state.view.h) / (PAIR * PAIR), 0, form);

/** A weapon's hand at this tick. */
function fireOf(fx: WeaponFixture, id: DataId = SOURCE): Fire {
  return { state: fx.state, ctx: fx.ctx, slot: fx.slot, own: {}, id, key: id, prefix: 'w', now: fx.state.clock.tick, d: fx.state.build.derived, evolved: false };
}

const now = (fx: WeaponFixture) => fx.state.clock.tick;
/** The clock set by the test's hand. */
const at = (fx: WeaponFixture, tick: number) => { fx.state.clock.tick = tick; };
/** The statuses' turn of this tick, as step 7 calls it before the weapons'. */
const turn = (fx: WeaponFixture) => tickStatuses(fx.state, fx.ctx);
/** Every tick's turn from the next tick to `to`, as the loop has them. The bound: `to` itself. */
function walk(fx: WeaponFixture, to: number): void {
  for (let tick = now(fx) + 1; tick <= to; tick++) {
    at(fx, tick);
    turn(fx);
  }
}
/** The turn of `tick` alone, the clock set there by hand. */
function turnAt(fx: WeaponFixture, tick: number): void {
  at(fx, tick);
  turn(fx);
}

type Laid = Extract<SimEvent, { type: 'statusLaid' }>;
/** The showing of this tick, as step 7 ends with it; what it told laid. */
function show(fx: WeaponFixture): Laid[] {
  fx.ctx.takeEvents();
  showStatuses(fx.state, fx.ctx);
  return fx.ctx.takeEvents().filter((e): e is Laid => e.type === 'statusLaid');
}

/** The ticks of statuses sent to a body, in order. */
const paid = (hits: Landed[], e: Enemy) => hits.filter((h) => h.enemyId === e.id && h.kind === 'status');
const keys = (e: Enemy) => Object.keys(e.status).sort();
/** One tick of a status of the basis, by the plan's row: basis x share x the tick's seconds. */
const aTick = (share: number, of = basis) => of * share * tickS;

/** The marks a body holds for a time: the key of each in the bag, and the hand that lays it and says the tick it ends on. */
interface Mark { key: string; lay: (fx: WeaponFixture, e: Enemy, by?: DataId) => number }
const life = (fx: WeaponFixture, name: SettingName) => now(fx) + fx.ctx.ticks(settingNumber(name));
const MARKS: Record<RowStatus | 'slow' | 'root', Mark> = {
  bleed: { key: 'bleed', lay: (fx, e, by) => { addBleed(fireOf(fx, by), e, basis, settingNumber('status_bleed_s')); return life(fx, 'status_bleed_s'); } },
  burn: { key: 'burn', lay: (fx, e, by) => { addBurn(fireOf(fx, by), e, basis); return life(fx, 'status_burn_s'); } },
  chill: { key: 'chill', lay: (fx, e, by) => { addChill(fireOf(fx, by), e); return life(fx, 'status_chill_s'); } },
  rot: { key: 'rot', lay: (fx, e, by) => { addRot(fireOf(fx, by), e, settingNumber('status_rot_s')); return life(fx, 'status_rot_s'); } },
  shock: { key: 'shock', lay: (fx, e, by) => { addShock(fireOf(fx, by), e); return life(fx, 'status_shock_s'); } },
  slow: { key: 'slow', lay: (fx, e, by) => { const until = life(fx, 'status_chill_s'); slow(fireOf(fx, by), e, aSlow, until); return until; } },
  root: { key: 'rootUntil', lay: (fx, e, by) => { root(fireOf(fx, by), e, settingNumber('status_chill_s')); return life(fx, 'status_chill_s'); } },
};
const MARK_NAMES = Object.keys(MARKS) as (keyof typeof MARKS)[];

describe('tickStatuses, the bodies it tends (frame.ts l.1442 to l.1449)', () => {
  it('passes a gone body by: its bag and its slow stand as they were, where its twin on the field is slowed', () => {
    const { fx } = bed();
    const [gone, twin] = [body(fx), body(fx)];
    for (const e of [gone, twin]) MARKS.slow.lay(fx, e);
    gone.gone = true;
    const before = gone.slowMult;
    turnAt(fx, now(fx) + 1);
    expect(twin.slowMult).toBe(1 - aSlow);
    expect(gone.slowMult).toBe(before);
    expect(keys(gone)).toEqual([MARKS.slow.key]);
  });

  it('writes a body with nothing in its bag whole of speed, whatever stood there', () => {
    const { fx } = bed();
    const e = body(fx);
    // By the test's hand: a slow no mark of the bag stands for.
    e.slowMult = 1 - aSlow;
    turn(fx);
    expect(e.slowMult).toBe(1);
  });
});

describe('tickStatuses, the Bleed (BALANCE-build.md l.83; frame.ts l.1450 to l.1463)', () => {
  it('pays nothing on the tick it is laid, then one tick a period, each the basis by its share by the period, under the weapon that laid it', () => {
    const { fx, hits } = bed();
    const e = body(fx);
    const start = now(fx);
    const every = fx.ctx.ticks(tickS);
    MARKS.bleed.lay(fx, e);
    turn(fx);
    expect(paid(hits, e)).toEqual([]);
    walk(fx, start + PAIR * every);
    expect(paid(hits, e).map((h) => h.tick)).toEqual([start + every, start + PAIR * every]);
    for (const h of paid(hits, e)) {
      expect(h.amount).toBe(aTick(bleedShare));
      expect(h.weapon).toBe(SOURCE);
      expect(h.crit).toBe(false);
    }
  });

  it('pays the tick at its expiry and ends there: the mark stands on the tick before, and nothing is left in the bag on the tick of its end', () => {
    const { fx, hits } = bed();
    const e = body(fx);
    const start = now(fx);
    const every = fx.ctx.ticks(tickS);
    // A made life of a pair of periods: its last tick falls on its expiry.
    addBleed(fireOf(fx), e, basis, tickS * PAIR);
    const until = start + fx.ctx.ticks(tickS * PAIR);
    expect(until).toBe(start + PAIR * every);
    walk(fx, until - 1);
    expect(keys(e)).toEqual([MARKS.bleed.key]);
    expect(statusRow(e, now(fx)).stand).toEqual(['bleed']);
    walk(fx, until);
    expect(paid(hits, e).map((h) => h.tick)).toEqual([start + every, until]);
    expect(e.status).toEqual({});
  });

  it('pays no tick past its end, also where the turn comes late (the clock moved on by the test\'s hand between two turns)', () => {
    const { fx, hits } = bed();
    const e = body(fx);
    const start = now(fx);
    const every = fx.ctx.ticks(tickS);
    // A made life of a period and a half: the second tick would fall past its end.
    const length = fx.ctx.ticks(tickS + tickS / HALF);
    if (!(length > every && length < PAIR * every)) throw new Error('the made life is not between one period and two');
    addBleed(fireOf(fx), e, basis, tickS + tickS / HALF);
    walk(fx, start + every);
    expect(paid(hits, e).length).toBe(1);
    expect(keys(e)).toEqual([MARKS.bleed.key]);
    // The late turn: no turn between, the clock on the tick the second would have been due.
    turnAt(fx, start + PAIR * every);
    expect(paid(hits, e).length).toBe(1);
    expect(e.status).toEqual({});
  });

  it('a body a Bleed\'s tick kills is sent no other tick of that turn: not its second Bleed\'s, not its Burn\'s', () => {
    const { fx, hits } = bed();
    const e = body(fx);
    const start = now(fx);
    const every = fx.ctx.ticks(tickS);
    addBleed(fireOf(fx), e, basis, settingNumber('status_bleed_s'), PAIR);
    MARKS.burn.lay(fx, e, OTHER);
    walk(fx, start + every - 1);
    expect(paid(hits, e)).toEqual([]);
    // Less health than one tick takes.
    e.hp = aTick(bleedShare) / HALF;
    walk(fx, start + every);
    expect(e.gone).toBe(true);
    expect(paid(hits, e).map((h) => h.weapon)).toEqual([SOURCE]);
  });

  it('a body at no health that its owner has not taken yet is sent no tick, of a Bleed or of a Burn', () => {
    const { fx, hits } = bed();
    const e = body(fx);
    const start = now(fx);
    MARKS.bleed.lay(fx, e);
    MARKS.burn.lay(fx, e, OTHER);
    e.hp = 0;
    walk(fx, start + fx.ctx.ticks(tickS));
    expect(e.gone).toBe(false);
    expect(paid(hits, e)).toEqual([]);
  });
});

describe('tickStatuses, the Burn (BALANCE-build.md l.86; frame.ts l.1464 to l.1478)', () => {
  it('pays nothing on the tick it is laid, then one tick a period, each the basis by its share by the period, under the weapon that laid it', () => {
    const { fx, hits } = bed();
    const e = body(fx);
    const start = now(fx);
    const every = fx.ctx.ticks(tickS);
    MARKS.burn.lay(fx, e);
    turn(fx);
    expect(paid(hits, e)).toEqual([]);
    walk(fx, start + PAIR * every);
    expect(paid(hits, e).map((h) => h.tick)).toEqual([start + every, start + PAIR * every]);
    for (const h of paid(hits, e)) {
      expect(h.amount).toBe(aTick(burnShare));
      expect(h.weapon).toBe(SOURCE);
    }
  });

  it('pays every tick of its life, the one at its expiry among them, and ends there: burning the tick before, nothing left in the bag on the tick of its end', () => {
    const { fx, hits } = bed();
    const e = body(fx);
    const start = now(fx);
    const every = fx.ctx.ticks(tickS);
    const until = MARKS.burn.lay(fx, e);
    walk(fx, until - 1);
    expect(keys(e)).toEqual(['burn', 'burning']);
    expect(sharedStatus(e).burning).toBe(true);
    walk(fx, until);
    // Every period that ends inside the life, the life's own end counted in.
    const due: number[] = [];
    for (let tick = start + every; tick <= until; tick += every) due.push(tick);
    expect(due.length).toBeGreaterThan(0);
    expect(paid(hits, e).map((h) => h.tick)).toEqual(due);
    expect(e.status).toEqual({});
  });

  it('the first of the Burns that have not ended pays, also where the turn comes late: a stronger one whose time is up before the tick is due is passed over for the weaker that stands', () => {
    const { fx, hits } = bed();
    const e = body(fx);
    const start = now(fx);
    const every = fx.ctx.ticks(tickS);
    if (!(every > 1)) throw new Error('a period of one tick leaves no room between two ticks of the cadence');
    // The cadence is the first Burn's; the strong one is laid a tick off it, so its end falls between two ticks of the cadence.
    addBurn(fireOf(fx, OTHER), e, basis / (PAIR * PAIR));
    at(fx, start + 1);
    turn(fx);
    const strongEnds = MARKS.burn.lay(fx, e, SOURCE);
    walk(fx, start + every);
    // The weaker, laid later: it outlasts the strong one.
    addBurn(fireOf(fx, OTHER), e, basis / HALF);
    // The last tick of the cadence the strong one stands on: the tick before its end, where its life is a whole count of periods.
    const lastOnTime = strongEnds - 1;
    if ((lastOnTime - start) % every !== 0) throw new Error('the Burn\'s life is no whole count of periods: the case is not made');
    walk(fx, lastOnTime);
    expect(paid(hits, e).at(-1)).toMatchObject({ tick: lastOnTime, weapon: SOURCE, amount: aTick(burnShare) });
    // The late turn: none on the tick the strong one ends; the clock on the next tick of the cadence.
    turnAt(fx, lastOnTime + every);
    expect(paid(hits, e).at(-1)).toMatchObject({ tick: lastOnTime + every, weapon: OTHER, amount: aTick(burnShare, basis / HALF) });
  });
});

describe('tickStatuses and endDots at a lord\'s gate (ENEMIES-lords.md l.38; the contract\'s row R111; frame.ts l.1459, l.1510 to l.1521)', () => {
  it('a Bleed\'s tick that crosses the gate ends every Bleed and the Burn there: the turn goes on, no other tick of them is sent, none is left in the bag', () => {
    const { fx, hits, gate } = bed();
    const e = body(fx, 'boss');
    const start = now(fx);
    addBleed(fireOf(fx), e, basis, settingNumber('status_bleed_s'), PAIR);
    MARKS.burn.lay(fx, e, OTHER);
    MARKS.rot.lay(fx, e);
    walk(fx, start + fx.ctx.ticks(tickS) - 1);
    gate.id = e.id;
    gate.armed = true;
    expect(() => walk(fx, start + fx.ctx.ticks(tickS))).not.toThrow();
    expect(gate.crossed).toBe(1);
    expect(paid(hits, e).map((h) => h.weapon)).toEqual([SOURCE]);
    expect(keys(e)).toEqual([MARKS.rot.key]);
  });

  it('a Burn\'s tick that crosses the gate ends the Burn there: nothing of it is left in the bag, and the body counts as burning no more', () => {
    const { fx, hits, gate } = bed();
    const e = body(fx, 'boss');
    const start = now(fx);
    MARKS.burn.lay(fx, e);
    gate.id = e.id;
    gate.armed = true;
    walk(fx, start + fx.ctx.ticks(tickS));
    expect(gate.crossed).toBe(1);
    expect(paid(hits, e).length).toBe(1);
    expect(e.status).toEqual({});
    walk(fx, start + PAIR * fx.ctx.ticks(tickS));
    expect(paid(hits, e).length).toBe(1);
  });

  it('endDots by itself takes the Bleed, the Burn and the burning off the bag, touches nothing else of it, sends no event and pays no tick', () => {
    const { fx, hits } = bed();
    const e = body(fx);
    for (const name of MARK_NAMES) MARKS[name].lay(fx, e);
    const rest = Object.fromEntries(Object.entries(e.status).filter(([key]) => key !== 'bleed' && key !== 'burn' && key !== 'burning'));
    const kept = JSON.stringify(rest);
    expect(keys(e)).toEqual([...MARK_NAMES.map((name) => MARKS[name].key), 'burning'].sort());
    fx.ctx.takeEvents();
    endDots(e);
    expect('bleed' in e.status).toBe(false);
    expect('burn' in e.status).toBe(false);
    expect('burning' in e.status).toBe(false);
    expect(sharedStatus(e).burning).toBeUndefined();
    expect(JSON.stringify(e.status)).toBe(kept);
    expect(fx.ctx.takeEvents()).toEqual([]);
    expect(hits).toEqual([]);
  });
});

describe('tickStatuses, the ends of the marks (`until > tick`; frame.ts l.1479 to l.1493)', () => {
  for (const name of MARK_NAMES) {
    it(`${name}: stands in the bag on the tick before its end and is off it on the tick of its end, the bag empty again`, () => {
      const { fx } = bed();
      const e = body(fx);
      const until = MARKS[name].lay(fx, e);
      expect(until).toBeGreaterThan(now(fx) + 1);
      turnAt(fx, until - 1);
      expect(Object.keys(e.status)).toContain(MARKS[name].key);
      turnAt(fx, until);
      // The dots' own ticks are the two tests' above; here the end alone is read.
      expect(Object.keys(e.status)).not.toContain(MARKS[name].key);
      expect(e.status).toEqual({});
      expect(e.slowMult).toBe(1);
    });
  }

  it('a Freeze: the hold ends on its tick and leaves the time the body cannot be frozen again, which ends on its own tick; the stacks it took leave no list behind', () => {
    const { fx } = bed();
    const e = body(fx);
    const start = now(fx);
    freeze(fireOf(fx), e);
    const thaw = start + fx.ctx.ticks(settingNumber('status_freeze_s'));
    const free = thaw + fx.ctx.ticks(settingNumber('status_freeze_immunity_s'));
    turnAt(fx, thaw - 1);
    expect(keys(e)).toEqual(['freezeImmuneUntil', 'frozenUntil']);
    turnAt(fx, thaw);
    expect(keys(e)).toEqual(['freezeImmuneUntil']);
    turnAt(fx, free - 1);
    expect(keys(e)).toEqual(['freezeImmuneUntil']);
    turnAt(fx, free);
    expect(e.status).toEqual({});
  });
});

describe('tickStatuses, the slow it writes (BALANCE-build.md l.87, l.172; frame.ts l.1494 to l.1498)', () => {
  it('Chill alone: each stack that stands takes its slow, two take two', () => {
    const { fx } = bed();
    const e = body(fx);
    MARKS.chill.lay(fx, e);
    turnAt(fx, now(fx) + 1);
    expect(e.slowMult).toBe(1 - slowAStack);
    MARKS.chill.lay(fx, e);
    turnAt(fx, now(fx) + 1);
    expect(e.slowMult).toBe(1 - PAIR * slowAStack);
  });

  it('a weapon\'s slow alone takes its loss; a root alone takes all', () => {
    const { fx } = bed();
    const [slowed, rooted] = [body(fx), body(fx)];
    MARKS.slow.lay(fx, slowed);
    MARKS.root.lay(fx, rooted);
    turnAt(fx, now(fx) + 1);
    expect(slowed.slowMult).toBe(1 - aSlow);
    expect(rooted.slowMult).toBe(0);
  });

  it('the greatest single slow counts and no sum: a stack of Chill and a weapon\'s slow together take the greater of the two', () => {
    const { fx } = bed();
    const e = body(fx);
    MARKS.chill.lay(fx, e);
    MARKS.slow.lay(fx, e);
    expect(aSlow).not.toBe(slowAStack);
    turnAt(fx, now(fx) + 1);
    expect(e.slowMult).toBe(1 - Math.max(slowAStack, aSlow));
  });

  it('a loss over the whole leaves no speed, never one under none', () => {
    const { fx } = bed();
    const e = body(fx);
    // A made loss: the whole and a stack's slow more.
    slow(fireOf(fx), e, 1 + slowAStack, life(fx, 'status_chill_s'));
    turnAt(fx, now(fx) + 1);
    expect(e.slowMult).toBe(0);
  });

  it('a weakened stack takes its share of a stack\'s slow; when it ends the whole stack beside it takes a whole one, and the shares are kept no longer', () => {
    const { fx } = bed();
    const e = body(fx);
    // The weakened one first, the whole one a tick later: the weakened ends first.
    addChill(fireOf(fx), e, 1, { share: 1 / HALF });
    const weakEnds = life(fx, 'status_chill_s');
    turnAt(fx, now(fx) + 1);
    expect(e.slowMult).toBe(1 - slowAStack / HALF);
    addChill(fireOf(fx), e);
    turnAt(fx, now(fx) + 1);
    expect(e.slowMult).toBe(1 - (1 / HALF + 1) * slowAStack);
    expect(keys(e)).toEqual(['chill', 'chillShare']);
    turnAt(fx, weakEnds - 1);
    expect(e.slowMult).toBe(1 - (1 / HALF + 1) * slowAStack);
    turnAt(fx, weakEnds);
    expect(e.slowMult).toBe(1 - slowAStack);
    expect(keys(e)).toEqual(['chill']);
    expect(statusRow(e, now(fx)).chill).toBe(1);
  });
});

describe('statusRow, the read of the row under a boss\'s bar (row O2008; frame.ts l.1554 to l.1598)', () => {
  for (const name of ROW_STATUSES) {
    it(`${name}: stands on the tick before its end and not on the tick of its end, also where no turn has taken the mark off the bag yet`, () => {
      const { fx } = bed();
      const e = body(fx);
      const until = MARKS[name].lay(fx, e);
      expect(statusRow(e, until - 1).stand).toEqual([name]);
      expect(Object.keys(e.status)).toContain(MARKS[name].key);
      expect(statusRow(e, until).stand).toEqual([]);
    });
  }

  it('a body that is gone reads none, whatever stands in its bag', () => {
    const { fx } = bed();
    const e = body(fx);
    for (const name of ROW_STATUSES) MARKS[name].lay(fx, e);
    expect(statusRow(e, now(fx))).toEqual({ stand: [...ROW_STATUSES], chill: 1 });
    e.gone = true;
    expect(statusRow(e, now(fx))).toEqual({ stand: [], chill: 0 });
  });

  it('the stacks of Chill it counts are the ones that stand: one that ends on the tick is counted no more', () => {
    const { fx } = bed();
    const e = body(fx);
    const firstEnds = MARKS.chill.lay(fx, e);
    at(fx, now(fx) + 1);
    const secondEnds = MARKS.chill.lay(fx, e);
    expect(secondEnds).toBe(firstEnds + 1);
    expect(statusRow(e, firstEnds - 1).chill).toBe(PAIR);
    expect(statusRow(e, firstEnds).chill).toBe(1);
    expect(statusRow(e, secondEnds).chill).toBe(0);
  });
});

/** What a body shows for each mark laid alone on a body no turn has slowed yet. */
const ALONE: { name: ShownStatus; lay: (fx: WeaponFixture, e: Enemy) => void }[] = [
  ...ROW_STATUSES.map((name) => ({ name, lay: (fx: WeaponFixture, e: Enemy) => { MARKS[name].lay(fx, e); } })),
  { name: 'frozen', lay: (fx, e) => freeze(fireOf(fx), e) },
  { name: 'root', lay: (fx, e) => { MARKS.root.lay(fx, e); } },
];

describe('showStatuses, what a body shows (Contract 3, E14; frame.ts l.1609 to l.1629)', () => {
  for (const { name, lay } of ALONE) {
    it(`${name} alone, on a body whose speed is whole: the body shows it and nothing beside it, no slow`, () => {
      const { fx } = bed();
      const e = body(fx);
      lay(fx, e);
      expect(e.slowMult).toBe(1);
      show(fx);
      expect(e.shown).toEqual([name]);
    });
  }

  it('a Freeze laid before the statuses\' turn of its tick, as another step\'s is (the turn takes the empty list of the stacks it took off the bag): the body shows frozen, and it is told laid', () => {
    const { fx } = bed();
    const e = body(fx);
    freeze(fireOf(fx), e);
    turn(fx);
    expect(keys(e)).toEqual(['freezeImmuneUntil', 'frozenUntil']);
    expect(e.slowMult).toBe(1);
    expect(show(fx)).toMatchObject([{ id: e.id, status: 'freeze', weapon: SOURCE }]);
    expect(e.shown).toEqual(['frozen']);
  });

  it('every mark at once is shown in the order of the contract', () => {
    const { fx } = bed();
    const e = body(fx);
    for (const name of MARK_NAMES) MARKS[name].lay(fx, e);
    noteSmite(e);
    turnAt(fx, now(fx) + 1);
    show(fx);
    expect(e.shown).toEqual(SHOWN_STATUSES.filter((name) => name !== 'frozen'));
  });

  it('a gone body is passed by: nothing is written on it', () => {
    const { fx } = bed();
    const e = body(fx);
    MARKS.bleed.lay(fx, e);
    e.gone = true;
    show(fx);
    expect(e.shown).toBeUndefined();
  });

  it('a weapon\'s slow alone, once the turn has written it: the body shows slow', () => {
    const { fx } = bed();
    const e = body(fx);
    MARKS.slow.lay(fx, e);
    turnAt(fx, now(fx) + 1);
    show(fx);
    expect(e.shown).toEqual(['slow']);
  });

  it('a mark that ended is taken off: what the body shows is absent again, no empty list and no stale one', () => {
    const { fx } = bed();
    const e = body(fx);
    const until = MARKS.shock.lay(fx, e);
    show(fx);
    expect(e.shown).toEqual(['shock']);
    turnAt(fx, until);
    expect(e.status).toEqual({});
    show(fx);
    expect('shown' in e).toBe(false);
  });

  it('Smite is shown on the tick a hit took it and on that tick alone; one noted before the weapons\' turn opens is not shown', () => {
    const { fx } = bed();
    const e = body(fx);
    noteSmite(e);
    show(fx);
    expect(e.shown).toEqual(['smite']);
    at(fx, now(fx) + 1);
    show(fx);
    expect(e.shown).toBeUndefined();
    noteSmite(e);
    openSmites();
    show(fx);
    expect(e.shown).toBeUndefined();
  });

  for (const name of ['frozen', 'root'] as const) {
    it(`${name}: shown on the tick before its end and not on the tick of its end, also where no turn has taken it off the bag yet`, () => {
      const { fx } = bed();
      const e = body(fx);
      const start = now(fx);
      ALONE.find((one) => one.name === name)!.lay(fx, e);
      const until = start + fx.ctx.ticks(settingNumber(name === 'frozen' ? 'status_freeze_s' : 'status_chill_s'));
      at(fx, until - 1);
      show(fx);
      expect(e.shown).toEqual([name]);
      at(fx, until);
      show(fx);
      expect(e.shown).toBeUndefined();
    });
  }
});

/** Each status the contract tells laid, laid on a body by a hand of the frame. */
const LAYS: Record<LaidStatus, (fx: WeaponFixture, e: Enemy, by?: DataId) => void> = {
  bleed: (fx, e, by) => { MARKS.bleed.lay(fx, e, by); },
  burn: (fx, e, by) => { MARKS.burn.lay(fx, e, by); },
  chill: (fx, e, by) => { MARKS.chill.lay(fx, e, by); },
  freeze: (fx, e, by) => freeze(fireOf(fx, by), e),
  shock: (fx, e, by) => { MARKS.shock.lay(fx, e, by); },
  rot: (fx, e, by) => { MARKS.rot.lay(fx, e, by); },
  root: (fx, e, by) => { MARKS.root.lay(fx, e, by); },
};

describe('showStatuses, the status told laid (Contract 3, W4; frame.ts l.1630 to l.1637)', () => {
  for (const status of LAID_STATUSES) {
    it(`${status}: told once, on the tick the body starts to show it, under the weapon that laid it`, () => {
      const { fx } = bed();
      const e = body(fx);
      LAYS[status](fx, e);
      expect(show(fx)).toMatchObject([{ id: e.id, status, weapon: SOURCE }]);
      at(fx, now(fx) + 1);
      expect(show(fx)).toEqual([]);
    });
  }

  for (const name of ['bleed', 'burn', 'chill', 'rot', 'shock', 'root'] as const) {
    it(`${name}: laid again on a body that shows it still (its time up on this tick, no turn between: by the test's hand, as a Shock a hit spent and a weapon laid again inside one tick) is not told again`, () => {
      const { fx } = bed();
      const e = body(fx);
      const until = MARKS[name].lay(fx, e);
      expect(show(fx).map((told) => told.status)).toEqual([name]);
      at(fx, until);
      LAYS[name](fx, e, OTHER);
      expect(show(fx)).toEqual([]);
      expect(e.shown).toContain(name);
    });
  }

  it('the stacks of Chill a Freeze takes on the tick they are laid are told as the Freeze alone', () => {
    const { fx } = bed();
    const e = body(fx);
    addChill(fireOf(fx), e, toFreeze);
    expect(show(fx).map((told) => told.status)).toEqual(['freeze']);
    expect(e.shown).toEqual(['frozen']);
  });

  it('who laid a status is forgotten once it is shown: a status that ended and is laid again by another is told under the other', () => {
    const { fx } = bed();
    const e = body(fx);
    const until = MARKS.shock.lay(fx, e, SOURCE);
    expect(show(fx)).toMatchObject([{ status: 'shock', weapon: SOURCE }]);
    turnAt(fx, until);
    expect(show(fx)).toEqual([]);
    at(fx, until + 1);
    MARKS.shock.lay(fx, e, OTHER);
    expect(show(fx)).toMatchObject([{ status: 'shock', weapon: OTHER }]);
  });
});

describe('ownNumber and ownList, the readers of a weapon\'s own bag (frame.ts l.1643 to l.1652)', () => {
  // Made values of a made bag: no number of the game.
  const KEPT = 7;
  const ELSE = 11;

  it('ownNumber gives the number that stands under the name, and the other where none stands or what stands is no number', () => {
    expect(ownNumber({ at: KEPT }, 'at', ELSE)).toBe(KEPT);
    expect(ownNumber({ at: 0 }, 'at', ELSE)).toBe(0);
    expect(ownNumber({}, 'at', ELSE)).toBe(ELSE);
    expect(ownNumber({ at: 'seven' }, 'at', ELSE)).toBe(ELSE);
    expect(ownNumber({ at: null }, 'at', ELSE)).toBe(ELSE);
  });

  it('ownList gives the list that stands under the name, itself; where none stands it makes one, keeps it under the name and gives the same again', () => {
    const list = [KEPT];
    const own = { marks: list };
    expect(ownList<number>(own, 'marks')).toBe(list);
    expect(own.marks).toEqual([KEPT]);
    const bare: Record<string, number[] | string> = { word: 'none' };
    const made = ownList<number>(bare, 'marks');
    expect(made).toEqual([]);
    expect(bare['marks']).toBe(made);
    made.push(ELSE);
    expect(ownList<number>(bare, 'marks')).toBe(made);
    // What stands under the name and is no list gives way to one.
    const instead = ownList<number>(bare, 'word');
    expect(instead).toEqual([]);
    expect(bare['word']).toBe(instead);
  });
});
