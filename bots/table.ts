// The table of the riders (work/PHASE-1-MAP.md, 5.4; kit/07-QUALITY-BAR.md, M5): one line per target row of
// game-plan/BALANCE.md, section 1, and rider, with the band and the model's reading read by script with their
// lines, the riders' reading with its seed count and 95% interval, the reading in the words of LR93 and the
// lever where the reading is not inside its band. Under it: the gold, the middle boss, the attacks avoided, the
// lines by minute, the opening minute, the cap and the events. Nothing here is a number of the game.
import { ADDENDUM, ADDENDUM_FILE, GIANT_LEVERS } from './manager';
import { BALANCE_FILE, CORRECTED_OUTPUT_FILE, NO_CELL, S_PER_MIN, modelGold, modelReading, readLevers } from './plan';
import type { Band, LevelFacts, Measure, ModelOutput, RiderName, TargetRow } from './plan';
import type { AttackCount, RunRecord } from './play';
import { ATTACK_KINDS } from './policy';
import type { AttackKind } from './policy';
import { inside, median, medianInterval, rateInterval, readLr93, reaches } from './stats';
import type { Interval } from './stats';

/** The runs of one rider, the steering way or the model's way (ruling O10: printed in rows apart). */
export interface RiderRuns {
  rider: RiderName;
  modelWay: boolean;
  records: RunRecord[];
}

export interface TableInput {
  levelId: string;
  level: LevelFacts;
  /**
   * The fights of the level as the data's rows hold them (`data.level(id).fights`): the writer lays the lines on
   * harm from them (harmNotes), so that no table of rides is written without them, whoever calls (row O3437).
   */
  fights: readonly FightRow[];
  seedFrom: number;
  seeds: number;
  dataHash: string;
  buildCommit: string;
  capRow: { name: string; ordinary: number; event: number };
  targets: TargetRow[];
  /** The model's reading for the riders: the corrected copy's output (addendum 004, rule 1). */
  model: ModelOutput;
  /** The plan's own model output, printed beside a row where the two files differ. */
  plan: ModelOutput;
  /** The text of BALANCE.md, for the levers. */
  balanceText: string;
  runs: RiderRuns[];
  /** The model's base pickup share (no upgrades), with its lines in the model's file and in BALANCE.md. */
  pickupShare?: { value: number; file: string; line: number; planLine: number };
  /** The setting gem_merge_over, when the command read it. */
  gemCap?: number;
  /** A note under the heading: what the rules under the riders were (the real modules or stand-ins). */
  note?: string;
}

/**
 * What every table of the riders that counts harm says of the rider's eyes (the lead's ruling of Dec 6, 2026,
 * 3:56 PM MT, on the shield shove: "every table of yours that counts harm says in one line that the test
 * rider is blind to a wind-up with no mark"). No rule and no number moves by it; a rider that draws for such
 * a tell is a row of the balance pass of Phase 3.
 */
export const BLIND_NOTE = "The harm these rows count is that of a test rider who is blind to a wind-up with no mark: he steers by a mark on the ground and by a shot alone, so a strike whose only warning is the body's wind-up (game-plan/ENEMIES-behaviours.md l.168, \"No ground mark for a regular\") lands on him where a player who reads the wind-up rides clear (the lead's ruling of Dec 6, 2026, 3:56 PM MT; a rider that draws for such a tell is a row of the balance pass of Phase 3).";

/** The role of the boss whose bolts the rider rides back into (the riders' finding RIDERS-AT): the data's own word of a fight's row. */
export const STEERING_ROLE = 'Marksman';

/** One fight of a level as the data's row holds it: what steeringNote reads. */
export interface FightRow { atS: number; row: { role?: string; cardName?: string; who: string } }

/**
 * What a table that holds a Marksman's fight says more (the lead's ruling of Dec 6, 2026, 5:29 PM MT: "every
 * table with a Marksman ... carries one line that it counts harm of his steering"): the fights of that role
 * among the levels given, each with its level and its clock, or null where none of them holds one.
 */
export function steeringNote(levels: readonly { id: string; fights: readonly FightRow[] }[]): string | null {
  const held = levels.flatMap((level) => level.fights.filter((fight) => fight.row.role === STEERING_ROLE).map((fight) => `${level.id} at ${clockText(fight.atS)} (${fight.row.cardName ?? fight.row.who})`));
  if (held.length === 0) return null;
  return `These rows count harm of the rider's own steering in the fight of a ${STEERING_ROLE}: ${held.join(', ')}. He leaves the lane of a bolt he read and rides back across it before it flies, since his cost of a place counts a read mark with no clock (the riders' finding RIDERS-AT, work/reports/riders_builder.md; the lead's ruling of Dec 6, 2026, 5:29 PM MT). A clock in that cost is a row of its own, not in the rider of these rows.`;
}

/** The lines on harm a table of these levels carries under its head: the blind line always, the steering line where a level holds such a fight. */
export function harmNotes(levels: readonly { id: string; fights: readonly FightRow[] }[]): string[] {
  const steering = steeringNote(levels);
  return steering === null ? [BLIND_NOTE] : [BLIND_NOTE, steering];
}

/** The riders' reading of a measure: the number, its 95% interval, the runs it is of and the runs played. */
export interface Reading {
  value: number | null;
  interval: Interval | null;
  /** The runs the number is of (a median of clears is of the clears). */
  of: number;
  played: number;
  /** What the runs it is of are, in words. */
  ofWhat: string;
  /** The least and the most of the runs it is of; absent for a rate. */
  least?: number;
  most?: number;
}

const present = (values: (number | null)[]): number[] => values.filter((v): v is number => v !== null);

function medianReading(values: number[], played: number, ofWhat: string): Reading {
  const reading: Reading = { value: median(values), interval: medianInterval(values), of: values.length, played, ofWhat };
  if (values.length > 0) {
    reading.least = Math.min(...values);
    reading.most = Math.max(...values);
  }
  return reading;
}

/** The riders' reading of a measure over the runs of one rider, counted as the model counts it (balance_model.py, `cell`). */
export function readingOf(measure: Measure, records: readonly RunRecord[], level: LevelFacts): Reading {
  const played = records.length;
  const clears = records.filter((r) => r.cleared);
  switch (measure) {
    case 'clearRate': {
      const interval = rateInterval(clears.length, played);
      return { value: played === 0 ? null : (clears.length / played) * 100, interval: interval && { lo: interval.lo * 100, hi: interval.hi * 100 }, of: played, played, ofWhat: 'runs' };
    }
    case 'lostPerMin': return medianReading(records.map((r) => r.lostPerMinPct), played, 'runs');
    case 'worstMinute': return medianReading(records.map((r) => r.worstMinutePct), played, 'runs');
    case 'firstEvolutionMin': return medianReading(present(records.map((r) => r.firstEvolutionMin)), played, 'runs with an evolution');
    case 'cards': return medianReading(clears.map((r) => r.cards), played, 'clears');
    case 'chests': return medianReading(clears.map((r) => r.chests), played, 'clears');
    case 'bossMiddleS': return medianReading(present(records.map((r) => r.bossKillS[0] ?? null)), played, 'runs that won it');
    case 'bossLastS': return medianReading(present(records.map((r) => r.bossKillS[level.fights - 1] ?? null)), played, 'runs that won it');
    // The lord's fight is the last of his level (bots/plan.ts, rowHolds: the row of the last boss is not that level's).
    case 'lordS': return medianReading(present(records.map((r) => r.bossKillS[level.fights - 1] ?? null)), played, 'runs that won it');
    case 'firstCardS': return medianReading(present(records.map((r) => r.firstCardS)), played, 'runs with a card');
    case 'firstChestS': return medianReading(present(records.map((r) => r.firstChestS)), played, 'runs with a chest');
    case 'fullBuild': {
      const full = records.filter((r) => r.fullBuild).length;
      const interval = rateInterval(full, played);
      return { value: played === 0 ? null : full, interval: interval && { lo: interval.lo * played, hi: interval.hi * played }, of: played, played, ofWhat: 'runs' };
    }
  }
}

/** A number as the table prints it: whole when whole, else one decimal. */
export function show(value: number | null, unit = ''): string {
  if (value === null) return '-';
  const text = Number.isInteger(value) ? String(value) : value.toFixed(1);
  return unit === '%' ? `${text}%` : unit === '' ? text : `${text} ${unit}`;
}

/** What opens the head's sentence of a level the model prints no cell for (bots/plan.ts, ModelOutput.cells). */
export const NO_CELL_NOTE = 'The model prints no cell for this level';
/** What the head says of the expected rider on a level after the campaign's first (bots/command.ts, runCommand). */
export const NOT_THE_PLANS_EXPECTED = 'NOT ridden as the plan means him';

/**
 * The model's cell of a row: its reading with its seeds and line, or NO_CELL alone where the model prints no
 * cell for the level (the line of the model's cells table stands once, in the head).
 */
function modelCell(text: string, seeds: number | null, line: number, more = ''): string {
  return text === NO_CELL ? NO_CELL : `${text}${more} (${seeds ?? '-'} seeds, l.${line})`;
}

/** The whole minutes of the level: the clocks of the tables by minute where the model prints no row (bots/play.ts, `wholeMinutes`). */
const wholeMinutesOf = (input: TableInput): number => Math.floor(input.level.lengthS / S_PER_MIN);

/** A reading as the table words it: the number, the seeds it is of and its 95% interval. */
export function showReading(r: Reading, measure: Measure, band: Band): string {
  if (r.value === null) return `- (0 of ${r.played} ${r.ofWhat === 'runs' ? 'runs' : r.ofWhat})`;
  const unit = measure === 'clearRate' || measure === 'lostPerMin' || measure === 'worstMinute' ? '%' : band.unit === '%' ? '' : band.unit || (measure === 'firstEvolutionMin' ? 'min' : measure.endsWith('S') ? 's' : '');
  if (measure === 'fullBuild') {
    // A count of rides worded against a line of the plan: the 95% interval of its seeds stands beside it as a share of the rides, as the clear rate's does.
    const i = rateInterval(r.value, r.played);
    return `${r.value} of ${r.played} runs (${i ? `95% ${show(i.lo * 100)} to ${show(i.hi * 100)}% of the runs` : 'no interval at this count'})`;
  }
  const seeds = r.of === r.played ? `${r.played} seeds` : `${r.of} ${r.ofWhat} of ${r.played} seeds`;
  const interval = r.interval ? `, 95% ${show(r.interval.lo)} to ${show(r.interval.hi)}` : ', no interval at this count';
  const ends = r.least === undefined || r.most === undefined ? '' : `; least ${show(r.least)}, most ${show(r.most)}`;
  return `${show(r.value, unit)} (${seeds}${interval}${ends})`;
}

/** The words of LR93 for a reading against a band; other words where the plan gives no band with edges. */
export function verdictOf(r: Reading, band: Band): string {
  if (band.kind === 'none') return 'no band for this rider';
  if (r.value === null) return 'no reading';
  // PICK (LR88, "about two minutes", gives no edge): such a band is printed and not judged.
  if (band.kind === 'about') return 'not judged: the plan gives no edge';
  if (band.kind === 'never') return r.value === 0 ? 'met' : 'not met';
  return readLr93(r.value, r.interval, band);
}

const wayName = (modelWay: boolean) => (modelWay ? "the model's way (a hit waived by a draw, RunStart.modelWay)" : 'steering');

function leversOf(input: TableInput, measure: Measure, rider: RiderName): string {
  if (measure === 'bossMiddleS' && input.level.giantMiddle) {
    const [first, ...then] = GIANT_LEVERS;
    return `\`${first}\` first, then ${then.map((l) => `\`${l}\``).join(' or ')} (${ADDENDUM}, rule 7; ruling O8)`;
  }
  const levers = readLevers(input.balanceText, measure, rider, input.level);
  if (!levers || levers.value.length === 0) return `none named (${BALANCE_FILE}, "Targets met or not")`;
  return `${levers.value.map((l) => `\`${l}\``).join(', ')} (${BALANCE_FILE} l.${levers.line})`;
}

function bar(cells: (string | number)[]): string {
  return `| ${cells.join(' | ')} |`;
}

function targetLines(input: TableInput, group: RiderRuns[]): string[] {
  const out = [
    bar(['Target row (BALANCE.md line)', 'Rider', 'Band', 'Model, corrected copy (seeds, line)', 'Riders (seeds, 95% interval)', 'Reading (LR93)', 'Lever if not met']),
    bar(['---', '---', '---', '---', '---', '---', '---']),
  ];
  for (const row of input.targets) {
    if (!row.holds || row.measure === null) {
      out.push(bar([`${row.name} (l.${row.line})`, 'every rider', '-', '-', '-', row.holds ? 'no measure of the riders answers this row' : 'not this level', '-']));
      continue;
    }
    for (const runs of group) {
      const band = row.bands[runs.rider];
      const m = modelReading(input.model, row.measure, runs.rider, input.level);
      const r = readingOf(row.measure, runs.records, input.level);
      const verdict = verdictOf(r, band);
      const lever = verdict === 'not met' || verdict === 'at the edge' ? leversOf(input, row.measure, runs.rider) : '-';
      const p = modelReading(input.plan, row.measure, runs.rider, input.level);
      const model = `${modelCell(m.text, m.seeds, m.line, row.measure === 'fullBuild' ? ' rank points of the build (median)' : '')}${p.text === m.text ? '' : `; the plan's file: ${p.text} (l.${p.line})`}`;
      out.push(bar([`${row.name} (l.${row.line})`, runs.rider, band.kind === 'none' ? '-' : band.text, model, showReading(r, row.measure, band), verdict, lever]));
    }
  }
  return out;
}

function goldLines(input: TableInput, group: RiderRuns[]): string[] {
  const out = [
    bar(['Rider', 'Riders, banked on a clear (median)', 'Model, corrected copy (line)', "The plan's file, printed (line)", 'Riders, banked on a defeat (median)', 'Model, corrected copy', "The plan's file, printed"]),
    bar(['---', '---', '---', '---', '---', '---', '---']),
  ];
  for (const runs of group) {
    const clear = runs.records.filter((r) => r.cleared).map((r) => r.goldBanked);
    const defeat = runs.records.filter((r) => !r.cleared).map((r) => r.goldBanked);
    const g = modelGold(input.model, runs.rider);
    const p = modelGold(input.plan, runs.rider);
    const one = (values: number[], what: string) => {
      const i = medianInterval(values);
      return values.length === 0 ? `- (0 ${what})` : `${show(median(values))} (${values.length} ${what}${i ? `, 95% ${show(i.lo)} to ${show(i.hi)}` : ''})`;
    };
    const printed = (m: typeof g) => (m.seeds === null ? NO_CELL : `${show(m.clear)} (${m.seeds} seeds, l.${m.line})`);
    const lost = (m: typeof g) => (m.seeds === null ? NO_CELL : show(m.defeat));
    out.push(bar([runs.rider, one(clear, 'clears'), printed(g), printed(p), one(defeat, 'defeats'), lost(g), lost(p)]));
  }
  return out;
}

function middleBossLines(input: TableInput, group: RiderRuns[]): string[] {
  const row = input.targets.find((t) => t.measure === 'bossMiddleS');
  if (!row || !row.holds) return ['Not this level.'];
  const out = [
    bar(['Rider', 'Band', 'Riders (median)', 'Reading (LR93)', 'Model, corrected copy (line)', 'Reading', "The plan's file, printed (line)", 'Reading', 'Levers']),
    bar(['---', '---', '---', '---', '---', '---', '---', '---', '---']),
  ];
  const plain = (value: number | null, band: Band) => (band.kind !== 'range' ? 'no band for this rider' : value === null ? 'no reading' : inside(value, band) ? 'met' : 'not met');
  for (const runs of group) {
    const band = row.bands[runs.rider];
    const r = readingOf('bossMiddleS', runs.records, input.level);
    const m = modelReading(input.model, 'bossMiddleS', runs.rider, input.level);
    const p = modelReading(input.plan, 'bossMiddleS', runs.rider, input.level);
    out.push(bar([
      runs.rider, band.kind === 'none' ? '-' : band.text, showReading(r, 'bossMiddleS', band), verdictOf(r, band),
      modelCell(m.text, m.seeds, m.line), plain(m.value, band),
      modelCell(p.text, p.seeds, p.line), plain(p.value, band), leversOf(input, 'bossMiddleS', runs.rider),
    ]));
  }
  return out;
}

/** The counts of one kind of many rides, added. */
export function attacksOf(rides: readonly Record<AttackKind, AttackCount>[], kind: AttackKind): AttackCount {
  const sum: AttackCount = { met: 0, reacted: 0, landed: 0 };
  for (const ride of rides) {
    sum.met += ride[kind].met;
    sum.reacted += ride[kind].reacted;
    sum.landed += ride[kind].landed;
  }
  return sum;
}

/**
 * The cells of a count of attacks of one kind, as every table of the riders words them (the table of a level,
 * below, and the campaign's, bots/campaign-ride.ts): the attacks met, those reacted to in time with their
 * share, the hits landed, and the share really avoided with its 95% interval.
 */
export function attackCells(count: AttackCount): [number, string, number, string] {
  const { met, reacted, landed } = count;
  // A hit can land from an attack the rider never met as one (a body that came from behind); the share never reads under 0.
  // PICK (ruling O10 asks for the really-avoided share and gives no rule): 1 less the hits landed over the
  // attacks met, never under 0.
  const avoided = Math.max(0, met - landed);
  const i = rateInterval(avoided, met);
  return [
    met, met === 0 ? '-' : `${reacted} (${show((reacted / met) * 100, '%')})`, landed,
    met === 0 || !i ? '-' : `${show((avoided / met) * 100, '%')} (${show(i.lo * 100)} to ${show(i.hi * 100)})`,
  ];
}

function attackLines(input: TableInput, group: RiderRuns[]): string[] {
  const share = input.model.dodge;
  const out = [
    bar(['Rider', 'Kind', 'Attacks met', 'Reacted to in time', 'Hits landed', 'Really avoided (95% interval)', `Model's share (${CORRECTED_OUTPUT_FILE} l.${share.line})`]),
    bar(['---', '---', '---', '---', '---', '---', '---']),
  ];
  for (const runs of group) {
    for (const kind of ATTACK_KINDS) {
      const model = kind === 'boss' && input.level.lord ? `${share.value.boss} (a lord: ${share.value.lord})` : String(share.value[kind]);
      out.push(bar([runs.rider, kind, ...attackCells(attacksOf(runs.records.map((r) => r.attacks), kind)), model]));
    }
  }
  return out;
}

function clockText(seconds: number): string {
  const s = Math.round(seconds);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function minuteLines(input: TableInput, group: RiderRuns[], what: 'level' | 'kills'): string[] {
  const model = what === 'level' ? input.model.levelByMinute : input.model.killsByMinute;
  const first = what === 'level' ? 0 : 1;
  // Where the model prints no row, the clocks are the level's own whole minutes, as the riders count them (bots/play.ts).
  const count = model === null ? wholeMinutesOf(input) + 1 - first : model.value.length;
  const heads = Array.from({ length: count }, (_, i) => clockText((i + first) * 60));
  const out = [bar(['Line', ...heads]), bar(['---', ...heads.map(() => '---')])];
  const plan = what === 'level' ? input.plan.levelByMinute : input.plan.killsByMinute;
  if (model === null) out.push(bar([`Model, corrected copy, expected rider: ${NO_CELL}`, ...heads.map(() => '-')]));
  else out.push(bar([`Model, corrected copy, expected rider (l.${model.line})`, ...model.value.map((v) => show(v))]));
  if (plan !== null && plan.value.join() !== model?.value.join()) out.push(bar([`The plan's file, expected rider (l.${plan.line})`, ...plan.value.map((v) => show(v))]));
  for (const runs of group) {
    const of = what === 'level' ? runs.records : runs.records.filter((r) => r.cleared);
    const line = heads.map((_, i) => show(median(of.map((r) => (what === 'level' ? r.levelByMinute[i] : r.killsByMinute[i]) ?? 0))));
    out.push(bar([`Riders, ${runs.rider} (${of.length} ${what === 'level' ? 'runs' : 'clears'})`, ...line]));
  }
  return out;
}

/** The ground by minute: the gems lying and the share of the kills' XP gathered, each the mean of the runs that reached the clock. */
function groundLines(input: TableInput, group: RiderRuns[]): string[] {
  const count = input.model.levelByMinute === null ? wholeMinutesOf(input) + 1 : input.model.levelByMinute.value.length;
  const heads = Array.from({ length: count }, (_, i) => clockText(i * 60));
  const out = [bar(['Line', ...heads]), bar(['---', ...heads.map(() => '---')])];
  const meanOf = (values: (number | null)[]): number | null => {
    const got = values.filter((v): v is number => v !== null);
    return got.length === 0 ? null : got.reduce((a, b) => a + b, 0) / got.length;
  };
  const ps = input.pickupShare;
  if (ps) out.push(bar([`Model, no upgrades: share of the gems collected, at every clock (${ps.file} l.${ps.line}; ${BALANCE_FILE} l.${ps.planLine})`, ...heads.map((_, i) => (i === 0 ? '-' : show(ps.value * 100, '%')))]));
  for (const runs of group) {
    const gems = heads.map((_, i) => runs.records.map((r) => r.gemsLyingByMinute[i] ?? null));
    const shares = heads.map((_, i) => runs.records.map((r) => r.xpGatheredShareByMinute[i] ?? null));
    out.push(bar([`Riders, ${runs.rider}: runs that reached the clock`, ...gems.map((v) => show(v.filter((x) => x !== null).length))]));
    out.push(bar([`Riders, ${runs.rider}: gems lying`, ...gems.map((v) => show(meanOf(v)))]));
    out.push(bar([`Riders, ${runs.rider}: XP lying in them`, ...heads.map((_, i) => show(meanOf(runs.records.map((r) => r.xpLyingByMinute[i] ?? null))))]));
    out.push(bar([`Riders, ${runs.rider}: share of the kills' XP gathered`, ...shares.map((v) => show(meanOf(v.map((x) => (x === null ? null : x * 100))), '%'))]));
  }
  return out;
}

function openingLines(input: TableInput, group: RiderRuns[]): string[] {
  const o = input.model.opening;
  if (!o) return ['The model prints no opening minute for this level.'];
  const heads = o.value.alive.map((a) => clockText(a.atS));
  const out = [bar(['Line (least / median / most)', ...heads]), bar(['---', ...heads.map(() => '---')])];
  const cellsOf = (m: NonNullable<ModelOutput['opening']>) => m.value.alive.map((a) => `${a.least} / ${a.median} / ${a.most}`);
  out.push(bar([`Model, corrected copy, no upgrades (${o.value.seeds} seeds, l.${o.line})`, ...cellsOf(o)]));
  const po = input.plan.opening;
  if (po && cellsOf(po).join() !== cellsOf(o).join()) out.push(bar([`The plan's file, no upgrades (${po.value.seeds} seeds, l.${po.line})`, ...cellsOf(po)]));
  for (const runs of group) {
    const cells = o.value.alive.map((_, i) => {
      const values = present(runs.records.map((r) => r.aliveAt[i] ?? null));
      return values.length === 0 ? '-' : `${Math.min(...values)} / ${show(median(values))} / ${Math.max(...values)}`;
    });
    out.push(bar([`Riders, ${runs.rider} (${runs.records.length} seeds)`, ...cells]));
  }
  return out;
}

/**
 * The highest counts beside the cap (M6; the manager's BUILD-41B, 2 (b), in the lead's mail of Dec 4, 2026,
 * 1:12 AM MT): every body alive and the director's count are both printed, and the director's count is the one judged.
 */
function capLines(input: TableInput, group: RiderRuns[]): string[] {
  const cap = input.capRow;
  const heads = ['Rider', 'Most bodies alive in any run (every body)', 'Seed', "The director's count, most in any run", 'Seed', 'Most on screen', `Cap, ordinary (cap_${cap.name})`, `Cap, event (cap_event_${cap.name})`, "The director's count within the cap (M6)"];
  const out = [bar(heads), bar(heads.map(() => '---'))];
  const topOf = (records: readonly RunRecord[], of: (r: RunRecord) => number): RunRecord | null => records.reduce<RunRecord | null>((a, r) => (a === null || of(r) > of(a) ? r : a), null);
  for (const runs of group) {
    const top = topOf(runs.records, (r) => r.maxAlive);
    const topLaid = topOf(runs.records, (r) => r.maxLaid);
    const screen = Math.max(0, ...runs.records.map((r) => r.maxOnScreen));
    const laid = topLaid?.maxLaid ?? 0;
    out.push(bar([
      runs.rider, top?.maxAlive ?? 0, top?.seed ?? '-', laid, topLaid?.seed ?? '-', screen, cap.ordinary, cap.event,
      laid <= cap.ordinary ? 'yes, within the ordinary cap' : laid <= cap.event ? 'within the event cap only' : 'NO: over the event cap',
    ]));
  }
  return out;
}

function eventLines(group: RiderRuns[], eventTypes: readonly string[]): string[] {
  const out = [bar(['Event', ...group.map((g) => `${g.rider}, all runs`), ...group.map((g) => `${g.rider}, median a run`)]), bar(['---', ...group.map(() => '---'), ...group.map(() => '---')])];
  const names = [...eventTypes];
  for (const g of group) for (const r of g.records) for (const name of Object.keys(r.events)) if (!names.includes(name)) names.push(name);
  for (const name of names) {
    const sums = group.map((g) => g.records.reduce((a, r) => a + (r.events[name] ?? 0), 0));
    const medians = group.map((g) => show(median(g.records.map((r) => r.events[name] ?? 0))));
    out.push(bar([name, ...sums, ...medians]));
  }
  return out;
}

/** The slots of a level in the order they are played: a fight's slot comes before the minute its clock holds at. */
function slotOrder(a: string, b: string): number {
  const at = (slot: string) => Number(slot.split(' ')[0]!.split(':')[0]) * 2 + (slot.includes('fight') ? 0 : 1);
  return at(a) - at(b);
}

function harmLines(group: RiderRuns[]): string[] {
  const out: string[] = [];
  for (const g of group) {
    const slots = [...new Set(g.records.flatMap((r) => [...r.harm.map((h) => h.slot), r.endSlot]))].sort(slotOrder);
    out.push(`Rider ${g.rider}, ${g.records.length} runs:`, '');
    out.push(bar(['Minute of the wave clock', 'Runs that had hits in it', 'Defeats in it', 'Hits in all', 'Health taken in all', 'By what (hits, health taken), the most first']));
    out.push(bar(['---', '---', '---', '---', '---', '---']));
    for (const slot of slots) {
      const by = new Map<string, { hits: number; taken: number }>();
      let runs = 0;
      for (const r of g.records) {
        const here = r.harm.filter((h) => h.slot === slot);
        if (here.length > 0) runs++;
        for (const h of here) {
          const sum = by.get(h.what) ?? { hits: 0, taken: 0 };
          sum.hits += h.hits;
          sum.taken += h.taken;
          by.set(h.what, sum);
        }
      }
      const list = [...by.entries()].sort((a, b) => b[1].taken - a[1].taken || (a[0] < b[0] ? -1 : 1));
      const defeats = g.records.filter((r) => !r.cleared && r.endSlot === slot).length;
      out.push(bar([
        slot, runs, defeats, list.reduce((a, [, v]) => a + v.hits, 0), show(list.reduce((a, [, v]) => a + v.taken, 0)),
        list.map(([what, v]) => `${what} (${v.hits}, ${show(v.taken)})`).join('; ') || '-',
      ]));
    }
    out.push('');
  }
  return out;
}

function endLines(group: RiderRuns[]): string[] {
  const out = [bar(['Rider', 'Runs', 'Ends by route', 'Median calls of step() a run']), bar(['---', '---', '---', '---'])];
  for (const g of group) {
    const routes: Record<string, number> = {};
    for (const r of g.records) routes[r.route] = (routes[r.route] ?? 0) + 1;
    out.push(bar([g.rider, g.records.length, Object.entries(routes).map(([k, v]) => `${k} ${v}`).join(', ') || '-', show(median(g.records.map((r) => r.steps)))]));
  }
  return out;
}

/** The head of the section of the elites: the last section of a way's rows, so that no line over it moves. */
export const ELITES_HEAD = '### Elites killed, and when';

/**
 * The elites of the runs (the manager's mail of Dec 2, 2026, 10:43 PM MT, part 3: "a row of elites killed and
 * when"; the lead's of 10:47 PM MT: the first elite killed before 5:00, deaths before 5:00). It reads the two
 * lists of the run's record and nothing else, and no other line of the table reads them.
 * PICK (the lead's mail of Dec 2, 2026, 10:47 PM MT, says "before 5:00" and no rule for another level: the
 * clock the two counts are taken before is the wave clock of the level's first fight, from the data (its
 * at_s), which is 5:00 on LA1.1. A run counts as a kill before it when its first elite killed fell at a wave
 * clock under it, and as a defeat before it when it ended by death at a wave clock under it; the wave clock
 * holds through a boss warning and fight, so what falls in the first fight is not before it.
 */
function eliteLines(input: TableInput, group: RiderRuns[]): string[] {
  const edge = input.level.firstFightS;
  const before = edge === undefined ? [] : [`Runs with the first elite killed before ${clockText(edge)}`, `Defeats before ${clockText(edge)}`];
  const heads = ['Rider', 'Runs', 'Elites that came, a run (median; least to most)', 'The first came at (median)', 'Elites killed, a run (median; least to most)', 'Runs that killed one', 'The first was killed at (median of those runs; least to most)', ...before];
  const out = [bar(heads), bar(heads.map(() => '---'))];
  const spread = (values: number[], text: (v: number) => string): string => (values.length === 0 ? '-' : `${text(median(values)!)} (${text(Math.min(...values))} to ${text(Math.max(...values))})`);
  const count = (v: number) => show(v);
  for (const g of group) {
    const came = g.records.map((r) => r.eliteCameS.length);
    const firstCame = present(g.records.map((r) => r.eliteCameS[0] ?? null));
    const killed = g.records.map((r) => r.eliteKilledS.length);
    const firstKilled = present(g.records.map((r) => r.eliteKilledS[0] ?? null));
    const cells: (string | number)[] = [
      g.rider, g.records.length, spread(came, count), firstCame.length === 0 ? '-' : clockText(median(firstCame)!),
      spread(killed, count), firstKilled.length, spread(firstKilled, clockText),
    ];
    if (edge !== undefined) cells.push(firstKilled.filter((s) => s < edge).length, g.records.filter((r) => !r.cleared && r.waveS < edge).length);
    out.push(bar(cells));
  }
  return out;
}

/** What the section says of its own words, under its head. */
const ELITES_WORD = 'An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.';

/** The section whole: a blank line, the head, a blank line, its word, a blank line, its rows. */
function eliteBlock(input: TableInput, group: RiderRuns[]): string[] {
  return ['', ELITES_HEAD, '', ELITES_WORD, '', ...eliteLines(input, group)];
}

/** True when a table's text holds the section of the elites. */
export function holdsElites(text: string): boolean {
  return text.split('\n').some((line) => line.trimEnd() === ELITES_HEAD);
}

/**
 * A table's lines with every section of the elites taken out, as `eliteBlock` lays it: the blank line over the
 * head, the head, and all under it to the last of its rows. What is left is the table as it was printed before
 * the section was written, line for line.
 */
export function withoutElites(lines: readonly string[]): string[] {
  const out: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    if (lines[i] !== ELITES_HEAD) {
      out.push(lines[i]!);
      continue;
    }
    if (out[out.length - 1] === '') out.pop();
    i++;
    // Under the head: its word between two blank lines, then the rows, which are the lines with bars.
    while (i < lines.length && !lines[i]!.startsWith('|') && !lines[i]!.startsWith('#')) i++;
    while (i < lines.length && lines[i]!.startsWith('|')) i++;
    i--;
  }
  return out;
}

/** The head of the lines of the fights a boss got away from. */
export const GOT_AWAY_HEAD = '### Fights the boss got away from';

/**
 * The fights a boss got away from (the Runner through its gate), by rider and fight: the count of runs.
 * Nothing where no boss got away, so the table of a level without one keeps its bytes. Such a fight is no
 * kill: it stands in no median of a boss kill time (readingOf counts the runs that won the fight).
 */
export function gotAwayLines(group: readonly { rider: RiderName; modelWay: boolean; records: readonly Pick<RunRecord, 'bossGotAway'>[] }[]): string[] {
  const rows: string[] = [];
  for (const runs of group) {
    const fights = Math.max(0, ...runs.records.map((r) => r.bossGotAway.length));
    for (let i = 0; i < fights; i++) {
      const away = runs.records.filter((r) => r.bossGotAway[i] === true).length;
      if (away > 0) rows.push(bar([runs.rider, i + 1, `${away} of ${runs.records.length} runs`]));
    }
  }
  if (rows.length === 0) return [];
  return [
    '', GOT_AWAY_HEAD, '',
    'A fight that ended with its boss gone through its gate is no kill: it has no kill time and stands in no median of the rows above, which count the runs that won the fight.',
    '', bar(['Rider', 'Fight (in fight order)', 'The boss got away in']), bar(['---', '---', '---']), ...rows,
  ];
}

/** The whole print of the command, as text with bars. */
export function printTable(input: TableInput, eventTypes: readonly string[] = []): string {
  const out: string[] = [];
  const last = input.seedFrom + input.seeds - 1;
  out.push(`# Dusk Knight riders, ${input.levelId} (land ${input.level.land}, level ${input.level.level})`);
  out.push('');
  out.push(`${input.seeds} seeds a rider (seeds ${input.seedFrom} to ${last}), data ${input.dataHash}, build ${input.buildCommit || 'not known'}, cap row ${input.capRow.name}.`);
  if (input.note) out.push('', input.note);
  // PICK (the lead's rulings of Dec 6, 2026, 3:56 PM and 5:29 PM MT say that every table that counts harm
  // carries the lines, and not who lays them; row O3437 of work/OWED.md): the writer lays, under the caller's
  // note, each line on harm of its level that the note does not hold as a line of its own. So the table of a
  // caller who says nothing of harm carries them, and the table of the command (bots/command.ts, whose note
  // holds them among its own) reads letter for letter as before.
  // To undo: take these two lines and the field `fights` out; the lines on harm are then the caller's alone to lay.
  const said = new Set((input.note ?? '').split('\n'));
  for (const line of harmNotes([{ id: input.levelId, fights: input.fights }])) if (!said.has(line)) out.push('', line);
  out.push('', `The words of LR93: met, the reading is inside its band; at the edge, it is outside but its 95% interval reaches the band; not met, the whole interval is outside. A row that reads not met is no failed check: it is listed with its lever and not tuned. The interval of a rate is Wilson's; the interval of a median is of its order statistics.`);
  for (const modelWay of [false, true]) {
    const group = input.runs.filter((r) => r.modelWay === modelWay);
    if (group.length === 0) continue;
    const reach = group.some((g) => g.records.length > 0);
    out.push('', `## Rows of ${wayName(modelWay)}`, '');
    out.push(...targetLines(input, group));
    if (!reach) continue;
    out.push(...gotAwayLines(group));
    out.push('', '### Gold banked (ruling O4)', '', `The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (${ADDENDUM_FILE}, rules 2 and 4).`, '', ...goldLines(input, group));
    out.push('', '### The middle boss (ruling O8)', '', `The plan's model plays a giant at the full Boss class; the plan's Giant has that health times \`giant_hp_share\`, which the rules build and the corrected copy plays (${ADDENDUM_FILE}, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).`, '', ...middleBossLines(input, group));
    out.push('', '### Attacks really avoided, by kind (ruling O10)', '', 'An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.', '', ...attackLines(input, group));
    out.push('', '### Rider level by minute (median of all runs; an ended run counts as 0)', '', ...minuteLines(input, group, 'level'));
    out.push('', '### Kills by minute (median of clears)', '', ...minuteLines(input, group, 'kills'));
    out.push('', '### Gems lying, the XP in them and the share of the kills\' XP gathered, by minute (mean of the runs that reached the clock)', '', `The ground holds no more than \`gem_merge_over\` gems (${input.gemCap === undefined ? 'not read here' : show(input.gemCap)}); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.`, '', ...groundLines(input, group));
    out.push('', '### Bodies alive in the opening minute', '', ...openingLines(input, group));
    out.push('', '### The highest count of bodies alive beside the cap (M6)', '', ...capLines(input, group));
    out.push('', '### Events fired (the sound cues are mapped from these outside the rules)', '', ...eventLines(group, eventTypes));
    out.push('', '### What the riders lose health to, minute by minute', '', 'Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.', '', ...harmLines(group));
    out.push('', '### How the runs ended', '', ...endLines(group));
    out.push(...eliteBlock(input, group));
  }
  return `${out.join('\n')}\n`;
}

/** True when some reading of the group is outside its band: for the tests of the printer only. */
export function anyOutside(input: TableInput): boolean {
  return input.runs.some((runs) => input.targets.some((row) => {
    if (!row.holds || row.measure === null) return false;
    const band = row.bands[runs.rider];
    const r = readingOf(row.measure, runs.records, input.level);
    return band.kind === 'range' && r.value !== null && !inside(r.value, band) && !(r.interval && reaches(r.interval, band));
  }));
}
