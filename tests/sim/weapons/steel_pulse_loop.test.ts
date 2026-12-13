// R114 ON THE REAL LOOP (the lead's order of Dec 4, 2026, 4:00 PM MT: "on a pulse's tick (the Steel line's
// pulse) the rules list one capsule a pushed body, weapon mutation_steel: x0,y0 the knight's place; x1,y1 the
// body's place after its push; r the body's radius; from = until = that tick"; the lead's mail of Dec 5,
// 2026, 12:41 AM MT: "NEXT: R114, the capsules end on the real loop"). mutation.test.ts keeps the capsule on
// the test's own enemies, which take a push whole; whether the capsule's far end is where the body's OWNER
// puts the body by that push is asked here, of the game as it is played (BALANCE-build.md l.112: "then clip
// displacement along the line away from the source against terrain or arena edges").
//
// THE REAL LOOP (src/sim/loop/) with every real module of the registry. What the test's hand does, and
// nothing else:
//   - the level is the first of the data on which a land's Burrower is met (the roster's Behaviour and its
//     "First met"; the level of burrower_loop.test.ts): Heavy bodies, elites and solid props are on it;
//   - the knight carries the Steel line's weapon alone at the cap of the ranks, evolved, so that the line
//     stands at its third stage from the first tick; he is steered as the integration bed steers its rider,
//     the bed answers his hands and chests, and his health is made whole on every step (the test asks where a
//     pushed body goes, not the rider's life). The bodies that touch him are the game's own: every pulse of
//     the ride is let out by a real hit.
//   - THE PROBE: a body the pulse pushed is watched for the one world tick that follows: every place its
//     owner writes to it is noted (a getter and a setter on its `pos`, which hand on what they are given).
//     The place written while the push still waits on the body (SharedStatus.push; the owner applies it in
//     its next move and clears it) is the body's place after its push. A twin ride without the probe ends in
//     the same state: the probe moves nothing.
// THE SECOND RIDE (the lead's mail of Dec 5, 2026, 3:53 AM MT: "R114 on the real loop, named not done in your
// last hand-in": a locked ring and a flier were met on made cases alone): the same ride on the last level of
// a land, where its boss locks a ring (the wall of a locked ring is the second thing that clips a push,
// BALANCE-build.md l.112, "terrain or arena edges") and the land's Flier is on the roster. Asked of it:
// a body its owner stopped at the ring's wall and a body in the air are met, and every capsule ends where
// its owner put the body.
// WHICH LAND (the lead's order of Dec 5, 2026, 7:55 AM MT: "a seed or a level whose ride on 11bc7acd shows
// both", "the test still demands BOTH witnesses on the real loop"): RING_LAND below. The asking is not moved.
// THE STURDIER FORM, THE ASKING MOVED BY THE LEAD'S WORD (his ruling of Dec 10, 2026, 2:57 AM MT, after the
// air's witness went at the join of round C with no rule failed: "the two witnesses over two rides, each
// where its count is not thin (the rings where many stand ...; the airs on the land with the most in the
// air), and a second seed for a witness that stands on fewer than five bodies"; "The asking moves by this
// word; write the new asking in the file"). THE NEW ASKING, in the place of one ride that shows both:
//   - of the last level of RING_LAND: bodies their owner moved by the push in the boss's locked ring;
//   - of the last level of AIR_LAND: a body in the air its owner moved by the push;
//   - each of the ride under the bed's first seed and, where the witness stands there on fewer than THIN
//     bodies, of the ride under the bed's second seed with it, the two together;
//   - of every one of these rides: each capsule one pushed body's, and its end where the owner put the body.
// BOTH witnesses are still demanded on the real loop; neither hangs on the other's land any more.
// THE HAND'S RIDES, THE WALL'S OWN BED (the lead's ruling of Dec 5, 2026, 8:11 AM MT: "the knight steered by
// the tests hand to a pulses reach inside the locked rings wall, ON THE REAL LOOP (no rule stubbed, the real
// ring, the real births; only the input is the tests), so that the walls witness does not hang on one body
// of one seed"): the last level of the first ride's land, once with each seed of the bed. Until a ring stands
// locked the knight is the bed's rider; from then on the test's hand steers him (RingHand below), and nothing
// else is the test's. The wall's witness is asked of these rides together; the second ride keeps what it
// showed more than once at its picking: bodies pushed in the locked ring, and a body in the air.
// THE FIRST LEVEL'S WITNESSES ARE ASKED OF ITS RIDES TOGETHER, one ride a seed of the bed (the weapons'
// helper's turn of Dec 7, 2026, with the weapons' builder's yes of 2:17 AM MT; `onTheLevel` below). WHY: the
// line's weapon is the Greatsword, and the lead's ruling of Dec 7, 2026, 12:28 AM MT (each side cut reads the
// facing once, on the first step of its own wind-up, and holds it to the cut's end) moved the first seed's
// ride, no rule failed: on it 57 bodies took the push whole and 0 were stopped short (a probe's figures at the
// turning; the test prints each ride's own), so the witness of a body stopped short hung on one seed. The
// asking is not moved: a body moved whole and a body stopped short are both still demanded on the real loop.
// THE BOUND OF EACH RIDE (`ride` below): a ride ends when the run ends, or at twice its level's ticks of
// steps at the most, the bed's own bound (a reward's pause is a step and no tick); no ride loops without it.
// The rides: the first level under each seed of the bed (the first seed's twice, probed and its twin); the
// last level of RING_LAND and of AIR_LAND under the first seed, and under the second where the witness is
// thin (`witnessRides`); the hand's level under each seed of the bed.
// No number of the game is typed here: every one is read from the data or from the ride.
import { describe, expect, it, vi } from 'vitest';
import { catalogue, levels, rosters, settingNumber } from '../../../src/data/index';
import { sharedStatus, ticksOf } from '../../../src/sim/contract/index';
import { STEER_GRID } from '../../../src/sim/contract/index';
import type { Enemy, InputBody, LevelId, State, Vec } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import type { Modules, WeaponsModule } from '../../../src/sim/index';
import { weapons } from '../../../src/sim/weapons/index';
import { mutationId, pulsedName } from '../../../src/sim/weapons/mutation';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { WEAPONS } from '../../../src/sim/weapons/registry';
import { BED_SEEDS, EveryTickRider, data, start } from '../integration/bed';
import { BED_VIEW } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: at
// least 240,000 for a test that rides the real loop; none stands on vitest's own 5,000). The first test that
// asks for them rides the level twice, whole; the second ride's level is the longer one: 261 s alone on the
// weapons' builder's machine at the picking of RING_LAND (the first two rides 195 s), and a ride under the
// load of a whole run has taken near twice its lone time (212 s of a ride of some 110 s, the tools' builder's
// run of Dec 5, 2026), so 480,000 left too little room. The hand's two rides, which the one test that asks for
// them first rides whole, took 231 s together, alone. A limit is no asking of the game. No number of the game.
// THE STURDIER FORM'S COST (Dec 10, 2026, on 80e0c6ad, the file alone on the weapons' builder's machine):
// 923.83 s the file, 12 tests (774.84 s and 11 tests before it, on the join of round C); its longest test is
// the air's, two rides whole, 301.5 s; the ring's one ride 125.3 s. Under the limit with room for a loaded run.
const FILE_MS = 900_000;
vi.setConfig({ testTimeout: FILE_MS });

const SEED = BED_SEEDS[0];
/** The line, and the contract's id of what it lists (state.shapes, `mutation_<line>`). */
const LINE = 'steel';
const STEEL = mutationId(LINE);
/** The plan's word of the role whose first level is ridden (ENEMIES-behaviours.md l.460; the roster's Behaviour). */
const ROLE = 'Burrower';

/** The first land of the data whose roster holds a Burrower, and the level its row names as the first on which one is met. */
function theFirst(): { land: number; level: number } {
  for (const land of rosters) {
    const body = land.bodies.find((b) => b.fields['Behaviour']?.raw === ROLE);
    const met = body?.fields['First met']?.level;
    if (met !== undefined) return { land: land.number, level: met };
  }
  throw new Error(`no roster of the data holds a ${ROLE}`);
}

/** The first level of the data on which a Burrower is met: the first land whose roster holds one, at the level its row names. */
function theLevel(): LevelId {
  const first = theFirst();
  return `LA${first.land}.${first.level}` as LevelId;
}

/**
 * The land whose last level the second ride takes: where the test rides, as the seed is; no number of a rule.
 * PICK of the bed (no line of the plan names a level for this; the lead's order of Dec 5, 2026, 7:55 AM MT):
 * found by riding, on the rules of T47's join (11bc7acd), the last level of each of the data's eight lands
 * with the bed's first seed, and the first ride's land with three seeds more: this one alone showed both a
 * body stopped at the locked ring's wall (1) and bodies in the air (6); the land of the first ride, which
 * showed both on the rules before (1 and 1), shows neither on these.
 * AT THE PICKING THE WALL'S WITNESS STOOD ON ONE BODY (a helper Light Pack Flanker), of 16 pushed in the ring.
 * So a later round's rules that move this ride may take the witness away with no rule failed: such a red is
 * read as the ride's first (the made clauses of the rule are in mutation.test.ts), and is not to be cut.
 * SINCE THE HAND'S RIDES (the header) the wall's witness is asked of them, and of this ride the ring and the air.
 * The eleven rides of the picking, on 11bc7acd; each: capsules; in a locked ring; stopped at its wall; in the
 * air; every one with 0 capsules whose end is not the body's place:
 *   LA7.10 seed 20261202: 315; 16; 1; 6.      LA2.10 seed 20261203: 41; 34; 0; 0.
 *   LA2.10 seed 20261204: 35; 12; 0; 0.       LA2.10 seed 20261205: 93; 10; 0; 1.
 *   LA1.10 seed 20261202: 41; 12; 0; 0.       LA3.10 seed 20261202: 68; 7; 0; 2.
 *   LA3.10 seed 20261203: 0 (no body pushed). LA4.10 seed 20261202: 56; 0; 0; 0.
 *   LA5.10 seed 20261202: 172; 1; 0; 2.       LA6.10 seed 20261202: 101; 0; 0; 2.
 *   LA8.10 seed 20261202: 132; 6; 0; 0.
 * (and the red that asked for the picking, LA2.10 seed 20261202: 25; 21; 0; 0.) To undo: the land of theLevel().
 * PICKED AGAIN, Dec 5, 2026, 10:43 PM MT (the facing is the last direction ridden: GAME-PLAN-systems.md l.92,
 * the lead's order of 10:01 PM MT). That rule moved this ride as the note above foresaw, no rule failed: on
 * land 7 the ring kept its bodies and the air lost its one (the red: "a body in the air", 0). Ridden again
 * on the rule, the last level of each of the eight lands with the bed's first seed; each: capsules; in a
 * locked ring; in the air (a probe's figures, the scratch files deleted; this file's own ride holds the land
 * picked):
 *   LA1.10: 55; 5; 0.   LA2.10: 52; 5; 2.   LA3.10: 12; 8; 1.   LA4.10: 66; 25; 0.
 *   LA5.10: 109; 4; 6.  LA6.10: 76; 1; 1.   LA7.10: 69; 26; 0.  LA8.10: 74; 6; 0.
 * (land 7 with the weapons of main 054cb0ea, the same seed: 110; 19; 1.) The land with the most bodies in the
 * air of those that show both is taken. To undo: this one number.
 * PICKED AGAIN, Dec 9, 2026, 10:35 AM MT (the Longbow's hold at the release: BALANCE-weapons.md l.312, the
 * lead's ruling of Dec 9, 2026, 8:56 AM MT; longbow.ts). That rule moved this ride as the note above foresaw,
 * no rule failed: on land 5 the ride showed no body pushed in a locked ring and none in the air (the red:
 * "bodies pushed in the locked ring", 0; before the rule 1 and 1). Ridden again on the rule, the last level
 * of each of the eight lands with the bed's first seed; each: capsules; in a locked ring; in the air (a
 * probe's figures, the scratch files deleted; this file's own ride holds the land picked):
 *   LA1.10: 59; 5; 0.   LA2.10: 51; 12; 2.  LA3.10: 51; 6; 0.   LA4.10: 81; 1; 2.
 *   LA5.10: 149; 0; 0.  LA6.10: 106; 1; 2.  LA7.10: 77; 38; 2.  LA8.10: 160; 3; 2.
 * Five lands show both, each with as many in the air; of them the land with the most bodies in the ring is
 * taken. To undo: this one number.
 * PICKED AGAIN, Dec 10, 2026, 2:40 AM MT (the join of round C, 01ed7086: main 817cc4b7, its data set and
 * 36 heads; the landing builder's mail of 2:25 AM MT). The joined rules and data moved this ride as the note
 * above foresaw, no rule failed: on land 7 the ring kept its bodies and the air lost its two (the red: "a
 * body in the air", 0, l.451 then). Ridden again on 01ed7086, the last level of each of the eight lands with
 * the bed's first seed; each: capsules; in a locked ring; in the air (a probe's figures, the scratch file
 * deleted; this file's own ride holds the land picked):
 *   LA1.10: 44; 5; 0.   LA2.10: 55; 12; 0.  LA3.10: 83; 12; 0.  LA4.10: 55; 1; 0.
 *   LA5.10: 67; 0; 0.   LA6.10: 93; 1; 3.   LA7.10: 95; 77; 0.  LA8.10: 136; 0; 2.
 * One land shows both and is taken. AT THIS PICKING THE RING'S WITNESS STANDS ON ONE BODY of that ride: a
 * later round that moves the ride may take it away with no rule failed; such a red is read as the first, and
 * is not to be cut. Bodies in the air took the push on two lands (6 and 8), bodies in a ring on six.
 * To undo: this one number.
 * PICKED AGAIN, Dec 10, 2026, 6:33 AM MT, FOR THE STURDIER FORM (the header; main 57b00891 under the weapons'
 * line, 80e0c6ad): RING_LAND is now the ring's land alone and AIR_LAND below the air's. Ridden on 80e0c6ad,
 * the last level of each of the eight lands with each seed of the bed; each: capsules; in a locked ring; in
 * the air (a probe's figures, the scratch file deleted; this file's own rides hold the lands picked):
 *   seed 20261202: LA1.10: 44; 5; 0.   LA2.10: 55; 12; 0.  LA3.10: 83; 12; 0.  LA4.10: 55; 1; 0.
 *                  LA5.10: 69; 0; 2.   LA6.10: 93; 1; 3.   LA7.10: 95; 77; 0.  LA8.10: 136; 0; 2.
 *   seed 20261203: LA1.10: 36; 34; 0.  LA2.10: 24; 23; 0.  LA3.10: 0; 0; 0.    LA4.10: 49; 49; 0.
 *                  LA5.10: 13; 9; 5.   LA6.10: 51; 31; 24. LA7.10: 83; 65; 1.  LA8.10: 15; 3; 0.
 * The ring's land: the one with the most bodies in a locked ring under the first seed (77; 65 under the
 * second): not thin, one ride. The air's land: the one with the most bodies in the air under the first seed
 * (3: thin, so the second seed's ride is asked with it: 24). To undo: these two numbers.
 */
const RING_LAND = 7;
/** The land whose last level the air's rides take (the note above). No number of a rule. */
const AIR_LAND = 6;
/**
 * A witness that stands on fewer bodies than this under the first seed is asked of the second seed's ride
 * too (the lead's ruling of Dec 10, 2026, 2:57 AM MT: "a second seed for a witness that stands on fewer than
 * five bodies"). The lead's own count; no number of the game.
 */
const THIN = 5;

/** The last level of a land by the data: its boss locks a ring. */
function lastLevelOf(land: number): LevelId {
  const rows = levels.find((l) => l.number === land)?.levels;
  if (rows === undefined || rows.length === 0) throw new Error(`land ${land} has no levels in the data`);
  return `LA${land}.${rows[rows.length - 1]!.level}` as LevelId;
}

/** The last level of the first ride's land: where the test's hand rides (the header). No pick: the land is the first ride's. */
const theHandsLevel = (): LevelId => lastLevelOf(theFirst().land);

/** What the rounding may leave: a bound of the arithmetic, no number of the game. */
const ROUND = 1e-9;

/** The weapon of the armoury whose element is the line's (mutation.test.ts, weaponOfLine). */
function weaponOfLine(): string {
  const pool = catalogue['Armoury and build IDs']!.order.filter((id) => WEAPONS[id] !== undefined);
  const id = pool.find((w) => factsOf(w)!.element.toLowerCase() === LINE);
  if (id === undefined) throw new Error(`no weapon of the armoury is of the ${LINE} line`);
  return id;
}

/** The real weapons, the run begun with the line's weapon alone, at the cap of the ranks, evolved: the line's last stage. */
function carrying(): WeaponsModule {
  return {
    ...weapons,
    init(state, ctx) {
      weapons.init(state, ctx);
      state.build.weapons = [{ item: weaponOfLine(), rank: settingNumber('rank_cap'), form: 'evolved', since: state.clock.tick, own: {} }];
      weapons.rebuild(state, ctx);
    },
  };
}

/** One body one pulse pushed, and what its owner made of the push in its next move. */
interface Shove {
  /** The pulse's tick. */
  tick: number;
  body: number;
  /** The body in words, for a red: its form, its health class, its role. */
  who: string;
  /** The capsule as the rules listed it on the pulse's tick. */
  capsule: { x0: number; y0: number; x1: number; y1: number; r: number; from: number; until: number };
  /** The knight's place, the body's place and its size on the ground, and the push that stood on it, as the pulse's tick ended. */
  knight: Vec; at: Vec; radius: number; asked: Vec;
  /** The body's place as its owner took the push up, and the place its owner wrote by it; null while none was written. */
  stood: Vec | null; put: Vec | null;
  /** The locked ring of a fight that is not dead, as the pulse's tick ended (its centre and its radius), or null; and the body's pose then (Enemy.pose). */
  ring: { x: number; y: number; r: number } | null; pose: Enemy['pose'];
  /** Whether the body was gone, and whether the push of the pulse's tick still waited on it, when the next world tick ended. */
  gone: boolean; waits: boolean;
}

/**
 * A body the pulse pushed that DIED ON THE PULSE'S OWN TICK, after its push: what a shove holds that needs no
 * next tick. Its owner takes a gone body off the list as the tick ends, so it is looked for in the list as it
 * stood before the step (`ride`). `radius` and `asked` are read off the body the test still holds, as its
 * owner left it: a dead body is moved no more, and the push it never took up still stands on it.
 */
type Fallen = Pick<Shove, 'tick' | 'body' | 'who' | 'capsule' | 'knight' | 'radius' | 'asked'>;

interface Ridden {
  level: LevelId;
  seed: number;
  shoves: Shove[];
  /**
   * THE BODIES DEAD ON THE PULSE'S TICK (the lead's rule of Dec 10, 2026, 2:46 PM MT: "the witness asks that
   * each mark of a push belongs to a body that stood in the list when the push was dealt, not at the ticks
   * end"; the weapons' builder's yes and bounds of 2:53 PM MT): a body that stood in the list, not gone, as
   * the step began, is off it as the step ends, and has an `enemyKilled` of its id among the step's events.
   * Its capsule is its own and no stray. It is no shove: `stood`, `put` and `waits` are read the tick after,
   * and it has none. Any other capsule with no body in the list as the step ends is still a stray.
   * WHY (MEASURED on the enemies' builder's 1b7666af, Dec 10, 2026, on which no file of the weapons moved):
   * LA2.5, seed 20261202, tick 34,682: the pulse pushed a regular Light Pack Flanker (body 2132) the
   * Greatsword had cut the tick before, and on the same tick the Fire line's hit took the rest of its health;
   * the witness, which read the list at the tick's end alone, counted its capsule a stray. To undo: `fallen`
   * left empty, and the three expects of `capsules` ask `shoves.length` alone.
   */
  fallen: Fallen[];
  /** The pulses of the ride (the line's circle), and every capsule the line listed, by tick. */
  pulses: number; capsules: number;
  /** The capsules that are no body's the pulse pushed, living or dead on the pulse's tick (none is the rule). */
  stray: number;
  /** How the run ended, and the state's hash at the ride's end. */
  end: string; hash: string;
  threw: string | null;
}

/** Watch every place written to a body until `done` is called: the one written while a push waits is its place after the push. */
function watch(e: Enemy, s: Shove): () => void {
  let pos = e.pos;
  Object.defineProperty(e, 'pos', {
    configurable: true, enumerable: true,
    get: () => pos,
    set: (to: Vec) => {
      if (sharedStatus(e).push !== undefined) {
        s.stood = { x: pos.x, y: pos.y };
        s.put = { x: to.x, y: to.y };
      }
      pos = to;
    },
  });
  return () => { Object.defineProperty(e, 'pos', { configurable: true, enumerable: true, writable: true, value: pos }); };
}

/**
 * THE TEST'S HAND IN THE RING (the header; the lead's ruling of Dec 5, 2026, 8:11 AM MT): the bed's rider until
 * a ring stands locked. From then on, while no overlay is open, he steers at full tilt along his own bearing
 * from the ring's centre, outward, and so stands pressed on the ring's wall.
 * Only the input is the test's: the ring, the births and every rule are the game's.
 * PICK of the bed (the ruling's "to a pulses reach inside the locked rings wall" took up the builder's own
 * words; no line of the plan names a place): pressed on the wall, the wall is within a pulse's reach of him
 * on either hand. MEASURED on the rules of T47's head (e540cad4), red first (the commit before this one):
 * standing a whole reach inside the wall showed no body stopped at it (LA2.10 seed 20261202: 26 pushed in the ring, 0 at the wall; seed 20261203: 22, 0): a pulse goes off where the
 * knight is hurt, the bodies it pushes are those about him, and the push is shorter than the reach, so a
 * body pushed from his side does not come to the wall. Pressed on the wall, a body that comes to him along
 * the wall stands on it when the pulse goes off (seed 20261202: 50 pushed in the ring, 8 stopped at the wall, 8 bodies, 4 of them moved by a part of
 * their push; seed 20261203: 184, 70, 62 bodies, every one moved by a part).
 * IT IS STILL A RIDE'S FACT AND NO MADE CASE: the made clause of the wall is mutation.test.ts's. To undo: the
 * stand of the commit before.
 */
class RingHand {
  private readonly bed: EveryTickRider;

  constructor(seed: number) {
    this.bed = new EveryTickRider(seed);
  }

  inputs(state: State): InputBody[] {
    const fight = state.boss;
    const ring = fight !== null && fight.stage !== 'dead' && fight.ring !== null && fight.ring.locked ? fight.ring : null;
    if (state.run.overlay !== null || ring === null) return this.bed.inputs(state);
    const ox = state.rider.pos.x - ring.x;
    const oy = state.rider.pos.y - ring.y;
    const out = Math.hypot(ox, oy);
    // Outward on his bearing from the centre; at the centre itself, along the first axis.
    const x = out > 0 ? ox / out : 1;
    const y = out > 0 ? oy / out : 0;
    // `+ 0` so that no minus zero goes into an input (the bed's own rider).
    return [{ type: 'steer', x: Math.round(x * STEER_GRID) + 0, y: Math.round(y * STEER_GRID) + 0 }];
  }
}

/**
 * Ride the level whole. `probed`: the bodies the pulse pushed are watched (the header); the twin is not.
 * `hand`: the knight is the test's hand's from the tick a ring stands locked (RingHand); else the bed's rider throughout.
 */
function ride(probed: boolean, level: LevelId, seed: number = SEED, hand = false): Ridden {
  const modules: Modules = { ...buildModules(), weapons: carrying() };
  const row = data.level(level);
  const sim = createSim({ ...start, level, firstRun: false, fieldZoomStart: BED_VIEW }, seed, 'computer', modules);
  const state = sim.state;
  const bed = hand ? new RingHand(seed) : new EveryTickRider(seed);
  const out: Ridden = { level, seed, shoves: [], fallen: [], pulses: 0, capsules: 0, stray: 0, end: '', hash: '', threw: null };
  // The steps of the gate (a reward's pause is a step and no tick): twice the level's ticks at the most, as the bed.
  const cap = 2 * ticksOf(row.lengthS);
  let open: { e: Enemy; s: Shove; done: () => void }[] = [];
  try {
    for (let steps = 0; steps < cap && state.run.end === null; steps++) {
      state.rider.hp = state.rider.maxHp;
      const before = state.clock.tick;
      // The bodies that stand in the list, not gone, as the step begins: a push of this step is dealt to them or to a body born in it.
      const stoodBefore = state.enemies.filter((e) => !e.gone);
      const stepped = sim.step(bed.inputs(state));
      const tick = state.clock.tick;
      if (tick === before) continue;
      // The world tick after a pulse is through: what the owner made of each push.
      for (const { e, s, done } of open) {
        done();
        s.gone = e.gone;
        // A push of a later tick (another weapon's, laid after the owner's move) is not the pulse's.
        s.waits = sharedStatus(e).push?.tick === s.tick;
      }
      open = [];
      const mine = state.shapes.filter((w) => w.weapon === STEEL);
      if (mine.some((w) => w.shape.kind === 'circle' && w.from === tick)) out.pulses += 1;
      const listed = mine.filter((w) => w.shape.kind === 'capsule');
      out.capsules += listed.length;
      // The ids of the shapes that stand, by the weapon's id and the shape's name (frame.ts, writeShapes).
      const ids = (state.build.own['shapeIds'] ?? {}) as Record<string, number>;
      let owned = 0;
      const fight = state.boss;
      for (const e of state.enemies) {
        const id = ids[`${STEEL}|${pulsedName(tick, e.id)}`];
        const shape = id === undefined ? undefined : listed.find((w) => w.id === id);
        if (shape === undefined || shape.shape.kind !== 'capsule') continue;
        owned += 1;
        const asked = sharedStatus(e).push;
        const c = shape.shape;
        const s: Shove = {
          tick, body: e.id, who: `${e.form} ${e.hpClass} ${e.role}`,
          capsule: { x0: c.x0, y0: c.y0, x1: c.x1, y1: c.y1, r: c.r, from: shape.from, until: shape.until },
          knight: { x: state.rider.pos.x, y: state.rider.pos.y }, at: { x: e.pos.x, y: e.pos.y }, radius: e.radius,
          asked: asked === undefined ? { x: 0, y: 0 } : { x: asked.x, y: asked.y },
          stood: null, put: null, gone: e.gone, waits: asked !== undefined,
          ring: fight !== null && fight.ring !== null && fight.ring.locked && fight.stage !== 'dead' ? { x: fight.ring.x, y: fight.ring.y, r: fight.ring.r } : null,
          pose: e.pose,
        };
        out.shoves.push(s);
        open.push({ e, s, done: probed ? watch(e, s) : () => undefined });
      }
      // A capsule with no body in the list as the tick ends: its body is looked for among those that stood
      // before the step, are off the list now, and were killed on this tick by the step's own events (`fallen`).
      if (owned < listed.length) {
        const killed = new Set<number>();
        for (const event of stepped.events) if (event.type === 'enemyKilled') killed.add(event.id);
        for (const e of stoodBefore) {
          if (!killed.has(e.id) || state.enemies.includes(e)) continue;
          const id = ids[`${STEEL}|${pulsedName(tick, e.id)}`];
          const shape = id === undefined ? undefined : listed.find((w) => w.id === id);
          if (shape === undefined || shape.shape.kind !== 'capsule') continue;
          owned += 1;
          const asked = sharedStatus(e).push;
          const c = shape.shape;
          out.fallen.push({
            tick, body: e.id, who: `${e.form} ${e.hpClass} ${e.role}`,
            capsule: { x0: c.x0, y0: c.y0, x1: c.x1, y1: c.y1, r: c.r, from: shape.from, until: shape.until },
            knight: { x: state.rider.pos.x, y: state.rider.pos.y }, radius: e.radius,
            asked: asked === undefined || asked.tick !== tick ? { x: 0, y: 0 } : { x: asked.x, y: asked.y },
          });
        }
      }
      out.stray += listed.length - owned;
    }
  } catch (error) {
    out.threw = (error as Error).stack ?? (error as Error).message;
  }
  for (const { done } of open) done();
  out.end = JSON.stringify(state.run.end);
  out.hash = sim.hash();
  return out;
}

let probedRide: Ridden | undefined;
let twinRide: Ridden | undefined;
/** The rides of the lands' last levels, each ridden once: by level and seed. */
const lastRides = new Map<string, Ridden>();
const probed = (): Ridden => (probedRide ??= ride(true, theLevel()));
const twin = (): Ridden => (twinRide ??= ride(false, theLevel()));
function onTheLast(land: number, seed: number): Ridden {
  const key = `${land}|${seed}`;
  const kept = lastRides.get(key) ?? ride(true, lastLevelOf(land), seed);
  lastRides.set(key, kept);
  return kept;
}
/**
 * The rides a witness is asked of (the header, THE STURDIER FORM): the last level of its land under the bed's
 * first seed and, where `of` finds fewer than THIN bodies on that ride, under the bed's second seed too.
 */
function witnessRides(land: number, of: (r: Ridden) => Shove[]): Ridden[] {
  const first = onTheLast(land, SEED);
  const second = BED_SEEDS.find((seed) => seed !== SEED);
  return of(first).length >= THIN || second === undefined ? [first] : [first, onTheLast(land, second)];
}
/**
 * The first level's rides, one a seed of the bed, each ridden once; the first is the probed ride, whose twin is
 * ridden. THE WITNESSES ARE ASKED OF THEM TOGETHER (the weapons' helper, Dec 7, 2026, PICK, as the lead ruled
 * for the wall's witness on Dec 5, 2026, 8:11 AM MT: "so that the walls witness does not hang on one body of
 * one seed"; the asking is not moved, a body moved whole and a body stopped short are both still demanded on
 * the real loop). WHY: the line's weapon is the Greatsword, and the lead's ruling of Dec 7, 2026, 12:28 AM MT
 * (each side cut keeps the facing of its wind-up's first step) moved the first seed's ride, no rule failed:
 * on it 57 bodies took the push, every one whole, none stopped short, and no capsule's end off its body's
 * place; the second seed's ride shows 14 whole and 2 stopped short (a probe's figures at the turning; the
 * test prints each ride's own). To undo: ask of probed() alone.
 */
const levelRides: (Ridden | undefined)[] = [];
const onTheLevel = (): Ridden[] => BED_SEEDS.map((seed, i) => (seed === SEED ? probed() : (levelRides[i] ??= ride(true, theLevel(), seed))));
/** The hand's rides, one a seed of the bed, each ridden once. */
const handRides: (Ridden | undefined)[] = [];
const byHand = (): Ridden[] => BED_SEEDS.map((seed, i) => (handRides[i] ??= ride(true, theHandsLevel(), seed, true)));

/** The shoves whose body lived to take its push in the tick after the pulse: its owner wrote it a place by the push. */
const taken = (r: Ridden): Shove[] => r.shoves.filter((s) => s.put !== null && s.stood !== null);
/** How far the owner moved the body by the push, and how far the push asked. */
const went = (s: Shove): number => Math.hypot(s.put!.x - s.stood!.x, s.put!.y - s.stood!.y);
const askedOf = (s: Pick<Shove, 'asked'>): number => Math.hypot(s.asked.x, s.asked.y);
/** True where the owner moved the body by the whole push. */
const whole = (s: Shove): boolean => s.put!.x === s.stood!.x + s.asked.x && s.put!.y === s.stood!.y + s.asked.y;
/** True where the owner put the body on the wall of the locked ring: its centre the ring's radius less its own from the ring's centre. */
const atWall = (s: Shove): boolean => s.ring !== null && Math.abs(Math.hypot(s.put!.x - s.ring.x, s.put!.y - s.ring.y) - (s.ring.r - s.radius)) < ROUND;
/** The capsules of a ride that do not end where the body's owner put it, in words. */
function offEnds(r: Ridden): string[] {
  const off: string[] = [];
  for (const s of taken(r)) {
    if (s.capsule.x1 !== s.put!.x || s.capsule.y1 !== s.put!.y) {
      off.push(`${say(s)}: the capsule ends ${Math.hypot(s.capsule.x1 - s.put!.x, s.capsule.y1 - s.put!.y)} L from the place; the owner moved the body ${went(s)} L of the ${askedOf(s)} L asked`);
    }
  }
  return off;
}
/** A shove in words, for a red. */
const say = (s: Pick<Shove, 'tick' | 'body' | 'who'>): string => `tick ${s.tick}, body ${s.body} (${s.who})`;
/**
 * Every body a ride's pulses pushed, by what its pulse's tick alone shows of it: the shoves, and the bodies
 * dead on the pulse's tick (`Ridden.fallen`), which are held to the same clauses of that tick.
 */
const pushed = (r: Ridden): Fallen[] => [...r.shoves, ...r.fallen];
/** The shoves of a ride whose body its owner stopped short at the wall of the locked ring: not the whole push, and its place is on the wall. */
const stoppedAtWall = (r: Ridden): Shove[] => taken(r).filter((s) => s.ring !== null && !whole(s) && atWall(s));

describe('R114 on the real loop: the Steel pulse\'s capsules against the bodies\' real places', () => {
  it('the probe moves nothing: the twin ride without it lists the same capsules and ends in the same state', () => {
    const a = probed();
    const b = twin();
    expect(a.threw).toBeNull();
    expect(b.threw).toBeNull();
    expect(a.shoves.map((s) => [s.tick, s.body, s.capsule])).toEqual(b.shoves.map((s) => [s.tick, s.body, s.capsule]));
    expect(a.end).toBe(b.end);
    expect(a.hash).toBe(b.hash);
  });

  it('the rides have what is asked: pulses let out by real hits and capsules on each, and bodies their owner moved whole and stopped short', () => {
    const rides = onTheLevel();
    expect(rides.length).toBeGreaterThan(1);
    for (const r of rides) {
      expect(r.threw).toBeNull();
      expect(r.level).toBe(theLevel());
      expect(r.pulses).toBeGreaterThan(0);
      expect(r.capsules).toBeGreaterThan(0);
    }
    // Asked of the rides together, so that neither witness hangs on one seed; each ride's own count is printed below.
    const moved = rides.flatMap(taken);
    expect(moved.filter((s) => s.put!.x === s.stood!.x + s.asked.x && s.put!.y === s.stood!.y + s.asked.y).length).toBeGreaterThan(0);
    expect(moved.filter((s) => went(s) < askedOf(s) && !(s.put!.x === s.stood!.x + s.asked.x && s.put!.y === s.stood!.y + s.asked.y)).length).toBeGreaterThan(0);
  });

  it('each capsule is one pushed body\'s, on the pulse\'s tick alone: from the knight\'s place, as wide as the body, a push of that tick on the body', () => {
    for (const r of onTheLevel()) {
      expect(r.stray).toBe(0);
      expect(r.capsules).toBe(r.shoves.length + r.fallen.length);
      const off: string[] = [];
      for (const s of pushed(r)) {
        const c = s.capsule;
        if (c.x0 !== s.knight.x || c.y0 !== s.knight.y || c.r !== s.radius || c.from !== s.tick || c.until !== s.tick || askedOf(s) === 0) off.push(say(s));
      }
      expect(off).toEqual([]);
    }
  });

  it('the owner takes the push up in the body\'s next move, from the place the body stood at on the pulse\'s tick', () => {
    for (const r of onTheLevel()) {
      const off: string[] = [];
      for (const s of r.shoves) {
        // A body that died before its move took none; no place is asked of it.
        if (s.gone && s.put === null) continue;
        if (s.put === null || s.stood === null || s.waits) off.push(`${say(s)}: the push was not taken up`);
        else if (s.stood.x !== s.at.x || s.stood.y !== s.at.y) off.push(`${say(s)}: it stood at ${s.stood.x}, ${s.stood.y}, not at ${s.at.x}, ${s.at.y}`);
      }
      expect(off).toEqual([]);
    }
  });

  it('THE CAPSULE\'S END is the body\'s place after its push: where its owner puts it by that push, whole or stopped short', () => {
    for (const r of onTheLevel()) {
      const off = offEnds(r);
      // The ride's facts, for the report (no assertion).
      const wholes = taken(r).filter(whole).length;
      const none = taken(r).filter((s) => went(s) === 0).length;
      console.log(`R114, ${r.level}, seed ${r.seed}: pulses ${r.pulses}; capsules ${r.capsules}; bodies that took the push ${taken(r).length} (whole ${wholes}, stopped short ${taken(r).length - wholes}, of them not moved at all ${none}); gone before their move ${r.shoves.filter((s) => s.gone && s.put === null).length}; dead on the pulse's tick ${r.fallen.length}; capsules whose end is not the body's place ${off.length}; the run's end ${r.end}`);
      expect(off).toEqual([]);
    }
  });
});

/** The shoves of a ride whose body its owner moved by the push in a locked ring, and those whose body was in the air. */
const ringed = (r: Ridden): Shove[] => taken(r).filter((s) => s.ring !== null);
const aired = (r: Ridden): Shove[] => taken(r).filter((s) => s.pose === 'air');
/** The ring's rides and the air's (the header, THE STURDIER FORM), and the two lists as one, no ride twice. */
const ringRides = (): Ridden[] => witnessRides(RING_LAND, ringed);
const airRides = (): Ridden[] => witnessRides(AIR_LAND, aired);
const lastLevelRides = (): Ridden[] => [...new Set([...ringRides(), ...airRides()])];

describe('R114 on the real loop, in a boss\'s locked ring and with a flier: the same ride on the last levels of two lands', () => {
  // The probe is the first ride's own (its twin ride above shows that it moves nothing); no second twin is ridden.
  // The body stopped at the ring's wall is asked of the hand's rides below (the lead's ruling of Dec 5, 2026,
  // 8:11 AM MT: on this ride it stood on one body of one seed); what these rides show of it is printed.
  it('the ring\'s rides have what is asked: bodies pushed in the locked ring', () => {
    const rides = ringRides();
    for (const r of rides) {
      expect(r.threw).toBeNull();
      expect(r.level).toBe(lastLevelOf(RING_LAND));
      expect(r.level).not.toBe(probed().level);
    }
    // A thin first ride is asked with the second seed's: the witness of the rides together.
    expect(rides.length > 1).toBe(ringed(rides[0]!).length < THIN);
    expect(rides.flatMap(ringed).length).toBeGreaterThan(0);
  });

  it('the air\'s rides have what is asked: a body in the air', () => {
    const rides = airRides();
    for (const r of rides) {
      expect(r.threw).toBeNull();
      expect(r.level).toBe(lastLevelOf(AIR_LAND));
      expect(r.level).not.toBe(probed().level);
    }
    expect(rides.length > 1).toBe(aired(rides[0]!).length < THIN);
    expect(rides.flatMap(aired).length).toBeGreaterThan(0);
  });

  it('each capsule is one pushed body\'s, on the pulse\'s tick alone, in the ring as on the open field', () => {
    for (const r of lastLevelRides()) {
      expect(r.stray).toBe(0);
      expect(r.capsules).toBe(r.shoves.length + r.fallen.length);
      const off: string[] = [];
      for (const s of pushed(r)) {
        const c = s.capsule;
        if (c.x0 !== s.knight.x || c.y0 !== s.knight.y || c.r !== s.radius || c.from !== s.tick || c.until !== s.tick || askedOf(s) === 0) off.push(say(s));
      }
      expect(off).toEqual([]);
    }
  });

  it('THE CAPSULE\'S END is where its owner puts the body: at the ring\'s wall, in the air and on the ground alike', () => {
    for (const r of lastLevelRides()) {
      const off = offEnds(r);
      // The ride's facts, for the report (no assertion).
      const moved = taken(r);
      const inside = ringed(r);
      console.log(`R114, ${r.level}, seed ${r.seed}: pulses ${r.pulses}; capsules ${r.capsules}; bodies that took the push ${moved.length} (whole ${moved.filter(whole).length}); in a locked ring ${inside.length}, of them stopped at its wall ${inside.filter((s) => !whole(s) && atWall(s)).length}; in the air ${moved.filter((s) => s.pose === 'air').length}; dead on the pulse's tick ${r.fallen.length}; capsules whose end is not the body's place ${off.length}; the run's end ${r.end}`);
      expect(off).toEqual([]);
    }
  });
});

describe('R114 on the real loop, the knight steered by the test\'s hand, pressed on the locked ring\'s wall: the wall\'s own bed', () => {
  // The probe is the first ride's own (its twin ride above shows that it moves nothing); no twin is ridden here.
  it('the rides have what is asked: bodies pushed in the locked ring on each, and a body its owner stopped at the ring\'s wall', () => {
    const rides = byHand();
    expect(rides.length).toBeGreaterThan(1);
    for (const r of rides) {
      expect(r.threw).toBeNull();
      expect(r.level).toBe(theHandsLevel());
      expect(taken(r).filter((s) => s.ring !== null).length).toBeGreaterThan(0);
    }
    // Asked of the rides together, so that the witness does not hang on one seed; each ride's own count is printed below.
    expect(rides.flatMap(stoppedAtWall).length).toBeGreaterThan(0);
  });

  it('each capsule is one pushed body\'s, on the pulse\'s tick alone, on the hand\'s rides as on the bed\'s', () => {
    for (const r of byHand()) {
      expect(r.stray).toBe(0);
      expect(r.capsules).toBe(r.shoves.length + r.fallen.length);
      const off: string[] = [];
      for (const s of pushed(r)) {
        const c = s.capsule;
        if (c.x0 !== s.knight.x || c.y0 !== s.knight.y || c.r !== s.radius || c.from !== s.tick || c.until !== s.tick || askedOf(s) === 0) off.push(say(s));
      }
      expect(off).toEqual([]);
    }
  });

  it('THE CAPSULE\'S END is where its owner puts the body, on the hand\'s rides: stopped at the ring\'s wall as moved whole', () => {
    for (const r of byHand()) {
      const off = offEnds(r);
      // The ride's facts, for the report (no assertion).
      const moved = taken(r);
      const walled = stoppedAtWall(r);
      console.log(`R114, the hand's ride, ${r.level}, seed ${r.seed}: pulses ${r.pulses}; capsules ${r.capsules}; bodies that took the push ${moved.length} (whole ${moved.filter(whole).length}); in a locked ring ${moved.filter((s) => s.ring !== null).length}, of them stopped at its wall ${walled.length} (of them moved at all ${walled.filter((s) => went(s) > 0).length}; bodies ${new Set(walled.map((s) => s.body)).size}); in the air ${moved.filter((s) => s.pose === 'air').length}; dead on the pulse's tick ${r.fallen.length}; capsules whose end is not the body's place ${off.length}; the run's end ${r.end}`);
      expect(off).toEqual([]);
    }
  });
});
