// What the director reads of a level from the data: the taught roles and their bodies, the minute plan with
// its profiles and shares, the budget of a moment, the growth of health, the elite slots.
import { landMult } from '../../data/index';
import type { SettingName } from '../../data/index';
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

/** The roles first met on this very level, in roster order (the level's first-meeting entry). */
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

export interface MinutePlan {
  /** The profile's name; '' past the last minute (the closing fight only). */
  profile: string;
  /** The role slots in order, each with its body and its share of arrivals (the shares add to one). */
  slots: { role: string; body: DataId; hpClass: string; share: number }[];
  /** True for the minute in which a new role is first shown (its lesson_beat_s). */
  lessonBeat: boolean;
}

/**
 * The resolved minute of a level (work/PHASE-1-MAP.md, 1.2; ENEMIES-behaviours.md l.645 to l.663; rulings O3).
 *
 * PICK (ENEMIES-behaviours.md l.645, l.653 to l.662): the rows of the minute table name roles in prose; for a
 * level whose taught roles are the land's first two (LA1.1) every row falls back to those two, so the slots are
 * resolved by rule and not read from the rows: the taught roles in roster order; in a Lesson minute the lesson's
 * role first (Lesson A is the first role new on this level after the one minute zero shows, Lesson B the
 * second), and where no new role is left the fallback pair of l.645, an unused Pack Flanker and then Swarmer,
 * with no isolated beat (ruling O3). Where a minute offers two profiles the first with no more shares than
 * roles is taken (BALANCE.md l.220; ruling O3).
 */
export function minutePlan(data: SimData, level: LevelData, minute: number): MinutePlan {
  const byMinute = profilesByMinute(data, level);
  const names = byMinute[minute];
  if (!names) return { profile: '', slots: [], lessonBeat: false };
  const taught = taughtBodies(data, level);
  const shares = profileShares(data);
  const profile = names.find((n) => (shares[n]?.length ?? Infinity) <= taught.length) ?? names[names.length - 1]!;
  const own = shares[profile];
  if (!own) throw new Error(`The data holds no shares for the profile "${profile}"`);

  let order = taught;
  let lessonBeat = false;
  if (profile === 'Lesson') {
    const lessonNo = byMinute.slice(0, minute).filter((n) => n.includes('Lesson')).length;
    const fresh = newRoles(data, level).filter((r) => r !== taught[0]?.role);
    const role = fresh[lessonNo];
    if (role) {
      lessonBeat = true;
      order = [taught.find((b) => b.role === role)!, ...taught.filter((b) => b.role !== role)];
    } else {
      const fallback = ['Pack Flanker', 'Swarmer'].map((r) => taught.find((b) => b.role === r)).filter((b): b is WaveBody => b !== undefined);
      order = [...fallback, ...taught.filter((b) => !fallback.includes(b))];
    }
  }
  const used = own.slice(0, order.length);
  const sum = used.reduce((a, b) => a + b, 0);
  return {
    profile,
    slots: used.map((share, i) => ({ role: order[i]!.role, body: order[i]!.id, hpClass: order[i]!.hpClass, share: share / sum })),
    lessonBeat,
  };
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
