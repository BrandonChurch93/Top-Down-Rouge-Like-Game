// The hand of a ride that meets one named elite of Land 7 on the real loop, shared by the land's tests of an
// elite's card (huntsman-snap.test.ts, countess-echo.test.ts).
//
// THE HAND, as tests/sim/boss/lords/ride-suite.ts has it: the real loop with every real module of the
// registry; the wave's clock is put one tick before the second the data gives the elite's slot and the fights
// before it are marked done; the knight has not ridden those minutes, so LEVELS levels are given him through
// the real cards.gainXp, each hand answered by the bed's rider. Before every tick: his health is filled; the
// elite's health is filled, so that his weapons do not fell it; and the safety after a hit is put out, so
// that a hit of a wave's body does not turn a hit of the card away (src/sim/rider/index.ts, ruling O13:
// "safetyUntil turns away every hit"; MEASURED in the report, LAND-7 6). What is read is then the card alone.
//
// HIS SHIELD (the Iron Bulwark, which the levels given put in his build): THE LEAD'S RULING of Dec 10, 2026, rows
// O2717 and O2720 (game-plan/ENEMIES-behaviours.md l.246, l.257; game-plan/BALANCE-weapons.md l.572), as the
// rider and field's builder mailed it to this land at 2:49 PM MT: "a hit the Iron Bulwark turns into 0 is a
// landed hit of 0: the shot or the cast's marks are spent as on a landed hit". Such a hit sends no riderHit, so
// a ride that reads a card's hurts alone would read a lunge or a pulse the shield turned as one that missed.
// The shield is therefore seen at ONE DOOR of the real modules, the weapons' `block` (the contract builder's way
// in tests/sim/integration/single-bolt-ride.test.ts): the door calls the real one, hands its answer on and
// writes down each hit it turned. Nothing of the ride moves by it.
//
// No number of the game is typed here: each is asked of the data by its name.
import { hudOverGround, levelId, ticksOf } from '../../../src/sim/contract/index';
import type { DataId, InputBody, LevelId, Modules, RiderHit, State } from '../../../src/sim/contract/index';
import { eliteSlots } from '../../../src/sim/director/plan-of-level';
import { STEER_GRID, buildModules, createSim } from '../../../src/sim/index';
import type { Sim } from '../../../src/sim/index';
import type { RideWindow } from '../../../bots/levels-ride';
import { AwayRider, BED_SEEDS, data, start } from '../../sim/integration/bed';
import { land } from './ride';

/** The test's own choices, no numbers of the game: the levels given (ride-suite.ts's), the bed's cap row. */
const LEVELS = 30;
const CAP_ROW = 'computer';

export const SAY = process.env['LA7_SAY'] !== undefined;
export const SEEDS = BED_SEEDS.map((seed) => ({ seed, name: `seed ${seed}` }));
/** The rules hurt the knight where a shape reaches the circle of his hurt radius (the data's name). */
export const HURT = data.number('rider_hurt_radius_L');
const VETERAN_FROM = data.number('elite_veteran_from_level');
const PAINT = data.number('mark_paint_outset_L');

/** Where a ride meets an elite: the level, and the second of the wave's clock the data gives its slot. */
export interface Meeting {
  level: LevelId;
  atS: number;
}

/** Every level of the land, of the veteran's or of those under them, whose slots hold the body, in the land's order. */
export function meetingsOf(body: DataId, veteran: boolean): Meeting[] {
  const out: Meeting[] = [];
  for (const row of land.levels) {
    if ((row.level >= VETERAN_FROM) !== veteran) continue;
    const level = levelId({ land: land.number, level: row.level });
    const of = data.level(level);
    const slot = eliteSlots(data, of).findIndex((s) => s.body === body);
    const atS = slot < 0 ? undefined : of.eliteTimesS[slot];
    if (atS !== undefined) out.push({ level, atS });
  }
  return out;
}

/**
 * The first of them. (The first, not the one of the earliest slot: MEASURED Dec 9, 2026, the Huntsman's
 * earliest slot of a veteran's level is the land's last level, where he is gone from the field some 70 s
 * after he came.)
 */
export function meetingOf(body: DataId, veteran: boolean): Meeting {
  const first = meetingsOf(body, veteran)[0];
  if (first === undefined) throw new Error(`no level of land ${land.number} ${veteran ? 'from' : 'under'} level ${VETERAN_FROM} holds ${body}`);
  return first;
}

/** The one of them on which the body arrives first by the data (the echo file's choice). */
export function earliestOf(body: DataId, veteran: boolean): Meeting {
  const all = meetingsOf(body, veteran);
  const best = all.reduce<Meeting | undefined>((b, m) => (b === undefined || m.atS < b.atS ? m : b), undefined);
  if (best === undefined) throw new Error(`no level of land ${land.number} ${veteran ? 'from' : 'under'} level ${VETERAN_FROM} holds ${body}`);
  return best;
}

/** One steer toward a way; a stand where the way has no length. */
export const steer = (x: number, y: number): InputBody[] => {
  const d = Math.hypot(x, y);
  // `+ 0`: no minus zero goes into an input (as the bed's riders have it).
  return d > 0 ? [{ type: 'steer', x: Math.round((x / d) * STEER_GRID) + 0, y: Math.round((y / d) * STEER_GRID) + 0 }] : [{ type: 'steer', x: 0, y: 0 }];
};

/** A steer to a place, or a stand once he is as near it as `slack`. */
export const rideTo = (state: State, to: { x: number; y: number }, slack: number): InputBody[] => {
  const at = state.rider.pos;
  return Math.hypot(to.x - at.x, to.y - at.y) > slack ? steer(to.x - at.x, to.y - at.y) : steer(0, 0);
};

/** A window other than the bed's: its view and its cap row, as bots/levels-ride.ts's rideWindows gives them. */
export type Window = Pick<RideWindow, 'view' | 'capRow'>;

/** A ride begun: the sim (on the bed's window where none is given), the bed's rider, the guard of its length. */
export interface Begun {
  sim: Sim;
  bed: AwayRider;
  /** The level's own length in ticks: no ride goes on past it. */
  cap: number;
  /** Every hit his shield turned, in the ride's order: what a step adds to it are that step's. */
  turned: Turned[];
}

/** A hit his shield turned (the Iron Bulwark's block): the body it names, the attack's name on its card, its class. */
export interface Turned {
  from: number;
  attack: string;
  cls: RiderHit['class'];
}

/** The real modules behind one door, the weapons' `block`: every hit it turned is written down, its answer handed on. */
function shielded(): { modules: Modules; turned: Turned[] } {
  const real = buildModules();
  const turned: Turned[] = [];
  const realBlock = real.weapons.block;
  if (realBlock === undefined) return { modules: real, turned };
  return {
    modules: {
      ...real,
      weapons: {
        ...real.weapons,
        block(state, ctx, hit) {
          const did = realBlock(state, ctx, hit);
          if (did) turned.push({ from: hit.from, attack: hit.attack, cls: hit.class });
          return did;
        },
      },
    },
    turned,
  };
}

/**
 * How often a part of a card landed on him: its hurts; or, where it did not hurt him, one where his shield
 * turned it (the ruling above: a landed hit of 0, spent as a landed hit is).
 * PICK (the ruling says what the rules do, not how this land's rides count; game-plan/BALANCE-weapons.md l.572):
 * a turn is counted only where no hurt of the same part stands, so the count is the same on a tree where a
 * turned hit still lies on and hurts a step later (main before the cure of O2717) as on the cured one. What
 * holds that a turned hit is spent is the rider's own test (tests/sim/rider/block-spends.test.ts, on the
 * cure's line), not this land's. To undo: `hurts + turned`.
 */
export const landed = (hurts: number, turned: number): number => (hurts > 0 ? hurts : Math.sign(turned));

/**
 * `zoom` (row O3013, for the echo file's rides of the gate's two branches): where given, the row of the data's
 * `field_zoom_start_choices` the ride carries as its field zoom's start (RunStart.fieldZoomStart: the contract
 * refuses a value that is no row of the list); where not, the ride carries none and starts at the data's own.
 */
export function begin(at: Meeting, seed: number, win?: Window, zoom?: number): Begun {
  const row = data.level(at.level);
  const carried = zoom === undefined ? {} : { fieldZoomStart: zoom };
  const shield = shielded();
  const sim = win === undefined
    ? createSim({ ...start, ...carried, level: at.level, firstRun: false }, seed, CAP_ROW, shield.modules)
    : createSim({ ...start, ...carried, level: at.level, firstRun: false, view: { ...win.view } }, seed, win.capRow, shield.modules);
  for (let i = 0; i < LEVELS; i += 1) sim.modules.cards.gainXp(sim.state, sim.ctx, sim.modules.cards.xpForNextLevel(sim.state, sim.ctx), 'test');
  // The wave's clock is put one tick before the slot and the fights before it are marked done (ride-suite.ts's hand).
  sim.state.fightsDone = row.fights.map((_, i) => i).filter((i) => row.fights[i]!.atS < at.atS);
  sim.state.clock.wave = ticksOf(at.atS) - 1;
  return { sim, bed: new AwayRider(seed, 'far'), cap: ticksOf(row.lengthS), turned: shield.turned };
}

/** THE TEST'S HANDS before a tick: his health filled, no safety standing, the elite's health filled (`id` under 0: not come). */
export function hands(state: State, id: number): void {
  state.rider.hp = state.rider.maxHp;
  state.rider.safetyUntil = 0;
  const held = id < 0 ? undefined : state.enemies.find((e) => e.id === id && !e.gone);
  if (held !== undefined) held.hp = held.maxHp;
}

/**
 * A round shape of a reach round a middle lies whole in what the window shows now (ENEMIES-behaviours.md
 * l.37, "the full hurt shape is readable"): its box with the paint's outset inside the view, under the top
 * strip, under no part of the HUD that lies over the ground.
 */
export function wholeIn(state: State, x: number, y: number, r: number): boolean {
  const v = state.view;
  const top = v.y - v.h / 2 + (v.base.hudTop ?? 0) * v.zoom;
  const reach = r + PAINT;
  if (x - reach < v.x - v.w / 2 || x + reach > v.x + v.w / 2 || y - reach < top || y + reach > v.y + v.h / 2) return false;
  return hudOverGround(state).every((p) => !(x + reach > p.x && x - reach < p.x + p.w && y + reach > p.y && y - reach < p.y + p.h));
}
