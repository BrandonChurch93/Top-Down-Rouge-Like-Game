// A chest's place and the solids of the Open Field (the contract's revision 2, FieldModule.freePlace;
// game-plan/BALANCE-feel.md l.310 to l.332; the lead's order of Dec 2, 2026, 11:36 PM MT): the chests ask the
// field for the nearest place clear of every solid before they lay a chest down, so no chest lies in a solid
// where the knight cannot touch it. A field that gives no such call changes nothing. No number of the game is
// typed: the radius is the module's own named value, the clear is the field's, the places are the solids' own.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { solidGap, stubModules } from '../../../src/sim/contract/index';
import type { Ctx, Fixture, Solid, State, Vec } from '../../../src/sim/contract/index';
import { checkReplay, createSim, firstRideStart } from '../../../src/sim/index';
import type { SimEvent } from '../../../src/sim/index';
import { CHEST_PLACE_RADIUS, chests } from '../../../src/sim/chests/index';
import { field } from '../../../src/sim/field/index';
import { cellSide, freePlace, solidsNear, wayClear } from '../../../src/sim/field/solids';
import { rig, scripted } from '../cards/helpers';
import { fieldFixture } from '../field/helpers';
import { REAL_RIDE_MS } from '../cards/helpers';

/** Every test of this file rides the real rules: its time limit is the ride's (helpers.ts), not vitest's own. */
vi.setConfig({ testTimeout: REAL_RIDE_MS });

const FIRST = 1;
const BODY = settingNumber('rider_body_radius_L');
const of = <T extends SimEvent['type']>(events: SimEvent[], type: T) => events.filter((e): e is Extract<SimEvent, { type: T }> => e.type === type);
/** The solids about the start, the nearest first: every one within two cells' sides. */
function solidsAbout(state: State, ctx: Ctx): Solid[] {
  const side = cellSide(ctx);
  const from = state.rider.pos;
  const d = (s: Solid) => (s.shape.x - from.x) * (s.shape.x - from.x) + (s.shape.y - from.y) * (s.shape.y - from.y);
  return solidsNear(state, ctx, from, side + side).sort((a, b) => d(a) - d(b));
}

describe('a chest\'s place beside a field that is asked (the contract\'s freePlace)', () => {
  it('a field with no freePlace: the chest lies where it was dropped, on a point of its own; the event names the same place', () => {
    const r = rig();
    expect(r.ctx.modules.field.freePlace).toBeUndefined();
    const pos = { x: BODY, y: -BODY };
    const chest = r.ctx.modules.chests.drop(r.state, r.ctx, pos, 'elite');
    expect(chest.pos).toEqual(pos);
    expect(chest.pos).not.toBe(pos);
    expect(of(r.ctx.takeEvents(), 'chestDropped')).toEqual([expect.objectContaining({ id: chest.id, pos })]);
  });

  it('a field with freePlace is asked once, with the place and the chest\'s own radius; the chest and its event stand where the field says; no stream is drawn for it', () => {
    const asked: { pos: Vec; radius: number }[] = [];
    const moved = (pos: Vec): Vec => ({ x: pos.x + BODY, y: pos.y - BODY });
    const stubs = stubModules();
    const r = rig({
      modules: { field: { ...stubs.field, freePlace: (_s, _c, pos, radius) => { asked.push({ pos: { ...pos }, radius }); return moved(pos); } } },
    });
    const pos = { x: BODY, y: BODY };
    const draws = structuredClone(r.state.draws);
    const chest = r.ctx.modules.chests.drop(r.state, r.ctx, pos, 'boss');
    expect(asked).toEqual([{ pos, radius: CHEST_PLACE_RADIUS }]);
    expect(chest.pos).toEqual(moved(pos));
    expect(pos).toEqual({ x: BODY, y: BODY });
    expect(r.state.field.chests).toEqual([chest]);
    expect(of(r.ctx.takeEvents(), 'chestDropped')).toEqual([expect.objectContaining({ id: chest.id, source: 'boss', pos: moved(pos) })]);
    // The roll of the drop is the only draw: the place draws nothing.
    expect(r.state.draws).toEqual({ ...draws, chestDrop: r.state.draws.chestDrop });
    expect(r.state.draws.chestDrop.length).toBe(draws.chestDrop.length + FIRST);
  });
});

describe('a chest dropped on the real field\'s solids', () => {
  const real = (): Fixture => fieldFixture({}, { chests });

  it('the field of the first ride has solids about the start, and the knight\'s way round is no less than his body', () => {
    const f = real();
    expect(solidsAbout(f.state, f.ctx).length).toBeGreaterThan(0);
    expect(wayClear(f.ctx)).toBeGreaterThanOrEqual(BODY);
  });

  it('dropped in a solid, on its edge or too near it, the chest lies where the field\'s freePlace says: clear of the solid by the knight\'s way, where his body stands free and his touch reaches it', () => {
    const f = real();
    const clear = wayClear(f.ctx);
    let laid = 0;
    for (const solid of solidsAbout(f.state, f.ctx)) {
      const s = solid.shape;
      // At the solid's middle, on its edge, and outside it but nearer than the way round.
      for (const out of [0, s.r, s.r + clear / (FIRST + FIRST)]) {
        const from = { x: s.x + out, y: s.y };
        expect(solidGap(s, from.x, from.y, CHEST_PLACE_RADIUS)).toBeLessThan(clear);
        const chest = f.ctx.modules.chests.drop(f.state, f.ctx, from, 'elite');
        expect(chest.pos).toEqual(freePlace(f.state, f.ctx, from, CHEST_PLACE_RADIUS));
        expect(chest.pos).not.toEqual(from);
        // Clear of this solid by the whole way round, and of every other solid no less.
        expect(solidGap(s, chest.pos.x, chest.pos.y, CHEST_PLACE_RADIUS)).toBeCloseTo(clear, 9);
        for (const other of solidsNear(f.state, f.ctx, chest.pos, clear)) expect(other.id).toBe(solid.id);
        // The knight's body, standing on the chest's own place, is out of the solid.
        expect(solidGap(s, chest.pos.x, chest.pos.y, BODY)).toBeGreaterThanOrEqual(0);
        // And there the real field notes his touch.
        f.state.rider.pos = { ...chest.pos };
        f.state.clock.tick += FIRST;
        field.collect(f.state, f.ctx);
        expect(chest.touched).toBe(true);
        expect(f.state.field.touchedChests).toContain(chest.id);
        laid += FIRST;
      }
    }
    expect(laid).toBeGreaterThan(0);
    expect(of(f.ctx.takeEvents(), 'chestDropped').map((e) => e.pos)).toEqual(f.state.field.chests.map((c) => c.pos));
  });

  it('dropped on free ground the chest lies exactly where it was dropped: the start, and a place a way round off a solid', () => {
    const f = real();
    const start = { ...f.state.rider.pos };
    expect(f.ctx.modules.chests.drop(f.state, f.ctx, start, 'elite').pos).toEqual(start);
    const s = solidsAbout(f.state, f.ctx)[0]!.shape;
    const free = freePlace(f.state, f.ctx, { x: s.x, y: s.y }, CHEST_PLACE_RADIUS);
    const again = f.ctx.modules.chests.drop(f.state, f.ctx, free, 'elite').pos;
    expect(again.x).toBeCloseTo(free.x, 12);
    expect(again.y).toBeCloseTo(free.y, 12);
  });

  it('under the loop, on the real rules: an elite that falls in a solid leaves its chest clear of it, the same on every ride of the seed, and the ride is equal on replay', () => {
    const laid: Vec[] = [];
    const modules = () => scripted({
      [FIRST]: (state, ctx) => {
        const s = solidsAbout(state, ctx)[0]!.shape;
        const chest = ctx.modules.chests.drop(state, ctx, { x: s.x, y: s.y }, 'elite');
        expect(solidGap(s, chest.pos.x, chest.pos.y, CHEST_PLACE_RADIUS)).toBeCloseTo(wayClear(ctx), 9);
        laid.push({ ...chest.pos });
      },
    });
    const ride = () => {
      const sim = createSim(firstRideStart(), FIRST, 'computer', modules());
      const events: SimEvent[] = [];
      for (let i = 0; i <= FIRST; i++) events.push(...sim.step([]).events);
      expect(sim.state.field.chests.length).toBe(FIRST);
      expect(of(events, 'chestDropped').map((e) => e.pos)).toEqual([sim.state.field.chests[0]!.pos]);
      return sim;
    };
    const sim = ride();
    ride();
    expect(laid.length).toBe(FIRST + FIRST);
    expect(laid[0]).toEqual(laid[FIRST]);
    expect(sim.state.field.chests[0]!.pos).toEqual(laid[0]);
    expect(checkReplay(sim.replay(), modules()).equal).toBe(true);
  });
});
