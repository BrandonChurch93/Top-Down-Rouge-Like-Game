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
// THE VIEW'S ROWS 0.67 AND 0.83 (floor reader 5, Dec 11, 2026; the lead's fr5zc; the keeper's rows: O3012 for
// (A), (C) and (D), the watch's own readings at a turned view, and the new row O3136 for (B)): four
// readings of the watch narrowed, no value of the game changed and no line of src. The rides of the two rows
// of `field_zoom_start_choices` this file's own row is not, on the enemies' head f6d80445 under main 567ee9a4,
// were red at six clauses; with main's thirteen files of src/sim/director and src/sim/enemies laid they were
// green, so the rides moved, and each red was read step by step (MEASURED 7:12 to 7:29 AM MT):
// (A) A HELD BODY PARTS ITS NEIGHBOUR WHOLLY, WHATEVER THEIR WEIGHTS. The lead's ruling of Dec 10, 2026, 1:16
//     PM MT under BALANCE-build.md l.94, LR80 (src/sim/enemies/index.ts, `separate`: "the separation moves no
//     frozen body, the neighbour takes the whole parting under the same cap"). The watch counted as a body
//     that may have parted him one of his weight or more alone (ENEMIES-behaviours.md l.26). Seen: the Caller
//     inside her retreat on the plain ride at 0.67, ticks 12020 to 12041, eight steps (she strode a whole Slow
//     stride away and two held Rime Javelineers and a held Frost Draugr behind her parted her back: her middle
//     went 0.003 L and less); the Caller standing in her band on the veteran ride at 0.83, ticks 11326 to
//     11340, fifteen steps of 0.0006 L and less; the Jarl on the veteran ride at 0.83, tick 27457, one step of
//     his stride and 0.0000038 L by a held Icebound Huskarl.
//     Now a held body by him is one of `pressers`, and a step inside the retreat with a held body by her
//     (`Step.frozen`) is held to her own stride away (`Step.own`) and the parting's most (`Step.parted`).
// (B) A SOLID AT HER BACK. The hand steps the Caller "directly away" by Host.step, "stopped where a push along
//     it would be ..., with no slide" (src/sim/enemies/elites/play.ts, keepBand; src/sim/enemies/index.ts,
//     Host.way; src/sim/enemies/clip.ts: "pushed into it, it takes nothing"; the same on main 567ee9a4). The
//     plan (ENEMIES-elites.md l.331) names no solid. Seen: the plain ride at 0.67, ticks 13858 to 13888,
//     thirty-one steps with the rider 1.17 to 1.77 L from her, a solid touching her straight behind, and no
//     step taken. Such a step (`Step.walled`) may stand and is held to no way toward him. ROW O3136: a gap of
//     the plan, under the lead for the planning side; this narrowing is a working pick until it is ruled.
// (C) A FROST-SPLINTER STOPPED AT THE WALL. "a shot ... ends where its disk first meets a wall" (the manager's
//     BUILD-28, 2e; ENEMIES-elites.md l.20; play.ts, `openTo`). Seen: the veteran ride at 0.83, the Cleave of
//     tick 27815, one splinter of five 2.132859 L long, its end's disk on the boundary wall. A splinter is
//     `splinter_L` long, or shorter with its end's disk on a solid that stops shots (`Mark.stopped`).
// (D) NO DRAG FREE OF A HOLD. The veteran ride at 0.83 has two Frost-Wake Drags: one held 22 ticks in its tell
//     (76 ticks told), one under way at the ride's end. Where a ride shows no cast free of a hold, the lengths
//     are read on its whole casts with the hold's slide taken off (`Phase.slid`, `told`): "At the thaw the
//     body, clocks and marks resume from the same point" (BALANCE-build.md l.94, LR80).
// SEEN RED ONCE, each new clause on a change of its own in a copy never committed (7:42 to 7:48 AM MT): (A) her
// stride turned (8 steps), the parting's most taken to nought (8 steps), the band's parting taken to nought,
// the Jarl's crowd without the parting; (B) the standing steps asked to back off (34 steps); (C) the end read
// by the line's middle; (D) the slide left in (76 against the card's ticks).
import { beforeAll, describe, expect, it } from 'vitest';
import { sharedStatus } from '../../../src/sim/contract/index';
import type { DamageClass, Enemy, HazardShape, LevelId, SimEvent, State, Vec } from '../../../src/sim/contract/index';
import { firstHit, solidGap, solidsOf, stopsShot } from '../../../src/sim/contract/index';
import { hudOverGround } from '../../../src/sim/contract/state';
import { eliteBand, eliteClass, eliteNumber, eliteTrimOf } from '../../../src/sim/enemies/elites/reads';
import { planNumber } from '../../../src/sim/enemies/index';
import { ticksOf } from '../../../src/sim/index';
import { RIDE_LIMIT_MS, landData, rideLevel } from './ride';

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

/** `slid`: the ticks the phase's end moved while the watch saw it run (a hold slides the act's end with the body's clocks, EnemyAct.until). */
interface Phase { state: string; since: number; until: number; held: boolean; slid: number }
/** `stopped`, of a line: on the step it was first seen its end's disk lay on the edge of a solid that stops shots (the contract's `stopsShot`). */
interface Mark { id: number; at: number; cls: DamageClass; liveAt: number; endAt: number; group: number | null; effect: string | null; shape: HazardShape; stopped: boolean }
/** A body born of a cast. `hpClass` null: it fell within the step of its birth, and was read from the step's events alone. */
interface Child { id: number; at: number; body: string; hpClass: string | null; pos: Vec; touchAt: number | null }
/**
 * `fit`, of a Glacial Cleave: true when the splinters' whole reach lay in the window as its Strike ended
 * (`reachShown`, on the Strike's last step and on the step after it), false when it did not; null for another
 * card, or a Cleave whose Strike the watch did not see end. `ends`: the reading on the Strike's last step.
 */
interface Cast { card: string; at: number; pos: Vec; rider: Vec; dir: Vec; phases: Phase[]; marks: Mark[]; born: Child[]; beat: boolean; open: boolean; ends: boolean | null; fit: boolean | null }
/**
 * One step of a body between its cards: where the rider stood, and how the body moved. `pressed`: at the
 * step's end a body of the crowd no lighter than he, or a held one of any weight, stood so near him that
 * the crowd's parting may have moved him on this step (see `pressers`). `crowded`: at the step's end a body
 * of the crowd of ANY weight
 * stood so near him that the pack may have left him no room for his stride (see `crowders`). `resuming`: a body that came back, on a step before the fresh
 * grace of its return is over (ENEMIES-elites.md l.18, "re-enters ... with ... fresh `arrival_grace_s`"; the
 * grace counts from the first tick it is on screen again). `edged`: at the step's end a solid of the floor
 * stood within the pursuit's feelers of his body (see `edged`), so the step may be a walk along its edge.
 * `grace`: the tick the body's grace counts from on this step (Enemy.onScreenTick): a body left far behind
 * comes back to the edge with a fresh one (l.18), so the steps of one grace are the steps of one such tick.
 * `pushed`: the length in L of the push that waited on the body as the step began (the contract's
 * SharedStatus.push, "The body's owner applies it whole, in one tick, at the top of its next move"), nought
 * where none waited. `barred`, read of a
 * step that went from the rider: a solid of the field stood in the body's straight way to him, its width and
 * a Slow stride swept (the rider's place before the step or after it). `frozen`: one of the bodies that may
 * have parted him was held (this file's head, the view's rows, (A)). `walled`: a solid of the field stood in
 * the body's straight way FROM the rider within a Slow stride, and the body was not leaving it (the solids'
 * rule of a step, src/sim/enemies/clip.ts; the head, (B)). `own`: the way toward the rider of the step the
 * body's hand laid (Enemy.vel over the step: the hand writes the step it took there). `parted`: how far the
 * body's middle ended from where that step alone would have set it.
 */
interface Step { before: number; after: number; toward: number; moved: number; seen: boolean; slow: number; pressed: boolean; crowded: boolean; resuming: boolean; edged: boolean; grace: number; pushed: number; barred: boolean; frozen: boolean; walled: boolean; own: number; parted: number }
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
 * True for a line whose end's disk lies on the edge of a solid that stops shots: "a shot ... ends where its
 * disk first meets a wall" (the manager's BUILD-28, 2e; src/sim/enemies/elites/play.ts, `openTo`; the solids
 * by the contract's own word, `stopsShot`). The head, the view's rows, (C); row O3012.
 */
function endsOnWall(state: State, s: Extract<HazardShape, { kind: 'capsule' }>): boolean {
  return solidsOf(state).some((w) => stopsShot(w) && Math.abs(solidGap(w.shape, s.x1, s.y1, s.r)) <= SLACK);
}

/** A Slow stride, the gait of both named elites of the land (l.299, l.331). */
const SLOW_STRIDE = (landData.number('speed_slow') * landData.number('knight_ride_speed_L_s')) / landData.stepHz;

/**
 * True when the whole reach of the Jarl Frost-Splinters round their spot, painted, lies in what the window
 * shows: the circle a splinter's far end and its half width reach from the spot, wider by the paint's outset,
 * in the rectangle shown, below the top strip and under no part of the HUD over the field. Every splinter of
 * every trim lies in that circle, so where it is whole in the window no splinter's tell is hidden (src/sim/
 * enemies/elites/play.ts, `shown`; the reverse does not hold: a circle that is not whole may hide none).
 */
function reachShown(state: State, spot: Vec): boolean {
  const v = state.view;
  const r = n(CLEAVE, 'splinter_L') + n(CLEAVE, 'splinterShot_L') / 2 + landData.number('mark_paint_outset_L');
  const top = v.y - v.h / 2 + v.base.hudTop * v.zoom;
  if (spot.x - r < v.x - v.w / 2 || spot.x + r > v.x + v.w / 2 || spot.y - r < top || spot.y + r > v.y + v.h / 2) return false;
  return hudOverGround(state).every((p) => spot.x + r <= p.x || spot.x - r >= p.x + p.w || spot.y + r <= p.y || spot.y - r >= p.y + p.h);
}

function ride(level: LevelId): Seen {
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
  const sep = landData.number('enemy_sep_factor');
  const push = landData.number('enemy_sep_push_L_s') / landData.stepHz;
  const light = Math.max(landData.number('enemy_fodder_body_radius_L'), landData.number('enemy_light_body_radius_L'), landData.number('enemy_medium_body_radius_L'));
  const weight = (radius: number): number => Math.max(radius, light);
  // A HELD BODY is one of them whatever its weight (this file's head, the view's rows, (A): the lead's ruling
  // of Dec 10, 2026, 1:16 PM MT under BALANCE-build.md l.94, LR80, "the separation moves no frozen body, the
  // neighbour takes the whole parting under the same cap"; the hold is Enemy.stunUntil over the tick, as
  // `separate` reads it). Row O3012.
  const holds = (state: State, o: Enemy): boolean => o.stunUntil > state.clock.tick;
  const pressers = (state: State, e: Enemy): Enemy[] => state.enemies.filter((o) => o !== e && !o.gone && (weight(o.radius) >= weight(e.radius) || holds(state, o))
    && dist(o.pos, e.pos) < (o.radius + e.radius) * sep + push + push + SLACK);
  // The solids' rule of a step (src/sim/enemies/clip.ts, as Host.way reads it): a solid met on the line stops
  // the body, but one it touches and leaves (met at the line's start, its face turned along the step).
  const stops = (state: State, e: Enemy, from: Vec, ux: number, uy: number): boolean => solidsOf(state).some((s) => {
    const hit = firstHit([s], from.x, from.y, from.x + ux * SLOW_STRIDE, from.y + uy * SLOW_STRIDE, e.radius);
    return hit !== null && (hit.t > 0 || !(hit.nx * ux + hit.ny * uy > 0));
  });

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
          cast = { card: act.card, at: tick, pos: { ...e.pos }, rider: { ...state.rider.pos }, dir: { ...act.dir }, phases: [], marks: [], born: [], beat: false, open: true, ends: null, fit: null };
          stay.casts.push(cast);
        }
        const last = cast.phases.at(-1);
        if (!last || last.state !== act.state || last.since !== act.since) cast.phases.push({ state: act.state, since: act.since, until: act.until, held: e.stunUntil > tick, slid: 0 });
        else {
          if (last.until !== act.until || e.stunUntil > tick) last.held = true;
          last.slid += act.until - last.until;
          last.until = act.until;
        }
        if (cast.card === CLEAVE) {
          const whole = reachShown(state, ahead(cast, n(CLEAVE, 'ahead_L')));
          if (act.state === 'strike') cast.ends = whole;
          else if (act.state === 'recover' && cast.fit === null && cast.ends !== null) cast.fit = cast.ends && whole;
        }
      } else if (cast) cast.open = false;
      // A step between his cards: a tick of the world (a step under a chest or a hand is none: Clock.tick), no
      // card at its start, none at its end, the arrival's grace over, no stun.
      const before = was.get(e.id);
      if (before && rider && tick === before.tick + 1 && !before.acting && !act && tick > stay.from + grace && e.stunUntil <= tick) {
        const away = dist(before.pos, rider);
        const to = away > 0 ? { x: (rider.x - before.pos.x) / away, y: (rider.y - before.pos.y) / away } : { x: 0, y: 0 };
        const step = { x: e.pos.x - before.pos.x, y: e.pos.y - before.pos.y };
        const toward = step.x * to.x + step.y * to.y;
        const from = before.pos;
        // Straight from the rider, by his place before the step or after it (as `barred` reads his way to him).
        const walled = [rider, state.rider.pos].some((r) => {
          const far = dist(from, r);
          return far > 0 && stops(state, e, from, (from.x - r.x) / far, (from.y - r.y) / far);
        });
        // The step his hand laid: it writes the step it took as his speed (play.ts, keepBand, `walk` and `stand`).
        const lay = { x: e.vel.x / landData.stepHz, y: e.vel.y / landData.stepHz };
        const barred = toward < 0 && [rider, state.rider.pos].some((r) => firstHit(solidsOf(state), from.x, from.y, r.x, r.y, e.radius + SLOW_STRIDE) !== null);
        stay.steps.push({ before: away, after: dist(before.pos, state.rider.pos), toward: step.x * to.x + step.y * to.y, moved: Math.hypot(step.x, step.y), seen: before.seen, slow: e.slowMult, pressed: pressers(state, e).length > 0, crowded: crowders(state, e).length > 0, resuming: stay.returned && (e.onScreenTick < 0 || tick < e.onScreenTick + grace), edged: edged(state, e), grace: e.onScreenTick, pushed: before.pushed, barred, frozen: pressers(state, e).some((o) => holds(state, o)), walled, own: lay.x * to.x + lay.y * to.y, parted: Math.hypot(step.x - lay.x, step.y - lay.y) });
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
      cast?.marks.push({ id: h.id, at: tick, cls: h.class, liveAt: h.liveAt, endAt: h.endAt, group: h.group ?? null, effect: h.effect ?? null, shape: structuredClone(h.shape), stopped: h.shape.kind === 'capsule' && endsOnWall(state, h.shape) });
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
  });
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
/** True for a cast that ran from its tell to the end of its Recovery, held or not. */
const whole = (c: Cast): boolean => !c.open && c.phases.length > 0 && c.phases[0]!.state === 'tell' && c.phases.at(-1)!.state === 'recover';
/**
 * The lengths of a phase as the card told them: over the clean casts where the ride has one (`lengths`, as
 * ever); where it has none, over its whole casts with the hold's slide taken off each (`Phase.slid`), for
 * "At the thaw the body, clocks and marks resume from the same point" (BALANCE-build.md l.94, LR80). The
 * head, the view's rows, (D); row O3012. A ride with no whole cast gives none, and its test is red as before.
 */
const told = (casts: Cast[], state: string): number[] => casts.some(clean)
  ? lengths(casts, state)
  : [...new Set(casts.filter(whole).map((c) => phase(c, state)!).map((p) => lengthOf(p) - p.slid))];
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

  it('Glacial Cleave, the Jarl Frost-Splinters: laid at the Strike\'s end, strictly after the ring, from the strike spot, each splinter_L long, a group of their own (l.309)', () => {
    const casts = castsOf(seen(), CLEAVE).filter((c) => clean(c) && lines(c.marks).length > 0);
    // "if route check fails, the shockwave finishes cleanly without splinters" (l.309), and a tell that begins
    // later in its card begins whole in the window or not at all (the keeper's row O925; src/sim/enemies/elites/
    // play.ts, hiddenLate; held by tests/sim/enemies/elites/cards-window.test.ts): a ride on which the window
    // showed no Cleave's splinters whole shows none and is right. So their presence is asked of a ride on which a
    // clean cast ended its Strike with the splinters' whole reach in the window (`reachShown`), and a ride with
    // none such says so. THE CAUSE (measured by floor reader 5 on the enemies' head f6d80445 and on each mover of
    // its line over main caf5e0f3): on the head's veteran ride the Jarl's three Cleaves, all clean, each begin
    // their splinters' tell with the way out open and the tell not whole in the window; main's ride laid five at
    // each of four. The window's rule and the way out are the elites' hand's, not moved on the line: the clause
    // stood on the ride. The rides lay none first at the row O2253 (7f986ea2), and lay them again at movers after
    // it. The splinters' shape and count are held by placed bodies too (tests/sim/enemies/elites/
    // frost-giant-jarl.test.ts, trims-marks.test.ts).
    if (casts.length === 0) {
      const all = castsOf(seen(), CLEAVE);
      expect(all.filter((c) => clean(c) && c.fit === true).map((c) => c.at), 'the clean casts whose splinters the window could show whole, of a ride that laid none').toEqual([]);
      console.log(`  Glacial Cleave: of ${all.length} casts of this ride (${all.filter(clean).length} clean) the window showed the splinters' whole reach at none, and none laid a splinter`);
      return;
    }
    for (const c of casts) {
      const rays = lines(c.marks);
      const ring = c.marks.find((m) => m.shape.kind === 'ring')!;
      const spot = ahead(c, n(CLEAVE, 'ahead_L'));
      for (const m of rays) {
        expect(m.at).toBe(phase(c, 'strike')!.until);
        expect(m.at).toBeGreaterThanOrEqual(ring.endAt);
        expect(dist({ x: m.shape.x0, y: m.shape.y0 }, spot)).toBeLessThanOrEqual(SLACK);
        // Row O3012 (the head, the view's rows, (C)): a splinter is a shot, and a shot ends where its disk first
        // meets a wall. One that is not whole ends there, and none is longer than the card's.
        if (m.stopped) expect(lengthOfLine(m.shape)).toBeLessThanOrEqual(n(CLEAVE, 'splinter_L') + SLACK);
        else expect(lengthOfLine(m.shape)).toBeCloseTo(n(CLEAVE, 'splinter_L'), 6);
        expect(m.shape.r).toBe(n(CLEAVE, 'splinterShot_L') / 2);
        expect(m.endAt - m.liveAt).toBe(ticksOf(n(CLEAVE, 'splinter_s')));
      }
      expect(groupsOf(rays)).toHaveLength(1);
      expect(groupsOf(rays)[0]).not.toBeNull();
      expect(groupsOf(rays)[0]).not.toBe(ring.group);
    }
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
    // Row O3012 (the head, the view's rows, (D)): a ride with no Drag free of a hold is read on its whole casts.
    expect(told(casts, 'tell')).toEqual([ticksOf(n(DRAG, 'tell_s'))]);
    expect(told(casts, 'strike')).toEqual([ticksOf(n(DRAG, 'strike_s'))]);
  });

  it('Frost-Wake Drag, Recovery and Cooldown: recovery_s of Recovery and no Drag again before cooldown_s after it (l.317, l.321)', () => {
    expect(told(castsOf(seen(), DRAG), 'recover')).toEqual([ticksOf(n(DRAG, 'recovery_s'))]);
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
  // A held body of any weight by him is a body that may have parted him (the lead's ruling under LR80, at
  // `pressers`; the head, the view's rows, (A); row O3012: at 0.83 one step of his stride and 0.0000038 L).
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

/** The Caller's two cards but the Fan's waves, which the trim changes (l.336 to l.356), and her band (l.331). */
function caller(seen: () => Seen): void {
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
    // Round a solid she "keeps the nearer free side of a solid object until the goal opens" (ENEMIES-behaviours.md
    // l.25; src/sim/enemies/index.ts, wayRound: the side is kept while the rider rides round), and that way may
    // lead straight from him: a step with a solid in her straight way to him (`barred`) is the pursuit's and no
    // retreat. THE CAUSE (measured by floor reader 5 on the enemies' head f6d80445 and on each mover of its line
    // over main caf5e0f3): on the head's plain ride she walks twelve such steps along a solid's edge just past the
    // band's far edge, each with the solid in her straight way to him; main's ride showed none. The way round a
    // solid is not moved on the line: the clause stood on the ride. The rides show such steps first at the Shield
    // Shove's cap (df65d0b9), and not at every mover after it.
    expect(far.filter((s) => s.toward < -stride / 2 && !s.barred).length, 'steps beyond the band straight away from the rider, her way to him clear').toBe(0);
    // Inside the retreat she backs off. Two steps of it are not hers to take (the head, the view's rows):
    // (A), row O3012: a held body by her (`Step.frozen`) parts her wholly (the lead's ruling under LR80, at
    // `pressers`); she strode away (`Step.own`) and her middle ended no farther from that stride's end than
    // the parting's most of one step (`Step.parted`);
    // (B), row O3136, a working pick: a solid straight at her back (`Step.walled`) stops her stride with no
    // slide; she may stand, and goes no way toward him.
    const most = landData.number('enemy_sep_push_L_s') / landData.stepHz;
    expect(near.some((s) => !s.frozen && !s.walled), 'steps inside the retreat with no held body by her and no solid at her back').toBe(true);
    expect(near.filter((s) => !s.frozen && !s.walled && s.toward >= 0).length, 'steps inside the retreat that did not back off').toBe(0);
    expect(near.filter((s) => !s.frozen && s.walled && s.toward > SLACK).length, 'steps inside the retreat, a solid at her back, toward the rider').toBe(0);
    expect(near.filter((s) => s.frozen && s.toward >= 0 && !(s.walled ? s.own <= SLACK : s.own < 0)).length, 'steps inside the retreat, a held body by her, on which she did not stride away').toBe(0);
    expect(near.filter((s) => s.frozen && s.toward >= 0 && s.parted > most + SLACK).length, 'steps inside the retreat, a held body by her, parted farther than the parting\'s most').toBe(0);
    // In the band she stands. A step of it toward him on which a body of her weight or more may have parted her
    // (`Step.pressed`) is the crowd's parting and none of hers (this file's head, the fifth join, (2)): it is
    // no longer than the parting's most of one step (BALANCE-feel.md l.248), with no stride of hers in it.
    // A held body of any weight is such a body (the lead's ruling under LR80, at `pressers`; the head, the
    // view's rows, (A); row O3012).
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
  beforeAll(() => { seen = ride(VETERAN); }, RIDE_LIMIT_MS);
  const got = (): Seen => seen;

  body(got, JARL, true);
  body(got, CALLER, true);
  jarl(got);
  caller(got);

  it('Glacial Cleave, veteran: five splinters or none, ahead and the trim\'s two spreads to each side, the trim\'s class, the trim\'s tell (l.302, l.313)', () => {
    const trim = eliteTrimOf(CLEAVE)!;
    const casts = castsOf(seen, CLEAVE).filter((c) => !c.open);
    const [side, far] = [trim.n('trimSpread_deg'), trim.n('trimSpreadFar_deg')];
    // "Five splinters or none": the five are asked of a ride on which a cast ended its Strike with their whole
    // reach in the window (`reachShown`; l.309 and the window's rule of the keeper's row O925, as the Jarl's
    // splinters' clause above says them); a ride with none such shows none and is right. THE CAUSE and its row:
    // as that clause says them. The trim's five are held by placed bodies too (tests/sim/enemies/elites/
    // trims-marks.test.ts).
    if (casts.some((c) => c.fit === true)) expect(casts.some((c) => lines(c.marks).length > 0)).toBe(true);
    else console.log(`  Glacial Cleave, veteran: ${casts.filter((c) => lines(c.marks).length > 0).length} of ${casts.length} closed casts of this ride laid splinters; the window showed their whole reach at none`);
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
