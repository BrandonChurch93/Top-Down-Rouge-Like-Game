// THE POWDER KEG ON THE REAL LOOP (the keeper's row O1940, the next open clause by my own choice, rule 24
// (6): the Phial's touch is ridden in this folder; the Keg's is not: who it kills, who takes one hit and
// how hard at most, and who it leaves).
// THE PLAN: game-plan/BALANCE-build.md l.124: "Powder Keg | Kills visible ordinary enemies including
// helpers, no damage to terrain or friendly units. Against elite, giant, boss and lord respectively,
// `keg_large_hit_by_class` = ..., pairs of max-HP share and HP cap. Send one pickup hit of
// `min(current_max_HP x share, HP cap)` ... Rot can amplify up to the same listed HP cap; phase gates
// still apply. No crit, opening, Shock or Smite. Warded/untargetable bodies ignore the hit.", and its
// field limit: "`keg_field_cap` = 2 reserved+loose". l.118: "Drops stay until taken ... Use one
// camera-viewport snapshot on contact for a screen effect ... A visible target or floor item is one whose
// gameplay collision shape intersects" the view.
// THE RIDES: the first level of the first land in whose every fight the table names a stronger form (the
// most elites a level of that land sends), both seeds of the bed, a view of 1 by name, the knight kept
// alive, to a half of the level's length. THE RIDER is the bed's fighter with one thing more, his own and
// no rule: while a Keg lies loose on the field and he would steer or say nothing, he steers at the
// nearest one. A Keg is rare (l.130: 6% of standard props, a third of the marked regulars), so a ride
// meets one by luck: the two rides are asked every clause and NO count of what they met.
// THE STAGE: a third ride, that level on the bed's first seed, to the level's whole length, on which THE
// TEST'S HAND puts a Keg on the ground at the knight's feet, by the contract's own door for it
// (`field.place`), just before the field's `collect` of that step, so the touch and the blast are the
// field's own. The hand lays one when no Keg lies loose, a body it could hit stands on the screen, and a
// while has run since its last (the length of `food_carrier_fallback_s`: the stage's own choice of a
// while the data names, no rule of the Keg); and one, at once, on the first step a fight stands open with
// its body on the screen and that body's health above the plain hit, once an opening (it asks again on
// each step of the opening until the field puts
// one down: the field's cap may turn the hand away). So the stage meets touches by its build, with
// whatever the level has sent to the screen by then, and a touch on the body of an open fight. No guard
// and no hash are asked of the stage: the hand writes the state.
// FOUND BY THIS FILE (MEASURED on the stage, Dec 10, 2026, 4:17 PM MT): the body of an OPEN fight takes
// the opening's bonus on the Keg's hit (`open_bonus_boss`, src/sim/boss/index.ts, `damage`: "An open boss
// takes the opening bonus"), where l.124 says "No crit, opening, Shock or Smite" and "up to the same
// listed HP cap". That clause was an EXPECTED FAILURE (the keeper's row O2855) with a row in
// tests/tools/skips.list.ts; ruled a fault against the plan by the lead (ct74, 4:40 PM MT), the cure the
// boss builder's. A plain test beside it asks that the stage met such a touch, so the expected failure
// fails for its own reason and no other.
// CURED (the boss builder's 13317acb, `src/sim/boss/index.ts`: a hit whose weapon is the Keg's word takes
// no opening's bonus, on the open boss, the open giant, the giant open from behind, the open part that
// shares the bar): the clause is a PLAIN test from the head that holds his cure, and its row is out of
// the list. MEASURED here: the boss alone. The giant is READ of his code and held by his own test; the
// LORD is not cured in that head (the lords' builder's, src/sim/boss/lords/frame.ts) and no ride of this
// file meets a lord.
// A FAULT OF MY OWN DESIGN, found Dec 10, 2026, 4:48 PM MT and set right: the expected failure asked the
// cap alone, which only a boss of great health breaks with the bonus. On a tree whose ride sent a smaller
// boss to the opening the hits stood above the plain one and under the cap, and the expected failure
// passed: it rested on a ride's luck. It asks now what the plan says, "No ... opening": the body of an
// open fight takes of the Keg's hit no more than the field SENT (the watch reads the amount the field
// gives `enemies.damage`); and, as before, no hit on it is above the cap. Every hit the opening's bonus
// raises breaks the first, whatever the body's size and whether or not Rot is on it. The stage's hand
// lays for an opening only where the open body's health stands above the plain hit, so that a raise can
// show: the stage meets the clause by its build.
// THE ROT STAGE (the keeper's row O2883 by his mail of Dec 10, 2026, 5:07 PM MT; the lead's ruling ct76 on
// l.124, "Rot can amplify up to the same listed HP cap": Rot's raise on a Keg's hit is OWED, held at the
// class cap, and the game does not give it today; the cure is the rider and field builder's): a fourth
// ride, the level on the bed's first seed to its whole length, whose knight starts with the Blight Curse
// (game-plan/BALANCE-weapons.md, weapon 17: "Rot from rank 1, renewed by each strike"), so that bodies
// show Rot by the stage's build and not by the cards a fighter happened to take. Its hand lays a Keg at
// the knight's feet when none lies loose, the stage's while has run, and a body stands on the screen on
// which the raise could show: of the four classes, to be aimed at, Rot shown on it (`Enemy.shown`), its
// fight not open, its share of health under the cap of its class, its health above the plain hit. That
// such a body takes more than the plain hit was an EXPECTED FAILURE (O2883) with its row until the cure
// (the rider and field builder's ba0ae407, handed in as 698ac0c3 by his mail of Dec 10, 2026, 10:15 PM
// MT) and is a plain test from it on; a plain test beside it asks that the Rot stage met such a hit. The
// Rot stage is asked every other clause too.
// THE WATCH: the field's `collect` is called through a watch that writes nothing: before the call it
// reads every living body (its form, its class of health, its health, whether it may be aimed at,
// whether its circle reaches `state.view`), the knight's health, the props and the Kegs on the field;
// after it the loop's events of the call and the same again; and it reads, on their way, the hits the field
// sends `enemies.damage` within the call (the body's id and the amount), writing nothing. A TOUCH is a call that sent a
// `pickupCollected` of the Keg's kind.
// A PROP THAT FALLS IN THE CALL OF A TOUCH BY ANOTHER LAW (turned Dec 11, 2026, on the enemies' builder's
// reading of the join with his agent/enemies-sapper, the stage on LA1.7, step 12780: this file counted the
// props before and after the call, and one fell there that the Keg did not take). In the same call of
// `collect` the field breaks a prop by two laws of its own (src/sim/field/index.ts): one the knight's body
// circle touches (`collect`, its PICK; `rider_body_radius_L`), and one whose circle reaches the band of a
// locked ring (`clearBand`, `boss_arena_band_L`, the lead's ruling of Dec 6, 2026, 12:53 AM MT); and a
// weapon's hit may ask the field for one within the call (`hitProp`, read on its way by the watch). So
// "no damage to terrain" is asked BY NAME: a prop that stood before the touch under none of the three and
// is gone after it is the Keg's. The three are counted in the telling, asked of nothing here.
// One clause a test: see the tests' own names.
// NOT HELD HERE: a giant open from behind (its opening is its module's own bag, not read here); a part (the field's pick of its pair; tests/sim/field/keg-part.test.ts,
// keg-staff.test.ts, keg-standard.test.ts); that a hit above the plain one is Rot's; what a phase gate
// takes off a hit; a lord (the first land has none); the drop chances and the carriers' mark
// (tests/sim/field/tactical.test.ts); the touch radius; a Keg the cap turns away; what a kill by the Keg
// pays; other levels and lands; anything painted or heard.
// No number of the game is typed: the pairs and the cap are the data's, the levels the table's, the seeds
// the bed's, every count is of what the rides met.
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { proseNumber } from '../../../src/data/index';
import { PICKUP, tacticalCount } from '../../../src/sim/field/index';
import { STEER_GRID, ZOOM_NONE, buildModules, levelId, ticksOf } from '../../../src/sim/index';
import type { Ctx, Enemy, EnemyHit, EnemyHitResult, InputBody, LevelId, Modules, RunStart, SimEvent, State } from '../../../src/sim/index';
import { BED_SEEDS, FightRider, bedRun, data, start } from './bed';
import type { BedRider, BedRun } from './bed';
import { rideLimit } from './limits';

rideLimit();

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;
/** How many of a clause's finds are printed. */
const SAID = TWO + TWO + TWO;

/** l.124, "Against elite, giant, boss and lord respectively ... pairs of max-HP share and HP cap": the classes in the plan's order, and the pairs, read. */
const LARGE: readonly string[] = ['elite', 'giant', 'boss', 'lord'];
const PAIRS = data.numbers('keg_large_hit_by_class');
const shareOf = (cls: string): number => PAIRS[LARGE.indexOf(cls) * TWO]!;
const capOf = (cls: string): number => PAIRS[LARGE.indexOf(cls) * TWO + ONCE]!;
const CAP = data.number('keg_field_cap');
/** The knight's body, by which the field breaks a prop he touches (src/sim/field/index.ts, `collect`, its PICK). */
const BODY = data.number('rider_body_radius_L');
/** The band of a locked ring's wall, in which the field breaks a prop (src/sim/field/index.ts, `clearBand`, the lead's ruling of Dec 6, 2026, 12:53 AM MT). */
const BAND = proseNumber('boss_arena_band_L');
/** The stage's while between two Kegs of its hand: a length the data names, the stage's own choice. */
const WHILE = ticksOf(data.number('food_carrier_fallback_s'));

/** l.124, "ordinary enemies including helpers": the forms that are none of the four classes and no part. */
const ORDINARY: readonly string[] = ['regular', 'event', 'helper', 'child'];
/** The class of the four a body is of, or null: a named elite is an elite; a body whose health is a lord's is a lord. */
function largeOf(form: string, hpClass: string): string | null {
  if (hpClass === 'Lord') return 'lord';
  if (form === 'namedElite') return 'elite';
  return LARGE.includes(form) ? form : null;
}

/** The first land's rows in whose every fight the table names a stronger form; the first of them is ridden. */
const LAND = data.tables.levels[NONE]!;
const LEVELS: readonly LevelId[] = LAND.levels
  .filter((row) => row.fights.length > NONE && row.fights.every((f) => f.strongerForm === true))
  .map((row) => levelId({ land: LAND.number, level: row.level }))
  .slice(NONE, ONCE);

/** True for the body a fight that stands open is open on: the fight's own body, or one of its second bodies (BossFight.open, enemyId, openIds). */
function openBody(state: State, e: Enemy): boolean {
  const fight = state.boss;
  return fight !== null && fight.open && (fight.enemyId === e.id || (fight.openIds ?? []).includes(e.id));
}
const looseKegs = (state: State): { id: number; x: number; y: number }[] => state.field.pickups.filter((p) => p.kind === PICKUP.keg).map((p) => ({ id: p.id, x: p.pos.x, y: p.pos.y }));
const onScreen = (state: State, e: Enemy): boolean => Math.abs(e.pos.x - state.view.x) <= state.view.w / TWO + e.radius && Math.abs(e.pos.y - state.view.y) <= state.view.h / TWO + e.radius;

/**
 * The rider of this file: the bed's fighter, who steers at the nearest loose Keg while one lies on the
 * field and he would steer or say nothing. With no Keg on the field his inputs are the fighter's own. A
 * rider's reading and no rule: he writes nothing.
 */
class KegSeeker implements BedRider {
  private readonly fighter = new FightRider();
  /** The askings he steered at a Keg on. */
  sought = NONE;

  inputs(state: State): InputBody[] {
    const said = this.fighter.inputs(state);
    const steers = said.length === NONE || (said.length === ONCE && said[NONE]!.type === 'steer');
    if (state.run.overlay !== null || !steers) return said;
    const him = state.rider.pos;
    let near: { x: number; y: number } | null = null;
    let least = Number.POSITIVE_INFINITY;
    for (const p of looseKegs(state)) {
      const far = hypot(p.x - him.x, p.y - him.y);
      if (far < least) {
        least = far;
        near = p;
      }
    }
    if (near === null || least === NONE) return said;
    this.sought += ONCE;
    // `+ NONE` so that no minus zero goes into an input, as the bed's steers.
    return [{ type: 'steer', x: Math.round(((near.x - him.x) / least) * STEER_GRID) + NONE, y: Math.round(((near.y - him.y) / least) * STEER_GRID) + NONE }];
  }
}

/** What the watch saw of one ride. */
interface Seen {
  /** The steps a touch was on; the bodies at the touches, by what they were and what became of them. */
  touches: number[]; bodies: Map<string, number>;
  /** Ordinary bodies on the screen at a touch that could be aimed at; bodies of the four classes there, by class; of their hits those of the plain size, above it and under it; those that died of it. */
  ordinary: number; large: Map<string, number>; plainHit: number; above: number; under: number; died: number;
  /** Bodies off the screen at a touch, and of them those gone in the step and those another's hit told in the call hurt (no hit of the Keg); bodies on it that could not be aimed at; parts on it; touches that told more than one Keg; the most Kegs the field held, reserved and loose. */
  off: number; offGone: number; offOther: number; warded: number; parts: number; twice: number; most: number;
  /** Kegs that were not on the field before a call of `collect` and lie loose after it (a drop of that call: a carrier the call killed, a prop the knight's touch broke), and the steps of the touches whose call left one. */
  born: number; bornAt: number[];
  /** Props gone in the call of a touch by a law that is not the Keg's: one the knight's own body touched before it; one in the band of a locked ring before it; one a weapon's hit asked the field for within the call (`hitProp`). */
  broke: number; banded: number; struck: number;
  /** Hits of the Keg on the body of a fight that stood open at the touch, and of them those on a body whose health stood above what the field sent; hits that took the last of a body's health, less than the plain hit. */
  openMet: number; openRoom: number; last: number;
  /** Hits on a body of the four classes that showed Rot, its fight not open, and of them those above the plain hit: told, asked of no clause. */
  rotMet: number; rotAbove: number;
  /** Hits on a body on which Rot's raise could show: Rot shown, its fight not open, its share of health under the cap, its health above the plain hit. */
  rotRoom: number;
  /** The clauses' finds, each a line. */
  kills: string[]; hits: string[]; size: string[]; openSize: string[]; openTook: string[]; rotPlain: string[]; sent: string[]; plain: string[]; left: string[]; friend: string[]; terrain: string[]; taken: string[]; lies: string[]; cap: string[];
}
function bump(map: Map<string, number>, key: string): void {
  map.set(key, (map.get(key) ?? NONE) + ONCE);
}

/** The real modules with the watch on the field's `collect`. It calls the real one with what it was given and writes nothing of the state. */
function watched(): { modules: Modules; seen: Seen } {
  const real = buildModules();
  const seen: Seen = {
    touches: [], bodies: new Map(), ordinary: NONE, large: new Map(), plainHit: NONE, above: NONE, under: NONE, died: NONE,
    off: NONE, offGone: NONE, offOther: NONE, warded: NONE, parts: NONE, twice: NONE, most: NONE, born: NONE, bornAt: [], broke: NONE, banded: NONE, struck: NONE, openMet: NONE, openRoom: NONE, last: NONE, rotMet: NONE, rotAbove: NONE, rotRoom: NONE,
    kills: [], hits: [], size: [], openSize: [], openTook: [], rotPlain: [], sent: [], plain: [], left: [], friend: [], terrain: [], taken: [], lies: [], cap: [],
  };
  /** The loose Kegs after the last call; the Keg's hits the field sent within the call that runs, by the body's id. */
  let lay = new Map<number, string>();
  let sends: Map<number, number[]> | null = null;
  /** The props a weapon's hit asked the field to break within the call that runs. */
  let struck: Set<number> | null = null;
  const modules: Modules = {
    ...real,
    enemies: {
      ...real.enemies,
      damage(state: State, ctx: Ctx, hit: EnemyHit): EnemyHitResult {
        if (sends !== null && hit.weapon === PICKUP.keg) sends.set(hit.enemyId, [...(sends.get(hit.enemyId) ?? []), hit.amount]);
        return real.enemies.damage(state, ctx, hit);
      },
    },
    field: {
      ...real.field,
      hitProp(...args: Parameters<NonNullable<Modules['field']['hitProp']>>): boolean {
        const [, , prop] = args;
        struck?.add(prop);
        return real.field.hitProp?.(...args) ?? false;
      },
      collect(state: State, ctx: Ctx): void {
        // The loop's list of the step's events, read and not written; with none to read no touch is seen.
        const sent = (ctx as Ctx & { events?: readonly SimEvent[] }).events ?? [];
        const from = sent.length;
        const tick = state.clock.tick;
        const before = state.enemies.filter((e) => !e.gone).map((e) => ({ id: e.id, form: e.form, hpClass: e.hpClass, hp: e.hp, maxHp: e.maxHp, aimed: e.targetable, on: onScreen(state, e), open: openBody(state, e), rot: (e.shown ?? []).includes('rot') }));
        const knight = state.rider.hp;
        // The props that stand, and of each whether one of the field's own two laws breaks it in this call, by the
        // field's own sums (src/sim/field/index.ts): the knight's body circle touches it (`collect`, its PICK: "a
        // prop breaks when the rider's body circle touches it"), or its circle reaches the band of a locked ring
        // (`clearBand`, called first in `collect`). Neither the knight nor a ring moves within the call.
        const ring = state.boss?.ring;
        const props = state.field.props.map((p) => {
          const [dx, dy, r] = [p.pos.x - state.rider.pos.x, p.pos.y - state.rider.pos.y, BODY + p.radius];
          const off = ring && ring.locked ? Math.sqrt((p.pos.x - ring.x) * (p.pos.x - ring.x) + (p.pos.y - ring.y) * (p.pos.y - ring.y)) : null;
          return { id: p.id, touched: dx * dx + dy * dy <= r * r, banded: off !== null && ring != null && off + p.radius > ring.r && off - p.radius < ring.r + BAND };
        });
        const loose = looseKegs(state);
        // A Keg that lay loose after the last call lies where it lay.
        for (const p of loose) {
          const was = lay.get(p.id);
          if (was !== undefined && was !== `${p.x},${p.y}`) seen.lies.push(`the step ${tick}: the Keg ${p.id} lay at ${was} and lies at ${p.x},${p.y}`);
        }
        for (const [id, was] of lay) if (!loose.some((p) => p.id === id)) seen.lies.push(`the step ${tick}: the Keg ${id} that lay at ${was} is gone with no touch`);
        const all = tacticalCount(state, PICKUP.keg);
        seen.most = Math.max(seen.most, all);
        if (all > CAP) seen.cap.push(`the step ${tick}: the field holds ${all} Kegs, reserved and loose; the cap is ${CAP}`);

        sends = new Map();
        struck = new Set();
        real.field.collect(state, ctx);
        const sentTo = sends;
        const hitIn = struck;
        sends = null;
        struck = null;

        const news = sent.slice(from);
        const told = news.filter((event) => event.type === 'pickupCollected' && event.kind === PICKUP.keg).length;
        const after = looseKegs(state);
        lay = new Map(after.map((p) => [p.id, `${p.x},${p.y}`]));
        // THE COUNT IS BY NAME (set right Dec 10, 2026, on the boss builder's finding of 5:21 PM MT): a Keg the call
        // itself dropped is new after it and is no Keg not taken; the taken are those that lay before and are gone.
        const went = loose.filter((p) => !after.some((q) => q.id === p.id));
        const born = after.filter((q) => !loose.some((p) => p.id === q.id));
        seen.born += born.length;
        if (told === NONE) {
          if (went.length > NONE) seen.taken.push(`the step ${tick}: the Kegs ${went.map((p) => p.id).join(', ')} lay loose before the call and are gone after it, and no touch was told`);
          return;
        }
        seen.touches.push(tick);
        if (told > ONCE) seen.twice += ONCE;
        if (born.length > NONE) seen.bornAt.push(tick);
        if (went.length !== told) seen.taken.push(`the step ${tick}: the touch told ${told} of the Keg; of the ${loose.length} that lay loose before it ${went.length} are gone after it (new in the call: ${born.length})`);
        if (state.rider.hp < knight) seen.friend.push(`the step ${tick}: the knight's health was ${knight} before the touch and is ${state.rider.hp} after`);
        // "No damage to terrain": a prop gone in the call fell by one of the field's two laws or by a weapon's hit told through `hitProp`, each counted; any other is the Keg's.
        const fell = props.filter((p) => !state.field.props.some((q) => q.id === p.id));
        seen.banded += fell.filter((p) => p.banded).length;
        seen.broke += fell.filter((p) => !p.banded && p.touched).length;
        seen.struck += fell.filter((p) => !p.banded && !p.touched && hitIn.has(p.id)).length;
        const bare = fell.filter((p) => !p.banded && !p.touched && !hitIn.has(p.id));
        if (bare.length > NONE) seen.terrain.push(`the step ${tick}: the props ${bare.map((p) => p.id).join(', ')} stood before the touch, out of the reach of the knight's own body and of the band of a locked ring, no weapon's hit asked the field for them within the call, and they are gone after it (${props.length} stood before it, ${state.field.props.length} after)`);
        for (const b of before) {
          const e = state.enemies.find((x) => x.id === b.id);
          const gone = e === undefined || e.gone;
          const blows = news.flatMap((event) => (event.type === 'enemyHit' && event.id === b.id && event.weapon === PICKUP.keg ? [event] : []));
          const who = `the step ${tick}, body ${b.id}, ${b.form}`;
          const cls = largeOf(b.form, b.hpClass);
          if (!b.on || !b.aimed) {
            // Off the screen, or not to be aimed at: the Keg's hit is not for it.
            if (b.on) seen.warded += ONCE;
            else {
              seen.off += ONCE;
              if (gone) seen.offGone += ONCE;
            }
            bump(seen.bodies, `${b.form} ${b.on ? 'on the screen, not to be aimed at' : 'off the screen'}: ${gone ? 'gone in the step' : 'left'}`);
            if (blows.length > NONE) seen.left.push(`${who}, ${b.on ? 'not to be aimed at' : 'off the screen'}: ${blows.length} hits of the Keg`);
            else if (!gone && e.hp < b.hp) {
              // SET RIGHT Dec 10, 2026, 9:28 PM MT (the landing builder's red of the fifth round's join, l.542; the
              // clause was wider than the plan and stood by the ride's luck): the Keg's hit is not for this body, and
              // ANOTHER'S hit told in the same call is no hit of the Keg. A Sapper the Keg kills on the screen pops at
              // once (game-plan/ENEMIES-behaviours.md l.300-305, Dead Fuse: "On lethal damage ... Works even if
              // unarmed", "no wait for the first blast", "Heavy to enemies only"), and its blast reaches a body off the
              // screen. So the find is health lost BEYOND the hits told to this body in the call that are not the Keg's.
              const others = news.flatMap((event) => (event.type === 'enemyHit' && event.id === b.id && event.weapon !== PICKUP.keg ? [event] : []));
              // What its health is by the told hits alone, taken in their order; a hair of the floats' own, no number of the game.
              const rest = others.reduce((hp, blow) => hp - blow.amount, b.hp);
              const hair = Number.EPSILON * b.maxHp * (others.length + ONCE);
              if (others.length > NONE && !b.on) seen.offOther += ONCE;
              if (e.hp < rest - hair) seen.left.push(`${who}, ${b.on ? 'not to be aimed at' : 'off the screen'}: its health was ${b.hp} and is ${e.hp}${others.length > NONE ? `; the hits told to it in the call that are not the Keg's: ${others.map((blow) => blow.amount).join(', ')}` : ''}`);
            }
          } else if (b.form === 'part') {
            seen.parts += ONCE;
            bump(seen.bodies, `part on the screen: ${gone ? 'gone in the step' : `${blows.length} hits`}`);
          } else if (cls === null) {
            seen.ordinary += ONCE;
            bump(seen.bodies, `${b.form} on the screen: ${gone ? 'killed' : 'left'}`);
            if (!gone) seen.kills.push(`${who}, on the screen, to be aimed at, health ${b.hp}: it lives after the touch with health ${e.hp}`);
            if (!ORDINARY.includes(b.form)) seen.kills.push(`${who}: a form this file does not know as ordinary`);
          } else {
            bump(seen.large, cls);
            bump(seen.bodies, `${b.form} on the screen: ${blows.length} hits${gone ? ', gone in the step' : ''}`);
            if (gone) seen.died += ONCE;
            // One hit a Keg, and none of it a crit, a Smite or a spent Shock.
            if (blows.length !== told) seen.hits.push(`${who}, on the screen, to be aimed at: ${blows.length} hits of the Keg for ${told} told`);
            const plain = Math.min(b.maxHp * shareOf(cls), capOf(cls));
            // The finds of a hit's size go to the open fight's own clause where the fight stood open.
            const sized = b.open ? seen.openSize : seen.size;
            const stood = b.open ? ', its fight open' : '';
            // What the field sent this body: one hit a Keg, at least the plain one and at most the cap.
            const gave = sentTo.get(b.id) ?? [];
            if (gave.length !== blows.length) seen.sent.push(`${who}: the field sent ${gave.length} hits of the Keg and ${blows.length} were told`);
            for (const amount of gave) if (amount < plain || amount > capOf(cls)) seen.sent.push(`${who}, its greatest health ${b.maxHp}: the field sent a hit of ${amount}; the plain hit is ${plain}, the cap ${capOf(cls)}`);
            blows.forEach((blow, i) => {
              const given = gave[i];
              if (b.open && given !== undefined) {
                // "No ... opening": the open body takes no more than was sent.
                if (b.hp > given) seen.openRoom += ONCE;
                if (blow.amount > given) seen.openTook.push(`${who}, its fight open, its greatest health ${b.maxHp}, its health ${b.hp}: the field sent ${given} and the body took ${blow.amount}`);
              }
              if (b.rot && !b.open) {
                seen.rotMet += ONCE;
                if (blow.amount > plain) seen.rotAbove += ONCE;
                if (b.maxHp * shareOf(cls) < capOf(cls) && b.hp > plain) {
                  // "Rot can amplify up to the same listed HP cap": the raise is owed where it can show.
                  seen.rotRoom += ONCE;
                  if (!(blow.amount > plain)) seen.rotPlain.push(`${who}, Rot shown on it, its fight not open, its greatest health ${b.maxHp}, its health ${b.hp}: a hit of ${blow.amount}; the plain hit is ${plain}, the cap ${capOf(cls)}`);
                }
              }
              if (b.open) seen.openMet += ONCE;
              if (blow.crit || blow.smite === true || blow.shockSpent === true) seen.hits.push(`${who}: a hit of the Keg with ${blow.crit ? 'a crit' : blow.smite === true ? 'a Smite' : 'a spent Shock'}`);
              if (blow.amount > capOf(cls)) sized.push(`${who}${stood}, its greatest health ${b.maxHp}: a hit of ${blow.amount}; the cap of ${cls === 'elite' ? 'an' : 'a'} ${cls} is ${capOf(cls)}`);
              if (blow.amount === plain) seen.plainHit += ONCE;
              else if (blow.amount > plain) seen.above += ONCE;
              else if (gone && blows.length === ONCE && blow.amount === b.hp) {
                // The body had less health than the plain hit: the hit is told as what it took, the last of it.
                seen.last += ONCE;
              } else {
                seen.under += ONCE;
                seen.plain.push(`${who}, its greatest health ${b.maxHp}, its health ${b.hp}: a hit of ${blow.amount}; the plain hit is ${plain}`);
              }
            });
            // What it lost is no more than the cap a Keg.
            if (!gone && b.hp - e.hp > told * capOf(cls)) sized.push(`${who}${stood}: its health was ${b.hp} and is ${e.hp}; the cap of its class is ${capOf(cls)} a Keg`);
          }
        }
      },
    },
  };
  return { modules, seen };
}

/** What the hand did: the Kegs it asked the field to put down, those the field put none down for, and those it put down for an opening. */
interface Hand { lays: number; refused: number; openings: number }
/**
 * The stage: the watch, and the test's hand that puts a Keg at the knight's feet by the contract's door
 * (`field.place`) just before the field's `collect`: one when no Keg lies loose, a body it could hit
 * stands on the screen, and the stage's while has run since its last; and one at once when a fight stands
 * open with its body on the screen and that body's health above the plain hit, once an opening, asked
 * again on each step until the field puts it down.
 */
function staged(): { modules: Modules; seen: Seen; hand: Hand } {
  const watch = watched();
  const base = watch.modules;
  const hand: Hand = { lays: NONE, refused: NONE, openings: NONE };
  /** The step the hand may lay on next; whether it has put one down for the opening that stands. */
  let next = NONE;
  let served = false;
  const modules: Modules = {
    ...base,
    field: {
      ...base.field,
      collect(state: State, ctx: Ctx): void {
        const tick = state.clock.tick;
        const free = state.run.phase === 'live' && state.rider.hp > NONE && looseKegs(state).length === NONE;
        // An opening is the hand's only where the open body's health stands above the plain hit of its class: a raise can show there.
        const open = state.enemies.some((e) => {
          const cls = largeOf(e.form, e.hpClass);
          return !e.gone && e.targetable && onScreen(state, e) && openBody(state, e) && cls !== null && e.hp > Math.min(e.maxHp * shareOf(cls), capOf(cls));
        });
        if (!open) served = false;
        const due = tick >= next && state.enemies.some((e) => !e.gone && e.targetable && onScreen(state, e));
        if (free && (due || (open && !served))) {
          hand.lays += ONCE;
          base.field.place(state, ctx, { kind: 'pickup', pos: { x: state.rider.pos.x, y: state.rider.pos.y }, pickup: PICKUP.keg, amount: NONE });
          if (looseKegs(state).length === NONE) hand.refused += ONCE;
          else if (open && !served) {
            served = true;
            hand.openings += ONCE;
          }
          if (due) next = tick + WHILE;
        }
        base.field.collect(state, ctx);
      },
    },
  };
  return { modules, seen: watch.seen, hand };
}

/** The plan's weapon that lays Rot "from rank 1, renewed by each strike" (BALANCE-weapons.md, weapon 17, the Blight Curse): the Rot stage's starter, a name of the data. */
const ROT_STARTER = 'blight_curse';
/** True for a body on which Rot's raise of a Keg's hit could show: on the screen, to be aimed at, of the four classes, Rot shown, its fight not open, its share of health under the cap of its class, its health above the plain hit. */
function rotBody(state: State, e: Enemy): boolean {
  const cls = largeOf(e.form, e.hpClass);
  if (e.gone || !e.targetable || !onScreen(state, e) || cls === null || e.form === 'part' || openBody(state, e) || !(e.shown ?? []).includes('rot')) return false;
  const raw = e.maxHp * shareOf(cls);
  return raw < capOf(cls) && e.hp > raw;
}
/**
 * The Rot stage: the watch, and the test's hand that puts a Keg at the knight's feet by the contract's door
 * just before the field's `collect`, when no Keg lies loose, the stage's while has run since its last, and
 * a body stands on the screen on which Rot's raise could show (`rotBody`). `openings` stays nought.
 */
function rotStaged(): { modules: Modules; seen: Seen; hand: Hand } {
  const watch = watched();
  const base = watch.modules;
  const hand: Hand = { lays: NONE, refused: NONE, openings: NONE };
  let next = NONE;
  const modules: Modules = {
    ...base,
    field: {
      ...base.field,
      collect(state: State, ctx: Ctx): void {
        const tick = state.clock.tick;
        if (state.run.phase === 'live' && state.rider.hp > NONE && looseKegs(state).length === NONE && tick >= next && state.enemies.some((e) => rotBody(state, e))) {
          hand.lays += ONCE;
          base.field.place(state, ctx, { kind: 'pickup', pos: { x: state.rider.pos.x, y: state.rider.pos.y }, pickup: PICKUP.keg, amount: NONE });
          if (looseKegs(state).length === NONE) hand.refused += ONCE;
          else next = tick + WHILE;
        }
        base.field.collect(state, ctx);
      },
    },
  };
  return { modules, seen: watch.seen, hand };
}

/** The bed's start with a level in its place, no save's first run, a view of 1 by name, the knight kept alive. */
function startOn(level: LevelId): RunStart {
  return { ...start, level, firstRun: false, keptAlive: true, fieldZoomStart: ZOOM_NONE };
}
/** The steps of a ride: a half of the level's length; of the stage: the whole of it. Bounds, not figures of the rule. */
function watchOf(level: LevelId): number {
  return Math.floor(ticksOf(data.level(level).lengthS) / TWO);
}
function stageOf(level: LevelId): number {
  return ticksOf(data.level(level).lengthS);
}

/** The rides: each level on each seed of the bed, the seeker, behind the watch. */
const RIDES = LEVELS.flatMap((level) => BED_SEEDS.map((seed) => {
  const watch = watched();
  const rider = new KegSeeker();
  const run = bedRun(`a Keg on ${level}, the seeker, seed ${seed}`, seed, rider, { start: startOn(level), capSteps: watchOf(level), modules: watch.modules });
  return { level, seed, seen: watch.seen, run, sought: rider.sought };
}));
/** The last ride again on the plain modules, ridden once. */
let plain: BedRun | null = null;
function plainOf(): BedRun {
  const last = RIDES[RIDES.length - ONCE]!;
  plain ??= bedRun(`the same ride on the plain modules, ${last.level}, seed ${last.seed}`, last.seed, new KegSeeker(), { start: startOn(last.level), capSteps: watchOf(last.level) });
  return plain;
}
/** The stage: the level on the bed's first seed, the seeker, its whole length, the test's hand laying Kegs. */
const STAGE = (() => {
  const level = LEVELS[NONE]!;
  const seed = BED_SEEDS[NONE]!;
  const stage = staged();
  const rider = new KegSeeker();
  const run = bedRun(`a Keg laid by the test's hand on ${level}, the seeker, seed ${seed}`, seed, rider, { start: startOn(level), capSteps: stageOf(level), modules: stage.modules });
  return { level, seed, seen: stage.seen, hand: stage.hand, run, sought: rider.sought };
})();
/** The Rot stage: the level on the bed's first seed, the seeker with the Blight Curse for his starter, its whole length, the hand laying where Rot's raise could show. */
const ROT_STAGE = (() => {
  const level = LEVELS[NONE]!;
  const seed = BED_SEEDS[NONE]!;
  const stage = rotStaged();
  const rider = new KegSeeker();
  const begin: RunStart = { ...startOn(level), loadout: { ...start.loadout, starter: ROT_STARTER } };
  const run = bedRun(`a Keg laid where Rot stands, on ${level}, the seeker with ${ROT_STARTER}, seed ${seed}`, seed, rider, { start: begin, capSteps: stageOf(level), modules: stage.modules });
  return { level, seed, seen: stage.seen, hand: stage.hand, run, sought: rider.sought };
})();
/** A ride's line of what it met. */
function lineOf(name: string, steps: number, sought: number, s: Seen): string {
  return `${name}: ${steps} steps, ${sought} askings steered at a Keg; touches ${s.touches.length} (of more than one Keg ${s.twice}; Kegs new in a call ${s.born}, props gone in the call of a touch: by the knight's own body ${s.broke}, in the band of a locked ring ${s.banded}, by a weapon's hit ${s.struck}; Kegs new at a touch on the steps ${s.bornAt.slice(NONE, SAID).join(', ') || 'none'}), the first on the steps ${s.touches.slice(NONE, SAID).join(', ') || 'none'}; ordinary bodies on the screen at a touch ${s.ordinary}; of the four classes ${[...s.large].map(([k, v]) => `${k} ${v}`).join(', ') || 'none'} (hits of the plain size ${s.plainHit}, above it ${s.above}, under it ${s.under}, the last of a body's health ${s.last}; on the body of an open fight ${s.openMet}, of them with health above what was sent ${s.openRoom}; on a body that showed Rot, its fight not open ${s.rotMet}, above the plain hit ${s.rotAbove}, where Rot's raise could show ${s.rotRoom}; gone in the step ${s.died}); off the screen ${s.off} (gone in the step ${s.offGone}); on it and not to be aimed at ${s.warded}; parts ${s.parts}; the most Kegs on the field ${s.most}; the bodies at the touches: ${[...s.bodies].sort().map(([k, v]) => `${k} x${v}`).join('; ') || 'none'}`;
}
/** The finds of a clause, of the rides and of the stage. */
const finds = (of: (seen: Seen) => string[]): string => [
  ...RIDES.flatMap((ride) => of(ride.seen).slice(NONE, SAID).map((line) => `${ride.level}, seed ${ride.seed}: ${line}`)),
  ...of(STAGE.seen).slice(NONE, SAID).map((line) => `the stage: ${line}`),
  ...of(ROT_STAGE.seen).slice(NONE, SAID).map((line) => `the Rot stage: ${line}`),
].join('\n');

describe('the Powder Keg on the real loop: its touch kills the ordinary bodies on the screen and sends the four classes one capped hit', () => {
  it('the table of the first land names a level in whose every fight a stronger form comes, and the data has a pair for each of the four classes, each a share and a cap above nothing', () => {
    expect(LEVELS.length).toBeGreaterThan(NONE);
    expect(PAIRS.length).toBe(LARGE.length * TWO);
    for (const cls of LARGE) {
      expect(shareOf(cls), cls).toBeGreaterThan(NONE);
      expect(capOf(cls), cls).toBeGreaterThan(NONE);
    }
    expect(CAP).toBeGreaterThan(NONE);
    expect(WHILE).toBeGreaterThan(NONE);
  });

  describe.each(RIDES)('$level, seed $seed', (ride) => {
    it('the ride ran its steps, and the bed\'s guards find no fault', () => {
      console.log(lineOf(`${ride.level}, seed ${ride.seed}`, ride.run.steps, ride.sought, ride.seen));
      expect(ride.run.steps).toBe(watchOf(ride.level));
      expect(ride.run.faults.slice(NONE, SAID).join('\n')).toBe('');
      expect(ride.run.faultCount).toBe(NONE);
    });
  });

  it('the stage is whole: it ran, the hand laid, every Keg it laid was touched, ordinary bodies stood on the screen at a touch, and bodies stood off it', () => {
    const s = STAGE.seen;
    console.log(lineOf(`the stage on ${STAGE.level}, seed ${STAGE.seed}: the hand asked ${STAGE.hand.lays}, the field put none down for ${STAGE.hand.refused}, ${STAGE.hand.openings} put down for an opening`, STAGE.run.steps, STAGE.sought, s));
    expect(STAGE.run.steps).toBeGreaterThan(NONE);
    expect(STAGE.hand.lays).toBeGreaterThan(NONE);
    expect(s.touches.length).toBeGreaterThanOrEqual(STAGE.hand.lays - STAGE.hand.refused);
    expect(s.ordinary).toBeGreaterThan(NONE);
    expect(s.off).toBeGreaterThan(NONE);
  });

  it('l.124, "Kills visible ordinary enemies including helpers": at a touch every living body on the screen that may be aimed at and is of none of the four classes, and no part, is gone in that step', () => {
    expect(finds((s) => s.kills)).toBe('');
  });

  it('l.124, "Send one pickup hit ... No crit, opening, Shock or Smite": at a touch every body of the four classes on the screen that may be aimed at takes one hit of the Keg for each Keg told, none a crit, a Smite or a spent Shock', () => {
    expect(finds((s) => s.hits)).toBe('');
  });

  it('l.124, "pairs of max-HP share and HP cap ... Rot can amplify up to the same listed HP cap": on a body whose fight does not stand open no hit of the Keg is above the cap of the body\'s class, and no such body loses more than the cap a Keg', () => {
    expect(finds((s) => s.size)).toBe('');
  });

  it('the stage met, by its build, a hit of the Keg on the body of a fight that stood open, a body whose health stood above what the field sent', () => {
    // Told, for the record of O2855: what the field sent an open body and what the body took.
    console.log(`the stage's open bodies: ${STAGE.seen.openTook.slice(NONE, SAID).join('; ') || 'none took more than was sent'}`);
    expect(STAGE.hand.openings).toBeGreaterThan(NONE);
    expect(STAGE.seen.openRoom).toBeGreaterThan(NONE);
  });

  it(`l.124, "No crit, opening, Shock or Smite ... up to the same listed HP cap" (O2855, found by this file Dec 10, 2026, 4:17 PM MT; cured by the boss builder's 13317acb for the boss, the giant and the part that shares the bar; a plain test since Dec 10, 2026): the body of a fight that stands open takes of a hit of the Keg no more than the field sent; and on such a body no hit is above the cap of its class`, () => {
    expect(finds((s) => s.openTook)).toBe('');
    expect(finds((s) => s.openSize)).toBe('');
  });

  it('the Rot stage is whole: it ran, its knight started with the weapon that lays Rot, and the hand laid', () => {
    console.log(lineOf(`the Rot stage on ${ROT_STAGE.level}, seed ${ROT_STAGE.seed}, the starter ${ROT_STARTER}: the hand asked ${ROT_STAGE.hand.lays}, the field put none down for ${ROT_STAGE.hand.refused}`, ROT_STAGE.run.steps, ROT_STAGE.sought, ROT_STAGE.seen));
    expect(ROT_STAGE.run.steps).toBeGreaterThan(NONE);
    expect(ROT_STAGE.hand.lays).toBeGreaterThan(ROT_STAGE.hand.refused);
  });

  it('the Rot stage met, by its build, a hit of the Keg on a body of the four classes on which Rot\'s raise could show', () => {
    expect(ROT_STAGE.seen.rotRoom).toBeGreaterThan(NONE);
  });

  it(`O2883 (the keeper's row by his mail of Dec 10, 2026, 5:07 PM MT; the lead's ruling ct76 of 5:07 PM MT; cured by the rider and field builder's ba0ae407): l.124, "Rot can amplify up to the same listed HP cap": a body of the four classes that shows Rot, its fight not open, its share of health under the cap of its class and its health above the plain hit, takes of a hit of the Keg more than the plain one`, () => {
    expect(finds((s) => s.rotPlain)).toBe('');
  });

  it('l.124, "Send one pickup hit of `min(current_max_HP x share, HP cap)` ... Rot can amplify up to the same listed HP cap": the field sends a body of the four classes one hit a Keg, at least the plain one and at most the cap of its class', () => {
    expect(finds((s) => s.sent)).toBe('');
  });

  it('l.124, "`min(current_max_HP x share, HP cap)`": no hit of the Keg is under the plain one, the share of the body\'s greatest health or the cap, but one that took the last of a body\'s health', () => {
    expect(finds((s) => s.plain)).toBe('');
  });

  it('l.124, "visible", "Warded/untargetable bodies ignore the hit": at a touch no body off the screen and none that may not be aimed at takes a hit of the Keg, and none loses health beyond the hits told to it in that call that are not the Keg\'s (ENEMIES-behaviours.md l.300-305: the Dead Fuse of a Sapper the Keg killed)', () => {
    // Told, asked of no clause: a ride meets such a blast by luck.
    console.log(`the stage's bodies off the screen that another's hit hurt in the call of a touch: ${STAGE.seen.offOther}`);
    expect(finds((s) => s.left)).toBe('');
  });

  it('l.124, "no damage to terrain or friendly units": a touch lowers the knight\'s health by nothing and takes no prop from the field: one that falls in its call falls by the field\'s own law of the knight\'s body or of a locked ring\'s band, or by a weapon\'s hit', () => {
    expect(finds((s) => s.friend)).toBe('');
    expect(finds((s) => s.terrain)).toBe('');
  });

  it('l.118, "Drops stay until taken": a touch takes from the field the Kegs it tells, as many of those that lay there before it, no Keg leaves it with no touch, and one that lies loose lies where it lay', () => {
    expect(finds((s) => s.taken)).toBe('');
    expect(finds((s) => s.lies)).toBe('');
  });

  it('l.124, "`keg_field_cap` = 2 reserved+loose": on no step does the field hold more Kegs, reserved and loose, than the cap', () => {
    expect(finds((s) => s.cap)).toBe('');
  });

  it('the watch moved nothing: the last ride on the plain modules ends as the watched one', () => {
    const last = RIDES[RIDES.length - ONCE]!;
    expect(plainOf().hash).toBe(last.run.hash);
    expect(plainOf().steps).toBe(last.run.steps);
  });
});
