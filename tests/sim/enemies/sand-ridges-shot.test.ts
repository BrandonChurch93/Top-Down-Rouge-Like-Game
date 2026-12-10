// A Sand Ridge whose crest rises on a shot that is already inside its footprint (work/OWED.md, O651: "A ridge
// that rises on a body or on a shot already inside it: not played by a test"; the body is played in
// sand-ridges.test.ts, the rider's and a ground body's; the shot was not).
// game-plan/ENEMIES-behaviours.md l.562, "No solid collision in the tell"; l.564, "At tell end recheck no rider
// or ground body overlaps ... If either fails, go straight to harmless crumble"; "Straight floor-level
// projectiles from either side, including the rider's arrows, terminate at the near edge with a small sand
// puff, no bounce or penetration".
//
// The two sides, each with the real modules and nothing doubled but the knight's own steps: a Skirmisher's
// Single Bolt (the enemies' module, its Skirmisher's hand and its Sand Ridges rule) and the Longbow's arrow
// (the weapons' module), each on the field's own barriers (src/sim/field/barriers). The ridge is laid by the
// rule's own call, as the module makes it when a carrier's attack ended, a tell's length before the tick on
// which the shot will stand in its footprint; the test puts no barrier and moves no shot.
//
// What the two sides come to, as the build stands (MEASURED by this file):
//  - the enemies' bolt: a shot is no rider and no ground body, but it is a damage shape, and in the footprint
//    it stands within the way-out width of both tips (l.561, "at least one route around a tip at the way-out
//    width: 1.63 L between the tip and a damage shape"), so the tell's end finds no route and the ridge
//    crumbles: no crest, and the bolt flies its whole way. The reading is the rule's own (ridges.ts,
//    routeRound: the lead's PICK of Dec 3, 2026, 11:45 AM MT, the tests of l.561 run again at the tell's end;
//    tipOpen: "A damage shape is a hazard that can hurt and is not spent, whoever laid it").
//  - the knight's arrow: no rider, no ground body and no damage shape of the enemies', so the crest rises on
//    it, and the arrow does not go on through the crest. Where a shot that is already past the near edge ends
//    the plan does not say.
// PICK, the build's as it stands and pinned here (ENEMIES-behaviours.md l.564 names the near edge and says
// nothing of a shot inside the footprint when the crest rises; src/sim/contract/solids.ts, firstHit: "A path
// that starts inside a solid meets it at once"; src/sim/weapons/frame.ts, shotStop): the arrow ends where it
// stood when the crest rose, and is gone on the tick after. To undo: the lines of this file that ask the place.
// Every number is read from the data: the cards' measures, the ridge's own, the settings.
import { describe, expect, it, vi } from 'vitest';
import { hypot } from '../../../src/core/math';
import { settingNumber } from '../../../src/data/index';
import { makeFixture, solidGap, stubModules } from '../../../src/sim/contract/index';
import type { Barrier, Enemy, Fixture, Hazard, SimEvent, Vec } from '../../../src/sim/contract/index';
import { bodyId, enemies, hostOf } from '../../../src/sim/enemies/index';
import { num } from '../../../src/sim/enemies/reads';
import { RIDGE, RIDGE_CARRIERS, ridgeMeasures, ridgeOf, ridgeSolid, ridges } from '../../../src/sim/enemies/ridges';
import { barriersStep, lowerBarrier, raiseBarrier } from '../../../src/sim/field/barriers';
import { weapons } from '../../../src/sim/weapons/index';
import { checkRows } from '../weapons/helper';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT). Of the test alone: no rule of the game reads it. MEASURED alone: the whole file under 5,000 ms.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const CARD = 'Sand Ridges, LA4 Flanker, Heavy Shieldbearer and Charger';
/** The rule's land, as its card's heading names it. */
const LAND = CARD.split(' ')[2]!.replace(',', '');
const BOLT = 'Single Bolt, Skirmisher';
const CUT = 'Cut-in, Pack Flanker';
const SHOT = 'skirmisher.shot';
const LONGBOW = 'longbow';
const m = ridgeMeasures();
/** What the rounding may leave between two places that are one: a bound of the arithmetic, no number of the game. */
const ROUND = 1e-9;

interface Field extends Fixture {
  events: SimEvent[];
  /** One tick, in the loop's own order (src/sim/loop/sim.ts, steps 4 to 7 and 15): the enemies move, the weapons fire, the clean-ups. */
  step(): void;
}

/** A field with the real enemies, the real weapons and the field's own barriers. */
function makeField(): Field {
  const stubs = stubModules();
  const f = makeFixture({
    modules: {
      ...stubs, enemies, weapons,
      field: { ...stubs.field, raise: raiseBarrier, lower: (s, _c, id) => lowerBarrier(s, id), cleanUp: (s, c) => barriersStep(s, c) },
    },
  });
  const events: SimEvent[] = [];
  return {
    ...f, events,
    step() {
      f.state.clock.tick += 1;
      enemies.move(f.state, f.ctx);
      weapons.fire(f.state, f.ctx);
      enemies.cleanUp(f.state, f.ctx);
      f.modules.field.cleanUp(f.state, f.ctx);
      events.push(...f.ctx.takeEvents());
    },
  };
}

/** The body of the rule's land that plays a role, by the roster's own word. */
function bodyOf(f: Fixture, role: string): ReturnType<typeof bodyId> {
  const land = f.data.tables.rosters.find((l) => l.code === LAND)!;
  const body = land.bodies.find((b) => b.fields['Behaviour']?.raw === role)!;
  return bodyId(f.data, LAND, body.name);
}
const spawn = (f: Fixture, body: ReturnType<typeof bodyId>, pos: Vec, hp: number | null = null): Enemy =>
  enemies.spawn(f.state, f.ctx, { body, form: 'regular', pos, hpMult: 1, hp, slot: -1 });
/** A carrier of the rule far from the knight, so that it comes to no card of its own within a test (sand-ridges.test.ts, idle). */
const carrierOf = (f: Fixture): Enemy =>
  spawn(f, bodyId(f.data, LAND, RIDGE_CARRIERS[0]!), { x: f.state.rider.pos.x - f.state.view.w * (RIDGE_CARRIERS.length + 1), y: f.state.rider.pos.y });

const ridgeHazards = (f: Fixture): Hazard[] => f.state.hazards.filter((h) => h.own['hand'] === RIDGE);
const crests = (f: Fixture): Barrier[] => f.state.field.barriers ?? [];
/**
 * The rule's own call, as the module makes it when a carrier's attack ended (sand-ridges.test.ts, end): the
 * ridge across `dir` whose middle is `mid`.
 */
function layRidge(f: Fixture, carrier: Enemy, mid: Vec, dir: Vec): Hazard | undefined {
  const back = carrier.radius + m.pastFeet + m.thick / 2;
  const at = { x: mid.x - dir.x * back, y: mid.y - dir.y * back };
  ridges.ended!(f.state, f.ctx, hostOf(f.state, f.ctx), carrier, { at, dir, card: CUT, blocked: false });
  return ridgeHazards(f)[0];
}
/** How far a place lies along `dir` from `from`. */
const along = (from: Vec, dir: Vec, p: Vec): number => (p.x - from.x) * dir.x + (p.y - from.y) * dir.y;
const inside = (shape: Barrier['shape'], p: Vec): boolean => solidGap(shape, p.x, p.y, 0) < 0;

describe('a Skirmisher\'s Single Bolt in the footprint of a Sand Ridge when its tell ends', () => {
  const R = num(BOLT, 'shotDiameter_L') / 2;
  /** The middle of the FireBand. */
  const MID = (num(BOLT, 'rangeFrom_L') + num(BOLT, 'range_L')) / 2;

  interface Flight {
    f: Field;
    /** The knight's place, the tick of the release, the shot's tip after each tick it was listed on. */
    rider: Vec;
    releaseAt: number;
    tips: Map<number, Vec>;
    lastAt: number;
    /** The crests that stood after each tick, the ticks a ridge was in the list after, and the ridge laid. */
    stood: Map<number, Barrier[]>;
    listed: number[];
    ridge: Hazard | undefined;
  }

  /**
   * A regular Skirmisher of the land in the middle of its band shoots at a knight who stands; nothing else is
   * near. `lay` is asked after every tick and may lay a ridge. With `ticks` no Skirmisher is put and the field
   * is stepped that many ticks. The knight's own step that lands a hit is not played (the modules' stub): the
   * bolt flies its whole way over him.
   */
  function fly(lay?: (f: Field, carrier: Enemy) => Hazard | undefined, ticks?: number): Flight {
    const f = makeField();
    // The knight looses nothing in this half.
    f.state.build.weapons = [];
    weapons.rebuild(f.state, f.ctx);
    const at = { ...f.state.rider.pos };
    const shooter = ticks === undefined ? spawn(f, bodyOf(f, BOLT.split(',')[1]!.trim()), { x: at.x + MID, y: at.y }) : null;
    const carrier = carrierOf(f);
    const out: Flight = { f, rider: at, releaseAt: -1, tips: new Map(), lastAt: -1, stood: new Map(), listed: [], ridge: undefined };
    const most = ticks ?? f.ctx.ticks(settingNumber('despawn_far_delay_s'));
    for (let i = 0; i < most; i++) {
      f.step();
      const tick = f.state.clock.tick;
      const shot = shooter === null ? undefined : f.state.hazards.find((h) => h.ownerId === shooter.id && h.own['hand'] === SHOT && h.phase === 'live' && h.shape.kind === 'capsule');
      out.stood.set(tick, [...crests(f)]);
      if (ridgeHazards(f).length > 0) out.listed.push(tick);
      if (shot && shot.shape.kind === 'capsule') {
        if (out.releaseAt < 0) out.releaseAt = tick;
        out.tips.set(tick, { x: shot.shape.x1, y: shot.shape.y1 });
        out.lastAt = tick;
      } else if (out.releaseAt >= 0 && tick > out.lastAt + f.ctx.ticks(m.tell)) break;
      out.ridge ??= lay?.(f, carrier);
    }
    return out;
  }

  const dry = fly();
  const from = dry.tips.get(dry.releaseAt)!;
  const end = dry.tips.get(dry.lastAt)!;
  const reach = hypot(end.x - from.x, end.y - from.y);
  const dir: Vec = { x: (end.x - from.x) / reach, y: (end.y - from.y) / reach };
  /** The tick the tell is to end on: the first on which the dry bolt's tip has come half the way to the knight. */
  const riseAt = [...dry.tips.keys()].find((t) => along(from, dir, dry.tips.get(t)!) >= along(from, dir, dry.rider) / 2)!;
  const before = dry.tips.get(riseAt - 1)!;
  const onIt = dry.tips.get(riseAt)!;
  /** The ridge's middle: between the bolt's places on the tick before the tell's end and on that tick. */
  const mid: Vec = { x: (before.x + onIt.x) / 2, y: (before.y + onIt.y) / 2 };
  const layAt = riseAt - dry.f.ctx.ticks(m.tell);
  const lay = (f: Field, carrier: Enemy): Hazard | undefined => (f.state.clock.tick === layAt ? layRidge(f, carrier, mid, dir) : undefined);
  const wet = fly(lay);

  it('the case stands: the ridge was laid in the Skirmisher\'s own wind-up, across the bolt\'s line, clear of the knight and of the shooter, and its tell ends with the bolt in its footprint', () => {
    expect(dry.releaseAt).toBeGreaterThan(0);
    expect(riseAt - 1).toBeGreaterThanOrEqual(dry.releaseAt);
    expect(layAt).toBeGreaterThan(0);
    expect(layAt).toBeLessThan(dry.releaseAt);
    expect(wet.ridge).toBeDefined();
    expect(wet.ridge!.liveAt).toBe(riseAt);
    const shape = ridgeSolid(wet.ridge!);
    expect([inside(shape, before), inside(shape, onIt)]).toEqual([true, true]);
    // Neither the knight nor the shooter is on it, and no ground body: "no rider or ground body overlaps" holds.
    expect(solidGap(shape, dry.rider.x, dry.rider.y, settingNumber('rider_body_radius_L'))).toBeGreaterThan(0);
    for (const e of wet.f.state.enemies) expect(solidGap(shape, e.pos.x, e.pos.y, e.radius), e.role).toBeGreaterThan(0);
    // With no ridge the bolt flies on over the knight's place.
    expect(dry.lastAt).toBeGreaterThan(riseAt + 1);
    expect(along(from, dir, end)).toBeGreaterThan(along(from, dir, dry.rider));
  });

  it('"No solid collision in the tell": to the tick before the tell\'s end the bolt flies place for place as with no ridge, into the bracket', () => {
    expect(wet.releaseAt).toBe(dry.releaseAt);
    // Laid after the step of its tick, so first counted after the next.
    expect(wet.listed[0]).toBe(layAt + 1);
    for (let t = dry.releaseAt; t < riseAt; t++) {
      expect(wet.tips.get(t), `tick ${t}`).toEqual(dry.tips.get(t));
      expect(wet.stood.get(t), `tick ${t}`).toEqual([]);
      expect(wet.listed, `tick ${t}`).toContain(t);
    }
  });

  it('an enemy\'s live bolt is a damage shape: in the footprint it stands within the way-out width of both tips, so no route round a tip is open and the ridge crumbles at its tell\'s end; no crest on any tick', () => {
    // l.561, "at least one route around a tip at the way-out width: 1.63 L between the tip and a damage shape";
    // l.564, "at least one complete reachable route stays open ... If either fails, go straight to harmless crumble".
    const width = settingNumber('way_out_solid_L');
    const ridge = ridgeOf(wet.ridge!);
    for (const tip of ridge.tips) for (const p of [before, onIt]) expect(hypot(tip.x - p.x, tip.y - p.y) - ridge.r - R).toBeLessThan(width);
    // The whole footprint lies within that width of both tips: no bolt in it leaves a tip open.
    expect(m.across).toBeLessThan(width);
    expect([...wet.stood.values()].filter((list) => list.length > 0)).toEqual([]);
    // Gone from the list in the clean-up of the tick its tell ended on, and no rest of its site left.
    expect(wet.listed[wet.listed.length - 1]).toBe(riseAt - 1);
    expect(wet.f.state.hazards.filter((h) => h.own['rule'] === wet.ridge!.own['rule'])).toEqual([]);
  });

  it('the harmless crumble displaces nothing: the bolt flies its whole way, place for place as with no ridge', () => {
    expect([...wet.tips]).toEqual([...dry.tips]);
    expect(wet.lastAt).toBe(dry.lastAt);
  });

  it('it is the bolt that crumbles it: the same ridge, laid on the same tick with no Skirmisher on the field, rises at its tell\'s end and says it stops shots', () => {
    const bare = fly(lay, riseAt + 1);
    expect(bare.ridge).toBeDefined();
    expect(bare.ridge!.shape).toEqual(wet.ridge!.shape);
    expect(bare.stood.get(riseAt - 1)).toEqual([]);
    const stood = bare.stood.get(riseAt)!;
    expect(stood.length).toBe(1);
    expect(stood[0]!.stopsShots).toBe(true);
    expect(stood[0]!.shape).toEqual(ridgeSolid(bare.ridge!));
  });
});

describe('the Longbow\'s arrow in the footprint of a Sand Ridge when its crest rises', () => {
  const row = checkRows(LONGBOW)[0]!;
  const reach = settingNumber('aim_reach_nearest_L');
  /** Where the foe stands ahead of the knight: three quarters of the reach the Longbow aims in (tests/sim/weapons/contract3.test.ts). */
  const FAR = reach - reach / 2 / 2;

  interface Arrow { id: number; x0: number; y0: number; x1: number; y1: number }
  interface Volley {
    f: Field;
    rider: Vec;
    dir: Vec;
    target: Enemy;
    /** The arrows in flight after each tick, and the ticks of the hits on the foe. */
    arrows: Map<number, Arrow[]>;
    hits: number[];
    stood: Map<number, Barrier[]>;
    ridge: Hazard | undefined;
  }

  /**
   * The knight with the Longbow of the check's first row, a foe of the land ahead of him that is held in its
   * place and cannot die, for `ticks` ticks. `lay` is asked after every tick and may lay a ridge.
   */
  function shoot(ticks: number, lay?: (f: Field, carrier: Enemy) => Hazard | undefined): Volley {
    const f = makeField();
    f.state.build.weapons = [{ item: LONGBOW, rank: row.rank, form: row.form, since: f.state.clock.tick, own: {} }];
    weapons.rebuild(f.state, f.ctx);
    f.state.build.derived.critChancePct = 0;
    const at = { ...f.state.rider.pos };
    const dir: Vec = { x: f.state.rider.facing, y: 0 };
    const place = { x: at.x + dir.x * FAR, y: at.y };
    const target = spawn(f, bodyOf(f, 'Swarmer'), place, Number.MAX_SAFE_INTEGER);
    const carrier = carrierOf(f);
    const out: Volley = { f, rider: at, dir, target, arrows: new Map(), hits: [], stood: new Map(), ridge: undefined };
    let seen = 0;
    for (let i = 0; i < ticks; i++) {
      // The foe is held: a body of the real module walks, and a walk onto the ridge's ground would be another test.
      target.pos = { ...place };
      target.prev = { ...place };
      f.step();
      const tick = f.state.clock.tick;
      for (const e of f.events.slice(seen)) if (e.type === 'enemyHit' && e.id === target.id && e.weapon === LONGBOW) out.hits.push(tick);
      seen = f.events.length;
      const flying: Arrow[] = [];
      for (const s of f.state.shapes) if (s.weapon === LONGBOW && s.flight === true && s.shape.kind === 'capsule') flying.push({ id: s.id, x0: s.shape.x0, y0: s.shape.y0, x1: s.shape.x1, y1: s.shape.y1 });
      out.arrows.set(tick, flying);
      out.stood.set(tick, [...crests(f)]);
      out.ridge ??= lay?.(f, carrier);
    }
    return out;
  }

  const probe = makeField();
  const tell = probe.ctx.ticks(m.tell);
  const solid = probe.ctx.ticks(m.solid);
  /** The ticks ridden: a tell, a crest's whole time, and a tell and a crest's time more for the arrows after it. */
  const SPAN = (tell + solid) * 2;
  const dry = shoot(SPAN);
  const tipOf = (a: Arrow): Vec => ({ x: a.x1, y: a.y1 });
  const far = (v: Volley, a: Arrow): number => along(v.rider, v.dir, tipOf(a));
  /**
   * The arrow and the tick: of the arrows in flight from a tell's length on that fly on a tick later, the one
   * whose tip stands nearest half the way to the foe; the earliest of equals.
   */
  let pick: { tick: number; arrow: Arrow } | null = null;
  for (const [tick, list] of dry.arrows) {
    if (tick < tell || tick + 1 + solid >= SPAN) continue;
    for (const a of list) {
      if (!dry.arrows.get(tick + 1)?.some((b) => b.id === a.id)) continue;
      if (pick === null || Math.abs(far(dry, a) - FAR / 2) < Math.abs(far(dry, pick.arrow) - FAR / 2)) pick = { tick, arrow: a };
    }
  }
  const stoodAt = pick!.tick;
  const riseAt = stoodAt + 1;
  const tip = tipOf(pick!.arrow);
  const layAt = riseAt - tell;
  const wet = shoot(SPAN, (f, carrier) => (f.state.clock.tick === layAt ? layRidge(f, carrier, tip, dry.dir) : undefined));
  const hitsIn = (v: Volley, a: number, b: number): number => v.hits.filter((t) => t >= a && t < b).length;

  it('the case stands: an arrow in flight half the way to the foe, a ridge laid a tell before across its line, clear of the knight and of the foe, its tell ending with the arrow\'s tip in the footprint', () => {
    expect(pick).not.toBeNull();
    expect(layAt).toBeGreaterThanOrEqual(0);
    expect(wet.ridge).toBeDefined();
    expect(wet.ridge!.liveAt).toBe(riseAt);
    const shape = ridgeSolid(wet.ridge!);
    expect(inside(shape, tip)).toBe(true);
    expect(solidGap(shape, dry.rider.x, dry.rider.y, settingNumber('rider_body_radius_L'))).toBeGreaterThan(0);
    expect(solidGap(shape, dry.target.pos.x, dry.target.pos.y, dry.target.radius)).toBeGreaterThan(0);
    // With no ridge that arrow flies on and the foe is hit in the time the crest would stand.
    expect(far(dry, dry.arrows.get(riseAt)!.find((a) => a.id === pick!.arrow.id)!)).toBeGreaterThan(far(dry, pick!.arrow));
    expect(hitsIn(dry, riseAt, riseAt + solid)).toBeGreaterThan(0);
  });

  it('"No solid collision in the tell": to the tick before the rise every arrow flies as with no ridge, and the foe is hit as with none', () => {
    for (let t = 1; t < riseAt; t++) {
      expect(wet.arrows.get(t), `tick ${t}`).toEqual(dry.arrows.get(t));
      expect(wet.stood.get(t), `tick ${t}`).toEqual([]);
    }
    expect(hitsIn(wet, 0, riseAt)).toBe(hitsIn(dry, 0, riseAt));
  });

  it('the crest rises on the arrow, and the arrow ends where it stood: on the tick of the rise it is shown with no stretch at that place, and on the next it is gone', () => {
    expect(wet.stood.get(riseAt)!.length).toBe(1);
    expect(wet.stood.get(riseAt)![0]!.stopsShots).toBe(true);
    // The enemies move before the weapons fire in a tick (src/sim/loop/sim.ts): the crest stands when the arrow's turn comes.
    const now = wet.arrows.get(riseAt)!.find((a) => a.id === pick!.arrow.id);
    expect(now).toEqual({ id: pick!.arrow.id, x0: tip.x, y0: tip.y, x1: tip.x, y1: tip.y });
    expect(wet.arrows.get(riseAt + 1)!.some((a) => a.id === pick!.arrow.id)).toBe(false);
    expect(dry.arrows.get(riseAt + 1)!.some((a) => a.id === pick!.arrow.id)).toBe(true);
  });

  it('no penetration: while the crest stands no arrow is shown past the place that one stood at, and the foe behind the crest is never hit; with no ridge it is', () => {
    const until = wet.ridge!.endAt;
    expect(until).toBe(riseAt + solid);
    let shown = 0;
    for (let t = riseAt; t < until; t++) {
      expect(wet.stood.get(t)!.length, `tick ${t}`).toBe(1);
      for (const a of wet.arrows.get(t)!) {
        shown += 1;
        expect(far(wet, a), `tick ${t}`).toBeLessThanOrEqual(along(wet.rider, wet.dir, tip) + ROUND);
      }
    }
    // Arrows did fly at the crest in that time: the one inside it and the ones loosed after, which end at its near edge.
    expect(shown).toBeGreaterThan(1);
    expect(hitsIn(wet, riseAt, until)).toBe(0);
    expect(hitsIn(dry, riseAt, until)).toBeGreaterThan(0);
  });

  it('"At solid expiry collision drops immediately": after the crest\'s last tick the arrows fly to the foe again', () => {
    const until = wet.ridge!.endAt;
    expect(wet.stood.get(until)).toEqual([]);
    expect(hitsIn(wet, until, SPAN + 1)).toBeGreaterThan(0);
  });
});
