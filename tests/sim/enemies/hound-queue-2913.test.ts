// O559, ENEMIES-behaviours.md 595–597: a clean step adds time ahead of the
// full warning. Its reservation is not the start of the true tell's StartGap.
import { describe, expect, it } from 'vitest';
import type { LevelId } from '../../../src/sim/contract/index';
import { bodyDef, bodyId } from '../../../src/sim/enemies/index';
import { copyOf, formed, glamourMeasures, glamourStage } from '../../../src/sim/enemies/glamour';
import { inLesson, keysOf } from '../../../src/sim/enemies/hand';
import { planNumber, startGapS, SWITCHES, warningBudget } from '../../../src/sim/enemies/plan';
import { halfOfLine, makeBed, toItsSide, VIEW_OF_ONE } from './driver';

function waitingHound() {
  const bed = makeBed(undefined, VIEW_OF_ONE, 'LA7.5' as LevelId);
  const { state, ctx, data } = bed;
  const body = bodyId(data, 'LA7', 'Gloam Hound');
  const card = bodyDef(data, body, 'regular').cards[0]!;
  const near = planNumber('flanker_side_offset_L');
  state.rider.facing = -1;
  state.rider.dir = { x: -1, y: 0 };
  const { x, y } = state.rider.pos;
  // Hold attacks only. A stun here would also stop the arrival clock.
  const rival = toItsSide(bed, bed.put(body, 'regular', { x: x - near, y }));
  rival.holdAttackUntil = Number.MAX_SAFE_INTEGER;
  const grace = ctx.ticks(data.number('arrival_grace_s'));
  function release() {
    expect(rival.onScreenTick).toBeGreaterThanOrEqual(0);
    expect(state.clock.tick - rival.onScreenTick).toBeGreaterThanOrEqual(grace);
    expect(halfOfLine(state, rival.pos)).toBe(keysOf(rival).side);
    const d = Math.hypot(rival.pos.x - x, rival.pos.y - y);
    expect(d).toBeGreaterThan(card.minL);
    expect(d).toBeLessThan(card.rangeL);
    expect(keysOf(rival).st).toBe('move');
    expect(rival.ai['place']).toBeUndefined();
    expect(copyOf(state, rival)).toBeUndefined();
    delete rival.holdAttackUntil;
  }
  return { bed, rival, release, grace, body, card, near };
}

function queue(stepped: boolean) {
  const { bed, rival, release, body, card, near } = waitingHound();
  const { state, ctx } = bed;
  const { x, y } = state.rider.pos;
  const source = bed.put(body, 'regular', { x: x + (stepped ? card.rangeL + state.view.w / 6 : near), y });
  if (!stepped) toItsSide(bed, source);
  expect(rival.id).toBeLessThan(source.id);
  expect(state.enemies.map(e => e.id)).toEqual([rival.id, source.id]);
  expect([source.role, rival.role]).toEqual(['Pack Flanker', 'Pack Flanker']);
  expect(card.kind).toBe('lane');
  expect(inLesson(state)).toBe(false);
  const cap = planNumber('cut_in_active_cap');
  const budget = warningBudget(state.meta.level.land);
  expect(Math.min(cap, budget)).toBeGreaterThan(1);
  expect(SWITCHES.unmarkedStrikeTakesPlace).toBe(true);
  const gap = ctx.ticks(startGapS());
  const step = ctx.ticks(glamourMeasures().step);
  const wind = ctx.ticks(card.tellS);
  const limit = ctx.ticks(bed.data.level(state.meta.start.level).lengthS);
  const steps: number[] = [];
  let landing: { x: number; y: number } | undefined;
  while (state.clock.tick < limit && keysOf(source).st === 'move') {
    bed.step();
    if (glamourStage(source) !== 'step') continue;
    steps.push(state.clock.tick);
    expect(source.ai['place']).toBeDefined();
    const copy = copyOf(state, source);
    if (!copy || copy.shape.kind !== 'circle' || !formed(state, copy)) throw new Error('No formed copy in step');
    landing ??= { x: copy.shape.x, y: copy.shape.y };
  }
  const T = state.clock.tick;
  expect(steps).toEqual(stepped ? Array.from({ length: step }, (_, i) => T - step + i) : []);
  if (landing) {
    expect(source.pos.x).toBeCloseTo(landing.x);
    expect(source.pos.y).toBeCloseTo(landing.y);
    expect(copyOf(state, source)).toBeUndefined();
  }
  expect(source.act).toMatchObject({ state: 'tell', card: card.heading, since: T, until: T + wind });
  expect(source.ai['place']).toBeDefined();
  release();
  const starts: number[] = [];
  const trace = [];
  for (let dt = 0; dt <= gap; dt++) {
    if (dt) bed.step();
    const tick = state.clock.tick;
    expect(source.act).toMatchObject({ state: 'tell', since: T, until: T + wind });
    if (rival.act?.state === 'tell' && rival.act.since === tick) {
      expect(rival.act).toMatchObject({ card: card.heading, until: tick + wind });
      expect(rival.ai['place']).toBeDefined();
      starts.push(tick - T);
    }
    trace.push([tick, keysOf(source).st, source.ai['began'], keysOf(rival).st, rival.ai['began']]);
  }
  console.info('Hound queue', JSON.stringify({ source: source.id, rival: rival.id, card: card.heading, hit: card.class,
    cap, budget, step, gap, wind, steps, T, trace }));
  // Check the actual transition too, not just the advertised deadline.
  bed.step(wind - gap);
  expect(source.act).toMatchObject({ state: 'strike', since: T + wind });
  // Exactly the first legal tick, not merely "eventually" or "not on arrival".
  expect(starts).toEqual([gap]);
}

describe('Gloam Hound Cut-in with a spare place (O559)', () => {
  it('the released rival alone tells on the next tick', () => {
    const { bed, rival, release, grace, card } = waitingHound();
    bed.step();
    bed.step(grace);
    release();
    const next = bed.state.clock.tick + 1;
    bed.step();
    expect(rival.act).toMatchObject({ state: 'tell', since: next, card: card.heading });
  });
  it('a plain tell keeps the earlier Hound waiting for exactly StartGap', () => queue(false));
  it('a tell after a clean step keeps the earlier Hound waiting for exactly StartGap', () => queue(true));
});
