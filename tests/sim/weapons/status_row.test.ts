// THE STATUSES OF ONE ENEMY, READ FOR THE ROW UNDER A BOSS'S BAR (row O2008; the lead's order of Dec 8, 2026,
// 3:31 AM MT: "what a binder reads for one enemy: which of Bleed, Burn, Chill, Rot, Shock stand, in the order
// of the contract, and the stacks of Chill. A read alone: no stored ride, hash or recording may move").
// The plan: game-plan/GAME-PLAN-systems.md l.182, "Icons sit in a short row above the foe and under a boss's
// bar"; l.556, the boss bar's "status icons"; game-plan/BALANCE-build.md l.87, Chill "stacks independently".
// FOUND by screens_helper_3 (a reading): the rules hand a binder Enemy.shown and no stacks.
//
// THE READER: src/sim/weapons/frame.ts, statusRow(enemy, now): `stand`, the five that stand on the body in the
// order of the contract's SHOWN_STATUSES; `chill`, the stacks of Chill that stand. It writes nothing.
//
// THE MOST STACKS OF CHILL (the lead's question of the same mail; BALANCE-build.md l.87, "consume all on
// Freeze ... During Freeze do not apply Chill; during immunity existing Chill works, with a 2-stack max and
// newest replacing earliest expiry"): one fewer than status_chill_stacks_to_freeze, on a plain body, a giant,
// a boss and a lord alike, also while it cannot be frozen again and also where a hard body under a tell of its
// own takes the slow in place of the Freeze.
//
// RED FIRST on the src with no reader. Beds on the view of 1 BY NAME (helper.ts, BED_VIEW; made_loop.ts): no
// test here is about the view. Every loop has a bound. No number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { SHOWN_STATUSES, addHazard } from '../../../src/sim/contract/index';
import type { Enemy } from '../../../src/sim/contract/index';
import { ROW_STATUSES, addBleed, addBurn, addChill, addRot, addShock, statusRow, wayForward } from '../../../src/sim/weapons/frame';
import type { Fire, RowStatus } from '../../../src/sim/weapons/frame';
import { checkRows, rowSetting, run, still, weaponFixture } from './helper';
import type { WeaponFixture } from './helper';
import { LOOP_MS, firstOf, levelTicks, made, put, standOutStart, step } from './made_loop';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37): the
// last test rides the real loop.
vi.setConfig({ testTimeout: LOOP_MS });

const SOURCE = 'greatsword';
const row = checkRows(SOURCE)[0]!;
const basis = rowSetting('w_greatsword_damage', row);
const toFreeze = settingNumber('status_chill_stacks_to_freeze');
/** The most stacks of Chill that stand on a body: one fewer than a Freeze needs (BALANCE-build.md l.87). */
const MOST = toFreeze - 1;
/** The class word of a lord (src/sim/contract/types.ts, EnemyForm: "a lord is form 'boss' with hpClass 'Lord'"). */
const LORD = 'Lord';

/** A bed with no weapon firing: the statuses are laid by the test's hand, the body a way off the knight. */
function bed(): WeaponFixture {
  const fx = weaponFixture(SOURCE, row.rank, row.form);
  fx.state.build.weapons = [];
  return fx;
}

const body = (fx: WeaponFixture, form: Enemy['form'] = 'regular'): Enemy => still(fx, Math.min(fx.state.view.w, fx.state.view.h) / 4, 0, form);

function fireOf(fx: WeaponFixture): Fire {
  return { state: fx.state, ctx: fx.ctx, slot: fx.slot, own: {}, id: SOURCE, key: SOURCE, prefix: 'w', now: fx.state.clock.tick, d: fx.state.build.derived, evolved: false };
}

/** Each of the five laid by the frame's own hand, as a weapon lays it. */
const LAYS: Record<RowStatus, (fx: WeaponFixture, e: Enemy) => void> = {
  bleed: (fx, e) => addBleed(fireOf(fx), e, basis, settingNumber('status_bleed_s')),
  burn: (fx, e) => addBurn(fireOf(fx), e, basis),
  chill: (fx, e) => addChill(fireOf(fx), e),
  rot: (fx, e) => addRot(fireOf(fx), e, settingNumber('status_rot_s')),
  shock: (fx, e) => addShock(fireOf(fx), e),
};

/** The row as a binder reads it after a step: on the tick the rules wrote the body's `shown` on. */
const read = (fx: WeaponFixture, e: Enemy) => statusRow(e, fx.state.clock.tick);

/** The five of the row among what the body shows (Enemy.shown, written by the rules at the end of step 7). */
const shownOfRow = (e: Enemy): string[] => (e.shown ?? []).filter((s) => (ROW_STATUSES as readonly string[]).includes(s));

/** The settings of the lives of the five (BALANCE-build.md l.83 to l.91). */
const LIVES = ['status_bleed_s', 'status_burn_s', 'status_chill_s', 'status_rot_s', 'status_shock_s'] as const;

/** The big bodies the order names, and a plain one beside them. */
const BODIES: { name: string; make: (fx: WeaponFixture) => Enemy }[] = [
  { name: 'a plain body', make: (fx) => body(fx) },
  { name: 'a giant', make: (fx) => body(fx, 'giant') },
  { name: 'a boss', make: (fx) => body(fx, 'boss') },
  { name: 'a lord', make: (fx) => { const e = body(fx, 'boss'); e.hpClass = LORD; return e; } },
];

/** A hazard of the body's own in its tell: the committed tell under which a hard body takes a slow for a Freeze (frame.ts, freeze). */
function commit(fx: WeaponFixture, e: Enemy, forTicks: number): void {
  const now = fx.state.clock.tick;
  addHazard(fx.state, {
    ownerId: e.id, owner: e.owner, attack: 'test-attack', class: 'Hit', phase: 'tell', shape: { kind: 'circle', x: e.pos.x, y: e.pos.y, r: 0 },
    liveAt: now + forTicks, endAt: now + forTicks, once: false, own: {},
  });
}

describe('the statuses of one enemy for the row under a boss\'s bar: which of the five stand, in the contract\'s order', () => {
  it('the five of the row are Bleed, Burn, Chill, Rot and Shock, in the order the contract shows them in', () => {
    expect([...ROW_STATUSES].sort()).toEqual(Object.keys(LAYS).sort());
    expect(ROW_STATUSES).toEqual(SHOWN_STATUSES.filter((s) => (ROW_STATUSES as readonly string[]).includes(s)));
  });

  it('a body with none laid reads none, and no stack of Chill', () => {
    const fx = bed();
    const e = body(fx);
    run(fx, 1);
    expect(read(fx, e)).toEqual({ stand: [], chill: 0 });
  });

  it.each(Object.keys(LAYS) as RowStatus[])('%s laid alone stands alone, on the tick it is laid and on the tick after', (name) => {
    const fx = bed();
    const e = body(fx);
    LAYS[name](fx, e);
    expect(read(fx, e).stand).toEqual([name]);
    run(fx, 1);
    expect(read(fx, e).stand).toEqual([name]);
    expect(read(fx, e).chill).toBe(name === 'chill' ? 1 : 0);
  });

  it('all five laid, in every order of laying, stand in the contract\'s order, as the body shows them', () => {
    const names = Object.keys(LAYS) as RowStatus[];
    for (let turn = 0; turn < names.length; turn++) {
      const fx = bed();
      const e = body(fx);
      for (let i = 0; i < names.length; i++) LAYS[names[(i + turn) % names.length]!](fx, e);
      // Step 7 writes what the body shows; the row is read on that tick (the bed's `run` then counts the clock on).
      const at = fx.state.clock.tick;
      run(fx, 1);
      expect(statusRow(e, at).stand).toEqual(ROW_STATUSES);
      expect(statusRow(e, at).stand).toEqual(shownOfRow(e));
    }
  });

  it('a status that has run out stands no longer: each of the five leaves the row on the tick it leaves what the body shows', () => {
    const fx = bed();
    const e = body(fx);
    for (const name of ROW_STATUSES) LAYS[name](fx, e);
    const longest = Math.max(...LIVES.map((s) => fx.ctx.ticks(settingNumber(s))));
    const left = new Set<string>();
    for (let i = 0; i <= longest + 1; i++) {
      const at = fx.state.clock.tick;
      run(fx, 1);
      expect(statusRow(e, at).stand, `tick ${at}`).toEqual(shownOfRow(e));
      for (const name of ROW_STATUSES) if (!statusRow(e, at).stand.includes(name)) left.add(name);
    }
    expect([...left].sort()).toEqual([...ROW_STATUSES].sort());
    expect(read(fx, e)).toEqual({ stand: [], chill: 0 });
  });

  it('a body that is gone reads none', () => {
    const fx = bed();
    const e = body(fx);
    for (const name of ROW_STATUSES) LAYS[name](fx, e);
    e.gone = true;
    expect(read(fx, e)).toEqual({ stand: [], chill: 0 });
  });

  it('A READ ALONE: the reader writes nothing on the body and nothing in the state', () => {
    const fx = bed();
    const e = body(fx);
    for (const name of ROW_STATUSES) LAYS[name](fx, e);
    run(fx, 1);
    const before = JSON.stringify(fx.state);
    const first = read(fx, e);
    expect(read(fx, e)).toEqual(first);
    expect(JSON.stringify(fx.state)).toBe(before);
    // What it hands is the reader's own: a binder that writes on it writes on no list of the rules.
    first.stand.length = 0;
    expect(read(fx, e).stand).toEqual(ROW_STATUSES);
  });
});

describe('the stacks of Chill of one enemy', () => {
  it('the bed is the one named: a Freeze needs more than one stack', () => {
    expect(MOST).toBeGreaterThan(0);
  });

  it.each(BODIES)('$name: each stack short of a Freeze is counted, and the stack that makes the Freeze takes them all', ({ make }) => {
    const fx = bed();
    const e = make(fx);
    for (let k = 1; k <= MOST; k++) {
      LAYS.chill(fx, e);
      expect(read(fx, e)).toEqual({ stand: ['chill'], chill: k });
    }
    LAYS.chill(fx, e);
    expect(read(fx, e)).toEqual({ stand: [], chill: 0 });
    run(fx, 1);
    expect(e.shown).toContain('frozen');
    expect(read(fx, e).chill).toBe(0);
  });

  it('a stack counts until its own time is out: of two laid apart the first leaves and the second stands on', () => {
    const fx = bed();
    const e = body(fx);
    const life = fx.ctx.ticks(settingNumber('status_chill_s'));
    const apart = Math.floor(life / 2);
    expect(apart).toBeGreaterThan(0);
    expect(MOST).toBeGreaterThan(1);
    LAYS.chill(fx, e);
    run(fx, apart);
    LAYS.chill(fx, e);
    expect(read(fx, e).chill).toBe(1 + 1);
    run(fx, life - apart);
    expect(read(fx, e)).toEqual({ stand: ['chill'], chill: 1 });
    run(fx, apart);
    expect(read(fx, e)).toEqual({ stand: [], chill: 0 });
  });

  it.each(BODIES.flatMap((b) => [{ ...b, tell: false }, { ...b, tell: true }]))('THE MOST, $name (under a tell of its own: $tell): a stack laid on every tick through a Freeze, the time it cannot be frozen again and a stack\'s life after it: never more than one fewer than a Freeze needs, and that many while it cannot be frozen again', ({ make, tell }) => {
    const fx = bed();
    const e = make(fx);
    const span = fx.ctx.ticks(settingNumber('status_freeze_s')) + fx.ctx.ticks(settingNumber('status_freeze_immunity_s')) + fx.ctx.ticks(settingNumber('status_chill_s'));
    if (tell) commit(fx, e, span + 1);
    let most = 0;
    let mostImmune = 0;
    let immuneTicks = 0;
    let freezes = 0;
    for (let i = 0; i < span; i++) {
      const immuneBefore = Number(e.status['freezeImmuneUntil'] ?? 0) > fx.state.clock.tick;
      LAYS.chill(fx, e);
      const now = read(fx, e).chill;
      const immune = Number(e.status['freezeImmuneUntil'] ?? 0) > fx.state.clock.tick;
      if (immune && !immuneBefore) freezes += 1;
      most = Math.max(most, now);
      if (immune) {
        immuneTicks += 1;
        mostImmune = Math.max(mostImmune, now);
      }
      const at = fx.state.clock.tick;
      run(fx, 1);
      expect(statusRow(e, at).chill, `tick ${at}`).toBe(now);
      expect(statusRow(e, at).stand.includes('chill'), `tick ${at}`).toBe(now > 0);
      expect(shownOfRow(e).includes('chill'), `tick ${at}`).toBe(now > 0);
    }
    // The case is the one named: it froze (or took the slow that stands in for it), and stood a time it could not be frozen again.
    expect(freezes).toBeGreaterThan(0);
    expect(immuneTicks).toBeGreaterThan(0);
    expect(most).toBe(MOST);
    expect(mostImmune).toBe(MOST);
  });
});

/** The weapon of the real loop's case: the Longbow, which lays Chill from its first rank (GAME-PLAN-systems.md l.175). */
const BOW = 'longbow';
/** The body it shoots: the first Swarmer of the rosters, on the level its row says it is first met on. */
const FOE = firstOf('Swarmer');

describe('THE REAL LOOP: the row of a body on every tick of a ride with the Longbow', () => {
  it('a Swarmer put before the standing knight, the Longbow at its first row: on every tick the row of every body is the five of what it shows, its Chill stands exactly where it counts a stack, and none counts more than one fewer than a Freeze needs; the ride held a body at the most and a body Frozen, and the read moved no body', () => {
    const bow = checkRows(BOW)[0]!;
    const m = made(FOE.level, { id: BOW, rank: bow.rank, form: bow.form });
    const { state, ctx } = m.sim;
    standOutStart(m);
    const way = wayForward(state);
    const off = Math.min(state.view.w, state.view.h) / 4;
    put(m, FOE.body, { x: state.rider.pos.x + way.x * off, y: state.rider.pos.y + way.y * off });
    // Once a body has stood at the most and one has Frozen, the ride goes on for a Freeze, the time it cannot be
    // frozen again and a stack's life.
    let left = ctx.ticks(settingNumber('status_freeze_s')) + ctx.ticks(settingNumber('status_freeze_immunity_s')) + ctx.ticks(settingNumber('status_chill_s'));
    const most = levelTicks(FOE.level);
    let turns = 0;
    let rows = 0;
    let top = 0;
    let topImmune = 0;
    let frozen = 0;
    while (left > 0) {
      if (turns >= most) throw new Error(`no body stood at ${MOST} stacks of Chill and Froze in the ${most} ticks of the level ${FOE.level}`);
      turns += 1;
      step(m);
      const stepped = JSON.stringify(state.enemies);
      for (const e of state.enemies) {
        if (e.gone) continue;
        const r = statusRow(e, state.clock.tick);
        const where = `body ${e.id}, tick ${state.clock.tick}`;
        rows += 1;
        expect(r.stand, where).toEqual(shownOfRow(e));
        expect(r.chill > 0, where).toBe(r.stand.includes('chill'));
        expect(r.chill, where).toBeLessThanOrEqual(MOST);
        top = Math.max(top, r.chill);
        if (Number(e.status['freezeImmuneUntil'] ?? 0) > state.clock.tick) topImmune = Math.max(topImmune, r.chill);
        if (e.shown?.includes('frozen')) {
          frozen += 1;
          expect(r.chill, where).toBe(0);
        }
      }
      // A read alone: the bodies stand to the letter as the step left them.
      expect(JSON.stringify(state.enemies)).toBe(stepped);
      if (top === MOST && frozen > 0) left -= 1;
    }
    expect(rows).toBeGreaterThan(0);
    expect(top).toBe(MOST);
    expect(topImmune).toBe(MOST);
    expect(frozen).toBeGreaterThan(0);
  });
});
