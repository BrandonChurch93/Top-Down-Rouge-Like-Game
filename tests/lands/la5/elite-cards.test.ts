// LAND 5, the clause by clause read of the two named elites' cards against rides of the real loop: THE FROST
// GIANT JARL AND THE BLIZZARD CALLER PLAY THEIR CARDS AS THE PLAN WRITES THEM.
//
// The plan: game-plan/ENEMIES-elites.md, "9. Frost Giant Jarl (LA5 Named Elite 1)" (l.296; Glacial Cleave
// l.304, Frost-Wake Drag l.315) and "10. Blizzard Caller (LA5 Named Elite 2)" (l.326; Crystal Hail Fan l.336,
// Drift Summon l.347), with the shared lines of the file's head: l.19 (arrival; boss withdrawal), l.20 (body),
// l.21 (chest; summons), l.24 (the veteran trim from Level 6).
//
// The rides: two levels of the land, each ridden ONCE, whole, from its first step on every real module by
// the rider the land's tables were made by (./ride.ts): the level Named Elite 2 enters on (l.17, "Named Elite
// 2 enters on Level 2 slot 1"), where both stand in plain trim, and the level the data names for the veteran
// trim (`elite_veteran_from_level`). A watch reads the state and the events at the end of every step and
// writes nothing in the run. Every test below reads what the watch wrote down: one clause, one test.
//
// ONE STEER (the lead's lb253 (3), Dec 13, 2026, 12:27 PM MT): on the level of the veteran trim the ride's own
// steer takes the reins on the steps `retreatSteer` names, below, so that her retreat is shown wherever the
// props of the field lie; every other step of the two rides is the test rider's.
//
// A length of a card is held on the casts no hold stretched ("Freeze ... pauses the elite, all its clocks",
// l.20: a cast whose act's end moved while it ran, or whose body stood stunned, is left out of the lengths
// and in for the shapes), and each such test asks that the ride shows one such cast at least.
//
// NOT HELD HERE, for the rides show none of it: a hit of a card on the rider (the kept-alive rider of the
// tables was hit by none of the four cards: "Heavy once", "Hit once", "Graze once for the group" are read
// here as ONE GROUP of the marks, not as a hit taken); the push and root shares of l.20; the WarningBudget
// place (l.306, l.338); the cooldown's remainder over a withdrawal (l.19); the look of any mark (the lead's
// order: free of the look for now). The elites' builder's fixtures hold the cards by placed bodies
// (tests/sim/enemies/elites/).
//
// No number of the game is typed: the cards' numbers are the data's by name (src/sim/enemies/elites/reads.ts),
// the settings are the data's, the bodies are found by their shown name in the catalogue, the levels by the
// data. The numbers of this file are its own: places of a list, a slack of a float, counts of a ride's order.
//
// THE FIFTH JOIN (afdbda1a; its test commit aab567c1), three readings of the watch narrowed, no value of the
// game changed and no line of src: the veteran ride moved under this file and showed three things the watch
// read as the body's own (the elites' builder, Dec 10, 2026; lent by the lords' builder for the clauses).
// (1) `Step.pushed`: a step on which a weapon's push waited on the body is not a step of his own. The Jarl
//     2330 took the Greatsword's push on tick 35491 (0.167 L waiting from the tick before; his middle went
//     0.137 L away from the rider). The plan: game-plan/BALANCE-build.md l.103, "Named elite ... Push 0.25 x
//     while moving"; ENEMIES-elites.md l.20, "push scales by state (0.25x moving ...)". Such a step is held to
//     his stride and the push that waited, and the push to the table's share of the cap. The Caller's steps
//     are read the same way (Dec 11, 2026): at a view of 1.00 the veteran ride has five steps of hers a push
//     of 0.15 L waited on, 0.124 to 0.154 L long, and at 0.75 none.
// (2) The Caller's band: a step toward the rider in her band on which a body of her weight or more may have
//     parted her (`Step.pressed`) is the crowd's parting, not her walking in. The Caller 2301 stood in her band
//     on ticks 32193 to 32195 and was moved on ticks 32196 to 32220 by the elite Javelineer 2303 that walked
//     against her (their middles at the parting's own distance), straight away from it, 0.019 L a step at the most. The plan: BALANCE-feel.md l.248 (the parting and
//     its most of one step, `enemy_sep_push_L_s`). Such a step is held to the parting's most alone, for she
//     stands; her own steps in the band stay held to none toward him.
// (3) `Step.grace`: a stay may hold more than one grace. An elite left far behind comes back to the camera's
//     edge alive "with ... a fresh gold edge arrow and fresh `arrival_grace_s`" (ENEMIES-elites.md l.18;
//     src/sim/enemies/index.ts, the far return, sets Enemy.onScreenTick to -1, on main as on the join), so the
//     Caller 683 that came back from a withdrawal had two graces (12 and 19 steps seen) and the Caller 2301
//     five. The steps of EACH grace are held to the grace's ticks, not the stay's steps together.
//
// THE EIGHTH ROUND'S CUT (13e37adf; row O3320 of the keeper), one clause turned from a witness of its rides to
// what the plan says, no value of the game changed and no line of src (the elites' builder, Dec 12, 2026;
// lent by the lords' builder for the clause): "each splinter_L long" was red on the veteran ride, 1 failed of
// 56 ("expected 2.2689293121090044 to be close to 2.3"). A Cleave of the Jarl 2381 laid its five splinters
// at tick 35959 beside a wall, and two of them were laid shorter (2.2689 and 2.0583 L), each ending where
// its disk met the wall (the gap of the end's disk to it nought to a float); the other eleven splinters of
// the two rides are splinter_L long with no wall on their way. The plan: ENEMIES-elites.md l.20, "danger
// marks and projectiles clip strictly at solid boundary walls ..., never at field pillars"; the manager's
// BUILD-28, 2e, "a shot ends where its disk first meets a wall" (src/sim/enemies/elites/play.ts, `shaped`).
// The clause now: a splinter is splinter_L long, or it is shorter and its end's disk stands at a wall; no
// splinter has a wall before its end; one of the ride at least is whole (`Mark.wall`, `Mark.met`).
//
// THE RIDES LINE 2e4c1a5b (row O3541 of the keeper), one reading of the watch widened, no value of the game
// changed and no line of src (the elites' builder's words, Dec 13, 2026; found, measured and laid by the
// contract builder; lent by the lords' builder for the clause): "the Caller, her band" was red on LA5.2, 1
// failed of 56 ("expected 0.05000000000000091 to be less than or equal to 0.030001000000000003"). On tick
// 11456 the Caller 273, not held, with no card and no push waiting on her, went the parting's most of one
// step, moved by the held Rime Javelineer 506, a body lighter than she (the contract builder's probe of Dec
// 13, 2026). The enemies' builder's ec6494e1 (`separate`, src/sim/enemies/index.ts) holds the lead's ruling
// of Dec 10, 2026, 1:16 PM MT under BALANCE-build.md l.94 (LR80), the separation "moves no frozen body, the
// neighbour takes the whole parting under the same cap"; the lead's ct142 of Dec 13, 2026, 1:00 AM MT:
// "also where the held body is the lighter of the two". So a held body of ANY weight may part a body that
// is not held, and the watch counts it among the bodies that pressed him (`pressers`, `Step.pressed`). His
// own stride is held as before on the steps no body may have parted him on. The names of the two tests "in
// the crowd" and one label of "her band" still say "of his weight or more": they hold the held body too.
//
// ROW O3136 of the keeper, one clause narrowed, no value of the game changed and no line of src (the lords'
// builder, Dec 13, 2026; the reading is cause (B) of floor reader 5's 512a21f1 of Dec 11, 2026, a commit
// under no main, laid anew here on the lead's kp133 (4) of Dec 13, 2026, 8:38 AM MT, which rules the row
// kept as built): A SOLID AT HER BACK. Inside her retreat the hand steps the Caller straight away from the
// rider by Host.step (src/sim/enemies/elites/play.ts, keepBand, `walk`: "One step of his own gait along a
// unit bearing, under the solids' rule"; src/sim/enemies/index.ts, Host.way: "stopped where a push along it
// would be (...), with no slide"; src/sim/enemies/clip.ts: "pushed into it, it takes nothing"). So with a
// solid of the field straight behind her she takes no step. The plan (ENEMIES-elites.md l.331, "retreats at
// Slow if rider closes inside" her distance) names no solid. STATED by floor reader 5 of his head f5baa44d,
// the plain ride begun at another row of field_zoom_start_choices: thirty-one steps on end with the rider
// inside her retreat, a solid touching her straight behind, and no step taken. MEASURED Dec 13, 2026, on the
// lords' head over 6df9ccbd, the veteran ride: of 145 steps inside her retreat 25 had a solid at her back,
// on 24 of those she stood and on none she went toward him; the clause as it stood was red there ("steps
// inside the retreat that did not back off: expected 24 to be +0"). Such a step (`Step.walled`) may stand
// and is held to no way toward him; every other step inside her retreat backs off as before.
//
// ROW O3136 opened again by the lead's lb252 of Dec 13, 2026, 12:26 PM MT, (2)(a): A FAILING TEST, laid
// before its cure (the cure is the elites' builder's, in keepBand, for a round after the tenth). The plan
// names the solid after all: ENEMIES-behaviours.md l.25, "Every ground foe picks a goal as its card says,
// walks straight if clear, and otherwise keeps the nearer free side of a solid object until the goal
// opens." So here the game gives way and not the watch: on a step with a solid at her back (`Step.walled`)
// and a side of hers free (`Step.side`) she is not to stand; she makes way to a free side. Where no side
// is free she may stand (the lead's pick, lb252 (2)(a)). RED on the game as it is: by Host.step she stands.
//
// THE MADE RETREAT TO A SOLID (row O3136; the lead's ld227 and his ld232 (1) of Dec 13, 2026, 3:05 PM MT:
// "where the steered ride no longer brings that step about, the test brings it about by its own making").
// MEASURED Dec 13, 2026, 3:03 PM MT, with this test over the contract builder's head 401e7a78: the steered
// ride of the veteran level holds no step of hers inside the retreat with a solid at her back and a side
// free, so the clause held nothing there. So BESIDE the two whole rides the level of the veteran trim is
// ridden once more, from its first step to the step the steer of `wallSteer`, below, lets go: it rides to
// where her backing off takes her into a solid of the field. The clauses of a solid at her back read the
// steps of that ride with those of the steered one; every other test of the file reads the two whole rides
// as before.
import { beforeAll, describe, expect, it } from 'vitest';
import { sharedStatus } from '../../../src/sim/contract/index';
import type { DamageClass, Enemy, HazardShape, LevelId, SimEvent, Solid, State, Vec } from '../../../src/sim/contract/index';
import { firstHit, solidGap, solidsOf, stopsShot } from '../../../src/sim/contract/index';
import { eliteBand, eliteClass, eliteNumber, eliteTrimOf } from '../../../src/sim/enemies/elites/reads';
import { planNumber } from '../../../src/sim/enemies/index';
import { ticksOf } from '../../../src/sim/index';
import { RIDE_LIMIT_MS, closeOn, landData, rideLevel } from './ride';
import type { Steer } from './ride';

const LAND = 5;
const JARL = 'Frost Giant Jarl';
const CALLER = 'Blizzard Caller';
const CHILD = 'Frost Draugr';
const CLEAVE = `Glacial Cleave, ${JARL}`;
const DRAG = `Frost-Wake Drag, ${JARL}`;
const FAN = `Crystal Hail Fan, ${CALLER}`;
const SUMMON = `Drift Summon, ${CALLER}`;

/** A slack of a float, in L and in radians: no number of the game. */
const SLACK = 1e-6;

/** The id of the catalogue's row that shows this name. */
function idOf(shown: string): string {
  for (const group of Object.values(landData.tables.catalogue)) {
    for (const [id, row] of Object.entries(group.items)) if (row['Shown name']?.raw === shown) return id;
  }
  throw new Error(`The catalogue shows no ${shown}`);
}

const BODY: Record<string, string> = { [idOf(JARL)]: JARL, [idOf(CALLER)]: CALLER };
const CHILD_ID = idOf(CHILD);
const land = landData.tables.levels.find((l) => l.number === LAND)!;
/** The level Named Elite 2 enters on: the land's second (l.17). */
const PLAIN = `LA${LAND}.${land.levels[1]!.level}` as LevelId;
/** The first level of the veteran trim (l.24), by the data's name for it. */
const VETERAN = `LA${LAND}.${landData.number('elite_veteran_from_level')}` as LevelId;

const n = (card: string, key: string): number => eliteNumber(card, key);
const dist = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);
const radians = (deg: number): number => (deg * Math.PI) / 180;
/** The angle from one bearing to another, in (-pi, pi]. */
function turnOf(from: Vec, to: Vec): number {
  let a = Math.atan2(to.y, to.x) - Math.atan2(from.y, from.x);
  while (a > Math.PI) a -= 2 * Math.PI;
  while (a <= -Math.PI) a += 2 * Math.PI;
  return a;
}
const sorted = (list: number[]): number[] => [...list].sort((a, b) => a - b);

// ---------------------------------------------------------------------------------------------------
// What the watch writes down

interface Phase { state: string; since: number; until: number; held: boolean }
/**
 * A mark as it was laid. Of a line (a capsule), read against the solids that stop a shot as they stood at the
 * end of the step it was laid on (ENEMIES-elites.md l.20, "danger marks and projectiles clip strictly at
 * solid boundary walls"): `wall`, the gap in L between the disk at the line's end and the nearest of them
 * (Infinity where the floor has none; nought where the disk stands at a wall's face); `met`, how far along
 * the line as laid its disk first meets one of them, null where it meets none. Of every other shape: Infinity
 * and null.
 */
interface Mark { id: number; at: number; cls: DamageClass; liveAt: number; endAt: number; group: number | null; effect: string | null; shape: HazardShape; wall: number; met: number | null }
/** A body born of a cast. `hpClass` null: it fell within the step of its birth, and was read from the step's events alone. */
interface Child { id: number; at: number; body: string; hpClass: string | null; pos: Vec; touchAt: number | null }
interface Cast { card: string; at: number; pos: Vec; rider: Vec; dir: Vec; phases: Phase[]; marks: Mark[]; born: Child[]; beat: boolean; open: boolean }
/**
 * One step of a body between its cards: where the rider stood, and how the body moved. `pressed`: at the
 * step's end a body of the crowd no lighter than he, or a held body of any weight, stood so near him that the
 * crowd's parting may have moved him on this step (see `pressers`). `crowded`: at the step's end a body of the crowd of ANY weight
 * stood so near him that the pack may have left him no room for his stride (see `crowders`). `resuming`: a body that came back, on a step before the fresh
 * grace of its return is over (ENEMIES-elites.md l.18, "re-enters ... with ... fresh `arrival_grace_s`"; the
 * grace counts from the first tick it is on screen again). `edged`: at the step's end a solid of the floor
 * stood within the pursuit's feelers of his body (see `edged`), so the step may be a walk along its edge.
 * `walled`: as the step began a solid of the field stood in the body's straight way FROM the rider within a
 * Slow stride, and the body was not leaving it (see `stops`; this file's head, row O3136).
 * `side`: on a walled step with a side of hers free, the most way the step made to a free side, in L (her
 * two sides: square to the line from the rider through her, to her left and to her right; free: no solid
 * of the field stops a Slow stride to it, see `stops`); null on a step that is not walled, and on a walled
 * step with no side free (this file's head, row O3136, lb252).
 * `grace`: the tick the body's grace counts from on this step (Enemy.onScreenTick): a body left far behind
 * comes back to the edge with a fresh one (l.18), so the steps of one grace are the steps of one such tick.
 * `pushed`: the length in L of the push that waited on the body as the step began (the contract's
 * SharedStatus.push, "The body's owner applies it whole, in one tick, at the top of its next move"), nought
 * where none waited.
 */
interface Step { before: number; after: number; toward: number; least: number; moved: number; seen: boolean; slow: number; pressed: boolean; crowded: boolean; resuming: boolean; edged: boolean; walled: boolean; side: number | null; grace: number; pushed: number }
/** One stay of an elite on the field: from its arrival or its return to its death, its withdrawal or the ride's end. */
interface Stay {
  id: number; name: string; from: number; returned: boolean; veteran: boolean; arrived: boolean;
  hpClass: string; contactClass: string; radius: number; targetable: boolean;
  touchAt: number | null; casts: Cast[]; steps: Step[]; adds: number;
  killed: { at: number; chest: boolean; gems: number[]; pouches: number[] } | null;
  withdrawn: { at: number; hp: number; warned: boolean; marks: number; chest: boolean } | null;
  hpAtReturn: number | null;
}
interface Seen { stays: Stay[]; came: { at: number; id: number; slot: number }[]; left: { at: number; id: number; body: string }[]; back: { at: number; id: number; body: string; fight: boolean }[] }

/**
 * The place in the arrivals of a body that came back: the place it took when it first arrived. A body
 * withdrawn a second time left as the body that came back, which is in `back` and not in `came`: its place
 * is read through that return (the veteran ride of the rider and field's builder's f3fb1df8 under this
 * head: the Caller withdrawn at both warnings, the second time beside two others).
 */
function arrivalSlot(seen: Pick<Seen, 'came' | 'left' | 'back'>, b: Seen['back'][number]): number {
  const left = seen.left.filter((l) => l.body === b.body && l.at < b.at).at(-1)!;
  const first = seen.came.find((c) => c.id === left.id);
  if (first) return first.slot;
  return arrivalSlot(seen, seen.back.find((r) => r.id === left.id)!);
}

/**
 * THE STEER OF HER RETREAT (the lead's lb253 (3) and (6), Dec 13, 2026, 12:27 PM MT; the keeper's row O3574).
 * The veteran ride showed her retreat only where the test rider's own road took him inside her distance, and
 * a cure of the field that lays the breakables elsewhere took that road from it (the rider and field
 * builder's measure of 12:04 PM MT: no step of hers inside the retreat on the whole ride). So the ride brings
 * it about itself: on a step she could take as her own (on the floor in view, between her cards, not stunned,
 * the grace of her arrival and of a coming back over) the steer takes the reins and closes on her (./ride.ts,
 * `closeOn`): at her until he stands halfway between her retreat's edge and a touch, still until she has
 * backed out of it, at her again. It reads where she stands and no place of the floor, so it holds wherever
 * the game walks her. PICKS of this steer, no number of the game: it lets go for good once it has seen him
 * inside her retreat on a second's steps, or has held the reins on ten seconds' steps; every other step of
 * the ride is the test rider's.
 */
function retreatSteer(): Steer {
  const band = eliteBand(CALLER)!;
  const stride = (landData.number('speed_slow') * landData.number('knight_ride_speed_L_s')) / landData.stepHz;
  const grace = ticksOf(landData.number('arrival_grace_s'));
  const enough = landData.stepHz;
  const most = 10 * landData.stepHz;
  const first = new Map<number, number>();
  let inside = 0;
  let held = 0;
  return closeOn((state) => {
    const tick = state.clock.tick;
    const view = state.view;
    let her: Enemy | null = null;
    for (const e of state.enemies) {
      if (e.form !== 'namedElite' || e.gone || BODY[e.body] !== CALLER) continue;
      if (!first.has(e.id)) first.set(e.id, tick);
      if (her || (e.act && e.act.state !== 'move') || e.stunUntil > tick || tick < Math.max(first.get(e.id)!, e.onScreenTick) + grace) continue;
      if (Math.abs(e.pos.x - view.x) <= view.w / 2 && Math.abs(e.pos.y - view.y) <= view.h / 2) her = e;
    }
    if (her === null || inside >= enough || held >= most) return null;
    held += 1;
    if (dist(her.pos, state.rider.pos) < band.retreat - stride) inside += 1;
    return her;
  }, (body) => (band.retreat + body.radius + landData.number('rider_body_radius_L')) / 2, band.retreat - stride);
}

/**
 * THE STEER OF THE MADE RETREAT TO A SOLID (row O3136; this file's head; the lead's ld232 (1)). An input as
 * a player gives one (./ride.ts, `closeOn`): no body is placed, no clock is set, no health is written. On a
 * step she is on the floor in view, the grace of her arrival and of a coming back over, it rides to the spot
 * from which her backing off (straight away from him: src/sim/enemies/elites/play.ts, keepBand) goes INTO
 * the solid of the field that stood nearest her when it first took the reins: the spot on the line from the
 * nearest place of that solid's spine through her, as far beyond her as `retreatSteer` stands off her
 * (halfway between her retreat's edge and a touch). He stands there, and rides to it anew as she walks.
 * PICKS of this steer (the lead's ld232 (1): "how, is your pick with floor reader 9"; the plan names no
 * such ride), no number of the game: it keeps the one solid for as long as that solid stands and
 * she is the same body; it stands within one stride of his of the spot and rides anew two strides off it;
 * it lets go for good, and the ride ends there (`over`), once on a second's steps of her own (no card, no
 * stun, no push waiting) he stood inside her retreat and a solid stood straight at her back within a Slow
 * stride (the watch's own measure of `Step.walled`, by his place as the step begins), or once it has held
 * the reins on a minute's steps. To undo: take the made ride out of the veteran describe; the clauses of a
 * solid at her back then read the steered ride alone, as before the lead's ld232.
 */
function wallSteer(): { steer: Steer; over: () => boolean } {
  const band = eliteBand(CALLER)!;
  const slow = (landData.number('speed_slow') * landData.number('knight_ride_speed_L_s')) / landData.stepHz;
  const room = landData.number('knight_ride_speed_L_s') / landData.stepHz;
  const grace = ticksOf(landData.number('arrival_grace_s'));
  const enough = landData.stepHz;
  const most = 60 * landData.stepHz;
  const first = new Map<number, number>();
  let kept: { her: number; solid: number } | null = null;
  let shown = 0;
  let held = 0;
  const over = (): boolean => shown >= enough || held >= most;
  /** From a place to the nearest place of a solid's spine (a circle's is its centre). */
  const toSpine = (shape: Solid['shape'], p: Vec): Vec => {
    if (shape.kind === 'circle') return { x: shape.x - p.x, y: shape.y - p.y };
    const long = shape.hx * shape.hx + shape.hy * shape.hy;
    const along = long > 0 ? Math.max(-1, Math.min(1, ((p.x - shape.x) * shape.hx + (p.y - shape.y) * shape.hy) / long)) : 0;
    return { x: shape.x + along * shape.hx - p.x, y: shape.y + along * shape.hy - p.y };
  };
  const steer = closeOn((state) => {
    const tick = state.clock.tick;
    const view = state.view;
    let found: Enemy | null = null;
    for (const e of state.enemies) {
      if (e.form !== 'namedElite' || e.gone || BODY[e.body] !== CALLER) continue;
      if (!first.has(e.id)) first.set(e.id, tick);
      if (found || tick < Math.max(first.get(e.id)!, e.onScreenTick) + grace) continue;
      if (Math.abs(e.pos.x - view.x) <= view.w / 2 && Math.abs(e.pos.y - view.y) <= view.h / 2) found = e;
    }
    if (found === null || over()) return null;
    const her: Enemy = found;
    const solids = solidsOf(state);
    const gap = (s: Solid): number => solidGap(s.shape, her.pos.x, her.pos.y, her.radius);
    const last = kept !== null && kept.her === her.id ? kept.solid : null;
    let solid: Solid | undefined = last === null ? undefined : solids.find((s) => s.id === last);
    if (!solid) {
      for (const s of solids) if (!solid || gap(s) < gap(solid)) solid = s;
      if (!solid) return null;
      kept = { her: her.id, solid: solid.id };
    }
    const way = toSpine(solid.shape, her.pos);
    const far = Math.hypot(way.x, way.y);
    if (!(far > 0)) return null;
    held += 1;
    // A step of her own with him inside her retreat and a solid straight at her back, as the watch reads it.
    const apart = dist(her.pos, state.rider.pos);
    if (!(her.act && her.act.state !== 'move') && her.stunUntil <= tick && !sharedStatus(her).push && apart > 0 && apart < band.retreat - slow) {
      const ux = (her.pos.x - state.rider.pos.x) / apart;
      const uy = (her.pos.y - state.rider.pos.y) / apart;
      const backed = solids.some((s) => {
        const hit = firstHit([s], her.pos.x, her.pos.y, her.pos.x + ux * slow, her.pos.y + uy * slow, her.radius);
        return hit !== null && (hit.t > 0 || !(hit.nx * ux + hit.ny * uy > 0));
      });
      if (backed) shown += 1;
    }
    const off = (band.retreat + her.radius + landData.number('rider_body_radius_L')) / 2;
    return { pos: { x: her.pos.x - (way.x / far) * off, y: her.pos.y - (way.y / far) * off }, radius: 0 };
  }, () => room, room + room);
  return { steer, over };
}

/**
 * `until`: asked at the end of every step; true ends the ride there (./ride.ts, Watch). None when not given,
 * and the level is ridden whole.
 */
function ride(level: LevelId, steer?: Steer, until?: () => boolean): Seen {
  const stays = new Map<number, Stay>();
  const seen: Seen = { stays: [], came: [], left: [], back: [] };
  const marks = new Set<number>();
  const children = new Map<number, Child>();
  const was = new Map<number, { pos: Vec; acting: boolean; seen: boolean; tick: number; pushed: number }>();
  let gems = new Set<number>();
  let coins = new Set<number>();
  let rider: Vec | null = null;
  const grace = ticksOf(landData.number('arrival_grace_s'));
  // THE CROWD'S PARTING (game-plan/BALANCE-feel.md l.248: "soft repulsion keeps enemy centres at least
  // `enemy_sep_factor` times `(body_rA + body_rB)` apart, capped at `enemy_sep_push_L_s`"; ENEMIES-behaviours.md
  // l.26, "Heavy weight pushes light weight, never the other way around", and the regulars' three circles one
  // weight, src/sim/enemies/pack.ts). A body that parted him on a step stood nearer than the parting's distance
  // before it and each of the two was moved by no more than the cap, so at the step's end it stands within that
  // distance and twice the cap: every body that pressed him is among these, and a body beyond pressed him not.
  // A HELD BODY PARTS HIM WHATEVER ITS WEIGHT (row O3541; src/sim/enemies/index.ts, `separate`: "none for a
  // held body, whatever its weight, and all of it for its neighbour that is not held"). The hold is read as
  // `separate` reads it, Enemy.stunUntil past the tick, here at the step's end; a step of his own is a step
  // on which he is not held (the watch below, `e.stunUntil <= tick`), so of the two he is the one moved.
  // PICK (ENEMIES-behaviours.md l.26, "Heavy weight pushes light weight, never the other way around", and
  // BALANCE-build.md l.94, LR80, "its body and all its clocks stop", do not say who yields where the held
  // body is the lighter; the lead's ruling of Dec 10, 2026, his ct65 (a), and his ct142 of Dec 13, 2026,
  // 1:00 AM MT, "also where the held body is the lighter of the two"): a held body of any weight is counted
  // among the bodies that may have parted him. To undo: take the clause `|| o.stunUntil > state.clock.tick`
  // out of `pressers` again.
  const sep = landData.number('enemy_sep_factor');
  const push = landData.number('enemy_sep_push_L_s') / landData.stepHz;
  const light = Math.max(landData.number('enemy_fodder_body_radius_L'), landData.number('enemy_light_body_radius_L'), landData.number('enemy_medium_body_radius_L'));
  const weight = (radius: number): number => Math.max(radius, light);
  const pressers = (state: State, e: Enemy): Enemy[] => state.enemies.filter((o) => o !== e && !o.gone && (weight(o.radius) >= weight(e.radius) || o.stunUntil > state.clock.tick)
    && dist(o.pos, e.pos) < (o.radius + e.radius) * sep + push + push + SLACK);

  // THE PACK (src/sim/enemies/pack.ts, on BALANCE-feel.md l.248 and the lead's ruling quoted at its head: "a
  // follower with no room ahead stops"; "Every body of the crowd counts, whatever it is doing"). A stride is
  // not taken where its end comes under the parting's distance of another body. So a body that left him no
  // room stands, at the step's end, within that distance, the stride he did not take, the way the other went
  // on the step (PICK: no more than a stride at the knight's ride speed and the parting's cap) and the cap
  // that may have moved him: every body that stopped him is among these.
  const room = landData.number('knight_ride_speed_L_s') / landData.stepHz;
  const crowders = (state: State, e: Enemy): Enemy[] => state.enemies.filter((o) => o !== e && !o.gone
    && dist(o.pos, e.pos) < (o.radius + e.radius) * sep + room + room + push + push + SLACK);

  // A body in pursuit that met a solid walks along its edge, and comes no nearer to it, until the goal opens
  // (ENEMIES-behaviours.md l.25; src/sim/enemies/index.ts, `wayRound`): it met it by a feeler, so it stands
  // within a feeler's length of it for as long as it keeps that turn.
  const edged = (state: State, e: Enemy): boolean => solidsOf(state).some((s) => solidGap(s.shape, e.pos.x, e.pos.y, e.radius) <= planNumber('feeler_ahead_L'));

  // A SOLID AT HER BACK (row O3136; this file's head). The solids' rule of a step (src/sim/enemies/clip.ts, as
  // Host.way reads it): a solid met on the line stops the body, but not one it touches and leaves (met at
  // the line's start, its face turned along the step).
  // PICK (the lead's kp133 (4) rules the row kept as built and names no measure of a solid at her back;
  // ENEMIES-elites.md l.331 names no solid): a solid of the field met within one Slow stride on the straight
  // line from the rider through her, by his place before the step or after it. To undo: write `walled: false`
  // on the step below; the clauses of her retreat then ask every step of it to back off, as before.
  const slow = (landData.number('speed_slow') * landData.number('knight_ride_speed_L_s')) / landData.stepHz;
  const stops = (state: State, e: Enemy, from: Vec, ux: number, uy: number): boolean => solidsOf(state).some((s) => {
    const hit = firstHit([s], from.x, from.y, from.x + ux * slow, from.y + uy * slow, e.radius);
    return hit !== null && (hit.t > 0 || !(hit.nx * ux + hit.ny * uy > 0));
  });

  const stayOf = (state: State, e: Enemy, events: readonly SimEvent[]): Stay => {
    let stay = stays.get(e.id);
    if (!stay) {
      const came = events.find((v) => v.type === 'eliteArrived' && v.id === e.id);
      const back = events.find((v) => v.type === 'eliteReturned' && v.id === e.id);
      stay = {
        id: e.id, name: BODY[e.body]!, from: state.clock.tick, returned: back !== undefined, arrived: came !== undefined,
        veteran: came !== undefined && came.type === 'eliteArrived' && came.veteran === true,
        hpClass: e.hpClass, contactClass: e.contactClass, radius: e.radius, targetable: e.targetable,
        touchAt: null, casts: [], steps: [], adds: 0, killed: null, withdrawn: null,
        hpAtReturn: back !== undefined && back.type === 'eliteReturned' ? back.hp : null,
      };
      stays.set(e.id, stay);
      seen.stays.push(stay);
    }
    return stay;
  };

  rideLevel(level, (state, events) => {
    const tick = state.clock.tick;
    const view = state.view;
    const inView = (p: Vec): boolean => Math.abs(p.x - view.x) <= view.w / 2 && Math.abs(p.y - view.y) <= view.h / 2;
    for (const e of state.enemies) {
      if (e.form !== 'namedElite' || e.gone || BODY[e.body] === undefined) continue;
      const stay = stayOf(state, e, events);
      if (e.contact && stay.touchAt === null) stay.touchAt = tick;
      const act = e.act && e.act.state !== 'move' ? e.act : null;
      let cast = stay.casts.at(-1);
      if (act) {
        if (!cast || !cast.open || cast.card !== act.card) {
          cast = { card: act.card, at: tick, pos: { ...e.pos }, rider: { ...state.rider.pos }, dir: { ...act.dir }, phases: [], marks: [], born: [], beat: false, open: true };
          stay.casts.push(cast);
        }
        const last = cast.phases.at(-1);
        if (!last || last.state !== act.state || last.since !== act.since) cast.phases.push({ state: act.state, since: act.since, until: act.until, held: e.stunUntil > tick });
        else {
          if (last.until !== act.until || e.stunUntil > tick) last.held = true;
          last.until = act.until;
        }
      } else if (cast) cast.open = false;
      // A step between his cards: a tick of the world (a step under a chest or a hand is none: Clock.tick), no
      // card at its start, none at its end, the arrival's grace over, no stun.
      const before = was.get(e.id);
      if (before && rider && tick === before.tick + 1 && !before.acting && !act && tick > stay.from + grace && e.stunUntil <= tick) {
        const away = dist(before.pos, rider);
        const to = away > 0 ? { x: (rider.x - before.pos.x) / away, y: (rider.y - before.pos.y) / away } : { x: 0, y: 0 };
        const step = { x: e.pos.x - before.pos.x, y: e.pos.y - before.pos.y };
        // Straight from the rider, by his place before the step or after it.
        const ways = [rider, state.rider.pos].flatMap((r) => {
          const far = dist(before.pos, r);
          return far > 0 ? [{ x: (before.pos.x - r.x) / far, y: (before.pos.y - r.y) / far }] : [];
        });
        const walled = ways.some((u) => stops(state, e, before.pos, u.x, u.y));
        // A FREE SIDE OF HERS (row O3136, lb252 (2)(a); this file's head).
        // PICK (ENEMIES-behaviours.md l.25 names "the nearer free side of a solid object" and no measure of
        // a free side): her two sides are square to the line from the rider through her, to her left and to
        // her right, by his place before the step or after it; a side is free where no solid of the field
        // stops a Slow stride to it (`stops`, as for her back). To undo: write `side: null` on the step
        // below; a walled step may then stand whatever stands beside her, as before lb252.
        const sides = ways.flatMap((u) => [{ x: 0 - u.y, y: u.x }, { x: u.y, y: 0 - u.x }]).filter((d) => !stops(state, e, before.pos, d.x, d.y));
        const side = walled && sides.length > 0 ? Math.max(...sides.map((d) => step.x * d.x + step.y * d.y)) : null;
        // Her way toward him by his place before the step and by his place after it, the lesser of the two
        // (`Step.least`): a stride all along a side is square to the line from ONE of his two places and
        // reads a hair toward him by the other, as far as he turned round her on that tick.
        const least = ways.length > 0 ? Math.min(...ways.map((u) => 0 - (step.x * u.x + step.y * u.y))) : 0;
        stay.steps.push({ before: away, after: dist(before.pos, state.rider.pos), toward: step.x * to.x + step.y * to.y, least, moved: Math.hypot(step.x, step.y), seen: before.seen, slow: e.slowMult, pressed: pressers(state, e).length > 0, crowded: crowders(state, e).length > 0, resuming: stay.returned && (e.onScreenTick < 0 || tick < e.onScreenTick + grace), edged: edged(state, e), walled, side, grace: e.onScreenTick, pushed: before.pushed });
      }
      const waits = sharedStatus(e).push;
      was.set(e.id, { pos: { ...e.pos }, acting: act !== null, seen: inView(e.pos), tick, pushed: waits ? Math.hypot(waits.x, waits.y) : 0 });
      stay.adds = Math.max(stay.adds, state.enemies.filter((c) => !c.gone && c.parent === e.id).length);
    }
    for (const h of state.hazards) {
      if (marks.has(h.id)) continue;
      const stay = stays.get(h.ownerId);
      if (!stay) continue;
      marks.add(h.id);
      const cast = stay.casts.filter((c) => c.card === `${h.attack}, ${stay.name}`).at(-1);
      let wall = Infinity;
      let met: number | null = null;
      if (h.shape.kind === 'capsule') {
        const line = h.shape;
        const walls = solidsOf(state).filter(stopsShot);
        for (const w of walls) wall = Math.min(wall, solidGap(w.shape, line.x1, line.y1, line.r));
        const hit = firstHit(walls, line.x0, line.y0, line.x1, line.y1, line.r);
        if (hit) met = hit.t * lengthOfLine(line);
      }
      cast?.marks.push({ id: h.id, at: tick, cls: h.class, liveAt: h.liveAt, endAt: h.endAt, group: h.group ?? null, effect: h.effect ?? null, shape: structuredClone(h.shape), wall, met });
    }
    for (const c of state.enemies) {
      if (c.parent === undefined) continue;
      const stay = stays.get(c.parent);
      if (!stay) continue;
      let child = children.get(c.id);
      if (!child) {
        child = { id: c.id, at: tick, body: c.body, hpClass: c.hpClass, pos: { ...c.pos }, touchAt: null };
        children.set(c.id, child);
        stay.casts.at(-1)?.born.push(child);
      }
      if (!c.gone && c.contact && child.touchAt === null) child.touchAt = tick;
    }
    // A child that fell within the step of its birth stands in no list at the step's end, and a fall under
    // another body's blast is told by no kill (src/sim/enemies/index.ts, Host.hurt: "no kill is told"; seen
    // on the veteran ride: two of three newborn under the Dead Fuse of a Shatter Wisp the rider killed beside
    // them). It is read from the step's events: a birth of the child's body in a circle of a Summon whose
    // Strike begins on this tick.
    for (const v of events) {
      if (v.type !== 'enemySpawned' || v.body !== CHILD_ID || children.has(v.id)) continue;
      for (const stay of stays.values()) {
        const cast = stay.casts.at(-1);
        if (!cast || !cast.open || cast.card !== SUMMON || cast.phases.at(-1)?.state !== 'strike' || cast.phases.at(-1)?.since !== tick) continue;
        if (!cast.marks.some((m) => m.shape.kind === 'circle' && dist(m.shape, v.pos) <= m.shape.r)) continue;
        const child = { id: v.id, at: tick, body: v.body, hpClass: null, pos: { ...v.pos }, touchAt: null };
        children.set(v.id, child);
        cast.born.push(child);
      }
    }
    for (const v of events) {
      if (v.type === 'eliteArrived') seen.came.push({ at: tick, id: v.id, slot: v.slot });
      else if (v.type === 'eliteWithdrawn') {
        seen.left.push({ at: tick, id: v.id, body: v.body });
        const stay = stays.get(v.id);
        if (stay) {
          stay.withdrawn = {
            at: tick, hp: v.hp, warned: events.some((w) => w.type === 'bossWarning'),
            marks: state.hazards.filter((h) => h.ownerId === v.id && h.phase !== 'spent').length,
            chest: events.some((w) => w.type === 'chestDropped' && w.source === 'elite'),
          };
        }
      } else if (v.type === 'eliteReturned') seen.back.push({ at: tick, id: v.id, body: v.body, fight: state.boss !== null });
      else if (v.type === 'enemyBeat' && v.beat === 'summon') {
        const cast = stays.get(v.id)?.casts.at(-1);
        if (cast) cast.beat = true;
      } else if (v.type === 'enemyKilled') {
        const stay = stays.get(v.id);
        if (stay) {
          stay.killed = {
            at: tick, chest: events.some((w) => w.type === 'chestDropped' && w.source === 'elite'),
            gems: state.field.gems.filter((g) => !gems.has(g.id)).map((g) => g.xp),
            pouches: state.field.coins.filter((c) => !coins.has(c.id)).map((c) => c.gold),
          };
        }
      }
    }
    gems = new Set(state.field.gems.map((g) => g.id));
    coins = new Set(state.field.coins.map((c) => c.id));
    rider = { ...state.rider.pos };
    return until !== undefined && until();
  }, undefined, steer);
  return seen;
}

// ---------------------------------------------------------------------------------------------------
// The readings of what was written down

const staysOf = (seen: Seen, name: string): Stay[] => seen.stays.filter((s) => s.name === name);
const castsOf = (seen: Seen, card: string): Cast[] => seen.stays.flatMap((s) => s.casts.filter((c) => c.card === card));
const phase = (c: Cast, state: string, nth = 0): Phase | undefined => c.phases.filter((p) => p.state === state)[nth];
/** True for a cast that ran from its tell to the end of its Recovery with no hold on any of it. */
const clean = (c: Cast): boolean => !c.open && c.phases.length > 0 && c.phases[0]!.state === 'tell' && c.phases.at(-1)!.state === 'recover' && c.phases.every((p) => !p.held);
const lengthOf = (p: Phase): number => p.until - p.since;
/** The lengths of a phase over the clean casts of a card, each once. */
const lengths = (casts: Cast[], state: string): number[] => [...new Set(casts.filter(clean).map((c) => lengthOf(phase(c, state)!)))];
/** The ticks from the end of a card's Recovery to its next tell by the same body, the least over a ride. */
function leastRest(seen: Seen, card: string): number | null {
  let least: number | null = null;
  for (const stay of seen.stays) {
    const casts = stay.casts.filter((c) => c.card === card);
    for (let i = 1; i < casts.length; i++) {
      const done = casts[i - 1]!.phases.at(-1)!;
      if (done.state !== 'recover') continue;
      const rest = casts[i]!.at - done.until;
      least = least === null ? rest : Math.min(least, rest);
    }
  }
  return least;
}
/** The spot a card names ahead of the body it locked on. */
const ahead = (c: Cast, by: number): Vec => ({ x: c.pos.x + c.dir.x * by, y: c.pos.y + c.dir.y * by });
type Capsule = Extract<HazardShape, { kind: 'capsule' }>;
const lines = (list: Mark[]): (Mark & { shape: Capsule })[] => list.filter((m): m is Mark & { shape: Capsule } => m.shape.kind === 'capsule');
const lengthOfLine = (s: Capsule): number => Math.hypot(s.x1 - s.x0, s.y1 - s.y0);
/** The bearings of a cast's lines from the cast's own, in degrees, rounded to a thousandth, in order (the + 0: a minus zero is a zero). */
const bearings = (c: Cast, list: (Mark & { shape: Capsule })[]): number[] => sorted(list.map((m) => Math.round((turnOf(c.dir, { x: m.shape.x1 - m.shape.x0, y: m.shape.y1 - m.shape.y0 }) * 180000) / Math.PI) / 1000 + 0));
const groupsOf = (list: Mark[]): (number | null)[] => [...new Set(list.map((m) => m.group))];

/** What every stay of a named elite of the land holds, plain or veteran (l.19, l.20). */
function body(seen: () => Seen, name: string, veteran: boolean): void {
  it(`${name}: he arrives by the elites' clock as an elite body: Elite health, Hit contact, the elite's radius, to be hit at once (l.19, l.20)`, () => {
    const first = staysOf(seen(), name).filter((s) => !s.returned);
    expect(first.length).toBeGreaterThan(0);
    for (const s of first) {
      expect(s.arrived, 'eliteArrived on the step he is first seen').toBe(true);
      expect(s.veteran, 'the veteran word of his arrival').toBe(veteran);
      expect([s.hpClass, s.contactClass, s.radius, s.targetable]).toEqual(['Elite', 'Hit', landData.number('enemy_elite_body_radius_L'), true]);
    }
  });

  it(`${name}: over arrival_grace_s from his arrival and from his return he deals no contact and starts no card (l.19)`, () => {
    const grace = ticksOf(landData.number('arrival_grace_s'));
    for (const s of staysOf(seen(), name)) {
      if (s.touchAt !== null) expect(s.touchAt - s.from).toBeGreaterThanOrEqual(grace);
      if (s.casts.length > 0) expect(s.casts[0]!.at - s.from).toBeGreaterThanOrEqual(grace);
    }
  });
}

/**
 * The steps of a named elite between his cards on which a weapon's push waited (`Step.pushed`; this file's
 * head, the fifth join, (1)): the plan gives him a share of a push (BALANCE-build.md l.103, "0.25 x while
 * moving"; ENEMIES-elites.md l.20). Such a step is no longer than his stride and the push that waited (and
 * the crowd's parting of one step where a body of his weight or more stood by him, BALANCE-feel.md l.248),
 * and no push that waited on him is longer than that share of the most a player may ask of one body in one
 * tick (`control_push_cap_L`, BALANCE-build.md l.112).
 */
function pushedHold(seenSteps: readonly Step[], stride: number): void {
  const share = planNumber('named_elite_push_share_moving') * landData.number('control_push_cap_L');
  const most = landData.number('enemy_sep_push_L_s') / landData.stepHz;
  for (const s of seenSteps.filter((t) => t.pushed > 0)) {
    expect(s.moved, 'a step a push waited on').toBeLessThanOrEqual(stride + s.pushed + (s.pressed ? most : 0) + SLACK);
    expect(s.pushed, 'the push that waited on a named elite between his cards').toBeLessThanOrEqual(share + SLACK);
  }
}

/** The Jarl's two cards but the splinters' count and tell, which the trim changes (l.304 to l.324). */
function jarl(seen: () => Seen): void {
  it('Glacial Cleave, When: the rider is within the card\'s range (l.306)', () => {
    const casts = castsOf(seen(), CLEAVE);
    expect(casts.length).toBeGreaterThan(0);
    for (const c of casts) expect(dist(c.pos, c.rider)).toBeLessThanOrEqual(n(CLEAVE, 'range_L') + SLACK);
  });

  it('Glacial Cleave, Tell: a core disk at the strike spot ahead of his boots and the ring out to the reach about it, Heavy, one group: one Heavy hit across core and wave (l.307, l.309)', () => {
    for (const c of castsOf(seen(), CLEAVE)) {
      const wave = c.marks.filter((m) => m.at === c.at);
      const spot = ahead(c, n(CLEAVE, 'ahead_L'));
      expect(wave.map((m) => m.shape.kind).sort()).toEqual(['circle', 'ring']);
      for (const m of wave) {
        expect(m.cls).toBe(eliteClass(CLEAVE));
        expect(dist(m.shape as unknown as Vec, spot)).toBeLessThanOrEqual(SLACK);
      }
      const core = wave.find((m) => m.shape.kind === 'circle')!.shape as Extract<HazardShape, { kind: 'circle' }>;
      const ring = wave.find((m) => m.shape.kind === 'ring')!.shape as Extract<HazardShape, { kind: 'ring' }>;
      expect([core.r, ring.rInner, ring.rOuter]).toEqual([n(CLEAVE, 'core_L'), n(CLEAVE, 'core_L'), n(CLEAVE, 'reach_L')]);
      expect(groupsOf(wave)).toHaveLength(1);
      expect(groupsOf(wave)[0]).not.toBeNull();
    }
  });

  it('Glacial Cleave, Tell and Strike: the core lands at the tell\'s end, the ring is live from wave_s after it for grow_s, and the Strike is strike_s long (l.307, l.309)', () => {
    const casts = castsOf(seen(), CLEAVE).filter(clean);
    expect(casts.length).toBeGreaterThan(0);
    for (const c of casts) {
      const core = c.marks.find((m) => m.at === c.at && m.shape.kind === 'circle')!;
      const ring = c.marks.find((m) => m.at === c.at && m.shape.kind === 'ring')!;
      expect(lengthOf(phase(c, 'tell')!)).toBe(ticksOf(n(CLEAVE, 'tell_s')));
      expect(core.liveAt - c.at).toBe(ticksOf(n(CLEAVE, 'tell_s')));
      expect(ring.liveAt - core.liveAt).toBe(ticksOf(n(CLEAVE, 'wave_s')));
      expect(ring.endAt - ring.liveAt).toBe(ticksOf(n(CLEAVE, 'grow_s')));
      expect(lengthOf(phase(c, 'strike')!)).toBe(ticksOf(n(CLEAVE, 'strike_s')));
    }
  });

  // A splinter flies as a shot (l.309, "0.18 L ice disks travelling 2.30 L"), and a shot's line is laid as far
  // as its disk goes before it first meets a wall (l.20, "danger marks and projectiles clip strictly at solid
  // boundary walls"; the manager's BUILD-28, 2e, "a shot ends where its disk first meets a wall"). So a
  // splinter is splinter_L long, or it is shorter and the disk at its end stands at a wall; none has a wall
  // before its end; and the ride lays one whole splinter at least (this file's head, the eighth round's cut).
  it('Glacial Cleave, the Jarl Frost-Splinters: laid at the Strike\'s end, strictly after the ring, from the strike spot, each splinter_L long or cut short where its disk first meets a wall, never past one, a group of their own (l.309, l.20)', () => {
    const casts = castsOf(seen(), CLEAVE).filter((c) => clean(c) && lines(c.marks).length > 0);
    expect(casts.length).toBeGreaterThan(0);
    const full = n(CLEAVE, 'splinter_L');
    let whole = 0;
    for (const c of casts) {
      const rays = lines(c.marks);
      const ring = c.marks.find((m) => m.shape.kind === 'ring')!;
      const spot = ahead(c, n(CLEAVE, 'ahead_L'));
      for (const m of rays) {
        expect(m.at).toBe(phase(c, 'strike')!.until);
        expect(m.at).toBeGreaterThanOrEqual(ring.endAt);
        expect(dist({ x: m.shape.x0, y: m.shape.y0 }, spot)).toBeLessThanOrEqual(SLACK);
        const long = lengthOfLine(m.shape);
        if (long < full - SLACK) expect(Math.abs(m.wall), `the gap between a wall and the end's disk of a splinter ${long} L long`).toBeLessThanOrEqual(SLACK);
        else {
          expect(long).toBeCloseTo(full, 6);
          whole += 1;
        }
        expect(m.wall, 'the gap between a wall and the disk at a splinter\'s end').toBeGreaterThanOrEqual(-SLACK);
        expect(m.met ?? long, 'how far a splinter\'s disk goes before it first meets a wall').toBeGreaterThanOrEqual(long - SLACK);
        expect(m.shape.r).toBe(n(CLEAVE, 'splinterShot_L') / 2);
        expect(m.endAt - m.liveAt).toBe(ticksOf(n(CLEAVE, 'splinter_s')));
      }
      expect(groupsOf(rays)).toHaveLength(1);
      expect(groupsOf(rays)[0]).not.toBeNull();
      expect(groupsOf(rays)[0]).not.toBe(ring.group);
    }
    expect(whole, 'splinters of the ride that are splinter_L long').toBeGreaterThan(0);
  });

  it('Glacial Cleave, Recovery and Cooldown: recovery_s of Recovery, with the splinters or without them, and no Cleave again before cooldown_s after it (l.306, l.309, l.310)', () => {
    const casts = castsOf(seen(), CLEAVE);
    expect(lengths(casts, 'recover')).toEqual([ticksOf(n(CLEAVE, 'recovery_s'))]);
    const rest = leastRest(seen(), CLEAVE);
    if (rest !== null) expect(rest).toBeGreaterThanOrEqual(ticksOf(n(CLEAVE, 'cooldown_s')));
  });

  // "while Glacial Cleave is on cooldown" (l.317), AS THE LEAD RULED THE WORD for the six second cards whose
  // When names the rider (src/sim/enemies/elites/cards.ts, `Card.after`, where his words stand): "after the
  // first card means once that card has been made in this fight; from then the second card comes whenever
  // its own When holds and its own Cooldown is over". So a Drag is held to begin no sooner than the end of a
  // Cleave made before it in the same stay, and to no latest tick after it: this test held the Cleave's
  // cooldown as that latest tick until the ruling was built (the elites' builder's two commits in the third
  // round's join), and a ride of the join shows a Drag told after the Cleave had cooled.
  it('Frost-Wake Drag, When: the rider is in the card\'s range in front, and a Glacial Cleave made before it in the same stay is over (l.317)', () => {
    let after = 0;
    for (const stay of staysOf(seen(), JARL)) {
      for (const c of stay.casts.filter((d) => d.card === DRAG)) {
        const away = dist(c.pos, c.rider);
        expect(away).toBeGreaterThanOrEqual(n(DRAG, 'rangeFrom_L') - SLACK);
        expect(away).toBeLessThanOrEqual(n(DRAG, 'range_L') + SLACK);
        expect(Math.abs(turnOf(c.dir, { x: c.rider.x - c.pos.x, y: c.rider.y - c.pos.y }))).toBeLessThanOrEqual(radians(n(DRAG, 'cone_deg')) / 2);
        const cleave = stay.casts.filter((d) => d.card === CLEAVE && d.at < c.at).at(-1);
        const done = cleave?.phases.at(-1);
        if (!done || done.state !== 'recover') continue;
        after += 1;
        expect(c.at, 'the Drag\'s first tick, against the end of the Cleave made before it').toBeGreaterThanOrEqual(done.until);
      }
    }
    expect(after).toBeGreaterThan(0);
  });

  it('Frost-Wake Drag, Tell and Strike: one cone from his middle along his bearing, the card\'s reach and angle, Heavy, tell_s told and strike_s live (l.318, l.320)', () => {
    const casts = castsOf(seen(), DRAG);
    expect(casts.length).toBeGreaterThan(0);
    for (const c of casts) {
      expect(c.marks).toHaveLength(1);
      const m = c.marks[0]!;
      const cone = m.shape as Extract<HazardShape, { kind: 'sector' }>;
      expect([cone.kind, cone.rInner, cone.rOuter, m.cls]).toEqual(['sector', 0, n(DRAG, 'reach_L'), eliteClass(DRAG)]);
      expect(cone.halfAngle).toBeCloseTo(radians(n(DRAG, 'cone_deg')) / 2, 9);
      expect(dist(cone, c.pos)).toBeLessThanOrEqual(SLACK);
      expect(Math.abs(turnOf(c.dir, { x: Math.cos(cone.dir), y: Math.sin(cone.dir) }))).toBeLessThanOrEqual(SLACK);
      if (!clean(c)) continue;
      expect([m.liveAt - c.at, m.endAt - m.liveAt]).toEqual([ticksOf(n(DRAG, 'tell_s')), ticksOf(n(DRAG, 'strike_s'))]);
    }
    expect(lengths(casts, 'tell')).toEqual([ticksOf(n(DRAG, 'tell_s'))]);
    expect(lengths(casts, 'strike')).toEqual([ticksOf(n(DRAG, 'strike_s'))]);
  });

  it('Frost-Wake Drag, Recovery and Cooldown: recovery_s of Recovery and no Drag again before cooldown_s after it (l.317, l.321)', () => {
    expect(lengths(castsOf(seen(), DRAG), 'recover')).toEqual([ticksOf(n(DRAG, 'recovery_s'))]);
    const rest = leastRest(seen(), DRAG);
    if (rest !== null) expect(rest).toBeGreaterThanOrEqual(ticksOf(n(DRAG, 'cooldown_s')));
  });

  // HIS OWN STRIDE is held on the steps no body of the crowd may have parted him on (`Step.pressed`): what a
  // watch reads of a step is the way his middle went, his stride and the crowd's parting in one, and the plan
  // writes his speed (l.299), not the crowd's. A ride of the veteran level has him walk beside an elite of his
  // own circle, which parts him a few millionths of an L on a step (work/reports/land-5.md, "The Jarl's
  // stride and the crowd"). The pressed steps are held by the test after this one.
  // Nor is a step a weapon's push moved him on a step of his own (`Step.pushed`; this file's head, the fifth
  // join, (1)): the plan gives a named elite between his cards a share of a push (BALANCE-build.md l.103,
  // "0.25 x while moving"; ENEMIES-elites.md l.20). Such a step is no longer than his stride and the push
  // that waited, and no push that waited on him is longer than that share of the most a player may ask of one
  // body in one tick (`control_push_cap_L`, BALANCE-build.md l.112).
  it('the Jarl, Slow speed: in the view and between his cards no step of his own is longer than a Slow stride (l.299); a step a weapon\'s push waited on is no longer than the stride and the push, and the push no longer than a named elite\'s share of the cap (BALANCE-build.md l.103, l.112)', () => {
    const stride = (landData.number('speed_slow') * landData.number('knight_ride_speed_L_s')) / landData.stepHz;
    const all = staysOf(seen(), JARL).flatMap((s) => s.steps).filter((s) => s.seen);
    const steps = all.filter((s) => !s.pressed && s.pushed === 0);
    expect(steps.length).toBeGreaterThan(0);
    expect(Math.max(...steps.map((s) => s.moved))).toBeLessThanOrEqual(stride + SLACK);
    expect(steps.some((s) => s.moved > stride - SLACK)).toBe(true);
    pushedHold(all, stride);
  });

  it('the Jarl in the crowd: a step a body of his weight or more may have parted him on is no longer than a Slow stride and the parting\'s most of one step (l.299; BALANCE-feel.md l.248)', () => {
    const stride = (landData.number('speed_slow') * landData.number('knight_ride_speed_L_s')) / landData.stepHz;
    const most = landData.number('enemy_sep_push_L_s') / landData.stepHz;
    for (const s of staysOf(seen(), JARL).flatMap((t) => t.steps).filter((t) => t.seen && t.pressed && t.pushed === 0)) expect(s.moved).toBeLessThanOrEqual(stride + most + SLACK);
  });
}

/**
 * The Caller's two cards but the Fan's waves, which the trim changes (l.336 to l.356), and her band (l.331).
 * `made`: the ride of the made retreat to a solid (`wallSteer`; this file's head), where the level has one:
 * the clauses of a solid at her back read its steps with the whole ride's, and the two together are to hold
 * a walled step with a free side (row O3136, the lead's ld227 and ld232 (1)).
 */
function caller(seen: () => Seen, made?: () => Seen): void {
  it('Crystal Hail Fan, When: the rider is in the card\'s range (l.338)', () => {
    const casts = castsOf(seen(), FAN);
    expect(casts.length).toBeGreaterThan(0);
    for (const c of casts) {
      expect(dist(c.pos, c.rider)).toBeGreaterThanOrEqual(n(FAN, 'rangeFrom_L') - SLACK);
      expect(dist(c.pos, c.rider)).toBeLessThanOrEqual(n(FAN, 'range_L') + SLACK);
    }
  });

  it('Crystal Hail Fan: every line leaves her middle, is travel_L long or cut short at a wall, a shard wide, Hit, in flight for travel_s, and the centre one is aimed at the rider (l.339, l.341)', () => {
    let whole = 0;
    for (const c of castsOf(seen(), FAN)) {
      expect(Math.abs(turnOf(c.dir, { x: c.rider.x - c.pos.x, y: c.rider.y - c.pos.y }))).toBeLessThanOrEqual(SLACK);
      for (const m of lines(c.marks)) {
        expect(dist({ x: m.shape.x0, y: m.shape.y0 }, c.pos)).toBeLessThanOrEqual(SLACK);
        expect(lengthOfLine(m.shape)).toBeLessThanOrEqual(n(FAN, 'travel_L') + SLACK);
        if (lengthOfLine(m.shape) > n(FAN, 'travel_L') - SLACK) whole += 1;
        expect([m.shape.r, m.cls, m.endAt - m.liveAt]).toEqual([n(FAN, 'shot_L') / 2, eliteClass(FAN), ticksOf(n(FAN, 'travel_s'))]);
      }
      expect(lines(c.marks)).toHaveLength(c.marks.length);
    }
    expect(whole).toBeGreaterThan(0);
  });

  it('Crystal Hail Fan, Cooldown: no Fan again before cooldown_s after its Recovery, nor before every shard of the last has left play (l.338, l.342)', () => {
    const rest = leastRest(seen(), FAN);
    expect(rest).not.toBeNull();
    expect(rest!).toBeGreaterThanOrEqual(ticksOf(n(FAN, 'cooldown_s')));
    for (const stay of staysOf(seen(), CALLER)) {
      const casts = stay.casts.filter((c) => c.card === FAN);
      for (let i = 1; i < casts.length; i++) expect(casts[i]!.at).toBeGreaterThanOrEqual(Math.max(...casts[i - 1]!.marks.map((m) => m.endAt)));
    }
  });

  it('Drift Summon, When and Tell: the rider is inside the card\'s range; one to batch neutral circles of mark_L, never live, at spot_L to her left, her right and her forward-left, each clear_L or more from the rider (l.349, l.350)', () => {
    const casts = castsOf(seen(), SUMMON);
    expect(casts.length).toBeGreaterThan(0);
    const places = [-90, 90, -45];
    for (const c of casts) {
      expect(dist(c.pos, c.rider)).toBeLessThanOrEqual(n(SUMMON, 'range_L') + SLACK);
      expect(c.marks.length).toBeGreaterThanOrEqual(1);
      expect(c.marks.length).toBeLessThanOrEqual(n(SUMMON, 'batch'));
      const at: number[] = [];
      for (const m of c.marks) {
        const circle = m.shape as Extract<HazardShape, { kind: 'circle' }>;
        expect([circle.kind, circle.r, m.effect, m.endAt - m.liveAt, m.at]).toEqual(['circle', n(SUMMON, 'mark_L'), 'none', 0, c.at]);
        expect(dist(circle, c.pos)).toBeCloseTo(n(SUMMON, 'spot_L'), 6);
        expect(dist(circle, c.rider)).toBeGreaterThanOrEqual(n(SUMMON, 'clear_L') - SLACK);
        at.push(Math.round((turnOf(c.dir, { x: circle.x - c.pos.x, y: circle.y - c.pos.y }) * 180) / Math.PI));
      }
      expect(new Set(at).size).toBe(at.length);
      for (const a of at) expect(places).toContain(a);
    }
  });

  it('Drift Summon, the lengths: tell_s, strike_s, recovery_s, and no Summon again before cooldown_s after its Recovery (l.349 to l.352, l.355 "tell stays")', () => {
    const casts = castsOf(seen(), SUMMON);
    expect(lengths(casts, 'tell')).toEqual([ticksOf(n(SUMMON, 'tell_s'))]);
    expect(lengths(casts, 'strike')).toEqual([ticksOf(n(SUMMON, 'strike_s'))]);
    expect(lengths(casts, 'recover')).toEqual([ticksOf(n(SUMMON, 'recovery_s'))]);
    const rest = leastRest(seen(), SUMMON);
    if (rest !== null) expect(rest).toBeGreaterThanOrEqual(ticksOf(n(SUMMON, 'cooldown_s')));
  });

  it('Drift Summon, Strike: on its first step the batch rises, a Frost Draugr of Fodder for each marked circle and in it, with the summon\'s beat; none touches before childGrace_s; never more of hers alive than LiveAdds (l.21, l.349, l.351)', () => {
    const casts = castsOf(seen(), SUMMON).filter((c) => phase(c, 'strike') !== undefined);
    expect(casts.length).toBeGreaterThan(0);
    for (const c of casts) {
      const strike = phase(c, 'strike')!;
      expect(c.born).toHaveLength(c.marks.length);
      expect(c.beat).toBe(true);
      for (const child of c.born) {
        expect([child.at, child.body, child.hpClass ?? 'Fodder']).toEqual([strike.since, CHILD_ID, 'Fodder']);
        expect(Math.min(...c.marks.map((m) => dist(m.shape as unknown as Vec, child.pos)))).toBeLessThanOrEqual(n(SUMMON, 'mark_L'));
        if (child.touchAt !== null) expect(child.touchAt - child.at).toBeGreaterThanOrEqual(ticksOf(n(SUMMON, 'childGrace_s')));
      }
    }
    for (const s of staysOf(seen(), CALLER)) expect(s.adds).toBeLessThanOrEqual(n(SUMMON, 'liveAdds'));
  });

  it('the Caller, her band: beyond its far edge she walks on at Slow and nears him; with the rider inside the distance she backs off at she steps away from him; in the band and not on her way back she takes no step toward him (the grace of a return apart: the test after this one); never faster than Slow (l.331)', () => {
    const band = eliteBand(CALLER)!;
    const stride = (landData.number('speed_slow') * landData.number('knight_ride_speed_L_s')) / landData.stepHz;
    // A step a weapon's push waited on is no step of her own (`Step.pushed`; this file's head, the fifth join,
    // (1), as the Jarl's): it is held to her stride and the push, and none of her band's clauses reads it.
    const all = staysOf(seen(), CALLER).flatMap((s) => s.steps).filter((s) => s.seen);
    pushedHold(all, stride);
    const steps = all.filter((s) => s.pushed === 0);
    const far = steps.filter((s) => Math.min(s.before, s.after) > band.to + stride);
    const near = steps.filter((s) => Math.max(s.before, s.after) < band.retreat - stride);
    // Her band is held from the tick she may begin a card. A Caller that came back is the shared pursuit's
    // until the fresh grace of her return is over (src/sim/enemies/elites/play.ts, `playOn`: the remainders of
    // her cooldowns "count from the first tick the host lets the body start a card again"), so a rider who
    // closes on her in that grace finds her walking in. Those steps are held by the test after this one.
    const held = steps.filter((s) => !s.resuming && Math.min(s.before, s.after) > band.from + stride && Math.max(s.before, s.after) < band.to - stride);
    expect([far.length > 0, near.length > 0, held.length > 0]).toEqual([true, true, true]);
    // Her own stride is held on the steps no body of the crowd may have parted her on (`Step.pressed`), as the
    // Jarl's is; the pressed steps are held by the test "the Caller in the crowd" below.
    expect(Math.max(...steps.filter((s) => !s.pressed).map((s) => s.moved))).toBeLessThanOrEqual(stride + SLACK);
    // Beyond the band she is the shared pursuit's (ENEMIES-behaviours.md): it may take her round a solid, a
    // step across the rider's bearing, so the clause is held over the steps together and no step is a retreat
    // (a retreat is a stride straight away; half a stride is this file's own line between the two).
    // O3012: a round solid kept between her and a rider who rides round it has her walk its edge more than
    // that line away from him (`Step.edged`; MEASURED on the ride of another row of field_zoom_start_choices,
    // 68 steps at one distance from one solid): those are the pursuit's steps and no retreat.
    // She stands beyond her band only where the pack leaves her no room (`Step.crowded`; the veteran ride of
    // the rider and field's f3fb1df8 under this head has her walk out of a block of her own Draugr, the
    // Huskarls and the Jarl, and stand on four steps of it).
    expect(far.filter((s) => !s.crowded && s.moved === 0).length, 'steps beyond the band on which she stood with no body of the crowd by her').toBe(0);
    expect(far.some((s) => !s.crowded), 'steps beyond the band with no body of the crowd by her').toBe(true);
    expect(far.reduce((sum, s) => sum + s.toward, 0), 'the way she made toward the rider beyond the band').toBeGreaterThan(0);
    expect(far.filter((s) => !s.edged && s.toward < -stride / 2).length, 'steps beyond the band straight away from the rider, by no solid\'s edge').toBe(0);
    // Inside the retreat she backs off. One step of it is not hers to take straight (this file's head, row
    // O3136): a solid straight at her back (`Step.walled`) stops that stride; there she goes no way toward
    // him, by his place before the step or after it (`Step.least`, as her back and her sides are read).
    expect(near.some((s) => !s.walled), 'steps inside the retreat with no solid at her back').toBe(true);
    expect(near.filter((s) => !s.walled && s.toward >= 0).length, 'steps inside the retreat that did not back off').toBe(0);
    // The clauses of a solid at her back read, with these, the steps of the made retreat to a solid where
    // the level has that ride (`made`; this file's head): her own steps of it in view, no push waiting,
    // the rider inside her retreat, as `near` is read.
    const walls = made === undefined ? near : [...near, ...staysOf(made(), CALLER).flatMap((s) => s.steps).filter((s) => s.seen && s.pushed === 0 && Math.max(s.before, s.after) < band.retreat - stride)];
    expect(walls.filter((s) => s.walled && s.least > SLACK).length, 'steps inside the retreat, a solid at her back, toward the rider').toBe(0);
    // With a solid at her back and a side of hers free she does not stand (ENEMIES-behaviours.md l.25, "walks
    // straight if clear, and otherwise keeps the nearer free side of a solid object"; the lead's lb252 (2)(a):
    // "a walled step with a free side moves along that side"): a step of that kind makes way to a free side,
    // more than this file's SLACK (a place that creeps by its last digit is no way made).
    // PICK (the lead's, lb252 (2)(a): "where NO side is free she may stand (my pick, logged)"; l.25 names no
    // foe with no side free): a walled step with no side free (`Step.side` null) is held to no way of hers.
    // To undo: hold those steps too, by a clause of their own.
    // The steered ride and the made one together are to hold steps of that kind, or the clause after this
    // one would hold nothing (the lead's ld227: where the steered ride brings none about, the test brings
    // one about by its own making). The plain ride has neither and is asked for none.
    if (made !== undefined) expect(walls.some((s) => s.side !== null), 'steps inside the retreat, a solid at her back and a side of hers free').toBe(true);
    expect(walls.filter((s) => s.side !== null && !(s.side > SLACK)).length, 'steps inside the retreat, a solid at her back and a side of hers free, with no way made to a free side').toBe(0);
    // In the band she stands. A step of it toward him on which a body of her weight or more may have parted her
    // (`Step.pressed`) is the crowd's parting and none of hers (this file's head, the fifth join, (2)): it is
    // no longer than the parting's most of one step (BALANCE-feel.md l.248), with no stride of hers in it.
    const most = landData.number('enemy_sep_push_L_s') / landData.stepHz;
    expect(held.some((s) => !s.pressed), 'steps in the band with no body of her weight by her').toBe(true);
    expect(held.filter((s) => !s.pressed && s.toward > SLACK).length, 'steps in the band toward the rider').toBe(0);
    for (const s of held.filter((t) => t.pressed && t.toward > SLACK)) expect(s.moved, 'a step in the band the crowd parted her on toward the rider').toBeLessThanOrEqual(most + SLACK);
  });

  it('the Caller in the crowd: a step a body of her weight or more may have parted her on is no longer than a Slow stride and the parting\'s most of one step (BALANCE-feel.md l.248)', () => {
    const stride = (landData.number('speed_slow') * landData.number('knight_ride_speed_L_s')) / landData.stepHz;
    const most = landData.number('enemy_sep_push_L_s') / landData.stepHz;
    for (const s of staysOf(seen(), CALLER).flatMap((t) => t.steps).filter((t) => t.seen && t.pressed && t.pushed === 0)) expect(s.moved).toBeLessThanOrEqual(stride + most + SLACK);
  });

  // A stay may hold more than one grace (this file's head, the fifth join, (3)): the return's own, and one
  // more for each time she is left far behind and comes back to the camera's edge (l.18, "re-enters at the
  // nearest clear camera edge alive, with ... fresh `arrival_grace_s`"). Each is counted by the tick it
  // counts from (`Step.grace`), and each is held to the grace's ticks.
  it('the Caller come back: in the fresh grace of her return (l.18) she is the shared pursuit\'s, in her band too: no step of it is longer than Slow, and no grace of a stay, the return\'s or one of a coming back to the edge after it (l.18), has more of them than the grace has ticks', () => {
    const stride = (landData.number('speed_slow') * landData.number('knight_ride_speed_L_s')) / landData.stepHz;
    const grace = ticksOf(landData.number('arrival_grace_s'));
    for (const stay of staysOf(seen(), CALLER)) {
      const steps = stay.steps.filter((s) => s.seen && s.resuming);
      if (!stay.returned) expect(steps.length, 'a Caller that never left has no such step').toBe(0);
      const graces = new Map<number, number>();
      for (const s of steps) graces.set(s.grace, (graces.get(s.grace) ?? 0) + 1);
      for (const [from, count] of graces) expect(count, `the steps seen in the grace of ${stay.id} that counts from the tick ${from}`).toBeLessThanOrEqual(grace);
      // A step of it a weapon's push waited on is held by the test of her band (`pushedHold`).
      for (const s of steps.filter((t) => t.pushed === 0)) expect(s.moved).toBeLessThanOrEqual(stride + SLACK);
    }
  });
}

/** A kill of the rider's pays the elite's reward (l.21, l.301, l.332). */
function reward(seen: () => Seen): void {
  it('a kill drops the reward on its step: one upgrade chest, the elite\'s experience gem and the gold pouch (l.21, l.301, l.332)', () => {
    const killed = seen().stays.filter((s) => s.killed !== null);
    expect(killed.length).toBeGreaterThan(0);
    for (const s of killed) {
      expect(s.killed!.chest, `${s.name}: a chest of the elites' on the step of the kill`).toBe(true);
      expect(s.killed!.gems, `${s.name}: the gems laid on that step`).toContain(landData.number('xp_elite'));
      expect(s.killed!.pouches, `${s.name}: the coins laid on that step`).toContain(landData.number('pouch'));
    }
  });
}

// ---------------------------------------------------------------------------------------------------
// The two rides

describe(`Land 5, ${PLAIN}: the two named elites in plain trim, on the real loop (ENEMIES-elites.md l.296 to l.356)`, () => {
  let seen!: Seen;
  beforeAll(() => { seen = ride(PLAIN); }, RIDE_LIMIT_MS);
  const got = (): Seen => seen;

  body(got, JARL, false);
  body(got, CALLER, false);
  jarl(got);
  caller(got);
  reward(got);

  it('Glacial Cleave, plain: three splinters or none (a route check that fails leaves them out), ahead and splinter_deg to each side, Graze, splinterTell_s told (l.309)', () => {
    const casts = castsOf(seen, CLEAVE).filter((c) => !c.open);
    const side = n(CLEAVE, 'splinter_deg');
    expect(casts.some((c) => lines(c.marks).length > 0)).toBe(true);
    for (const c of casts) {
      const rays = lines(c.marks);
      if (rays.length === 0) continue;
      expect(bearings(c, rays)).toEqual([-side, 0, side]);
      for (const m of rays) expect([m.cls, m.liveAt - m.at]).toEqual([eliteClass(CLEAVE, 1), ticksOf(n(CLEAVE, 'splinterTell_s'))]);
    }
  });

  it('Crystal Hail Fan, plain: five lines at once at equal steps over the card\'s span, tell_s told, one group: Hit once across the fan; strike_s of release and recovery_s of Recovery (l.339, l.341, l.342)', () => {
    const casts = castsOf(seen, FAN);
    const step = n(FAN, 'step_deg');
    const half = n(FAN, 'span_deg') / 2;
    const fan: number[] = [];
    for (let a = -half; a <= half; a += step) fan.push(a);
    for (const c of casts) {
      expect(bearings(c, lines(c.marks))).toEqual(fan);
      expect(c.marks.every((m) => m.at === c.at)).toBe(true);
      expect(groupsOf(c.marks)).toHaveLength(1);
      expect(groupsOf(c.marks)[0]).not.toBeNull();
      if (clean(c)) for (const m of c.marks) expect(m.liveAt - c.at).toBe(ticksOf(n(FAN, 'tell_s')));
    }
    expect(lengths(casts, 'tell')).toEqual([ticksOf(n(FAN, 'tell_s'))]);
    expect(lengths(casts, 'strike')).toEqual([ticksOf(n(FAN, 'strike_s'))]);
    expect(lengths(casts, 'recover')).toEqual([ticksOf(n(FAN, 'recovery_s'))]);
  });
});

describe(`Land 5, ${VETERAN}: the two named elites in veteran trim, on the real loop (ENEMIES-elites.md l.24, l.302, l.313, l.333, l.345)`, () => {
  let seen!: Seen;
  // Her retreat is brought about by the ride's own steer (`retreatSteer`, lb253 (3)).
  beforeAll(() => { seen = ride(VETERAN, retreatSteer()); }, RIDE_LIMIT_MS);
  const got = (): Seen => seen;
  // The made retreat to a solid (`wallSteer`; this file's head, row O3136): the level once more, to the step
  // that steer lets go.
  let made!: Seen;
  beforeAll(() => {
    const wall = wallSteer();
    made = ride(VETERAN, wall.steer, wall.over);
  }, RIDE_LIMIT_MS);

  body(got, JARL, true);
  body(got, CALLER, true);
  jarl(got);
  caller(got, () => made);

  it('Glacial Cleave, veteran: five splinters or none, ahead and the trim\'s two spreads to each side, the trim\'s class, the trim\'s tell (l.302, l.313)', () => {
    const trim = eliteTrimOf(CLEAVE)!;
    const casts = castsOf(seen, CLEAVE).filter((c) => !c.open);
    const [side, far] = [trim.n('trimSpread_deg'), trim.n('trimSpreadFar_deg')];
    expect(casts.some((c) => lines(c.marks).length > 0)).toBe(true);
    for (const c of casts) {
      const rays = lines(c.marks);
      if (rays.length === 0) continue;
      expect(rays).toHaveLength(trim.n('trimRays'));
      expect(bearings(c, rays)).toEqual([-far, -side, 0, side, far]);
      for (const m of rays) expect([m.cls, m.liveAt - m.at]).toEqual([trim.cls, ticksOf(trim.n('trimTell_s'))]);
    }
  });

  it('Crystal Hail Fan, veteran, Wave 1: its rays at its step about the aim, told for its tell, one group (l.333, l.345)', () => {
    const trim = eliteTrimOf(FAN)!;
    const casts = castsOf(seen, FAN);
    expect(casts.length).toBeGreaterThan(0);
    const step = trim.n('trimWave1Step_deg');
    for (const c of casts) {
      const wave = lines(c.marks).filter((m) => m.at === c.at);
      expect(wave).toHaveLength(trim.n('trimWave1Rays'));
      expect(bearings(c, wave)).toEqual([-step, 0, step]);
      expect(groupsOf(wave)).toHaveLength(1);
      if (!c.phases[0]!.held) expect(lengthOf(c.phases[0]!)).toBe(ticksOf(trim.n('trimWave1Tell_s')));
    }
  });

  it('Crystal Hail Fan, veteran, Wave 2: its fresh tell begins its wait after Wave 1\'s release, on the gap rays locked to Wave 1\'s aim, a group of its own, and releases its time after Wave 1\'s release (l.345)', () => {
    const trim = eliteTrimOf(FAN)!;
    const step = trim.n('trimWave2Step_deg');
    const casts = castsOf(seen, FAN).filter((c) => lines(c.marks).some((m) => m.at !== c.at));
    expect(casts.length).toBeGreaterThan(0);
    let timed = 0;
    for (const c of casts) {
      const first = lines(c.marks).filter((m) => m.at === c.at);
      const second = lines(c.marks).filter((m) => m.at !== c.at);
      expect(second).toHaveLength(trim.n('trimWave2Rays'));
      expect(bearings(c, second)).toEqual([-step, step]);
      expect(groupsOf(second)).toHaveLength(1);
      expect(groupsOf(second)[0]).not.toBe(groupsOf(first)[0]);
      const released = phase(c, 'strike');
      const again = phase(c, 'tell', 1);
      if (!released || !again || c.phases.slice(0, c.phases.indexOf(again) + 1).some((p) => p.held)) continue;
      timed += 1;
      expect(again.since - released.since).toBe(ticksOf(trim.n('trimWave2After_s')));
      expect(second.map((m) => m.at)).toEqual(second.map(() => again.since));
      expect(lengthOf(again)).toBe(ticksOf(trim.n('trimWave2Tell_s')));
      expect(again.until - released.since).toBe(ticksOf(trim.n('trimWave2Release_s')));
    }
    expect(timed).toBeGreaterThan(0);
  });

  it('the boss withdrawal: on the step a boss\'s warning begins every living one of the two withdraws, none of its marks stands, and no chest is paid for it (l.19, l.301, l.332)', () => {
    const left = seen.stays.filter((s) => s.withdrawn !== null);
    expect(left.length).toBeGreaterThan(0);
    for (const s of left) expect([s.name, s.withdrawn!.warned, s.withdrawn!.marks, s.withdrawn!.chest]).toEqual([s.name, true, 0, false]);
  });

  it('the return: after the boss, not in a fight, with the health it left with; where two come back from one withdrawal, in their order of arrival and elite_return_gap_s apart (l.19)', () => {
    const back = seen.stays.filter((s) => s.returned);
    expect(back.length).toBeGreaterThan(0);
    for (const s of back) {
      const left = seen.stays.filter((w) => w.name === s.name && w.withdrawn !== null && w.withdrawn.at < s.from).at(-1)!;
      expect(s.hpAtReturn).toBe(left.withdrawn!.hp);
    }
    expect(seen.back.every((b) => !b.fight)).toBe(true);
    // The returns of one withdrawal, in time: each body's place in the arrivals rises, and each comes a gap after
    // the last. A ride on which one alone was withdrawn at each warning holds no such pair (the ride of this
    // head: one at each of its two warnings), and the clause is then held by nothing here.
    const gap = ticksOf(landData.number('elite_return_gap_s'));
    const slotOf = (b: Seen['back'][number]): number => arrivalSlot(seen, b);
    for (let i = 1; i < seen.back.length; i++) {
      const [a, b] = [seen.back[i - 1]!, seen.back[i]!];
      if (seen.left.some((l) => l.at > a.at && l.at < b.at)) continue;
      expect(b.at - a.at).toBe(gap);
      expect(slotOf(b)).toBeGreaterThan(slotOf(a));
    }
  });
});

// MADE DATA, no ride: the ticks, ids and names below are this file's own.
describe('the place in the arrivals of a body that came back (the watch\'s own reading, on made data)', () => {
  const came = [{ at: 10, id: 1, slot: 0 }, { at: 20, id: 2, slot: 1 }, { at: 60, id: 5, slot: 2 }];
  const left = [{ at: 30, id: 2, body: 'b' }, { at: 70, id: 4, body: 'b' }, { at: 70, id: 5, body: 'c' }];
  const back = [{ at: 40, id: 4, body: 'b', fight: false }, { at: 80, id: 7, body: 'b', fight: false }, { at: 81, id: 8, body: 'c', fight: false }];

  it('a body withdrawn once comes back with the place of its arrival', () => {
    expect([arrivalSlot({ came, left, back }, back[0]!), arrivalSlot({ came, left, back }, back[2]!)]).toEqual([1, 2]);
  });

  it('a body withdrawn a second time, after it came back, keeps the place of its first arrival', () => {
    expect(arrivalSlot({ came, left, back }, back[1]!)).toBe(1);
  });
});
