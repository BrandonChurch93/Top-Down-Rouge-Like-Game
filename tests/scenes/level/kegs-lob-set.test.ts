// THE KEG IN THE AIR AND THE KEG SET ON THE GROUND ON THE SCENE'S LIST (game-plan/ENEMIES-bosses.md l.379,
// Card Bo1: "Also to be drawn: the keg in flight, tumbling"; l.398, Card Bo3: "it drops the ground keg and
// the three kegs from its frame around itself, one each side"; the lead's ruling of Dec 5, 2026, 8:21 AM MT:
// "the lob and the blast are built on kept pieces once the scene hands the items"; the effects' painter's
// words for the two rows, src/scenes/level/kegs.ts).
// PLAINLY, the first part: the state is the dev page's scene, and THE TEST'S HAND lays a ring of the Keg Lob
// and one of the Powder Ring as the Bombardier lays them (src/sim/boss/bombardier.ts: owner boss, the kit
// card's name, a circle, phase tell), moves the boss's body after the throw and steps the clock. The second
// part rides the real loop with every real module through the first fight of the plain Bombardier.
// No number of the game is typed: the names, the radii and the times are the kit cards' and the settings'.
import { afterEach, describe, expect, it } from 'vitest';
import { kitCard, kitCardNumber, settingNumber } from '../../../src/data/index';
import { addHazard, ticksOf } from '../../../src/sim/contract/index';
import type { Hazard, SimEvent, State } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { POSE_ALOFT } from '../../../src/scenes/level/bodies';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { BEAT_STRIKE, KEG_BLAST, KEG_KIND, KEG_LOB, KEG_SET, isKegShadow } from '../../../src/scenes/level/kegs';
import { FLAG } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { ANY, register, unregister } from '../../../src/world/index';
import { fightOf } from '../../sim/boss/role-helpers';
import { BED_SEEDS, EveryTickRider, data, start } from '../../sim/integration/bed';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** A test of a hand-laid state: its own limit. */
const TEST_MS = 60_000;
/** This file's own time limit for the ride of the real loop through a boss's fight. */
const RIDE_MS = 240_000;
/** The shares between two ticks the list is read at. No number of the game. */
const ALPHAS = [0, 1 / 2] as const;
/** How near two shares are one (a rounding of the sums, no number of the game). */
const NEAR = 1e-9;

const LOOKS = [KEG_LOB, KEG_SET, KEG_BLAST] as const;
let named = false;
function namePainters(): void {
  for (const look of LOOKS) register(KEG_KIND, look, ANY, () => {});
  named = true;
}
afterEach(() => {
  if (named) for (const look of LOOKS) unregister(KEG_KIND, look, ANY);
  named = false;
});

// A keg in the air is listed once more as its shadow, under the bodies (kegs.ts, KEG_SHADOW_FORM; the lead's
// ruling of Dec 7, 2026, 4:20 PM MT; tests/scenes/level/keg-shadow.test.ts): this file counts the kegs.
const of = (list: readonly DrawItem[], look: string): DrawItem[] => list.filter((o) => o.kind === KEG_KIND && o.look === look && !isKegShadow(o));
/** A body of the list that is laid in the bodies' order by its place: not the struck part of one that winds up, and not one that winds up (it is laid over the pack). */
const standsInOrder = (o: DrawItem): boolean => o.kind === 'enemy' && o.windPart !== true && o.wind === 0;

const LOB = kitCard('Bo1').name;
const RING = kitCard('Bo3').name;
const LOB_RADIUS = kitCardNumber('Bo1', 'Tell', 'radius_L');
const RING_RADIUS = kitCardNumber('Bo3', 'Tell', 'radius_L');
const LOB_TELL = ticksOf(settingNumber('bombardier.lob.tell_s'));
const RING_TELL = ticksOf(settingNumber('bombardier.ring.tell_s'));
const STRIKE = Math.max(1, ticksOf(kitCardNumber('Bo1', 'Strike', 'time_s')));

/** A ring as the Bombardier's lock lays one (bombardier.ts): the test's hand. */
function ringOf(state: State, attack: string, x: number, y: number, r: number, liveAt: number): Hazard {
  return addHazard(state, { ownerId: state.boss!.enemyId, owner: 'boss', attack, class: 'Heavy', phase: 'tell', shape: { kind: 'circle', x, y, r }, liveAt, endAt: liveAt + STRIKE, once: true, raw: 0, own: {} });
}
/** The strike of a ring as the rules say it (events.ts, attackBeat). */
function strikeOf(state: State, h: Hazard): SimEvent {
  const c = h.shape as { x: number; y: number };
  const body = state.enemies.find((e) => e.id === h.ownerId)!;
  return { type: 'attackBeat', tick: state.clock.tick, id: h.ownerId, hazard: h.id, body: body.body, attack: h.attack, class: 'Heavy', beat: BEAT_STRIKE, pos: { x: c.x, y: c.y } };
}

describe('the keg in the air over a ring of the Keg Lob, the keg set on a ring of the Powder Ring', () => {
  it('a hand-laid lob: one keg in the air from the throw to the strike, from where his body stood at the throw, over every body; then its blast and no keg', () => {
    namePainters();
    const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
    const state = dev.state;
    const model = new SceneModel();
    model.tick(state, dev.events);
    const boss = state.enemies.find((e) => e.id === state.boss!.enemyId)!;
    const step = (events: SimEvent[] = []): void => { state.clock.tick++; model.tick(state, events); };
    step();
    const began = state.clock.tick;
    const stood = { x: boss.pos.x, y: boss.pos.y };
    const spot = { x: state.rider.pos.x, y: state.rider.pos.y };
    const ring = ringOf(state, LOB, spot.x, spot.y, LOB_RADIUS, began + LOB_TELL);
    model.tick(state, []);
    let tBefore = -1;
    let ticks = 0;
    while (state.clock.tick < ring.liveAt) {
      const tick = state.clock.tick;
      for (const alpha of ALPHAS) {
        const list = copy(model.list(state, alpha));
        const k = of(list, KEG_LOB);
        expect(k.length, `tick ${tick}, alpha ${alpha}: one keg in the air`).toBe(1);
        const it = k[0]!;
        expect([it.id, it.x, it.y, it.size], `tick ${tick}`).toEqual([ring.id, spot.x, spot.y, LOB_RADIUS]);
        // From where he stood at the throw, wherever he has gone since.
        expect([it.x2, it.y2], `tick ${tick}: where his body stood at the throw`).toEqual([stood.x, stood.y]);
        expect(Math.abs(it.t - (tick + alpha - began) / (ring.liveAt - began)), `tick ${tick}, alpha ${alpha}: the share of the tell spent`).toBeLessThan(NEAR);
        expect(it.t).toBeGreaterThan(tBefore);
        tBefore = it.t;
        // In the air: over every body and over the knight, and over the numbers: the keg is a foe's missile
        // (the lead's ruling of Dec 12, 2026, 10:37 PM MT, scene231; shot-over-shapes.test.ts).
        const at = list.indexOf(it);
        list.forEach((o, n) => {
          if (o.kind === 'enemy' || o.kind === 'rider') expect(n, `tick ${tick}: the ${o.kind} ${o.id} lies under the keg`).toBeLessThan(at);
          if (o.kind === 'number') expect(n, `tick ${tick}: a number lies under the keg`).toBeLessThan(at);
        });
        expect(of(list, KEG_BLAST).length + of(list, KEG_SET).length).toBe(0);
      }
      // He walks on after the throw: the keg's flight does not follow him.
      boss.prev = { x: boss.pos.x, y: boss.pos.y };
      boss.pos = { x: boss.pos.x + boss.radius, y: boss.pos.y };
      step();
      ticks++;
    }
    expect(ticks, 'ticks it flew').toBe(LOB_TELL);
    expect(boss.pos.x).not.toBe(stood.x);
    ring.phase = 'live';
    model.tick(state, [strikeOf(state, ring)]);
    const list = copy(model.list(state, 0));
    expect(of(list, KEG_LOB), 'landed: no keg in the air').toEqual([]);
    expect(of(list, KEG_BLAST).map((o) => o.id), 'its blast').toEqual([ring.id]);
  }, TEST_MS);

  it('a hand-laid Powder Ring: a keg stands on each ring\'s middle from the tell\'s first tick to the strike, in the bodies\' order by its foot, under the knight; with Reduce Motion each says the bit', () => {
    namePainters();
    const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
    const state = dev.state;
    const model = new SceneModel();
    model.tick(state, dev.events);
    const step = (events: SimEvent[] = []): void => { state.clock.tick++; model.tick(state, events); };
    step();
    const began = state.clock.tick;
    const spot = { x: state.rider.pos.x, y: state.rider.pos.y };
    // Two of the four: one on the knight's own height, one a ring's radius lower.
    const rings = [ringOf(state, RING, spot.x, spot.y, RING_RADIUS, began + RING_TELL), ringOf(state, RING, spot.x + RING_RADIUS, spot.y + RING_RADIUS, RING_RADIUS, began + RING_TELL)];
    model.tick(state, []);
    const seen = { above: 0, below: 0, ticks: 0 };
    /** The bodies with an act of tell or strike at this tick, or aloft: laid last of the bodies, over the pack. */
    const acting = (): Set<number> => new Set(state.enemies.filter((e) => e.pose === POSE_ALOFT || (e.act !== undefined && (e.act.state === 'tell' || e.act.state === 'strike'))).map((e) => e.id));
    while (state.clock.tick < rings[0]!.liveAt) {
      const tick = state.clock.tick;
      for (const alpha of ALPHAS) {
        const list = copy(model.list(state, alpha));
        const k = of(list, KEG_SET);
        expect(k.map((o) => o.id), `tick ${tick}, alpha ${alpha}: a keg on each ring, the higher first`).toEqual(rings.map((h) => h.id));
        k.forEach((it, n) => {
          const c = rings[n]!.shape as { x: number; y: number };
          expect([it.x, it.y]).toEqual([c.x, c.y]);
          expect(it.flags & FLAG.reduceMotion).toBe(0);
          const at = list.indexOf(it);
          list.forEach((o, m) => {
            // A body in its tell or its strike is laid over the pack and over the kegs wherever it stands (model.ts, winds): not of this order.
            if (!standsInOrder(o) || acting().has(o.id)) return;
            if (m < at) { expect(o.y, `tick ${tick}: the body ${o.id} is laid under the keg`).toBeLessThan(it.y); seen.above++; }
            else { expect(o.y, `tick ${tick}: the body ${o.id} is laid over the keg`).toBeGreaterThanOrEqual(it.y); seen.below++; }
          });
          expect(list.findIndex((o) => o.kind === 'rider'), `tick ${tick}`).toBeGreaterThan(at);
        });
        expect(of(list, KEG_LOB).length + of(list, KEG_BLAST).length).toBe(0);
      }
      seen.ticks++;
      step();
    }
    expect(seen.ticks, 'ticks they stood').toBe(RING_TELL);
    expect(seen.above, 'bodies stood higher up than a keg').toBeGreaterThan(0);
    expect(seen.below, 'bodies stood lower than a keg').toBeGreaterThan(0);
    // The player's word on motion, on a burst as on every burst (reduce-motion.test.ts).
    state.clock.tick--;
    model.setReduceMotion(true);
    expect(of(copy(model.list(state, 0)), KEG_SET).map((o) => o.flags & FLAG.reduceMotion)).toEqual(rings.map(() => FLAG.reduceMotion));
    model.setReduceMotion(false);
    state.clock.tick++;
    // The strike: all burst together, no keg stands.
    for (const h of rings) h.phase = 'live';
    model.tick(state, rings.map((h) => strikeOf(state, h)));
    const list = copy(model.list(state, 0));
    expect(of(list, KEG_SET), 'burst: no keg stands').toEqual([]);
    expect(of(list, KEG_BLAST).map((o) => o.id).sort()).toEqual(rings.map((h) => h.id).sort());
  }, TEST_MS);

  it('with no painter of a look, nothing of that look is listed', () => {
    const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
    const state = dev.state;
    const model = new SceneModel();
    model.tick(state, dev.events);
    state.clock.tick++;
    model.tick(state, []);
    const spot = { x: state.rider.pos.x, y: state.rider.pos.y };
    ringOf(state, LOB, spot.x, spot.y, LOB_RADIUS, state.clock.tick + LOB_TELL);
    ringOf(state, RING, spot.x, spot.y, RING_RADIUS, state.clock.tick + RING_TELL);
    model.tick(state, []);
    const none = copy(model.list(state, 0));
    expect(of(none, KEG_LOB).length + of(none, KEG_SET).length, 'no painter, no keg').toBe(0);
    namePainters();
    const list = copy(model.list(state, 0));
    expect([of(list, KEG_LOB).length, of(list, KEG_SET).length], 'the same picture with its painters').toEqual([1, 1]);
  }, TEST_MS);

  it('ridden on real modules, the plain Bombardier: every told ring of the Keg Lob has its keg in the air, every told ring of the Powder Ring its keg on the ground, on every tick, and none other', () => {
    namePainters();
    const where = fightOf('Bombardier', false);
    const row = data.level(where.level);
    const seed = BED_SEEDS[0];
    const sim = createSim({ ...start, level: where.level, firstRun: false }, seed, 'computer', buildModules());
    const state: State = sim.state;
    state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < where.fight);
    state.clock.wave = ticksOf(row.fights[where.fight]!.atS) - 1;
    const rider = new EveryTickRider(seed);
    const model = new SceneModel();
    const cap = 2 * ticksOf(row.lengthS);
    const seen = { lobs: new Set<number>(), sets: new Set<number>(), lobTicks: 0, setTicks: 0, far: 0 };
    /** Where the boss stood on the tick each ring was first seen. */
    const from = new Map<number, { x: number; y: number }>();
    let steps = 0;
    let last = -1;
    let fought = false;
    while (state.run.end === null && steps < cap) {
      state.rider.hp = state.rider.maxHp;
      const events = sim.step(rider.inputs(state)).events;
      steps += 1;
      model.tick(state, events);
      if (state.boss === null) {
        if (fought) break;
        continue;
      }
      fought = true;
      if (state.clock.tick === last) continue;
      last = state.clock.tick;
      const what = `${where.level} Bombardier, tick ${state.clock.tick}`;
      const boss = state.enemies.find((e) => e.id === state.boss!.enemyId);
      const told = state.hazards.filter((h) => h.owner === 'boss' && h.shape.kind === 'circle' && h.phase === 'tell');
      for (const h of told) if (!from.has(h.id) && boss) from.set(h.id, { x: boss.pos.x, y: boss.pos.y });
      const lobs = told.filter((h) => h.attack === LOB);
      const sets = told.filter((h) => h.attack === RING);
      const list = copy(model.list(state, 0));
      const air = of(list, KEG_LOB);
      expect(air.map((o) => o.id).sort(), `${what}: the kegs in the air`).toEqual(lobs.map((h) => h.id).sort());
      for (const o of air) {
        const h = lobs.find((r) => r.id === o.id)!;
        const c = h.shape as { x: number; y: number; r: number };
        expect([o.x, o.y, o.size]).toEqual([c.x, c.y, c.r]);
        const f = from.get(h.id);
        if (f) expect([o.x2, o.y2], `${what}: the keg ${h.id} flies from where he stood at its throw`).toEqual([f.x, f.y]);
        if (o.x2 !== o.x || o.y2 !== o.y) seen.far++;
        seen.lobs.add(o.id);
      }
      // Only the kegs in the window are listed among the bodies: each listed one is a told ring's, on its middle.
      const ground = of(list, KEG_SET);
      for (const o of ground) {
        const h = sets.find((r) => r.id === o.id);
        expect(h, `${what}: the keg ${o.id} stands on a told ring of the Powder Ring`).toBeDefined();
        const c = h!.shape as { x: number; y: number };
        expect([o.x, o.y]).toEqual([c.x, c.y]);
        seen.sets.add(o.id);
      }
      expect(new Set(ground.map((o) => o.id)).size, `${what}: one keg a ring`).toBe(ground.length);
      seen.lobTicks += air.length;
      seen.setTicks += ground.length;
    }
    console.log(`kegs-lob-set: ${where.level}, seed ${seed}: ${steps} steps; kegs in the air ${seen.lobs.size} (item ticks ${seen.lobTicks}, of them flying from another place than their ring ${seen.far}); kegs set on the ground ${seen.sets.size} (item ticks ${seen.setTicks})`);
    expect(fought, 'the fight was met').toBe(true);
    expect(seen.lobs.size, 'the ride saw kegs in the air').toBeGreaterThan(0);
    expect(seen.sets.size, 'the ride saw kegs set on the ground').toBeGreaterThan(0);
    expect(seen.far, 'a keg flew from where he stood').toBeGreaterThan(0);
  }, RIDE_MS);
});
