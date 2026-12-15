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
//   3. THE BOUND (fb27: "a chest that the knight can take must be seen"; RULED by the lead in fb28 of Dec 10,
//      2026, 9:50 AM MT, a working PICK: "the touch waits. The chest of a boss or a war chest is not touched
//      before the step at which the scene first shows it (the end of the fall and fade, ENEMIES-bosses.md
//      l.230); the rules hold the bound, the rider field builder builds it"). BUILT by the rider and field's
//      builder in ac42d55884dff1047f1c64286cefb4943deab088 (agent/rider-field-rows, row O2714; the wait's one
//      place is src/sim/field/chest-wait.ts). The two beds, which until then MEASURED the rules as they stood
//      (the chest opened while the giant was drawn whole, bed a; dropped and opened in one step, bed b), SAY
//      THE NEW RULE from this sha on, by his word and the lead's ("When his head comes your beds say the new
//      rule"). ON A TREE WITHOUT THAT HEAD BOTH BEDS ARE RED. On each bed the knight is laid by hand on the
//      place and HELD there at every step:
//      a. on the chest's place from the step after the kill;
//      b. on the giant's place on the step of the kill, so that the chest drops under him.
//      HELD on both: while the giant's body is drawn whole (every step before the bed's own fade, read from
//      what his painter lays) the rules know of no touch, the chest lies, and it is in no picture; the first
//      touch comes on the step of the fade or after it, and the chest opens (the bed bites). On b also: the
//      chest is not opened on the step it drops.
//      MEASURED with it, held by no expect (`GIANT_CHEST=all` prints it): on both beds the knight who stands on
//      the place touches and opens the chest on the very step of the fade, the first step the scene would show
//      it, so the chest is in NO picture of the bed. The rule as ruled holds to the letter ("not before the
//      step at which the scene first shows it"); whether a chest taken on that step must be seen for a step
//      first is the lead's to rule. SAID TO HIM with the hand-in.
//      NOT HELD HERE: a war chest (none on this ride); an elite's chest, which is touched at once.
// `GIANT_CHEST=all` prints the steps and the ticks.
// The fade is READ FROM WHAT THE PAINTER LAYS (the first step his strongest picture is paler than at the kill),
// not from a tick of the plan: no number of the game and no name of a thing is typed.
// HIS OWN PICTURES ALONE ARE READ (Dec 10, 2026, 5:09 PM MT; the landing builder's dry cut 5 of 4:59 PM MT, four
// of four red with the giants' painter's head 8291a632 in it): on that head the Giant Boar Raider's death ends in
// a spray (src/world/bodies/big/painter.ts, deathSprayOf: the effects' pictures, laid through the body's own sink
// over the wreck while the last key pales). The spray is laid whole while the body under it pales, so "the
// strongest picture" of ALL the painter lays stayed whole and the fade was read 11 steps late (step 21643 where
// the scene and the rules have it at 21632, MEASURED here with the files of 8291a632, of the scene's 441f48b3 and
// of the rider and field's bf290bc3 laid over this tree). The body's own pictures are those of the part of his
// strongest picture at the kill (the text of a frame's name before its last stroke, read from what he lays on
// that step, when no spray lives); what else his painter lays is kept apart and bounds nothing. A change of this
// file alone; on a tree without a spray every picture is his own and the reading is as it was.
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
  /** The frames his painter lays of it that are the body's own (see the head of this file), in their order. */
  frames: string;
  /** The strongest picture of them (0 where none is laid). */
  strength: number;
  /** The frames his painter lays beside the body's own (a spray over the wreck), in their order. */
  beside: string;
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
  let own: string | null = null;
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
    // The body's own part: that of the strongest picture his painter lays on the step of the kill.
    if (own === null && rec.pictures.length > 0) own = partOfFrame(rec.pictures.reduce((most, p) => (p.alpha > most.alpha ? p : most)).frame);
    const mine = rec.pictures.filter((p) => partOfFrame(p.frame) === own);
    const dropped = kill.dropped;
    const inField = dropped === null ? undefined : sim.state.field.chests.find((c) => c.id === dropped.id);
    seen.push({
      step: n, tick: sim.state.clock.tick,
      body: body !== undefined && body.deadAt !== undefined,
      frames: mine.map((p) => p.frame).join(' '),
      strength: mine.reduce((most, p) => Math.max(most, p.alpha), 0),
      beside: rec.pictures.filter((p) => partOfFrame(p.frame) !== own).map((p) => p.frame).join(' '),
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

/** The part a frame is of: its name up to its last stroke (the packs name a frame `<part>/<key>`). */
function partOfFrame(frame: string): string {
  return frame.slice(0, Math.max(frame.lastIndexOf('/'), 0));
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
    // THE RULE, not the old ride's fact (the lead's lb289 (3) of Dec 14, 2026, 5:01 AM MT; his fb28: "The chest of a boss or a war chest is not touched before the step at which the scene first shows it"): no touch and no opening on the steps BEFORE THE FADE, the same steps the two beds below hold; from the fade on the chest is shown and the knight may take it. Until this head the line asked that through the whole show, to the body's end; that was a fact of the old stored ride, written before the wait of fb28 was built, and no rule holds it. The words of the title above and of this file's head that say so ("the knight does not touch the chest through it") are that old ride's and are held no more; lb289 (3) turns no other line.
    expect(whole.filter((s) => s.touched || s.opened || !s.lies).map((s) => s.step), 'fb28: the steps before the fade, the step the scene first shows the chest, on which the chest is touched, opened or lies no more').toEqual([]);
    // WHAT STAYS UNDER THE PICK: from the fade of the last picture, and when the body is gone, the chest is seen.
    expect(seen.slice(fade).filter((s) => s.lies && !s.chest).map((s) => s.step), 'the steps from the fade on with no chest in the picture').toEqual([]);
    expect(seen.length - gone, 'steps are watched after the body is gone').toBeGreaterThan(0);
    if (process.env['GIANT_CHEST'] === 'all') {
      const at = (k: number): string => `step ${seen[k]!.step}, tick ${seen[k]!.tick}`;
      console.log(`GIANT CHEST: the kill ${at(0)}; the fade of the last picture ${at(fade)}; the body gone ${at(gone)}`);
      console.log(`GIANT CHEST: ${whole.filter((s) => s.chest).length} of the ${whole.length} steps before the fade have the chest in the picture; ${new Set(whole.map((s) => s.frames)).size} pictures before the fade`);
      const sprayed = seen.map((s, k) => (s.beside === '' ? -1 : k)).filter((k) => k >= 0);
      console.log(`GIANT CHEST: beside his own pictures his painter lays ${sprayed.length === 0 ? 'nothing' : `other pictures on ${sprayed.length} steps, from ${at(sprayed[0]!)} to ${at(sprayed[sprayed.length - 1]!)}: ${[...new Set(sprayed.map((k) => seen[k]!.beside))].slice(0, 3).join(' | ')}`}`);
    }
  });

  it('ROW A (fb27; game-plan/ENEMIES-bosses.md l.223, l.231, the death; exact-rules l.47, D1, the drop): while the giant\'s dead body is drawn whole, from the step of the kill to the step before his last death picture begins to fade, his chest is in no picture', () => {
    const before = ride.seen.slice(0, fade);
    expect(before.length, 'steps stand between the kill and the fade').toBeGreaterThan(0);
    expect(before.filter((s) => s.chest).map((s) => s.step), 'the steps before the fade with the chest in the picture').toEqual([]);
  });

  /**
   * A bed of the bound: the ride as stored to the kill, then the knight laid by hand on a place and held there
   * at every step (the world stands through the freeze, and the ride's own stick would ride him off), until the
   * rules tell the chest opened. Given back with the first step of the bed, counted from the kill, on which the
   * rules know of a touch (touched, opened, or the chest in their field no more), and the bed's own fade.
   */
  function boundBed(from: (kill: Kill) => number, place: (kill: Kill | null) => { x: number; y: number } | null): { bed: { kill: Kill; seen: Seen[] }; touch: number; fadeOf: number } {
    const bed = watch((n, kill, sim) => {
      const at = place(kill);
      if (at === null || (kill !== null && n < from(kill)) || (kill === null && n !== ride.kill.step)) return;
      sim.state.rider.pos.x = at.x;
      sim.state.rider.pos.y = at.y;
    }, (seen, kill) => seen[seen.length - 1]!.opened || seen.length > ride.seen.length || kill.dropped === null);
    return { bed, touch: bed.seen.findIndex((s) => s.touched || s.opened || !s.lies), fadeOf: fadeAt(bed.seen) };
  }

  /** What both beds hold of the rule: no touch before the fade of the last death picture, the chest lying; then it opens. */
  function holdsTheWait(name: string, got: { bed: { kill: Kill; seen: Seen[] }; touch: number; fadeOf: number }): void {
    const { bed, touch, fadeOf } = got;
    const last = bed.seen[bed.seen.length - 1]!;
    // THE RULE: while his body is drawn whole the rules know of no touch, though the knight stands on the chest
    // (where the bed ends before any fade, every step of it is before the fade).
    const whole = fadeOf < 0 ? bed.seen : bed.seen.slice(0, fadeOf);
    expect(whole.filter((s) => s.touched || s.opened || !s.lies).map((s) => s.step), `${name}: the steps before the fade on which the chest is touched, opened or gone`).toEqual([]);
    expect(fadeOf, `${name}: a step comes on which the giant's strongest picture is paler than at the kill`).toBeGreaterThan(0);
    expect(bed.seen.slice(0, fadeOf).every((s) => s.body && s.strength === bed.seen[0]!.strength), `${name}: his body is drawn whole on every step before the fade`).toBe(true);
    // The scene's half on the same bed (ROW A): in no picture while he is drawn whole.
    expect(bed.seen.slice(0, fadeOf).filter((s) => s.chest).map((s) => s.step), `${name}: the steps before the fade with the chest in the picture`).toEqual([]);
    // THE BED BITES: the wait ends; the knight, who never left the place, takes the chest from the fade on.
    expect(touch, `${name}: the first step the rules know of a touch, counted from the kill`).toBeGreaterThanOrEqual(fadeOf);
    expect(last.opened, `${name}: the chest opens on the bed`).toBe(true);
    if (process.env['GIANT_CHEST'] === 'all') {
      const at = (k: number): string => `step ${bed.seen[k]!.step}, tick ${bed.seen[k]!.tick}`;
      console.log(`GIANT CHEST, ${name}: the kill ${at(0)}; the bed's fade ${at(fadeOf)}; the first touch ${at(touch)}; opened ${at(bed.seen.length - 1)}; the chest in the picture on ${bed.seen.filter((s) => s.chest).length} steps of the bed, the first ${bed.seen.findIndex((s) => s.chest)} steps after the kill`);
    }
  }

  it('THE BOUND, a (the lead\'s fb28: "the chest of a boss or a war chest is not touched before the step at which the scene first shows it", game-plan/ENEMIES-bosses.md l.230; the rider and field builder\'s wait, src/sim/field/chest-wait.ts): the knight laid on the chest\'s place from the step after the kill and held there: no touch while the giant\'s body is drawn whole; from the fade of his last death picture the chest is taken', () => {
    const got = boundBed((kill) => kill.step + 1, (kill) => (kill === null || kill.dropped === null ? null : { x: kill.dropped.x, y: kill.dropped.y }));
    // The bed is the ride's: the same kill on the same step, the chest at the same place.
    expect([got.bed.kill.step, got.bed.kill.tick, got.bed.kill.id]).toEqual([ride.kill.step, ride.kill.tick, ride.kill.id]);
    expect(got.bed.kill.dropped).toEqual(ride.kill.dropped);
    holdsTheWait('bed a', got);
  }, BED_MS);

  it('THE BOUND, b (the same rule): the knight laid on the giant\'s place on the step of the kill and held there: the chest drops in that step and is NOT opened in it; no touch while his body is drawn whole; from the fade of his last death picture the chest is taken', () => {
    const got = boundBed((kill) => kill.step, (kill) => (kill === null ? { x: ride.kill.x, y: ride.kill.y } : { x: kill.x, y: kill.y }));
    const { bed } = got;
    // The bed holds: the same giant dies on the step he died on as stored, and drops his chest where he fell on the bed
    // (he may fall a stride from his place as stored: he walks at the knight, who was moved).
    expect([bed.kill.step, bed.kill.id]).toEqual([ride.kill.step, ride.kill.id]);
    expect(bed.kill.dropped, 'the rules tell a chest dropped by the boss on the step of the kill').not.toBeNull();
    expect([bed.kill.dropped!.id, bed.kill.dropped!.x, bed.kill.dropped!.y]).toEqual([ride.kill.dropped!.id, bed.kill.x, bed.kill.y]);
    const first = bed.seen[0]!;
    expect(first.opened, 'the rules do not tell the chest opened on the step it dropped').toBe(false);
    expect(first.lies && !first.touched, 'it lies on the ground untouched on that step').toBe(true);
    holdsTheWait('bed b', got);
  }, BED_MS);
});
