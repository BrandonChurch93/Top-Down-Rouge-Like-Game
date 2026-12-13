// ROW O827, ITS FOURTH CLAUSE: THE "SAFE" OF A MINUTE'S OPTIONAL SLOT (game-plan/ENEMIES-behaviours.md l.645:
// "An optional slot with no safe eligible body stays empty").
// RULED by the lead to the enemies' builder, Dec 10, 2026, 8:47 AM MT, as the owner gives his words: "SAFE
// there is the plans own Keep a way out (l.39, with D5 and D9 by l.33 for what a safe route has to prove) as
// built, asked when an optional slot is resolved; no new rule and no new number; an optional slot with no safe
// eligible body stays empty (l.645)". LENT to the weapons' helper by the enemies' builder with his yes, Dec 10,
// 2026, 9:00 AM MT; his bounds: "safe is asked of the rider's way-out through ctx.modules (never a second
// measure, never an import of src/sim/rider)".
// AS MAIN 57b00891 STOOD (src/sim/director/plan-of-level.ts l.386 to l.389, a PICK): "the plan gives no test
// of safe a slot could be asked ... nothing of an optional slot than the rule of its roles": an optional slot
// sent whether the knight had a way out or none.
// HELD HERE:
//  - the shares (l.647; BALANCE.md l.221, "A slot the filter leaves empty is set to 0 and the rest scaled back
//    to 100, in the same order"): with no way out the row's optional slot is at nought and every other slot
//    keeps its own weight; a minute with no optional slot that sends is untouched; the flock takes no second
//    slot beside it;
//  - the step: the director asks the rider's own way out (the contract's `wayOut`, nothing laid: an arrival
//    lays no damage shape), only on a tick whose optional slot would send, and tells nothing of it (the
//    teller is a start's, and an arrival starts no attack); with none, no body of the optional slot arrives
//    and the others still do; with one, or with a rider that has no such door, the slot sends; a way out that
//    comes back brings the slot back on that tick.
// Every number is read from the data or from the plan of the minute; none is typed. The level and the minute
// are found, not named: the first minute of the first level whose plan holds an optional slot that sends.
import { describe, expect, it } from 'vitest';
import { levels, roleCaps } from '../../../src/data/index';
import type { MinuteRow } from '../../../src/data/index';
import { levelId, makeFixture, stubRider } from '../../../src/sim/contract/index';
import type { Ctx, LaidShape, LevelData, RiderModule, SpawnRequest, State, WayOut } from '../../../src/sim/contract/index';
import { LIVE_NONE, director, liveShares, minutePlan, mixOf, rowsOfLevel } from '../../../src/sim/director/index';
import type { LiveNow, MinutePlan } from '../../../src/sim/director/index';
import { enemies } from '../../../src/sim/enemies/index';
import { LEVEL_RIDE_LIMIT_MS, makeBed, mine } from './driver';

const { data } = makeFixture();
const S_PER_MIN = 60;
const all: LevelData[] = levels.flatMap((land) => land.levels.map((l) => data.level(levelId({ land: land.number, level: l.level }))));
/** Every minute of every level with its plan, where the plan holds a row. */
const minutes: { level: LevelData; minute: number; plan: MinutePlan; row: MinuteRow }[] = all.flatMap((level) =>
  rowsOfLevel(level).map((row) => ({ level, minute: row.startS / S_PER_MIN, plan: minutePlan(data, level, row.startS / S_PER_MIN), row })));
/** The slots of a plan the row writes as optional, by their place in `plan.slots`. */
const optionalOf = (plan: MinutePlan, row: MinuteRow): number[] => plan.slots.map((s, i) => (row.slots[s.nth - 1]?.optional === true ? i : -1)).filter((i) => i >= 0);
const withOptional = minutes.filter((m) => optionalOf(m.plan, m.row).length > 0);
const sum = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);
/** The field with no way out for the knight, and whatever else stands. */
const shut = (over: Partial<LiveNow> = {}): LiveNow => ({ ...LIVE_NONE, ...over, noWayOut: true } as LiveNow);

describe('O827, clause four: the shares of a tick with no way out (l.645, l.647)', () => {
  it('the plan\'s own rows hold optional slots that send, and minutes that hold none', () => {
    expect(withOptional.length).toBeGreaterThan(0);
    expect(minutes.length).toBeGreaterThan(withOptional.length);
  });

  it('"An optional slot with no safe eligible body stays empty": it is at nought, and the rest keep their own weights, scaled back to one', () => {
    for (const m of withOptional) {
      const what = `${m.level.id} minute ${m.minute}`;
      const gone = optionalOf(m.plan, m.row);
      const kept = m.plan.slots.map((s, i) => (gone.includes(i) ? 0 : s.share));
      const got = liveShares(m.plan, shut());
      expect(got.length, what).toBe(kept.length);
      got.forEach((w, i) => expect(w, `${what}, slot ${i}`).toBeCloseTo(sum(kept) > 0 ? kept[i]! / sum(kept) : 0));
      for (const i of gone) expect(got[i], what).toBe(0);
      expect(mixOf(got), what).not.toBe(mixOf(liveShares(m.plan, LIVE_NONE)));
    }
  });

  it('a minute with no optional slot that sends is as the plan gives it, way out or none; and with a way out every minute is', () => {
    for (const m of minutes.filter((x) => !withOptional.includes(x))) expect(liveShares(m.plan, shut()), `${m.level.id} minute ${m.minute}`).toEqual(m.plan.slots.map((s) => s.share));
    for (const m of minutes) expect(liveShares(m.plan, { ...LIVE_NONE, noWayOut: false } as LiveNow)).toEqual(liveShares(m.plan, LIVE_NONE));
  });

  it('l.649: the flock takes no second slot where the optional slot is already at nought', () => {
    let full = 0;
    for (const m of withOptional) {
      const sending = liveShares(m.plan, shut()).filter((w) => w > 0).length;
      // The block had no room for the flock before; with its optional slot at nought it has.
      if (m.plan.slots.length + roleCaps().eventRolePlaces <= m.plan.roleCap || sending + roleCaps().eventRolePlaces > m.plan.roleCap) continue;
      full += 1;
      expect(liveShares(m.plan, shut({ flock: true })), `${m.level.id} minute ${m.minute}`).toEqual(liveShares(m.plan, shut()));
    }
    expect(full).toBeGreaterThan(0);
  });
});

describe('O827, clause four: the director asks the rider\'s way out for an optional slot (l.39, l.645)', () => {
  /** The first minute of the first level whose plan holds an optional slot that sends. */
  const m = withOptional[0]!;
  const slot = optionalOf(m.plan, m.row)[0]!;
  const startS = m.minute * S_PER_MIN;
  const A_WAY: WayOut = { place: { x: 0, y: 0 }, at: 0, still: true };
  /** The parts the last case cuts the minute into: a count of the test's own, no number of the game. */
  const HALVES = 2;

  interface Ridden { asks: { tick: number; wave: number; laid: number }[]; told: number; born: number[]; state: State; startTick: number }
  /**
   * The level ridden to the end of the minute with a rider whose way out is `answer`'s (no door at all where
   * `answer` is null): what the director asked inside its own step, what it told, and the slot of each body
   * the waves asked for in the minute (the contract's SpawnRequest.slot, the slot's place in the plan).
   */
  function ride(answer: ((state: State, ctx: Ctx) => WayOut | null) | null): Ridden {
    let inside = false;
    const asks: Ridden['asks'] = [];
    let told = 0;
    const rider: RiderModule = answer === null ? stubRider : {
      ...stubRider,
      wayOut(state: State, ctx: Ctx, laid: readonly LaidShape[]): WayOut | null {
        if (inside) asks.push({ tick: state.clock.tick, wave: state.clock.wave, laid: laid.length });
        return answer(state, ctx);
      },
      tellWayOut(): void {
        if (inside) told += 1;
      },
    };
    const watched: typeof director = { ...director, spawn(state, ctx) { inside = true; try { director.spawn(state, ctx); } finally { inside = false; } } };
    let counting = false;
    const born: number[] = [];
    const counted: typeof enemies = {
      ...enemies,
      spawn(state: State, ctx: Ctx, req: SpawnRequest) {
        if (counting && req.form === 'regular' && req.slot >= 0) born.push(req.slot);
        return enemies.spawn(state, ctx, req);
      },
    };
    const bed = makeBed({ start: { level: m.level.id }, modules: { rider, director: watched, enemies: counted } });
    // The ordinary bodies are taken off as they come, so the field stays thin and the cap of the field
    // holds no arrival back (the way of ./minute-live.test.ts, the gold runner's ride).
    const thin = (state: State): void => {
      for (const e of mine(state)) if (e.form === 'regular') bed.sim.modules.enemies.remove(state, bed.sim.ctx, e.id, 'silent');
    };
    bed.toWave(startS, thin);
    expect(bed.state.run.end, 'the ride reaches the minute').toBeNull();
    expect(bed.state.clock.minute).toBe(m.minute);
    counting = true;
    bed.toWave(startS + S_PER_MIN - 1, thin);
    expect(bed.state.clock.minute).toBe(m.minute);
    return { asks, told, born, state: bed.state, startTick: bed.sim.ctx.ticks(startS) };
  }
  /** The ride with a way out through the whole minute, ridden once for the cases that ask it. */
  let kept: Ridden | null = null;
  const open = (): Ridden => (kept ??= ride(() => A_WAY));
  const ofSlot = (r: Ridden): number => r.born.filter((at) => at === slot).length;
  const others = (r: Ridden): number => r.born.filter((at) => at !== slot).length;

  it('with no way out through the minute no body of the optional slot arrives, the other slots still send, and the bag holds the mix', () => {
    const r = ride(() => null);
    expect(ofSlot(r)).toBe(0);
    expect(others(r)).toBeGreaterThan(0);
    expect((r.state.director.own as { mix?: string }).mix).toBe(mixOf(liveShares(m.plan, shut())));
  }, LEVEL_RIDE_LIMIT_MS);

  it('with a way out the optional slot sends, as it does for a rider that has no such door, and the bag holds no mix', () => {
    const none = ride(null);
    expect(ofSlot(none)).toBeGreaterThan(0);
    expect(ofSlot(open())).toBe(ofSlot(none));
    expect(others(open())).toBe(others(none));
    expect((open().state.director.own as { mix?: string }).mix).toBeUndefined();
    expect(none.asks).toEqual([]);
  }, LEVEL_RIDE_LIMIT_MS);

  it('the way out is asked with nothing laid, only where an optional slot would send, and the director tells nothing of it', () => {
    const r = open();
    expect(r.asks.length).toBeGreaterThan(0);
    expect(r.asks.filter((a) => a.laid > 0)).toEqual([]);
    // No tick of a minute whose plan holds no optional slot that sends asks (the minutes before this one).
    expect(r.asks.filter((a) => a.wave < r.startTick)).toEqual([]);
    // One asking a tick at the most.
    expect(new Set(r.asks.map((a) => a.tick)).size).toBe(r.asks.length);
    expect(r.told).toBe(0);
  }, LEVEL_RIDE_LIMIT_MS);

  it('a way out that comes back brings the slot back: none in the minute\'s first half, bodies of the slot in its second', () => {
    const r = ride((state, ctx) => (state.clock.wave < ctx.ticks(startS + S_PER_MIN / HALVES) ? null : A_WAY));
    expect(r.asks.length).toBeGreaterThan(0);
    expect(ofSlot(r)).toBeGreaterThan(0);
    expect((r.state.director.own as { mix?: string }).mix).toBeUndefined();
    // And fewer than with a way out through the whole minute.
    expect(ofSlot(r)).toBeLessThan(ofSlot(open()));
  }, LEVEL_RIDE_LIMIT_MS);
});
