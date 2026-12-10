// THE FIRST GIANT'S CHEST IS IN THE PICTURE WHILE HE STILL STANDS (the lead's fb27 of Dec 10, 2026, 8:47 AM MT,
// ROW A, a fault of the first ten minutes, found by the giants' painter at 8:41 AM MT and looked at by the lead
// on his sheet: "on the first level, on the stored ride la1-1-none-seed-0 of main 57b00891, the chest of the
// first giant is drawn in front of his boots from the first step of his death, while he still stands and
// flinches; the falling body covers it and it shows again as the wreck fades").
// THE WORKING PICK (the giants' painter's, taken by the lead in fb27): "the chest is shown from the fade of the
// last death picture; the rules own moment of the drop unchanged". The cure is the scene builder's
// (src/scenes/level/model.ts lists a chest from the step it lies in the rules' field); this file changes no
// file of src and no value.
//
// THE PLAN, read for the moment a giant's chest is shown (the lead's order: "First read the plans line ... and
// name it in the test; if the plan says otherwise than the pick, the plan wins"). NO LINE NAMES THE MOMENT OF
// THE DEATH'S SHOW AT WHICH THE CHEST IS SEEN:
//   - game-plan/GAME-PLAN-exact-rules.md l.47, D1: "Each killed elite and middle boss drops its one chest ...
//     At drop, roll and keep the chest's baseline reward count and gold basis. Touch opens it with no separate
//     Open press." (the rules' moment: the kill.)
//   - game-plan/ENEMIES-bosses.md l.184 ("A boss in the middle of a level always drops a chest"), l.187 ("A
//     giant drops the same as any middle boss."), l.223 ("A boss's death plays 0.12 s of hitstop (a tiny
//     freeze) and a shockwave of dust, then the body falls and fades in 1.0 s."), l.231 ("Death: after the
//     0.12 s hitstop the four keys take 0.25 s each of the 1.0 s fall and fade.").
//   - game-plan/SOUND.md l.1471, P012: "A chest drops | An elite or a middle boss dies and its chest lands on
//     the field"; l.785, B202: "the body dies, after the shared 0.12 s hitstop ... a heavy chest drops onto
//     sand".
// So the plan does not say otherwise than the pick, and does not say the pick: its words stand at "dies and
// its chest lands", and B202 has a chest heard after the hitstop. SAID TO THE LEAD with the hand-in.
//
// HELD HERE, on the stored ride with the real painters of the bodies and the packs as they are made:
//   1. GREEN, the bed and what the cure must leave: the rules drop the chest on the step of the kill, at the
//      giant's place (unchanged by the pick); his dead body is listed from that step and its painter plays the
//      freeze, then more than one picture, then ONE last picture that pales to nothing; on this ride the knight
//      does not touch the chest through that whole show (so the pick hides nothing he is taking here); and from
//      the first paler picture on, and on the first step after the body is gone, the chest is in the picture.
//   2. ROW A, the keeper's O2702: from the step of the kill to the last step his body is drawn whole, the
//      chest is in no picture. RED on main 57b00891 (74 of the 74 steps had it; an `it.fails` with its row of
//      tests/tools/skips.list.ts from e645f3c4 to 3188c519). CURED by the scene builder in
//      13f722a8ab357d244c30cb9fa0377fd4e7768699 (agent/scene-dead, src/scenes/level/); the mark and the row
//      are taken out here, in a sha of mine, on his ask of Dec 10, 2026, 9:29 AM MT (his head does not carry
//      this file). ON A TREE WITHOUT THAT CURE THIS TEST IS RED.
//   3. THE BOUND (fb27: "a chest that the knight can take must be seen; if the rules let it be taken before it
//      is shown, say so in your mail"), MEASURED AS THE RULES STAND on two beds laid by hand on the same ride.
//      No expect of them holds a rule; whoever cures the rules (a touch that waits) rewrites the lines of both
//      beds in that sha, with my yes given here:
//      a. the knight laid on the chest's place the step after the kill (by hand: the world stands through the
//         freeze): the rules open the chest on the first tick the world goes on, while the giant's body is
//         still drawn whole (before the pick shows it).
//      b. the knight laid on the giant's place on the step of the kill: the chest drops and opens in that one
//         step and is in no picture at all, before any cure.
//      A PICK OF MINE WITHDRAWN (Dec 10, 2026, 9:29 AM MT, on the scene builder's reading of his cure): bed (a)
//      also held "the chest is in the picture of every step from its drop to the step before it opens". The
//      scene cannot hold that: where the knight comes into reach on a tick of the world the rules touch and
//      open in one step (bed b), so no picture lies between; and under the pick the step of the kill itself
//      has the knight out of reach and no chest. The bound, if it is to be held, is the rules' (the touch
//      waits for the fade): the lead's to rule.
// `GIANT_CHEST=all` prints the steps and the ticks.
// The fade is READ FROM WHAT THE PAINTER LAYS (the first step his strongest picture is paler than at the kill),
// not from a tick of the plan: no number of the game and no name of a thing is typed.
// Not about the view: the stored ride is made again at the view it was recorded at, read from the ride itself
// (tests/scenes/level/stored-ride.ts), at the data's `field_zoom_start` as it stands and with the other start.
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ticksOf } from '../../../src/sim/contract/index';
import { bodyLook } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel, shareOf } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import { frameInfo, lookFor, register, unregister } from '../../../src/world/index';
import { bodyLines } from '../../../src/world/bodies/index';
import { drop, hold } from '../../../src/world/sheets/pack';
import type { PackJson } from '../../../src/world/sheets/pack';
import { copy, recorder, windowPx } from '../../scenes/level/run';
import { storedRide } from '../../scenes/level/stored-ride';
import { RIDE_MS } from './limits';

/** The stored ride of the lead's row: land 1's first level, no pick of the rider's. */
const RIDE = 'replays/la1-1-none-seed-0.json';
/** The window a ride of each cap row is drawn into (config/showcase.json). */
const WINDOW_OF: Record<string, string> = { computer: 'wide', ipad: 'ipad', phone: 'phoneUpright' };
/** The form of the body the row names. */
const GIANT = 'giant';
/** What dropped the chest the row names (src/sim/contract, ChestSource). */
const BY_BOSS = 'boss';
/** The steps the ride is watched on after the dead body is last listed: a second of the rules. */
const AFTER = ticksOf(1);
/** Three rides of the real loop in one file, the first shared: each bed's limit is a ride's, the shared ride's the hook's. */
const BED_MS = RIDE_MS;

const PACKS = ['la1', 'common'].map((name) => JSON.parse(readFileSync(`public/assets/${name}/pack.json`, 'utf8')) as PackJson);

/** One step of the ride from the kill on. */
interface Seen {
  step: number;
  tick: number;
  /** The dead giant's item is in the list. */
  body: boolean;
  /** The frames his painter lays of it, in their order. */
  frames: string;
  /** The strongest picture of them (0 where none is laid). */
  strength: number;
  /** A chest's item of the giant's chest is in the list. */
  chest: boolean;
  /** The chest lies unopened in the rules' field, and whether the knight has touched it. */
  lies: boolean;
  touched: boolean;
  /** The rules told this step that the chest opened. */
  opened: boolean;
}

interface Kill { step: number; tick: number; id: number; look: string; x: number; y: number; dropped: { id: number; x: number; y: number } | null }

/**
 * The ride made again to the first giant's death and watched from it. `lay`: a bed's hand, called before each
 * step with the step's number and the kill (null before it). `until`: the watch ends where it answers true.
 */
function watch(lay: ((step: number, kill: Kill | null, sim: ReturnType<typeof storedRide>['sim']) => void) | null, until: (seen: Seen[], kill: Kill) => boolean): { kill: Kill; seen: Seen[] } {
  const { file, sim, inputsAt } = storedRide(RIDE);
  const win = windowPx(WINDOW_OF[file.capRow]!);
  const model = new SceneModel();
  model.setScreen(win.width, win.height);
  let kill: Kill | null = null;
  const seen: Seen[] = [];
  // The loop is bound by the ride's own length.
  for (let n = 0; n < file.steps; n++) {
    if (lay) lay(n, kill, sim);
    const report = sim.step(inputsAt(sim.state.run.gateTick));
    model.tick(sim.state, report.events);
    let opened = false;
    for (const e of report.events) {
      if (e.type === 'enemyKilled' && e.form === GIANT && kill === null) kill = { step: n, tick: sim.state.clock.tick, id: e.id, look: bodyLook(e.body).id, x: e.pos.x, y: e.pos.y, dropped: null };
    }
    if (kill === null) continue;
    for (const e of report.events) {
      if (e.type === 'chestDropped' && e.source === BY_BOSS && kill.dropped === null && n === kill.step) kill.dropped = { id: e.id, x: e.pos.x, y: e.pos.y };
      if (e.type === 'chestOpened' && kill.dropped !== null && e.id === kill.dropped.id) opened = true;
    }
    const list = copy(model.list(sim.state, 0));
    const cam = model.camera;
    const pixelL = 1 / Math.max(win.width / cam.w, win.height / cam.h);
    const now = sim.state.clock.tick + shareOf(sim.state, 0);
    const body = list.find((o: DrawItem) => o.kind === 'enemy' && o.id === kill!.id);
    const rec = recorder();
    if (body) layItem(body, Object.assign(rec.sink, { now, pixelL }));
    const dropped = kill.dropped;
    const inField = dropped === null ? undefined : sim.state.field.chests.find((c) => c.id === dropped.id);
    seen.push({
      step: n, tick: sim.state.clock.tick,
      body: body !== undefined && body.deadAt !== undefined,
      frames: rec.pictures.map((p) => p.frame).join(' '),
      strength: rec.pictures.reduce((most, p) => Math.max(most, p.alpha), 0),
      chest: dropped !== null && list.some((o: DrawItem) => o.kind === 'chest' && o.id === dropped.id),
      lies: inField !== undefined && !inField.opened,
      touched: inField !== undefined && inField.touched,
      opened,
    });
    if (until(seen, kill)) break;
  }
  if (kill === null) throw new Error(`${RIDE}: no body of the form "${GIANT}" dies on the ride`);
  return { kill, seen };
}

/** The first step of `seen` whose strongest picture is paler than the kill step's: the fade of the last death picture. -1 where none is. */
function fadeAt(seen: readonly Seen[]): number {
  const whole = seen[0]!.strength;
  return seen.findIndex((s) => s.body && s.strength < whole);
}

describe('the first giant\'s chest and the show of his death (the lead\'s fb27, row A)', () => {
  let ride: { kill: Kill; seen: Seen[] };
  let fade = -1;
  let gone = -1;

  beforeAll(() => {
    for (const p of PACKS) hold(p);
    for (const l of bodyLines()) register('enemy', l.look, l.form, l.painter(frameInfo));
    // The watch ends a second of the rules after his body is last listed.
    ride = watch(null, (seen) => {
      const last = seen.length - 1;
      let lastBody = -1;
      for (let k = last; k >= 0 && lastBody < 0; k--) if (seen[k]!.body) lastBody = k;
      return lastBody >= 0 && last - lastBody >= AFTER;
    });
    fade = fadeAt(ride.seen);
    gone = ride.seen.findIndex((s) => !s.body);
  }, RIDE_MS);
  afterAll(() => {
    for (const l of bodyLines()) unregister('enemy', l.look, l.form);
    for (const p of PACKS) drop(p);
  });

  it('GREEN, the bed and what stays: the rules drop his chest on the step of the kill at his place; his painted body freezes, falls through more than one picture and pales in one last picture; the knight does not touch the chest through it; from the first paler picture on, and when the body is gone, the chest is in the picture', () => {
    const { kill, seen } = ride;
    // The test bites: the body is the painter's, no stand-in.
    expect(lookFor('enemy', kill.look, GIANT), kill.look).not.toBeNull();
    // THE RULES' MOMENT (exact-rules l.47, D1), which the pick leaves: dropped on the step of the kill, where he fell.
    expect(kill.dropped, 'the rules tell a chest dropped by the boss on the step of the kill').not.toBeNull();
    expect([kill.dropped!.x, kill.dropped!.y]).toEqual([kill.x, kill.y]);
    expect(seen[0]!.lies, 'the chest lies in the rules\' field from the step of the kill').toBe(true);
    // THE SHOW OF THE DEATH, as its painter lays it.
    expect(seen[0]!.body, 'his dead body is listed on the step of the kill').toBe(true);
    expect(seen[0]!.strength, 'and drawn').toBeGreaterThan(0);
    expect(fade, 'a step comes on which his strongest picture is paler than at the kill').toBeGreaterThan(0);
    expect(gone, 'and a step on which his body is listed no more').toBeGreaterThan(fade);
    const whole = seen.slice(0, fade);
    const paling = seen.slice(fade, gone);
    expect(whole.every((s) => s.body && s.strength === seen[0]!.strength), 'whole at every step before the fade').toBe(true);
    // He still stands and then falls: more than one picture before the fade (the freeze's, then the keys of the fall).
    expect(new Set(whole.map((s) => s.frames)).size, 'the pictures laid before the fade').toBeGreaterThan(1);
    // The fade is of the LAST death picture: one picture from there to the end, never stronger than the step before.
    expect(new Set(paling.map((s) => s.frames)).size, 'the pictures laid from the fade on').toBe(1);
    expect(paling[0]!.frames, 'the paling picture is the last one laid whole').toBe(whole[whole.length - 1]!.frames);
    expect(paling.every((s, k) => k === 0 || s.strength <= paling[k - 1]!.strength), 'it only pales').toBe(true);
    // On this ride the knight is not at the chest through the show: the pick hides nothing he is taking here.
    expect(seen.slice(0, gone).some((s) => s.touched || s.opened || !s.lies), 'the chest is touched or opened while the dead body is listed').toBe(false);
    // WHAT STAYS UNDER THE PICK: from the fade of the last picture, and when the body is gone, the chest is seen.
    expect(seen.slice(fade).filter((s) => s.lies && !s.chest).map((s) => s.step), 'the steps from the fade on with no chest in the picture').toEqual([]);
    expect(seen.length - gone, 'steps are watched after the body is gone').toBeGreaterThan(0);
    if (process.env['GIANT_CHEST'] === 'all') {
      const at = (k: number): string => `step ${seen[k]!.step}, tick ${seen[k]!.tick}`;
      console.log(`GIANT CHEST: the kill ${at(0)}; the fade of the last picture ${at(fade)}; the body gone ${at(gone)}`);
      console.log(`GIANT CHEST: ${whole.filter((s) => s.chest).length} of the ${whole.length} steps before the fade have the chest in the picture; ${new Set(whole.map((s) => s.frames)).size} pictures before the fade`);
    }
  });

  it('ROW A (fb27; game-plan/ENEMIES-bosses.md l.223, l.231, the death; exact-rules l.47, D1, the drop): while the giant\'s dead body is drawn whole, from the step of the kill to the step before his last death picture begins to fade, his chest is in no picture', () => {
    const before = ride.seen.slice(0, fade);
    expect(before.length, 'steps stand between the kill and the fade').toBeGreaterThan(0);
    expect(before.filter((s) => s.chest).map((s) => s.step), 'the steps before the fade with the chest in the picture').toEqual([]);
  });

  it('THE BOUND, a (measured as the rules stand, no rule held): the knight laid on the chest\'s place the step after the kill: the rules open it on the first tick the world goes on, while the giant\'s body is still drawn whole', () => {
    const bed = watch((n, kill, sim) => {
      if (kill === null || n !== kill.step + 1 || kill.dropped === null) return;
      sim.state.rider.pos.x = kill.dropped.x;
      sim.state.rider.pos.y = kill.dropped.y;
    }, (seen, kill) => seen[seen.length - 1]!.opened || seen.length > ride.seen.length || kill.dropped === null);
    // The bed is the ride's: the same kill on the same step, the chest at the same place.
    expect([bed.kill.step, bed.kill.tick, bed.kill.id]).toEqual([ride.kill.step, ride.kill.tick, ride.kill.id]);
    expect(bed.kill.dropped).toEqual(ride.kill.dropped);
    const last = bed.seen[bed.seen.length - 1]!;
    // MEASURED AS THE RULES STAND: it opens, and on a step his body is still drawn whole, before the fade the pick names.
    expect(last.opened, 'the chest opens on the bed').toBe(true);
    expect(bed.seen.length - 1, 'the step it opens, counted from the kill').toBeGreaterThan(0);
    expect(bed.seen.length - 1, 'the step it opens against the step of the fade on the ride as stored').toBeLessThan(fade);
    expect(last.body && last.strength === bed.seen[0]!.strength, 'his body is drawn whole on the step the chest opens').toBe(true);
    // The world stood from the kill to the step before: the chest opens on the first tick it goes on.
    expect(bed.seen.slice(0, -1).every((s) => s.tick === bed.kill.tick), 'the world stands at the kill\'s tick on every step before the opening').toBe(true);
    expect(last.tick, 'the world\'s tick on the step it opens').toBeGreaterThan(bed.kill.tick);
    if (process.env['GIANT_CHEST'] === 'all') console.log(`GIANT CHEST, bed a: the chest opens ${bed.seen.length - 1} steps and ${last.tick - bed.kill.tick} ticks of the world after the kill; the fade stands ${fade} steps after it on the ride as stored`);
  }, BED_MS);

  it('THE BOUND, b (measured as the rules stand, no rule held): the knight laid on the giant\'s place on the step of the kill: the chest drops and opens in that one step, and is in no picture', () => {
    const bed = watch((n, kill, sim) => {
      if (n !== ride.kill.step || kill !== null) return;
      sim.state.rider.pos.x = ride.kill.x;
      sim.state.rider.pos.y = ride.kill.y;
    }, (seen) => seen.length > 0);
    // The bed holds: the same giant dies on the step he died on as stored, and drops his chest where he fell on the bed
    // (he may fall a stride from his place as stored: he walks at the knight, who was moved).
    expect([bed.kill.step, bed.kill.id]).toEqual([ride.kill.step, ride.kill.id]);
    expect(bed.kill.dropped, 'the rules tell a chest dropped by the boss on the step of the kill').not.toBeNull();
    expect([bed.kill.dropped!.id, bed.kill.dropped!.x, bed.kill.dropped!.y]).toEqual([ride.kill.dropped!.id, bed.kill.x, bed.kill.y]);
    const first = bed.seen[0]!;
    expect(first.opened, 'the rules tell the chest opened on the step it dropped').toBe(true);
    expect(first.lies, 'it lies on the ground no more').toBe(false);
    expect(first.chest, 'and that step\'s picture lists no chest').toBe(false);
  }, BED_MS);
});
