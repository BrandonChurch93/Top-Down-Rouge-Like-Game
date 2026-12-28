// THE WALLS' SEAM, the director's side (the lead's orders of Dec 3, 2026, 10:42, 10:49 and 10:51 PM MT; A's
// word of 10:49 PM MT: "The director's point of an arc is legal only when its body's circle is inside by it
// AND field.freePlace gives the point back unmoved; else that arc is denied and the next open arc is tried;
// with none, the body stays owed ... Never a place moved inward").
// BALANCE-feel.md l.398: "On Walled Courtyard and Bridge, ordinary spawns remain strictly inside the map
// walls at legally off-camera locations ...; if a spawn arc has no legally off-camera spot inside the walls
// on a given tick, that spawn shifts to another open off-camera arc or defers."
// The walls of these tests are bounds written on the state by the test, from the settings of the two walled
// maps and from the bed's own view; an Open Field has none. The rides of the real walls are walls-ride.test.ts.
import { describe, expect, it } from 'vitest';
import { levels, settingNumber } from '../../../src/data/index';
import { clipCuts, clipStrays, clipWalls, enemyById, firstHit, insideBounds, levelId, solidCapsule, solidCircle } from '../../../src/sim/contract/index';
import type { Bounds, Enemy, Hazard, LevelId, Solid, State, Vec } from '../../../src/sim/contract/index';
import { EVENT_KINDS, FILE_KEY, GOLD_EVENT, bodyRadius, eliteSlots, fileBody, goldLessonLevel, goldRunner, goldTimesS, notHeldKey, spawnPlace, walledLevel } from '../../../src/sim/director/index';
import { SWEEP_EDGES, pickSweep, planSweep, sweepBody, sweepLaneWidthL } from '../../../src/sim/director/sweep';
import { makeBed, mine } from './driver';
import type { Bed } from './driver';
import { field } from '../../../src/sim/field/index';

/** What the rounding may leave: a bound of the arithmetic, no number of the game. */
const ROUND = 1e-9;
/** How many places a test of the draws asks: only a count of the test. */
const DRAWS = 400;
/** How many seeds a test of a drawn bearing rides: a count of the test, no number of the game. */
const SEEDS = 12;

const data = makeBed().sim.data;
const MARGIN = settingNumber('spawn_ring_margin_L');
const COURT = settingNumber('courtyard_size_L') / 2;
const BRIDGE = settingNumber('bridge_width_L') / 2;
const OVERSCAN = settingNumber('camera_wall_overscan_L');
const IDS: LevelId[] = levels.flatMap((land) => land.levels.map((l) => levelId({ land: land.number, level: l.level })));

interface Own {
  next: Record<string, number>;
  queue: number[];
  acc: number;
  files?: number;
  gold?: { sent: number; id: number };
  pending: { kind: string; size: number; marks: number[]; angle: number }[];
  noPlace?: string[];
  notHeld?: Record<string, number>;
  sweepDue?: { size: number; edge: number };
  eventBeatUntil?: number;
  lessonRole?: string;
  gap?: { tick: number; x: number; y: number };
}
const ownOf = (state: State): Own => state.director.own as unknown as Own;

/** Walls on which no place off the screen is inside: the view's own rectangle. */
function shut(bed: Bed): void {
  const v = bed.state.view;
  bed.state.field.bounds = { x0: v.x - v.w / 2, y0: v.y - v.h / 2, x1: v.x + v.w / 2, y1: v.y + v.h / 2 };
}
/** No walls: an Open Field. */
function open(bed: Bed): void {
  delete bed.state.field.bounds;
}
/** How far a body's nearest side lies past the view's edge (under 0: some of it is in the view). */
function past(state: State, pos: Vec, r: number): number {
  return Math.max(Math.abs(pos.x - state.view.x) - state.view.w / 2, Math.abs(pos.y - state.view.y) - state.view.h / 2) - r;
}
/** No event before the level's end. */
function noEvents(bed: Bed): void {
  const own = ownOf(bed.state);
  const never = bed.sim.data.level(bed.state.meta.start.level).lengthS;
  for (const k of Object.keys(own.next)) own.next[k] = never + never;
}
/** The events said not held on a bed so far (the contract's eventNotHeld), counted by the key of the director's own book; none = undefined. */
function saidNotHeld(bed: Bed): Record<string, number> | undefined {
  let out: Record<string, number> | undefined;
  for (const e of bed.events) {
    if (e.type !== 'eventNotHeld') continue;
    out ??= {};
    out[notHeldKey(e.kind, e.why)] = (out[notHeldKey(e.kind, e.why)] ?? 0) + 1;
  }
  return out;
}
const spawned = (bed: Bed, from = 0): number => bed.events.slice(from).filter((e) => e.type === 'enemySpawned').length;
const second = (bed: Bed): number => bed.sim.data.stepHz;

describe('the walls\' seam: a spawn place on a level with walls', () => {
  const R = bodyRadius(data, 'Fodder', 'regular');

  /** A Courtyard whose east wall stands the camera's overscan inside the screen's east edge: the east arc is closed. */
  function byEastWall(): Bed {
    const bed = makeBed();
    const v = bed.state.view;
    v.x = COURT + OVERSCAN - v.w / 2;
    bed.state.rider.pos.x = v.x;
    bed.state.field.bounds = { x0: -COURT, y0: -COURT, x1: COURT, y1: COURT };
    return bed;
  }

  it('every place is strictly inside the walls and the whole body off the screen; a place the walls deny shifts to another arc, with no draw more', () => {
    const bed = byEastWall();
    const twin = byEastWall();
    open(twin);
    const b = bed.state.field.bounds as Bounds;
    let shifted = 0;
    let same = 0;
    for (let i = 0; i < DRAWS; i++) {
      const got = spawnPlace(bed.state, bed.sim.ctx, R);
      const was = spawnPlace(twin.state, twin.sim.ctx, R)!;
      if (got === null) continue;
      expect(insideBounds(b, got.x, got.y, R)).toBe(true);
      expect(past(bed.state, got, R)).toBeGreaterThanOrEqual(MARGIN - ROUND);
      if (insideBounds(b, was.x, was.y, R)) {
        expect(got).toEqual(was);
        same += 1;
      } else {
        // Turned by whole quarter turns about the view's centre: on another edge, the same way off it.
        expect(Math.abs(got.x - was.x) + Math.abs(got.y - was.y)).toBeGreaterThan(R);
        shifted += 1;
      }
    }
    expect(same).toBeGreaterThan(0);
    expect(shifted).toBeGreaterThan(0);
    // The two beds drew the same count: their next numbers are one.
    expect(bed.sim.ctx.stream('spawn.place').next()).toBe(twin.sim.ctx.stream('spawn.place').next());
  });

  it('a place that touches a wall is not inside: strictly', () => {
    const bed = makeBed();
    const at = spawnPlace(makeBed().state, makeBed().sim.ctx, R)!;
    // Walls whose faces touch the body's circle at the place an Open Field gives: that place is denied.
    bed.state.field.bounds = { x0: at.x - R, y0: at.y - R, x1: at.x + R, y1: at.y + R };
    const got = spawnPlace(bed.state, bed.sim.ctx, R);
    expect(got === null || got.x !== at.x || got.y !== at.y).toBe(true);
  });

  it('with no arc open the answer is null, and on an Open Field the place is the one of before the seam', () => {
    const bed = makeBed();
    shut(bed);
    for (let i = 0; i < DRAWS; i++) expect(spawnPlace(bed.state, bed.sim.ctx, R)).toBeNull();
    const a = makeBed();
    const c = makeBed();
    c.state.field.bounds = { x0: null, y0: null, x1: null, y1: null };
    for (let i = 0; i < DRAWS; i++) expect(spawnPlace(c.state, c.sim.ctx, R)).toEqual(spawnPlace(a.state, a.sim.ctx, R));
  });
});

describe('the walls\' seam: an arrival with no legal place defers', () => {
  it('the waves: nothing is born while no arc is open, the arrivals stay owed, and they come when one opens', () => {
    const bed = makeBed();
    bed.steps(1);
    noEvents(bed);
    shut(bed);
    const from = bed.events.length;
    bed.steps(second(bed) * Math.ceil(settingNumber('arrival_grace_s')));
    expect(spawned(bed, from)).toBe(0);
    expect(ownOf(bed.state).acc).toBeGreaterThanOrEqual(1);
    open(bed);
    bed.steps(1);
    expect(spawned(bed, from)).toBeGreaterThan(0);
  });

  it('an elite that is due stays due, and arrives on the tick an arc opens', () => {
    const bed = makeBed();
    const level = bed.sim.data.level(bed.state.meta.start.level);
    expect(eliteSlots(bed.sim.data, level).length).toBeGreaterThan(0);
    // One second short of its time, then the walls shut, then two seconds: its time comes with no arc open.
    bed.toWave(level.eliteTimesS[0]! - 1);
    expect(bed.events.some((e) => e.type === 'eliteArrived')).toBe(false);
    shut(bed);
    bed.steps(second(bed) + second(bed));
    expect(bed.events.some((e) => e.type === 'eliteArrived')).toBe(false);
    expect(ownOf(bed.state).queue.length).toBe(1);
    open(bed);
    bed.steps(1);
    expect(bed.events.filter((e) => e.type === 'eliteArrived').length).toBe(1);
    expect(ownOf(bed.state).queue).toEqual([]);
  });

  it('a held elite whose return has no legal place stays held, first of its line, and returns when an arc opens', () => {
    const bed = makeBed();
    const ctx = bed.sim.ctx;
    const level = bed.sim.data.level(bed.state.meta.start.level);
    bed.toWave(level.eliteTimesS[0]!);
    bed.steps(1);
    const arrived = bed.events.find((e) => e.type === 'eliteArrived');
    if (!arrived || arrived.type !== 'eliteArrived') throw new Error('no elite arrived');
    const body = enemyById(bed.state, arrived.id)!.body;
    bed.sim.modules.director.withdrawElites(bed.state, ctx);
    expect(bed.state.director.heldElites.length).toBe(1);
    bed.state.director.own['returnAt'] = bed.state.clock.tick + 1;
    shut(bed);
    bed.steps(second(bed));
    expect(bed.events.some((e) => e.type === 'eliteReturned')).toBe(false);
    expect(bed.state.director.heldElites.map((h) => h.body)).toEqual([body]);
    open(bed);
    bed.steps(1);
    expect(bed.events.filter((e) => e.type === 'eliteReturned').length).toBe(1);
    expect(bed.state.director.heldElites).toEqual([]);
  });

  // THE GATE'S REV (the lead's order of Dec 4, 2026, 12:18 AM MT: "sendGold's line and test dropped, beat
  // back on level 6"): the gates ride with him (ENEMIES-behaviours.md l.488), so a level with walls sends
  // him as any other, strictly inside its walls, and no row of his is counted not held.
  it('a gold runner is sent on a level with walls, strictly inside them, at his first time: the event is said, his lesson\'s beat begins, and nothing is counted not held', () => {
    const id = IDS.find((x) => goldRunner(data, data.level(x)) !== null)!;
    const level = data.level(id);
    const runner = goldRunner(data, level)!;
    expect(goldLessonLevel(data, level.landCode)).toBe(level.level);
    const bed = makeBed({ start: { level: id } });
    bed.steps(1);
    noEvents(bed);
    // A Courtyard's walls round the start: the screen lies inside them, and places off it too.
    bed.state.field.bounds = { x0: 0 - COURT, y0: 0 - COURT, x1: COURT, y1: COURT };
    const own = ownOf(bed.state);
    const times = goldTimesS(level);
    const from = bed.events.length;
    const runners = (): Enemy[] => mine(bed.state).filter((e) => e.body === runner.id);
    const said = (): number => bed.events.slice(from).filter((e) => e.type === 'eventStarted' && e.kind === GOLD_EVENT).length;
    // Before his first time: none.
    bed.state.clock.wave = bed.sim.ctx.ticks(times[0]!) - second(bed);
    bed.steps(second(bed) - 1);
    expect(runners()).toEqual([]);
    expect(said()).toBe(0);
    bed.steps(1 + 1);
    expect(runners().length).toBe(1);
    const e = runners()[0]!;
    expect(insideBounds(bed.state.field.bounds, e.pos.x, e.pos.y, e.radius)).toBe(true);
    expect(own.gold?.sent).toBe(1);
    expect(said()).toBe(1);
    expect(own.lessonRole).toBe(e.role);
    expect(own.notHeld).toBeUndefined();
    expect(saidNotHeld(bed)).toBeUndefined();
  });

  it('on an Open Field a gold runner\'s row is held: nothing is counted not held', () => {
    const id = IDS.find((x) => goldRunner(data, data.level(x)) !== null && !walledLevel(data.level(x).level))!;
    const level = data.level(id);
    const bed = makeBed({ start: { level: id } });
    bed.steps(1);
    noEvents(bed);
    bed.state.clock.wave = bed.sim.ctx.ticks(goldTimesS(level)[0]!);
    bed.steps(second(bed));
    expect(ownOf(bed.state).gold?.sent).toBe(1);
    expect(ownOf(bed.state).notHeld).toBeUndefined();
    expect(saidNotHeld(bed)).toBeUndefined();
  });

  it('the level of his lesson is the level whose roster first meets him, walls or none, in each of his lands', () => {
    let lands = 0;
    let walled = 0;
    for (const land of levels) {
      const first = land.levels.map((l) => data.level(levelId({ land: land.number, level: l.level }))).find((l) => goldRunner(data, l) !== null);
      if (!first) {
        expect(goldLessonLevel(data, data.level(levelId({ land: land.number, level: land.levels[0]!.level })).landCode)).toBeNull();
        continue;
      }
      lands += 1;
      expect(goldLessonLevel(data, first.landCode)).toBe(first.level);
      if (walledLevel(first.level)) walled += 1;
    }
    expect(lands).toBeGreaterThan(0);
    // The rule is seen at work: a land's first level with him has walls.
    expect(walled).toBeGreaterThan(0);
  });

  it('a file whose first place is no legal one is not born, and no number of a file is spent', () => {
    const id = IDS.find((x) => fileBody(data, data.level(x)) !== null)!;
    const bed = makeBed({ start: { level: id } });
    bed.steps(1);
    noEvents(bed);
    shut(bed);
    const from = bed.events.length;
    bed.steps(second(bed) * Math.ceil(settingNumber('arrival_grace_s')));
    expect(spawned(bed, from)).toBe(0);
    expect(ownOf(bed.state).files).toBeUndefined();
    open(bed);
    const limit = second(bed) * bed.sim.data.level(id).lengthS;
    for (let i = 0; i < limit && ownOf(bed.state).files === undefined; i++) bed.steps(1);
    expect(ownOf(bed.state).files).toBeGreaterThan(0);
    expect(mine(bed.state).some((e) => e.ai[FILE_KEY] !== undefined)).toBe(true);
  });
});

describe('the walls\' seam: an event on a level with walls', () => {
  it('a flock forms at no edge with a place past a wall: the next edge in order, and it waits when every edge has one', () => {
    const bed = makeBed();
    const view = bed.state.view;
    const rider = bed.state.rider.pos;
    const r = bodyRadius(data, 'Fodder', 'event');
    const width = sweepLaneWidthL(data);
    const size = (data.tables.settings['ev_stampede_size'].value as { from: number; to: number }).from;
    const first = planSweep(view, rider, SWEEP_EDGES[0]!, size, r, MARGIN, width);
    // A wall between the screen and the hindmost place of the drawn edge's flock.
    const denied = (p: Vec): boolean => first.places.some((q) => q.x === p.x && q.y === p.y);
    expect(pickSweep(view, rider, 0, size, r, MARGIN, width, [], (p) => !denied(p))?.dir).toEqual(SWEEP_EDGES[1]);
    expect(pickSweep(view, rider, 0, size, r, MARGIN, width, [])?.dir).toEqual(SWEEP_EDGES[0]);
    expect(pickSweep(view, rider, 0, size, r, MARGIN, width, [], () => false)).toBeNull();
  });

  // The lead's ruling of Dec 3, 2026, 11:57 PM MT, 2 (a): "every mark laid (the ring, each landing
  // ring, each ambush place) is strictly inside the walls, and each mark gets its body on the tick it
  // promises; an event with no place inside lays no warning."
  /** One event of the kind, from the tick it is due to the tick it lands (or the limit, with no warning). */
  function eventOf(bed: Bed, kind: (typeof EVENT_KINDS)[number], aim?: number): { said: number; size: number; marks: Hazard[]; born: Vec[]; landed: boolean } {
    const own = ownOf(bed.state);
    own.next[kind] = bed.state.clock.wave / bed.sim.data.stepHz;
    const from = bed.events.length;
    const limit = second(bed) * (1 + Math.ceil(settingNumber(`ev_${kind}_warn_s`)));
    let size = 0;
    let marks: Hazard[] = [];
    let seen = false;
    let landed = false;
    // The limit is this test's own: so long for the telling (a turn at a wall may wait for a bearing that
    // fits), and from the telling so long again for the landing.
    let waited = 0;
    let ridden = 0;
    while (waited < limit && ridden < limit && !landed) {
      if (seen) ridden += 1;
      else waited += 1;
      const before = bed.events.length;
      bed.steps(1);
      const p = own.pending.find((x) => x.kind === kind);
      if (p) {
        // The bearing an event drew is the stream's; a test that wants one writes it on the tick of the warning.
        if (!seen && aim !== undefined) p.angle = aim;
        seen = true;
        size = p.size;
        marks = bed.state.hazards.filter((h) => p.marks.includes(h.id)).map((h) => JSON.parse(JSON.stringify(h)) as Hazard);
      } else if (seen) {
        landed = true;
        return {
          said: bed.events.slice(from).filter((e) => e.type === 'eventStarted' && e.kind === kind).length, size, marks, landed,
          born: bed.events.slice(before).flatMap((e) => (e.type === 'enemySpawned' && e.form === 'event' ? [e.pos] : [])),
        };
      }
    }
    return { said: bed.events.slice(from).filter((e) => e.type === 'eventStarted' && e.kind === kind).length, size, marks, born: [], landed };
  }
  /** A wall of the map as the field lays it: a capsule past the bound's line `face` along x, its flat face on it. */
  function parapet(id: number, face: number, out: number, x: number, length: number): Solid {
    return { id, class: 'wall', shape: solidCapsule(x, face + (out * OVERSCAN) / 2, length, OVERSCAN, 0) };
  }
  const riderR = settingNumber('rider_body_radius_L');

  // The manager's ruling BUILD-40, point 1 (Dec 4, 2026, 12:10 AM MT): "A ring keeps its whole count on the
  // arc of it that lies inside the walls, in ranks at the bodies' own spacing, no body born on another and
  // none nearer the knight than the ring stands; its mark is the arc that is born, as deep as its ranks, and
  // nothing past a wall." The gap "lies on the born arc, opens on free floor, never faces a wall and never
  // lies behind a pillar".
  const GAP = settingNumber('ev_ring_gap_L');
  const ringR = bodyRadius(data, 'Fodder', 'event');
  /** The radius a ring lands at round a rider who stands where he does: off the screen by the spawn margin. */
  const landsAt = (state: State): number => Math.hypot(state.view.w, state.view.h) / 2 + MARGIN + ringR + Math.hypot(state.rider.pos.x - state.view.x, state.rider.pos.y - state.view.y);
  /** The bearing of a place from the rider, and the least turn between two bearings. */
  const bearing = (state: State, pos: Vec): number => Math.atan2(pos.y - state.rider.pos.y, pos.x - state.rider.pos.x);
  const turn = (a: number, b: number): number => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
  /** The gap a ring landed with: the bearing the director told the enemies on the tick it landed. */
  const gapOf = (state: State): number => {
    const gap = ownOf(state).gap!;
    expect(gap.tick).toBe(state.clock.tick);
    return Math.atan2(gap.y, gap.x);
  };
  /** A bed whose rider stands against the south parapet of a Bridge, laid as the field lays it. */
  function atParapet(): { bed: Bed; b: Bounds } {
    const bed = makeBed();
    bed.steps(1);
    noEvents(bed);
    const rider = bed.state.rider.pos;
    const b: Bounds = { x0: null, y0: rider.y + riderR - BRIDGE - BRIDGE, x1: null, y1: rider.y + riderR };
    bed.state.field.bounds = b;
    const long = BRIDGE * BRIDGE;
    bed.state.field.solids = [parapet(1, b.y0!, -1, rider.x, long), parapet(2, b.y1!, 1, rider.x, long)];
    return { bed, b };
  }

  it('a ring at a wall bears the count it was given: every body strictly inside the walls, in ranks, none born on another and none nearer the knight than the ring stands', () => {
    const { bed, b } = atParapet();
    const landR = landsAt(bed.state);
    // The ring is cut: the place straight past the parapet is no place.
    expect(insideBounds(b, bed.state.rider.pos.x, bed.state.rider.pos.y + landR, ringR)).toBe(false);
    const got = eventOf(bed, 'ring');
    expect(got.landed).toBe(true);
    expect(got.said).toBe(1);
    expect(got.size).toBeGreaterThan(0);
    expect(got.born.length).toBe(got.size);
    const rider = bed.state.rider.pos;
    for (const pos of got.born) {
      expect(insideBounds(b, pos.x, pos.y, ringR)).toBe(true);
      expect(Math.hypot(pos.x - rider.x, pos.y - rider.y)).toBeGreaterThan(landR - ROUND);
    }
    for (let i = 0; i < got.born.length; i++) {
      for (let j = i + 1; j < got.born.length; j++) expect(Math.hypot(got.born[i]!.x - got.born[j]!.x, got.born[i]!.y - got.born[j]!.y)).toBeGreaterThan(ringR + ringR - ROUND);
    }
    // In ranks: more than one, each a body's width behind the last.
    const ranks = new Set(got.born.map((pos) => Math.round((Math.hypot(pos.x - rider.x, pos.y - rider.y) - landR) / (ringR + ringR))));
    expect(ranks.size).toBeGreaterThan(1);
    for (const pos of got.born) expect(Math.abs((Math.hypot(pos.x - rider.x, pos.y - rider.y) - landR) / (ringR + ringR) - Math.round((Math.hypot(pos.x - rider.x, pos.y - rider.y) - landR) / (ringR + ringR)))).toBeLessThan(ROUND);
  });

  it('a ring at a wall: its mark is the arc that is born, as deep as its ranks, and nothing of it past a wall; each mark has its bodies and each body its mark, on the tick it promises', () => {
    const { bed, b } = atParapet();
    const landR = landsAt(bed.state);
    const got = eventOf(bed, 'ring');
    expect(got.landed).toBe(true);
    const rider = bed.state.rider.pos;
    const walls = clipWalls(bed.state);
    const ranks = new Set(got.born.map((pos) => Math.round((Math.hypot(pos.x - rider.x, pos.y - rider.y) - landR) / (ringR + ringR)))).size;
    expect(got.marks.length).toBeGreaterThan(1);
    expect(got.marks[0]!.own['landR']).toBeCloseTo(landR);
    const under = got.marks.map(() => 0);
    for (const mark of got.marks) {
      expect(mark.clip).toBe('walls');
      expect(clipStrays(mark)).toBe(false);
      expect(mark.endAt).toBe(bed.state.clock.tick);
      expect(mark.own['event']).toBe('ring');
      expect(mark.shape.kind).toBe('sector');
      if (mark.shape.kind !== 'sector') return;
      // As deep as its ranks.
      expect(mark.shape.rOuter - mark.shape.rInner).toBeCloseTo(ranks * (ringR + ringR));
      // Nothing of it past a wall: every place of the sector that the walls' clip does not cut is inside them.
      for (let i = 0; i <= SEEDS; i++) {
        for (let k = 0; k <= SEEDS; k++) {
          const a = mark.shape.dir + mark.shape.halfAngle * ((i + i) / SEEDS - 1);
          const rho = mark.shape.rInner + ((mark.shape.rOuter - mark.shape.rInner) * k) / SEEDS;
          const x = mark.shape.x + Math.cos(a) * rho;
          const y = mark.shape.y + Math.sin(a) * rho;
          if (!clipCuts(walls, mark, x, y)) expect(insideBounds(b, x, y)).toBe(true);
        }
      }
    }
    // Each body under a mark, and each mark with its bodies.
    for (const pos of got.born) {
      const at = got.marks.findIndex((mark) => mark.shape.kind === 'sector' && turn(bearing(bed.state, pos), mark.shape.dir) <= mark.shape.halfAngle + ROUND);
      expect(at).toBeGreaterThanOrEqual(0);
      under[at]! += 1;
    }
    for (const n of under) expect(n).toBeGreaterThan(0);
    // The born arcs are said on the first mark, for a reader that lays more than the sectors.
    expect(got.marks[0]!.own['arcs']).toEqual(got.marks.flatMap((mark) => (mark.shape.kind === 'sector' ? [mark.shape.dir, mark.shape.halfAngle] : [])));
  });

  it('a ring that no wall cuts, on a level with walls, is the ring of an Open Field: one mark with its gap, the whole count in one rank', () => {
    const bed = makeBed();
    bed.steps(1);
    noEvents(bed);
    const rider = bed.state.rider.pos;
    const far = BRIDGE * BRIDGE;
    const b: Bounds = { x0: rider.x - far, y0: rider.y - far, x1: rider.x + far, y1: rider.y + far };
    bed.state.field.bounds = b;
    const landR = landsAt(bed.state);
    const got = eventOf(bed, 'ring');
    expect(got.landed).toBe(true);
    expect(got.born.length).toBe(got.size);
    for (const pos of got.born) expect(Math.hypot(pos.x - rider.x, pos.y - rider.y)).toBeCloseTo(landR);
    expect(got.marks.length).toBe(1);
    const mark = got.marks[0]!;
    expect(mark.shape.kind).toBe('ring');
    expect(mark.gapL).toBe(GAP);
    expect(turn(mark.gapDir!, gapOf(bed.state))).toBeLessThan(ROUND);
    expect(mark.own['gapDir']).toBe(mark.gapDir);
    if (mark.shape.kind === 'ring') expect(mark.shape.rOuter - mark.shape.rInner).toBeCloseTo(ringR + ringR);
  });

  it('the gap lies on the born arc: a gap drawn along a wall, where no body is born on its wall side, is laid at the nearest bearing with a body born on each side of it, and its lane is bare', () => {
    const bed = makeBed();
    bed.steps(1);
    noEvents(bed);
    // A wall to the south, along the drawn gap: the gap's own lane clears it by a body's radius, and the
    // place of the ring's first body on that side does not.
    const b: Bounds = { x0: null, y0: null, x1: null, y1: bed.state.rider.pos.y + GAP / (1 + 1) + ringR };
    bed.state.field.bounds = b;
    const landR = landsAt(bed.state);
    const drawn = 0;
    expect(insideBounds(b, bed.state.rider.pos.x + landR + ringR + GAP, bed.state.rider.pos.y, GAP / (1 + 1))).toBe(true);
    const got = eventOf(bed, 'ring', drawn);
    expect(got.landed).toBe(true);
    expect(got.born.length).toBe(got.size);
    const gap = gapOf(bed.state);
    expect(turn(gap, drawn)).toBeGreaterThan(0);
    expect(turn(got.marks[0]!.own['gapDir'] as number, gap)).toBeLessThan(ROUND);
    const rider = bed.state.rider.pos;
    // A body of the first rank on each side of it, a slot away at the most.
    const slot = (Math.PI + Math.PI - GAP / landR) / got.size + GAP / landR;
    const first = got.born.filter((pos) => Math.hypot(pos.x - rider.x, pos.y - rider.y) < landR + ringR);
    const sides = first.map((pos) => Math.atan2(Math.sin(bearing(bed.state, pos) - gap), Math.cos(bearing(bed.state, pos) - gap)));
    expect(sides.some((a) => a > 0 && a < slot)).toBe(true);
    expect(sides.some((a) => a < 0 && 0 - a < slot)).toBe(true);
    // The lane: no body is born in the strip of the gap's width from the knight out along the gap.
    for (const pos of got.born) {
      const along = (pos.x - rider.x) * Math.cos(gap) + (pos.y - rider.y) * Math.sin(gap);
      const across = (pos.y - rider.y) * Math.cos(gap) - (pos.x - rider.x) * Math.sin(gap);
      if (along > 0) expect(Math.abs(across)).toBeGreaterThan(GAP / (1 + 1));
    }
  });

  it('the gap never faces a wall: where a wall stands within the gap\'s width behind the ring, the gap is laid where its lane has that floor', () => {
    const bed = makeBed();
    bed.steps(1);
    noEvents(bed);
    const rider = bed.state.rider.pos;
    const landR = landsAt(bed.state);
    // A wall to the east, behind the ring by the gap's width: every body of the ring has its place before
    // it, and the knight who rode out there would face it.
    const b: Bounds = { x0: null, y0: null, x1: rider.x + landR + ringR + GAP, y1: null };
    bed.state.field.bounds = b;
    const got = eventOf(bed, 'ring', 0);
    expect(got.landed).toBe(true);
    expect(got.born.length).toBe(got.size);
    for (const pos of got.born) expect(Math.hypot(pos.x - rider.x, pos.y - rider.y)).toBeCloseTo(landR);
    const gap = gapOf(bed.state);
    expect(turn(gap, 0)).toBeGreaterThan(0);
    // The lane's end, the gap's width past the ring, lies on the floor.
    const end = landR + ringR + GAP;
    expect(insideBounds(b, rider.x + Math.cos(gap) * end, rider.y + Math.sin(gap) * end, GAP / (1 + 1))).toBe(true);
    expect(insideBounds(b, rider.x + end, rider.y, GAP / (1 + 1))).toBe(false);
  });

  it('keeps the warned LA5.9 exit rideable when the rider backs against a pillar during the tell', () => {
    const bed = makeBed({ start: { level: 'LA5.9' }, modules: { field } });
    bed.steps(1);
    noEvents(bed);
    const { state } = bed;
    const own = ownOf(state);
    own.next['ring'] = state.clock.wave / bed.sim.data.stepHz;
    bed.steps(1);
    const ring = own.pending.find(p => p.kind === 'ring')!;
    const pillars = state.field.solids!.filter(s => s.class === 'pillar');
    const pillar = pillars[0]!.shape;
    const rider = state.rider.pos;
    const aim = Math.atan2(pillar.y - rider.y, pillar.x - rider.x);
    ring.angle = aim;
    const offset = pillar.r + (riderR + GAP / 2) / 2;
    rider.x = pillar.x - offset * Math.cos(aim);
    rider.y = pillar.y - offset * Math.sin(aim);
    bed.steps(bed.sim.ctx.ticks(settingNumber('ev_ring_warn_s')) - 1);
    const mark = state.hazards.find(h => h.id === ring.marks[0])!;
    const gap = mark.own['gapDir'] as number;
    const far = (mark.own['landR'] as number) + ringR + GAP;
    expect(firstHit(pillars, rider.x, rider.y, rider.x + far * Math.cos(gap), rider.y + far * Math.sin(gap), riderR)).toBeNull();
    bed.steps(1);
    expect(turn(gap, gapOf(state))).toBeLessThan(ROUND);
  });

  it('the gap never lies behind a pillar: with a pillar in the lane of the drawn gap, the gap is laid where its lane from the knight meets none', () => {
    const bed = makeBed();
    bed.steps(1);
    noEvents(bed);
    const rider = bed.state.rider.pos;
    const landR = landsAt(bed.state);
    const far = BRIDGE * BRIDGE;
    bed.state.field.bounds = { x0: rider.x - far, y0: rider.y - far, x1: rider.x + far, y1: rider.y + far };
    // A pillar of the Courtyard's size (BALANCE-feel.md l.305) half way to the ring, on the drawn gap's bearing.
    const pillar: Solid = { id: 1, class: 'pillar', shape: solidCircle(rider.x + landR / (1 + 1), rider.y, settingNumber('prop_small_radius_L')) };
    bed.state.field.solids = [pillar];
    const end = landR + ringR + GAP;
    expect(firstHit([pillar], rider.x, rider.y, rider.x + end, rider.y, GAP / (1 + 1))).not.toBeNull();
    const got = eventOf(bed, 'ring', 0);
    expect(got.landed).toBe(true);
    expect(got.born.length).toBe(got.size);
    const gap = gapOf(bed.state);
    expect(turn(gap, 0)).toBeGreaterThan(0);
    expect(firstHit([pillar], rider.x, rider.y, rider.x + Math.cos(gap) * end, rider.y + Math.sin(gap) * end, GAP / (1 + 1))).toBeNull();
    // The nearest such bearing: a slot of the ring nearer the drawn one, the pillar is met.
    const slot = (Math.PI + Math.PI - GAP / landR) / got.size;
    const nearer = gap - Math.sign(Math.sin(gap)) * slot;
    expect(firstHit([pillar], rider.x, rider.y, rider.x + Math.cos(nearer) * end, rider.y + Math.sin(nearer) * end, GAP / (1 + 1))).not.toBeNull();
  });

  // BUILD-40, point 1: "An ambush's place that lies past a wall or in a solid moves to free floor inside
  // before its ring is laid, so each ring gets its body (BALANCE.md l.340)."
  const at = (v: Vec): string => `${v.x},${v.y}`;
  /** An ambush on a bed of one seed whose rider stands as the bounds say; the twin of the same seed with no walls beside it. */
  function ambushAt(bounds: (rider: Vec) => Bounds): { got: ReturnType<typeof eventOf>; open: ReturnType<typeof eventOf>; b: Bounds; bed: Bed } {
    const twin = makeBed();
    twin.steps(1);
    noEvents(twin);
    const open = eventOf(twin, 'ambush');
    const bed = makeBed();
    bed.steps(1);
    noEvents(bed);
    const b = bounds(bed.state.rider.pos);
    bed.state.field.bounds = b;
    return { got: eventOf(bed, 'ambush'), open, b, bed };
  }

  it('an ambush beside a wall: a place past the wall moves inside before its ring is laid; every ring strictly inside, each with its body on the tick it promises, the whole count, none on another; a place that was inside stays', () => {
    // The rider stands against the wall: the places on its far side are no places.
    const { got, open, b, bed } = ambushAt((rider) => ({ x0: rider.x - riderR, y0: null, x1: null, y1: null }));
    expect(got.landed).toBe(true);
    expect(got.said).toBe(1);
    expect(got.size).toBe(open.size);
    expect(got.marks.length).toBe(got.size);
    expect(got.born.length).toBe(got.size);
    const r = got.marks[0]!.shape.kind === 'circle' ? got.marks[0]!.shape.r : 0;
    for (const h of got.marks) {
      expect(h.shape.kind).toBe('circle');
      if (h.shape.kind === 'circle') expect(insideBounds(b, h.shape.x, h.shape.y, h.shape.r)).toBe(true);
      expect(h.endAt).toBe(bed.state.clock.tick);
    }
    expect(got.born.map(at)).toEqual(got.marks.map((h) => at(h.shape as unknown as Vec)));
    for (let i = 0; i < got.born.length; i++) {
      for (let j = i + 1; j < got.born.length; j++) expect(Math.hypot(got.born[i]!.x - got.born[j]!.x, got.born[i]!.y - got.born[j]!.y)).toBeGreaterThan(r + r - ROUND);
    }
    // The Open Field's places of the same draws: one that is inside the walls is where it was, the others moved.
    const stays = open.born.filter((pos) => insideBounds(b, pos.x, pos.y, r));
    expect(stays.length).toBeGreaterThan(0);
    expect(stays.length).toBeLessThan(open.born.length);
    for (let i = 0; i < open.born.length; i++) {
      if (insideBounds(b, open.born[i]!.x, open.born[i]!.y, r)) expect(at(got.born[i]!)).toBe(at(open.born[i]!));
      else {
        // Moved by the shortest way into the walls, to stand a body's radius clear of the wall's face.
        expect(got.born[i]!.y).toBe(open.born[i]!.y);
        expect(got.born[i]!.x - r - b.x0!).toBeCloseTo(r);
      }
    }
  });

  it('an ambush in a corner: the places past both walls do not move onto one another', () => {
    const { got, b } = ambushAt((rider) => ({ x0: null, y0: null, x1: rider.x + riderR, y1: rider.y + riderR }));
    expect(got.landed).toBe(true);
    expect(got.marks.length).toBe(got.size);
    expect(got.born.length).toBe(got.size);
    const r = got.marks[0]!.shape.kind === 'circle' ? got.marks[0]!.shape.r : 0;
    for (const pos of got.born) expect(insideBounds(b, pos.x, pos.y, r)).toBe(true);
    for (let i = 0; i < got.born.length; i++) {
      for (let j = i + 1; j < got.born.length; j++) expect(Math.hypot(got.born[i]!.x - got.born[j]!.x, got.born[i]!.y - got.born[j]!.y)).toBeGreaterThan(r + r - ROUND);
    }
    expect(got.born.map(at)).toEqual(got.marks.map((h) => at(h.shape as unknown as Vec)));
  });

  it('a stampede beside a wall: its lane is turned to an arc whose every place is inside, the whole count is born on its tick, and the lane\'s mark ends at the wall', () => {
    let warned = 0;
    for (let seed = 1; seed <= SEEDS; seed++) {
      const bed = makeBed({ seed });
      bed.steps(1);
      noEvents(bed);
      const rider = bed.state.rider.pos;
      // A Bridge whose south parapet the rider stands against.
      const b: Bounds = { x0: null, y0: rider.y + riderR - BRIDGE - BRIDGE, x1: null, y1: rider.y + riderR };
      bed.state.field.bounds = b;
      const got = eventOf(bed, 'stampede');
      if (got.said === 0) continue;
      warned += 1;
      expect(got.landed).toBe(true);
      expect(got.marks.length).toBe(1);
      const lane = got.marks[0]!.shape;
      expect(lane.kind).toBe('capsule');
      if (lane.kind !== 'capsule') continue;
      for (const end of [{ x: lane.x0, y: lane.y0 }, { x: lane.x1, y: lane.y1 }]) {
        expect(end.y + lane.r).toBeLessThanOrEqual(b.y1! + ROUND);
        expect(end.y - lane.r).toBeGreaterThanOrEqual(b.y0! - ROUND);
      }
      expect(got.born.length).toBe(got.size);
      for (const pos of got.born) expect(insideBounds(b, pos.x, pos.y)).toBe(true);
    }
    expect(warned).toBeGreaterThan(0);
  });

  // The manager's ruling BUILD-40, point 1: "An event with no place inside waits unsaid in its window, as the
  // sweep does, and is counted not held if the window closes."
  for (const kind of EVENT_KINDS) {
    /** A bed whose walls leave no body of an event a place, the kind due `ago` seconds before now. */
    const noPlace = (ago: number): { bed: Bed; due: number; said(): number } => {
      const bed = makeBed();
      bed.steps(1);
      noEvents(bed);
      const rider = bed.state.rider.pos;
      // Walls so near the rider that no body of an event has a place inside them.
      bed.state.field.bounds = { x0: rider.x - riderR, y0: rider.y - riderR, x1: rider.x + riderR, y1: rider.y + riderR };
      const due = bed.state.clock.wave / bed.sim.data.stepHz - ago;
      ownOf(bed.state).next[kind] = due;
      const from = bed.events.length;
      return { bed, due, said: () => bed.events.slice(from).filter((e) => e.type === 'eventStarted').length };
    };
    const every = settingNumber(`ev_${kind}_every_s`);

    it(`${kind}: with no place inside the walls no warning is laid and nothing is said; it stays due, and is told on the tick a place opens`, () => {
      const { bed, due, said } = noPlace(0);
      const own = ownOf(bed.state);
      bed.steps(second(bed));
      expect(said()).toBe(0);
      expect(own.pending).toEqual([]);
      expect(bed.state.hazards.filter((h) => h.own['event'] !== undefined)).toEqual([]);
      expect(own.next[kind]).toBe(due);
      expect(own.noPlace).toEqual([kind]);
      expect(own.notHeld).toBeUndefined();
      expect(saidNotHeld(bed)).toBeUndefined();
      open(bed);
      bed.steps(1);
      expect(said()).toBe(1);
      expect(own.pending.map((p) => p.kind)).toEqual([kind]);
      expect(own.next[kind]).toBeGreaterThan(due);
      expect(own.noPlace).toBeUndefined();
      expect(own.notHeld).toBeUndefined();
      expect(saidNotHeld(bed)).toBeUndefined();
    });

    it(`${kind}: its window closes when it would next fall due: it is counted not held once, nothing is said, and the next window opens with its clock one turn on`, () => {
      // Due a window less two seconds ago: the window closes in the second second from now.
      const { bed, due, said } = noPlace(every - (1 + 1));
      const own = ownOf(bed.state);
      const key = notHeldKey(kind, 'noPlace');
      bed.steps(second(bed));
      expect(own.next[kind]).toBe(due);
      expect(own.notHeld).toBeUndefined();
      expect(saidNotHeld(bed)).toBeUndefined();
      bed.steps(second(bed) + 1);
      expect(own.next[kind]).toBe(due + every);
      expect(own.notHeld).toEqual({ [key]: 1 });
      expect(saidNotHeld(bed)).toEqual({ [key]: 1 });
      expect(said()).toBe(0);
      expect(own.pending).toEqual([]);
      // The next window is asked from its first tick, and closes in its turn.
      expect(own.noPlace).toEqual([kind]);
      own.next[kind] = bed.state.clock.wave / bed.sim.data.stepHz - every + 1;
      bed.steps(second(bed) + 1);
      expect(own.notHeld).toEqual({ [key]: 1 + 1 });
      expect(saidNotHeld(bed)).toEqual({ [key]: 1 + 1 });
      expect(said()).toBe(0);
      // A place opens: the event of the window that runs is told, and no window before it is told after it.
      open(bed);
      bed.steps(1);
      expect(said()).toBe(1);
      expect(own.notHeld).toEqual({ [key]: 1 + 1 });
      expect(saidNotHeld(bed)).toEqual({ [key]: 1 + 1 });
    });

    it(`${kind}: an event that waits for another event's gap on an Open Field has a place: its window does not close and nothing is counted`, () => {
      const bed = makeBed();
      bed.steps(1);
      noEvents(bed);
      const own = ownOf(bed.state);
      const due = bed.state.clock.wave / bed.sim.data.stepHz - every - 1;
      own.next[kind] = due;
      bed.steps(1);
      expect(own.pending.map((p) => p.kind)).toEqual([kind]);
      expect(own.next[kind]).toBe(due + every);
      expect(own.notHeld).toBeUndefined();
      expect(saidNotHeld(bed)).toBeUndefined();
      expect(own.noPlace).toBeUndefined();
    });
  }

  it('a Crow Sweep with no edge inside the walls waits unsaid in the stampede\'s window, and is counted not held when it closes; its draws are made anew for the next', () => {
    const id = IDS.find((x) => sweepBody(data, data.level(x)) !== null)!;
    const bed = makeBed({ start: { level: id } });
    bed.steps(1);
    noEvents(bed);
    for (const e of mine(bed.state)) bed.sim.modules.enemies.remove(bed.state, bed.sim.ctx, e.id, 'silent');
    shut(bed);
    const own = ownOf(bed.state);
    const every = settingNumber('ev_stampede_every_s');
    const due = bed.state.clock.wave / bed.sim.data.stepHz - every + 1;
    own.next['stampede'] = due;
    const from = bed.events.length;
    const said = (): number => bed.events.slice(from).filter((e) => e.type === 'eventStarted').length;
    const flock = (): number => mine(bed.state).filter((e) => e.form === 'event').length;
    bed.steps(1);
    expect(own.noPlace).toEqual(['stampede']);
    expect(own.sweepDue).toBeDefined();
    expect(flock()).toBe(0);
    own.sweepDue = { size: 0, edge: own.sweepDue!.edge };
    bed.steps(second(bed));
    expect(own.next['stampede']).toBe(due + every);
    expect(own.notHeld).toEqual({ [notHeldKey('stampede', 'noPlace')]: 1 });
    expect(saidNotHeld(bed)).toEqual({ [notHeldKey('stampede', 'noPlace')]: 1 });
    expect(said()).toBe(0);
    expect(flock()).toBe(0);
    // The draws of the window that closed are gone: the size written above is not the next window's.
    expect(own.sweepDue?.size).not.toBe(0);
    open(bed);
    own.next['stampede'] = bed.state.clock.wave / bed.sim.data.stepHz;
    bed.steps(1);
    expect(said()).toBe(1);
    expect(flock()).toBeGreaterThan(0);
    expect(own.noPlace).toBeUndefined();
  });
});
