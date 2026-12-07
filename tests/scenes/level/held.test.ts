// WHETHER THE SCENE STILL HOLDS A PICTURE OF A BODY (src/contracts/level-scene.ts, LevelScene.held; the
// lead's ruling of Dec 5, 2026, 2:53 PM MT, on the sheets' builder's question of 2:33 PM: "the scene answers
// held(look, form) from its own memory (living, dead, blast, going, gate leaver, burst, ghost) ... Your tick
// counts stay STATED until a test holds them: the test of held() is to hold the longest of them (a lord, up
// to 360 ticks from the killing hit). The render of an old stage with no draw before it (UNKNOWN): name it
// in the test or say why it cannot happen.").
//
// THE RIDE: a lord's level on the real loop with every real module, by the recipe of
// tests/sim/boss/lords/ride-suite.ts (its hands, and no other: the wave's clock one tick before the lord's
// mark and the fights before his marked done; levels given through the real cards.gainXp; the knight's
// health filled before each tick), with the bed's rider who keeps far and that suite's circle round the
// lord. A painter that lays nothing is named for every body and every burst, so that the scene lists its
// dead (it lists a dead body only where a painter answers).
// WHAT IS HELD OF IT:
//  (1) SAFETY, at every tick of the ride and at two alphas: every body, burst and health mark the scene
//      lists is of a look and form it says it holds.
//  (2) THE LORD, THE LONGEST: from the tick of the killing hit (the lord's step `dying`) he is held at every
//      tick through `lord_death_s` to the record (`enemyKilled`), and from the record for the scene's own
//      length of a dead boss (bodies.ts, deadBodyListedTicks), or to the run's end where that comes first
//      (the clock stops, the dead body stays behind Results); the two lengths are read, never typed.
//  (3) False before a first tick and after reset().
//  (4) The cross-fade of a cut holds every look for its own ticks and no longer.
//  (5) THE CLOCK RUNNING ON (a lord's record is 72 ticks before his level's end in the ride, so the ride
//      cannot show his dead body's whole length): on a demo state, a body of each form is killed by the
//      record and held for exactly the scene's own length of a dead body of that form, the longest of them
//      the form `boss`; and a burst alone (a body the scene never saw) for the burst's own life.
//
// THE RENDER OF AN OLD STAGE WITH NO DRAW BEFORE IT, named: the contract gives the scene no render of its
// own (LevelScene: tick, draw; the caller renders). A caller that renders the stage again with no draw()
// (a frame the world stood through, a resize) shows the sprites of the LAST draw(), which wear the frames of
// the tick that draw was of: held() of a LATER tick says nothing of them. So the rule the sentence carries
// ("only after the scene's tick() and before its draw() of that tick, never between a draw() and the
// render") is the caller's to keep, and this file cannot hold it: no test of the scene's renders a stage.
// What it holds of it is (1): after a tick() and a draw() of that tick, nothing drawn is of a look let go.
// It stays UNKNOWN whether any caller renders with no draw (src/app/ and src/capture/ are not the scene's).
import { afterEach, describe, expect, it } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { STEER_GRID, ticksOf } from '../../../src/sim/contract/index';
import type { InputBody, SimEvent, State } from '../../../src/sim/contract/index';
import { isLordFight, lordOwn } from '../../../src/sim/boss/lords/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { deadBodyListedTicks } from '../../../src/scenes/level/bodies';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { ENEMY_FORMS, bodyLook, deathBurstTicks } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { LIFE_S } from '../../../src/scenes/level/standin-style';
import { ANY, register, unregister } from '../../../src/world/index';
import { lordLevel } from '../../sim/boss/lords/helpers';
import { AwayRider, BED_SEEDS, data, start } from '../../sim/integration/bed';
import { aspectOf, PHASE_1_WINDOWS } from './run';

/** This file's own time limits, in milliseconds: the ride of the real loop, and a test that rides nothing. */
const RIDE_MS = 240_000;
const TEST_MS = 60_000;

/** The test's own choices, no numbers of the game (as ride-suite.ts): the land, the levels given, how near the rider circles. */
const LAND = 1;
const LEVELS = 30;
const ORBIT_L = 1;
const ORBIT_STEP = 0.5;
/** The alphas a picture is asked at: a tick's start and its middle. */
const ALPHAS = [0, 0.5];
/** The kinds of item whose look and form are a body's. */
const BODY_KINDS: readonly DrawItem['kind'][] = ['enemy', 'burst', 'health'];

const PAINTED: readonly ('enemy' | 'burst')[] = ['enemy', 'burst'];
let painted = false;
function paint(): void {
  for (const kind of PAINTED) register(kind, ANY, ANY, () => {});
  painted = true;
}
afterEach(() => {
  if (painted) for (const kind of PAINTED) unregister(kind, ANY, ANY);
  painted = false;
});

/** ride-suite.ts, circle: round the lord, ORBIT_L from his body's edge, so the short weapons reach. */
function circle(state: State): InputBody[] | null {
  const fight = state.boss;
  const body = fight === null ? undefined : state.enemies.find((e) => e.id === fight.enemyId && !e.gone);
  if (state.run.overlay !== null || fight === null || body === undefined || fight.stage !== 'fight') return null;
  const a = Math.atan2(state.rider.pos.y - body.pos.y, state.rider.pos.x - body.pos.x) + ORBIT_STEP;
  const dx = body.pos.x + Math.cos(a) * (ORBIT_L + body.radius) - state.rider.pos.x;
  const dy = body.pos.y + Math.sin(a) * (ORBIT_L + body.radius) - state.rider.pos.y;
  const d = Math.hypot(dx, dy);
  if (!(d > 0)) return null;
  return [{ type: 'steer', x: Math.round((dx / d) * STEER_GRID) + 0, y: Math.round((dy / d) * STEER_GRID) + 0 }];
}

describe('held(look, form): the scene says from its memory whether it still holds a picture of a body (the lead\'s ruling of Dec 5, 2026, 2:53 PM MT)', () => {
  it('a lord\'s level ridden on real modules to his death: everything listed is held at every tick, and the lord is held from the killing hit through his dying and his dead body\'s length', () => {
    paint();
    const id = lordLevel({ data }, LAND);
    const level = data.level(id);
    const lordAt = level.fights.findIndex((x) => x.row.lord === true);
    expect(lordAt, `${id} has a lord's fight`).toBeGreaterThanOrEqual(0);
    const seed = BED_SEEDS[0];
    const sim = createSim({ ...start, level: id, firstRun: false }, seed, 'computer', buildModules());
    const state: State = sim.state;
    state.fightsDone = level.fights.map((_, i) => i).filter((i) => i < lordAt);
    state.clock.wave = ticksOf(level.fights[lordAt]!.atS) - 1;
    for (let i = 0; i < LEVELS; i += 1) sim.modules.cards.gainXp(state, sim.ctx, sim.modules.cards.xpForNextLevel(state, sim.ctx), 'test');
    const kiter = new AwayRider(seed, 'far');
    const model = new SceneModel();
    // (3) before a first tick nothing is held.
    expect(model.held('', ''), 'before a first tick').toBe(false);

    const dyingTicks = ticksOf(settingNumber('lord_death_s'));
    const deadTicks = deadBodyListedTicks('boss');
    const cap = 2 * ticksOf(level.lengthS);
    let steps = 0;
    let listed = 0;
    let lord: { id: number; look: string; form: string } | null = null;
    let hitAt = -1;
    let killedAt = -1;
    let heldTo = -1;
    let letGoAt = -1;
    let last = -1;
    let endAt = -1;
    const afterEnd = deadTicks + 1;
    let after = 0;
    while (steps < cap && letGoAt < 0 && after < afterEnd) {
      if (state.run.end === null) state.rider.hp = state.rider.maxHp;
      const events: readonly SimEvent[] = sim.step(circle(state) ?? kiter.inputs(state)).events;
      steps += 1;
      model.tick(state, events);
      const now = state.clock.tick;
      if (state.run.end !== null) {
        if (endAt < 0) endAt = now;
        after += 1;
      }
      const fight = state.boss;
      if (lord === null && fight !== null && isLordFight(fight)) {
        const body = state.enemies.find((e) => e.id === fight.enemyId);
        if (body) lord = { id: body.id, look: bodyLook(body.body).id, form: body.form };
      }
      if (lord !== null && hitAt < 0 && fight !== null && isLordFight(fight) && lordOwn(fight).step === 'dying') hitAt = now;
      for (const e of events) if (e.type === 'enemyKilled' && lord !== null && e.id === lord.id) killedAt = now;
      // (1) everything listed is held.
      for (const alpha of ALPHAS) {
        for (const it of model.list(state, alpha)) {
          if (!BODY_KINDS.includes(it.kind)) continue;
          listed += 1;
          if (!model.held(it.look, it.form)) expect.fail(`${id}, tick ${now}, alpha ${alpha}: a ${it.kind} of the look "${it.look}", form "${it.form}" is listed and not held`);
        }
      }
      // (2) the lord, from the killing hit on.
      if (lord !== null && hitAt >= 0 && now !== last) {
        if (model.held(lord.look, lord.form)) heldTo = now;
        else letGoAt = now;
      }
      last = now;
    }
    console.log(`held: ${id}, ${steps} steps, ${listed} bodies' items listed and held; the lord ${lord === null ? 'never seen' : `"${lord.look}" ${lord.form}`}: the killing hit at tick ${hitAt}, the record at ${killedAt}, held to ${heldTo}, let go at ${letGoAt}, the run's end at ${endAt}; lord_death_s ${dyingTicks} ticks, a dead boss ${deadTicks} ticks`);
    expect(lord, 'the ride reached the lord').not.toBeNull();
    expect(hitAt, 'the ride reached the killing hit').toBeGreaterThanOrEqual(0);
    expect(killedAt, 'the ride reached the record').toBeGreaterThanOrEqual(0);
    // The dying is the plan's length, and the lord was held through every tick of it.
    expect(killedAt - hitAt, 'from the killing hit to the record').toBe(dyingTicks);
    if (letGoAt >= 0) {
      // The clock ran on: he is let go at the tick his dead body leaves the list, and not a tick before.
      expect(letGoAt, 'let go when the dead body is spent').toBe(killedAt + deadTicks);
      expect(heldTo).toBe(letGoAt - 1);
      expect(letGoAt - hitAt, 'the longest: from the killing hit').toBe(dyingTicks + deadTicks);
    } else {
      // The run ended inside the dead body's length: the clock stops and he stays held behind Results.
      expect(endAt, 'the run ended').toBeGreaterThanOrEqual(0);
      expect(endAt - killedAt, 'the run ended inside the dead body\'s length').toBeLessThan(deadTicks);
      expect(heldTo, 'held to the last step ridden').toBe(state.clock.tick);
      expect(after, 'ridden on past the dead body\'s length of steps after the end').toBe(afterEnd);
    }
    // (3) after reset() nothing is held.
    model.reset();
    expect(model.held(lord!.look, lord!.form), 'after reset()').toBe(false);
  }, RIDE_MS);

  it('the clock running on: a dead body of each form is held for the scene\'s own length of it and let go at that tick, the form boss the longest; a burst alone for the burst\'s life', () => {
    const lengths: string[] = [];
    let longest = 0;
    for (const form of ENEMY_FORMS) {
      const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
      const state = dev.state;
      const model = new SceneModel();
      // The test's hand: one living body takes the form, and no other body of its look stays in the state.
      const e = state.enemies.find((b) => !b.gone)!;
      const look = bodyLook(e.body).id;
      state.enemies = state.enemies.filter((b) => b === e || bodyLook(b.body).id !== look);
      e.form = form;
      model.tick(state, []);
      expect(model.held(look, form), `${form}: alive`).toBe(true);
      // The record: the body leaves the state's list at the tick of its enemyKilled.
      state.clock.tick++;
      state.enemies = state.enemies.filter((b) => b !== e);
      model.tick(state, [{ type: 'enemyKilled', tick: state.clock.tick, id: e.id, body: e.body, form, weapon: null, credit: true, pos: { ...e.pos } }]);
      const ticks = deadBodyListedTicks(form);
      expect(ticks, form).toBeGreaterThan(ticksOf(LIFE_S.burst));
      // The burst at the death names the look too, and lives the plan's Steel fade (kinds.ts, deathBurstTicks):
      // the look is held to the later end of the two.
      const both = Math.max(ticks, deathBurstTicks());
      let heldFor = 0;
      while (model.held(look, form) && heldFor <= both) {
        heldFor++;
        state.clock.tick++;
        model.tick(state, []);
      }
      expect(heldFor, `${form}: held from the record for the dead body's length, and no shorter than the burst's`).toBe(both);
      lengths.push(`${form} ${ticks}`);
      longest = Math.max(longest, ticks);
    }
    console.log(`held: a dead body is held from its record, in ticks: ${lengths.join(', ')}; a burst alone ${deathBurstTicks()}`);
    // The longest is the form of a lord and a boss, and it is the lord's dying where that is the longer (bodies.ts, the PICK).
    expect(deadBodyListedTicks('boss')).toBe(longest);
    expect(longest).toBeGreaterThanOrEqual(ticksOf(settingNumber('lord_death_s')));

    // A burst alone: the record of a body the scene never saw alive and the state does not hold keeps no dead body.
    const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
    const state = dev.state;
    const e = state.enemies.find((b) => !b.gone)!;
    const look = bodyLook(e.body).id;
    state.enemies = state.enemies.filter((b) => bodyLook(b.body).id !== look);
    const model = new SceneModel();
    model.tick(state, []);
    expect(model.held(look, e.form), 'no body of the look in the state').toBe(false);
    state.clock.tick++;
    model.tick(state, [{ type: 'enemyKilled', tick: state.clock.tick, id: e.id, body: e.body, form: e.form, weapon: null, credit: true, pos: { ...e.pos } }]);
    let heldFor = 0;
    while (model.held(look, e.form) && heldFor <= deathBurstTicks()) {
      heldFor++;
      state.clock.tick++;
      model.tick(state, []);
    }
    expect(heldFor, 'a burst alone: its own life').toBe(deathBurstTicks());
  }, TEST_MS);

  it('the cross-fade of a cut holds every look and form for its own ticks, and no longer', () => {
    const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
    const state = dev.state;
    const base = state.view.base;
    const none = state.view.zoom;
    // A zoom the rules could step to: the most the data lets the camera zoom out (model.test.ts, the cut).
    const end = settingNumber('boss_camera_max_zoom_out');
    const fades = ticksOf(proseNumber('reduce_motion_boss_camera_crossfade_s'));
    expect(fades).toBeGreaterThan(1);
    const model = new SceneModel();
    model.setReduceMotion(true);
    const tick = (zoom: number): void => {
      state.clock.tick++;
      state.view.zoom = zoom;
      state.view.w = base.w * zoom;
      state.view.h = base.h * zoom;
      model.tick(state, []);
    };
    // A look no body of the state wears: held by the fade alone.
    const NOBODY = 'no body of the state wears this look';
    tick(none);
    tick(none);
    expect(model.held(NOBODY, ''), 'no cut: not held').toBe(false);
    // A living body of the state is held with no cut.
    const living = state.enemies.find((e) => !e.gone)!;
    expect(model.held(bodyLook(living.body).id, living.form), 'a living body').toBe(true);
    expect(model.held(bodyLook(living.body).id, NOBODY), 'a form it does not wear').toBe(false);
    tick(end);
    expect(model.cutTick).toBe(state.clock.tick);
    for (let i = 0; i < fades; i++) {
      expect(model.cutFade(state, 0), `tick ${i} of the fade`).toBeGreaterThan(0);
      expect(model.held(NOBODY, ''), `tick ${i} of the fade: every look is held`).toBe(true);
      tick(end);
    }
    expect(model.cutFade(state, 0)).toBe(0);
    expect(model.held(NOBODY, ''), 'the fade has run').toBe(false);
  }, TEST_MS);
});
