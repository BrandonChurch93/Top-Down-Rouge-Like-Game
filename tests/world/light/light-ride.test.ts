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
//   h. THE PLAYER'S WORDS ON A RIDE (rules 13, 14 and 27; added Dec 10, 2026, 9:21 PM MT, after the leaf of the
//      words found the fault rule 27 holds). Beside the light, tables of the same look are handed a word each
//      (Effect brightness at half its start; Flashing reduced; Flashing off) and laid at every look. Under
//      Flashing off no light is counted and nothing glows. Under the other two no cell of the map or of the
//      glow is brighter than with no word, and what the weapons add to a cell is what they add with no word
//      times the word's share, within the rounding of the tables (where the cell is not cut at white or at
//      the glow's cap). The shadows are as many under every word. Held for a land whose gems give no light
//      (the first land's, rule 21): a gem's light is not the word's to take, and where gems light the two
//      rules of the share are not held here. The test bites: looks are counted where the way of before the
//      cure (the share taken from each weapon's own light) lays another table than this one.
//   i. THE LIGHT IN TIME (rule 28 of light.test.ts), at EVERY step of the ride and not at the looks alone: a
//      table of the land's own look is begun on every step, over the view as the rules hold it. From one step
//      to the next no cell of the ground that lies in both tables moves, in the map or in the glow, by more
//      than the look's most over its times (each channel by the weapon's colour and the grade; the glow by
//      the look's share of it), times the ticks of the rules between the two, within the rounding of a byte;
//      and on a step that is no tick of the rules (a hand, a chest) no cell moves at all. The test bites:
//      looks are counted where this table is not that of a light that saw no tick before (the light as it
//      was before the rule: whole on a shape's first tick, gone after its last).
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
import { AFTER_LIGHT, WHITE, createLightTable, viewOfState } from '../../../src/world/light/table';
import type { LightView } from '../../../src/world/light/table';
import { windowPx } from '../../scenes/level/run';
import { storedRide } from '../../scenes/level/stored-ride';
import { LONG_RIDE_MS } from '../floors/limits';
import { rideOfView } from '../floors/showcase-ride';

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
/** `LIGHT_RIDES=tally` rides the short ride alone and prints its tally, as `all` prints each. */
const TALLY = process.env.LIGHT_RIDES !== undefined;

/** The ride every run rides (the shortest stored ride of the first land: a death in its first level). */
const SHORT = 'replays/la1-1-death.json';
/** The four more of `LIGHT_RIDES=all`: the first level whole and the Bridge, each with every pick; the lord's level in the iPad's window and the Bridge in the upright phone's (config/showcase.json, units.land-1.views, still3 and still1). */
const MORE = ['replays/la1-1-all-seed-0.json', 'replays/la1-5-all-seed-0.json', rideOfView('land-1', 'still3'), rideOfView('land-1', 'still1')];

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
  /** h. The looks where a word's table is not the table of the way before rule 27's cure. */
  bitten: number;
  /** The looks with two lights or more, and with none. */
  met: number;
  unlit: number;
  gemsLight: boolean;
  /** i. The looks where the light in time is not the light of a table that saw no tick before; the largest move of a cell's glow in one tick, of 255. */
  eased: number;
  moved: number;
  timed: boolean;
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
  // h. the tables of the words: none, half the slider, Flashing reduced, Flashing off; and the way before the cure
  const half = settingNumber('vfx_brightness_pct') / 2;
  const plain = createLightTable();
  const off = createLightTable();
  off.setWords({ flashing: 'off' });
  const worded = [{ said: 'Effect brightness at half its start', share: half / 100, words: { brightnessPct: half } }, { said: 'Flashing reduced', share: look.reducedShare, words: { flashing: 'reduced' } }]
    .map((w) => {
      const table = createLightTable();
      table.setWords(w.words);
      return { ...w, table, before: createLightTable((level) => { const l = landLook(level); return l === null ? null : { ...l, weapon: { ...l.weapon, gain: l.weapon.gain * w.share } }; }) };
    });
  const gemsLight = look.gem.gain > 0 && look.gem.reachL > 0;
  const out: Ridden = { steps: 0, looks: 0, faults: [], lights: 0, shadows: 0, shaken: 0, pictures: 0, sizes: new Set(), storedAs: [], madeAs: [], bitten: 0, met: 0, unlit: 0, gemsLight, eased: 0, moved: 0, timed: look.ease !== undefined };
  // i. the light in time: a table begun on every step; the most a tick moves a cell, by the channel, as bytes
  const timed = createLightTable();
  const hz = settingNumber('sim_step_hz');
  const perTick = (s: number): number[] => look.weapon.colour.map((c, k) => (look.most * c * look.grade[k]! * 255) / (Math.round(s * hz) + 1));
  const up = look.ease ? perTick(look.ease.riseS) : [], down = look.ease ? perTick(look.ease.fallS) : [];
  /** The rounding of a byte on each side of a step, and of the sums: the test's own slack. */
  const ROUND = 1.01;
  let was: { tick: number; col0: number; row0: number; cols: number; rows: number; map: Uint8Array; glow: Uint8Array } | null = null;
  const fault = (n: number, what: string): void => { if (out.faults.length < 40) out.faults.push(`step ${n}: ${what}`); };
  let sources: unknown[] = [], asked = '';
  // The loop is bound by the ride's own length.
  for (let n = 0; n < file.steps; n++) {
    const report = sim.step(inputsAt(sim.state.run.gateTick));
    model.tick(sim.state, report.events);
    out.steps++;
    if (look.ease !== undefined) {
      const tv = viewOfState(sim.state, win.width, win.height);
      timed.begin(sim.state, tv);
      const tf = timed.facts(), map = timed.bytes(), glow = timed.glow(), tick = sim.state.clock.tick;
      const col0 = Math.round(tf.x0 / tf.cellL), row0 = Math.round(tf.y0 / tf.cellL);
      if (was !== null && tick >= was.tick) {
        const ticks = tick - was.tick;
        let worst = '';
        for (let r = 0; r < tf.rows && worst === ''; r++) {
          const pr = r + row0 - was.row0;
          if (pr < 0 || pr >= was.rows) continue;
          for (let c = 0; c < tf.cols && worst === ''; c++) {
            const pc = c + col0 - was.col0;
            if (pc < 0 || pc >= was.cols) continue;
            for (let k = 0; k < 3; k++) {
              const i = (r * tf.cols + c) * 4 + k, j = (pr * was.cols + pc) * 4 + k;
              const byMap = map[i]! - was.map[j]!, byGlow = glow[i]! - was.glow[j]!;
              if (ticks === 1 && Math.abs(byGlow) > out.moved) out.moved = Math.abs(byGlow);
              if (ticks === 0 ? byMap !== 0 || byGlow !== 0
                : byMap > up[k]! * ticks + ROUND || -byMap > down[k]! * ticks + ROUND || byGlow > up[k]! * look.glow * ticks + ROUND || -byGlow > down[k]! * look.glow * ticks + ROUND) {
                worst = `in ${ticks} ticks of the rules a cell's channel ${k} moved by ${byMap} in the map and ${byGlow} in the glow (the most a tick: up ${up[k]!.toFixed(2)}, down ${down[k]!.toFixed(2)}; the glow's share ${look.glow})`;
              }
            }
          }
        }
        if (worst !== '') fault(n, worst);
      }
      was = { tick, col0, row0, cols: tf.cols, rows: tf.rows, map: map.slice(), glow: glow.slice() };
      if (n % every === 0) {
        // the bite: a light that saw no tick before lays another table of this state and view
        const never = createLightTable();
        never.begin(sim.state, tv);
        const ng = never.glow(), nb = never.bytes();
        let other = false;
        for (let i = 0; i < glow.length && !other; i++) if (glow[i] !== ng[i] || map[i] !== nb[i]) other = true;
        if (other) out.eased++;
      }
    }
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
    if (f.lights >= 2) out.met++;
    if (f.lights === 0) out.unlit++;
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
    // h. the player's words
    plain.begin(state, view);
    off.begin(state, view);
    if (off.facts().lights !== 0 || off.glows()) fault(n, `under Flashing off ${off.facts().lights} lights are counted${off.glows() ? ' and the ground glows' : ''}`);
    if (off.shadows().length !== casts.length) fault(n, `under Flashing off ${off.shadows().length} shadows, with no word ${casts.length}`);
    const pb = plain.bytes(), pg = plain.glow(), ob = off.bytes();
    let bit = false;
    for (const w of worded) {
      w.table.begin(state, view);
      w.before.begin(state, view);
      if (w.table.shadows().length !== casts.length) fault(n, `under ${w.said} ${w.table.shadows().length} shadows, with no word ${casts.length}`);
      if (gemsLight) continue;
      const wb = w.table.bytes(), wg = w.table.glow(), bb = w.before.bytes(), bg = w.before.glow();
      let brighter = -1, share = -1;
      for (let i = 0; i < wb.length; i += 4) {
        for (let c = 0; c < 3; c++) {
          const k = i + c;
          if (Math.abs(wb[k]! - bb[k]!) > 1 || Math.abs(wg[k]! - bg[k]!) > 1) bit = true;
          if (wb[k]! > pb[k]! || wg[k]! > pg[k]!) brighter = k;
          // the map's part where the cell is not cut at white; the glow's where it is not cut at the cap
          if (pb[k]! < 255 && Math.abs((wb[k]! - ob[k]!) - (pb[k]! - ob[k]!) * w.share) > 2) share = k;
          if (ob[k] === 255 && pg[k]! < cap && Math.abs(wg[k]! - pg[k]! * w.share) > 1) share = k;
        }
      }
      if (brighter >= 0) fault(n, `under ${w.said} a cell is brighter than with no word: map ${wb[brighter]} over ${pb[brighter]}, glow ${wg[brighter]} over ${pg[brighter]}`);
      if (share >= 0) fault(n, `under ${w.said} a cell holds another share than ${w.share} of the light with no word: map ${wb[share]} (none ${ob[share]}, whole ${pb[share]}), glow ${wg[share]} (whole ${pg[share]})`);
    }
    if (bit) out.bitten++;
  }
  // g. the ride is the ride as stored
  out.storedAs = file.checkpoints.map((c) => `${c.gateTick} ${c.hash}`);
  out.madeAs = sim.state.log.checkpoints.map((c) => `${c.gateTick} ${c.hash}`);
  if (TALLY) console.log(`${path}: ${out.steps} steps, ${out.looks} looks; the most lights at once ${out.lights}, the most shadows ${out.shadows}; ${out.shaken} looks with a shake; ${out.pictures} times a new picture, the sizes asked ${[...out.sizes].join(', ')}; ${out.madeAs.length} checkpoints; ${out.met} looks with two lights or more, ${out.unlit} with none; ${out.bitten} looks where a word's table is not that of the way before rule 27's cure; ${out.eased} looks where the light in time is not a fresh light's, the most a cell's glow moved in one tick ${out.moved} of 255; ${out.faults.length} faults`);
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
  // h. on a land whose gems give no light, the lights stood at the look's most on some look: the cure of rule 27 is ridden
  if (!r.gemsLight) expect(r.bitten, 'looks where the way before the cure lays another table').toBeGreaterThan(0);
  // i. where the look names its times, the rule of the light in time bit on some look
  if (r.timed) expect(r.eased, 'looks where the light in time is not the light of a table that saw no tick before').toBeGreaterThan(0);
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
