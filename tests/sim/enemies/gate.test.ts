// THE GATE'S REV, the Plunderer's flight between walls (the lead's order of Dec 4, 2026, 12:18 AM MT).
// game-plan/ENEMIES-behaviours.md l.488: "In Walled Courtyard and Bridge flee toward a legal authored NPC-only
// escape gate in `BALANCE-feel.md` (LR71), never through a wall or merely out of view. Prefer reachable gates
// on the half away from the rider, then the shortest legal path, then gate authoring order. If all gates on
// that half are blocked, select the nearest reachable gate on the other half without crossing the rider's
// body. If none is reachable yet, keep running along clear floor away from the rider and recheck on the next
// steering update. ... Do not escape before that clock expires. If at a gate early, take the open tangent
// that increases distance from the rider and turn back when eligible. When eligible, only crossing an
// authored gate on a walled field or reaching off-camera in Open Field finishes the escape. Show the
// departure through the threshold if the gate is visible; no disappearance short of it."
// BALANCE-feel.md l.307: the gates are "solid to the knight and ordinary enemies, passable only by an
// escaping Plunderer once its chase timer ends".
// The bed is the contract's fixture with the real field and the real enemies on the land's first walled
// levels; every place is measured from the field's own bounds and gates, every length is the data's.
import { describe, expect, it } from 'vitest';
import { levels, settingNumber } from '../../../src/data/index';
import { GATE_PASSER, SOLID_STOPS, firstRideStart, gatePassStrays, gatesNear, levelId, makeFixture, passerOf, solidCapsule, solidCircle } from '../../../src/sim/contract/index';
import type { Bounds, DataId, Enemy, FieldGate, Fixture, SimEvent, Solid, SolidClass, Vec } from '../../../src/sim/contract/index';
import { mapShapes, walledLevel } from '../../../src/sim/director/index';
import { bodyId } from '../../../src/sim/enemies/bodies';
import { enemies, pastEdge } from '../../../src/sim/enemies/index';
import * as plunder from '../../../src/sim/enemies/plunderer';
import { num } from '../../../src/sim/enemies/reads';
import { field } from '../../../src/sim/field/index';
import { VIEW_OF_ONE } from './driver';

/** The limit of a test of this file, in ms: it rides no whole level; no number of the game. */
const LIMIT_MS = 240_000;
/** What the rounding may leave: a bound of the arithmetic, no number of the game. */
const ROUND = 1e-9;

const KICK = 'Back Kick, Plunderer';
const LAND = levels[0]!;
const CLOCK_S = settingNumber('gold_runner_escape_s');
const RIDER_R = settingNumber('rider_body_radius_L');
/** Farther than the kick's range and its reach: the rider trails and no kick starts. */
const FAR = num(KICK, 'range_L') + num(KICK, 'reach_L');

/** A reach of the bed's own asking that holds every gate of a Courtyard and the nearest of a Bridge both ways: no number of the game. */
const REACH = settingNumber('courtyard_size_L') + settingNumber('bridge_width_L') + settingNumber('bridge_escape_gate_spacing_L');

type Walls = { x0: number | null; y0: number; x1: number | null; y1: number };

interface GateBed extends Fixture {
  events: SimEvent[];
  walls: Walls;
  /** The middle of the walled ground (of an open way: where the rider starts). */
  mid: Vec;
  /** One tick: the view on the rider, the field's window, the enemies' move and clean-up. */
  step(n?: number, each?: () => void): void;
  /** The rider and the view on him. */
  rider(at: Vec): void;
  /** The view alone, away from the rider. */
  look(at: Vec): void;
  put(body: DataId, pos: Vec): Enemy;
  gates(at?: Vec): readonly FieldGate[];
}

/** `zoom`: the zoom the bed's field starts at (the driver's VIEW_OF_ONE); the data's setting when not given. */
function bedOn(level: number, zoom?: number): GateBed {
  const start = { ...firstRideStart(), level: levelId({ land: LAND.number, level }), ...(zoom === undefined ? {} : { fieldZoomStart: zoom }) };
  const f = makeFixture({ start, modules: { enemies, field } });
  const { state, ctx } = f;
  const events: SimEvent[] = [];
  // No walls on an Open Field: the bed's middle is then where the rider starts, and no test of one reads `walls`.
  const open = state.field.bounds === undefined;
  const walls = state.field.bounds as Walls;
  let held: Vec | null = null;
  const view = (): void => {
    const at = held ?? state.rider.pos;
    state.view.x = at.x;
    state.view.y = at.y;
    field.solidsWindow?.(state, ctx);
  };
  const bed: GateBed = {
    ...f, events, walls,
    mid: open ? { ...state.rider.pos } : { x: walls.x0 === null || walls.x1 === null ? state.rider.pos.x : (walls.x0 + walls.x1) / 2, y: (walls.y0 + walls.y1) / 2 },
    step(n = 1, each) {
      for (let i = 0; i < n; i++) {
        state.clock.tick += 1;
        view();
        enemies.move(state, ctx);
        enemies.cleanUp(state, ctx);
        events.push(...ctx.takeEvents());
        each?.();
      }
    },
    rider(at) {
      state.rider.pos = { ...at };
      state.rider.prev = { ...at };
      state.rider.vel = { x: 0, y: 0 };
      view();
    },
    look(at) {
      held = { ...at };
      view();
    },
    put(body, pos) {
      const e = enemies.spawn(state, ctx, { body, form: 'regular', pos, hpMult: 1, hp: null, slot: -1 });
      events.push(...ctx.takeEvents());
      return e;
    },
    gates: (at = bed.mid) => gatesNear(state, ctx, at, REACH),
  };
  return bed;
}

const WALLED = mapShapes().map((r) => r.level).filter(walledLevel).sort((a, b) => a - b);
const closed = (level: number): boolean => {
  const b = bedOn(level).walls;
  return b.x0 !== null && b.x1 !== null;
};
/** The land's first level walled all round (the Walled Courtyard), and its first with an open way (the Bridge). */
const COURT = WALLED.find(closed)!;
const BRIDGE = WALLED.find((l) => !closed(l))!;

const probe = bedOn(COURT);
const LAND_CODE = probe.data.level(probe.state.meta.start.level).landCode;
const role = (name: string): DataId => {
  const body = probe.data.tables.rosters.find((l) => l.code === LAND_CODE)!.bodies.find((b) => b.fields['Behaviour']?.raw === name)!;
  return bodyId(probe.data, LAND_CODE, body.name);
};
const PLUNDERER = role('Plunderer');
const SWARMER = role('Swarmer');

const far = (a: Vec, b: Vec): number => Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y));
const sideOf = (b: Walls, g: FieldGate): Vec => (g.along === 'x' ? { x: 0, y: g.y === b.y0 ? -1 : 1 } : { x: g.x === b.x0 ? -1 : 1, y: 0 });
/** How far a place lies from a gate's middle along its wall, and how far past the gate's line. */
function inGate(b: Walls, g: FieldGate, p: Vec): { off: number; past: number } {
  const out = sideOf(b, g);
  return { off: Math.abs(g.along === 'x' ? p.x - g.x : p.y - g.y), past: (p.x - g.x) * out.x + (p.y - g.y) * out.y };
}
const mouth = (b: Walls, g: FieldGate, r: number): Vec => ({ x: g.x - sideOf(b, g).x * r, y: g.y - sideOf(b, g).y * r });
/** How far a body's edge lies past the walls (0 or less: its whole circle is inside or on the line). */
function out(b: Walls, e: Enemy): number {
  let most = Math.max(b.y0 - (e.pos.y - e.radius), e.pos.y + e.radius - b.y1);
  if (b.x0 !== null) most = Math.max(most, b.x0 - (e.pos.x - e.radius));
  if (b.x1 !== null) most = Math.max(most, e.pos.x + e.radius - b.x1);
  return most;
}
const escapesOf = (bed: GateBed, e: Enemy): number => bed.events.filter((ev) => ev.type === 'enemyBeat' && ev.id === e.id && ev.beat === 'escape').length;
const clockTicks = (bed: GateBed): number => bed.ctx.ticks(CLOCK_S);
/** A class of solid that stands on the floor: it stops a ground body and no flier (a prop, a pillar). */
const FLOOR = (Object.keys(SOLID_STOPS) as SolidClass[]).find((c) => SOLID_STOPS[c].ground && !SOLID_STOPS[c].fliers && c !== 'barrier')!;
const disk = (id: number, at: Vec, r: number): Solid => ({ id, class: FLOOR, shape: solidCircle(at.x, at.y, r) });

/** A Plunderer on the Courtyard between its middle and the gate `g`, a share of the way out; the rider FAR behind him, toward the middle. */
function before(bed: GateBed, g: FieldGate, share: number): Enemy {
  const at = { x: bed.mid.x + (g.x - bed.mid.x) * share, y: bed.mid.y + (g.y - bed.mid.y) * share };
  const back = sideOf(bed.walls, g);
  bed.rider({ x: at.x - back.x * FAR, y: at.y - back.y * FAR });
  return bed.put(PLUNDERER, at);
}

describe('the gate a fleeing Plunderer makes for (ENEMIES-behaviours.md l.488), by the field\'s own gates', () => {
  const bed = bedOn(COURT);
  const b = bed.walls as Bounds;
  const gates = bed.gates();
  const r = bodyRadius();
  function bodyRadius(): number {
    const e = bedOn(COURT).put(PLUNDERER, probe.mid);
    return e.radius;
  }
  const pick = (pos: Vec, rider: Vec, solids: readonly Solid[] = []): FieldGate | null => plunder.pickGate(gates, b, pos, r, rider, RIDER_R, solids);
  /** A place a share of the way from the middle to a gate. */
  const toward = (g: FieldGate, share: number): Vec => ({ x: bed.mid.x + (g.x - bed.mid.x) * share, y: bed.mid.y + (g.y - bed.mid.y) * share });
  /** The gate across the yard from a gate. */
  const across = (g: FieldGate): FieldGate => gates.find((o) => o.along === g.along && o !== g)!;

  it('the Courtyard hands its gates on, one in each wall', () => {
    expect(gates.length).toBe(settingNumber('courtyard_escape_gate_count'));
    for (const g of gates) expect(across(g)).toBeDefined();
  }, LIMIT_MS);

  it('"prefer reachable gates on the half away from the rider": the far gate of the half away, though a nearer one lies past the rider', () => {
    for (const g of gates) {
      // The body nearer `g`, the rider between it and `g`: the gate across the yard is on the half away.
      const pos = toward(g, 1 / 2);
      const rider = toward(g, 1 / 2 + 1 / 4);
      const got = pick(pos, rider)!;
      expect(far(pos, g), g.id).toBeLessThan(far(pos, got));
      expect((got.x - pos.x) * (pos.x - rider.x) + (got.y - pos.y) * (pos.y - rider.y), g.id).toBeGreaterThanOrEqual(0);
    }
  }, LIMIT_MS);

  it('"then the shortest legal path": of the gates on the half away, the nearest', () => {
    for (const g of gates) {
      // The rider at the yard's middle, the body a little way toward `g`: three gates are on the half away.
      const pos = toward(g, 1 / 4);
      expect(pick(pos, bed.mid), g.id).toBe(g);
    }
  }, LIMIT_MS);

  it('"then gate authoring order": of two as near on the half away, the first of the field\'s list', () => {
    for (const [i, g] of gates.entries()) {
      for (const o of gates.slice(i + 1)) {
        if (o === across(g)) continue;
        // On the diagonal between two neighbouring gates, the rider back along it: both are as near.
        const pos = { x: bed.mid.x + (g.x - bed.mid.x + o.x - bed.mid.x) / 4, y: bed.mid.y + (g.y - bed.mid.y + o.y - bed.mid.y) / 4 };
        const m = mouth(bed.walls, g, r);
        const n = mouth(bed.walls, o, r);
        expect(far(pos, m)).toBeCloseTo(far(pos, n));
        // The same two the other way round: the list's order decides, not the order they are tried in.
        expect(pick(pos, bed.mid), `${g.id} before ${o.id}`).toBe(far(pos, m) <= far(pos, n) ? g : o);
        if (far(pos, m) === far(pos, n)) expect(plunder.pickGate([...gates].reverse(), b, pos, r, bed.mid, RIDER_R, [])).toBe(o);
      }
    }
  }, LIMIT_MS);

  it('"if all gates on that half are blocked, select the nearest reachable gate on the other half"', () => {
    for (const g of gates) {
      const pos = toward(g, 1 / 4);
      // The rider beside the way back, off it by more than the two bodies: the way to the gate across is clear of him.
      const side = across(gates.find((o) => o.along !== g.along)!);
      const rider = { x: bed.mid.x + (side.x - bed.mid.x) / 4 - (g.x - bed.mid.x) / 4, y: bed.mid.y + (side.y - bed.mid.y) / 4 - (g.y - bed.mid.y) / 4 };
      const half = gates.filter((o) => (o.x - pos.x) * (pos.x - rider.x) + (o.y - pos.y) * (pos.y - rider.y) >= 0);
      const other = gates.filter((o) => !half.includes(o));
      expect(half.length).toBeGreaterThan(0);
      expect(other.length).toBeGreaterThan(0);
      // A solid on the way to each gate of the half away, at half the way.
      const blocks = half.map((o, i) => disk(i + 1, { x: (pos.x + o.x) / 2, y: (pos.y + o.y) / 2 }, r));
      expect(half, 'unblocked, a gate of the half away').toContain(pick(pos, rider));
      const got = pick(pos, rider, blocks)!;
      expect(other, g.id).toContain(got);
      for (const o of other) expect(far(pos, mouth(bed.walls, got, r))).toBeLessThanOrEqual(far(pos, mouth(bed.walls, o, r)));
    }
  }, LIMIT_MS);

  it('"without crossing the rider\'s body": a gate of the other half whose way passes through the rider is not taken', () => {
    for (const g of gates) {
      const pos = toward(g, 1 / 4);
      const back = across(g);
      // The rider on the straight way to the gate across; a solid on the way to every other gate.
      const rider = toward(g, 0 - 1 / 4);
      expect((back.x - pos.x) * (pos.x - rider.x) + (back.y - pos.y) * (pos.y - rider.y)).toBeLessThan(0);
      const blocks = gates.filter((o) => o !== back).map((o, i) => disk(i + 1, { x: (pos.x + o.x) / 2, y: (pos.y + o.y) / 2 }, r));
      expect(pick(pos, rider, blocks), g.id).toBeNull();
      // The rider aside of that way by more than the two bodies: it is taken.
      const aside = sideOf(bed.walls, gates.find((o) => o.along !== g.along)!);
      const clear = { x: rider.x + aside.x * (r + RIDER_R) * 2, y: rider.y + aside.y * (r + RIDER_R) * 2 };
      expect((back.x - pos.x) * (pos.x - clear.x) + (back.y - pos.y) * (pos.y - clear.y)).toBeLessThan(0);
      expect(pick(pos, clear, blocks), g.id).toBe(back);
    }
  }, LIMIT_MS);

  it('"if none is reachable yet": no gate is picked while a solid stands on the way to each', () => {
    const pos = toward(gates[0]!, 1 / 4);
    const blocks = gates.map((o, i) => disk(i + 1, { x: (pos.x + o.x) / 2, y: (pos.y + o.y) / 2 }, r));
    expect(pick(pos, bed.mid, blocks)).toBeNull();
    expect(pick(pos, bed.mid, blocks.slice(1))).toBe(gates[0]);
  }, LIMIT_MS);
});

describe('the Plunderer\'s flight between walls (ENEMIES-behaviours.md l.488)', () => {
  for (const [name, level] of [['Walled Courtyard', COURT], ['Bridge', BRIDGE]] as const) {
    it(`${name}: it flees toward the gate of the half away from the rider, a step a tick`, () => {
      const bed = bedOn(level);
      // The rider at the middle, the body FAR from him toward the nearest gate's wall and as far aside: the
      // straight way from the rider is not the way to the gate.
      const g = bed.gates().reduce((a, o) => (far(o, bed.mid) < far(a, bed.mid) ? o : a));
      const way = sideOf(bed.walls, g);
      bed.rider(bed.mid);
      const e = bed.put(PLUNDERER, { x: bed.mid.x + way.x * FAR + Math.abs(way.y) * FAR, y: bed.mid.y + way.y * FAR + Math.abs(way.x) * FAR });
      const half = bed.gates().filter((o) => (o.x - e.pos.x) * (e.pos.x - bed.mid.x) + (o.y - e.pos.y) * (e.pos.y - bed.mid.y) >= 0);
      const to = half.reduce((a, o) => (far(mouth(bed.walls, o, e.radius), e.pos) < far(mouth(bed.walls, a, e.radius), e.pos) ? o : a));
      const m = mouth(bed.walls, to, e.radius);
      // Every step brings it nearer the mouth by the whole of the step: it goes straight for it.
      let was = far(e.pos, m);
      let steps = 0;
      for (let i = 0; i < bed.data.stepHz; i++) {
        const from = { ...e.pos };
        bed.step();
        const stride = far(e.pos, from);
        const now = far(e.pos, m);
        if (now <= stride) break;
        expect(stride, `tick ${i}`).toBeGreaterThan(0);
        expect(was - now, `tick ${i}`).toBeGreaterThan(stride - ROUND);
        was = now;
        steps += 1;
      }
      expect(steps).toBeGreaterThan(0);
    }, LIMIT_MS);

    it(`${name}: "do not escape before that clock expires": at its gate early it stays inside the walls, and "only crossing an authored gate ... finishes the escape"`, () => {
      const bed = bedOn(level);
      const g = bed.gates().reduce((a, o) => (far(o, bed.mid) < far(a, bed.mid) ? o : a));
      const way = sideOf(bed.walls, g);
      // The body a few strides before the gate, the rider FAR behind it and a little aside.
      const m = mouth(bed.walls, g, RIDER_R);
      const at = { x: m.x - way.x * FAR, y: m.y - way.y * FAR };
      bed.rider({ x: at.x - way.x * FAR + way.y * RIDER_R, y: at.y - way.y * FAR + way.x * RIDER_R });
      const e = bed.put(PLUNDERER, at);
      let seen = -1;
      let last = { ...e.pos };
      let lastTick = 0;
      let worst = -Infinity;
      const limit = clockTicks(bed) * 2;
      for (let i = 0; i < limit && !e.gone; i++) {
        bed.step();
        if (seen < 0) seen = bed.state.clock.tick;
        if (e.gone) break;
        last = { ...e.pos };
        lastTick = bed.state.clock.tick;
        worst = Math.max(worst, out(bed.walls, e));
        // Until its clock is over its whole circle is inside the walls.
        if (bed.state.clock.tick < seen + clockTicks(bed)) expect(out(bed.walls, e), `tick ${i}`).toBeLessThanOrEqual(ROUND);
      }
      expect(e.gone, 'it left').toBe(true);
      expect(escapesOf(bed, e)).toBe(1);
      // Not before its clock was over.
      expect(bed.state.clock.tick).toBeGreaterThanOrEqual(seen + clockTicks(bed));
      // The place it left from: past a gate's line, within the gate's width; the tick before, in that gate's opening.
      const through = bed.gates(e.pos).filter((o) => inGate(bed.walls, o, e.pos).past > 0 && inGate(bed.walls, o, e.pos).off <= o.width / 2);
      expect(through.length).toBe(1);
      expect(inGate(bed.walls, through[0]!, last).off).toBeLessThanOrEqual(through[0]!.width / 2 - e.radius + ROUND);
      expect(bed.state.clock.tick - lastTick).toBe(1);
      // It was in the opening, its edge past the line, before it crossed: no jump through the wall.
      expect(worst).toBeGreaterThan(0);
    }, LIMIT_MS);
  }

  it.each([1, -1])('"if at a gate early, take the open tangent that increases distance from the rider": it runs on along the wall, away from him (the rider to the side %i)', (aside) => {
    const bed = bedOn(COURT);
    const g = bed.gates()[0]!;
    const way = sideOf(bed.walls, g);
    // The body FAR before the gate's mouth, the rider FAR behind it and a little to one side of the gate's middle line.
    const along = { x: Math.abs(way.y) * aside, y: Math.abs(way.x) * aside };
    const front = mouth(bed.walls, g, RIDER_R);
    bed.rider({ x: front.x - way.x * (FAR + FAR) - along.x * RIDER_R, y: front.y - way.y * (FAR + FAR) - along.y * RIDER_R });
    const e = bed.put(PLUNDERER, { x: front.x - way.x * FAR, y: front.y - way.y * FAR });
    const m = mouth(bed.walls, g, e.radius);
    let at = false;
    let ran = 0;
    for (let i = 0; i < clockTicks(bed) / 2 && ran < bed.data.stepHz; i++) {
      const was = { ...e.pos };
      const gap = far(was, bed.state.rider.pos);
      bed.step();
      // At the gate: one step would have carried it to the mouth, and it took none there.
      if (!at) at = far(was, m) <= far(e.pos, was) + ROUND;
      if (!at) continue;
      // From the gate: along the wall, to the side away from the rider, and farther from him with every step.
      expect((e.pos.x - was.x) * along.x + (e.pos.y - was.y) * along.y, `tick ${i}`).toBeGreaterThan(0);
      expect(far(e.pos, bed.state.rider.pos), `tick ${i}`).toBeGreaterThan(gap);
      expect(out(bed.walls, e)).toBeLessThanOrEqual(ROUND);
      ran += 1;
    }
    expect(at, 'it came to the gate').toBe(true);
    expect(ran).toBe(bed.data.stepHz);
  }, LIMIT_MS);

  it('"and turn back when eligible": the body that left a gate early makes for a gate again when its clock is over', () => {
    const bed = bedOn(COURT);
    const g = bed.gates()[0]!;
    const e = before(bed, g, 1 - 1 / (FAR + FAR));
    let seen = -1;
    let turned = -1;
    let least = Infinity;
    for (let i = 0; i < clockTicks(bed) * 2 && !e.gone; i++) {
      const was = bed.gates().map((o) => far(e.pos, mouth(bed.walls, o, e.radius)));
      bed.step();
      if (seen < 0) seen = bed.state.clock.tick;
      if (e.gone) break;
      const now = bed.gates().map((o) => far(e.pos, mouth(bed.walls, o, e.radius)));
      least = Math.min(least, ...now);
      // The first tick past its clock on which it comes nearer some gate by a step.
      if (turned < 0 && bed.state.clock.tick >= seen + clockTicks(bed) && now.some((d, n) => d < was[n]!)) turned = bed.state.clock.tick;
    }
    expect(least, 'it was at a gate early').toBeLessThanOrEqual(RIDER_R);
    expect(turned).toBe(seen + clockTicks(bed));
    expect(e.gone).toBe(true);
    expect(escapesOf(bed, e)).toBe(1);
  }, LIMIT_MS);

  it('"never ... merely out of view ... no disappearance short of it": off the camera past the far margin for the whole delay, it is not removed', () => {
    const bed = bedOn(COURT);
    const g = bed.gates()[0]!;
    const e = before(bed, g, 1 / 2);
    bed.step();
    // The camera on the far side of the yard: the body is past the far margin from the first tick.
    const back = bed.gates().find((o) => o.along === g.along && o.id !== g.id)!;
    bed.look(mouth(bed.walls, back, RIDER_R));
    const delay = bed.ctx.ticks(settingNumber('despawn_far_delay_s'));
    expect(delay).toBeLessThan(clockTicks(bed));
    let pastFor = 0;
    for (let i = 0; i < delay + bed.data.stepHz; i++) {
      bed.step();
      if (pastEdge(bed.state, e.pos, e.radius) > settingNumber('despawn_far_margin_L')) pastFor += 1;
      else pastFor = 0;
    }
    expect(pastFor).toBeGreaterThan(delay);
    expect(e.gone).toBe(false);
    // And off the camera with its clock over it has not escaped: it leaves by a gate alone.
    let last = { ...e.pos };
    for (let i = 0; i < clockTicks(bed) * 2 && !e.gone; i++) {
      bed.step();
      if (!e.gone) {
        last = { ...e.pos };
        expect(out(bed.walls, e) > ROUND && !bed.gates().some((o) => inGate(bed.walls, o, e.pos).off <= o.width / 2 - e.radius + ROUND), `tick ${i}`).toBe(false);
      }
    }
    expect(e.gone).toBe(true);
    expect(escapesOf(bed, e)).toBe(1);
    expect(bed.gates().some((o) => inGate(bed.walls, o, last).off <= o.width / 2 - e.radius + ROUND && inGate(bed.walls, o, e.pos).past > 0)).toBe(true);
  }, LIMIT_MS);

  it('"if none is reachable yet, keep running along clear floor away from the rider": with a ridge before every gate it runs from him, round what stands in its way', () => {
    const bed = bedOn(COURT);
    const gates = bed.gates();
    // A barrier across the way to each gate, half the yard long, a gate's width before its mouth.
    bed.state.field.barriers = gates.map((o, i) => {
      const way = sideOf(bed.walls, o);
      const at = { x: o.x - way.x * o.width, y: o.y - way.y * o.width };
      return { id: 1000 + i, class: 'barrier', shape: solidCapsule(at.x, at.y, far(o, bed.mid), RIDER_R, o.along === 'x' ? 0 : Math.PI / 2), until: Infinity, owner: 'field' } as Solid;
    }) as never;
    const g = gates[0]!;
    const e = before(bed, g, 1 / 4);
    let moved = 0;
    for (let i = 0; i < bed.data.stepHz * 2; i++) {
      const was = { ...e.pos };
      const gap = far(was, bed.state.rider.pos);
      bed.step();
      if (far(e.pos, was) <= ROUND) continue;
      expect(far(e.pos, bed.state.rider.pos), `tick ${i}`).toBeGreaterThan(gap);
      moved += 1;
    }
    expect(moved).toBeGreaterThan(bed.data.stepHz / 2);
    // It never came to a gate's mouth: the ridge stands before each.
    for (const o of gates) expect(far(e.pos, mouth(bed.walls, o, e.radius))).toBeGreaterThan(o.width - e.radius - RIDER_R - ROUND);
  }, LIMIT_MS);
});

describe('the gate is the wall to every other body (BALANCE-feel.md l.307)', () => {
  it('an ordinary ground body that hunts a rider past the gate is held at it', () => {
    const bed = bedOn(COURT);
    const g = bed.gates()[0]!;
    const way = sideOf(bed.walls, g);
    const m = mouth(bed.walls, g, RIDER_R);
    // The rider past the gate, outside the walls (a place of the test, not of the game).
    bed.rider({ x: g.x + way.x * FAR, y: g.y + way.y * FAR });
    bed.look(m);
    const e = bed.put(SWARMER, { x: m.x - way.x * FAR, y: m.y - way.y * FAR });
    let nearest = Infinity;
    for (let i = 0; i < bed.data.stepHz * 4; i++) {
      bed.step();
      expect(out(bed.walls, e), `tick ${i}`).toBeLessThanOrEqual(ROUND);
      nearest = Math.min(nearest, 0 - inGate(bed.walls, g, e.pos).past - e.radius);
    }
    expect(e.gone).toBe(false);
    // It came to the gate: the hold is no accident of a body that never went that way.
    expect(nearest).toBeLessThanOrEqual(RIDER_R);
  }, LIMIT_MS);

  it('the Plunderer whose clock is over is held at a wall where no gate stands: set past it, it is put back inside', () => {
    const bed = bedOn(COURT);
    const g = bed.gates()[0]!;
    const e = before(bed, g, 1 / 2);
    bed.step(clockTicks(bed) / 2);
    expect(e.gone).toBe(false);
    // Its clock run out by the bed (the clock set on), a wall's corner under it: no gate is near.
    const corner = { x: bed.walls.x1 as number, y: bed.walls.y1 };
    bed.state.clock.tick += clockTicks(bed);
    expect(plunder.passesGates(bed.state, bed.ctx, e)).toBe(true);
    e.pos = { x: corner.x + e.radius, y: corner.y + e.radius };
    bed.step();
    expect(e.gone).toBe(false);
    expect(out(bed.walls, e)).toBeLessThanOrEqual(ROUND);
    expect(escapesOf(bed, e)).toBe(0);
  }, LIMIT_MS);
});

// THE WORD OF THE GATE (the lead's order of Dec 6, 2026, 5:50 PM MT; the contract's Enemy.passesGates and
// passerOf, src/sim/contract/gate-pass.ts, types.ts: "WRITTEN by the body's owner alone, in its own step, on
// every tick: set where it asks the gates for the body as their passer on that step, taken off (deleted,
// never false) where it does not"). The module says on the body what it rules of the gates for it: true on
// the escaping Plunderer between walls whose clock is over (l.488; BALANCE-feel.md l.307), the key absent on
// every other body and on him until then. Not a test of the view: a view of 1 by name.
describe('the word of the gate: Enemy.passesGates says what the module rules of the gates for the body', () => {
  /** What a body says of the gates as a tick ends: the key itself, and the contract's one reading of it. */
  const said = (e: Enemy): [boolean, boolean] => ['passesGates' in e, passerOf(e) === GATE_PASSER];

  for (const [name, level] of [['Walled Courtyard', COURT], ['Bridge', BRIDGE]] as const) {
    it(`${name}: the Plunderer says nothing until its clock is over, and true from that tick to the tick it leaves by its gate`, () => {
      const bed = bedOn(level, VIEW_OF_ONE);
      const g = bed.gates().reduce((a, o) => (far(o, bed.mid) < far(a, bed.mid) ? o : a));
      const way = sideOf(bed.walls, g);
      // As the escape's own test lays it: a few strides before the gate, the rider FAR behind it and a little aside.
      const m = mouth(bed.walls, g, RIDER_R);
      const at = { x: m.x - way.x * FAR, y: m.y - way.y * FAR };
      bed.rider({ x: at.x - way.x * FAR + way.y * RIDER_R, y: at.y - way.y * FAR + way.x * RIDER_R });
      const e = bed.put(PLUNDERER, at);
      expect(said(e)).toEqual([false, false]);
      let seen = -1;
      let early = 0;
      let late = 0;
      const limit = clockTicks(bed) * 2;
      for (let i = 0; i < limit && !e.gone; i++) {
        bed.step();
        if (seen < 0) seen = bed.state.clock.tick;
        // The form of the word, on every tick (the contract's guard: true, or the key taken off).
        expect(gatePassStrays(bed.state.enemies), `tick ${i}`).toEqual([]);
        if (e.gone) break;
        // The word is the module's own answer of this tick (./plunderer.ts, passesGates), neither sooner nor later.
        const rules = plunder.passesGates(bed.state, bed.ctx, e);
        expect(said(e), `tick ${i}`).toEqual([rules, rules]);
        if (bed.state.clock.tick < seen + clockTicks(bed)) {
          expect(rules, `tick ${i}: the clock is not over`).toBe(false);
          early += 1;
        } else if (rules) late += 1;
      }
      // It said nothing for the clock's length, it said true after it, and it left by the gate saying so.
      expect(early).toBeGreaterThan(0);
      expect(late).toBeGreaterThan(0);
      expect(e.gone, 'it left').toBe(true);
      expect(escapesOf(bed, e)).toBe(1);
    }, LIMIT_MS);
  }

  it('an ordinary ground body between walls never says it, though it stands at a gate for longer than the clock', () => {
    const bed = bedOn(COURT, VIEW_OF_ONE);
    const g = bed.gates()[0]!;
    const way = sideOf(bed.walls, g);
    const m = mouth(bed.walls, g, RIDER_R);
    bed.rider({ x: g.x + way.x * FAR, y: g.y + way.y * FAR });
    bed.look(m);
    const e = bed.put(SWARMER, { x: m.x - way.x * FAR, y: m.y - way.y * FAR });
    for (let i = 0; i < clockTicks(bed) + bed.data.stepHz; i++) {
      bed.step();
      expect(said(e), `tick ${i}`).toEqual([false, false]);
    }
    expect(e.gone).toBe(false);
  }, LIMIT_MS);

  it('a Plunderer on a field with no walls never says it, before its clock is over or after: his way out there is off the camera, by no gate', () => {
    const open = mapShapes().map((r) => r.level).filter((l) => !walledLevel(l)).sort((a, b) => a - b)[0]!;
    const bed = bedOn(open, VIEW_OF_ONE);
    expect(bed.state.field.bounds).toBeUndefined();
    const from = { ...bed.state.rider.pos };
    const e = bed.put(PLUNDERER, { x: from.x + FAR, y: from.y });
    let seen = -1;
    let late = 0;
    for (let i = 0; i < clockTicks(bed) * 2 && !e.gone; i++) {
      bed.step();
      if (seen < 0) seen = bed.state.clock.tick;
      if (e.gone) break;
      expect(said(e), `tick ${i}`).toEqual([false, false]);
      if (bed.state.clock.tick >= seen + clockTicks(bed)) late += 1;
    }
    // He lived past his clock on the field (the rider stands, the camera with him): the silence after it is no accident.
    expect(late).toBeGreaterThan(0);
  }, LIMIT_MS);

  it('the word is taken off, never written false: a body the module does not ask the gates for loses a word that stood on it, on its next step', () => {
    const bed = bedOn(COURT, VIEW_OF_ONE);
    const g = bed.gates()[0]!;
    const e = before(bed, g, 1 / 2);
    const other = bed.put(SWARMER, { x: bed.mid.x, y: bed.mid.y });
    // A word laid by the test on each, where the module rules none: the Plunderer's clock has not run, the other is no Plunderer.
    e.passesGates = true;
    other.passesGates = true;
    bed.step();
    expect(plunder.passesGates(bed.state, bed.ctx, e)).toBe(false);
    expect([said(e), said(other)]).toEqual([[false, false], [false, false]]);
    expect(gatePassStrays(bed.state.enemies)).toEqual([]);
  }, LIMIT_MS);
});
