// The Plunderer's hand (ENEMIES-behaviours.md l.486 to l.500): the flight, the escape's clock, the burst and
// the Back Kick. Every expected number is the card's own measure by its name, a setting of the data, or the
// view of the bed.
import { describe, expect, it } from 'vitest';
import type { Enemy } from '../../../src/sim/contract/index';
import { radians } from '../../../src/sim/enemies/bodies';
import { keysOf } from '../../../src/sim/enemies/hand';
import { burstOf, fleeWay, gaitAt, playOf, plunderer } from '../../../src/sim/enemies/plunderer';
import { classOf, has, marked, num } from '../../../src/sim/enemies/reads';
import { RIDE_LIMIT_MS, makeHandBed, spendBurst } from './handbed';
import type { HandBed } from './handbed';
import { VIEW_OF_ONE, closerViews } from './driver';

const KICK = 'Back Kick, Plunderer';
const LAND = 'LA1';
const BODY = 'Camp Looter';

/** A Plunderer at the view's centre, the rider `back` L behind it on the x axis (it flees to the right). */
function bedWith(back: number, form: 'regular' | 'elite' = 'regular', view?: number): { bed: HandBed; e: Enemy } {
  const bed = makeHandBed([plunderer], undefined, view);
  bed.rider({ x: 0 - back, y: 0 });
  return { bed, e: bed.put(LAND, BODY, form, { x: 0, y: 0 }) };
}

/**
 * The same, its burst spent and its rest under way: the body of the Back Kick's tests, since the kick comes
 * only of a body whose "movement is not already in a Sprint burst" (l.492) and a fresh one with the rider
 * that near bursts first (l.488). The same body where the data names no burst.
 */
function kickBed(back: number, form: 'regular' | 'elite' = 'regular'): { bed: HandBed; e: Enemy } {
  const made = bedWith(back, form);
  spendBurst(made.bed, made.e);
  return made;
}

const far = (): number => num(KICK, 'range_L') + num(KICK, 'reach_L');
/** The view of 1 and every closer view the data names: the views the rule of the camera's edge is asked at. */
const VIEWS: readonly number[] = [VIEW_OF_ONE, ...closerViews(makeHandBed([plunderer]).data)];
const zoomOf = (bed: HandBed): number => bed.state.view.zoom;
const runStep = (bed: HandBed, e: Enemy): number => bed.host.stride(e, 'Run');

describe('the Plunderer', () => {
  it('reads its measures by name', () => {
    for (const name of ['range_L', 'tell_s', 'strike_s', 'reach_L', 'cone_deg', 'recovery_s', 'tougher_burstRest_s']) {
      expect(num(KICK, name), name).toBeGreaterThan(0);
    }
    expect(classOf(KICK)).toBe('Graze');
    // No ground mark for a regular; the cone for an elite, a giant, a boss or a lord.
    expect(marked(KICK, true)).toBe(false);
    expect(marked(KICK, false)).toBe(true);
  });

  it('flees straight away from the rider at a Run, and never hunts', () => {
    const { bed, e } = bedWith(far());
    const { state } = bed;
    const step = runStep(bed, e);
    let n = 0;
    bed.step(bed.ctx.ticks(num(KICK, 'tell_s')), () => {
      n += 1;
      expect(e.pos.x).toBeCloseTo(n * step);
      expect(e.pos.y).toBe(0);
      expect(keysOf(e).st).toBe('move');
    });
    expect([keysOf(e).fx, keysOf(e).fy]).toEqual([1, 0]);
    expect(e.vel.x).toBeCloseTo(step * bed.data.stepHz);
    expect(state.hazards).toEqual([]);
    expect(e.contact).toBe(false);
  });

  it('comes at the rider until it is first seen, and starts its clock then', () => {
    const bed = makeHandBed([plunderer]);
    const { state } = bed;
    bed.rider({ x: 0, y: 0 });
    const e = bed.put(LAND, BODY, 'regular', { x: 0, y: 0 });
    const step = runStep(bed, e);
    // Outside the view's right edge by its own radius and a step and a half.
    e.pos = { x: state.view.w / 2 + e.radius + step + step / 2, y: 0 };
    const bag = (): { seenAt: number } => e.ai['plunderer'] as unknown as { seenAt: number };
    bed.step();
    expect(bag().seenAt).toBe(-1);
    expect(e.pos.x).toBeCloseTo(state.view.w / 2 + e.radius + step / 2);
    bed.step();
    expect(bag().seenAt).toBe(-1);
    expect(e.pos.x).toBeCloseTo(state.view.w / 2 + e.radius - step / 2);
    bed.step();
    // Seen on the first tick that finds some of it in the view; from then it flees, and may not go farther out.
    expect(bag().seenAt).toBe(state.clock.tick);
    const x = e.pos.x;
    bed.step();
    expect(e.pos.x).toBeLessThanOrEqual(x);
  });

  // The rule reads the view, so it is asked at the view of 1 and at every closer view the data names (the
  // lead's rule of Dec 5, 2026, 7:55 PM MT, (ii): "add ONE test of that rule at the closer view").
  it.each(VIEWS)('at a view of %s: runs along the camera\'s edge while its clock runs, and escapes off the camera when it is over, with no kill', (view) => {
    const { bed, e } = bedWith(far(), 'regular', view);
    expect(zoomOf(bed)).toBe(view);
    const { state, ctx, data } = bed;
    const edge = state.view.w / 2;
    const off = (): number => Math.max(Math.abs(e.pos.x - state.view.x) - state.view.w / 2, Math.abs(e.pos.y - state.view.y) - state.view.h / 2);
    const clock = ctx.ticks(data.number('gold_runner_escape_s'));
    // The rider follows a little below its line: at the edge the way most away from him is up the edge.
    let reached = -1;
    bed.step(clock - 1, () => {
      bed.rider({ x: e.pos.x - far(), y: e.radius });
      expect(off()).toBeLessThanOrEqual(0);
      if (reached < 0 && edge - e.pos.x < runStep(bed, e)) reached = state.clock.tick;
    });
    expect(reached).toBeGreaterThan(0);
    expect(reached).toBeLessThan(clock - 1);
    expect(e.pos.y).toBeLessThan(0);
    expect(bed.escaped).toEqual([]);
    // The clock is over: straight off the camera, and gone once the whole of it is off.
    const done = bed.until(() => bed.escaped.length > 0, far());
    expect(done).toBe(true);
    expect(bed.escaped).toEqual([e.id]);
    expect(off()).toBeGreaterThanOrEqual(e.radius);
    expect(off()).toBeLessThan(e.radius + runStep(bed, e));
    expect(bed.hurts).toEqual([]);
    expect(bed.touches).toEqual([]);
  });

  it('picks, at the edge, the way along it that is most away from the rider', () => {
    const view = makeHandBed([plunderer]).state.view;
    const len = view.w / view.w;
    const at = { x: view.x + view.w / 2, y: view.y };
    const fallback = { x: 1, y: 0 };
    // The rider below and behind: up the edge; above and behind: down it.
    expect(fleeWay(view, at, { x: at.x - len, y: at.y + len }, true, len, fallback)).toEqual({ x: 0, y: -1 });
    expect(fleeWay(view, at, { x: at.x - len, y: at.y - len }, true, len, fallback)).toEqual({ x: 0, y: 1 });
    // Its clock over: straight away, off the camera.
    const away = fleeWay(view, at, { x: at.x - len, y: at.y }, false, len, fallback);
    expect(away.x).toBeCloseTo(1);
    expect(away.y).toBeCloseTo(0);
    // Inside the view the way is straight away whether the clock runs or not.
    expect(fleeWay(view, { x: view.x, y: view.y }, { x: view.x, y: view.y + len }, true, len, fallback)).toEqual({ x: 0, y: -1 });
  });

  it('bursts into a Sprint when the rider is near, then only runs for its rest', () => {
    const play = { burstUntil: 0, restUntil: 0 };
    // The clocks' lengths are stand-ins of this test, in ticks of the card's own times.
    const { ctx } = makeHandBed([plunderer]);
    const burst = ctx.ticks(num(KICK, 'strike_s'));
    const rest = ctx.ticks(num(KICK, 'recovery_s'));
    expect(gaitAt(play, 0, false, burst, rest)).toBe('Run');
    expect(gaitAt(play, 1, true, burst, rest)).toBe('Sprint');
    expect(play).toEqual({ burstUntil: 1 + burst, restUntil: 1 + burst + rest });
    // The burst runs its time whether he is near or not; then the rest, however near he is.
    for (let t = 2; t < 1 + burst; t++) expect(gaitAt(play, t, false, burst, rest)).toBe('Sprint');
    for (let t = 1 + burst; t < 1 + burst + rest; t++) expect(gaitAt(play, t, true, burst, rest)).toBe('Run');
    expect(gaitAt(play, 1 + burst + rest, true, burst, rest)).toBe('Sprint');
  });

  it('names its burst only where the data names every part of it', () => {
    const { state, ctx, data } = makeHandBed([plunderer]);
    const settings = data.tables.settings as Record<string, unknown>;
    const named = 'plunderer_burst_s' in settings && 'plunderer_burst_rest_s' in settings && has(KICK, 'burstWithin_L');
    const burst = burstOf(state, ctx);
    expect(burst !== null).toBe(named);
    if (burst) for (const v of Object.values(burst)) expect(v).toBeGreaterThan(0);
  });

  it('sprints through a burst and kicks at no one in it', () => {
    const { bed, e } = bedWith(num(KICK, 'range_L') / 2);
    const { state, ctx } = bed;
    bed.step(0);
    void plunderer.plays(e);
    // A burst under way (the bag's clock): the body sprints and starts no warning though the rider trails in range.
    // Its rest after it is a stand-in of this test, the card's own rest of the tougher tier: longer than the test.
    const burstUntil = state.clock.tick + ctx.ticks(num(KICK, 'tell_s')) + 1;
    e.ai['plunderer'] = { seenAt: 0, burstUntil, restUntil: burstUntil + ctx.ticks(num(KICK, 'tougher_burstRest_s')), kicked: false };
    const sprint = bed.host.stride(e, 'Sprint');
    expect(sprint).toBeGreaterThan(runStep(bed, e));
    let x = e.pos.x;
    bed.step(ctx.ticks(num(KICK, 'tell_s')), () => {
      bed.rider({ x: e.pos.x - num(KICK, 'range_L') / 2, y: 0 });
      expect(e.pos.x - x).toBeCloseTo(sprint);
      x = e.pos.x;
      expect(keysOf(e).st).toBe('move');
    });
    // The burst is over: the kick may come.
    bed.step();
    expect(keysOf(e).st).toBe('tell');
  });

  it('bursts before it kicks where the data names a burst, kicks in its rest and bursts again when the rest is over; kicks at once where it names none', () => {
    // The view of 1 by name: the body runs straight on for its burst, its kick and its whole rest, and the
    // test asks a full stride of it on each tick; on a closer view it comes to the camera's edge within the
    // rest and turns along it (the rule of the edge has its own test below, at every view).
    const { bed, e } = bedWith(num(KICK, 'range_L') / 2, 'regular', VIEW_OF_ONE);
    const { state, ctx } = bed;
    const trail = (): void => bed.rider({ x: e.pos.x - num(KICK, 'range_L') / 2, y: 0 });
    const burst = burstOf(state, ctx);
    const first = state.clock.tick + 1;
    if (burst) {
      // A fresh body, the rider trailing inside the kick's range, so inside the burst's: the burst comes
      // first (l.488), a Sprint's stride a tick for its whole time, and no warning in it (l.492).
      expect(num(KICK, 'range_L')).toBeLessThanOrEqual(burst.within_L);
      const sprint = bed.host.stride(e, 'Sprint');
      let x = e.pos.x;
      bed.step(ctx.ticks(burst.burst_s), () => {
        expect(keysOf(e).st).toBe('move');
        expect(e.pos.x - x).toBeCloseTo(sprint);
        x = e.pos.x;
        trail();
      });
      expect(playOf(e).restUntil).toBe(first + ctx.ticks(burst.burst_s) + ctx.ticks(burst.rest_s));
    }
    // The first tick of a Run with the rider trailing in range: the warning.
    bed.step();
    expect(keysOf(e).st).toBe('tell');
    if (!burst) return;
    // The kick falls inside the rest; after it the body only runs, however near the rider, until the rest
    // is over ("Run for at least `plunderer_burst_rest_s` before bursting again"; l.497, no free Sprint).
    bed.step(ctx.ticks(num(KICK, 'tell_s')) + ctx.ticks(num(KICK, 'strike_s')) + ctx.ticks(num(KICK, 'recovery_s')));
    expect(keysOf(e).st).toBe('move');
    expect(state.clock.tick).toBeLessThan(playOf(e).restUntil);
    const run = runStep(bed, e);
    let x = e.pos.x;
    trail();
    bed.step(playOf(e).restUntil - 1 - state.clock.tick, () => {
      expect(e.pos.x - x).toBeCloseTo(run);
      x = e.pos.x;
      trail();
    });
    bed.step();
    expect(e.pos.x - x).toBeCloseTo(bed.host.stride(e, 'Sprint'));
    expect(keysOf(e).st).toBe('move');
  });
});

describe('Back Kick, Plunderer', () => {
  it('warns by its wind-up alone, with no ground mark, then sweeps the cone behind it once and runs on', () => {
    const { bed, e } = kickBed(num(KICK, 'range_L') / 2);
    const { state, ctx } = bed;
    const k = keysOf(e);
    bed.step();
    expect(k.st).toBe('tell');
    expect([k.dx, k.dy]).toEqual([1, 0]);
    // The tell: no hazard at all, the body stands.
    const tell = ctx.ticks(num(KICK, 'tell_s'));
    bed.step(tell - 1, () => {
      expect(state.hazards).toEqual([]);
      expect(e.pos).toEqual({ x: 0, y: 0 });
      expect(k.st).toBe('tell');
    });
    // The strike: the cone behind the body, live for its time; the rider in it is grazed once.
    bed.step();
    expect(k.st).toBe('strike');
    // (The cone is spent by its one hit on this very tick: it is read as it was first seen.)
    const cones = [...bed.seen.values()];
    expect(cones.length).toBe(1);
    expect(cones[0]!.tick).toBe(state.clock.tick);
    const cone = cones[0]!.hazard;
    expect(cone.ownerId).toBe(e.id);
    expect(cone.once).toBe(true);
    expect(cone.phase).toBe('live');
    expect(cone.class).toBe(classOf(KICK));
    expect(cone.endAt - cone.liveAt).toBe(ctx.ticks(num(KICK, 'strike_s')));
    expect(cone.shape.kind).toBe('sector');
    if (cone.shape.kind !== 'sector') return;
    expect([cone.shape.x, cone.shape.y, cone.shape.rInner]).toEqual([0, 0, 0]);
    expect(cone.shape.rOuter).toBe(num(KICK, 'reach_L'));
    expect(Math.abs(cone.shape.dir)).toBeCloseTo(Math.PI);
    expect(cone.shape.halfAngle).toBeCloseTo(radians(num(KICK, 'cone_deg')) / 2);
    expect(bed.touches.map((t) => [t.tick, t.class, t.ownerId])).toEqual([[state.clock.tick, classOf(KICK), e.id]]);
    // The recovery, standing; then the Run away again.
    bed.step(ctx.ticks(num(KICK, 'strike_s')));
    expect(k.st).toBe('recover');
    expect(bed.hazardsOf(e)).toEqual([]);
    bed.step(ctx.ticks(num(KICK, 'recovery_s')) - 1);
    expect(k.st).toBe('recover');
    expect(e.pos).toEqual({ x: 0, y: 0 });
    bed.step();
    expect(k.st).toBe('move');
    expect(e.pos.x).toBeCloseTo(runStep(bed, e));
    expect(bed.touches.length).toBe(1);
  });

  it('kicks once in a life', () => {
    const { bed, e } = kickBed(num(KICK, 'range_L') / 2);
    const { ctx } = bed;
    bed.step(1 + ctx.ticks(num(KICK, 'tell_s')) + ctx.ticks(num(KICK, 'strike_s')) + ctx.ticks(num(KICK, 'recovery_s')));
    expect(keysOf(e).st).toBe('move');
    const trail = (): void => bed.rider({ x: e.pos.x - num(KICK, 'range_L') / 2, y: e.pos.y });
    trail();
    bed.step(ctx.ticks(num(KICK, 'tell_s')), () => {
      trail();
      expect(keysOf(e).st).toBe('move');
    });
    expect(bed.seen.size).toBe(1);
  });

  it('starts no kick for a rider out of its range, beside its flight, or while the host refuses a tell', () => {
    const outside = bedWith(num(KICK, 'range_L') + num(KICK, 'range_L'));
    outside.bed.step();
    expect(keysOf(outside.e).st).toBe('move');

    // At the camera's edge it runs along the edge: a rider straight behind the edge is beside its flight.
    const beside = makeHandBed([plunderer]);
    const e = beside.put(LAND, BODY, 'regular', { x: beside.state.view.w / 2, y: 0 });
    beside.rider({ x: e.pos.x - num(KICK, 'range_L') / 2, y: e.radius / 2 });
    spendBurst(beside, e);
    beside.step();
    expect(keysOf(e).st).toBe('move');
    expect(e.pos.x).toBe(beside.state.view.w / 2);
    expect(e.pos.y).toBeLessThan(0);

    const refused = kickBed(num(KICK, 'range_L') / 2);
    refused.bed.allow.start = false;
    refused.bed.step();
    expect(keysOf(refused.e).st).toBe('move');
    refused.bed.allow.start = true;
    refused.bed.rider({ x: refused.e.pos.x - num(KICK, 'range_L') / 2, y: 0 });
    refused.bed.step();
    expect(keysOf(refused.e).st).toBe('tell');
  });

  it('lays its cone from the tell\'s first tick when an elite kicks, live at the tell\'s end', () => {
    const { bed, e } = kickBed(num(KICK, 'range_L') / 2, 'elite');
    const { state, ctx } = bed;
    bed.step();
    const cones = bed.hazardsOf(e);
    expect(cones.length).toBe(1);
    expect(cones[0]!.phase).toBe('tell');
    expect(cones[0]!.liveAt).toBe(state.clock.tick + ctx.ticks(num(KICK, 'tell_s')));
    expect(cones[0]!.endAt - cones[0]!.liveAt).toBe(ctx.ticks(num(KICK, 'strike_s')));
    const id = cones[0]!.id;
    // The rider leaves the cone in the tell: no hit, and the cone does not follow him.
    bed.rider({ x: 0, y: num(KICK, 'reach_L') + num(KICK, 'reach_L') });
    bed.step(ctx.ticks(num(KICK, 'tell_s')));
    expect(bed.hazardsOf(e).map((h) => [h.id, h.phase])).toEqual([[id, 'live']]);
    bed.step(ctx.ticks(num(KICK, 'strike_s')));
    expect(bed.hazardsOf(e)).toEqual([]);
    expect(bed.touches).toEqual([]);
    expect(bed.seen.size).toBe(1);
  });

  it('takes its cone with it when it leaves', () => {
    const { bed, e } = kickBed(num(KICK, 'range_L') / 2, 'elite');
    bed.step();
    expect(bed.hazardsOf(e).length).toBe(1);
    bed.kill(e);
    bed.step();
    expect(bed.state.hazards).toEqual([]);
  });
});

// BALANCE-build.md l.94 (LR80): "When a regular or an elite freezes, its body and all its clocks stop ... At
// the thaw the body, clocks and marks resume from the same point." The burst and the rest after it are
// clocks of the body (l.488): frozen inside either, it rides on from the thaw as its never-frozen twin rode
// from the tick of the freeze, the freeze's length later, and its next burst comes no sooner.
describe('a Plunderer frozen inside its burst or its rest (BALANCE-build.md l.94, LR80)', () => {
  type Stage = 'burst' | 'rest';

  /**
   * The lengths of a burst and of its rest in ticks: the data's where it names a burst; where it names none,
   * stand-ins of this test, the card's own recovery and its rest of the tougher tier.
   */
  function lengths(bed: HandBed): { burst: number; rest: number; named: boolean } {
    const burst = burstOf(bed.state, bed.ctx);
    if (burst) return { burst: bed.ctx.ticks(burst.burst_s), rest: bed.ctx.ticks(burst.rest_s), named: true };
    return { burst: bed.ctx.ticks(num(KICK, 'recovery_s')), rest: bed.ctx.ticks(num(KICK, 'tougher_burstRest_s')), named: false };
  }

  /**
   * A Plunderer seen, the stage under way from this tick (the two clocks of its bag as the hand writes them
   * at a burst's start, or leaves them at its end), the rider trailing inside the burst's reach. It has
   * kicked in this life (l.492, once), so the ride of this test is its flight alone.
   */
  function laid(stage: Stage): { bed: HandBed; e: Enemy; trail: () => void } {
    const { bed, e } = bedWith(num(KICK, 'range_L') / 2);
    bed.step(0);
    void plunderer.plays(e);
    const len = lengths(bed);
    const burstUntil = bed.state.clock.tick + (stage === 'burst' ? len.burst : 0);
    e.ai['plunderer'] = { seenAt: 0, burstUntil, restUntil: burstUntil + len.rest, kicked: true };
    return { bed, e, trail: () => bed.rider({ x: e.pos.x - num(KICK, 'range_L') / 2, y: e.pos.y }) };
  }

  for (const stage of ['burst', 'rest'] as const) {
    it(`frozen inside its ${stage}, it rides on from the thaw as its never-frozen twin, and its next burst comes no sooner`, { timeout: RIDE_LIMIT_MS }, () => {
      const twin = laid(stage);
      const frozen = laid(stage);
      const { ctx, data } = frozen.bed;
      const len = lengths(frozen.bed);
      const held = ctx.ticks(data.number('status_freeze_s'));
      // Half of the stage is over when the freeze lands.
      const into = Math.floor(len[stage] / 2);
      expect(into).toBeGreaterThan(0);
      twin.bed.step(into, twin.trail);
      frozen.bed.step(into, frozen.trail);
      expect(frozen.e.pos).toEqual(twin.e.pos);
      expect(twin.bed.state.clock.tick).toBeLessThan(playOf(twin.e)[stage === 'burst' ? 'burstUntil' : 'restUntil']);

      // The freeze: the body stands for its length (the bed asks the hand's `hold` of a held body, as the module does).
      const at = { x: frozen.e.pos.x, y: frozen.e.pos.y };
      frozen.e.stunUntil = frozen.bed.state.clock.tick + held + 1;
      frozen.bed.step(held, () => expect(frozen.e.pos).toEqual(at));
      // Its clocks stood with it: what was left of each at the freeze is left at the thaw.
      expect(playOf(frozen.e).restUntil).toBe(playOf(twin.e).restUntil + held);
      if (stage === 'burst') expect(playOf(frozen.e).burstUntil).toBe(playOf(twin.e).burstUntil + held);

      // The thaw: tick for tick the twin's ride, through what is left of the stage, the rest, and the burst
      // after it where the data names one.
      const bursts = { twin: -1, frozen: -1 };
      const until = { twin: playOf(twin.e).burstUntil, frozen: playOf(frozen.e).burstUntil };
      const on = len.burst + len.rest + len.burst;
      expect(on).toBeGreaterThanOrEqual(data.stepHz);
      for (let i = 0; i < on; i++) {
        twin.bed.step(1, twin.trail);
        frozen.bed.step(1, frozen.trail);
        expect(frozen.e.pos, `step ${i} after the thaw`).toEqual(twin.e.pos);
        if (bursts.twin < 0 && playOf(twin.e).burstUntil !== until.twin) bursts.twin = i;
        if (bursts.frozen < 0 && playOf(frozen.e).burstUntil !== until.frozen) bursts.frozen = i;
      }
      // The next burst: the same step of both rides, so the freeze's length later on the level's clock.
      expect(bursts.frozen).toBe(bursts.twin);
      expect(bursts.twin >= 0).toBe(len.named);
      // The escape's clock is not of this test: both rides end inside it.
      expect(frozen.bed.state.clock.tick).toBeLessThan(ctx.ticks(data.number('gold_runner_escape_s')));
    });
  }
});
