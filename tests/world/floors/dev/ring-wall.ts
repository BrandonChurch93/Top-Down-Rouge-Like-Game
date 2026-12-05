// The dev page of THE RING'S WALL AND ITS GATES, a working look for one sheet (the lead's order of Dec 5, 2026,
// 3:44 AM MT: "ONE SHEET FIRST, nothing built into the game ... at the game's size on the palest and the
// darkest floor of land 1, a boss, the knight and a Runner at the gate to scale"; O1225).
//
// The scene of the build (createLevelScene) on the one render path of the build, shown a run of the real rules
// started at a level of the first land and ridden by inputs alone; the fight, its ring, its lock, its camera and
// its bodies are the rules' own. The run is started with the rules' own test switch `keptAlive` (RunStart,
// src/sim/contract/types.ts: "the knight's health never falls under 1"), so that the ride reaches a boss's
// minute; the page says so and the sheet says so.
//
// THE WALL IS THE PAGE'S: the working painter of ring-look.ts is called after the marks' own painter of the
// row `arena`, where the ring is locked (the item's flag) and the fight is not dead, from a pack of its own
// under out/. A ring's gates are in no item of the scene today, so the page hands the painter the gates of
// the state it shows (BossFight.ring.gates): a stand-in for the line asked of the scene.
//
// STAND-INS OF THIS PAGE, each read back from the DRAWN picture by the sheet's script and never from the copy:
//   `gate()`   the scene is shown a COPY of the state in which the ring's gates stand as asked and the fight's
//              own body stands at a place asked (the Runner in the gate); the rules' state is not touched.
//   the Runner's picture: the land's pack holds none, so a painter of this page lays the cut of the approved
//              sheet EN5 at the plan's drawn length of a Boss (game-plan/BALANCE-feel.md, the table of drawn
//              lengths, read by its name).
//   `map()`    the floor alone in a view of the whole ground, for the script that finds its palest and darkest
//              place.
// The page reads no clock. No part of the built site.
import { Container } from 'pixi.js';
import { createStage, finish } from '../../../../src/core/renderer';
import { levels, planTable, proseNumber, settingNumber } from '../../../../src/data/index';
import { CAP_ROW_NAMES, STEER_GRID, buildModules, createSim, firstRideStart, viewOf } from '../../../../src/sim/index';
import type { CapRowName, InputBody, Sim, State } from '../../../../src/sim/index';
import type { Bounds } from '../../../../src/sim/contract/types';
import { createLevelScene } from '../../../../src/scenes/level/index';
import type { LevelView } from '../../../../src/scenes/level/view';
import { levelId } from '../../../../src/sim/contract/data';
import { ANY, FLAG, enter, frameInfo, install, lay, lookFor, register } from '../../../../src/world/index';
import type { WorldDoor } from '../../../../src/world/index';
import { hudTopShareOf } from '../../../../src/ui/hud-top';
import { referenceWindow, textScales } from '../../../../src/ui/window-rule';
import { RING_WALL_KIND, paintRingWall } from '../../../../src/world/floors/ring-wall';
import type { WorldItem, WorldSink } from '../../../../src/contracts/world';
import { RING_WALL, ringWall } from './ring-look';
import type { RingGates, RingLook } from './ring-look';

const PER_CENT = 100;
/** The pack of the working pictures (assets-src/walls-la1/ring.py, part.json). */
const RING_PACK = 'ringdev';

const canvas = document.getElementById('stage') as HTMLCanvasElement;
const width = window.innerWidth;
const height = window.innerHeight;
const stage = await createStage(canvas, width, height);
const top = new Container();
const scene = createLevelScene();
top.addChild(scene.root);
scene.resize(width, height);
let run: Sim | null = null;
let door: WorldDoor | null = null;
let shown: State | null = null;
/** The page's switch of the working wall, and what the painter was handed and laid at the last picture. */
const wall = { on: true, laid: 0, rings: 0, gates: 'none' as RingGates, look: { banners: 'grey', picket: 'neat' } as RingLook, built: null as null | { form: string | null; t: number | null } };

function need(): Sim {
  if (!run) throw new Error('No run is started: call ringDev.startRun first');
  return run;
}
function now(): State {
  return shown ?? need().state;
}

/** Every overlay answered with its first choice, as the sheets' level page answers it (src/world/sheets/dev/level.ts). */
function overlayInputs(state: State): InputBody[] | null {
  const overlay = state.run.overlay;
  if (overlay === null) return null;
  if (state.run.gateTick < overlay.inputFrom) return [];
  if (overlay.kind === 'revive') return [{ type: 'prompt', prompt: 'revive', rise: true }];
  if (overlay.kind === 'chest') {
    if (overlay.stage === 'reveal') return [{ type: 'skip' }];
    if (overlay.stage === 'choice') return [{ type: 'prompt', prompt: 'chestChoice', choice: overlay.choices[0] ?? null }];
    return [{ type: 'prompt', prompt: 'chestCollect' }];
  }
  if (overlay.banishAsk !== null) return [{ type: 'cancel' }];
  if (overlay.cards.length === 0) return [{ type: 'skip' }];
  return [{ type: 'pick', position: 0 }];
}

/** The top HUD strip as the app sends it to the rules (src/app/core.ts, viewNow), a share of this window's height at the first Text size. */
function strip(): number {
  return hudTopShareOf(referenceWindow('the dev page', { width, height }), textScales()[0]! * PER_CENT);
}

/** A Boss's drawn length by the plan (game-plan/BALANCE-feel.md, the table of drawn lengths). */
function bossDrawnL(): number {
  for (const table of planTable('BALANCE-feel').tables) {
    const drawn = table.header.indexOf('Drawn length (L)');
    const row = table.rows.find((r) => r[0] === 'Boss');
    if (drawn >= 0 && row) return Number(row[drawn]);
  }
  throw new Error('the plan\'s table of drawn lengths holds no Boss');
}

/** The gates the working wall is drawn with for a state: none for a ring without, else which of the two stands open. */
function gatesOf(state: State): RingGates {
  const gates = state.boss?.ring?.gates;
  if (!gates || gates.length === 0) return 'none';
  const open = gates.find((g) => g.open);
  if (!open) return 'barred';
  return Math.sin(open.dir) < 0 ? 'top' : 'bottom';
}

function fightNow(): { stage: string; card: string; enemyId: number; locked: boolean; ring: { x: number; y: number; r: number } | null; shownAt: { x: number; y: number } | null; gates: { dir: number; open: boolean }[]; warningUntil: number; boss: { x: number; y: number; body: string; radius: number } | null } | null {
  const st = need().state;
  const f = st.boss;
  if (!f) return null;
  const e = st.enemies.find((x) => x.id === f.enemyId);
  return {
    stage: f.stage, card: f.card, enemyId: f.enemyId, locked: f.ring?.locked ?? false, ring: f.ring ? { x: f.ring.x, y: f.ring.y, r: f.ring.r } : null,
    shownAt: f.ringShown ? { x: f.ringShown.x, y: f.ringShown.y } : null, gates: (f.ring?.gates ?? []).map((g) => ({ ...g })), warningUntil: f.warningUntil,
    boss: e ? { x: e.pos.x, y: e.pos.y, body: String(e.body), radius: e.radius } : null,
  };
}

function report(end: string): { end: string; clockS: number; tick: number; x: number; y: number; hp: number; enemies: number; view: { x: number; y: number; w: number; h: number; zoom: number }; fight: ReturnType<typeof fightNow> } {
  const st = need().state;
  const v = st.view;
  return { end, clockS: st.clock.tick / settingNumber('sim_step_hz'), tick: st.clock.tick, x: st.rider.pos.x, y: st.rider.pos.y, hp: st.rider.hp, enemies: st.enemies.length, view: { x: v.x, y: v.y, w: v.w, h: v.h, zoom: v.zoom }, fight: fightNow() };
}

const ringDev = {
  width, height,
  /** Start a run of the real rules at the level `number` of the first land, in this window's view, the knight kept alive (the rules' test switch). */
  startRun(row: string, seed: number, number: number): { level: string; view: { w: number; h: number }; bounds: Bounds | null; keptAlive: boolean } {
    if (!(CAP_ROW_NAMES as readonly string[]).includes(row)) throw new Error(`There is no cap row "${row}": the rows are ${CAP_ROW_NAMES.join(', ')}`);
    const level = levelId({ land: levels[0]!.number, level: number });
    run = createSim({ ...firstRideStart(), level, view: viewOf(width / height, undefined, strip()), keptAlive: true }, seed, row as CapRowName, buildModules());
    shown = null;
    scene.reset();
    const b = run.state.field.bounds;
    return { level, view: { w: run.state.view.w, h: run.state.view.h }, bounds: b ? { ...b } : null, keptAlive: run.state.meta.start.keptAlive === true };
  },
  /**
   * Ride toward `goal` until the knight is `nearL` from it, the rules' clock stands at `untilS`, or (`fight`
   * named) the fight stands at that stage with its ring locked. The lengths and seconds are the rider's way.
   */
  rideTo(goal: { x: number; y: number }, nearL: number, untilS: number, fight = ''): ReturnType<typeof report> {
    const sim = need();
    const hz = settingNumber('sim_step_hz');
    let end = 'stepCap';
    for (let steps = 0; steps < 4 * untilS * hz; steps++) {
      if (sim.state.run.end !== null) { end = 'runOver'; break; }
      const p = sim.state.rider.pos;
      const left = Math.hypot(goal.x - p.x, goal.y - p.y);
      if (fight === '' && left <= nearL) { end = 'reached'; break; }
      if (fight !== '' && sim.state.boss?.stage === fight && sim.state.boss.ring?.locked) { end = 'fight'; break; }
      if (sim.state.clock.tick >= untilS * hz) { end = 'clock'; break; }
      const answer = overlayInputs(sim.state);
      // `+ 0` so that no minus zero goes into an input.
      const steer: InputBody[] = left <= nearL ? [{ type: 'steer', x: 0, y: 0 }] : [{ type: 'steer', x: Math.round(((goal.x - p.x) / left) * STEER_GRID) + 0, y: Math.round(((goal.y - p.y) / left) * STEER_GRID) + 0 }];
      const made = sim.step(answer ?? steer);
      scene.tick(sim.state, made.events);
    }
    shown = null;
    return report(end);
  },
  /** `n` ticks of the rules more, the knight steered toward `goal` (none: standing). */
  ticks(n: number, goal: { x: number; y: number } | null = null, nearL = 0): ReturnType<typeof report> {
    const sim = need();
    for (let i = 0; i < n && sim.state.run.end === null; i++) {
      const p = sim.state.rider.pos;
      const left = goal ? Math.hypot(goal.x - p.x, goal.y - p.y) : 0;
      const steer: InputBody[] = goal && left > nearL ? [{ type: 'steer', x: Math.round(((goal.x - p.x) / left) * STEER_GRID) + 0, y: Math.round(((goal.y - p.y) / left) * STEER_GRID) + 0 }] : [{ type: 'steer', x: 0, y: 0 }];
      const made = sim.step(overlayInputs(sim.state) ?? steer);
      scene.tick(sim.state, made.events);
    }
    shown = null;
    return report('ticks');
  },
  fightNow,
  /** The bodies of the rules at this tick. Read only. */
  bodiesNow(): { id: number; x: number; y: number; body: string; form: string; radius: number }[] {
    return need().state.enemies.filter((e) => !e.gone).map((e) => ({ id: e.id, x: e.pos.x, y: e.pos.y, body: String(e.body), form: e.form, radius: e.radius }));
  },
  /** The app's way in, whole, and the page's own pack and painters about it (see the head of the file). */
  async world(base: string, ringBase: string, runnerBody: string): Promise<{ level: string; ready: boolean; stood: boolean; ring: boolean; faults: string[]; arena: boolean; stake: boolean; runnerL: number }> {
    const level = levelId(need().state.meta.level);
    door = install(base);
    const ready = await door.ready;
    const stood = await door.enter(level);
    const ring = await enter(RING_PACK, ringBase);
    const marks = lookFor('arena', '', '');
    const bandL = proseNumber('boss_arena_band_L');
    if (marks !== null) register('arena', ANY, ANY, (item, sink) => {
      marks(item, sink);
      wall.rings++;
      if (!wall.on) return;
      if (wall.built !== null) {
        // THE BUILD'S OWN PAINTER (src/world/floors/ring-wall.ts) behind the seam: the scene lists no item of
        // the wall yet (its round T48), so the page hands the painter A COPY OF THE ARENA'S ITEM under the
        // wall's own kind, with the gates of the state shown; where `built` names a form or a share, the page
        // lays that into the copy (a stand-in: the still says so). The picture is the painter's alone.
        const b = wall.built;
        const gates = now().boss?.ring?.gates;
        const dead = b.form === 'dead';
        const copy = { ...item, kind: RING_WALL_KIND, form: b.form ?? item.form, t: b.t ?? item.t, flags: dead ? 0 : item.flags, ...(gates && gates.length > 0 ? { gates } : {}) } as unknown as WorldItem;
        const counted = { add: sink.add.bind(sink), picture: (...a: Parameters<WorldSink['picture']>) => { wall.laid++; sink.picture(...a); }, pixelL: sink.pixelL } as unknown as WorldSink;
        wall.gates = gatesOf(now());
        paintRingWall(copy, counted);
        return;
      }
      if ((item.flags & FLAG.set) === 0 || item.form === 'dead') return;
      wall.gates = gatesOf(now());
      wall.laid += ringWall(sink, { x: item.x, y: item.y, r: item.size }, bandL, wall.gates, wall.look);
    });
    // The Runner's stand-in picture, at the plan's drawn length of a Boss, its foot at the body's place.
    const frame = `${RING_WALL.part}/runner_standin`;
    const drawn = bossDrawnL();
    register('enemy', runnerBody, ANY, (item, sink) => {
      const f = frameInfo(frame);
      if (f === null) return;
      lay(sink, frame, item.x, item.y + item.size, drawn / f.wL, item.facing < 0);
    });
    return { level, ready, stood, ring, faults: [...door.faults()], arena: marks !== null, stake: frameInfo(`${RING_WALL.part}/stake_0`) !== null, runnerL: drawn };
  },
  /** Which banners hang and how the stakes stand, for the next pictures (ring-look.ts, RingLook). */
  look(banners: RingLook['banners'], picket: RingLook['picket']): RingLook {
    wall.look = { banners, picket };
    return wall.look;
  },
  /**
   * THE BUILD'S PAINTER for the next pictures (`false`: the working looks of ring-look.ts again). `form` and
   * `t` named: A STAND-IN, the page lays that form ('dead': the break) and that share of the rise or of the
   * break into its copy of the arena's item; not named: the arena's item's own.
   */
  built(lay: { form?: string; t?: number } | false): { form: string | null; t: number | null } | null {
    wall.built = lay === false ? null : { form: lay.form ?? null, t: lay.t ?? null };
    return wall.built;
  },
  /** The working wall on or off for the next pictures. */
  wall(on: boolean): boolean {
    wall.on = on;
    return wall.on;
  },
  /**
   * A STAND-IN (see the head of the file): the scene is shown a copy of the state in which the ring's gates
   * stand as asked (`open`: which is unbarred, or none) and, `at` named, the fight's own body stands there.
   * `false`: the run's own state again.
   */
  gate(lay: { open: 'top' | 'bottom' | 'none'; at: { x: number; y: number } | null; others: boolean } | false): { gates: RingGates; body: string } {
    const st = need().state;
    if (lay === false) { shown = null; scene.tick(st, []); return { gates: gatesOf(st), body: '' }; }
    const f = st.boss;
    if (!f || !f.ring) throw new Error('no fight with a ring stands at this tick');
    const gates = (f.ring.gates ?? []).map((g) => ({ ...g, open: lay.open !== 'none' && (Math.sin(g.dir) < 0 ? 'top' : 'bottom') === lay.open }));
    let body = '';
    const enemies = st.enemies.filter((e) => lay.others || e.id === f.enemyId).map((e) => {
      if (e.id !== f.enemyId || lay.at === null) return e;
      body = String(e.body);
      return { ...e, pos: { ...lay.at }, prev: { ...lay.at }, vel: { x: 0, y: 0 } };
    });
    shown = { ...st, boss: { ...f, ring: { ...f.ring, gates } }, enemies } as State;
    scene.tick(shown, []);
    return { gates: gatesOf(shown), body };
  },
  /**
   * A STAND-IN: the floor alone in a view `wL` wide about the place `at` (no body, no fight), for the script
   * that finds the palest and the darkest place of the ground. `false`: the run's own state again.
   */
  map(lay: { at: { x: number; y: number }; wL: number } | false): { pxPerL: number; x0: number; y0: number } {
    const st = need().state;
    if (lay === false) { shown = null; scene.tick(st, []); return { pxPerL: 0, x0: 0, y0: 0 }; }
    const v = st.view;
    const h = lay.wL * height / width;
    shown = { ...st, view: { ...v, base: { ...v.base }, x: lay.at.x, y: lay.at.y, w: lay.wL, h, zoom: lay.wL / v.base.w }, enemies: [], boss: null, hazards: [] } as State;
    scene.tick(shown, []);
    return { pxPerL: width / lay.wL, x0: lay.at.x - lay.wL / 2, y0: lay.at.y - h / 2 };
  },
  /** The view the next picture is drawn in and the scene's own shake of the last. Read only. */
  viewNow(): { x: number; y: number; w: number; h: number; zoom: number; pxPerL: number; stripL: number } {
    const v = now().view;
    return { x: v.x, y: v.y, w: v.w, h: v.h, zoom: v.zoom, pxPerL: Math.max(width / v.w, height / v.h), stripL: v.base.hudTop * v.zoom };
  },
  /** One picture on the canvas at the whole tick (alpha 1 unless told), and what was laid. */
  show(alpha = 1): { parts: number; pictures: number; standIns: string[]; rings: number; wallPictures: number; gates: RingGates; shake: { x: number; y: number; roll: number } } {
    scene.setDiagnostic('none');
    wall.laid = 0; wall.rings = 0; wall.gates = 'none';
    scene.draw(now(), alpha);
    stage.renderer.render(top);
    finish(stage);
    const counts = (scene as LevelView).counts();
    const s = (scene as LevelView).shake();
    return { parts: counts.parts, pictures: counts.pictures, standIns: scene.standIns().map((x) => x.id), rings: wall.rings, wallPictures: wall.laid, gates: wall.gates, shake: { x: s.x, y: s.y, roll: s.roll } };
  },
  /** One picture, as a PNG data address: drawn and read in one call, before the browser lets the canvas go. */
  png(alpha = 1): string {
    ringDev.show(alpha);
    return canvas.toDataURL('image/png');
  },
};
declare global { interface Window { ringDev: typeof ringDev } }
window.ringDev = ringDev;
