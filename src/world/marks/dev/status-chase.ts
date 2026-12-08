/**
 * THE CHASE, FOR A FILM OF THE ROWS IN MOTION (MARKS 164; the lead's order of Dec 8, 2026, 8:06 AM MT: "(b) IN
 * MOTION ... Twelve hounds that MOVE by the games own rules of pursuit and of keeping apart, the games clock
 * running (not HELD), after a point that moves and turns, so that they close up, part and close again").
 * A DEV LAY: no file of the game reads it and nothing of the game is changed.
 *
 * WHAT IS THE GAME'S OWN: the hounds are put on the field by the rules' own spawn and moved by the rules' own
 * step (src/sim/enemies: pursuit, keeping apart, and their tell, lunge and rest); THE POINT they follow is the
 * knight, the one thing the rules' pursuit follows, steered by the rules' own steer inputs (src/sim/rider) and
 * followed by the rules' own camera. No place is set by hand.
 * WHAT IS THE PAGE'S OWN (the lead's ruling of Dec 8, 2026, 8:15 AM MT, on the painter's picks): with all the
 * rules on the knight's weapons kill the pack and the pack kills the knight, so on this page NO WEAPON FIRES,
 * THE KNIGHT TAKES NO HARM AND THE DIRECTOR BRINGS NOBODY; the field, the boss, the cards and the chests are
 * the contract's stubs. Hence the words are HANDED BY HAND (Enemy.shown is the weapons' own), and in the cast
 * `turn` a word is laid and a word ends at a named second.
 * Every number here is the film's own and none is a number of the game.
 */
import { makeFixture, stubModules } from '../../../sim/contract/index';
import type { InputBody, Modules, RunStart, ShownStatus, SimEvent, State } from '../../../sim/contract/index';
import { STATUS_PIP, type StatusPipLook } from '../status';
import type { HuddleRow } from './status-huddle';

export const CHASE_CASTS = ['same', 'differ', 'turn'] as const;
export type ChaseCast = (typeof CHASE_CASTS)[number];
/** A word that is laid on, or ends on, the hounds of these places among `of` at a second of the film. */
interface ChaseTurn { readonly at: number; readonly word: ShownStatus; readonly on: readonly number[]; readonly of: number; readonly laid: boolean }
export const STATUS_CHASE = {
  /** The pack's body, by the catalogue's id, and how many of it. */
  body: 'enemy_la1_gargoyle_hound',
  hounds: 12,
  /** The film's length in seconds of the rules' clock. */
  seconds: 12,
  /**
   * Where the hounds are put at the start, in L from the knight: packs, each in ranks of `across`, `pitch`
   * apart, about its middle `at`.
   */
  across: 4,
  pitch: 2,
  packs: [{ count: 12, at: { x: 0.9, y: -6.5 } }],
  /**
   * The knight's steering, from each second on, as shares of a whole tilt: he stands until the pack has him,
   * rides off, turns, stands until it has him again, rides off and turns once more.
   */
  steer: [
    { at: 0, x: 0, y: 0 },
    { at: 3, x: 0.6, y: 0.8 },
    { at: 5, x: -1, y: 0 },
    { at: 6.5, x: 0, y: 0 },
    { at: 8.5, x: 0.8, y: -0.6 },
    { at: 10.5, x: -0.8, y: 0.6 },
  ],
  /**
   * THE THREE CASTS (the lead's order): `same`, the same two words on each; `differ`, a third with Burn, a
   * third with Burn and Shock, a third with none, hound by hound in turn; `turn`, Burn on each, Shock laid on
   * every second hound at a second of the film and Burn ending on every hound at a later one.
   */
  casts: {
    same: { words: [['burn', 'shock']], turns: [] },
    differ: { words: [['burn'], ['burn', 'shock'], []], turns: [] },
    turn: { words: [['burn']], turns: [{ at: 4, word: 'shock', on: [0], of: 2, laid: true }, { at: 8, word: 'burn', on: [0, 1], of: 2, laid: false }] },
  },
  /** THE LEAST CURE OF A HOP (`eased`): the most a row's place moves in one step of the rules' clock, as a share of a mark. */
  ease: 0.2,
  /** A move is counted as a hop where it is more than this share of a mark in one step (the lead's measure: "more than a quarter of a mark"). */
  hop: 0.25,
} as const satisfies { casts: Record<ChaseCast, { words: readonly (readonly ShownStatus[])[]; turns: readonly ChaseTurn[] }> } & Record<string, unknown>;

// RED: the names alone; nothing is built yet.
export function chaseShown(_cast: ChaseCast, _k: number, _tick: number, _hz: number): ShownStatus[] { return []; }
export function chaseSteer(_tick: number, _hz: number): InputBody[] { return []; }
export function chaseModules(): Modules { return stubModules(); }
export interface ChaseRun { readonly state: State; readonly cast: ChaseCast; step(): readonly SimEvent[] }
export const chaseRun = (): ChaseRun | null => null;
export function layStatusChase(start: Partial<RunStart>, cast: ChaseCast, _words = true): ChaseRun {
  const { state } = makeFixture({ start });
  return { state, cast, step: () => [] };
}
export interface ChaseRow { readonly ids: readonly number[]; readonly bearer: number; readonly shown: readonly string[]; readonly x: number; readonly foot: number; readonly size: number }
export interface ChaseBox { readonly x0: number; readonly y0: number; readonly x1: number; readonly y1: number }
export function chaseRows(_alone: readonly HuddleRow[], _size: number, _joined: boolean, _pictured = false, _pip: StatusPipLook = STATUS_PIP.look): ChaseRow[] { return []; }
export function chaseMarkBoxes(_row: ChaseRow, _pictured = false, _pip: StatusPipLook = STATUS_PIP.look): ChaseBox[] { return []; }
export function chaseChanges(_before: readonly ChaseRow[], _after: readonly ChaseRow[]): { joins: number; partings: number } { return { joins: -1, partings: -1 }; }
export function chaseMoves(_before: readonly ChaseRow[], _after: readonly ChaseRow[], _over: number, _shift: { x: number; y: number } = { x: 0, y: 0 }): { most: number; id: number; hops: number; rows: number } { return { most: -1, id: -1, hops: -1, rows: -1 }; }
export function chaseEased(_before: readonly ChaseRow[], _target: readonly ChaseRow[], _cap: number): ChaseRow[] { return []; }
export interface ChaseBody { readonly id: number; readonly x: number; readonly y: number; readonly box: ChaseBox | null }
export function chaseShares(_rows: readonly ChaseRow[], _bodies: readonly ChaseBody[], _cell: number, _pictured = false, _pip: StatusPipLook = STATUS_PIP.look): { marks: number; under: number; over: number; pack: number; hidden: number } { return { marks: -1, under: -1, over: -1, pack: -1, hidden: -1 }; }
export interface ChaseStep { readonly rows: readonly ChaseRow[]; readonly bodies: readonly ChaseBody[]; readonly view: { readonly x: number; readonly y: number } }
export interface ChaseMeasure {
  steps: number; seconds: number; joins: number; partings: number; joinsASecond: number; partingsASecond: number;
  rows: { least: number; most: number; mean: number };
  ground: { most: number; step: number; steps: number; rows: number };
  screen: { most: number; step: number; steps: number; rows: number };
  body: { ground: number; screen: number };
  under: { least: number; most: number; mean: number }; over: { least: number; most: number; mean: number }; hidden: { least: number; most: number; mean: number };
}
export function chaseMeasure(_steps: readonly ChaseStep[], _hz: number, _hop: number, _cell: number, _pictured = false, _pip: StatusPipLook = STATUS_PIP.look): ChaseMeasure {
  const none = { least: -1, most: -1, mean: -1 };
  return { steps: -1, seconds: -1, joins: -1, partings: -1, joinsASecond: -1, partingsASecond: -1, rows: none, ground: { most: -1, step: -1, steps: -1, rows: -1 }, screen: { most: -1, step: -1, steps: -1, rows: -1 }, body: { ground: -1, screen: -1 }, under: none, over: none, hidden: none };
}
