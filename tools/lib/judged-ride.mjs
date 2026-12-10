// A ride for the judged list (kit/07-QUALITY-BAR.md l.97: the Builder "commits the replay they come from"):
// one of the riders of bots/ rides a level in a NAMED window of config/showcase.json, with that window's
// camera rectangle and cap row as the game's page gives them, and the replay of the ride is the file a view
// of that window comes from. The riders' own command rides in the wide window alone (bots/command.ts,
// WINDOW_NAME); a judged view needs a replay recorded in its own window (tools/lib/views-read.mjs).
//
// Nothing of bots/ or src/ is written here: the riders' policy, their starts and their one run are imported
// as they are. No number of the game is typed: the view's area is the data's, the HUD strip the app's.
import { isDeepStrictEqual } from 'node:util';
import { comparePlay, differenceWords, isRefusal, replayFaults } from './replay-run.mjs';
import { thrownCall } from './judged-find.mjs';

export const BOTS = 'bots/index.ts';
const WINDOW_RULE = 'src/ui/window-rule.ts';
const HUD_TOP = 'src/ui/hud-top.ts';
const DATA_INDEX = 'src/data/index.ts';
const FLOW = 'src/ui/flow.ts';
/** The plan's lists of screens, where a screen has its name (the same two the walk reads, tools/lib/walk-list.mjs). */
export const SCREEN_LISTS = ['src/data/ui/screens_run.json', 'src/data/ui/screens_menus.json'];

/**
 * What a run starts with in a window: the camera's rectangle at 1.00x with the top HUD strip and the HUD's
 * parts over the field, and the cap row. It is what src/app/core.ts gives a run started from a screen
 * (viewNow, capRowOfWindow): the window as the reference shape it is, its layout by the window rule, the
 * strip at the Text size a new save has. The view is the app's whole view by its one call
 * (src/ui/hud-top.ts, windowView), under a kind of the boss's bar: `viewOfKind(kind)` gives it for a kind,
 * and with no kind named the plain bar's, which `view` holds for readers. `hudTop` is the app's module, whose
 * rule of the bar's view a ride is told by (recordRide).
 * @param {{ sim: object, data: object, load: (file: string) => Promise<object> }} rules tools/lib/replay-run.mjs, openRules()
 * @param {object} cfg config/showcase.json
 * @param {string} name a window of the config
 */
export async function windowStart(rules, cfg, name) {
  const size = cfg.windows?.[name];
  if (!size || !(size.width > 0) || !(size.height > 0)) throw new Error(`There is no window "${name}" in the config.`);
  const windowRule = await rules.load(WINDOW_RULE);
  const hudTop = await rules.load(HUD_TOP);
  const settings = await rules.load(DATA_INDEX);
  const win = windowRule.referenceWindow(name, size);
  const layout = windowRule.layoutWindow(win);
  const textPct = settings.settingNumber('text_size_pct');
  const share = hudTop.hudTopShare(layout, textPct);
  /** The app's whole view of this window under a kind of bar (none named: the plain bar's). */
  const viewOfKind = (kind) => hudTop.windowView(win, layout, rules.data, textPct, kind);
  // LR515 (i), as src/app/core.ts reads it: no touch, the computer's row; else the row of the family the window got.
  const capRow = layout.family === 'computer' ? 'computer' : layout.family === 'ipad' ? 'ipad' : 'phone';
  return { window: name, view: viewOfKind(), viewOfKind, hudTop, capRow, family: layout.family, hudTopShare: share };
}

/** The rider who comes into a land with the gold of the lands before it (bots/riders.ts, riderStart). */
export const EXPECTED = 'expected';

/**
 * What the rider `expected` comes into a level's land with, as the riders' own command hands it to him
 * (bots/command.ts, runCommand, `expectedGold`): the gold the model's campaign has banked by the end of the land
 * before (bots/plan.ts, readLandArrival and the PICK there, from the model's corrected output), the model's buy
 * order (readBuyOrder, from the model itself), and that he rode before; nothing at the first land of the data.
 * Without it he holds no rank and no Revive in any land and rides as the rider `none` (found Dec 10, 2026, MT, by
 * the Land 7 team; the lead's ruling cap45 of 1:51 AM MT; tests/capture/judged-rider.test.ts). No number of it
 * lies here: the two files are the riders' own names and the two readers the riders' own.
 * @param {Record<string, any>} bots the riders' module (bots/index.ts)
 * @param {{ read(file: string): string }} io
 * @param {object} data the rules' data
 * @param {string} level
 * @returns {{ banked?: number, buyOrder?: readonly string[], rodeBefore?: boolean }}
 */
export function expectedGold(bots, io, data, level) {
  for (const name of ['readLandArrival', 'readBuyOrder', 'levelFactsOf']) if (typeof bots[name] !== 'function') throw new Error(`${BOTS} gives no ${name}, and the rider ${EXPECTED} is started with the gold of the lands before by it (bots/command.ts).`);
  const arrival = bots.readLandArrival(io.read(bots.CORRECTED_OUTPUT_FILE), bots.CORRECTED_OUTPUT_FILE, data.tables.levels.map((l) => l.number), bots.levelFactsOf(level, data).land);
  return arrival.after === null ? {} : { banked: arrival.banked, buyOrder: bots.readBuyOrder(io.read(bots.MODEL_FILE)).value, rodeBefore: true };
}

/**
 * One ride: the rider of that name on that level and seed, in the window whose start is given. Gives the
 * replay file as `sim.replay()` holds it. `firstRun` marks the run as the first of a new save, as the game's
 * page does for the Ride of the Title.
 * It is refused where the rider's own start says he rode before (the rider `expected` in a land after the first).
 * The ride holds the view the app tells: the riders' one function (bots/bar-view.ts, barViewOf) joins the
 * app's rule of the bar's view (the start's `hudTop`) to the level and the window's view of a kind (the
 * start's `viewOfKind`); the run starts on the view of the level's first bar and is told a view by one teller
 * of its own (it holds a memo: never shared between two rides). No line of the rule is here.
 * @param {{ sim: object, data: object, load: (file: string) => Promise<object> }} rules
 * @param {{ read: (file: string) => string }} io
 * `keptAlive` is the contract's switch of a test (RunStart.keptAlive, src/sim/contract/types.ts): off unless
 * asked, and a ride that has it says so in its file's start.
 * `waitsFirstChest` is the judged rider's (the lead's order of Dec 6, 2026, 9:35 PM MT): the rider waits through
 * the show of the first chest of the ride (waitingRun, below); off unless asked, so every other ride is as it was.
 * @param {{ level: string, rider: string, seed: number, start: { view: object, capRow: string, viewOfKind: (kind?: string) => object, hudTop: object }, firstRun?: boolean, buildCommit?: string, keptAlive?: boolean, waitsFirstChest?: boolean }} ask
 */
export async function recordRide(rules, io, ask) {
  const bots = await rules.load(BOTS);
  const { sim, data } = rules;
  if (!bots.RIDER_NAMES.includes(ask.rider)) throw new Error(`There is no rider "${ask.rider}". The riders are: ${bots.RIDER_NAMES.join(', ')}.`);
  const score = bots.readCardScore(io.read(bots.MODEL_FILE)).value;
  const recipes = bots.readRecipes(io.read(bots.SYSTEMS_FILE), io.read(bots.BUILD_FILE), bots.weaponIdsByName(data)).value;
  if (typeof ask.start?.viewOfKind !== 'function' || !ask.start.hudTop) throw new Error('A ride\'s start holds no viewOfKind and hudTop: take it from windowStart (tools/lib/judged-ride.mjs), which asks the app for the window\'s view under a kind of bar.');
  const barView = bots.barViewOf(ask.start.hudTop, data, ask.level, ask.start.viewOfKind);
  const start = bots.riderStart(ask.rider, { level: ask.level, view: barView.start, modelWay: false, data, ...(ask.rider === EXPECTED ? expectedGold(bots, io, data, ask.level) : {}) });
  // A rider who rode before is on no first run (bots/riders.ts, riderStart: `firstRun` false where he banked gold
  // or rode before): the mark over it would undo his start, so it is refused and never laid over (the riders
  // builder's finding of Dec 10, 2026, 2:09 AM MT; tests/capture/judged-rider.test.ts).
  if (ask.firstRun && start.firstRun === false) throw new Error(`The ride of ${ask.level} is asked as a save's first run, and the rider ${ask.rider} rode before (bots/riders.ts, riderStart: firstRun false). Ask it without firstRun, or with a rider who starts a new save.`);
  if (ask.firstRun) start.firstRun = true;
  if (ask.keptAlive) start.keptAlive = true;
  const run = sim.createSim(structuredClone(start), ask.seed, ask.start.capRow, sim.buildModules(), { data, buildCommit: ask.buildCommit ?? '' });
  // The switches every rider of bots/ rides with (bots/policy.ts, RIDES_WITH), as its own makers spread them
  // (the lead's ruling of Dec 7, 2026, 5:54 AM MT: "the makers whose rides are STORED or SHOWN take RIDES_WITH
  // too ... tools/lib/judged-ride.mjs is yours: spread it into its makeMind"): a judged ride and a kept ride
  // are the rider's that the riders' tables and stored rides are made by. To undo: drop the spread.
  if (bots.RIDES_WITH === null || typeof bots.RIDES_WITH !== 'object') throw new Error(`${BOTS} gives no RIDES_WITH (bots/policy.ts: the switches every rider of bots/ rides with), and a recorded ride is made with them.`);
  const mind = bots.makeMind({ ...bots.RIDES_WITH, data, seed: ask.seed, score, recipes, modelWay: false, lord: bots.levelFactsOf(ask.level, data).lord });
  const tell = barView.teller();
  const ridden = ask.waitsFirstChest ? waitingRun(run, await chestShowOf(rules)) : run;
  const replay = bots.playRun(ridden, mind, { data, aliveAtS: [], ...(tell ? { tell } : {}) }).replay;
  if (replay.end === null || replay.end === undefined) throw new Error(`the ride of ${ask.level} (rider ${ask.rider}, seed ${ask.seed}) reached no end`);
  return replay;
}

/** The app's player of a chest's show (kit/addenda/030): begun at a chest's opening, asked once each counted step. */
export const CHEST_SHOW_PLAYER = 'src/app/chest-show/player.ts';
/** The game's data of that show: the lengths of its moments, read from the data's rows. */
export const CHEST_SHOW_DATA = 'src/app/chest-show/data.ts';
/** The rules' one reader of a player's option as it stands in a state (optionOn). */
export const OPTIONS_READER = 'src/sim/contract/state.ts';

/**
 * The app's show of a chest that opens, for a ride with no app (waitingRun): `begin(state, chest)` is the
 * app's player begun as src/app/core.ts begins it at `chestOpened` (chestShowStep), `asked(player, state)` one
 * counted step asked as the app asks it (showAsk: the settings told first, as they stand). No step of the show
 * is typed here: the lengths are the schedule's, from the data.
 * What a rider's show does not read, each a PICK (the lead's order of Dec 6, 2026, 9:35 PM MT names the wait
 * and no setting of it; to undo, hand the word in):
 *  - Flashing is told as not on. It is the one word of the three that the rules do not hold (the app reads it
 *    from its settings' row), and the schedule's length does not read it: it moves the lights alone
 *    (src/app/chest-show/index.ts, `lights`; tests/capture/chest-wait.test.ts holds that no step moves).
 *  - The chest's gold is told as none: the player counts a figure from it and no step.
 * @param {{ data: object, load: (file: string) => Promise<object> }} rules tools/lib/replay-run.mjs, openRules()
 */
export async function chestShowOf(rules) {
  const player = await rules.load(CHEST_SHOW_PLAYER);
  const made = await rules.load(CHEST_SHOW_DATA);
  const reader = await rules.load(OPTIONS_READER);
  for (const [file, module, name] of [[CHEST_SHOW_PLAYER, player, 'begin'], [CHEST_SHOW_PLAYER, player, 'asked'], [CHEST_SHOW_PLAYER, player, 'moved'], [CHEST_SHOW_DATA, made, 'showData'], [OPTIONS_READER, reader, 'optionOn']]) {
    if (typeof module?.[name] !== 'function') throw new Error(`${file} gives no ${name}: the show of a chest cannot be counted for a ride that waits through it.`);
  }
  const data = made.showData();
  const settings = (state) => ({ quickChests: reader.optionOn(state, rules.data, 'quickChests'), reduceMotion: reader.optionOn(state, rules.data, 'reduceMotion'), flashing: false });
  return {
    /** The player of the show of a chest that stands on its reveal: the rules' word at the touch says Quick Chests is off. */
    begin: (state, chest) => player.begin({ places: chest.count, ready: chest.choices.length > 0, chosen: 'none', gold: 0, ...settings(state), quickChests: false }, data),
    /** One counted step: `{ player, now }`, as the app's player answers it. */
    asked: (held, state) => player.asked(held.step === 0 ? held : player.moved(held, settings(state)), data),
    /**
     * How many steps the show of that chest counts before it owes the rules its skip, with the settings as
     * they stand in the state: the player begun and asked to its end, which its schedule's length bounds.
     * Null where its end owes the rules nothing.
     */
    steps(state, chest) {
      let held = this.begin(state, chest);
      for (;;) {
        const answer = player.asked(held, data);
        if (answer.now.end !== null) return answer.now.end.by === 'skip' ? answer.now.step : null;
        // The player counts one step an asking and tells its end once: one that does neither would be asked for ever.
        if (answer.player.over || answer.player.step <= held.step) throw new Error(`${CHEST_SHOW_PLAYER}: the show of a chest of ${chest.count} places tells no end (asked at step ${held.step}).`);
        held = answer.player;
      }
    },
    /**
     * The moments of the show of that chest, as the app's player answers them step by step to its end, with
     * the settings as they stand in the state: `moments`, each `{ name, place, first, steps }` by the app's
     * own name of it, and `of`, the step the end is told on (the show's whole length). For the still of a
     * chest opening (tools/lib/judged-find.mjs, chestOpening): the peak is found by its name, no step typed.
     */
    moments(state, chest) {
      let held = this.begin(state, chest);
      const moments = [];
      for (;;) {
        const answer = player.asked(held, data);
        const at = answer.now.moment;
        if (at !== null) {
          // The player says how many steps of the moment went before this one: none on a moment's first step.
          if (at.step === 0 || moments.length === 0) moments.push({ name: at.name, place: at.place, first: answer.now.step, steps: 1 });
          else moments.at(-1).steps += 1;
        }
        if (answer.now.end !== null) return { moments, of: answer.now.step };
        // As in `steps`: a player that neither counts on nor tells its end would be asked for ever.
        if (answer.player.over || answer.player.step <= held.step) throw new Error(`${CHEST_SHOW_PLAYER}: the show of a chest of ${chest.count} places tells no end (asked at step ${held.step}).`);
        held = answer.player;
      }
    },
  };
}

/** The inputs that end a chest's reveal in the rules (src/sim/chests/index.ts, overlayInput): a Skip, a confirm, any answer of a prompt. */
const ENDS_REVEAL = ['skip', 'confirm', 'prompt'];

/**
 * A run whose rider WAITS THROUGH THE SHOW OF THE FIRST CHEST OF THE RIDE (the lead's order of Dec 6, 2026,
 * 9:35 PM MT: "the judged rider WAITS THROUGH THE SHOW OF THE FIRST CHEST of each ride (he presses Collect 20
 * steps after the chest opens today, so no judged ride shows the lid, the burst or the peak) ...; at later
 * chests he presses as today"). It is the rules' run with one thing done to what `step` is handed, and
 * everything else of it is the run's own.
 * On a live ride nobody presses to end the show: the app counts it and sends the rules one `skip` on the step
 * it ends, when the rules' guard is over (src/app/core.ts, showCount and `skipOwed`; the cards and chests
 * builder's line of Dec 6, 2026, 9:38 PM MT); on a tape played back the app sends none, the tape's own skip
 * ends it. A ride under Node has no app, so this plays the app's part for that one chest, by the app's own
 * player (`show`, chestShowOf): begun on the call the chest opens in, asked once before each later call,
 * never under Pause; while the chest stands on its reveal no press of the rider's reaches the rules; on the
 * call the player tells its end, and on every later one while the reveal still stands, the `skip` goes with
 * the rider's inputs once the guard is over. From the step the rules leave the reveal the rider presses as he
 * does today, on that chest and on every later one.
 * PICK (the order names "the show of the first chest"; kit/addenda/030 gives a chest a second part after a
 * choice, and the order does not say whether the rider waits through that too): the wait is the part begun at
 * the chest's opening, the one that holds the lid, the burst and the peak the order names; the choice and
 * what follows it are the rider's as today. To undo: begin the player again at a `chestChoice`, as the app does.
 * PICK (the order says "the first chest"; a first chest that opens with no reveal, by Quick Chests, has no
 * show): it is still the first, so no chest of such a ride is waited on.
 * @template R
 * @param {R} run the rules' run (sim.createSim): its `state`, and its `step(inputs)`
 * @param {{ begin: (state: object, chest: object) => object, asked: (player: object, state: object) => { player: object, now: { end: { by: string } | null } } }} show chestShowOf()
 * @returns {R & { waitsFirstChest: true }}
 */
export function waitingRun(run, show) {
  /** The id of the ride's first chest once it opened; null before. */
  let first = null;
  /** The app's player of its show while the chest stands on its reveal; null before it and after. */
  let player = null;
  /** True from the call the show's end is told on: the skip is owed to the rules until they take it. */
  let owed = false;
  const chestOf = (state) => (state.run.overlay !== null && state.run.overlay.kind === 'chest' ? state.run.overlay : null);
  const step = (inputs) => {
    const state = run.state;
    const before = chestOf(state);
    let sent = inputs;
    if (player !== null && before !== null && before.chestId === first && before.stage === 'reveal') {
      // The app's count before the rules' step (showCount): none under Pause, and none after the end was told.
      if (state.run.pause === null && !owed) {
        const answer = show.asked(player, state);
        player = answer.player;
        if (answer.now.end !== null && answer.now.end.by === 'skip') owed = true;
      }
      sent = inputs.filter((input) => !ENDS_REVEAL.includes(input.type));
      if (owed && state.run.pause === null && state.run.gateTick >= before.inputFrom) sent = [...sent, { type: 'skip' }];
    }
    const report = run.step(sent);
    const after = chestOf(run.state);
    if (first === null && after !== null) {
      first = after.chestId;
      // The show's step 0 is asked on the step of the opening (chestShowStep).
      if (after.stage === 'reveal') {
        const answer = show.asked(show.begin(run.state, after), run.state);
        player = answer.player;
        if (answer.now.end !== null && answer.now.end.by === 'skip') owed = true;
      }
    } else if (player !== null && (after === null || after.chestId !== first || after.stage !== 'reveal')) {
      player = null;
      owed = false;
    }
    return report;
  };
  return new Proxy(run, {
    get(target, key) {
      if (key === 'step') return step;
      if (key === 'waitsFirstChest') return true;
      const value = Reflect.get(target, key);
      return typeof value === 'function' ? value.bind(target) : value;
    },
  });
}

/** The rider's file that holds the way-out reading (rev B WAY OUT: tellWayOut for the hands, wayOutCounts for a reader). */
export const WAY_OUT_FILE = 'src/sim/rider/way-out.ts';
/** The four counts the hands tell through that file's one teller, as wayOutCounts gives them. */
export const WAY_OUT_KEYS = ['begun', 'delayed', 'cancelled', 'begunWithNone'];

/**
 * Keep a way out as a ride tells it (the lead's order of Dec 3, 2026, 7:12 AM MT: a reading of the rides on
 * the judged list, by level and rider; taken from what the hands tell, never by a second call of wayOut).
 * PICK (game-plan/ENEMIES-behaviours.md l.39 names the check and no count of it; the meaning was put to the
 * rider's, the enemies' and the elites' agents by mail on Dec 3, 2026): a start is each warning that asks,
 * and it tells one end, once: begun, cancelled or begun with no way out; `delayed` is told beside the end, once,
 * by a start that was held first. So the starts that asked are the sum of the three ends, and `delayed` is how
 * many of them were held; a start still held at the ride's last step has told `delayed` alone.
 * @param {Record<string, number>} counts wayOutCounts(state) of the rider's file
 */
export function wayOutReading(counts) {
  for (const key of WAY_OUT_KEYS) {
    if (!Number.isInteger(counts?.[key]) || counts[key] < 0) throw new Error(`The way-out counts hold no whole number \`${key}\` (${WAY_OUT_FILE}, wayOutCounts).`);
  }
  const { begun, delayed, cancelled, begunWithNone } = counts;
  return { asked: begun + cancelled + begunWithNone, begun, cancelled, begunWithNone, delayed };
}

/**
 * The way-out reading of a state (a ride's last step), or null on a tree whose rider has no such file or
 * function yet. The function is never called twice for a state's start: it only reads what was told.
 * @param {{ load: (file: string) => Promise<object> }} rules
 * @param {{ has: (file: string) => boolean }} io
 * @param {object} state
 */
export async function wayOutOf(rules, io, state) {
  if (!io.has(WAY_OUT_FILE)) return null;
  const rider = await rules.load(WAY_OUT_FILE);
  if (typeof rider.wayOutCounts !== 'function') return null;
  return wayOutReading(rider.wayOutCounts(state));
}

const WAY_OUT_LINE = '  - Keep a way out';
const WAY_OUT_NOT_READ = `${WAY_OUT_LINE}: not read (${WAY_OUT_FILE} gives no wayOutCounts on the tree this ride was recorded on).`;
const WAY_OUT_READ = /^ {2}- Keep a way out, as the hands told it by the ride's last step \([^)]*\): (\d+) starts asked: (\d+) begun, (\d+) cancelled, (\d+) begun with no way out; (\d+) delayed first\.$/;

/** The line of a ride's way-out reading under its replay in judged/README.md; `reading` null is a ride that could not be read. */
export function wayOutWords(reading) {
  if (reading === null) return WAY_OUT_NOT_READ;
  return `${WAY_OUT_LINE}, as the hands told it by the ride's last step (${WAY_OUT_FILE}, wayOutCounts): ${reading.asked} starts asked: ${reading.begun} begun, ${reading.cancelled} cancelled, ${reading.begunWithNone} begun with no way out; ${reading.delayed} delayed first.`;
}

/** The reading a line of wayOutWords holds: the numbers, null for a ride not read, undefined for any other line. */
export function readWayOutWords(line) {
  if (line === WAY_OUT_NOT_READ) return null;
  const m = WAY_OUT_READ.exec(line);
  if (!m) return undefined;
  const [asked, begun, cancelled, begunWithNone, delayed] = m.slice(1).map(Number);
  return { asked, begun, cancelled, begunWithNone, delayed };
}

/**
 * The rides of a README of tools/judged.mjs with their readings: each replay's name, level, rider, seed and
 * window from its line, and `wayOut` from the line under it (undefined where the README has none).
 * @param {string} text judged/README.md
 */
export function rideReadings(text) {
  const out = [];
  let open = null;
  for (const line of String(text).split('\n')) {
    const m = /^- `([^`]+)`: level (\S+), rider (\S+), seed (\d+), window (\S+),/.exec(line);
    if (m) {
      open = { name: m[1], level: m[2], rider: m[3], seed: Number(m[4]), window: m[5], wayOut: undefined };
      out.push(open);
    } else if (open !== null && line.startsWith('  - ')) {
      const reading = readWayOutWords(line);
      if (reading !== undefined) open.wayOut = reading;
    } else open = null;
  }
  return out;
}

/** True where a replay file says its ride was a test's with the knight kept alive (RunStart.keptAlive). */
export function keptAlive(replay) {
  return replay?.start?.keptAlive === true;
}

/**
 * The trace of a replay for the rules of tools/lib/judged-find.mjs: the ride played again from its file, and
 * after each step what the picture of that step holds. The first entry is the start, before any step.
 * @param {{ sim: object, data: object }} rules
 * @param {object} replay
 */
export function traceOf(rules, replay, measures = {}) {
  const { sim, data } = rules;
  sim.refuseReplay(replay, data);
  const inputs = new Map();
  for (const input of replay.inputs) {
    const { tick, ...body } = input;
    if (inputs.has(tick)) inputs.get(tick).push(body);
    else inputs.set(tick, [body]);
  }
  const run = sim.createSim(structuredClone(replay.start), replay.seed, replay.capRow, sim.buildModules(), { data, buildCommit: replay.buildCommit ?? '' });
  const trace = [factsOf(run.state, 0, measures)];
  // For the dying (dyingOf): the radius each body had while it lived, by its id; a dead body is in no state.
  const radii = new Map();
  let dying = [];
  // For the white of a hit on the fight's own body (fightStruck): the world tick of its last hit.
  let struck = null;
  // For the wait through the first chest's show (firstChestFault): what the ride's first chest was and how long its reveal stood.
  let firstChest = null;
  // For the still of a chest opening (judged-find.mjs, chestOpening): the moments of that chest's show, counted once as it opens.
  let firstShow = null;
  for (let step = 0; step < replay.steps; step++) {
    if (measures.picture) for (const e of run.state.enemies) radii.set(e.id, e.radius);
    const before = { gate: run.state.run.gateTick, paused: run.state.run.pause !== null };
    const told = run.step(inputs.get(step) ?? []);
    if (measures.chestShow) {
      const opens = firstChest === null;
      firstChest = firstChestSeen(firstChest, run.state, step + 1, before, measures.chestShow);
      if (opens && firstChest !== null && firstChest.reveal) firstShow = measures.chestShow.moments(run.state, run.state.run.overlay);
    }
    if (measures.picture) {
      dying = dyingOf(dying, told.events, run.state.clock.tick, radii, measures.picture);
      for (const e of told.events) if (e.type === ENEMY_KILLED) radii.delete(e.id);
    }
    struck = fightStruck(struck, told.events, run.state);
    const facts = factsOf(run.state, step + 1, measures, told.events, dying, struck);
    const show = firstChestShowAt(firstChest, firstShow, run.state, step + 1);
    if (show !== null) facts.show = show;
    trace.push(facts);
  }
  return { trace, hash: run.hash(), end: run.state.run.end === null ? null : { ...run.state.run.end }, state: run.state, firstChest };
}

/**
 * The first chest of a ride as it is played again, kept from step to step (traceOf, where `measures.chestShow`
 * is chestShowOf()): `step` the step it opens on, `places` its count, `reveal` whether it opened on its reveal,
 * `due` how many steps after the opening a ride that waits leaves the reveal (the later of the app's show's
 * end and the rules' guard, as waitingRun sends the skip; null where the chest has no reveal or its show owes
 * no skip), `held` how many of the reveal's steps went by under Pause (the app counts none of its show there,
 * and waitingRun none), `stood` how many steps after the opening, those under Pause apart, the rules did leave
 * it (null while it stands).
 * @param {{ id: number, step: number, places: number, reveal: boolean, due: number | null, held: number, stood: number | null } | null} seen what was kept before this step
 * @param {object} state the state after the step
 * @param {number} step the step's number, counted from 1
 * @param {{ gate: number, paused: boolean }} before the gate's tick (state.run.gateTick) and whether Pause stood, before the step
 * @param {{ steps: (state: object, chest: object) => number | null }} show chestShowOf()
 * @returns {{ id: number, step: number, places: number, reveal: boolean, due: number | null, held: number, stood: number | null } | null}
 */
export function firstChestSeen(seen, state, step, before, show) {
  const open = state.run.overlay;
  const chest = open !== null && open.kind === 'chest' ? open : null;
  if (seen === null) {
    if (chest === null) return null;
    const reveal = chest.stage === 'reveal';
    const counts = reveal ? show.steps(state, chest) : null;
    return { id: chest.chestId, step, places: chest.count, reveal, due: counts === null ? null : Math.max(counts, chest.inputFrom - before.gate), held: 0, stood: null };
  }
  if (seen.stood !== null || !seen.reveal) return seen;
  const held = seen.held + (before.paused ? 1 : 0);
  if (chest !== null && chest.chestId === seen.id && chest.stage === 'reveal') return held === seen.held ? seen : { ...seen, held };
  return { ...seen, held, stood: step - seen.step - held };
}

/**
 * Where the app's show of the ride's first chest stands in the picture of a step, or null where it shows none
 * of it: before that chest, once the rules have left its reveal, under a later chest, and past the show's
 * last step while the reveal still stands for the rules' guard. The show's step is counted as the app counts
 * it (src/app/core.ts, chestShowStep and showCount; waitingRun above): 0 on the step the chest opens, one
 * more each later step, none under Pause. The settings are read as they stood at the opening (a setting
 * moved in mid show is not followed here; no judged rider moves one).
 * @param {ReturnType<typeof firstChestSeen>} seen the first chest as kept after this step
 * @param {{ moments: { name: string, place: number | null, first: number, steps: number }[], of: number } | null} show chestShowOf().moments() of that chest
 * @param {object} state the state after the step
 * @param {number} step the step's number, counted from 1
 * @returns {{ moment: string, place: number | null, step: number, of: number } | null}
 */
export function firstChestShowAt(seen, show, state, step) {
  if (seen === null || show === null || !seen.reveal || seen.stood !== null) return null;
  const open = state.run.overlay;
  if (open === null || open.kind !== 'chest' || open.chestId !== seen.id || open.stage !== 'reveal') return null;
  const at = step - seen.step - seen.held;
  const moment = show.moments.find((m) => at >= m.first && at < m.first + m.steps);
  return moment === undefined ? null : { moment: moment.name, place: moment.place, step: at, of: show.of };
}

/**
 * What a ride lacks of the wait through its first chest's show, in words, or null where it lacks nothing: a
 * ride with no chest, one whose first chest has no reveal or no show that owes a skip, one that ends on the
 * reveal, and one whose reveal stood as long as a ride that waits leaves it standing.
 * @param {ReturnType<typeof firstChestSeen> | undefined} seen traceOf(...).firstChest
 * @returns {string | null}
 */
export function firstChestFault(seen) {
  if (seen === null || seen === undefined || seen.due === null || seen.stood === null || seen.stood === seen.due) return null;
  return `the first chest of the ride (it opens on step ${seen.step}, ${seen.places} place${seen.places === 1 ? '' : 's'}) stood on its reveal for ${seen.stood} steps, and a rider who waits through its show leaves it standing ${seen.due}: the ride is not a judged rider's (recordRide, waitsFirstChest)`;
}

/**
 * The screen that stands at a ride's end, as the game's page picks it (src/ui/flow.ts, runScreen, the pure
 * function the app itself asks), with the screen's name from the plan's lists (`title` of
 * src/data/ui/screens_run.json: "Victory", "Defeat"). Nothing is mapped here by hand.
 * @param {{ load: (file: string) => Promise<object> }} rules
 * @param {{ read: (file: string) => string }} io
 * @param {object} state the state after the ride's last step (traceOf gives it)
 */
export async function endScreen(rules, io, state) {
  if (state.run.end === null) throw new Error('the ride is not over: no screen of an end stands');
  const flow = await rules.load(FLOW);
  const { id, moment } = flow.runScreen(state, flow.freshRunUi());
  for (const file of SCREEN_LISTS) {
    const screen = (JSON.parse(io.read(file)).screens ?? []).find((s) => s.id === id);
    if (screen && typeof screen.title === 'string') return { id, moment, title: screen.title, route: state.run.end.route };
  }
  throw new Error(`the screen "${id}" at the ride's end has no title in ${SCREEN_LISTS.join(' or ')}`);
}

/**
 * The first moment the plan's lists give a screen (`moments[0].id` of the screen's row in
 * src/data/ui/screens_run.json or screens_menus.json): the moment a judged view of the screen alone shows.
 * @param {{ read: (file: string) => string }} io
 * @param {string} id the screen's id in the lists
 */
export function firstMomentOf(io, id) {
  for (const file of SCREEN_LISTS) {
    const screen = (JSON.parse(io.read(file)).screens ?? []).find((s) => s.id === id);
    if (!screen) continue;
    const first = screen.moments?.[0]?.id;
    if (typeof first !== 'string') throw new Error(`the screen "${id}" has no moment in ${file}`);
    return first;
  }
  throw new Error(`there is no screen "${id}" in ${SCREEN_LISTS.join(' or ')}`);
}

/**
 * Every moment the plan's lists give a screen, in the list's order (`moments[].id` of the screen's row): the
 * moments a view of the screen reached by a road may stand on (tools/judged.mjs, screenViews).
 * @param {{ read: (file: string) => string }} io
 * @param {string} id the screen's id in the lists
 */
export function momentsOf(io, id) {
  for (const file of SCREEN_LISTS) {
    const screen = (JSON.parse(io.read(file)).screens ?? []).find((s) => s.id === id);
    if (!screen) continue;
    return (screen.moments ?? []).map((m) => m?.id).filter((m) => typeof m === 'string');
  }
  throw new Error(`there is no screen "${id}" in ${SCREEN_LISTS.join(' or ')}`);
}

/** The setting that gives the death moment its length (kit/addenda/012-sizes-and-lengths.md, rule 4; src/capture/game-interface.ts reads the same). */
export const DEATH_MOMENT = 'death_moment_s';
/** The rider's rig: `fallPlay.fly` is the share of the death moment the knight is in the air (src/world/rider/index.ts, fallAt). */
export const RIDER_RIG = 'src/world/rider/rig.json';

/**
 * What the rule of the knight thrown is asked with: the death moment's length in calls of the loop, the share
 * of it the knight flies, and the call that is the middle of his flight (tools/lib/judged-find.mjs, thrownCall).
 * Read from the data and the rig, so that no number of the fall is typed here.
 * @param {{ sim: { ticksOf: (seconds: number) => number }, data: { number: (name: any) => number } }} rules
 * @param {{ read: (file: string) => string }} io
 */
export function fallMeasures(rules, io) {
  const momentCalls = rules.sim.ticksOf(rules.data.number(DEATH_MOMENT));
  const fly = JSON.parse(io.read(RIDER_RIG))?.fallPlay?.fly;
  if (typeof fly !== 'number') throw new Error(`${RIDER_RIG} gives no share of the death moment for the knight's flight (fallPlay.fly).`);
  return { momentCalls, fly, thrownCall: thrownCall(momentCalls, fly) };
}

/** The form of a named elite in the field, the contract's word (src/sim/contract/types.ts, EnemyForm). */
export const NAMED_ELITE = 'namedElite';
/** The event of a chest that drops, the contract's name (src/sim/contract/events.ts). */
export const CHEST_DROPPED = 'chestDropped';
/** The event of an enemy that dies, the contract's name (src/sim/contract/events.ts). */
export const ENEMY_KILLED = 'enemyKilled';
/** The scene's file of how long its own marks stay (LIFE_S, in seconds of the rules' clock). */
export const SCENE_LIVES = 'src/scenes/level/standin-style.ts';

/** The scene's file of how large a loose thing lies and how large the knight is (pickupSize, riderRadius, MOUNT_HALF_LENGTH_L). */
export const SCENE_KINDS = 'src/scenes/level/kinds.ts';
/** The scene's file of how high a body is drawn over its feet (drawnHeightL: game-plan/BALANCE-feel.md l.233 to l.242). */
export const SCENE_BODIES = 'src/scenes/level/bodies.ts';
/** The contract's file that lays the interface's parts on the ground (hudOverGround). */
export const VIEW_STATE = 'src/sim/contract/state.ts';

/**
 * How long the scene shows a chest dropping, in steps. The scene draws the drop as the chest's ring, which
 * lives a burst's life and a ring's life (src/scenes/level/model.ts, the event chestDropped: `this.life.burst +
 * this.life.ring`); both are read here from the scene's own file and turned to steps as the scene turns them
 * (ticksOf), so that neither is typed.
 * @param {{ sim: { ticksOf: (seconds: number) => number }, load: (file: string) => Promise<object> }} rules
 */
export async function dropMeasures(rules) {
  const lives = (await rules.load(SCENE_LIVES))?.LIFE_S;
  if (typeof lives?.burst !== 'number' || typeof lives?.ring !== 'number') throw new Error(`${SCENE_LIVES} gives no length of a burst and of a ring (LIFE_S.burst, LIFE_S.ring): the show of a chest's drop has no length`);
  return { dropSteps: rules.sim.ticksOf(lives.burst) + rules.sim.ticksOf(lives.ring) };
}

/** The event of an enemy that is hit, the contract's name (src/sim/contract/events.ts). */
export const ENEMY_HIT = 'enemyHit';

/**
 * How long the scene lays the white of a hit on a struck body, in steps: the scene's own length
 * (src/scenes/level/kinds.ts, hitFlashS) turned to steps as the scene turns it (src/scenes/level/model.ts,
 * `flash: ticksOf(hitFlashS())`), so that it is not typed.
 * @param {{ sim: { ticksOf: (seconds: number) => number }, load: (file: string) => Promise<object> }} rules
 */
export async function flashMeasures(rules) {
  const kinds = await rules.load(SCENE_KINDS);
  if (typeof kinds?.hitFlashS !== 'function') throw new Error(`${SCENE_KINDS} gives no length of a hit's flash (hitFlashS).`);
  return { flashSteps: rules.sim.ticksOf(kinds.hitFlashS()) };
}

/**
 * The last hit the fight's own body took, for the white the scene lays on it: `{ id, tick }`, the body's id
 * and the WORLD tick the step of the hit left (state.clock.tick), or null where it took none. `before` is the
 * stamp of the step before, `events` what this step sent. A hit a guard halved lays no white
 * (src/scenes/level/model.ts, the event enemyHit: "a shield spark and no flash of the body"). Where no fight
 * stands, no body of it stands yet (BossFight.enemyId -1) or the fight's body is another, the stamp is dropped.
 * The scene begins a body's next flash only after a rest (kinds.ts, hitFlashMostPerS), so not every hit lays a
 * white: this keeps EVERY hit, and so says a white where there may be none and never none where there is one.
 * @param {{ id: number, tick: number } | null} before
 * @param {{ type: string, id?: number, guarded?: boolean }[]} events
 * @param {any} state
 * @returns {{ id: number, tick: number } | null}
 */
export function fightStruck(before, events, state) {
  const id = state.boss?.enemyId;
  if (typeof id !== 'number' || id < 0) return null;
  const kept = before !== null && before.id === id ? before : null;
  return events.some((e) => e.type === ENEMY_HIT && e.id === id && e.guarded !== true) ? { id, tick: state.clock.tick } : kept;
}

/**
 * Whether the fight's own body may show the white of a hit in the picture of this state: it took a hit
 * (`struck` of fightStruck) fewer world ticks ago than the flash is long (`flashSteps` of flashMeasures). The
 * scene counts the flash on the world's ticks and those the world stood (model.ts, flashNow), never fewer
 * than the world's own: a flash this says is over is over. False where no length is handed.
 * @param {any} state
 * @param {{ id: number, tick: number } | null | undefined} struck
 * @param {number | undefined} flashSteps
 */
export function fightFlash(state, struck, flashSteps) {
  if (!(flashSteps > 0) || struck === null || struck === undefined || struck.id !== state.boss?.enemyId) return false;
  return state.clock.tick - struck.tick < flashSteps;
}

/**
 * How large the pictures on the ground are, for the question whether a chest lies bare (bareChests): each
 * read from the scene's own files, none typed.
 *  - `chestHalf`: half the side of a chest's picture: the scene's stand-in of it (src/scenes/level/table.ts,
 *    `it.size * RATIO.chest`, the size a loose thing's: model.ts, `this.loose` = pickupSize()).
 *  - `drawnHigh(r)`: how high a body of the radius r is drawn over its feet (bodies.ts, drawnHeightL).
 *  - `riderRadius`, `mountHalf`: the knight's body radius and half his mount's length (kinds.ts).
 *  - `hudOver(state)`: the interface's parts that lie over the field, on the ground now (the contract's
 *    hudOverGround).
 *  - `deadSteps(form)`: how many world ticks the scene lists a dead body of that form, so long may its death be
 *    painted where it stood (bodies.ts, deadBodyListedTicks).
 * @param {{ load: (file: string) => Promise<object> }} rules
 */
export async function pictureMeasures(rules) {
  const ratio = (await rules.load(SCENE_LIVES))?.RATIO?.chest;
  if (!(ratio > 0)) throw new Error(`${SCENE_LIVES} gives no size of a chest's picture (RATIO.chest).`);
  const kinds = await rules.load(SCENE_KINDS);
  if (typeof kinds?.pickupSize !== 'function' || typeof kinds?.riderRadius !== 'function' || !(kinds?.MOUNT_HALF_LENGTH_L > 0)) throw new Error(`${SCENE_KINDS} gives no size of a loose thing, of the knight's body and of his mount (pickupSize, riderRadius, MOUNT_HALF_LENGTH_L).`);
  const bodies = await rules.load(SCENE_BODIES);
  if (typeof bodies?.drawnHeightL !== 'function' || typeof bodies?.deadBodyListedTicks !== 'function') throw new Error(`${SCENE_BODIES} gives no drawn height of a body and no time a dead one is listed (drawnHeightL, deadBodyListedTicks).`);
  const viewState = await rules.load(VIEW_STATE);
  if (typeof viewState?.hudOverGround !== 'function') throw new Error(`${VIEW_STATE} gives no place of the interface's parts on the ground (hudOverGround).`);
  return {
    chestHalf: kinds.pickupSize() * ratio, drawnHigh: (r) => bodies.drawnHeightL(r), riderRadius: kinds.riderRadius(), mountHalf: kinds.MOUNT_HALF_LENGTH_L,
    hudOver: (state) => viewState.hudOverGround(state), deadSteps: (form) => bodies.deadBodyListedTicks(form),
  };
}

/**
 * The dying of a step, for bareChests: the bodies the scene may still paint as they die. `before` is the list
 * of the step before, `events` what this step sent, `tick` the WORLD tick the step left (state.clock.tick),
 * `radii` the radius each living body had by its id before the step (a body never seen alive has none: 0).
 * A body killed on world tick n is listed while the world's tick is under n + deadSteps(its form), as the
 * scene lists it (src/scenes/level/bodies.ts: `until: tick + deadBodyListedTicks(form)`, kept while
 * `now < until`). World ticks, never steps: under a hand of cards or a chest's screen no world tick runs and
 * the dead body stands painted (step 25115 of the ride of Dec 6, 2026: 70 steps after the boss's death, his
 * fall still over the chest).
 * @returns {{ pos: { x: number, y: number }, radius: number, until: number }[]}
 */
export function dyingOf(before, events, tick, radii, picture) {
  const dying = before.filter((d) => d.until > tick);
  for (const e of events) {
    if (e.type !== ENEMY_KILLED || !e.pos) continue;
    const until = e.tick + picture.deadSteps(e.form);
    if (until > tick) dying.push({ pos: { x: e.pos.x, y: e.pos.y }, radius: radii.get(e.id) ?? 0, until });
  }
  return dying;
}

/**
 * The boxes of a state's picture for the questions below: where the view lies and where the strip ends, and
 * what may lie over a thing on the ground: the interface's parts, every living body, the dying, the knight.
 * PICKS (the scene knows no outline of a painted picture, and neither does this tool):
 *  - a body's picture is the scene's own box of it (src/scenes/level/model.ts, bodyBox): as high over its feet
 *    as its class is drawn, as wide as it is high, about the feet; a dying body's is the same where it stood;
 *  - the knight's picture is as wide as his mount is long or as he is drawn high, the wider, as high over his
 *    feet as a body of his radius is drawn, and his radius under them (the scene's own PICK of his box,
 *    model.ts decideGives (c), is his radius up and down: this one is the taller, so it errs to "not bare").
 * Two boxes that only touch do not lie over one another. To undo any: its own line below.
 */
function pictureBoxes(state, picture, dying) {
  const { view } = state;
  const left = view.x - view.w / 2;
  const top = view.y - view.h / 2;
  // The strip's foot on the ground now, as the contract reads it (src/sim/contract/state.ts: base.hudTop times the zoom under the view's top).
  const stripFoot = top + (view.base?.hudTop ?? 0) * (view.zoom ?? 1);
  const bodyBox = (pos, radius) => {
    const high = picture.drawnHigh(radius);
    return { x0: pos.x - high / 2, y0: pos.y - high, x1: pos.x + high / 2, y1: pos.y };
  };
  const parts = picture.hudOver(state).map((p) => ({ x0: p.x, y0: p.y, x1: p.x + p.w, y1: p.y + p.h }));
  const bodies = state.enemies.map((e) => bodyBox(e.pos, e.radius));
  for (const d of dying) bodies.push(bodyBox(d.pos, d.radius));
  const riderHigh = picture.drawnHigh(picture.riderRadius);
  const riderHalf = Math.max(picture.mountHalf, riderHigh / 2);
  const r = state.rider.pos;
  bodies.push({ x0: r.x - riderHalf, y0: r.y - riderHigh, x1: r.x + riderHalf, y1: r.y + picture.riderRadius });
  const whole = (b) => b.x0 >= left && b.x1 <= left + view.w && b.y0 >= stripFoot && b.y1 <= top + view.h;
  const under = (b, boxes) => boxes.some((o) => o.x1 > b.x0 && o.x0 < b.x1 && o.y1 > b.y0 && o.y0 < b.y1);
  return { parts, bodies, bodyBox, whole, under };
}

/**
 * The chests of a state that lie BARE in its picture, by id in the field's order: neither touched nor opened,
 * the chest's picture whole in the view under the top strip, and no body's picture, living or dying, not the
 * knight's, and no part of the interface over it (the lead's ruling of Dec 6, 2026, 12:16 PM MT: "the body of
 * the chest is seen in the picture (not under the star, not under a body)"; the star is the rule's own clause,
 * by the length of its show: tools/lib/judged-find.mjs, namedEliteChestDrop).
 * PICK: a chest's picture is the square of the scene's stand-in about its place (`chestHalf` each way); the
 * others' are pictureBoxes'. To undo: the line of the box below.
 * @param {object} state
 * @param {{ chestHalf: number, drawnHigh: (r: number) => number, riderRadius: number, mountHalf: number, hudOver: (state: object) => { x: number, y: number, w: number, h: number }[] }} picture pictureMeasures()
 * @param {{ pos: { x: number, y: number }, radius: number }[]} [dying] dyingOf()
 */
export function bareChests(state, picture, dying = []) {
  const { parts, bodies, whole, under } = pictureBoxes(state, picture, dying);
  const half = picture.chestHalf;
  const bare = [];
  for (const c of state.field?.chests ?? []) {
    if (c.touched || c.opened) continue;
    const box = { x0: c.pos.x - half, y0: c.pos.y - half, x1: c.pos.x + half, y1: c.pos.y + half };
    if (whole(box) && !under(box, parts) && !under(box, bodies)) bare.push(c.id);
  }
  return bare;
}

/**
 * The named elites of a state whose picture stands WHOLE in the view: under the top strip, inside the view's
 * sides and foot, and under no part of the interface; by their data ids, in the field's order. A body that
 * only touches the view's edge shows nothing of itself (step 25085 of the first ride set by the rule of the
 * bare chest, Dec 6, 2026: the elite at the left edge).
 */
export function namedWhole(state, picture) {
  const { parts, bodyBox, whole, under } = pictureBoxes(state, picture, []);
  const names = [];
  for (const e of state.enemies) {
    if (e.form !== NAMED_ELITE) continue;
    const box = bodyBox(e.pos, e.radius);
    if (whole(box) && !under(box, parts)) names.push(e.body);
  }
  return names;
}

/**
 * Whether the body of a state's fight stands WHOLE in the view: the fight's own enemy (BossFight.enemyId; -1
 * in a boss's warning, before it stands), its picture under the top strip, inside the view's sides and foot
 * and under no part of the interface. False where no fight stands or its body is not in the field.
 */
export function fightWhole(state, picture) {
  const fight = state.boss;
  if (fight === null || fight === undefined) return false;
  const own = state.enemies.find((e) => e.id === fight.enemyId);
  if (!own) return false;
  const { parts, bodyBox, whole, under } = pictureBoxes(state, picture, []);
  const box = bodyBox(own.pos, own.radius);
  return whole(box) && !under(box, parts);
}

/** The places the knight's pace is kept to: a share of the mount's speed, so that a last bit lost in a sum is no slower ride. A measure of this tool. */
const PACE_PLACES = 6;

/** The view of the data that says a mutation's last stage (src/sim/weapons/recipes.ts reads the same: BALANCE-build.md l.140). */
export const FINAL_STAGE = 'mutation_final_stage';

/**
 * What the trace needs of the data beside a state: the last stage of a mutation, so that "a mutation at its
 * third stage" (kit/07-QUALITY-BAR.md l.104) is read from the data and no number of it is typed here.
 * @param {{ load: (file: string) => Promise<object> }} rules
 */
export async function traceMeasures(rules) {
  const dataIndex = await rules.load(DATA_INDEX);
  const finalStage = dataIndex.proseNumber(FINAL_STAGE);
  if (!(finalStage > 0)) throw new Error(`The data gives no last stage of a mutation (${FINAL_STAGE}).`);
  return { finalStage };
}

/**
 * What one state holds for the rules: the enemies in the view (as bots/play.ts counts them), what stops the
 * world, the boss and its marks, the knight's speed as a share of his mount's (build.derived.mountSpeed),
 * the weapons he holds, each as `item:rank:form`, joined by commas, the mount's mutation as `element:stage`
 * joined by commas with the elements at the last stage apart (`mutationFinal`; none without `measures`), the
 * pickups that lie in the view (field.pickups) and the enemies in the view whose body shows a status
 * (Enemy.shown, the weapons' own list of what the scene draws), and the barriers that stand (barriersOf):
 * `barriers` each as `id:what` joined by commas (empty: none stands), `barriersInView` how many of them
 * touch the view. For "a named elite, a chest dropping" (kit/07-QUALITY-BAR.md l.102): `named`, the data ids
 * of the named elites whose body touches the view, in the field's order; `chests`, the ids of the chests that
 * lie in the view neither touched nor opened; `drops`, the ids of the chests that the events of this step say
 * dropped in the view (none where the caller hands no events: the start, before any step).
 * `bare`, the ids of the chests that lie bare in the picture (bareChests), and `namedWhole`, the named elites
 * whose picture stands whole in the view (namedWhole): none of either where `measures.picture`, the scene's
 * sizes of pictureMeasures(), is not handed. `dying` is the bodies that die where they stood (dyingOf).
 * `boss.flash` says whether the fight's body may show the white of a hit (fightFlash; `struck` of fightStruck,
 * `measures.flashSteps` of flashMeasures(): false where either is not handed).
 * @param {object} state
 * @param {number} step
 * @param {{ finalStage?: number, picture?: object }} [measures] traceMeasures(), and `picture` of pictureMeasures()
 * @param {{ type: string, id?: number, pos?: { x: number, y: number } }[]} [events] what the step sent (StepReport.events)
 * @param {object[]} [dying] dyingOf()
 * @param {{ id: number, tick: number } | null} [struck] fightStruck()
 */
export function factsOf(state, step, measures = {}, events = [], dying = [], struck = null) {
  const { view } = state;
  const halfW = view.w / 2;
  const halfH = view.h / 2;
  const seen = (pos, radius) => Math.abs(pos.x - view.x) <= halfW + radius && Math.abs(pos.y - view.y) <= halfH + radius;
  let inView = 0;
  let statusInView = 0;
  const named = [];
  for (const e of state.enemies) {
    if (!seen(e.pos, e.radius)) continue;
    inView += 1;
    if (Array.isArray(e.shown) && e.shown.length > 0) statusInView += 1;
    if (e.form === NAMED_ELITE) named.push(e.body);
  }
  const chests = (state.field?.chests ?? []).filter((c) => !c.touched && !c.opened && seen(c.pos, 0)).map((c) => c.id);
  const drops = events.filter((e) => e.type === CHEST_DROPPED && seen(e.pos, 0)).map((e) => e.id);
  let pickupsInView = 0;
  for (const p of state.field?.pickups ?? []) if (seen(p.pos, 0)) pickupsInView += 1;
  let bossMarks = 0;
  for (const h of state.hazards) if (h.owner === 'boss' && h.phase === 'tell') bossMarks += 1;
  const overlay = state.run.overlay;
  const boss = state.boss;
  const mountSpeed = state.build.derived.mountSpeed;
  const stages = Object.entries(state.build.mutation ?? {});
  const standing = barriersOf(state);
  return {
    step, inView, overlay: overlay === null ? null : overlay.kind, stage: overlay !== null && typeof overlay.stage === 'string' ? overlay.stage : null,
    paused: state.run.pause !== null, boss: boss === null ? null : { fight: boss.fight, last: boss.last, stage: boss.stage, phase: boss.phase ?? 1, phases: boss.phases ?? 1, whole: measures.picture ? fightWhole(state, measures.picture) : false, flash: fightFlash(state, struck, measures.flashSteps) }, bossMarks, ended: state.run.end !== null,
    pace: mountSpeed > 0 ? Number((Math.hypot(state.rider.vel.x, state.rider.vel.y) / mountSpeed).toFixed(PACE_PLACES)) : 0,
    held: state.build.weapons.map((w) => `${w.item}:${w.rank}:${w.form}`).join(','),
    mutation: stages.map(([element, stage]) => `${element}:${stage}`).join(','),
    mutationFinal: measures.finalStage > 0 ? stages.filter(([, stage]) => stage >= measures.finalStage).map(([element]) => element).join(',') : '',
    pickupsInView, statusInView,
    barriers: standing.map((b) => `${b.id}:${b.what ?? ''}`).join(','), barriersInView: standing.filter((b) => b.inView).length,
    named: named.join(','), namedWhole: measures.picture ? namedWhole(state, measures.picture).join(',') : '', chests: chests.join(','), drops: drops.join(','),
    bare: measures.picture ? bareChests(state, measures.picture, dying).join(',') : '',
  };
}

/** How far a solid's shape reaches from its centre along x and along y (src/sim/contract/types.ts, SolidShape: a capsule's spine runs (hx, hy) each way, thickened by r). */
const reachOf = (shape) => (shape.kind === 'capsule' ? { x: Math.abs(shape.hx) + shape.r, y: Math.abs(shape.hy) + shape.r } : { x: shape.r, y: shape.r });

/**
 * THE FACT THAT A BARRIER STANDS (the lead's word of Dec 5, 2026, 3:01 PM MT, on the mapper's row O1671):
 * the barriers of a state, as the field alone holds them (state.field.barriers, src/sim/contract/types.ts,
 * Barrier), in the field's order. Each with its id, what it is (`what`, the maker's word: null where the
 * maker said none), who laid it, the world tick of its raise (`from`, written by the field since T49: null
 * on a barrier of a field that writes none, and no tick is made up), the tick it stands until, its middle
 * and whether its shape touches the view. No number is typed: the view is the state's, the shape the field's.
 * @param {object} state
 */
export function barriersOf(state) {
  const { view } = state;
  return (state.field?.barriers ?? []).map((b) => {
    const reach = reachOf(b.shape);
    return {
      id: b.id, what: typeof b.what === 'string' ? b.what : null, owner: b.owner,
      from: Number.isInteger(b.from) ? b.from : null, until: b.until, x: b.shape.x, y: b.shape.y,
      inView: Math.abs(b.shape.x - view.x) <= view.w / 2 + reach.x && Math.abs(b.shape.y - view.y) <= view.h / 2 + reach.y,
    };
  });
}

/**
 * The raises of a ride, kept step by step: `note(state, step)` after each step, `raises` the list in the
 * order they were raised. A raise is one barrier from the first step it stands after to the first step it
 * stands after no more:
 *   `step`       the first step after which it stands (the picture of that step holds it: `--clock step`);
 *   `tick`       the world tick the field wrote at the raise (null where the field writes none);
 *   `inViewStep` the first step after which it stands inside the view (null: never while it stood);
 *   `endStep`    the first step after which it stands no more (null: it stood at the ride's last step).
 * The steps are counted here from the play; nothing of them is typed.
 */
export function raiseBook() {
  const open = new Map();
  const raises = [];
  return {
    raises,
    note(state, step) {
      const now = barriersOf(state);
      const ids = new Set(now.map((b) => b.id));
      for (const [id, raise] of open) {
        if (ids.has(id)) continue;
        raise.endStep = step;
        open.delete(id);
      }
      // The field lays the newest barrier first (src/sim/field/barriers.ts, raiseBarrier), so two raised in one
      // step are read from the list's end: the list of raises is in the order they were raised.
      for (const b of [...now].reverse()) {
        let raise = open.get(b.id);
        if (raise === undefined) {
          raise = { id: b.id, what: b.what, owner: b.owner, step, tick: b.from, until: b.until, x: b.x, y: b.y, inViewStep: null, endStep: null };
          open.set(b.id, raise);
          raises.push(raise);
        }
        if (raise.inViewStep === null && b.inView) raise.inViewStep = step;
      }
    },
  };
}

/**
 * The raises of a replay: the file played once from its start (the rules refuse a file of another data set
 * or format by name), every step noted in a book. Gives the raises, the hash of the last state and the end;
 * and, in the same play, with the app's show of a chest handed in (`chestShow`, chestShowOf()), what became
 * of the ride's first chest (`firstChest`, as traceOf reads it by firstChestSeen; null with no show handed
 * in or no chest in the ride), so that a kept ride is not played once more for it.
 * @param {{ sim: object, data: object }} rules
 * @param {object} replay
 * @param {{ chestShow?: { steps: (state: object, chest: object) => number | null } }} [measures]
 */
export function raisesOf(rules, replay, measures = {}) {
  const { sim, data } = rules;
  sim.refuseReplay(replay, data);
  const inputs = new Map();
  for (const input of replay.inputs) {
    const { tick, ...body } = input;
    if (inputs.has(tick)) inputs.get(tick).push(body);
    else inputs.set(tick, [body]);
  }
  const run = sim.createSim(structuredClone(replay.start), replay.seed, replay.capRow, sim.buildModules(), { data, buildCommit: replay.buildCommit ?? '' });
  const book = raiseBook();
  book.note(run.state, 0);
  let firstChest = null;
  for (let step = 0; step < replay.steps; step++) {
    const before = { gate: run.state.run.gateTick, paused: run.state.run.pause !== null };
    run.step(inputs.get(step) ?? []);
    book.note(run.state, step + 1);
    if (measures.chestShow) firstChest = firstChestSeen(firstChest, run.state, step + 1, before, measures.chestShow);
  }
  return { raises: book.raises, hash: run.hash(), end: run.state.run.end === null ? null : { ...run.state.run.end }, state: run.state, firstChest };
}

/**
 * One raise in words, for a list of moments: where it stands on the steps' clock, what it is, whose, the
 * world tick of the raise, whether a picture of that step shows it and how long it stood.
 * @param {object} raise a raise of raiseBook()
 * @param {number} stepHz the data's step rate
 */
export function raiseWords(raise, stepHz) {
  const second = (step) => (step / stepHz).toFixed(2);
  const seen = raise.inViewStep === null ? 'never in the view while it stood'
    : raise.inViewStep === raise.step ? 'in the view at the raise'
      : `out of the view at the raise, first in it at second ${second(raise.inViewStep)} (step ${raise.inViewStep})`;
  const stood = raise.endStep === null ? 'stands at the ride\'s last step' : `stood to second ${second(raise.endStep)} (step ${raise.endStep})`;
  return `second ${second(raise.step)} (step ${raise.step}): a barrier stands, ${raise.what === null ? 'its maker says not what' : `the ${raise.what}`} of ${raise.owner} (id ${raise.id}), raised at world tick ${raise.tick === null ? 'not written by this field' : raise.tick}, until tick ${raise.until}; ${seen}; ${stood}`;
}

/** `phoneUpright` as `phone-upright`, `LA1.1` as `la1-1`: the words of a file's name, lower case with hyphens. */
export const fileWord = (text) => String(text).replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '').toLowerCase();

/** The name of a judged replay's file: the level, the rider, the seed and the window it was recorded in. */
export const replayName = (level, rider, seed, window) => `${fileWord(level)}-${fileWord(rider)}-seed-${seed}-${fileWord(window)}.json`;

/** How many steps with a wrong view input the guard says one by one; the rest are counted (a number of this tool's own, no number of the game). */
export const VIEW_FAULTS_SAID = 5;

/** A value as a file would hold it: no key without a value, no class. */
const asFiled = (value) => JSON.parse(JSON.stringify(value));

/**
 * THE GUARD OF A PLAYER'S RIDE (the lead's order of Dec 5, 2026, 1:30 AM MT). A ride is a player's when:
 *   1. its start view equals the app's whole view (src/ui/hud-top.ts, windowView, by windowStart above) of a
 *      window of the config under the level's first bar;
 *   2. its cap row is that window's (PICK: game-plan/GAME-PLAN-logic-rulings.md, LR515 (i), as src/app/core.ts
 *      reads it; the order names the view alone, and a start in a window with another window's cap row is a
 *      thing no player's page hands the rules; one line to take out);
 *   3. it holds no keptAlive (RunStart.keptAlive, a test's switch);
 *   4. every view input is the one the app's rule (barOwedNow, then viewInputOf of the window's view of that
 *      kind) gives on that step, and none the rule owes is missing;
 *   5. the file plays again equal to its checkpoints and its end.
 * A file the rules refuse (another data set, another format) is a fault by name and no throw. A ride that
 * fails 1 to 3 is not played (`steps` 0). The rule of the bar is the app's own module unless a test hands a
 * double (`ask.bar`: barMemoAtStart, barOwedNow, viewInputOf); no line of the rule is here.
 * @param {object} replay a replay file as read
 * @param {{ rules: { sim: object, data: object, load: (file: string) => Promise<object> }, cfg: object, bar?: object }} ask
 * @returns {Promise<{ pass: boolean, window: string | null, faults: string[], steps: number, viewInputs: number, owed: number }>}
 */
export async function playersRide(replay, ask) {
  const { rules, cfg } = ask;
  const { sim, data } = rules;
  const out = { pass: false, window: null, faults: [], steps: 0, viewInputs: 0, owed: 0 };
  const done = () => {
    out.pass = out.faults.length === 0;
    return out;
  };
  try {
    sim.refuseReplay(replay, data);
  } catch (error) {
    if (!isRefusal(error)) throw error;
    out.faults.push(`refused (${error.name}): ${error.message}`);
    return done();
  }
  const shape = replayFaults(replay);
  if (shape.length) {
    out.faults.push(`the file is not played: ${shape.join('; ')}`);
    return done();
  }
  out.viewInputs = replay.inputs.filter((i) => i.type === 'view').length;
  if (keptAlive(replay)) out.faults.push('keptAlive: the start keeps the knight alive (RunStart.keptAlive), a test\'s switch that no player\'s ride holds');

  // 1. The window: the first of the config whose view under the level's first bar is the start's.
  const fights = data.level(replay.start.level).fights;
  const filed = asFiled(replay.start.view ?? {});
  let found = null;
  let near = null;
  // A window of the config is an entry with a width and a height (the list holds a note beside them).
  const windows = Object.entries(cfg.windows ?? {}).filter(([, size]) => size !== null && typeof size === 'object' && size.width > 0 && size.height > 0).map(([name]) => name);
  for (const name of windows) {
    const start = await windowStart(rules, cfg, name);
    const bar = ask.bar ?? start.hudTop;
    const first = bar.barMemoAtStart(fights).told;
    const view = asFiled(start.viewOfKind(first));
    const differs = [...new Set([...Object.keys(view), ...Object.keys(filed)])].sort().filter((k) => !isDeepStrictEqual(view[k], filed[k]));
    if (differs.length === 0) {
      found = { name, start, bar };
      break;
    }
    if (near === null || differs.length < near.differs.length) near = { name, differs, first, view };
  }
  if (found === null) {
    const said = near === null ? 'the config holds no window' : `the nearest is ${near.name} under the ${near.first} bar, which differs in ${near.differs.map((k) => `${k} (the window's ${JSON.stringify(near.view[k])}, the file's ${JSON.stringify(filed[k])})`).join(', ')}`;
    out.faults.push(`the start view is no window's of the config under the level's first bar: ${said}`);
    return done();
  }
  out.window = found.name;
  // 2. The cap row.
  if (replay.capRow !== found.start.capRow) out.faults.push(`the cap row "${replay.capRow}" is not the window's: ${found.name} has the cap row "${found.start.capRow}"`);
  if (out.faults.length) return done();

  // 4. One play, step by step: before each step the app's rule says whether a view is owed, as the app's step does.
  const { bar } = found;
  const memo = bar.barMemoAtStart(fights);
  const byStep = new Map();
  for (const input of replay.inputs) {
    const { tick, ...body } = input;
    const list = byStep.get(tick);
    if (list) list.push(body);
    else byStep.set(tick, [body]);
  }
  const run = sim.createSim(structuredClone(replay.start), replay.seed, replay.capRow, sim.buildModules(), { data, buildCommit: replay.buildCommit ?? '' });
  let wrong = 0;
  for (let step = 0; step < replay.steps; step++) {
    const now = byStep.get(step) ?? [];
    const kind = bar.barOwedNow(memo, run.state, data);
    if (kind !== null) out.owed += 1;
    const want = kind === null ? [] : [asFiled(bar.viewInputOf(found.start.viewOfKind(kind)))];
    const got = asFiled(now.filter((i) => i.type === 'view'));
    if (!isDeepStrictEqual(want, got)) {
      wrong += 1;
      if (wrong <= VIEW_FAULTS_SAID) {
        if (got.length === 0) out.faults.push(`step ${step}: the bar's rule owes a view here (the ${kind} bar) and the file holds none: missing ${JSON.stringify(want[0])}`);
        else if (want.length === 0) out.faults.push(`step ${step}: the file holds ${got.length} view input(s) and the bar's rule gives none on this step: ${JSON.stringify(got)}`);
        else out.faults.push(`step ${step}: the view input is not the bar's: the rule gives ${JSON.stringify(want)} (the ${kind} bar), the file holds ${JSON.stringify(got)}`);
      }
    }
    run.step(now);
    out.steps += 1;
  }
  if (wrong > VIEW_FAULTS_SAID) out.faults.push(`${wrong - VIEW_FAULTS_SAID} more step(s) whose view input is not the bar's`);

  // 5. The play against the file.
  const end = run.state.run.end === null ? null : { ...run.state.run.end };
  const check = comparePlay({ checkpoints: run.state.log.checkpoints.map((c) => ({ ...c })), end }, replay);
  if (!check.equal) out.faults.push(`plays again otherwise than its checkpoints: ${check.matched} of ${check.checkpoints} checkpoints equal; ${differenceWords({ ...check, play: { end } })}`);
  return done();
}
