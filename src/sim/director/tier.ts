// The tougher tier by the clock (game-plan/ENEMIES-behaviours.md l.703, l.717 to l.719; the setting
// `tier_first_beat_s`): which arrivals of a level are the tougher form of their role. The lead's order of
// Dec 7, 2026, 9:35 AM MT ("THE TOUGHER TIER BY THE CLOCK: YES, BUILD IT"), with the eleven picks he let
// stand as working picks; each is written here at its line. The whole table is kept in
// work/reports/enemies_builder.md.
//
// What the plan fixes: under the tier's first level the starting tier alone (l.703, "Starting tier is the
// only regular tier until level 6"); a body on the field keeps the tier it came with (l.643, "These rows
// govern new arrivals, not removal of prior-wave bodies"; l.645, "Previously living bodies retain their
// scripts"). What a tougher body does is its cards' (l.717, "Changes are in each card"); nothing of health,
// damage or experience moves with it (the lead's ruling of Dec 7, 2026, 9:22 AM MT, reading (a)).
import { roleCaps } from '../../data/index';
import type { Ctx, DataId, EnemyForm, JsonObject, LevelData, SimData, State } from '../contract/index';
import { minutePlan, minuteRule, newRoles, profilesByMinute, slotRoles, taughtBodies } from './plan-of-level';

/**
 * The key of a body's own bag that says it is the tougher form of its role: `true` on a tougher body, absent
 * on a plain one. The director writes it at the body's birth, as it writes a file's word (./file.ts,
 * FILE_KEY); the enemies read it (src/sim/enemies/reads.ts, TOUGH_KEY: the same word).
 * A stand-in until the contract names the word of a body (the contract builder's row: `SpawnRequest.tougher`
 * and `Enemy.tougher`): the scene cannot read a body's bag.
 */
export const TOUGH_KEY = 'tough';

/**
 * The step of the tier a level stands on, by the plan's four sentences:
 *  - `none`: a level under the tier's first (l.703).
 *  - `first`: the tier's first level, `tier2_from_level` (l.717, "Level 6").
 *  - `pair`: the levels between it and the level of the late mix cap (l.718, "Level 7").
 *  - `cap`: the first level of the late mix cap (l.718, "Level 8 teaches deliberate support and pressure
 *    pairings at the late mix cap"; l.649, "four only in late capstone blocks on levels 8 to 10": the data's
 *    view of that line names the level).
 *  - `route`: the levels after it (l.719, "Levels 9 and 10").
 * No level is typed here: the tier's first is the setting's, the cap's the view's.
 */
export type TierStep = 'none' | 'first' | 'pair' | 'cap' | 'route';

export function tierStep(data: SimData, level: LevelData): TierStep {
  const from = data.number('tier2_from_level');
  const cap = roleCaps().capstoneLevels.from;
  if (level.level < from) return 'none';
  if (level.level === from) return 'first';
  if (level.level < cap) return 'pair';
  return level.level === cap ? 'cap' : 'route';
}

/**
 * The roles a level learned before it: the roles of its taught bodies less the roles new on this very level.
 * PICK (the pick 2 of the table; ENEMIES-behaviours.md l.717, "Introduce the new regular on its own and keep
 * its introductory form plain", says nothing of how long): the role new on a level stays plain the whole of
 * that level. To undo: a clock of the new role here.
 * PICK (the pick 7; l.719, "known tougher waves", "the hardest known combination"): "known" is read as first
 * met before this level; the rule keeps no memory of what an earlier level's run showed. To undo: this list.
 */
export function learnedRoles(data: SimData, level: LevelData): string[] {
  const fresh = newRoles(data, level);
  return taughtBodies(data, level).map((b) => b.role).filter((role) => !fresh.includes(role));
}

/**
 * The first block of a level past its opening pursuit rows, as the number of its minute; -1 where the level
 * holds none. The opening pursuit rows are the leading rows that write no role but a lesson's name and the
 * pursuit pair (the two roles the rule's empty required slot tries, l.645: the Pack Flanker and the Swarmer).
 * PICK (the pick 1; l.717, "From minute 3", a number the data holds nowhere; the lead's word of Dec 7, 2026,
 * 9:44 AM MT: "YOUR PICK YES, a working pick ..., no number typed"): the minute 3 is read as the 180 s of
 * the wave clock, the table's own row "180 s (3:00)" (l.659), and found by the rows: the first row that
 * writes a role other than a lesson's name, the Swarmer or the Pack Flanker. tests/sim/director/
 * tier-plan.test.ts holds that this read gives the plan's own minute on level 6 of the first land. The same
 * read gives l.719's "Start with plain pursuit". To undo: a number of the data in the place of this read.
 */
export function firstPastPursuit(data: SimData, level: LevelData): number {
  const rule = minuteRule();
  const opening = (role: string): boolean => rule.lessons.includes(role) || rule.emptyRequiredSlot.includes(role);
  return profilesByMinute(data, level).findIndex((_, minute) => {
    const row = minutePlan(data, level, minute).row;
    return row !== null && row.slots.some((slot) => slot.alternatives.some((alt) => !opening(alt.role)));
  });
}

/** The tougher roles of a block of a level. */
export interface TierBlock {
  /** The minute of the block (a block is a row of the minute pattern, l.651). */
  minute: number;
  /** The roles whose arrivals of this block are tougher, in the order the pick 4 gives them. */
  tough: string[];
  /**
   * The same once the level's first middle fight has ended: on the levels of the step `route` every learned
   * role of the block (l.719), on every other level `tough` itself.
   */
  after: string[];
}

const plans = new WeakMap<LevelData, TierBlock[]>();

/**
 * The tier plan of a level: a block a minute, each with the roles whose arrivals of that block are tougher.
 * A pure reading of the level's resolved rows (./plan-of-level.ts, minutePlan); it draws no random number.
 *
 * PICK (the pick 3; l.717, "show the tougher version of one previously learned role at a time"): one role A
 * BLOCK arrives tougher and every other role of the block plain; every arrival of that role in the block is
 * tougher, no share of them. The other reading (the roles turn one after another and each stays tougher) is
 * not taken. To undo: the list a block gives below.
 * PICK (the pick 4; no line says which role): among the roles the block sends that the level learned before
 * it, the role that was a tougher one in the fewest earlier blocks of this level, ties by the row's written
 * slot order: a walk through the learned roles, no draw of a random stream. To undo: the sort below.
 * PICK (the pick 5; l.718, "Level 7 reuses familiar two-role pairs with one tougher role", names no first
 * block): from the level's first pair on, the first block that sends two roles (the row at 60 s; the loose
 * stream of the level's first row stays plain). The level of the late mix cap starts with it alike.
 * PICK (the pick 6; l.718, "Keep a plain member with a tougher version on first appearance of that
 * version"): on the level of the late mix cap every learned role of a block but one is tougher, the plain
 * one the last by the order of the pick 4, so that a plain member stands beside in every block; "member" is
 * read as a role of the pairing, not a second body of the same role. A block that sends one learned role
 * and no more has none tougher there. To undo: `order` whole, or its first alone.
 * PICK (the pick 7; l.719, "Start with plain pursuit, show the hardest known combination only after the
 * first middle fight"): on the levels after the cap's the opening pursuit rows are plain (firstPastPursuit);
 * from the block past them one role a block, as on the level before the cap's, until the level's first
 * middle fight has ended (`tough`); after it every learned role of a block (`after`). The other reading (all
 * but one as on the cap's level, every role only in the last blocks) is not taken: the plan names no block.
 */
export function tierPlan(data: SimData, level: LevelData): TierBlock[] {
  const held = plans.get(level);
  if (held) return held;
  const step = tierStep(data, level);
  const minutes = profilesByMinute(data, level).map((_, minute) => minutePlan(data, level, minute));
  const learned = learnedRoles(data, level);
  // The first block that may hold a tougher role: past the opening pursuit rows (the picks 1 and 7), or the
  // first pair (the pick 5). A block that sends two roles holds a second slot.
  const from = step === 'none' ? -1
    : step === 'first' || step === 'route' ? firstPastPursuit(data, level)
      : minutes.findIndex((plan) => {
        const [, second] = plan.slots;
        return second !== undefined;
      });
  const times = new Map<string, number>();
  const count = (role: string): number => times.get(role) ?? 0;
  const out = minutes.map((plan, minute): TierBlock => {
    if (from < 0 || minute < from) return { minute, tough: [], after: [] };
    const order = plan.slots
      .map((slot, i) => ({ role: slot.role, i }))
      .filter((x) => learned.includes(x.role))
      .sort((a, b) => count(a.role) - count(b.role) || a.i - b.i)
      .map((x) => x.role);
    // All of them but the last on the cap's level (the pick 6); the first alone on every other (the pick 3).
    const [one] = order;
    const tough = step === 'cap' ? order.slice(0, -1) : one === undefined ? [] : [one];
    for (const role of tough) times.set(role, count(role) + 1);
    return { minute, tough, after: step === 'route' ? order : tough };
  });
  plans.set(level, out);
  return out;
}

/** What the roster says of a body of a level's land for the tier: its role and the level that first met it. */
interface BodyFacts { role: string; met: number }

const facts = new WeakMap<LevelData, Map<DataId, BodyFacts | null>>();

function factsOf(data: SimData, level: LevelData, id: DataId): BodyFacts | null {
  let known = facts.get(level);
  if (!known) facts.set(level, (known = new Map()));
  const held = known.get(id);
  if (held !== undefined) return held;
  let found: BodyFacts | null = null;
  const land = data.tables.rosters.find((l) => l.code === level.landCode);
  for (const group of Object.values(data.tables.catalogue)) {
    const item = group.items[id];
    if (!item || item['Land']?.raw !== level.landCode) continue;
    const body = land?.bodies.find((b) => b.name === item['Shown name']?.raw);
    const role = body?.fields['Behaviour']?.raw;
    const met = body?.fields['First met']?.level;
    if (role !== undefined && met !== undefined) found = { role, met };
    break;
  }
  known.set(id, found);
  return found;
}

/**
 * The director's book of the tier on a level (a key of its own bag): the roles whose tougher form was shown
 * on this level, in the order of their first arrivals, and the tick the beat of the last first showing ends.
 * Absent until the level's first tougher arrival of a role of the waves.
 */
export interface TierBook extends JsonObject {
  shown: string[];
  until: number;
}

/**
 * What an arrival is: `plain`; `tough`, a tougher body; `first`, a tougher body that is the first showing of
 * its role's tougher form on this level (its caller writes the book: the role shown, the beat begun).
 */
export type TierOfArrival = 'plain' | 'tough' | 'first';

/**
 * The tier of an arrival the director asks for on this tick. `book` is the director's (null before the first
 * showing); `lesson`: a lesson's beat runs.
 *
 * A body of the waves, of an event or of a file is asked; an elite, a named elite, a giant, a boss, a helper
 * and a part hold no tier (their cards are their own).
 *
 * PICK (the pick 9; l.646, "Recolours wait until the plain variant's introductory beat ends"): no tougher
 * body arrives while a lesson's beat runs, of any role, a flock's and a gold runner's among them. To undo:
 * the first line below.
 * PICK (the pick 10; l.647, "Scheduled bosses, elites, Plunderer and scripted formations use their own
 * clocks"; l.121, "Tougher flock uses the stage's tougher recolour"; l.500, "Tougher tier stays Light and
 * shortens `plunderer_burst_rest_s`"): a body whose role no slot of the rows names (the gold runner, the
 * flock of a Crow Sweep) is no role of a block and does not count against the one: it is tougher from the
 * tier's first level on, on a level after the one that first met it, and it neither starts the beat of a
 * first showing nor waits for one. To undo: the branch of `slotRoles` below.
 * PICK (no line of the plan says what a body of a role of the waves is when an event brings it, a ring's, a
 * stampede's or an ambush's, BALANCE.md l.325 to l.327; not among the eleven, listed in the report): it is
 * what an arrival of the waves of its role would be on this tick, by the same block and the same beat, so
 * that no event shows a tougher form the level's blocks have not come to. To undo: `form !== 'regular'`
 * answers plain.
 * PICK (the pick 8; l.717, "`tier_first_beat_s` 18 s prevents two recolours from being introduced
 * together"): the beat is a clock of the director. The first tougher arrival of a role on this level starts
 * it; while it runs the tougher form of no OTHER role is first shown: a body of such a role arrives plain
 * until the beat ends. A role already shown is tougher through another's beat. The beat counts the ticks of
 * the world, as a lesson's does (beginLesson). To undo: drop the line of `book.until`.
 */
export function tierOfArrival(state: State, ctx: Ctx, level: LevelData, body: DataId, form: EnemyForm, book: TierBook | null, lesson: boolean): TierOfArrival {
  if (tierStep(ctx.data, level) === 'none' || lesson) return 'plain';
  if (form !== 'regular' && form !== 'event') return 'plain';
  const of = factsOf(ctx.data, level, body);
  if (of === null) return 'plain';
  if (!slotRoles().has(of.role)) return of.met < level.level ? 'tough' : 'plain';
  const block = tierPlan(ctx.data, level)[state.clock.minute];
  if (block === undefined) return 'plain';
  // "Only after the first middle fight" (l.719): a fight of the level has ended.
  const roles = state.fightsDone.length > 0 ? block.after : block.tough;
  if (!roles.includes(of.role)) return 'plain';
  if (book !== null && book.shown.includes(of.role)) return 'tough';
  if (book !== null && state.clock.tick < book.until) return 'plain';
  return 'first';
}

/** The book after a first showing of a role: the role noted, the beat of `tier_first_beat_s` begun on this tick. */
export function shownNow(state: State, ctx: Ctx, level: LevelData, body: DataId, book: TierBook | null): TierBook {
  const role = factsOf(ctx.data, level, body)!.role;
  return { shown: [...(book?.shown ?? []), role], until: state.clock.tick + ctx.ticks(ctx.data.number('tier_first_beat_s')) };
}
