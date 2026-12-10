// The count of the plan's check on Geometric Formation's files (game-plan/ENEMIES-behaviours.md l.533, the
// table "Land rule caps and frequency (D36)": "65 to 85% of Acolyte file requests enter as files", with
// "4 to 8" visible starts per active crowd minute; l.535: "log every requested file in the file rate,
// including fallbacks to ordinary entry ... Count rule starts at the first visible cue or, for a file, its
// visible bracket. Sample the regular minutes of full portrait runs on levels 4, 7 and 10 ... never boss
// arenas"). The mapper's O608: the count nobody held.
//
// A ride of a whole level of the rule's land inside the real loop with every real module (enemies, director,
// rider, field, weapons, cards, chests), in the upright phone's window of config/showcase.json under the
// phone's cap row. The count only reads: the word the director writes in a body's bag (FILE_KEY), the rule's
// own answer for a body (marchingIn) and the rule's bracket among the hazards. It writes nothing in a run.
//
// WHAT IS COUNTED
//  - a request: every file the director sent (one for each number of a file's word), a fallback or not;
//  - entered as a file: the file's bracket stood at the end of a tick (l.535, "its visible bracket"; "count a
//    success only if the rule resolves visibly");
//  - marched unseen: the rule marched it and let it go before a bracket stood;
//  - not marched: it marched at the end of no tick. Why is the count's own reading of the state as it stood
//    before the enemies moved on the tick of the file's birth, not a word of the rule (the rule says its why
//    on the bracket alone, and such a file has none): `cap` (the rule's places were full), `lesson` (a
//    lesson's beat ran and a file marched), `atBirth` (a place was free: taken and let go within that tick),
//    `other` (its birth was not seen). The reading is near, not exact: on one tick the rule may let an older
//    file go and march the new one in its place. `whyWrong` counts the files that marched though the count
//    read them refused, the measure of how far the reading stands from the rule.
//
// PICKS of the count (l.535 names the sample and not how a test rides it):
//  - "levels 4, 7 and 10" are read from the table's own header ("levels 4 to 10"): its first, its last and
//    the one midway. To undo: sampleLevels.
//  - "never boss arenas": the fights are passed over by the contract's stub of the warning (the fight is told
//    begun and won on its tick), so the wave clock runs the level through. To undo: `modules` below.
//  - "normal crowds" names no build of the rider. Two are ridden. `new`: the new save's (the bed's rider
//    with the first weapon kills next to nothing on this land, so the crowd stands at the row's cap).
//    `late`: every weapon slot filled in the armoury's order at the rank cap, and the ranks of the plan's
//    full test set (test_upgrade_set) shared evenly over the permanent kinds. To undo: `built` below.
//  - The rider is the integration bed's every-tick rider (tests/sim/integration/bed.ts): he wanders and
//    turns away from the bodies near him.
//  - "full portrait runs" names no window: the upright phone's of config/showcase.json, under the phone's
//    cap row. To undo: WINDOW and ROW.
//  - A file under its bracket is entered whatever the bodies it still holds (l.535, "its visible bracket");
//    the files entered with two bodies or more are counted beside (enteredOfSeveral).
//  - Every minute of the wave clock is in the count, a lesson's among them (l.535 leaves out "lesson pauses
//    or minutes without a carrier scheduled"): the files a lesson held back are counted apart (why.lesson),
//    and each minute's requests and starts are written, so a reader may leave a minute out.
//
// THE HOOKS (l.535: "For Acolytes, separately log the share of completed Hooks performed by a body that
// entered in a visible file, crediting only that member's first Hook (starting target 25 to 45%)")
//  - a completed Hook: a body's card (Enemy.act, the contract's E15) stood in its strike at the end of one
//    tick and in its recovery at the end of the next, the card's name the plan's word "Hook" (l.535, "Count
//    an attack once at its completed final release or endpoint"). A body taken off the field on the tick
//    its strike ended is not seen, and its Hook not counted;
//  - a body that entered in a visible file: it marched in a file at the end of a tick on which that file's
//    bracket stood;
//  - the share: such bodies' first Hooks over every completed Hook of the file's carriers.
// PICKS of the Hooks:
//  - "the share of completed Hooks" is read over the Hooks of the file's carriers alone (the sentence opens
//    "For Acolytes"); the Hooks of other bodies are counted beside (hooks.others). To undo: `carrier` below.
//  - the Hooks of every minute are in it, as the files are.
//
// THE MEASURE OF BUILD-34 (g) AND BUILD-35 (the manager's rulings of Dec 3, 2026, on the director's budget of
// the files; numbers written, none asserted here):
//  - the grid's Bolts and Rams, each apart from the brackets: a start is a Cantor or a Lancer whose pattern
//    the rule holds announced or travelling (the rule's own `inPattern`) at the end of a tick and did not at
//    the end of the tick before (l.535, "Count rule starts at the first visible cue");
//  - an Acolyte's arrival: a body of the file's carrier first seen on the field at the end of a tick;
//  - the longest stretch without a bracket while Acolytes arrived, and the same without a request: from one
//    bracket's first tick (before any: from the first Acolyte's arrival) to the next one's (after the last:
//    to the last Acolyte's arrival), counted only when an Acolyte arrived in it that is not of the file that
//    ends it. PICK (the ruling names the stretch and not its ends). To undo: `Stretch` below;
//  - for each minute of the wave clock: its requests, brackets, Bolts, Rams and arrivals, whether a carrier
//    of the rule stood on the field in it, and its ticks; the lowest and the highest single minute are read
//    over the whole minutes with a carrier on the field (l.535: "never ... minutes without a carrier
//    scheduled"; BUILD-35: "the rate AND the lowest and the highest single minute beside it");
//  - one level below the table's levels, where the cap is one: `lowLevel`;
//  - the director's own book of its budget (state.director.own.fileBook, src/sim/director/file-budget.ts, the
//    enemies' agent's; kept on the table's levels alone) is read at the ride's end and written beside the
//    count: places opened and dropped, files asked, entered, fallen back, still held. Where the director keeps
//    none (a build before the budget; a level below the table's) it is null.
// NOT COUNTED: the grid's share of the Cantor's and the Lancer's attacks (the row's first share).
// No number of the game is typed here.
import showcase from '../../../config/showcase.json';
import { levels, planTable, settingNumber, settingNumbers, settings, testUpgradeSet } from '../../../src/data/index';
import { WEAPON_IDS } from '../../../src/sim/cards/pool';
import { fileBody } from '../../../src/sim/director/file';
import { BRACKET, FILE_KEY, FORMATION_RULE, formationInPlay, gridPart, inPattern, marchingIn } from '../../../src/sim/enemies/formation';
import { inLesson } from '../../../src/sim/enemies/hand';
import { ruleCap } from '../../../src/sim/enemies/landrule';
import { buildModules, createSim, stubBoss, viewOf } from '../../../src/sim/index';
import type { Ctx, LevelId, Modules, RunStart, Slot, State } from '../../../src/sim/index';
import { EveryTickRider, data, start } from '../integration/bed';

/** The rule's land, as the rule's test names it. */
export const LAND = 'LA8';
const CAP = 'LandRule.GeometricFormationCap';
/** The window of a portrait run: the upright phone of config/showcase.json, under the phone's cap row. */
const WINDOW = 'phoneUpright';
const ROW = 'phone';

export type Build = 'new' | 'late';

/** The plan's word for the attack whose share l.535 asks (the name on its card: the heading before its comma). */
const HOOK = 'Hook';
const isHook = (e: State['enemies'][number], stage: 'strike' | 'recover'): boolean =>
  e.act !== undefined && e.act.state === stage && e.act.card.split(',')[0] === HOOK;

/** Units, no numbers of the game. */
const PERCENT = 100;
export const SECONDS_A_MINUTE = 60;

/** The plan's row of the rule in the table of caps and frequency: the share's range in percent, the starts' range a minute, the levels the settings hold for. */
export function planRow(): { sharePct: [number, number]; startsPerMinute: [number, number]; levels: [number, number] } {
  const table = planTable('ENEMIES-behaviours').tables.find((t) => t.header.some((h) => h.startsWith('Visible starts')));
  if (!table) throw new Error('The plan\'s tables hold no table of the land rules\' caps and frequency');
  const row = table.rows.find((r) => r[0] === FORMATION_RULE);
  if (!row) throw new Error(`The table of the land rules' caps holds no row of ${FORMATION_RULE}`);
  const share = /(\d+) to (\d+)% of \w+ file requests enter as files/.exec(row[table.header.findIndex((h) => h.startsWith('Target share'))] ?? '');
  const starts = /(\d+) to (\d+)/.exec(row[table.header.findIndex((h) => h.startsWith('Visible starts'))] ?? '');
  const span = /levels (\d+) to (\d+)/.exec(table.header.find((h) => h.startsWith('Concurrent setting')) ?? '');
  if (!share || !starts || !span) throw new Error(`The row of ${FORMATION_RULE} names no share of file requests, no starts a minute or no levels`);
  return { sharePct: [Number(share[1]), Number(share[2])], startsPerMinute: [Number(starts[1]), Number(starts[2])], levels: [Number(span[1]), Number(span[2])] };
}

/** The levels of the sample (l.535): the first of the table's levels, the one midway and the last, on the rule's land. */
export function sampleLevels(): LevelId[] {
  const [first, last] = planRow().levels;
  const land = levels.find((l) => `LA${l.number}` === LAND);
  if (!land) throw new Error(`The data holds no land ${LAND}`);
  return [first, (first + last) / 2, last].map((n) => {
    if (!land.levels.some((l) => l.level === n)) throw new Error(`${LAND} holds no level ${n}`);
    return `${LAND}.${n}` as LevelId;
  });
}

/**
 * One level below the table's levels, where the director asks a file of every arrival of the file's body
 * (the manager's BUILD-34, Dec 3, 2026: the director budgets what it asks "on levels 4 to 10", the row's
 * levels; "the brackets a minute on one level of 1 to 3, where the cap is one").
 * PICK: the last of them on which the director sends files (the most bodies taught). To undo: this function.
 */
export function lowLevel(): LevelId {
  const [first] = planRow().levels;
  const land = levels.find((l) => `LA${l.number}` === LAND);
  if (!land) throw new Error(`The data holds no land ${LAND}`);
  for (let n = first - 1; n >= 1; n--) {
    const id = `${LAND}.${n}` as LevelId;
    if (land.levels.some((l) => l.level === n) && fileBody(data, data.level(id)) !== null) return id;
  }
  throw new Error(`${LAND} sends no file on a level below ${first}`);
}

/** A minute of the wave clock as the count holds it. */
export interface Minute {
  requests: number;
  /** The brackets first seen in it. */
  starts: number;
  /** The grid's Bolts and Rams first seen announced in it. */
  bolts: number;
  rams: number;
  /** The Acolytes first seen on the field in it. */
  arrivals: number;
  /** True when a carrier of the rule stood on the field at the end of one of its ticks. */
  carriers: boolean;
  /** The ticks of the loop that ended in it. */
  ticks: number;
}

/** A stretch without a start, as the count holds it while it runs. */
export interface Stretch {
  /** The tick it began on; -1 before the first Acolyte arrived. */
  since: number;
  /** The files (null: no file) of the Acolytes that arrived in it. */
  arrived: (number | null)[];
  longest: number;
  /** The Acolytes that arrived in the longest one. */
  longestArrived: number;
}
export const stretch = (): Stretch => ({ since: -1, arrived: [], longest: 0, longestArrived: 0 });
/** An Acolyte arrived. */
export function arrive(s: Stretch, tick: number, file: number | null): void {
  if (s.since < 0) s.since = tick;
  s.arrived.push(file);
}
/** A start of `file` at `tick` ends the stretch (file null and `tick` the last arrival's: the ride's end). */
export function close(s: Stretch, tick: number, file: number | null): void {
  const others = s.arrived.filter((f) => file === null || f !== file).length;
  if (s.since >= 0 && others > 0 && tick - s.since > s.longest) {
    s.longest = tick - s.since;
    s.longestArrived = others;
  }
  s.since = tick;
  s.arrived = [];
}

/**
 * The lowest and the highest single minute of each count, over the whole minutes with a carrier on the
 * field. A whole minute: the wave clock (`waveS`, in seconds) ran to its end; the last one of a ride cut
 * short is not.
 */
export function spanOf(minutes: readonly (Minute | undefined)[], waveS: number): Share['span'] {
  const whole = minutes.filter((m, i): m is Minute => m !== undefined && m.carriers && (i + 1) * SECONDS_A_MINUTE <= waveS);
  const lowHigh = (of: (m: Minute) => number): [number, number] => (whole.length > 0 ? [Math.min(...whole.map(of)), Math.max(...whole.map(of))] : [0, 0]);
  return { minutes: whole.length, requests: lowHigh((m) => m.requests), starts: lowHigh((m) => m.starts), bolts: lowHigh((m) => m.bolts), rams: lowHigh((m) => m.rams) };
}

/** The patterns begun on a tick: the bodies whose pattern stands now and did not at the end of the tick before. */
export function begun(now: ReadonlyMap<number, unknown>, before: ReadonlyMap<number, unknown>): number[] {
  return [...now.keys()].filter((id) => !before.has(id));
}

/** A body as the count of the Hooks holds it. */
interface Member {
  carrier: boolean;
  filed: boolean;
  striking: boolean;
  hooks: number;
}

/** A file as the count holds it. */
interface Seen {
  /** The most bodies seen with its word. */
  bodies: Set<number>;
  marched: boolean;
  entered: boolean;
  /** What the state said before the enemies moved on the tick of its birth. */
  birth: 'cap' | 'lesson' | 'free' | 'other';
}

export interface Share {
  level: LevelId;
  seed: number;
  build: Build;
  steps: number;
  /** How the run ended (null: the steps ran out first), and the wave clock at the end, in seconds. */
  end: string | null;
  waveS: number;
  kills: number;
  mostBodies: number;
  /** Every file the director sent, by the count; and by the director's own number of files. */
  requests: number;
  sent: number;
  entered: number;
  marchedUnseen: number;
  notMarched: number;
  why: { cap: number; lesson: number; atBirth: number; other: number };
  /** The files the rule marched though the count read its places full, or a lesson's file marching, at their birth: the count's reading wrong. */
  whyWrong: number;
  /** The files by the most bodies seen in them: [bodies] is a count of files. */
  sizes: number[];
  /** The files that entered with two bodies or more. */
  enteredOfSeveral: number;
  /** For each minute of the wave clock: the files requested in it, the brackets first seen in it, and the rest of the measure. */
  minutes: Minute[];
  /** The grid's Bolts and Rams first seen announced, and the Acolytes first seen on the field. */
  bolts: number;
  rams: number;
  arrivals: number;
  /** Every body first seen on the field at the end of a tick, whatever its name. */
  bodiesSeen: number;
  /**
   * Over the whole minutes with a carrier on the field (`minutes`: how many): the lowest and the highest
   * single minute of each count.
   */
  span: { minutes: number; requests: [number, number]; starts: [number, number]; bolts: [number, number]; rams: [number, number] };
  /**
   * The longest stretch without a bracket while Acolytes arrived, in seconds, and the Acolytes that arrived
   * in it; the same without a request.
   */
  drought: { bracketS: number; bracketArrivals: number; requestS: number; requestArrivals: number };
  /** The longest time from one bracket's first tick to the next one's, in seconds. */
  longestGapS: number;
  /**
   * The Hooks (l.535). `all`: the completed Hooks of the file's carriers; `others`: of other bodies;
   * `hookers`: the carriers that completed one or more; `filed`: the bodies that entered in a visible file;
   * `firstOfFiled`: of those, the ones that completed a Hook (each one's first Hook, credited once);
   * `ofFiled`: every completed Hook of theirs; `struck`: the strikes of a Hook seen begun, whoever's;
   * `shapes`: the live hazards of the name seen (the other witness of a strike: Hazard.attack).
   */
  hooks: { all: number; others: number; hookers: number; filed: number; firstOfFiled: number; ofFiled: number; struck: number; shapes: number };
  /** The director's book of its budget at the ride's end; null where it keeps none. `held`: the files asked and not yet answered. */
  book: { open: number; held: number; opened: number; dropped: number; asked: number; entered: number; fellBack: number } | null;
  /** hooks.firstOfFiled over hooks.all, in percent. */
  firstHookPct: number;
  /** entered over requests, in percent. */
  sharePct: number;
  /** The brackets first seen a minute of the wave clock, over the whole ride. */
  startsPerMinute: number;
}

const wordOf = (e: State['enemies'][number]): number | null => {
  const w = e.ai[FILE_KEY];
  if (w === undefined || w === null || typeof w !== 'object' || Array.isArray(w)) return null;
  return typeof w['id'] === 'number' ? w['id'] : null;
};

/** The start of a ride of the sample: the level, the portrait window, and the build's permanent ranks. */
function startOf(level: LevelId, build: Build, view?: number): RunStart {
  const win = (showcase.windows as unknown as Record<string, { width: number; height: number }>)[WINDOW]!;
  const kinds = Object.keys(settings).filter((name) => name.startsWith('up_'));
  const full = testUpgradeSet.reduce((most, o) => Math.max(most, (o as { ranks?: number }).ranks ?? 0), 0);
  const each = build === 'late' ? Math.floor(full / kinds.length) : 0;
  return { ...start, level, view: viewOf(win.width / win.height, data), permanentRanks: Object.fromEntries(kinds.map((k) => [k, each])), ...(view === undefined ? {} : { fieldZoomStart: view }) };
}

/** The real modules of a ride: the fights passed over, the build carried, and the count's look before the enemies move. */
function modules(build: Build, before: (state: State, ctx: Ctx) => void): Modules {
  const real = buildModules();
  const built: Modules['weapons'] = build === 'new' ? real.weapons : {
    ...real.weapons,
    init(state, ctx) {
      real.weapons.init(state, ctx);
      const rank = settingNumber('rank_cap');
      const most = settingNumbers('slot_counts')[0]!;
      for (const item of WEAPON_IDS) {
        if (state.build.weapons.length >= most) break;
        if (state.build.weapons.some((w) => w.item === item)) continue;
        const slot: Slot = { item, rank, form: 'base', since: state.clock.tick, own: {} };
        state.build.weapons.push(slot);
      }
      for (const w of state.build.weapons) w.rank = rank;
      real.weapons.rebuild(state, ctx);
    },
  };
  return {
    ...real,
    weapons: built,
    boss: { ...real.boss, warning: stubBoss.warning },
    enemies: {
      ...real.enemies,
      move(state, ctx) {
        before(state, ctx);
        real.enemies.move(state, ctx);
      },
    },
  };
}

/**
 * Ride a level and count its files. `steps`: the most calls of the loop's step (none given: twice the
 * level's length, the bed's own bound). `view`: the zoom the ride's field starts at, a row of the setting
 * `field_zoom_start_choices` (none given: the setting `field_zoom_start`).
 */
export function rideShare(level: LevelId, seed: number, build: Build, steps?: number, view?: number): Share {
  const files = new Map<number, Seen>();
  const minutes: Minute[] = [];
  const blank = (): Minute => ({ requests: 0, starts: 0, bolts: 0, rams: 0, arrivals: 0, carriers: false, ticks: 0 });
  const minuteOf = (state: State): Minute => (minutes[state.clock.minute] ??= blank());
  /** The files born on the step that runs, for the look after it. */
  let bornNow: number[] = [];

  // Before the enemies move: the files born on this tick, in the order the rule takes them (by their number).
  const before = (state: State, ctx: Ctx): void => {
    const born = new Set<number>();
    for (const e of state.enemies) {
      const id = wordOf(e);
      if (id !== null && !files.has(id)) born.add(id);
    }
    if (born.size === 0) return;
    // A body may die on the tick of its birth (a weapon of long reach): its file's bodies are counted here.
    const bodiesOf = (id: number): Set<number> => new Set(state.enemies.filter((e) => wordOf(e) === id).map((e) => e.id));
    const cap = ruleCap(state, ctx, CAP);
    let inPlay = formationInPlay(state);
    let marching = new Set(state.enemies.map((e) => marchingIn(e)).filter((id) => id >= 0)).size;
    for (const id of [...born].sort((a, b) => a - b)) {
      let birth: Seen['birth'] = 'free';
      if (inPlay >= cap) birth = 'cap';
      else if (inLesson(state) && marching > 0) birth = 'lesson';
      else {
        inPlay += 1;
        marching += 1;
      }
      files.set(id, { bodies: bodiesOf(id), marched: false, entered: false, birth });
      minuteOf(state).requests += 1;
      bornNow.push(id);
    }
  };

  const sim = createSim(startOf(level, build, view), seed, ROW, modules(build, before));
  const state = sim.state;
  const rider = new EveryTickRider(seed);
  const most = steps ?? 2 * sim.ctx.ticks(data.level(level).lengthS);
  let ran = 0;
  let mostBodies = 0;
  let lastStart = -1;
  let longestGap = 0;
  const members = new Map<number, Member>();
  const memberOf = (e: State['enemies'][number]): Member => {
    let m = members.get(e.id);
    if (!m) members.set(e.id, (m = { carrier: gridPart(sim.ctx, e) === 'file', filed: false, striking: false, hooks: 0 }));
    return m;
  };
  let struck = 0;
  const shapes = new Set<number>();
  /** The bodies seen on the field; the grid's carriers whose pattern stood at the end of the tick before. */
  const known = new Set<number>();
  let patterned = new Map<number, 'bolt' | 'ram'>();
  let bolts = 0;
  let rams = 0;
  let arrivals = 0;
  let lastArrival = -1;
  const noBracket = stretch();
  const noRequest = stretch();
  for (; ran < most && state.run.end === null; ran++) {
    bornNow = [];
    sim.step(rider.inputs(state));
    if (state.enemies.length > mostBodies) mostBodies = state.enemies.length;
    const minute = minuteOf(state);
    minute.ticks += 1;
    const tick = state.clock.tick;
    // The Acolytes that arrived, the carriers on the field, the grid's patterns begun.
    const inPatternNow = new Map<number, 'bolt' | 'ram'>();
    for (const e of state.enemies) {
      const part = gridPart(sim.ctx, e);
      if (part === null) {
        known.add(e.id);
        continue;
      }
      minute.carriers = true;
      if (!known.has(e.id) && part === 'file') {
        arrivals += 1;
        minute.arrivals += 1;
        lastArrival = tick;
        arrive(noBracket, tick, wordOf(e));
        arrive(noRequest, tick, wordOf(e));
      }
      known.add(e.id);
      if (part !== 'file' && e.owner === 'enemies' && inPattern(state, e)) inPatternNow.set(e.id, part);
    }
    for (const id of begun(inPatternNow, patterned)) {
      if (inPatternNow.get(id) === 'bolt') {
        bolts += 1;
        minute.bolts += 1;
      } else {
        rams += 1;
        minute.rams += 1;
      }
    }
    patterned = inPatternNow;
    for (const id of bornNow) close(noRequest, tick, id);
    const bracketed = new Set<number>();
    for (const h of state.hazards) {
      if (h.own['hand'] === BRACKET && h.phase !== 'spent') bracketed.add(h.own['file'] as number);
      if (h.attack === HOOK && h.phase === 'live') shapes.add(h.id);
    }
    for (const e of state.enemies) {
      // The Hooks: a body under its file's bracket; a strike seen at one tick's end and its recovery at the next.
      if (bracketed.has(marchingIn(e))) memberOf(e).filed = true;
      const striking = isHook(e, 'strike');
      const m = striking || members.has(e.id) ? memberOf(e) : undefined;
      if (m) {
        if (m.striking && isHook(e, 'recover')) m.hooks += 1;
        if (striking && !m.striking) struck += 1;
        m.striking = striking;
      }
      const id = wordOf(e);
      if (id === null) continue;
      let seen = files.get(id);
      // A file whose birth the look before the move did not see (none is expected): counted, its why unknown.
      if (!seen) {
        files.set(id, (seen = { bodies: new Set(), marched: false, entered: false, birth: 'other' }));
        minute.requests += 1;
        close(noRequest, tick, id);
      }
      seen.bodies.add(e.id);
      if (marchingIn(e) === id) seen.marched = true;
    }
    for (const h of state.hazards) {
      if (h.own['hand'] !== BRACKET || h.phase === 'spent') continue;
      const seen = files.get(h.own['file'] as number);
      if (!seen || seen.entered) continue;
      seen.entered = true;
      minute.starts += 1;
      close(noBracket, tick, h.own['file'] as number);
      if (lastStart >= 0 && state.clock.tick - lastStart > longestGap) longestGap = state.clock.tick - lastStart;
      lastStart = state.clock.tick;
    }
  }

  // The ride's end: the stretches still open run to the last Acolyte's arrival.
  if (lastArrival >= 0) {
    close(noBracket, lastArrival, null);
    close(noRequest, lastArrival, null);
  }
  const ended = state.clock.wave / data.stepHz;

  const kept = state.director.own['fileBook'];
  const num = (of: unknown): number => (typeof of === 'number' ? of : 0);
  const book: Share['book'] = kept === undefined || kept === null || typeof kept !== 'object' || Array.isArray(kept) ? null : {
    open: num(kept['open']),
    held: Array.isArray(kept['held']) ? kept['held'].length : 0,
    opened: num(kept['opened']),
    dropped: num(kept['dropped']),
    asked: num(kept['asked']),
    entered: num(kept['entered']),
    fellBack: num(kept['fellBack']),
  };

  const all = [...files.values()];
  const not = all.filter((f) => !f.marched);
  const sizes: number[] = [];
  for (const f of all) sizes[f.bodies.size] = (sizes[f.bodies.size] ?? 0) + 1;
  const entered = all.filter((f) => f.entered).length;
  const waveS = ended;
  const bodies = [...members.values()];
  const carriers = bodies.filter((m) => m.carrier);
  const sum = (of: Member[]): number => of.reduce((n, m) => n + m.hooks, 0);
  const hooks = {
    all: sum(carriers),
    others: sum(bodies.filter((m) => !m.carrier)),
    hookers: carriers.filter((m) => m.hooks > 0).length,
    filed: bodies.filter((m) => m.filed).length,
    firstOfFiled: bodies.filter((m) => m.filed && m.hooks > 0).length,
    ofFiled: sum(bodies.filter((m) => m.filed)),
    struck,
    shapes: shapes.size,
  };
  return {
    level, seed, build, steps: ran, end: state.run.end?.route ?? null, waveS, kills: state.stats.kills, mostBodies,
    requests: all.length,
    sent: (state.director.own['files'] as number | undefined) ?? 0,
    entered,
    marchedUnseen: all.filter((f) => f.marched && !f.entered).length,
    notMarched: not.length,
    why: {
      cap: not.filter((f) => f.birth === 'cap').length,
      lesson: not.filter((f) => f.birth === 'lesson').length,
      atBirth: not.filter((f) => f.birth === 'free').length,
      other: not.filter((f) => f.birth === 'other').length,
    },
    whyWrong: all.filter((f) => f.marched && (f.birth === 'cap' || f.birth === 'lesson')).length,
    sizes: Array.from(sizes, (n) => n ?? 0),
    enteredOfSeveral: all.filter((f) => f.entered && f.bodies.size > 1).length,
    minutes: Array.from(minutes, (m) => m ?? blank()),
    bolts,
    rams,
    arrivals,
    bodiesSeen: known.size,
    span: spanOf(minutes, ended),
    drought: {
      bracketS: noBracket.longest / data.stepHz,
      bracketArrivals: noBracket.longestArrived,
      requestS: noRequest.longest / data.stepHz,
      requestArrivals: noRequest.longestArrived,
    },
    longestGapS: longestGap / data.stepHz,
    hooks,
    book,
    firstHookPct: hooks.all > 0 ? (hooks.firstOfFiled / hooks.all) * PERCENT : 0,
    sharePct: all.length > 0 ? (entered / all.length) * PERCENT : 0,
    startsPerMinute: waveS > 0 ? entered / (waveS / SECONDS_A_MINUTE) : 0,
  };
}

/**
 * The most brackets a minute of the wave clock can show under the director's budget (the manager's BUILD-35,
 * Dec 3, 2026: "over any stretch, no more brackets than the places open at its start plus those opened in
 * it; places pile up to the rule's own cap of the level"): the row's upper number of starts a minute (the
 * places a minute opens) and the rule's cap (the most that wait at its start).
 */
export function bracketsMostAMinute(): number {
  return planRow().startsPerMinute[1] + settingNumber(CAP);
}

/** A count a minute of the wave clock. */
export const perMinute = (n: number, waveS: number): number => (waveS > 0 ? n / (waveS / SECONDS_A_MINUTE) : 0);

/** A ride's count as a line of a report. */
export function shareLine(s: Share): string {
  const sizes = s.sizes.map((n, bodies) => (n > 0 ? `${bodies}: ${n}` : '')).filter((t) => t !== '').join(', ');
  return `${s.level} ${s.build} seed ${s.seed}: ${s.steps} steps, end ${s.end ?? 'none'}, wave ${s.waveS.toFixed(0)} s, kills ${s.kills}, most bodies ${s.mostBodies}; `
    + `requests ${s.requests} (the director's ${s.sent}), entered ${s.entered} (${s.sharePct.toFixed(1)}%; of two bodies or more ${s.enteredOfSeveral}), `
    + `marched unseen ${s.marchedUnseen}, not marched ${s.notMarched} (cap ${s.why.cap}, lesson ${s.why.lesson}, at birth ${s.why.atBirth}, other ${s.why.other}; read wrong ${s.whyWrong}); `
    + `files by bodies {${sizes}}; starts a minute ${s.startsPerMinute.toFixed(1)}; longest gap ${s.longestGapS.toFixed(1)} s; `
    + `a minute over the ride: requests ${perMinute(s.requests, s.waveS).toFixed(1)}, brackets ${perMinute(s.entered, s.waveS).toFixed(1)}, the grid's Bolts ${perMinute(s.bolts, s.waveS).toFixed(1)}, Rams ${perMinute(s.rams, s.waveS).toFixed(1)}; `
    + `lowest to highest single minute (of ${s.span.minutes} whole minutes with a carrier on the field): ${s.span.minutes > 0 ? `requests ${s.span.requests.join(' to ')}, brackets ${s.span.starts.join(' to ')}, Bolts ${s.span.bolts.join(' to ')}, Rams ${s.span.rams.join(' to ')}` : 'none to name'}; `
    + `Acolytes arrived ${s.arrivals} (of ${s.bodiesSeen} bodies); longest stretch without a bracket while Acolytes arrived ${s.drought.bracketS.toFixed(1)} s (${s.drought.bracketArrivals} arrived in it), without a request ${s.drought.requestS.toFixed(1)} s (${s.drought.requestArrivals}); `
    + `by minute, requests/brackets/Bolts/Rams/arrivals: ${s.minutes.map((m) => `${m.requests}/${m.starts}/${m.bolts}/${m.rams}/${m.arrivals}${m.carriers ? '' : ' (no carrier)'}`).join(' ')}; `
    + `the director's book: ${s.book ? `places opened ${s.book.opened}, dropped ${s.book.dropped}, open ${s.book.open}; files asked ${s.book.asked}, entered ${s.book.entered}, fallen back ${s.book.fellBack}, held ${s.book.held}` : 'none'}; `
    + `Hooks completed ${s.hooks.all} by ${s.hooks.hookers} carriers (others' ${s.hooks.others}; strikes begun ${s.hooks.struck}, live shapes ${s.hooks.shapes}), bodies entered in a visible file ${s.hooks.filed}, `
    + `their first Hooks ${s.hooks.firstOfFiled} (${s.firstHookPct.toFixed(1)}% of the Hooks), their Hooks in all ${s.hooks.ofFiled}`;
}
