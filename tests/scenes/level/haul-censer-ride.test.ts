// THE CENSER OF SNAG THE CHAIN, RIDDEN BY THE REAL RULES (the keeper's row O2882: "a ride of the real rules",
// left over by tests/scenes/level/haul-censer.test.ts, whose states are made by hand).
//
// THE RIDE: the Smoke-Chain Bearer's own role (src/sim/boss/bombardier.ts with snagTheChain of
// src/sim/boss/bombardier-la8.ts, on main with Land 8's builder's f6ac300d) in the role's frame of
// tests/sim/boss/role-helpers.ts, the knight beside each lane, clear of it; ONE scene model told every tick,
// as the app tells it. PICK: the role's frame, not a stored ride, because no stored ride reaches the Bearer;
// to undo: the same asks over a stored ride when one reaches him.
//
// WHAT IS ASKED, tick by tick, through two whole loops:
//  - from the first tick the censer rolls down its lane to the last tick of its haul-back, the censer is
//    listed ONCE on every tick, at both ends of the tick. On the tick of the burst the rules hold neither
//    the lane (spent) nor the haul (laid a tick later): there it lies where the haul's item lies while told,
//    at the lane's far end, turned toward him (kegs.ts, THE CENSER HAULED BACK: "a censer gone for the tell
//    and back for the haul would read as a fault").
//  - told, the haul's item lies at the far end; live, at the leading edge of the rules' own band.
//  - the chain (row O2857) is listed with the haul's hazard and at no other tick.
//  - RED CONTROL: a Bombardier of another land, with no chain to his keg, has none on the tick of his burst.
// No number of the game is typed here: every length is read from the rules' own hazards and the data.
import { afterEach, describe, expect, it } from 'vitest';
import { bossSignature, kitCard, kitCardNumber } from '../../../src/data/index';
import type { Hazard, HazardShape } from '../../../src/sim/contract/index';
import { bombardier, bombardierOwn } from '../../../src/sim/boss/bombardier';
import { snagTheChain } from '../../../src/sim/boss/bombardier-la8';
import { HAUL_BOSS, KEG_CHAIN, KEG_KIND, KEG_ROLL } from '../../../src/scenes/level/kegs';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { ANY, register, unregister } from '../../../src/world/index';
import { rideTo, roleFixture, tick } from '../../sim/boss/role-helpers';
import type { RoleFixture } from '../../sim/boss/role-helpers';
import { copy } from './run';

type Box = Extract<HazardShape, { kind: 'box' }>;
/** How near two lengths or angles are one (a rounding of the sums, no number of the game). */
const NEAR = 1e-6;
const TURN = Math.PI * 2;
const RIDE_MS = 120_000;
/** The loops ridden: a count of the test. */
const LOOPS = ['one', 'two'].length;
/** The half of a thing, and the ticks with nothing of a loop standing after which the loop is over: the test's own. */
const HALF = [LOOPS].length / [LOOPS, LOOPS].length;
const QUIET = ['a', 'b', 'c'].length;
/** The land of the Bearer, read from the Bestiary's id. */
const LAND = Number(/la(\d+)/.exec(HAUL_BOSS)![1]);
const HAUL = bossSignature(HAUL_BOSS).name;
const BOWL = kitCard('Bo2').name;
/** A way off the lane's middle that is clear of it: its whole width. */
const CLEAR = kitCardNumber('Bo2', 'Tell', 'wide_L');

const LOOKS = [KEG_ROLL, KEG_CHAIN];
let named = false;
function namePainters(): void {
  for (const look of LOOKS) register(KEG_KIND, look, ANY, () => {});
  named = true;
}
afterEach(() => {
  if (named) for (const look of LOOKS) unregister(KEG_KIND, look, ANY);
  named = false;
});

/** The least turn between two angles. */
const turned = (p: number, q: number): number => Math.abs(((p - q) % TURN + TURN + Math.PI) % TURN - Math.PI);

/** One tick of the ride: the rules' rolling lane and standing haul of the body, and what the scene lists. */
interface Row {
  tick: number;
  /** The rolling lane's hazard, live at this tick, or null. */
  rolls: number | null;
  /** The haul's hazard, told or live at this tick, or null; its phase and its shape as they stand. */
  haul: number | null;
  phase: string;
  shape: Box | null;
  /** The haul's print: the whole lane. */
  whole: Box | null;
  /** The censers listed at the tick's two ends, and the chains at its first. */
  censers: [DrawItem[], DrawItem[]];
  chains: number;
}

/** Ride a Bombardier's role through `loops` bowls, each to the tick after what follows its burst has ended. */
function rideOf(f: RoleFixture, loops: number): Row[] {
  const model = new SceneModel();
  const rows: Row[] = [];
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  const middle = { x: f.fight.ring!.x, y: f.fight.ring!.y };
  let done = 0;
  let rolled = false;
  let quiet = 0;
  for (let i = 0; i < limit && done < loops; i++) {
    const own = bombardierOwn(f.fight);
    const l = own.roll;
    if (own.attack === 'roll' && (own.phase === 'tell' || own.phase === 'strike') && l.length > 0) {
      const ux = (l.x1 - l.x0) / l.length;
      const uy = (l.y1 - l.y0) / l.length;
      rideTo(f, { x: l.x0 + ux * l.length * HALF - uy * CLEAR, y: l.y0 + uy * l.length * HALF + ux * CLEAR });
    } else rideTo(f, middle);
    tick(f);
    model.tick(f.state, []);
    const mine = f.state.hazards.filter((h: Hazard) => h.ownerId === f.body.id && h.phase !== 'spent');
    const lane = mine.find((h) => h.attack === BOWL && h.shape.kind === 'box' && h.phase === 'live');
    const haul = mine.find((h) => h.attack === HAUL);
    const first = model.list(f.state, 0);
    const censers: [DrawItem[], DrawItem[]] = [copy(first.filter((o) => o.kind === KEG_KIND && o.look === KEG_ROLL)), []];
    const chains = first.filter((o) => o.kind === KEG_KIND && o.look === KEG_CHAIN).length;
    censers[1] = copy(model.list(f.state, 1).filter((o) => o.kind === KEG_KIND && o.look === KEG_ROLL));
    rows.push({
      tick: f.state.clock.tick, rolls: lane ? lane.id : null, haul: haul ? haul.id : null, phase: haul ? haul.phase : '',
      shape: haul && haul.shape.kind === 'box' ? { ...haul.shape } : null,
      whole: haul && haul.mark && haul.mark.shape.kind === 'box' ? { ...haul.mark.shape } : null,
      censers, chains,
    });
    // A loop is over a few quiet ticks after its lane rolled and nothing of it stands any more.
    if (lane || haul) { rolled = true; quiet = 0; } else if (rolled && ++quiet > QUIET) { rolled = false; done++; }
  }
  expect(done, 'the loops ridden').toBe(loops);
  return rows;
}

describe('the censer of Snag the Chain, ridden by the rules of the Smoke-Chain Bearer (O2882)', () => {
  it('from its first rolling tick to the last of its haul the censer is listed once on every tick; on the burst\'s tick it lies at the lane\'s far end; told and live it is where the rules\' haul is; the chain stands with the haul alone', () => {
    namePainters();
    const f = roleFixture((frame) => bombardier(frame, [snagTheChain()]), 'Bombardier', false, LAND);
    expect(f.body.body).toBe(HAUL_BOSS);
    const rows = rideOf(f, LOOPS);
    const seen = { rolling: 0, burst: 0, told: 0, live: 0, after: 0 };
    let inLoop = false;
    for (const [n, row] of rows.entries()) {
      const what = `tick ${row.tick}`;
      if (row.rolls !== null) {
        inLoop = true;
        seen.rolling++;
        for (const got of row.censers) expect(got.map((g) => g.id), `${what}: rolling`).toEqual([row.rolls]);
        expect(row.chains, `${what}: no chain while it rolls`).toBe(0);
        continue;
      }
      if (row.haul !== null) {
        expect(inLoop, `${what}: a haul after a bowl`).toBe(true);
        const whole = row.whole!;
        const half = Math.hypot(whole.hx, whole.hy);
        const way = { x: whole.hx / half, y: whole.hy / half };
        const far = { x: whole.x - whole.hx, y: whole.y - whole.hy };
        expect(row.chains, `${what}: the chain with the haul`).toBe(1);
        for (const got of row.censers) expect(got.map((g) => g.id), `${what}: ${row.phase}`).toEqual([row.haul]);
        const g = row.censers[1][0]!;
        expect(turned(g.angle ?? 0, Math.atan2(way.y, way.x)), `${what}: toward him`).toBeLessThan(NEAR);
        if (row.phase === 'tell') {
          seen.told++;
          expect(Math.hypot(g.x - far.x, g.y - far.y), `${what}: told, at the far end`).toBeLessThan(NEAR);
          expect(g.flown, `${what}: told, not hauled yet`).toBe(0);
        } else {
          seen.live++;
          const band = row.shape!;
          const front = (band.x - far.x) * way.x + (band.y - far.y) * way.y + Math.hypot(band.hx, band.hy);
          expect(Math.abs((g.flown ?? -1) - front), `${what}: live, the L it is hauled`).toBeLessThan(NEAR);
          expect(Math.hypot(g.x - (far.x + way.x * front), g.y - (far.y + way.y * front)), `${what}: live, the leading edge`).toBeLessThan(NEAR);
        }
        // The haul's last tick ends the loop.
        const next = rows[n + 1];
        if (!next || next.haul !== row.haul) inLoop = false;
        continue;
      }
      expect(row.chains, `${what}: no chain without the haul`).toBe(0);
      if (!inLoop) {
        seen.after++;
        for (const got of row.censers) expect(got, `${what}: none outside the bowl and its haul`).toEqual([]);
        continue;
      }
      // The burst's tick: the lane spent, the haul not yet laid. It lies where the haul's item will lie.
      seen.burst++;
      const laid = rows.slice(n).find((r) => r.haul !== null);
      expect(laid, `${what}: a haul follows the burst`).toBeDefined();
      const whole = laid!.whole!;
      const half = Math.hypot(whole.hx, whole.hy);
      const before = rows[n - 1]!.censers[1][0]!;
      for (const got of row.censers) {
        expect(got.length, `${what}: the burst's tick, the censer listed once`).toBe(1);
        const g = got[0]!;
        expect(g.id, `${what}: under the number it rolled by`).toBe(before.id);
        expect(Math.hypot(g.x - (whole.x - whole.hx), g.y - (whole.y - whole.hy)), `${what}: at the lane's far end`).toBeLessThan(NEAR);
        expect(turned(g.angle ?? 0, Math.atan2(whole.hy / half, whole.hx / half)), `${what}: toward him`).toBeLessThan(NEAR);
        expect(g.flown, `${what}: not hauled yet`).toBe(0);
        expect(g.size, `${what}: as wide as it rolled`).toBe(before.size);
      }
    }
    // The ride held each part: a control of the test's own reading.
    expect(seen.rolling).toBeGreaterThan(LOOPS);
    expect(seen.told).toBeGreaterThan(LOOPS);
    expect(seen.live).toBeGreaterThan(LOOPS);
    expect(seen.burst).toBeGreaterThanOrEqual(LOOPS);
    expect(seen.after).toBeGreaterThan(0);
  }, RIDE_MS);

  it('RED CONTROL: a Bombardier of another land has no chain to his keg: it is listed while it rolls and on no tick after', () => {
    namePainters();
    const f = roleFixture((frame) => bombardier(frame), 'Bombardier');
    expect(f.body.body).not.toBe(HAUL_BOSS);
    const rows = rideOf(f, LOOPS);
    let rolling = 0;
    let after = 0;
    for (const row of rows) {
      expect(row.haul, `tick ${row.tick}: no haul`).toBeNull();
      expect(row.chains, `tick ${row.tick}: no chain`).toBe(0);
      if (row.rolls !== null) {
        rolling++;
        for (const got of row.censers) expect(got.map((g) => g.id), `tick ${row.tick}: rolling`).toEqual([row.rolls]);
      } else {
        after++;
        for (const got of row.censers) expect(got, `tick ${row.tick}: none`).toEqual([]);
      }
    }
    expect(rolling).toBeGreaterThan(LOOPS);
    expect(after).toBeGreaterThan(LOOPS);
  }, RIDE_MS);
});
