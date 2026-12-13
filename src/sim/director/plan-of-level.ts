// What the director reads of a level from the data: the taught roles and their bodies, the minute plan with
// its profiles and shares, the budget of a moment, the growth of health, the elite slots.
import { firstMeetingRoles, goldRunnerTimesS, landMult, minuteRows, roleCaps, views } from '../../data/index';
import type { MinuteRow, SettingName } from '../../data/index';
import type { DataId, EnemyForm, LevelData, SimData } from '../contract/index';
import { eliteSlotBodies } from './plan';

/** Seconds in a minute: a unit of time, not a number of the game. */
const S_PER_MIN = 60;
/** Per cent to a share: a unit, not a number of the game. */
const PER_CENT = 100;

/** A body the waves can send: its role, its data id and its class. */
export interface WaveBody {
  role: string;
  name: string;
  id: DataId;
  hpClass: string;
}

function idOf(data: SimData, landCode: string, name: string): DataId {
  for (const group of Object.values(data.tables.catalogue)) {
    for (const id of group.order) {
      const item = group.items[id]!;
      if (item['Land']?.raw === landCode && item['Shown name']?.raw === name) return id;
    }
  }
  throw new Error(`The catalogue holds no body "${name}" of ${landCode}`);
}

/** The wave seconds at which a level's gold runners come (BALANCE.md l.328, `ev_gold_runner_times_s`), in order. */
export function goldTimesS(level: LevelData): number[] {
  return goldRunnerTimesS(level.lengthS);
}

/**
 * The regular bodies a level has taught, in roster order: the bodies of the land first met on this level or an
 * earlier one, whose behaviour is a role with cards of its own (an event-only body and a named elite are none).
 */
export function taughtBodies(data: SimData, level: LevelData): WaveBody[] {
  const land = data.tables.rosters.find((l) => l.code === level.landCode);
  if (!land) throw new Error(`The rosters hold no land ${level.landCode}`);
  const out: WaveBody[] = [];
  for (const body of land.bodies) {
    const role = body.fields['Behaviour']?.raw;
    const met = body.fields['First met']?.level;
    const hpClass = body.fields['Stats']?.classes?.['health']?.class;
    if (!role || !hpClass || met === undefined || met > level.level) continue;
    if (hpClass === 'Elite' || !data.tables.enemyCardsByBehaviour[role]) continue;
    if (out.some((b) => b.role === role)) continue;
    out.push({ role, name: body.name, id: idOf(data, level.landCode, body.name), hpClass });
  }
  return out;
}

/**
 * The role of a body of a level's land, by the roster (its Behaviour); null for a body that land's roster
 * does not hold.
 */
export function roleOfBody(data: SimData, level: LevelData, id: DataId): string | null {
  const land = data.tables.rosters.find((l) => l.code === level.landCode);
  for (const group of Object.values(data.tables.catalogue)) {
    const item = group.items[id];
    if (!item || item['Land']?.raw !== level.landCode) continue;
    return land?.bodies.find((b) => b.name === item['Shown name']?.raw)?.fields['Behaviour']?.raw ?? null;
  }
  return null;
}

/** The first body of a role in a level's land, in roster order, taught or not; null where the roster holds none. */
export function landBodyOfRole(data: SimData, level: LevelData, role: string): DataId | null {
  const land = data.tables.rosters.find((l) => l.code === level.landCode);
  const body = land?.bodies.find((b) => b.fields['Behaviour']?.raw === role);
  return body ? idOf(data, level.landCode, body.name) : null;
}

/**
 * The gold runner of a level, or null (kit/addenda/004, rule 4; ENEMIES-rosters.md): it is the land's Plunderer,
 * and it runs from the level on which the roster first meets it. A land whose roster holds none has none.
 */
export function goldRunner(data: SimData, level: LevelData): { name: string; id: DataId } | null {
  const land = data.tables.rosters.find((l) => l.code === level.landCode);
  const body = land?.bodies.find((b) => b.fields['Behaviour']?.raw === 'Plunderer');
  const met = body?.fields['First met']?.level;
  if (!body || met === undefined || met > level.level) return null;
  return { name: body.name, id: idOf(data, level.landCode, body.name) };
}

/**
 * The level of a land on which its gold runner holds his lesson's beat, or null for a land with no Plunderer
 * (ENEMIES-behaviours.md l.648, "Crow Sweep on LA1 level 5 and Plunderer on its first levels use their first
 * eligible formation or gold-event time"): the level on which the roster first meets him. The gates ride
 * with him (the lead's order of Dec 4, 2026, 12:18 AM MT, the gate's rev: "beat back on level 6"), so a
 * level with walls sends him as any other.
 */
export function goldLessonLevel(data: SimData, landCode: string): number | null {
  const land = data.tables.rosters.find((l) => l.code === landCode);
  return land?.bodies.find((b) => b.fields['Behaviour']?.raw === 'Plunderer')?.fields['First met']?.level ?? null;
}

/** The roles the roster first meets on this very level, in roster order. The order of the level's lessons is not this one: lessonRoles. */
export function newRoles(data: SimData, level: LevelData): string[] {
  const land = data.tables.rosters.find((l) => l.code === level.landCode)!;
  const taught = taughtBodies(data, level);
  return taught.filter((b) => land.bodies.find((x) => x.name === b.name)!.fields['First met']!.level === level.level).map((b) => b.role);
}

/** The shares of every profile (BALANCE.md, "Arrivals by role in mixed waves"), as shares of one. */
export function profileShares(data: SimData): Record<string, number[]> {
  const table = data.tables.firstRun['enemies']!.tables.find((t) => t.header[0]?.startsWith('Profile'));
  if (!table) throw new Error('The data holds no table of the wave profiles');
  const out: Record<string, number[]> = {};
  for (const row of table.rows) {
    const names = row[table.header[0]!]!.raw.split(',').map((n) => n.trim());
    const cell = row[table.header[1]!]!;
    const shares = (Array.isArray(cell.value) ? (cell.value as number[]) : [cell.value as number]).map((x) => x / PER_CENT);
    for (const name of names) out[name] = shares;
  }
  return out;
}

/** The profile names of each minute of a level of this length, each with its alternatives in written order. */
export function profilesByMinute(data: SimData, level: LevelData): string[][] {
  const table = data.tables.firstRun['enemies']!.tables.find((t) => t.header[0] === 'Level length');
  const label = `${level.lengthS / S_PER_MIN} minutes`;
  const row = table?.rows.find((r) => r['Level length']!.raw.startsWith(label));
  if (!table || !row) throw new Error(`The data holds no wave_profile_by_minute row for a level of ${label}`);
  return row[table.header[1]!]!.raw.split(',').map((entry) => entry.split(' or ').map((n) => n.trim()));
}

/** The rule's own lists beside the rows (ENEMIES-behaviours.md l.645, l.646), as the data's view holds them. */
export interface SlotRule {
  /** The names a row gives a lesson's slot, in order: the first new role's, the second's. */
  lessons: readonly string[];
  /** The supports: the same one is not chosen in two blocks that follow each other. */
  supports: readonly string[];
  /** What an empty required slot tries, in order. */
  emptyRequiredSlot: readonly string[];
}

/** The rule's lists of the plan. */
export function minuteRule(): SlotRule {
  return views.minutePattern;
}

/** A row of the minute pattern resolved for a level: a body a slot, or null where the rule leaves it empty. */
export interface ResolvedRow {
  row: MinuteRow;
  slots: (WaveBody | null)[];
  /** The role the row's lesson slot shows for the first time, or null. */
  lessonRole: string | null;
}

/**
 * The slots of a run's rows, resolved in written order (ENEMIES-behaviours.md l.645): "Within a slot, try
 * alternatives left-to-right, preferring roles not scheduled in the previous active block; if none qualifies,
 * retry in written order. Exclude roles without a local roster body, roles not yet taught and a role already
 * chosen earlier in the row. Do not choose the same support (Splitter, Summoner or War Banner) in consecutive
 * blocks. An empty required slot tries an eligible unused Pack Flanker and then Swarmer; once both are already
 * chosen or ineligible, leave it empty. An optional slot with no safe eligible body stays empty." And l.646:
 * "The lesson slot itself may debut that role, never a different untaught one."
 *
 * `bodies` are the level's local bodies, a role a body; `fresh` the roles new on this level in the order of
 * their lessons (the first is the row's first lesson name, the second its second). A role of `fresh` is taught
 * from the row whose lesson slot shows it.
 *
 * PICK (l.645 says "the previous active block" and no more): the block before, among the rows with a body in
 * a slot; a row of no arrivals (the closing fight) is none. To undo: take the row before, whatever it holds.
 * PICK (l.645, "Do not choose the same support ... in consecutive blocks"): the support of the block before is
 * shut out of every slot of the row, of the required slot's two tries as well. To undo: drop `barred`.
 * A row's word "known" (l.658) asks what the rule already asks of every role, that it is taught.
 */
export function resolveRows(rows: readonly MinuteRow[], bodies: readonly WaveBody[], fresh: readonly string[], rule: SlotRule = minuteRule()): ResolvedRow[] {
  const shown = new Set<string>();
  const out: ResolvedRow[] = [];
  let before: string[] = [];
  for (const row of rows) {
    const slots: (WaveBody | null)[] = [];
    let lessonRole: string | null = null;
    const barred = (role: string): boolean => rule.supports.includes(role) && before.includes(role);
    const free = (role: string): WaveBody | null => {
      const body = bodies.find((b) => b.role === role);
      if (!body || barred(role) || slots.some((b) => b?.role === role)) return null;
      return body;
    };
    const taught = (role: string): WaveBody | null => (fresh.includes(role) && !shown.has(role) ? null : free(role));
    for (const slot of row.slots) {
      const offers: { body: WaveBody; lesson: boolean }[] = [];
      for (const alt of slot.alternatives) {
        const nth = rule.lessons.indexOf(alt.role);
        if (nth < 0) {
          const body = taught(alt.role);
          if (body) offers.push({ body, lesson: false });
          continue;
        }
        const role = fresh[nth];
        const body = role === undefined || row.noNewRole || shown.has(role) ? null : free(role);
        if (body) offers.push({ body, lesson: true });
      }
      let pick = offers.find((o) => !before.includes(o.body.role)) ?? offers[0];
      if (!pick && !slot.optional) {
        for (const role of rule.emptyRequiredSlot) {
          const body = taught(role);
          if (body) {
            pick = { body, lesson: false };
            break;
          }
        }
      }
      slots.push(pick ? pick.body : null);
      if (pick?.lesson) {
        shown.add(pick.body.role);
        lessonRole = pick.body.role;
      }
    }
    out.push({ row, slots, lessonRole });
    if (slots.some((b) => b !== null)) before = slots.filter((b): b is WaveBody => b !== null).map((b) => b.role);
  }
  return out;
}

/** The rows of a level's run, in written order: the rows of the two columns whose levels hold this level (l.643). */
export function rowsOfLevel(level: LevelData): MinuteRow[] {
  return [...minuteRows('run'), ...minuteRows('lord')].filter((r) => r.levels.from <= level.level && level.level <= r.levels.to);
}

/**
 * The roles a level's lessons show, in order (l.646: "`Lesson A` means the first new regular role in that
 * level's first-meeting entry (Pack Flanker on level 1, because minute zero teaches Swarmer); `Lesson B` means
 * the second"; l.703, under the table of first meetings: "In each two-item cell the comma is order, not
 * simultaneity"): the roles of the level's first-meeting entry in the order the entry writes them (the data's
 * firstMeetingRoles), of them the ones the roster first meets on this very level (newRoles: what is new is
 * the roster's word still, and the data's own test holds that the two name the same roles), less the ones the
 * row of the level's first second names (that row teaches them) and the ones no row names at all (slotRoles).
 * A level the table has no column for has no entry and no lesson.
 */
export function lessonRoles(data: SimData, level: LevelData): string[] {
  const first = rowsOfLevel(level).filter((r) => r.startS === 0).flatMap((r) => r.slots.flatMap((s) => s.alternatives.map((a) => a.role as string)));
  const regular = slotRoles();
  const fresh = newRoles(data, level);
  return (firstMeetingRoles(level.landCode, level.level) as string[]).filter((role) => fresh.includes(role) && regular.has(role) && !first.includes(role));
}

/**
 * The roles a slot of the pattern names, in either column: the regular roles of the waves. A role no row names
 * (the gold runner's) has no slot, and its lesson fills none (l.646, "An event-only lesson does not fill a
 * regular slot"; l.648).
 */
export function slotRoles(): Set<string> {
  return new Set([...minuteRows('run'), ...minuteRows('lord')].flatMap((r) => r.slots.flatMap((s) => s.alternatives.map((a) => a.role as string))));
}

const resolved = new WeakMap<LevelData, ResolvedRow[]>();

/** The level's rows, resolved once a level (the data never changes under a run). */
export function resolvedRows(data: SimData, level: LevelData): ResolvedRow[] {
  let rows = resolved.get(level);
  if (!rows) {
    rows = resolveRows(rowsOfLevel(level), taughtBodies(data, level), lessonRoles(data, level));
    resolved.set(level, rows);
  }
  return rows;
}

/**
 * A profile's shares on a row's slots, as shares of one (BALANCE.md l.221, "A slot the filter leaves empty is
 * set to 0 and the rest scaled back to 100, in the same order"): `filled` says which slots hold a body. A
 * profile of as many shares as slots are filled is theirs in order; any other is laid on the slots as written,
 * an empty slot at nought (the PICK at minutePlan).
 */
export function slotShares(own: readonly number[], filled: readonly boolean[]): number[] {
  const left = filled.filter((f) => f).length;
  let nth = 0;
  const weights = filled.map((f, i) => (f ? own[own.length === left ? nth++ : i] ?? 0 : 0));
  const sum = weights.reduce((a, b) => a + b, 0);
  return weights.map((w) => (sum > 0 ? w / sum : 0));
}

export interface MinutePlan {
  /** The profile's name; '' past the last minute (the closing fight only). */
  profile: string;
  /**
   * The role slots in order, each with its body and its share of arrivals (the shares add to one); `nth` is
   * the slot's place in its row, from one, as the rows count them ("slot two", l.661).
   */
  slots: { role: string; body: DataId; hpClass: string; share: number; nth: number }[];
  /** True for the minute in which a new role is first shown (its lesson_beat_s). */
  lessonBeat: boolean;
  /** The role that minute shows for the first time, or null. */
  lessonRole: string | null;
  /** The row of the minute, or null past the last one. */
  row: MinuteRow | null;
  /**
   * The most roles a block of this level may hold (ENEMIES-behaviours.md l.649: "three roles in an ordinary
   * block, four only in late capstone blocks on levels 8 to 10"), by the data's view of that line.
   */
  roleCap: number;
}

/** The most roles a block of a level may hold (l.649): the capstone levels' count on them, the ordinary one elsewhere. */
export function blockRoles(level: LevelData): number {
  const caps = roleCaps();
  return caps.capstoneLevels.from <= level.level && level.level <= caps.capstoneLevels.to ? caps.capstoneBlockRoles : caps.ordinaryBlockRoles;
}

/**
 * The resolved minute of a level (ENEMIES-behaviours.md l.643 to l.668; BALANCE.md l.220 to l.222): the row of
 * the level's run that starts on this minute, its slots resolved by the rule (resolveRows), then the profile
 * (l.647, "Resolve the ordered role slots before choosing the matching balance profile"; BALANCE.md l.220,
 * "the one whose number of roles matches the roles left after the eligibility filter is chosen first"), then
 * its shares laid on the slots in order, an empty slot at nought and the rest scaled back to one (BALANCE.md
 * l.221, "A slot the filter leaves empty is set to 0 and the rest scaled back to 100, in the same order").
 *
 * PICK (BALANCE.md l.220 says which of two profiles is "chosen first" and not what stands when neither has the
 * number of roles left): the first written. To undo: one line here.
 * PICK (BALANCE.md l.203, "the shares go to the wave's ordered regular positions after that filter", beside
 * l.221's "set to 0 ... in the same order"): where the chosen profile has as many shares as roles are left
 * they are those roles', in order, though an empty slot lies between them; a profile of another length is
 * laid on the slots as written. To undo: lay every profile on the slots as written.
 */
export function minutePlan(data: SimData, level: LevelData, minute: number): MinutePlan {
  const none: MinutePlan = { profile: '', slots: [], lessonBeat: false, lessonRole: null, row: null, roleCap: blockRoles(level) };
  const names = profilesByMinute(data, level)[minute];
  const at = resolvedRows(data, level).find((r) => r.row.startS === minute * S_PER_MIN);
  if (!names || !at) return none;
  const shares = profileShares(data);
  const left = at.slots.filter((b) => b !== null).length;
  const profile = names.find((n) => shares[n]?.length === left) ?? names[0]!;
  const own = shares[profile];
  if (!own) throw new Error(`The data holds no shares for the profile "${profile}"`);
  const share = slotShares(own, at.slots.map((b) => b !== null));
  const slots: MinutePlan['slots'] = [];
  at.slots.forEach((b, i) => {
    if (b !== null && share[i]! > 0) slots.push({ role: b.role, body: b.id, hpClass: b.hpClass, share: share[i]!, nth: i + 1 });
  });
  return { profile, slots, lessonBeat: at.lessonRole !== null, lessonRole: at.lessonRole, row: at.row, roleCap: blockRoles(level) };
}

/** The lesson's one companion (l.646, "with a familiar Swarmer as its only companion"; l.648). */
export const LESSON_COMPANION = 'Swarmer';

/** What stands on the field on a tick, as far as the rows and their rule ask (l.645 to l.648, l.668). */
export interface LiveNow {
  /** A lesson's beat runs. */
  lessonBeat: boolean;
  /** The beat that runs is an event-only lesson's (l.648). */
  eventLesson: boolean;
  /** A gold runner the gold event sent is on the field. */
  gold: boolean;
  /** A scripted event is in play: its warning runs, or a body it brought lives. */
  scripted: boolean;
  /** The event-only flock is active (l.649): a body of a Crow Sweep lives, from its forming outside an edge. */
  flock: boolean;
  /** The row's last quiet seconds run (l.668). */
  quiet: boolean;
  /**
   * The knight has no way out on this tick (l.39, "Keep a way out"; l.645, "An optional slot with no safe
   * eligible body stays empty"): the rider's own answer, asked by the director's step and never measured
   * here. Absent is false: a tick nobody asked of stands as one with a way out.
   */
  noWayOut?: boolean;
}

/** Nothing of it: the shares stand as the minute's plan gives them. */
export const LIVE_NONE: LiveNow = { lessonBeat: false, eventLesson: false, gold: false, scripted: false, flock: false, quiet: false };

/**
 * The shares of a minute's slots on a tick, a share a slot of `plan.slots` (ENEMIES-behaviours.md l.647: "Then
 * zero any slot a scripted event replaces and renormalize the remaining shares without sliding a later slot
 * into an earlier weight. If no slot remains, pause ordinary arrivals until a legal slot opens"). A slot at
 * nought sends nothing; every other keeps its own weight, scaled so that they add to one; all at nought is
 * the pause. The slots at nought:
 *  - l.668 (the row's `quietLastS`): every slot, while the row's last quiet seconds run ("No new behaviour,
 *    surge or mark in last `final_wave_quiet_s` 3 s before the lord cue").
 *  - l.648 ("At that time reserve the same isolated `lesson_beat_s` and only familiar Swarmer pressure"):
 *    every slot but the companion's, while an event-only lesson's beat runs.
 *  - l.658 (the slot's `afterLessonBeat`, "optional Skirmisher or Sapper after the lesson beat"): that slot,
 *    while a lesson's beat runs.
 *  - l.661, l.666 (the row's `event`): the slot the row's event takes, while that event is in play: a gold
 *    event's is "the last occupied non-Swarmer slot", a scripted event's the slot of the row's number.
 *  - l.649 ("An event-only flock or fleeing loot target takes one role place while active"), as the lead
 *    ruled it on Dec 4, 2026, 8:57 PM MT (the mapper's row O1100, question 2): while the flock is active in
 *    a minute whose sending slots already fill the block's count (`roleCap`), it replaces a slot: "the rows
 *    optional slot if it has one, else its last slot that is no lesson slot; never the first slot unless it
 *    is the only one. That slot is zero for the events active time, the shares are made anew by l.647 ...,
 *    and the slot returns when the event ends". The event does not wait for a block with room. The bodies
 *    of that slot already on the field are not touched (l.645, "Previously living bodies retain their
 *    scripts").
 *  - l.645 ("An optional slot with no safe eligible body stays empty"), as the lead ruled it on Dec 10, 2026,
 *    8:47 AM MT (the mapper's row O827, its fourth clause): "SAFE there is the plans own Keep a way out (l.39,
 *    with D5 and D9 by l.33 for what a safe route has to prove) as built, asked when an optional slot is
 *    resolved; no new rule and no new number; an optional slot with no safe eligible body stays empty
 *    (l.645)": each slot the row writes as optional, while the knight has no way out (`live.noWayOut`). It
 *    stands before the flock's clause, so a slot it empties has made the flock's room.
 *
 * PICK (l.658 says "after the lesson beat" and names no beat): no beat of a lesson runs, whichever lesson's.
 * To undo: drop the line of `afterLessonBeat`.
 * PICK (l.661, "if it has a safe exit", and l.667, "subject to the safe gap": the plan gives no test of
 * "safe" an event's slot could be asked): nothing more is asked of the event than that it is in play. To
 * undo: a test here, when the plan names one.
 * PICK (the ruling of l.645, "asked when an optional slot is resolved", names no time): the slot is resolved
 * on each tick's shares, as every clause above is, so it is empty while no way out stands and returns on the
 * tick one does; the bodies it sent before are not touched (l.645, "Previously living bodies retain their
 * scripts"). To undo: ask once at the minute's change in the director's step and keep the answer in its bag.
 * PICK (l.661, "the last occupied non-Swarmer slot"): the last slot of the minute that holds a body and a
 * share and whose role is not the Swarmer's.
 * PICK (l.649 and the ruling say "a minute whose slots already fill the blocks count" and not which slots
 * count): the slots that send on this tick, after the clauses above. A slot another clause already holds at
 * nought has made the room, and the flock takes no second one. To undo: count `plan.slots.length`.
 * PICK (the ruling, "the rows optional slot if it has one", of a row with two, and of one whose optional
 * slot does not send): the last optional slot that sends; with none sending, the "else". To undo: one line
 * of flockSlot.
 * PICK (the ruling, "no lesson slot"; l.646, "The lesson slot itself may debut that role"): a slot the row
 * writes with a lesson's name (minuteRule().lessons), whether or not this level has a lesson left for it.
 * To undo: ask `s.role === plan.lessonRole` in flockSlot.
 * PICK (the ruling, "never the first slot unless it is the only one", says nothing of the block when the
 * first slot is all that is left to give): no slot is given and the block holds one place over its count
 * for the flock's time; the flock does not wait (the ruling). No minute of the game's rows comes to it.
 */
export function liveShares(plan: MinutePlan, live: LiveNow): number[] {
  const row = plan.row;
  const weights = plan.slots.map((s) => s.share);
  if (row === null) return weights;
  if (live.quiet) return weights.map(() => 0);
  plan.slots.forEach((s, i) => {
    if (live.eventLesson && s.role !== LESSON_COMPANION) weights[i] = 0;
    if (live.lessonBeat && row.slots[s.nth - 1]?.afterLessonBeat === true) weights[i] = 0;
  });
  const event = row.event;
  if (event !== null && (event.kind === 'gold' ? live.gold : live.scripted)) {
    const slot = event.slot;
    const at = typeof slot === 'number'
      ? plan.slots.findIndex((s) => s.nth === slot)
      : plan.slots.reduce((last, s, i) => (s.role !== LESSON_COMPANION ? i : last), -1);
    if (at >= 0) weights[at] = 0;
  }
  if (live.noWayOut === true) for (const at of optionalSlots(plan)) weights[at] = 0;
  if (live.flock && weights.filter((w) => w > 0).length + roleCaps().eventRolePlaces > plan.roleCap) {
    const at = flockSlot(plan, row, weights);
    if (at >= 0) weights[at] = 0;
  }
  const sum = weights.reduce((a, b) => a + b, 0);
  return weights.map((w) => (sum > 0 ? w / sum : 0));
}

/** The slots of `plan.slots` the minute's row writes as optional (l.645), by their place in the plan. */
function optionalSlots(plan: MinutePlan): number[] {
  const row = plan.row;
  if (row === null) return [];
  return plan.slots.map((s, i) => (row.slots[s.nth - 1]?.optional === true ? i : -1)).filter((i) => i >= 0);
}

/**
 * Whether an optional slot of the minute sends on a tick of these shares (./index.ts asks the rider's way out
 * only where one does: a minute with none, and a tick another clause already holds it at nought, ask
 * nothing).
 */
export function optionalSends(plan: MinutePlan, shares: readonly number[]): boolean {
  return optionalSlots(plan).some((at) => (shares[at] ?? 0) > 0);
}

/**
 * The slot of `plan.slots` the event-only flock replaces in a full block (liveShares, the clause of l.649), or
 * -1: among the slots that send, the row's optional slot (the last of them), else the last slot the row
 * writes with no lesson's name; never the first of the minute's slots unless it is the only one.
 */
function flockSlot(plan: MinutePlan, row: MinuteRow, weights: readonly number[]): number {
  const lessons: readonly string[] = minuteRule().lessons;
  let optional = -1;
  let last = -1;
  plan.slots.forEach((s, i) => {
    const written = row.slots[s.nth - 1];
    if (weights[i]! <= 0 || written === undefined) return;
    if (written.optional) optional = i;
    if (!written.alternatives.some((a) => lessons.includes(a.role))) last = i;
  });
  const at = optional >= 0 ? optional : last;
  return at === 0 && plan.slots.length > 1 ? -1 : at;
}

/** A level's rows, read once a level (the data never changes under a run). */
const levelRows = new WeakMap<LevelData, MinuteRow[]>();

/** The eligible mix of a tick, as a word (l.647, "Reset counts at a minute change or when the eligible mix changes"): which slots send. */
export function mixOf(shares: readonly number[]): string {
  return shares.map((w) => (w > 0 ? '1' : '0')).join('');
}

/**
 * Whether the row's last quiet seconds run at this second of the wave clock (l.668, "No new behaviour, surge
 * or mark in last `final_wave_quiet_s` 3 s before the lord cue"): the row of the second writes them
 * (`quietLastS`), and they are its last.
 * PICK (l.668 says "before the lord cue" and the row holds no time of a cue): the row's own end, the start of
 * the row that follows it in the level's run (the row of the lord's duel). To undo: the fight's own second.
 * What it holds back is the waves' arrivals (liveShares). The events need nothing of it: none starts in the
 * seconds before a fight's warning (BALANCE.md l.330, `ev_boss_clear_s`), which hold these.
 * PICK (ENEMIES-behaviours.md l.667 writes the seconds under a setting's name, "in last `final_wave_quiet_s`
 * 3 s", and the settings hold no setting of that name): the seconds are the row's own, as the row writes
 * them beside the name (the data's view, `quietLastS`); no setting is read and none is added. To undo: a
 * setting of that name in the data, read here in place of the row's seconds.
 */
export function quietAt(level: LevelData, waveS: number): boolean {
  let rows = levelRows.get(level);
  if (!rows) levelRows.set(level, (rows = rowsOfLevel(level)));
  const at = rows.findIndex((r, i) => r.startS <= waveS && (rows[i + 1] === undefined || waveS < rows[i + 1]!.startS));
  const row = rows[at];
  const next = rows[at + 1];
  if (!row || !next || row.quietLastS === null) return false;
  return waveS >= next.startS - row.quietLastS;
}

/**
 * The owed-count rule (ENEMIES-behaviours.md l.647): the next arrival goes to the slot with the greatest owed
 * count, its share times the next total arrival count less its arrivals so far; ties by slot order.
 */
export function owedCounts(shares: number[], arrivals: number[]): number[] {
  const next = arrivals.reduce((a, b) => a + b, 0) + 1;
  return shares.map((share, i) => share * next - (arrivals[i] ?? 0));
}

export function owedSlot(shares: number[], arrivals: number[]): number {
  const owed = owedCounts(shares, arrivals);
  let best = 0;
  for (let i = 1; i < owed.length; i++) if (owed[i]! > owed[best]!) best = i;
  return best;
}

/** The count factor of a level (BALANCE.md l.242): on the minimum alive and on the flow. */
export function countFactor(data: SimData, level: LevelData): number {
  return (1 + data.number('level_count_step') * (level.level - 1)) * (1 + data.number('land_count_step') * (level.land - 1));
}

/**
 * The land's own factor on the minimum alive and on the flow (BALANCE.md l.254: "lands 4 to 8 carry one extra
 * factor each ... Lands 1 to 3 are 1 in every row"; l.259 `crowd_land_mult`, "Director minimum and flow,
 * levels 1 to 9"; l.262 `lord_crowd_land_mult`, "Director minimum and flow in the lord level (kept as a
 * lever)"). The lord level is the level a lord fights on, as its length has it.
 */
export function crowdLandFactor(level: LevelData): number {
  const lord = level.fights.some((f) => f.row.lord === true);
  return landMult(lord ? 'lord_crowd_land_mult' : 'crowd_land_mult', level.land);
}

/** The health of an enemy is its base times this (BALANCE.md l.238 to l.240): the clock, the level, the land. */
export function hpGrowth(data: SimData, level: LevelData, waveS: number): number {
  return (1 + data.number('hp_clock_growth') * (waveS / level.lengthS))
    * (1 + data.number('level_hp_step') * (level.level - 1))
    * (1 + data.number('land_hp_step') * (level.land - 1));
}

export interface Budget {
  /** The minimum alive. */
  aliveMin: number;
  /** The flow in bodies a second. */
  flowPerS: number;
}

/**
 * The budget at a moment of the wave clock (BALANCE.md l.283 to l.293; the model's run_level): the minimum
 * alive and the flow rise evenly from their start to their end with the clock, each times the count factor
 * and the land's own factor (l.293, "Both numbers are multiplied by the count factors in section 5"; l.254
 * to l.262); the flow is raised in the
 * pre_boss_ramp_s before each boss; both are lowered for post_boss_dip_s after each middle boss that is over.
 */
export function budgetAt(data: SimData, level: LevelData, waveS: number, fightsDone: readonly number[]): Budget {
  const lord = level.fights.some((f) => f.row.lord === true);
  const f = waveS / level.lengthS;
  const cnt = countFactor(data, level) * crowdLandFactor(level);
  const minStart = data.number('alive_min_start');
  const flowStart = data.number('flow_start_per_min');
  let aliveMin = (minStart + (data.number(lord ? 'lord_alive_min_end' : 'alive_min_end') - minStart) * f) * cnt;
  let flow = ((flowStart + (data.number(lord ? 'lord_flow_end_per_min' : 'flow_end_per_min') - flowStart) * f) * cnt) / S_PER_MIN;
  const next = level.fights.map((x) => x.atS).find((at) => at > waveS);
  if (next !== undefined && next - waveS <= data.number('pre_boss_ramp_s')) flow *= data.number('pre_boss_ramp');
  const dipS = data.number('post_boss_dip_s');
  if (level.fights.some((x, i) => !x.last && fightsDone.includes(i) && waveS >= x.atS && waveS < x.atS + dipS)) {
    flow *= data.number('post_boss_dip');
    aliveMin *= data.number('post_boss_dip');
  }
  return { aliveMin, flowPerS: flow };
}

/** The base health of a body of a class in a form, before growth. */
export function baseHp(data: SimData, hpClass: string, form: EnemyForm): number {
  if (form === 'namedElite' || hpClass === 'Elite') return data.number('hp_elite');
  const own = data.number(`hp_${hpClass.toLowerCase()}` as SettingName);
  if (form !== 'elite') return own;
  // The elite form: Elite health times the share of its class (elite_version_hp_by_class, in the order of the class table).
  const table = data.tables.firstRun['enemies']!.tables.find((t) => t.header.includes('Class') && t.header.includes('Typical speed'))!;
  const share = data.numbers('elite_version_hp_by_class')[table.rows.findIndex((r) => r['Class']!.raw.startsWith(hpClass))];
  if (share === undefined) throw new Error(`elite_version_hp_by_class holds no share for the class ${hpClass}`);
  return data.number('hp_elite') * share;
}

/** The body radius of a class in a form, in L. */
export function bodyRadius(data: SimData, hpClass: string, form: EnemyForm): number {
  const size = form === 'elite' || form === 'namedElite' ? 'elite' : hpClass.toLowerCase();
  return data.number(`enemy_${size}_body_radius_L` as SettingName);
}

export interface EliteSlot {
  body: DataId;
  form: EnemyForm;
  hpClass: string;
}

/** The body of each elite slot of a level. */
export function eliteSlots(data: SimData, level: LevelData): EliteSlot[] {
  const land = data.tables.rosters.find((l) => l.code === level.landCode)!;
  return eliteSlotBodies(level.landCode, level.level).map(({ name, named }) => {
    const hpClass = land.bodies.find((b) => b.name === name)?.fields['Stats']?.classes?.['health']?.class;
    if (!hpClass) throw new Error(`The rosters hold no class for the elite body "${name}"`);
    return { body: idOf(data, level.landCode, name), form: named ? 'namedElite' : 'elite', hpClass };
  });
}

/** True inside a clear window of a boss (BALANCE.md l.317): the seconds before it and the seconds after it. */
export function inClearWindow(data: SimData, level: LevelData, waveS: number): boolean {
  const before = data.number('elite_clear_before_boss_s');
  const after = data.number('elite_clear_after_boss_s');
  return level.fights.some((f) => waveS > f.atS - before && waveS < f.atS + after);
}
