// The bed of the made cases of BUILD-53 point 7 (work/manager/BUILD-53.md l.38 to l.43), the weapons' half
// (the weapons' builder's rows of Dec 4, 2026, 9:32 PM MT, by the lead's order of 9:30 PM MT): THE REAL
// LOOP (createSim, sim.step) with every module of the registry (buildModules) but the director, whose place
// the contract's stub takes, so that the bodies of a case are the ones the test puts and no crowd comes.
// The rider is the real one and is handed no input: he stands where the run starts him (a case of the grid
// that says so has him ride straight on: one steering input, made_7e_grid.test.ts). The knight carries
// one weapon, the one asked for, or none. What the test's hand does besides, and nothing else:
//   - the rider's health is made whole before every step and so is the health of each body put (a case
//     asks what a control does, not who lives);
//   - where a case needs a snare under a body, the snare is one of the weapon's own drop (iron_snares.ts,
//     drop) carried to the place by the test and armed at once; what springs it, its snap, its bites, its
//     pull and its root are the weapon's own tick in the loop's step 7 (`laySnare`); the knight's own
//     drops on his cooldown are held (`holdDrops`), so that no other snare lies on the field.
// THE VIEW: the bed stands on the view of 1 by name (helper.ts, BED_VIEW; the lead's rule of Dec 5, 2026,
// 7:55 PM MT, (ii)): a case that puts a body by the view's width, or times a ride by it, says which view.
// No number of the game is typed here.
import { rosters, settingNumber } from '../../../src/data/index';
import { stubModules, ticksOf } from '../../../src/sim/contract/index';
import type { DataId, Enemy, InputBody, LevelId, RunStart, SimEvent, Slot, Vec } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import type { Modules, Sim } from '../../../src/sim/index';
import { bodyId } from '../../../src/sim/enemies/index';
import type { Fire } from '../../../src/sim/weapons/frame';
import { drop } from '../../../src/sim/weapons/iron_snares';
import type { Snare } from '../../../src/sim/weapons/iron_snares';
import { weaponOf } from '../../../src/sim/weapons/registry';
import { BED_SEEDS, data, start } from '../integration/bed';
import { BED_VIEW } from './helper';
import type { Form } from './helper';

/** The time limit of a test that rides this bed, in milliseconds: it steps the real loop. No number of the game. */
export const LOOP_MS = 240_000;
export const SEED = BED_SEEDS[0];

/** The length of a level in ticks (the data's): the bound of a test's loop that counts ticks of a ride on it. */
export function levelTicks(level: LevelId): number {
  return ticksOf(data.level(level).lengthS);
}

/** A spawn's own words, not numbers of the game: the health unscaled, and no slot of the director's. */
const WHOLE = 1;
const NO_SLOT = -1;

/** A body of the rosters by its behaviour: its land, its name, its id, and the level its row says it is first met on. */
export interface Met { land: number; code: string; name: string; body: DataId; level: LevelId }

/** The first body of the rosters, in the lands' order, whose Behaviour is `role` and whose row names the level it is first met on. */
export function firstOf(role: string): Met {
  for (const land of rosters) {
    const row = land.bodies.find((b) => b.fields['Behaviour']?.raw === role);
    const met = row?.fields['First met']?.level;
    if (row !== undefined && met !== undefined) {
      const code = `LA${land.number}`;
      return { land: land.number, code, name: row.name, body: bodyId(data, code, row.name), level: `${code}.${met}` as LevelId };
    }
  }
  throw new Error(`no roster of the data holds a ${role} with a level it is first met on`);
}

export interface Made {
  sim: Sim;
  modules: Modules;
  /** The slot of the weapon the knight carries; null when he carries none. */
  slot: Slot | null;
  /** The bodies the test has put, in order: the health of each is made whole before every step. */
  put: Enemy[];
}

/**
 * The loop on a level: every real module but the director; the knight carries `weapon` alone, or nothing.
 * `over` is a case's own words of the start, laid over the bed's (a test about the view gives its window and
 * its view: `view`, `fieldZoomStart`); a case that gives none stands on the view of 1 by name.
 */
export function made(level: LevelId, weapon: { id: DataId; rank: number; form: Form } | null, over: Partial<RunStart> = {}): Made {
  const modules: Modules = { ...buildModules(), director: stubModules().director };
  const sim = createSim({ ...start, level, firstRun: false, fieldZoomStart: BED_VIEW, ...over }, SEED, 'computer', modules);
  const { state, ctx } = sim;
  const slot: Slot | null = weapon === null ? null : { item: weapon.id, rank: weapon.rank, form: weapon.form, since: state.clock.tick, own: {} };
  state.build.weapons = slot === null ? [] : [slot];
  modules.weapons.rebuild(state, ctx);
  return { sim, modules, slot, put: [] };
}

/** The knight takes up a weapon on this tick and carries it alone from here on (its slot's `since` is this tick). */
export function carry(m: Made, weapon: { id: DataId; rank: number; form: Form }): Slot {
  const { state, ctx } = m.sim;
  const slot: Slot = { item: weapon.id, rank: weapon.rank, form: weapon.form, since: state.clock.tick, own: {} };
  state.build.weapons = [slot];
  m.modules.weapons.rebuild(state, ctx);
  m.slot = slot;
  return slot;
}

/** The first body of a land's roster whose Behaviour is `role`, with the level its row says it is first met on. */
export function ofLand(land: number, role: string): Met {
  const row = rosters.find((l) => l.number === land)?.bodies.find((b) => b.fields['Behaviour']?.raw === role);
  const met = row?.fields['First met']?.level;
  if (row === undefined || met === undefined) throw new Error(`the roster of land ${land} holds no ${role} with a level it is first met on`);
  const code = `LA${land}`;
  return { land, code, name: row.name, body: bodyId(data, code, row.name), level: `${code}.${met}` as LevelId };
}

/** A body of the level's land at a place, by the enemies' own spawn; its health is its own times `hpMult` (SpawnRequest.hpMult). */
export function put(m: Made, body: DataId, pos: Vec, hpMult: number = WHOLE): Enemy {
  const e = m.modules.enemies.spawn(m.sim.state, m.sim.ctx, { body, form: 'regular', pos: { x: pos.x, y: pos.y }, hpMult, hp: null, slot: NO_SLOT });
  m.put.push(e);
  return e;
}

/**
 * One step of the loop; the health of the rider and of every body put made whole before it. No input is handed
 * in but where a case's rider rides (`inputs`: his steering, logged when it changes as the page logs it).
 */
export function step(m: Made, inputs: InputBody[] = []): SimEvent[] {
  const { state } = m.sim;
  state.rider.hp = state.rider.maxHp;
  for (const e of m.put) if (!e.gone) e.hp = e.maxHp;
  return m.sim.step(inputs).events;
}

/**
 * THE START'S WINDOW IS STOOD OUT (the lead's addendum 042, kit/addenda/042-no-hurt-before-the-first-steer.md,
 * rule 1: "the knight takes no hurt from the level's first step until the first step on which the input
 * carries a move that is not zero, or until `teach_ride_caption_s` seconds of the level's own steps are
 * out"; the rider and field builder's finding of Dec 6, 2026, 11:07 AM MT, his second way, "the body laid
 * after ctx.ticks(settingNumber('teach_ride_caption_s')) steps"). A case that asks what a hit on a STANDING
 * rider does would, before a rider who has never steered, ask it of the start's window and not of the rule
 * it is about. So the case's rider stands the window out on the point the run starts him on, handed no
 * input, on the bed that holds no body yet: that many steps of the loop, the data's, and he has not moved
 * (it throws where he has, or where a body has come). A case puts its bodies after it. The test's hand
 * reaches into no part of the rider's own; on a tree without the addendum it is that many still steps.
 * WHY NOT A TOUCH OF THE STICK (the first way, the lead's default of 11:16 AM MT "if you have no reason for
 * the other"): MEASURED, it moves what the grid measures. One step of steer leaves him 1/75 L off the round
 * point of the start, a body that comes down or up on him (the Flier, the Burrower) then stands one last bit
 * of a float off his point and not on it, and the grid's eight cells of a push from the body's very point
 * (frame.ts, push, PICK) are gone: 18 of its 640 cells moved (work/reports/weapons_builder.md, Dec 6).
 */
export function standOutStart(m: Made): void {
  const { state, ctx } = m.sim;
  const at = { x: state.rider.pos.x, y: state.rider.pos.y };
  const window = ctx.ticks(settingNumber('teach_ride_caption_s'));
  for (let i = 0; i < window; i++) step(m);
  if (state.rider.pos.x !== at.x || state.rider.pos.y !== at.y) throw new Error('the knight handed no input has left the point the run started him on');
  if (state.enemies.some((e) => !e.gone)) throw new Error('a body has come onto the bed while the start\'s window was stood out');
}

/** What the weapons' module hands the carried weapon's tick (src/sim/weapons/index.ts, fireOf), made for this tick. */
export function fireOf(m: Made): Fire {
  if (m.slot === null) throw new Error('the knight of this case carries no weapon');
  const def = weaponOf(m.slot.item);
  const { state, ctx } = m.sim;
  return { state, ctx, slot: m.slot, own: m.slot.own, id: m.slot.item, key: def.key, prefix: def.prefix, now: state.clock.tick, d: state.build.derived, evolved: m.slot.form !== 'base' };
}

/** The snares of the carried Iron Snares, as the weapon keeps them (slot.own.snares). */
export function snaresOf(m: Made): Snare[] {
  if (m.slot === null) throw new Error('the knight of this case carries no weapon');
  return (m.slot.own['snares'] ??= []) as unknown as Snare[];
}

/** The knight's own drops are held: the cooldown's next start is put past the level's end (frame.ts, cycle, reads slot.own.nextAt). */
export function holdDrops(m: Made): void {
  if (m.slot === null) throw new Error('the knight of this case carries no weapon');
  m.slot.own['nextAt'] = m.sim.state.clock.tick + m.sim.ctx.ticks(m.sim.data.level(m.sim.state.meta.start.level).lengthS);
}

/**
 * A snare of the weapon's own drop, carried to a place and armed on this tick: its armed life is the drop's
 * own. The weapon's next tick reads it as any snare of its bag.
 */
export function laySnare(m: Made, at: Vec): Snare {
  const f = fireOf(m);
  const dropped: Snare[] = [];
  drop(f, dropped);
  const s = dropped[0]!;
  const life = s.until - s.armAt;
  s.x = at.x;
  s.y = at.y;
  s.armAt = f.now;
  s.until = f.now + life;
  snaresOf(m).push(s);
  return s;
}

/** True when every number of a body that a control writes is a finite one. */
export function whole(e: Enemy): boolean {
  const flat = (v: unknown): boolean => (typeof v === 'number' ? Number.isFinite(v) : v !== null && typeof v === 'object' ? Object.values(v).every(flat) : true);
  return flat(e.pos) && flat(e.vel) && flat(e.status) && flat(e.ai) && Number.isFinite(e.slowMult) && Number.isFinite(e.stunUntil) && Number.isFinite(e.hp);
}
