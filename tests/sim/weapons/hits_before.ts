// THE HITS A TELL MUST NOT MOVE: the carrier of the row "a tell, one show each, for the weapons that hand
// nothing before the hit" (the lead's row of Dec 6, 2026, 5:41 PM MT, the weapons builder's; laid by the
// weapons' helper on his word of 5:46 PM MT). A tell is a shape said for the scene; no rule reads it. What
// holds that: the hits of ONE MADE RIDE of a weapon (every hit sent to the enemies' damage: its tick, its
// foe, its amount, in order) are carried in hits_before.json AS THE TREE BEFORE THE TELL WROTE THEM, and the
// ride's hits now are held equal to them, hit for hit (hits_before.test.ts). Green before the tell and after.
//
// THE RIDE (one for every weapon): the weapons' bed (helper.ts, weaponFixture: step 7 alone, the stand-in of
// the enemies' damage, no crit, no mutation) on the view of 1 BY NAME (BED_VIEW; the ride is not about the
// view); the knight stands at the level's start, his way forward the bed's own; a crowd of still bodies
// stands round him (crowd() below); the weapon fires for the span of the data's run_checkpoint_s. The loop
// is a count of ticks: its bound is that span. No number of the game is typed here: the reach is the data's
// aim_reach_strongest_L, the rank is the data's rank_cap, the span is the data's.
//
// PICKS (the builder's word names "a weapon id and form" and no more; the plan has no line for a test's bed):
//  - the rank is the rank cap for every form (the evolved row and a fusion are carried at it; a base weapon's
//    last rank is its fullest pattern);
//  - the crowd: on each of the eight ways, a body at one, two and three quarters of the reach (so a blade, a
//    cone, a beam and a bird each find bodies), each of the stub's still bodies, an ordinary foe with health
//    that does not end (no elite: the strongest rule gives an elite every dive, and the ride would hit one body);
//  - the foe of a hit is carried as its place in the crowd's order, not as its id.
//
// TO ADD A WEAPON: one line of ROWS below, then write its hits ON THE TREE BEFORE ITS TELL with the env word:
//   HITS_BEFORE_WRITE=<id>[,<id>...] HITS_BEFORE_TREE=<full sha> npx vitest run tests/sim/weapons/hits_before.test.ts
// (`all` for every row). Only the rows of the ids named are written anew; every other row of the file stays
// to the byte. A run with the word set holds nothing and says so; the test only reads.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { settings } from '../../../src/data/index';
import type { DataId, Enemy, Vec } from '../../../src/sim/contract/index';
import { forward, ROOT, run, still, weaponFixture } from './helper';
import type { Form, WeaponFixture } from './helper';

/** A weapon and the form it is carried in. */
export type HitsRow = readonly [id: DataId, form: Form];

/**
 * THE ROWS, a line each: the weapons whose hits are carried. The helper's (the dives: the flock of the
 * Falcons, of the Eagles and of The Wild Hunt), then the builder's.
 */
export const ROWS: HitsRow[] = [
  ['storm_falcons', 'base'],
  ['storm_falcons', 'evolved'],
  ['the_wild_hunt', 'fusion'],
  ['greatsword', 'base'],
  ['greatsword', 'evolved'],
  ['frost_horn', 'base'],
  ['frost_horn', 'evolved'],
  ['pyre_nova', 'base'],
  ['pyre_nova', 'evolved'],
  ['saints_ray', 'base'],
  ['saints_ray', 'evolved'],
  ['cathedral_of_dawn', 'fusion'],
  ['frostfire_maelstrom', 'fusion'],
];

/** The time limit of a test that makes a ride, in ms: a rule of the tests (no number of the game), kept wide for a loaded machine. */
export const HITS_MS = 120_000;

/** One hit of a ride: its tick, its foe (the body's place in the crowd's order) and its amount. */
export type RideHit = [tick: number, foe: number, amount: number];

const setting = (name: string): number => (settings as Record<string, { value: unknown }>)[name]!.value as number;

/** A half, so that no share is typed as a number of the game. */
const half = (n: number): number => n / 2;

/** The eight ways a body stands from the knight: along the two axes and between them, each of length 1. */
const WAYS: Vec[] = [-1, 0, 1].flatMap((x) => [-1, 0, 1].map((y) => ({ x, y }))).filter((v) => v.x !== 0 || v.y !== 0)
  .map((v) => ({ x: v.x / Math.hypot(v.x, v.y), y: v.y / Math.hypot(v.x, v.y) }));

/** The crowd of the ride, in its order: on each way a body at one, two and three quarters of the reach. */
export function crowd(fx: WeaponFixture): Enemy[] {
  const quarter = half(half(setting('aim_reach_strongest_L')));
  const rings = [quarter, quarter + quarter, quarter + quarter + quarter];
  const bodies: Enemy[] = [];
  for (const way of WAYS) for (const far of rings) bodies.push(still(fx, way.x * far, way.y * far));
  return bodies;
}

/**
 * THE ROWS WHOSE SHAPE AHEAD IS NARROW (the builder's, Dec 6, 2026): a cone on the way forward narrower than
 * the eighth of a turn between two ways of the crowd finds ONE body of it (the Frost Horn: w_horn_angle_deg,
 * w_horn_length_L), and the hold asks for hits on more than one. For these rows two more bodies stand ahead,
 * AFTER the crowd in its order (so the ride of no other row moves): a quarter of the reach along the way
 * forward and half of that to each side of it. No number of the game is typed: the reach is the data's.
 */
const FLANKED: DataId[] = ['frost_horn'];

/** The two bodies of a narrow row, in their order: to the one side of the way forward, then to the other. */
function flank(fx: WeaponFixture): Enemy[] {
  const way = forward(fx);
  const ahead = half(half(setting('aim_reach_strongest_L')));
  const aside = half(ahead);
  return [1, -1].map((side) => still(fx, way.x * ahead - side * way.y * aside, way.y * ahead + side * way.x * aside));
}

/** The bed of the ride and its crowd, before the first tick: for a test that reads more of the same ride than its hits. */
export function rideBed(id: DataId, form: Form): { fx: WeaponFixture; bodies: Enemy[]; span: number } {
  const fx = weaponFixture(id, setting('rank_cap'), form);
  const bodies = FLANKED.includes(id) ? [...crowd(fx), ...flank(fx)] : crowd(fx);
  return { fx, bodies, span: fx.ctx.ticks(setting('run_checkpoint_s')) };
}

/** The hits of a bed so far, as they are carried. */
export function hitsOf(fx: WeaponFixture, bodies: Enemy[]): RideHit[] {
  const place = new Map(bodies.map((e, i) => [e.id, i]));
  return fx.hits.map((h) => [h.tick, place.get(h.enemyId) ?? -1, h.amount]);
}

/** THE ONE FUNCTION: the hits of the made ride of a weapon in a form, tick by tick, in order. */
export function rideHits(id: DataId, form: Form): RideHit[] {
  const { fx, bodies, span } = rideBed(id, form);
  run(fx, span);
  return hitsOf(fx, bodies);
}

/** The carried file: per row, the tree its hits were written on and the hits. */
interface Carried { note: string; rows: Record<string, { tree: string; hits: RideHit[] }> }

const FILE = join(ROOT, 'tests', 'sim', 'weapons', 'hits_before.json');
const NOTE = 'The hits of the made ride of each weapon (tests/sim/weapons/hits_before.ts), as the tree BEFORE its tell wrote them: [tick, foe, amount] in order. Written by the env word HITS_BEFORE_WRITE only; never by hand.';
const keyOf = (id: DataId, form: Form): string => `${id}|${form}`;
const read = (): Carried => JSON.parse(readFileSync(FILE, 'utf8')) as Carried;

/** The carried hits of a row, and the tree they were written on; it throws by name where the file has no such row. */
export function carriedHits(id: DataId, form: Form): { tree: string; hits: RideHit[] } {
  const row = read().rows[keyOf(id, form)];
  if (row === undefined) throw new Error(`hits_before.json carries no hits of ${id} (${form}): write them on the tree before its tell (hits_before.ts, TO ADD A WEAPON)`);
  return row;
}

/** The env word that writes: the ids whose rows are written anew (`all`: every row); undefined in every run that holds. */
export const WRITE = process.env['HITS_BEFORE_WRITE'];

/** Writes the rows of the ids named by the env word, on the tree named by HITS_BEFORE_TREE; every other row stays as it is. */
export function writeRows(): string[] {
  if (WRITE === undefined) throw new Error('the env word HITS_BEFORE_WRITE is not set: nothing is written');
  const tree = process.env['HITS_BEFORE_TREE'];
  if (tree === undefined || tree === '') throw new Error('HITS_BEFORE_TREE names no tree: give the full sha the hits are written on');
  const ids = WRITE.split(',');
  const named = ROWS.filter(([id]) => WRITE === 'all' || ids.includes(id));
  let old: Carried;
  try { old = read(); } catch { old = { note: NOTE, rows: {} }; }
  const rows: Carried['rows'] = { ...old.rows };
  for (const [id, form] of named) rows[keyOf(id, form)] = { tree, hits: rideHits(id, form) };
  // One row a line, in the order of ROWS (a row of the file that ROWS no longer names goes last, as it was).
  const order = [...ROWS.map(([id, form]) => keyOf(id, form)).filter((k) => k in rows), ...Object.keys(rows).filter((k) => !ROWS.some(([id, form]) => keyOf(id, form) === k))];
  const lines = order.map((k) => `    ${JSON.stringify(k)}: ${JSON.stringify(rows[k])}`);
  writeFileSync(FILE, `{\n  "note": ${JSON.stringify(NOTE)},\n  "rows": {\n${lines.join(',\n')}\n  }\n}\n`);
  return named.map(([id, form]) => keyOf(id, form));
}
