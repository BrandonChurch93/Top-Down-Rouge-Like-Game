// THE LIGHT ON A WHOLE STORED RIDE OF THE FIRST LAND (seat Q5, piece P6; the lead's fb29 of Dec 10, 2026, 10:14 AM
// MT: "take the next open thing of your own record ... failing test first"; his rule that a fault of the first
// ten minutes outranks every other row). The rules of tests/world/light/light.test.ts are each held on ONE
// state of a bed held still. None rode a level: the camera that follows the knight, the view that the rules
// widen, a shake, a Pause, a death, a crowd, a late build's many lights. The scene will call the light before
// every picture of a run, so what it does on every picture of a ride is the first ten minutes' own question
// for this piece: a throw there ends the picture.
//
// WRITTEN TO FIND A FAULT (whether it found one is said in the record, work/reports/floors_builder.md, with
// the figures of the run).
//
// THE RIDE (replays/, played as stored by the rules' own loop, tests/scenes/level/stored-ride.ts; not about the
// view: each ride is made again at the view it was recorded at, read from the ride itself). ONE SceneModel is
// ticked with every step's state and events, as the scene's own; the light is handed the model's camera and
// the model's shake after each list, as R2 hands them (kit/REQUESTS.md R2; `shakeL`: "how far the shake moves
// this picture"), with no look handed: the land's own.
//
// WHAT IS HELD, at every look (LOOKS_A_SECOND of the rules), in the window of the ride's own device:
//   a. nothing throws, and every figure of the table's facts and of every coded shadow is a finite number;
//   b. the map covers the view grown by the shake, each way (rule 10, on a ride);
//   c. the table holds no more cells than its pictures were sized for, and a NEW picture is made only where
//      the view's own size or the shake's bound changed the size asked (rules 23 and 26, on a ride): a picture
//      made in play is a stall on a phone;
//   d. no cell of the map is darker than the land's ambient light times its grade (rule 5: "never darker
//      than without it"), and no cell of the glow passes the plan's most opacity of a weapon's ground effect
//      (rule 12), with the lights of the ride as they come;
//   e. the coded shadows: each is the knight's or a body's that the rules hold, at most one thrown and one
//      pool a body, in the plan's contact-shadow colour, its darkness above nothing and at most what a body
//      alone is given for that part (rules 8, 16, 19 and 22);
//   f. the kinds drawn after the light are answered white and given nothing more, at the knight's own place,
//      whatever the light there (rule 6; kit/03-METHOD.md l.152; the sample's keeper's R33: "nothing dims
//      hazard, warning, arena or ring");
//   g. THE RIDE IS THE RIDE AS STORED: after the last step every checkpoint the rules made is the file's own
//      (rule 1, "it reads the state and changes nothing in it", on a whole ride).
//   And the test bites: lights, shadows and a shake are seen on the ride.
// NOT HELD HERE, said so: no picture is drawn (PixiJS under Node lays no canvas); the scene's own door is not
// ridden (it is not on main); the looks between two samples are not read. `LIGHT_RIDES=all` rides four rides
// more (the first level whole and the Bridge of replays/; of judged/ the lord's level on the iPad and the Bridge
// on the upright phone, two of the unit land-1's fixed views' rides) and prints the tally of each.
// No number of the game is typed.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import type { Sprite } from 'pixi.js';
import { settingNumber } from '../../../src/data/index';
import { levelId } from '../../../src/sim/contract/data';
import { ticksOf } from '../../../src/sim/contract/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { landLook } from '../../../src/core/look/index';
import { lineColour, lineNumber } from '../../../src/world/bodies/plan';
import { AFTER_LIGHT, WHITE } from '../../../src/world/light/table';
import type { LightView } from '../../../src/world/light/table';
import { windowPx } from '../../scenes/level/run';
import { storedRide } from '../../scenes/level/stored-ride';
import { LONG_RIDE_MS } from '../floors/limits';

type LightModule = typeof import('../../../src/world/light/index');
let createLevelLight: LightModule['createLevelLight'];
beforeAll(async () => {
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  ({ createLevelLight } = await import('../../../src/world/light/index'));
});

/** The window a ride of each cap row is drawn into (config/showcase.json; tests/world/floors/ride-sweep.ts). */
const WINDOW_OF: Record<string, string> = { computer: 'wide', ipad: 'ipad', phone: 'phoneUpright' };
/** The looks at the light in a second of the rules: the test's own, of no rule of the game. */
const LOOKS_A_SECOND = 6;
const ALL = process.env.LIGHT_RIDES === 'all';

/** The ride every run rides (the shortest stored ride of the first land: a death in its first level). */
const SHORT = 'replays/la1-1-death.json';
/** The four more of `LIGHT_RIDES=all`: the first level whole and the Bridge, each with every pick; the lord's level in the iPad's window and the Bridge in the upright phone's (config/showcase.json, units.land-1.views, still3 and still1). */
const MORE = ['replays/la1-1-all-seed-0.json', 'replays/la1-5-all-seed-0.json', 'judged/la1-10-all-seed-20261203-ipad.json', 'judged/la1-5-none-seed-20261202-phone-upright.json'];

interface Ridden {
  steps: number;
  looks: number;
  faults: string[];
  /** The most lights and shadows of one look, the looks with a shake, the pictures made, the sizes asked. */
  lights: number;
  shadows: number;
  shaken: number;
  pictures: number;
  sizes: Set<string>;
  storedAs: string[];
  madeAs: string[];
}

function ride(path: string): Ridden {
  const { file, sim, inputsAt, asStored } = storedRide(path);
  if (!asStored) throw new Error(`${path} is not played as stored`);
  const win = windowPx(WINDOW_OF[file.capRow]!);
  const model = new SceneModel();
  model.setScreen(win.width, win.height);
  const light = createLevelLight();
  const mapQuad = light.node.children[1]! as Sprite, glowQuad = light.node.children[2]! as Sprite;
  const look = landLook(levelId(sim.state.meta.level));
  if (look === null) throw new Error(`${path}: its land has no look`);
  const every = Math.max(1, Math.round(ticksOf(1) / LOOKS_A_SECOND));
  const cap = Math.round(settingNumber('weapon_ground_alpha_max') * 255);
  // d. the darkest a cell may be: the ambient light times the grade, as a byte (one less: the table's own rounding)
  const floor = look.ambient.map((a, i) => Math.floor(Math.min(1, a * look.grade[i]!) * 255) - 1);
  const contact = lineNumber('contact_shadow_alpha_pct') / 100;
  // e. the darkest a body alone is given, by the part: the plan's contact shadow times the look's share of it
  const darkest = { thrown: Math.min(1, contact * look.shadow.ofContact), pool: Math.min(1, contact * (look.shadow.pool?.ofContact ?? 0)) };
  const colour = lineColour('contact_shadow_rgb');
  const out: Ridden = { steps: 0, looks: 0, faults: [], lights: 0, shadows: 0, shaken: 0, pictures: 0, sizes: new Set(), storedAs: [], madeAs: [] };
  const fault = (n: number, what: string): void => { if (out.faults.length < 40) out.faults.push(`step ${n}: ${what}`); };
  let sources: unknown[] = [], asked = '';
  // The loop is bound by the ride's own length.
  for (let n = 0; n < file.steps; n++) {
    const report = sim.step(inputsAt(sim.state.run.gateTick));
    model.tick(sim.state, report.events);
    out.steps++;
    if (n % every !== 0) continue;
    out.looks++;
    const state = sim.state;
    model.list(state, 0);
    const cam = model.camera;
    const view: LightView = {
      x: cam.x, y: cam.y, w: cam.w, h: cam.h, pxPerL: Math.max(win.width / cam.w, win.height / cam.h),
      widthPx: win.width, heightPx: win.height, shakeL: model.shake.amplitudeL,
    };
    if (view.shakeL > 0) out.shaken++;
    // a. nothing throws
    try { light.begin(state, 0, view, false); } catch (e) { fault(n, `the light threw: ${(e as Error).message}`); continue; }
    const f = light.facts();
    if (!f.lit) { fault(n, 'nothing lit on a land with a look'); continue; }
    for (const [k, v] of Object.entries(f)) if (typeof v === 'number' && !Number.isFinite(v)) fault(n, `the facts' ${k} is ${v}`);
    out.lights = Math.max(out.lights, f.lights);
    // b. the map covers the view grown by the shake
    const s = view.shakeL;
    if (!(f.x0 <= view.x - view.w / 2 - s)) fault(n, `the map begins ${f.x0 - (view.x - view.w / 2 - s)} L inside the view's left`);
    if (!(f.y0 <= view.y - view.h / 2 - s)) fault(n, `the map begins ${f.y0 - (view.y - view.h / 2 - s)} L inside the view's top`);
    if (!(f.x0 + (f.cols - 1) * f.cellL >= view.x + view.w / 2 + s)) fault(n, `the map ends ${view.x + view.w / 2 + s - (f.x0 + (f.cols - 1) * f.cellL)} L inside the view's right`);
    if (!(f.y0 + (f.rows - 1) * f.cellL >= view.y + view.h / 2 + s)) fault(n, `the map ends ${view.y + view.h / 2 + s - (f.y0 + (f.rows - 1) * f.cellL)} L inside the view's bottom`);
    // c. the pictures: no more cells than they were sized for; a new one only where the size asked changed
    if (f.cols > f.mostCols || f.rows > f.mostRows) fault(n, `a table of ${f.cols} by ${f.rows} cells over pictures sized for ${f.mostCols} by ${f.mostRows}`);
    const now = [mapQuad.texture.source, glowQuad.texture.source];
    const size = `${f.mostCols}x${f.mostRows}`;
    out.sizes.add(size);
    if (now[0] !== sources[0] || now[1] !== sources[1]) {
      out.pictures++;
      if (sources.length > 0 && size === asked) fault(n, `a new picture with the size asked unchanged (${size} cells)`);
    }
    sources = now;
    asked = size;
    // d. never darker than the land's own light; the glow under the plan's cap
    const bytes = light.mapBytes();
    let dark = -1;
    for (let i = 0; i < bytes.length && dark < 0; i += 4) for (let c = 0; c < 3; c++) if (bytes[i + c]! < floor[c]!) dark = i;
    if (dark >= 0) fault(n, `a cell of the map is ${[bytes[dark], bytes[dark + 1], bytes[dark + 2]]} of 255, under the land's own light ${floor.map((v) => v + 1)}`);
    const more = light.more(state.rider.pos.x, state.rider.pos.y, 'enemy');
    for (const v of [(more >> 16) & 255, (more >> 8) & 255, more & 255]) if (v > cap) fault(n, `what is added to a body at the knight's place is ${v} of 255, over the plan's cap ${cap}`);
    // e. the coded shadows
    const casts = light.shadows();
    out.shadows = Math.max(out.shadows, casts.length);
    const seen = new Set<string>();
    const held = new Set(state.enemies.map((e) => e.id));
    const gone = new Set(state.enemies.filter((e) => e.gone).map((e) => e.id));
    for (const c of casts) {
      const key = `${c.of} ${c.id} ${c.part}`;
      if (seen.has(key)) fault(n, `two shadows of one body: ${key}`);
      seen.add(key);
      if (c.of === 'enemy' && !held.has(c.id)) fault(n, `a shadow of a body the rules do not hold: ${key}`);
      if (c.of === 'enemy' && gone.has(c.id)) fault(n, `a shadow of a body that is gone (the rules' own word, Enemy.gone): ${key}`);
      if (![c.x, c.y, c.long, c.wide, c.rot, c.alpha].every(Number.isFinite)) fault(n, `a shadow with a figure that is no number: ${key}`);
      if (!(c.long > 0 && c.wide > 0)) fault(n, `a shadow of no size: ${key}`);
      if (!(c.alpha > 0 && c.alpha <= darkest[c.part] + 1e-9)) fault(n, `a shadow's darkness ${c.alpha} is not within 0 and ${darkest[c.part]}: ${key}`);
      if (c.colour !== colour) fault(n, `a shadow not in the plan's contact-shadow colour: ${key}`);
    }
    // f. the kinds drawn after the light, at the knight's own place
    for (const kind of AFTER_LIGHT) {
      if (light.at(state.rider.pos.x, state.rider.pos.y, kind) !== WHITE) fault(n, `the kind ${kind} is tinted`);
      if (light.more(state.rider.pos.x, state.rider.pos.y, kind) !== 0) fault(n, `the kind ${kind} is given more`);
    }
  }
  // g. the ride is the ride as stored
  out.storedAs = file.checkpoints.map((c) => `${c.gateTick} ${c.hash}`);
  out.madeAs = sim.state.log.checkpoints.map((c) => `${c.gateTick} ${c.hash}`);
  if (ALL) console.log(`${path}: ${out.steps} steps, ${out.looks} looks; the most lights at once ${out.lights}, the most shadows ${out.shadows}; ${out.shaken} looks with a shake; ${out.pictures} times a new picture, the sizes asked ${[...out.sizes].join(', ')}; ${out.madeAs.length} checkpoints; ${out.faults.length} faults`);
  return out;
}

function judge(r: Ridden): void {
  expect(r.faults, 'what the light did wrong on the ride, by the step').toEqual([]);
  expect(r.madeAs.length, 'the rules made checkpoints').toBeGreaterThan(0);
  expect(r.madeAs, 'the ride with the light begun at every look is the ride as stored').toEqual(r.storedAs.slice(0, r.madeAs.length));
  // the test bites
  expect(r.lights, 'lights were seen').toBeGreaterThan(0);
  expect(r.shadows, 'shadows were seen').toBeGreaterThan(0);
  expect(r.shaken, 'a shake was seen').toBeGreaterThan(0);
  // c. at most one making of pictures for each size the ride asked
  expect(r.pictures, 'the times a new picture was made, against the sizes the ride asked').toBeLessThanOrEqual(r.sizes.size);
}

describe('the light on the stored rides of the first land, as the scene will call it before every picture (kit/REQUESTS.md R2)', () => {
  // One test a ride: the short one always, the four more where `LIGHT_RIDES=all` asks for them (no test is skipped: the list is the run's own).
  for (const path of ALL ? [SHORT, ...MORE] : [SHORT]) {
    it(`${path}: nothing throws, the map covers the shaken view, no picture is made anew but where the view's size changed, nothing is darker than the land's own light, the shadows are the bodies' own, the marks are left, and the ride is the ride as stored`, { timeout: LONG_RIDE_MS }, () => {
      judge(ride(path));
    });
  }
});
