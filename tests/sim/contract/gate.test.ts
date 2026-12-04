// THE GATE'S WORDS of the contract (the lead's order of Dec 4, 2026, 12:18 AM MT, D's ask; the manager's
// BUILD-39 3 (c); game-plan/BALANCE-feel.md l.307; src/sim/contract/README.md, "The gate"). What a gate
// stops, who alone passes it, that a clipped mark is cut at it as at the wall, and the key by which the
// field hands its gates to the enemies. The words alone: the field lays the gates and the enemies read
// them in the gate's rev.
// No number of the game is typed: every length is a setting, read from the data.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import {
  GATE_PASSER, SOLID_STOPS, addHazard, clipWalls, clippedAt, clipsMark, gatesNear, hashState, makeFixture, solidCapsule, solidCircle, solidsOf,
  stopsFlier, stopsGround, stopsShot, stubModules,
} from '../../../src/sim/contract/index';
import type { FieldGate, Modules, Solid, SolidClass } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

const CLASSES = Object.keys(SOLID_STOPS) as SolidClass[];
const HALF = settingNumber('courtyard_size_L') / 2;
const BODY = settingNumber('rider_body_radius_L');
const SMALL = settingNumber('prop_small_radius_L');
const GATE = settingNumber('escape_gate_width_L');

const solid = (cls: SolidClass, id: number): Solid => ({ id, class: cls, shape: solidCircle(0, 0, SMALL) });

describe('the gate: what it stops, and who alone passes it', () => {
  it('stops a ground body, a flier and a shot as the wall does (the lead\'s pick; BUILD-39 3 (c))', () => {
    const gate = solid('gate', 0);
    expect([stopsGround(gate), stopsFlier(gate), stopsShot(gate)]).toEqual([true, true, true]);
    expect(SOLID_STOPS.gate).toEqual(SOLID_STOPS.wall);
  });

  it('lets through the one passer its solid names, the escaping Plunderer, and nobody else (BALANCE-feel.md l.307)', () => {
    const gate: Solid = { ...solid('gate', 0), passableBy: GATE_PASSER };
    expect(stopsGround(gate, GATE_PASSER)).toBe(false);
    expect(stopsGround(gate)).toBe(true);
    // The word passes no wall, and no gate that does not name it.
    expect(stopsGround({ ...solid('wall', 1) }, GATE_PASSER)).toBe(true);
    expect(stopsGround(solid('gate', 2), GATE_PASSER)).toBe(true);
    // A flier and a shot are stopped whoever asks: no passer is taken for them.
    expect([stopsFlier(gate), stopsShot(gate)]).toEqual([true, true]);
  });
});

describe('the gate: a clipped mark is cut at it as at the wall', () => {
  it('the table says which classes cut a mark that carries the key: the wall and the gate, no other', () => {
    expect(CLASSES.filter((cls) => SOLID_STOPS[cls].clips).sort()).toEqual(['gate', 'wall']);
    for (const cls of CLASSES) expect(clipsMark(solid(cls, 0)), cls).toBe(SOLID_STOPS[cls].clips);
  });

  /** A disk at the middle with the key, and one solid of the plan's gate width across the way north of it. */
  const laid = (cls: SolidClass) => {
    const fx = makeFixture({});
    fx.state.field.solids = [{ id: 0, class: cls, shape: solidCapsule(0, 0 - HALF / 2, GATE, BODY, 0) }];
    const hazard = addHazard(fx.state, {
      ownerId: -1, owner: 'enemies', attack: 'gate', class: 'Hit', phase: 'live', shape: { kind: 'circle', x: 0, y: 0, r: HALF },
      liveAt: fx.state.clock.tick, endAt: fx.state.clock.tick + fx.ctx.ticks(BODY), once: true, own: {}, clip: 'walls',
    });
    return { fx, hazard };
  };

  it('behind a gate the place is cut, before it it is not; behind every class that does not cut it is not', () => {
    for (const cls of CLASSES) {
      const { fx, hazard } = laid(cls);
      expect(clippedAt(fx.state, hazard, 0, 0 - HALF / 2 - BODY - BODY), cls).toBe(SOLID_STOPS[cls].clips);
      expect(clippedAt(fx.state, hazard, 0, HALF / 2), cls).toBe(false);
      expect(clipWalls(fx.state).length, cls).toBe(SOLID_STOPS[cls].clips ? solidsOf(fx.state).length : 0);
    }
  });
});

describe('the gate: the key by which the field hands its gates on', () => {
  const gate = (id: string, solidId: number, x: number, y: number): FieldGate => ({ id, solid: solidId, x, y, along: 'x', width: GATE });

  it('a field that says nothing has no gate: the word gives an empty list and writes nothing', () => {
    const { state, ctx } = makeFixture({});
    const before = hashState(state);
    expect(stubModules().field.gatesNear).toBeUndefined();
    expect(gatesNear(state, ctx, state.rider.pos, HALF)).toEqual([]);
    expect(hashState(state)).toBe(before);
  });

  it("gives the field's own list, in the field's order, asked about the place and the reach it was given", () => {
    const stub = stubModules();
    const asked: { x: number; y: number; reach: number }[] = [];
    const list = [gate('first', 0, 0, 0 - HALF), gate('second', 1, HALF, 0)];
    const modules: Modules = { ...stub, field: { ...stub.field, gatesNear: (_s, _c, pos, reach) => { asked.push({ ...pos, reach }); return list; } } };
    const { state, ctx } = makeFixture({ modules });
    expect(gatesNear(state, ctx, { x: BODY, y: SMALL }, HALF)).toBe(list);
    expect(asked).toEqual([{ x: BODY, y: SMALL, reach: HALF }]);
  });
});
