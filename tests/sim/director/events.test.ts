// The events on the ground (BALANCE.md l.321 to l.331) and the elites' leave and return (ENEMIES-bosses.md
// l.71): the mark of each warning, the stampede in its lane, the ring's gap held open as the ring closes, the
// ambush on its landing rings; an elite back through the edge nearest where it left, with its timers.
// The bodies of the waves are taken off the field each second, so that the events stand alone.
import { beforeAll, describe, expect, it } from 'vitest';
import { enemyCards, proseNumber, settingNumber, settings } from '../../../src/data/index';
import { enemyById, shapeBox } from '../../../src/sim/contract/index';
import type { Enemy, Hazard, SimEvent, Vec } from '../../../src/sim/contract/index';
import { nearestEdge } from '../../../src/sim/director/index';
import { attacking } from '../../../src/sim/enemies/index';
import { bossDouble, makeBed, mine, pastEdge, RIDE_LIMIT_MS, LEVEL_RIDE_LIMIT_MS } from './driver';
import type { Bed } from './driver';

type Kind = 'stampede' | 'ring' | 'ambush';

interface Seen {
  kind: Kind;
  /** The tick of the warning, where the rider stood, and the marks as they lay on that tick. */
  tick: number;
  rider: Vec;
  marks: Hazard[];
  /** The bodies that landed, with the place each landed on. */
  bodies: { id: number; pos: Vec; tick: number }[];
}

const warnOf = (bed: Bed, kind: Kind): number => bed.sim.ctx.ticks(settingNumber(`ev_${kind}_warn_s` as keyof typeof settings));
const marksOf = (bed: Bed): Hazard[] => bed.state.hazards.filter((h) => h.ownerId < 0 && h.owner === 'enemies');

describe('the events on the ground', () => {
  let bed: Bed;
  const seen: Seen[] = [];
  /** True when a mark was ever live, or lay on the field past its landing. */
  let markLive = false;
  let markLate = false;
  /** The widest a stampede body ever stood from the middle of its lane, less its lane's half width. */
  let outOfLane = -Infinity;
  /**
   * The farthest a ring body in pursuit ever stood deeper in its ring's open gap than the hold leaves it: than
   * it stood the tick before, less the separation's cap of a step; out, where it stood out (the lead's en42 of
   * Dec 10, 2026; src/sim/enemies/index.ts, holdGap; tests/sim/enemies/ring-lane-cap.test.ts). Before that
   * ruling this was the deepest a body ever stood in the gap. And the nearest a ring body came to the rider.
   */
  let inGap = -Infinity;
  /** How deep each ring body stood in the gap on the tick before: from the lane's nearest edge, a side or its start at the rider; 0 out of it. */
  const deepWas = new Map<number, number>();
  let nearest = Infinity;
  let ringTicks = 0;
  /** The farthest a ring's mark ever reached past the nearest side of the rectangle shown; the ticks it lay. */
  let ringMarkOut = -Infinity;
  let ringMarkTicks = 0;

  beforeAll(() => {
    bed = makeBed({ modules: { boss: bossDouble() } });
    const hz = bed.sim.data.stepHz;
    const level = bed.sim.data.level(bed.state.meta.start.level);
    const laneHalf = proseNumber('stampede_lane_wide_L') / 2;
    const gapHalf = settingNumber('ev_ring_gap_L') / 2;
    /** The most the hold of the gap carries a body in a step (BALANCE-feel.md l.248). */
    const gapCap = settingNumber('enemy_sep_push_L_s') / hz;
    bed.toWave(level.fights[0]!.atS + settingNumber('ev_ambush_every_s') / 2, (state, events) => {
      const tick = state.clock.tick;
      for (const ev of events) {
        if (ev.type === 'eventStarted') {
          const kind = ev.kind as Kind;
          seen.push({ kind, tick, rider: { ...state.rider.pos }, marks: structuredClone(marksOf(bed).filter((h) => h.own['event'] === kind)), bodies: [] });
        }
        if (ev.type === 'enemySpawned' && ev.form === 'event') seen[seen.length - 1]!.bodies.push({ id: ev.id, pos: { ...ev.pos }, tick });
      }
      for (const h of marksOf(bed)) {
        if (h.phase === 'live') markLive = true;
        if (tick > h.endAt) markLate = true;
        if (h.shape.kind !== 'ring') continue;
        const v = state.view;
        const { x, y, rOuter } = h.shape;
        ringMarkOut = Math.max(ringMarkOut, x + rOuter - (v.x + v.w / 2), v.x - v.w / 2 - (x - rOuter), y + rOuter - (v.y + v.h / 2), v.y - v.h / 2 - (y - rOuter));
        ringMarkTicks += 1;
      }
      for (const s of seen) {
        const mark = s.marks[0]!;
        for (const b of s.bodies) {
          const e = enemyById(state, b.id);
          if (!e || e.gone) continue;
          if (s.kind === 'stampede' && mark.shape.kind === 'capsule') {
            // How far the body's centre stands from the lane's middle line.
            const { x0, y0, x1, y1 } = mark.shape;
            const len = Math.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0));
            const off = Math.abs((e.pos.x - x0) * (y1 - y0) - (e.pos.y - y0) * (x1 - x0)) / len;
            outOfLane = Math.max(outOfLane, off - laneHalf);
          }
          if (s.kind === 'ring') {
            const dir = mark.own['gapDir'] as number;
            const rx = e.pos.x - state.rider.pos.x;
            const ry = e.pos.y - state.rider.pos.y;
            const ahead = rx * Math.cos(dir) + ry * Math.sin(dir);
            const side = Math.abs(ry * Math.cos(dir) - rx * Math.sin(dir));
            // A body that is attacking is anchored where its tell began; one in pursuit is held out of the gap,
            // or leaves it by the cap a step where its card ended in it. The rider stands on this bed.
            const deep = Math.max(0, Math.min(gapHalf + e.radius - side, ahead));
            const was = deepWas.get(e.id);
            if (was !== undefined && !attacking(e)) inGap = Math.max(inGap, deep - Math.max(0, was - gapCap));
            deepWas.set(e.id, deep);
            nearest = Math.min(nearest, Math.sqrt(rx * rx + ry * ry));
            ringTicks += 1;
          }
        }
      }
      if (state.clock.wave % hz !== 0) return;
      for (const e of mine(state)) if (e.form === 'regular') bed.sim.modules.enemies.remove(state, bed.sim.ctx, e.id, 'silent');
    });
  }, LEVEL_RIDE_LIMIT_MS);

  const firstOf = (kind: Kind): Seen => seen.find((s) => s.kind === kind)!;

  it('each of the three kinds ran, and every one showed its mark for the whole of its warning', () => {
    for (const kind of ['stampede', 'ring', 'ambush'] as Kind[]) expect(seen.some((s) => s.kind === kind), kind).toBe(true);
    for (const s of seen) {
      expect(s.marks.length, s.kind).toBeGreaterThan(0);
      for (const h of s.marks) {
        // A mark only warns: it is in its tell until the landing, deals nothing, and is gone with the landing.
        expect(h.phase).toBe('tell');
        expect(h.liveAt).toBe(s.tick + warnOf(bed, s.kind));
        expect(h.endAt).toBe(h.liveAt);
        expect(h.raw).toBe(0);
      }
      for (const b of s.bodies) expect(b.tick).toBe(s.tick + warnOf(bed, s.kind));
    }
    expect(markLive).toBe(false);
    expect(markLate).toBe(false);
    expect(marksOf(bed).every((h) => h.phase === 'tell')).toBe(true);
  });

  // The lead's ruling of 9:37 PM MT, Dec 3 (its mail of 10:33 PM MT): "the edge chevron reads mark.kind
  // stampede: so the directors lane writes the same mark", as the Crow Sweep's band does (crow.ts, lockSweep).
  it('the stampede\'s lane carries the stampede\'s mark: the lane\'s own rectangle, end to end and as wide, from the tick it was laid', () => {
    const s = firstOf('stampede');
    const lane = s.marks[0]!;
    if (lane.shape.kind !== 'capsule') throw new Error('the stampede lane is no capsule');
    expect(lane.mark).toEqual({ kind: 'stampede', shape: shapeBox(lane.shape.x0, lane.shape.y0, lane.shape.x1, lane.shape.y1, lane.shape.r), from: s.tick });
    // It stays the mark of a warning: nothing on it says it may hurt, and no other kind's mark took the word.
    expect(lane.mark!.preview).toBeUndefined();
    for (const other of seen.filter((o) => o.kind !== 'stampede')) for (const h of other.marks) expect(h.mark, other.kind).toBeUndefined();
  });

  it('the stampede: one lane stampede_lane_wide_L wide across the screen through the rider, and its bodies keep to it', () => {
    const s = firstOf('stampede');
    expect(s.marks.length).toBe(1);
    const shape = s.marks[0]!.shape;
    if (shape.kind !== 'capsule') throw new Error('the stampede lane is no capsule');
    expect(shape.r).toBe(proseNumber('stampede_lane_wide_L') / 2);
    // Through the place the rider stood: the middle of the lane is that place.
    expect((shape.x0 + shape.x1) / 2).toBeCloseTo(s.rider.x);
    expect((shape.y0 + shape.y1) / 2).toBeCloseTo(s.rider.y);
    // Both ends lie off the screen: the lane crosses it.
    for (const end of [{ x: shape.x0, y: shape.y0 }, { x: shape.x1, y: shape.y1 }]) {
      expect(Math.max(Math.abs(end.x - bed.state.view.x) - bed.state.view.w / 2, Math.abs(end.y - bed.state.view.y) - bed.state.view.h / 2)).toBeGreaterThan(0);
    }
    expect(s.bodies.length).toBeGreaterThan(0);
    // No centre of a stampede body ever left the lane.
    expect(outOfLane).toBeLessThanOrEqual(Number.EPSILON * bed.state.view.w);
  });

  it('the ring: its mark goes round the rider in view for its whole warning, and its gap of ev_ring_gap_L stays open as it closes', () => {
    const s = firstOf('ring');
    expect(s.marks.length).toBe(1);
    const mark = s.marks[0]!;
    if (mark.shape.kind !== 'ring') throw new Error('the ring mark is no ring');
    expect(mark.shape.x).toBeCloseTo(s.rider.x);
    expect(mark.shape.y).toBeCloseTo(s.rider.y);
    // The whole mark lay inside the rectangle shown on every tick of its warning (to the last bit of a float),
    // its outer edge on the nearest side: a mark where the bodies land, past the view's corner, is never seen.
    const view = bed.state.view;
    const corner = Math.sqrt(view.w * view.w + view.h * view.h) / 2;
    expect(ringMarkTicks).toBeGreaterThanOrEqual(warnOf(bed, 'ring'));
    expect(ringMarkOut).toBeLessThanOrEqual(Number.EPSILON * view.w);
    expect(ringMarkOut).toBeGreaterThanOrEqual(-Number.EPSILON * view.w);
    expect(mark.shape.rOuter).toBeLessThanOrEqual(Math.min(view.w, view.h) / 2);
    expect(mark.shape.rInner).toBeGreaterThan(0);
    expect(mark.own['gapL']).toBe(settingNumber('ev_ring_gap_L'));
    // The bodies land off the screen, a body's thickness about the ring the mark names (landR), round the
    // rider where he then is; the mark is as thick as one of them.
    const landR = mark.own['landR'] as number;
    expect(landR).toBeGreaterThan(corner);
    expect(s.bodies.length).toBeGreaterThan(0);
    expect(mark.shape.rOuter - mark.shape.rInner).toBeCloseTo(2 * (landR - corner - settingNumber('spawn_ring_margin_L')));
    for (const b of s.bodies) {
      const d = Math.sqrt((b.pos.x - s.rider.x) * (b.pos.x - s.rider.x) + (b.pos.y - s.rider.y) * (b.pos.y - s.rider.y));
      expect(d).toBeCloseTo(landR);
    }
    // The ring closed on the rider: a body came within reach of its card; and all the while no body in
    // pursuit came into the gap's lane, and one found in it (its card ended there) left it by the cap a step
    // (to the last bit of a float).
    expect(ringTicks).toBeGreaterThan(0);
    const hook = enemyCards.find((c) => c.heading.startsWith('Hook,'))!.fields['When']!.measures.find((m) => m.unit === 'L')!.value;
    expect(nearest).toBeLessThanOrEqual(hook);
    expect(inGap).toBeLessThanOrEqual(Number.EPSILON * bed.state.view.w);
  });

  it('the ring\'s mark stays clear of the top HUD strip: its top side is lowered by base.hudTop times the zoom', () => {
    // No share of the HUD is in the data yet (work/CAMERA.md: the app sends it): the strip here is a named
    // length of the plan, the ring's own gap.
    const hudTop = settingNumber('ev_ring_gap_L');
    const first = makeBed().state.view.base;
    const under = makeBed({ modules: { boss: bossDouble() }, start: { view: { w: first.w, h: first.h, hudTop } } });
    expect(under.state.view.base.hudTop).toBe(hudTop);
    let ticks = 0;
    /** How far the mark's top lay above the strip's lower edge, and its other sides past the view's. */
    let overStrip = -Infinity;
    let overSide = -Infinity;
    let onStrip = Infinity;
    under.toWave(settingNumber('ev_ring_first_s') + settingNumber('ev_ring_warn_s'), (state) => {
      for (const h of state.hazards) {
        if (h.ownerId >= 0 || h.owner !== 'enemies' || h.shape.kind !== 'ring') continue;
        const v = state.view;
        const { x, y, rOuter } = h.shape;
        const strip = v.y - v.h / 2 + v.base.hudTop * v.zoom;
        overStrip = Math.max(overStrip, strip - (y - rOuter));
        onStrip = Math.min(onStrip, strip - (y - rOuter));
        overSide = Math.max(overSide, x + rOuter - (v.x + v.w / 2), v.x - v.w / 2 - (x - rOuter), y + rOuter - (v.y + v.h / 2));
        ticks += 1;
      }
      // As in the run above: the regulars are taken off each second, so the run is short.
      if (state.clock.wave % under.sim.data.stepHz !== 0) return;
      for (const e of mine(state)) if (e.form === 'regular') under.sim.modules.enemies.remove(state, under.sim.ctx, e.id, 'silent');
    });
    expect(ticks).toBeGreaterThanOrEqual(under.sim.ctx.ticks(settingNumber('ev_ring_warn_s')));
    const bit = Number.EPSILON * first.w;
    // Never under the strip, never past another side; and the strip is the nearest side here, so the mark's
    // top lies on its lower edge.
    expect(overStrip).toBeLessThanOrEqual(bit);
    expect(overSide).toBeLessThanOrEqual(bit);
    expect(onStrip).toBeGreaterThanOrEqual(-bit);
  }, LEVEL_RIDE_LIMIT_MS);

  it('the ambush: a landing ring where each body lands, inside the screen, shown for the whole of its warning', () => {
    const s = firstOf('ambush');
    const size = settings.ev_ambush_size.value as { from: number; to: number };
    expect(s.marks.length).toBeGreaterThanOrEqual(size.from);
    expect(s.marks.length).toBeLessThanOrEqual(size.to);
    expect(s.bodies.length).toBe(s.marks.length);
    s.bodies.forEach((b, i) => {
      const shape = s.marks[i]!.shape;
      if (shape.kind !== 'circle') throw new Error('a landing ring is no circle');
      expect(shape.x).toBeCloseTo(b.pos.x);
      expect(shape.y).toBeCloseTo(b.pos.y);
      // Event landings are the one thing that appears inside the screen (BALANCE.md l.340).
      expect(Math.max(Math.abs(b.pos.x - s.rider.x) - bed.state.view.w / 2, Math.abs(b.pos.y - s.rider.y) - bed.state.view.h / 2)).toBeLessThan(0);
    });
  });

  // One ride in four tests, each a part of it, so that each stays well under the runner's own limit on a
  // loaded machine (the mapper's O696; as one test it took 4,460 ms inside a whole run), and each part names
  // the folder's limit of a ride beside (the lead's rule of Dec 3, 2026, 2:59 PM MT; ./driver.ts).
  describe('a boss warning drops an event that waits, and its marks with it', () => {
    const b = makeBed({ modules: { boss: bossDouble() } });
    const first = settingNumber('ev_stampede_first_s');

    it('half the way to the first stampede: no mark yet', () => {
      b.toWave(first / 2);
      expect(marksOf(b).length).toBe(0);
    }, RIDE_LIMIT_MS);

    it('three quarters of the way: no mark yet', () => {
      b.toWave((first * 3) / 4);
      expect(marksOf(b).length).toBe(0);
    }, RIDE_LIMIT_MS);

    it('the first stampede warns: its mark is on the ground', () => {
      b.toWave(first);
      b.steps(1);
      expect(marksOf(b).length).toBe(1);
    }, RIDE_LIMIT_MS);

    it('the boss warning drops the mark, and no body of the event comes when its warning would have ended', () => {
      expect(marksOf(b).length).toBe(1);
      b.sim.modules.director.withdrawElites(b.state, b.sim.ctx);
      b.steps(1);
      expect(marksOf(b).length).toBe(0);
      b.steps(warnOf(b, 'stampede'));
      expect(b.events.some((e: SimEvent) => e.type === 'enemySpawned' && e.form === 'event')).toBe(false);
    });
  });
});

describe('an elite that withdraws and returns', () => {
  it('comes back through the edge nearest where it left, with what was left of its cooldown', () => {
    const bed = makeBed();
    const ctx = bed.sim.ctx;
    const hz = bed.sim.data.stepHz;
    const level = bed.sim.data.level(bed.state.meta.start.level);
    const clear = (state: typeof bed.state): void => {
      if (state.clock.wave % hz !== 0) return;
      for (const e of mine(state)) if (e.form === 'regular') bed.sim.modules.enemies.remove(state, ctx, e.id, 'silent');
    };
    bed.toWave(level.eliteTimesS[0]!, clear);
    bed.steps(1);
    const arrived = bed.events.find((e) => e.type === 'eliteArrived');
    if (!arrived || arrived.type !== 'eliteArrived') throw new Error('no elite arrived');
    const elite = (id: number): Enemy => enemyById(bed.state, id)!;
    // Beside the rider, on his left and a little up: it attacks, and the test notes the tick it is free again.
    const rider = bed.state.rider.pos;
    const beside = (e: Enemy): void => {
      e.pos = { x: rider.x - e.radius - e.radius, y: rider.y + e.radius };
      e.slowMult = 0;
    };
    const e = elite(arrived.id);
    beside(e);
    let began = -1;
    let free = -1;
    const cards = new Set<string>();
    const watch = (id: number) => (state: typeof bed.state): void => {
      clear(state);
      const b = enemyById(state, id);
      if (!b) return;
      for (const h of state.hazards) if (h.ownerId === id) cards.add(h.attack);
      if (attacking(b) && began < 0) began = state.clock.tick;
      if (!attacking(b) && began >= 0 && free < 0) free = state.clock.tick;
    };
    const cooldownOf = (): number => {
      // The one card it played (the named elite of slot 0 plays his damaging card: no walking regular is by).
      expect(cards.size).toBe(1);
      const card = enemyCards.find((c) => c.heading.startsWith(`${[...cards][0]},`))!;
      return ctx.ticks(card.fields['When']!.measures.find((m) => m.unit === 's')!.value);
    };
    while (free < 0) bed.steps(1, watch(e.id));
    const cooldown = cooldownOf();
    const grace = ctx.ticks(settingNumber('arrival_grace_s'));
    // It leaves when less of its cooldown has run than is left after an arrival's grace.
    const ran = Math.floor((cooldown - grace) / 2);
    expect(ran).toBeGreaterThan(0);
    bed.steps(ran, clear);
    expect(attacking(elite(e.id))).toBe(false);
    const left = { x: e.pos.x - bed.state.view.x, y: e.pos.y - bed.state.view.y };
    const hp = (e.hp = e.maxHp / 2);
    bed.sim.modules.director.withdrawElites(bed.state, ctx);
    expect(bed.state.director.heldElites.length).toBe(1);
    // Away for a while: the timers stand while it is away.
    bed.state.director.own['returnAt'] = bed.state.clock.tick + cooldown + cooldown;
    bed.steps(cooldown + cooldown, clear);
    bed.steps(1);
    const back = [...bed.events].reverse().find((x) => x.type === 'eliteReturned');
    if (!back || back.type !== 'eliteReturned') throw new Error('no elite returned');
    const r = elite(back.id);
    expect(back.id).not.toBe(e.id);
    expect(r.hp).toBe(hp);
    expect(r.maxHp).toBe(e.maxHp);
    // It stood left of the middle, nearer the left edge than the top or the bottom: it enters by the left
    // edge, level with where it left, the whole body spawn_ring_margin_L past the edge.
    expect(nearestEdge(bed.state, left.x, left.y)).toBe('left');
    const at = bed.events.find((x) => x.type === 'enemySpawned' && x.id === back.id);
    if (!at || at.type !== 'enemySpawned') throw new Error('the returned elite was never spawned');
    expect(at.pos.x).toBeLessThan(bed.state.view.x);
    expect(at.pos.y - bed.state.view.y).toBeCloseTo(left.y);
    expect(pastEdge(bed.state, { ...r, pos: at.pos })).toBeCloseTo(settingNumber('spawn_ring_margin_L'));
    // Beside the rider again at once: what was left of its cooldown runs on from the end of its arrival's
    // grace (ENEMIES-elites.md l.19: "arrival_grace_s 0.40 s, resuming cooldown after grace"); it may not
    // attack before that has run out, and it does on that very tick.
    beside(r);
    began = -1;
    free = -1;
    while (began < 0) bed.steps(1, watch(r.id));
    expect(r.onScreenTick).toBeGreaterThanOrEqual(r.spawnTick);
    expect(began).toBe(r.onScreenTick + grace + cooldown - ran);
  }, RIDE_LIMIT_MS);
});
