// The rider's policy against states made with the fixture and bodies and marks added with the contract's
// own addEnemy and addHazard. Places and sizes laid here are the test's own scene, in multiples of lengths
// the data holds; they are not numbers of the game.
import { describe, expect, it } from 'vitest';
import { PICKUP_KINDS, RULE_STREAMS, STEER_GRID, addEnemy, addHazard, hashState, isHoled, makeFixture, shapeBox, shapeHoled } from '../../src/sim/contract/index';
import type { AnyShape, Enemy, Hazard, HandCard, HandOverlay, Shape, State } from '../../src/sim/contract/index';
import { ATTACK_KINDS, ELITE_CLASS, OWN, SKILL_STREAM, bestCard, boxDistance, decide, goalOf, graceLeftS, makeMind, scoreCard, see, shapeDistance, steerOf, threatShape } from '../../bots/policy';
import type { Mind } from '../../bots/policy';
import { PICKUP } from '../../src/sim/field/index';
import { readCardScore, readRecipes } from '../../bots/plan';
import { weaponIdsByName } from '../../bots/command';
import { rateInterval } from '../../bots/stats';
import { buildText, data, modelText, systemsText } from './files';
import { LOOP_MS } from './limits';

const score = readCardScore(modelText).value;
const recipes = readRecipes(systemsText, buildText, weaponIdsByName(data)).value;
const starter = data.tables.catalogue['Armoury and build IDs']!.order[0]!;
const otherWeapon = data.tables.catalogue['Armoury and build IDs']!.order[1]!;

/** A rider who reacts to all he sees (the rows of the model's way), or one who draws. */
const mindOf = (seed = 1, modelWay = true, lord = false): Mind => makeMind({ data, seed, score, recipes, modelWay, lord });
const fresh = (): State => makeFixture({}).state;

function body(state: State, x: number, y: number, more: Partial<Enemy> = {}): Enemy {
  return addEnemy(state, {
    body: 'test_body', role: 'test', hpClass: 'test', form: 'regular', owner: 'enemies', pos: { x, y }, prev: { x, y }, vel: { x: 0, y: 0 },
    radius: data.number('rider_body_radius_L'), hurtRadius: data.number('rider_body_radius_L'), hp: 1, maxHp: 1, spawnTick: 0, onScreenTick: 0,
    targetable: true, contact: true, contactClass: 'Hit', slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {}, ...more,
  } as Omit<Enemy, 'id'>);
}

function mark(state: State, shape: AnyShape, more: Partial<Hazard> = {}): Hazard {
  return addHazard(state, { ownerId: 0, owner: 'enemies', attack: 'test_mark', class: 'Hit', phase: 'tell', shape, liveAt: state.clock.tick + data.stepHz, endAt: state.clock.tick + 2 * data.stepHz, once: false, own: {}, ...more } as Omit<Hazard, 'id'>);
}

const reachOf = (state: State, mind: Mind) => state.build.derived.mountSpeed * mind.senses.lookS;
const after = (state: State, mind: Mind, steer: { x: number; y: number }) => ({ x: state.rider.pos.x + (steer.x / STEER_GRID) * reachOf(state, mind), y: state.rider.pos.y + (steer.y / STEER_GRID) * reachOf(state, mind) });

describe('steering by a plain rule', () => {
  it('stands still when nothing threatens and nothing calls', () => {
    const state = fresh();
    expect(steerOf(state, mindOf())).toEqual({ x: 0, y: 0 });
    expect(decide(state, mindOf())).toEqual([]);
  }, LOOP_MS);

  it('leaves a mark he stands in, by the nearest way out', () => {
    const state = fresh();
    const mind = mindOf();
    const reach = reachOf(state, mind);
    // The mark's middle lies to his right, and its edge is within one look ahead to his left.
    const shape: Shape = { kind: 'circle', x: reach / 2, y: 0, r: reach * 0.75 };
    mark(state, shape);
    const steer = steerOf(state, mind);
    expect(steer.x).toBeLessThan(0);
    const place = after(state, mind, steer);
    expect(shapeDistance(shape, place.x, place.y)).toBeGreaterThan(0);
    expect(mind.tally.tell).toEqual({ met: 1, reacted: 1 });
  }, LOOP_MS);

  it('does not flee a hazard that carries an effect, and does not count it as an attack met; the same mark without one is fled', () => {
    const shapeOf = (reach: number): Shape => ({ kind: 'circle', x: reach / 2, y: 0, r: reach * 0.75 });
    for (const effect of ['none', 'slow'] as const) {
      const state = fresh();
      const mind = mindOf();
      mark(state, shapeOf(reachOf(state, mind)), { effect });
      expect(see(state, mind).shapes).toEqual([]);
      expect(steerOf(state, mind)).toEqual({ x: 0, y: 0 });
      expect(mind.tally.tell).toEqual({ met: 0, reacted: 0 });
    }
    // The control: the very same mark with no effect is an attack met, and he rides out of it.
    const state = fresh();
    const mind = mindOf();
    const shape = shapeOf(reachOf(state, mind));
    mark(state, shape);
    expect(see(state, mind).shapes).toEqual([shape]);
    expect(steerOf(state, mind).x).toBeLessThan(0);
    expect(mind.tally.tell).toEqual({ met: 1, reacted: 1 });
  }, LOOP_MS);

  it('logs a steering only when it changes', () => {
    const state = fresh();
    const mind = mindOf();
    mark(state, { kind: 'circle', x: reachOf(state, mind) / 2, y: 0, r: reachOf(state, mind) * 0.75 });
    const first = decide(state, mind);
    expect(first.length).toBe(1);
    expect(first[0]!.type).toBe('steer');
    expect(decide(state, mind)).toEqual([]);
  }, LOOP_MS);

  it('rides away from a body that would touch him', () => {
    const state = fresh();
    const mind = mindOf();
    const e = body(state, reachOf(state, mind) / 2, 0);
    e.prev = { x: e.pos.x + 1 / data.stepHz, y: 0 };
    const steer = steerOf(state, mind);
    expect(steer.x).toBeLessThan(0);
    expect(mind.tally.contact).toEqual({ met: 1, reacted: 1 });
  }, LOOP_MS);

  it('does not count a body that cannot touch, or one that is gone', () => {
    const state = fresh();
    const mind = mindOf();
    body(state, reachOf(state, mind) / 2, 0, { contact: false });
    body(state, -reachOf(state, mind) / 2, 0, { gone: true });
    expect(steerOf(state, mind)).toEqual({ x: 0, y: 0 });
    expect(mind.tally.contact.met).toBe(0);
  }, LOOP_MS);

  it('rides to a chest, then to a gem in sight, and not to what he already reaches', () => {
    const state = fresh();
    const mind = mindOf();
    const far = state.view.w / 4;
    state.field.gems.push({ ...({} as State['field']['gems'][number]), id: 1, pos: { x: 0, y: -far } });
    expect(goalOf(state, mind)).toEqual({ x: 0, y: -far });
    expect(steerOf(state, mind).y).toBeLessThan(0);
    state.field.chests.push({ id: 1, pos: { x: far, y: 0 }, source: 'elite', baseGold: 0, opened: false, touched: false });
    expect(goalOf(state, mind)).toEqual({ x: far, y: 0 });
    expect(steerOf(state, mind).x).toBeGreaterThan(0);
    state.field.chests[0]!.opened = true;
    state.field.gems[0]!.pos = { x: 0, y: -state.build.derived.pickupRadius / 2 };
    expect(goalOf(state, mind)).toBeNull();
  }, LOOP_MS);

  it('rides to a food, a horn, a keg or a phial until he touches it: the reach of the gems does not take one', () => {
    const touch = data.number('pickup_collect_radius_L');
    for (const kind of PICKUP_KINDS) {
      const state = fresh();
      const mind = mindOf();
      // Inside the reach that draws a gem to him, and outside the touch.
      const near = state.build.derived.pickupRadius / 2;
      expect(near).toBeGreaterThan(touch);
      // Row O3326: a food is a thing to take for a knight who misses health (the least he can miss); the knight
      // who misses none is held by tests/bots/haunch.test.ts.
      if (kind === PICKUP.food) state.rider.hp = state.rider.maxHp - 1;
      state.field.pickups.push({ id: 1, pos: { x: near, y: 0 }, kind, amount: 0 });
      expect(goalOf(state, mind)).toEqual({ x: near, y: 0 });
      // The control: a gem at the same place is his already, and no goal.
      state.field.gems.push({ ...({} as State['field']['gems'][number]), id: 2, pos: { x: -near, y: 0 } });
      expect(goalOf(state, mind)).toEqual({ x: near, y: 0 });
      state.field.pickups[0]!.pos = { x: touch / 2, y: 0 };
      expect(goalOf(state, mind)).toBeNull();
    }
  }, LOOP_MS);

  it('puts safety before the goal: he does not ride through a live mark to the chest behind it, and takes the chest when the mark has gone', () => {
    const state = fresh();
    const mind = mindOf();
    const reach = reachOf(state, mind);
    const shape: Shape = { kind: 'circle', x: reach, y: 0, r: reach / 2 };
    const lasting = mark(state, shape, { phase: 'live', endAt: state.clock.tick + 3 * data.stepHz });
    const chest = { x: reach * 3, y: 0 };
    state.field.chests.push({ id: 1, pos: chest, source: 'elite', baseGold: 0, opened: false, touched: false });
    // He meets the mark when his way reaches it; from then on it is in his steering. He is moved as his steering says.
    let least = Infinity;
    let arrived = false;
    for (let i = 0; i < 20 * data.stepHz && !arrived; i++) {
      const steer = steerOf(state, mind);
      mind.steer = steer;
      state.rider.pos.x += ((steer.x / STEER_GRID) * state.build.derived.mountSpeed) / data.stepHz;
      state.rider.pos.y += ((steer.y / STEER_GRID) * state.build.derived.mountSpeed) / data.stepHz;
      state.clock.tick++;
      // The mark ends as the rules would end it.
      if (state.clock.tick >= lasting.endAt) state.hazards.length = 0;
      else least = Math.min(least, shapeDistance(shape, state.rider.pos.x, state.rider.pos.y));
      arrived = Math.hypot(state.rider.pos.x - chest.x, state.rider.pos.y - chest.y) < state.build.derived.pickupRadius;
    }
    expect(least).toBeGreaterThan(mind.senses.hurtR);
    expect(arrived).toBe(true);
    expect(mind.tally.tell.met).toBe(1);
  }, LOOP_MS);

  it('rides back to what he left when nothing loose lies in sight, however far it lies', () => {
    const state = fresh();
    const mind = mindOf();
    // Out of sight: farther than the half of the wider side of the view.
    const far = Math.max(state.view.w, state.view.h);
    state.field.gems.push({ ...({} as State['field']['gems'][number]), id: 1, pos: { x: -far, y: 0 } });
    state.field.gems.push({ ...({} as State['field']['gems'][number]), id: 2, pos: { x: far * 2, y: 0 } });
    expect(goalOf(state, mind)).toEqual({ x: -far, y: 0 });
    expect(steerOf(state, mind).x).toBeLessThan(0);
  }, LOOP_MS);

  it('is pulled by a pile more than by one gem, both out of his reach', () => {
    const state = fresh();
    const mind = mindOf();
    const off = state.build.derived.pickupRadius * (OWN.pileReach / 2);
    const gem = (id: number, x: number, y: number) => state.field.gems.push({ ...({} as State['field']['gems'][number]), id, pos: { x, y } });
    // One gem a little nearer on the right; a pile on the left, as many as outweigh the goal's pull.
    gem(1, off * 0.9, 0);
    const pile = Math.ceil((OWN.goalPull * state.build.derived.pickupRadius * OWN.pileReach) / OWN.pilePull) * 2;
    for (let i = 0; i < pile; i++) gem(2 + i, -off, 0);
    expect(goalOf(state, mind)).toEqual({ x: off * 0.9, y: 0 });
    expect(steerOf(state, mind).x).toBeLessThan(0);
  }, LOOP_MS);

  it('gathers what is free first, and fights an elite in sight when nothing free is there: off its body, inside his weapon\'s reach', () => {
    const state = fresh();
    state.build.weapons.push({ item: starter, rank: 1, form: 'base', since: 0, own: {} });
    const mind = mindOf();
    const first = state.build.weapons[0]!;
    const strike = mind.strikeOf(first.item)[first.rank - 1]! * state.build.derived.areaMult;
    const far = state.view.h / 3;
    const elite = body(state, far, 0, { hpClass: ELITE_CLASS, contact: false });
    const to = goalOf(state, mind, strike)!;
    // The standing place lies between him and the elite, within the weapon's reach of its body.
    expect(to.y).toBe(0);
    expect(to.x).toBeLessThan(elite.pos.x);
    expect(elite.pos.x - to.x).toBeLessThan(strike + elite.radius);
    expect(elite.pos.x - to.x).toBeGreaterThan(elite.radius);
    expect(steerOf(state, mind).x).toBeGreaterThan(0);
    // A free gem on the other side comes first.
    state.field.gems.push({ ...({} as State['field']['gems'][number]), id: 1, pos: { x: -far, y: 0 } });
    expect(goalOf(state, mind, strike)).toEqual({ x: -far, y: 0 });
  }, LOOP_MS);

  it('rides round the crowd that stands over every gem in sight, always the same way', () => {
    const state = fresh();
    const mind = mindOf();
    const far = state.view.h / 3;
    state.field.gems.push({ ...({} as State['field']['gems'][number]), id: 1, pos: { x: far, y: 0 } });
    body(state, far, 0);
    const to = goalOf(state, mind)!;
    // Not at the gem under the body: a part of a turn on round it, at the distance he is at.
    expect(to).not.toEqual({ x: far, y: 0 });
    const d = Math.sqrt((to.x - far) * (to.x - far) + to.y * to.y);
    expect(d).toBeCloseTo(far);
    // He is to the left of the crowd; a part of a turn on from there, counted as the angle grows, lies under the line.
    expect(to.y).toBeLessThan(0);
    expect(to.x).toBeLessThan(far);
  }, LOOP_MS);

  it('rides to the fight when nothing lies loose: at the nearest body in sight', () => {
    const state = fresh();
    const mind = mindOf();
    const far = state.view.h / 4;
    const foe = body(state, -far, 0, { contact: false });
    body(state, far * 1.5, 0, { contact: false });
    expect(goalOf(state, mind)).toEqual(foe.pos);
    expect(steerOf(state, mind).x).toBeLessThan(0);
  }, LOOP_MS);

  it('turns to face a body inside his first weapon\'s reach, and holds off a body that would touch him', () => {
    const armed = (): State => {
      const st = fresh();
      st.build.weapons.push({ item: starter, rank: 1, form: 'base', since: 0, own: {} });
      return st;
    };
    const state = armed();
    const mind = mindOf();
    const first = state.build.weapons[0]!;
    const strike = mind.strikeOf(first.item)[first.rank - 1]!;
    expect(strike).toBe(data.numbers(`w_${first.item}_radius_L` as Parameters<typeof data.numbers>[0])[first.rank - 1]);
    // He faces right (the fixture's start); a body that cannot touch stands behind him, out of the reach.
    expect(state.rider.facing).toBe(1);
    const foe = body(state, -(strike + reachOf(state, mind) / 2), 0, { contact: false });
    const steer = steerOf(state, mind);
    // He turns to it (the sideways share of his steering passes the deadzone to that side) and brings it inside the reach, before him.
    expect(steer.x).toBeLessThan(-mind.senses.flip * STEER_GRID);
    const to = after(state, mind, steer);
    expect(foe.pos.x).toBeLessThan(to.x);
    expect(Math.hypot(to.x - foe.pos.x, to.y - foe.pos.y)).toBeLessThan(strike + foe.radius);
    // A body that touches is kept off: the place he chooses is clear of it by more than the two bodies.
    const other = armed();
    const b = body(other, strike / 2, 0);
    const place = after(other, mindOf(), steerOf(other, mindOf()));
    expect(Math.hypot(place.x - b.pos.x, place.y - b.pos.y)).toBeGreaterThan(b.radius + mind.senses.bodyR);
  }, LOOP_MS);

  it('rides out through the bodies that ring him while the grace of a hit runs, and not without it', () => {
    const ringed = (grace: boolean): { state: State; mind: Mind; ring: Enemy[]; at: number } => {
      const state = fresh();
      const mind = mindOf();
      // Bodies stand still all round him, shoulder to shoulder, inside the place one look ahead takes him to.
      const r = data.number('rider_body_radius_L');
      const at = reachOf(state, mind) / 2;
      const count = Math.ceil((2 * Math.PI * at) / (2 * r));
      const ring = Array.from({ length: count }, (_, i) => body(state, at * Math.cos((2 * Math.PI * i) / count), at * Math.sin((2 * Math.PI * i) / count)));
      // The rider module's own tick of the grace's end (agent B's mail): the safety of the hit that just landed.
      if (grace) state.rider.own['graceUntil'] = state.clock.tick + Math.round(data.number('safety_after_hit_s') * data.stepHz);
      return { state, mind, ring, at };
    };
    const held = ringed(false);
    expect(graceLeftS(held.state, held.mind.senses)).toBe(0);
    const stay = after(held.state, held.mind, steerOf(held.state, held.mind));
    expect(Math.hypot(stay.x, stay.y)).toBeLessThan(held.at);
    const free = ringed(true);
    expect(graceLeftS(free.state, free.mind.senses)).toBeCloseTo(data.number('safety_after_hit_s'));
    const out = after(free.state, free.mind, steerOf(free.state, free.mind));
    expect(Math.hypot(out.x, out.y)).toBeGreaterThan(free.at);
    // The place he comes out at is clear of every body of the ring.
    for (const b of free.ring) expect(Math.hypot(out.x - b.pos.x, out.y - b.pos.y)).toBeGreaterThan(b.radius + free.mind.senses.bodyR);
    // A grace that is over is no grace.
    free.state.rider.own['graceUntil'] = free.state.clock.tick;
    expect(graceLeftS(free.state, free.mind.senses)).toBe(0);
  }, LOOP_MS);

  it('likes a place that draws in what lies loose', () => {
    const state = fresh();
    const mind = mindOf();
    const reach = reachOf(state, mind);
    const draw = state.build.derived.pickupRadius;
    // Two gems out of his reach now, both inside it from the place one look ahead up; one gem as far the other way.
    const gem = (id: number, x: number, y: number) => state.field.gems.push({ ...({} as State['field']['gems'][number]), id, pos: { x, y } });
    gem(1, draw / 4, -reach - draw / 2);
    gem(2, -draw / 4, -reach - draw / 2);
    gem(3, 0, reach + draw / 2 + draw / 8);
    expect(steerOf(state, mind)).toEqual({ x: 0, y: -STEER_GRID });
  }, LOOP_MS);

  it('chooses a heading some times a second and holds it between', () => {
    const state = fresh();
    const mind = mindOf();
    const every = Math.round(data.stepHz / OWN.thinksPerS);
    expect(every).toBeGreaterThan(1);
    state.field.chests.push({ id: 1, pos: { x: state.view.w / 4, y: 0 }, source: 'elite', baseGold: 0, opened: false, touched: false });
    state.clock.tick = 1;
    expect(decide(state, mind)).toEqual([]);
    state.clock.tick = every;
    expect(decide(state, mind)).toEqual([{ type: 'steer', x: STEER_GRID, y: 0 }]);
  }, LOOP_MS);

  it('meets as an attack only a body on a course to touch him within the look ahead', () => {
    const state = fresh();
    const mind = mindOf(1, false);
    const hz = data.stepHz;
    const gap = reachOf(state, mind) / 2;
    // A body that stands still beside him touches nothing: no attack is met.
    body(state, gap, 0);
    see(state, mind);
    expect(mind.tally.contact.met).toBe(0);
    // A body riding at him at his own speed from the same gap would touch within the look ahead: one attack met.
    const step = state.build.derived.mountSpeed / hz;
    body(state, 0, gap, { prev: { x: 0, y: gap + step } });
    see(state, mind);
    expect(mind.tally.contact.met).toBe(1);
    // A body riding away from him from the same gap is none.
    body(state, 0, -gap, { prev: { x: 0, y: -gap + step } });
    see(state, mind);
    expect(mind.tally.contact.met).toBe(1);
  }, LOOP_MS);

  it('stays inside a locked ring and goes round the boss', () => {
    const state = fresh();
    const mind = mindOf();
    const reach = reachOf(state, mind);
    const boss = body(state, reach * 3, 0, { owner: 'boss', radius: reach / 2 });
    state.boss = { fight: 0, last: false, card: 'test', enemyId: boss.id, stage: 'fight', warningUntil: 0, ring: { x: reach * 3, y: 0, r: reach * 3 + reach / 4, locked: true }, open: false, openUntil: 0, own: {} };
    // A chest outside the ring is no goal.
    state.field.chests.push({ id: 1, pos: { x: -reach * 5, y: 0 }, source: 'elite', baseGold: 0, opened: false, touched: false });
    const goal = goalOf(state, mind)!;
    expect(Math.hypot(goal.x - boss.pos.x, goal.y - boss.pos.y)).toBeGreaterThan(boss.radius);
    const place = after(state, mind, steerOf(state, mind));
    expect(Math.hypot(place.x - reach * 3, place.y)).toBeLessThanOrEqual(reach * 3 + reach / 4);
  }, LOOP_MS);

  it('rides onto a food, a horn, a keg or a phial that lies alone, however near: he does not stop short of the touch', () => {
    const touch = data.number('pickup_collect_radius_L');
    const hz = data.stepHz;
    for (const kind of PICKUP_KINDS) {
      // From a look ahead and a half off down to just outside the touch, on a line off the headings' grid.
      const probe = fresh();
      const ahead = reachOf(probe, mindOf());
      for (const far of [ahead * 1.5, ahead, ahead / 2, ahead / 4, touch * 1.5]) {
        const state = fresh();
        const mind = mindOf();
        const at = { x: far * Math.cos(1), y: far * Math.sin(1) };
        // Row O3326: a food is a thing to take for a knight who misses health (tests/bots/haunch.test.ts).
        if (kind === PICKUP.food) state.rider.hp = state.rider.maxHp - 1;
        state.field.pickups.push({ id: 1, pos: at, kind, amount: 0 });
        let touched = false;
        // The time to ride there twice over, and a second.
        for (let i = 0; i < ((2 * far) / state.build.derived.mountSpeed + 1) * hz && !touched; i++) {
          state.clock.tick = i;
          decide(state, mind);
          const p = state.rider.pos;
          p.x += ((mind.steer.x / STEER_GRID) * state.build.derived.mountSpeed) / hz;
          p.y += ((mind.steer.y / STEER_GRID) * state.build.derived.mountSpeed) / hz;
          touched = Math.hypot(p.x - at.x, p.y - at.y) <= touch;
        }
        expect(touched, `${kind} at ${far} L`).toBe(true);
      }
    }
  }, LOOP_MS);

  it('rides onto a phial nearer than his look ahead though gems lie where a look ahead the other way would draw them in: he does not go a thought at it and a thought back (LA6.5, seed 3)', () => {
    // The lead's order of Dec 4, 2026, 9:13 AM MT. MEASURED on trial/tg a736b981 (work/reports/riders_builder.md):
    // a phial 0.76 to 0.99 L from him, three gems where the place one look ahead the other way would bring
    // them inside his pickup radius, a boss standing far off: he turned about at every thought from tick
    // 27,750 to the ride's end. The scene is the test's own, in multiples of lengths the data holds: a phial
    // on a line off the headings' grid, from just outside the touch to half a look ahead off, and one to four
    // gems straight the other way, a look ahead and most of his pickup radius off. The rules are stood in for
    // by the least that matters: he moves by his steering, and a gem inside his pickup radius is his.
    const touch = data.number('pickup_collect_radius_L');
    const hz = data.stepHz;
    const probe = fresh();
    const ahead = reachOf(probe, mindOf());
    const draw = probe.build.derived.pickupRadius;
    const speed = probe.build.derived.mountSpeed;
    const ux = Math.cos(0.5);
    const uy = Math.sin(0.5);
    for (const gems of [1, 2, 3, 4]) {
      for (const far of [touch * 1.5, touch * 2, touch * 2.5, ahead / 3, ahead * 0.4, ahead / 2]) {
        const state = fresh();
        const mind = mindOf();
        const at = { x: far * ux, y: far * uy };
        state.field.pickups.push({ id: 1, pos: at, kind: 'phial', amount: 0 });
        const off = ahead + draw * 0.9;
        for (let g = 0; g < gems; g++) {
          const side = (g - (gems - 1) / 2) * (draw / 8);
          state.field.gems.push({ ...({} as State['field']['gems'][number]), id: 10 + g, pos: { x: -ux * off - uy * side, y: -uy * off + ux * side } });
        }
        let touched = false;
        let turns = 0;
        // The time to ride to the gems and back to the phial, twice over, and a second.
        const limit = ((2 * (off + far)) / speed) * 2 * hz + hz;
        for (let i = 0; i < limit && !touched; i++) {
          state.clock.tick = i;
          const was = { ...mind.steer };
          decide(state, mind);
          if (was.x * mind.steer.x + was.y * mind.steer.y < 0) turns++;
          const p = state.rider.pos;
          p.x += ((mind.steer.x / STEER_GRID) * speed) / hz;
          p.y += ((mind.steer.y / STEER_GRID) * speed) / hz;
          state.field.gems = state.field.gems.filter((t) => Math.hypot(t.pos.x - p.x, t.pos.y - p.y) > draw);
          touched = Math.hypot(p.x - at.x, p.y - at.y) <= touch;
        }
        expect(touched, `${gems} gems, the phial ${far} L off, ${turns} turns about`).toBe(true);
        // He may take the gems first and come back: one turn about for the gems and one for the phial at most.
        expect(turns, `${gems} gems, the phial ${far} L off`).toBeLessThanOrEqual(2);
      }
    }
  }, LOOP_MS);

  it('in a locked ring holds no loose thing as his goal that his look ahead cannot come to, and rides round the boss (LA4.9, seed 8)', () => {
    // The state of that ride's last fight, in the data's own lengths: the plan's ring locked, a boss standing
    // at its west wall, and a horn lying half a touch inside the line the rules hold the rider at, on the
    // east side. He starts at the ring's middle.
    const r = data.number('boss_arena_radius_L');
    const bodyR = data.number('rider_body_radius_L');
    const touch = data.number('pickup_collect_radius_L');
    const hz = data.stepHz;
    const scene = (hornAt: number) => {
      const state = fresh();
      const mind = mindOf();
      const boss = body(state, -(r - 2 * bodyR), 0, { owner: 'boss', radius: 2 * bodyR });
      state.boss = { fight: 0, last: false, card: 'test', enemyId: boss.id, stage: 'fight', warningUntil: 0, ring: { x: 0, y: 0, r, locked: true }, open: false, openUntil: 0, own: {} };
      // A horn, as the ride of LA4.9 held: the first kind of the list is the food, which is no goal to the whole
      // knight of this scene since row O3326 (tests/bots/haunch.test.ts).
      state.field.pickups.push({ id: 1, pos: { x: hornAt, y: 0 }, kind: PICKUP.horn, amount: 0 });
      return { state, mind, boss };
    };
    // He rides as the rules move him: his steering at his speed, held at the ring's wall, a thing taken at the touch.
    const ride = (state: State, mind: Mind, seconds: number) => {
      const most = r - bodyR;
      for (let i = 0; i < seconds * hz; i++) {
        const steer = steerOf(state, mind);
        mind.steer = steer;
        const p = state.rider.pos;
        p.x += ((steer.x / STEER_GRID) * state.build.derived.mountSpeed) / hz;
        p.y += ((steer.y / STEER_GRID) * state.build.derived.mountSpeed) / hz;
        const d = Math.hypot(p.x, p.y);
        if (d > most) {
          p.x *= most / d;
          p.y *= most / d;
        }
        state.field.pickups = state.field.pickups.filter((t) => Math.hypot(t.pos.x - p.x, t.pos.y - p.y) > touch);
      }
    };
    // The time to ride the ring across, twice over.
    const seconds = Math.ceil((4 * r) / fresh().build.derived.mountSpeed);

    const wall = scene(r - bodyR - touch / 2);
    const ahead = reachOf(wall.state, wall.mind);
    const horn = wall.state.field.pickups[0]!.pos;
    // The old rule held it reachable: it lies inside the wall's line. It is nearer that line than a look ahead less the touch.
    expect(Math.hypot(horn.x, horn.y)).toBeLessThan(r - bodyR);
    expect(Math.hypot(horn.x, horn.y)).toBeGreaterThan(r - bodyR - (ahead - touch));
    expect(goalOf(wall.state, wall.mind)).not.toEqual(horn);
    ride(wall.state, wall.mind, seconds);
    // He has left the horn's side for the boss: he is nearer the boss than one look ahead from the horn could be.
    const gap = (state: State, e: Enemy) => Math.hypot(state.rider.pos.x - e.pos.x, state.rider.pos.y - e.pos.y);
    expect(gap(wall.state, wall.boss)).toBeLessThan(Math.hypot(horn.x - wall.boss.pos.x, horn.y - wall.boss.pos.y) - ahead);
    expect(wall.state.field.pickups).toHaveLength(1);

    // The control: a horn he can come to (a look ahead from the wall's line) is his goal, and he takes it.
    const open = scene(r - bodyR - ahead);
    expect(goalOf(open.state, open.mind)).toEqual(open.state.field.pickups[0]!.pos);
    ride(open.state, open.mind, seconds);
    expect(open.state.field.pickups).toHaveLength(0);

    // The ring open again (the fight over), the horn at the wall is his goal as before.
    wall.state.boss!.ring!.locked = false;
    expect(goalOf(wall.state, wall.mind)).toEqual(horn);
  }, LOOP_MS);

  it('in a locked ring is not pulled by things lying past the wall: he does not shake beside them, he rides on to what he can take and to the boss (LA1.6, upright phone, seed 0)', () => {
    // The state of that ride's last fight, in the data's own lengths: the plan's ring locked, a boss that
    // hangs back at the east wall and touches nobody, a pile of gems just outside the west wall, one gem he
    // can take east of the middle. He starts where the place one look ahead west still lies inside the wall
    // and draws the pile in: a step on, that place is past the wall. By the old rule the pile pulled that
    // heading, the wall charged the next one, and he rode a thought west and a thought east for the whole
    // fight, out of his weapons' aim of the boss (to the guard of bots/play.ts).
    const r = data.number('boss_arena_radius_L');
    const bodyR = data.number('rider_body_radius_L');
    const hz = data.stepHz;
    const scene = (locked: boolean) => {
      const state = fresh();
      const mind = mindOf();
      const ahead = reachOf(state, mind);
      const draw = state.build.derived.pickupRadius;
      const boss = body(state, r - 2 * bodyR, 0, { owner: 'boss', radius: 2 * bodyR, contact: false });
      state.boss = { fight: 0, last: false, card: 'test', enemyId: boss.id, stage: 'fight', warningUntil: 0, ring: { x: 0, y: 0, r, locked }, open: false, openUntil: 0, own: {} };
      const gem = (id: number, x: number, y: number) => state.field.gems.push({ ...({} as State['field']['gems'][number]), id, pos: { x, y } });
      // As many gems as outweigh the goal's pull over one look ahead both ways (east nearer it, west farther), and one more.
      const pile = Math.ceil((2 * OWN.goalPull * ahead) / OWN.gatherPull) + 1;
      for (let i = 0; i < pile; i++) gem(i + 1, -(r + bodyR), (i - (pile - 1) / 2) * (bodyR / pile));
      gem(pile + 1, ahead / 2, 0);
      state.rider.pos.x = -(r - bodyR - ahead) + bodyR / 4;
      state.rider.prev.x = state.rider.pos.x;
      return { state, mind, boss, ahead, draw, pile, east: state.field.gems[pile]!.pos };
    };
    // He rides as the rules move him: his steering at his speed, held at the ring's wall, a gem drawn in at his pickup radius.
    const ride = (state: State, mind: Mind, draw: number, seconds: number) => {
      const most = r - bodyR;
      for (let i = 0; i < seconds * hz; i++) {
        const steer = steerOf(state, mind);
        mind.steer = steer;
        const p = state.rider.pos;
        p.x += ((steer.x / STEER_GRID) * state.build.derived.mountSpeed) / hz;
        p.y += ((steer.y / STEER_GRID) * state.build.derived.mountSpeed) / hz;
        const d = Math.hypot(p.x, p.y);
        if (state.boss!.ring!.locked && d > most) {
          p.x *= most / d;
          p.y *= most / d;
        }
        state.field.gems = state.field.gems.filter((t) => Math.hypot(t.pos.x - p.x, t.pos.y - p.y) > draw);
      }
    };
    const gap = (state: State, e: Enemy) => Math.hypot(state.rider.pos.x - e.pos.x, state.rider.pos.y - e.pos.y);

    const shut = scene(true);
    const from = { ...shut.state.rider.pos };
    // The scene is the ride's: the pile lies past the wall, out of his draw where he stands, inside the draw
    // of the place one look ahead west, and that place is inside the wall.
    expect(from.x - shut.ahead).toBeGreaterThan(-(r - bodyR));
    expect(r + bodyR - (r - bodyR)).toBeLessThan(shut.draw);
    for (const g of shut.state.field.gems.slice(0, shut.pile)) {
      expect(Math.hypot(g.pos.x, g.pos.y)).toBeGreaterThan(r);
      expect(Math.hypot(g.pos.x - from.x, g.pos.y - from.y)).toBeGreaterThan(shut.draw);
      expect(Math.hypot(g.pos.x - (from.x - shut.ahead), g.pos.y - from.y)).toBeLessThan(shut.draw);
    }
    expect(goalOf(shut.state, shut.mind)).toBe(shut.east);
    // His first heading is not at the pile.
    expect(steerOf(shut.state, shut.mind).x).toBeGreaterThan(0);
    // The time to ride the ring across, twice over.
    ride(shut.state, shut.mind, shut.draw, Math.ceil((4 * r) / shut.state.build.derived.mountSpeed));
    // He took the gem he could take, and has left the pile's side for the boss.
    expect(shut.state.field.gems.some((g) => g.pos === shut.east)).toBe(false);
    expect(gap(shut.state, shut.boss)).toBeLessThan(Math.hypot(from.x - shut.boss.pos.x, from.y - shut.boss.pos.y) - shut.ahead);

    // The control: with the ring open (no fight, or the fight over) the same pile pulls him, and he takes it.
    const open = scene(false);
    expect(steerOf(open.state, open.mind).x).toBeLessThan(0);
    ride(open.state, open.mind, open.draw, Math.ceil((4 * r) / open.state.build.derived.mountSpeed));
    expect(open.state.field.gems).toHaveLength(0);
  }, LOOP_MS);

  it('judges a shot in flight along its line, and a mark where it lies', () => {
    const mind = mindOf();
    const state = fresh();
    const shot = mark(state, { kind: 'capsule', x0: 0, y0: 0, x1: 1 / data.stepHz, y1: 0, r: 0 }, { phase: 'live', once: true });
    const ahead = threatShape(shot, mind.senses);
    expect(ahead.kind).toBe('capsule');
    expect((ahead as Extract<Shape, { kind: 'capsule' }>).x1).toBeCloseTo((1 / data.stepHz) * (1 + data.stepHz * mind.senses.lookS));
    const lying = mark(state, { kind: 'ring', x: 0, y: 0, rInner: 1, rOuter: 2 });
    expect(threatShape(lying, mind.senses)).toBe(lying.shape);
    expect(shapeDistance(lying.shape, 0, 0)).toBeCloseTo(1);
    expect(shapeDistance(lying.shape, 1.5, 0)).toBeLessThanOrEqual(0);
    const sector: Shape = { kind: 'sector', x: 0, y: 0, rInner: 0, rOuter: 2, dir: 0, halfAngle: Math.PI / 4 };
    expect(shapeDistance(sector, 1, 0)).toBeLessThanOrEqual(0);
    expect(shapeDistance(sector, -1, 0)).toBeGreaterThan(0);
  }, LOOP_MS);

  it('reads the hole of a shape with a hole: a place wholly inside the hole is as far from the mark as the hole\'s edge, he stays in the strip and rides for it from the band (CONTRACT 3C; row O1847, turned once the Quake lays a hole)', () => {
    const mind = mindOf();
    const reach = reachOf(fresh(), mind);
    // A wide circle with a strip cut out of it along the x axis, wider than he needs: the strip's half width is a look ahead.
    const of: AnyShape = { kind: 'circle', x: 0, y: 0, r: 4 * reach };
    const hole = shapeBox(-2 * reach, 0, 2 * reach, 0, reach);
    const holed = shapeHoled(of, hole);
    expect(isHoled(holed)).toBe(true);
    // Inside the hole: as far from harm as he is deep in the hole (the contract's rule: wholly inside the hole is no touch).
    expect(shapeDistance(holed, 0, 0)).toBe(-shapeDistance(hole, 0, 0));
    expect(shapeDistance(holed, 0, 0)).toBeGreaterThan(0);
    expect(shapeDistance(holed, 0, reach / 2)).toBe(-shapeDistance(hole, 0, reach / 2));
    // In the band beside the hole: inside the mark. Outside the whole shape: as the whole shape measures it.
    expect(shapeDistance(holed, 0, 2 * reach)).toBeLessThan(0);
    expect(shapeDistance(holed, 0, 2 * reach)).toBeGreaterThanOrEqual(shapeDistance(of, 0, 2 * reach));
    expect(shapeDistance(holed, 0, 5 * reach)).toBe(shapeDistance(of, 0, 5 * reach));
    // A shape with no hole is measured as it was.
    expect(shapeDistance(of, 0, 0)).toBeLessThan(0);
    // The field's hazard carries it: it threatens as it lies, hole and all, and he remembers it so from its tell.
    const state = fresh();
    const lying = mark(state, holed as unknown as AnyShape);
    expect(threatShape(lying, mind.senses)).toBe(holed);
    // He stands in the middle of the strip, deeper than his own width: he steers as on a field with no mark at all.
    expect(mind.senses.hurtR + mind.senses.bodyR).toBeLessThan(reach);
    const inStrip = steerOf(state, mind);
    expect(inStrip).toEqual(steerOf(fresh(), mindOf()));
    expect(mind.shown.get(lying.id)).toBe(holed);
    // He stands in the band just beside the strip, far from the rim: he rides for the strip.
    const beside = fresh();
    beside.rider.pos = { x: 0, y: reach + (mind.senses.hurtR + mind.senses.bodyR) };
    mark(beside, holed as unknown as AnyShape);
    const steer = steerOf(beside, mindOf());
    expect(steer.y).toBeLessThan(0);
  }, LOOP_MS);

  it('takes a lane laid as a box: it threatens where it lies, told or live, and he leaves it by its short side (the lead, Dec 3, 2026, 5:27 PM MT)', () => {
    // A lane longer than wide, in look aheads: he stands inside it, a quarter of a look ahead from one long
    // side and three quarters from the other, three look aheads from either end.
    const lane = (along: 'x' | 'y', more: Partial<Hazard> = {}) => {
      const state = fresh();
      const mind = mindOf();
      const reach = reachOf(state, mind);
      const p = state.rider.pos;
      const shape: AnyShape = along === 'x'
        ? { kind: 'box', x: p.x, y: p.y - reach / 4, hx: 3 * reach, hy: 0, w: reach / 2 }
        : { kind: 'box', x: p.x - reach / 4, y: p.y, hx: 0, hy: 3 * reach, w: reach / 2 };
      const hazard = mark(state, shape, more);
      return { state, mind, shape, hazard };
    };
    // It is judged where it lies, whatever its phase: a box is no shot (types.ts, Shape: a shot is a capsule),
    // so the line of threatShape that draws a shot on never moves it.
    for (const more of [{}, { phase: 'live' as const }, { phase: 'live' as const, once: true }]) {
      const { mind, shape, hazard } = lane('x', more);
      expect(threatShape(hazard, mind.senses)).toBe(shape);
    }
    for (const more of [{}, { phase: 'live' as const, once: true }]) {
      const across = lane('x', more);
      expect(shapeDistance(across.shape, across.state.rider.pos.x, across.state.rider.pos.y)).toBeLessThan(0);
      const steer = steerOf(across.state, across.mind);
      expect(steer.y).toBeGreaterThan(0);
      expect(Math.abs(steer.y)).toBeGreaterThan(Math.abs(steer.x));
      const place = after(across.state, across.mind, steer);
      expect(shapeDistance(across.shape, place.x, place.y)).toBeGreaterThan(0);
      expect(across.mind.tally.tell).toEqual({ met: 1, reacted: 1 });
    }
    // The same lane turned a quarter: the short way out is now across x.
    const turned = lane('y');
    const steer = steerOf(turned.state, turned.mind);
    expect(steer.x).toBeGreaterThan(0);
    expect(Math.abs(steer.x)).toBeGreaterThan(Math.abs(steer.y));
    const place = after(turned.state, turned.mind, steer);
    expect(shapeDistance(turned.shape, place.x, place.y)).toBeGreaterThan(0);
  }, LOOP_MS);

  it('measures a box by its middle, its half length as a vector and its half width (CONTRACT 3, BoxShape)', () => {
    // A box lying along a slanted line: its half length the vector (3, 4), its half width 1.
    const box = { x: 2, y: -1, hx: 3, hy: 4, w: 1 };
    const half = Math.hypot(box.hx, box.hy);
    const ux = box.hx / half;
    const uy = box.hy / half;
    const at = (along: number, across: number) => boxDistance(box, box.x + along * ux - across * uy, box.y + along * uy + across * ux);
    expect(at(0, 0)).toBeCloseTo(-box.w);
    expect(at(half, 0)).toBeCloseTo(0);
    expect(at(-half, 0)).toBeCloseTo(0);
    expect(at(0, box.w)).toBeCloseTo(0);
    expect(at(0, -box.w)).toBeCloseTo(0);
    expect(at(half + 2, 0)).toBeCloseTo(2);
    expect(at(0, -(box.w + 2))).toBeCloseTo(2);
    expect(at(half + 3, box.w + 4)).toBeCloseTo(Math.hypot(3, 4));
    expect(at(half - 0.25, 0)).toBeCloseTo(-0.25);
    // Turned the other way round it is the same box.
    expect(boxDistance({ ...box, hx: -box.hx, hy: -box.hy }, 7, 7)).toBeCloseTo(boxDistance(box, 7, 7));
    // A shape of the contract that is a box is measured the same way.
    const shape: AnyShape = { kind: 'box', ...box };
    expect(shapeDistance(shape, 7, 7)).toBe(boxDistance(box, 7, 7));
    // A box of no length is read as its middle.
    expect(boxDistance({ ...box, hx: 0, hy: 0 }, box.x + 3, box.y + 4)).toBeCloseTo(Math.hypot(3, 4));
  }, LOOP_MS);
});

describe('the hand, the chest and the prompts', () => {
  const card = (kind: HandCard['kind'], item: string | null, rank: number, isNew: boolean): HandCard => ({ kind, item, rank, isNew, held: false, guaranteed: false });
  const hand = (cards: HandCard[], inputFrom = 0): HandOverlay => ({ kind: 'hand', handNo: 1, level: 2, cost: 0, cards, inputFrom, banishAsk: null, op: 0 });
  const withStarter = (): State => {
    const state = fresh();
    state.build.weapons.push({ item: starter, rank: 1 } as State['build']['weapons'][number]);
    return state;
  };

  it('scores as the model does: a new weapon first while few are carried, then ranks, a recipe relic before another', () => {
    const state = withStarter();
    const mind = mindOf();
    const recipe = recipes[starter]!;
    const other = Object.values(recipes).find((r) => r !== recipe)!;
    expect(scoreCard(card('weapon', otherWeapon, 1, true), state, mind)).toBe(score.newWeaponEarly);
    expect(scoreCard(card('weapon', starter, 2, false), state, mind)).toBe(score.weaponRankBase + 1);
    expect(scoreCard(card('relic', recipe, 1, true), state, mind)).toBe(score.newRelicRecipe);
    expect(scoreCard(card('relic', other, 1, true), state, mind)).toBe(score.newRelicOther);
    expect(scoreCard(card('heal', null, 0, false), state, mind)).toBe(0);
    state.build.relics.push({ item: recipe, rank: 1 } as State['build']['relics'][number]);
    expect(scoreCard(card('weapon', starter, 2, false), state, mind)).toBe(score.weaponRankBase + 1 + score.weaponRankRecipeBonus);
    expect(scoreCard(card('relic', recipe, 2, false), state, mind)).toBe(score.relicRank);
    while (state.build.weapons.length < score.newWeaponUntil) state.build.weapons.push({ item: `w${state.build.weapons.length}`, rank: 1 } as State['build']['weapons'][number]);
    expect(scoreCard(card('weapon', otherWeapon, 1, true), state, mind)).toBe(score.newWeaponLate);
  }, LOOP_MS);

  it('with the named switch `holds` takes the card of the weapon he holds before every score, then the relic of its recipe; without it, the score\'s card', () => {
    const state = withStarter();
    const recipe = recipes[otherWeapon]!;
    const elseRelic = Object.values(recipes).find((r) => r !== recipe && r !== recipes[starter])!;
    const thirdWeapon = data.tables.catalogue['Armoury and build IDs']!.order[2]!;
    // Before each of his two cards lies one the model scores the same: by the score alone the first of them is taken, never his.
    const cards = [card('weapon', thirdWeapon, 1, true), card('relic', elseRelic, 1, true), card('relic', recipe, 1, true), card('weapon', otherWeapon, 1, true)];
    expect(scoreCard(cards[0]!, state, mindOf())).toBe(scoreCard(cards[3]!, state, mindOf()));
    expect(scoreCard(cards[1]!, state, mindOf())).toBe(scoreCard(cards[2]!, state, mindOf()));
    const plain = mindOf();
    expect(plain.holds).toBeNull();
    const byScore = cards.map((c) => scoreCard(c, state, plain));
    expect(bestCard(hand(cards), state, plain)).toBe(byScore.indexOf(Math.max(...byScore)));
    expect(bestCard(hand(cards), state, plain)).not.toBe(cards.length - 1);
    const holder = makeMind({ data, seed: 1, score, recipes, modelWay: true, lord: false, holds: otherWeapon });
    expect(holder.holds).toBe(otherWeapon);
    // The weapon's own card first, new or a rank of it; then the relic of its recipe; then the score's card.
    expect(bestCard(hand(cards), state, holder)).toBe(cards.length - 1);
    expect(bestCard(hand([cards[0]!, card('weapon', otherWeapon, 3, false), cards[2]!]), state, holder)).toBe(1);
    expect(bestCard(hand(cards.slice(0, 3)), state, holder)).toBe(2);
    expect(bestCard(hand(cards.slice(0, 2)), state, holder)).toBe(bestCard(hand(cards.slice(0, 2)), state, plain));
    // The switch is his mind's alone: the answer to a hand is the same input, at the place he chose.
    state.run.overlay = hand(cards);
    expect(decide(state, holder)).toEqual([{ type: 'pick', position: cards.length - 1 }]);
  }, LOOP_MS);

  it('picks the first card of the highest score, once the hand takes input', () => {
    const state = withStarter();
    const mind = mindOf();
    const cards = [card('relic', Object.values(recipes).find((r) => r !== recipes[starter])!, 1, true), card('weapon', otherWeapon, 1, true), card('weapon', starter, 2, false)];
    state.run.overlay = hand(cards, state.run.gateTick + 3);
    expect(bestCard(state.run.overlay as HandOverlay, state, mind)).toBe(1);
    expect(decide(state, mind)).toEqual([]);
    state.run.gateTick += 3;
    expect(decide(state, mind)).toEqual([{ type: 'pick', position: 1 }]);
  }, LOOP_MS);

  it('takes a ready recipe from a chest, then Collect; rises at the revive prompt; leaves a Pause he finds', () => {
    const state = fresh();
    const mind = mindOf();
    state.run.overlay = { kind: 'chest', chestId: 1, stage: 'choice', count: 1, choices: ['evolved_a', 'evolved_b'], places: [], redraws: 0, inputFrom: 0 };
    expect(decide(state, mind)).toEqual([{ type: 'prompt', prompt: 'chestChoice', choice: 'evolved_a' }]);
    state.run.overlay = { ...state.run.overlay, stage: 'summary', choices: [] };
    expect(decide(state, mind)).toEqual([{ type: 'prompt', prompt: 'chestCollect' }]);
  }, LOOP_MS);

  it('never asks for Pause, whatever he sees', () => {
    const state = fresh();
    const mind = mindOf(3, false);
    for (let i = 0; i < 200; i++) {
      const a = (i * 2 * Math.PI) / 7;
      mark(state, { kind: 'circle', x: Math.cos(a), y: Math.sin(a), r: 1 });
      state.clock.tick++;
      state.run.gateTick++;
      for (const input of decide(state, mind)) expect(input.type).not.toBe('pause');
    }
  }, LOOP_MS);
});

describe('the skill (ruling O10)', () => {
  it('draws once for each attack met, on his own stream, at the share of the kind', () => {
    const state = fresh();
    const mind = mindOf(7, false);
    const before = hashState(state);
    const n = 2000;
    for (let i = 0; i < n; i++) {
      state.hazards.length = 0;
      mark(state, { kind: 'circle', x: 0, y: 0, r: 1 });
      see(state, mind);
      see(state, mind);
    }
    expect(mind.tally.tell.met).toBe(n);
    // The share he reacted to lies where the setting can lie at this count (a 95% interval about the reading).
    const interval = rateInterval(mind.tally.tell.reacted, n)!;
    const share = data.number('dodge_tell');
    expect(interval.lo - (interval.hi - interval.lo)).toBeLessThan(share);
    expect(interval.hi + (interval.hi - interval.lo)).toBeGreaterThan(share);
    // No stream of the rules moved: only the list of hazards differs.
    state.hazards.length = 0;
    state.nextId = JSON.parse(JSON.stringify(makeFixture({}).state.nextId));
    expect(hashState(state)).toBe(before);
    expect(RULE_STREAMS as readonly string[]).not.toContain(SKILL_STREAM);
  }, LOOP_MS);

  it('does not steer by an attack he did not react to, while it lasts', () => {
    const state = fresh();
    let unseen: Mind | null = null;
    for (let seed = 0; seed < 200 && unseen === null; seed++) {
      const mind = mindOf(seed, false);
      state.hazards.length = 0;
      mark(state, { kind: 'circle', x: 0, y: 0, r: 1 });
      if (see(state, mind).shapes.length === 0) unseen = mind;
    }
    expect(unseen).not.toBeNull();
    expect(see(state, unseen!).shapes.length).toBe(0);
    expect(steerOf(state, unseen!)).toEqual({ x: 0, y: 0 });
    expect(unseen!.tally.tell).toEqual({ met: 1, reacted: 0 });
  }, LOOP_MS);

  it('counts a mark of a boss as a boss attack, and draws at the lord share in a lord fight', () => {
    const state = fresh();
    const mind = mindOf(1, true);
    mark(state, { kind: 'circle', x: 0, y: 0, r: 1 }, { owner: 'boss' });
    see(state, mind);
    expect(mind.tally.boss.met).toBe(1);
    expect(mind.tally.tell.met).toBe(0);
    expect(Object.keys(mind.tally)).toEqual([...ATTACK_KINDS]);
    expect(mind.senses.shares).toEqual({ contact: data.number('dodge_contact'), tell: data.number('dodge_tell'), boss: data.number('dodge_boss'), lord: data.number('dodge_lord') });
  }, LOOP_MS);

  it('gives the same inputs for the same seed and state', () => {
    const run = (seed: number) => {
      const state = fresh();
      const mind = mindOf(seed, false);
      const out: unknown[] = [];
      for (let i = 0; i < 300; i++) {
        const a = (i * 2 * Math.PI) / 11;
        if (i % 5 === 0) mark(state, { kind: 'circle', x: Math.cos(a), y: Math.sin(a), r: 1 });
        state.clock.tick++;
        state.run.gateTick++;
        out.push(decide(state, mind));
      }
      return JSON.stringify(out);
    };
    expect(run(5)).toBe(run(5));
    expect(run(5)).not.toBe(run(6));
  }, LOOP_MS);

  it('draws nothing of his own in the rows of the model\'s way', () => {
    const state = fresh();
    const mind = mindOf(9, true);
    for (let i = 0; i < 50; i++) {
      state.hazards.length = 0;
      mark(state, { kind: 'circle', x: 0, y: 0, r: 1 });
      see(state, mind);
    }
    expect(mind.tally.tell).toEqual({ met: 50, reacted: 50 });
    expect(mind.ownDraws).toBe(false);
  }, LOOP_MS);
});
