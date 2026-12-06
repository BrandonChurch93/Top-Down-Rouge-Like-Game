// THE GREAT BARREL AND THE BLAST OF A KEG ON THE SCENE'S LIST (the lead's row of Dec 5, 2026, 4:11 PM MT, the
// effects' sheet 40, and his word of 4:18 PM MT: "hold it with ONE test, red first if it is red (a keg set off
// early draws its blast on the barrels tick and its ring is gone the same tick)").
// PLAINLY, the first part: the state is the dev page's scene, and THE TEST'S HAND lays the Great Barrel's ring
// and two kegs' rings as the Bombardier lays them (src/sim/boss/bombardier.ts, lock: owner boss, the kit
// card's name, a circle, phase tell), steps the clock, and on the barrel's tick does what the rules do there
// (bombardier.ts, light: the barrel's ring goes live; a keg whose middle lies inside the ring is moved to
// that tick and goes live; each is said as its OWN attackBeat of the beat strike). It is the scene's side of
// the rule that is held here: the rules' side is tests/sim/boss/bombardier.test.ts.
// The second part rides the real loop with every real module through the first fight of the stronger
// Bombardier: the barrel and the bursts as the rules' own hazards and events give them.
// No number of the game is typed: the names, the radius and the times are the kit cards' and the settings'.
import { afterEach, describe, expect, it } from 'vitest';
import { kitCard, kitCardDurationS, kitCardNumber, settingNumber } from '../../../src/data/index';
import { addHazard, ticksOf } from '../../../src/sim/contract/index';
import type { Hazard, SimEvent, State } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { BEAT_STRIKE, GREAT_BARREL, GREAT_BURST, KEG_BLAST, KEG_KIND, burstLifeTicks, greatBarrelStandsFrom } from '../../../src/scenes/level/kegs';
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

const LOOKS = [GREAT_BARREL, GREAT_BURST, KEG_BLAST] as const;
let named = false;
function namePainters(): void {
  for (const look of LOOKS) register(KEG_KIND, look, ANY, () => {});
  named = true;
}
afterEach(() => {
  if (named) for (const look of LOOKS) unregister(KEG_KIND, look, ANY);
  named = false;
});

const of = (list: readonly DrawItem[], look: string): DrawItem[] => list.filter((o) => o.kind === KEG_KIND && o.look === look);
const marksOf = (list: readonly DrawItem[], id: number): DrawItem[] => list.filter((o) => (o.kind === 'hazard' || o.kind === 'warning') && o.id === id);
/** A body of the list that is laid in the bodies' order by its place: not the struck part of one that winds up, and not one that winds up (it is laid over the pack). */
const standsInOrder = (o: DrawItem): boolean => o.kind === 'enemy' && o.windPart !== true && o.wind === 0;

const BARREL = kitCard('Bo4').name;
const LOB = kitCard('Bo1').name;
const RADIUS = kitCardNumber('Bo4', 'Tell', 'radius_L');
const KEG_RADIUS = kitCardNumber('Bo1', 'Tell', 'radius_L');
const TELL = ticksOf(settingNumber('bombardier.barrel.tell_s'));
const STRIKE = Math.max(1, ticksOf(kitCardDurationS('Bo4', 'Strike')));
const KEG_STRIKE = Math.max(1, ticksOf(kitCardNumber('Bo1', 'Strike', 'time_s')));

/** A ring as the Bombardier's lock lays one (bombardier.ts): the test's hand. */
function ringOf(state: State, attack: string, x: number, y: number, r: number, liveAt: number, strike: number): Hazard {
  return addHazard(state, { ownerId: state.boss!.enemyId, owner: 'boss', attack, class: 'Heavy', phase: 'tell', shape: { kind: 'circle', x, y, r }, liveAt, endAt: liveAt + strike, once: true, raw: 0, own: {} });
}
/** The strike of a ring as the rules say it (events.ts, attackBeat). */
function strikeOf(state: State, h: Hazard): SimEvent {
  const c = h.shape as { x: number; y: number };
  const body = state.enemies.find((e) => e.id === h.ownerId)!;
  return { type: 'attackBeat', tick: state.clock.tick, id: h.ownerId, hazard: h.id, body: body.body, attack: h.attack, class: 'Heavy', beat: BEAT_STRIKE, pos: { x: c.x, y: c.y } };
}

describe('the Great Barrel on its spot, its burst, and the blast of each keg (the effects\' sheet 40)', () => {
  it('a hand-laid barrel: it stands from the tick the wind-up ends to the strike, in the bodies\' order by its foot; on the strike its burst, for the burst\'s life; a keg inside its ring bursts on that tick and its told ring is gone; one outside waits and bursts on its own', () => {
    namePainters();
    const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
    const state = dev.state;
    const model = new SceneModel();
    model.tick(state, dev.events);
    expect(state.boss, 'the dev page\'s scene holds a fight').not.toBeNull();
    // The spot: where the knight stands, so that bodies of the scene stand higher up and lower than it.
    const spot = { x: state.rider.pos.x, y: state.rider.pos.y };
    const began = state.clock.tick + 1;
    const step = (events: SimEvent[] = []): void => { state.clock.tick++; model.tick(state, events); };
    step();
    expect(state.clock.tick).toBe(began);
    const barrel = ringOf(state, BARREL, spot.x, spot.y, RADIUS, began + TELL, STRIKE);
    // Two kegs told to burst after the barrel: one whose middle lies inside its ring, one outside.
    const inner = ringOf(state, LOB, spot.x + RADIUS / 2, spot.y, KEG_RADIUS, barrel.liveAt + KEG_STRIKE + 1, KEG_STRIKE);
    const outer = ringOf(state, LOB, spot.x + RADIUS + KEG_RADIUS, spot.y, KEG_RADIUS, barrel.liveAt + KEG_STRIKE + 1, KEG_STRIKE);
    model.tick(state, []);
    const letGo = greatBarrelStandsFrom(began);
    expect(letGo, 'the wind-up ends inside the tell').toBeGreaterThan(began);
    expect(letGo).toBeLessThan(barrel.liveAt);
    expect(letGo - began).toBe(ticksOf(kitCardDurationS('Bo4', 'Wind-up')));
    const seen = { before: 0, standing: 0, above: 0, below: 0 };
    let tBefore = -1;
    for (;;) {
      const tick = state.clock.tick;
      if (tick >= barrel.liveAt) break;
      for (const alpha of ALPHAS) {
        const list = copy(model.list(state, alpha));
        const b = of(list, GREAT_BARREL);
        expect(of(list, GREAT_BURST).length + of(list, KEG_BLAST).length, `tick ${tick}: no burst before a strike`).toBe(0);
        // Each ring is told: the mark's own item, in the tell's form.
        for (const h of [barrel, inner, outer]) expect(marksOf(list, h.id).map((o) => o.form), `tick ${tick}: the ring ${h.id} is told`).toEqual(['tell']);
        if (tick < letGo) {
          expect(b.length, `tick ${tick}, alpha ${alpha}: he holds it still`).toBe(0);
          if (alpha === ALPHAS[0]) seen.before++;
          continue;
        }
        expect(b.length, `tick ${tick}, alpha ${alpha}: one barrel on its spot`).toBe(1);
        const it = b[0]!;
        expect([it.id, it.x, it.y], `tick ${tick}`).toEqual([barrel.id, spot.x, spot.y]);
        expect(Math.abs(it.t - (tick + alpha - began) / (barrel.liveAt - began)), `tick ${tick}, alpha ${alpha}: the share of the tell spent`).toBeLessThan(NEAR);
        expect(it.t).toBeGreaterThan(tBefore);
        tBefore = it.t;
        // In the bodies' order by its foot: every body laid before it stands higher up or as high, every one after it lower or as low.
        const at = list.indexOf(it);
        list.forEach((o, k) => {
          if (!standsInOrder(o)) return;
          if (k < at) { expect(o.y, `tick ${tick}: the body ${o.id} is laid under the barrel`).toBeLessThan(it.y); seen.above++; }
          else { expect(o.y, `tick ${tick}: the body ${o.id} is laid over the barrel`).toBeGreaterThanOrEqual(it.y); seen.below++; }
        });
        // Under the knight, as every body is.
        expect(list.findIndex((o) => o.kind === 'rider'), `tick ${tick}`).toBeGreaterThan(at);
        if (alpha === ALPHAS[0]) seen.standing++;
      }
      step();
    }
    expect(seen.before, 'ticks of the wind-up').toBe(letGo - began);
    expect(seen.standing, 'ticks it stood alone').toBe(barrel.liveAt - letGo);
    expect(seen.above, 'bodies stood higher up than the barrel').toBeGreaterThan(0);
    expect(seen.below, 'bodies stood lower than the barrel').toBeGreaterThan(0);

    // THE BARREL'S TICK, as the rules make it (bombardier.ts, light): the barrel's ring live; the keg inside
    // moved to this tick and live; each said by its own strike. The clock stood on it already: said now.
    const burstAt = state.clock.tick;
    expect(burstAt).toBe(barrel.liveAt);
    const span = inner.endAt - inner.liveAt;
    barrel.phase = 'live';
    inner.liveAt = burstAt;
    inner.endAt = burstAt + span;
    inner.phase = 'live';
    model.tick(state, [strikeOf(state, barrel), strikeOf(state, inner)]);
    const great = burstLifeTicks(GREAT_BURST);
    const blast = burstLifeTicks(KEG_BLAST);
    for (const alpha of ALPHAS) {
      const list = copy(model.list(state, alpha));
      expect(of(list, GREAT_BARREL).length, `the barrel's tick, alpha ${alpha}: the barrel is gone`).toBe(0);
      const g = of(list, GREAT_BURST);
      expect(g.length, `the barrel's tick, alpha ${alpha}: one burst`).toBe(1);
      expect([g[0]!.id, g[0]!.x, g[0]!.y, g[0]!.size]).toEqual([barrel.id, spot.x, spot.y, RADIUS]);
      expect(Math.abs(g[0]!.t - alpha / great), 'the share of the burst\'s life spent').toBeLessThan(NEAR);
      const k = of(list, KEG_BLAST);
      expect(k.length, `the barrel's tick, alpha ${alpha}: the keg inside bursts with it, the one outside does not`).toBe(1);
      const c = inner.shape as { x: number; y: number };
      expect([k[0]!.id, k[0]!.x, k[0]!.y, k[0]!.size]).toEqual([inner.id, c.x, c.y, KEG_RADIUS]);
      expect(Math.abs(k[0]!.t - alpha / blast)).toBeLessThan(NEAR);
      // Its told ring is gone on the same tick: the mark is the strike's from here; the keg outside is told still.
      expect(marksOf(list, inner.id).filter((o) => o.form === 'tell'), 'the told ring of the keg set off').toEqual([]);
      expect(marksOf(list, outer.id).map((o) => o.form)).toEqual(['tell']);
    }
    // The lives: each burst is listed for its own ticks and no longer; the keg outside bursts at its own tick.
    let greatTicks = 1;
    let blastTicks = 1;
    let outerAt = -1;
    const end = burstAt + Math.max(great, blast, outer.endAt - burstAt + blast) + 1;
    while (state.clock.tick < end) {
      const events: SimEvent[] = [];
      state.clock.tick++;
      for (const h of [barrel, inner, outer]) if (h.phase === 'live' && state.clock.tick >= h.endAt) h.phase = 'spent';
      if (outer.phase === 'tell' && state.clock.tick >= outer.liveAt) { outer.phase = 'live'; events.push(strikeOf(state, outer)); outerAt = state.clock.tick; }
      state.hazards = state.hazards.filter((h) => h.phase !== 'spent');
      model.tick(state, events);
      const list = copy(model.list(state, 0));
      if (of(list, GREAT_BURST).length > 0) { greatTicks++; expect(of(list, GREAT_BURST)[0]!.t).toBeLessThan(1); }
      const kegs = of(list, KEG_BLAST);
      if (kegs.some((o) => o.id === inner.id)) blastTicks++;
      expect(kegs.some((o) => o.id === outer.id), `tick ${state.clock.tick}: the keg outside`).toBe(outerAt >= 0 && state.clock.tick < outerAt + blast);
      expect(of(list, GREAT_BARREL).length).toBe(0);
    }
    expect(greatTicks, 'the Great Barrel\'s burst is listed for its life').toBe(great);
    expect(blastTicks, 'a keg\'s blast is listed for its life').toBe(blast);
    expect(outerAt, 'the keg outside burst at the tick it was told').toBe(outer.liveAt);
  }, TEST_MS);

  it('with no painter of a look, nothing of that look is listed (the stand-in has no picture of a keg)', () => {
    const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
    const state = dev.state;
    const model = new SceneModel();
    model.tick(state, dev.events);
    state.clock.tick++;
    const barrel = ringOf(state, BARREL, state.rider.pos.x, state.rider.pos.y, RADIUS, state.clock.tick + TELL, STRIKE);
    model.tick(state, []);
    while (state.clock.tick < barrel.liveAt - 1) { state.clock.tick++; model.tick(state, []); }
    expect(of(copy(model.list(state, 0)), GREAT_BARREL), 'no painter, no barrel').toEqual([]);
    namePainters();
    expect(of(copy(model.list(state, 0)), GREAT_BARREL).length, 'the same picture with its painter').toBe(1);
    state.clock.tick++;
    barrel.phase = 'live';
    model.tick(state, [strikeOf(state, barrel)]);
    expect(of(copy(model.list(state, 0)), GREAT_BURST).length).toBe(1);
    for (const look of LOOKS) unregister(KEG_KIND, look, ANY);
    named = false;
    expect(of(copy(model.list(state, 0)), GREAT_BURST), 'no painter, no burst').toEqual([]);
  }, TEST_MS);

  it('ridden on real modules, the stronger Bombardier: every Great Barrel stands from its let-go to its strike and bursts on it; every keg\'s ring that goes live has its blast on that tick', () => {
    namePainters();
    const where = fightOf('Bombardier', true);
    const row = data.level(where.level);
    const seed = BED_SEEDS[0];
    const sim = createSim({ ...start, level: where.level, firstRun: false }, seed, 'computer', buildModules());
    const state: State = sim.state;
    state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < where.fight);
    state.clock.wave = ticksOf(row.fights[where.fight]!.atS) - 1;
    const rider = new EveryTickRider(seed);
    const model = new SceneModel();
    const kegNames = [kitCard('Bo1').name, kitCard('Bo2').name, kitCard('Bo3').name];
    const cap = 2 * ticksOf(row.lengthS);
    const firstSeen = new Map<number, number>();
    const phaseBefore = new Map<number, string>();
    const seen = { barrels: new Set<number>(), stood: 0, bursts: 0, blasts: 0, early: 0, gone: 0, unseen: 0 };
    /** The rings of the cards as they stood after the step before (copies). */
    const ringsBefore = new Map<number, Hazard>();
    /** The rings whose strike the rules said. */
    const struck = new Set<number>();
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
      const tick = state.clock.tick;
      const what = `${where.level} Bombardier, tick ${tick}`;
      for (const h of state.hazards) if (!firstSeen.has(h.id)) firstSeen.set(h.id, tick);
      const list = copy(model.list(state, 0));
      const barrels = state.hazards.filter((h) => h.owner === 'boss' && h.attack === BARREL && h.shape.kind === 'circle');
      const standing = barrels.filter((h) => h.phase === 'tell' && tick >= greatBarrelStandsFrom(h.tellAt ?? firstSeen.get(h.id)!));
      expect(of(list, GREAT_BARREL).map((o) => o.id).sort(), `${what}: the barrels on their spots`).toEqual(standing.map((h) => h.id).sort());
      for (const h of barrels) seen.barrels.add(h.id);
      seen.stood += standing.length;
      // Every strike the rules say on this tick of a ring of the cards: its burst, born on this tick, with the
      // ring's id, middle and radius (a ring that hit the knight on its first tick is spent already and is
      // still in the state on that tick).
      for (const e of events) {
        if (e.type !== 'attackBeat' || e.beat !== BEAT_STRIKE || e.hazard < 0) continue;
        if (e.attack !== BARREL && !kegNames.includes(e.attack)) continue;
        // The ring as the state holds it; one spent by its first hit is gone from the state on the tick its
        // strike is said: then as it stood after the step before.
        const h = state.hazards.find((o) => o.id === e.hazard) ?? ringsBefore.get(e.hazard);
        if (h === undefined) { seen.unseen++; continue; }
        if (!state.hazards.includes(h)) seen.gone++;
        if (h.shape.kind !== 'circle') continue;
        const c = h.shape;
        const look = e.attack === BARREL ? GREAT_BURST : KEG_BLAST;
        const got = of(list, look).filter((o) => o.id === h.id);
        expect(got.length, `${what}: the burst of the ring ${h.id} (${h.attack})`).toBe(1);
        expect([got[0]!.x, got[0]!.y, got[0]!.size, got[0]!.t]).toEqual([c.x, c.y, c.r, 0]);
        expect(marksOf(list, h.id).filter((o) => o.form === 'tell'), `${what}: its told ring`).toEqual([]);
        if (look === GREAT_BURST) seen.bursts++;
        else {
          seen.blasts++;
          // Set off early: said on the tick a Great Barrel's strike is said, before the tick it was told for.
          if (events.some((o) => o.type === 'attackBeat' && o.beat === BEAT_STRIKE && o.attack === BARREL)) seen.early++;
        }
        struck.add(h.id);
      }
      // And no ring of the cards went live unsaid: the scene hears every strike it must draw.
      for (const h of state.hazards) {
        if (h.owner !== 'boss' || h.shape.kind !== 'circle' || (h.attack !== BARREL && !kegNames.includes(h.attack))) continue;
        if (h.phase !== 'tell') expect(struck.has(h.id), `${what}: the ring ${h.id} (${h.attack}) is ${h.phase} and its strike was said`).toBe(true);
      }
      phaseBefore.clear();
      for (const h of state.hazards) phaseBefore.set(h.id, h.phase);
      ringsBefore.clear();
      for (const h of state.hazards) if (h.owner === 'boss' && h.shape.kind === 'circle' && (h.attack === BARREL || kegNames.includes(h.attack))) ringsBefore.set(h.id, { ...h, shape: { ...h.shape } });
    }
    console.log(`great-barrel: ${where.level}, seed ${seed}: ${steps} steps; Great Barrels ${seen.barrels.size}, ticks one stood alone ${seen.stood}, their bursts ${seen.bursts}; kegs' blasts ${seen.blasts}, of them on a barrel's own tick ${seen.early}; strikes said of a ring gone from the state on that tick ${seen.gone}, of a ring never seen ${seen.unseen}`);
    expect(seen.barrels.size, 'the ride saw a Great Barrel').toBeGreaterThan(0);
    expect(seen.stood, 'the ride saw it stand alone').toBeGreaterThan(0);
    expect(seen.bursts, 'the ride saw it burst').toBeGreaterThan(0);
    expect(seen.blasts, 'the ride saw kegs burst').toBeGreaterThan(0);
    expect(seen.unseen, 'every strike said was of a ring the state had held').toBe(0);
  }, RIDE_MS);
});
