/**
 * A MEASURE, NO CURE (the keeper's row O3245, LOT JO, by the lead's word pm288 (2) of Dec 11, 2026): "a played
 * fight of Castellan Vane (a stored ride if one holds his death; else a ride played in memory through the rules
 * to his death ...): at every step of his death, in the four windows, the iPad first: is his picture whole
 * inside the window and clear of the top bars. Give per window: the steps of the death, the least distance of
 * his top from the window's top edge and from the lower line of the top bars, and whether the camera holds in a
 * ring at those steps."
 *
 * IT RUNS ONLY WHEN ASKED: `LORD_DEATH_MEASURE=stored npx vitest run tests/sim/integration/lord-death-window.measure.test.ts`
 * (the stored rides of judged/ that end his level cleared), or `LORD_DEATH_MEASURE=wide,phone-sideways` (windows
 * by the names of the judged rides: each is ridden in memory on his level by the bed's every-tick rider kept
 * alive, RunStart.keptAlive, as tests/sim/boss/marks-in-window.measure.test.ts rides; LORD_DEATH_SEEDS gives
 * other seeds than the bed's, commas between). Without the word the file is skipped whole: a ride of his level
 * is minutes of a machine and the file holds no rule.
 * A RIDE IN MEMORY STARTS as the first stored ride that cleared his level started (its loadout, its ranks, its
 * purchases), in the window asked: the cap row of that window's judged ride of the least seed, and THE VIEW THE
 * APP TELLS IN A LORD'S FIGHT (src/ui/hud-top.ts, windowView with the kind of bar barKindOf gives a lord's
 * fight, `captioned`, at the first Text size, of the window of config/showcase.json), from the first step: the
 * app tells that view when the bar is owed (barOwedNow), which a ride under Node has no app to do.
 *
 * WHAT IS READ on every step the fight says `dying` (BossFight.pose, src/sim/boss/lords/seam.ts), and on every
 * step after it on which the scene still lists his dead body with a picture: the scene's own item of him
 * (src/scenes/level/model.ts, list at the tick itself), handed to his own painter (src/world/bodies/lord.ts,
 * lordPainter, with the frames of public/assets/<pack>/pack.json); the pictures the painter lays of his part
 * (his key and its outline; the shadow is the common part's and is not counted). His painter is set in the
 * world's register for the file's time, his line alone: the scene keeps a dead body on its list only for a
 * painter that answers for it (model.ts, at `enemyKilled`). The camera of that picture
 * (pictureCamera; State.view at the tick itself); and the window's px by the scene's rule (the window's middle is
 * the camera's middle, a L is the window's side over the camera's). The top bars: base.hudTop (the foot of the
 * boss's block, the camera's one number) and hudFoot (the tray's foot where the window has a tray that hangs
 * lower), laid under the window's top at 1.00x, in px.
 * No number of the game is typed.
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import showcase from '../../../config/showcase.json';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { SceneModel } from '../../../src/scenes/level/model';
import { STEER_GRID, buildModules, createSim, hudFoot, ticksOf } from '../../../src/sim/index';
import { partsUnderBody, windowView } from '../../../src/ui/hud-top';
import { layoutWindow, referenceWindow, textScales } from '../../../src/ui/window-rule';
import type { CapRowName, InputEvent, ReplayFile, RunStart, State } from '../../../src/sim/index';
import { ringFit } from '../../../src/sim/rider/index';
import { register, unregister } from '../../../src/world/index';
import { LORDS, LORD_FORM, lordBody, lordPainter } from '../../../src/world/bodies/lord';
import type { FrameBook } from '../../../src/world/bodies/regular';
import { BED_SEEDS, EveryTickRider } from './bed';

const ASKED = (process.env['LORD_DEATH_MEASURE'] ?? '').split(',').map((s) => s.trim()).filter((s) => s !== '');
const SEEDS = (process.env['LORD_DEATH_SEEDS'] ?? '').split(',').map((s) => s.trim()).filter((s) => s !== '').map(Number);
const OUT = process.env['LORD_DEATH_OUT'] ?? '';
/**
 * LORD_DEATH_WALK=up|down|left|right: in a ride in memory, from the first step of his death the knight is
 * steered that one way at full tilt (the rider's answers to an open overlay stay his own), so the camera is
 * read with the knight as far from the dying lord as the ring lets him go. Unset: the rider rides on as he does.
 */
const WALKS: Record<string, readonly [number, number]> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const WALK = process.env['LORD_DEATH_WALK'] ?? '';
if (WALK !== '' && WALKS[WALK] === undefined) throw new Error(`LORD_DEATH_WALK names no way: ${WALK}`);
/**
 * LORD_DEATH_HOLD=1: the ride is held to game-plan/ENEMIES-lords.md l.847 ("Hold through the visible six-pose
 * death and ring release (`lord_death_s`, 3.0 s)"): on every tick of his death the scene lists a picture of him,
 * no side of it lies past an edge of the window, its top lies under the foot of the boss's block (base.hudTop)
 * and its box meets no part of the HUD over the field (base.hudOver: a tray's rows stand at one side of a wide
 * window, so the line of the tray's foot alone hides nothing). Unset: the ride is measured and said, held to
 * nothing but its end.
 */
const HOLD = (process.env['LORD_DEATH_HOLD'] ?? '') !== '';

/** The six keys of his death, held: what of them a player of this window does not see whole. */
function held(r: Ride): void {
  if (!HOLD) return;
  const dying = r.stills.filter((s) => !s.dead);
  const had = new Set(dying.map((s) => s.tick));
  let none = 0;
  for (let t = r.dyingFrom; t < r.deadFrom; t++) if (!had.has(t)) none += 1;
  expect(none, `${r.name}: ticks of his death on which the scene lists no picture of him (a body out of the view is not listed)`).toBe(0);
  expect(dying.filter((s) => s.rightPx > r.size.width || s.leftPx < 0 || s.bottomPx > r.size.height || s.topPx < 0).map((s) => s.tick), `${r.name}: ticks of his death with his picture past an edge of the window`).toEqual([]);
  expect(dying.filter((s) => s.topPx < s.stripPx || s.under.length > 0).map((s) => s.tick), `${r.name}: ticks of his death with his top above the foot of the boss's block or his box on a part of the HUD over the field`).toEqual([]);
}

/** A test's own limit, a test's clock: his level ridden whole on the real loop, with the scene's model beside it. */
const MEASURE_RIDE_MS = 3_600_000;
vi.setConfig({ testTimeout: MEASURE_RIDE_MS });

const DIR = 'judged';
const NAMED = /^(.+)-seed-(\d+)-(.+)\.json$/;
/** The lord measured: the first of the register (Castellan Vane, the lord of the first land). */
const LORD = LORDS[0]!;
const LEVEL = `LA${LORD.land}.10`;

type Facts = { wL: number; hL: number; ax: number; ay: number };
const PACK = JSON.parse(readFileSync(resolve(`public/assets/${LORD.pack}/pack.json`), 'utf8')) as { frames: Record<string, Facts> };
const frames: FrameBook = (name) => PACK.frames[name] ?? null;
const paint = lordPainter(lordBody(LORD.id, LORD.part, LORD.land), frames);

interface Step {
  tick: number; pose: string; stage: string; dead: boolean; key: string; alpha: number;
  /** His picture's box in the window, px: the key and its outline together. */
  topPx: number; bottomPx: number; leftPx: number; rightPx: number; keyTopPx: number; footPx: number;
  pxPerL: number; zoom: number; viewX: number; viewY: number;
  /** The knight's place in the window, px, and how far he stands from the lord's foot point, in L. */
  knightXPx: number; knightYPx: number; apartL: number;
  ring: { x: number; y: number; r: number; locked: boolean } | null;
  /** The foot of the boss's block and of the tray, px under the window's top. */
  stripPx: number; trayPx: number;
  /** The parts of the HUD over the field (base.hudOver) that his box meets: their names. */
  under: string[];
  /** The app's own reading of the same (src/ui/hud-top.ts, partsUnderBody: the parts a big body stands under now, which the HUD thins). */
  underApp: string[];
}

function pageSize(name: string): { width: number; height: number } {
  const key = name.replace(/-(.)/g, (_, c: string) => c.toUpperCase());
  const size = (showcase.windows as unknown as Record<string, { width: number; height: number } | undefined>)[key];
  if (size === undefined || typeof size !== 'object') throw new Error(`config/showcase.json names no window ${key}`);
  return size;
}

/** His picture of this tick, as the scene lists him and his painter lays him; null where nothing of him is laid. */
function read(state: State, model: SceneModel, size: { width: number; height: number }, enemyId: number, dead: boolean): Step | null {
  const items = model.list(state, 1);
  const item = items.find((it) => it.kind === 'enemy' && it.id === enemyId && it.look === LORD.id && it.form === LORD_FORM);
  if (item === undefined) return null;
  const pics: { frame: string; x: number; y: number; w: number; h: number; alpha: number; ax: number; ay: number }[] = [];
  const sink = {
    now: state.clock.tick,
    add: () => {},
    picture: (frame: string, x: number, y: number, w: number, h: number, _rot: number, _tint: number, alpha: number, ax: number, ay: number) => { pics.push({ frame, x, y, w, h, alpha, ax, ay }); },
  } as unknown as WorldSink;
  paint({ ...item } as unknown as WorldItem, sink);
  const his = pics.filter((p) => p.frame.startsWith(`${LORD.part}/`));
  if (his.length === 0) return null;
  const cam = model.pictureCamera() ?? state.view;
  const k = Math.max(size.width / cam.w, size.height / cam.h);
  const px = (x: number): number => size.width / 2 + (x - cam.x) * k;
  const py = (y: number): number => size.height / 2 + (y - cam.y) * k;
  const box = (p: (typeof his)[number]): { top: number; bottom: number; left: number; right: number } => {
    const a = p.x - p.ax * p.w, b = p.x + (1 - p.ax) * p.w;
    return { top: py(p.y - p.ay * p.h), bottom: py(p.y + (1 - p.ay) * p.h), left: px(Math.min(a, b)), right: px(Math.max(a, b)) };
  };
  const boxes = his.map(box);
  const key = his.find((p) => !p.frame.startsWith(`${LORD.part}/edge-`)) ?? his[0]!;
  const base = state.view.base;
  const at1 = size.height / base.h;
  const top = Math.min(...boxes.map((b) => b.top)), bottom = Math.max(...boxes.map((b) => b.bottom));
  const left = Math.min(...boxes.map((b) => b.left)), right = Math.max(...boxes.map((b) => b.right));
  const under = (base.hudOver ?? []).filter((r) => left < (r.x + r.w) * at1 && right > r.x * at1 && top < (r.y + r.h) * at1 && bottom > r.y * at1).map((r) => r.part);
  const f = state.boss;
  return {
    tick: state.clock.tick, pose: f?.pose ?? '', stage: f?.stage ?? '', dead, key: key.frame.slice(LORD.part.length + 1), alpha: key.alpha,
    topPx: top, bottomPx: bottom, leftPx: left, rightPx: right, keyTopPx: box(key).top, footPx: py(item.y),
    pxPerL: k, zoom: state.view.zoom, viewX: state.view.x, viewY: state.view.y,
    knightXPx: px(state.rider.pos.x), knightYPx: py(state.rider.pos.y), apartL: Math.hypot(state.rider.pos.x - item.x, state.rider.pos.y - item.y),
    ring: f !== null && f.ring !== null ? { x: f.ring.x, y: f.ring.y, r: f.ring.r, locked: f.ring.locked } : null,
    stripPx: base.hudTop * at1, trayPx: hudFoot(state) * at1, under, underApp: partsUnderBody(state),
  };
}

interface Ride { name: string; what: string; seed: number; size: { width: number; height: number }; steps: number; ended: string; met: number; dyingFrom: number; deadFrom: number; afterTicks: number; afterListed: number; fit: string; base: string; stills: Step[] }

/** One ride, stepped to its end or its cap; `inputsOf` gives the inputs of each step. */
function ride(name: string, what: string, start: RunStart, seed: number, capRow: CapRowName, cap: number, inputsOf: (state: State, played: number) => InputEvent[] | Parameters<ReturnType<typeof createSim>['step']>[0]): Ride {
  const sim = createSim(start, seed, capRow, buildModules());
  const state = sim.state;
  const model = new SceneModel();
  const size = pageSize(name);
  const out: Ride = { name, what, seed, size, steps: 0, ended: '', met: -1, dyingFrom: -1, deadFrom: -1, afterTicks: 0, afterListed: 0, fit: '', base: '', stills: [] };
  let lord = -1;
  let after = false;
  let lastTick = -1;
  for (; out.steps < cap && state.run.end === null; out.steps++) {
    const events = sim.step(inputsOf(state, out.steps) as Parameters<typeof sim.step>[0]).events;
    model.tick(state, events);
    const f = state.boss;
    if (f !== null && f.pose !== undefined && lord < 0) {
      const body = state.enemies.find((e) => e.id === f.enemyId);
      if (body !== undefined && body.body === LORD.id) {
        lord = f.enemyId;
        out.met = state.clock.tick;
      }
    }
    if (lord < 0) continue;
    // He is dying while the fight says so and his body still stands in the state; after it he is dead.
    const dying = !after && f !== null && f.enemyId === lord && f.pose === 'dying' && state.enemies.some((e) => e.id === lord && !e.gone);
    if (dying && out.dyingFrom < 0) {
      out.dyingFrom = state.clock.tick;
      const base = state.view.base;
      if (f.ring !== null) {
        const fit = ringFit(sim.data, base, f.ring.r);
        out.fit = `ring r ${f.ring.r}; outer ${fit.outer}; need ${fit.need}; cap ${fit.cap}; zoom ${fit.zoom}; fitsX ${fit.fitsX}; fitsY ${fit.fitsY}; room ${fit.room}; held ${fit.held}`;
      }
      const at1 = size.height / base.h;
      out.base = `base w ${base.w} h ${base.h} hudTop ${base.hudTop} hudTray ${base.hudTray ?? 'none'} hudRow ${base.hudRow ?? 'none'}; parts over the field (base.hudOver) ${(base.hudOver ?? []).length}: ${(base.hudOver ?? []).map((q) => `${q.part} x ${r2(q.x * at1)} to ${r2((q.x + q.w) * at1)} px, y ${r2(q.y * at1)} to ${r2((q.y + q.h) * at1)} px`).join('; ') || 'none'}`;
    }
    if (out.dyingFrom < 0) continue;
    if (!dying && !after) {
      after = true;
      out.deadFrom = state.clock.tick;
    }
    // A tick the world stands on (a hand, a prompt, the run's end) is one picture: read once.
    if (state.clock.tick === lastTick) continue;
    lastTick = state.clock.tick;
    const s = read(state, model, size, lord, after);
    if (after) {
      out.afterTicks += 1;
      if (model.list(state, 1).some((it) => it.kind === 'enemy' && it.id === lord)) out.afterListed += 1;
    }
    if (s !== null) out.stills.push(s);
  }
  out.ended = state.run.end === null ? 'the cap of steps' : `${state.run.end.route} at tick ${state.run.end.tick}`;
  return out;
}

const least = (xs: number[]): number => (xs.length === 0 ? NaN : Math.min(...xs));
const most = (xs: number[]): number => (xs.length === 0 ? NaN : Math.max(...xs));
const r2 = (x: number): string => (Number.isFinite(x) ? x.toFixed(2) : 'none');

function say(r: Ride): void {
  const lines: string[] = [];
  lines.push(`LORD-DEATH ${r.name} (${r.size.width}x${r.size.height}), ${r.what}, seed ${r.seed}: steps ${r.steps}, ended ${r.ended}; the lord met at tick ${r.met}, dying from ${r.dyingFrom}, dead from ${r.deadFrom}; after his death the world took ${r.afterTicks} ticks more, the scene listed a body of his id on ${r.afterListed} of them`);
  lines.push(`LORD-DEATH ${r.name}: ${r.base}; ${r.fit}`);
  for (const [word, set] of [['DYING', r.stills.filter((s) => !s.dead)], ['DEAD (his last key fading)', r.stills.filter((s) => s.dead)]] as const) {
    if (set.length === 0) { lines.push(`LORD-DEATH ${r.name} ${word}: no step with a picture of him`); continue; }
    const worst = set.reduce((a, b) => (b.topPx < a.topPx ? b : a));
    const byKey = new Map<string, Step[]>();
    for (const s of set) byKey.set(s.key, [...(byKey.get(s.key) ?? []), s]);
    lines.push(`LORD-DEATH ${r.name} ${word}: ${set.length} steps, ticks ${set[0]!.tick} to ${set[set.length - 1]!.tick}; his top from the window's top edge, least ${r2(least(set.map((s) => s.topPx)))} px (tick ${worst.tick}, ${worst.key}), most ${r2(most(set.map((s) => s.topPx)))} px; the key's own top least ${r2(least(set.map((s) => s.keyTopPx)))} px; his foot ${r2(least(set.map((s) => s.footPx)))} to ${r2(most(set.map((s) => s.footPx)))} px; his lowest ${r2(most(set.map((s) => s.bottomPx)))} px; his sides ${r2(least(set.map((s) => s.leftPx)))} to ${r2(most(set.map((s) => s.rightPx)))} px`);
    lines.push(`LORD-DEATH ${r.name} ${word}: the block's foot ${r2(least(set.map((s) => s.stripPx)))} to ${r2(most(set.map((s) => s.stripPx)))} px, the tray's foot ${r2(least(set.map((s) => s.trayPx)))} to ${r2(most(set.map((s) => s.trayPx)))} px; his top less the block's foot, least ${r2(least(set.map((s) => s.topPx - s.stripPx)))} px; less the tray's foot, least ${r2(least(set.map((s) => s.topPx - s.trayPx)))} px; steps with his top above the block's foot ${set.filter((s) => s.topPx < s.stripPx).length}, above the tray's foot ${set.filter((s) => s.topPx < s.trayPx).length}, above the window's top ${set.filter((s) => s.topPx < 0).length}; steps with his whole picture above the block's foot ${set.filter((s) => s.bottomPx <= s.stripPx).length}; steps his box met a part over the field ${set.filter((s) => s.under.length > 0).length} (${[...new Set(set.flatMap((s) => s.under))].join(', ') || 'none'})`);
    lines.push(`LORD-DEATH ${r.name} ${word}: the camera: a ring stood on ${set.filter((s) => s.ring !== null).length} steps, locked on ${set.filter((s) => s.ring !== null && s.ring.locked).length}; zoom ${least(set.map((s) => s.zoom))} to ${most(set.map((s) => s.zoom))}; px a L ${r2(least(set.map((s) => s.pxPerL)))} to ${r2(most(set.map((s) => s.pxPerL)))}; the view's middle moved over these steps by ${most(set.map((s) => s.viewX)) - least(set.map((s) => s.viewX))} L across and ${most(set.map((s) => s.viewY)) - least(set.map((s) => s.viewY))} L up and down; the ring's middle less the view's middle on the first step: ${set[0]!.ring ? `${set[0]!.ring.x - set[0]!.viewX} across, ${set[0]!.ring.y - set[0]!.viewY} down` : 'no ring'}; the knight in the window ${r2(least(set.map((s) => s.knightXPx)))} to ${r2(most(set.map((s) => s.knightXPx)))} px across, ${r2(least(set.map((s) => s.knightYPx)))} to ${r2(most(set.map((s) => s.knightYPx)))} px down, ${r2(least(set.map((s) => s.apartL)))} to ${r2(most(set.map((s) => s.apartL)))} L from the lord's foot point`);
    lines.push(`LORD-DEATH ${r.name} ${word}: by the app's own reading (partsUnderBody) he stood under a part of the HUD on ${set.filter((s) => s.underApp.length > 0).length} steps (${[...new Set(set.flatMap((s) => s.underApp))].join(', ') || 'none'})`);
    lines.push(`LORD-DEATH ${r.name} ${word}: the window's sides: steps with his picture past the right edge ${set.filter((s) => s.rightPx > r.size.width).length} (wholly past it ${set.filter((s) => s.leftPx >= r.size.width).length}), past the left edge ${set.filter((s) => s.leftPx < 0).length} (wholly ${set.filter((s) => s.rightPx <= 0).length}), past the lower edge ${set.filter((s) => s.bottomPx > r.size.height).length} (wholly ${set.filter((s) => s.topPx >= r.size.height).length}); alpha on those steps ${r2(least(set.filter((s) => s.rightPx > r.size.width || s.leftPx < 0 || s.bottomPx > r.size.height).map((s) => s.alpha)))} to ${r2(most(set.filter((s) => s.rightPx > r.size.width || s.leftPx < 0 || s.bottomPx > r.size.height).map((s) => s.alpha)))}`);
    for (const [key, ss] of byKey) lines.push(`LORD-DEATH ${r.name} ${word} ${key}: ${ss.length} steps (ticks ${ss[0]!.tick} to ${ss[ss.length - 1]!.tick}), top ${r2(least(ss.map((s) => s.topPx)))} to ${r2(most(ss.map((s) => s.topPx)))} px, alpha ${least(ss.map((s) => s.alpha)).toFixed(3)} to ${most(ss.map((s) => s.alpha)).toFixed(3)}`);
  }
  if (r.dyingFrom > 0 && r.deadFrom > 0) {
    const had = new Set(r.stills.filter((s) => !s.dead).map((s) => s.tick));
    let none = 0;
    for (let t = r.dyingFrom; t < r.deadFrom; t++) if (!had.has(t)) none += 1;
    lines.push(`LORD-DEATH ${r.name}: ticks of his death ${r.deadFrom - r.dyingFrom}, of them with no picture of him listed by the scene (a body out of the view is not listed) ${none}`);
  }
  console.log(lines.join('\n'));
  if (OUT !== '') writeFileSync(`${OUT}${WALK === '' ? '' : `-walk-${WALK}`}-${r.name}-${r.seed}.json`, JSON.stringify(r) + '\n');
}

/** The stored rides of his level that ended cleared, by their window's name. */
function storedRides(): { name: string; file: ReplayFile }[] {
  return readdirSync(DIR).filter((f) => NAMED.test(f)).sort()
    .map((f) => ({ name: NAMED.exec(f)![3]!, file: JSON.parse(readFileSync(`${DIR}/${f}`, 'utf8')) as ReplayFile }))
    .filter((r) => r.file.start.level === LEVEL && r.file.end?.route === 'clear');
}

/** The cap row of a window: that of its judged ride of the least seed, the first by its file's name. */
function capRowOf(name: string): CapRowName {
  const files = readdirSync(DIR).filter((f) => NAMED.test(f) && NAMED.exec(f)![3] === name).sort((a, b) => Number(NAMED.exec(a)![2]) - Number(NAMED.exec(b)![2]) || (a < b ? -1 : 1));
  if (files.length === 0) throw new Error(`no judged ride of the window ${name} under ${DIR}/`);
  return (JSON.parse(readFileSync(`${DIR}/${files[0]!}`, 'utf8')) as ReplayFile).capRow;
}

/** The view the app tells in a lord's fight, in the window of config/showcase.json of that name, at the first Text size. */
function lordView(name: string, data: Parameters<typeof windowView>[2]): RunStart['view'] {
  const key = name.replace(/-(.)/g, (_, c: string) => c.toUpperCase());
  const win = referenceWindow(key, pageSize(name));
  const HUNDRED = 100;
  return windowView(win, layoutWindow(win), data, textScales()[0]! * HUNDRED, 'captioned');
}

describe.skipIf(ASKED.length === 0)('A MEASURE: the lord of the first land at every step of his death, against the window and the top bars (O3245)', () => {
  beforeAll(() => register('enemy', LORD.id, LORD_FORM, paint));
  afterAll(() => unregister('enemy', LORD.id, LORD_FORM));

  it.skipIf(!ASKED.includes('stored'))('the stored rides that end his level cleared, stepped anew', () => {
    const rides = storedRides();
    expect(rides.length, `stored rides of ${LEVEL} that ended cleared`).toBeGreaterThan(0);
    for (const { name, file } of rides) {
      const byTick = new Map<number, InputEvent[]>();
      for (const i of file.inputs) byTick.set(i.tick, [...(byTick.get(i.tick) ?? []), i]);
      const r = ride(name, 'a stored ride', file.start, file.seed, file.capRow, file.steps, (_s, played) => byTick.get(played) ?? []);
      say(r);
      expect(r.ended, name).toBe(`${file.end!.route} at tick ${file.end!.tick}`);
      expect(r.dyingFrom, `${name}: his death`).toBeGreaterThan(0);
      held(r);
    }
  });

  for (const name of ASKED.filter((a) => a !== 'stored')) {
    it(`${name}: his level ridden in memory by the bed's every-tick rider kept alive, to his death`, () => {
      const cleared = storedRides()[0];
      expect(cleared, `a stored ride that cleared ${LEVEL}, for the start of a ride in memory`).toBeDefined();
      const capRow = capRowOf(name);
      let reached = false;
      for (const seed of SEEDS.length > 0 ? SEEDS : [...BED_SEEDS]) {
        const rider = new EveryTickRider(seed);
        const probe = createSim(cleared!.file.start, seed, capRow, buildModules());
        const start: RunStart = { ...cleared!.file.start, view: lordView(name, probe.data), firstRun: false, keptAlive: true };
        // The measure's own cap, no number of the game: the bed's cap (twice the level's length) four times over, a fight of the level each.
        const cap = (1 + 1 + 1 + 1) * (1 + 1) * ticksOf(probe.data.level(LEVEL as RunStart['level']).lengthS);
        const way = WALKS[WALK];
        const r = ride(name, `a ride in memory, the bed's every-tick rider kept alive${way === undefined ? '' : `, steered ${WALK} at full tilt from the first step of the lord's death`}`, start, seed, capRow, cap, (state) => {
          const ins = rider.inputs(state);
          if (way === undefined || state.boss === null || state.boss.pose !== 'dying') return ins;
          return ins.map((i) => (i.type === 'steer' ? { ...i, x: way[0] * STEER_GRID + 0, y: way[1] * STEER_GRID + 0 } : i));
        });
        say(r);
        if (r.dyingFrom > 0) { reached = true; held(r); break; }
      }
      expect(reached, `${name}: a ride that came to his death`).toBe(true);
    });
  }
});
