// The dev page of a level's scene. It makes a fixture state (demo-state.ts), or rides a run of the real rules
// with the dev rider (ride.ts), shows it through the scene on
// the one render path of the build, and gives dev/still.mjs a small interface on `window.sceneDev`.
// It reads no clock: the still script times the draws from outside the page.
import { Container } from 'pixi.js';
import { createStage, finish } from '../../../core/renderer';
import { settingNumber } from '../../../data/index';
import { CAP_ROW_NAMES, buildModules, createSim, firstRideStart, viewOf } from '../../../sim/index';
import type { CapRowName, Sim, State } from '../../../sim/index';
import type { SceneDiagnostic } from '../../../contracts/level-scene';
import { createLevelScene } from '../index';
import type { LevelView } from '../view';
import { capScene, demoScene } from './demo-state';
import { rideUntil } from './ride';

const canvas = document.getElementById('stage') as HTMLCanvasElement;
const width = window.innerWidth;
const height = window.innerHeight;
const stage = await createStage(canvas, width, height);
const top = new Container();
const scene = createLevelScene();
top.addChild(scene.root);
scene.resize(width, height);
let shown: State | null = null;
let run: Sim | null = null;

function capRow(name: string): CapRowName {
  if (!(CAP_ROW_NAMES as readonly string[]).includes(name)) throw new Error(`There is no cap row "${name}": the rows are ${CAP_ROW_NAMES.join(', ')}`);
  return name as CapRowName;
}

/** Make a state and show it to the scene: once at the tick its hazards began, once at its own tick with its events, then `after` ticks more, the late events on the last. */
function load(which: string, row: string, after: number): { enemies: number; hazards: number; tick: number } {
  const dev = which === 'cap' ? capScene(width / height, capRow(row)) : which === 'demo' ? demoScene(width / height, capRow(row)) : null;
  if (!dev) throw new Error(`There is no dev scene "${which}": the scenes are demo, cap`);
  scene.reset();
  const tick = dev.state.clock.tick;
  dev.state.clock.tick = dev.firstTick;
  scene.tick(dev.state, []);
  dev.state.clock.tick = tick;
  scene.tick(dev.state, dev.events);
  for (let i = 1; i <= after; i++) {
    dev.state.clock.tick++;
    const now = dev.state.clock.tick;
    scene.tick(dev.state, i === after ? dev.late.map((e) => ({ ...e, tick: now })) : []);
  }
  shown = dev.state;
  run = null;
  return { enemies: dev.state.enemies.length, hazards: dev.state.hazards.length, tick: dev.state.clock.tick };
}

function need(): State {
  if (!shown) throw new Error('No dev scene is loaded: call sceneDev.load or sceneDev.startRun first');
  return shown;
}

/** Start a run of the real rules (the loop and the modules of the registry) in this window's view, for the dev rider (ride.ts). */
function startRun(row: string, seed: number): { view: { w: number; h: number } } {
  run = createSim({ ...firstRideStart(), view: viewOf(width / height) }, seed, capRow(row), buildModules());
  scene.reset();
  shown = run.state;
  return { view: { w: run.state.view.w, h: run.state.view.h } };
}

/**
 * Ride the run on to a stop: `seconds` of the rules' world clock, or the first boss's ring locked,
 * `seconds` more of the fight, and then the first tick with a hit shape of the boss on the ground. The scene is ticked with every step's events, as the app ticks it.
 */
function rideTo(stop: 'clock' | 'ring' | 'rally' | 'helpers' | 'eventRing' | 'ambush', seconds: number): Record<string, number | string | boolean> {
  if (!run) throw new Error('No run is started: call sceneDev.startRun first');
  const sim = run;
  const hz = settingNumber('sim_step_hz');
  // The most steps a stop may take: the level's whole length twice over, overlays included.
  const most = 2 * hz * firstLevelLengthS();
  let lockedAt = -1;
  let helpersAt = -1;
  const until = (state: State): boolean => {
    if (stop === 'clock') return state.clock.tick >= seconds * hz;
    if (stop === 'eventRing' || stop === 'ambush') {
      // The ground mark of an event of the director (a hazard that deals nothing, own.event its word), in its
      // tell, `seconds` before it ends. The dev page reads the director's word for the event.
      const word = stop === 'eventRing' ? 'ring' : 'ambush';
      const mark = state.hazards.find((h) => h.raw === 0 && h.phase === 'tell' && h.own['event'] === word);
      return mark !== undefined && state.clock.tick >= mark.liveAt - seconds * hz;
    }
    if (stop === 'rally') {
      // The boss's call (the Giant's Warcry Rally): its tell on the ground, `seconds` before it strikes, when
      // the entry marks stand on the ring wall. The dev page reads the boss module's word for its attack.
      const call = state.boss?.own['attack'] === 'warcry' ? state.hazards.find((h) => h.owner === 'boss' && h.phase === 'tell') : undefined;
      return call !== undefined && state.clock.tick >= call.liveAt - seconds * hz;
    }
    if (stop === 'helpers') {
      // The helpers of the call on the field, `seconds` after the first of them entered.
      if (helpersAt < 0 && state.enemies.some((e) => e.form === 'helper' && !e.gone)) helpersAt = state.clock.tick;
      return helpersAt >= 0 && state.clock.tick >= helpersAt + seconds * hz;
    }
    if (lockedAt < 0 && state.boss?.ring?.locked) lockedAt = state.clock.tick;
    if (lockedAt < 0 || state.clock.tick < lockedAt + seconds * hz) return false;
    // The fight is stilled with a hit shape of the boss on the ground, if one comes within RING_WAIT_S more.
    return state.hazards.some((h) => h.owner === 'boss' && h.phase !== 'spent') || state.clock.tick >= lockedAt + (seconds + RING_WAIT_S) * hz;
  };
  const out = rideUntil(sim, hz, most, until, (state, events) => scene.tick(state, events));
  const st = sim.state;
  return {
    end: out.end, steps: out.steps, tick: st.clock.tick, clockS: st.clock.tick / hz, enemies: st.enemies.length, hazards: st.hazards.length,
    warnings: st.hazards.filter((h) => h.raw === 0).length, bossHazards: st.hazards.filter((h) => h.owner === 'boss').length, gems: st.field.gems.length, helpers: st.enemies.filter((e) => e.form === 'helper' && !e.gone).length,
    helperRadius: st.enemies.find((e) => e.form === 'helper' && !e.gone)?.radius ?? 0, helperBody: st.enemies.find((e) => e.form === 'helper' && !e.gone)?.body ?? '', hp: st.rider.hp, boss: st.boss ? st.boss.stage : 'none',
    ringLocked: Boolean(st.boss?.ring?.locked), overlay: st.run.overlay ? st.run.overlay.kind : 'none', runEnd: st.run.end ? st.run.end.route : 'none',
  };
}

/** How long the ring's still waits for a hit shape of the boss, in seconds of the clock: the dev page's own patience. */
const RING_WAIT_S = 30;

function firstLevelLengthS(): number {
  if (!run) return 0;
  return run.data.level(run.state.meta.start.level).lengthS;
}

const sceneDev = {
  width, height,
  load,
  startRun,
  rideTo,
  /** One picture on the canvas. */
  show(alpha: number, diagnostic: SceneDiagnostic): { parts: number; pool: number; dynamicShapes: number } {
    scene.setDiagnostic(diagnostic);
    scene.draw(need(), alpha);
    stage.renderer.render(top);
    finish(stage);
    return (scene as LevelView).counts();
  },
  /** One picture, as a PNG data address: drawn and read in one call, before the browser lets the canvas go. */
  png(alpha: number, diagnostic: SceneDiagnostic): string {
    sceneDev.show(alpha, diagnostic);
    return canvas.toDataURL('image/png');
  },
  /** `n` calls of draw() alone, alpha stepping through a tick: the scene's own work for a picture. */
  drawOnly(n: number): number {
    const state = need();
    for (let i = 0; i < n; i++) scene.draw(state, (i % 8) / 8);
    return n;
  },
  /** `n` pictures drawn and put on the canvas, each waited for. */
  drawAndRender(n: number): number {
    const state = need();
    for (let i = 0; i < n; i++) {
      scene.draw(state, (i % 8) / 8);
      stage.renderer.render(top);
      finish(stage);
    }
    return n;
  },
  /** An empty call, so the still script can take the cost of a call into the page out of its times. */
  nothing(n: number): number {
    return n;
  },
  standIns: () => scene.standIns(),
};

declare global {
  interface Window { sceneDev: typeof sceneDev }
}
window.sceneDev = sceneDev;

// Opened by hand: ?scene=demo|cap&row=computer&diagnostic=standins&after=6
const q = new URLSearchParams(window.location.search);
if (q.has('scene')) {
  load(q.get('scene')!, q.get('row') ?? 'computer', Number(q.get('after') ?? 0));
  sceneDev.show(0.5, q.get('diagnostic') === 'standins' ? 'standins' : 'none');
}
