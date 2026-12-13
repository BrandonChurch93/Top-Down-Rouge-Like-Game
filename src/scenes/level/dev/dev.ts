// The dev page of a level's scene. It makes a fixture state (demo-state.ts), or rides a run of the real rules
// with the dev rider (ride.ts), shows it through the scene on
// the one render path of the build, and gives dev/still.mjs a small interface on `window.sceneDev`.
// It reads no clock: the still script times the draws from outside the page.
import { Container, Point } from 'pixi.js';
import { createStage, finish } from '../../../core/renderer';
import { levels, settingNumber, settingNumbers } from '../../../data/index';
import { STEER_GRID, addHazard, shapeBox, solidCapsule, solidCircle, wayForward } from '../../../sim/contract/index';
import type { AnyShape, Enemy, Hazard, InputBody, ReplayFile, Shape, SimEvent, WeaponShape } from '../../../sim/contract/index';
import { CAP_ROW_NAMES, buildModules, createSim, firstRideStart, ticksOf, viewOf, wholeOf } from '../../../sim/index';
import { HEAD_OFF_KEY, headOff } from '../../../sim/boss/runner-la1';
import { holdStill } from '../../../sim/boss/bombardier-la1';
import { HOOF_KICK, strideFallsOn, strideTicks } from '../../../world/effects/hoof';
import { lobTold, rides, stoodTicks } from '../hoof-dust';
import { fieldNumbersPt } from '../../../app/field-numbers';
import { hudTopShareOf } from '../../../ui/hud-top';
import { layoutWindow, referenceWindow, textScales } from '../../../ui/window-rule';
import type { CapRowName, EnemyAct, Sim, State } from '../../../sim/index';
import type { LevelLight, SceneDiagnostic } from '../../../contracts/level-scene';
import { createLevelScene } from '../index';
import { dimFacts, GROUND_LAYER, setGroundCapped, setInMarkDim, SMOKE_LAYER } from '../view';
import { CAP_SHOWN, CAP_TURN, SMOKE_SHOWN, SMOKE_TURN } from '../ground-cap';
import type { LevelView } from '../view';
import { ANY, install as installWorld, lookFor, register, unregister } from '../../../world/index';
import type { WorldPainter } from '../../../contracts/world';
import { MAP_GATE, MAP_WALL, NUMBER_HALF_FADED, RING_HOOF_DUST, SMOKE_LOOK, SPARKS_LIE, isGroundShape, isSmokeLook, listedInMarkShare, shotLiftL, smokeAlphaMax } from '../kinds';
import { WALL_FOOT_FORM } from '../wall-foot';
import { BREATH_FROM_THE_MUZZLE, EFFECT_SOLID, FIREBALL_LOOK, FORMS_WITH_HEALTH, ELITE_FORMS, FLAG, GROUND_SHAPE_LOOKS, SHAPES_UNDER_THE_KNIGHT, groundAlphaMax, isNeutralHazard, windReachedShare, WIND_UP_FORMS, blankItem, cutFadeS, eliteGoing, hazardLook, markWashCap, pickupSize, riderRadius, solidGivesS, WARNING_SOLID, isSolidHazard } from '../kinds';
import type { DrawItem } from '../kinds';
import { ALPHA, CLEARED_SHOW_TICKS, COLOUR, LIFE_S, LINE_SHARE, RATIO } from '../standin-style';
import { SceneModel, shownRing } from '../model';
import { SOLIDS } from '../../../world/floors/solids';
import { aimAngle } from '../aim';
import { musterAttack, musterRowOf } from '../muster-band';
import { foxTrailOf } from '../fox-trail';
import { laidBoxOf, laidStrongest } from '../measure';
import { MOUNT_BAR_ID, mountBar } from '../mount-bar';
import type { LaidBox } from '../measure';
import { rowOf } from '../table';
import { PHASE_1_BODIES, capScene, demoScene, devMarkTicks, placeBody } from './demo-state';
import { rideInputs, rideUntil } from './ride';
import { foxOn, foxPerL, foxRideOf } from './fox-ride';
import { blastsAtKnight, deathFireRideOf } from './death-fire';
import { helperRideOf, helperRows, helperStrikesSeen } from './helper-ride';
import { atRing } from './ring-reach';

const canvas = document.getElementById('stage') as HTMLCanvasElement;
const width = window.innerWidth;
const height = window.innerHeight;
const stage = await createStage(canvas, width, height);
const top = new Container();
const scene = createLevelScene();
/** The light of sceneDev.whiteLight: no pixel of its own, white for every item; how many items it was asked of since it was last set. */
let whiteAsked = 0;
const WHITE_LIGHT: LevelLight = {
  node: new Container(),
  nodeBefore: new Container(),
  begin: () => undefined,
  at: () => { whiteAsked++; return 0xffffff; },
  setShown: () => undefined,
};
top.addChild(scene.root);
scene.resize(width, height);
let shown: State | null = null;
let pointPx = 1;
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

/**
 * The demo state with every solid of its list cleared as a lord's ring clears it (kit/addenda/009-a-lords-ring.md:
 * the field stamps `clearedAt` on the entry), then `after` ticks more: for the stills of the props' leaving.
 * `clear` false: the same ticks with nothing cleared, the picture to hold the others against.
 */
function loadCleared(row: string, after: number, clear = true): { cleared: number; tick: number; showTicks: number } {
  const dev = demoScene(width / height, capRow(row));
  const state = dev.state;
  scene.reset();
  scene.tick(state, []);
  state.clock.tick++;
  const solids = clear ? state.field.solids ?? [] : [];
  for (const so of solids) (so as typeof so & { clearedAt?: number }).clearedAt = state.clock.tick;
  scene.tick(state, []);
  for (let i = 0; i < after; i++) {
    state.clock.tick++;
    scene.tick(state, []);
  }
  shown = state;
  run = null;
  return { cleared: solids.length, tick: state.clock.tick, showTicks: CLEARED_SHOW_TICKS };
}

/**
 * The demo state with its elites taken off as the rules take them at a boss's warning (the event
 * eliteWithdrawn, each out of the list of bodies), then `after` ticks more: for the stills of their going.
 * Before it they are put at three places of the view, so that each has another edge nearest; where they
 * stand is the page's choice and no number of the game. `eased`: through those ticks the view eases out as
 * the rules' camera does for a ring, here to the most this window zooms out (work/CAMERA.md rule 2, the cap
 * by the window's shape) over boss_camera_ease_s, so that the stills show the going against a view that grows.
 */
function loadGoing(row: string, after: number, eased = false): { going: number; tick: number; haltTicks: number; lastTicks: number; zoom: number } {
  const dev = demoScene(width / height, capRow(row));
  const state = dev.state;
  const v = state.view;
  const elites = state.enemies.filter((e) => ELITE_FORMS.includes(e.form));
  const places = [{ x: -0.3, y: 0.05 }, { x: 0.32, y: -0.1 }, { x: 0.08, y: 0.3 }];
  elites.forEach((e, i) => {
    const at = places[i % places.length]!;
    e.pos = { x: v.x + v.w * at.x, y: v.y + v.h * at.y };
    e.prev = { ...e.pos };
  });
  scene.reset();
  scene.tick(state, []);
  state.clock.tick++;
  const tick = state.clock.tick;
  state.enemies = state.enemies.filter((e) => !elites.includes(e));
  scene.tick(state, elites.map((e) => ({ type: 'eliteWithdrawn', tick, id: e.id, body: e.body, hp: e.hp })));
  const base = { w: v.w, h: v.h };
  const cap = eased ? settingNumber(base.h > base.w ? 'boss_camera_phone_portrait_max_zoom_out' : 'boss_camera_max_zoom_out') : v.zoom;
  const ease = ticksOf(settingNumber('boss_camera_ease_s'));
  for (let i = 0; i < after; i++) {
    state.clock.tick++;
    if (eased) {
      v.zoom = 1 + (cap - 1) * Math.min(1, (i + 1) / ease);
      v.w = base.w * v.zoom;
      v.h = base.h * v.zoom;
    }
    scene.tick(state, []);
  }
  shown = state;
  run = null;
  const by = eliteGoing();
  return { going: elites.length, tick: state.clock.tick, haltTicks: ticksOf(by.haltS), lastTicks: ticksOf(by.lastS), zoom: v.zoom };
}

/** The class of the marks of the wash's proof: one class, so one colour of wash. */
const WASH_PROOF_CLASS = 'Hit';

/**
 * The proof of the wash's count (kit/REQUESTS.md R28; wash.ts): the demo state with no body and no mark of
 * its own, and `n` circle tells of one class in a row over the knight, their tells just begun (no front is
 * laid yet), so spaced that the point `j` of the row lies under `j` + 1 of them and half a spacing from every
 * edge line; a first point lies under none. `marked` false: the same state with no mark, for the ground under
 * each point. Gives the points in pixels of the canvas with how many marks lie over each, and the wash's
 * colour and strength (standin-style.ts) and the cap (kinds.ts), for the script to say what each point
 * should show. The framing (the row's place and width in the view) is this page's own.
 * `texture`: the picture of the tick is drawn into one texture first and that texture onto the canvas, as the
 * picture before a cut is under Reduce motion (view.ts, fade): the gate then turns in a texture's own pass.
 */
function washProof(row: string, n: number, marked: boolean, texture = false): { points: { x: number; y: number; over: number }[]; colour: number; alpha: number; cap: number; radiusPx: number } {
  const world = scene.root.children[0] as Container;
  world.cacheAsTexture(false);
  const dev = demoScene(width / height, capRow(row));
  const state = dev.state;
  state.enemies = [];
  state.hazards = [];
  state.shapes = [];
  const v = state.view;
  const k = Math.max(width / v.w, height / v.h);
  // The row's whole width is a third of the narrower side of the view, a quarter of the view's height above its middle.
  const span = Math.min(v.w, v.h) / 3;
  const d = span / (2 * n - 1);
  const r = (n * d) / 2;
  const x0 = v.x - ((n - 1) * d) / 2;
  const y = v.y - v.h / 4;
  if (marked) {
    for (let i = 0; i < n; i++) {
      addHazard(state, { ownerId: -1, owner: 'enemies', attack: 'wash proof', class: WASH_PROOF_CLASS, phase: 'tell', shape: { kind: 'circle', x: x0 + i * d, y, r }, liveAt: state.clock.tick * 2, endAt: state.clock.tick * 4, once: true, own: {} });
    }
  }
  scene.reset();
  scene.tick(state, []);
  shown = state;
  run = null;
  if (texture) {
    // Laid once, so the texture has what to hold; one pixel of it is one pixel of the canvas.
    scene.draw(state, 0);
    world.cacheAsTexture({ resolution: k, antialias: true });
  }
  const points: { x: number; y: number; over: number }[] = [];
  for (let j = -1; j < n; j++) {
    const x = x0 + (j + 1 / 2 - n / 2) * d;
    points.push({ x: Math.round(width / 2 + (x - v.x) * k), y: Math.round(height / 2 + (y - v.y) * k), over: j + 1 });
  }
  return { points, colour: COLOUR.tell[WASH_PROOF_CLASS], alpha: ALPHA.tellFill, cap: markWashCap(), radiusPx: r * k };
}

/**
 * A boss's ring of the run shown, for the still of the faint ring near a prop (kit/addenda/007-a-ring-and-
 * the-solids.md, rules 2 and 6): the wall's own spot (ring.x, y: through the warning, where the ring would
 * lock on this tick), the spot the ring is drawn on (shownRing: by the contract the camera's aim as well,
 * BossFight.ringShown), the knight and the middle of the rules' view (where the camera stands), each in L
 * and, for a picture at the end of the tick with no shake, in pixels of the canvas; and the solid props of
 * rule 2, measured twice with the ring's radius as its wall (its band is not counted): against a ring round
 * the knight (`roundKnight`: does the prop make a pocket there, the wall crossing it or its edge inside and
 * nearer the wall than way_out_clear_L; such a prop is what the ring slides off) and against the ring as it
 * would lock (`side`, with `gapL` its edge's distance from the wall where it is whole on one side, and
 * `depthL` how deep the wall is in it where it is crossed: the lesser of the prop's reach past the wall
 * inward and outward). Listed are the props that make a pocket round the knight and those the would-be
 * wall crosses or has inside nearer than way_out_clear_L, the nearest to the would-be wall first; `inside`
 * counts the solids whole inside it. A ring slid to the nearest free spot has its prop at the very limit,
 * so a crossing no deeper than the rules' own rounding is read from `depthL`, not from `side`. Null where
 * no fight with a ring stands. `stripL` is the top HUD strip the rules were told of, in L at this tick's
 * zoom (work/CAMERA.md, rule 4: a ring that fits is shown half of it under the view's middle). It reads
 * the state and writes nothing.
 */
function ringSpot(): null | {
  stage: string; locked: boolean; tick: number; r: number; rPx: number; zoom: number; clearL: number; stripL: number;
  wall: Spot; shown: Spot; knight: Spot; view: Spot; inside: number;
  atWall: { id: number; class: string; x: number; y: number; px: number; py: number; roundKnight: Side | 'clear'; side: Side | 'outside'; gapL: number; depthL: number }[];
} {
  const st = need();
  const fight = st.boss;
  if (!fight || !fight.ring) return null;
  const v = st.view;
  const k = Math.max(width / v.w, height / v.h);
  const spot = (x: number, y: number): Spot => ({ x, y, px: Math.round(width / 2 + (x - v.x) * k), py: Math.round(height / 2 + (y - v.y) * k) });
  const ring = fight.ring;
  const shown = shownRing(fight);
  const clearL = settingNumber('way_out_clear_L');
  let inside = 0;
  const atWall: NonNullable<ReturnType<typeof ringSpot>>['atWall'] = [];
  const knight = st.rider.pos;
  for (const so of st.field.solids ?? []) {
    if (so.clearedAt !== undefined) continue;
    const sh = so.shape;
    const round = atRing(sh, knight.x, knight.y, ring.r, clearL);
    const would = atRing(sh, ring.x, ring.y, ring.r, clearL);
    if (would.side === 'inside') inside += 1;
    if (!round.pocket && !would.pocket) continue;
    const at = spot(sh.x, sh.y);
    atWall.push({ id: so.id, class: so.class, x: sh.x, y: sh.y, px: at.px, py: at.py, roundKnight: round.pocket ? (round.side as Side) : 'clear', side: would.side, gapL: would.gapL, depthL: would.depthL });
  }
  atWall.sort((p, q) => p.gapL - q.gapL || q.depthL - p.depthL);
  return {
    stage: fight.stage, locked: ring.locked, tick: st.clock.tick, r: ring.r, rPx: ring.r * k, zoom: zoomOf(st), clearL, stripL: v.base.hudTop * v.zoom,
    wall: spot(ring.x, ring.y), shown: spot(shown.x, shown.y), knight: spot(st.rider.pos.x, st.rider.pos.y), view: spot(v.x, v.y), inside, atWall,
  };
}
interface Spot { x: number; y: number; px: number; py: number }
type Side = 'inside' | 'crossed';

/** The colour of the canvas at points of it, as the graphics card holds it: one picture drawn, then read. */
function pixelsAt(points: readonly { x: number; y: number }[]): number[][] {
  sceneDev.show(0, 'none');
  const { gl } = stage;
  const out: number[][] = [];
  const px = new Uint8Array(4);
  for (const p of points) {
    // The graphics card counts the rows from the bottom.
    gl.readPixels(p.x, height - 1 - p.y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    out.push([px[0]!, px[1]!, px[2]!]);
  }
  return out;
}

/**
 * The demo state with a lane of a run laid on it by hand, as a giant's lunge keeps one (src/sim/boss/index.ts,
 * layLunge: a `once` hazard whose printed footprint, Hazard.mark of the kind `lane`, is a box from the feet to
 * the lunge's end): for the still of the lane cleared behind its body (dev/lane-still.mjs). `share` under 0:
 * the tell, half run. Else the strike, the body that share of the way along the lane; what hurts is the
 * ground it swept in the tick, as wide as the lane. The lane's lengths are the page's own, in the knight's
 * radii, no number of the game; it runs down the screen from under the knight, where the demo is emptiest.
 * Gives the lane's two ends and the body's place in px of the canvas.
 */
function loadLane(row: string, share: number): Record<string, number | string> {
  load('demo', row, 0);
  const state = need();
  const r = riderRadius();
  const LANE = { from: 3, long: 14, half: 1.5, step: 1 };
  const x = state.rider.pos.x;
  const y0 = state.rider.pos.y + r * LANE.from;
  const y1 = y0 + r * LANE.long;
  const half = r * LANE.half;
  const span = devMarkTicks();
  const tick = state.clock.tick;
  const live = share >= 0;
  // The body's middle along the lane, kept inside its two ends; the tick before it stood a step behind.
  const at = y0 + half + (y1 - y0 - half * 2) * Math.max(0, Math.min(1, share));
  const lane = addHazard(state, {
    ownerId: -1, owner: 'boss', attack: 'a lane of the dev page', class: 'Heavy', phase: live ? 'live' : 'tell',
    shape: live ? { kind: 'capsule', x0: x, y0: Math.max(y0 + half, at - r * LANE.step), x1: x, y1: at, r: half } : { kind: 'capsule', x0: x, y0: y0 + half, x1: x, y1: y1 - half, r: half },
    liveAt: live ? tick - span : tick + span, endAt: tick + span * 2, once: true, own: {},
    tellAt: live ? tick - span * 3 : tick - span,
    mark: { kind: 'lane', shape: { kind: 'box', x, y: (y0 + y1) / 2, hx: 0, hy: (y1 - y0) / 2, w: half }, from: live ? tick - span * 3 : tick - span },
  });
  state.clock.tick++;
  scene.tick(state, []);
  const px = Math.max(width / state.view.w, height / state.view.h);
  const sx = (v: number): number => width / 2 + (v - state.view.x) * px;
  const sy = (v: number): number => height / 2 + (v - state.view.y) * px;
  return { hazard: lane.id, phase: lane.phase, share, x: sx(x), y0: sy(y0), y1: sy(y1), bodyY: sy(at), halfPx: half * px, pxPerL: px };
}

/**
 * The demo state with two walls laid on it by hand (a thickened line a little turned, and a round post) and
 * one mark that carries the walls' clip beside them (src/sim/contract/types.ts, Hazard.clip; wall-clip.ts):
 * for the still of a mark cut at the walls (dev/clip-still.mjs; the lead's mail of Dec 3, 2026, 5:31 PM MT).
 * `which`: `round`, `ring` or `sector`; `keyed` false lays the same mark with no key, whole, for the other
 * half of the pair; `live` the strike, else the tell half run. It is no ride of the rules: no level of the
 * plan's Phase 1 lays a solid of the class wall. The lengths are the page's own, in the knight's radii, no
 * number of the game; the mark stands under the knight, where the demo is emptiest, and the demo's own
 * solids are taken off. Gives the mark's middle and reach in px of the canvas, and how many pieces it is in.
 */
function loadClip(row: string, which: string, keyed: boolean, live: boolean): Record<string, number | string | boolean> {
  load('demo', row, 0);
  const state = need();
  const r = riderRadius();
  const CLIP = { below: 9, reach: 7, hole: 3, wallAt: 3.5, wallLong: 12, wallDeep: 1.25, wallTurn: 12, postAt: 3.5, post: 1 };
  const x = state.rider.pos.x;
  const y = state.rider.pos.y + r * CLIP.below;
  state.field.solids = [
    { id: 1, class: 'wall', shape: solidCapsule(x + r, y + r * CLIP.wallAt, r * CLIP.wallLong, r * CLIP.wallDeep, Math.PI / CLIP.wallTurn) },
    { id: 2, class: 'wall', shape: solidCircle(x - r * CLIP.postAt, y - r * CLIP.postAt / 2, r * CLIP.post) },
  ];
  const span = devMarkTicks();
  const tick = state.clock.tick;
  const reach = r * CLIP.reach;
  const shape: Shape = which === 'ring' ? { kind: 'ring', x, y, rInner: r * CLIP.hole, rOuter: reach }
    : which === 'sector' ? { kind: 'sector', x, y, dir: Math.PI / 2, halfAngle: Math.PI / 3, rInner: 0, rOuter: reach }
      : { kind: 'circle', x, y, r: reach };
  const mark = addHazard(state, {
    ownerId: -1, owner: 'boss', attack: 'a clipped mark of the dev page', class: 'Heavy', phase: live ? 'live' : 'tell',
    shape, liveAt: live ? tick - span : tick + span, endAt: tick + span * 2, once: false, own: {},
    tellAt: live ? tick - span * 3 : tick - span,
    ...(keyed ? { clip: 'walls' as const } : {}),
  });
  state.clock.tick++;
  scene.tick(state, []);
  const px = Math.max(width / state.view.w, height / state.view.h);
  return { hazard: mark.id, phase: mark.phase, which, keyed, x: width / 2 + (x - state.view.x) * px, y: height / 2 + (y - state.view.y) * px, reachPx: reach * px, riderPx: r * px, pxPerL: px };
}

/**
 * The demo state with a box of no length laid on it by hand (hx = hy = 0, the half width `wide` knight's
 * radii): for the still of what is seen of it (dev/point-still.mjs; the lead's order of Dec 3, 2026, 4:12 PM
 * MT: "if a picture is needed to say what is seen today, take it on the dev page"). The hazard's own shape
 * is the box, in its tell half run (`live` false) or striking; it stands under the knight, where the demo is
 * emptiest. It is no ride of the rules; its lengths are the page's own, in the knight's radii, no number of
 * the game. Gives its middle and the box's half width in px of the canvas.
 */
function loadPoint(row: string, live: boolean, wide: number): Record<string, number | string> {
  load('demo', row, 0);
  const state = need();
  const r = riderRadius();
  const POINT = { below: 8 };
  const x = state.rider.pos.x;
  const y = state.rider.pos.y + r * POINT.below;
  const span = devMarkTicks();
  const tick = state.clock.tick;
  const point = addHazard(state, {
    ownerId: -1, owner: 'boss', attack: 'a box with no length of the dev page', class: 'Heavy', phase: live ? 'live' : 'tell',
    shape: { kind: 'box', x, y, hx: 0, hy: 0, w: r * wide }, liveAt: live ? tick - span : tick + span, endAt: tick + span * 2, once: false, own: {},
    tellAt: live ? tick - span * 3 : tick - span,
  });
  state.clock.tick++;
  scene.tick(state, []);
  const px = Math.max(width / state.view.w, height / state.view.h);
  return { hazard: point.id, phase: point.phase, x: width / 2 + (x - state.view.x) * px, y: height / 2 + (y - state.view.y) * px, halfPx: r * wide * px, riderPx: r * px, pxPerL: px };
}

/**
 * The demo state with the marks of SCENE 29's fourth revision laid on it by hand, for their still
 * (dev/neutral-still.mjs): three hazards whose effect is solid (kinds.ts, WARNING_SOLID: a round, a lane and
 * a cut), each beside the same shape as a danger's tell; and the demo's first elite put outside the right
 * edge of the view as the rules bring one on (the spawn margin and his radius), not yet on screen (kinds.ts,
 * RING_COMING). `inside`: the elite stands half his body inside the edge instead, the tick after the rules
 * had him on screen. It is no ride of the rules. The lengths are the page's own, in the knight's radii, no
 * number of the game. Gives the places in px of the canvas.
 */
function loadNeutral(row: string, inside: boolean): Record<string, number | string> {
  load('demo', row, 0);
  const state = need();
  const r = riderRadius();
  const PLACE = { down: 5, apart: 7, round: 1.5, long: 4, half: 0.75, cut: 3 };
  const tick = state.clock.tick;
  const span = devMarkTicks();
  const x = state.rider.pos.x - r * PLACE.apart * 1.5;
  const y = state.rider.pos.y + r * PLACE.down;
  const lay = (shape: Shape, solid: boolean): void => {
    addHazard(state, {
      ownerId: -1, owner: 'enemies', attack: 'a mark of the dev page', class: 'Hit', phase: 'tell', shape,
      liveAt: tick + span, endAt: tick + span * 2, once: false, own: {}, tellAt: tick - span,
      ...(solid ? { effect: EFFECT_SOLID as Hazard['effect'] } : {}),
    });
  };
  for (const [row2, solid] of [[0, true], [1, false]] as const) {
    const at = y + row2 * r * PLACE.cut * 1.5;
    lay({ kind: 'circle', x, y: at, r: r * PLACE.round }, solid);
    lay({ kind: 'capsule', x0: x + r * PLACE.apart - r * PLACE.long / 2, y0: at, x1: x + r * PLACE.apart + r * PLACE.long / 2, y1: at, r: r * PLACE.half }, solid);
    lay({ kind: 'sector', x: x + r * PLACE.apart * 2, y: at + r, rInner: r, rOuter: r * PLACE.cut, dir: -Math.PI / 2, halfAngle: Math.PI / 4 }, solid);
  }
  const elite = state.enemies.find((e) => ELITE_FORMS.includes(e.form) && !e.gone)!;
  const v = state.view;
  // Outside first, as the rules bring him on: the scene sees him there and keeps the way he comes.
  elite.pos = { x: v.x + v.w / 2 + settingNumber('spawn_ring_margin_L') + elite.radius, y: v.y - v.h / 4 };
  elite.prev = { x: elite.pos.x, y: elite.pos.y };
  elite.vel = { x: 0, y: 0 };
  elite.onScreenTick = -1;
  scene.tick(state, []);
  state.clock.tick++;
  if (inside) {
    elite.pos = { x: v.x + v.w / 2, y: elite.pos.y };
    elite.prev = { x: elite.pos.x, y: elite.pos.y };
    elite.onScreenTick = tick;
  }
  scene.tick(state, []);
  const px = Math.max(width / v.w, height / v.h);
  const sx = (n: number): number => width / 2 + (n - v.x) * px;
  const sy = (n: number): number => height / 2 + (n - v.y) * px;
  return { elite: elite.id, body: elite.body, onScreenTick: elite.onScreenTick, tick: state.clock.tick, eliteX: sx(elite.pos.x), eliteY: sy(elite.pos.y), eliteR: elite.radius * px, marksX0: sx(x - r * PLACE.round * 2), marksX1: sx(x + r * PLACE.apart * 2 + r * PLACE.cut * 1.5), marksY0: sy(y - r * PLACE.cut * 1.5), marksY1: sy(y + r * PLACE.cut * 2.5), pxPerL: px };
}

/**
 * For the still of the ground looks' layer (kit/REQUESTS.md R70; ground-still.mjs): the demo state with no
 * hazard and, as the only shapes of the knight's weapons, `count` live circles of the first ground look, all
 * on one place beside the knight. It is no ride of the rules, and the page enters no pack: each circle is
 * the scene's stand-in, one flat fill. The lengths are the page's own, in the knight's radii, no number of
 * the game. Gives the place in px of the canvas, and what the stand-in lays one circle with: its colour and
 * its strength, read where the table reads them; and the most of the layer, read from the data.
 */
function loadGround(row: string, count: number): Record<string, number | string> {
  load('demo', row, 0);
  const state = need();
  const r = riderRadius();
  const PLACE = { down: 5, aside: 10.5, round: 2 };
  const tick = state.clock.tick;
  const x = state.rider.pos.x - r * PLACE.aside;
  const y = state.rider.pos.y + r * PLACE.down;
  const slot = 0;
  state.hazards = [];
  state.shapes = [];
  for (let i = 0; i < count; i++) {
    state.shapes.push({ id: i + 1, slot, weapon: GROUND_SHAPE_LOOKS[0]!, form: 'base', from: tick, until: tick + ticksOf(settingNumber('arrival_grace_s')), phase: 'live', shape: { kind: 'circle', x, y, r: r * PLACE.round } });
  }
  scene.tick(state, []);
  const v = state.view;
  const px = Math.max(width / v.w, height / v.h);
  return { look: GROUND_SHAPE_LOOKS[0]!, count, x: width / 2 + (x - v.x) * px, y: height / 2 + (y - v.y) * px, r: r * PLACE.round * px, colour: COLOUR.weapon[slot]!, asked: ALPHA.tellFill, most: groundAlphaMax(), pxPerL: px };
}

/** The rows of the list of R124 as the scene has them: kept so that the red control can empty the list and fill it again. */
const UNDER_ROWS = [...SHAPES_UNDER_THE_KNIGHT];

/**
 * For the stills of the knight over his own steel pulse and frost breath (kit/REQUESTS.md R124;
 * under-knight-still.mjs): the demo state with no hazard and, as the only shapes of the knight's weapons, the
 * pulse's circle and the breath's sector at the knight as the rules lay them (src/sim/weapons/mutation.ts:
 * one tick each, the pulse's radius the second number of `mutation_steel_ironclad`, the breath's length and
 * angle the second and third of `mutation_frost_winter_crown`), then `age` ticks with the shapes gone from
 * the rules' list, so that the scene lists them kept. `shapes` false lays neither: the picture to hold the
 * others against. `under` false is the RED CONTROL: the list of R124 emptied on this page alone, which is
 * the list's own way back (kinds.ts, "To undo: an empty list"), so both shapes are listed over the knight as
 * before R124. Gives the knight's place and the two reaches in px of the canvas, and whether a painter of
 * src/world/ answers for each look now.
 */
function loadUnderKnight(row: string, age: number, shapes: boolean, under: boolean, which = 'demo'): Record<string, number | boolean> {
  const list = SHAPES_UNDER_THE_KNIGHT as (typeof UNDER_ROWS)[number][];
  list.length = 0;
  if (under) list.push(...UNDER_ROWS);
  load(which, row, 0);
  const state = need();
  const tick = state.clock.tick;
  const { x, y } = state.rider.pos;
  const [, radius] = settingNumbers('mutation_steel_ironclad');
  const [, length, angle] = settingNumbers('mutation_frost_winter_crown');
  // The demo's stills show the knight with no danger near; the crowd at the cap (under-knight-calls.mjs, the
  // draw calls of a picture) keeps its marks, as a picture of play holds them.
  if (which === 'demo') state.hazards = [];
  state.shapes = [];
  if (shapes) {
    state.shapes.push({ id: 1, slot: 0, weapon: UNDER_ROWS[0]![0], form: 'base', from: tick, until: tick, phase: 'live', shape: { kind: 'circle', x, y, r: radius! } });
    state.shapes.push({ id: 2, slot: 0, weapon: UNDER_ROWS[1]![0], form: 'base', from: tick, until: tick, phase: 'live', shape: { kind: 'sector', x, y, rInner: 0, rOuter: length!, dir: state.rider.facing === 1 ? 0 : Math.PI, halfAngle: (angle! * Math.PI) / 360 } });
  }
  scene.tick(state, []);
  state.shapes = [];
  for (let i = 0; i < age; i++) {
    state.clock.tick++;
    scene.tick(state, []);
  }
  const v = state.view;
  const px = Math.max(width / v.w, height / v.h);
  return {
    x: width / 2 + (x - v.x) * px, y: height / 2 + (y - v.y) * px, pxPerL: px, pulsePx: radius! * px, breathPx: length! * px, riderPx: riderRadius() * px,
    pulsePainted: lookFor('shape', UNDER_ROWS[0]![0], 'base') !== null, breathPainted: lookFor('shape', UNDER_ROWS[1]![0], 'base') !== null,
  };
}

/** The breath's look as the scene has it: kept so that the red control can take it away and give it back. */
const BREATH_LOOK = BREATH_FROM_THE_MUZZLE[0];
/** The settings of the frost line's three stages, in stage order (game-plan/BALANCE-build.md l.146 to l.163; src/world/effects/index.ts, frostStagesOfTheData). */
const FROST_STAGE_SETTINGS = ['mutation_frost_frost_breath', 'mutation_frost_rime_horns', 'mutation_frost_winter_crown'] as const;

/**
 * For the stills of the breath laid from the mount's muzzle and of the frost on the horse (kit/REQUESTS.md
 * R112, R122 and R120; breath-still.mjs): the demo state with no hazard, the knight looking to `facing`, and,
 * as the only shape of his weapons, the breath's sector at the knight as the rules lay it (src/sim/weapons/
 * mutation.ts: one tick, its length and angle the second and third numbers of the stage's setting), then
 * `age` ticks with the shape gone from the rules' list, so that the scene lists it kept. `stage` is the frost
 * line's stage in the build (the plan's own three); 0 is no line. `muzzle` false is the RED CONTROL: on this
 * page alone the row BREATH_FROM_THE_MUZZLE names no look, so the breath's second place is its own point as
 * before, and the build shows no line, so the knight's item says no word. Gives the knight's place and the
 * breath's reach in px of the canvas, the knight's item's look, the breath's second place less its own
 * point in L as the list says them, and whether painters of src/world/ answer.
 */
function loadBreath(row: string, age: number, stage: number, facing: number, muzzle: boolean): Record<string, number | boolean | string> {
  (BREATH_FROM_THE_MUZZLE as unknown as string[])[0] = muzzle ? BREATH_LOOK : '';
  load('demo', row, 0);
  const state = need();
  const tick = state.clock.tick;
  state.rider.facing = facing < 0 ? -1 : 1;
  const { x, y } = state.rider.pos;
  const name = FROST_STAGE_SETTINGS[Math.max(1, Math.min(FROST_STAGE_SETTINGS.length, stage)) - 1]!;
  const [, length, angle] = settingNumbers(name);
  state.hazards = [];
  state.build.mutation = muzzle && stage > 0 ? { Frost: stage } : {};
  state.shapes = [{ id: 1, slot: 0, weapon: BREATH_LOOK, form: 'base', from: tick, until: tick, phase: 'live', shape: { kind: 'sector', x, y, rInner: 0, rOuter: length!, dir: state.rider.facing === 1 ? 0 : Math.PI, halfAngle: (angle! * Math.PI) / 360 } }];
  scene.tick(state, []);
  state.shapes = [];
  for (let i = 0; i < age; i++) {
    state.clock.tick++;
    scene.tick(state, []);
  }
  // The list as the scene's model gives it for this state (the model is the view's own; read here for the page's facts alone: the proof is the drawn picture, breath-still.mjs).
  const list = (scene as unknown as { model: { list(state: State, alpha: number): readonly DrawItem[] } }).model.list(state, 0);
  const knight = list.find((it) => it.kind === 'rider' && it.form === '');
  const breath = list.find((it) => it.kind === 'shape' && it.id === 1);
  const v = state.view;
  const px = Math.max(width / v.w, height / v.h);
  return {
    x: width / 2 + (x - v.x) * px, y: height / 2 + (y - v.y) * px, pxPerL: px, breathPx: length! * px, riderPx: riderRadius() * px,
    look: knight ? knight.look : '', listed: breath !== undefined, dx: breath ? breath.x2 - breath.x : 0, dy: breath ? breath.y2 - breath.y : 0,
    breathPainted: lookFor('shape', BREATH_LOOK, 'base') !== null, knightPainted: lookFor('rider', '', '') !== null,
  };
}

/**
 * For the sheets of a damage number over its own body (the mapper's row O1633; number-still.mjs): the demo
 * state emptied of its bodies and its dangers, a CROWD laid on it by hand (two rows of the bodies of Phase 1
 * that are no Giant and no boss: fodder, elites with their health marks, a named elite), every body of it
 * hit once in one tick by a blow that is numbered, then `walked` ticks in which every body walks to the left
 * by a share of its own radius a tick. It is no ride of the rules: where the crowd stands, how tight and how
 * fast it walks are the page's own, in the bodies' radii and shares of the view, no number of the game.
 * The screen is told as the app tells it: the window's points, the two sizes of a number in the field and
 * the top strip's height (src/ui/hud-top.ts), so the strip's edge is the game's (the strip itself is not
 * drawn on this page).
 * `where`: `field`, the crowd under the knight, clear of the strip; `strip`, the crowd so near under the
 * strip that its highest health mark stands half a largest radius under the strip's lower edge.
 * `hit`: `all`, every body is hit; `marked`, the bodies with a health mark alone (the others stand in the crowd unhit).
 * `asBefore`, on this page alone (model.ts, numbersAsBefore): the RED CONTROL, a number at the blow's place
 * and pushed straight down by the strip, the picture before O1633.
 * Gives the box about the crowd, the strip's edge and the scale in px of the canvas, the number's life in
 * ticks, how many numbers and health marks the list holds, and whether painters of src/world/ answer.
 */
function loadNumbers(row: string, where: string, walked: number, asBefore: boolean, hit = 'all'): Record<string, number | boolean> {
  if (hit !== 'all' && hit !== 'marked') throw new Error(`There is no word "${hit}" of the hits: the words are all, marked`);
  if (where !== 'field' && where !== 'strip') throw new Error(`There is no place "${where}" of the crowd: the places are field, strip`);
  const win = referenceWindow('the dev page', { width, height });
  scene.resize(width, height, win.deviceScale, fieldNumbersPt(layoutWindow(win)));
  const model = (scene as unknown as { model: { numbersAsBefore: boolean; list(state: State, alpha: number): readonly DrawItem[] } }).model;
  model.numbersAsBefore = asBefore;
  // The demo state without the demo's own events (its own numbers would stand among the crowd's).
  const state = demoScene(width / height, capRow(row)).state;
  scene.reset();
  shown = state;
  run = null;
  const v = state.view;
  // A share as the per cent the Text size is asked in (a unit, no number of the game).
  const PER_CENT = 100;
  v.base.hudTop = v.base.h * hudTopShareOf(win, textScales()[0]! * PER_CENT);
  const edge = v.y - v.h / 2 + v.base.hudTop * v.zoom;
  state.enemies = [];
  state.hazards = [];
  // The page's own framing of the crowd (no number of the game): its two rows, how many stand in a row, the
  // room between two neighbours in the sum of their radii, the rows' distance in the largest radius, the walk
  // of a tick in the body's radius, the share of its health a blow takes.
  const ROWS = 2;
  const IN_A_ROW = 6;
  const TIGHT = 1.15;
  const ROW_APART = 2.2;
  const WALK = 0.12;
  const BLOW = 1 / 4;
  const specs = PHASE_1_BODIES.filter((b) => b.form !== 'giant' && b.form !== 'boss');
  const bodies: Enemy[] = [];
  let largest = 0;
  for (let r = 0; r < ROWS; r++) {
    let x = 0;
    let last = 0;
    for (let i = 0; i < IN_A_ROW; i++) {
      // The second row begins one body on, so that an elite stands over fodder and fodder over an elite.
      const body = placeBody(state, specs[(i + r) % specs.length]!, 0, r);
      x += i === 0 ? 0 : (last + body.radius) * TIGHT;
      last = body.radius;
      body.pos.x = x;
      if (body.radius > largest) largest = body.radius;
      bodies.push(body);
    }
  }
  const wide = Math.max(...bodies.map((b) => b.pos.x));
  // In the field: under the knight, so far that the first row's marks stand under his feet. Under the strip:
  // the highest health mark of the crowd half a largest radius under the strip's edge, read from the list
  // the scene gives for the crowd laid once (the marks stand under the edge and their numbers are pushed).
  const UNDER_KNIGHT = 6;
  const MARK_UNDER_EDGE = 0.5;
  let top = v.y + largest * UNDER_KNIGHT;
  // Each body's place in its row and its row, as the crowd was laid above.
  const cols = bodies.map((b) => b.pos.x);
  const rows = bodies.map((b) => b.pos.y);
  const stand = (): void => {
    bodies.forEach((b, i) => {
      b.pos = { x: v.x - wide / 2 + cols[i]! + walked * b.radius * WALK / 2, y: top + rows[i]! * largest * ROW_APART };
      b.prev = { ...b.pos };
    });
  };
  stand();
  if (where === 'strip') {
    scene.tick(state, []);
    let highest = Infinity;
    for (const it of model.list(state, 0)) if (it.kind === 'health' && it.y < highest) highest = it.y;
    scene.reset();
    top += edge + largest * MARK_UNDER_EDGE - highest;
    stand();
  }
  scene.tick(state, []);
  state.clock.tick++;
  const tick = state.clock.tick;
  const weapon = state.meta.start.loadout.starter;
  const hits: SimEvent[] = [];
  for (const b of bodies) {
    if (hit === 'marked' && !FORMS_WITH_HEALTH.includes(b.form)) continue;
    const amount = b.maxHp * BLOW;
    b.hp -= amount;
    hits.push({ type: 'enemyHit', tick, id: b.id, weapon, amount, crit: true, pos: { ...b.pos } });
  }
  scene.tick(state, hits);
  for (let i = 0; i < walked; i++) {
    state.clock.tick++;
    for (const b of bodies) {
      b.prev = { ...b.pos };
      b.pos.x -= b.radius * WALK;
    }
    scene.tick(state, []);
  }
  // The list as the scene's model gives it for this state (read for the page's facts alone: the proof is the drawn picture, number-still.mjs).
  const list = model.list(state, 0);
  const px = Math.max(width / v.w, height / v.h);
  const sx = (x: number): number => width / 2 + (x - v.x) * px;
  const sy = (y: number): number => height / 2 + (y - v.y) * px;
  const some = bodies[0]!;
  return {
    x0: sx(Math.min(...bodies.map((b) => b.pos.x - b.radius))), x1: sx(Math.max(...bodies.map((b) => b.pos.x + b.radius))),
    y0: sy(top), y1: sy(top + (ROWS - 1) * largest * ROW_APART), edge: sy(edge), pxPerL: px, largestPx: largest * px,
    life: ticksOf(LIFE_S.number), bodies: bodies.length, withHealth: bodies.filter((b) => FORMS_WITH_HEALTH.includes(b.form)).length,
    numbers: list.filter((it) => it.kind === 'number').length, healthMarks: list.filter((it) => it.kind === 'health').length,
    numberPainted: lookFor('number', '', '') !== null, healthPainted: lookFor('health', some.body, some.form) !== null, bodyPainted: lookFor('enemy', some.body, some.form) !== null,
  };
}

/** The painters the game names for a map's wall and for its foot, kept at the first still of R116 so that a mode of the page can be taken back. */
let builtWall: WorldPainter | null = null;
let builtFoot: WorldPainter | null = null;
const laysNothing: WorldPainter = () => { /* the foot not painted */ };

/**
 * For the stills of a map wall's foot under the danger marks (kit/REQUESTS.md R116; wall-foot-still.mjs): the
 * demo state with a legal ground as large as the plan's Walled Courtyard laid on it by hand, its upper wall a
 * quarter of the view's height over the middle; nothing of the demo left off that ground; and, where `marks`,
 * two danger marks at the upper wall's foot: a ring that strikes (left) and a lane in its tell along the
 * wall's face (right). It is no ride of the rules; where the marks stand is the page's own, in shares of the
 * view and the knight's radii, no number of the game.
 * `mode`, on this page alone, by the register of src/world/ and never by the scene:
 *   `now`   the game as built: the foot's painter asked right after the ground, under the marks;
 *   `bare`  the foot's item painted by nothing: the picture before R116, the wall without its foot;
 *   `over`  the RED CONTROL: the foot laid with the wall above, after the marks, as a wall's whole picture lay.
 * Gives the face's line, the two marks' boxes and the scale in px of the canvas, and whether the game names a
 * painter for the foot that is not the wall's.
 */
function loadWallFoot(row: string, mode: string, marks: boolean): Record<string, number | boolean> {
  if (builtWall === null) {
    builtWall = lookFor('solid', MAP_WALL, '');
    builtFoot = lookFor('solid', MAP_WALL, WALL_FOOT_FORM);
  }
  const wall = builtWall;
  const foot = builtFoot;
  const footNamed = wall !== null && foot !== null && foot !== wall;
  if (footNamed) {
    unregister('solid', MAP_WALL, '');
    if (mode === 'now') register('solid', MAP_WALL, WALL_FOOT_FORM, foot);
    else if (mode === 'bare') register('solid', MAP_WALL, WALL_FOOT_FORM, laysNothing);
    else if (mode === 'over') {
      register('solid', MAP_WALL, WALL_FOOT_FORM, laysNothing);
      register('solid', MAP_WALL, '', (it, sink) => { foot({ ...it, form: WALL_FOOT_FORM }, sink); wall(it, sink); });
    } else throw new Error(`There is no mode "${mode}" of the wall's foot: the modes are now, bare, over`);
  }
  load('demo', row, 0);
  const state = need();
  const v = state.view;
  const r = riderRadius();
  const half = settingNumber('courtyard_size_L') / 2;
  const PLACE = { wallUp: 1 / 4, ringLeft: 1 / 4, ringReach: 5, ringHole: 3, laneFrom: 1 / 16, laneLong: 3 / 8, laneHalf: 1.25 };
  const y0 = v.y - v.h * PLACE.wallUp;
  const b = { x0: v.x - half, x1: v.x + half, y0, y1: y0 + half * 2 };
  state.field.bounds = b;
  state.field.solids = [];
  const on = (p: { x: number; y: number }): boolean => p.x >= b.x0 && p.x <= b.x1 && p.y >= b.y0 && p.y <= b.y1;
  state.enemies = state.enemies.filter((e) => on(e.pos));
  state.field.gems = state.field.gems.filter((g) => on(g.pos));
  state.field.coins = state.field.coins.filter((c) => on(c.pos));
  state.field.pickups = state.field.pickups.filter((q) => on(q.pos));
  state.field.chests = state.field.chests.filter((c) => on(c.pos));
  state.field.props = state.field.props.filter((q) => on(q.pos));
  state.hazards = [];
  state.shapes = [];
  const tick = state.clock.tick;
  const span = devMarkTicks();
  const reach = Math.min(r * PLACE.ringReach, v.w * PLACE.ringLeft / 2);
  const ring = { x: v.x - v.w * PLACE.ringLeft, y: y0 + reach / 2 };
  const laneHalf = r * PLACE.laneHalf;
  const lane = { x0: v.x + v.w * PLACE.laneFrom, x1: v.x + v.w * (PLACE.laneFrom + PLACE.laneLong), y: y0 + laneHalf };
  if (marks) {
    addHazard(state, {
      ownerId: -1, owner: 'enemies', attack: 'a ring of the dev page', class: 'Heavy', phase: 'live',
      shape: { kind: 'ring', x: ring.x, y: ring.y, rInner: reach * PLACE.ringHole / PLACE.ringReach, rOuter: reach },
      liveAt: tick - span, endAt: tick + span * 2, once: false, own: {}, tellAt: tick - span * 3,
    });
    addHazard(state, {
      ownerId: -1, owner: 'enemies', attack: 'a lane of the dev page', class: 'Heavy', phase: 'tell',
      shape: { kind: 'capsule', x0: lane.x0 + laneHalf, y0: lane.y, x1: lane.x1 - laneHalf, y1: lane.y, r: laneHalf },
      liveAt: tick + span, endAt: tick + span * 2, once: true, own: {}, tellAt: tick - span,
      mark: { kind: 'lane', shape: { kind: 'box', x: (lane.x0 + lane.x1) / 2, y: lane.y, hx: (lane.x1 - lane.x0) / 2, hy: 0, w: laneHalf }, from: tick - span },
    });
  }
  state.clock.tick++;
  scene.tick(state, []);
  const px = Math.max(width / v.w, height / v.h);
  const sx = (n: number): number => width / 2 + (n - v.x) * px;
  const sy = (n: number): number => height / 2 + (n - v.y) * px;
  return {
    footNamed, faceY: sy(y0), pxPerL: px,
    ringX: sx(ring.x), ringY: sy(ring.y), ringPx: reach * px,
    laneX0: sx(lane.x0), laneX1: sx(lane.x1), laneY: sy(lane.y), laneHalfPx: laneHalf * px,
    hazards: state.hazards.length,
  };
}

/**
 * Where the page's marks at the upper wall lie and how large they are (loadLineWall): in the knight's radii
 * and in parts of the view, the page's own, no number of the game. `past`: how much of a round mark's reach
 * lies past the wall's line; `laneIn` and `laneOut`: how far a lane runs on the ground and past the line.
 */
const LINE_WALL = { reach: 4, past: 0.6, hole: 0.5, left: 1 / 4, right: 1 / 4, laneHalf: 1.25, laneIn: 5, laneOut: 4 } as const;

/**
 * For the measure of a mark's pale line at a map's wall (dev/line-wall.mjs; the lead's ruling of Dec 6,
 * 2026, 12:02 AM MT: "the pale line is cut at a maps wall as the paint is"): the state of loadWallFoot as
 * the game names the wall's painters (a legal ground of the Courtyard's size, its upper wall a quarter of
 * the view above the middle), with three marks of an enemy laid by hand ACROSS THE UPPER WALL'S LINE: a round
 * one in its tell left of the middle, a ring that strikes right of it, and a lane in its tell through the
 * middle, straight across the line. It is no ride of the rules. Gives the wall's line, the marks' places and
 * the scale in px of the canvas. The switches are the page's view's (sceneDev.markLine, sceneDev.lineWallCut).
 */
function loadLineWall(row: string): Record<string, number | boolean> {
  const got = loadWallFoot(row, 'now', false);
  const state = need();
  const v = state.view;
  const b = state.field.bounds;
  if (b === undefined || b.y0 === null) throw new Error('The page laid no upper wall: the ground has no bound of y');
  const r = riderRadius();
  const tick = state.clock.tick;
  const span = devMarkTicks();
  const reach = Math.min(r * LINE_WALL.reach, v.w * LINE_WALL.left / 2);
  const round = { x: v.x - v.w * LINE_WALL.left, y: b.y0 + reach * (1 - LINE_WALL.past) };
  const ring = { x: v.x + v.w * LINE_WALL.right, y: b.y0 + reach * (1 - LINE_WALL.past) };
  const laneHalf = r * LINE_WALL.laneHalf;
  const lane = { x: v.x, y0: b.y0 - r * LINE_WALL.laneOut, y1: b.y0 + r * LINE_WALL.laneIn };
  state.hazards = [];
  addHazard(state, {
    ownerId: -1, owner: 'enemies', attack: 'a round mark of the dev page', class: 'Hit', phase: 'tell',
    shape: { kind: 'circle', x: round.x, y: round.y, r: reach }, liveAt: tick + span, endAt: tick + span * 2, once: false, own: {}, tellAt: tick - span,
  });
  addHazard(state, {
    ownerId: -1, owner: 'enemies', attack: 'a ring of the dev page', class: 'Heavy', phase: 'live',
    shape: { kind: 'ring', x: ring.x, y: ring.y, rInner: reach * LINE_WALL.hole, rOuter: reach },
    liveAt: tick - span, endAt: tick + span * 2, once: false, own: {}, tellAt: tick - span * 3,
  });
  addHazard(state, {
    ownerId: -1, owner: 'enemies', attack: 'a lane of the dev page', class: 'Heavy', phase: 'tell',
    shape: { kind: 'capsule', x0: lane.x, y0: lane.y0 + laneHalf, x1: lane.x, y1: lane.y1 - laneHalf, r: laneHalf },
    liveAt: tick + span, endAt: tick + span * 2, once: true, own: {}, tellAt: tick - span,
    mark: { kind: 'lane', shape: { kind: 'box', x: lane.x, y: (lane.y0 + lane.y1) / 2, hx: 0, hy: (lane.y1 - lane.y0) / 2, w: laneHalf }, from: tick - span },
  });
  state.clock.tick++;
  scene.tick(state, []);
  const px = Number(got.pxPerL);
  const sx = (n: number): number => width / 2 + (n - v.x) * px;
  const sy = (n: number): number => height / 2 + (n - v.y) * px;
  return {
    footNamed: got.footNamed === true, faceY: sy(b.y0), pxPerL: px, reachPx: reach * px,
    roundX: sx(round.x), roundY: sy(round.y), ringX: sx(ring.x), ringY: sy(ring.y),
    laneX: sx(lane.x), laneY0: sy(lane.y0), laneY1: sy(lane.y1), laneHalfPx: laneHalf * px,
    hazards: state.hazards.length,
  };
}

/**
 * For the measure of the ground effects' cap (dev/ground-cap.mjs; the lead's order of Dec 3, 2026, 2:51 PM
 * MT): the game's packs entered on this page, as the app enters them at boot and at a level's start
 * (src/world/index.ts, install: the painters named, the shared pack and the level's land's loaded), from
 * the site's own folder of packs. Gives what stood, the loads that failed, and which ground looks a
 * painter answers for now.
 * `from`: another folder of packs, for a SCRATCH pack of the page's own (dev/hoof-step.mjs --scratch: this
 * tree's parts packed anew into out/work/, where the game's committed pack holds no frame of a part yet).
 * Absent: the game's own folder, as the app enters it.
 */
async function enterWorld(level: string, from = '/assets/'): Promise<{ shared: boolean; land: boolean; faults: readonly string[]; painted: string[] }> {
  const door = installWorld(from);
  const shared = await door.ready;
  const land = await door.enter(level);
  return { shared, land, faults: door.faults(), painted: GROUND_SHAPE_LOOKS.filter((look) => lookFor('shape', look, 'base') !== null) };
}

/** A shape moved by (dx, dy): every place of it. */
function moved(shape: AnyShape, dx: number, dy: number): AnyShape {
  return shape.kind === 'capsule' ? { ...shape, x0: shape.x0 + dx, y0: shape.y0 + dy, x1: shape.x1 + dx, y1: shape.y1 + dy } : { ...shape, x: shape.x + dx, y: shape.y + dy };
}

/**
 * A dev scene (`which`: demo, or cap for the crowd the draw is timed at) with, as the only shapes of the
 * knight's weapons, the shapes a ride of the real rules held at one tick (`at`, with the knight at
 * `rider`), moved so that they lie about this scene's knight as they lay about the ride's, their ticks
 * kept as far from this state's tick as they were from the ride's. `bare`: no hazard, so nothing of
 * danger's lies near. `capped` false lays the ground looks plainly (view.ts, setGroundCapped): the red
 * control. Gives the parts of the picture with no shape of a weapon and with them, and the cap: the ground
 * looks' most, or the smoke's where a listed smoke of the Censer is among the shapes (`smoke` 1).
 */
function loadGroundCap(which: string, row: string, shapes: readonly WeaponShape[], rider: { x: number; y: number }, at: number, capped: boolean, bare: boolean): Record<string, number> {
  setGroundCapped(capped);
  load(which, row, 0);
  const state = need();
  const tick = state.clock.tick;
  const dx = state.rider.pos.x - rider.x;
  const dy = state.rider.pos.y - rider.y;
  if (bare) state.hazards = [];
  state.shapes = [];
  scene.tick(state, []);
  const without = sceneDev.show(0, 'none').parts;
  state.shapes = shapes.map((s) => ({ ...s, from: tick + (s.from - at), until: tick + (s.until - at), shape: moved(s.shape, dx, dy) }));
  scene.tick(state, []);
  const withAll = sceneDev.show(0, 'none').parts;
  // The most a pixel of the ground looks may read: the ground looks' own, and where a listed smoke of the
  // Censer stands (view.ts, SMOKE_LAYER: its painter says the word of R88) the smoke's, which is the greater.
  const smoke = state.shapes.some((s) => isSmokeLook(s.weapon) && lookFor('shape', s.weapon, s.form)?.dimInMark === true);
  return { shapes: state.shapes.length, groundShapes: state.shapes.filter((s) => GROUND_SHAPE_LOOKS.includes(s.weapon)).length, partsWithout: without, partsWith: withAll, most: smoke ? Math.max(groundAlphaMax(), smokeAlphaMax()) : groundAlphaMax(), smoke: smoke ? 1 : 0 };
}

/**
 * How strongly the ground looks of the loaded state lie over the ground, on every pixel of the canvas: the
 * picture's own things are not drawn, only the ground looks' box (view.ts, GROUND_LAYER), once over black
 * and once over white, and a pixel's opacity is 1 less (white - black) over the whole of a channel: what of
 * the ground under it the looks hide, whatever their colour and whether they add light. Gives the greatest
 * (the greatest channel of the greatest pixel, and the greatest mean of a pixel's three), how many pixels
 * the looks lie on, how many are over `over`, the parts shown in the box, and the place of the greatest.
 */
function groundOpacity(over: number): Record<string, number> {
  const { black, white, layer, smoke } = groundRead();
  const WHOLE = 255;
  // The parts shown in the ground looks' layer, and in the smoke's own where one stands (view.ts, SMOKE_LAYER).
  const out = { pixels: width * height, covered: 0, overCount: 0, greatest: 0, greatestMean: 0, x: -1, y: -1, layerParts: layer.children.filter((c) => c.visible).length + (smoke && smoke.visible ? smoke.children.filter((c) => c.visible).length : 0) };
  for (let i = 0; i < black.length; i += 4) {
    let most = 0;
    let sum = 0;
    for (let ch = 0; ch < 3; ch++) {
      const a = 1 - (white[i + ch]! - black[i + ch]!) / WHOLE;
      sum += a;
      if (a > most) most = a;
    }
    if (most <= 0) continue;
    out.covered++;
    if (most > over) out.overCount++;
    if (sum / 3 > out.greatestMean) out.greatestMean = sum / 3;
    if (most > out.greatest) {
      out.greatest = most;
      out.x = (i / 4) % width;
      // The graphics card counts the rows from the bottom.
      out.y = height - 1 - Math.floor(i / 4 / width);
    }
  }
  return out;
}

/** The ground looks of the loaded state alone, drawn over black and over white and read from the card (groundOpacity), and their layer. */
function groundRead(): { black: Uint8Array; white: Uint8Array; layer: Container; smoke: Container | null } {
  sceneDev.show(0, 'none');
  const box = scene.root.children[0] as Container;
  const layer = box.children.find((c) => c.label === GROUND_LAYER) as Container | undefined;
  if (!layer) throw new Error('The picture has no layer of the ground looks: the loaded state holds none');
  // The layer and what shows it: its box, and the cap's two turns and its picture about it (ground-cap.ts);
  // and the same of the Censer's smoke where one stands (view.ts, SMOKE_LAYER), which lies about the cap's.
  const kept: readonly string[] = [CAP_TURN, CAP_SHOWN, SMOKE_LAYER, SMOKE_TURN, SMOKE_SHOWN];
  const others = [...scene.root.children.filter((c) => c !== box), ...box.children.filter((c) => c !== layer && !kept.includes(c.label))].filter((c) => c.renderable);
  for (const c of others) c.renderable = false;
  const { gl, renderer } = stage;
  const read = (colour: number): Uint8Array => {
    renderer.background.color = colour;
    renderer.render(top);
    finish(stage);
    const px = new Uint8Array(width * height * 4);
    gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, px);
    return px;
  };
  const black = read(0x000000);
  const white = read(0xffffff);
  renderer.background.color = 0x000000;
  for (const c of others) c.renderable = true;
  return { black, white, layer, smoke: (box.children.find((c) => c.label === SMOKE_LAYER) as Container | undefined) ?? null };
}

/** The look of the smoke's probe that is not the smoke's: the first ground look of the list that is another. */
const SMOKE_PROBE_OTHER = GROUND_SHAPE_LOOKS.find((look) => !isSmokeLook(look))!;
/** The probe's mark: a round one about the knight, so many of the view's heights across (the page's own). */
const SMOKE_PROBE_MARK = 1 / 4;
/** How far from a pixel its neighbours are asked whether they lie in the mark too, in pixels: a pixel whose neighbours do not agree is the mark's edge. */
const SMOKE_PROBE_EDGE = 2;

/**
 * THE CENSER'S CAP ON THE PIXELS (dev/smoke-cap.mjs; kit/addenda/022 and 049; view.ts, SMOKE_LAYER). On the
 * loaded state: no hazard but one round mark about the knight (`marked`), and as the only shapes of the
 * knight's weapons one of the Censer's look (`what` smoke or both) and one of another ground look (`what`
 * other or both), each with a painter of the page's own that says the word of a listed look and lays one
 * flat round, WHOLE, over the whole window: the most a painter can ask. The ground looks alone are then
 * drawn over black and over white (groundRead) and every pixel's opacity read in whole steps of a channel
 * (the whole less (white - black), the greatest of the three): the least and the greatest outside the mark
 * and inside it as `sink.inMark` answers, and the greatest on the mark's edge (a pixel whose neighbours do
 * not agree). `sink.inMark` answers by the mark AS PAINTED (in-mark.ts, R87), so the marks' painter has to
 * stand (enterWorld): a stand-in mark is laid at the card's shape and the two differ by the outset.
 * The painters that stood before are put back, and the state's shapes and hazards.
 * Gives the readings and what the data allows, in steps: the smoke's most outside a mark, the ground looks'
 * most, and the share of the smoke's most inside a mark (not rounded).
 */
function smokeProbe(what: string, marked: boolean): Record<string, number> {
  if (what !== 'smoke' && what !== 'other' && what !== 'both') throw new Error(`smokeProbe: what is smoke, other or both, got ${what}`);
  const state = need();
  const tick = state.clock.tick;
  const reach = state.view.w + state.view.h;
  const painter: WorldPainter = Object.assign((it: Parameters<WorldPainter>[0], sink: Parameters<WorldPainter>[1]) => {
    sink.add('discBig', it.x, it.y, reach, reach, 0, PROBE_COLOUR, 1);
  }, { dimInMark: true as const });
  const looks = [...(what !== 'other' ? [SMOKE_LOOK] : []), ...(what !== 'smoke' ? [SMOKE_PROBE_OTHER] : [])];
  const before = looks.map((look) => lookFor('shape', look, 'base'));
  for (const look of looks) register('shape', look, 'base', painter);
  const keptShapes = state.shapes;
  const keptHazards = state.hazards;
  state.hazards = [];
  if (marked) addHazard(state, { ownerId: -1, owner: 'enemies', attack: 'the smoke probe\'s mark', class: 'Hit', phase: 'live', shape: { kind: 'circle', x: state.rider.pos.x, y: state.rider.pos.y, r: state.view.h * SMOKE_PROBE_MARK }, liveAt: tick, endAt: tick + 2, once: false, raw: 1, own: {} });
  state.shapes = looks.map((look, i): WeaponShape => ({ id: i + 1, slot: i, weapon: look, form: 'base', from: tick, until: tick + 1, phase: 'live', shape: { kind: 'circle', x: state.view.x, y: state.view.y, r: reach } }));
  scene.tick(state, []);
  const { black, white } = groundRead();
  const box = scene.root.children[0] as Container;
  const at = new Point();
  const inMark = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) inMark[y * width + x] = pixelInMark(box, at, x, y) ? 1 : 0;
  const WHOLE = 255;
  const out = { pixels: width * height, outCount: 0, inCount: 0, edgeCount: 0, outLeast: WHOLE, outMost: 0, inLeast: WHOLE, inMost: 0, inMostX: -1, inMostY: -1, edgeMost: 0, layers: 0, smokeMost: smokeAlphaMax() * WHOLE, groundMost: groundAlphaMax() * WHOLE, smokeInMark: smokeAlphaMax() * listedInMarkShare() * WHOLE };
  const d = SMOKE_PROBE_EDGE;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    // The graphics card counts the rows from the bottom.
    const i = ((height - 1 - y) * width + x) * 4;
    let steps = 0;
    for (let ch = 0; ch < 3; ch++) steps = Math.max(steps, WHOLE - (white[i + ch]! - black[i + ch]!));
    const here = inMark[y * width + x]!;
    const x0 = Math.max(0, x - d), x1 = Math.min(width - 1, x + d), y0 = Math.max(0, y - d), y1 = Math.min(height - 1, y + d);
    const edge = inMark[y0 * width + x0] !== here || inMark[y0 * width + x1] !== here || inMark[y1 * width + x0] !== here || inMark[y1 * width + x1] !== here
      || inMark[y * width + x0] !== here || inMark[y * width + x1] !== here || inMark[y0 * width + x] !== here || inMark[y1 * width + x] !== here;
    if (edge) { out.edgeCount++; if (steps > out.edgeMost) out.edgeMost = steps; }
    else if (here) { out.inCount++; if (steps > out.inMost) { out.inMost = steps; out.inMostX = x; out.inMostY = y; } if (steps < out.inLeast) out.inLeast = steps; }
    else { out.outCount++; if (steps > out.outMost) out.outMost = steps; if (steps < out.outLeast) out.outLeast = steps; }
  }
  out.layers = box.children.filter((c) => c.visible && (c.label === GROUND_LAYER || c.label === SMOKE_LAYER)).length;
  looks.forEach((look, i) => { if (before[i]) register('shape', look, 'base', before[i]!); else unregister('shape', look, 'base'); });
  state.shapes = keptShapes;
  state.hazards = keptHazards;
  scene.tick(state, []);
  return out;
}

/**
 * The demo state with two RAISED solids laid by hand as the field lays them (src/sim/field/barriers.ts; kinds.ts,
 * BARRIER; the lead's order of Dec 5, 2026, 3:56 AM MT): a round one, as the Battlement Gargoyle's fallen
 * block is, and a long one, as a row of Castellan Vane's pikes is, right and left of the knight. Their
 * lengths are the page's own, in the knight's radii, no number of the game. Gives their places in px.
 */
function loadBarriers(row: string): Record<string, number> {
  load('demo', row, 0);
  const state = need();
  const v = state.view;
  const r = settingNumber('rider_body_radius_L');
  const { x, y } = state.rider.pos;
  const until = state.clock.tick + devMarkTicks();
  const round = { x: x + r * BARRIER_AT.away, y: y - r * BARRIER_AT.up, r: r * BARRIER_AT.round };
  const long = { x: x - r * BARRIER_AT.away, y: y - r * BARRIER_AT.up, hx: r * BARRIER_AT.spine, hy: 0, r: r * BARRIER_AT.thick };
  state.field.barriers = [
    { id: -2, class: 'barrier', shape: { kind: 'capsule', ...long }, until, owner: 'boss' },
    { id: -1, class: 'barrier', shape: { kind: 'circle', ...round }, until, owner: 'boss' },
  ];
  state.clock.tick++;
  scene.tick(state, []);
  const px = Math.max(width / v.w, height / v.h);
  const sx = (n: number): number => width / 2 + (n - v.x) * px;
  const sy = (n: number): number => height / 2 + (n - v.y) * px;
  return { roundX: sx(round.x), roundY: sy(round.y), roundPx: round.r * px, longX: sx(long.x), longY: sy(long.y), longHalfPx: (long.hx + long.r) * px, longThickPx: long.r * px, barriers: state.field.barriers.length };
}
/**
 * The demo state with one enemy SHOT in flight laid by hand, as a Skirmisher's bolt is (a live capsule spent
 * by its first hit, from where it was to where it is: model.ts lists it as a missile), flying level toward
 * the knight from his right, a little above him. Its lengths are the page's own, in the knight's radii, no
 * number of the game. Gives its ground point, the place its missile is drawn (the plan's flight height up
 * the screen: kinds.ts, shotLiftL) and its radius, in px, in the picture laid at the tick's start.
 */
function loadShot(row: string): Record<string, number> {
  load('demo', row, 0);
  const state = need();
  const v = state.view;
  const r = settingNumber('rider_body_radius_L');
  const { x, y } = state.rider.pos;
  const tick = state.clock.tick;
  const at = { x: x + r * SHOT_AT.away, y: y - r * SHOT_AT.up, r: r * SHOT_AT.round };
  const shot = addHazard(state, {
    ownerId: -1, owner: 'enemies', attack: 'a shot of the dev page', class: 'Hit', phase: 'live',
    // The page's still is laid at the tick's start (png(0)): the missile is drawn where it was, `at`.
    shape: { kind: 'capsule', x0: at.x, y0: at.y, x1: at.x - r * SHOT_AT.step, y1: at.y, r: at.r },
    liveAt: tick, endAt: tick + devMarkTicks(), once: true, raw: 1, own: {},
  });
  state.clock.tick++;
  scene.tick(state, []);
  const px = Math.max(width / v.w, height / v.h);
  const sx = (n: number): number => width / 2 + (n - v.x) * px;
  const sy = (n: number): number => height / 2 + (n - v.y) * px;
  return { hazard: shot.id, groundX: sx(at.x), groundY: sy(at.y), drawnY: sy(at.y - shotLiftL()), radiusPx: at.r * px, liftPx: shotLiftL() * px };
}
/**
 * The demo state as a walled field with ONE gate in its upper wall and a gold-carrying body in the gate's
 * opening, running out (O1082; gate-leaving.ts): `steps` 0, the tick before the escape beat, the body alive
 * where the rules had it; `steps` n >= 1, the beat as the rules send it (the body out of the list on that
 * tick; plunderer.ts, escapes) and n - 1 ticks more. It is no ride of the rules: the wall stands a quarter
 * of the view's height over the middle and the gate a sixth of its width right of it, the page's own shares,
 * no number of the game; the gate is laid as the field lays one (a capsule whose flat inner face lies on the
 * bound's line; its width and its depth are the plan's). Gives, in px of the canvas, the line, the gate and
 * the place the body stood at on the tick before the beat.
 */
function loadGateLeaving(row: string, steps: number): Record<string, number> {
  load('demo', row, 0);
  const state = need();
  const v = state.view;
  const half = settingNumber('courtyard_size_L') / 2;
  const depth = settingNumber('camera_wall_overscan_L') / 2;
  const gateHalf = settingNumber('escape_gate_width_L') / 2 + depth;
  const run = settingNumber('speed_run') * settingNumber('knight_ride_speed_L_s');
  const y0 = v.y - v.h * GATE_AT.wallUp;
  const gx = v.x + v.w * GATE_AT.right;
  const b = { x0: v.x - half, x1: v.x + half, y0, y1: y0 + half * 2 };
  state.field.bounds = b;
  state.field.solids = [{ id: GATE_AT.id, class: MAP_GATE, shape: { kind: 'capsule', x: gx, y: y0 - depth, hx: gateHalf, hy: 0, r: depth } }];
  const on = (q: { x: number; y: number }): boolean => q.x >= b.x0 && q.x <= b.x1 && q.y >= b.y0 && q.y <= b.y1;
  const e = state.enemies.find((o) => o.carriesGold && o.form === 'regular')!;
  state.enemies = state.enemies.filter((o) => o === e || (on(o.pos) && Math.hypot(o.pos.x - gx, o.pos.y - y0) > gateHalf * GATE_AT.clear));
  state.field.props = state.field.props.filter((q) => on(q.pos));
  state.field.chests = state.field.chests.filter((q) => on(q.pos));
  state.field.gems = state.field.gems.filter((q) => on(q.pos));
  state.field.coins = state.field.coins.filter((q) => on(q.pos));
  state.field.pickups = state.field.pickups.filter((q) => on(q.pos));
  state.hazards = state.hazards.filter((h) => !('y' in h.shape) || h.shape.y > y0 + gateHalf * GATE_AT.clear);
  e.pos = { x: gx, y: y0 + e.radius * GATE_AT.inside };
  e.prev = { ...e.pos };
  e.vel = { x: 0, y: -run };
  state.clock.tick++;
  scene.tick(state, []);
  for (let i = 1; i <= steps; i++) {
    state.clock.tick++;
    if (i === 1) {
      state.enemies = state.enemies.filter((o) => o !== e);
      scene.tick(state, [{ type: 'enemyBeat', tick: state.clock.tick, id: e.id, body: e.body, beat: 'escape' }]);
    } else scene.tick(state, []);
  }
  const px = Math.max(width / v.w, height / v.h);
  const sx = (n: number): number => width / 2 + (n - v.x) * px;
  const sy = (n: number): number => height / 2 + (n - v.y) * px;
  return {
    lineY: sy(y0), gateX: sx(gx), gateHalfPx: gateHalf * px, depthPx: depth * 2 * px, radiusPx: e.radius * px,
    x: sx(e.pos.x), y: sy(e.pos.y), id: e.id,
  };
}
/**
 * For the sheet of a body of which only a sliver shows behind a standing solid (dev/behind-still.mjs; the
 * mapper's row O1264; the lead's sc167 of Dec 10, 2026, 4:45 AM MT, point 5: "Show me a sheet at two or three
 * shares on the stone and on the broken pillar before you fix the number"): the demo state emptied of bodies,
 * marks, solids and things, with ONE Small solid that wears the picture `frame` of the floors' rows
 * (src/world/floors/solids.ts: a Small solid wears the row of its id) and ONE Fodder body of land 1 straight
 * behind it, the two rounds touching, as the floors' builder laid them for his sheet of 4:41 AM MT. It is no
 * ride of the rules; where the two stand is the page's own, in shares of the view.
 * `share`: the share of the body's picture that may show and the body still counts as hidden, set on this
 * page's view (LevelView.bodySliverShare; the game sets it nowhere).
 * `parts`: `both`, or `body` or `solid` alone, or `none`: the same state with one or both left out, for the
 * measure of what the body paints and what of it is seen.
 * `aside`: how far to the right of the solid's middle the body stands, in radii of the solid (0: straight
 * behind it), so that more of it shows beside the solid.
 * Gives the places and the scale in px of the canvas, the share of the body's picture that shows as the scene
 * reckons it (found by halving, with models of the page's own: the least share at which the solid gives
 * way; 1 where it gives way at none), and whether the solid gives way at `share`.
 */
function loadBehind(row: string, frame: string, share: number, parts: string, aside = 0): Record<string, number | boolean | string> {
  if (!['both', 'body', 'solid', 'none'].includes(parts)) throw new Error(`There is no part "${parts}": the parts are both, body, solid, none`);
  const small = SOLIDS.filter((r) => r.class === BEHIND.class);
  const id = small.findIndex((r) => r.frame === frame);
  if (id < 0) throw new Error(`No Small solid wears "${frame}": the rows are ${small.map((r) => r.frame).join(', ')}`);
  load('demo', row, 0);
  const state = need();
  const v = state.view;
  state.enemies = [];
  state.hazards = [];
  state.shapes = [];
  state.field.props = [];
  state.field.chests = [];
  state.field.gems = [];
  state.field.coins = [];
  state.field.pickups = [];
  const r = settingNumber('prop_small_radius_L');
  const x = v.x + v.w * BEHIND.right;
  const y = v.y + v.h * BEHIND.down;
  const solid = { id, class: BEHIND.class, shape: solidCircle(x, y, r) };
  state.field.solids = [solid];
  const e = placeBody(state, PHASE_1_BODIES[0]!, x, y, {});
  e.pos = { x: x + aside * r, y: y - r - e.radius };
  e.prev = { ...e.pos };
  // The share that shows, as the scene reckons it: the least share at which the solid gives way.
  const givesAt = (at: number): boolean => {
    const model = new SceneModel();
    model.bodySliverShare = at;
    for (let i = 0; i < BEHIND.ticks; i++) {
      model.tick(state, []);
      state.clock.tick++;
    }
    return model.list(state, 1).some((it) => it.kind === 'solid' && it.id === id && it.gives?.gives === true);
  };
  let lo = 0;
  let hi = 1;
  const never = !givesAt(1 - 1 / (1 << BEHIND.halvings));
  const always = givesAt(0);
  for (let i = 0; i < BEHIND.halvings; i++) {
    const mid = (lo + hi) / 2;
    if (givesAt(mid)) hi = mid;
    else lo = mid;
  }
  const reckoned = never ? 1 : always ? 0 : hi;
  if (parts === 'solid' || parts === 'none') state.enemies = [];
  if (parts === 'body' || parts === 'none') state.field.solids = [];
  (scene as LevelView).bodySliverShare = share;
  scene.reset();
  const settle = ticksOf(solidGivesS()) + 1;
  for (let i = 0; i <= settle; i++) {
    scene.tick(state, []);
    if (i < settle) state.clock.tick++;
  }
  const px = Math.max(width / v.w, height / v.h);
  return {
    frame, share, parts, aside, reckoned, gives: !never && share >= reckoned,
    pxPerL: px, x: width / 2 + (x - v.x) * px, y: height / 2 + (y - v.y) * px,
    solidRadiusPx: r * px, bodyRadiusPx: e.radius * px, bodyFeetY: height / 2 + (e.pos.y - v.y) * px,
    body: e.body, tick: state.clock.tick,
  };
}
/** Where the page's solid stands, in shares of the view; the ticks a model of the page's own is shown before it is asked; the halvings of the search. The page's own. */
const BEHIND = { class: 'small', right: 1 / 4, down: 1 / 8, ticks: 3, halvings: 12 } as const;

/** Where the page's gate stands, in shares of the view, and how the body stands in it, in shares of its radius and of the gate's half length: the page's own. */
const GATE_AT = { wallUp: 1 / 4, right: 1 / 6, inside: 0.25, clear: 1.5, id: -7 } as const;

/**
 * The demo state with a RALLY's ring laid by hand about the demo's named elite, as the elites' Shield-Wall
 * Rally lays it (a hazard with the effect none, a whole circle; game-plan/ENEMIES-elites.md l.43), in its tell
 * or live, and a danger's tell that lies over its edge. `word`: the hazard prints the contract's neutral
 * mark `aura` with its own shape from its tell's first tick (R71), as the elites' rev of Dec 5, 2026 does;
 * false: no mark, as before that rev. It is no ride of the rules; the lengths are the page's own, in the
 * knight's radii, no number of the game (the card's reach is not read). Gives the places in px.
 */
function loadAura(row: string, word: boolean, live: boolean): Record<string, number> {
  load('demo', row, 0);
  const state = need();
  const v = state.view;
  const r = settingNumber('rider_body_radius_L');
  const tick = state.clock.tick;
  const span = devMarkTicks();
  const elite = state.enemies.find((e) => e.form === 'namedElite' && !e.gone)!;
  elite.pos = { x: state.rider.pos.x + r * AURA_AT.away, y: state.rider.pos.y - r * AURA_AT.up };
  elite.prev = { ...elite.pos };
  elite.vel = { x: 0, y: 0 };
  const shape = { kind: 'circle' as const, x: elite.pos.x, y: elite.pos.y, r: r * AURA_AT.reach };
  const ring = addHazard(state, {
    ownerId: elite.id, owner: 'enemies', attack: 'a rally of the dev page', class: 'Hit', effect: 'none', phase: live ? 'live' : 'tell',
    shape, liveAt: live ? tick : tick + span, endAt: tick + span * 2, once: false, own: {}, tellAt: tick - span,
    ...(word ? { mark: { kind: 'aura' as const, shape: { ...shape }, from: tick - span } } : {}),
  });
  const danger = addHazard(state, {
    ownerId: -1, owner: 'enemies', attack: 'a danger of the dev page', class: 'Hit', phase: 'tell',
    shape: { kind: 'circle', x: shape.x - shape.r, y: shape.y, r: r * AURA_AT.danger }, liveAt: tick + span, endAt: tick + span * 2, once: false, own: {}, tellAt: tick - span,
  });
  state.clock.tick++;
  scene.tick(state, []);
  const px = Math.max(width / v.w, height / v.h);
  return { ring: ring.id, danger: danger.id, x: width / 2 + (shape.x - v.x) * px, y: height / 2 + (shape.y - v.y) * px, reachPx: shape.r * px, dangerPx: r * AURA_AT.danger * px };
}
/** Where the page's rally lies and how large it and its danger mark are, in the knight's radii: the page's own. */
const AURA_AT = { away: 8, up: 2, reach: 6, danger: 2.5 } as const;
/**
 * The demo state with TWO danger marks in their tell laid by hand and bodies stood on their pale edges, for
 * the stills of the line over the bodies (R123; kit/addenda/029-the-pale-line-of-a-danger-mark.md): left, a
 * round mark no body made (the enemies' module's, of the field: its line whole) with three bodies on its
 * edge; right, a round mark a body made, that body on its edge (its line less the maker's laid box, rule 4)
 * and one other body on it. Each body stands with its feet a little past the edge, its picture across it. It is no ride of the rules; the lengths are the page's own, in the knight's
 * radii, no number of the game. Gives the two marks' places and reach in px. The switch is the page's
 * view's (sceneDev.markLine).
 */
function loadLined(row: string): Record<string, number> {
  load('demo', row, 0);
  const state = need();
  const v = state.view;
  const r = settingNumber('rider_body_radius_L');
  const tick = state.clock.tick;
  const span = devMarkTicks();
  state.hazards = [];
  const reach = r * LINE_AT.reach;
  const left = { x: state.rider.pos.x - r * LINE_AT.away, y: state.rider.pos.y - r * LINE_AT.up };
  const right = { x: state.rider.pos.x + r * LINE_AT.away, y: state.rider.pos.y - r * LINE_AT.up };
  const bodies = state.enemies.filter((e) => e.form === 'regular' && !e.gone).slice(0, LINE_AT.leftTurns.length + LINE_AT.rightTurns.length);
  const stand = (e: (typeof bodies)[number], c: { x: number; y: number }, turn: number): void => {
    // Its feet a little lower down the screen than the edge, so that its picture, which stands up from its feet, crosses the edge.
    const far = reach + Math.sign(Math.sin(turn * Math.PI * 2)) * e.radius * LINE_AT.past;
    e.pos = { x: c.x + Math.cos(turn * Math.PI * 2) * far, y: c.y + Math.sin(turn * Math.PI * 2) * far };
    e.prev = { ...e.pos };
    e.vel = { x: 0, y: 0 };
  };
  LINE_AT.leftTurns.forEach((turn, i) => stand(bodies[i]!, left, turn));
  LINE_AT.rightTurns.forEach((turn, i) => stand(bodies[LINE_AT.leftTurns.length + i]!, right, turn));
  const maker = bodies[LINE_AT.leftTurns.length]!;
  const mark = (c: { x: number; y: number }, ownerId: number): Hazard => addHazard(state, {
    ownerId, owner: 'enemies', attack: 'a mark of the dev page', class: 'Hit', phase: 'tell',
    shape: { kind: 'circle', x: c.x, y: c.y, r: reach }, liveAt: tick + span, endAt: tick + span * 2, once: false, own: {}, tellAt: tick - span,
  });
  const a = mark(left, -1);
  const b = mark(right, maker.id);
  state.clock.tick++;
  scene.tick(state, []);
  const px = Math.max(width / v.w, height / v.h);
  const sx = (n: number): number => width / 2 + (n - v.x) * px;
  const sy = (n: number): number => height / 2 + (n - v.y) * px;
  return { leftId: a.id, rightId: b.id, maker: maker.id, leftX: sx(left.x), leftY: sy(left.y), rightX: sx(right.x), rightY: sy(right.y), reachPx: reach * px, bodies: bodies.length };
}
/** Where the page's two lined marks lie about the knight and how large they are, in the knight's radii, where on each edge a body stands, in turns from the right, and how far past the edge its feet are, in its own radii: the page's own. */
const LINE_AT = { away: 7, up: 1, reach: 5, past: 1.5, leftTurns: [0.25, 0.15, 0.75], rightTurns: [0.25, 0.37] } as const;

/**
 * The demo state with a danger mark in its tell laid by hand AT EACH STANDING SOLID of the view (the nearest
 * to its middle first, LINE_SOLIDS.most at the most), so that the mark's pale edge runs through the solid's
 * foot and up across its picture: for the stills of the line's cut where a solid stands (stood-cut.ts; the
 * lead's ruling of Dec 5, 2026, 7:43 AM MT). It is no ride of the rules; the lengths are the page's own, in
 * the knight's radii, no number of the game. The state is then ticked until every solid has given way to
 * its mark as far as it will. Gives how many marks were laid and the first one's solid in px.
 * The switches are the page's view's (sceneDev.markLine, sceneDev.lineCut).
 */
function loadLinedSolids(row: string): Record<string, number> {
  load('demo', row, 0);
  const state = need();
  const v = state.view;
  const r = settingNumber('rider_body_radius_L');
  const tick = state.clock.tick;
  // As many ticks as a solid takes to give way whole, and one more (model.ts, decideGives): the picture a player has once the fade is over.
  const settle = ticksOf(solidGivesS()) + 1;
  const span = devMarkTicks() + settle;
  state.hazards = [];
  const reach = r * LINE_SOLIDS.reach;
  const stood = (state.field.solids ?? [])
    .filter((so) => so.class !== MAP_WALL && so.class !== MAP_GATE && Math.abs(so.shape.x - v.x) < v.w / 2 && Math.abs(so.shape.y - v.y) < v.h / 2)
    .sort((a, b) => Math.hypot(a.shape.x - v.x, a.shape.y - v.y) - Math.hypot(b.shape.x - v.x, b.shape.y - v.y) || a.id - b.id)
    .slice(0, LINE_SOLIDS.most);
  for (const so of stood) {
    addHazard(state, {
      ownerId: -1, owner: 'enemies', attack: 'a mark of the dev page', class: 'Hit', phase: 'tell',
      shape: { kind: 'circle', x: so.shape.x - reach, y: so.shape.y, r: reach }, liveAt: tick + span, endAt: tick + span * 2, once: false, own: {}, tellAt: tick - span,
    });
  }
  for (let i = 0; i < settle; i++) {
    state.clock.tick++;
    scene.tick(state, []);
  }
  const px = Math.max(width / v.w, height / v.h);
  const first = stood[0];
  return { marks: stood.length, reachPx: reach * px, firstX: first ? width / 2 + (first.shape.x - v.x) * px : -1, firstY: first ? height / 2 + (first.shape.y - v.y) * px : -1 };
}
/** How many solids of the view the page lays a lined mark at, and the mark's reach in the knight's radii: the page's own. */
const LINE_SOLIDS = { most: 4, reach: 4 } as const;

/** Where the page's shot lies and how large it is, in the knight's radii: the page's own. */
const SHOT_AT = { away: 6, up: 3, round: 0.3, step: 1.5 } as const;

/** Where the page's two barriers lie and how large they are, in the knight's radii: the page's own. */
const BARRIER_AT = { away: 9, up: 5, round: 2, spine: 3, thick: 0.75 } as const;

/** The look of the dim's probe (dimProbe): no weapon of the game bears it. */
const DIM_PROBE = 'the dim\'s probe';
/** The probe's colour, full in two channels and empty in one: no picture of the game lays it whole. */
const PROBE_RGB = [255, 0, 255] as const;
const PROBE_COLOUR = (PROBE_RGB[0] << 16) | (PROBE_RGB[1] << 8) | PROBE_RGB[2];

/** The loaded state drawn with the dim off or on (view.ts, setInMarkDim), and every pixel of the canvas read from the card. */
function readDim(on: boolean): Uint8Array {
  setInMarkDim(on);
  scene.draw(need(), 0);
  stage.renderer.render(top);
  finish(stage);
  const px = new Uint8Array(width * height * 4);
  stage.gl.readPixels(0, 0, width, height, stage.gl.RGBA, stage.gl.UNSIGNED_BYTE, px);
  return px;
}

/** Whether the middle of a pixel of the canvas lies in a mark as `sink.inMark` answered the last picture's painters (view.ts, inMarkOf). */
function pixelInMark(box: Container, at: Point, x: number, y: number): boolean {
  at.set(x + 1 / 2, y + 1 / 2);
  const l = box.toLocal(at, top);
  return (scene as LevelView).inMarkOf(l.x, l.y);
}

/**
 * R88's measure on the loaded state (dev/dim-proof.mjs): the picture with the dim off and with it on, pixel
 * by pixel. `differIn`, `differOut`: the pixels that differ, inside a mark as `sink.inMark` answers and
 * outside one; `sameIn`: the pixels inside a mark that are the same (no listed look lies there);
 * `darkerIn`, `brighterIn`: of those that differ inside, the ones where the sum of the three channels fell
 * and rose; `most`: the greatest change of a channel. The dim is left on, as the game has it.
 */
function dimCompare(): Record<string, number> {
  const off = readDim(false);
  const on = readDim(true);
  const box = scene.root.children[0] as Container;
  const at = new Point();
  const out = { pixels: width * height, inAll: 0, differIn: 0, differOut: 0, sameIn: 0, darkerIn: 0, brighterIn: 0, most: 0 };
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    // The graphics card counts the rows from the bottom.
    const i = ((height - 1 - y) * width + x) * 4;
    const d = Math.max(Math.abs(off[i]! - on[i]!), Math.abs(off[i + 1]! - on[i + 1]!), Math.abs(off[i + 2]! - on[i + 2]!));
    const inside = pixelInMark(box, at, x, y);
    if (inside) out.inAll++;
    if (d === 0) { if (inside) out.sameIn++; continue; }
    if (d > out.most) out.most = d;
    if (!inside) { out.differOut++; continue; }
    out.differIn++;
    const fell = off[i]! + off[i + 1]! + off[i + 2]! - on[i]! - on[i + 1]! - on[i + 2]!;
    if (fell > 0) out.darkerIn++;
    else if (fell < 0) out.brighterIn++;
  }
  return out;
}

/**
 * R88's probe on the loaded state (dev/dim-proof.mjs): one more shape of the knight's weapons, of a look
 * of the page's own whose painter says the word (WorldPainter.dimInMark) and lays one flat round of the
 * probe's colour, whole, over the whole window. With the dim off every pixel the probe shows on is the
 * probe's colour; with the dim on such a pixel is dimmed where the card's stencil says "in a mark". That is
 * set against `sink.inMark`'s answer for the pixel's middle (R87): `bothIn`, `bothOut` where the two agree,
 * `stencilOnly` and `inMarkOnly` where they do not, `notProbe` where something lies over the probe.
 * `png`: the picture with the probe and the dim on. The probe is taken away after, the dim left on.
 */
function dimProbe(): Record<string, number | string> {
  const state = need();
  const painter: WorldPainter = Object.assign((it: Parameters<WorldPainter>[0], sink: Parameters<WorldPainter>[1]) => {
    const r = state.view.w + state.view.h;
    sink.add('discBig', it.x, it.y, r, r, 0, PROBE_COLOUR, 1);
  }, { dimInMark: true as const });
  register('shape', DIM_PROBE, 'base', painter);
  const tick = state.clock.tick;
  const kept = state.shapes;
  const probe: WeaponShape = {
    id: kept.reduce((most, s) => Math.max(most, s.id), 0) + 1, slot: 0, weapon: DIM_PROBE, form: 'base', from: tick, until: tick + 1, phase: 'live',
    shape: { kind: 'circle', x: state.view.x, y: state.view.y, r: state.view.w + state.view.h },
  };
  state.shapes = [...kept, probe];
  scene.tick(state, []);
  const off = readDim(false);
  const on = readDim(true);
  const png = canvas.toDataURL('image/png');
  const box = scene.root.children[0] as Container;
  const at = new Point();
  const out = { pixels: width * height, bothIn: 0, bothOut: 0, stencilOnly: 0, inMarkOnly: 0, notProbe: 0 };
  const isProbe = (px: Uint8Array, i: number): boolean => px[i] === PROBE_RGB[0] && px[i + 1] === PROBE_RGB[1] && px[i + 2] === PROBE_RGB[2];
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const i = ((height - 1 - y) * width + x) * 4;
    if (!isProbe(off, i)) { out.notProbe++; continue; }
    const dimmed = !isProbe(on, i);
    const inside = pixelInMark(box, at, x, y);
    if (dimmed && inside) out.bothIn++;
    else if (!dimmed && !inside) out.bothOut++;
    else if (dimmed) out.stencilOnly++;
    else out.inMarkOnly++;
  }
  state.shapes = kept;
  unregister('shape', DIM_PROBE, 'base');
  scene.tick(state, []);
  return { ...out, png };
}

function need(): State {
  if (!shown) throw new Error('No dev scene is loaded: call sceneDev.load or sceneDev.startRun first');
  return shown;
}

/** Start a run of the real rules (the loop and the modules of the registry) in this window's view, for the dev rider (ride.ts). */
function startRun(row: string, seed: number, hudTopShare = 0, keptAlive = false): { view: { w: number; h: number } } {
  // The top HUD strip's share of the window's height, for the camera at a ring (work/CAMERA.md); 0 is none.
  // `keptAlive`: the contract's switch of a test (RunStart.keptAlive: the knight's health never falls under 1),
  // for a ride that must last its level; a script that asks it says so.
  replayInputs = null;
  run = createSim({ ...firstRideStart(), view: viewOf(width / height, undefined, hudTopShare), ...(keptAlive ? { keptAlive: true } : {}) }, seed, capRow(row), buildModules());
  scene.reset();
  shown = run.state;
  return { view: { w: run.state.view.w, h: run.state.view.h } };
}

/**
 * Ride the run on to a stop: `seconds` of the rules' world clock, or the first boss's ring locked,
 * `seconds` more of the fight, and then the first tick with a hit shape of the boss on the ground. The scene is ticked with every step's events, as the app ticks it.
 */
function rideTo(stop: 'clock' | 'ring' | 'rally' | 'helpers' | 'eventRing' | 'ambush' | 'bossWarning' | 'locked' | 'bossDead' | 'windUp', seconds: number): Record<string, number | string | boolean> {
  if (!run) throw new Error('No run is started: call sceneDev.startRun first');
  if (stop === 'windUp') return rideToWindUp(run, seconds);
  const sim = run;
  const hz = settingNumber('sim_step_hz');
  // The most steps a stop may take: the level's whole length twice over, overlays included.
  const most = 2 * hz * firstLevelLengthS();
  let lockedAt = -1;
  let helpersAt = -1;
  let warnedAt = -1;
  let deadAt = -1;
  const killsAtStart = sim.state.stats.bossKillTicks.length;
  const until = (state: State): boolean => {
    if (stop === 'locked') {
      // `seconds` after the ring locked, whatever stands on the ground: the wall's rise.
      if (lockedAt < 0 && state.boss?.ring?.locked) lockedAt = state.clock.tick;
      return lockedAt >= 0 && state.clock.tick >= lockedAt + seconds * hz;
    }
    if (stop === 'bossDead') {
      // `seconds` after a boss's death (the count of the rules' kills grew): the band's fade.
      if (deadAt < 0 && state.stats.bossKillTicks.length > killsAtStart) deadAt = state.clock.tick;
      return deadAt >= 0 && state.clock.tick >= deadAt + seconds * hz;
    }
    if (stop === 'bossWarning') {
      // The boss's warning (the ring not yet locked), `seconds` after its first tick.
      if (warnedAt < 0 && state.boss?.stage === 'warning') warnedAt = state.clock.tick;
      return warnedAt >= 0 && state.clock.tick >= warnedAt + seconds * hz;
    }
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
    warnings: st.hazards.filter((h) => isNeutralHazard(h)).length, bossHazards: st.hazards.filter((h) => h.owner === 'boss').length, gems: st.field.gems.length, helpers: st.enemies.filter((e) => e.form === 'helper' && !e.gone).length,
    helperRadius: st.enemies.find((e) => e.form === 'helper' && !e.gone)?.radius ?? 0, helperBody: st.enemies.find((e) => e.form === 'helper' && !e.gone)?.body ?? '', hp: st.rider.hp, boss: st.boss ? st.boss.stage : 'none',
    ringLocked: Boolean(st.boss?.ring?.locked), overlay: st.run.overlay ? st.run.overlay.kind : 'none', runEnd: st.run.end ? st.run.end.route : 'none',
    // The rectangle the rules show, and their zoom where the view carries one (work/CAMERA.md).
    viewW: st.view.w, viewH: st.view.h, zoom: zoomOf(st), pxPerL: Math.max(width / st.view.w, height / st.view.h),
    ringR: st.boss?.ring ? st.boss.ring.r : 0, ringDx: st.boss?.ring ? st.boss.ring.x - st.view.x : 0, ringDy: st.boss?.ring ? st.boss.ring.y - st.view.y : 0,
  };
}

/** Who wrote the acts of the run shown: the rules (Enemy.act of the contract), or the dev page from the body's machine where the rules write none. */
let actBy: 'none' | 'rules' | 'dev' = 'none';
const devActs = new WeakSet<object>();
const devActOf = new Map<number, { st: string; until: number; since: number }>();

/**
 * The dev page's stand-in for a rule not yet on the main it is built from: where no body of the run carries
 * an `act` of the rules' own, each body's act is written from its machine (Enemy.ai of src/sim/enemies: the
 * word of its phase, the tick it ends, the locked bearing), as the contract says the rules will write it
 * (src/sim/contract/types.ts, EnemyAct). `since` is the tick the page first saw the phase. Once the rules
 * write an act the page writes none. For a still alone; nothing of the scene reads the machine.
 */
function standInActs(state: State): void {
  if (actBy === 'rules') return;
  const tick = state.clock.tick;
  for (const e of state.enemies) {
    if (e.act && !devActs.has(e.act)) { actBy = 'rules'; return; }
  }
  for (const e of state.enemies) {
    const ai = e.ai as { st?: unknown; until?: unknown; dx?: unknown; dy?: unknown };
    if (typeof ai.st !== 'string' || typeof ai.until !== 'number' || typeof ai.dx !== 'number' || typeof ai.dy !== 'number') continue;
    if (ai.st !== 'move' && ai.st !== 'tell' && ai.st !== 'strike' && ai.st !== 'recover') continue;
    let seen = devActOf.get(e.id);
    if (!seen || seen.st !== ai.st || seen.until !== ai.until) {
      seen = { st: ai.st, until: ai.until, since: tick };
      devActOf.set(e.id, seen);
    }
    const act: EnemyAct = { state: ai.st, since: seen.since, until: ai.st === 'move' ? tick : ai.until, card: '', dir: { x: ai.dx, y: ai.dy } };
    devActs.add(act);
    e.act = act;
    actBy = 'dev';
  }
}

/** The body whose wind-up the still waits for, by its data id; '' for any. */
let windBody = '';
/** True where the ride stops on a tell's first tick with no walking body asked for (the strip of a whole tell); else it stops on the wound-up pose beside a walking one. */
let windFirst = false;
/** The body the ride stopped on: the one `windStep` follows. */
let windId = -1;
/** True where the still's body must not have been hurt since its tell began (the marks of a hit lie over a body and hide it). */
let windUnhurt = false;
/** Each body's health as the page last saw it, and the tick it last fell. */
const hurtOf = new Map<number, { hp: number; at: number }>();

function noteHurt(state: State): void {
  for (const e of state.enemies) {
    const seen = hurtOf.get(e.id);
    if (!seen) hurtOf.set(e.id, { hp: e.hp, at: -1 });
    else if (e.hp < seen.hp) { seen.hp = e.hp; seen.at = state.clock.tick; }
  }
}

/** The clear space the still's two bodies keep from the window's edge, and the most they stand apart, in the walking body's radii: the page's own framing. */
const WIND_STILL = { edge: 4, apart: 14 } as const;

/**
 * Ride on, from `seconds` of the clock, to the first tick at which a regular stands wound up in a tell (past
 * windReachedShare() of it) with another of its body walking near it, both well inside the window. Returns
 * where the two stand on the canvas, in pixels, for the still's crop.
 */
function rideToWindUp(sim: Sim, seconds: number): Record<string, number | string | boolean> {
  const hz = settingNumber('sim_step_hz');
  const most = 2 * hz * firstLevelLengthS();
  let pair: { tell: number; walk: number } | null = null;
  const px = (state: State): number => Math.max(width / state.view.w, height / state.view.h);
  const at = (state: State, x: number, y: number): { x: number; y: number } => ({ x: width / 2 + (x - state.view.x) * px(state), y: height / 2 + (y - state.view.y) * px(state) });
  const inside = (state: State, x: number, y: number, r: number): boolean => {
    const p = at(state, x, y);
    const edge = WIND_STILL.edge * r * px(state);
    return p.x > edge && p.x < width - edge && p.y > edge && p.y < height - edge;
  };
  const until = (state: State): boolean => {
    if (state.clock.tick < seconds * hz || state.run.overlay !== null) return false;
    for (const e of state.enemies) {
      const act = e.act;
      if (!act || act.state !== 'tell' || e.gone || !WIND_UP_FORMS.includes(e.form) || (windBody !== '' && e.body !== windBody) || !inside(state, e.pos.x, e.pos.y, e.radius)) continue;
      if (windFirst) {
        // A tell seen on its first tick: the rules write `since` as the tick it began, the page's stand-in as the tick it first saw it.
        if (state.clock.tick - act.since > 1) continue;
        pair = { tell: e.id, walk: e.id };
        return true;
      }
      if (state.clock.tick - act.since < (act.until - act.since) * windReachedShare()) continue;
      if (windUnhurt && (hurtOf.get(e.id)?.at ?? -1) >= act.since) continue;
      const near = state.enemies.find((o) => o.id !== e.id && o.body === e.body && !o.gone && (!o.act || o.act.state === 'move') && Math.hypot(o.vel.x, o.vel.y) > 0
        && Math.hypot(o.pos.x - e.pos.x, o.pos.y - e.pos.y) < WIND_STILL.apart * e.radius && inside(state, o.pos.x, o.pos.y, o.radius));
      if (near) { pair = { tell: e.id, walk: near.id }; return true; }
    }
    return false;
  };
  const out = rideUntil(sim, hz, most, until, (state, events) => { standInActs(state); noteHurt(state); scene.tick(state, events); });
  const st = sim.state;
  const found = pair as { tell: number; walk: number } | null;
  const tell = found ? st.enemies.find((e) => e.id === found.tell) : undefined;
  const walk = found ? st.enemies.find((e) => e.id === found.walk) : undefined;
  if (!tell || !walk || !tell.act) return { end: out.end === 'reached' ? 'stepCap' : out.end, steps: out.steps, tick: st.clock.tick, clockS: st.clock.tick / hz, actBy };
  windId = tell.id;
  const a = at(st, tell.pos.x, tell.pos.y);
  const b = at(st, walk.pos.x, walk.pos.y);
  return {
    end: out.end, steps: out.steps, tick: st.clock.tick, clockS: st.clock.tick / hz, actBy, pxPerL: px(st), enemies: st.enemies.length,
    body: tell.body, form: tell.form, radiusL: tell.radius, card: tell.act.card, tellTicks: tell.act.until - tell.act.since, tellRun: st.clock.tick - tell.act.since,
    dirX: tell.act.dir.x, dirY: tell.act.dir.y, tellX: a.x, tellY: a.y, walkX: b.x, walkY: b.y, walkForm: walk.form, hazardsOfIt: st.hazards.filter((h) => h.owner === 'enemies' && h.ownerId === tell.id).length,
  };
}

/**
 * One more tick of the ride (the rules stepped with the dev rider, the scene ticked), and where the body the
 * ride stopped on stands on the canvas at the tick's own picture (alpha 0), with what it does: for the strip
 * of a tell, tick by tick.
 */
function windStep(): Record<string, number | string | boolean> {
  if (!run) throw new Error('windStep: no run is started');
  const hz = settingNumber('sim_step_hz');
  rideUntil(run, hz, 1, () => false, (state, events) => { standInActs(state); scene.tick(state, events); });
  return windNow(run.state);
}

/**
 * THE BAR'S CLIP (dev/bar-clip.mjs; the lead's order of Dec 6, 2026, 3:15 AM MT, point 2): the run in hand
 * ridden on by the dev rider, from `seconds` of the clock, to the first tick of a tell of the body `body`
 * (its data id) whose card's name holds `card`, the body standing inside the window by `edge` of its radii.
 * The body is then the one followed (windNow). The rules' own acts alone: no stand-in act is laid.
 */
function barClipTo(body: string, card: string, seconds: number, edge: number): Record<string, number | string | boolean> {
  if (!run) throw new Error('barClipTo: no run is started');
  const hz = settingNumber('sim_step_hz');
  const most = 2 * hz * firstLevelLengthS();
  let found = -1;
  const until = (state: State): boolean => {
    if (state.clock.tick < seconds * hz || state.run.overlay !== null) return false;
    const px = Math.max(width / state.view.w, height / state.view.h);
    for (const e of state.enemies) {
      const act = e.act;
      if (!act || e.gone || e.body !== body || act.state !== 'tell' || !act.card.includes(card) || state.clock.tick - act.since > 1) continue;
      const x = width / 2 + (e.pos.x - state.view.x) * px;
      const y = height / 2 + (e.pos.y - state.view.y) * px;
      const room = edge * e.radius * px;
      if (x <= room || x >= width - room || y <= room || y >= height - room) continue;
      found = e.id;
      return true;
    }
    return false;
  };
  const out = rideUntil(run, hz, most, until, (state, events) => scene.tick(state, events));
  if (found < 0) return { end: out.end === 'reached' ? 'stepCap' : out.end, steps: out.steps, tick: run.state.clock.tick, gone: true };
  windId = found;
  return { end: out.end, steps: out.steps, id: found, ...windNow(run.state), ...turnFacts(run.state) };
}

/** One more tick of the bar's clip (the dev rider, the rules' own acts, the scene ticked), then the followed body. */
function barClipStep(): Record<string, number | string | boolean> {
  if (!run) throw new Error('barClipStep: no run is started');
  rideUntil(run, settingNumber('sim_step_hz'), 1, () => false, (state, events) => scene.tick(state, events));
  return { ...windNow(run.state), ...turnFacts(run.state) };
}

/** The body the bar's clip follows from here on, by its id (a second ride of the same seed, begun before its tell). */
function barClipFollow(id: number): void {
  windId = id;
}

/** The other way of a bar over a body on this page's model (model.ts, barHeldDev): held at its rest in every pose, or the game's. */
function barHeld(on: boolean): boolean {
  const model = (scene as unknown as { model: { barHeldDev: boolean } }).model;
  model.barHeldDev = on;
  return model.barHeldDev;
}

/**
 * A STAND-IN OF THIS PAGE FOR A SHEET, never the game's (the lead's order of Dec 6, 2026, 9:45 AM MT: the
 * Captain's small bar and his Rally's aura, "the cue's radius clear of the bar by a named gap, or the bar's
 * place; then ONE sheet of both ways"): the small health bar of the body `id` is laid `dropL` lower in this
 * page's pictures than the game lays it, 0 for the game's own. The model is not touched: the list it gives the view is moved
 * on its way. What a sheet says of it is read back from the drawn picture.
 */
let barDropL = 0;
let barDropId = -1;
function barDrop(id: number, dropL: number): number {
  const model = (scene as unknown as { model: { list: (state: State, alpha: number) => readonly DrawItem[]; listOfTheGame?: (state: State, alpha: number) => readonly DrawItem[] } }).model;
  if (model.listOfTheGame === undefined) {
    const game = model.list.bind(model);
    model.listOfTheGame = game;
    model.list = (state, alpha) => {
      const out = game(state, alpha);
      if (barDropL !== 0) for (const it of out) if (it.kind === 'health' && it.id === barDropId) (it as { y: number }).y += barDropL;
      return out;
    };
  }
  barDropL = dropL;
  barDropId = id;
  return barDropL;
}

/**
 * `n` more ticks of the run in hand, the dev rider riding (ride.ts) and the scene ticked with each step's
 * events as the app ticks it; no picture is drawn. For the times of a real ride step by step (flash-ride.mjs):
 * what stood after them.
 */
function rideSteps(n: number): Record<string, number | string> {
  if (!run) throw new Error('rideSteps: no run is started');
  const out = rideUntil(run, settingNumber('sim_step_hz'), n, () => false, (state, events) => scene.tick(state, events));
  const st = run.state;
  return { end: out.end, tick: st.clock.tick, enemies: st.enemies.filter((e) => !e.gone).length, hazards: st.hazards.length, overlay: st.run.overlay ? st.run.overlay.kind : 'none' };
}

function windNow(st: State): Record<string, number | string | boolean> {
  const e = st.enemies.find((o) => o.id === windId);
  const tick = st.clock.tick;
  if (!e || e.gone) return { tick, gone: true, state: 'gone', since: 0, until: 0, x: 0, y: 0 };
  const px = Math.max(width / st.view.w, height / st.view.h);
  // Alpha 0 is the picture of the tick before's place (the scene draws between `prev` and `pos`); the view is the rules' own.
  return {
    tick, gone: false, state: e.act ? e.act.state : 'none', since: e.act ? e.act.since : 0, until: e.act ? e.act.until : 0,
    x: width / 2 + (e.prev.x - st.view.x) * px, y: height / 2 + (e.prev.y - st.view.y) * px, hp: e.hp, riderHp: st.rider.hp,
    // How far the knight stands from the body, across and down the screen, in L (the strip keeps a tell he does not stand over).
    riderDx: st.rider.pos.x - e.pos.x, riderDy: st.rider.pos.y - e.pos.y,
    hazardsOfIt: st.hazards.filter((h) => h.owner === 'enemies' && h.ownerId === e.id).length,
  };
}

/** The inputs of the stored ride in hand by the tick the rules read them at (the run's gate tick); null where the dev rider rides. */
let replayInputs: Map<number, InputBody[]> | null = null;

/**
 * Start a stored ride (a replay file of judged/ or replays/) on the real rules, with the file's own start, seed
 * and row: the picture of a tick of a ride the count read (turn-strip.mjs). The page's window must be the ride's.
 */
function startReplay(file: ReplayFile): { view: { w: number; h: number }; steps: number } {
  run = createSim(file.start, file.seed, file.capRow, buildModules());
  replayInputs = new Map();
  for (const input of file.inputs) {
    const list = replayInputs.get(input.tick);
    if (list) list.push(input as unknown as InputBody);
    else replayInputs.set(input.tick, [input as unknown as InputBody]);
  }
  scene.reset();
  shown = run.state;
  return { view: { w: run.state.view.w, h: run.state.view.h }, steps: file.steps };
}

/**
 * THE AIM'S RIDE (the lead's order of Dec 5, 2026, 10:01 PM MT: "a still of each forward weapon riding up,
 * down and aslant"): a run of the real rules on which the knight carries ONE weapon, laid into his build as
 * the weapons' own tests lay it (tests/sim/weapons/made_loop.ts, `made`: the slot, then the weapons' rebuild),
 * and is handed ONE steering input, (sx, sy) of -1, 0 or 1 a side, by the steering's grid. `line`: a line of
 * the mount's mutation instead of a weapon (its stage `stage` laid, as the script asks; the starter kept). The knight is kept
 * alive (RunStart.keptAlive). The ride goes on to the first tick on which a shape of the weapon (`look`: the
 * word its shapes carry; `phase` and `kind`: the phase and the shape's kind asked of it, '' for any) stands from its `from` to its `until`,
 * both counted, and half its time has run, or `linger` ticks of it, whichever is first; or
 * `most` steps. A hand of cards met on the way is answered by its first card. What it gives: the tick, the
 * shape's kind and the way it points, the way the scene reads (aim.ts), the side his picture shows, and his
 * place on the canvas. A page's ride for a still: nothing of it is the game's.
 */
function aimRide(row: string, seed: number, weapon: string, form: string, line: string, stage: number, look: string, phase: string, kind: string, sx: number, sy: number, most: number, linger: number): Record<string, number | string | boolean> {
  const modules = buildModules();
  replayInputs = null;
  run = createSim({ ...firstRideStart(), view: viewOf(width / height), keptAlive: true }, seed, capRow(row), modules);
  const { state, ctx } = run;
  if (line !== '') {
    state.build.mutation[line] = stage;
  } else {
    const first = state.build.weapons[0];
    if (!first) throw new Error('aimRide: the first Ride carries no starter weapon');
    // A base weapon at the starter's own rank; a fusion or an evolved one at the rank cap, as the plan's check carries it.
    const rank = form === 'base' ? first.rank : settingNumber('rank_cap');
    state.build.weapons = [{ item: weapon as typeof first.item, rank, form: form as typeof first.form, since: state.clock.tick, own: {} }];
  }
  modules.weapons.rebuild(state, ctx);
  scene.reset();
  shown = state;
  let steps = 0;
  let found: WeaponShape | undefined;
  for (; steps < most && state.run.end === null; steps++) {
    const overlay = state.run.overlay;
    const inputs: InputBody[] = steps === 0 ? [{ type: 'steer', x: sx * STEER_GRID, y: sy * STEER_GRID }]
      : overlay && overlay.kind === 'hand' && state.run.gateTick >= overlay.inputFrom ? [{ type: 'pick', position: 0 }] : [];
    const report = run.step(inputs);
    scene.tick(state, report.events);
    const now = state.clock.tick;
    found = state.shapes.find((w) => w.weapon === look && (phase === '' || w.phase === phase) && (kind === '' || w.shape.kind === kind) && w.from <= now && now <= w.until && now - w.from >= Math.min(linger, Math.floor((w.until - w.from) / 2)));
    if (found) break;
  }
  const r = state.rider;
  const way = wayForward(state);
  // His place on the canvas at the tick's own picture (alpha 1), for the sheet's cut.
  const perL = Math.max(width / state.view.w, height / state.view.h);
  const p = { x: width / 2 + (r.pos.x - state.view.x) * perL, y: height / 2 + (r.pos.y - state.view.y) * perL };
  const sh = found?.shape;
  const points = !sh ? NaN : sh.kind === 'sector' ? sh.dir : sh.kind === 'capsule' ? Math.atan2(sh.y1 - sh.y0, sh.x1 - sh.x0) : NaN;
  return {
    found: found !== undefined, steps, tick: state.clock.tick, kind: sh ? sh.kind : '', phase: found ? found.phase : '', points,
    wayX: way.x, wayY: way.y, wayAngle: aimAngle(state), side: r.facing, x: p.x, y: p.y, pxPerL: perL, zoom: state.view.zoom,
    shapes: state.shapes.filter((w) => w.weapon === look).length, enemies: state.enemies.length, overlay: state.run.overlay ? state.run.overlay.kind : '',
  };
}

/** The role a Runner's fight is named by in the levels' table (src/data/levels.ts, Fight.role). */
const RUNNER_ROLE = 'Runner';

/**
 * THE FOX'S TRAIL'S RIDE (dev/fox-trail-still.mjs; the lead's order of Dec 6, 2026, 1:47 PM MT: "one still"):
 * a run of the real rules on the level of the Fox's fight (the land of the signature, src/sim/boss/
 * runner-la1.ts, headOff; its Runner that is no stronger form), the fights before it marked done and the
 * wave's clock put one tick before it (the recipe of tests/scenes/level/fox-trail.test.ts), the knight kept
 * alive, ridden by the dev rider to the first tick on which the fight's bag holds a trail of `places` places
 * at the least and the Runner's body and the trail's far end both stand in the window, `edge` of his radii
 * inside it; or `most` steps. What it gives: the level, the tick, how many places the trail holds, and where
 * the Runner, the trail's far end and the knight stand on the canvas at the tick's own picture (alpha 1).
 * A page's ride for a still: nothing of it is the game's.
 */
function foxRide(row: string, seed: number, hudTopShare: number, places: number, edge: number, most: number): Record<string, number | string | boolean> {
  const land = levels.find((l) => l.number === headOff().land);
  const lv = land?.levels.find((l) => l.fights.some((f) => f.role === RUNNER_ROLE && !f.strongerForm));
  if (!land || !lv) throw new Error('foxRide: the data holds no fight of the Fox');
  const fightAt = lv.fights.findIndex((f) => f.role === RUNNER_ROLE && !f.strongerForm);
  const level = `LA${land.number}.${lv.level}` as ReturnType<typeof firstRideStart>['level'];
  // The page's own sim of the fight, made anew for each ride the rule asks (fox-ride.ts, foxRideOf).
  const make = (): Sim => {
    replayInputs = null;
    run = createSim({ ...firstRideStart(), level, firstRun: false, view: viewOf(width / height, undefined, hudTopShare), keptAlive: true }, seed, capRow(row), buildModules());
    run.state.fightsDone = lv.fights.map((_, i) => i).filter((i) => i < fightAt);
    run.state.clock.wave = ticksOf(run.data.level(level).fights[fightAt]!.atS) - 1;
    scene.reset();
    shown = run.state;
    return run;
  };
  const win = { width, height };
  const out = foxRideOf(make, { ...win, places, edge, most, hz: settingNumber('sim_step_hz') }, (st, events) => scene.tick(st, events));
  const state = out.sim.state;
  const perL = (): number => foxPerL(state, win);
  const on = (x: number, y: number): { x: number; y: number } => foxOn(state, win, x, y);
  const fight = state.boss;
  const trail = foxTrailOf(fight) ?? [];
  const body = fight ? state.enemies.find((e) => e.id === fight.enemyId) : undefined;
  const far = trail.length > 0 ? trail[trail.length - 1]! : { x: NaN, y: NaN };
  const b = body ? on(body.pos.x, body.pos.y) : { x: NaN, y: NaN };
  const f = on(far.x, far.y);
  const k = on(state.rider.pos.x, state.rider.pos.y);
  return {
    found: out.found, whole: out.whole, end: out.end, steps: out.steps, level, tick: state.clock.tick, places: trail.length, zoom: state.view.zoom, pxPerL: perL(),
    runnerX: b.x, runnerY: b.y, runnerR: body ? body.radius : 0, farX: f.x, farY: f.y, knightX: k.x, knightY: k.y,
    stage: fight ? fight.stage : 'none', hazards: state.hazards.length, enemies: state.enemies.length,
  };
}

/**
 * THE KNIGHT'S DEATH INSIDE HIS OWN FIREBALL'S BLAST (the mapper's row O1831; death-fire-still.mjs): a run of
 * the real rules on the first level, on which the knight carries the Fireball beside his starter from the
 * first tick (laid into his build as aimRide lays a weapon: the slot, then the weapons' rebuild) and is NOT
 * kept alive. The stick is never touched (death-fire.ts, standInputs). Seed after seed from `seed`, `seeds`
 * at the most, each for `most` steps: to the first on which he is felled with a blast about his own place.
 * What it gives: whether one was found, its seed, the step and the tick of the end, the blasts about him,
 * the weapons he carried, his place on the canvas and the widest such blast in px, and whether a painter of
 * src/world/ answers the blast. A page's ride for a still: nothing of it is the game's.
 */
function deathFireRide(row: string, seed: number, seeds: number, most: number, hudTopShare: number): Record<string, number | string | boolean> {
  const make = (s: number): Sim => {
    const modules = buildModules();
    replayInputs = null;
    run = createSim({ ...firstRideStart(), view: viewOf(width / height, undefined, hudTopShare), keptAlive: false }, s, capRow(row), modules);
    const first = run.state.build.weapons[0];
    if (!first) throw new Error('deathFireRide: the first Ride carries no starter weapon');
    run.state.build.weapons.push({ item: FIREBALL_LOOK as typeof first.item, rank: first.rank, form: 'base', since: run.state.clock.tick, own: {} });
    modules.weapons.rebuild(run.state, run.ctx);
    scene.reset();
    shown = run.state;
    return run;
  };
  deathFireUnder(true);
  const out = deathFireRideOf(make, { seed, seeds, most, hz: settingNumber('sim_step_hz') }, (st, events) => scene.tick(st, events));
  const state = out.sim.state;
  const v = state.view;
  const px = Math.max(width / v.w, height / v.h);
  const me = state.rider.pos;
  let reach = 0;
  for (const sh of state.shapes) {
    if (sh.weapon !== FIREBALL_LOOK || sh.shape.kind !== 'circle') continue;
    const far = Math.hypot(sh.shape.x - me.x, sh.shape.y - me.y);
    if (far <= sh.shape.r) reach = Math.max(reach, far + sh.shape.r);
  }
  return {
    found: out.found, seed: out.seed, tried: out.tried, end: out.end, steps: out.steps, tick: state.clock.tick, gateTick: state.run.gateTick, blasts: out.blasts,
    weapons: state.build.weapons.map((w) => `${w.item} ${w.form} ${w.rank}`).join(', '), level: String(firstRideStart().level),
    x: width / 2 + (me.x - v.x) * px, y: height / 2 + (me.y - v.y) * px, pxPerL: px, reachPx: reach * px, riderPx: riderRadius() * px,
    painted: lookFor('shape', FIREBALL_LOOK, 'base') !== null,
  };
}

/**
 * THE HELPERS' PAGE RIDE (the mapper's row O665; helper-ride-page.mjs): a run of the real rules on `level`, a
 * level whose fight calls helpers, not a first run, the knight kept alive (RunStart.keptAlive) and standing
 * (death-fire.ts, standInputs), to the first step on which `enough` strikes of helpers were seen with their
 * tell in the picture, the run's end, or `most` steps (0: `lengths` times the level's own length). The list
 * read is this page's scene's own, the model the view draws from. What it gives: how the ride ended, its
 * steps and tick, the strikes, the tells left unwarned, and the rows by body and card (helper-ride.ts, helperRows). A page's ride for
 * a measure: nothing of it is the game's, and no picture is drawn.
 */
function helperRide(row: string, level: string, seed: number, most: number, lengths: number, enough: number): Record<string, unknown> {
  const lv = level as ReturnType<typeof firstRideStart>['level'];
  replayInputs = null;
  run = createSim({ ...firstRideStart(), level: lv, firstRun: false, view: viewOf(width / height), keptAlive: true }, seed, capRow(row), buildModules());
  scene.reset();
  shown = run.state;
  const steps = most > 0 ? most : lengths * run.ctx.ticks(run.data.level(lv).lengthS);
  const model = (scene as unknown as { model: { list(state: State, alpha: number): readonly DrawItem[] } }).model;
  const out = helperRideOf(run, { most: steps, enough, hz: settingNumber('sim_step_hz') }, (st, a) => model.list(st, a), (st, events) => scene.tick(st, events));
  // A tell the picture held with neither a mark on the floor nor the wind-up: the fault of O665, counted for the script.
  const unwarned = out.strikes.filter((s) => s.tell !== null && s.tell.listed && !s.tell.marked && !s.tell.wound).length;
  return { level, seed, most: steps, enough, end: out.end, steps: out.steps, tick: out.tick, strikes: out.strikes.length, seen: helperStrikesSeen(out.strikes), unwarned, rows: helperRows(out.strikes) };
}

/**
 * The RED CONTROL of deathFireRide's stills: `under` false takes the Fireball's circle out of the list of the
 * shapes under the knight on this page alone (kinds.ts, SHAPES_UNDER_THE_KNIGHT; the list's own way back), so
 * the blast is listed over him as before the row stood there; true gives the list back whole.
 */
function deathFireUnder(under: boolean): void {
  const list = SHAPES_UNDER_THE_KNIGHT as (typeof UNDER_ROWS)[number][];
  list.length = 0;
  list.push(...UNDER_ROWS.filter((r) => under || !(r[0] === FIREBALL_LOOK && r[1] === 'circle')));
}

/**
 * The pictures after the felling step of deathFireRide: `steps` steps of the run in hand with no input, the
 * world standing and the gate counting on, as the app takes them through the death moment. Gives the blasts
 * about the knight that the rules' list still holds.
 */
function deathFireOn(steps: number): Record<string, number> {
  if (!run) throw new Error('deathFireOn: no ride is in hand');
  for (let i = 0; i < steps; i++) {
    const report = run.step([]);
    scene.tick(run.state, report.events);
  }
  return { tick: run.state.clock.tick, gateTick: run.state.run.gateTick, blasts: blastsAtKnight(run.state) };
}

/**
 * THE RIDE TO A SOLID TO BE (dev/ridge-still.mjs; the keeper's row O593, its clause (3): "no still of a solid's
 * mark ... on a built page with the packs", left: "a still of a solid's mark from a ride of the rules"): a
 * run of the real rules on `level` (the script names the first level of the land whose rule lays one, Sand
 * Ridges, src/sim/enemies/ridges.ts), the knight kept alive, ridden by the dev rider. `fresh` starts the run;
 * without it the run in hand is ridden on. It stops at the first tick on which a hazard whose effect is solid
 * lies whole in the window and is, `stand` false, in its tell with `share` of the tell behind it, or, `stand`
 * true, standing with `share` of its stand behind it; or after `most` steps. What it gives: the tick, the
 * hazard's own words and ticks, the box of its whole shape on the canvas at the tick's own picture (alpha 1),
 * and whether a painter of src/world/ answers the look of a solid to be in that phase (else the scene's
 * stand-in is what the picture shows). A page's ride for a still: nothing of it is the game's.
 * PICK: the test of the same ride (tests/scenes/level/ridge-of-the-rules.test.ts) rides the bed's rider; this
 * one rides the dev rider, as every still of a ride does. To undo: none needed, no rule reads either.
 */
function solidRide(row: string, seed: number, hudTopShare: number, levelName: string, stand: boolean, share: number, most: number, fresh: boolean): Record<string, number | string | boolean> {
  const level = levelName as ReturnType<typeof firstRideStart>['level'];
  if (fresh) {
    replayInputs = null;
    run = createSim({ ...firstRideStart(), level, firstRun: false, view: viewOf(width / height, undefined, hudTopShare), keptAlive: true }, seed, capRow(row), buildModules());
    scene.reset();
    shown = run.state;
  }
  if (!run) throw new Error('solidRide: no run is started');
  const sim = run;
  const state = sim.state;
  const perL = (): number => Math.max(width / state.view.w, height / state.view.h);
  const on = (x: number, y: number): { x: number; y: number } => ({ x: width / 2 + (x - state.view.x) * perL(), y: height / 2 + (y - state.view.y) * perL() });
  // The box of a hazard's whole shape on the canvas (a shape with a hole is its whole).
  const boxOf = (h: Hazard): { x0: number; y0: number; x1: number; y1: number } => {
    const whole = wholeOf(h.shape);
    const lie = whole.kind === 'capsule' ? { x0: Math.min(whole.x0, whole.x1) - whole.r, y0: Math.min(whole.y0, whole.y1) - whole.r, x1: Math.max(whole.x0, whole.x1) + whole.r, y1: Math.max(whole.y0, whole.y1) + whole.r }
      : ((r: number) => ({ x0: whole.x - r, y0: whole.y - r, x1: whole.x + r, y1: whole.y + r }))(whole.kind === 'circle' ? whole.r : whole.kind === 'box' ? Math.hypot(Math.hypot(whole.hx, whole.hy), whole.w) : whole.rOuter);
    const a = on(lie.x0, lie.y0);
    const b = on(lie.x1, lie.y1);
    return { x0: a.x, y0: a.y, x1: b.x, y1: b.y };
  };
  // The first tick a solid to be was seen on this ride, for one whose rules name no tick of its telling.
  const seen = new Map<number, number>();
  const ripe = (h: Hazard): boolean => {
    const tick = state.clock.tick;
    if (!seen.has(h.id)) seen.set(h.id, tick);
    const told = h.tellAt ?? seen.get(h.id)!;
    if (stand ? tick < h.liveAt || tick >= h.endAt || tick - h.liveAt < share * (h.endAt - h.liveAt) : tick >= h.liveAt || tick - told < share * (h.liveAt - told)) return false;
    const box = boxOf(h);
    return box.x0 >= 0 && box.y0 >= 0 && box.x1 <= width && box.y1 <= height;
  };
  const find = (): Hazard | undefined => state.hazards.find((h) => isSolidHazard(h) && ripe(h));
  const out = rideUntil(sim, settingNumber('sim_step_hz'), most, () => state.run.overlay === null && find() !== undefined, (st, events) => scene.tick(st, events));
  const h = find();
  const box = h ? boxOf(h) : { x0: NaN, y0: NaN, x1: NaN, y1: NaN };
  const k = on(state.rider.pos.x, state.rider.pos.y);
  return {
    found: out.end === 'reached' && h !== undefined, end: out.end, steps: out.steps, level, tick: state.clock.tick, stand, pxPerL: perL(), zoom: state.view.zoom,
    id: h ? h.id : -1, attack: h ? h.attack : 'none', hand: h && typeof h.own['hand'] === 'string' ? h.own['hand'] : 'none', phase: h ? h.phase : 'none', shape: h ? h.shape.kind : 'none',
    tellAt: h?.tellAt ?? -1, liveAt: h ? h.liveAt : -1, endAt: h ? h.endAt : -1,
    x0: box.x0, y0: box.y0, x1: box.x1, y1: box.y1, knightX: k.x, knightY: k.y,
    painter: h !== undefined && lookFor('warning', WARNING_SOLID, h.phase) !== null,
    solids: state.hazards.filter((o) => isSolidHazard(o)).length, hazards: state.hazards.length, enemies: state.enemies.filter((e) => !e.gone).length,
  };
}

/** The role of the Badger's fight, as the data's rows of a level name it. */
const BOMBARDIER_ROLE = 'Bombardier';

/** The kicks of the Badger's hoof dust the scene lists at the tick's own picture, and what stands beside them (hoofRide, hoofStep). */
function hoofNow(state: State): Record<string, number | string | boolean> {
  const list = (scene as unknown as { model: { list(state: State, alpha: number): readonly DrawItem[] } }).model.list(state, 0);
  const kicks = list.filter((it) => it.kind === 'ring' && it.look === RING_HOOF_DUST);
  const newest = kicks.length > 0 ? kicks[kicks.length - 1]! : null;
  const perL = Math.max(width / state.view.w, height / state.view.h);
  const fight = state.boss;
  const still = fight ? stoodTicks(fight) : null;
  return {
    tick: state.clock.tick, stage: fight ? fight.stage : 'none', told: lobTold(state), stride: strideFallsOn(state.clock.tick), keepsHoldStill: still !== null, still: still ?? -1,
    rides: rides(state), kicks: kicks.length, bornNow: kicks.some((k) => k.stateSince === state.clock.tick),
    newestSince: newest ? newest.stateSince ?? -1 : -1, newestT: newest ? newest.t : -1, newestFacing: newest ? newest.facing : 0,
    newestX: newest ? width / 2 + (newest.x - state.view.x) * perL : NaN, newestY: newest ? height / 2 + (newest.y - state.view.y) * perL : NaN,
    knightX: width / 2 + (state.rider.pos.x - state.view.x) * perL, knightY: height / 2 + (state.rider.pos.y - state.view.y) * perL,
    // The share of the stride by which the effects' painter has thinned the kick to nothing (his HOOF_KICK.goneBy):
    // the item is listed for the whole stride, as he asked, and from that share on he lays nothing of it.
    lifeTicks: strideTicks(), paintGoneBy: HOOF_KICK.goneBy, zoom: state.view.zoom, pxPerL: perL,
  };
}

/**
 * THE RIDE OF THE DUST (the lead's row of Dec 7, 2026, 12:39 PM MT: "the line of the painter for your dev page:
 * a single step of the ride of the dust"; kinds.ts, RING_HOOF_DUST): a run of the real rules on the level of
 * the Badger's fight (the land of the signature, src/sim/boss/bombardier-la1.ts, holdStill; its Bombardier
 * that is no stronger form), the fights before it marked done and the wave's clock put one tick before it
 * (foxRide's recipe), the knight kept alive, ridden by the dev rider to the first tick on which the scene
 * lists a kick of the hoof dust born on that tick; or `most` steps. hoofStep rides it on, a tick a call.
 * A page's ride for a still: nothing of it is the game's.
 */
function hoofRide(row: string, seed: number, hudTopShare: number, most: number): Record<string, number | string | boolean> {
  const land = levels.find((l) => l.number === holdStill().land);
  const lv = land?.levels.find((l) => l.fights.some((f) => f.role === BOMBARDIER_ROLE && !f.strongerForm));
  if (!land || !lv) throw new Error('hoofRide: the data holds no fight of the Badger');
  const fightAt = lv.fights.findIndex((f) => f.role === BOMBARDIER_ROLE && !f.strongerForm);
  const level = `LA${land.number}.${lv.level}` as ReturnType<typeof firstRideStart>['level'];
  replayInputs = null;
  run = createSim({ ...firstRideStart(), level, firstRun: false, view: viewOf(width / height, undefined, hudTopShare), keptAlive: true }, seed, capRow(row), buildModules());
  const sim = run;
  const state = sim.state;
  state.fightsDone = lv.fights.map((_, i) => i).filter((i) => i < fightAt);
  state.clock.wave = ticksOf(sim.data.level(level).fights[fightAt]!.atS) - 1;
  scene.reset();
  shown = state;
  const out = rideUntil(sim, settingNumber('sim_step_hz'), most, () => hoofNow(state)['bornNow'] === true, (st, events) => scene.tick(st, events));
  return { found: out.end === 'reached', end: out.end, steps: out.steps, level, ...hoofNow(state) };
}

/**
 * A SINGLE STEP OF THE RIDE OF THE DUST: one more tick of the ride in hand (the rules stepped, the scene
 * ticked with the step's events), the knight ridden by the dev rider, or, with `stand`, with his stick let
 * go (LA1 l.95, "with no input he stands still"); and what the scene lists of the dust at the tick's own
 * picture (hoofNow). The picture is not drawn here: `show` or `png` after it.
 */
function hoofStep(stand = false): Record<string, number | string | boolean> {
  if (!run) throw new Error('hoofStep: no run is started (hoofRide first)');
  const sim = run;
  if (sim.state.run.end === null) {
    const inputs: InputBody[] = stand && sim.state.run.overlay === null ? [{ type: 'steer', x: 0, y: 0 }] : rideInputs(sim.state, settingNumber('sim_step_hz'));
    const report = sim.step(inputs);
    scene.tick(sim.state, report.events);
  }
  return { over: sim.state.run.end !== null, stood: stand, ...hoofNow(sim.state) };
}

/**
 * THE PROOF THAT THE DUST IS IN THE PICTURE (the sheets' rule: read back from the DRAWN picture, never from
 * the state): the picture of the ride in hand at alpha 1 is read from the graphics card twice, as the scene
 * stands and with its kicks of the hoof dust held aside for that one picture (the page's own doing, put back
 * before it answers: the rules never see it), and the pixels that differ are counted, with the box they lie
 * in. No kick listed: nothing is drawn of it and the count is -1.
 * `standIn`: the same proof with the painter's line of the look taken off the register for the two pictures
 * and named again after (the page's own doing), so that what is laid is the scene's own stand-in (table.ts):
 * the proof that the list reaches the picture on a tree whose pack holds no frame of the kick, where the
 * painter lays nothing. `painted` says whether a painter answered the look for the pictures read.
 */
function hoofProof(standIn = false): { differ: number; x0: number; y0: number; x1: number; y1: number; painted: boolean } {
  need();
  const line = standIn ? lookFor('ring', RING_HOOF_DUST, '') : null;
  if (line) unregister('ring', RING_HOOF_DUST, ANY);
  try {
    return { ...hoofDiffer(), painted: lookFor('ring', RING_HOOF_DUST, '') !== null };
  } finally {
    if (line) register('ring', RING_HOOF_DUST, ANY, line);
  }
}

function hoofDiffer(): { differ: number; x0: number; y0: number; x1: number; y1: number } {
  const model = (scene as unknown as { model: { effects: { kind: string; look: string }[] } }).model;
  const isKick = (fx: { kind: string; look: string }): boolean => fx.kind === 'ring' && fx.look === RING_HOOF_DUST;
  if (!model.effects.some(isKick)) return { differ: -1, x0: 0, y0: 0, x1: 0, y1: 0 };
  const read = (): Uint8Array => {
    sceneDev.show(1, 'none');
    const px = new Uint8Array(width * height * 4);
    stage.gl.readPixels(0, 0, width, height, stage.gl.RGBA, stage.gl.UNSIGNED_BYTE, px);
    return px;
  };
  const withDust = read();
  const kept = model.effects;
  model.effects = kept.filter((fx) => !isKick(fx));
  const without = read();
  model.effects = kept;
  const out = { differ: 0, x0: width, y0: height, x1: -1, y1: -1 };
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      if (withDust[i] === without[i] && withDust[i + 1] === without[i + 1] && withDust[i + 2] === without[i + 2]) continue;
      // The graphics card counts the rows from the bottom.
      const row = height - 1 - y;
      out.differ++;
      out.x0 = Math.min(out.x0, x); out.x1 = Math.max(out.x1, x); out.y0 = Math.min(out.y0, row); out.y1 = Math.max(out.y1, row);
    }
  }
  return out;
}

/**
 * THE PROOF THAT THE TRAIL IS IN THE PICTURE (the sheets' rule: read back from the DRAWN picture, never from
 * the state): the picture of the ride in hand at alpha 1 is read from the graphics card twice, as the state
 * stands and with the list of the fight's bag held aside for that one picture (the page's own doing, put back
 * before it answers: the rules never see it), and the pixels that differ are counted, with the box they lie
 * in. No trail in the bag: nothing is drawn and the count is -1.
 */
function foxTrailProof(): { differ: number; x0: number; y0: number; x1: number; y1: number } {
  const state = need();
  const fight = state.boss;
  const none = { differ: -1, x0: 0, y0: 0, x1: 0, y1: 0 };
  if (fight === null || foxTrailOf(fight) === null) return none;
  const bag = fight.own[HEAD_OFF_KEY] as { trail: unknown[] };
  const read = (): Uint8Array => {
    sceneDev.show(1, 'none');
    const px = new Uint8Array(width * height * 4);
    stage.gl.readPixels(0, 0, width, height, stage.gl.RGBA, stage.gl.UNSIGNED_BYTE, px);
    return px;
  };
  const withTrail = read();
  const kept = bag.trail;
  bag.trail = [];
  const without = read();
  bag.trail = kept;
  const out = { differ: 0, x0: width, y0: height, x1: -1, y1: -1 };
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      if (withTrail[i] === without[i] && withTrail[i + 1] === without[i + 1] && withTrail[i + 2] === without[i + 2]) continue;
      // The graphics card counts the rows from the bottom.
      const row = height - 1 - y;
      out.differ++;
      out.x0 = Math.min(out.x0, x); out.x1 = Math.max(out.x1, x); out.y0 = Math.min(out.y0, row); out.y1 = Math.max(out.y1, row);
    }
  }
  return out;
}

/**
 * The demo state with a Muster Line laid on it by hand, as the Warlord's role lays one (src/sim/boss/warlord.ts,
 * startMuster, rowOf, sideMark; card W4, game-plan/ENEMIES-bosses.md l.519 to l.528): for the builder's own
 * look at the row's band (dev/muster-still.mjs; muster-band.ts). It is NO ride of the rules and no still of
 * the game: the band is the scene's stand-in and is never shown as art (the lead's ruling of Dec 6, 2026,
 * 3:19 PM MT). The march runs to the right across the demo's ring; `share` under 0: the tell, half run (the
 * way-out lanes, the marks from the start wall); else the strike, the row's front that share of the way
 * across. The aisle's place and breadth and the row's depth are the page's own, in shares of the ring's
 * radius, no number of the game. Gives the two bands' box in px of the canvas.
 * `asBox` (the mapper's row O2045): the live row is laid as the contract's box, as rowOf lays it on the boss
 * roles' builder's head 822b148c: its first end on the aisle's edge, its far end on the wall on the row's
 * line nearest the ring's middle, its half width half the row's depth.
 */
function loadMuster(row: string, share: number, guards = false, asBox = false): Record<string, number | string> {
  load('demo', row, 0);
  const state = need();
  const ring = state.boss?.ring;
  if (!ring) throw new Error('the demo state has no ring');
  const MUSTER = { aisleAt: -1 / 6, aisle: 1 / 6, deep: 1 / 10 };
  state.hazards = [];
  const tick = state.clock.tick;
  const span = devMarkTicks();
  const live = share >= 0;
  const front = -ring.r + ring.r * 2 * Math.max(0, Math.min(1, share));
  const deep = ring.r * MUSTER.deep;
  const to = Math.min(Math.max(front, -ring.r), ring.r);
  const from = Math.min(Math.max(front - deep, -ring.r), to);
  const r = (to - from) / 2;
  const along = to - r;
  const box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  for (const side of [-1, 1]) {
    // Across the march, counted outward on this side: the aisle's edge.
    const edge = side * ring.r * MUSTER.aisleAt + (ring.r * MUSTER.aisle) / 2;
    const far = Math.sqrt(Math.max(0, (ring.r - r) * (ring.r - r) - along * along));
    const wide = ring.r - edge;
    const across = side * (ring.r - wide / 2);
    const back = live ? from : -ring.r;
    const inner = Math.min(Math.max(0, from), to);
    const widest = Math.sqrt(Math.max(0, ring.r * ring.r - inner * inner));
    const boxed = asBox && r > 0 && edge < widest;
    const ends = { x: ring.x + along, y0: ring.y + side * (edge + r), y1: ring.y + side * (boxed ? widest - r : far) };
    const rowShape = boxed
      ? shapeBox(ends.x, ring.y + side * edge, ends.x, ring.y + side * widest, r)
      : { kind: 'capsule' as const, x0: ends.x, y0: ends.y0, x1: ends.x, y1: ends.y1, r };
    const lane = { kind: 'capsule' as const, x0: ring.x - ring.r, y0: ring.y + side * (edge + ring.r), x1: ring.x + ring.r, y1: ring.y + side * (edge + ring.r), r: ring.r };
    // THE GUARDS (`guards`; Hazard.figures; row-figures.ts): three a side, side by side from the aisle's edge to
    // the wall, on the row's middle line; in the tell at the start wall's side, where the row forms. The
    // bodies are land 1's three guards (src/sim/boss/warlord.ts, GUARDS: the land's Swarmer, Pack Flanker and
    // Heavy Shieldbearer), one of each a side: the page's own laying, not the role's.
    const stand = live ? along : -ring.r + deep;
    const reach = Math.sqrt(Math.max(0, ring.r * ring.r - stand * stand));
    const figures = guards
      ? MUSTER_GUARDS.map((body, k) => ({ body, x: ring.x + stand, y: ring.y + side * (edge + ((k + 1 / 2) / MUSTER_GUARDS.length) * Math.max(0, reach - edge)) }))
      : undefined;
    addHazard(state, {
      ownerId: state.boss!.enemyId, owner: 'boss', attack: musterAttack(), class: 'Hit', phase: live ? 'live' : 'tell',
      shape: live ? rowShape : lane, liveAt: live ? tick - span : tick + span, endAt: tick + span * 2, once: false, own: {},
      tellAt: live ? tick - span * 3 : tick - span,
      mark: { kind: 'stampede', shape: { kind: 'box', x: ring.x + (back + ring.r) / 2, y: ring.y + across, hx: (ring.r - back) / 2, hy: 0, w: wide / 2 }, from: live ? tick - span * 3 : tick - span },
      ...(figures ? { figures } : {}),
    });
    box.x0 = Math.min(box.x0, ends.x - r); box.x1 = Math.max(box.x1, ends.x + r);
    box.y0 = Math.min(box.y0, ends.y0, ends.y1); box.y1 = Math.max(box.y1, ends.y0, ends.y1);
  }
  state.clock.tick++;
  scene.tick(state, []);
  const px = Math.max(width / state.view.w, height / state.view.h);
  const sx = (v: number): number => width / 2 + (v - state.view.x) * px;
  const sy = (v: number): number => height / 2 + (v - state.view.y) * px;
  return { phase: live ? 'live' : 'tell', share, x0: sx(box.x0), x1: sx(box.x1), y0: sy(box.y0 - r), y1: sy(box.y1 + r), halfPx: r * px, pxPerL: px, ringX: sx(ring.x), ringY: sy(ring.y), ringPx: ring.r * px, tick: state.clock.tick };
}

/** The bodies of the guards the page lays on a Muster Line (loadMuster): land 1's three, by their ids of the catalogue. */
const MUSTER_GUARDS = ['enemy_la1_boar_raider', 'enemy_la1_gargoyle_hound', 'enemy_la1_ogre_knight'] as const;

/**
 * THE PROOF THAT THE GUARDS ARE IN THE PICTURE (the sheets' rule: read back from the DRAWN picture, never
 * from the state): the picture in hand at alpha 0 is read from the graphics card twice, as the state stands
 * and with every hazard's figures held aside for that one picture (put back before it answers); the pixels
 * that differ are counted, with the box they lie in. No figure in the state: the count is -1.
 */
function guardsProof(): { differ: number; x0: number; y0: number; x1: number; y1: number; figures: number } {
  const state = need();
  const rows = state.hazards.filter((h) => h.figures !== undefined && h.figures.length > 0);
  const count = rows.reduce((n, h) => n + h.figures!.length, 0);
  if (rows.length === 0) return { differ: -1, x0: 0, y0: 0, x1: 0, y1: 0, figures: 0 };
  const read = (): Uint8Array => {
    sceneDev.show(0, 'none');
    const px = new Uint8Array(width * height * 4);
    stage.gl.readPixels(0, 0, width, height, stage.gl.RGBA, stage.gl.UNSIGNED_BYTE, px);
    return px;
  };
  const withGuards = read();
  const kept = rows.map((h) => h.figures);
  for (const h of rows) delete h.figures;
  const without = read();
  rows.forEach((h, k) => { h.figures = kept[k]!; });
  const out = { differ: 0, x0: width, y0: height, x1: -1, y1: -1, figures: count };
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      if (withGuards[i] === without[i] && withGuards[i + 1] === without[i + 1] && withGuards[i + 2] === without[i + 2]) continue;
      // The graphics card counts the rows from the bottom.
      const top = height - 1 - y;
      out.differ++;
      if (x < out.x0) out.x0 = x;
      if (x > out.x1) out.x1 = x;
      if (top < out.y0) out.y0 = top;
      if (top > out.y1) out.y1 = top;
    }
  }
  sceneDev.show(0, 'none');
  return out;
}

/**
 * THE PROOF THAT THE BAND IS IN THE PICTURE (the sheets' rule: read back from the DRAWN picture, never from
 * the state): the picture in hand at alpha 0 is read from the graphics card twice, as the state stands and
 * with the row's hazards under another name for that one picture (the page's own doing, put back before it
 * answers), so that the scene lists their marks and no band; the pixels that differ are counted, with the
 * box they lie in. No live row in the state: the count is -1.
 */
function musterProof(): { differ: number; x0: number; y0: number; x1: number; y1: number } {
  const state = need();
  const rows = state.hazards.filter((h) => musterRowOf(h) !== null);
  if (rows.length === 0) return { differ: -1, x0: 0, y0: 0, x1: 0, y1: 0 };
  const read = (): Uint8Array => {
    sceneDev.show(0, 'none');
    const px = new Uint8Array(width * height * 4);
    stage.gl.readPixels(0, 0, width, height, stage.gl.RGBA, stage.gl.UNSIGNED_BYTE, px);
    return px;
  };
  const withBand = read();
  const name = rows[0]!.attack;
  for (const h of rows) h.attack = '';
  const without = read();
  for (const h of rows) h.attack = name;
  const out = { differ: 0, x0: width, y0: height, x1: -1, y1: -1 };
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      if (withBand[i] === without[i] && withBand[i + 1] === without[i + 1] && withBand[i + 2] === without[i + 2]) continue;
      // The graphics card counts the rows from the bottom.
      const at = height - 1 - y;
      out.differ++;
      out.x0 = Math.min(out.x0, x); out.x1 = Math.max(out.x1, x); out.y0 = Math.min(out.y0, at); out.y1 = Math.max(out.y1, at);
    }
  }
  sceneDev.show(0, 'none');
  return out;
}

/** What the last step of the ash's ride heard of a clearing: the event's own counts, and the tick; null where none was heard. */
let ashHeard: { tick: number; left: number; removed: number } | null = null;

/** The ash's ride as it stands: the tick, the ashes the scene keeps, the living bodies, and the clearing heard. */
function ashNow(): Record<string, number | string | boolean> {
  const state = need();
  const model = (scene as unknown as { model: { ashes(): readonly unknown[] } }).model;
  return {
    tick: state.clock.tick, ashes: model.ashes().length, enemies: state.enemies.filter((e) => !e.gone).length,
    clearedAt: ashHeard ? ashHeard.tick : -1, left: ashHeard ? ashHeard.left : 0, removed: ashHeard ? ashHeard.removed : 0,
    stage: state.boss ? state.boss.stage : 'none', zoom: state.view.zoom, pxPerL: Math.max(width / state.view.w, height / state.view.h),
  };
}

/**
 * THE RIDE TO A BOSS'S WARNING WITH A CROWD ON THE FIELD (the lead's order of Dec 6, 2026, 2:14 PM MT, the ash
 * of the cleared crowd: "a film"; game-plan/ENEMIES-bosses.md l.67). A run of the real rules on the first
 * level, the wave's clock put before its first fight by the director's own quiet before a boss
 * (`ev_boss_clear_s`) so that the ride is short and a crowd stands, the knight kept alive (the contract's
 * switch of a test), ridden by the dev rider to the tick `toTick` (or, where it is under 0, to the tick the
 * rules say fieldCleared), or `most` steps. A page's ride for a film: nothing of it is the game's.
 */
function ashRide(row: string, seed: number, hudTopShare: number, toTick: number, most: number): Record<string, number | string | boolean> {
  const start = firstRideStart();
  replayInputs = null;
  run = createSim({ ...start, firstRun: false, view: viewOf(width / height, undefined, hudTopShare), keptAlive: true }, seed, capRow(row), buildModules());
  const sim = run;
  const state = sim.state;
  state.clock.wave = Math.max(0, ticksOf(sim.data.level(start.level).fights[0]!.atS) - ticksOf(settingNumber('ev_boss_clear_s')));
  scene.reset();
  shown = state;
  ashHeard = null;
  const out = rideUntil(sim, settingNumber('sim_step_hz'), most, () => (toTick < 0 ? ashHeard !== null : state.clock.tick >= toTick), ashEach);
  return { ...ashNow(), found: out.end === 'reached', end: out.end, steps: out.steps, level: start.level };
}

function ashEach(state: State, events: readonly SimEvent[]): void {
  for (const e of events) if (e.type === 'fieldCleared') ashHeard = { tick: e.tick, left: e.left, removed: e.removed };
  scene.tick(state, events);
}

/** One more tick of the ash's ride, the scene ticked with its events as the app ticks it. */
function ashStep(): Record<string, number | string | boolean> {
  if (!run) throw new Error('ashStep: no run is started');
  rideUntil(run, settingNumber('sim_step_hz'), 1, () => false, ashEach);
  return ashNow();
}

/**
 * THE PROOF THAT THE ASH IS IN THE PICTURE (the sheets' rule: read back from the DRAWN picture, never from
 * the state): the picture of the ride in hand at alpha 1 is read from the graphics card twice, as the scene
 * stands and with the ashes it keeps held aside for that one picture (the page's own doing, put back before
 * it answers), and the pixels that differ are counted. No ash kept: nothing is held aside and the count is -1.
 */
function ashProof(): { differ: number } {
  const moments = (scene as unknown as { model: { moments: { ashes: unknown[] } } }).model.moments;
  if (moments.ashes.length === 0) return { differ: -1 };
  const read = (): Uint8Array => {
    sceneDev.show(1, 'none');
    const px = new Uint8Array(width * height * 4);
    stage.gl.readPixels(0, 0, width, height, stage.gl.RGBA, stage.gl.UNSIGNED_BYTE, px);
    return px;
  };
  const withAsh = read();
  const kept = moments.ashes.splice(0, moments.ashes.length);
  const without = read();
  moments.ashes.push(...kept);
  let differ = 0;
  for (let i = 0; i < withAsh.length; i += 4) if (withAsh[i] !== without[i] || withAsh[i + 1] !== without[i + 1] || withAsh[i + 2] !== without[i + 2]) differ++;
  return { differ };
}

/** One step of the stored ride in hand with the file's inputs, the scene ticked with its events; nothing of the state is written. */
function replayOne(sim: Sim): void {
  if (!replayInputs) throw new Error('No stored ride is started: call sceneDev.startReplay first');
  const report = sim.step(replayInputs.get(sim.state.run.gateTick) ?? []);
  scene.tick(sim.state, report.events);
}

/**
 * The stored ride on to the first step whose tick is `tick` or later (or its end), then the body `id` followed as
 * `windNow` tells it. From the tick `drawFrom` on every step is DRAWN too (the scene's own draw, nothing sent to
 * the canvas): what the view keeps from picture to picture (the kept box of a mark's maker, laid-box.ts) holds
 * only what was drawn, so a strip of a mark begins its pictures before the mark stood. `drawn`: how many.
 */
function replayTo(tick: number, id: number, drawFrom: number = Infinity): Record<string, number | string | boolean> {
  if (!run) throw new Error('replayTo: no stored ride is started');
  let steps = 0;
  let drawn = 0;
  while (run.state.clock.tick < tick && run.state.run.end === null) {
    replayOne(run);
    steps++;
    if (run.state.clock.tick >= drawFrom) { scene.draw(run.state, 0); drawn++; }
  }
  windId = id;
  return { ...windNow(run.state), steps, drawn, ...turnFacts(run.state) };
}

/** `n` more steps of the stored ride (or to its end), nothing drawn: how many were taken. */
function replayOn(n: number): number {
  if (!run) throw new Error('replayOn: no stored ride is started');
  let steps = 0;
  while (steps < n && run.state.run.end === null) { replayOne(run); steps++; }
  return steps;
}

/**
 * The ground looks' layer of the last picture shown (view.ts, GROUND_LAYER), for dev/ground-textures.mjs:
 * whether it is shown; its rectangle on the canvas in whole pixels (the layer's own bounds, cut to the
 * canvas: what a texture of it has to hold), null where it is not shown or lies on no pixel; the parts
 * shown in it; and what the rules hold: the tick and how many of the knight's shapes are ground looks.
 */
function groundNow(): { shown: boolean; rect: { x: number; y: number; w: number; h: number } | null; parts: number; tick: number; shapes: number } {
  const st = need();
  const shapes = st.shapes.filter((w) => isGroundShape(w.weapon, w.shape.kind, w.what)).length;
  const box = scene.root.children[0] as Container;
  const layer = box.children.find((c) => c.label === GROUND_LAYER);
  if (!layer || !layer.visible) return { shown: false, rect: null, parts: 0, tick: st.clock.tick, shapes };
  const b = layer.getBounds();
  const x0 = Math.max(0, Math.floor(b.minX)), y0 = Math.max(0, Math.floor(b.minY));
  const x1 = Math.min(width, Math.ceil(b.maxX)), y1 = Math.min(height, Math.ceil(b.maxY));
  const parts = layer.children.filter((c) => c.visible).length;
  return { shown: true, rect: x1 > x0 && y1 > y0 ? { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } : null, parts, tick: st.clock.tick, shapes };
}

/** One more step of the stored ride, then the followed body. */
function replayStep(): Record<string, number | string | boolean> {
  if (!run) throw new Error('replayStep: no stored ride is started');
  replayOne(run);
  return { ...windNow(run.state), ...turnFacts(run.state) };
}

/** What the rules hold of the followed body's aim and way at this tick (the state's words, not the picture's). */
function turnFacts(st: State): Record<string, number | string | boolean> {
  const e = st.enemies.find((o) => o.id === windId);
  if (!e || e.gone) return {};
  const px = Math.max(width / st.view.w, height / st.view.h);
  // The box a painter is answered for this body in the last picture drawn (view.ts: the kept box of a mark's maker
  // where the view keeps one, else the box of that picture alone), in px; 0 where the body laid nothing.
  const kept = (scene as unknown as { grown?: { of(id: number): { x0: number; y0: number; x1: number; y1: number } | null } }).grown;
  const box = kept?.of(e.id) ?? (scene as LevelView).laidBox(e.id);
  return { boxW: box ? (box.x1 - box.x0) * px : 0, boxH: box ? (box.y1 - box.y0) * px : 0, body: e.body, form: e.form, radiusL: e.radius, pxPerL: px, card: e.act ? e.act.card : '', dirX: e.act ? e.act.dir.x : 0, dirY: e.act ? e.act.dir.y : 0, velX: e.vel.x, velY: e.vel.y, riderX: width / 2 + (st.rider.prev.x - st.view.x) * px, riderY: height / 2 + (st.rider.prev.y - st.view.y) * px };
}

/** The zoom the rules hold in the view, 1 where the view carries none. */
function zoomOf(state: State): number {
  const zoom = (state.view as { zoom?: unknown }).zoom;
  return typeof zoom === 'number' ? zoom : 1;
}

/** How long the ring's still waits for a hit shape of the boss, in seconds of the clock: the dev page's own patience. */
const RING_WAIT_S = 30;

function firstLevelLengthS(): number {
  if (!run) return 0;
  return run.data.level(run.state.meta.start.level).lengthS;
}

/** The view the rules gave, before the dev page's zoom. */
let baseView: { w: number; h: number } | null = null;

/**
 * The dev page's stand-in for the camera of a ring (work/CAMERA.md: the rules will hold the rectangle really
 * shown in state.view): the shown state's view made `factor` times its own size, about its middle. The scene
 * draws state.view, so nothing of the scene is told. Returns the pixels of one L.
 */
function zoom(factor: number): { viewW: number; viewH: number; pxPerL: number } {
  const st = need();
  if (!(factor > 0)) throw new Error(`A zoom is above 0, got ${factor}`);
  if (!baseView || shown !== zoomed) { baseView = { w: st.view.w, h: st.view.h }; zoomed = shown; }
  st.view.w = baseView.w * factor;
  st.view.h = baseView.h * factor;
  return { viewW: st.view.w, viewH: st.view.h, pxPerL: Math.max(width / st.view.w, height / st.view.h) };
}
let zoomed: State | null = null;

/** The rules' view as it stood before viewAt drew it at another size; null where it stands as the rules gave it. */
let viewKept: { w: number; h: number; zoom: number } | null = null;

/**
 * For the sheets of the field's zoom (Brandon's words of Dec 5, 2026, 11:53 AM MT; the lead's order of
 * 12:39 PM MT; zoom-still.mjs): the view of the run in hand DRAWN `factor` times its own size about its
 * middle, with the rules' zoom word times the same (work/CAMERA.md: w and h are the base's times the zoom).
 * It is the page's hand on the state for ONE picture: viewBack() puts the rules' own view back, and the run
 * is ridden on only after it, so no rule ever reads the forced view. Nothing of the scene is told: the scene
 * draws state.view (model.ts, cameraAt: a view the model was not ticked with is drawn as it stands).
 * Gives the scale and where the knight stands in px of the canvas, the clock, how many bodies live and how
 * many of them stand inside the view drawn, and the regulars nearest the knight (from him, in L).
 */
function viewAt(factor: number): { pxPerL: number; x: number; y: number; tick: number; clockS: number; overlay: string; zoomOfRules: number; viewW: number; viewH: number; live: number; shown: number; near: { dx: number; dy: number; r: number; body: string }[] } {
  const st = need();
  if (!(factor > 0)) throw new Error(`A zoom is above 0, got ${factor}`);
  const v = st.view;
  if (!viewKept) viewKept = { w: v.w, h: v.h, zoom: v.zoom };
  v.w = viewKept.w * factor;
  v.h = viewKept.h * factor;
  v.zoom = viewKept.zoom * factor;
  const px = Math.max(width / v.w, height / v.h);
  const me = st.rider.pos;
  const live = st.enemies.filter((e) => !e.gone);
  const near = live.filter((e) => e.form === 'regular')
    .map((e) => ({ dx: e.pos.x - me.x, dy: e.pos.y - me.y, r: e.radius, body: e.body }))
    .sort((p, q) => Math.hypot(p.dx, p.dy) - Math.hypot(q.dx, q.dy))
    .slice(0, NEAR_KEPT);
  return {
    pxPerL: px, x: width / 2 + (me.x - v.x) * px, y: height / 2 + (me.y - v.y) * px, tick: st.clock.tick, clockS: st.clock.tick / settingNumber('sim_step_hz'),
    overlay: st.run.overlay ? st.run.overlay.kind : 'none', zoomOfRules: viewKept.zoom, viewW: v.w, viewH: v.h, live: live.length,
    shown: live.filter((e) => Math.abs(e.pos.x - v.x) < v.w / 2 && Math.abs(e.pos.y - v.y) < v.h / 2).length, near,
  };
}
/**
 * THE NUMBERS' STACK ON A RIDE (number-stack-still.mjs; the lead's ruling of Dec 5, 2026, 2:55 PM MT). Before
 * a ride begins: the window told to the scene as the app tells it (the reference shape's pixels in a point and
 * its two sizes of a number in the field), the word of the player's Damage numbers, and whether the numbers
 * are stacked: `unstacked` is the page's RED CONTROL (model.ts, numbersUnstacked: every number at its own
 * place, the picture before the ruling).
 */
function numbersOf(word: string, unstacked: boolean): { pxPerPt: number; bigPt: number; plainPt: number } {
  const win = referenceWindow('the dev page', { width, height });
  const pts = fieldNumbersPt(layoutWindow(win));
  scene.resize(width, height, win.deviceScale, pts);
  (scene as LevelView).setDamageNumbers(word);
  (scene as unknown as { model: { numbersUnstacked: boolean } }).model.numbersUnstacked = unstacked;
  return { pxPerPt: win.deviceScale, bigPt: pts.big, plainPt: pts.plain };
}

/**
 * What the numbers are at the tick in hand, read from the list the scene gives at the tick's end and from
 * what is LAID for each number (measure.ts, laidBoxOf): how many bodies and numbers stand in the view, how
 * many pairs of numbers in the view meet, how many the stack's cap let go since the ride's start, the strip's
 * lower edge in pixels, and each number's box in pixels of the canvas.
 */
function numbersNow(): { tick: number; clockS: number; overlay: string; live: number; inView: number; numbers: number; numbersInView: number; meeting: number; meetingFaded: number; meetingWalked: number; meetingStack: number; letGo: number; onMark: number; edgePx: number; boxes: number[][]; list: { id: number; value: number; born: number; owner: number; anchor: number; ox: number; oy: number; faded: boolean; own: boolean; meets: number[] }[] } {
  const st = need();
  const v = st.view;
  const model = (scene as unknown as { model: { numbersLetGo: number; effects: { kind: string; id: number; value: number; born: number; strength: number; owner: number; anchor: number; ox: number; oy: number }[]; list(state: State, alpha: number): readonly DrawItem[] } }).model;
  const win = referenceWindow('the dev page', { width, height });
  const pts = fieldNumbersPt(layoutWindow(win));
  const px = Math.max(width / v.w, height / v.h);
  const point = win.deviceScale / px;
  const boxes: number[][] = [];
  // Beside each box: whether the number is half faded or more (the ruling's (a) lets a new one be born onto
  // it), and whether it stands at its own place over its own body (the stack laid it by no other).
  const faded: boolean[] = [];
  const own: boolean[] = [];
  const list: ReturnType<typeof numbersNow>['list'] = [];
  let numbers = 0;
  const into: LaidBox = { x0: 0, y0: 0, x1: 0, y1: 0 };
  // The health marks of the picture, as they are laid: a number whose box meets one lies on it.
  const marks: number[][] = [];
  for (const it of model.list(st, 1)) {
    if (it.kind === 'health') {
      const m = laidBoxOf(it, point, pts, into);
      if (m) marks.push([width / 2 + (it.x + m.x0 - v.x) * px, height / 2 + (it.y + m.y0 - v.y) * px, width / 2 + (it.x + m.x1 - v.x) * px, height / 2 + (it.y + m.y1 - v.y) * px]);
      continue;
    }
    if (it.kind !== 'number') continue;
    numbers++;
    const b = laidBoxOf(it, point, pts, into);
    if (!b) continue;
    const box = [width / 2 + (it.x + b.x0 - v.x) * px, height / 2 + (it.y + b.y0 - v.y) * px, width / 2 + (it.x + b.x1 - v.x) * px, height / 2 + (it.y + b.y1 - v.y) * px];
    // In the view: any of it stands on the canvas.
    if (!(box[2]! > 0 && box[0]! < width && box[3]! > 0 && box[1]! < height)) continue;
    boxes.push(box);
    const fx = model.effects.find((e) => e.kind === 'number' && e.id === it.id);
    faded.push(fx !== undefined && fx.strength > 0 && laidStrongest() <= fx.strength * NUMBER_HALF_FADED);
    own.push(fx === undefined || (fx.anchor === fx.owner && fx.ox === 0 && fx.oy === 0));
    list.push({ id: it.id, value: it.value, born: fx ? fx.born : -1, owner: fx ? fx.owner : -1, anchor: fx ? fx.anchor : -1, ox: fx ? fx.ox : 0, oy: fx ? fx.oy : 0, faded: faded[faded.length - 1]!, own: own[own.length - 1]!, meets: [] });
  }
  let meeting = 0;
  // Of the pairs that meet: one of the two is half faded or more (the ruling's own leave); else both stand
  // at their own places (their bodies walked them together: nothing moves a number, the ruling's (c)); else
  // one of them was laid by the stack and meets all the same.
  let meetingFaded = 0;
  let meetingWalked = 0;
  let meetingStack = 0;
  for (let i = 0; i < boxes.length; i++) for (let k = i + 1; k < boxes.length; k++) {
    const p = boxes[i]!;
    const q = boxes[k]!;
    if (!(p[0]! < q[2]! && q[0]! < p[2]! && p[1]! < q[3]! && q[1]! < p[3]!)) continue;
    meeting++;
    list[i]!.meets.push(list[k]!.id);
    list[k]!.meets.push(list[i]!.id);
    if (faded[i] || faded[k]) meetingFaded++;
    else if (own[i] && own[k]) meetingWalked++;
    else meetingStack++;
  }
  const live = st.enemies.filter((e) => !e.gone);
  const onMark = boxes.filter((p) => marks.some((q) => p[0]! < q[2]! && q[0]! < p[2]! && p[1]! < q[3]! && q[1]! < p[3]!)).length;
  return {
    onMark,
    tick: st.clock.tick, clockS: st.clock.tick / settingNumber('sim_step_hz'), overlay: st.run.overlay ? st.run.overlay.kind : 'none', live: live.length,
    inView: live.filter((e) => Math.abs(e.pos.x - v.x) < v.w / 2 && Math.abs(e.pos.y - v.y) < v.h / 2).length,
    numbers, numbersInView: boxes.length, meeting, meetingFaded, meetingWalked, meetingStack, letGo: model.numbersLetGo, edgePx: v.base.hudTop * v.zoom * px, boxes, list,
  };
}

/**
 * THE PAGE'S HAND ON THE BUILD, FOR THE NUMBERS' SHEET (number-stack-still.mjs, --evolve; the lead's ruling of
 * Dec 5, 2026, 4:26 PM MT: the proof "under big_hits with an evolved weapon in the hand"): the first weapon
 * of the ride's build that is still in its base form is given the form `evolved`, the one line the rules'
 * own recipe writes for it (src/sim/weapons/recipes.ts, makeRecipe: "The slot keeps the base weapon's id ...
 * with form 'evolved'"). No relic is asked and no rank: it is not the rules' evolving, and a script that
 * calls it says so on its sheet. Gives what it changed, or null where no base weapon is held.
 */
function evolveHeld(): { item: string; rank: number; tick: number } | null {
  const st = need();
  const slot = st.build.weapons.find((w) => w.form === 'base');
  if (!slot) return null;
  slot.form = 'evolved';
  return { item: String(slot.item), rank: slot.rank, tick: st.clock.tick };
}

/** What mountBarOf moved, as the ride left it: put back by mountBarBack before the ride goes on. */
let barKept: { hp: number; rider: { x: number; y: number; px: number; py: number }; view: { x: number; y: number }; enemies: Enemy[]; places: { x: number; y: number; px: number; py: number }[] } | null = null;

/**
 * THE HEALTH BAR UNDER THE MOUNT ON A RIDE, FOR ITS SHEET (mount-bar-still.mjs; the lead's ruling of Dec 5,
 * 2026, 3:17 PM MT: "A SHEET FIRST, nothing wired: the bar both ways (over and under a pack that presses
 * him), at full, half and a tenth of health, on the palest and the darkest floor of land 1"). It is the
 * page's hand on the state for ONE picture, as viewAt is: the bar's way (null: none, the setting off), the
 * knight's health as a share of his whole (null: the ride's own), the knight, every body and the view moved
 * by (dx, dy) L from where the ride left them (so that he stands on another floor with the same pack about
 * him), and whether the bodies are listed. mountBarBack() puts all of it back, and the run is ridden on
 * only after it. The screen shake is set to nothing while it holds (the picture stands where the facts say).
 * Gives the bar's box and the knight's place in pixels of the canvas, how many living bodies' rounds meet
 * the bar's box (the pack that presses him), and the tick.
 */
function mountBarOf(way: string | null, hpShare: number | null, dx = 0, dy = 0, bodies = true): { tick: number; clockS: number; overlay: string; pxPerL: number; x: number; y: number; bar: number[] | null; radiusL: number; pressing: number; live: number; hpShare: number; inside: boolean; nearL: number } {
  const st = need();
  const me = st.rider;
  if (!barKept) {
    barKept = {
      hp: me.hp, rider: { x: me.pos.x, y: me.pos.y, px: me.prev.x, py: me.prev.y }, view: { x: st.view.x, y: st.view.y }, enemies: st.enemies,
      places: st.enemies.map((e) => ({ x: e.pos.x, y: e.pos.y, px: e.prev.x, py: e.prev.y })),
    };
  }
  const k = barKept;
  me.hp = hpShare === null ? k.hp : me.maxHp * hpShare;
  me.pos.x = k.rider.x + dx; me.pos.y = k.rider.y + dy; me.prev.x = k.rider.px + dx; me.prev.y = k.rider.py + dy;
  st.view.x = k.view.x + dx; st.view.y = k.view.y + dy;
  k.enemies.forEach((e, i) => {
    const p = k.places[i]!;
    e.pos.x = p.x + dx; e.pos.y = p.y + dy; e.prev.x = p.px + dx; e.prev.y = p.py + dy;
  });
  st.enemies = bodies ? k.enemies : [];
  // The sheet's cells: a way lists the bar that way; null lists none (the player's word off, as the setting writes it).
  (scene as unknown as { model: { mountBarDev: string | null } }).model.mountBarDev = way;
  (scene as LevelView).setMountHealthBar(way !== null);
  (scene as LevelView).setScreenShake(0);
  const v = st.view;
  const px = Math.max(width / v.w, height / v.h);
  const plan = mountBar();
  let bar: number[] | null = null;
  let pressing = 0;
  if (plan) {
    const b = laidBoxOf({ ...blankItem(), kind: 'health', id: MOUNT_BAR_ID, size: plan.radius, value: 1 }, 0, null, { x0: 0, y0: 0, x1: 0, y1: 0 });
    if (b) {
      const x0 = me.pos.x + b.x0, x1 = me.pos.x + b.x1, y0 = me.pos.y + plan.below + b.y0, y1 = me.pos.y + plan.below + b.y1;
      bar = [width / 2 + (x0 - v.x) * px, height / 2 + (y0 - v.y) * px, width / 2 + (x1 - v.x) * px, height / 2 + (y1 - v.y) * px];
      for (const e of k.enemies) {
        if (e.gone) continue;
        const nx = Math.min(Math.max(e.pos.x, x0), x1);
        const ny = Math.min(Math.max(e.pos.y, y0), y1);
        if (Math.hypot(e.pos.x - nx, e.pos.y - ny) < e.radius) pressing++;
      }
    }
  }
  return {
    tick: st.clock.tick, clockS: st.clock.tick / settingNumber('sim_step_hz'), overlay: st.run.overlay ? st.run.overlay.kind : 'none', pxPerL: px,
    x: width / 2 + (me.pos.x - v.x) * px, y: height / 2 + (me.pos.y - v.y) * px, bar, radiusL: plan ? plan.radius : 0, pressing,
    live: k.enemies.filter((e) => !e.gone).length, hpShare: me.maxHp > 0 ? me.hp / me.maxHp : 0,
    // The nearest thing of the field to the knight's place that is no floor (a prop, a solid, a chest), edge to middle, in L.
    nearL: Math.min(
      ...st.field.props.map((p) => Math.hypot(p.pos.x - me.pos.x, p.pos.y - me.pos.y) - p.radius),
      ...(st.field.solids ?? []).map((o) => Math.hypot(o.shape.x - me.pos.x, o.shape.y - me.pos.y) - o.shape.r - (o.shape.kind === 'capsule' ? Math.hypot(o.shape.hx, o.shape.hy) : 0)),
      ...st.field.chests.map((c) => Math.hypot(c.pos.x - me.pos.x, c.pos.y - me.pos.y)),
      Infinity,
    ),
    // The whole view on the map's legal ground (an edge the map does not have bounds nothing).
    inside: ((b) => !b || ((b.x0 === null || v.x - v.w / 2 >= b.x0) && (b.x1 === null || v.x + v.w / 2 <= b.x1) && (b.y0 === null || v.y - v.h / 2 >= b.y0) && (b.y1 === null || v.y + v.h / 2 <= b.y1)))(st.field.bounds),
  };
}

/** The ride's own state put back after mountBarOf, the bar gone, the shake the setting's start. */
function mountBarBack(): void {
  if (!barKept || !shown) return;
  mountBarOf(null, null, 0, 0, true);
  (scene as LevelView).setScreenShake(null);
  (scene as LevelView).setMountHealthBar(null);
  barKept = null;
}

/** How many of the nearest regulars viewAt names: the page's own, no number of the game. */
const NEAR_KEPT = 8;

/** The rules' own view put back after viewAt. */
function viewBack(): void {
  if (!viewKept || !shown) return;
  shown.view.w = viewKept.w;
  shown.view.h = viewKept.h;
  shown.view.zoom = viewKept.zoom;
  viewKept = null;
}

/**
 * What the floors of the screen come to at the picture last shown: the width of a mark's line and the height
 * and stroke of a digit, in pixels and in points, for marks of the sizes given (in L). The same rows of the
 * table the scene draws with, laid for one point of the screen as the view last gave it.
 */
function floors(pxPerPt: number, radii: number[]): Record<string, number>[] {
  const view = scene as LevelView;
  const point = view.pointL();
  const pxPerL = pxPerPt / point;
  const out: Record<string, number>[] = [];
  const lay = (it: DrawItem): { shape: string; sx: number; sy: number; p0: number; alpha: number }[] => {
    const parts: { shape: string; sx: number; sy: number; p0: number; alpha: number }[] = [];
    rowOf(it.kind).parts(it, { add: (shape, _x, _y, sx, sy, _rot, _colour, alpha, p0 = 0) => { parts.push({ shape, sx, sy, p0, alpha }); }, pointL: point });
    return parts;
  };
  const line = (p: { shape: string; sx: number; p0: number }): number => p.sx * (p.shape === 'annulus' ? 1 - p.p0 : LINE_SHARE[p.shape as keyof typeof LINE_SHARE]);
  for (const r of radii) {
    const hit = lay({ ...blankItem(), kind: 'hazard', look: hazardLook('circle', 'Hit'), form: 'tell', t: 0.5, size: r }).find((p) => p.sx === r && p.shape !== 'disc' && p.shape !== 'discBig')!;
    const warn = lay({ ...blankItem(), kind: 'warning', look: 'circle', form: 'tell', t: 0.5, size: r }).find((p) => p.sx === r && p.shape !== 'disc' && p.shape !== 'discBig')!;
    const wall = lay({ ...blankItem(), kind: 'arena', form: 'fight', flags: FLAG.set, t: 1, size: r }).find((p) => p.sx === r)!;
    const band = lay({ ...blankItem(), kind: 'arena', form: 'warning', size: r })[0]!;
    out.push({
      radiusL: r, pxPerL,
      hitLinePx: line(hit) * pxPerL, hitLinePt: line(hit) / point,
      warningLinePx: line(warn) * pxPerL, warningLinePt: line(warn) / point,
      wallLinePx: line(wall) * pxPerL, wallLinePt: line(wall) / point,
      bandPx: band.sx * (1 - band.p0) * pxPerL, bandPt: (band.sx * (1 - band.p0)) / point, bandAlpha: band.alpha,
    });
  }
  for (const flags of [0, FLAG.crit]) {
    const digit = lay({ ...blankItem(), kind: 'number', value: 8, size: pickupSize(), flags })[0]!;
    out.push({ crit: flags ? 1 : 0, pxPerL, digitPx: digit.sy * pxPerL, digitPt: digit.sy / point, strokePx: digit.sy * RATIO.digitStroke * pxPerL, strokePt: (digit.sy * RATIO.digitStroke) / point });
  }
  return out;
}

/**
 * THE PAGE'S HANDS FOR THE SHEET OF WHERE A FOE'S SPARK AND THE BURST OF ITS DEATH LIE (spark-order-still.mjs;
 * the lead's sc173 of Dec 10, 2026, 8:47 AM MT: "ONE SHEET for my look: before and after, a cut of the sword
 * over the spark of its own blow, and a death burst among a crowd, computer and upright phone at true size").
 * sparksLieAs: the word of the model's switch (kinds.ts, SPARKS_LIE) for the pictures that follow.
 * sparkMoment: rides the run in hand on, a step at a time, to the first step that shows what is asked:
 *  - `cut`: a foe is hit on this step by the weapon of the knight's first slot, at a place inside a live
 *    shape of that weapon, and the list (the sparks with their bodies) holds a spark there UNDER that
 *    shape's item;
 *  - `cutAny`: the same with the spark and the shape's item both listed, in either order (where no step
 *    of the ride has the shape over the spark, the sheet shows what the list does);
 *  - `crowd`: a foe dies on this step, the list holds a burst at its place, `crowd` live bodies or more
 *    stand within `nearL` of it and one of them, lower on the screen and within half of that, is listed
 *    OVER the burst.
 * It is a ride of the rules: no state is made by hand. `nearL` and `crowd` are the script's own framing.
 * placePx: where a place of the ground lies in the window at the picture last listed, in pixels.
 */
function sparksLieAs(word: string): string {
  const lie = (SPARKS_LIE as Record<string, (typeof SPARKS_LIE)[keyof typeof SPARKS_LIE]>)[word];
  if (lie === undefined) throw new Error(`There is no word "${word}" of where the sparks lie: the words are ${Object.keys(SPARKS_LIE).join(', ')}`);
  (scene as unknown as { model: { sparksLie: string } }).model.sparksLie = lie;
  return lie;
}

function placePx(x: number, y: number): { x: number; y: number } {
  const cam = (scene as unknown as { model: { camera: { x: number; y: number; w: number; h: number } } }).model.camera;
  const px = Math.max(width / cam.w, height / cam.h);
  return { x: width / 2 + (x - cam.x) * px, y: height / 2 + (y - cam.y) * px };
}

function sparkMoment(want: string, most: number, crowd: number, nearL: number): Record<string, number | string | boolean> {
  if (want !== 'cut' && want !== 'cutAny' && want !== 'crowd') throw new Error(`There is no moment "${want}": the moments are cut, cutAny, crowd`);
  if (!run) throw new Error('sparkMoment: no run is started');
  const sim = run;
  const model = (scene as unknown as { model: { sparksLie: string; list(state: State, alpha: number): readonly DrawItem[] } }).model;
  const was = model.sparksLie;
  model.sparksLie = SPARKS_LIE.withBody;
  const hz = settingNumber('sim_step_hz');
  let found: Record<string, number | string | boolean> | null = null;
  // Whether a place lies in a shape of the rules, by its outline (an arc's whole circle: the hit's own weapon names the blow).
  const inShape = (holed: State['shapes'][number]['shape'], x: number, y: number): boolean => {
    const sh = wholeOf(holed);
    if (sh.kind === 'circle') return Math.hypot(x - sh.x, y - sh.y) <= sh.r;
    if (sh.kind === 'capsule') {
      const dx = sh.x1 - sh.x0, dy = sh.y1 - sh.y0, len2 = dx * dx + dy * dy;
      const t = len2 > 0 ? Math.max(0, Math.min(1, ((x - sh.x0) * dx + (y - sh.y0) * dy) / len2)) : 0;
      return Math.hypot(x - (sh.x0 + dx * t), y - (sh.y0 + dy * t)) <= sh.r;
    }
    if (sh.kind === 'box') return Math.hypot(x - sh.x, y - sh.y) <= Math.hypot(Math.hypot(sh.hx, sh.hy), sh.w);
    return Math.hypot(x - sh.x, y - sh.y) <= sh.rOuter;
  };
  const nearest = (list: readonly DrawItem[], kind: string, x: number, y: number): number => {
    let best = -1, bestD = Infinity;
    for (let i = 0; i < list.length; i++) {
      const o = list[i]!;
      if (o.kind !== kind) continue;
      const d = Math.hypot(o.x - x, o.y - y);
      if (d < bestD) { bestD = d; best = i; }
    }
    return bestD <= nearL / 2 ? best : -1;
  };
  let steps = 0;
  // What the search met on its way, said where nothing is found.
  const met = { hits: 0, inShape: 0, sparks: 0, shapeListed: 0, deaths: 0, crowds: 0, bursts: 0 };
  const out = rideUntil(sim, hz, most, () => found !== null, (state, events) => {
    scene.tick(state, events);
    steps++;
    const first = state.build.weapons[0];
    for (const e of events) {
      if (found) break;
      if ((want === 'cut' || want === 'cutAny') && e.type === 'enemyHit' && first && e.weapon === first.item) {
        met.hits++;
        const sh = state.shapes.find((o) => o.weapon === e.weapon && o.phase === 'live' && inShape(o.shape, e.pos.x, e.pos.y));
        if (!sh) continue;
        met.inShape++;
        const list = model.list(state, 0);
        const spark = nearest(list, 'spark', e.pos.x, e.pos.y);
        const shape = list.findIndex((o) => o.kind === 'shape' && o.id === sh.id);
        if (spark >= 0) met.sparks++;
        if (shape >= 0) met.shapeListed++;
        if (spark < 0 || shape < 0 || (want === 'cut' && shape < spark)) continue;
        // Where the bodies lie in the list, for the reader of the two places.
        let firstBody = -1, lastBody = -1;
        for (let i = 0; i < list.length; i++) if (list[i]!.kind === 'enemy') { if (firstBody < 0) firstBody = i; lastBody = i; }
        found = { found: true, want, tick: state.clock.tick, x: e.pos.x, y: e.pos.y, weapon: String(e.weapon), form: first.form, shape: wholeOf(sh.shape).kind, sparkAt: spark, shapeAt: shape, firstBodyAt: firstBody, lastBodyAt: lastBody, riderAt: list.findIndex((o) => o.kind === 'rider'), listed: list.length, ...met };
      }
      if (want === 'crowd' && e.type === 'enemyKilled') {
        const about = state.enemies.filter((o) => !o.gone && o.id !== e.id && Math.hypot(o.pos.x - e.pos.x, o.pos.y - e.pos.y) <= nearL);
        met.deaths++;
        if (about.length < crowd) continue;
        met.crowds++;
        const list = model.list(state, 0);
        const burst = nearest(list, 'burst', e.pos.x, e.pos.y);
        if (burst < 0) continue;
        met.bursts++;
        let over = 0;
        for (let i = burst + 1; i < list.length; i++) {
          const o = list[i]!;
          if (o.kind === 'enemy' && o.y > e.pos.y && Math.hypot(o.x - e.pos.x, o.y - e.pos.y) <= nearL / 2) over++;
        }
        if (over === 0) continue;
        found = { found: true, want, tick: state.clock.tick, x: e.pos.x, y: e.pos.y, body: String(e.body), form: e.form, about: about.length, over, burstAt: burst, listed: list.length };
      }
    }
  });
  model.sparksLie = was;
  return found ?? { found: false, want, end: out.end, steps, tick: sim.state.clock.tick, weapon: String(sim.state.build.weapons[0]?.item ?? 'none'), ...met };
}

const sceneDev = {
  width, height,
  sparksLieAs,
  sparkMoment,
  placePx,
  loadGoing,
  loadCleared,
  loadLane,
  loadMuster,
  musterProof,
  guardsProof,
  loadNeutral,
  loadPoint,
  loadClip,
  loadUnderKnight,
  loadBreath,
  loadNumbers,
  numbersOf,
  numbersNow,
  evolveHeld,
  mountBarOf,
  mountBarBack,
  viewAt,
  viewBack,
  loadWallFoot,
  loadLineWall,
  /** Takes a hazard off the state in hand (point-still.mjs: the same picture with and without its mark). */
  dropHazard(id: number): void {
    const state = need();
    state.hazards = state.hazards.filter((h) => h.id !== id);
  },
  loadGround,
  loadBarriers,
  loadShot,
  loadAura,
  loadGateLeaving,
  loadBehind,
  loadLined,
  loadLinedSolids,
  enterWorld,
  loadGroundCap,
  /** R88: the dim of the listed looks inside a mark, on (the game's) or off (view.ts, setInMarkDim), and what it did in the last picture. */
  setInMarkDim,
  dimFacts: (): typeof dimFacts => ({ ...dimFacts }),
  dimCompare,
  dimProbe,
  groundOpacity,
  smokeProbe,
  setGroundCapped,
  zoom,
  floors,
  /** The pixels of one point of the screen, told to the scene as the app tells it: by resize. */
  pointScale(pxPerPt: number): void {
    pointPx = pxPerPt;
    scene.resize(width, height, pxPerPt);
  },
  /**
   * Reduce motion on or off, as the app sets it: the scene's own option (model.ts, setReduceMotion) and, in a
   * run, the rules' option by the input of the contract, taken with one step of the run.
   */
  reduceMotion(on: boolean): void {
    (scene as LevelView).setReduceMotion(on);
    if (!run) return;
    const report = run.step([{ type: 'options', reduceMotion: on }]);
    scene.tick(run.state, report.events);
  },
  /** The cross-fade's length at a step of the rules' zoom under Reduce motion, in seconds (kinds.ts). */
  cutFadeS(): number {
    return cutFadeS();
  },
  /** How much of the picture before a cut the last picture still showed, from 1 to 0 (view.ts, fade). */
  cutFade(): number {
    return (scene as LevelView).fadeLeft();
  },
  /** The pixels of one L in the last picture, as the scene drew it (not as the rules' view has it). */
  drawnPxPerL(): number {
    const point = (scene as LevelView).pointL();
    return point > 0 ? pointPx / point : 0;
  },
  /** The shake of the last picture (model.ts): its most move in L, and the move and the roll it gave. */
  shake(): { x: number; y: number; roll: number; amplitudeL: number } {
    return (scene as LevelView).shake();
  },
  /**
   * The top HUD strip of a ring fight as the screens compose it (src/ui/hud-top.ts: the row with the boss's
   * block), as a share of this window's height, at the first Text size: what the app sends the rules.
   */
  composedHudShare(): number {
    const PER_CENT = 100;
    // The window as the reference shape it is, with that shape's insets (it throws by name on a window that is none).
    return hudTopShareOf(referenceWindow('the dev page', { width, height }), textScales()[0]! * PER_CENT);
  },
  load,
  startRun,
  startReplay,
  aimRide,
  foxRide,
  deathFireRide,
  helperRide,
  deathFireUnder,
  deathFireOn,
  solidRide,
  foxTrailProof,
  hoofRide,
  hoofStep,
  hoofProof,
  ashRide,
  ashStep,
  ashNow,
  ashProof,
  replayTo,
  replayOn,
  groundNow,
  replayStep,
  /**
   * A light pass that changes nothing, set to the page's view or taken away (kit/REQUESTS.md R2; view.ts,
   * setLight): two nodes it never fills and white for every item. For the measure that the three layers
   * alone move no picture and cost no call (dev/mark-edges-cost.mjs, --of light). Gives how many items the
   * last picture asked it of.
   */
  whiteLight(on: boolean): number {
    const asked = whiteAsked;
    whiteAsked = 0;
    (scene as LevelView).setLight(on ? WHITE_LIGHT : null);
    return asked;
  },
  /** The pale line's switch of the page's view (view.ts, LevelView.markLine; kinds.ts, MARK_LINE_LISTED): the game's own stays as it is. */
  markLine(on: boolean): boolean {
    (scene as LevelView).markLine = on;
    return (scene as LevelView).markLine;
  },
  /** The switch of the edges over the weapons' looks of the page's view (view.ts, LevelView.markEdges; kinds.ts, MARK_EDGES_LISTED): for the picture before the flip and now, and what the edges cost (dev/mark-edges-cost.mjs). The game's own stays as it is. */
  markEdges(on: boolean): boolean {
    (scene as LevelView).markEdges = on;
    return (scene as LevelView).markEdges;
  },
  /**
   * The ride in hand as it stands (its tick, the bodies not gone, the rules' hazards, the screen over the field,
   * whether it has ended) and, where `drawn`, what the edges add to its picture: the parts the view lays with
   * the edges' switch off and on (the scene's own draw, nothing sent to the canvas); the switch is left as it
   * was. For dev/mark-edges-cost.mjs.
   */
  edgesNow(drawn: boolean): Record<string, number | string | boolean> {
    const st = need();
    const facts = { tick: st.clock.tick, bodies: st.enemies.filter((e) => !e.gone).length, hazards: st.hazards.length, overlay: st.run.overlay ? st.run.overlay.kind : 'none', ended: st.run.end !== null };
    if (!drawn) return facts;
    const view = scene as LevelView;
    const was = view.markEdges;
    view.markEdges = false;
    scene.draw(st, 1);
    const partsBefore = view.counts().parts;
    view.markEdges = true;
    scene.draw(st, 1);
    const partsAfter = view.counts().parts;
    view.markEdges = was;
    return { ...facts, partsBefore, partsAfter };
  },
  /** The switch of the line's cut at a map's walls (view.ts, LevelView.lineWallCut): for the picture before the ruling and now. */
  lineWallCut(on: boolean): boolean {
    (scene as LevelView).lineWallCut = on;
    return (scene as LevelView).lineWallCut;
  },
  /** The switch of the line's cut where a solid stands (view.ts, LevelView.lineCut): for a still with and without it. */
  lineCut(on: boolean): boolean {
    (scene as LevelView).lineCut = on;
    return (scene as LevelView).lineCut;
  },
  rideTo,
  rideSteps,
  barClipTo,
  barClipStep,
  barClipFollow,
  barHeld,
  barDrop,
  /** The body whose wind-up `rideTo('windUp', ...)` waits for, by its data id; '' for any. */
  windUpOf(body: string, first = false, unhurt = false): void {
    windBody = body;
    windFirst = first;
    windUnhurt = unhurt;
  },
  /** One more tick of the ride, following the body `rideTo('windUp', ...)` stopped on (the strip of a tell). */
  windStep,
  washProof,
  pixelsAt,
  ringSpot,
  /** The same body as it stands now, with no step. */
  windNow(): Record<string, number | string | boolean> {
    return windNow(need());
  },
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

// Opened by hand: ?scene=demo|cap&row=computer&diagnostic=standins|albedo|light|marks|edges&after=6
const q = new URLSearchParams(window.location.search);
if (q.has('scene')) {
  load(q.get('scene')!, q.get('row') ?? 'computer', Number(q.get('after') ?? 0));
  const named = q.get('diagnostic');
  const views: readonly SceneDiagnostic[] = ['standins', 'albedo', 'light', 'marks', 'edges'];
  sceneDev.show(0.5, views.find((v) => v === named) ?? 'none');
}
