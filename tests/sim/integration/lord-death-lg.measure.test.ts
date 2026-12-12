/**
 * A MEASURE, NO CURE (the keeper's LOT LG of Dec 11, 2026, 8:14 PM MT, after rows O3245 and O3265): what the
 * hand-in of LOT JO left UNKNOWN, measured on the real loop.
 *
 * IT RUNS ONLY WHEN ASKED: `LORD_LG=lands,wall,reduce npx vitest run tests/sim/integration/lord-death-lg.measure.test.ts`
 * (any of the three words, commas between; LORD_LG_OUT=<path> writes every tick read as JSON). Without the word
 * the file is skipped whole: it holds no rule. A part that is not asked makes no test (the one place of the kept
 * list of skips is the group).
 *
 * EVERY RIDE is the lord's fight of a land in the real loop (tests/sim/boss/lords/union-ride.ts, lordRide: the
 * level's fights before his told done, the loop stepped to his lock) with THE VIEW THE APP TELLS IN A LORD'S
 * FIGHT in a window of config/showcase.json (src/ui/hud-top.ts windowView, the bar kind `captioned`, the first
 * Text size). He is struck to his last phase by the boss's own damage, and the killing hit is the same damage.
 * The scene's model (src/scenes/level/model.ts) is ticked beside the loop from his lock on.
 *
 * WHAT IS READ on every tick the fight says `dying`, and on the ticks of the camera's way back after it
 * (`boss_camera_ease_s`, by name):
 *  - his PICTURE BOX, the scene's (src/ui/edge-marker.ts pictureBox: as high over his feet as his class is drawn
 *    and as wide), in px of the window by the rules' view (State.view): the box the red of O3245 holds;
 *  - for the lord of the first land, who alone has a painter (src/world/bodies/lord.ts, LORDS), THE PICTURES HIS
 *    PAINTER LAYS of the scene's own item of him (his key and its outline), in px of the window by the camera
 *    of that picture (pictureCamera): what LOT JO measured; null where the scene lists nothing of him;
 *  - the foot of the boss's block (base.hudTop) and of the tray (hudFoot), px under the window's top;
 *  - the rules' view (its middle, its zoom) and the picture's camera (its middle against the view's: the shake).
 *
 * `lands` (1): THE FAR DEATH ON THE UPRIGHT PHONE for the lord of every land that has one, in the form of
 *   lord-death-seen-upright.test.ts: the knight rides to one end of the ring across the window's narrow side for
 *   a crossing's time, then to the other until no part of the lord's box lies in the window (two crossings at
 *   most; where he never is wholly out, the hit falls at the end of them and the line says so); the stick is let
 *   go; the hit falls. From his second key to his last: the ticks whole in the HUD-clear rectangle, part in it,
 *   wholly under the top block, wholly out of the window.
 * `wall` (2): THE SIDEWAYS WINDOWS' WORST CASE (the wide window, the sideways phone, the iPad), the lord of the
 *   first land dying at the ring's top wall with the knight far below him. Two kinds:
 *   PLAYED: the knight rides to the ring's top end for a crossing's time (the lord comes after him), then to its
 *     bottom end; the hit falls on the tick of that ride on which his box's top stood least under the foot of
 *     the block (found by a first ride of the same steps, the loop being the same ride twice); the stick let go;
 *   SET BY HAND, said so in its line: on every tick before the hit the lord's place is set by the test to the
 *     ring's top end, his body's rim on the wall; the knight rides to the ring's bottom end and stands; the hit
 *     falls when knight and view are at rest. No ride of a player: the bound of the case.
 * `reduce` (4): REDUCE MOTION on the upright phone's far death, the lord of the first land: the same ride with
 *   the option off and on (the start's options), the view and the picture's camera read on every tick.
 *
 * No number of the game is typed. A count of ticks of the test's own is named as such.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import showcase from '../../../config/showcase.json';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { hudFoot, ticksOf } from '../../../src/sim/index';
import type { State } from '../../../src/sim/index';
import { pictureBox } from '../../../src/ui/edge-marker';
import type { SafeRect } from '../../../src/ui/edge-marker';
import { windowView } from '../../../src/ui/hud-top';
import { layoutWindow, referenceWindow, textScales } from '../../../src/ui/window-rule';
import { register, unregister } from '../../../src/world/index';
import { LORDS, LORD_FORM, lordBody, lordPainter } from '../../../src/world/bodies/lord';
import type { FrameBook } from '../../../src/world/bodies/regular';
import { LANDS, REACH_CAP, data, lordRide } from '../boss/lords/union-ride';
import type { LordRide, Way } from '../boss/lords/union-ride';
import { rideLimit } from './limits';

// The file's one limit (the folder's term, limits.ts): it rides the real loop.
rideLimit();

const ASKED = (process.env['LORD_LG'] ?? '').split(',').map((s) => s.trim()).filter((s) => s !== '');
const OUT = process.env['LORD_LG_OUT'] ?? '';

/** The kind of bar a lord's fight shows (src/ui/hud-top.ts, barKindOf: a lord's row). */
const LORD_BAR = 'captioned';
const UPRIGHT = 'phoneUpright';
const SIDEWAYS = ['wide', 'phoneSideways', 'ipad'] as const;
const PER_CENT = 100;
const HALF = 2;
/** What a place may stand off itself by the arithmetic alone, in L: no number of the game. */
const SMALL = 1 / (PER_CENT * PER_CENT * PER_CENT);

/** The lord with a painter: the first of the register, the lord of the first land. */
const LORD = LORDS[0]!;
type Facts = { wL: number; hL: number; ax: number; ay: number };
const PACK = JSON.parse(readFileSync(resolve(`public/assets/${LORD.pack}/pack.json`), 'utf8')) as { frames: Record<string, Facts> };
const frames: FrameBook = (name) => PACK.frames[name] ?? null;
const paint = lordPainter(lordBody(LORD.id, LORD.part, LORD.land), frames);

const SECOND_KEY = ticksOf(settingNumber('lord_death_key_every_s'));
const DEATH = ticksOf(settingNumber('lord_death_s'));
const EASE = ticksOf(settingNumber('boss_camera_ease_s'));

type Size = { width: number; height: number };
const sizeOf = (key: string): Size => {
  const size = (showcase.windows as unknown as Record<string, Size | undefined>)[key];
  if (size === undefined || typeof size !== 'object') throw new Error(`config/showcase.json names no window ${key}`);
  return size;
};

const rect = (v: State['view']): SafeRect => ({ left: v.x - v.w / HALF, right: v.x + v.w / HALF, top: v.y - v.h / HALF, bottom: v.y + v.h / HALF });
const clearOf = (v: State['view']): SafeRect => ({ ...rect(v), top: v.y - v.h / HALF + v.base.hudTop * v.zoom });
const shares = (a: SafeRect, b: SafeRect): boolean => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
const within = (a: SafeRect, b: SafeRect): boolean => a.left >= b.left && a.right <= b.right && a.top >= b.top && a.bottom <= b.bottom;
type Band = 'beyond' | 'under' | 'clear' | 'astride';
type Body = { pos: { x: number; y: number }; radius: number };
function bandOf(state: State, lord: Body): Band {
  const box = pictureBox(lord);
  const v = state.view;
  return !shares(box, rect(v)) ? 'beyond' : !shares(box, clearOf(v)) ? 'under' : within(box, clearOf(v)) ? 'clear' : 'astride';
}

interface Box { top: number; bottom: number; left: number; right: number }
interface Tick {
  /** Ticks since the first of his death; whether his death is over (the way back). */
  since: number; dead: boolean; band: Band;
  /** His picture box, the scene's, px of the window by the rules' view. */
  box: Box;
  /** The pictures his painter lays, px of the window by the picture's camera; the key's alpha. Null: none laid. */
  laid: (Box & { alpha: number; key: string }) | null;
  /** The foot of the boss's block and of the tray, px under the window's top. */
  stripPx: number; trayPx: number;
  viewX: number; viewY: number; zoom: number;
  /** The picture's camera's middle off the view's, in L (the shake); null: the scene hands no camera. */
  camOff: number | null;
  knightX: number; knightY: number; lordX: number; lordY: number;
}

interface Seat { r: LordRide; model: SceneModel; size: Size; lord: Body & { id: number }; go(way?: Way): void; letGo(): void }

function seat(land: number, key: string, options?: { reduceMotion: boolean }): Seat {
  const size = sizeOf(key);
  const win = referenceWindow(key, size);
  const view = windowView(win, layoutWindow(win), data, textScales()[0]! * PER_CENT, LORD_BAR);
  const r = lordRide(land, 1, {}, 'lock', options === undefined ? { view } : { view, options });
  const model = new SceneModel();
  model.tick(r.state, []);
  const go = (way: Way = 'still'): void => {
    const n = r.events.length;
    r.step(way);
    model.tick(r.state, r.events.slice(n));
  };
  /** The stick let go: a steer of nothing, told once (a steer stands until the next; lordRide's 'still' tells none). */
  const letGo = (): void => {
    r.state.rider.hp = r.held();
    const events = r.sim.step([{ type: 'steer', x: 0, y: 0 }]).events;
    r.events.push(...events);
    model.tick(r.state, events);
  };
  const s: Seat = { r, model, size, lord: r.body(), go, letGo };
  const reach = (holds: () => boolean, what: string): void => {
    for (let i = 0; !holds(); i++) {
      if (i > REACH_CAP) throw new Error(`land ${land}: ${what} was not reached`);
      go('in');
    }
  };
  for (let p = 1; p < r.phases; p++) {
    r.strike();
    reach(() => r.own().step === 'break', `the break after phase ${p}`);
    reach(() => r.own().step !== 'break', `the end of the break after phase ${p}`);
  }
  s.lord = r.body();
  return s;
}

function read(s: Seat, since: number, dead: boolean): Tick {
  const { state } = s.r;
  const v = state.view;
  const k = Math.max(s.size.width / v.w, s.size.height / v.h);
  const b = pictureBox(s.lord);
  const box: Box = { top: s.size.height / HALF + (b.top - v.y) * k, bottom: s.size.height / HALF + (b.bottom - v.y) * k, left: s.size.width / HALF + (b.left - v.x) * k, right: s.size.width / HALF + (b.right - v.x) * k };
  // The scene's list of this tick (the picture's camera is the one of the list last made).
  const items = s.model.list(state, 1);
  const cam = s.model.pictureCamera();
  let laid: Tick['laid'] = null;
  const item = s.r.land === LORD.land ? items.find((it) => it.kind === 'enemy' && it.id === s.lord.id && it.look === LORD.id && it.form === LORD_FORM) : undefined;
  if (item !== undefined) {
    const pics: { frame: string; x: number; y: number; w: number; h: number; alpha: number; ax: number; ay: number }[] = [];
    const sink = {
      now: state.clock.tick,
      add: () => {},
      picture: (frame: string, x: number, y: number, w: number, h: number, _rot: number, _tint: number, alpha: number, ax: number, ay: number) => { pics.push({ frame, x, y, w, h, alpha, ax, ay }); },
    } as unknown as WorldSink;
    paint({ ...item } as unknown as WorldItem, sink);
    const his = pics.filter((p) => p.frame.startsWith(`${LORD.part}/`));
    if (his.length > 0) {
      const c = cam ?? v;
      const kc = Math.max(s.size.width / c.w, s.size.height / c.h);
      const px = (x: number): number => s.size.width / HALF + (x - c.x) * kc;
      const py = (y: number): number => s.size.height / HALF + (y - c.y) * kc;
      const boxes = his.map((p) => {
        const a = p.x - p.ax * p.w, z = p.x + (1 - p.ax) * p.w;
        return { top: py(p.y - p.ay * p.h), bottom: py(p.y + (1 - p.ay) * p.h), left: px(Math.min(a, z)), right: px(Math.max(a, z)) };
      });
      const key = his.find((p) => !p.frame.startsWith(`${LORD.part}/edge-`)) ?? his[0]!;
      laid = {
        top: Math.min(...boxes.map((x) => x.top)), bottom: Math.max(...boxes.map((x) => x.bottom)),
        left: Math.min(...boxes.map((x) => x.left)), right: Math.max(...boxes.map((x) => x.right)),
        alpha: key.alpha, key: key.frame.slice(LORD.part.length + 1),
      };
    }
  }
  const at1 = s.size.height / v.base.h;
  return {
    since, dead, band: bandOf(state, s.lord), box, laid,
    stripPx: v.base.hudTop * at1, trayPx: hudFoot(state) * at1,
    viewX: v.x, viewY: v.y, zoom: v.zoom,
    camOff: cam === null ? null : Math.hypot(cam.x - v.x, cam.y - v.y),
    knightX: state.rider.pos.x, knightY: state.rider.pos.y, lordX: s.lord.pos.x, lordY: s.lord.pos.y,
  };
}

interface Death { what: string; window: string; size: Size; land: number; atHit: Tick; ticks: Tick[] }

/** The killing hit now; his death to its end and the camera's way back, `way` told on every tick of both. */
function death(s: Seat, what: string, window: string, way: Way): Death {
  const out: Death = { what, window, size: s.size, land: s.r.land, atHit: read(s, -1, false), ticks: [] };
  s.r.strike();
  let since = 0;
  for (let i = 0; i <= REACH_CAP; i++) {
    const fight = s.r.state.boss;
    if (fight === null || fight.stage === 'dead') break;
    if (fight.stage === 'dying') out.ticks.push(read(s, since++, false));
    s.go(way);
  }
  for (let i = 0; i < EASE; i++) {
    out.ticks.push(read(s, since++, true));
    s.go(way);
  }
  return out;
}

const all: Death[] = [];
const r2 = (n: number): string => n.toFixed(2);
const dying = (d: Death): Tick[] => d.ticks.filter((t) => !t.dead);
const after = (d: Death): Tick[] => d.ticks.filter((t) => t.dead);
const count = (ts: Tick[]): Record<Band, number> => {
  const n: Record<Band, number> = { beyond: 0, under: 0, clear: 0, astride: 0 };
  for (const t of ts) n[t.band] += 1;
  return n;
};
const past = (b: Box, size: Size): boolean => b.left < 0 || b.right > size.width || b.top < 0 || b.bottom > size.height;
const outside = (b: Box, size: Size): boolean => b.right <= 0 || b.left >= size.width || b.bottom <= 0 || b.top >= size.height;

/** The figures of a set of ticks against the block's foot and the window's edges: by the scene's box, and by the painter's lay. */
function against(ts: Tick[], size: Size): string {
  const least = (xs: number[]): string => (xs.length === 0 ? 'none' : r2(Math.min(...xs)));
  const laid = ts.filter((t) => t.laid !== null);
  let x = `ticks ${ts.length}; BY THE SCENE'S BOX: top under the block's foot by least ${least(ts.map((t) => t.box.top - t.stripPx))} px, ticks above it ${ts.filter((t) => t.box.top < t.stripPx).length}, ticks past an edge of the window ${ts.filter((t) => past(t.box, size)).length} (wholly outside ${ts.filter((t) => outside(t.box, size)).length})`;
  x += `; BY THE PAINTER'S LAY: a picture laid on ${laid.length}`;
  if (laid.length > 0) {
    const above = laid.filter((t) => t.laid!.top < t.stripPx);
    const off = laid.filter((t) => past(t.laid!, size));
    x += `, top under the block's foot by least ${least(laid.map((t) => t.laid!.top - t.stripPx))} px, under the tray's foot line by least ${least(laid.map((t) => t.laid!.top - t.trayPx))} px, ticks above the block's foot ${above.length}`;
    if (above.length > 0) x += ` (wholly above ${laid.filter((t) => t.laid!.bottom <= t.stripPx).length}; alpha there at most ${Math.max(...above.map((t) => t.laid!.alpha)).toFixed(3)})`;
    x += `, ticks past an edge of the window ${off.length}`;
    if (off.length > 0) x += ` (wholly outside ${laid.filter((t) => outside(t.laid!, size)).length}; alpha there at most ${Math.max(...off.map((t) => t.laid!.alpha)).toFixed(3)})`;
  }
  return x;
}

/** How the view went over a set of ticks: its middle's most from the first of them, its zoom, the shake. */
function went(ts: Tick[]): string {
  if (ts.length === 0) return 'no ticks';
  const f = ts[0]!;
  const cams = ts.filter((t) => t.camOff !== null);
  const steps = ts.slice(1).map((t, i) => Math.abs(t.zoom - ts[i]!.zoom));
  return `the view's middle at most ${Math.max(...ts.map((t) => Math.hypot(t.viewX - f.viewX, t.viewY - f.viewY))).toFixed(4)} L from its place on the first of them, zoom ${Math.min(...ts.map((t) => t.zoom)).toFixed(4)} to ${Math.max(...ts.map((t) => t.zoom)).toFixed(4)} (ticks on which it changed ${steps.filter((x) => x > 0).length}, the most in one tick ${(steps.length === 0 ? 0 : Math.max(...steps)).toFixed(4)}), the picture's camera off the view's middle at most ${cams.length === 0 ? 'UNKNOWN (no camera handed)' : `${Math.max(...cams.map((t) => t.camOff!)).toFixed(4)} L (ticks off it ${cams.filter((t) => t.camOff! > SMALL).length} of ${cams.length})`}, the knight ${Math.hypot(ts[ts.length - 1]!.knightX - f.knightX, ts[ts.length - 1]!.knightY - f.knightY).toFixed(4)} L from his place on the first of them at the last`;
}

/** The far death of the upright phone (lord-death-seen-upright.test.ts, farDeath), for a land. */
function farDeath(land: number, what: string, options?: { reduceMotion: boolean }): Death & { reached: boolean } {
  const s = seat(land, UPRIGHT, options);
  const ring = s.r.state.boss!.ring!;
  const crossing = ticksOf((ring.r + ring.r) / s.r.state.build.derived.mountSpeed);
  const west = { x: ring.x - ring.r, y: ring.y }, east = { x: ring.x + ring.r, y: ring.y };
  for (let i = 0; i < crossing; i++) s.go(west);
  let reached = true;
  for (let rode = 0; bandOf(s.r.state, s.lord) !== 'beyond'; rode++) {
    if (rode > crossing + crossing) { reached = false; break; }
    s.go(east);
  }
  s.letGo();
  return { ...death(s, what, UPRIGHT, 'still'), reached };
}

describe.skipIf(ASKED.length === 0)('A MEASURE (LOT LG): the lords\' deaths against the window, what LOT JO left unknown', () => {
  beforeAll(() => register('enemy', LORD.id, LORD_FORM, paint));
  afterAll(() => {
    unregister('enemy', LORD.id, LORD_FORM);
    if (OUT !== '') writeFileSync(OUT, JSON.stringify(all));
  });

  if (ASKED.includes('lands')) describe('(1) the far death on the upright phone, the lord of every land', () => {
    for (const land of LANDS) {
      it(`land ${land}`, () => {
        const d = farDeath(land, 'far death');
        all.push(d);
        const n = count(dying(d).filter((t) => t.since >= SECOND_KEY));
        console.log(`LORD-LG lands: land ${land}: ${d.reached ? 'ridden until no part of him lay in the window' : 'HE WAS NEVER WHOLLY OUT OF THE WINDOW in two crossings; the hit fell at their end'}; at the final hit ${d.atHit.band}; ticks of his death ${dying(d).length} (lord_death_s ${DEATH}); from his second key (tick ${SECOND_KEY}): clear ${n.clear}, astride ${n.astride}, under ${n.under}, beyond ${n.beyond}; over his death ${went(dying(d))}`);
        expect(dying(d).length).toBe(DEATH);
      });
    }
  });

  if (ASKED.includes('reduce')) describe('(4) Reduce motion on the upright phone\'s far death, the lord of the first land', () => {
    for (const on of [false, true]) {
      it(`Reduce motion ${on ? 'on' : 'off'}`, () => {
        const d = farDeath(LORD.land, `far death, Reduce motion ${on ? 'on' : 'off'}`, { reduceMotion: on });
        all.push(d);
        const n = count(dying(d).filter((t) => t.since >= SECOND_KEY));
        console.log(`LORD-LG reduce ${on ? 'ON' : 'OFF'}: at the final hit ${d.atHit.band} (${d.reached ? 'ridden out of the window' : 'never wholly out'}); ticks of his death ${dying(d).length}; from his second key: clear ${n.clear}, astride ${n.astride}, under ${n.under}, beyond ${n.beyond}. OVER HIS DEATH: ${went(dying(d))}. OVER THE WAY BACK (${after(d).length} ticks, boss_camera_ease_s): ${went(after(d))}; bands there: ${JSON.stringify(count(after(d)))}`);
        expect(dying(d).length).toBe(DEATH);
      });
    }
  });

  if (ASKED.includes('wall')) describe('(2) the sideways windows\' worst case: the lord of the first land dying at the ring\'s top wall, the knight far below', () => {
    const say = (d: Death, how: string): void => {
      all.push(d);
      const dy = dying(d), af = after(d);
      const apart = dy.map((t) => Math.hypot(t.knightX - t.lordX, t.knightY - t.lordY));
      console.log(`LORD-LG wall ${d.window} ${how}: at the final hit ${d.atHit.band}, the lord's foot ${r2(d.atHit.lordY - d.atHit.viewY)} L under the view's middle, the knight ${r2(Math.hypot(d.atHit.knightX - d.atHit.lordX, d.atHit.knightY - d.atHit.lordY))} L from it; block's foot ${r2(d.atHit.stripPx)} px, tray's foot ${r2(d.atHit.trayPx)} px. HIS DEATH: ${against(dy, d.size)}; bands ${JSON.stringify(count(dy))}; the knight ${r2(Math.min(...apart))} to ${r2(Math.max(...apart))} L from his foot; ${went(dy)}. THE WAY BACK: ${against(af, d.size)}; ${went(af)}`);
      expect(dy.length).toBe(DEATH);
    };
    /** The ride to the top end and then to the bottom end; `stop` ticks of the way down are ridden (-1: all, read on each). */
    const ridden = (key: string, stop: number): { s: Seat; clear: number[] } => {
      const s = seat(LORD.land, key);
      const ring = s.r.state.boss!.ring!;
      const crossing = ticksOf((ring.r + ring.r) / s.r.state.build.derived.mountSpeed);
      const north = { x: ring.x, y: ring.y - ring.r }, south = { x: ring.x, y: ring.y + ring.r };
      for (let i = 0; i < crossing; i++) s.go(north);
      const clear: number[] = [];
      for (let i = 0; i < (stop < 0 ? crossing + crossing : stop); i++) {
        s.go(south);
        const t = read(s, -1, false);
        clear.push(t.box.top - t.stripPx);
      }
      return { s, clear };
    };
    for (const key of SIDEWAYS) {
      it(`${key}: played, the hit on the tick his top stood least under the block's foot; the stick let go`, () => {
        const scout = ridden(key, -1).clear;
        const at = scout.indexOf(Math.min(...scout));
        console.log(`LORD-LG wall ${key} scout: on the way down (${scout.length} ticks) his box's top stood least under the block's foot on tick ${at + 1} of it: ${r2(scout[at]!)} px; at its end ${r2(scout[scout.length - 1]!)} px`);
        const { s } = ridden(key, at + 1);
        s.letGo();
        say(death(s, 'wall played, stick let go', key, 'still'), 'PLAYED, the stick let go');
      });
      it(`${key}: played, the same hit; the steer down held through his death (what O3265 measures)`, () => {
        const scout = ridden(key, -1).clear;
        const at = scout.indexOf(Math.min(...scout));
        const { s } = ridden(key, at + 1);
        const ring = s.r.state.boss!.ring!;
        say(death(s, 'wall played, steer down held', key, { x: ring.x, y: ring.y + ring.r }), 'PLAYED, the steer down held');
      });
      it(`${key}: SET BY HAND, the lord's place set to the ring's top end on every tick before the hit, the knight at rest at its bottom end`, () => {
        const s = seat(LORD.land, key);
        const ring = s.r.state.boss!.ring!;
        const crossing = ticksOf((ring.r + ring.r) / s.r.state.build.derived.mountSpeed);
        const lord = s.r.body();
        const pin = (): void => {
          const y = ring.y - ring.r + lord.radius;
          lord.pos.x = ring.x; lord.pos.y = y; lord.prev.x = ring.x; lord.prev.y = y;
        };
        const south = { x: ring.x, y: ring.y + ring.r };
        for (let i = 0; i < crossing + crossing; i++) { pin(); s.go(south); }
        pin();
        s.letGo();
        let last: number[] | null = null;
        for (let i = 0; ; i++) {
          if (i > REACH_CAP) throw new Error(`${key}: knight and view never at rest`);
          const now = [s.r.state.rider.pos.x, s.r.state.rider.pos.y, s.r.state.view.x, s.r.state.view.y, s.r.state.view.zoom];
          if (last !== null && now.every((n, j) => Math.abs(n - last![j]!) <= SMALL / PER_CENT)) break;
          last = now;
          pin();
          s.go('still');
        }
        pin();
        say(death(s, 'wall set by hand', key, 'still'), 'SET BY HAND (the lord\'s place set to the ring\'s top end, his rim on the wall; the knight at rest at the bottom end)');
      });
    }
  });
});
