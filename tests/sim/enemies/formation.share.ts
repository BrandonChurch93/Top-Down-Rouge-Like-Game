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
// NOT COUNTED: the share of first Hooks by a body that entered in a file (l.535, "starting target 25 to
// 45%"); the grid's share of the Cantor's and the Lancer's attacks (the row's first share); the grid's own
// starts (the starts here are the files' brackets alone).
// No number of the game is typed here.
import showcase from '../../../config/showcase.json';
import { levels, planTable, settingNumber, settingNumbers, settings, testUpgradeSet } from '../../../src/data/index';
import { WEAPON_IDS } from '../../../src/sim/cards/pool';
import { fileBody } from '../../../src/sim/director/file';
import { BRACKET, FILE_KEY, FORMATION_RULE, formationInPlay, marchingIn } from '../../../src/sim/enemies/formation';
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
  /** For each minute of the wave clock: the files requested in it, and the brackets first seen in it. */
  minutes: { requests: number; starts: number }[];
  /** The longest time from one bracket's first tick to the next one's, in seconds. */
  longestGapS: number;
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
function startOf(level: LevelId, build: Build): RunStart {
  const win = (showcase.windows as unknown as Record<string, { width: number; height: number }>)[WINDOW]!;
  const kinds = Object.keys(settings).filter((name) => name.startsWith('up_'));
  const full = testUpgradeSet.reduce((most, o) => Math.max(most, (o as { ranks?: number }).ranks ?? 0), 0);
  const each = build === 'late' ? Math.floor(full / kinds.length) : 0;
  return { ...start, level, view: viewOf(win.width / win.height, data), permanentRanks: Object.fromEntries(kinds.map((k) => [k, each])) };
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
 * level's length, the bed's own bound).
 */
export function rideShare(level: LevelId, seed: number, build: Build, steps?: number): Share {
  const files = new Map<number, Seen>();
  const minutes: Share['minutes'] = [];
  const minuteOf = (state: State): { requests: number; starts: number } => (minutes[state.clock.minute] ??= { requests: 0, starts: 0 });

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
    }
  };

  const sim = createSim(startOf(level, build), seed, ROW, modules(build, before));
  const state = sim.state;
  const rider = new EveryTickRider(seed);
  const most = steps ?? 2 * sim.ctx.ticks(data.level(level).lengthS);
  let ran = 0;
  let mostBodies = 0;
  let lastStart = -1;
  let longestGap = 0;
  for (; ran < most && state.run.end === null; ran++) {
    sim.step(rider.inputs(state));
    if (state.enemies.length > mostBodies) mostBodies = state.enemies.length;
    for (const e of state.enemies) {
      const id = wordOf(e);
      if (id === null) continue;
      let seen = files.get(id);
      // A file whose birth the look before the move did not see (none is expected): counted, its why unknown.
      if (!seen) {
        files.set(id, (seen = { bodies: new Set(), marched: false, entered: false, birth: 'other' }));
        minuteOf(state).requests += 1;
      }
      seen.bodies.add(e.id);
      if (marchingIn(e) === id) seen.marched = true;
    }
    for (const h of state.hazards) {
      if (h.own['hand'] !== BRACKET || h.phase === 'spent') continue;
      const seen = files.get(h.own['file'] as number);
      if (!seen || seen.entered) continue;
      seen.entered = true;
      minuteOf(state).starts += 1;
      if (lastStart >= 0 && state.clock.tick - lastStart > longestGap) longestGap = state.clock.tick - lastStart;
      lastStart = state.clock.tick;
    }
  }

  const all = [...files.values()];
  const not = all.filter((f) => !f.marched);
  const sizes: number[] = [];
  for (const f of all) sizes[f.bodies.size] = (sizes[f.bodies.size] ?? 0) + 1;
  const entered = all.filter((f) => f.entered).length;
  const waveS = state.clock.wave / data.stepHz;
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
    minutes: Array.from(minutes, (m) => m ?? { requests: 0, starts: 0 }),
    longestGapS: longestGap / data.stepHz,
    sharePct: all.length > 0 ? (entered / all.length) * PERCENT : 0,
    startsPerMinute: waveS > 0 ? entered / (waveS / SECONDS_A_MINUTE) : 0,
  };
}

/** A ride's count as a line of a report. */
export function shareLine(s: Share): string {
  const sizes = s.sizes.map((n, bodies) => (n > 0 ? `${bodies}: ${n}` : '')).filter((t) => t !== '').join(', ');
  return `${s.level} ${s.build} seed ${s.seed}: ${s.steps} steps, end ${s.end ?? 'none'}, wave ${s.waveS.toFixed(0)} s, kills ${s.kills}, most bodies ${s.mostBodies}; `
    + `requests ${s.requests} (the director's ${s.sent}), entered ${s.entered} (${s.sharePct.toFixed(1)}%; of two bodies or more ${s.enteredOfSeveral}), `
    + `marched unseen ${s.marchedUnseen}, not marched ${s.notMarched} (cap ${s.why.cap}, lesson ${s.why.lesson}, at birth ${s.why.atBirth}, other ${s.why.other}; read wrong ${s.whyWrong}); `
    + `files by bodies {${sizes}}; starts a minute ${s.startsPerMinute.toFixed(1)}; longest gap ${s.longestGapS.toFixed(1)} s; `
    + `by minute, requests/starts: ${s.minutes.map((m) => `${m.requests}/${m.starts}`).join(' ')}`;
}
